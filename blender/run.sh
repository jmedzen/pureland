#!/bin/bash
# run.sh sigma ratio tag addjson
cd "$(dirname "$0")"
python3 sdf.py ${OCC:-occ.bin} $3 $1 "$4" && timeout 500 blender -b -P dec.py -- $PWD/$3-mc.json $PWD/$3-dec.json $2 $PWD/$3 2>&1 | grep -E "^dec|rror"
python3 -c "
from PIL import Image
a=[Image.open('$3-'+n+'.png') for n in 'abc']
o=Image.new('RGB',(1800,560))
for i,im in enumerate(a): o.paste(im,(i*600,0))
o.save('$3.png')"
