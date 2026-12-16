import sys, json, numpy as np
from PIL import Image
d=sys.argv[1]
for n in sys.argv[2:]:
    L=lambda k: np.asarray(Image.open(f'{d}/{n}-{k}.png').convert('RGB'),int)
    A,A2,B,C=L('A'),L('A2'),L('B'),L('C')
    noise=np.abs(A-A2).sum(2)>20
    f=lambda X: int(((np.abs(A-X).sum(2)>60)&~noise).sum())
    print(json.dumps(dict(view=n,still_noise_px=int(noise.sum()),moved_plus_px=f(B),moved_minus_px=f(C),total=A.shape[0]*A.shape[1])))
