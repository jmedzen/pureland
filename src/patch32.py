p='pure-land/index.html'; s=open(p,encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
# the seven rows stand wider apart, and the trees in each row wider apart still
rep("const TREE_ROWS = [48, 58, 68, 78, 88, 98, 108];", "const TREE_ROWS = [46, 60, 74, 88, 102, 116, 130];")
rep("""  const spacing = 20;
  const ts = []; for (let t = 10; t <= 110; t += spacing) ts.push(t, -t);""",
"""  const spacing = 24;
  const ts = []; for (let t = 12; t <= 132; t += spacing) ts.push(t, -t);""")
rep("if (d > 22) continue;   // leave the paths open", "if (d > 26) continue;   // leave the paths open")
# the halls stand beyond the seventh row
rep("""    const x = (rnd() * 2 - 1) * 160, z = (rnd() * 2 - 1) * 160, d = Math.max(Math.abs(x), Math.abs(z));
    if (d < 118 ||""", """    const x = (rnd() * 2 - 1) * 190, z = (rnd() * 2 - 1) * 190, d = Math.max(Math.abs(x), Math.abs(z));
    if (d < 140 ||""")
open(p,'w',encoding='utf-8').write(s); print('ok')
