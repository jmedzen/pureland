"""Bake 3D ray-traced Ambient Occlusion, Thin-Shell Translucency, and Multi-Scale
Sculptural Cavity into all Pureland R408 GLB statues using Blender's C++ BVHTree.

Run with local Blender on Apple Silicon:
  /Applications/Blender.app/Contents/MacOS/Blender --background --factory-startup \
    --disable-autoexec --python-exit-code 1 --python src/figures/bake_statue_ao.py

Storage layout (zero schema breakage, 100% backward compatible with glbpack & parted):
- packed408 statues (triad/{buddha,guanyin,shizhi}.glb, guanyin/song-guanyin.glb, walkers/{white,rose}.glb):
    POSITION bufferView (Uint16 x 4, byteStride 8) lane 3 -> (occ8 << 8) | thin8
    NORMAL   bufferView (Int16  x 4, byteStride 8) lane 3 -> cavity16 (-32767..32767)
    (plus walk extras.lods meshes with their own POSITION/NORMAL streams)
- maitreya-smile-web.glb:
    Appends/updates primitive attribute _RELIEF (VEC4 Uint8 normalized: [occ8, thin8, cav8, 255]).
"""
from pathlib import Path
import json, math, struct, time
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

HERE = Path(__file__).resolve().parent


def fib_hemisphere(n):
    """Deterministic cosine-weighted Fibonacci hemisphere samples in local (T, B, N)."""
    dirs = []
    phi_step = math.pi * (3.0 - math.sqrt(5.0))
    for i in range(n):
        r2 = (i + 0.5) / n
        r = math.sqrt(r2)
        z = math.sqrt(max(0.0, 1.0 - r2))
        phi = i * phi_step
        dirs.append((r * math.cos(phi), r * math.sin(phi), z))
    return dirs


HEMI_SHORT = fib_hemisphere(16)
HEMI_LONG = fib_hemisphere(16)
INWARD_DIRS = [
    (0.0, 0.0, -1.0),
    (0.24, 0.0, -0.9708),
    (-0.24, 0.0, -0.9708),
    (0.0, 0.24, -0.9708),
    (0.0, -0.24, -0.9708),
]


