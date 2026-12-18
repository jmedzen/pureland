// Offline scene tests and geometry handoff. Only rendering, audio and DOM painting are stubbed.
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const read=p=>fs.readFileSync(path.resolve(__dirname,p),'utf8');
const page=read('../../index.html'),src=page.split('<script>')[1].split('</script>')[0];
new vm.Script(src);
for(const file of ['visit','world'])assert(page.includes(read(file+'.js')),'Run embed.py');
const base=read('../index.r401.html');
const between=(a,x,y)=>a.slice(a.indexOf(x),a.indexOf(y,a.indexOf(x)));
const main=between(base,'/* ---------- 第四階段','/* ---------- 天雨');
assert(main.length>500000&&require(path.resolve(__dirname,'../r404/check-figures.cjs'))(src).includes(main),'r401 throne or triad was edited');
const noop=()=>{};
function env(low){
  const elements=new Map();
  function element(){
    const handlers=new Map();
    const props={open:false,children:[],classList:{contains:()=>false,add:noop,remove:noop,toggle:noop},
      addEventListener(k,fn){handlers.set(k,fn);},click(){handlers.get('click')?.({target:this});},
      setAttribute(k,v){this[k]=v;},
      appendChild(el){this.children.push(el);},showModal(){this.open=true;},close(){this.open=false;},
      querySelector:()=>element(),getContext:()=>dummy,style:{setProperty:noop}};
    return new Proxy(props,{get:(o,k)=>k in o?o[k]:noop});
  }
  const dummy=new Proxy(function(){return dummy;},{get:(o,k)=>k in o?o[k]:dummy});
  const stub={domElement:element(),getPixelRatio:()=>1,getSize:v=>v.set(1600,900),renderTarget2:{},setSize:noop,setPixelRatio:noop};
  const document={addEventListener:noop,body:element(),createElement:element,getElementById(id){
    if(!elements.has(id))elements.set(id,element());return elements.get(id);
  }};
  // Inspect all four source levels on both layouts. The low-memory cold
  // start and later swaps are exercised in the browser by test-release.
  const w={stub,document,Path2D:dummy,navigator:{hardwareConcurrency:low?4:12,deviceMemory:8},atob,performance,
    Blob,Response,DecompressionStream,console,setTimeout:noop,clearTimeout:noop,addEventListener:noop,requestAnimationFrame:noop,
    matchMedia:q=>({matches:low&&q.includes('coarse')}),innerWidth:low?390:1600,innerHeight:low?844:900,devicePixelRatio:1};
  w.window=w;
  return w;
}
const script=src.slice(0,src.lastIndexOf('})().catch('))
 .replace(/let renderer;[\s\S]*?let pixelRatio/,'const renderer=stub; let pixelRatio')
 .replace('const isTouch =', 'let seed402=401;Math.random=()=>((seed402=(Math.imul(1664525,seed402)+1013904223)>>>0)/4294967296);const isTouch =')
 .replace('place(); UNDER.render();','place();')
 .replace(/  RT.update\(dt, started[\s\S]*?visibility.end\(\);\s*\}/,'')
 + `
 clock.getDelta=()=>.05;
 tick();
 const out={THREE,LOW,realm402,visits402,stones402,ponds402,player,scene,keys,trees,S6,tick,TEXT,ripples402,pickPassage,
 start:()=>{started=true;},passage:()=>curSel,bank:()=>audio.water.wv,
 soundTest(){audio.ctx={currentTime:0};audio.water={g:{gain:{setTargetAtTime:x=>audio.water.wv=x}}};audio.wind={g:{gain:{setTargetAtTime(){}}},f:{frequency:{setTargetAtTime(){}}}};passageTimer=0;tick();audio.ctx=null;}};
 return out;
})()`;
async function run(low){
  const w=env(low),a=await vm.runInNewContext(script,w,{filename:'index.html.js'});
  const {realm402:r,visits402:n,player:p,keys}=a;
  assert.equal(a.LOW,low);
  assert.equal(n.destinations.length,15);
  assert.equal(w.document.getElementById('lotusStops').children.length,9);
  assert.equal(w.document.getElementById('gardenStops').children.length,6);
  const out={objects:[],stones:a.stones402,pools:a.ponds402,stops:n.destinations,basins:r.basins};
  assert.equal(r.basins.length,2*r.extras.length);
  assert.equal(a.scene.getObjectByName('外園盂池 · 水面').geometry.index.count,r.basins.length*32*3);
  let tris=0;
  for(const o of r.top.children){
    const g=o.geometry,v=g.attributes.position.count,m=o.userData.placements;
    for(const attr of Object.values(g.attributes))assert(attr.array.every(Number.isFinite)&&attr.count===v);
    assert(g.index.array.every(i=>i<v)&&o.instanceMatrix.array.every(Number.isFinite));
    assert.equal(m.length,o.instanceMatrix.count);assert(m.length>0&&o.count<=m.length);
    tris+=g.index.count/3*m.length;
    out.objects.push({name:o.name,vertices:Array.from(g.attributes.position.array),faces:Array.from(g.index.array),
      colors:Array.from(g.attributes.jewel.array),flex:Array.from(g.attributes.flex.array),placements:m});
  }
  console.log(low?'touch':'desktop',out.objects.map(o=>[o.name,o.placements.length]),'expanded triangles',tris);
  assert.equal(r.top.children.length,7);
  const startTris=r.top.children.reduce((s,o)=>s+o.geometry.index.count/3*o.count,0);
  console.log('Starting view, added triangles before frustum culling',startTris);
  assert(startTris<tris*.8);
  assert.equal(w.document.getElementById('depthStops').children.length,4);
  for(const [x,y,z,s] of r.extras)assert.equal(r.floor(x,z),y+s*.5);
  // Probe the rails, including the instance rotation. A movement simulation cannot see a handrail.
  const hall=r.top.children[5],T=a.THREE;
  const unit=new T.Mesh(hall.geometry,hall.material);
  const cast=new T.Raycaster();
  for(const angle of new Set(r.extras.map(m=>m[4]))){
    unit.rotation.y=angle;unit.updateMatrixWorld();
    for(let k=0;k<8;k++){
      const d=new T.Vector3(Math.sin(k*Math.PI/4),0,Math.cos(k*Math.PI/4));
      for(const height of [.62,1.02,1.34,1.7]){
        cast.set(new T.Vector3(0,height,0),d);cast.far=5.8;
        assert.equal(cast.intersectObject(unit).length>0,!!(k%2)&&height<1.7,'pavilion bay '+k);
      }
    }
  }
  assert.equal(a.scene.children.filter(o=>o.material?.uniforms?.uSand402).length,9);
  a.start();
  const el=id=>w.document.getElementById(id);
  el('journeyBtn').click();
  assert.equal(el('journey').open,true);
  el('depthStops').children[2].click();
  assert.equal(el('depthStops').children[2]['aria-pressed'],'true');
  el('depthStops').children[0].click();
  el('gardenStops').children[4].click();
  assert.equal(p.z,n.destinations[13].z);
  assert.equal(el('journey').open,true);
  el('journeyBtn').click();assert.equal(el('journey').open,false);
  for(const [x,,z] of r.basins){
    p.x=x;p.z=z;
    assert.equal(n.passage()[0],'basins402');
  }
  for(const [i,d] of n.destinations.entries()){
    n.travel(i);a.tick();
    assert(a.TEXT[d.sel]&&a.passage()[0]===d.sel&&Number.isFinite(p.y));
    assert(Math.abs(p.x-d.x)<1e-4&&Math.abs(p.z-d.z)<1e-4,d.name);
    if(i<9){
      assert(r.top.children[2].count>0&&r.top.children[3].count>0);
      a.soundTest();assert(a.bank()>0);
      keys.add('KeyW');for(let j=0;j<38;j++)a.tick();keys.clear();
      assert(p.z<d.z-6&&p.feet<0,d.name);
      assert(a.ripples402.value.some(v=>v.z>0));
      for(const [j,feet] of [-.39,-.75,-1.16].entries()){
        n.setDepth(j);
        assert(Math.abs(n.waterFloor(p.x,p.z)-feet)<1e-6);
      }
      for(let j=0;j<10;j++)a.tick();
      assert(Math.abs(p.feet+1.16)<.01&&p.y>0);
      n.setDepth(0);
    }
    if(d.sel==='netHall'||d.sel==='openHall'){
      keys.add('KeyW');
      for(let j=0;j<(d.sel==='netHall'?150:90);j++)a.tick();
      keys.clear();
      assert(p.onGround&&Math.abs(p.feet-r.floor(p.x,p.z))<.01&&p.feet>.5);
      if(d.sel==='netHall')assert(Math.abs(p.feet-1.15)<.01);
    }
  }
  n.travel(0);a.S6.birth();n.travel(3);assert.notEqual(p.z,n.destinations[3].z);
  el('journeyBtn').click();assert.equal(el('journey').open,false);
  a.S6.skipBirth();n.travel(3);a.tick();assert.equal(p.z,n.destinations[3].z);
  if(!low && process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify(out));
}
(async()=>{await run(false);await run(true);console.log('r402 offline checks passed');})()
.catch(e=>{console.error(e.stack.split('\n').map(l=>l.slice(0,180)).join('\n'));process.exitCode=1;});
