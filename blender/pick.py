import json,sys,numpy as np
d=json.load(open(sys.argv[1])); n=d['n']; P=np.array(d['pos']).reshape(-1,3); part=np.array(d['part']); lab=np.load(sys.argv[3] if len(sys.argv)>3 else 'lab.npy')
want=[]
for j in range(lab.max()+1):
    m=lab==j; c=m.sum(); p=P[m]; pt=np.round(np.median(part[m])*10)/10; mn=p.min(0); mx=p.max(0)
    ok=False
    if pt==6 and c>300: ok=True                                  # torso, shoulder balls
    if pt==8 and mx[1]-mn[1]>0.05: ok=True                       # sleeve and its end caps
    if pt==0 and mx[1]<0.26 and c>=75 and (mx[0]-mn[0])>0.09: ok=True   # legs, their caps
    if pt==4 and c>=75 and mn[1]>0.2 and (mx[1]-mn[1])>0.05 and abs(p[:,0]).mean()>0.06: ok=True
    if pt==4 and c==75 and mn[1]>0.2 and (mx-mn).min()>0.045: ok=True   # the round ends of the arms
    if pt==1 and c<1000 and mx[1]<0.72 and mn[1]>0.55 and abs(p[:,0]).max()>0.1: ok=True   # neck
    if ok: want+=list(np.where(m)[0]); print(j,c,pt,mn.round(3),mx.round(3))
json.dump([int(i) for i in want],open(sys.argv[2],'w'))
