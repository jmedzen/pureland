# Phones' GPUs (iPhone/Metal, many Android) give NaN for pow(x, y) when x < 0 and for atan(0, 0);
# a NaN pixel turns black and the bloom blur smears it into dark streaks. Make every shader pow/atan safe.
import re
p='pure-land/index.html'; s=open(p,encoding='utf-8').read()
def args_at(s, i):
    # s[i] == '(' ; return list of (start,end) of top-level args and index of closing paren
    depth=0; start=i+1; out=[]
    for j in range(i, len(s)):
        c=s[j]
        if c=='(': depth+=1
        elif c==')':
            depth-=1
            if depth==0: out.append((start,j)); return out,j
        elif c==',' and depth==1: out.append((start,j)); start=j+1
    raise Exception('unbalanced')
SAFE=('max(','abs(','clamp(','smoothstep(','fract(','0.5 + 0.5','sat(','exp(')
out=[]; i=0; npow=0; natan=0
while True:
    m=re.search(r'(?<![\w.])(pow|atan)\(', s[i:])
    if not m: out.append(s[i:]); break
    k=i+m.start(); name=m.group(1); par=k+len(name)
    # skip JS Math.pow / Math.atan (lookbehind excludes '.'), so this is GLSL
    a,end=args_at(s,par)
    out.append(s[i:k])
    if name=='pow' and len(a)==2:
        base=s[a[0][0]:a[0][1]].strip(); ex=s[a[1][0]:a[1][1]].strip()
        if ex=='2.0' and not base.startswith(SAFE):
            out.append(f'(({base})*({base}))'); npow+=1
        elif base.startswith(SAFE) or base.startswith('1.0 - max(') or base.startswith('1.0 - abs(') and False:
            out.append(s[k:end+1])
        else:
            out.append(f'pow(max({base}, 0.0), {ex})'); npow+=1
    elif name=='atan' and len(a)==2:
        y=s[a[0][0]:a[0][1]].strip(); x=s[a[1][0]:a[1][1]].strip()
        out.append(f'atan({y}, {x} + 1e-7)'); natan+=1
    else:
        out.append(s[k:end+1])
    i=end+1
s=''.join(out)
open(p,'w',encoding='utf-8').write(s); print('pow fixed',npow,'atan fixed',natan)
