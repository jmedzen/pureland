// The original lotus-hero surface. Draw the original LOTUS_GEO at arm's
// length. At distance retain every petal and evaluate its same cup, tilt
// and twist with a coarser tessellation. No alternate shape or material.
function distantLotus404(T,level){
  const parts=[],base=new T.Matrix4().makeScale(1.7,1.7,1.7);
  for(const r of REF_RINGS){
    const petal=cupPetalGeometry(r,level===1?4:2,level===1?7:3);
    for(let i=0;i<r.n;i++)parts.push(petal.clone().applyMatrix4(refPetalMatrix(base,r,i,1)));
  }
  return mergeGeometries(parts);
}
function blossomWater404(T,low,daylight){
  const sites=[],g=new T.Group(),batches=[];
  g.name='七寶池 · 雜色蓮華';
  function add(x,z,r,tone,rot,lake,birth=false,y=WATER_Y){
    sites.push({x,z,r,tone,rot,lake,birth,echo:0,glow407:0,gold407:0,at:[x,y,z,r,rot]});
  }
  for(const [i,q] of ponds402.entries())for(const f of lakePlans404[i].flowers)
    add(q.x+f.x,q.z+f.z,f.birth?1.893:f.radius,f.tone,f.rot,i,f.birth);
  // Two runs of the same soft spiral across the water court. The tree
  // platform and both bridge approaches are clear to the waterline.
  for(const s of [-1,1]){
    for(let j=-2;j<=2;j++)for(let i=0;i<3;i++){
      const x=4.388*j+.484*Math.sin(i*4.51+j*3.931);
      const z=s*(3.673+2.861*i+.275*Math.sin(j*2.124+i*.7));
      if(Math.hypot(x,z)<4.6)continue;
      const tone=(j+4+i*2+(s>0?0:1))%4;
      add(courtSite404.x+x,courtSite404.z+z,1.04+.137*Math.sin(i*4.66+j*9.3),tone,i*3.13+j*7.79,9);
    }
  }
  for(const [i,[x,z,w,h]] of estates404.canals.entries()){
    const n=Math.max(4,Math.round((h*2-2.3)/2.826));
    for(let j=0;j<n;j++){
      const t=(j+.5)/n;
      add(x+.902*(j%2?-1:1),z+(t-.5)*(2*h-2.447),
        .983+.09*Math.sin(i*3.48+j*2.8),(j+i)%4,j*4.173,10+i);
    }
  }
  for(const [i,[x,z,r]] of estates404.wells.entries()){
    for(let j=0;j<4;j++){
      const a=j*Math.PI/2+i*.328+.59;
      add(x+.554*r*Math.sin(a),z+.554*r*Math.cos(a),.177*r,(i+j)%4,a,20+i);
    }
  }
  // Each raised ornamental basin has its own water level. Reuse the same
  // flower, pad, seed and pod meshes as the main pool at that exact height.
  for(const [i,[x,y,z,r]] of realm402.basins.entries()){
    for(let j=0;j<4;j++){
      const a=j*Math.PI/2+i*.297+.59;
      add(x+.518*r*Math.sin(a),z+.518*r*Math.cos(a),.211*r,(i+j)%4,a,30+i,false,y);
    }
  }
  const temp=new T.Object3D();
  const petals=[LOTUS_GEO,distantLotus404(T,1),distantLotus404(T,2)];
  function batch(arr,level,component,geo,mat,scale,offset,order){
    const cache=new Float32Array(arr.length*16);
    const m=new T.InstancedMesh(geo,mat,arr.length);
    // The petal material already accepts an instance multiplier. Keep
    // geometry, palette and the six original whorls exactly as supplied.
    if(level>=0)m.instanceColor=new T.InstancedBufferAttribute(
      new Float32Array(arr.length*3).fill(1),3).setUsage(T.DynamicDrawUsage);
    m.name='七寶池 · '+component;m.frustumCulled=false;m.count=0;
    m.renderOrder=order;m.userData.cull404=true;
    for(const [i,f] of arr.entries()){
      temp.position.set(f.x,f.at[1]+offset,f.z);temp.rotation.y=f.rot;
      temp.scale.setScalar(f.r*scale/1.7);
      temp.updateMatrix();temp.matrix.toArray(cache,i*16);
    }
    m.instanceMatrix.setUsage(T.DynamicDrawUsage);g.add(m);
    if(level===0||component==='荷葉')daylight.cast(m);
    batches.push({m,arr,level,component,cache,ids:new Int32Array(arr.length).fill(-1)});
  }
  LOTUS_KINDS.forEach((kind,tone)=>{
    // Reuse the original material and its palette. A transient highlight
    // travels from the cup to the edge of a single flower. Unlit flowers
    // retain the original radiance, including the ceremonial gold centre.
    kind.mat.fragmentShader=kind.mat.fragmentShader
      .replace('vec3 tipC = uTip * vCol;', 'vec3 tipC = uTip;')
      .replace('gl_FragColor = vec4(applyFog(col), a);',`
        float response=max(0.,vCol.r-1.);
        if(response>.001){
          float lip=1.-smoothstep(.018,.135,1.-s);
          float line=pow(.5+.5*cos(s*8.714-uTime*6.17),4.);
          vec3 hue=pow(max(uTip,vec3(.01)),vec3(1.517));
          col+=hue*response*(.344+1.141*line+.978*lip+.316*vein);
        }
        // Distinct instance channels leave the Mani water pulse intact.
        // Light crosses all six whorls, from the centre to the petal tips.
        if(vCol.g>1.001){
          float petal407=vCol.g-1.,gift407=vCol.b-1.;
          float edge407=smoothstep(.26,.5,abs(x))+.57*smoothstep(.78,1.,s);
          float glow407=(.171+.639*edge407+.316*vein+.47*rib)*(.72+.42*tone);
          vec3 dye407=pow(max(uTip,vec3(.014)),vec3(1.44));
          col=mix(col,col*mix(vec3(1.),dye407*1.29,.543),min(1.,petal407*1.38)*smoothstep(.24,.74,s));
          col+=dye407*petal407*(glow407*.643+.37*(1.-s));
          col+=vec3(1.1,.566,.242)*gift407*(.164+.315*tone+.12*edge407);
        }
        gl_FragColor = vec4(applyFog(col), a);`);
    const group=sites.filter(f=>f.tone===tone);
    for(let k=0;k<3;k++)batch(group,k,kind.name+'蓮',petals[k],kind.mat,1,.05,3);
  });
  batch(sites,-1,'荷葉',padGeo,padMat,2.1,-.01,2);
  batch(sites,-1,'蓮蓬',REF_POD.pod,refPodMat,1.6,.05,2);
  batch(sites,-2,'蓮實',REF_POD.seeds,refSeedMat,1.6,.05,2);
  function update(eye){
    const q=budget404.distance,a=(low?9.4:14.8)*q,b=(low?23.1:38.6)*q;
    for(const f of sites){
      const d=(eye.x-f.x)**2+(eye.z-f.z)**2+(eye.y-f.at[1]-.49)**2;
      f.level=d>(181*q)**2||f.birth&&waterPlants404.born()?3:d<a*a?0:d<b*b?1:2;
    }
    for(const {m,arr,level,cache,ids} of batches){
      let n=0,dirty=false,lit=false;
      for(let i=0;i<arr.length;i++)if(level<0?arr[i].level<(level===-1?3:2):arr[i].level===level){
        if(m.instanceColor){
          const f=arr[i],v=m.instanceColor.array;
          const light=Math.fround(1+2.697*f.echo),cup=Math.fround(1+f.glow407),gift=Math.fround(1+f.gold407);
          if(v[n*3]!==light||v[n*3+1]!==cup||v[n*3+2]!==gift){
            m.instanceColor.setXYZ(n,light,cup,gift);lit=true;
          }
        }
        if(ids[n]!==i){
          ids[n]=i;m.instanceMatrix.array.set(cache.subarray(16*i,16*i+16),16*n);dirty=true;
        }
        n++;
      }
      m.count=n;m.visible=n>0;
      if(lit){
        m.instanceColor.clearUpdateRanges();
        m.instanceColor.addUpdateRange(0,n*3);
        m.instanceColor.needsUpdate=true;
      }
      if(dirty){
        m.instanceMatrix.clearUpdateRanges();
        m.instanceMatrix.addUpdateRange(0,n*16);
        m.instanceMatrix.needsUpdate=true;
      }
    }
  }
  function at(x,z){
    let found=null,r=1.14;
    for(const f of sites){
      if(Math.abs(f.x-x)>3.5||Math.abs(f.z-z)>3.5)continue;
      const d=Math.hypot(x-f.x,z-f.z)/f.r;
      if(d<r){r=d;found=f;}
    }
    return found;
  }
  return {g,sites,batches,at,update};
}
const lilies404=blossomWater404(THREE,LOW,daylight403);
scene.add(lilies404.g);
