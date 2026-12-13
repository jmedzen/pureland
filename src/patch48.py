p='pure-land/index.html'; s=open(p,encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
rep("""        vec3 env = mix(vec3(2.2, 1.9, 1.5), vec3(0.5, 0.62, 0.95), smoothstep(0.0, 0.35, gR.y));
        env = mix(env, vec3(0.42, 0.4, 0.38), smoothstep(0.0, -0.06, gR.y));""",
"""        // the far rows of trees and halls mirrored along the horizon: a broken band of shade under the bright line
        float raz = atan(gR.x, -gR.z + 1e-7);
        float skyline = 0.5 + 0.5 * sin(raz * 23.0 + sin(raz * 7.0) * 2.0) * sin(raz * 41.0 + 1.3);
        vec3 env = mix(vec3(2.4, 2.0, 1.45), vec3(0.26, 0.34, 0.56), smoothstep(0.0, 0.16, gR.y));
        env = mix(env, vec3(0.5, 0.42, 0.34) * (0.7 + 0.6 * skyline), smoothstep(0.012, 0.05, gR.y) * smoothstep(0.12, 0.05, gR.y) * 0.75);
        env = mix(env, vec3(0.3, 0.27, 0.24), smoothstep(0.0, -0.05, gR.y));""")
rep("vec3 F0 = vec3(1.0, 0.62, 0.16);", "vec3 F0 = vec3(1.0, 0.6, 0.13);")
open(p,'w',encoding='utf-8').write(s); print('ok')
