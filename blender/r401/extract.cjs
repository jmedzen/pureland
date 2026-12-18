// Offline desktop r401 snapshot. Uses the checked-in scene and embedded Three.js only.
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const crypto = require('node:crypto'), assert = require('node:assert/strict');
const read = name => fs.readFileSync(path.resolve(__dirname, '../..', name), 'utf8').replaceAll('\r\n', '\n');
const sha = data => crypto.createHash('sha256').update(data).digest('hex');
const html = read('src/index.r401.html'), local = read('index.html');
const vendor = local.slice(local.indexOf('var PurelandDeps='), local.indexOf('const isTouch ='));
assert.equal(sha(html), '1a3863420306e26cfa654898859da4625b3ac72e0ae2261d0ecb4626b59eb1da');
assert.equal(sha(vendor), 'c19a5d8a0ea6510d7ba954449b1e7eb77e9bc9fab735c0faf2ead438b55df99c');
const sections = {
  251:'天空',290:'琉璃地',755:'地下金幢',911:'金沙池底',1009:'池壁',1097:'四邊階道',
  1125:'池畔欄楯',1165:'八功德水',1244:'池中蓮花',1572:'宮殿屋頂',1828:'七重寶樹',
  2677:'九品池岸',2778:'欄網與眾鳥',3387:'樓閣與樂器',4270:'華座與寶蓋',4946:'西方三聖',
  6137:'天華',6319:'華毯與微塵',6737:'九品與化生蓮花',7146:'樹下三尊與摩尼水',
  7317:'諸上善人',7385:'供養',7522:'天童',7572:'如意珠與金渠',7795:'經行',8083:'天樂',8240:'來覲'
};
// Section tags are attached when a root is added, not when a shared material is created.
const lines = html.split('\n');
for (const n of Object.keys(sections)) {
  assert(lines[n-1].startsWith('/* ---'));
  lines[n-1] = 'section = ' + n + '; ' + lines[n-1];
}
let src = lines.slice(139, 8859).join('\n')
  .replace(/let renderer;[\s\S]*?let pixelRatio/, 'const renderer = stub; let pixelRatio')
  .replace('const scene = new THREE.Scene();', `const scene = new THREE.Scene();
    let section = 0;
    scene.addEventListener('childadded', e => e.child.userData.r401section = section);`)
  .replace('const body = new THREE.Mesh(figureGeo(st.key, true)', 'grp.name = st.key; const body = new THREE.Mesh(figureGeo(st.key, true)')
  .replace('// 地如明鏡:', 'const bake = window.__applyBake; window.__applyBake = (...args) => pending.push(bake(...args));\n// 地如明鏡:')
  .replace('S6.test = { nine,', `S6.openLotus = () => {
    setMine(1);
    [...myMeshes, myPad, myPod, mySeeds].forEach((m,i) => {
      m.visible = true; m.name = ['外瓣','第二輪','第三輪','第四輪','第五輪','內瓣','荷葉','蓮臺','蓮子'][i];
    });
  };
  S6.test = { nine,`)
  .replace('place(); UNDER.render(); BOUNCE.tick();','place();')
  .replace(/  RT.update\(dt, started[\s\S]*?composer.render\(dt\);/, '');
// No WebGL or DOM needed to compute matrices. Texture-paint and interface calls are inert.
const noop = () => {};
const stub = new Proxy({getPixelRatio:()=>1, getSize:v=>v.set(1600,900), renderTarget2:{},
  getBoundingClientRect:()=>({width:1600,height:900})}, {get:(o,k)=>k in o ? o[k] : stubFn});
const stubFn = new Proxy(function(){return stub}, {get:(_,k)=>stub[k]});
const env = {document:stub, stub, Path2D:stubFn, navigator:{hardwareConcurrency:12},
  console, atob, Blob, Response, DecompressionStream, performance, setTimeout:noop, clearTimeout:noop,
  addEventListener:noop, requestAnimationFrame:noop, matchMedia:()=>({matches:false}),
  innerWidth:1600,innerHeight:900,devicePixelRatio:1};
env.window = env;
async function load() {
  return vm.runInNewContext(`(async () => {
    "use strict";
    let seed = 401;
    Math.random = () => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296);
    const pending = [];
    ${vendor}
    ${src}
    await Promise.all(pending);
    clock.getDelta = () => 0;
    tick(); S6.openLotus();
    scene.updateMatrixWorld(true); UNDER.scene.updateMatrixWorld(true); camera.updateMatrixWorld(true);
    return {scene, under: UNDER.scene, camera, THREE, baked: window.__BAKED};
  })()`,env,{filename:'r401-snapshot.js'});
}
function snapshot({scene,under,camera,THREE,baked}) {
  assert.equal(THREE.REVISION, '170');
  assert.equal(baked,14);
  const dir = process.argv[2];
  const fd = fs.openSync(path.join(dir, 'arrays.bin'), 'wx');
  let offset = 0;
  const geometries = [], objects = [], ids = new Map();
  function write(a, n=a.count) {
    assert(a && a.count>=n);
    if (a.normalized || a.isInterleavedBufferAttribute) {
      const data = new Float32Array(n*a.itemSize);
      for (let i=0; i<n; i++) for (let k=0; k<a.itemSize; k++) data[i*a.itemSize+k]=a.getComponent(i,k);
      return write({array:data,itemSize:a.itemSize,count:n});
    }
    const src = a.array.subarray(0,n*a.itemSize);
    const data = a.itemSize===1 && src.constructor.name.startsWith('Uint') ?
      Int32Array.from(src) : Float32Array.from(src);
    assert(data.every(Number.isFinite));
    const ref = {offset, width:a.itemSize, n, dtype:data instanceof Int32Array?'i4':'f4'};
    const buf = Buffer.from(data.buffer);
    assert.equal(fs.writeSync(fd,buf),buf.length);
    offset += buf.length;
    return ref;
  }
  function geometry(g) {
    if (ids.has(g)) return ids.get(g);
    assert.equal(g.drawRange.start,0);
    assert.equal(g.drawRange.count,Infinity);
    const attrs = {};
    for (const [key,a] of Object.entries(g.attributes)) {
      if (!a.isInstancedBufferAttribute) {
        assert.equal(a.count,g.attributes.position.count);
        attrs[key] = write(a);
      }
    }
    const id = geometries.length;
    geometries.push({attrs, index:g.index?write(g.index):null});
    ids.set(g,id);
    return id;
  }
  function visit(o, section, parent=null, visible=true) {
    const id=objects.length;
    const row={id,section,parent,name:o.name,type:o.isInstancedMesh?'InstancedMesh':o.type,
      local:o.matrix.toArray(),world:o.matrixWorld.toArray(),visible:visible&&o.visible};
    objects.push(row);
    if (o.material) {
      const m=o.material, u=m.uniforms||{};
      assert(!Array.isArray(m));
      row.material = {type:m.type,depthOnly:!m.colorWrite,opacity:m.opacity,colors:{},numbers:{}};
      if (m.color) row.material.colors.base=m.color.toArray();
      for (const [k,{value:v}] of Object.entries(u)) {
        if (v?.isColor) row.material.colors[k]=v.toArray();
        if (typeof v==='number' && Number.isFinite(v)) row.material.numbers[k]=v;
      }
    }
    if (o.geometry && !o.isSprite) {
      row.geo = geometry(o.geometry);
      if (o.isInstancedMesh) {
        row.matrices = write(o.instanceMatrix,o.count);
        row.extra = {};
        if (o.instanceColor) row.extra.instanceColor=write(o.instanceColor,o.count);
        for (const [k,a] of Object.entries(o.geometry.attributes)) {
          if (a.isInstancedBufferAttribute) {
            assert.equal(a.meshPerAttribute,1);
            row.extra[k]=write(a,o.count);
          }
        }
      }
    }
    o.children.forEach(child=>visit(child,section,id,row.visible));
  }
  scene.children.forEach(child=>visit(child,child.userData.r401section));
  under.children.forEach(child=>visit(child,755));
  fs.closeSync(fd);
  assert(objects.every(o=>o.section in sections && o.world.every(Number.isFinite)));
  const meta = {revision:401,source:sha(html),vendor:sha(vendor),seed:401,baked,sections,objects,geometries,
    camera:{world:camera.matrixWorld.toArray(),fov:camera.fov,aspect:camera.aspect}};
  const json=JSON.stringify(meta);
  fs.writeFileSync(path.join(dir,'scene.json'), json,{flag:'wx'});
  console.log('R401',objects.length,'objects',geometries.length,'geometries',
    objects.reduce((n,o)=>n+(o.matrices?.n||0),0),'instances',sha(json));
}
load().then(snapshot).catch(e=>{
  console.error(e.stack.split('\n').map(l=>l.slice(0,200)).join('\n'));
  process.exitCode=1;
});
