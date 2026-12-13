p='pure-land/index.html'; s=open(p).read()
def R(a,b):
    global s
    assert s.count(a)==1, a[:70]; s=s.replace(a,b)
# contour feathers over the body
R("""    add(body, sp.body, { kind: 1 });
""", """    add(body, sp.body, { kind: 1 });
    // contour feathers: small rounded feathers lying over one another from breast to rump, each lifting a hair at its tip,
    // so the bird's outline breaks into soft scallops and the light finds every row
    { const bp = body.attributes.position, bn = body.attributes.normal, NPt = (LOW ? 14 : 28) + 1, NA = LOW ? 22 : 40, stA = LOW ? 3 : 2;
      const sh = (i, k) => { const h = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return h - Math.floor(h); };
      const _p = new THREE.Vector3(), _n = new THREE.Vector3(), back = new THREE.Vector3(0, 0, -1);
      for (let a = 0; a < NA; a += stA) for (let j = 3; j < NPt - 3; j++) {
        if (((a / stA) + j) % 2) continue;
        const vi = a * NPt + j; _p.fromBufferAttribute(bp, vi); _n.fromBufferAttribute(bn, vi).normalize();
        if (_n.y < -0.55 || _p.z > 0.34) continue;
        const t = (j - 3) / (NPt - 6), r = sh(a, j);
        const d = back.clone().addScaledVector(_n, -_n.dot(back)).normalize().addScaledVector(_n, 0.1).normalize();
        const sd = new THREE.Vector3().crossVectors(_n, d).normalize();
        const len = (0.06 + 0.045 * Math.sin(Math.PI * Math.min(1, t * 1.1))) * (0.9 + 0.2 * r);
        const root = _p.clone().addScaledVector(_n, 0.003).addScaledVector(d, -len * 0.35);
        feather(root, d, sd, len, len * 0.42, mixC(sp.body, r > 0.5 ? '#ffffff' : '#000000', 0.05 * r), { kind: 12 }, v => Math.sin(Math.PI * Math.min(1, 0.12 + v * 0.95)) * (0.7 + 0.3 * v));
      } }
""")
# neck feathers
R("""      add(nk, sp.head2 && hi ? sp.head2 : (L > 0.3 ? sp.body : mixC(sp.body, sp.head, 0.5)), { head: hw, kind: 1 });""",
"""      add(nk, sp.head2 && hi ? sp.head2 : (L > 0.3 ? sp.body : mixC(sp.body, sp.head, 0.5)), { head: hw, kind: 1 });
      { // small feathers down the neck, lying toward the body
        const np = nk.attributes.position, nn = nk.attributes.normal, rs = (LOW ? 10 : 16) + 1, nseg = L > 0.3 ? 25 : 11, nc = mixC(sp.head2 && hi ? sp.head2 : (L > 0.3 ? sp.body : mixC(sp.body, sp.head, 0.5)), '#ffffff', 0.03);
        for (let j = 2; j < nseg - 2; j += (LOW ? 2 : 1)) for (let r = 0; r < rs - 1; r += 2) {
          if ((j + r / 2) % 2) continue;
          const vi = j * rs + r, P0 = new THREE.Vector3().fromBufferAttribute(np, vi), N0 = new THREE.Vector3().fromBufferAttribute(nn, vi).normalize();
          const tg = curve.getTangentAt(j / (nseg - 1)).negate(), d = tg.addScaledVector(N0, -N0.dot(tg)).normalize().addScaledVector(N0, 0.08).normalize();
          const sd = new THREE.Vector3().crossVectors(N0, d).normalize(), len = 0.032 + 0.02 * (1 - j / nseg);
          feather(P0.addScaledVector(N0, 0.002), d, sd, len, len * 0.45, nc, { head: hw, kind: 12 }, v => Math.sin(Math.PI * Math.min(1, 0.12 + v * 0.95)));
        } }""")
# legs only kind 11; kind 12 contour feather shading
R("        if (kind > 10.5) {   // legs: fine scutes across the shank, a soft sheen",
  "        if (kind > 10.5 && kind < 11.5) {   // legs: fine scutes across the shank, a soft sheen")
R("""        if (kind > 7.5 && kind < 8.5) {
          // the eye on a peacock""",
"""        if (kind > 11.5) {
          // a contour feather: soft vanes, paler and a little open at the rounded tip, a touch of shadow at its root under the one above
          base *= 0.9 + 0.1 * smoothstep(0.0, 0.6, al) + 0.06 * (1.0 - abs(u));
          base = mix(base, vec3(1.0, 0.98, 0.95), smoothstep(0.7, 1.0, al) * 0.12);
          base *= 1.0 - 0.18 * (1.0 - smoothstep(0.0, 0.35, al));
          base *= 1.0 + 0.04 * sin(u * 18.0 + al * 30.0);
          a = 0.92 - 0.3 * smoothstep(0.8, 1.0, abs(u)) * smoothstep(0.5, 1.0, al);
        }
        if (kind > 7.5 && kind < 8.5) {
          // the eye on a peacock""")
open(p,'w').write(s)