def compute_relief(pos, nrm, tris, ground_ao=True):
    """Compute per-vertex (occ in [0,1], thin in [0,1], cavity in [-1,1])."""
    t0 = time.time()
    pos = np.asarray(pos, dtype=np.float64)
    nrm = np.asarray(nrm, dtype=np.float64)
    nl = np.linalg.norm(nrm, axis=1, keepdims=True)
    nrm = np.where(nl > 1e-9, nrm / np.maximum(nl, 1e-9), np.array([0.0, 1.0, 0.0]))
    tris = np.asarray(tris, dtype=np.int32).reshape(-1, 3)

    lo = pos.min(axis=0)
    hi = pos.max(axis=0)
    span = float(max(hi - lo))
    y_min = float(lo[1])

    # Weld coincident 3D positions across UV seams for topological curvature & smoothing
    quant = np.rint((pos - lo) / max(span, 1e-8) * 100000.0).astype(np.int64)
    _, uniq_idx, inv = np.unique(quant, axis=0, return_index=True, return_inverse=True)
    W = len(uniq_idx)

    # Build welded adjacency for fast vectorized 1-ring smoothing and discrete mean curvature
    wt = inv[tris]
    e0 = np.r_[wt[:, 0], wt[:, 1], wt[:, 2], wt[:, 1], wt[:, 2], wt[:, 0]]
    e1 = np.r_[wt[:, 1], wt[:, 2], wt[:, 0], wt[:, 0], wt[:, 1], wt[:, 2]]
    mask = e0 != e1
    e0, e1 = e0[mask], e1[mask]
    deg = np.maximum(1.0, np.bincount(e0, minlength=W).astype(np.float64))

    w_pos = np.zeros((W, 3), dtype=np.float64)
    w_nrm = np.zeros((W, 3), dtype=np.float64)
    np.add.at(w_pos, inv, pos)
    np.add.at(w_nrm, inv, nrm)
    w_cnt = np.maximum(1.0, np.bincount(inv, minlength=W).astype(np.float64))[:, None]
    w_pos /= w_cnt
    wnl = np.linalg.norm(w_nrm, axis=1, keepdims=True)
    w_nrm = np.where(wnl > 1e-9, w_nrm / np.maximum(wnl, 1e-9), np.array([0.0, 1.0, 0.0]))

    # 1-ring umbrella curvature (convex > 0, concave < 0)
    nbr_sum = np.zeros((W, 3), dtype=np.float64)
    np.add.at(nbr_sum, e0, w_pos[e1])
    nbr_mean = nbr_sum / deg[:, None]

    edge_len_sum = np.zeros(W, dtype=np.float64)
    np.add.at(edge_len_sum, e0, np.linalg.norm(w_pos[e0] - w_pos[e1], axis=1))
    mean_edge = np.maximum(span * 1e-4, edge_len_sum / deg)

    raw_curv = np.einsum('ij,ij->i', w_pos - nbr_mean, w_nrm) / (0.36 * mean_edge)
    # Multi-scale: combine fine 1-ring curvature with broader 3-ring sculptural relief
    nbr_mean2 = np.zeros((W, 3), dtype=np.float64)
    np.add.at(nbr_mean2, e0, nbr_mean[e1])
    nbr_mean2 /= deg[:, None]
    broad_curv = np.einsum('ij,ij->i', w_pos - nbr_mean2, w_nrm) / (0.85 * mean_edge)
    w_cav = np.tanh(0.58 * raw_curv + 0.42 * broad_curv)

    # Build Blender C++ BVHTree
    bvh = BVHTree.FromPolygons(pos.tolist(), tris.tolist(), all_triangles=True)
    eps = span * 0.0011
    r_short = span * 0.095
    r_long = span * 0.44
    r_thick = span * 0.068

    # Deduplicate (position, normal) pairs before raytracing so UV seams aren't traced twice
    pn_quant = np.c_[quant, np.rint(nrm * 2000.0).astype(np.int64)]
    _, pn_first, pn_inv = np.unique(pn_quant, axis=0, return_index=True, return_inverse=True)
    U = len(pn_first)

    u_occ = np.zeros(U, dtype=np.float64)
    u_thin = np.zeros(U, dtype=np.float64)
    ray_cast = bvh.ray_cast

    for k, vid in enumerate(pn_first):
        px, py, pz = float(pos[vid, 0]), float(pos[vid, 1]), float(pos[vid, 2])
        nx, ny, nz = float(nrm[vid, 0]), float(nrm[vid, 1]), float(nrm[vid, 2])
        # Orthonormal tangent basis (tx, ty, tz), (bx, by, bz)
        if abs(ny) < 0.9:
            tx, ty, tz = nz, 0.0, -nx
        else:
            tx, ty, tz = 0.0, -nz, ny
        tl = math.sqrt(tx * tx + ty * ty + tz * tz)
        tx /= tl; ty /= tl; tz /= tl
        bx = ny * tz - nz * ty
        by = nz * tx - nx * tz
        bz = nx * ty - ny * tx

        ox = px + nx * eps
        oy = py + ny * eps
        oz = pz + nz * eps
        origin = Vector((ox, oy, oz))

        occ_s = 0.0
        for lx, ly, lz in HEMI_SHORT:
            dx = tx * lx + bx * ly + nx * lz
            dy = ty * lx + by * ly + ny * lz
            dz = tz * lx + bz * ly + nz * lz
            hit, _, _, dist = ray_cast(origin, Vector((dx, dy, dz)), r_short)
            if hit is not None:
                t = 1.0 - dist / r_short
                occ_s += t * t

        occ_l = 0.0
        for lx, ly, lz in HEMI_LONG:
            dx = tx * lx + bx * ly + nx * lz
            dy = ty * lx + by * ly + ny * lz
            dz = tz * lx + bz * ly + nz * lz
            hit, _, _, dist = ray_cast(origin, Vector((dx, dy, dz)), r_long)
            if hit is not None:
                occ_l += 1.0 - dist / r_long
            elif ground_ao and dy < -0.02:
                g_dist = (oy - y_min) / (-dy)
                if 0.0 < g_dist < r_long:
                    occ_l += 0.65 * (1.0 - g_dist / r_long)

        occ = min(1.0, 0.56 * (occ_s / len(HEMI_SHORT)) + 0.44 * (occ_l / len(HEMI_LONG)))
        u_occ[k] = occ

        # Thin-shell subsurface check along -N (scarves, ribbons, fingers, earlobes, lotus petals)
        io_origin = Vector((px - nx * eps, py - ny * eps, pz - nz * eps))
        thin_acc = 0.0
        for lx, ly, lz in INWARD_DIRS:
            dx = tx * lx + bx * ly + nx * lz
            dy = ty * lx + by * ly + ny * lz
            dz = tz * lx + bz * ly + nz * lz
            hit, _, _, dist = ray_cast(io_origin, Vector((dx, dy, dz)), r_thick)
            if hit is not None:
                thin_acc += 1.0 - dist / r_thick
        u_thin[k] = thin_acc / len(INWARD_DIRS)

    v_occ = u_occ[pn_inv]
    v_thin = u_thin[pn_inv]

    # Gentle 1-ring smoothing on welded mesh to eliminate discrete ray variance while preserving creases
    w_occ = np.zeros(W, dtype=np.float64)
    w_thin = np.zeros(W, dtype=np.float64)
    np.add.at(w_occ, inv, v_occ)
    np.add.at(w_thin, inv, v_thin)
    w_occ /= w_cnt[:, 0]
    w_thin /= w_cnt[:, 0]

    for _ in range(2):
        s_occ = np.zeros(W, dtype=np.float64)
        s_thin = np.zeros(W, dtype=np.float64)
        s_cav = np.zeros(W, dtype=np.float64)
        np.add.at(s_occ, e0, w_occ[e1])
        np.add.at(s_thin, e0, w_thin[e1])
        np.add.at(s_cav, e0, w_cav[e1])
        w_occ = 0.62 * w_occ + 0.38 * (s_occ / deg)
        w_thin = 0.60 * w_thin + 0.40 * (s_thin / deg)
        w_cav = 0.68 * w_cav + 0.32 * (s_cav / deg)

    final_occ = np.clip(0.82 * v_occ + 0.18 * w_occ[inv], 0.0, 1.0)
    final_thin = np.clip(w_thin[inv], 0.0, 1.0)
    final_cav = np.clip(w_cav[inv], -1.0, 1.0)
    dt = time.time() - t0
    print(f'    traced {U}/{len(pos)} verts in {dt:.2f}s | occ mean={final_occ.mean():.3f} p90={np.percentile(final_occ,90):.3f} | thin p90={np.percentile(final_thin,90):.3f} | cav std={final_cav.std():.3f}', flush=True)
    return final_occ, final_thin, final_cav


