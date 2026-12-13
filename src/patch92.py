import re,sys
p='pure-land/index.html'; s=open(p).read()
def rep(a,b,n=1):
    global s
    c=s.count(a)
    if c!=n: sys.exit(f'count {c} for {a[:60]}')
    s=s.replace(a,b)
rep("""      const ng = g.toNonIndexed(); const map = idx.map(k => FE[k]);
      add(ng, col, { ...opt, feat: i => map[i] });""",
"""      const ng = g.toNonIndexed(); const map = idx.map(k => FE[k]);
      if (opt.nrm) {   // a small feather lying on the body takes the body's own normal, so it shades as one with it and only its edge and tip show
        const na = ng.attributes.normal, nb = opt.nrm.clone().normalize();
        for (let i = 0; i < na.count; i++) { const tv = map[i][1], q = nb.clone().addScaledVector(d, 0.12 * tv).normalize(); na.setXYZ(i, q.x, q.y, q.z); }
      }
      const { nrm: _nr, ...o2 } = opt;
      add(ng, col, { ...o2, feat: i => map[i] });""")
rep("""{ head: hw, kind: 12 }, v => Math.sin""","""{ head: hw, kind: 12, nrm: N0.clone() }, v => Math.sin""")
rep("""{ kind: 12 }, v => Math.sin""","""{ kind: 12, nrm: _n.clone() }, v => Math.sin""")
rep("""          base *= 1.0 - 0.18 * (1.0 - smoothstep(0.0, 0.35, al));""","""          base *= 1.0 - 0.09 * (1.0 - smoothstep(0.0, 0.35, al));""")
open(p,'w').write(s); print('ok')
