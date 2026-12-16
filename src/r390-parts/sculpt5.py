# face4 -> face5: the statue's fuller lower face and broader, softer mouth
import numpy as np
D=np.load('/root/pl/fr/face4.npz'); p=D['pos'].copy(); f=D['idx'].reshape(-1,3)
X,Y,Z=p[:,0],p[:,1],p[:,2]
ss=lambda a,b,x: (lambda t: t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
front=ss(-0.05,0.0,Z)
# jaw and lower cheeks fuller: widen most at the jaw line, fading up to the cheekbone and down under the chin
jw=0.11*np.exp(-((Y-0.69)/0.028)**2)*front
X2=X*(1+jw)
# the chin a little rounder and fuller forward
Z2=Z+0.003*np.exp(-((Y-0.683)/0.012)**2-(X/0.025)**2)*front
# the mouth wider: stretch the lip region sideways, fading out by the cheek
mw=0.17*np.exp(-((Y-0.712)/0.011)**2)*np.exp(-(X/0.04)**2)*ss(0.03,0.07,Z)
X2=X2*(1+mw)
# the corners of the mouth lifted a touch, the quiet smile of the statue
cr=np.exp(-((np.abs(X)-0.019)/0.006)**2-((Y-0.712)/0.006)**2)*ss(0.03,0.07,Z)
Y2=Y+0.0018*cr
p=np.stack([X2,Y2,Z2],1)
# normals
fn=np.cross(p[f[:,1]]-p[f[:,0]],p[f[:,2]]-p[f[:,0]]); nn=np.zeros_like(p)
for k in range(3): np.add.at(nn,f[:,k],fn)
o=D['nrm']; nn/=np.linalg.norm(nn,axis=1,keepdims=True)+1e-12
if (nn*o).sum(1).mean()<0: nn=-nn
np.savez('/root/pl/fr/face5.npz',pos=p.astype(np.float32),idx=f,nrm=nn.astype(np.float32))
print(len(p), (nn*o).sum(1).mean())
