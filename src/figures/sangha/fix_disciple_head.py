"""Rebuild the shaved monastic disciple head (聞法眾 · 比丘出家像) in Blender 5.3+
from src/figures/triad/buddha.glb with clean spatial+colour hair-cap excision and
global harmonic normal-offset + Taubin C2-continuous cranium continuation:
- Keeps 100% of original sculpted robe (Comp 0), hands (Comp 1), and all non-hair
  skin triangles of chest, neck, chin, R408 smiling mouth, nose, eyes, brow, and ears
  (no unwelded-UV BFS drops, so zero micro-slits on eyelids, brow, jaw, or neck).
- Excises floating topknot jewel (Comp 3), floating forehead urna button (Comp 4),
  all snail-curl hair triangles, all warm-UV curl islands on occiput/parietal scalp,
  ear-top curl crumbs (y >= 0.848), and downward-facing hair-cap overhang shelves.
- Fits a subdivided geodesic cranium dome via Laplace-Beltrami harmonic normal-offset
  anchored across a 14mm interior skin collar (matching both position and surface
  tangent slope of forehead, temples, ear roots, and neck), followed by rim-pinned
  Taubin curvature fairing, harmonic skin colour diffusion, and single-layer 72-ray AO.
"""
from pathlib import Path
import json, math, struct, time
import bpy, bmesh
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from mathutils.kdtree import KDTree

ROOT = Path(__file__).resolve().parents[3]
SRC_GLB = ROOT / 'src' / 'figures' / 'triad' / 'buddha.glb'
OUT_BIN = Path('/tmp/disciple_fixed_515.bin')


def quintic_step(e0, e1, x):
    """C2-continuous quintic smoothstep (first & second derivatives vanish at e0, e1)."""
    t = np.clip((x - e0) / (e1 - e0), 0.0, 1.0)
    return t * t * t * (10.0 + t * (-15.0 + 6.0 * t))


def skull_point(p):
    """Smooth anatomical base monk cranium & upper-nape column prior."""
    ox, oy, oz = 0.0, 0.835, -0.1055
    dx, dy, dz = p[0] - ox, p[1] - oy, p[2] - oz

    front_t = float(quintic_step(-0.08, 0.03, dz))
    rx = 0.0912 - 0.0035 * front_t
    if p[1] < 0.846 and -0.160 < p[2] < -0.078:
        ear_indent = float(quintic_step(0.846, 0.795, p[1])) * math.exp(-((p[2] + 0.116) / 0.034) ** 2)
        rx -= 0.0065 * ear_indent

    # Large lower semi-axis (0.255, matching bake.mjs rd=0.26) keeps the occiput & nape
    # cylindrical down into the robe collar (y=0.675 < 0.704) instead of pinching inward!
    ry = 0.0960 if dy >= 0.0 else 0.255
    nape_flare = float(quintic_step(0.790, 0.685, p[1])) * float(quintic_step(-0.11, -0.18, p[2]))
    rz = 0.1005 if dz >= 0.0 else (0.1035 + 0.0140 * nape_flare)

    r = math.sqrt((dx / rx) ** 2 + (dy / ry) ** 2 + (dz / rz) ** 2)
    if r < 1e-8:
        return np.array([ox, oy + ry, oz], dtype=np.float64)
    return np.array([ox + dx / r, oy + dy / r, oz + dz / r], dtype=np.float64)


def bary_weights(near_p, a, b, c):
    v0, v1, v2 = b - a, c - a, near_p - a
    d00 = float(np.dot(v0, v0))
    d01 = float(np.dot(v0, v1))
    d11 = float(np.dot(v1, v1))
    d20 = float(np.dot(v2, v0))
    d21 = float(np.dot(v2, v1))
    denom = d00 * d11 - d01 * d01
    if abs(denom) > 1e-14:
        bv = float(np.clip((d11 * d20 - d01 * d21) / denom, 0.0, 1.0))
        bw = float(np.clip((d00 * d21 - d01 * d20) / denom, 0.0, 1.0))
        if bv + bw > 1.0:
            s = bv + bw
            bv /= s
            bw /= s
        bu = 1.0 - bv - bw
    else:
        bu, bv, bw = 1.0, 0.0, 0.0
    return bu, bv, bw


