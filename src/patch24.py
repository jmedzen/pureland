p='pure-land/index.html'; s=open(p,encoding='utf-8').read()
i=s.index("/* ---------- 天雨曼陀羅華 (falling flowers) and light motes ---------- */"); j=s.index("const flowers = makeFlowers(")
s=s[:i]+open('flowers24.js',encoding='utf-8').read()+s[j:]
a="const flowers = makeFlowers(LOW ? 900 : 2000);"; assert s.count(a)==1
s=s.replace(a,"const flowers = makeFlowers(LOW ? 700 : 1500); window.__flowers = flowers;")
open(p,'w',encoding='utf-8').write(s); print('patch24 ok')
