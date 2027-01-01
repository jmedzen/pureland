"""Pack the two walking Guanyins with their gait weights and distance levels.

    NODE_PATH=... python3 -B src/figures/walkers/pack.py guanyin-blue.glb guanyin-A.glb

White becomes white.glb and rose becomes rose.glb. Needs numpy, scipy, Pillow
and, for the distance levels, Node with meshoptimizer. The supplied meshes
come as separate shells, so each bare foot is already free of the skirt.

_LIMB holds four weights per vertex:
  x  the foot on the figure's -x side      y  the foot on her +x side
  z  how far the cloth follows the legs    w  how freely it floats
"""
import argparse,subprocess,sys,tempfile
from pathlib import Path
import numpy as np
here=Path(__file__).resolve().parent
sys.path.insert(0,str(here.parent/'triad'))
from pack import parts,write

def ease(x,a,b):
    t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)

def gait(p,index):
    label,_=parts(p,index);x,y,z=p.T
    out=np.zeros((len(p),4));out[:,2]=1
    feet=[]
    for k in np.unique(label):
        s=label==k;lo,hi=p[s].min(0),p[s].max(0);tall=hi[1]-lo[1]
        if lo[1]<.004 and hi[1]<.2 and (hi[0]<0 or lo[0]>0):
            feet.append(k);out[s]=(hi[0]<0,lo[0]>0,0,0);continue
        # Loose silk. A scarf that leaves the arm, the ribbons of the hair
        # and the sash each hang from their highest point.
        side=lo[0]*hi[0]>0 and min(abs(lo[0]),abs(hi[0]))>.075 and hi[1]<.47 and tall>.25
        ribbon=hi[2]<-.025 and lo[1]>.55 and tall>.12
        if side or ribbon:
            out[s,3]=((hi[1]-y[s])/tall)**1.6*(1 if side else .55)
            if side:out[s,2]=.62
        elif lo[0]<-.15 and hi[0]>.15 and lo[2]<-.15 and hi[1]<.7:
            # The long scarf of the rose figure passes behind the waist.
            out[s,3]=.16*ease(-z[s],.05,.1)+.95*ease(-y[s],-.40,-.16);out[s,2]=1-.38*ease(-y[s],-.42,-.3)
        elif lo[2]<-.15 and lo[1]>.5:
            out[s,3]=.30*ease(-z[s],.03,.14)
        elif abs(x[s]).max()<.05 and hi[1]<.4 and tall>.2:
            out[s,3]=.10*ease(-y[s],-.28,-.02)
        else:
            # Deep sleeves swing a little below the wrist.
            out[s,3]=.13*ease(abs(x[s]),.09,.135)*ease(-y[s],-.58,-.36)*ease(y[s],.30,.36)
    assert len(feet)==2,feet
    return out

def refine(p,n,uv,index,reach=.5,limit=.019):
    '''Divide the large, flat faces of the cloth, so that a skirt can bend.
    Whether an edge divides depends on its two ends alone: both sides of a
    UV seam always agree and no crack can open.'''
    t=index.reshape(-1,3).astype(np.int64);before=len(t)
    for _ in range(6):
        edge=np.concatenate([t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]])
        long=(np.linalg.norm(p[edge[:,0]]-p[edge[:,1]],axis=1)>limit)&(p[edge].max(1)[:,1]<reach)
        if not long.any():break
        pair,back=np.unique(np.sort(edge[long],1),axis=0,return_inverse=True)
        half=lambda a:(a[pair[:,0]]+a[pair[:,1]])/2
        m=half(n);m/=np.linalg.norm(m,axis=1)[:,None]+1e-20
        mid=np.full(len(edge),-1);mid[long]=len(p)+back.ravel();mid=mid.reshape(3,-1).T
        p=np.r_[p,half(p)];n=np.r_[n,m];uv=np.r_[uv,half(uv)];out=[]
        for (a,b,c),(x,y,z) in zip(t.tolist(),mid.tolist()):
            k=(x>=0)+(y>=0)+(z>=0)
            if k==0:out.append((a,b,c));continue
            if k==3:out+=[(a,x,z),(x,b,y),(z,y,c),(x,y,z)];continue
            # Turn the face until its first edge is divided.
            while x<0 or (k==2 and y<0):a,b,c,x,y,z=b,c,a,y,z,x
            if k==1:out+=[(a,x,c),(x,b,c)]
            else:out+=[(x,b,y),(a,x,y),(a,y,c)]
        t=np.array(out)
    print(f'  cloth: {before} -> {len(t)} triangles')
    return p,n,uv,t.ravel().astype(np.uint32)

