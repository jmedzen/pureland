p='pure-land/index.html'; s=open(p,encoding='utf-8').read()
def rep(a,b,cnt=1):
    global s
    n=s.count(a); assert n==cnt,(a[:100],n); s=s.replace(a,b)
# --- foliage: replace the leaf + puff block
i=s.index("  // 樹葉：每葉異寶色"); j=s.index("  // 於眾葉間生諸妙花")
s=s[:i]+open('treeleaves.js',encoding='utf-8').read()+s[j:]
rep("G.c.y += 0.25 * s; delete G.pts; groups.push(G);","G.c.y += 0.25 * s; groups.push(G);")
# --- branches bend gently along their length (two halves), taper smoothly, and roots flare only once
rep("""      const end = b.p.clone().addScaledVector(b.d, b.len);
      segs.push({ a: b.p, d: b.d, r: b.r, len: b.len, depth: b.depth });""","""      // a living bough is never quite straight: it turns a little halfway, mostly upward toward the light
      const d2 = bend(b.d, (rnd() - 0.35) * (b.depth === 0 ? 0.08 : 0.3), rnd() * 6.28); d2.y += b.depth ? 0.06 : 0; d2.normalize();
      const mid = b.p.clone().addScaledVector(b.d, b.len * 0.5), end = mid.clone().addScaledVector(d2, b.len * 0.5);
      segs.push({ a: b.p, d: b.d, r: b.r, len: b.len * 0.5, depth: b.depth }, { a: mid, d: d2, r: b.r * 0.775, len: b.len * 0.5, depth: b.depth, half: 1 });
      const along = f => f <= 0.5 ? b.p.clone().addScaledVector(b.d, b.len * f) : mid.clone().addScaledVector(d2, b.len * (f - 0.5));""")
rep("if (b.depth === 0) stack.push({ p: end, d: bend(b.d, 0.08, rnd() * 6.28),","if (b.depth === 0) stack.push({ p: end, d: bend(d2, 0.08, rnd() * 6.28),")
rep("let d = bend(b.d, b.depth === 0 ?","let d = bend(d2, b.depth === 0 ?")
rep("const from = b.depth === 0 ? end : b.p.clone().addScaledVector(b.d, b.len * (0.55 + rnd() * 0.45));","const from = b.depth === 0 ? end : along(0.55 + rnd() * 0.45);")
rep("} else tips.push({ p: end, d: b.d, tree: tr, g: b.g });","} else tips.push({ p: end, d: d2, tree: tr, g: b.g });")
rep("const branchG = new THREE.CylinderGeometry(0.6, 1, 1,","const branchG = new THREE.CylinderGeometry(0.775, 1, 1,")
rep("const roots = segs.filter(sg => sg.depth === 0);","const roots = segs.filter(sg => sg.depth === 0 && !sg.half);")
# --- bark: shallow ridges running along the wood, a little more body to the trunk
rep("""        float vein = pow(abs(sin(vUv.x * 3.1416 * 7.0 + vUv.y * 0.6)), 14.0);
        vec3 col = (uColor * (0.3 + 0.85 * f)) * lam + uGlow * (flow * 0.3 + f * 0.25 + vein * 0.14);
        gl_FragColor = vec4(applyFog(col), clamp(0.36 + 0.58 * f + flow * 0.1 + vein * 0.08, 0.0, 1.0));""","""        float vein = pow(abs(sin(vUv.x * 3.1416 * 7.0 + vUv.y * 0.6)), 14.0);
        float wob = sin(vWPos.y * 3.1 + vUv.x * 40.0) * 0.5 + sin(vWPos.y * 7.3 - vUv.x * 23.0) * 0.25;
        float bark = smoothstep(0.15, 0.85, 0.5 + 0.5 * sin(vUv.x * 6.2832 * 11.0 + wob * 1.6));
        vec3 col = (uColor * (0.42 + 0.7 * f)) * lam * (0.8 + 0.24 * bark) + uGlow * (flow * 0.22 + f * 0.22 + vein * 0.08 + bark * 0.05);
        gl_FragColor = vec4(applyFog(col), clamp(0.6 + 0.36 * f + flow * 0.06, 0.0, 1.0));""")
# --- flowers and fruit: fewer, set within the leaves rather than on the surface
rep("const bptOf = tr => tr.lvl === 0 ? (LOW ? 3 : 5) : tr.lvl === 1 ? 2 : 1;","const bptOf = tr => tr.lvl === 0 ? (LOW ? 1 : 2) : tr.lvl === 1 ? 1 : 0;")
rep("p.copy(G.c).add(tmp.set(ss * Math.cos(ph), u, ss * Math.sin(ph)).multiplyScalar(G.r * 0.95));","p.copy(G.c).add(tmp.set(ss * Math.cos(ph), u, ss * Math.sin(ph)).multiplyScalar(G.r * 0.8));")
rep("const wptOf = tr => tr.lvl === 0 ? (LOW ? 4 : 9) : tr.lvl === 1 ? 4 : 2;","const wptOf = tr => tr.lvl === 0 ? (LOW ? 3 : 5) : tr.lvl === 1 ? 2 : 1;")
# --- the jewel nets above the trees, quieter so the crowns read first
rep("pearlList.push({ p: A.clone().lerp(B, k / PER_EDGE), c: pearlCols[(L + k) % 7], s: tr.lvl ? 0.22 : 0.16, w: 0.35 });","pearlList.push({ p: A.clone().lerp(B, k / PER_EDGE), c: pearlCols[(L + k) % 7], s: tr.lvl ? 0.16 : 0.12, w: 0.35 });")
open(p,'w',encoding='utf-8').write(s); print('patch17 ok')
s=open(p,encoding='utf-8').read()
a="const big = segs.filter(sg => sg.depth <= 2);"
assert s.count(a)==1; s=s.replace(a,"const big = segs.filter(sg => sg.depth <= 1 && sg.half);   // a gentle swelling only where boughs part")
a="knots.setMatrixAt(i, m); });"
assert s.count(a)==1; s=s.replace("sc.setScalar(sg.r * 0.6)); knots.setMatrixAt(i, m); });","sc.setScalar(sg.r * 0.5)); knots.setMatrixAt(i, m); });")
open(p,'w',encoding='utf-8').write(s); print('patch17b ok')
