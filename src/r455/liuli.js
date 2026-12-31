// 2026-12-24, the visitor's own word: 宮殿柱子都是半透明. Every column of every palace becomes
// a shaft of beryl. Gold bands, capitals and wire stay gold and solid.
// T0360, 271a22: 講堂、精舍、宮殿、樓觀，皆七寶莊嚴，自然化成。
// The meshes keep their places, their levels and their culling. A mesh made only of columns
// takes a glass version of its own material. Where columns are part of a larger piece, their
// triangles move to the end of the index and are drawn with that material as a second group.
const liuli455=(()=>{
  const T=THREE,ORDER=7.4,versions=new Map(),done=[],log=[];
  const whole={'廊柱 · 朱晶玉礎':.43,'明月圓殿 · 珍珠列柱':.32,'明月圓殿 · 六柱門廊':.36,'瓔珞水邸 · 赤珠雕柱':.3,'瓔珞水邸 · 層廊束柱':.3,'水精華館 · 孔雀石曲柱':.3,'觀池寶樓 · 珊瑚柱與白玉覆蓮':.24};
  const parts=/^(?:明月圓殿|水精華館|瓔珞水邸) · 遠景$|^光明臺 · \d重飛簷 · \d$|^外園 · 八角重簷寶閣$|^觀樹殿 · 夾層$|^妙華宮殿 · 雙簷珠閣 · \d$/;
  // One glass version of each material, sharing all its uniforms.
  function glass(m){
    let g=versions.get(m);if(g)return g;
    let vs=m.vertexShader,fs=m.fragmentShader;
    const head='attribute vec3 axis455;varying vec3 vAxis455;\n',at='\n    vAxis455=vec3(';
    if(vs.includes('vObj=position;')){ // the atelier's material and those made from it
      vs=head+vs.replace('vObj=position;','vObj=position;'+at+'(w.xyz-mat3(basis)*vec3(position.x-axis455.x,0.,position.z-axis455.y)).xz,axis455.z*length(basis[0].xyz));');
      fs=paint(fs,'if(abs(vType)>.5&&abs(vType-10.)>.5&&vAxis455.z>.001){','vTint','vNor','cameraPosition-vW','vW',m===lecture404.core.columns.material?'.7':'');
    }else if(vs.includes('vGem=position;')){ // the octagonal pavilions
      vs=head+vs.replace('vGem=position;','vGem=position;'+at+'(w.xyz-mat3(modelMatrix)*mat3(instanceMatrix)*vec3(position.x-axis455.x,0.,position.z-axis455.y)).xz,axis455.z*length(instanceMatrix[0].xyz));');
      fs=paint(fs,'if(vJ.g<.42&&vAxis455.z>.001){','vJ','vN402','vEye','cameraPosition-vEye');
    }else if(vs.includes('vPigment=jewel;')){ // the palaces among the jewel trees
      vs=head+vs.replace('vPigment=jewel;','vPigment=jewel;'+at+'(w*vec4(axis455.x,0.,axis455.y,1.)).xz,axis455.z*length(w[0].xyz));');
      fs=paint(fs,'if(vKind>.5&&vAxis455.z>.0001){','vPigment','vNormalW','cameraPosition-vWorld','vWorld','.7');
    }else return null;
    g=new T.ShaderMaterial({name:(m.name||'宮殿')+' · 琉璃柱',uniforms:{...m.uniforms,uTime455:shared.uTime},defines:{...m.defines},vertexShader:vs,fragmentShader:fs,transparent:true,depthWrite:true,side:m.side===T.DoubleSide?T.DoubleSide:T.FrontSide,forceSinglePass:true});
    Object.assign(g.defaultAttributeValues,m.defaultAttributeValues);g.defaultAttributeValues.axis455=[0,0,0];
    versions.set(m,g);return g;
  }
  function paint(fs,test,tint,n,v,w,clear){ // clear: shafts that stand before more coral let more through
    const i=fs.lastIndexOf('#include <tonemapping_fragment>'),tail=fs.slice(i),body=fs.lastIndexOf('void main(){')+12;
    const shaft=`${test}gl_FragColor=liuli455(${tint},normalize(${n}),normalize(${v}),${w},vAxis455,uTime455);${clear?`float a455=gl_FragColor.a;gl_FragColor.a=mix(a455*${clear},a455,smoothstep(.5,.95,a455));`:''}`;
    // R501. What a point of a shaft shows depends on the shaft alone. Leave
    // before the light of the solid stone is worked out, which it would only cover.
    const early=body>12&&!/discard/.test(tail)?`
    #ifndef CROWN404
    #ifdef BASE403
    // Shafts of pure gold keep the metal of the building.
    if(smoothstep(.06,.24,vTint.r-vTint.b)*smoothstep(.09,.24,vTint.g)+.96*kind404(11.)<.969)
    #endif
    ${shaft}
    ${tail.slice(0,tail.lastIndexOf('}'))}
      return;
    }
    #endif
`:'';
    return 'uniform float uTime455;varying vec3 vAxis455;\n'+mind441.LIULI+fs.slice(0,body)+early+fs.slice(body,i)+shaft+`}
    `+tail;
  }
  // Upright, slender, connected pieces that are not metal.
  function shafts(g,scale,small){
    const fine=small?4000:400,mid=1e5,least=small?.7:.95,most=9,organ=small?g.attributes.organ404:null,mine=i=>!organ||organ.getX(i)===22; // 22: the palace's columns
    const p=g.attributes.position,kind=g.attributes.finish,ink=g.attributes.jewel,ix=g.index.array,n=p.count,root=new Int32Array(n).map((_,i)=>i);
    const find=i=>{while(root[i]!==i){root[i]=root[root[i]];i=root[i];}return i;},same=new Map(),A=p.array;
    for(let i=0;i<n;i++){if(!mine(i))continue;const k=Math.round(A[3*i]*fine)+mid+(Math.round(A[3*i+1]*fine)+mid)*4e5+(Math.round(A[3*i+2]*fine)+mid)*1.6e11,j=same.get(k);if(j===undefined)same.set(k,i);else root[find(i)]=find(j);}
    for(let i=0;i<ix.length;i+=3){if(!mine(ix[i]))continue;const r=find(ix[i]);root[find(ix[i+1])]=r;root[find(ix[i+2])]=r;}
    const box=new Map();
    for(let i=0;i<n;i++){if(!mine(i))continue;const r=find(i);let b=box.get(r);if(!b)box.set(r,b=[1e9,1e9,1e9,-1e9,-1e9,-1e9,0,0]);
      for(let k=0;k<3;k++){const x=A[3*i+k];if(x<b[k])b[k]=x;if(x>b[k+3])b[k+3]=x;}b[6]++;if(kind?kind.getX(i)===0||kind.getX(i)===10:ink.getY(i)>.42)b[7]++;}
    const good=new Map();
    for(const [r,b] of box){const h=(b[4]-b[1])*scale,wx=(b[3]-b[0])*scale,wz=(b[5]-b[2])*scale,w=Math.max(wx,wz);
      if(h>least&&w>.1&&h<most&&h>2.1*w&&w<2.2*Math.min(wx,wz)&&b[6]>9&&b[7]<(kind?.5:.8)*b[6])good.set(r,[(b[0]+b[3])/2,(b[2]+b[5])/2,.36*w/scale]);}
    return {good,find};
  }
  function axes(g,fill){
    const n=g.attributes.position.count,a=new Float32Array(3*n);
    for(let i=0;i<n;i++){const v=fill(i);if(v){a[3*i]=v[0];a[3*i+1]=v[1];a[3*i+2]=v[2];}}
    g.setAttribute('axis455',new T.BufferAttribute(a,3));
    if(typeof buffers406!=='undefined')buffers406.pack(g);
  }
  function split(m){
    const g=m.geometry;if(!g.index)return 0;
    const q=m.isInstancedMesh?m.instanceMatrix.array:m.matrixWorld.elements,scale=Math.hypot(q[4],q[5],q[6])||1,small=/^妙華/.test(m.name),{good,find}=shafts(g,scale,small);if(!good.size)return 0;
    const from=g.index.array,rest=[],clear=[];
    for(let i=0;i<from.length;i+=3)(good.has(find(from[i]))?clear:rest).push(from[i],from[i+1],from[i+2]);
    const to=new from.constructor(from.length);to.set(rest);to.set(clear,rest.length);
    g.setIndex(new T.BufferAttribute(to,1));axes(g,i=>good.get(find(i)));
    g.clearGroups();g.addGroup(0,rest.length,0);g.addGroup(rest.length,clear.length,1);
    return good.size;
  }
  function dress(m){
    const own=m.userData.plain455??=Array.isArray(m.material)?m.material[0]:m.material,g=glass(own);if(!g)return;
    let n=1;const hall=m===lecture404.core.columns;
    if(hall||whole[m.name]){const r=hall?.155:whole[m.name];axes(m.geometry,()=>[0,0,r]);m.material=g;}
    else{n=split(m);if(!n)return;m.material=[own,g];}
    m.renderOrder=ORDER;m.userData.seen455=m.geometry.index;log.push([m.name||'七寶講堂 · 柱身',m.count||1,n]);
    if(!done.includes(m))done.push(m);
  }
  const queue=[lecture404.core.columns],known=new Set(queue);
  // Some finer levels are only built, or only arrive, when the visitor comes near.
  function look(){
    scene.traverse(o=>{if(o.isMesh&&!known.has(o)&&(whole[o.name]||parts.test(o.name))){known.add(o);queue.push(o);}});
    for(const m of done)if(m.geometry.index!==m.userData.seen455)queue.push(m);
  }
  let due=0;look();
  function update(t){
    if(queue.length){dress(queue.shift());return;}
    if(t<due&&t>due-2)return;due=t+.3;look();
  }
  // The lands under the canopies borrow these models before they are dressed. Tell them which parts are columns.
  function mark(m){
    const g=m.geometry;if(!g||g.attributes.axis455||!g.index||!parts.test(m.name))return;
    const q=m.isInstancedMesh?m.instanceMatrix.array:m.matrixWorld.elements,{good,find}=shafts(g,Math.hypot(q[4],q[5],q[6])||1,/^妙華/.test(m.name));axes(g,i=>good.get(find(i)));
  }
  return {update,log,glass,versions,mark,get ready(){return !queue.length;}};
})();
mind441.add({update:t=>liuli455.update(t)});
