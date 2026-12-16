import numpy as np, json, sys
from scipy.sparse import coo_matrix
D=np.load('face0.npz'); p=D['pos'].copy(); f=D['idx']; n0=D['nrm']
X,Y=p[:,0],p[:,1]
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def g(x,y,cx,cy,sx,sy): return np.exp(-((x-cx)/sx)**2-((y-cy)/sy)**2)
EX,EY,RX,RY=0.033,0.771,0.0205,0.0125
def disp(x,y):
    ax=abs(x); d=np.zeros_like(x)
    # long crescent brows: a soft ridge on an arc from the nose root out to the temples
    by=0.7865+0.0045*np.exp(-((ax-0.03)/0.022)**2)-0.004*ss(0.045,0.065,ax)
    d+=0.0032*np.exp(-((y-by)/0.0035)**2)*ss(0.004,0.012,ax)*(1-ss(0.058,0.068,ax))
    # the hollow under the brow, over the full upper lid
    d-=0.0022*g(ax,y,EX,0.7805,0.017,0.0035)
    # full, heavy upper lids of the downcast gaze
    r=np.sqrt(((ax-EX)/RX)**2+((y-EY)/RY)**2)
    lid=np.exp(-((y-0.7735)/0.0045)**2)*np.exp(-((ax-EX)/0.017)**2)
    d+=0.0026*lid
    # a narrower, cleaner bridge of the nose that rises into the brows
    d+=0.0025*g(x,y,0,0.795,0.006,0.007)
    d-=0.0018*np.exp(-((ax-0.016)/0.004)**2)*ss(0.752,0.765,y)*(1-ss(0.79,0.8,y))
    # full cheeks
    d+=0.0035*g(ax,y,0.042,0.745,0.016,0.014)
    # lips: a little fuller with a cupid's bow, a soft groove under the nose, deeper calm corners
    d+=0.0012*g(x,y,0,0.7335,0.03,0.003)*(1-0.6*np.exp(-(x/0.004)**2))
    d-=0.0012*g(x,y,0,0.7375,0.0035,0.0035)
    d-=0.0018*g(ax,y,0.047,0.7305,0.004,0.004)
    # the lower lip sits back a little, no shelf under it
    d-=0.0028*g(x,y,0,0.7205,0.024,0.0045)
    # a round chin
    d+=0.003*g(x,y,0,0.694,0.016,0.009)
    # a fuller brow and forehead, less egg-like
    d+=0.006*g(x,y,0,0.817,0.045,0.02)
    return d
w=ss(0.15,0.55,n0[:,2])
e=2e-4
d=disp(X,Y); dx=(disp(X+e,Y)-disp(X-e,Y))/(2*e); dy=(disp(X,Y+e)-disp(X,Y-e))/(2*e)
p[:,2]+=w*d
# soften the lower half of the goggle ring round each eye (keep the upper half as the lid crease), and the hard outline under the lower lip,
# by blending toward a blurred height field of the face
from scipy.interpolate import griddata
from scipy import ndimage
r=np.sqrt(((abs(X)-EX)/RX)**2+((Y-EY)/RY)**2)
m=np.exp(-((r-1)/0.35)**2)*ss(0.772,0.765,Y)
rl=np.sqrt((X/0.03)**2+((Y-0.7245)/0.0075)**2)
m=np.maximum(m,np.exp(-((rl-1)/0.5)**2)*ss(0.726,0.719,Y))
m*=w
gx=np.linspace(-0.085,0.085,341); gy=np.linspace(0.669,0.881,425); GX,GY=np.meshgrid(gx,gy)
sel=n0[:,2]>0.1
Z=griddata(p[sel,:2],p[sel,2],(GX,GY),method='linear'); ok=~np.isnan(Z)
Zf=np.where(ok,Z,0); Zb=ndimage.gaussian_filter(Zf,4.0)/np.maximum(ndimage.gaussian_filter(ok*1.0,4.0),1e-6)
from scipy.interpolate import RegularGridInterpolator
zb=RegularGridInterpolator((gy,gx),Zb,bounds_error=False,fill_value=None)(np.stack([Y,X],1))
gzy,gzx=np.gradient(Zb,gy,gx)
sx=RegularGridInterpolator((gy,gx),gzx,bounds_error=False,fill_value=0)(np.stack([Y,X],1))
sy=RegularGridInterpolator((gy,gx),gzy,bounds_error=False,fill_value=0)(np.stack([Y,X],1))
z0=p[:,2].copy(); p[:,2]=z0+m*(zb-z0); dz_s=p[:,2]-z0
# normals: tilt the sculpted-field normals by the slope of the added height
nz=np.maximum(n0[:,2],0.15)
t=n0/nz[:,None]; t[:,0]-=w*dx; t[:,1]-=w*dy
nn=np.where((n0[:,2]>0.15)[:,None],t,n0); nn/=np.linalg.norm(nn,axis=1,keepdims=True)
# where the rings were smoothed, the normal of the blurred field
hn=np.stack([-sx,-sy,np.ones_like(sx)],1); hn/=np.linalg.norm(hn,axis=1,keepdims=True)
mm=np.clip(m*2,0,1)[:,None]; nn=nn*(1-mm)+hn*mm; nn/=np.linalg.norm(nn,axis=1,keepdims=True)
print('disp range',d.min(),d.max(),'smooth',dz_s.min(),dz_s.max())
np.savez('face1.npz',pos=p,idx=f,nrm=nn,extra=D['extra'],meta=D['meta'])
json.dump({'pos':p.ravel().tolist(),'idx':f.ravel().tolist()},open('face1-dec.json','w'))
