"""Pack the supplied Smart Mesh statues for the offline game.

    python3 src/figures/triad/pack.py buddha.glb guanyin.glb shizhi.glb [--quality 92]
    python3 src/figures/triad/pack.py --one source.glb src/figures/guanyin/song-guanyin.glb

Needs numpy and Pillow, and scipy to mend the normals. Every vertex, triangle, UV seam and texel position is
kept. Positions, normals and UVs become 16-bit (KHR_mesh_quantization) and the
4096 px colour map becomes WebP (EXT_texture_webp), so the results still open
in Blender. The supplied originals are not changed.
"""
import argparse,io,json,struct
from pathlib import Path
import numpy as np
from PIL import Image

Image.MAX_IMAGE_PIXELS=None
here=Path(__file__).resolve().parent

def read(path):
    raw=Path(path).read_bytes()
    assert raw[:4]==b'glTF' and struct.unpack('<I',raw[8:12])[0]==len(raw),path
    size=struct.unpack('<I',raw[12:16])[0]
    doc=json.loads(raw[20:20+size]);data=raw[28+size:]
    prim,=doc['meshes'][0]['primitives']
    assert len(doc['meshes'])==1 and prim.get('mode',4)==4
    assert not any(k in n for n in doc['nodes'] for k in ('matrix','translation','rotation','scale'))
    def values(index,width,kind):
        a=doc['accessors'][index];v=doc['bufferViews'][a['bufferView']]
        assert not v.get('byteStride') and not a.get('sparse')
        start=v.get('byteOffset',0)+a.get('byteOffset',0)
        return np.frombuffer(data,kind,a['count']*width,start).reshape(-1,width)
    at=prim['attributes']
    material=doc['materials'][prim['material']]['pbrMetallicRoughness']
    image=doc['images'][doc['textures'][material['baseColorTexture']['index']]['source']]
    v=doc['bufferViews'][image['bufferView']];o=v.get('byteOffset',0)
    return (values(at['POSITION'],3,'<f4'),values(at['NORMAL'],3,'<f4'),values(at['TEXCOORD_0'],2,'<f4'),
            values(prim['indices'],1,'<u4').ravel(),Image.open(io.BytesIO(data[o:o+v['byteLength']])).convert('RGB'))

def parts(p,index):
    '''Label the separate shells of a mesh. UV seams do not divide them.'''
    from scipy.sparse import coo_matrix
    from scipy.sparse.csgraph import connected_components
    key=np.unique(np.round(p*1e5).astype(np.int64),axis=0,return_inverse=True)[1].ravel()
    t=key[index.reshape(-1,3)];m=key.max()+1
    g=coo_matrix((np.ones(len(t)*2),(np.r_[t[:,0],t[:,1]],np.r_[t[:,1],t[:,2]])),shape=(m,m))
    return connected_components(g,False)[1][key],key

def mend(p,n,uv,index,crease=62):
    '''Give thin silk its own normals again. Smart Mesh shares one normal
    across the two sides of a scarf, which turned patches of it black. Any
    shell with more than 3% of its faces against their normals is shaded
    afresh, and split along creases sharper than the angle.'''
    label,key=parts(p,index);t=index.reshape(-1,3)
    face=np.cross(p[t[:,1]]-p[t[:,0]],p[t[:,2]]-p[t[:,0]]);area=np.linalg.norm(face,axis=1)
    unit=face/np.maximum(area,1e-20)[:,None]
    against=((unit[:,None]*n[t]).sum(2).min(1)<0)&(area>1e-14)
    owner=label[t[:,0]];share=np.bincount(owner,against,label.max()+1)/np.maximum(1,np.bincount(owner,minlength=label.max()+1))
    todo=np.flatnonzero((share>.03)[owner]|against)
    corner=n[t].copy();around={}
    for f in np.unique(np.concatenate([np.flatnonzero((share>.03)[owner]),np.flatnonzero(np.isin(key[t],key[t[todo]]).any(1))])):
        for k in range(3):around.setdefault(key[t[f,k]],[]).append(f)
    limit=np.cos(np.radians(crease))
    for f in todo:
        if area[f]<1e-14:continue
        for k in range(3):
            near=np.array(around[key[t[f,k]]]);near=near[unit[near]@unit[f]>limit]
            v=face[near].sum(0);corner[f,k]=v/np.linalg.norm(v)
    flat=t.ravel();data=np.c_[flat,np.rint(corner.reshape(-1,3)*400)].astype(np.int64)
    _,first,back=np.unique(data,axis=0,return_index=True,return_inverse=True)
    print(f'  normals: {int(against.sum())} faces mended in {int((share>.03).sum())} shells, {len(p)} -> {len(first)} vertices')
    return p[flat[first]],corner.reshape(-1,3)[first],uv[flat[first]],back.ravel().astype(np.uint32)

