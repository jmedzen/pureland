// Two separate gestures. The left palm inclines towards the cheek, the
// right hand follows the fall of the silk at the outer knee. A common web
// between the proximal phalanges keeps all five fingers joined to the palm.
function guanyinHands404(f){
  const {T,V,Q,cage,curve,profile,g,h,nr,far,mix,hue:c,sin,cos,PI,seg,part,patch,lip}=f;
  const {sqrt,max,min}=Math;
  const edge=(p,a,b)=>[p(a,1),...Array.from({length:b-a+1},(_,i)=>p(a+i,0)),p(b,1),
    ...Array.from({length:b-a+1},(_,i)=>p(b-i,2))];
  const girth=profile([[0,.985],[.14,.933],[.272,.899],[.382,.947],[.51,.872],[.617,.814],
    [.68,.859],[.775,.806],[.847,.781],[.922,.673],[.974,.466],[1,.14]]);
  part(12);
  function hand(lift){
    // Centre in the drawing, then two conjugate radii in local space:
    // across the metacarpals from index to little finger, and dorsally.
    const rows=lift?[
      [123,692,170,-15,2,16,16,1,15],[121,681,172,-16,1,17,16,1,14],
      [120,668,174,-17,-2,16,16,1,14],[121,654,175,-18,-6,17,16,-3,14],
      [126,641,173,-19,-8,20,16,-5,15],[134,630,170,-20,-10,22,16,-6,15],
      [141,616,166,-21,-11,24,16,-4,14],[146,604,163,-22,-12,25,16,-3,13],
      [148,595,161,-22,-13,26,14,-1,12],[149,584,160,-21,-13,26,12,1,11]
    ]:[
      [-312,1028,152,3,-3,21,-17,12,1],[-318,1037,154,3,-3,22,-17,12,2],
      [-325,1047,156,4,-3,22,-16,12,2],[-332,1055,157,4,-3,22,-15,11,2],
      [-338,1064,156,6,-2,24,-14,10,4],[-342,1072,155,7,-1,26,-14,8,4],
      [-347,1080,155,7,-1,28,-14,6,4],[-350,1087,155,7,1,28,-12,5,3],
      [-352,1094,155,7,2,29,-10,4,2],[-353,1101,155,7,4,29,-9,2,2]
    ];
    const {put,faces,loop,finish}=cage(),last=rows.length-1;
    function skin(j,u,v){
      const [x,y,z,ux,uy,uz,vx,vy,vz]=rows[j],end=j===last;
      const r=u*(1-v*v*(j<=3?.163:end?.033:.087));
      const d=v*sqrt(1-(end?.123:j>=5?.432:.589)*u*u);
      const arched=-3.84*u*u*g(j-6.22,3.71);
      const pad=-6.72*g(j-5.34,1.48)*g(u+.69,.461)*(.83-.17*v);
      const tendon=1.79*g(j-7.8,2.34)*cos(4*u*PI+PI)*max(0,v);
      const b=d+(arched+pad+tendon)/(lift?21:16);
      return Q(x,y,z).add(V(r*ux+b*vx,r*uy+b*vy+(lift?1:-1)*(end?2.66*(1-u*u):0),r*uz+b*vz));
    }
    const rings=rows.map((row,j)=>{
      const ids=[];
      for(let i=0;i<=8;i++)for(let k=0;k<3;k++){
        if(k===1&&(j===last?i%2:i!==0&&i!==8)||j===4&&i===0&&k===1)continue;
        ids[3*i+k]=put(skin(j,.25*i-1,k-1),mix(c.peach,'eb805f',.062+.151*g(j-last,.91)+.041*(2-k)));
      }
      return (i,k)=>ids[3*i+k];
    });
    faces.push(edge(rings[0],0,8).reverse());
    for(let j=0;j<last;j++){
      const a=edge(rings[j],0,8),b=edge(rings[j+1],0,8);
      for(let i=0;i<a.length;i++){
        const k=(i+1)%a.length;
        if((j===3||j===4)&&(i===0||k===0))continue;
        faces.push([a[i],a[k],b[k],b[i]]);
      }
    }
    const nails=[];
    function finger(root,control,width,depth,side,thumb=false){
      const line=curve(control),direction=t=>line(t+.001).sub(line(t-.001)).normalize();
      const axis=direction(0),base=side.clone().addScaledVector(axis,-axis.dot(side)).normalize();
      function section(t){
        const d=direction(t),p=line(t);
        const U=base.clone().applyQuaternion(new T.Quaternion().setFromUnitVectors(axis,d));
        const W=d.clone().cross(U),s=girth(t)[0],joint=g(t-.382,.059)+.669*g(t-.681,.058);
        return (angle,scale=1)=>{
          const u=cos(angle),v=sin(angle),dorsal=max(0,v),soft=max(0,-v);
          const pad=1+.139*soft*g(t-.861,.163)+.046*dorsal*joint-.044*g(t-.439,.028)-.039*g(t-.631,.029);
          return p.clone().addScaledVector(U,scale*s*u*width*(1+.047*joint))
            .addScaledVector(W,scale*s*v*depth*pad);
        };
      }
      let prev=root;
      const cuts=h?[.073,.149,.236,.316,.381,.413,.453,.526,.591,.635,.688,.731,.781,.838,.886,.924,.968,.988,1]:
        nr?[.089,.224,.327,.396,.469,.591,.688,.781,.862,.934,.982,1]:
        far?[.292,.596,.87,1]:[.14,.298,.4,.582,.688,.809,.936,1];
      for(const t of cuts){
        const sample=section(t);
        const ring=Array.from({length:8},(_,i)=>{
          const a=PI+i*PI/4;
          const flush=.104+.149*g(t-.391,.097)+.084*g(t-.674,.061)+.195*g(t-.941,.137);
          const shade=.096*cos(a)**4*(1-t);
          return put(sample(a),mix(mix(c.peach,'fc906c',flush),'ad5f45',shade));
        });
        loop(prev,ring);prev=ring;
      }
      faces.push(prev);
      if(nr)nails.push({section,thumb});
    }
    const pose=lift?[
      [[169,563,140],[167,553,141],[158,543,145],[149,531,151],[143,521,153],[141,511.4,151]],
      [[150,558,154],[143,548,160],[137,547,167],[124,548,176],[116,546,179],[110,542,180]],
      [[141,568,171],[134,564,172],[125,570,170],[115,582,167],[108,588,164],[101,590,162]],
      [[127,582,185],[121,579,190],[113,576,193],[108,572,195],[106.4,566,195]]
    ]:[
      [[-360,1110,134],[-360,1124,135],[-357,1137,138],[-353,1148,141],[-352,1157,141]],
      [[-354,1111,149],[-351,1121,150],[-346,1132,151],[-340,1138,152],[-334,1138,153]],
      [[-348,1108,163],[-344,1118,164],[-338,1127,165],[-331,1131,166],[-326,1130,166]],
      [[-342,1103,177],[-337,1113,178],[-332,1119,178],[-327,1121,178],[-322,1120,177]]
    ];
    for(let i=0;i<4;i++){
      const p=skin(last,i*.5-.75,0);
      const U=skin(last,i*.5-.5,0).sub(skin(last,i*.5-1,0));
      finger(edge(rings[last],i*2,i*2+2),[p,...pose[i]],
        (lift?[8.87,8.65,8.13,7.49]:[7.87,7.96,7.34,6.12])[i],
        (lift?[9.21,9.26,8.42,7.91]:[8.43,8.66,7.79,6.79])[i],U);
    }
    const [a,b,d]=rings.slice(3,6);
    const root=[a(0,1),a(0,0),b(0,0),d(0,0),d(0,1),d(0,2),b(0,2),a(0,2)];
    const thumb=lift?[[144,629,148],[146,615,139],[141,604,135],[132,601,136],
      [122,608,138],[112,613,138],[104,614,136]]:
      [[-344,1066,134],[-342,1074,123],[-337,1083,117],[-334,1092,115],[-332,1101,115],[-330,1108,116]];
    finger(root,thumb,lift?10.94:9.12,lift?10.1:8.23,skin(5,-1,0).sub(skin(3,-1,0)),true);
    finish(h?2:nr?1:0);
    for(const {section,thumb} of nails){
      patch(seg(8,5),seg(13,8),(u,t)=>{
        const start=thumb?.72:.754,phase=start+t*(.949-start);
        const s=u*2-1,w=(.001+sin(PI*t))**.269;
        const p=section(phase)((thumb?2.02:PI*.5)+s*w*.687,.894+.056*(1-s*s)*w);
        return [p,mix('e69078','fff0d3',.247+.206*sin(t*PI)+.324*f.smooth(.791,.931,t)),lip];
      });
    }
  }
  hand(true);hand(false);
}
