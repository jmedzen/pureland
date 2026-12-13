# The face, re-sculpted as a relief over the head (after the Gupta and Tang seated images and the 觀經's 相好):
# a full oval; a crisp brow arc like the new moon flowing into a straight nose; deep soft orbits holding
# large heavy upper lids over the downcast eyes; full cheeks; a short full mouth on a gently forward muzzle; a round chin.
# usage: python3 face2.py out_prefix [json params]
import sys, json, numpy as np
from scipy import ndimage
from skimage import measure
outp = sys.argv[1]; P = json.loads(sys.argv[2]) if len(sys.argv) > 2 else {}
g = lambda k, d: P.get(k, d)
V = 0.0008; lo = np.array([-0.104, 0.655, -0.105]); hi = np.array([0.104, 0.895, 0.125])
nx, ny, nz = [int(round(x)) for x in (hi - lo) / V]
X = lo[0] + (np.arange(nx) + 0.5) * V; Y = lo[1] + (np.arange(ny) + 0.5) * V; Z = lo[2] + (np.arange(nz) + 0.5) * V
def sm(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
GX, GY, GZ = np.meshgrid(X, Y, Z, indexing='ij')
k = np.exp(-((GY - 0.737) / 0.03) ** 2); kz = np.where(GZ > 0, 1.0, 0.3)
z0 = GZ / (1 + 0.04 * k * kz)
fx = 1 + 0.02 * k - 0.175 * sm(0.775, 0.685, GY) * (0.5 + 0.5 * sm(-0.07, 0.03, z0)) - 0.075 * sm(0.81, 0.755, GY) - 0.06 * sm(0.83, 0.77, GY) * sm(-0.01, 0.06, z0)
x0 = GX / fx
f = np.sqrt((x0 / 0.088) ** 2 + ((GY - 0.775) / 0.106) ** 2 + ((z0 - 0.005) / 0.094) ** 2) - 1
gx, gy, gz = np.gradient(f, V)
sd = f / np.maximum(np.sqrt(gx * gx + gy * gy + gz * gz), 1e-6)
del gx, gy, gz, f, k, kz, z0, fx, x0, GX, GY, GZ
# ---- the relief, a height over the face (outward +), on the (x, y) plane ----
x = X[:, None]; y = Y[None, :]; ax = np.abs(x)
G = lambda cx, cy, rx, ry: np.exp(-((x - cx) / rx) ** 2 - ((y - cy) / ry) ** 2)
H = np.zeros((nx, ny))
EX, EY = g('ex', 0.0335), g('ey', 0.7715)
# the brow arc: from the root of the nose up and out over the eye and down to the temple
t = np.clip((ax - 0.007) / 0.058, 0, 1)
yb = 0.7885 + g('barc', 0.0075) * np.sin(np.pi * np.minimum(1, t * 1.08)) - 0.0065 * t
# the orbit: everything under the brow arc set back, with a crisp turn at the brow and a soft rise into the cheek
sock = sm(yb + 0.0012, yb - g('bsharp', 0.0068), y) * (1 - sm(EY - 0.001, EY - 0.019, y)) * sm(0.006, 0.0135, ax) * (1 - sm(0.048, 0.076, ax)) * (1 - 0.35 * sm(0.03, 0.06, ax))
H -= g('sdep', 0.0088) * sock
# the upper lid, the full curve of the eyeball under it
for s in (1, -1):
    e = 1 - ((x - s * EX) / g('lw', 0.0205)) ** 2 - ((y - (EY + 0.0018)) / g('lh', 0.0135)) ** 2
    H += g('lb', 0.0074) * np.sqrt(np.clip(e, 0, 1)) * (0.75 + 0.25 * sm(-0.004, 0.004, y - EY))
# the lid line (long, gently bowed, the outer corner a little up) and the sliver of eye beneath it
t2 = (ax - EX) / g('ew', 0.0195); inside = np.clip(1 - t2 * t2, 0, 1)
yL = EY - 0.0004 + 0.0011 * t2 + 0.0013 * inside
hO = g('open', 0.0021) * inside ** 0.75
band = sm(yL + 0.0004, yL - 0.0003, y) * sm(yL - hO - 0.0016, yL - hO + 0.0002, y) * sm(1.04, 0.86, np.abs(t2))
H -= g('odep', 0.0024) * band
H += 0.0006 * np.exp(-((y - (yL + 0.0007)) / 0.0007) ** 2) * sm(1.0, 0.8, np.abs(t2))   # the margin of the upper lid
H += 0.0007 * np.exp(-((y - (yL - hO - 0.0032)) / 0.0032) ** 2) * sm(0.95, 0.55, np.abs(t2))   # the soft lower lid
# cheeks, full and smooth, and the plane under the eyes rising to them
for s in (1, -1): H += g('cheek', 0.0042) * G(s * 0.045, 0.749, 0.021, 0.019)
# the muzzle: the mouth sits on a gentle forward curve
H += g('muz', 0.0045) * np.exp(-(x / 0.028) ** 2) * sm(0.697, 0.712, y) * (1 - sm(0.738, 0.752, y))
# the chin, round and a little forward
H += g('chin', 0.0042) * G(0, 0.706, 0.017, 0.0105)
H -= 0.0018 * G(0, 0.7162, 0.012, 0.0022)          # the hollow under the lower lip
# the corners of the mouth tucked in and lifted: the quiet smile
for s in (1, -1): H -= 0.0016 * G(s * 0.0215, 0.7292, 0.0028, 0.0028)
H = ndimage.gaussian_filter(H, 0.6)
zfront = sm(-0.01, 0.045, Z)[None, None, :]
sd = sd - H[:, :, None] * zfront
# the front surface height, to set the nose and lips upon it
ins = sd < 0; anyin = ins.any(2); last = nz - 1 - np.argmax(ins[:, :, ::-1], axis=2)
front = np.full((nx, ny), -1.0); front[anyin] = Z[last[anyin]]; del ins
fz = ndimage.gaussian_filter(front, 3)
GX, GY, GZ = np.meshgrid(X, Y, Z, indexing='ij')
def zs(px, py):
    i = int(np.clip((px - lo[0]) / V - 0.5, 0, nx - 1)); j = int(np.clip((py - lo[1]) / V - 0.5, 0, ny - 1)); return fz[i, j]
def ellip(c, r):
    q = np.sqrt(((GX - c[0]) / r[0]) ** 2 + ((GY - c[1]) / r[1]) ** 2 + ((GZ - c[2]) / r[2]) ** 2); return (q - 1) * min(r)
def smin(a, b, kk):
    h = np.clip(0.5 + 0.5 * (b - a) / kk, 0, 1); return b + (a - b) * h - kk * h * (1 - h)
def smax(a, b, kk): return -smin(-a, -b, kk)
# the nose: straight from between the brows (鼻高修直), narrow at the bridge, a full rounded tip, small wings
zr = zs(0, 0.789); zt = zs(0, 0.751); NT = g('ntip', 0.0112); NL = g('nlen', 0.038)
for t in np.linspace(0, 1, 20):
    yy = 0.789 - NL * t; zz = zr - 0.002 + (zt + NT - (zr - 0.002)) * t ** 0.95; r = 0.0052 + 0.003 * t ** 2
    sd = smin(sd, ellip([0, yy, zz - r * 0.62], [r * (0.95 + 0.2 * t), r * 1.2, r]), 0.0052 - 0.0022 * t)
yt = 0.789 - NL
sd = smin(sd, ellip([0, yt + 0.0004, zt + NT - 0.0034], [0.0068, 0.0062, 0.0062]), 0.0032)
for s in (1, -1):
    sd = smin(sd, ellip([s * 0.0088, yt - 0.0012, zt + NT - 0.0092], [0.0054, 0.0047, 0.0055]), 0.0032)
    sd = smax(sd, -ellip([s * 0.0142, yt - 0.0004, zt + NT - 0.009], [0.0011, 0.005, 0.0036]), 0.0011)
    sd = smax(sd, -ellip([s * 0.0068, yt - 0.0056, zt + NT - 0.0058], [0.003, 0.0014, 0.003]), 0.001)
# the lips: a full upper lip with its bow, a fuller lower lip, the line between them a long gentle curve
ym = g('ym', 0.7282); zm = zs(0, ym); LW = g('lipw', 0.0205)
sd = smin(sd, ellip([0, ym + 0.0046, zm - 0.0006], [LW, 0.0048, 0.0072]), 0.0028)
for s in (1, -1): sd = smin(sd, ellip([s * 0.0046, ym + 0.006, zm + 0.0001], [0.0068, 0.0032, 0.0056]), 0.0018)
sd = smin(sd, ellip([0, ym - 0.0048, zm - 0.0008], [LW * 0.82, 0.0056, 0.0078]), 0.0028)
for t in np.linspace(-1, 1, 15):
    lx = LW * 1.02 * t; ly = ym + 0.0028 * t * t
    sd = smax(sd, -ellip([lx, ly, zs(lx, ly) + 0.0032], [0.0024, 0.00065 + 0.00025 * (1 - t * t), 0.0062]), 0.0006)
sd = smax(sd, -ellip([0, ym + 0.0115, zm + 0.0042], [0.0032, 0.0038, 0.0038]), 0.0014)   # the philtrum
sd = ndimage.gaussian_filter(sd, 0.85)
np.save(outp + '-sdf.npy', sd.astype(np.float32)); json.dump([nx, ny, nz, list(lo), V], open(outp + '-sdf.json', 'w'))
v, f, n, _ = measure.marching_cubes(sd, 0.0, spacing=(V, V, V)); v += lo + 0.5 * V
json.dump({'pos': v.ravel().round(6).tolist(), 'idx': f.ravel().tolist()}, open(outp + '-mc.json', 'w'))
json.dump({'EX': EX, 'EY': EY, 'yt': yt, 'ym': ym, 'LW': LW}, open(outp + '-meta.json', 'w'))
print('mc', len(v), len(f))
