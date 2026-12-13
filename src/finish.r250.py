# normals from the distance field's gradient, which robe covers which part of the body, packed for the page
# usage: python3 finish.py tag fig.json body.json out.b64
import sys, json, zlib, base64, numpy as np
from scipy import ndimage
from scipy.spatial import cKDTree
tag, figf, bodyf, outf = sys.argv[1:5]
d = json.load(open(tag + '-dec.json')); v = np.array(d['pos']).reshape(-1, 3); f = np.array(d['idx']).reshape(-1, 3)
sd = np.load(tag + '-sdf.npy'); nx, ny, nz, lo, V = json.load(open(tag + '-sdf.json')); lo = np.array(lo)
g = np.gradient(sd)
c = ((v - lo) / V - 0.5).T
nrm = np.stack([ndimage.map_coordinates(gi, c, order=1, mode='nearest') for gi in g], 1)
nrm /= np.linalg.norm(nrm, axis=1, keepdims=True) + 1e-12
fn = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]); al = (fn * nrm[f].mean(1)).sum(1)
print('winding agrees', (al > 0).mean().round(3))
if (al > 0).mean() < 0.5: f = f[:, [0, 2, 1]]
# which surface is under the robe: from the nearest point of the original pieces
F = json.load(open(figf)); P = np.array(F['pos']).reshape(-1, 3); part = np.array(F['part']); body = np.array(json.load(open(bodyf)))
tree = cKDTree(P[body]); _, nn = tree.query(v); pp = np.round(part[body][nn] * 10) / 10; L = v
e0 = np.array([0.07, 0.645]); e1 = np.array([-0.175, 0.37]); dr = (e1 - e0) / np.linalg.norm(e1 - e0); nr = np.array([-dr[1], dr[0]])
dd = ((L[:, :2] - e0) @ nr) * np.sign(np.array([0.08, -0.14]) @ nr)
bud = 'buddha' in figf
cov = np.where(pp == 6, (dd > 0).astype(float) * bud, np.where((pp == 0) | (pp == 8), 1.0, 0.0))
skn = (pp == 4).astype(float)
import os
if bud and os.environ.get('TONG'):
    # 雙領下垂: the robe over both shoulders and both arms; the breast between its two edges shows (its inner garment is drawn in the page)
    dl = np.abs(L[:, 0]) - (0.032 + 0.072 * np.clip((L[:, 1] - 0.36) / 0.30, 0, 1) ** 1.2)
    fr = np.clip(L[:, 2] / 0.04, 0, 1); op = (dl < 0) * (L[:, 1] > 0.36) * (fr > 0.5)
    cov = np.isin(pp, [0, 4, 6, 8]).astype(float) * (1 - op) * (L[:, 1] < 0.665)
    skn = np.zeros(len(v))
# soften the edge of the robe a little over the mesh, so its border is a clean line through the triangles
n = len(v); A = np.zeros(n); 
for it in range(2):
    s = np.zeros(n); k = np.zeros(n)
    for a, b in ((0, 1), (1, 2), (2, 0)):
        np.add.at(s, f[:, a], cov[f[:, b]]); np.add.at(k, f[:, a], 1)
    cov = 0.5 * cov + 0.5 * s / np.maximum(k, 1)
for it in range(3):
    s = np.zeros(n); k = np.zeros(n)
    for a, b in ((0, 1), (1, 2), (2, 0)):
        np.add.at(s, f[:, a], skn[f[:, b]]); np.add.at(k, f[:, a], 1)
    skn = 0.5 * skn + 0.5 * s / np.maximum(k, 1)
# order the triangles along a space-filling curve and the vertices by first use, so the indices run close together and pack small
cen = v[f].mean(1); cq = ((cen - v.min(0)) / (v.max(0) - v.min(0)) * 1023).astype(np.int64)
def spread(x):
    x = x & 0x3ff; x = (x | (x << 16)) & 0x30000ff; x = (x | (x << 8)) & 0x300f00f; x = (x | (x << 4)) & 0x30c30c3; return (x | (x << 2)) & 0x9249249
mort = spread(cq[:, 0]) | (spread(cq[:, 1]) << 1) | (spread(cq[:, 2]) << 2)
f = f[np.argsort(mort)]
order = []; seen = np.full(len(v), -1)
for t in f.ravel():
    if seen[t] < 0: seen[t] = len(order); order.append(t)
order = np.array(order); v = v[order]; nrm = nrm[order]; cov = cov[order]; skn = skn[order]; f = seen[f]
mn = v.min(0); mx = v.max(0); sz = mx - mn
q = np.round((v - mn) / sz * 4095).astype(np.uint16)
def oct(nv):
    p = nv[:, :2] / np.abs(nv).sum(1, keepdims=True)
    neg = nv[:, 2] < 0
    p[neg] = (1 - np.abs(p[neg][:, ::-1])) * np.where(p[neg] >= 0, 1, -1)
    return np.round(np.clip(p, -1, 1) * 127).astype(np.int8)
o = oct(nrm); cv = np.round(cov * 255).astype(np.uint8)
fi = f.astype(np.int64).ravel(); nxt = np.maximum.accumulate(np.concatenate([[0], fi[:-1] + 1]))
back = (nxt - fi).astype(np.int64)            # 0: a new vertex; k: the vertex k before the next new one
assert back.min() >= 0 and back.max() < 65536
ib = np.stack([back & 255, back >> 8], 1).astype(np.uint8)
qd = np.diff(np.concatenate([np.zeros((1, 3), np.int32), q.astype(np.int32)]), axis=0).astype(np.int16)
raw = qd.T.copy().tobytes() + cv.tobytes() + np.round(skn * 255).astype(np.uint8).tobytes() + ib.T.copy().tobytes() + o.tobytes()
co = zlib.compressobj(9, zlib.DEFLATED, -15); z = co.compress(raw) + co.flush()
meta = {'nm': 1, 'n': int(n), 'm': int(len(f)), 'lo': mn.round(6).tolist(), 'sz': sz.round(6).tolist()}
open(outf, 'w').write(json.dumps(meta) + '\n' + base64.b64encode(z).decode())

def zl(b): co = zlib.compressobj(9, zlib.DEFLATED, -15); return len(co.compress(b) + co.flush())
print('parts', zl(qd.T.copy().tobytes()), zl(o.tobytes()), zl(cv.tobytes()), zl(ib.T.copy().tobytes()))
print('verts', n, 'tris', len(f), 'raw', len(raw), 'deflate', len(z), 'b64', len(base64.b64encode(z)), 'cov mean', cov.mean().round(3))
