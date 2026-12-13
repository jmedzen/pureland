# The face, sculpted as a signed distance field after the 相好 of the 觀經 and the classic seated images:
# 面如滿月 a full round face; brows long and arched like the new moon, their edge crisply carved; eyes long and half-closed (垂目),
# heavy upper lids gazing down, set under the brow; 鼻高修直 a high straight nose from the brow to a full tip;
# 唇色赤好如頻婆果 full lips with a clear bow and a gently lifted corner; a soft round chin; full cheeks.
# usage: python3 face.py out_prefix
import sys, json, numpy as np
from scipy import ndimage
from skimage import measure
outp = sys.argv[1]
V = 0.0008; lo = np.array([-0.104, 0.655, -0.105]); hi = np.array([0.104, 0.895, 0.125])
nx, ny, nz = [int(round(x)) for x in (hi - lo) / V]
X = lo[0] + (np.arange(nx) + 0.5) * V; Y = lo[1] + (np.arange(ny) + 0.5) * V; Z = lo[2] + (np.arange(nz) + 0.5) * V
GX, GY, GZ = np.meshgrid(X, Y, Z, indexing='ij')
def sm(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
# the head: the same full ellipsoid as before, cheeks full and the jaw drawn in toward the chin
k = np.exp(-((GY - 0.737) / 0.03) ** 2); kz = np.where(GZ > 0, 1.0, 0.3)
z0 = GZ / (1 + 0.04 * k * kz)
fx = 1 + 0.02 * k - 0.175 * sm(0.775, 0.685, GY) * (0.5 + 0.5 * sm(-0.07, 0.03, z0)) - 0.075 * sm(0.81, 0.755, GY) - 0.06 * sm(0.83, 0.77, GY) * sm(-0.01, 0.06, z0)   # the face itself narrower than the skull: the cheeks drawn in toward the front, an oval, not a moon-faced disc
x0 = GX / fx
f = np.sqrt((x0 / 0.088) ** 2 + ((GY - 0.775) / 0.106) ** 2 + ((z0 - 0.005) / 0.094) ** 2) - 1
gx, gy, gz = np.gradient(f, V)
sd = f / np.maximum(np.sqrt(gx * gx + gy * gy + gz * gz), 1e-6)
del gx, gy, gz, f, k, kz, z0, fx, x0
# the front surface height, to place the features on it
front = np.full((nx, ny), -1.0)
ins = sd < 0
anyin = ins.any(2); last = nz - 1 - np.argmax(ins[:, :, ::-1], axis=2)
front[anyin] = Z[last[anyin]]
del ins
fz = ndimage.gaussian_filter(front, 3)
def zs(x, y):
    i = np.clip(((x - lo[0]) / V - 0.5).astype(int), 0, nx - 1); j = np.clip(((y - lo[1]) / V - 0.5).astype(int), 0, ny - 1); return fz[i, j]
def ellip(c, r):
    q = np.sqrt(((GX - c[0]) / r[0]) ** 2 + ((GY - c[1]) / r[1]) ** 2 + ((GZ - c[2]) / r[2]) ** 2)
    return (q - 1) * min(r)
def smin(a, b, kk):
    h = np.clip(0.5 + 0.5 * (b - a) / kk, 0, 1); return b + (a - b) * h - kk * h * (1 - h)
def smax(a, b, kk): return -smin(-a, -b, kk)
P = json.loads(sys.argv[2]) if len(sys.argv) > 2 else {}
g = lambda key, dflt: P.get(key, dflt)
for s in (1, -1):
    ex, ey = 0.035 * s, 0.7745
    ze = zs(np.array(ex), np.array(ey))
    # the socket: a broad shallow hollow under the brow, deepest at the inner corner, so the lid sits in soft shadow
    sd = smax(sd, -ellip([ex - 0.002 * s, ey + 0.003, ze + g('sock', 0.0108)], [0.028, 0.0165, 0.0165]), 0.015)
    # the long upper lid of the downcast eye (almond): a broad gentle swell, its lower edge long and nearly level
    sd = smin(sd, ellip([ex, ey + 0.0012, ze - 0.0094], [0.024, 0.0095, 0.0118]), 0.011)
    # the brow, a long thin arc like the new moon: a low ridge with a crisp upper edge, apart at the root of the nose
    for t in np.linspace(0, 1, 18):
        bx = s * (0.009 + 0.058 * t); by = 0.7875 + 0.0085 * np.sin(np.pi * min(1, t * 1.15)) - 0.004 * t
        r = 0.0036 * (0.55 + 0.45 * np.sin(np.pi * (0.15 + 0.8 * t)))
        sd = smin(sd, ellip([bx, by + r * 0.35, zs(np.array(bx), np.array(by + r * 0.35)) - r * 1.25], [r * 2.4, r * 1.25, r * 0.8]), 0.007)   # low, a crisp turn of the plane rather than a raised rope
for s in (1, -1):
    # the soft lower lid and the full cheek beneath
    sd = smin(sd, ellip([s * 0.035, 0.7655, zs(np.array(0.035), np.array(0.7655)) - 0.0085], [0.022, 0.009, 0.0085]), 0.017)   # low and soft, so it does not read as a bag under the eye
# the nose: high and straight from the brow (鼻高修直), a full tip, the wings of the nostrils
zr = zs(np.array(0.0), np.array(0.79)); zt = zs(np.array(0.0), np.array(0.749))
for t in np.linspace(0, 1, 18):
    y = 0.792 - 0.043 * t; z = zr - 0.0045 + (zt + 0.0135 - (zr - 0.0045)) * t ** 0.9; r = 0.0058 + 0.0038 * t ** 2
    sd = smin(sd, ellip([0, y, z - r * 0.6], [r * (1.05 + 0.2 * t), r * 1.2, r]), 0.0058 - 0.0026 * t)   # broad and soft where it rises from the brows
sd = smin(sd, ellip([0, 0.7482, zt + 0.0098], [0.0078, 0.0071, 0.007]), 0.0035)
for s in (1, -1):
    sd = smin(sd, ellip([s * 0.0098, 0.746, zt + 0.0032], [0.006, 0.0052, 0.006]), 0.0035)
    sd = smax(sd, -ellip([s * 0.0158, 0.7468, zt + 0.0035], [0.0012, 0.0055, 0.004]), 0.0012)   # the crease round each wing
    sd = smax(sd, -ellip([s * 0.0076, 0.7418, zt + 0.0072], [0.0032, 0.0016, 0.0034]), 0.0012)   # the nostril, softly
# the planes of the face: full cheekbones under the eyes, 
for s in (1, -1):
    sd = smin(sd, ellip([s * 0.049, 0.754, zs(np.array(0.049), np.array(0.754)) - 0.0115], [0.024, 0.02, 0.012]), 0.03)   # melting into the lower lid with no groove between

# the lips: a full upper lip with its bow, a fuller lower lip, the line between, the corners tucked and lifted a little
zm = zs(np.array(0.0), np.array(0.728))
sd = smin(sd, ellip([0, 0.7322, zm - 0.0005], [0.0185, 0.0052, 0.0075]), 0.003)
for s in (1, -1): sd = smin(sd, ellip([s * 0.0045, 0.7335, zm + 0.0002], [0.007, 0.0035, 0.006]), 0.002)   # the bow of the upper lip
sd = smin(sd, ellip([0, 0.7228, zm - 0.001], [0.0155, 0.0058, 0.0085]), 0.003)
for t in np.linspace(-1, 1, 13):
    x = 0.0185 * t; y = 0.7276 + 0.0035 * t * t
    sd = smax(sd, -ellip([x, y, zs(np.array(x), np.array(y)) + 0.003], [0.0025, 0.0007, 0.006]), 0.0006)
sd = smax(sd, -ellip([0, 0.7385, zm + 0.0045], [0.0035, 0.004, 0.004]), 0.0015)   # the philtrum
sd = smax(sd, -ellip([0, 0.7165, zm + 0.0015], [0.012, 0.0022, 0.004]), 0.002)   # the hollow under the lower lip
# the chin: round and full
sd = smin(sd, ellip([0, 0.707, zs(np.array(0.0), np.array(0.707)) - 0.007], [0.019, 0.012, 0.012]), 0.006)
# the half-closed eyes (垂目): an almond opening under the heavy lid, the curve of the eyeball in it, a crisp lid margin above;
# the outer corner drawn a little up toward the temple, the inner corner a soft point by the nose
for s in (1, -1):
    for t in np.linspace(-1, 1, 23):
        lx = s * (0.035 + 0.0205 * t); ly = 0.7703 + 0.0014 * t + 0.0011 * (1 - t * t)
        w = 0.00055 + 0.0021 * (1 - t * t) ** 0.8
        zz = zs(np.array(lx), np.array(ly))
        sd = smax(sd, -ellip([lx, ly, zz + 0.0016], [0.0024, w, 0.0042]), 0.0005)
        if abs(t) < 0.92: sd = smin(sd, ellip([lx, ly + w + 0.0004, zz - 0.0004], [0.0024, 0.0008, 0.0012]), 0.0006)   # the lid margin
    sd = smin(sd, ellip([s * 0.0352, 0.7703, zs(np.array(0.0352), np.array(0.7703)) - 0.0122], [0.0185, 0.0085, 0.0105]), 0.0008)   # the eyeball, seen as a sliver
sd = ndimage.gaussian_filter(sd, 0.9)
np.save(outp + '-sdf.npy', sd.astype(np.float32)); json.dump([nx, ny, nz, list(lo), V], open(outp + '-sdf.json', 'w'))
v, f, n, _ = measure.marching_cubes(sd, 0.0, spacing=(V, V, V)); v += lo + 0.5 * V
json.dump({'pos': v.ravel().round(6).tolist(), 'idx': f.ravel().tolist()}, open(outp + '-mc.json', 'w'))
print('mc', len(v), len(f))
