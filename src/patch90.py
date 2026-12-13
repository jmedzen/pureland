p='pure-land/index.html'; s=open(p).read()
a="    parts.push(lathe(PART.torso, prof, seg(36), sx, sz));"
assert s.count(a)==1
b="""    { // a smooth living torso: the spline through the profile, a full breast (胸前平滿 like a lion's), a soft belly, the back straight
      const sc = new THREE.CatmullRomCurve3(prof.map(([r, y]) => V(r, y, 0)), false, 'centripetal'), sp = sc.getPoints(hi ? 56 : 20).map(q => [Math.max(q.x, 0.001), q.y]);
      const tg = lathe(PART.torso, sp, hi ? 72 : seg(36), sx, sz), tp = tg.attributes.position;
      for (let i = 0; i < tp.count; i++) { const x = tp.getX(i), y = tp.getY(i), z = tp.getZ(i), ax = Math.abs(x);
        if (z > 0) tp.setZ(i, z + 0.014 * Math.exp(-Math.pow((ax - 0.065) / 0.055, 2) - Math.pow((y - 0.535) / 0.045, 2)) + 0.008 * Math.exp(-Math.pow(ax / 0.07, 2) - Math.pow((y - 0.34) / 0.05, 2)));
        else tp.setZ(i, z * 0.92); }
      tg.computeVertexNormals(); parts.push(tg); }"""
s=s.replace(a,b); open(p,'w').write(s)
