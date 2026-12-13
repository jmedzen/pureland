p='pure-land/index.html'; s=open(p,encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
a = s.index("    uniforms: { ...shared },\n    vertexShader: VS_COMMON,\n    fragmentShader: FS_HEAD + /* glsl */`\n      void main(){\n        vec2 p = vWPos.xz; float t = uTime;\n        // analytic gradient")
b = s.index("    transparent: true, depthWrite: false, side: THREE.DoubleSide,\n  }));\nwater.renderOrder = 2;")
s = s[:a] + r"""    uniforms: { ...shared, uRefl: { value: MIRROR.rt ? MIRROR.rt.texture : null }, uReflMat: { value: MIRROR.texMat }, uReflOn: { value: MIRROR.rt ? 1 : 0 } },
    vertexShader: VS_COMMON,
    fragmentShader: FS_HEAD + /* glsl */`
      uniform sampler2D uRefl; uniform mat4 uReflMat; uniform float uReflOn;
      float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float vn(vec2 x){ vec2 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y); }
      float hgt(vec2 p, float t){
        // 八功德水: still and soft; only a slow breath moves over it, with fine ripples on top
        float h = 0.0;
        h += sin(dot(p, vec2(0.8, 0.3)) * 0.9 + t * 0.7) * 0.03;
        h += sin(dot(p, vec2(-0.4, 0.9)) * 1.4 + t * 0.9) * 0.02;
        h += (vn(p * 1.3 + vec2(t * 0.25, t * 0.15)) - 0.5) * 0.03;
        h += (vn(p * 3.1 - vec2(t * 0.35, -t * 0.2)) - 0.5) * 0.012;
        h += (vn(p * 7.0 + vec2(t * 0.6, t * 0.4)) - 0.5) * 0.004;
        return h;
      }
      void main(){
        vec2 p = vWPos.xz; float t = uTime;
        float e = 0.06, h0 = hgt(p, t);
        vec2 g = vec2(hgt(p + vec2(e, 0.0), t) - h0, hgt(p + vec2(0.0, e), t) - h0) / e;
        vec3 n = normalize(vec3(-g.x, 1.0, -g.y));
        vec3 v = normalize(vViewDir);
        float fres = 0.02 + 0.98 * pow(clamp(1.0 - dot(n, v), 0.0, 1.0), 5.0);
        // what stands round the pool, mirrored in the water
        vec3 rf;
        if (uReflOn > 0.5) { vec4 rc = uReflMat * vec4(vWPos.x, 0.0, vWPos.z, 1.0); rf = texture2D(uRefl, rc.xy / rc.w + n.xz * 0.05).rgb; }
        else { vec3 r = reflect(-v, n); rf = mix(vec3(1.4, 1.3, 1.15), uFogColor * 0.9, smoothstep(0.0, 0.4, r.y)); }
        vec3 L = normalize(vec3(0.15, 0.5, -1.0));
        float spec = pow(max(dot(reflect(-v, n), L), 0.0), 400.0) * 6.0 + pow(max(dot(reflect(-v, n), L), 0.0), 40.0) * 0.25;
        // clear as nothing: the golden sand below is seen through it, faintly jade where the water is deep
        float a = clamp(fres + 0.1, 0.0, 1.0);
        vec3 col = (min(rf, vec3(5.0)) * fres + vec3(0.16, 0.5, 0.46) * 0.1 + vec3(1.0, 0.95, 0.82) * spec) / a;
        gl_FragColor = vec4(applyFog(col), clamp(a + spec * 0.3, 0.0, 1.0));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
""" + s[b:]
# the sand: fewer white specks
rep("vec3 col = sand + vec3(1.0,0.95,0.8) * tw * 1.4;", "vec3 col = sand + vec3(1.0,0.95,0.8) * tw * 0.35;")
open(p,'w',encoding='utf-8').write(s); print('ok')
