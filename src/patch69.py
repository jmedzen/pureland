f='pure-land/index.html'; s=open(f).read()
R=[
("{ name: '舍利', body: '#3c2f4a', head: '#2a2238', wing: '#4a3a5c', tip: '#ffffff', tail: '#3a2c48', beak: '#ffb52e', neck: 0.08, span: 0.75, size: 0.75, tailType: 'short', crest: '#3a2c48', irid: 0.55, eye: '#ffcf4a' },",
 "{ name: '舍利', body: '#5a5fb8', head: '#3a4090', wing: '#6a70c8', tip: '#ffffff', tail: '#4f55a8', beak: '#ffb52e', neck: 0.08, span: 0.75, size: 0.75, tailType: 'short', crest: '#4a50a0', irid: 0.7, eye: '#ffcf4a' },"),
("[0.17, 0.3], [0.1, 0.38], [0.001, 0.41]].map(([r, y]) => new THREE.Vector2(r, y)), 18, 0, Math.PI * 2);",
 "[0.17, 0.3], [0.1, 0.38], [0.001, 0.41]].map(([r, y]) => new THREE.Vector2(r, y)), 30, 0, Math.PI * 2);"),
# swan: an S-curved neck
("      const neckPts = [V3(hx * 0.4, 0.06, 0.28), V3(hx * 0.8, 0.12 + L * 0.55, 0.36 + L * 0.05), V3(hx, 0.14 + L * 0.95, 0.34 + L * 0.3)];",
 "      const neckPts = L > 0.3\n        ? [V3(0, 0.06, 0.28), V3(0, 0.12 + L * 0.3, 0.44), V3(0, 0.14 + L * 0.62, 0.34), V3(0, 0.14 + L * 0.9, 0.3), V3(0, 0.14 + L * 1.0, 0.36 + L * 0.12)]   // the swan's S\n        : [V3(hx * 0.4, 0.06, 0.28), V3(hx * 0.8, 0.12 + L * 0.55, 0.36 + L * 0.05), V3(hx, 0.14 + L * 0.95, 0.34 + L * 0.3)];"),
("      const nk = new THREE.TubeGeometry(curve, 10, 0.07 - Math.min(L, 0.6) * 0.035, 10, false);",
 "      const nk = new THREE.TubeGeometry(curve, L > 0.3 ? 24 : 10, 0.07 - Math.min(L, 0.6) * 0.035, 12, false);\n      if (L > 0.3) { const pa = nk.attributes.position, nseg = 25; for (let i = 0; i < pa.count; i++) { const j = Math.floor(i / 13), c0 = curve.getPoint(j / (nseg - 1)), t = j / (nseg - 1), f = 1.5 - 0.65 * t; pa.setXYZ(i, c0.x + (pa.getX(i) - c0.x) * f, c0.y + (pa.getY(i) - c0.y) * f, c0.z + (pa.getZ(i) - c0.z) * f); } nk.computeVertexNormals(); }   // thick at the breast, slender at the head"),
# folded wings lie on the flanks and back, outside the body
("          vec3 fp = vec3(s * (0.16 + (ax - 0.1) * 0.08), pos.y + 0.03 + (ax - 0.1) * 0.05, pos.z * 0.6 - (ax - 0.1) * 0.85 + 0.05);",
 "          float fz = pos.z * 0.6 - (ax - 0.1) * 0.85 + 0.05;\n          float br = 0.225 * smoothstep(-0.56, 0.02, fz) + 0.03;                      // the body's girth there\n          vec3 fp = vec3(s * (br * 0.92 + (ax - 0.1) * 0.012), 0.05 + br * 0.55 + pos.y * 0.4 + (ax - 0.1) * 0.03, fz);"),
# contour feathers stronger, with a pale edge to each
("          float sc = smoothstep(0.55, 0.15, length(vec2(f.x * 1.2, f.y - 0.1)));\n          base *= 0.93 + 0.1 * sc;",
 "          float dd = length(vec2(f.x * 1.2, f.y - 0.1));\n          float sc = smoothstep(0.55, 0.15, dd), edge = smoothstep(0.42, 0.52, dd) * smoothstep(0.62, 0.52, dd);\n          base *= 0.82 + 0.22 * sc;\n          base = mix(base, vec3(1.0, 0.98, 0.94), edge * 0.18);"),
]
for x,y in R:
    assert s.count(x)==1,x[:60]; s=s.replace(x,y)
open(f,'w').write(s)
