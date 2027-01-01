"""微笑. One closed, quiet smile for every sculpted face.

The pattern is the Maitreya in the right hall, chosen by the user. MODEL is the
line between his lips, measured from the centre outwards. Each statue keeps its
own mouth, eyes and proportions: its own lip line is measured the same way and
bent until it matches. No vertex, triangle, UV or bound is added or removed.

    python3 src/figures/smile.py                       smile the packed statues in place, once
    python3 src/figures/smile.py --source song IN OUT  the same smile on a supplied GLB with float
                                                    positions, for src/figures/sangha/bake.mjs
    python3 src/figures/smile.py --lips IN OUT         repack Mahasthamaprapta from the supplied GLB with
                                                    its lips closed and coloured, before the smile

A packed statue that already smiles is marked in its asset record and left alone.
After running it, rebuild src/figures/triad/emanation.bin and src/figures/sangha/sangha.bin.
"""
import json,struct,sys
from pathlib import Path
import numpy as np
from scipy.interpolate import PchipInterpolator as Curve
here=Path(__file__).resolve().parent
# The line between the lips of the Maitreya in the right hall, measured from
# the centre outwards in half widths of the mouth.
AT=(0,.2,.4,.6,.8,1.)
MODEL=(0,.055,.115,.16,.205,.25)
# m: centre, height of the lip line, half width. line: the statue's own lip line. e: lower eyelid (|x|, y, half width).
FACES={
 'buddha':dict(m=(0,.7435,.0300),line=(-.10,-.035,.01,-.03,-.03,0),e=(.044,.8060,.026),full=.03,thin=.055,fore=.13,cheek=.10,k=1.2,wide=0),
 'guanyin':dict(m=(.0008,.8181,.0120),line=(.10,.115,.13,.16,.19,.22),k=1.5,wide=.10,fore=.14,e=(.0210,.8535,.0125)),
 'shizhi':dict(m=(.0003,.8047,.0138),line=(-.11,-.065,-.03,-.035,-.02,0),fore=.12,e=(.0210,.8390,.0125),seal=((.3,-.09,.13,.28),),lip=(212,132,126),ink=(150,74,76)),
 'song':dict(m=(.0065,.6915,.0215),line=(-.02,.01,.04,.02,.0,.07),e=(.034,.748,.020)),
 'white':dict(m=(.0004,.8285,.01175),line=(-.06,-.045,-.04,-.045,-.045,0),k=1.5,wide=.08,e=(.0205,.8595,.0125)),
 'rose':dict(m=(-.0024,.8080,.0138),line=(-.04,-.01,.0,.0,.03,.11),e=(.0225,.8420,.0125)),
}
STATUES=dict(buddha='triad/buddha.glb',guanyin='triad/guanyin.glb',shizhi='triad/shizhi.glb',
    song='guanyin/song-guanyin.glb',white='walkers/white.glb',rose='walkers/rose.glb')
G=lambda u,c,r:np.exp(-((u-c)/r)**2)
step=lambda x:np.clip(x,0,1)**2*(3-2*np.clip(x,0,1))
def lift(f):
    own=np.array(f['line'])-f['line'][0];d=np.array(MODEL)-own+(f.get('k',1.15)-1)*np.array((0,.015,.055,.115,.185,.25))
    d=d-d[-1]*.12
    return Curve([*AT,1.12,1.4,1.9,2.6,9],[*d,d[-1]*.95,d[-1]*.7,d[-1]*.28,0,0])
