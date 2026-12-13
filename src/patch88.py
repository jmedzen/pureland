p='pure-land/index.html'; s=open(p).read()
a="    parts.push(cap(PART.hair, 0.093, 0.1, 0.098, 0, 0.787, -0.006, Math.PI * 0.43, seg(26), seg(10)));"
assert s.count(a)==1
b=a+"""
    { // the hair also covers the back of the head down to the nape, behind the ears, so no edge of a cap shows from the side
      const g = new THREE.SphereGeometry(1, seg(30), seg(14), 0, Math.PI * 2, 0, Math.PI * 0.5); g.rotateX(-0.78); g.scale(0.0925, 0.1035, 0.0965); g.translate(0, 0.78, -0.005); parts.push(tag(g, PART.hair)); }"""
s=s.replace(a,b); open(p,'w').write(s)
