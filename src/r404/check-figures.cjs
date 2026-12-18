// Restore only the known pedestal mounting expressions and the redundant index conversion for comparison
// against r401. Neither character code nor shaders can be skipped by this test.
const changes=[
  // Only the byte decoder changed. Keep hashing the original payloads,
  // unpacking and sculpt in their entirety.
  ['const bin = bytes406(data);','const bin = Uint8Array.from(atob(data), c => c.charCodeAt(0));'],
  ['const bin = bytes406(F.d);','const bin = Uint8Array.from(atob(F.d), c => c.charCodeAt(0));'],
  // Isolate the three body groups and their attached lights. The actual
  // sculpt, paint and flower geometry must still match byte-for-byte.
  ["    statueSource404.fixed.push(lights.length-1);\n    holy.push({ key: st.key,", "    holy.push({ key: st.key,"],
  ["  const seatLamp404=lights.length;\n  SEATS.forEach((st, k) => {\n    const R = st.H * 0.6;", "  SEATS.forEach((st, k) => {\n    const R = st.H * 0.6;"],
  ["  statueSource404.seats=seatSet;\n  for(let j=seatLamp404;j<lights.length;j++)statueSource404.fixed.push(j);\n  const miniMesh = new THREE.InstancedMesh(miniGeo, holyMat({ ...BUDDHA_COL, opacity: 0.6 }), minis.length);", "  const miniMesh = new THREE.InstancedMesh(miniGeo, holyMat({ ...BUDDHA_COL, opacity: 0.6 }), minis.length);"],
  ["  statueSource404.minis=miniMesh;\n  statueSource404.points=glowPoints(lights, { size: 1, twinkle: 0.15 });\n  scene.add(statueSource404.points);\n}\nfunction updateStage5(t)", "  scene.add(glowPoints(lights, { size: 1, twinkle: 0.15 }));\n}\nfunction updateStage5(t)"],

  ["SIDE_X = sanctuarySite404.side/sanctuarySite404.scale,", "SIDE_X = 36,"],
  ["const THRONE = new THREE.Vector3(sanctuarySite404.x, 0, sanctuarySite404.z);","const THRONE = new THREE.Vector3(0, 0, -106);"],
  ["sanctuarySite404.install(scene.children.slice(sanctuaryFirst404),canopyMount404,FLOATERS);\n\n",""],
  ["  sanctuarySite404.seats(SEATS);\n",""],
  ["const facet = g => { const h = g.index ? g.toNonIndexed() : g;", "const facet = g => { const h = g.toNonIndexed();"],
  ["SIDE_X = 36, SIDE_DAIS_Y = 3.6 + MAIN_LIFT * plinths404.ratio;","SIDE_X = 36, SIDE_DAIS_Y = 3.6;"],
  ["const BY = 0.25 + MAIN_LIFT * (li ? plinths404.ratio : 1);","const BY = 0.25 + (li ? 0 : MAIN_LIFT);"],
  ["    plinths404.lightStart=lights.length;\n    const PH = MAIN_LIFT, G = new THREE.Group();","    const PH = MAIN_LIFT, G = new THREE.Group();"],
  ["  window.__applyBake(G, BAKE_TAI, 0.3);\n  plinths404.install(G,lights);","  window.__applyBake(G, BAKE_TAI, 0.3);"],
];
module.exports=source=>{
  // The old miniature hall pair, inactive shafts, canopy and ribbon panels are
  // replaced. Continue protecting every vertex of the three figures and
  // their seats, the original pearl net, bells and point lights.
  const base=require('node:fs').readFileSync(require.resolve('../index.r401.html'),'utf8');
  for(const [mark,original,next] of [
    ['  for(const p of lights)p.s*=sanctuarySite404.scale;','  // 無量壽佛為諸聲聞菩薩大眾頒宣法時，都悉集會七寶講堂:', '  minis.forEach(m => lights.push'],
    ['  // The suspended crown and beadwork','  // 其幢八方，八楞具足: an eight-sided shaft','  const CAN_S = 2.0'],
    ['  Object.assign(canopyMount404,','  {\n    const parts = [];\n    const tagC = (g, part, n = 0)','  // 妙真珠網: a net of pearls'],
    ['  // The hanging standards are made from articulated jewels.','  // 幡: long banners of soft silk','  lights.push({ p: new THREE.Vector3(TX, ptop + 10.2']
  ]){
    const a=source.indexOf(mark),b=source.indexOf(next,a);
    const c=base.indexOf(original),d=base.indexOf(next,c);
    if(a<0||b<=a||c<0||d<=c||b-a>180)throw Error('Unexpected canopy mount '+mark);
    source=source.slice(0,a)+base.slice(c,d)+source.slice(b);
  }
  for(const [mount,original] of changes){
    if(source.split(mount).length!==2)throw Error('Missing pedestal mount: '+mount);
    source=source.replace(mount,original);
  }
  return source;
};
