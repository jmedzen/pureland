"""Regularized two-way surface fitting. Shake out any edge inversions before accepting a step."""
from pathlib import Path
from mathutils.bvhtree import BVHTree
import numpy as np, json
root=Path(__file__).parent/'gen'
ref=np.fromfile(root/'stem'/'reference.xyz',np.float32).reshape((-1,3)).astype('d')
corners=np.fromfile(root/'stem'/'reference.quads',np.uint32).reshape((-1,4))
A=np.vstack((corners[:,[0,1,2]],corners[:,[0,2,3]]))
R=BVHTree.FromPolygons(ref.tolist(),A.tolist(),all_triangles=True)
part=json.loads((root/'ctrl.model.json').read_text())[0]
rest=np.array(part['vertices'])
Q=np.array(part['quads'])
F=np.vstack((Q[:,[0,1,2]],Q[:,[0,2,3]]))
E=np.unique(np.sort(np.vstack([Q[:,[i,(i+1)%4]] for i in range(4)]),axis=1),axis=0)
a,b=E.T
N=len(rest)
rnd=np.random.default_rng(408)
def norm(x):
    return np.maximum(1.e-15,np.sqrt(np.einsum('...i,...i->...',x,x)))
def unit(x):
    return x/norm(x)[...,None]
def dot(x,y):
    return np.einsum('...i,...i->...',x,y)
def cross(P):
    return np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0])
def accumulate(i,x):
    return np.stack([np.bincount(i,weights=u,minlength=N) for u in x.T],axis=1)
def lap(v):
    d=v[a]-v[b]
    return accumulate(a,d)-accumulate(b,d)
edge_length=norm(rest[b]-rest[a])
degree=np.bincount(E.ravel())
local=np.bincount(E.ravel(),weights=np.repeat(edge_length,2))/degree
baseN=unit(cross(rest[F]))
quadrants=[Q[:,[j,(j+1)%4,(j+2)%4]] for j in range(4)]
baseQ=np.stack([cross(rest[f]) for f in quadrants])
def bad(x):
    cur=np.stack([cross(x[f]) for f in quadrants])
    det=dot(cur,baseQ)/dot(baseQ,baseQ)
    turn=np.minimum(dot(unit(cur[0]),unit(cur[2])),dot(unit(cur[1]),unit(cur[3])))
    return np.unique(Q[(turn<.0004)|(det.min(axis=0)<.12)])
def project(tree,P):
    r=[tree.find_nearest(tuple(p)) for p in P]
    return np.array([tuple(v[0]) for v in r]),np.array([tuple(v[1]) for v in r]),np.array([v[2] for v in r])
def coords(target,tri):
    a,b,c=tri.transpose(1,0,2)
    x=b-a;y=c-a;z=target-a
    xx=dot(x,x);yy=dot(y,y);xy=dot(x,y);xz=dot(x,z);yz=dot(y,z);delta=xx*yy-xy*xy
    u=(yy*xz-xy*yz)/delta;v=(xx*yz-xy*xz)/delta
    return np.stack([1-u-v,u,v],axis=1).clip(0,1)
# Use both directions so high curvature silhouettes are not pulled inwards.
refN=cross(ref[A]);areas=norm(refN)
sub=rnd.choice(len(A),size=56000,p=areas/areas.sum())
fixed=(ref[A[sub]]*rnd.dirichlet(np.ones(3),len(sub))[:,:,None]).sum(axis=1)
targetN=unit(refN[sub])
B=np.array([[1/3]*3,[.72,.14,.14],[.14,.72,.14],[.14,.14,.72],[0,.5,.5],[.5,0,.5],[.5,.5,0]])
M=np.repeat(F,len(B),axis=0)
W=np.tile(B,(len(F),1))
lengths=np.repeat(np.sqrt(norm(cross(rest[F]))),len(B))
X=rest.copy()
for step in range(14):
    low=BVHTree.FromPolygons(X.tolist(),F.tolist(),all_triangles=True)
    fn=unit(cross(X[F]))
    samples=np.sum(X[M]*W[:,:,None],axis=1)
    U,H,_=project(R,samples)
    P,J,ix=project(low,fixed)
    align=dot(np.repeat(fn,len(B),axis=0),H)
    align2=dot(J,targetN)
    weight=np.concatenate((np.clip(lengths/.105,.22,1.7),np.full(len(P),.76)))
    c=np.concatenate((align,align2))
    weight*=np.clip((c-.015)/.55,0.,1.)
    d=np.concatenate((U-samples,fixed-P))
    ids=np.vstack((M,F[ix]))
    bary=np.vstack((W,coords(P,X[F[ix]])))
    # Downweight pairs more than a few local edge lengths apart.
    weight/=1+np.square(norm(d)/np.maximum(.027,2.*np.mean(local[ids],axis=1)))
    dd=weight[:,None]*bary
    def splat(v):
        return sum(accumulate(ids[:,i],v*dd[:,i,None]) for i in range(3))
    def mul(v):
        obs=(v[ids]*bary[:,:,None]).sum(axis=1)
        return splat(obs)+.135*v+.224*lap(v)
    rhs=splat(d)-.03*(X-rest)-.096*lap(X-rest)
    inv=1/(.135+.224*degree+np.bincount(ids.ravel(),weights=(dd*bary).ravel(),minlength=N))
    r=rhs.copy();z=r*inv[:,None];p=z.copy();delta=np.zeros_like(z)
    for i in range(8):
        Ap=mul(p);rz=(r*z).sum()
        alpha=rz/max(1.e-15,(p*Ap).sum())
        delta+=alpha*p;r-=alpha*Ap;z=r*inv[:,None]
        p=z+((r*z).sum()/max(1.e-15,rz))*p
    delta*=np.minimum(.80,np.minimum(.033,local*.32)/norm(delta))[:,None]
    for _ in range(28):
        badV=bad(X+delta)
        if not len(badV):break
        delta[badV]*=.41 if _<5 else 0.
    assert not len(bad(X+delta))
    X+=delta
    print('FIT',step,(np.percentile(norm(fixed-P),[50,90,95,99])*1e3).round(2),round(norm(delta).max(),5),flush=True)
(root/'positions-fit.json').write_text(json.dumps(X.round(8).tolist(),separators=(',',':')))
