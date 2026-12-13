p='pure-land/index.html'; s=open(p).read()
a=s[s.index("          float uu = clamp((ax - 0.1) / max(uSpan - 0.1, 0.1), 0.0, 1.0);"):s.index("          nrm = normalize(mix(nrm, vec3(s, 0.4, 0.0), fold));")]
b='''          float uu = clamp((ax - 0.1) / max(uSpan - 0.1, 0.1), 0.0, 1.0);
          float cc = clamp((0.17 - pos.z) / max(uSpan * 0.5, 0.1), 0.0, 1.3);   // 0 at the leading edge, 1 at the feather tips
          // the arm lies along the upper flank, the secondaries hang over the side, the primaries run back over the rump to cross above the tail
          float fz = 0.2 - uu * 0.3 - cc * (0.22 + 0.24 * uu);
          float fy = 0.1 + uu * 0.025 - cc * 0.15 * (1.0 - uu * 0.75);
          float rz = 0.228 * sqrt(max(0.0, 1.0 - pow((fz - 0.03) / 0.47, 2.0)));
          float ry = fy > -0.02 ? rz * 0.72 : rz * 0.95;
          float ex = max(rz * sqrt(max(0.05, 1.0 - pow((fy + 0.02) / max(ry, 0.01), 2.0))), 0.018) + 0.012 + uu * 0.006 + (aFeat.z > 5.5 ? 0.007 : 0.0);
          vec3 fp = vec3(s * ex, fy, fz);
'''
s=s.replace(a,b)
s=s.replace("nrm = normalize(mix(nrm, vec3(s, 0.4, 0.0), fold));","nrm = normalize(mix(nrm, vec3(s * 0.9, 0.45, 0.05), fold));")
# no feather rows on the neck and head, where they read as rings
a2="float pole = smoothstep(0.03, 0.13, length(vLoc.xy - vec2(0.0, -0.02)));"
assert s.count(a2)==1
s=s.replace(a2, a2[:-1]+" * (1.0 - smoothstep(0.1, 0.17, vLoc.y));")
open(p,'w').write(s)
