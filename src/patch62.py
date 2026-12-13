import sys
p='pure-land/index.html'; s=open(p).read()
w=open('water62.js').read(); a=open('assembly62.js').read()
k='/* ---------- player & controls ---------- */'
assert s.count(k)==1
s=s.replace(k, w+'\n'+a+'\n'+k)
k2="  maniFlow: { t:"
i=s.index(k2); j=s.index('\n',i)
s=s[:j+1]+"  assembly: { t: '眾生聞者，應當發願，願生彼國。所以者何？得與如是諸上善人俱會一處。彼佛有無量無邊聲聞弟子，皆阿羅漢；諸菩薩眾，亦復如是。', s: AMI, place: '諸上善人俱會一處' },\n"+s[j+1:]
k3="if (best && best.flow && Math.hypot(x - best.x, z - best.z) < 3.4) return ['maniFlow', '摩尼水尋樹上下，其聲演法']; }"
assert s.count(k3)==1
s=s.replace(k3, k3+"\n  for (const g of ASSEMBLY) if (Math.hypot(x - g.x, z - g.z) < 7) return ['assembly', '諸上善人俱會一處'];")
open(p,'w').write(s); print('ok')
