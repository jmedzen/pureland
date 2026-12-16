import sys
s=open('/root/pl/base.html').read()
ped=open('/root/pl/code/pedestal.js').read(); grade=open('/root/pl/code/grade.js').read()
LIFT=sys.argv[1] if len(sys.argv)>1 else '9.0'
rep=[("const MAIN_DAIS_Y = 6.0, SIDE_X = 36,",f"const MAIN_LIFT = {LIFT};   // the great lotus stands on its red mani 花台, this high\nconst MAIN_DAIS_Y = 6.0 + MAIN_LIFT, SIDE_X = 36,"),
("    thr.set(li, new THREE.Matrix4().makeTranslation(TX, 0.25, TZ)","    const BY = 0.25 + (li ? 0 : MAIN_LIFT);\n    thr.set(li, new THREE.Matrix4().makeTranslation(TX, BY, TZ)"),
("lights.push({ p: new THREE.Vector3(TX + Math.sin(a2) * rr, 0.25 + r.L","lights.push({ p: new THREE.Vector3(TX + Math.sin(a2) * rr, BY + r.L"),
("\n  // 於其臺上，自然而有四柱寶幢，一一寶幢如百千萬億須彌山\n", ped+"\n  // 於其臺上，自然而有四柱寶幢，一一寶幢如百千萬億須彌山\n"),
("renderer.toneMappingExposure = 0.92;","renderer.toneMappingExposure = 0.82;   // a little lower, so bright colours are not washed toward white before the grade\n"),
("composer.addPass(new OutputPass());\n","composer.addPass(new OutputPass());\n"+grade),
]
for x in sys.argv[2:]:
    pass
import json,os
exec(open('/root/pl/code/buddha.py').read()); rep += REP
extra='/root/pl/code/extra.json'
if os.path.exists(extra): rep+= [tuple(p) for p in json.load(open(extra))]
for a,b in rep:
    assert s.count(a)==1,(a[:80],s.count(a)); s=s.replace(a,b)
open('/root/pl/work/index.html','w').write(s)
print('built', len(s))
