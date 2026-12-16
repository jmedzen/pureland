import sys
from PIL import Image
d,pre,names,out=sys.argv[1],sys.argv[2],sys.argv[3].split(','),sys.argv[4]
ims=[Image.open(f'{d}/{pre}-{n}.png') for n in names]
w,h=ims[0].size; s=640/w if w>h else 300/w
W,H=int(w*s),int(h*s); cols=2 if w>h else 3
rows=(len(ims)+cols-1)//cols
c=Image.new('RGB',(W*cols,H*rows),'white')
for i,im in enumerate(ims): c.paste(im.resize((W,H)),((i%cols)*W,(i//cols)*H))
c.save(out)
