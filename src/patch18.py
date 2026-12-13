p='pure-land/index.html'; s=open(p,encoding='utf-8').read()
def rep(a,b,cnt=1):
    global s
    n=s.count(a); assert n==cnt,(a[:100],n); s=s.replace(a,b)
# 極樂世界的天空沒有雲朵與雲霧，乾淨無瑕: no distance haze over anything in the land; the horizon is clear blue, not white
rep("const FOG = { color: new THREE.Color(0.5, 0.82, 1.35), near: 90, far: 430 };",
    "// the air of the Pure Land is clear without any haze: everything stands sharp to the edge of sight; only the ground at the very rim of the world meets the sky's blue\nconst FOG = { color: new THREE.Color(0.34, 0.72, 1.5), near: 420, far: 860 };")
i=s.index("      // soft luminous clouds with iridescent edges"); j=s.index("      gl_FragColor = vec4(col, 1.0);", i)
s=s[:i]+"      // no clouds and no mist: the sky is clean and flawless\n"+s[j:]
rep("vec3 col = mix(horizon, band, smoothstep(-0.02, 0.04, h));","vec3 col = mix(horizon, band, smoothstep(-0.02, 0.02, h));")
open(p,'w',encoding='utf-8').write(s); print('patch18 ok')
