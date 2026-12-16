import numpy as np, json, zlib, base64, sys, re
src=sys.argv[1]; out=sys.argv[2]
D=np.load(src); v=D['pos']; nrm=D['nrm']; meta=json.loads(str(D['meta']))
s=open('/root/pl/base.html').read(); i=s.index('const FACE_SCULPT = ')+len('const FACE_SCULPT = '); j=s.index('};',i)+1; F=json.loads(s[i:j])
b=np.frombuffer(zlib.decompress(base64.b64decode(F['d']),-15),np.uint8); n=F['n']; M=F['m']*3
ib=b[8*n:8*n+2*M]
mn=v.min(0); mx=v.max(0); sz=mx-mn
q=np.round((v-mn)/sz*4095).astype(np.int32)
qd=np.diff(np.concatenate([np.zeros((1,3),np.int32),q]),axis=0).astype(np.int16)
def oct(nv):
    p=nv[:,:2]/np.abs(nv).sum(1,keepdims=True); neg=nv[:,2]<0
    p[neg]=(1-np.abs(p[neg][:,::-1]))*np.where(p[neg]>=0,1,-1)
    return np.round(np.clip(p,-1,1)*127).astype(np.int8)
raw=qd.T.copy().tobytes()+D['extra'].tobytes()+ib.tobytes()+oct(nrm).tobytes()
co=zlib.compressobj(9,zlib.DEFLATED,-15); z=co.compress(raw)+co.flush()
F2={'p':1.0,'nm':1,'n':n,'m':F['m'],'lo':mn.round(6).tolist(),'sz':sz.round(6).tolist(),'d':base64.b64encode(z).decode()}
open(out,'w').write(json.dumps(F2,separators=(',',':')))
print(len(F['d']),len(F2['d']))
