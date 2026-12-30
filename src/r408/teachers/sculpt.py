"""Rebuild just the two eyelids and closed lips of each mounted teacher.

All coordinates are local to the supplied sculptures, before the seat and
world transforms. The calibrated surfaces and their UVs go into the GLB.
The game uses its normal painted-statue material without any extra passes.
"""
import json
from pathlib import Path
import subprocess

import numpy as np
from scipy.interpolate import RBFInterpolator, PchipInterpolator
from scipy.spatial import Delaunay

# Calipers in thousandths of the full height. Eyes run from nose to temple.
# Rows: centre X, centre Y, half width, then nine depth samples across the
# feature. The last row is the mouth, sampled from left to right.
FRAMES = {
    'wenshu': (
        (-29.55, 857.05, 10.65, [49.6, 50.8, 51.6, 51.3, 49.9, 47.9, 45.2, 42.0, 38.7]),
        (13.95, 857.25, 10.65, [48.7, 50.0, 51.0, 51.2, 50.1, 48.0, 45.3, 42.0, 38.3]),
        (-7.2, 821.65, 14.55, [49.9, 50.6, 51.55, 52.0, 52.2, 52.25, 51.9, 51.2, 50.4])),
    'puxian': (
        (-9.7, 874.30, 9.05, [40.6, 41.15, 41.55, 41.5, 41.15, 40.1, 38.3, 35.9, 32.8]),
        (28.95, 874.00, 9.05, [40.6, 41.2, 41.45, 41.4, 40.85, 39.65, 37.85, 35.5, 32.3]),
        (10.1, 842.65, 12.65, [43.35, 44.6, 45.8, 46.3, 46.55, 46.5, 46.1, 45.1, 44.15]))
}


def outline(p, faces):
    """The outer loop around the old feature. Small interior slits go away."""
    edges = faces[:, [0, 1, 1, 2, 2, 0]].reshape(-1, 2)
    _, first, ids = np.unique(p[edges.ravel()], axis=0, return_index=True, return_inverse=True)
    ids = ids.reshape(-1, 2)
    _, pick, count = np.unique(np.sort(ids, axis=1), axis=0, return_index=True, return_counts=True)
    border = ids[pick[count == 1]]
    # The outside loop is the only one reaching the lowest point of this cut.
    back = edges.ravel()[first]
    a = border.ravel()[p[back[border.ravel()], 1].argmin()]
    loop = [a]
    while True:
        b, = border[border[:, 0] == loop[-1], 1]
        if b == a: break
        assert b not in loop
        loop.append(b)
    return back[loop]


def inside(xy, ring, gap=0.):
    a = ring
    e = np.roll(ring, -1, axis=0) - a
    d = xy[:,None] - a
    t = np.clip((d*e).sum(2)/(e*e).sum(1), 0, 1)
    dist = np.linalg.norm(d-t[:,:,None]*e, axis=2).min(1)
    y = d[:,:,1]
    across = (y >= 0) != (y >= e[:,1])
    right = d[:,:,0] < e[:,0]*y/np.where(e[:,1]!=0, e[:,1], 1)
    return (dist >= gap) & np.logical_xor.reduce(across & right, axis=1)


# The right hall Maitreya exposes about a quarter of an eye half-width.
# Use the same lid curves for both sculpting and colouring.
def lids(x):
    upper = .069 + .066*x + .051*x*x - .017*np.exp(-((x+.88)/.14)**2)
    lower = upper - .255*np.maximum(0.,1.-x*x)**.76*(1.-.23*x)
    return upper, lower


# Based on the lip seam measured in ../smile.py. Round the middle and
# raise the corners a little to read from the lower, listening position.
LIP_LINE = PchipInterpolator([0,.2,.4,.6,.8,1,1.2,1.5],
                             [0,.051,.101,.144,.194,.261,.252,.18])


def mouth(x):
    a = (np.sqrt(x*x+.0324)-.18)/.836
    return LIP_LINE(a)*1.10