def field(q,f):
    '''Displacement that gives the points q the closed smile of the model.'''
    cx,cy,w=f['m'];X=(q[:,0]-cx)/w;Y=(q[:,1]-cy)/w-f['line'][0];a=np.sqrt(X*X+.0012);s=X/a;d=np.zeros_like(q)
    # the lips move whole; the skin above eases into the nose, the skin below into the chin
    band=np.where(Y>0,1-step((Y-.28)/.75),1-step((-Y-.34)/.75))
    d[:,1]+=lift(f)(a)*band
    # the corners reach out a little and rest in a soft hollow, the cheeks beside them stay round
    d[:,0]+=s*f.get('wide',.08)*G(a,1.,.6)*band
    d[:,2]+=f.get('fore',0)*G(a,1.05,.55)*band-.035*G(a,1.12,.3)*G(Y,.12,.35)+f.get('cheek',.05)*G(a,1.6,.6)*G(Y,.72,.62)
    d[:,1]+=f.get('cheek',0)*.5*G(a,1.6,.6)*G(Y,.85,.6)-f.get('thin',0)*G(a,.32,.5)*G(Y,.24,.13)
    # a fuller middle to the lower lip where the model has one
    n=f.get('full',0);d[:,1]-=n*G(a,0,.42)*G(Y,-.36,.22);d[:,2]+=n*.6*G(a,0,.45)*G(Y,-.22,.2)
    for x0,y0,up,r in f.get('seal',()):d[:,1]+=up*G(a,x0,r)*G((q[:,1]-cy)/w,y0,.09)*(q[:,2]<f['zl']-.38*w)
    d*=w
    ex,ey,ew=f['e'];b=np.sqrt((q[:,0]-cx)**2+(w*.05)**2)
    d[:,1]+=.035*ew*G(b,ex,ew*.85)*np.where(q[:,1]>ey,G(q[:,1],ey,ew*.16),G(q[:,1],ey,ew*.75))
    return d*np.clip((q[:,2]-f['z'])/(w*.8),0,1)[:,None]
def reach(p,f):
    '''Depth of the lips, and how far behind them the face still moves.'''
    cx,cy,w=f['m'];z=p[(abs(p[:,0]-cx)<w)&(abs(p[:,1]-cy)<w*.5)][:,2].max();return dict(zl=z,z=z-w*2.6)
def move(p,n,f):
    '''Smile the points p with normals n. Returns the moved rows and their values.'''
    if 'z' not in f:f={**f,**reach(p,f)}
    w=f['m'][2];d=field(p,f);hit=np.flatnonzero(np.abs(d).max(1)>w*1e-3);q=p[hit];J=np.tile(np.eye(3),(len(q),1,1));h=w*.02
    for i in range(3):
        e=np.zeros(3);e[i]=h;J[:,:,i]+=(field(q+e,f)-field(q-e,f))/(2*h)
    m=np.einsum('nij,nj->ni',np.linalg.inv(J).transpose(0,2,1),n[hit]);m/=np.maximum(np.linalg.norm(m,axis=1),1e-9)[:,None]
    return hit,q+d[hit],m
def patch(path,f):
    '''Smile one packed statue and its distance levels in place.'''
    raw=bytearray(Path(path).read_bytes());n=struct.unpack('<I',raw[12:16])[0];doc=json.loads(raw[20:20+n]);base=28+n
    if doc['asset'].get('extras',{}).get('smile'):print(path.name,'smiles already');return
    prim=doc['meshes'][0]['primitives'][0];node=doc['nodes'][0];s=node['scale'][0];lo=np.array(node['translation']);depth=None
    def column(i,t):
        a=doc['accessors'][i];v=doc['bufferViews'][a['bufferView']];return np.ndarray((a['count'],3),t,raw,base+v['byteOffset'],(v['byteStride'],2))
    for at in [prim['attributes'],*[l for l in prim.get('extras',{}).get('lods',[]) if 'POSITION' in l]]:
        P=column(at['POSITION'],'<u2');N=column(at['NORMAL'],'<i2');p=P*(s/65535)+lo
        depth=depth or reach(p,f)
        hit,q,m=move(p,N/32767.,{**f,**depth});P[hit]=np.rint((q-lo)/s*65535);N[hit]=np.rint(m*32767);print(path.name,len(p),'vertices,',len(hit),'moved')
        del P,N
    doc['asset']['extras']={**doc['asset'].get('extras',{}),'smile':1}
    head=json.dumps(doc,separators=(',',':')).encode();head+=b' '*(-len(head)%4);body=bytes(raw[20+n:])
    path.write_bytes(struct.pack('<4sII',b'glTF',2,20+len(head)+len(body))+struct.pack('<I4s',len(head),b'JSON')+head+body)
