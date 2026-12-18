// The existing side lotuses have S = 7.2 and the central one S = 11.
// Raise the two complete side assemblies by the height of the scaled stand.
// No changes to the poses, crown heights, seated proportions or figure meshes.
const plinths404={
  ratio:7.2/11,
  lightStart:0,stands:[],
  install(master,lights){
    const ratio=this.ratio,center=master.position;
    master.name='紅摩尼花臺 · 阿彌陀佛';
    this.stands.push(master);
    // Reuse the exact geometry, material and per-vertex illumination of the
    // central stand. The gold key pattern, pearl nets, carved recesses and
    // red internal refraction use the coordinates of the original casting.
    // View direction and clip position are still in the real world.
    const materials=new Set();
    master.traverse(o=>{if(o.isMesh)materials.add(o.material);});
    for(const m of materials){
      if(!m.vertexShader.includes('vWPos = wp.xyz;'))continue;
      m.vertexShader=m.vertexShader.replace('vWPos = wp.xyz;',`
        const vec3 origin404=vec3(${center.x.toFixed(4)},0.,${center.z.toFixed(4)});
        vec3 local404=(wp.xyz-origin404)/${sanctuarySite404.scale.toFixed(4)};
        float daisOffset=(modelMatrix[3].x-origin404.x)/${sanctuarySite404.scale.toFixed(4)};
        if(abs(daisOffset)>${(SIDE_X*.5).toFixed(4)}){
          vec3 shift=vec3(sign(daisOffset)*${SIDE_X.toFixed(4)},0.,0.);
          local404=(local404-shift)/${ratio.toFixed(9)};
        }
        vWPos=origin404+local404;`);
    }
    const sparks=lights.slice(this.lightStart);
    for(const dir of [1,-1]){
      const copy=master.clone(true);
      copy.name='紅摩尼花臺 · '+(dir>0?'觀世音菩薩':'大勢至菩薩');
      copy.position.x+=dir*SIDE_X;
      copy.scale.setScalar(ratio);
      scene.add(copy);this.stands.push(copy);
      for(const light of sparks){
        const pos=light.p.clone().sub(center).multiplyScalar(ratio).add(copy.position);
        lights.push({...light,p:pos,s:light.s*ratio});
      }
    }
    this.sparks=sparks.length;
  }
};
// Only objects constructed between this marker and the end of the
// platform assembly belong to the three plinths and their suspended roof.
const sanctuaryFirst404=scene.children.length;