def relief(x, y, lip):
    # Closed, unbroken contact lines. Upper lids roll over the eyes, and the
    # lower lids support them where the cheeks rise into the smile.
    def bell(q): return np.exp(-q*q)
    if lip:
        a = np.abs(x)
        h = y - mouth(x)
        span = np.maximum(0,1.-a*a)**1.35
        ridge = .112*bell((h-.162)/.195) + .121*bell((y+.19-.084*a*a)/.212) - .039*bell(h/.081)
        return span*ridge - .036*bell((a-1.)/.17)*bell(h/.148) + .025*bell((a-1.12)/.35)*bell((h-.067)/.36)
    upper,lower = lids(x)
    zone = np.exp(-(x/.93)**4)
    return zone*(.121*bell((y-upper-.245)/.279) - .044*bell((y-upper)/.066)
                 + .055*bell((y-lower+.035)/.095) - .035*bell((y-lower+.211)/.198))


def surface(p, loop, xy, rows, w, lip):
    # Thin plates through the old cheek and socket boundaries, supported by
    # depth calipers along each feature.
    samples = np.linspace(-1.,1.,len(rows))
    axis = mouth(samples) if lip else np.zeros_like(samples)
    xp = np.c_[samples,axis]
    z0 = p[loop,2]/w
    zfit = RBFInterpolator(np.r_[xy[loop],xp],np.r_[z0,np.array(rows)/w],smoothing=.001)
    def z(q):
        return zfit(q)+relief(q[:,0],q[:,1],lip)
    return z


def layout(name, part):
    # Three new UV islands, in the unused top margin of the supplied atlas.
    if name == 'wenshu':
        return (1056 + 336*part, 8, 336, 140, 77, 54 if part == 2 else 39)
    return (3272 + 224*part, 8, 224, 176, 48, 72 if part == 2 else 51)


def area(p, frame, side):
    cx, cy, w, _ = frame
    xy = (p[:,:2] - [cx, cy])*[(side or 1)/w, 1/w]
    X, Y = xy.T
    cut = (np.abs(X/1.43)**3 + np.abs(Y/(.77 if side else .64))**3 < 1) & (p[:,2] > 19)
    return xy, cut


# On Puxian only, the eyebrow on the viewer's left has a second tail.
# Keep the same geometry. Give those facets their own area above the robe.
BROW = (248, 16, 176, 96, 2410, 2006)


def pigment(name, p, uv, index, source):
    # Evaluate the original mesh's UV coordinates under each new island,
    # so the procedural material meets the existing skin around its rim.
    t = index.reshape(-1,3)
    p = p.astype(float)*1000
    old_uv = uv[t]*4096
    lo,hi = old_uv.min(1),old_uv.max(1)
    boxes, streams = [], []

    def reserve(box):
        x,y,w,h = box[:4]
        touched = (hi[:,0]>=x) & (lo[:,0]<x+w) & (hi[:,1]>=y) & (lo[:,1]<y+h)
        assert not touched.any(), f'{name}: detail overlaps original UVs'
        for a,b,c,d in boxes:
            assert x+w<=a or y+h<=b or x>=a+c or y>=b+d
        boxes.append(box[:4])

    for i,side in enumerate([-1,1,0]):
        box = layout(name,i)
        _,_,W,H,sx,sy = box
        reserve(box)
        xy,cut = area(p,FRAMES[name][i],side)
        old = np.unique(t[cut[t].any(1)])
        keys = np.unique(xy[old], axis=0,return_index=True)[1]
        texture = RBFInterpolator(xy[old[keys]],uv[old[keys]],smoothing=.037)
        x,y = np.meshgrid((np.arange(W)+.5-W*.5)/sx,(H*.5-.5-np.arange(H))/sy)
        points = np.c_[x.ravel(),y.ravel()]
        orig = texture(points)*4096
        u,l = lids(x.ravel()) if side else (mouth(x.ravel()),np.zeros(x.size))
        streams.append(np.c_[points,orig,u,l].astype('<f4').tobytes())
    if name=='puxian':
        _,_,W,H,x0,y0 = BROW
        reserve(BROW)
        x,y = np.meshgrid(x0+np.arange(W)+.5,y0+np.arange(H)+.5)
        streams.append(np.c_[x.ravel(),y.ravel(),x.ravel(),y.ravel(),5124.5-x.ravel(),y.ravel()].astype('<f4').tobytes())
    spec = json.dumps(dict(name=name, boxes=boxes))
    result = subprocess.run(['node', Path(__file__).with_name('pigment.cjs'), spec],
        input=source + b''.join(streams),stdout=subprocess.PIPE,check=True)
    assert len(result.stdout)==len(source)
    return result.stdout


