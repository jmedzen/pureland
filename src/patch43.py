p='pure-land/index.html'; s=open(p,encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
rep("const float PR = 2.0, H0 = 9.0, SP = 14.0;", "const float PR = 2.2, H0 = 6.0, SP = 14.0;")
rep("float fade = exp(-tH * 0.03);", "float fade = exp(-tH * 0.018);")
rep("vec3 pc = vec3(1.0, 0.58, 0.14) * lit * 0.9 + vec3(1.0, 0.85, 0.5) * 0.5 * ridge;", "vec3 pc = vec3(1.0, 0.58, 0.14) * lit * 1.25 + vec3(1.0, 0.85, 0.5) * 0.6 * ridge;")
rep("vec3 col = jewel * (0.48 + 0.34 * heart) * mix(1.0, facetLum, calm) + under * 0.5;", "vec3 col = jewel * (0.48 + 0.34 * heart) * mix(1.0, facetLum, calm) + under * 0.6;")
open(p,'w',encoding='utf-8').write(s); print('ok')
