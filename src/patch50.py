p='pure-land/index.html'; s=open(p,encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
rep("""        col = mix(col, rflC * mix(vec3(1.0), jewel * 1.3, 0.35), rOk * clamp(0.1 + frC * 0.9, 0.0, 0.8) * (1.0 - cord * 0.7));""",
"""        col = mix(col, rflC * mix(vec3(1.0), jewel * 1.5, 0.55), rOk * clamp(0.06 + frC * 0.55, 0.0, 0.5) * (1.0 - cord * 0.7));""")
rep("""          vec3 rg = reflAt(gN.xz * 0.02, 0.35);""",
"""          vec3 rg = reflAt(gN.xz * 0.02, 0.35);
          float rl = dot(rg, vec3(0.3, 0.55, 0.15));
          rg = mix(vec3(rl), rg, 0.35) * 1.2 + vec3(0.32, 0.26, 0.18);     // gold keeps its own warmth whatever it mirrors""")
open(p,'w',encoding='utf-8').write(s); print('ok')
