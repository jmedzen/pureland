import json,re,base64,zlib,numpy as np,sys
s=open('/root/pl/base.html').read()
i=s.index('const FACE_SCULPT = ')+len('const FACE_SCULPT = '); j=s.index('};',i)+1; F=json.loads(s[i:j])
b=np.frombuffer(zlib.decompress(base64.b64decode(F['d']),-15),np.uint8)
n,M=F['n'],F['m']*3
q=np.frombuffer(b[:6*n].tobytes(),np.int16).reshape(3,n).astype(np.int64).cumsum(1).T
pos=np.array(F['lo'])+q/4095*np.array(F['sz'])
co=6*n; extra=b[co:co+2*n]
io=co+2*n; back=b[io:io+M].astype(np.int64)|(b[io+M:io+2*M].astype(np.int64)<<8)
idx=np.zeros(M,np.int64); nxt=0
for k in range(M):
    i=nxt-back[k]; idx[k]=i
    if i+1>nxt: nxt=i+1
ob=io+2*M; o=b[ob:ob+2*n].view(np.int8).reshape(n,2)/127.
x,y=o[:,0].copy(),o[:,1].copy(); z=1-abs(x)-abs(y); neg=z<0
ox=x.copy(); x[neg]=(1-abs(y[neg]))*np.sign(np.where(ox[neg]==0,1,ox[neg])); y[neg]=(1-abs(ox[neg]))*np.sign(np.where(y[neg]==0,1,y[neg]))
nr=np.stack([x,y,z],1); nr/=np.linalg.norm(nr,axis=1,keepdims=True)
np.savez('face0.npz',pos=pos,idx=idx.reshape(-1,3),nrm=nr,extra=extra,meta=json.dumps({k:v for k,v in F.items() if k!='d'}))
json.dump({'pos':pos.ravel().tolist(),'idx':idx.tolist()},open('face0-dec.json','w'))
print(pos.min(0),pos.max(0),len(b),ob+2*n)
# which side is front: mean normal of vertices with extreme coords
for a in range(3):
  for sgn in (-1,1):
    sel=(pos[:,a]*sgn)>np.percentile(pos[:,a]*sgn,97); print(a,sgn,nr[sel].mean(0).round(2))
