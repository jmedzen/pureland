// Draw in the shared coordinate frame of the four elevations of 立觀世音2.
// The z coordinate increases towards the observer of the frontal elevation.
// The highest lotus point is row 172, the bearing plane of the toes 1418.
function padmaTools404(f,blue){
  const {V,path,oval,sweep,grid,jewel,seg,au,PI,tau,sin,cos,bead,nacre,mix}=f;
  const U=1/1246;
  const P=(x,j,z)=>V(x*U,(1418-j)*U,z*U);
  const C={gold:'e8a84a',pale:'ffdc8f',amber:'c2762e',pearl:'fff0cf',ruby:'bd2543',
    lake:'168e86',mint:'75d2be',wine:'942739',coral:'e56e61',rose:'f99c82',
    scarf:'93c8ae',cool:'548b85',milk:'ffefce',ivory:'fff4dd',honey:'ffc578'};
  const curve=points=>path(points.map(a=>Array.isArray(a)?P(...a):a));
  function orb(p,x,y,z,c,k,m=seg(22,13,8,5),n=seg(13,8,5,3),turn){
    oval(p,x*U,y*U,z*U,c,k,m,n,turn);
  }
  function wire(points,r,c=C.pale,k=au,n=seg(26,14,7,4),m=seg(7,5,4,3)){
    const fn=typeof points==='function'?points:curve(points);
    sweep(fn,typeof r==='function'?t=>r(t)*U:r*U,c,k,n,m);
    return fn;
  }
  function stone(p,x,y,z,c,gold=true,ang=0){jewel(p,x*U,y*U,z*U,c,gold,ang);}
  function pearls(line,count,r,c=C.pearl,alt=4){
    for(let i=0;i<count;i++){
      const t=(i+.5)/count,q=typeof r==='function'?r(t):r;
      const p=line(t),g=alt&&i%alt===alt-1;
      if(f.h)orb(p,q,q,q,g?C.pale:c,g?au:nacre,9,6);
      else bead(p,q*U,q*U,g?C.pale:c,g?au:nacre);
    }
  }
  if(blue)Object.assign(C,{ruby:'aa4272',lake:'785196',mint:'8ecee0',wine:'304775',
    coral:'7aadd5',rose:'e8d3ec',scarf:'6abddc',cool:'386292',milk:'eee7f3',ivory:'fff9ed',honey:'d8d7ef'});
  return {blue,U,P,C,curve,orb,wire,stone,pearls};
}
function padmaModel404(T,lod,blue=false){
  const f=devaKit404(T,lod);
  f.hue.peach='ffdfc7';f.padma=padmaTools404(f,blue);
  padmaFace404(f);
  padmaCrown404(f);
  padmaRobe404(f);
  padmaHands404(f);
  const g=f.geometry();
  if(blue)g.scale(1,1246/1229,1);
  g.computeBoundingBox();
  g.userData[blue?"padmablue404":"padma404"]={lod,blue};return g;
}
function padmablueModel404(T,lod){return padmaModel404(T,lod,true);}
