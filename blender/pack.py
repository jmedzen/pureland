import json, zlib, base64, os
out = {}
for k in ['buddha', 'guanyin', 'shizhi']:
    for v in 'dm':
        f = f'{k}-hi-{v}'
        n = json.load(open(f'../figs/{f}.json'))['n']
        b = open(f'{f}.bin', 'rb').read(); assert len(b) == 2 * n
        packed = bytes(((min(15, (b[2*i] + 8) // 17)) << 4) | min(15, (b[2*i+1] + 8) // 17) for i in range(n))
        co = zlib.compressobj(9, zlib.DEFLATED, -15); z = co.compress(packed) + co.flush()
        out[f'{k}:{n}'] = base64.b64encode(z).decode()
        print(f, n, len(z))
js = 'const FIG_AO = ' + json.dumps(out, separators=(',', ':')) + ';'
open('fig_ao.js', 'w').write(js); print('total', len(js))
import re
p = '../pure-land/index.html'; s = open(p).read()
s2 = re.sub(r'/\*FIG_AO_BEGIN\*/.*?/\*FIG_AO_END\*/', lambda m: '/*FIG_AO_BEGIN*/' + js + '/*FIG_AO_END*/', s, flags=re.S)
assert s2 != s or js in s; open(p, 'w').write(s2); print('embedded')
