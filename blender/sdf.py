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
    legs = 1 - np.clip((py - 0.2) / 0.06, 0, 1)
    slv = np.clip((px - 0.13) / 0.06, 0, 1) * np.clip((py - 0.24) / 0.06, 0, 1) * (1 - legs)
    lf = (0.5 + 0.5 * np.sin(np.arctan2(px, pz - 0.42) * 15 + 0.6 * np.sin(px * 25))) ** 2.2 * np.clip((pz - 0.02) / 0.15, 0, 1)
    lf = np.maximum(lf, 0.6 * (0.5 + 0.5 * np.sin(px * 38 + pz * 22 + 2 * np.sin(pz * 14))) ** 3)
    tf = (0.5 + 0.5 * np.sin(dd * 62 + np.sin((np.stack([px, py], 1) @ dr) * 10) * 1.3 + px * 8)) ** 2.0 * np.clip(dd / 0.04, 0, 1)
    sf = (0.5 + 0.5 * np.sin(py * 48 + pz * 30 + np.sin(px * 28) * 1.3)) ** 2.4
    fold = (lf * legs + sf * slv + tf * (1 - legs) * (1 - slv)) * robe
    M = np.zeros(sd.shape, np.float32); M[band] = fold; B = band.astype(np.float32)
    M = ndimage.gaussian_filter(M, 1.2) / np.maximum(ndimage.gaussian_filter(B, 1.2), 1e-3)
    sd = sd - float(os.environ['FOLD']) * M
    del M, B, band
ADD = json.loads(sys.argv[4]) if len(sys.argv) > 4 else []
for c in ADD: sd = smin(sd, capsule(c[0], c[1], c[2], c[3]), c[4])
sd = ndimage.gaussian_filter(sd, SIG)
np.save(outp + '-sdf.npy', sd.astype(np.float32)); json.dump([nx, ny, nz, list(lo), V], open(outp + '-sdf.json', 'w'))
v, f, n, _ = measure.marching_cubes(sd, 0.0, spacing=(V, V, V))
v += lo + 0.5 * V
json.dump({'pos': v.ravel().round(5).tolist(), 'idx': f[:, ::-1].ravel().tolist() if False else f.ravel().tolist()}, open(outp + '-mc.json', 'w'))
print('mc', len(v), len(f))
