# The Buddha's hands in 定印, sculpted as one distance field: palms up, the right resting on the left, the thumb tips meeting.
# Each finger has three joints, its own length and a gentle curl, the palm is soft and a little cupped, the thumb rises in a low arc.
# usage: python3 hands.py out_prefix
import sys, json, numpy as np
from scipy import ndimage
from skimage import measure
outp = sys.argv[1]
V = 0.0006; lo = np.array([-0.15, 0.215, 0.115]); hi = np.array([0.15, 0.312, 0.24])
nx, ny, nz = [int(round(x)) for x in (hi - lo) / V]
X = lo[0] + (np.arange(nx) + 0.5) * V; Y = lo[1] + (np.arange(ny) + 0.5) * V; Z = lo[2] + (np.arange(nz) + 0.5) * V
GX, GY, GZ = np.meshgrid(X, Y, Z, indexing='ij')
def cap(a, b, r0, r1, fy=1.0):
    a = np.array(a); b = np.array(b); ba = b - a; px, py, pz = GX - a[0], GY - a[1], GZ - a[2]
    h = np.clip((px * ba[0] + py * ba[1] + pz * ba[2]) / ba.dot(ba), 0, 1)
    return np.sqrt((px - ba[0] * h) ** 2 + ((py - ba[1] * h) * fy) ** 2 + (pz - ba[2] * h) ** 2) - (r0 + (r1 - r0) * h)
def ell(c, r):
    q = np.sqrt(((GX - c[0]) / r[0]) ** 2 + ((GY - c[1]) / r[1]) ** 2 + ((GZ - c[2]) / r[2]) ** 2); return (q - 1) * min(r)
def smin(a, b, k):
    h = np.clip(0.5 + 0.5 * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h)