def patch_source(src,out,f):
    '''The same smile on a figure as it was supplied, with float positions.'''
    raw=bytearray(open(src,'rb').read());n=struct.unpack('<I',raw[12:16])[0];doc=json.loads(raw[20:20+n]);base=28+n;at=doc['meshes'][0]['primitives'][0]['attributes']
    def col(i):
        a=doc['accessors'][i];v=doc['bufferViews'][a['bufferView']];assert a['componentType']==5126 and not v.get('byteStride')
        return np.ndarray((a['count'],3),'<f4',raw,base+v.get('byteOffset',0)+a.get('byteOffset',0))
    P,N=col(at['POSITION']),col(at['NORMAL']);hit,q,m=move(P.astype(float),N.astype(float),f);P[hit]=q;N[hit]=m;open(out,'wb').write(raw);print(out,len(hit),'moved')
def positions(p,uv,index,N,pick):
    '''Texels of the chosen faces with their place on the statue.'''
    ys,xs,q=[],[],[]
    for t in index.reshape(-1,3)[pick]:
        a=uv[t]*N-.5;lo=np.floor(a.min(0)-1).astype(int);hi=np.ceil(a.max(0)+1).astype(int)
        X,Y=np.meshgrid(np.arange(lo[0],hi[0]+1),np.arange(lo[1],hi[1]+1));X=X.ravel();Y=Y.ravel()
        e=np.array([a[1]-a[0],a[2]-a[0]]).T;d=np.linalg.det(e)
        if abs(d)<1e-9:continue
        b=np.linalg.solve(e,np.array([X-a[0,0],Y-a[0,1]]));w=np.array([1-b.sum(0),b[0],b[1]]);m=1.2/np.sqrt(abs(d))
        k=(w>-m).all(0);w=np.clip(w[:,k],0,1);w/=w.sum(0);ys.append(Y[k]);xs.append(X[k]);q.append(w.T@p[t])
    return np.concatenate(ys),np.concatenate(xs),np.concatenate(q)
def lips(p,uv,index,image,f):
    '''Close the pale slit along the lip line and give the upper lip the colour of the lower.'''
    cx,cy,w=f['m'];t=index.reshape(-1,3);c=p[t].mean(1)
    zf=p[(abs(p[:,0]-cx)<w)&(abs(p[:,1]-cy)<w*.5)][:,2].max()
    pick=(abs(c[:,0]-cx)<1.2*w)&(abs(c[:,1]-cy)<.6*w)&(c[:,2]>zf-1.6*w)
    y,x,q=positions(p,uv,index,image.width,pick);a=np.array(image,np.float32)
    X=abs(q[:,0]-cx)/w;Y=(q[:,1]-cy)/w-Curve((0,.2,.4,.6,.8,1.,3),(*f['line'],f['line'][-1]))(X)
    s=lambda e0,e1,v:(lambda k:k*k*(3-2*k))(np.clip((v-e0)/(e1-e0),0,1))
    top=np.interp(X,(0,.12,.35,.6,.8,.97),(.13,.15,.19,.14,.07,0));end=np.clip((1.02-X)/.16,0,1)
    body=np.where(Y>0,1-s(top-.07,top+.05,Y),0)*.72*end
    ink=np.where(Y>0,np.exp(-(Y/.05)**2),np.exp(-(Y/.045)**2))*.8*end
    v=a[y,x];v=v+(np.array(f['lip'],np.float32)-v)*body[:,None];v=v+(np.array(f['ink'],np.float32)-v)*ink[:,None]
    a[y,x]=v;from PIL import Image;return Image.fromarray(np.rint(a.clip(0,255)).astype(np.uint8))
if __name__=='__main__':
    o=sys.argv[1:]
    if o[:1]==['--source']:patch_source(o[2],o[3],FACES[o[1]])
    elif o[:1]==['--lips']:
        sys.path.insert(0,str(here/'triad'));import pack
        f=FACES['shizhi'];pack.write('shizhi',o[1],92,o[2],paint=lambda image,p,uv,index:lips(p,uv,index,image,f))
    else:
        for name,file in STATUES.items():patch(here/file,FACES[name])