def skirts(p,index):
    label,_=parts(p,index);who=[]
    for k in np.unique(label):
        q=p[label==k];lo,hi=q.min(0),q.max(0)
        if hi[0]-lo[0]>.2 and hi[2]-lo[2]>.12 and lo[1]<.3 and hi[1]>.17 and abs(np.median(q[:,0]))<.05 and hi[0]-lo[0]<.33:who.append((lo[1],k))
    return label,[k for _,k in sorted(who)]

def dress(p,n,uv,index):
    '''Fit the shells to a moving figure. The supplied layers lie 2 to 5 mm
    apart. Draw each covered skirt in below the one above, drop what is more
    than 5 cm (of 1.7 m) out of sight, and shorten the hidden shanks.'''
    p,n,uv,index=refine(p,n,uv,index);p=p.copy();rng=np.random.default_rng(3)
    label,order=skirts(p,index);t=index.reshape(-1,3);bins=96;keep=np.ones(len(t),bool)
    where=lambda q:((np.arctan2(q[:,0],q[:,2]+.03)/(2*np.pi)+.5)*bins).astype(int)%bins
    for j,k in enumerate(order[:-1]):
        # The hem of everything above, per direction, from surface samples.
        cover=t[np.isin(label[t[:,0]],order[j+1:])];w=rng.random((len(cover)*12,2));f=w.sum(1)>1;w[f]=1-w[f]
        q=p[np.repeat(cover,12,0)];q=q[:,0]+(q[:,1]-q[:,0])*w[:,:1]+(q[:,2]-q[:,0])*w[:,1:]
        hem=np.full(bins,9.);np.minimum.at(hem,where(q),q[:,1])
        hem=np.maximum.reduce([np.roll(hem,o) for o in (-1,0,1)])
        s=label==k;depth=np.full(len(p),-1.);depth[s]=p[s][:,1]-hem[where(p[s])]
        r=np.hypot(p[s][:,0],p[s][:,2]+.03);pull=1-.017*ease(depth[s],.001,.035)/r
        p[s,0]*=pull;p[s,2]=(p[s][:,2]+.03)*pull-.03
        gone=(label[t[:,0]]==k)&(depth[t].min(1)>.045);keep&=~gone
        print(f'  skirt {k}: {int(gone.sum())} covered faces dropped')
    # Each skirt is a thin double shell. Set its lining back a few
    # millimetres above the hem, where it can only show through the outside.
    for k in order:
        s=label==k;q=p[s];r=np.hypot(q[:,0],q[:,2]+.03);out=(n[s][:,0]*q[:,0]+n[s][:,2]*(q[:,2]+.03))/r
        pull=1-.0075*ease(-out,.15,.5)*ease(q[:,1]-q[:,1].min(),.02,.06)/r
        p[s,0]=q[:,0]*pull;p[s,2]=(q[:,2]+.03)*pull-.03
    for k in np.unique(label):
        s=label==k;lo,hi=p[s].min(0),p[s].max(0)
        if abs(p[s][:,0]).max()<.05 and hi[1]<.4 and lo[1]<.1 and hi[1]-lo[1]>.2:p[s,2]+=.009*ease(-p[s][:,1],-.24,-.05)
        if lo[1]<.004 and hi[1]<.2 and (hi[0]<0 or lo[0]>0):
            q=p[s];rise=ease(q[:,1],.042,.10);ankle=(q[:,1]>.05)&(q[:,1]<.075);c=q[ankle].mean(0)
            q[:,0]+=(c[0]-q[:,0])*.30*rise;q[:,2]+=(c[2]-q[:,2])*.30*rise
            q[:,1]=np.where(q[:,1]>.05,.05+(q[:,1]-.05)*.42,q[:,1]);p[s]=q
            sole=p[s][p[s][:,1]<.03];print('  foot centre',sole.min(0).round(4),sole.max(0).round(4))
    return p,n,uv,t[keep].ravel().astype(np.uint32)