def smax(a, b, k): return -smin(-a, -b, k)
sd = np.full(GX.shape, 1.0, np.float32)
for dirn, y0, z0, wx in ((-1, 0.243, 0.172, 0.088), (1, 0.2665, 0.175, -0.088)):   # set close, the upper hand's fingers lying right across the lower palm   # the left hand below (fingers toward -x), the right above
    kx = wx + dirn * 0.08   # the knuckles
    pc = [(wx + kx) / 2, y0, z0]
    palm = ell(pc, [0.043, 0.0128, 0.0325])   # a real hand's depth: about a sixth of its length, so the edge seen from the front is a hand, not a rod
    palm = smin(palm, ell([wx + dirn * 0.016, y0 - 0.0012, z0 + 0.001], [0.02, 0.0135, 0.024]), 0.008)   # the heel of the hand
    palm = smin(palm, ell([wx + dirn * 0.026, y0 + 0.0015, z0 + 0.02], [0.022, 0.0135, 0.0135]), 0.006)    # the mound under the thumb
    palm = smax(palm, -ell([pc[0] + dirn * 0.004, y0 + 0.0178, z0 - 0.002], [0.028, 0.008, 0.02]), 0.004)       # the hollow of the palm, a little cupped
    palm = smin(palm, cap([wx + dirn * 0.012, y0 - 0.002, z0], [-dirn * 0.127, y0 - 0.004, z0 - 0.002], 0.0185, 0.021, 1.2), 0.008)   # the wrist, running back into the sleeve
    h = palm; allf = None
    for o, ln, r in ((-0.0255, 0.054, 0.0078), (-0.0085, 0.066, 0.0089), (0.0088, 0.07, 0.0091), (0.0262, 0.063, 0.0086)):   # fuller fingers, a little shorter
        segs = (0.46, 0.3, 0.24); ang = 0.0; p = np.array([kx - dirn * 0.006, y0 + 0.001, z0 + o * 1.17]); rr = r
        for k, fr in enumerate(segs):
            ang += (0.06, 0.13, 0.17)[k] * (1.35 if dirn < 0 else 1.0)   # the lower hand's fingertips lift a little round the upper                               # each joint bends a little, the hand at rest
            d = np.array([dirn * np.cos(ang), np.sin(ang), o * 0.12]); d /= np.linalg.norm(d)
            q = p + d * ln * fr; r1 = rr * (0.93, 0.87, 0.78)[k]
            f_ = cap(p, q, rr, r1, 1.32)
            fing = f_ if k == 0 else smin(fing, f_, 0.0024)
            if k:
                fing = smax(fing, -ell(p + [0, rr * 0.95, 0], [rr * 0.3, rr * 0.22, rr * 1.2]), 0.0014)   # the crease across the finger at each joint, on the palm side that faces up
                fing = smin(fing, ell(p - [0, rr * 0.22, 0], [rr * 0.5, rr * 0.7, rr * 0.9]), 0.002)   # the knuckle, a little fuller than the bone either side
            m_ = (p + q) / 2
            fing = smin(fing, ell(m_ + [0, rr * 0.2, 0], [ln * fr * 0.4, rr * 0.7, rr * 0.88]), 0.0016)   # the soft pad of each joint on the palm side
            p = q; rr = r1
        fing = smin(fing, ell(p - [dirn * rr * 0.2, 0, 0], [rr * 1.05, rr * 0.88, rr * 0.98]), 0.0008)  # the rounded pad of the fingertip
        nc = p - [dirn * rr * 0.75, rr * 0.7, 0]                                                     # the nail on the back of the tip, facing down
        fing = smax(fing, -ell(nc - [0, rr * 0.18, 0], [rr * 0.95, rr * 0.16, rr * 0.82]), 0.0004)
        fing = smin(fing, ell(nc, [rr * 0.9, rr * 0.18, rr * 0.7]), 0.0003)   # flush with the finger, only its edge shows
        allf = fing if allf is None else smin(allf, fing, 0.0019)   # in 定印 the fingers lie closed side by side: they press together, a soft groove between
    h = smin(palm, allf, 0.0045)
    # the thumb: from the root of the palm, in a low arc toward the middle, its tip meeting the other thumb
    t0 = np.array([wx + dirn * 0.03, y0 + 0.006, z0 + 0.032]); t1 = np.array([wx + dirn * 0.054, y0 + 0.024, z0 + 0.04]); t2 = np.array([dirn * 0.012 + 0.0 * dirn, 0.2745, 0.2095])
    if dirn < 0: t2 = np.array([0.0038, 0.2915, 0.212])
    else: t2 = np.array([-0.0038, 0.2915, 0.212])   # the thumb tips meet high, so the two thumbs and the fingers make the clear oval of the 定印
    tm = t1 + (t2 - t1) * 0.5 + np.array([0, 0.003, 0.002])
    h = smin(h, cap(t0, t1, 0.0142, 0.0106, 1.12), 0.009)
    h = smin(h, ell(t1 + [0, 0.0016, 0], [0.0095, 0.0092, 0.0098]), 0.002)   # the knuckle at the root of the thumb, standing a little proud
    h = smin(h, ell(tm + [0, 0.0012, 0], [0.0082, 0.0084, 0.0086]), 0.0016)   # and the joint in the middle
    th_ = smin(cap(tm, t2, 0.0092, 0.008, 1.08), ell(t2 - [dirn * 0.002, 0, 0], [0.0085, 0.0075, 0.0082]), 0.0008)   # the last joint and the soft pad of the tip
    h = np.minimum(h, smax(smin(cap(t1, tm, 0.0103, 0.0093), th_, 0.0015), -ell(tm + [0, 0.0089, 0], [0.0018, 0.0012, 0.006]), 0.0006))   # with a crease at the joint
    h = smin(h, ell(t2, [0.008, 0.0074, 0.0078]), 0.001)
    # the thumbnail on the back of the tip, facing up and out: a shallow oval set into the skin with a fine lip
    tn = t2 + np.array([dirn * 0.0038, 0.0048, 0.0028])
    h = smax(h, -ell(tn + [0, 0.0012, 0], [0.0046, 0.0006, 0.004]), 0.0006)   # only a whisper of a nail: deeper, it reads as a hole at the thumb tips
    sd = np.minimum(sd, h)
sd = ndimage.gaussian_filter(sd, 0.5)
np.save(outp + '-sdf.npy', sd.astype(np.float32)); json.dump([nx, ny, nz, list(lo), V], open(outp + '-sdf.json', 'w'))
v, f, n, _ = measure.marching_cubes(sd, 0.0, spacing=(V, V, V)); v += lo + 0.5 * V
json.dump({'pos': v.ravel().round(6).tolist(), 'idx': f.ravel().tolist()}, open(outp + '-mc.json', 'w'))
print('mc', len(v), len(f))
