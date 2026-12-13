p='pure-land/index.html'; s=open(p,encoding='utf-8').read()
a="jewel = mix(jewel, vec3(1.0, 0.7, 0.26), 0.4 * (1.0 - smoothstep(22.0, 34.0, sq)));   // 黃金為地 near the pool"
assert s.count(a)==1
s=s.replace(a, a+"\n        // seen from afar the many jewels melt into one calm golden light, so the land does not read as a patchwork\n        jewel = mix(jewel, vec3(1.0, 0.84, 0.58), 0.6 * smoothstep(25.0, 90.0, vDepth));")
open(p,'w',encoding='utf-8').write(s); print('patch23 ok')
