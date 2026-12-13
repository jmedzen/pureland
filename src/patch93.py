import sys
p='pure-land/index.html'; s=open(p).read()
def rep(a,b):
    global s
    if s.count(a)!=1: sys.exit('miss '+a[:70])
    s=s.replace(a,b)
# body nearly opaque so overlapping small feathers do not show as spots of different depth
rep("""          base = mix(base * (0.9 + 0.1 * smoothstep(0.0, 0.2, vLoc.y)), mix(base, vec3(1.0, 0.97, 0.92), 0.35), under * 0.8);
        }""","""          base = mix(base * (0.9 + 0.1 * smoothstep(0.0, 0.2, vLoc.y)), mix(base, vec3(1.0, 0.97, 0.92), 0.35 * (1.0 - 0.6 * uIrid)), under * 0.8);
          a = 0.95;
        }""")
rep("""          a = 0.92 - 0.3 * smoothstep(0.8, 1.0, abs(u)) * smoothstep(0.5, 1.0, al);
          // the rounded rim""","""          a = 0.95 - 0.45 * smoothstep(0.8, 1.0, abs(u)) * smoothstep(0.5, 1.0, al);
          // the rounded rim""")
# iridescence: the jewel colour turns a little through its neighbours (blue to teal to green), never to a foreign pink
rep("""        float fr = 1.0 - abs(dot(n, v));
        vec3 hue = 0.5 + 0.5 * cos(6.2832 * (fr * 1.3 + vec3(0.0, 0.33, 0.67) + 0.55));
        col = mix(col, col * 0.6 + hue * dot(base, vec3(0.33)) * 1.2, uIrid * fr * 0.7);
        col += mix(base, vec3(1.0), 0.6) * pow(fr, 3.0) * 0.35;                 // a rim of light: the bird is light too""",
"""        float fr = 1.0 - abs(dot(n, v));
        {
          const mat3 toY = mat3(0.299, 0.596, 0.211, 0.587, -0.274, -0.523, 0.114, -0.322, 0.312);
          const mat3 toR = mat3(1.0, 1.0, 1.0, 0.956, -0.272, -1.106, 0.621, -0.647, 1.703);
          vec3 yiq = toY * col; float ha = (fr - 0.35) * 1.6 + 0.25 * sin(vLoc.z * 9.0 + vLoc.x * 7.0);
          float c = cos(ha), s2 = sin(ha); yiq.yz = vec2(c * yiq.y - s2 * yiq.z, s2 * yiq.y + c * yiq.z) * (1.0 + 0.35 * fr);
          col = mix(col, max(toR * yiq, vec3(0.0)) * (1.0 + 0.25 * fr), uIrid * 0.85);
        }
        col += mix(base, vec3(1.0), 0.35) * pow(fr, 3.0) * 0.28;                 // a rim of light: the bird is light too""")
open(p,'w').write(s); print('ok')
