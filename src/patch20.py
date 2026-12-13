p='pure-land/index.html'; s=open(p,encoding='utf-8').read()
def rep(a,b,cnt=1):
    global s
    n=s.count(a); assert n==cnt,(a[:100],n); s=s.replace(a,b)
# 九品往生: nine pools, each standing alone with walkable ground between, in three groups (上品・中品・下品) north of the great pool
i=s.index("const GRADE_POOLS = ["); j=s.index("\n", i)
s=s[:i]+"""const GRADE_POOLS = ['上品上生', '上品中生', '上品下生', '中品上生', '中品中生', '中品下生', '下品上生', '下品中生', '下品下生']
  .map((name, k) => ({ name, x: (Math.floor(k / 3) - 1) * 29 + (k % 3 - 1) * 9.4, z: -36, hx: 3.0, hz: 3.6 }));"""+s[j:]
# clearer water with more colour of its own
rep("float a = mix(0.3, 0.82, fres) + spec*0.3 + ring;", "float a = mix(0.42, 0.85, fres) + spec*0.3 + ring;")
open(p,'w',encoding='utf-8').write(s); print('patch20 ok')
