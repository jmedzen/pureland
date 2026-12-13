p='pure-land/index.html'; s=open(p).read()
def R(a,b):
    global s
    assert s.count(a)==1, a[:70]; s=s.replace(a,b)
R("""          vec3 Lk = normalize(vec3(0.3, 0.85, 0.5));
          float wrap = clamp((dot(nf, Lk) + 0.3) / 1.3, 0.0, 1.0);
          float skyF = 0.5 + 0.5 * nf.y, bounce = clamp(-nf.y, 0.0, 1.0);
          vec3 lit = base * (0.2 + 0.92 * wrap * wrap) + base * vec3(0.85, 0.95, 1.15) * skyF * 0.16 + base * vec3(1.0, 0.72, 0.36) * bounce * 0.3;
          float sheen = pow(max(dot(nf, normalize(Lk + Vv)), 0.0), 36.0);
          vec3 col = lit * uGlow + base * 0.1 + mix(base, vec3(1.0, 0.94, 0.8), 0.55) * sheen * 0.42
                   + mix(base, vec3(1.0, 0.92, 0.7), 0.3) * f * 0.45 + mix(base, vec3(1.0), 0.35) * glint * 0.5;
          col *= shade;""",
"""          // a key light from above and to one side, as a sculptor lights a figure, so every plane of the face and every fold shows
          vec3 Lk = normalize(vec3(0.5, 0.72, 0.48));
          float wrap = clamp((dot(nf, Lk) + 0.18) / 1.18, 0.0, 1.0);
          float skyF = 0.5 + 0.5 * nf.y, bounce = clamp(-nf.y, 0.0, 1.0);
          vec3 lit = base * (0.13 + 1.0 * wrap * wrap) + base * vec3(0.85, 0.95, 1.15) * skyF * 0.14 + base * vec3(1.0, 0.72, 0.36) * bounce * 0.26;
          float sheen = pow(max(dot(nf, normalize(Lk + Vv)), 0.0), 36.0);
          vec3 col = lit * uGlow + base * 0.05 + mix(base, vec3(1.0, 0.94, 0.8), 0.55) * sheen * 0.42
                   + mix(base, vec3(1.0, 0.92, 0.7), 0.3) * f * 0.3 + mix(base, vec3(1.0), 0.35) * glint * 0.5;
          // the hollows and sharp turns of the form (eyelids, nostrils, lips, the folds of cloth) hold a little shadow
          float curv = length(fwidth(nf)) / max(length(fwidth(vWPos)), 1e-4);
          shade *= 1.0 - (is(p, 1.0) || is(p, 4.0) ? 0.28 : 0.16) * smoothstep(1.2, 6.0, curv);
          col *= shade;
          // the 袈裟 is cloth of light: it glows through where it is thin and where it turns from the eye
          if (uKasaya > 0.5 && (is(p, 0.0) || is(p, 7.0) || is(p, 8.0))) col += base * vec3(1.0, 0.8, 0.5) * (0.1 + 0.32 * pow(1.0 - ndv, 2.0));""")
open(p,'w').write(s)
