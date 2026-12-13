p='pure-land/index.html'; s=open(p,encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
rep("""      float caustic(vec2 p, float t){
        float c = 0.0;
        c += sin(p.x*1.7 + t*0.9 + sin(p.y*1.3 + t*0.7));
        c += sin(p.y*1.9 - t*0.8 + sin(p.x*1.1 - t*0.5));
        c += sin((p.x+p.y)*1.2 + t*0.6);
        return pow(abs(c)/3.0, 3.0);
      }""",
"""      // light gathered by the moving surface into a fine net of bright lines on the sand
      float caustic(vec2 uv, float t){
        vec2 p = mod(uv * 6.2831, 6.2831) - 250.0, i = p; float c = 1.0, inten = 0.005;
        for (int n = 0; n < 4; n++) {
          float tt = t * (1.0 - 3.5 / float(n + 1));
          i = p + vec2(cos(tt - i.x) + sin(tt + i.y), sin(tt - i.y) + cos(tt + i.x));
          c += 1.0 / length(vec2(p.x / (sin(i.x + tt) / inten), p.y / (cos(i.y + tt) / inten)));
        }
        c /= 4.0; c = 1.17 - pow(c, 1.4);
        return clamp(pow(abs(c), 8.0), 0.0, 3.0);
      }""")
rep("""        vec3 sand = vec3(1.0, 0.74, 0.36) * 0.55;
        float grain = hash(floor(p*40.0));
        sand *= 0.85 + 0.3*grain;""",
"""        vec3 sand = vec3(1.0, 0.7, 0.3) * 0.62;                  // 池底純以金沙布地
        float grain = hash(floor(p*60.0));
        sand *= 0.92 + 0.14*grain;
        sand *= 0.9 + 0.1 * sin(p.x * 0.7 + sin(p.y * 0.5) * 2.0);  // soft ripples left in the sand""")
rep("""        col += vec3(1.0, 0.92, 0.7) * caustic(p*0.9, uTime) * 1.2;""",
"""        col += vec3(1.0, 0.93, 0.72) * caustic(p * 0.09, uTime * 0.35) * 0.55;""")
open(p,'w',encoding='utf-8').write(s); print('ok')