def brighten(image,p,uv,index,floor=172,keep=.4):
    '''Open the dark painted rims of the hems. Folds stay, softly.'''
    from PIL import Image,ImageDraw
    label,order=skirts(p,index);x=p[:,0];sleeve=[k for k in np.unique(label) if np.ptp(p[label==k][:,1])>.3 and abs(p[label==k][:,0]).min()>.05 and p[label==k][:,1].max()>.6 and p[label==k][:,1].min()<.4]
    sleeve+=[k for k in np.unique(label) if p[label==k][:,2].max()<-.02 and p[label==k][:,1].min()>.55 and np.ptp(p[label==k],axis=0).max()>.02]
    N=image.width;mask=Image.new('L',(N,N));d=ImageDraw.Draw(mask);U=uv*N
    t=index.reshape(-1,3);chosen=np.isin(label[t[:,0]],order+sleeve)
    # The cape is one shell with the head. Take it from below the hair.
    for k in np.unique(label):
        if np.ptp(p[label==k][:,1])>.45 and p[label==k][:,1].max()>.9:chosen|=(label[t[:,0]]==k)&(p[t][:,:,1].max(1)<.805)&(p[t][:,:,2].min(1)<.045)
    for f in t[chosen]:d.polygon([tuple(U[k]) for k in f],fill=255,outline=255)
    from PIL import ImageFilter
    m=np.asarray(mask.filter(ImageFilter.MaxFilter(5)))[...,None]/255.
    a=np.asarray(image).astype(np.float32);lum=(a@np.array([.3,.59,.11],np.float32))[...,None]
    want=np.where(lum<floor,floor-(floor-lum)*keep,lum);b=a*(want/np.maximum(lum,8))
    # Keep the hue but not more chroma than the cloth beside it has.
    b=np.where(lum<floor,want+(b-want)*.62,b)
    return Image.fromarray((a+(b-a)*m*(lum>14)).clip(0,255).astype(np.uint8))

def levels(p,n,uv,limb,index,image):
    '''One shorter list over the same vertices, then two small meshes of
    their own. Those are welded across the seams and carry their colour in
    the vertices, since a few thousand faces cannot follow the chart edges.'''
    from PIL import Image
    small=np.asarray(image.resize((1024,1024),Image.LANCZOS)).astype(np.float32);at=np.clip((uv*1024).astype(int),0,1023)
    colour=small[at[:,1],at[:,0]]
    label,_=parts(p,index);extent=np.zeros(label.max()+1)
    for k in range(len(extent)):extent[k]=np.ptp(p[label==k],axis=0).max()
    _,back=np.unique(np.c_[np.round(p*1e5),np.round(n*1.2),label].astype(np.int64),axis=0,return_inverse=True);back=back.ravel();m=back.max()+1
    mean=lambda a:np.stack([np.bincount(back,a[:,k],m)/np.bincount(back,minlength=m) for k in range(a.shape[1])],1)
    P,N,C,L=mean(p),mean(n),mean(colour),mean(limb.astype(float));N/=np.linalg.norm(N,axis=1)[:,None]+1e-20;size=mean(extent[label][:,None])[:,0]
    t=back[index.reshape(-1,3)];t=t[(t[:,0]!=t[:,1])&(t[:,1]!=t[:,2])&(t[:,0]!=t[:,2])]
    out=[]
    with tempfile.TemporaryDirectory() as d:
        d=Path(d)
        def run(goal,p,a,t):
            for name,x in dict(p=p.astype('<f4'),a=a.astype('<f4'),i=t.astype('<u4').ravel()).items():x.tofile(d/name)
            print(subprocess.check_output(['node',str(here/'levels.mjs'),str(d),str(goal)],text=True),end='')
            return np.fromfile(d/'out','<u4')
        face=np.where((p[:,1]>.8)&(p[:,2]>.02),2.5,1)[:,None]
        out.append(run(26000,p,np.c_[n*face*.25,uv*.4],index))
        face=np.where((P[:,1]>.8)&(P[:,2]>.02),5.,1)[:,None]
        for goal,tiny in ((10000,.03),(3600,.055)):
            ix=run(goal,P,np.c_[N*face*.2,C/255*face*.35],t[size[t[:,0]]>tiny])
            use,ix=np.unique(ix,return_inverse=True)
            out.append((P[use],N[use],np.rint(C[use]).astype('u1'),np.rint(L[use]).astype('u1'),ix.ravel()))
    return out

if __name__=='__main__':
    a=argparse.ArgumentParser(description=__doc__,formatter_class=argparse.RawDescriptionHelpFormatter)
    a.add_argument('white');a.add_argument('rose');a.add_argument('--quality',type=int,default=90)
    o=a.parse_args()
    for k in ('white','rose'):write(k,getattr(o,k),o.quality,here/(k+'.glb'),True,gait,levels,dress,brighten if k=='white' else None)