def bake_packed_glb(path: Path):
    print(f'Baking packed408 statue: {path.relative_to(HERE)}', flush=True)
    raw = bytearray(path.read_bytes())
    assert raw[:4] == b'glTF'
    jlen = struct.unpack_from('<I', raw, 12)[0]
    doc = json.loads(bytes(raw[20:20 + jlen]))
    bin_base = 28 + jlen

    node = doc['nodes'][0]
    scale = float(node['scale'][0])
    trans = np.array(node['translation'], dtype=np.float64)
    prim = doc['meshes'][0]['primitives'][0]

    def patch_mesh(pos_acc_idx, nrm_acc_idx, idx_acc_idx):
        pa = doc['accessors'][pos_acc_idx]
        na = doc['accessors'][nrm_acc_idx]
        ia = doc['accessors'][idx_acc_idx]
        pv = doc['bufferViews'][pa['bufferView']]
        nv = doc['bufferViews'][na['bufferView']]
        iv = doc['bufferViews'][ia['bufferView']]
        assert pv.get('byteStride') == 8 and pa['componentType'] == 5123
        assert nv.get('byteStride') == 8 and na['componentType'] == 5122

        p_off = bin_base + pv.get('byteOffset', 0)
        n_off = bin_base + nv.get('byteOffset', 0)
        i_off = bin_base + iv.get('byteOffset', 0)

        p_arr = np.frombuffer(raw, dtype='<u2', count=pa['count'] * 4, offset=p_off).reshape(-1, 4)
        n_arr = np.frombuffer(raw, dtype='<i2', count=na['count'] * 4, offset=n_off).reshape(-1, 4)
        i_dtype = '<u2' if ia['componentType'] == 5123 else '<u4'
        tris = np.frombuffer(raw, dtype=i_dtype, count=ia['count'], offset=i_off).copy()

        pos = trans + scale * (p_arr[:, :3].astype(np.float64) / 65535.0)
        nrm = n_arr[:, :3].astype(np.float64) / 32767.0
        occ, thin, cav = compute_relief(pos, nrm, tris)

        occ8 = np.rint(occ * 255.0).astype(np.uint16)
        thin8 = np.rint(thin * 255.0).astype(np.uint16)
        p_arr[:, 3] = (occ8 << 8) | thin8
        n_arr[:, 3] = np.rint(cav * 32767.0).astype(np.int16)

    patch_mesh(prim['attributes']['POSITION'], prim['attributes']['NORMAL'], prim['indices'])
    for lod in prim.get('extras', {}).get('lods', []):
        if 'POSITION' in lod and 'NORMAL' in lod:
            patch_mesh(lod['POSITION'], lod['NORMAL'], lod['indices'])

    path.write_bytes(bytes(raw))