def bow(image,p,uv,index):
    '''Lift the black outline painted inside the pale ribbons behind the head.'''
    from PIL import ImageDraw,ImageFilter
    label,_=parts(p,index);t=index.reshape(-1,3);N=image.width;a=np.asarray(image).astype(np.float32);lum=a@np.array([.3,.59,.11],np.float32)
    at=np.clip((uv*N).astype(int),0,N-1);shade=lum[at[:,1],at[:,0]];who=[]
    for k in np.unique(label):
        s=label==k
        if p[s][:,2].max()<-.02 and p[s][:,1].min()>.5 and np.median(shade[s])>150:who.append(k)
    mask=Image.new('L',(N,N));d=ImageDraw.Draw(mask)
    for f in t[np.isin(label[t[:,0]],who)]:d.polygon([tuple(uv[k]*N) for k in f],fill=255,outline=255)
    m=np.asarray(mask.filter(ImageFilter.MaxFilter(5)))[...,None]/255.
    want=np.where(lum<185,185-(185-lum)*.35,lum)[...,None];b=np.where(lum[...,None]<185,want+(a*(want/np.maximum(lum[...,None],8))-want)*.6,a)
    print('  ribbons lifted:',len(who));return Image.fromarray((a+(b-a)*m).clip(0,255).astype(np.uint8))

