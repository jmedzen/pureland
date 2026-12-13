# the body as one signed distance field: the united pieces, a sloping trapezius from neck to shoulder, all softly blended,
# then the surface drawn out by marching cubes.  usage: python3 sdf.py occ.bin out_prefix sigma_vox
import sys, json, numpy as np
from scipy import ndimage
from skimage import measure
src, outp, SIG = sys.argv[1], sys.argv[2], float(sys.argv[3])
nx, ny, nz, lo, V = json.load(open(src + '.json')); lo = np.array(lo)
occ = np.frombuffer(open(src, 'rb').read(), np.uint8).reshape(nx, ny, nz).astype(bool)
occ = ndimage.binary_fill_holes(occ)
sd = (ndimage.distance_transform_edt(~occ) - ndimage.distance_transform_edt(occ)) * V
X = lo[0] + (np.arange(nx) + 0.5) * V; Y = lo[1] + (np.arange(ny) + 0.5) * V; Z = lo[2] + (np.arange(nz) + 0.5) * V
GX, GY, GZ = np.meshgrid(X, Y, Z, indexing='ij')
def capsule(a, b, r0, r1):
    a = np.array(a); b = np.array(b); ba = b - a
    px, py, pz = GX - a[0], GY - a[1], GZ - a[2]
    h = np.clip((px * ba[0] + py * ba[1] + pz * ba[2]) / ba.dot(ba), 0, 1)
    return np.sqrt((px - ba[0] * h) ** 2 + (py - ba[1] * h) ** 2 + (pz - ba[2] * h) ** 2) - (r0 + (r1 - r0) * h)
def smin(a, b, k):
    h = np.clip(0.5 + 0.5 * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h)
import os
if os.environ.get('ARM'):
    # slimmer arms: draw the surface in where the nearest original piece is an arm (bare or sleeved), less near the hands and the shoulder
    from scipy.spatial import cKDTree
    Fg = json.load(open(os.environ['FIG'])); Pp = np.array(Fg['pos']).reshape(-1, 3); pt = np.round(np.array(Fg['part']) * 10) / 10
    bd = np.array(json.load(open(os.environ['BODY']))); Pp = Pp[bd]; pt = pt[bd]
    band = np.abs(sd) < 0.03; pts = np.stack([GX[band], GY[band], GZ[band]], 1)
    _, nn = cKDTree(Pp).query(pts); arm = np.isin(pt[nn], [4.0, 8.0]).astype(np.float32)
    M = np.zeros(sd.shape, np.float32); M[band] = arm; B = band.astype(np.float32)
    M = ndimage.gaussian_filter(M, 4) / np.maximum(ndimage.gaussian_filter(B, 4), 1e-3)
    yk = np.clip((GY - 0.28) / 0.06, 0, 1) * 0.6 + 0.4
    yk *= 1 - 0.5 * np.clip((GY - 0.54) / 0.06, 0, 1)
    sd = sd + float(os.environ['ARM']) * M * yk
    del M, B, band, pts
TONG = bool(os.environ.get('TONG')); POST = None
def lapel(px, py):
    # 雙領下垂: the two edges of the robe come down from beside the neck over the breast, nearer together lower down
    return np.abs(px) - (0.032 + 0.072 * np.clip((py - 0.36) / 0.30, 0, 1) ** 1.2)
if TONG:
    # both shoulders and both arms under the robe: the robed left arm and its sleeve are mirrored onto the bare right arm
    sdm = sd[::-1, :, :].copy()
    mx = np.clip((-GX - 0.095) / 0.04, 0, 1) * np.clip((GY - 0.2) / 0.04, 0, 1) * (1 - np.clip((GY - 0.67) / 0.03, 0, 1))
    sd = sd * (1 - mx) + np.minimum(sd, sdm) * mx
    del sdm, mx
