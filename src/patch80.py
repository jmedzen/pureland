import sys
p='pure-land/index.html'; s=open(p).read()
def R(a,b):
    global s
    assert s.count(a)==1, a[:60]; s=s.replace(a,b)
R("float barb = sin(ang * 70.0 + vLoc.z * 30.0 + sin(vLoc.z * 90.0 + ang * 9.0) * 1.5) * sin(ang * 23.0 - vLoc.z * 140.0);\n          base *= 1.0 + 0.07 * barb * pole;",
  "float barb = sin(ang * 90.0 + vLoc.z * 25.0 + sin(vLoc.z * 70.0 + ang * 7.0) * 1.2);\n          base *= 1.0 + 0.025 * barb * pole;")
R("const hd = new THREE.SphereGeometry(hr, 22, 16);","const hd = new THREE.SphereGeometry(hr, LOW ? 20 : 34, LOW ? 14 : 26);")
R("0.07 - Math.min(L, 0.6) * 0.035, 12, false);","0.07 - Math.min(L, 0.6) * 0.035, LOW ? 10 : 16, false);")
R("const j = Math.floor(i / 13),","const j = Math.floor(i / (LOW ? 11 : 17)),")
R("col += mix(base, vec3(1.0), 0.6) * pow(fr, 3.0) * 0.35;                 // a rim of light: the bird is light too",
  "col += mix(base, vec3(1.0), 0.6) * pow(fr, 3.0) * 0.35;                 // a rim of light: the bird is light too\n        if (kind > 0.5 && kind < 1.5) col += mix(base, vec3(1.0, 0.97, 0.9), 0.5) * pow(max(dot(reflect(-v, n), L), 0.0), 6.0) * 0.16;   // the soft satin sheen of plumage")
open(p,'w').write(s)
