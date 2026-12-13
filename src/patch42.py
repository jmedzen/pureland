p='pure-land/index.html'; s=open(p,encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
# light bends as it enters the crystal: the view ray goes down more steeply below the surface
rep("""        vec2 pv = -V.xz / max(V.y, 0.08);""",
"""        float sI = length(V.xz), sR = sI / 1.55;                       // bent as it enters the crystal
        vec2 pv = sI > 1e-4 ? -V.xz / sI * sR / sqrt(1.0 - sR * sR) : vec2(0.0);""")
# at a low glance the clear face mirrors the light, so what lies below shows mostly when you look down
rep("""        under = under * mix(vec3(1.0), jewel * 1.6, 0.35);""",
"""        under = under * mix(vec3(1.0), jewel * 1.6, 0.35) * smoothstep(0.12, 0.6, V.y);""")
# gold: more glints, from the Buddha's light and from the sky, so the road sparkles as you walk
rep("""        float glint = step(0.55, hash(gcell + 7.3)) * gdot * pow(max(dot(reflect(-V, gn2), LB), 0.0), 18.0);""",
"""        vec3 gRr = reflect(-V, gn2);
        float glint = step(0.4, hash(gcell + 7.3)) * gdot * (pow(max(dot(gRr, LB), 0.0), 18.0) + 0.7 * pow(max(dot(gRr, LS), 0.0), 24.0));""")
open(p,'w',encoding='utf-8').write(s); print('ok')
