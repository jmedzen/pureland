"""Write maitreya-smile-web.glb: the same mesh, byte for byte, with the 12 MB
PNG colour map stored as WebP. maitreya-smile.glb stays as the master.

    python3 src/figures/maitreya/maitreya-web.py [--quality 92]
"""
import argparse,io,json,struct
from pathlib import Path
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
here=Path(__file__).resolve().parent
a=argparse.ArgumentParser(description=__doc__);a.add_argument('--quality',type=int,default=92);q=a.parse_args().quality
raw=(here/'maitreya-smile-web.glb').read_bytes();n=struct.unpack('<I',raw[12:16])[0]
doc=json.loads(raw[20:20+n]);data=raw[28+n:];image=doc['images'][0];out=b''
for i,v in enumerate(doc['bufferViews']):
    o=v.get('byteOffset',0);part=data[o:o+v['byteLength']]
    if i==image['bufferView']:
        w=io.BytesIO();Image.open(io.BytesIO(part)).convert('RGB').save(w,'WEBP',quality=q,method=6);part=w.getvalue();image['mimeType']='image/webp'
    v['byteOffset']=len(out);v['byteLength']=len(part);out+=part+bytes(-len(part)%4)
doc['buffers']=[{'byteLength':len(out)}]
head=json.dumps(doc,separators=(',',':')).encode();head+=b' '*(-len(head)%4)
glb=struct.pack('<4sII',b'glTF',2,28+len(head)+len(out))+struct.pack('<I4s',len(head),b'JSON')+head+struct.pack('<I4s',len(out),b'BIN\0')+out
(here/'maitreya-smile-web.glb').write_bytes(glb);print(len(raw),'->',len(glb))
