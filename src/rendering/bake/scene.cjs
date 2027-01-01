// Export just the environment to the ray tracer. Same vertex grids, pigments,
// units, placements and Three.js build as the web scene. No npm dependencies.
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert');
const here=__dirname,at=(p)=>path.resolve(here,p),read=p=>fs.readFileSync(at(p),'utf8');
const doc=read('../../../index.html').split('<script>')[1];
const T=Function(doc.slice(doc.indexOf('/*! three.js'),doc.indexOf('// BEGIN src/rendering/field.js'))+'\nreturn THREE;')();
const courtSite404={x:192,z:-96};       // as in index.html
const {estates404,palaceKit404,rotunda404,loggia404,petalHall404,treeForm404,atelier404,court404,courtRows404,schemes404,tintStone404}=Function('courtSite404','LOW',[
  'rendering/materials/forms','world/trees/arbor','world/trees/tree','world/architecture/court','world/sanctuary','world/plots',
  'world/architecture/atelier','world/architecture/terrace','world/architecture/rotunda','world/architecture/loggia','world/architecture/petalhall'
].map(x=>read('../../'+x+'.js')).join('\n')+
  '\nreturn {estates404,palaceKit404,rotunda404,loggia404,petalHall404,treeForm404,atelier404,court404,courtRows404,schemes404,tintStone404};')(courtSite404,false);
const out=path.resolve(process.argv[2]||'/tmp/pureland-bake');
fs.mkdirSync(out,{recursive:true});
const court=court404(T,false,{material:new T.MeshBasicMaterial(),cast(){}});
const {V,grid,geometry}=atelier404(T);
const scene=[],sites=[];
const entry=(g,loc,receiver=false)=>({geometry:g,sites:loc,receiver});
const patch=(x1,z1,x2,z2,y,c,k)=>grid(1,1,(u,t)=>[V(x1+(x2-x1)*u,y,z2-(z2-z1)*t),c,k]);
for(const s of [-1,1]){
  patch(-135,12.34*s,135,135*s,0,'58c6ed',28);
  patch(12.34*s,-12.34,135*s,12.34,0,'58c6ed',28);
}
patch(-12.34,-12.34,12.34,12.34,-.3,'429b94',20);
scene.push(entry(geometry(),[[0,0,0,1,0]]));
for(const {mesh,at} of court.batches)scene.push(entry(mesh.geometry,at));
const tree=treeForm404(T,0,false).g;
scene.push(entry(tree,[[0,.82,0,1.38,0]]));
// Nearby tree lines are retained as secondary-ray occluders at lower detail.
const distant=treeForm404(T,2,false).g;
const boundary=courtRows404().map(([x,y,z,s,a,row])=>[x-courtSite404.x,y,z-courtSite404.z,s,a,row]);
scene.push(entry(distant,boundary));
function exportScene(name,scene){
  const count=scene.reduce((s,e)=>s+e.geometry.index.count*e.sites.length,0)/3;
  const raw=new Float32Array(count*9),c=new Float32Array(count*4);
  const p=new T.Vector3(),mat=new T.Matrix4();
  let v=0,i=0;
  for(const {geometry:g,sites,receiver} of scene){
    const {jewel,finish,position}=g.attributes,idx=g.index.array;
    const vertices=new Float32Array(position.count*3);
    const roles=g.attributes.organ404;
    let lastRow=-1;
    const rgb=jewel.array.slice(),kind=finish.array.slice();
    for(const [x,y,z,s,a,row=0] of sites){
      if(roles&&row!==lastRow){
        lastRow=row;rgb.set(jewel.array);
        for(let k=0;k<position.count;k++){
          const part=roles.getX(k);
          if(part<0)continue;
          kind[k]=21+tintStone404(rgb,k*3,part,schemes404[row],g.attributes.gemAxisY);
        }
      }
      mat.makeRotationY(a).scale(p.setScalar(s)).setPosition(x,y,z);
      for(let j=0;j<position.count;j++)p.fromBufferAttribute(position,j).applyMatrix4(mat).toArray(vertices,j*3);
      for(let j=0;j<idx.length;j+=3){
        const start=i;
        for(let b=j;b<j+3;b++){
          const k=idx[b]*3;
          for(let t=0;t<3;t++){
            raw[v++]=vertices[k+t];
            c[start+t]+=rgb[k+t]/3;
          }
        }
        // Reserve one fractional bit for actual supporting surfaces in the
        // room floor trace. Nearest-integer material IDs remain unchanged.
        c[i+3]=kind[idx[j]]+(receiver?.25:0);i+=4;
      }
    }
  }
  assert.equal(v,raw.length);assert(raw.every(Number.isFinite)&&c.every(Number.isFinite));
  fs.writeFileSync(path.join(out,name+'.triangles'),raw);
  fs.writeFileSync(path.join(out,name+'.colours'),c);
  console.log(name,count,'triangles');
}
exportScene('court',scene);
// Three small, independent, reusable light volumes. The floor is continuous
// up to the impluvium. No opaque patch can occlude a ray below the water.
for(const [i,make] of [rotunda404,loggia404,petalHall404].entries()){
  const house=palaceKit404(T,i,false);make(house);
  const r=house.terrace.well,y=-estates404.rise;
  if(r){
    grid(96,1,(u,t)=>[house.P(u*2*Math.PI,r*t,y-.3),'3cb8cf',20]);
    grid(96,1,(u,t)=>[house.P(u*2*Math.PI,r+(88-r)*t,y),'2cbbdf',28]);
  }else patch(-88,-88,88,88,y,'28b8b9',28);
  const pieces=house.batches.map(q=>entry(q.geo,q.places,q.receiver));
  exportScene('villa'+(i+1),[entry(geometry(),[[0,0,0,1,0]],true),...pieces]);
}
// Per-vertex path integrals for the reusable tree form. Include both surface
// normals on leaves and petals. The trunk has a well-defined outside.
const ground=()=>{patch(-40,-40,40,40,0,'58c6ed',28);return entry(geometry(),[[0,0,0,1,0]]);};
for(const sandal of [false,true]){
  const name=sandal?'sandal':'tree';
  const g=sandal?treeForm404(T,0,true).g:tree;
  exportScene(name,[ground(),entry(g,[[0,0,0,1,0,Number(sandal)]])]);
  const samples=[],descriptors=[];
  for(let level=0;level<=2;level++){
    const geo=level?treeForm404(T,level,sandal).g:g;
    const {position,normal,finish}=geo.attributes;
    descriptors.push(position.count);
    for(let i=0;i<position.count;i++){
      samples.push(position.getX(i),position.getY(i),position.getZ(i),finish.getX(i),
        normal.getX(i),normal.getY(i),normal.getZ(i),0);
    }
  }
  fs.writeFileSync(path.join(out,name+'.samples'),new Float32Array(samples));
  sites.push(descriptors);
}
fs.writeFileSync(path.join(out,'vertices.json'),JSON.stringify(sites));
