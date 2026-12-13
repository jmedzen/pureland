import re,sys
p='pure-land/index.html'; s=open(p).read()
a=s.index("      uniform vec3 uColor; uniform vec3 uGlow;\n      void main(){\n        vec3 n = normalize(vN);\n        float f = pow(max(1.0 - abs(dot(n, normalize(vViewDir))), 0.0), 1.5);\n        float flow")
b=s.index("transparent: true, depthWrite: true, side: THREE.FrontSide,", a)
new='''      uniform vec3 uColor; uniform vec3 uGlow;
      float th(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float tn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
        return mix(mix(th(i), th(i+vec2(1,0)), f.x), mix(th(i+vec2(0,1)), th(i+vec2(1,1)), f.x), f.y); }
      void main(){
        vec3 n0 = normalize(vN), V = normalize(vViewDir);
        // 紫金為本: a carved jewel trunk, its grain twisting upward in soft flutes, light living in the grooves
        float a = vUv.x * 6.2832, y = vWPos.y;
        float tw = a * 7.0 + y * 0.55 + 0.9 * sin(y * 0.8 + a * 2.0) + 0.45 * sin(y * 2.3 - a * 3.0);
        float ridge = smoothstep(0.05, 0.95, 0.5 + 0.5 * sin(tw));
        float g1 = tn(vec2(a * 12.0 + sin(y * 0.7) * 1.5, y * 1.1)), g2 = tn(vec2(a * 38.0, y * 4.5 + a * 3.0));
        float h = ridge * 0.72 + g1 * 0.2 + g2 * 0.08;
        vec3 dpx = dFdx(vWPos), dpy = dFdy(vWPos);
        float fade = 1.0 - smoothstep(18.0, 55.0, vDepth);
        float bs = 0.07 * fade;
        float dhx = dFdx(h) * bs, dhy = dFdy(h) * bs;
        vec3 r1 = cross(dpy, n0), r2 = cross(n0, dpx); float det = dot(dpx, r1);
        vec3 n = normalize(abs(det) * n0 - sign(det) * (dhx * r1 + dhy * r2));
        if (abs(det) < 1e-9) n = n0;
        float f = pow(max(1.0 - abs(dot(n0, V)), 0.0), 1.5);
        vec3 Lk = normalize(vec3(0.3, 0.8, 0.5));
        float dif = 0.5 + 0.5 * dot(n, Lk);
        vec3 base = uColor * vCol;
        float groove = 1.0 - ridge;
        float flow = pow(0.5 + 0.5 * sin(y * 1.6 - uTime * 1.4 + tw * 0.15), 6.0);
        // light from within shows most in the grooves and at the thin edges
        vec3 inner = mix(uGlow, mix(base, vec3(1.0), 0.45), 0.4);
        vec3 col = base * (0.36 + 0.5 * dif) * (0.9 + 0.12 * g1);
        col += inner * (groove * (0.1 + flow * 0.22) + f * 0.16);
        // polished sheen: highlights carry the jewel's own colour, broken by the fine grain
        vec3 R = reflect(-V, n);
        float sp = pow(max(dot(R, Lk), 0.0), 70.0) * (0.6 + 0.6 * ridge) + pow(max(dot(R, Lk), 0.0), 12.0) * 0.12;
        col += mix(base, vec3(1.0), 0.45) * sp * 0.7;
        float glint = step(0.965, th(floor(vec2(a * 70.0, y * 26.0)))) * pow(max(dot(R, Lk), 0.0), 8.0) * fade;
        col += mix(base, vec3(1.0), 0.6) * glint * 0.35;
        gl_FragColor = vec4(applyFog(col), clamp(0.82 + 0.16 * f + groove * 0.02, 0.0, 1.0));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    '''
s=s[:a]+new+s[b:]
s=s.replace("const STEM = [C('#c98a5a', 1),","const STEM = [C('#d0905e', 1),")
open(p,'w').write(s)
