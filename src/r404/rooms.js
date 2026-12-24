// Select the building once per fragment. Transform light rays into the frame
// of the master, including west- and east-facing variants of the same plan.
// Volumes fade smoothly outside each house. None overlap another interior.
const residenceFrame404=(()=>{
  const fmt=x=>x.toFixed(7);
  const test=({x,z,c,n,s,kind})=>{
    const a=kind===1?17:kind===0?20.8:15.4;
    return `
    d=w.xz-vec2(${fmt(x)},${fmt(z)});
    if(max(abs(d.x),abs(d.y))<${fmt(s*a)}){
      roomBasis404=mat2(${fmt(c)},${fmt(n)},${fmt(-n)},${fmt(c)});
      roomQ404=vec3(d.x,w.y,d.y)*${fmt(1/s)};
      roomQ404.y-=${fmt(estates404.rise)};
      roomQ404.xz=roomBasis404*roomQ404.xz;
      roomKind404=${kind};
      return 1.-smoothstep(${fmt(a-2.64)},${fmt(a)},max(abs(roomQ404.x),abs(roomQ404.z)));
    }`;
  };
  // R498. A point only asks the houses of its own quarter. A house that
  // reaches over the parting line stands on both sides of it.
  const half=o=>o.s*(o.kind===1?17:o.kind===0?20.8:15.4);
  function part(list,axes){
    if(!axes.length||list.length<3)return list.map(test).join('');
    const [k,at]=axes[0],rest=axes.slice(1);
    return `
    if(w.${k}>${fmt(at)}){${part(list.filter(o=>o[k]+half(o)>=at),rest)}
    }else{${part(list.filter(o=>o[k]-half(o)<=at),rest)}
    }`;
  }
  return part(estates404.all,[['x',0],['z',0]]);
})();
const residenceLight404=`
  vec3 roomQ404=vec3(0.);
  mat2 roomBasis404=mat2(1.);
  int roomKind404=-1;
  float roomFrame404(vec3 w){
    roomKind404=-1;
    if(abs(w.x)<133.||w.y>24.)return 0.;
    vec2 d;
    ${residenceFrame404}
    return 0.;
  }
  uniform highp sampler3D uRoomFlux404,uRoomDir404;
  uniform highp sampler2DArray uRoomFloor404,uRoomMap404;
  vec4 roomBounce404(vec3 N){
    vec3 n=N;n.xz=roomBasis404*n.xz;
    float layer=float(roomKind404);
    vec3 p=(roomQ404+n*.36-vec3(0.,9.76,0.))/vec3(42.,22.,42.)+.5;
    p.z=(clamp(p.z,.009,.991)+layer)/3.;
    vec4 f=texture(uRoomFlux404,p);
    vec3 dir=texture(uRoomDir404,p).rgb*2.-1.;
    f.rgb=f.rgb*f.rgb*1.66*clamp(1.+1.96*dot(n,dir),.086,2.93);
    if(n.y>.72&&roomQ404.y<.39){
      vec4 g=texture(uRoomFloor404,vec3(roomQ404.xz/42.+.5,layer));
      g.rgb=g.rgb*g.rgb*.90;
      f=mix(f,g,smoothstep(.72,.968,n.y)*.988);
    }
    return f;
  }
  vec3 roomReflect404(vec3 ray,float rough){
    vec3 d=ray;d.xz=roomBasis404*d.xz;
    vec3 q=roomQ404;
    vec3 eye=roomKind404==0?vec3(0.,3.04,5.87):roomKind404==1?vec3(0.,3.13,2.47):vec3(0.,2.93,3.82);
    vec3 box=roomKind404==0?vec3(11.42,16.3,11.42):roomKind404==1?vec3(12.8,11.4,7.43):vec3(9.91,12.7,9.91);
    vec3 b=mix(vec3(-box.x,-.162,-box.z),box,step(vec3(0.),d));
    vec3 at=clamp(q,vec3(.074-box.x,.005,.074-box.z),box-.076);
    vec3 delta=(b-at)/(d+vec3(.000002));
    vec3 r=normalize(at+d*min(delta.x,min(delta.y,delta.z))-eye);
    r=normalize(mix(d,r,.822));
    vec2 uv=vec2(atan(r.z,r.x+.000001)*.159154943,asin(clamp(r.y,-1.,1.))*.318309886)+.5;
    vec3 rgb=textureLod(uRoomMap404,vec3(uv,float(roomKind404)),min(6.61,rough*9.82+.21)).rgb;
    return rgb*rgb*4.4;
  }
`;
