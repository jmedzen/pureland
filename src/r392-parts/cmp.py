import sys
from PIL import Image, ImageChops
a, b, box, out = sys.argv[1], sys.argv[2], tuple(map(int, sys.argv[3].split(','))), sys.argv[4]
A = Image.open(a).convert('RGB'); B = Image.open(b).convert('RGB')
d = ImageChops.difference(A, B).convert('L'); import numpy as np
D = np.asarray(d, float); print('mean diff', D.mean().round(2), 'p99', np.percentile(D, 99))
la = np.asarray(A.convert('L'), float); lb = np.asarray(B.convert('L'), float); print('lum', la.mean().round(1), lb.mean().round(1), 'min5%', np.percentile(la,5), np.percentile(lb,5))
s = 2 if (box[2]-box[0]) <= 640 else 1
ca = A.crop(box).resize(((box[2]-box[0])*s, (box[3]-box[1])*s)); cb = B.crop(box).resize(ca.size)
im = Image.new('RGB', (ca.width * 2 + 8, ca.height), 'white'); im.paste(ca, (0, 0)); im.paste(cb, (ca.width + 8, 0)); im.save(out)
