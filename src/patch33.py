p='pure-land/index.html'; s=open(p,encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
# the view to the Buddha opens like a fan from the whole width of each upper pool
rep("""return Math.hypot(x - q.x - ax * t, z - q.z - az * t) < w; });""", """return Math.hypot(x - q.x - ax * t, z - q.z - az * t) < w + q.hx * (1 - t); });""")
rep("""if (Z < -38 && Z > -118 && Math.abs(X) < 56) continue;""", """if (Z < -28 && Z > -118 && Math.abs(X) < 56) continue;""")
open(p,'w',encoding='utf-8').write(s); print('ok')
