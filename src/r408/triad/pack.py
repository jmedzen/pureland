"""Pack the three supplied Smart Mesh statues for the offline game.

    python3 src/r408/triad/pack.py buddha.glb guanyin.glb shizhi.glb [--quality 92]

Needs numpy and Pillow. Every vertex, triangle, UV seam and texel position is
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

def write(name,source,quality):
    p,n,uv,index,image=read(source)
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
    head=json.dumps(doc,separators=(',',':')).encode();head+=b' '*(-len(head)%4)
    out=struct.pack('<4sII',b'glTF',2,28+len(head)+len(body))+struct.pack('<I4s',len(head),b'JSON')+head+struct.pack('<I4s',len(body),b'BIN\0')+body
    (here/(name+'.glb')).write_bytes(out)
    print(f'{name}: {count} vertices, {len(index)//3} triangles, {Path(source).stat().st_size/1e6:.2f} -> {len(out)/1e6:.2f} MB')

if __name__=='__main__':
    a=argparse.ArgumentParser(description=__doc__,formatter_class=argparse.RawDescriptionHelpFormatter)
    for k in ('buddha','guanyin','shizhi'):a.add_argument(k)
    a.add_argument('--quality',type=int,default=92)
    o=a.parse_args()
    for k in ('buddha','guanyin','shizhi'):write(k,getattr(o,k),o.quality)