def write(name,source,quality,out=None,fix=False,limb=None,lods=None,shape=None,paint=None):
    p,n,uv,index,image=read(source)
    if fix:p,n,uv,index=mend(p,n,uv,index)
    if paint:image=paint(image,p,uv,index)
    if shape:p,n,uv,index=shape(p,n,uv,index)
    low,span=p.min(0),float(np.ptp(p,axis=0).max())
    # Tripo leaves a few zero normals on collapsed slivers. Take those from
    # the surrounding faces instead of passing NaN to the shader.
    size=np.linalg.norm(n,axis=1);bad=size<1e-6
    if bad.any():
        t=index.reshape(-1,3);face=np.cross(p[t[:,1]]-p[t[:,0]],p[t[:,2]]-p[t[:,0]]);fix=np.zeros_like(n)
        for k in range(3):np.add.at(fix,t[:,k],face)
        fix[np.linalg.norm(fix,axis=1)<1e-12]=(0,0,1)
        n=np.where(bad[:,None],fix,n);size=np.linalg.norm(n,axis=1)
        print(name,int(bad.sum()),'empty normals rebuilt')
    n=n/size[:,None]
    assert uv.min()>=0 and uv.max()<=1
    pad=lambda a:np.pad(a,((0,0),(0,1)))
    q=np.rint((p-low)/span*65535).astype('<u2')
    small=len(p)<65535
    texture=io.BytesIO();image.save(texture,'WEBP',quality=quality,method=6)
    parts=[(pad(q),8,34962),(pad(np.rint(n*32767).astype('<i2')),8,34962),
           (np.rint(uv*65535).astype('<u2'),4,34962),(index.astype('<u2' if small else '<u4'),0,34963),(texture.getvalue(),0,0)]
    extra=[]
    if limb:
        limb=np.rint(np.clip(limb(p,index),0,1)*255).astype('u1')
        parts.append((limb,4,34962))
    if lods:
        whole=lambda a:np.rint((a-low)/span*65535).astype('<u2')
        for level in lods(p,n,uv,limb,index,image):
            if not isinstance(level,tuple):
                extra.append({'indices':len(parts)});parts.append((level.astype('<u2' if small else '<u4'),0,34963));continue
            a,b,c,d,ix=level;extra.append(dict(POSITION=len(parts),NORMAL=len(parts)+1,COLOR_0=len(parts)+2,_LIMB=len(parts)+3,indices=len(parts)+4))
            parts+=[(pad(whole(a)),8,34962),(pad(np.rint(b*32767).astype('<i2')),8,34962),(pad(c),4,34962),(d,4,34962),(ix.astype('<u2'),0,34963)]
    views,body=[],b''
    for value,stride,target in parts:
        value=value if isinstance(value,bytes) else value.tobytes()
        view={'buffer':0,'byteOffset':len(body),'byteLength':len(value)}
        if stride:view['byteStride']=stride
        if target:view['target']=target
        views.append(view);body+=value+bytes(-len(value)%4)
    count=len(p)
    doc={'asset':{'version':'2.0','generator':'Tripo, packed by pureland pack.py'},
      'extensionsUsed':['KHR_mesh_quantization','EXT_texture_webp'],'extensionsRequired':['KHR_mesh_quantization','EXT_texture_webp'],
      'scene':0,'scenes':[{'nodes':[0]}],'nodes':[{'name':name,'mesh':0,'scale':[span]*3,'translation':low.astype(float).tolist()}],
      'meshes':[{'name':name,'primitives':[{'mode':4,'indices':3,'material':0,'attributes':{'POSITION':0,'NORMAL':1,'TEXCOORD_0':2}}]}],
      'accessors':[
        {'bufferView':0,'componentType':5123,'normalized':True,'type':'VEC3','count':count,'min':(q.min(0)/65535).tolist(),'max':(q.max(0)/65535).tolist()},
        {'bufferView':1,'componentType':5122,'normalized':True,'type':'VEC3','count':count},
        {'bufferView':2,'componentType':5123,'normalized':True,'type':'VEC2','count':count},
        {'bufferView':3,'componentType':5123 if small else 5125,'type':'SCALAR','count':len(index)}],
      'materials':[{'name':name,'pbrMetallicRoughness':{'baseColorTexture':{'index':0},'metallicFactor':0,'roughnessFactor':.5}}],
      'textures':[{'extensions':{'EXT_texture_webp':{'source':0}}}],
      'images':[{'name':name,'mimeType':'image/webp','bufferView':4}],'bufferViews':views,'buffers':[{'byteLength':len(body)}]}
    if limb is not None or extra:
        prim=doc['meshes'][0]['primitives'][0]
        kind={'<u2':5123,'<u4':5125,'<i2':5122,'|u1':5121}
        def accessor(view,shape):
            a=parts[view][0];doc['accessors'].append({'bufferView':view,'componentType':kind[a.dtype.str],'type':shape,'count':len(a),**({} if shape=='SCALAR' else {'normalized':True})})
            return len(doc['accessors'])-1
        if limb is not None:prim['attributes']['_LIMB']=accessor(5,'VEC4')
        # Distance levels travel as extras, so other viewers see one figure.
        prim['extras']={'lods':[{k:accessor(v,{'indices':'SCALAR','_LIMB':'VEC4'}.get(k,'VEC3')) for k,v in level.items()} for level in extra]}
    head=json.dumps(doc,separators=(',',':')).encode();head+=b' '*(-len(head)%4)
    glb=struct.pack('<4sII',b'glTF',2,28+len(head)+len(body))+struct.pack('<I4s',len(head),b'JSON')+head+struct.pack('<I4s',len(body),b'BIN\0')+body
    Path(out or here/(name+'.glb')).write_bytes(glb)
    print(f'{name}: {count} vertices, {len(index)//3} triangles, {Path(source).stat().st_size/1e6:.2f} -> {len(glb)/1e6:.2f} MB')

if __name__=='__main__':
    a=argparse.ArgumentParser(description=__doc__,formatter_class=argparse.RawDescriptionHelpFormatter)
    for k in ('buddha','guanyin','shizhi'):a.add_argument(k,nargs='?')
    a.add_argument('--one',nargs=2,metavar=('SOURCE','PACKED'))
    a.add_argument('--quality',type=int,default=92)
    o=a.parse_args()
    if o.one:write(Path(o.one[1]).stem,o.one[0],o.quality,o.one[1],fix=True,paint=bow)
    else:
        for k in ('buddha','guanyin','shizhi'):write(k,getattr(o,k),o.quality)