if os.environ.get('FOLD'):
    # the 袈裟 as real cloth: folds carved into the surface where the robe lies (the lap round the knees, the diagonal sweep
    # across the breast from the left shoulder, the soft falls down the left sleeve), so light and shadow fall in them truly
    from scipy.spatial import cKDTree
    Fg = json.load(open(os.environ['FIG'])); Pp = np.array(Fg['pos']).reshape(-1, 3); pt = np.round(np.array(Fg['part']) * 10) / 10
    bd = np.array(json.load(open(os.environ['BODY']))); Pp = Pp[bd]; pt = pt[bd]
    band = np.abs(sd) < 0.03; px, py, pz = GX[band], GY[band], GZ[band]
    _, nn = cKDTree(Pp).query(np.stack([px, py, pz], 1)); pp = pt[nn]
    e0 = np.array([0.07, 0.645]); e1 = np.array([-0.175, 0.37]); dr = (e1 - e0) / np.linalg.norm(e1 - e0); nr = np.array([-dr[1], dr[0]])
    dd = ((np.stack([px, py], 1) - e0) @ nr) * np.sign(np.array([0.08, -0.14]) @ nr)
    robe = np.where(pp == 6, (dd > 0).astype(float), np.where((pp == 0) | (pp == 8), 1.0, 0.0))
    if TONG:
        dl = lapel(px, py); fr = np.clip((pz + 0.0) / 0.04, 0, 1); op = (dl < 0) * (py > 0.36) * fr
        robe = np.where(np.isin(pp, [0, 4, 6, 8]), 1.0, 0.0) * (1 - op) * (py < 0.665)
    legs = 1 - np.clip((py - 0.2) / 0.06, 0, 1)
    slv = np.clip((px - 0.13) / 0.06, 0, 1) * np.clip((py - 0.24) / 0.06, 0, 1) * (1 - legs)
    lf = (0.5 + 0.5 * np.sin(np.arctan2(px, pz - 0.42) * 15 + 0.6 * np.sin(px * 25))) ** 2.2 * np.clip((pz - 0.02) / 0.15, 0, 1)
    lf = np.maximum(lf, 0.6 * (0.5 + 0.5 * np.sin(px * 38 + pz * 22 + 2 * np.sin(pz * 14))) ** 3)
    tf = (0.5 + 0.5 * np.sin(dd * 62 + np.sin((np.stack([px, py], 1) @ dr) * 10) * 1.3 + px * 8)) ** 2.0 * np.clip(dd / 0.04, 0, 1)
    sf = (0.5 + 0.5 * np.sin(py * 48 + pz * 30 + np.sin(px * 28) * 1.3)) ** 2.4
    if TONG:
        slv = np.clip((np.abs(px) - 0.13) / 0.06, 0, 1) * np.clip((py - 0.24) / 0.06, 0, 1) * (1 - legs)
        # on the breast the folds run beside the edges; on the back they hang from the shoulders in shallow curves
        tf = (0.5 + 0.5 * np.sin(dl * 95 + 2.2 * np.sin(py * 9))) ** 2.0 * np.clip((dl - 0.008) / 0.03, 0, 1) * np.exp(-np.maximum(dl - 0.02, 0) / 0.07)
        bk = (0.5 + 0.5 * np.sin((py + 2.6 * px ** 2) * 58)) ** 2.2 * np.clip((py - 0.3) / 0.08, 0, 1)
        tf = tf * fr + bk * (1 - fr)
    fold = (lf * legs + sf * slv + tf * (1 - legs) * (1 - slv)) * robe
    M = np.zeros(sd.shape, np.float32); M[band] = fold; B = band.astype(np.float32)
    M = ndimage.gaussian_filter(M, 1.2) / np.maximum(ndimage.gaussian_filter(B, 1.2), 1e-3)
    sd = sd - float(os.environ['FOLD']) * M
    if TONG:
        # the robe has a thickness: its edges stand a little proud of the breast, rolled like heavy silk; under them the inner garment
        # (僧祇支) rises to a hem across the chest, girdled a little lower by a sash
        R = np.zeros(sd.shape, np.float32)
        th = np.clip(dl / 0.006, 0, 1) * fr * (py > 0.3) * (py < 0.672)
        roll = np.exp(-((dl - 0.004) / 0.0045) ** 2) * fr * np.clip((py - 0.33) / 0.03, 0, 1) * np.clip((0.668 - py) / 0.012, 0, 1)
        inner = (dl < 0) * fr
        hem = np.exp(-((py - 0.505) / 0.004) ** 2) * inner * np.clip((-dl) / 0.006, 0, 1)
        sash = np.exp(-((py - 0.462) / 0.007) ** 2) * inner
        plea = (0.5 + 0.5 * np.sin(px * 160)) ** 3 * inner * (py < 0.5) * (py > 0.38) * 0.35
        cf = tf * fr * (1 - legs) * (1 - slv) * robe
        # on the back the cloth hangs from both shoulders in deepening curves gathered toward the small of the back, each fold its own
        # depth, a fine fold riding on the broad ones: carved crisp, after the blur, so the back of the robe is cloth and not a plain shell
        cyB = py + (2.6 + 1.4 * np.clip((0.62 - py) / 0.22, 0, 1)) * px ** 2 + 0.012 * np.sin(px * 23 + py * 7)
        BW = float(os.environ.get('BKW', '80')); bkF = ((0.5 + 0.5 * np.sin(cyB * BW)) ** 1.6 * (0.7 + 0.3 * np.sin(cyB * 23 + 1.3)) + 0.2 * (0.5 + 0.5 * np.sin(cyB * BW * 2.4 + px * 15)) ** 3)
        bkF = bkF * np.clip(-pz / 0.03, 0, 1) * (1 - legs) * (1 - slv) * robe * np.clip((0.64 - py) / 0.07, 0, 1) * np.clip((py - 0.27) / 0.04, 0, 1)
        R[band] = 0.005 * th + 0.0045 * roll + 0.0028 * hem + 0.0035 * sash + 0.0014 * plea + 0.0045 * cf + float(os.environ.get('BKF', '0.0045')) * bkF
        POST = ndimage.gaussian_filter(R, 0.9)
        del R
    del M, B, band
ADD = json.loads(sys.argv[4]) if len(sys.argv) > 4 else []
for c in ADD: sd = smin(sd, capsule(c[0], c[1], c[2], c[3]), c[4])
sd = ndimage.gaussian_filter(sd, SIG)
if POST is not None: sd = sd - POST   # the fine edges and folds of the robe, after the soft blending, so they stay crisp
np.save(outp + '-sdf.npy', sd.astype(np.float32)); json.dump([nx, ny, nz, list(lo), V], open(outp + '-sdf.json', 'w'))
v, f, n, _ = measure.marching_cubes(sd, 0.0, spacing=(V, V, V))
v += lo + 0.5 * V
json.dump({'pos': v.ravel().round(5).tolist(), 'idx': f[:, ::-1].ravel().tolist() if False else f.ravel().tolist()}, open(outp + '-mc.json', 'w'))
print('mc', len(v), len(f))
