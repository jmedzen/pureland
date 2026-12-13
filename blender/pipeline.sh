#!/bin/bash
# dump the three main figures (desktop and phone builds), bake occlusion + thinness in Blender, pack for the page
set -e
cd "$(dirname "$0")/../test"
FIGS='[["buddha",true],["guanyin",true],["shizhi",true]]' HC=8 timeout 200 node dumpfig.js ../pure-land/index.html ../figs
FIGS='[["buddha",true],["guanyin",true],["shizhi",true]]' timeout 200 node dumpfig.js ../pure-land/index.html ../figs m
cd ../blend
for f in buddha-hi-d guanyin-hi-d shizhi-hi-d buddha-hi-m guanyin-hi-m shizhi-hi-m; do
  timeout 1200 blender -b -P ray_ao.py -- ../figs/$f.json $f.bin 40 0.12 2>&1 | grep done
done
python3 pack.py
