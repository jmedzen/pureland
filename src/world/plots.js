// Siting in metres. +Z is the entrance in each architect's drawing. Leave a
// continuous sight line from the nine ponds to the central group of figures.
// T0360, upper scroll allows for variation in shape, colour, height and size.
// The architectural idioms and the layout are interpretations for this walk.
const estates404=(()=>{
  const east=Math.PI/2,west=-east;
  // Four human-scale risers in the architect's local frame. The whole
  // residence, including its strings and chimes, rests on this datum.
  const rise=.656;
  // No house, column or canal stands on a gold road. The eastern court of
  // houses begins behind the great crossing, so the portico of the rotunda
  // opens on it. Each house elsewhere has one field between the roads.
  const back=-20.5;
  const sites=[
    // A portico and an open rotunda enclosing an impluvium.
    [[248,-150+back,0,1],[-264.5,72.9,east,.91],[-264.5,-72.9,east,1.07],[177,sanctuarySite404.z-70,0,.893],[-264.5,264.9,east,.832]],
    // Two floors, a water court, an open upper loggia.
    [[248,-195+back,0,1],[264.5,119,west,.949],[-240,-165,east,1.024],[-264.5,-23.1,east,.839],[264.5,264.9,west,.878]],
    // Petal vaults on branching ribs.
    [[248,-229+back,0,.926],[264.9,168.9,west,.911],[-264.9,168.9,east,.972],[-177,sanctuarySite404.z-70,0,1.067]]
  ];
  const names=['明月圓殿','瓔珞水邸','水精華館'];
  const all=sites.flatMap((list,kind)=>list.map(([x,z,a,s])=>{
    const c=Math.cos(a),n=Math.sin(a);
    function point(u,v){return [x+s*(c*u+n*v),z+s*(c*v-n*u)];}
    function local(X,Z){return [((X-x)*c-(Z-z)*n)/s,((X-x)*n+(Z-z)*c)/s];}
    const wells=kind===0?[[0,0,3.28]]:kind===1?[[0,0,2.54]]:[];
    return {kind,name:names[kind],x,y:rise*s,z,a,s,c,n,local,point,wells:wells.map(([u,v,r])=>[...point(u,v),r*s])};
  }));
  const wells=all.flatMap(d=>d.wells);
  // Do not leave detached pagoda lights above the new residential lots.
  // Preserve the random sequence used by the original musicians and perches.
  function replaces(x,z){
    return x>215&&z< -200 || z<-203&&Math.abs(x)>144&&Math.abs(x)<200 ||
      Math.abs(x)>210&&z>-201&&z<201;
  }
  // Four transverse paths between the tree court, the peristyle and
  // the loggia. The two banks are mirror images, with a view through.
  const canals=[],avenue=[];
  for(const side of [-1,1]){
    for(const [a,b] of [[-129,-147],[-153,-170],[-175,-192],[-198,-209],[-215,-242]]){
      canals.push([248+side*21,(a+b)/2+back,3.31,(a-b)/2]);
    }
    for(let j=0;j<8;j++)avenue.push([248+30*side,.01,-136-16*j+back,1.213,0,[0,3,3,5,5,0,1,1][j]]);
    for(const [z,row] of [[-172.5,5],[-212,4],[-246,3]])
      avenue.push([248+side*13.6,.01,z+back,1.051,0,row]);
    for(const j of [-3,-2,-1,0,1,2,3]){
      avenue.push([248+j*16,.01,(side>0?-265:-282)+back,1.377,0,side>0?0:4]);
    }
    // Jewel trees extend the view beyond the outermost windows and arches.
    for(let j=0;j<20;j++){
      const z=-233+j*21+({4:-2,9:2,11:-2,18:4}[j]||0);        // step off the crossing roads
      avenue.push([side*294,.01,z,1.428,0,[5,5,3,3,0,0,1,1][Math.floor(j/3)]]);
    }
  }
  return {all,wells,names,replaces,avenue,canals,rise,back};
})();
