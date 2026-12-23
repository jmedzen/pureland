"""Join the two baked layouts into lands.bin, storing equal lists once."""
import json,zlib
from pathlib import Path
here=Path(__file__).parent;recs=[];body=b'';seen={}
for k in (0,1):
    d=zlib.decompress((here/f'lands-{k}.bin').read_bytes());m=d.index(b'\n');rows=json.loads(d[:m]);d=d[m+1:]
    for i,(kind,level,layout,n,src,count,off) in enumerate(rows):
        blob=d[off:rows[i+1][6] if i+1<len(rows) else len(d)]
        key=(kind,level,n,src,blob)
        if key in seen:continue
        seen[key]=1;recs.append([kind,level,n,src,count,len(body)]);body+=blob
out=zlib.compress(json.dumps(recs,separators=(',',':')).encode()+b'\n'+body,9)
(here/'lands.bin').write_bytes(out);print(len(recs),'lists',len(out),'bytes')
