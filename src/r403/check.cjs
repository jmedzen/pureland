// Reuse the standalone r402 simulation harness, with geometry, ray hit and shadow coverage checks for r403.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const at=p=>path.resolve(__dirname,p);
const html=fs.readFileSync(at('../../index.html'),'utf8');

const crypto=require('node:crypto');
for(const [a,b,hash] of [
  ['/* ---------- 第四階段','/* ---------- 天雨','5cb5e755643de8ed5030a1850452f2d4e4ea1e65dc8ee8d1276663bd74a3f597'],
  ['/* ---------- 觀經第五觀：其摩尼水','/* ---------- player & controls','552ecc55d64f295149c44fdfaaae16646844ca3801e1b590f485383882e578bb']
]){
  let block=html.slice(html.indexOf(a),html.indexOf(b,html.indexOf(a)));
  if(a.includes('第四階段'))block=require('../r404/check-figures.cjs')(block);
  // r401 placed the channel mesh and its decorative lotus between two figure
  // sections. Verify the original hash for all unaffected figures. The user
  // also asked to refine the figures at the miniature and travelling seats.
  if(a.includes('觀經第五觀')){
    // The end-of-ritual hint now reflects the current bindings.
    block=block.replace("controls404.hint()+'　N 念佛　T 看經文'", "'WASD 行走，滑鼠轉頭；空白鍵跳躍，連按兩下或按 F 飛行；N 念佛；T 看此處經文'");
    const base=fs.readFileSync(at('../index.r401.html'),'utf8');
    const historic=(a,b)=>base.slice(base.indexOf(a),base.indexOf(b,base.indexOf(a)));
    // The walkers and seated musicians have their own mesh checks. Keep
    // hashing all code around them, including the original music particles.
    const walk='// BEGIN r405 walkers\n'+fs.readFileSync(at('../r405/walkers.js'),'utf8').trimEnd()+'\n// END r405 walkers';
    assert.equal(block.split(walk).length,2);
    block=block.replace(walk,()=>historic('/* ---------- 經行: 諸上善人','window.__WALK = WALK;')+'window.__WALK = WALK;');
    // R407 retires the complete under-tree installation. Reinsert only
    // that exact historic prefix for the r401 digest, checking the shared
    // vector helper and the unaffected water/assembly code as before.
    const start='/* ---------- 觀經第五觀：其摩尼水流注華間，尋樹上下 ---------- */\n'+
      'const V7 = (x, y, z) => new THREE.Vector3(x, y, z);\n';
    assert(block.startsWith(start+'{\n  // the water of the 摩尼 jewel'));
    block=historic('/* ---------- 觀經第八觀','{\n  // the water of the 摩尼 jewel')+block.slice(start.length);
    const seats=[
      [`const ASSEMBLY = assembly404.groups; window.__ASM = ASSEMBLY;
{
  const slots = assembly404.slots;
`,historic('// gatherings of the holy ones on the open','  if (slots.length) {')],
      ['    assembly404.meshes = {seats:seats.meshes,meshOf};\n','']
    ];
    for(const [now,former] of seats){
      assert.equal(block.split(now).length,2);
      block=block.replace(now,()=>former);
    }
    const music='/* ---------- 天伎樂: 觀池寶樓的一層，兩列天人作伎樂。 ---------- */\n'+
      'const MUSIC = (() => {\n  const players = poolTower404.players;\n';
    assert.equal(block.split(music).length,2);
    block=block.replace(music,()=>historic('/* ---------- 天伎樂: 其樓閣中有無量諸天','  // notes of light rising from the instruments'))
      .replace('0.7+poolTower404.deck, p.z + fz','0.7, p.z + fz');
    block=block.replace('lab.position.set(-12, 2.55, P + .92);','lab.position.set(-6.2, 2.55, P + 4.7);');
    // Route control points and animation now use the relocated altar.
    // Compare the exact, complete module with its source. Restore only it
    // for hashing the surrounding r401 actors and their original shaders.
    const routes=fs.readFileSync(at('../r404/routes.js'),'utf8').trimEnd();
    const updated='// BEGIN r404 routes\n'+routes+'\n// END r404 routes';
    const first=base.indexOf('const LAIJIN = (() => {');
    const last=base.indexOf('window.__LAIJIN = LAIJIN;',first)+'window.__LAIJIN = LAIJIN;'.length;
    assert(first>0&&last>first&&block.split(updated).length===2);
    block=block.replace(updated,()=>base.slice(first,last));
    const x=base.indexOf('const TONGZI = (() => {'),y=base.indexOf('/* ---------- 觀經第五觀：八池水，一一池水七寶所成，',x);
    assert(x>0&&y>x);
    block=block.replace('// The net palaces and TONGZI now share one ray-lit scene below.\n\n',base.slice(x,y));
    // r401 embedded the spring and point-sprite birds between actors.
    // Restore just those replaced lines before hashing the entire section.
    const marker='// See waterpulse.js for the ray-traced wellsprings, channels and birds.\n\n';
    const lo=base.indexOf('const RUYI = (() => {'),hi=base.indexOf('/* ---------- 經行: 諸上善人',lo);
    assert(lo>y&&hi>lo&&block.split(marker).length===2);
    block=block.replace(marker,()=>base.slice(lo,hi));
  }
  assert.equal(crypto.createHash('sha256').update(block).digest('hex'),hash,'Protected r402 figure section changed');
}
for(const mod of ['craft','lighting','views']){
  assert(html.includes(fs.readFileSync(at(mod+'.js'),'utf8')),'Run src/r403/embed.py');
}
function inspect(a,output,low){
  const {THREE:T,realm402:r}=a;
  const c=a.sanctuary;
  assert(a.sanctuary&&a.daylight403);
  require('./glsl.cjs')(a.scene,low);
  const shadow=a.daylight403;
  const targets=[];let draws=0;
  const renderStub={getRenderTarget:()=>null,setRenderTarget:o=>targets.push(o),clear:()=>{},render:(s,c)=>{s.updateMatrixWorld();draws++;}};
  shadow.update(renderStub,a.camera);shadow.update(renderStub,a.camera);
  assert.equal(draws,1);assert.equal(targets[1],null);
  assert(shadow.pair.length>30&&shadow.uniforms.uAtlas403.value.elements.every(Number.isFinite));
  const objects=[];
  for(const b of c.batches){
    const {geometry:g,name}=b.item;
    // Normalized streams use integers in memory. Check and export the
    // values seen by the vertex shader, including compressed jewel colours.
    const attrs=Object.fromEntries(Object.entries(g.attributes).map(([k,v])=>[k,
      v.normalized?Array.from(v.array,(_,i)=>v.getComponent(Math.floor(i/v.itemSize),i%v.itemSize)):Array.from(v.array)]));
    for(const v of Object.values(attrs))assert(v.every(Number.isFinite),name);
    assert(g.index.array.every(i=>i<g.attributes.position.count));
    assert(attrs.finish.every(n=>n>=0&&n<=(b.item.userData.tree404?12:7)&&Number.isInteger(n)));
    assert(attrs.jewel.every(v=>v>=0&&v<=1.01));
    console.log(name,b.places.length,'sites',g.index.count/3,'triangles per prototype');
    objects.push({name,vertices:attrs.position,faces:Array.from(g.index.array),colors:attrs.jewel,
      finish:attrs.finish,flex:attrs.flex,uv:attrs.uv,placements:b.places});
  }
  assert.equal(objects.length,6);
  assert.equal(objects[5].placements.length,72);
  const xExtent=objects[5].vertices.reduce((extent,v,i)=>i%3?extent:Math.max(extent,Math.abs(v)),0);
  for(const [i,[x,,z,,angle]] of objects[5].placements.entries()){
    const q=a.ponds402[Math.floor(i/8)];
    const along=(x-q.x)*Math.cos(angle)-(z-q.z)*Math.sin(angle);
    const out=(x-q.x)*Math.sin(angle)+(z-q.z)*Math.cos(angle);
    assert(Math.abs(out-36)<1e-4&&Math.abs(Math.abs(along)-19.8)<1e-4);
    assert(Math.abs(along)-xExtent>3,'coping in stair opening');
    assert(Math.abs(along)+xExtent<=36,'coping protrudes beyond corner');
  }
  assert(objects[1].vertices.length>1000&&objects[2].vertices.length>1000);
  const arch=new T.Mesh(c.batches[3].item.geometry,c.batches[3].item.material);
  arch.rotation.y=Math.PI/8;arch.updateMatrixWorld();
  for(let i=0;i<4;i++)for(const y of [.62,1,1.7,2.1]){
    const d=new T.Vector3(Math.sin(i*Math.PI/2),0,Math.cos(i*Math.PI/2));
    assert.equal(new T.Raycaster(new T.Vector3(0,y,0),d,0,5.75).intersectObject(arch).length,0,'entrance obstructed');
  }
  assert.equal(a.closeups403.length,6);assert.equal(a.buttons.length,6);
  const entry=new T.Mesh(c.batches[4].item.geometry,c.batches[4].item.material);
  entry.updateMatrixWorld();
  for(const x of [-1.1,0,1.1])for(const y of [3.75,4.6,5.25]){
    const eye=new T.Vector3(x,y,13);
    assert.equal(new T.Raycaster(eye,new T.Vector3(0,0,-1),0,13).intersectObject(entry).length,0,'hall entrance');
  }
  for(const d of a.closeups403){
    a.buttons[a.closeups403.indexOf(d)].click();a.tick();
    assert(a.player.flying&&a.passage()[0]===d.sel&&Number.isFinite(a.player.yaw)&&a.TEXT[d.sel]);
    assert(Math.abs(a.player.y-d.y-1.6)<.001,'view constrained by floor: '+d.key);
    if(d.key==='lotus')assert(c.batches[0].item.count>0);
    if(d.key==='fruit')assert(c.batches[2].item.count>0);
    if(d.key==='net')assert(c.batches[4].item.count>0);
    shadow.update(renderStub,a.camera);
  }
  assert(draws>=5);
  let max=0;
  for(const d of [...a.visits402.destinations,...a.closeups403]){
    c.update(new T.Vector3(d.x,d.y||1.6,d.z));
    const t=c.batches.reduce((s,b)=>s+b.item.count*b.item.geometry.index.count/3,0);
    max=Math.max(max,t);
    if(d.sel==='openHall')assert(c.batches[3].item.count);
    if(d.sel==='netHall')assert(c.batches[4].item.count);
    if(d.sel==='candana')assert(c.batches[1].item.count);
    if(/^g[1-9]$/.test(d.sel))assert(c.batches[0].item.count&&c.batches[5].item.count);
  }
  console.log('maximum additional fine geometry over the route:',max);
  if(!low&&process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify({objects,views:a.closeups403}));
}
const harness=fs.readFileSync(at('../r402/check.cjs'),'utf8')
  .replace('w.window=w;', "w.location={hash:low?'#view=lotus':''};w.window=w;")
  .replace('assert.equal(a.LOW,low);', "assert.equal(a.LOW,low);if(low)assert(a.player.flying&&a.passage()[0]==='lotus');")
  .replace('THREE,LOW,realm402,','THREE,LOW,daylight403,camera,closeups403,buttons:document.getElementById("detailStops").children,sanctuary:sanctuary403,realm402,')
  .replace('if(!low && process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify(out));','inspect(a,out,low);')
  .replace("console.log('r402 offline checks passed')","console.log('r403 offline checks passed')");
const harnessFn=vm.compileFunction(harness,['require','__dirname','inspect'],{filename:'r403-harness.cjs'});
harnessFn(require,at('../r402'),inspect);
