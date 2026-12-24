// R431. Poses the sculpted bodhisattva with joined palms for the heavenly
// music. The two hands of the model are complete, palms included, so each
// forearm turns at its own elbow and each hand at its wrist.
import {createRequire} from 'node:module';import path from 'node:path';
const T=createRequire(path.resolve(process.argv[4]||'.','x.js'))('three');
const V=(...a)=>new T.Vector3(...a),smooth=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);};
const frame=(f,p)=>{f=f.clone().normalize();p=p.clone().addScaledVector(f,-p.dot(f)).normalize();return new T.Matrix4().makeBasis(f,p,f.clone().cross(p));};
// The shawl is fused to the chest: from cloth the way never leads back to skin.
const skin=(C,i)=>{const r=C[i*3],g=C[i*3+1],b=C[i*3+2];return r-b>.05&&r-b<.32&&r>.6;};
// Parts the few triangles where the hands touch, and closes what that opens.
function part(g){
  // A point exactly between the hands belongs to both: give each its own.
  {const twin=new Map(),add=[],I=g.I.slice(),P=g.P;let n=P.length/3;
    for(let t=0;t<I.length;t+=3){
      const v=[I[t],I[t+1],I[t+2]];if(!v.every(i=>P[i*3+1]>.4&&P[i*3+1]<.68&&P[i*3+2]>.09&&Math.abs(P[i*3])<.12))continue;
      if(v.reduce((a,i)=>a+P[i*3],0)<0)for(let k=0;k<3;k++)if(Math.abs(P[v[k]*3])<=1e-5){if(!twin.has(v[k])){twin.set(v[k],n++);add.push(v[k]);}I[t+k]=twin.get(v[k]);}
    }
    const grow=a=>{const o=new Float32Array(n*3);o.set(a);add.forEach((v,i)=>{for(let j=0;j<3;j++)o[a.length+i*3+j]=a[v*3+j];});return o;};
    g={P:grow(g.P),C:grow(g.C),N:grow(g.N),I};
    for(const v of add)g.P[v*3]=2e-5;for(let i=0;i<add.length;i++)g.P[P.length+i*3]=-2e-5;}
  const keep=[],P=g.P,inHand=i=>P[i*3+1]>.4&&P[i*3+1]<.68&&P[i*3+2]>.09&&Math.abs(P[i*3])<.12;
  for(let t=0;t<g.I.length;t+=3){
    const v=[g.I[t],g.I[t+1],g.I[t+2]];
    if(v.every(inHand)&&Math.min(...v.map(i=>P[i*3]))<-3e-5&&Math.max(...v.map(i=>P[i*3]))>3e-5)continue;
    keep.push(...v);
  }
  return fill({...g,I:new Uint32Array(keep)},open(g.I));
}
const open=I=>{const have=new Set(),o=new Set();
  for(let t=0;t<I.length;t+=3)for(let k=0;k<3;k++)have.add(I[t+k]+'_'+I[t+(k+1)%3]);
  for(const e of have){const [a,b]=e.split('_');if(!have.has(b+'_'+a))o.add(e);}return o;};