def feature(p, n, uv, t, frame, side, box):
    cx, cy, w, rows = frame
    lip = side == 0
    sign = side or 1
    xy,keep = area(p,frame,side)
    mask = keep[t].any(1)
    loop = outline(p,t[mask])
    rim = xy[loop]
    z = surface(p,loop,xy,rows,w,lip)
    # Rings run along the smile line and the two eyelid margins.
    if lip:
        x = np.linspace(-1.21,1.21,25)
        y = mouth(x)[:,None] + [-.8,-.58,-.44,-.31,-.19,-.098,-.047,0,.06,.12,.195,.28,.42,.58]
    else:
        x = np.linspace(-1.2,1.2,21)
        u,l = lids(x)
        y = np.c_[l-.55,l-.33,l-.185,l-.064,l,(l+u)*.5,u,u+.062,u+.15,u+.26,u+.4,u+.61]
    inner = np.c_[np.repeat(x,y.shape[1]),y.ravel()]
    inner = np.unique(np.round(inner,7),axis=0)
    inner = inner[inside(inner,rim,.158)]
    verts = np.r_[rim,inner]
    triangles = Delaunay(verts).simplices
    triangles = triangles[inside(verts[triangles].mean(1),rim)]
    if sign<0: triangles=triangles[:,::-1]
    # Every boundary edge must match the old cheek, even across UV seams.
    edges = triangles[:,[0,1,1,2,2,0]].reshape(-1,2)
    expect = set((i,(i+1)%len(loop)) for i in range(len(loop)))
    actual = set(map(tuple,edges))-set(map(tuple,edges[:,::-1]))
    assert actual==expect, 'New surface does not match the cheek boundary'
    assert len(triangles)==2*len(inner)+len(loop)-2
    a = np.c_[inner*[sign,1]*w + [cx,cy],z(inner)*w]
    h = .012
    dx = (z(inner+[h,0])-z(inner-[h,0]))/(2*h)
    dy = (z(inner+[0,h])-z(inner-[0,h]))/(2*h)
    b = np.c_[-sign*dx,-dy,np.ones(len(dx))]
    b /= np.linalg.norm(b,axis=1,keepdims=True)
    X,Y,W,H,sx,sy = box
    coords = verts*[sx,-sy] + [W*.5,H*.5]
    assert np.all((coords>6) & (coords<[W-6,H-6]))
    c = (coords + [X,Y])/4096
    # Duplicate only the border for the UV seam. Position and normal match
    # the old cheek exactly, including after 16-bit quantisation.
    print('  patch:',cx,len(t[mask]),'->',len(triangles),'faces',len(loop),'at seam')
    return np.r_[p,p[loop],a],np.r_[n,n[loop],b],np.r_[uv,c],np.r_[t[~mask],len(p)+triangles]


def brow(p, n, uv, t):
    X,Y,W,H,x0,y0 = BROW
    tex = uv[t]*4096
    lo,hi = tex.min(1),tex.max(1)
    faces = (hi[:,0]>2458) & (lo[:,0]<2510) & (hi[:,1]>2046) & (lo[:,1]<2068)
    ids,remap = np.unique(t[faces],return_inverse=True)
    local = uv[ids]*4096 - [x0,y0]
    assert len(ids)>7 and np.all((local>7)&(local<[W-7,H-7]))
    t[faces] = len(p) + remap.reshape(-1,3)
    return np.r_[p,p[ids]],np.r_[n,n[ids]],np.r_[uv,(local+[X,Y])/4096],t


def sculpt(name,p,n,uv,index):
    bounds = [p.min(0),p.max(0)]
    p = p.astype(float)*1000
    t = index.reshape(-1,3)
    for i, side in enumerate([-1,1,0]):
        p,n,uv,t = feature(p,n,uv,t,FRAMES[name][i],side,layout(name,i))
    if name=='puxian':
        p,n,uv,t = brow(p,n,uv,t)
    use,index = np.unique(t.ravel(),return_inverse=True)
    p = (p[use]/1000).astype('f4')
    assert np.array_equal(bounds,[p.min(0),p.max(0)])
    return p,n[use].astype('f4'),uv[use].astype('f4'),index.ravel().astype('u4')
