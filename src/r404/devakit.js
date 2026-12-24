// A pair of illuminated figures and the small hall hung in the precious net.
// T0365, fourth contemplation. A figure unit is 0.42 of the hall width.
// Local +Z is the front of the shrine. The second figure faces the rear.
function devaKit404(T,lod){
  const f=atelier404(T),{V,P,cos,sin,tau,PI,mix,part,ellipsoid,au,crystal,nacre,gold,bright,lamp,grid,sweep}=f;
  const {abs,pow,exp,sqrt,max,min}=Math,clamp=(x,a=0,b=1)=>min(b,max(a,x));
  const smooth=(a,b,x)=>{let t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
  const g=(d,r)=>exp(-(d*d)/(r*r));
  const skin=13,hair=14,lip=15,satin=16,lace=17,paint=18,velvet=19,eye=20,gem=21;
  const hue={sun:'ffcc69',gold:'e39939',fine:'ffe19a',amber:'bc610f',ink:'2446bb',deep:'2232b2',
    coral:'c82a3f',wine:'d42468',silk:'ce3548',rose:'ed7675',ice:'86ecdb',lake:'01989e',king:'037388',
    lapis:'1e60d2',clay:'eea169',peach:'ffbc87',ivory:'fff2d3',pearl:'fff1d3',ruby:'e81739',teal:'0fd8cb'};
  const h=lod===0,mid=lod===1,nr=lod<2,far=lod>2;
  const seg=(n,m,l=4,d=3)=>h?n:mid?m:far?d:l;
  // Monotone cubic profiles retain vertical cheek tangents and the lips of
  // both eaves, even across very unevenly spaced control rings.
  function profile(rows){
    const slopes=rows.map((row,i)=>row.map((v,k)=>{
      const l=rows[i-1],r=rows[i+1];
      const a=l&&(v-l[k])/(row[0]-l[0]),b=r&&(r[k]-v)/(r[0]-row[0]);
      return !l?b:!r?a:a*b>0?2*a*b/(a+b):0;
    }));
    return y=>{
      let i=0;while(i<rows.length-2&&rows[i+1][0]<y)i++;
      const a=rows[i],b=rows[i+1],d=b[0]-a[0],t=clamp((y-a[0])/d),v=1-t;
      return a.slice(1).map((x,j)=>x*(1-t*t*(3-2*t))+b[j+1]*t*t*(3-2*t)
        +d*t*v*(v*slopes[i][j+1]-t*slopes[i+1][j+1]));
    };
  }
  function path(points){
    const curve=new T.CatmullRomCurve3(points.map(p=>p.isVector3?p:V(...p)),false,'centripetal');
    return t=>curve.getPoint(clamp(t));
  }
  function oval(c,rx,ry,rz,col,k,m=seg(16,10,6),n=seg(10,6,4),rotate=null){
    grid(m,n,(u,v)=>{
      const a=u*tau,b=PI*(.0003+.9994*v);
      const p=V(rx*sin(a)*sin(b),-ry*cos(b),rz*cos(a)*sin(b));
      if(rotate)rotate(p,u,v);
      return [p.add(c),col,k];
    },true);
  }
  function chain(line,n,r,col=hue.pearl,k=nacre,alt=0){
    for(let i=0;i<=n;i++){
      const p=line(i/n),j=typeof r==='function'?r(i/n):r,gilt=alt&&i%alt===0;
      if(h)ellipsoid(p,j,j,gilt?hue.sun:col,gilt?au:k,9,6);else f.bead(p,j,j,gilt?hue.sun:col,gilt?au:k);
    }
  }
  // The hand of a stone setter. Each cabochon is held in its own raised
  // bezel. The facets of the cut gem are differentiated in the fragment pass.
  function jewel(c,w,b,z,col,bezel=true,angle=0){
    const C=cos(angle),S=sin(angle),pt=(x,y,d)=>V(c.x+x*C-y*S,c.y+x*S+y*C,c.z+d);
    const layers=h?[[.001,-.89,0],[.89,-.29,0],[1,-.066,0],[1,.063,0],[.81,.46,.5],[.49,.91,0],[.001,.928,0]]:
      [[.89,-.26,0],[1,.09,0],[.48,.91,0],[.001,.93,0]];
    const n=seg(12,8,6);
    grid(n,layers.length-1,(u,t,i,j)=>{
      const [r,d,p]=layers[j],a=tau*(u+p/n);
      return [pt(w*cos(a)*r,b*sin(a)*r,z*d),col,gem];
    },true);
    if(bezel)sweep(t=>pt(w*cos(t*tau)*1.025,b*sin(t*tau)*1.025,0),w*.132,hue.sun,au,n*2,seg(6,4,3));
  }
  function florets(c,r,k=8,fill=hue.ivory,heart=hue.ruby,phase=0){
    for(let j=0;j<k;j++){
      const a=phase+j*tau/k;
      grid(seg(6,3,2),seg(8,5,3),(u,t)=>{
        const b=sin(PI*t),theta=a+(u-.5)*tau*.947/k*(.03+b**.647);
        return [V(sin(theta)*(.11+.86*t),cos(theta)*(.11+.86*t),
          .064+.086*b+.135*(1-Math.abs(2*u-1))*b).multiplyScalar(r).add(c),mix(hue.sun,fill,.15+.85*sin(PI*u)**.4),nacre];
      });
    }
    jewel(c.clone().add(V(0,0,.26*r)),.27*r,.27*r,.19*r,heart);
  }
  // Local parallel-transport frame along a limb, hair lock, fold or scarf.
  function section(line,reference=V(1,0,0)){
    return t=>{
      const p=line(t),Z=line(min(t+1e-4,1)).sub(line(max(0,t-1e-4))).normalize();
      const Y=Z.clone().cross(reference).normalize(),X=Y.clone().cross(Z);
      return (x,y,z=0)=>p.clone().addScaledVector(X,x).addScaledVector(Y,y).addScaledVector(Z,z);
    };
  }
  return {...f,T,clamp,smooth,g,h,mid,nr,far,lod,seg,profile,path,oval,chain,jewel,florets,section,pendants:[],
    skin,hair,lip,satin,lace,paint,velvet,eye,gem,hue};
}
function throneDetail404(T,lod,palace){
  const f=devaKit404(T,lod);
  if(palace)devaPavilion404(f);
  else{
    devaVestments404(f);
    devaHands404(f);
    devaFace404(f);
    devaGarland404(f);
    devaSeat404(f);
  }
  const mesh=f.geometry();
  mesh.userData.deva404={lod,palace};
  if(f.pendants.length){
    const ids=new Uint8Array(mesh.attributes.position.count);
    for(const [i,p] of f.pendants.entries())ids.fill(i+1,p.start,p.end);
    mesh.setAttribute('pendant404',new T.Uint8BufferAttribute(ids,1));
    mesh.userData.deva404.pendants=f.pendants;
  }
  return mesh;
}
