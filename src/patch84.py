p='pure-land/index.html'; s=open(p).read()
def R(a,b):
    global s
    assert s.count(a)==1, a[:70]; s=s.replace(a,b)
R("if (list.length >= 80) break;","if (list.length >= (LOW ? 46 : 80)) break;")
R("const s = new THREE.SphereGeometry(R * 0.06, LOW ? 5 : 8, LOW ? 3 : 5); s.scale(1, 0.35, 1);",
  "const s = LOW ? new THREE.OctahedronGeometry(R * 0.06, 0) : new THREE.SphereGeometry(R * 0.06, 8, 5); s.scale(1, 0.35, 1);")
R("const NS = LOW ? 12 : 40;","const NS = LOW ? 8 : 40;")
R("const f = new THREE.CylinderGeometry(0.0045, 0.006, len, 4, 1);","const f = new THREE.CylinderGeometry(0.0045, 0.006, len, LOW ? 3 : 4, 1, LOW);")
open(p,'w').write(s)
