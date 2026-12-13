import re
f='pure-land/index.html'; s=open(f).read()
old=s[s.index("          float vaz = atan(-V.x, -V.z + 1e-7);"):s.index("        vec3 gold = gFres * env;")]
new='''          float vaz = atan(-V.x, -V.z + 1e-7);                                        // things standing on the gold mirror straight below themselves on screen
          float streak = 0.5 + 0.5 * sin(vaz * 41.0 + sin(vaz * 13.0) * 2.0) * sin(vaz * 17.0 + 0.7);
          streak = smoothstep(0.25, 0.85, streak);
          float pch = vnoise(p * 0.11 + V.xz * 2.5) * 0.6 + vnoise(p * 0.37 - V.xz * 4.0) * 0.4;   // soft shapes of sky and land sliding over the metal as you move
          float lit = mix(streak, pch, smoothstep(0.2, 0.7, gR.y));
          lit = clamp(lit * 0.75 + (pch - 0.5) * 0.6 + 0.12, 0.0, 1.0);
          vec3 darkR = vec3(0.32, 0.27, 0.22);                                          // the trees and halls mirrored as deep bands
          vec3 brightR = mix(vec3(1.75, 1.5, 1.12), vec3(0.75, 0.9, 1.25), smoothstep(0.45, 1.0, gR.y) * 0.7);
          env = mix(darkR, brightR, lit);
          float gl = exp(-az * az / 0.0015 - el * el / 0.25);                            // a narrow column of the Buddha's light, like sun on water
          env += vec3(1.0, 0.9, 0.65) * 1.1 * gl;
          sheen = smoothstep(0.55, 1.0, lit) * 0.45 + gl * 0.4;
'''
s=s.replace(old,new)
s=s.replace("        if (rOk > 0.5) {\n          vec3 rg = reflAt(","        float sheen = 0.0;\n        if (rOk > 0.5) {\n          vec3 rg = reflAt(")
s=s.replace("        vec3 gold = gFres * env;                                                  // metal: its colour is what it mirrors, tinted gold\n",
"        vec3 gold = gFres * env;                                                  // metal: its colour is what it mirrors, tinted gold\n        gold = mix(gold, env * vec3(1.0, 0.86, 0.58), sheen);                     // bright reflections in polished gold turn pale\n")
open(f,'w').write(s)
