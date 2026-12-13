p='pure-land/index.html'; s=open(p).read()
a="""            vec2 q = vec2(atan(h.x, h.z + 1e-7) * 7.0, acos(clamp(h.y, -1.0, 1.0)) * 22.0);
            float r = length(fract(q) - 0.5);
            glint = (1.0 - smoothstep(0.18, 0.42, r)) * 0.6;"""
assert s.count(a)==1
b="""            float lat = acos(clamp(h.y, -1.0, 1.0));
            vec2 q = vec2(atan(h.x, h.z + 1e-7) * 30.0 * max(sin(lat), 0.25) / 6.2832 * 2.0, lat * 16.0);
            q.x += 0.5 * mod(floor(q.y), 2.0);
            vec2 fq = fract(q) - 0.5; float r = length(fq);
            // each curl a small dome turning to the right, lit on its upper side, a shadow where the curls meet
            float th = atan(fq.y, fq.x), sw = 0.5 + 0.5 * sin(th * 1.0 - r * 26.0);
            shade = 0.55 + 0.45 * (1.0 - smoothstep(0.08, 0.5, r)) * (0.75 + 0.25 * sw);
            glint = (1.0 - smoothstep(0.05, 0.25, length(fq - vec2(-0.1, 0.12)))) * 0.55;"""
s=s.replace(a,b); open(p,'w').write(s)