// Closes every opening that was not there before, one loop at a time, drawn to its middle.
function fill(g,before){
  const next=new Map(),keep=[...g.I],P=g.P,add={P:[],C:[],N:[]};let n=P.length/3,loops=0;
  for(const e of open(g.I))if(!before.has(e)){const [a,b]=e.split('_').map(Number);if(!next.has(b))next.set(b,[]);next.get(b).push(a);}
  const step=v=>{const l=next.get(v);if(!l)return;const w=l.pop();if(!l.length)next.delete(v);return w;};
  while(next.size){
    const [s]=next.keys(),loop=[s];let v=step(s);
    while(v!==undefined&&v!==s&&!loop.includes(v)){loop.push(v);v=step(v);}
    if(v!==undefined&&v!==s)loop.splice(0,loop.indexOf(v));
    if(loop.length<3||v===undefined)continue;
    const mid={};for(const k of 'PCN'){mid[k]=[0,0,0];for(const i of loop)for(let j=0;j<3;j++)mid[k][j]+=g[k][i*3+j]/loop.length;}
    if(loop.some(i=>Math.hypot(...mid.P.map((m,j)=>m-P[i*3+j]))>.06))continue;
    loops++;for(const k of 'PCN')add[k].push(...mid[k]);
    for(let i=0;i<loop.length;i++)keep.push(loop[i],loop[(i+1)%loop.length],n);
    n++;
  }
  const join=(a,b)=>{const o=new Float32Array(a.length+b.length);o.set(a);o.set(b,a.length);return o;};
  return {P:join(g.P,add.P),C:join(g.C,add.C),N:join(g.N,add.N),I:new Uint32Array(keep),loops};
}
const S0=V(.195,.61,-.075),E0=V(.215,.335,-.07),W0=V(.045,.425,.075),F0=V(-.15,.97,.19),N0=V(-.97,-.12,-.2);
// pose = {left|right:{wrist,fingers,palm}}, given for the figure's own left (x>0) and right.
export function play(src,pose){
  const g=part(src),rest=g.P.slice(),n=g.P.length/3,p=V(),near=Array.from({length:n},()=>[]);
  for(let t=0;t<g.I.length;t+=3)for(let k=0;k<3;k++){near[g.I[t+k]].push(g.I[t+(k+1)%3]);near[g.I[t+(k+1)%3]].push(g.I[t+k]);}
  const size=new Uint32Array(n),done=new Uint8Array(n);
  for(let i=0;i<n;i++)if(!done[i]){const l=[i];done[i]=1;for(let h=0;h<l.length;h++)for(const j of near[l[h]])if(!done[j])done[j]=1,l.push(j);for(const j of l)size[j]=l.length;}
  const seg=(q,a,b)=>{const d=b.clone().sub(a),t=Math.min(1,Math.max(0,q.clone().sub(a).dot(d)/d.lengthSq()));return q.distanceTo(d.multiplyScalar(t).add(a));};
  for(const [side,s] of [['left',1],['right',-1]]){
    const q=pose[side];if(!q)continue;
    const M=v=>V(v.x*s,v.y,v.z),E=M(E0),W=M(W0),S=M(S0),axis=W.clone().sub(E),L=axis.length();axis.normalize();
    const goal=q.wrist.clone().sub(E),far=goal.length(),dir=goal.clone().normalize();
    const turn=new T.Quaternion().setFromUnitVectors(axis,dir);
    const hand=new T.Quaternion().setFromRotationMatrix(frame(q.fingers,q.palm).multiply(frame(M(F0),M(N0)).transpose()));
    const along=i=>p.fromArray(g.P,i*3).sub(E).dot(axis)/L,off=i=>{p.fromArray(g.P,i*3).sub(E);return p.addScaledVector(axis,-p.dot(axis)).length();};
    const lean=i=>{const v=V().fromArray(g.P,i*3);return seg(v,S,E)-seg(v,E,W);};
    const cloth=i=>size[i]>300&&!skin(g.C,i)&&(along(i)<.8||g.P[i*3+2]<.088&&off(i)>.03);
    // Everything that hangs together with the hand, as far back as the elbow.
    const seen=new Uint8Array(n),list=[];
    for(let i=0;i<n;i++)if(g.P[i*3]*s>0&&g.P[i*3+1]>.55&&g.P[i*3+2]>.12&&Math.abs(g.P[i*3])<.07)list.push(i),seen[i]=1;
    // The bracelet is a ring of its own.
    for(let i=0;i<n;i++){const t=along(i);if(size[i]<300&&g.P[i*3+1]>.5&&g.P[i*3+2]>.1&&Math.abs(g.P[i*3])<.07&&g.P[i*3]*s>0&&!seen[i])list.push(i),seen[i]=1;if(size[i]<300&&t>.7&&t<1.2&&off(i)<.06&&g.P[i*3]*s>.004&&!seen[i])list.push(i),seen[i]=1;}
    for(let h=0;h<list.length;h++)for(const j of near[list[h]])if(!seen[j]&&g.P[j*3]*s>0&&(!cloth(list[h])||cloth(j))&&(along(j)>.85?off(j)<.26:off(j)<.13&&lean(j)>-.05))seen[j]=1,list.push(j);
    const eased=new T.Quaternion(),id=new T.Quaternion(),half=new T.Quaternion(),at=V(),nn=V();
    let weight=new Float32Array(n);
    for(const i of list){
      const t=along(i),bare=!cloth(i);
      const hold=bare&&t>.75?1:bare?1-smooth(.075,.125,off(i)):(1-smooth(.055,.12,off(i)))*(1-smooth(.5,.68,t))*smooth(.085,.15,Math.abs(g.P[i*3]));
      weight[i]=smooth(-.05,.045,lean(i))*hold;
    }
    // Folds follow one another without a tear.
    for(let k=0;k<14;k++){const w=weight.slice();for(const i of list)if(near[i].length&&along(i)<.6&&!(skin(g.C,i)&&off(i)<.06)){let m=0;for(const j of near[i])m+=weight[j];w[i]=.4*weight[i]+.6*m/near[i].length;}weight=w;}
    for(const i of list){
      const t=along(i),a=weight[i],near2=Math.min(1,a*1.5),b=smooth(.86,1.16,t);
      if(a<=0)continue;
      eased.copy(id).slerp(turn,a);
      at.fromArray(g.P,i*3).sub(E);
      const k=at.dot(axis);at.addScaledVector(axis,(Math.min(1,Math.max(0,k/L))*(far-L))*near2*Math.min(1,a*2));
      at.applyQuaternion(eased).add(E);nn.fromArray(g.N,i*3);
      if(b>0){
        const wrist=E.clone().addScaledVector(dir,far);
        half.copy(turn).slerp(hand,b);
        at.fromArray(g.P,i*3).sub(W).applyQuaternion(half).add(wrist);
        nn.applyQuaternion(half);
      }else nn.applyQuaternion(eased);
      at.toArray(g.P,i*3);nn.normalize().toArray(g.N,i*3);
    }
  }
  // Nothing may be left stretched between two parts that have moved apart.
  const long=(a,b,Q)=>Math.hypot(Q[a*3]-Q[b*3],Q[a*3+1]-Q[b*3+1],Q[a*3+2]-Q[b*3+2]),I=[];
  for(let t=0;t<g.I.length;t+=3){const v=g.I.subarray(t,t+3);let ok=true;
    for(let k=0;k<3;k++){const a=v[k],b=v[(k+1)%3],l=long(a,b,g.P);if(l>.035&&l>3.2*long(a,b,rest))ok=false;}
    if(ok)I.push(...v);}
  return fill({...g,I:new Uint32Array(I)},open(g.I));
}
export const poses={
  drum:{right:{wrist:V(-.150,.355,.150),fingers:V(.25,-.12,.95),palm:V(.96,.0,-.25)},left:{wrist:V(.150,.385,.145),fingers:V(-.22,.25,.93),palm:V(-.96,.0,-.22)}},
  harp:{right:{wrist:V(-.115,.40,.135),fingers:V(.22,.62,.75),palm:V(.95,.05,-.3)},left:{wrist:V(.10,.45,.122),fingers:V(-.18,.8,.55),palm:V(-.95,.0,-.3)}},
  lute:{right:{wrist:V(-.115,.345,.15),fingers:V(.93,.05,.25),palm:V(.2,.1,-.97)},left:{wrist:V(.175,.485,.118),fingers:V(-.45,.75,.3),palm:V(-.55,-.35,-.75)}}
};
// The child of light who keeps a jewel on open palms: hands, robe and lap of
// the meditating figure under the head of the bodhisattva, a little larger on
// the shoulders than on a grown one.
export function child(body,face){
  const keep=(g,test)=>{const id=new Int32Array(g.P.length/3).fill(-1),o={P:[],C:[],N:[],I:[]};let n=0;
    for(let t=0;t<g.I.length;t+=3){const v=g.I.subarray(t,t+3);if(![...v].every(i=>test(g.P[i*3],g.P[i*3+1],g.P[i*3+2],i)))continue;
      for(const i of v){if(id[i]<0){id[i]=n++;for(const k of 'PCN')o[k].push(...g[k].subarray(i*3,i*3+3));}o.I.push(id[i]);}}
    return o;};
  const lap=keep(body,(x,y,z)=>y<.698||Math.hypot(x,z+.1)>.125&&y<.72),head=keep(face,(x,y,z,i)=>y>.655||y>.6&&Math.hypot(x,z+.05)<.072+.3*(.66-y)||face.C[i*3+2]>face.C[i*3]+.06&&y>.5);
  // Warm ochre skin becomes the porcelain of the head.
  for(let i=0;i<lap.P.length;i+=3){const [r,g,b]=lap.C.slice(i,i+3);
    if(1-b/Math.max(r,.01)<.62){const l=Math.min(1,(r+g+b)/2.02);lap.C[i]=.9*l;lap.C[i+1]=.78*l;lap.C[i+2]=.7*l;}}
  for(let i=0;i<lap.P.length;i+=3){lap.P[i]*=.95;lap.P[i+2]*=.96;}
  const s=1.15;for(let i=0;i<head.P.length;i+=3){head.P[i]*=s;head.P[i+1]=.694+(head.P[i+1]-.622)*s;head.P[i+2]=-.106+(head.P[i+2]+.05)*s;}
  const off=lap.P.length/3,o={};for(const k of 'PCN')o[k]=new Float32Array([...lap[k],...head[k]]);
  o.I=new Uint32Array([...lap.I,...head.I.map(i=>i+off)]);return o;
}
