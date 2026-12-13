p='pure-land/index.html'; s=open(p,encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
# pool railings: golden posts (the jewel stays in the cap), not a row of coloured sticks
rep("pm.setColorAt(i, C(jewel[i % 4], 1));", "pm.setColorAt(i, C('#ffc85a', 1.05));")
rep("posts.forEach((pt, i) => { m.makeTranslation(pt.x, 0, pt.z); pm.setMatrixAt(i, m); pm.setColorAt(i, C(pt.c, 1)); });",
    "posts.forEach((pt, i) => { m.makeTranslation(pt.x, 0, pt.z); pm.setMatrixAt(i, m); pm.setColorAt(i, C('#ffc85a', 1.05)); });")
open(p,'w',encoding='utf-8').write(s); print('ok')
