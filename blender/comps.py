import json,sys,numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
d=json.load(open(sys.argv[1])); n=d['n']; P=np.array(d['pos']).reshape(-1,3); part=np.array(d['part']); I=np.array(d['idx']).reshape(-1,3)
print(d.keys(), n, len(I))
# connectivity by shared index (mergeGeometries keeps pieces separate)
r=np.concatenate([I[:,0],I[:,1],I[:,2]]); c=np.concatenate([I[:,1],I[:,2],I[:,0]])
k,lab=connected_components(coo_matrix((np.ones(len(r)),(r,c)),shape=(n,n)),directed=False)
print('components',k)
rows=[]
for j in range(k):
    m=lab==j; p=P[m]; pt=np.bincount(part[m].astype(int)*10+np.round((part[m]%1)*10).astype(int)).argmax()
    rows.append((j,m.sum(),pt/10,p.min(0).round(3),p.max(0).round(3)))
rows.sort(key=lambda r:-r[1])
for r in rows[:60]: print(r)
np.save('lab.npy',lab)
