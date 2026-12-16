import sys, numpy as np
from PIL import Image
A=np.asarray(Image.open(sys.argv[1]).convert('RGB'),float); B=np.asarray(Image.open(sys.argv[2]).convert('RGB'),float)
d=(B-A).mean(2)
o=np.zeros(A.shape); o[...,0]=np.clip(-d*6,0,255); o[...,1]=np.clip(d*6,0,255)  # red = darker, green = brighter
Image.fromarray(o.astype('uint8')).save(sys.argv[3]); print('darker>10:', (d<-10).mean().round(4), 'brighter>10:', (d>10).mean().round(4), 'min', d.min(), 'max', d.max())