def bake_maitreya_glb(path: Path):
    print(f'Baking Maitreya GLB: {path.relative_to(HERE)}', flush=True)
    raw = path.read_bytes()
    assert raw[:4] == b'glTF'
    jlen = struct.unpack_from('<I', raw, 12)[0]
    doc = json.loads(raw[20:20 + jlen])
    bin_data = bytearray(raw[28 + jlen:])
    prim = doc['meshes'][0]['primitives'][0]

    def read_acc(idx, dtype, width):
        a = doc['accessors'][idx]
        v = doc['bufferViews'][a['bufferView']]
        off = v.get('byteOffset', 0) + a.get('byteOffset', 0)
        return np.frombuffer(bin_data, dtype=dtype, count=a['count'] * width, offset=off).reshape(-1, width).copy()

    pos = read_acc(prim['attributes']['POSITION'], '<f4', 3)
    nrm = read_acc(prim['attributes']['NORMAL'], '<f4', 3)
    tris = read_acc(prim['indices'], '<u4', 1).ravel()
    occ, thin, cav = compute_relief(pos, nrm, tris)

    relief = np.zeros((len(pos), 4), dtype=np.uint8)
    relief[:, 0] = np.rint(occ * 255.0).astype(np.uint8)
    relief[:, 1] = np.rint(thin * 255.0).astype(np.uint8)
    relief[:, 2] = np.rint((cav * 0.5 + 0.5) * 255.0).astype(np.uint8)
    relief[:, 3] = 255
    rbytes = relief.tobytes()

    if '_RELIEF' in prim['attributes']:
        acc = doc['accessors'][prim['attributes']['_RELIEF']]
        bv = doc['bufferViews'][acc['bufferView']]
        off = bv.get('byteOffset', 0)
        assert bv['byteLength'] == len(rbytes)
        bin_data[off:off + len(rbytes)] = rbytes
    else:
        while len(bin_data) % 4:
            bin_data.append(0)
        off = len(bin_data)
        bin_data.extend(rbytes)
        while len(bin_data) % 4:
            bin_data.append(0)
        bv_idx = len(doc['bufferViews'])
        doc['bufferViews'].append({
            'buffer': 0,
            'byteOffset': off,
            'byteLength': len(rbytes),
            'target': 34962,
        })
        acc_idx = len(doc['accessors'])
        doc['accessors'].append({
            'bufferView': bv_idx,
            'componentType': 5121,
            'normalized': True,
            'type': 'VEC4',
            'count': len(pos),
        })
        prim['attributes']['_RELIEF'] = acc_idx
        doc['buffers'][0]['byteLength'] = len(bin_data)

    head = json.dumps(doc, separators=(',', ':')).encode('utf-8')
    head += b' ' * (-len(head) % 4)
    out = (
        struct.pack('<4sII', b'glTF', 2, 28 + len(head) + len(bin_data))
        + struct.pack('<I4s', len(head), b'JSON')
        + head
        + struct.pack('<I4s', len(bin_data), b'BIN\0')
        + bytes(bin_data)
    )
    path.write_bytes(out)


if __name__ == '__main__':
    for rel in [
        'triad/buddha.glb',
        'triad/guanyin.glb',
        'triad/shizhi.glb',
        'guanyin/song-guanyin.glb',
        'walkers/white.glb',
        'walkers/rose.glb',
    ]:
        bake_packed_glb(HERE / rel)
    bake_maitreya_glb(HERE / 'maitreya/maitreya-smile-web.glb')
    print('All 7 Pureland sculptural GLBs baked successfully.', flush=True)