def main():
    t0 = time.time()
    raw = SRC_GLB.read_bytes()
    jlen = struct.unpack_from('<I', raw, 12)[0]
    doc = json.loads(raw[20:20 + jlen])
    bin_data = raw[28 + jlen:]
    node = doc['nodes'][0]
    scale = float(node['scale'][0])
    trans = np.array(node['translation'], dtype=np.float64)
    prim = doc['meshes'][0]['primitives'][0]

    pa = doc['accessors'][prim['attributes']['POSITION']]
    pv = doc['bufferViews'][pa['bufferView']]
    Pq = np.frombuffer(bin_data, dtype='<u2', count=pa['count'] * 4, offset=pv.get('byteOffset', 0)).reshape(-1, 4)[:, :3]
    P0 = trans + scale * (Pq.astype(np.float64) / 65535.0)

    ua = doc['accessors'][prim['attributes']['TEXCOORD_0']]
    uv_v = doc['bufferViews'][ua['bufferView']]
    UV0 = np.frombuffer(bin_data, dtype='<u2', count=ua['count'] * 2, offset=uv_v.get('byteOffset', 0)).reshape(-1, 2).astype(np.float64) / 65535.0

    ia = doc['accessors'][prim['indices']]
    iv = doc['bufferViews'][ia['bufferView']]
    I0 = np.frombuffer(bin_data, dtype='<u2' if ia['componentType'] == 5123 else '<u4', count=ia['count'], offset=iv.get('byteOffset', 0)).reshape(-1, 3)

    # Decode 4096x4096 WebP texture via Blender
    iv_img = doc['bufferViews'][doc['images'][0]['bufferView']]
    tmp_webp = Path('/tmp/buddha_disciple_tex.webp')
    tmp_webp.write_bytes(bin_data[iv_img.get('byteOffset', 0):iv_img.get('byteOffset', 0) + iv_img['byteLength']])
    bimg = bpy.data.images.load(str(tmp_webp))
    W, H = bimg.size
    px = np.array(bimg.pixels[:], dtype=np.float32).reshape(H, W, 4)[::-1, :, :3]
    bpy.data.images.remove(bimg)
    tmp_webp.unlink(missing_ok=True)

    # Weld on quantized coordinates & sample interior triangle colours
    _, uniq_idx, inv = np.unique(Pq, axis=0, return_index=True, return_inverse=True)
    V = len(uniq_idx)
    P = P0[uniq_idx].copy()
    tris0 = inv[I0]
    valid = (tris0[:, 0] != tris0[:, 1]) & (tris0[:, 1] != tris0[:, 2]) & (tris0[:, 0] != tris0[:, 2])
    tris = tris0[valid]
    t_orig = I0[valid]

    C = np.zeros((V, 3), dtype=np.float64)
    Wc = np.zeros(V, dtype=np.float64)
    cu = UV0[t_orig, 0].mean(1)
    cv = UV0[t_orig, 1].mean(1)
    for k in range(3):
        vi = tris[:, k]
        uk = UV0[t_orig[:, k], 0]
        vk = UV0[t_orig[:, k], 1]
        for f, w in ((0.12, 1.4), (0.30, 1.0), (0.55, 0.4)):
            u = np.clip(((uk * (1.0 - f) + cu * f) * W).astype(int), 0, W - 1)
            v = np.clip(((vk * (1.0 - f) + cv * f) * H).astype(int), 0, H - 1)
            np.add.at(C, vi, px[v, u] * w)
            np.add.at(Wc, vi, w)
    C /= np.maximum(Wc[:, None], 1e-8)

    # Connected vertex components (Comp 0: robe, Comp 1: hands, Comp 2: head/chest, Comp 3: topknot jewel, Comp 4: urna button)
    adj_list = [set() for _ in range(V)]
    for a, b, c in tris:
        adj_list[a].update((b, c))
        adj_list[b].update((a, c))
        adj_list[c].update((a, b))
    comp = np.full(V, -1, dtype=np.int32)
    cid = 0
    comp_sizes = []
    for i in range(V):
        if comp[i] >= 0:
            continue
        stack = [i]
        comp[i] = cid
        cnt = 0
        while stack:
            u = stack.pop()
            cnt += 1
            for w in adj_list[u]:
                if comp[w] < 0:
                    comp[w] = cid
                    stack.append(w)
        comp_sizes.append(cnt)
        cid += 1

    head_cid = -1
    keep_cids = []
    for k, sz in enumerate(comp_sizes):
        if sz < 500:
            continue
        if P[comp == k, 1].max() > 0.90:
            head_cid = k
        else:
            keep_cids.append(k)
    assert head_cid >= 0 and len(keep_cids) == 2

    # Clean spatial + colour + overhang hair excision on Comp 2 (NO edge-BFS drop across UV micro-seams!):
    # Keeps 100% of chest, neck, throat, jaw, chin, mouth, nose, cheeks, eyelids, eyebrows,
    # smooth forehead below y=0.860, and both sculpted ear pinnae (y < 0.848).
    # Removes 100% of snail curls, warm-UV curl islands on occiput/parietal scalp,
    # ear-top curl crumbs (y >= 0.848), and downward-facing hair-cap overhang shelves.
    h_tris_all = tris[comp[tris[:, 0]] == head_cid]
    fn_h = np.cross(P[h_tris_all[:, 1]] - P[h_tris_all[:, 0]], P[h_tris_all[:, 2]] - P[h_tris_all[:, 0]])
    fn_h /= np.maximum(np.linalg.norm(fn_h, axis=1, keepdims=True), 1e-12)
    tc_h = P[h_tris_all].mean(1)
    vw = C[:, 0] - C[:, 2]

    is_face_v = (P[:, 1] < 0.850) & (P[:, 2] > -0.052) & (np.abs(P[:, 0]) < 0.084)
    # Full ear pinna & ear-back attachment root: allow slightly cooler ambient-shadowed skin (vw > 0.12)
    # on the back surface of the ear (z < -0.115, y < 0.840), while keeping vw > 0.22 in front (z >= -0.115)
    # so zero front sideburn curls survive, and cap ear top cleanly at y < 0.841!
    is_ear_v = (
        (np.abs(P[:, 0]) > 0.070)
        & (P[:, 1] > 0.690)
        & (P[:, 1] < 0.841)
        & (P[:, 2] > -0.180)
        & (P[:, 2] < -0.076)
        & ((vw > 0.22) | ((P[:, 2] < -0.115) & (np.abs(P[:, 0]) > 0.086) & (P[:, 1] < 0.839) & (vw > 0.11)))
    )
    is_hair_v = (comp == head_cid) & (P[:, 1] > 0.692) & (~is_ear_v) & (~is_face_v) & (
        (vw < 0.22)
        | (P[:, 1] > 0.863)
        | ((P[:, 1] > 0.842) & (P[:, 2] < -0.048))
        | ((P[:, 1] > 0.728) & (P[:, 2] < -0.152) & (np.abs(P[:, 0]) < 0.068))
    )

    hair_cnt = is_hair_v[h_tris_all[:, 0]].astype(int) + is_hair_v[h_tris_all[:, 1]].astype(int) + is_hair_v[h_tris_all[:, 2]].astype(int)
    is_nape_overhang = (tc_h[:, 1] > 0.708) & (tc_h[:, 2] < -0.150) & (np.abs(tc_h[:, 0]) < 0.068) & (fn_h[:, 1] < -0.08)
    is_brow_overhang = (tc_h[:, 1] > 0.850) & ((fn_h[:, 1] < -0.08) | ((tc_h[:, 2] > -0.045) & (fn_h[:, 2] < 0.15)))

    # Keep 1-hair-vertex boundary triangles on forehead/face, lower neck, AND full ear back (|x|>0.068, y<0.840)
    allow_one_hair = (hair_cnt == 1) & (
        ((tc_h[:, 1] < 0.858) & (tc_h[:, 2] > -0.146))
        | (tc_h[:, 1] < 0.727)
        | ((np.abs(tc_h[:, 0]) > 0.068) & (tc_h[:, 1] < 0.840) & (tc_h[:, 2] > -0.180))
    )
    is_lower_neck_base = (tc_h[:, 1] < 0.706) & (tc_h[:, 2] < -0.130) & (fn_h[:, 1] >= -0.08)
    skin_mask = (
        ((hair_cnt == 0) | allow_one_hair | is_lower_neck_base)
        & (~is_nape_overhang)
        & (~is_brow_overhang)
        & (tc_h[:, 1] < 0.862)
        & ~((tc_h[:, 1] > 0.727) & (tc_h[:, 2] < -0.152) & (np.abs(tc_h[:, 0]) < 0.068))
        & ~((tc_h[:, 1] > 0.842) & (tc_h[:, 2] < -0.048))
    )
    # Peel isolated 1-triangle peninsula spurs at the upper ear-scalp junction (y > 0.822)
    from collections import defaultdict
    for _ in range(3):
        ec = defaultdict(int)
        for ti in np.flatnonzero(skin_mask):
            a, b, c = h_tris_all[ti]
            for u, v in ((a, b), (b, c), (c, a)):
                ec[(min(u, v), max(u, v))] += 1
        peeled = 0
        for ti in np.flatnonzero(skin_mask):
            if tc_h[ti, 1] > 0.822 and tc_h[ti, 2] < -0.060:
                a, b, c = h_tris_all[ti]
                if sum(1 for u, v in ((a, b), (b, c), (c, a)) if ec[(min(u, v), max(u, v))] == 1) >= 2:
                    skin_mask[ti] = False
                    peeled += 1
        if peeled == 0:
            break
    skin_tris = h_tris_all[skin_mask]
    tc_skin = tc_h[skin_mask]

    # Clean forehead urna colour ring, neck speckles & dark hairline bleed on skin_tris
    urna_center = np.array([0.0, 0.850, -0.003])
    skin_used_v = np.unique(skin_tris)
    skin_adj = {v: set() for v in skin_used_v}
    for a, b, c in skin_tris:
        skin_adj[a].update((b, c))
        skin_adj[b].update((a, c))
        skin_adj[c].update((a, b))

    bad_skin_c = np.zeros(V, dtype=bool)
    for v in skin_used_v:
        if P[v, 1] > 0.675:
            warmth = C[v, 0] - C[v, 2]
            d_ur = np.linalg.norm(P[v] - urna_center)
            if warmth < 0.275 or d_ur < 0.013 or is_hair_v[v]:
                bad_skin_c[v] = True

    for _ in range(160):
        C_prev = C.copy()
        for v in skin_used_v:
            if bad_skin_c[v] and skin_adj[v]:
                C[v] = C_prev[list(skin_adj[v])].mean(axis=0)

    # Exclude protruding outer ear flaps (|x| > 0.0915) from cranium anchor BVH so dome
    # anchors smoothly to forehead, temples, ear-roots, and neck (never snapping onto ear tips!)
    is_outer_ear_flap = (
        (np.abs(tc_skin[:, 0]) > 0.0915)
        & (tc_skin[:, 1] > 0.690)
        & (tc_skin[:, 1] < 0.850)
        & (tc_skin[:, 2] > -0.180)
        & (tc_skin[:, 2] < -0.076)
    )
    anchor_skin_tris = skin_tris[~is_outer_ear_flap]

    # Exact scalp cut boundary vertices on anchor_skin_tris (excluding eyelids, ear bowls & chest bottom)
    de_anc = set(zip(
        np.r_[anchor_skin_tris[:, 0], anchor_skin_tris[:, 1], anchor_skin_tris[:, 2]].tolist(),
        np.r_[anchor_skin_tris[:, 1], anchor_skin_tris[:, 2], anchor_skin_tris[:, 0]].tolist()
    ))
    hl_bnd_verts = sorted({
        a for a, b in de_anc
        if (b, a) not in de_anc
        and P[a, 1] > 0.695
        and not (0.792 < P[a, 1] < 0.830 and P[a, 2] > -0.050 and abs(P[a, 0]) < 0.078)
        and not (abs(P[a, 0]) > 0.0885 and P[a, 1] < 0.848 and -0.180 < P[a, 2] < -0.076)
    })
    kd_hl = KDTree(len(hl_bnd_verts))
    for idx, vid in enumerate(hl_bnd_verts):
        kd_hl.insert(Vector(P[vid]), idx)
    kd_hl.balance()

    # Gently relax forehead urna spot & immediate 7mm scalp cut rim on P_ref
    hl_weight_v = {}
    for v in skin_used_v:
        if P[v, 1] > 0.688 and not (abs(P[v, 0]) > 0.0885 and P[v, 1] < 0.850):
            _, _, d_hl = kd_hl.find(Vector(P[v]))
            d_ur = float(np.linalg.norm(P[v] - urna_center))
            w_rim = 0.0 if (P[v, 2] > -0.042 and P[v, 1] < 0.846) else float(1.0 - quintic_step(0.0, 0.008, d_hl)) * 0.45
            w_ur = float(1.0 - quintic_step(0.002, 0.011, d_ur)) * 0.55
            w = max(w_rim, w_ur)
            if w > 0.01:
                hl_weight_v[v] = w

    for _ in range(10):
        P_prev = P.copy()
        for v, w in hl_weight_v.items():
            nbrs = list(skin_adj[v])
            if nbrs:
                P[v] = P_prev[v] * (1.0 - w) + P_prev[nbrs].mean(axis=0) * w

    P_ref = P.copy()
    kd_hl = KDTree(len(hl_bnd_verts))
    for idx, vid in enumerate(hl_bnd_verts):
        kd_hl.insert(Vector(P_ref[vid]), idx)
    kd_hl.balance()

    anchor_bvh = BVHTree.FromPolygons(P_ref.tolist(), anchor_skin_tris.tolist(), all_triangles=True)
    # Weld BVH includes inner back ear root (up to |x| <= 0.101 or z < -0.145) so dome rim seals 100% watertight behind both ears!
    ear_front_bowl_only = (
        (np.abs(tc_skin[:, 0]) > 0.0975)
        & (tc_skin[:, 1] > 0.695)
        & (tc_skin[:, 1] < 0.848)
        & (tc_skin[:, 2] > -0.133)
        & (tc_skin[:, 2] < -0.076)
    )
    weld_skin_tris = skin_tris[~ear_front_bowl_only]
    weld_bvh = BVHTree.FromPolygons(P_ref.tolist(), weld_skin_tris.tolist(), all_triangles=True)

    # Smooth vertex normals on full base statue (robe + hands + 100% intact skin_tris)
    robe_hands_tris = tris[np.isin(comp[tris[:, 0]], keep_cids)]
    base_tris_all = np.vstack([robe_hands_tris, skin_tris])
    N_ref = np.zeros((V, 3), dtype=np.float64)
    fn_base = np.cross(P_ref[base_tris_all[:, 1]] - P_ref[base_tris_all[:, 0]], P_ref[base_tris_all[:, 2]] - P_ref[base_tris_all[:, 0]])
    for k in range(3):
        np.add.at(N_ref, base_tris_all[:, k], fn_base)
    N_ref /= np.maximum(np.linalg.norm(N_ref, axis=1, keepdims=True), 1e-12)

    # Construct single-sheet subdivided geodesic cranium sphere (subdivisions=5 -> 20,480 tris)
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=5, radius=1.0)
    bm.verts.ensure_lookup_table()
    bm.faces.ensure_lookup_table()
    D_unit = np.array([v.co[:] for v in bm.verts], dtype=np.float64)
    D_tris_all = np.array([[v.index for v in f.verts] for f in bm.faces], dtype=np.int32)
    bm.free()

    ND = len(D_unit)
    D_sphere = np.zeros((ND, 3), dtype=np.float64)
    for i in range(ND):
        u = D_unit[i]
        raw_p = np.array([u[0] * 0.091, 0.835 + (u[1] * 0.105 if u[1] >= 0 else u[1] * 0.240), -0.1055 + u[2] * 0.105], dtype=np.float64)
        D_sphere[i] = skull_point(raw_p)

    # Taubin smooth full closed sphere D_sphere so base curvature is C-infinity uniform
    e0_all = np.r_[D_tris_all[:, 0], D_tris_all[:, 1], D_tris_all[:, 2], D_tris_all[:, 1], D_tris_all[:, 2], D_tris_all[:, 0]]
    e1_all = np.r_[D_tris_all[:, 1], D_tris_all[:, 2], D_tris_all[:, 0], D_tris_all[:, 0], D_tris_all[:, 1], D_tris_all[:, 2]]
    deg_all = np.maximum(1.0, np.bincount(e0_all, minlength=ND).astype(np.float64))
    for _ in range(8):
        for sk in (0.45, -0.465):
            ns = np.zeros_like(D_sphere)
            np.add.at(ns, e0_all, D_sphere[e1_all])
            D_sphere += sk * (ns / deg_all[:, None] - D_sphere)

    # Measure u_skin (distance from nearest anchor_skin_tris point `loc` to cut rim `kd_hl`)
    # and d_to_skin (3D distance from D_sphere[i] to anchor_skin_tris)
    u_skin = np.zeros(ND, dtype=np.float64)
    d_to_skin = np.zeros(ND, dtype=np.float64)
    near_p = np.zeros((ND, 3), dtype=np.float64)
    weld_p = np.zeros((ND, 3), dtype=np.float64)
    for i in range(ND):
        vpt = Vector(D_sphere[i])
        loc, _, _, ds = anchor_bvh.find_nearest(vpt)
        wloc, _, _, _ = weld_bvh.find_nearest(vpt)
        _, _, d_cut = kd_hl.find(loc)
        u_skin[i] = d_cut
        d_to_skin[i] = ds
        near_p[i] = (loc.x, loc.y, loc.z)
        weld_p[i] = (wloc.x, wloc.y, wloc.z)

    # Keep 100% of open scalp dome (d_to_skin > 0.0045) + uniform 16mm overlap collar (u_skin < 0.016)
    # onto anchor_skin_tris, extending down to y=0.680 (deep inside y=0.704 robe collar) and clear of inner ear concha!
    in_ear_concha = (np.abs(D_sphere[:, 0]) > 0.0885) & (D_sphere[:, 1] < 0.838) & (D_sphere[:, 2] > -0.135) & (D_sphere[:, 2] < -0.080)
    above_brow = (D_sphere[:, 2] < -0.042) | (D_sphere[:, 1] > 0.838)
    above_front_throat = (D_sphere[:, 2] < -0.115) | (D_sphere[:, 1] > 0.720)
    keep_v_dome = ((u_skin < 0.016) | (d_to_skin > 0.0045)) & (D_sphere[:, 1] > 0.680) & (~in_ear_concha) & above_brow & above_front_throat
    keep_t_dome = keep_v_dome[D_tris_all[:, 0]] & keep_v_dome[D_tris_all[:, 1]] & keep_v_dome[D_tris_all[:, 2]]
    D_tris_sub = D_tris_all[keep_t_dome]

    used_d = np.unique(D_tris_sub)
    remap_d = np.full(ND, -1, dtype=np.int32)
    remap_d[used_d] = np.arange(len(used_d), dtype=np.int32)
    D_tris = remap_d[D_tris_sub]
    D_sphere = D_sphere[used_d]
    u_skin = u_skin[used_d]
    d_to_skin = d_to_skin[used_d]
    near_p = near_p[used_d]
    weld_p = weld_p[used_d]
    KD = len(D_sphere)

    # Geodesic edge-ring distance from D_tris outer rim
    de_d = set(zip(
        np.r_[D_tris[:, 0], D_tris[:, 1], D_tris[:, 2]].tolist(),
        np.r_[D_tris[:, 1], D_tris[:, 2], D_tris[:, 0]].tolist()
    ))
    d_adj = [set() for _ in range(KD)]
    for a, b, c in D_tris:
        d_adj[a].update((b, c))
        d_adj[b].update((a, c))
        d_adj[c].update((a, b))

    ring_dist = np.full(KD, 999, dtype=np.int32)
    bfs = []
    for a, b in de_d:
        if (b, a) not in de_d:
            if ring_dist[a] > 0:
                ring_dist[a] = 0
                bfs.append(a)
            if ring_dist[b] > 0:
                ring_dist[b] = 0
                bfs.append(b)
    hq = 0
    while hq < len(bfs):
        u = bfs[hq]
        hq += 1
        for w in d_adj[u]:
            if ring_dist[w] > ring_dist[u] + 1:
                ring_dist[w] = ring_dist[u] + 1
                bfs.append(w)

    # STAGE A: Global Laplace-Beltrami Harmonic Normal-Offset Solve (L + W_anc + W_apex) dn = W_anc * dn_target
    e0 = np.r_[D_tris[:, 0], D_tris[:, 1], D_tris[:, 2], D_tris[:, 1], D_tris[:, 2], D_tris[:, 0]]
    e1 = np.r_[D_tris[:, 1], D_tris[:, 2], D_tris[:, 0], D_tris[:, 0], D_tris[:, 1], D_tris[:, 2]]
    deg = np.maximum(1.0, np.bincount(e0, minlength=KD).astype(np.float64))

    N_sphere = np.zeros((KD, 3), dtype=np.float64)
    fn_sph = np.cross(D_sphere[D_tris[:, 1]] - D_sphere[D_tris[:, 0]], D_sphere[D_tris[:, 2]] - D_sphere[D_tris[:, 0]])
    for k in range(3):
        np.add.at(N_sphere, D_tris[:, k], fn_sph)
    N_sphere /= np.maximum(np.linalg.norm(N_sphere, axis=1, keepdims=True), 1e-12)

    dn_target = np.sum((near_p - D_sphere) * N_sphere, axis=1)
    ring_w_table = np.array([220.0, 85.0, 28.0, 8.0], dtype=np.float64)
    w_anc = np.zeros(KD, dtype=np.float64)
    for r_idx, rw in enumerate(ring_w_table):
        valid_collar = (ring_dist == r_idx) & (u_skin > 0.0028) & (d_to_skin < 0.012)
        w_anc[valid_collar] = rw

    w_apex = 0.06 * quintic_step(0.890, 0.928, D_sphere[:, 1]) * quintic_step(4.0, 10.0, ring_dist.astype(np.float64))
    dn = np.zeros(KD, dtype=np.float64)
    rhs_n = w_anc * dn_target
    inv_dn = 1.0 / (deg + w_anc + w_apex)
    for _ in range(900):
        nsum = np.zeros(KD, dtype=np.float64)
        np.add.at(nsum, e0, dn[e1])
        dn = (nsum + rhs_n) * inv_dn

    D_pos = D_sphere + dn[:, None] * N_sphere

    # Smooth C2 quintic tangential alignment across outer 3 collar rings so ring_dist == 0 lands directly on weld_skin_tris
    w_rim_tang = (1.0 - quintic_step(0.0, 3.2, ring_dist.astype(np.float64))) * np.maximum(
        quintic_step(0.0015, 0.0055, u_skin),
        ((np.abs(D_sphere[:, 0]) > 0.083) & (D_sphere[:, 1] < 0.848) & (D_sphere[:, 2] < -0.075)).astype(np.float64) * 0.85
    )
    w_rim_tang = np.where(ring_dist == 0, 1.0, w_rim_tang)
    D_pos = D_pos * (1.0 - w_rim_tang[:, None]) + weld_p * w_rim_tang[:, None]

    # STAGE B: Rim-pinned Taubin zero-shrinkage curvature fairing
    w_fair = quintic_step(0.4, 4.5, ring_dist.astype(np.float64))[:, None]
    for _ in range(18):
        for sk in (0.45, -0.466):
            nsum = np.zeros_like(D_pos)
            np.add.at(nsum, e0, D_pos[e1])
            D_pos += (sk * w_fair) * (nsum / deg[:, None] - D_pos)

    # Re-project final D_pos onto weld_bvh for exact flush outer rim (sealing behind both ears!), normals & colours
    D_near_col = np.zeros((KD, 3), dtype=np.float64)
    D_near_nrm = np.zeros((KD, 3), dtype=np.float64)
    D_bary_info = []
    for i in range(KD):
        loc, _, tidx, _ = weld_bvh.find_nearest(Vector(D_pos[i]))
        t_v = weld_skin_tris[tidx]
        np_loc = np.array([loc.x, loc.y, loc.z], dtype=np.float64)
        if ring_dist[i] == 0:
            D_pos[i] = np_loc
        bu, bv, bw = bary_weights(np_loc, P_ref[t_v[0]], P_ref[t_v[1]], P_ref[t_v[2]])
        D_bary_info.append((t_v[0], t_v[1], t_v[2], bu, bv, bw))
        D_near_col[i] = bu * C[t_v[0]] + bv * C[t_v[1]] + bw * C[t_v[2]]
        n_interp = bu * N_ref[t_v[0]] + bv * N_ref[t_v[1]] + bw * N_ref[t_v[2]]
        D_near_nrm[i] = n_interp / max(np.linalg.norm(n_interp), 1e-12)

    w_skirt = 1.0 - quintic_step(0.5, 5.5, ring_dist.astype(np.float64))
    w_skirt = np.where(ring_dist == 0, 1.0, w_skirt)

    # Laplace harmonic skin colour solve over D_tris anchored smoothly across the collar
    anchor_cw = np.where(ring_dist == 0, 800.0, 55.0 * (w_skirt ** 2))
    D_col = D_near_col.copy()
    med_skin = np.median(D_near_col[ring_dist <= 1], axis=0)
    D_col[anchor_cw < 1.0] = med_skin
    aw = anchor_cw[:, None]
    rhs_c = aw * D_near_col
    inv_dc = 1.0 / (deg[:, None] + aw)
    for _ in range(500):
        nsum = np.zeros_like(D_col)
        np.add.at(nsum, e0, D_col[e1])
        D_col = (nsum + rhs_c) * inv_dc

    # Smooth dome vertex normals blended C2-smoothly into exact barycentric skin normals at the outer rim
    D_N = np.zeros((KD, 3), dtype=np.float64)
    fn_d = np.cross(D_pos[D_tris[:, 1]] - D_pos[D_tris[:, 0]], D_pos[D_tris[:, 2]] - D_pos[D_tris[:, 0]])
    for k in range(3):
        np.add.at(D_N, D_tris[:, k], fn_d)
    D_N /= np.maximum(np.linalg.norm(D_N, axis=1, keepdims=True), 1e-12)
    D_N = D_N * (1.0 - w_skirt[:, None]) + D_near_nrm * w_skirt[:, None]
    D_N /= np.maximum(np.linalg.norm(D_N, axis=1, keepdims=True), 1e-12)

    # Gently tuck only the innermost scalp cut boundary vertices hl_bnd_verts by 0.35mm so they
    # never z-fight beneath the 14mm dome overlap collar (keeping 100% of skin_tris intact!)
    P_final_old = P_ref.copy()
    for v in hl_bnd_verts:
        P_final_old[v] -= N_ref[v] * 0.00035

    # Single-layer AO BVHTree: exclude any skin_tris centroid covered underneath dome interior
    dome_bvh = BVHTree.FromPolygons(D_pos.tolist(), D_tris.tolist(), all_triangles=True)
    uncovered_mask = np.ones(len(skin_tris), dtype=bool)
    for ti, (a, b, c) in enumerate(skin_tris):
        cen = (P_ref[a] + P_ref[b] + P_ref[c]) / 3.0
        if cen[1] > 0.680:
            _, _, _, dist_d = dome_bvh.find_nearest(Vector(cen))
            if dist_d is not None and dist_d < 0.0022:
                uncovered_mask[ti] = False

    ao_tris_old = np.vstack([robe_hands_tris, skin_tris[uncovered_mask]])
    used_old = np.unique(base_tris_all)
    remap_old = np.full(V, -1, dtype=np.int32)
    remap_old[used_old] = np.arange(len(used_old), dtype=np.int32)

    ao_P = np.vstack([P_ref, D_pos])
    ao_I = np.vstack([ao_tris_old, D_tris + V])
    single_bvh = BVHTree.FromPolygons(ao_P.tolist(), ao_I.tolist(), all_triangles=True)

    K = 72
    ray_dirs = []
    for k in range(K):
        z = 1.0 - 2.0 * (k + 0.5) / K
        a = k * 2.39996323
        r = math.sqrt(max(0.0, 1.0 - z * z))
        ray_dirs.append((r * math.cos(a), z, r * math.sin(a)))

    ray_cast = single_bvh.ray_cast

    def trace_ao_points(pts, nrms):
        out = np.zeros(len(pts), dtype=np.float64)
        for i in range(len(pts)):
            nx, ny, nz = float(nrms[i, 0]), float(nrms[i, 1]), float(nrms[i, 2])
            orig = Vector((float(pts[i, 0]) + nx * 0.0035, float(pts[i, 1]) + ny * 0.0035, float(pts[i, 2]) + nz * 0.0035))
            open_acc = 0.0
            for rx0, ry0, rz0 in ray_dirs:
                dx, dy, dz = rx0 + nx, ry0 + ny, rz0 + nz
                dl = math.sqrt(dx * dx + dy * dy + dz * dz)
                if dl < 1e-8:
                    open_acc += 1.0
                    continue
                hit, _, _, dist = ray_cast(orig, Vector((dx / dl, dy / dl, dz / dl)), 0.40)
                if hit is not None and dist < 0.40:
                    t = dist / 0.40
                    open_acc += t * t * (3.0 - 2.0 * t) * 0.8
                else:
                    open_acc += 1.0
            out[i] = open_acc / K
        return out

    A_old_used = trace_ao_points(P_ref[used_old], N_ref[used_old])
    A_old_full = np.ones(V, dtype=np.float64)
    A_old_full[used_old] = A_old_used

    A_dome = trace_ao_points(D_pos, D_N)
    for i in range(KD):
        ws = float(w_skirt[i])
        if ws > 0.01:
            v0, v1, v2, bu, bv, bw = D_bary_info[i]
            a_skin = bu * A_old_full[v0] + bv * A_old_full[v1] + bw * A_old_full[v2]
            A_dome[i] = A_dome[i] * (1.0 - ws) + a_skin * ws

    final_P = np.vstack([P_final_old[used_old], D_pos]).astype(np.float32)
    final_N = np.vstack([N_ref[used_old], D_N]).astype(np.float32)
    final_C = np.clip(np.vstack([C[used_old], D_col]), 0.0, 1.0).astype(np.float32)
    final_A = np.clip(np.concatenate([A_old_used, A_dome]), 0.0, 1.0).astype(np.float32)
    final_I = np.vstack([remap_old[base_tris_all], D_tris + len(used_old)]).astype(np.uint32)
    NF = len(final_P)

    with OUT_BIN.open('wb') as fh:
        fh.write(struct.pack('<II', NF, len(final_I)))
        fh.write(np.ascontiguousarray(final_P, dtype='<f4').tobytes())
        fh.write(np.ascontiguousarray(final_N, dtype='<f4').tobytes())
        fh.write(np.ascontiguousarray(final_C, dtype='<f4').tobytes())
        fh.write(np.ascontiguousarray(final_A, dtype='<f4').tobytes())
        fh.write(np.ascontiguousarray(final_I, dtype='<u4').tobytes())
    print(f'Saved {OUT_BIN}: verts={NF}, tris={len(final_I)}, dome_tris={len(D_tris)}, y_max={final_P[:,1].max():.4f} in {time.time()-t0:.2f}s', flush=True)


if __name__ == '__main__':
    main()
