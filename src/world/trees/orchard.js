function orchard404(T,realm,batches,top,material,low){
  const groups=[];
  const palette=schemes404.map(offset=>new T.Color(offset,0,0));
  const matrix=new T.Matrix4(),rotation=new T.Quaternion(),up=new T.Vector3(0,1,0),v=new T.Vector3(),size=v.clone();
  for(let i=0;i<2;i++){
    const places=realm.treeSets[i],near=batches[i+1].item,distant=realm.top.children[i];
    const group=[near];
    if(!low)group.push(new T.InstancedMesh(treeForm404(T,1,i===0).g,material,places.length));
    group.push(new T.InstancedMesh(treeForm404(T,2,i===0).g,material,places.length),distant);
    // Compact still uses the full engraving on a single specimen when
    // inspecting the fruit at arm's length. Keep the rest of the grove light.
    if(low&&i){
      const engrave=()=>treeForm404(T,0,false).g;
      // The packed control cage shares its storage with the middle tier.
      const geo=budget404.quick&&!grove408?buffers406.reserve(near.geometry,engrave):engrave();
      group.unshift(new T.InstancedMesh(geo,material,1));
    }
    for(const [level,o] of group.entries()){
      const lod=level+Number(low&&!i);
      if(o!==near&&o!==distant){
        o.name=(i?'七寶樹':'池岸旃檀')+' · '+(lod===1?'中景':lod===0?'花果近觀':'遠景');
        top.add(o);
      }
      o.material=material;
      o.setColorAt(0,palette[i?0:1]);
      o.userData.tree404=true;o.userData.lod404=lod;o.userData.casts403=lod!==3;
      o.frustumCulled=false;
      o.instanceMatrix.setUsage(T.DynamicDrawUsage);
    }
    const last=new Int8Array(places.length);last.fill(-2);
    groups.push({places,group,last});
  }
  function update(p){
    for(const [i,{places,group,last}] of groups.entries()){
      let changed=false;
      for(let j=0;j<places.length;j++){
        const [x,y,z,s]=places[j];
        const d=Math.hypot(x-p.x,y+s*5-p.y,z-p.z)/(s*budget404.distance);
        const specimen=x===courtSite404.x&&z===courtSite404.z;
        const level=low?(i&&specimen&&d<10?0:(d<22?0:d<58?1:2)+i):d<(specimen?29:15)?0:d<39?1:d<96?2:3;
        const minLod=budget404.quick?Number(!low||!!i):0;
        const lod=d>(low?192:306)?-1:Math.max(minLod,level);
        if(last[j]!==lod){changed=true;last[j]=lod;}
      }
      if(!changed)continue;
      for(const o of group)o.count=0;
      for(let j=0;j<places.length;j++){
        const [x,y,z,s,a,row=0]=places[j],lod=last[j];
        if(lod<0)continue;
        const mesh=group[lod];
        if(!lod&&low&&i)buffers406.load(mesh.geometry);
        matrix.compose(v.set(x,y,z),rotation.setFromAxisAngle(up,a),size.setScalar(s));
        mesh.setColorAt(mesh.count,palette[i?row%7:1]);
        mesh.setMatrixAt(mesh.count++,matrix);
      }
      for(const o of group){o.instanceMatrix.needsUpdate=true;o.visible=!!o.count;o.instanceColor.needsUpdate=true;}
    }
  }
  return {groups,update};
}
