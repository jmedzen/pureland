// NODE_PATH=/path/to/node_modules node tests/browser/test-flowerfall.cjs [capture-directory]
// Local Chrome, playwright-core. Exercise the actual offline scene and its
// flight, route, weather and offering clocks on a desktop and touch viewport.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright-core');
const url=pathToFileURL(path.resolve(__dirname,'../../index.html')).href;
const out=process.argv[2];if(out)fs.mkdirSync(out,{recursive:true});
function examine(){
  const world=window.__pureLand,weather=world.flowerfall404,group=window.__flowers;
  // The renderer attaches additional distance proxies to this group.
  // Compare matching full and distant source batches for each flower.
  const geometry=group.children.map(m=>({
    name:m.name,
    volume:m.geometry.boundingSphere.radius,triangles:m.geometry.index.count/3,
    solid:m.isInstancedMesh&&m.geometry.attributes.normal.count===m.geometry.attributes.position.count,
    shaded:!!m.material.uniforms.uDepth403.value
  }));
  function sample(t,step=0){
    weather.update(t,step);
    const flowers=[];
    for(const m of group.children){
      const M=m.instanceMatrix.array,C=m.instanceColor.array,A=m.geometry.attributes.settling.array;
      for(let i=0;i<m.count;i++){
        const j=i*16,k=i*3;
        const x=M[j+12],y=M[j+13],z=M[j+14],r=Math.hypot(M[j],M[j+1],M[j+2]);
        if(![x,y,z,r,A[k],A[k+1]].every(Number.isFinite))throw Error('Non-finite placement');
        flowers.push({x,y,z,r,tint:C.slice(k,k+3).join(','),alpha:A[k],melt:A[k+1],id:A[k+2]});
      }
    }
    return flowers;
  }
  const t=50;
  world.shower();
  const peak=sample(t,.001).length,crest=weather.state().crest;
  const between=sample(t,75),speeds=[];
  const after=sample(t+.5);
  for(const q of between)if(q.y>4){
    const e=after.find(v=>v.id===q.id);
    if(e)speeds.push((q.y-e.y)*2);
  }
  const speed=speeds.reduce((s,x)=>s+x,0)/speeds.length;
  // Follow the same flowers until they settle on the open forecourt.
  const ground=between.filter(q=>q.y>.04&&q.y<1.3&&q.z>-80&&q.z<-60);
  const melting=new Set();
  for(let i=1;i<=32;i++)for(const v of sample(t+.32*i))
    if(v.melt>.05&&ground.some(q=>q.id===v.id))melting.add(v.id);
  const residue=sample(t+15).filter(v=>melting.has(v.id)).length;
  const source=[0,0,-72];
  weather.bless(t,source);
  source[0]=999;
  const blooms=sample(t+3),local=weather.state().local;
  const palette=new Set(blooms.map(b=>b.tint)).size;
  const sizes=new Set(blooms.map(b=>b.r<.2?0:b.r<.4?1:2)).size;
  sample(t+15);const expired=weather.state().local;
  const stop=weather.bless(t,{x:0,y:0,z:-72},26);
  sample(t+3);const active=weather.state().local;
  stop();sample(t+4);const ended=weather.state().local;
  const watches=[];
  let prev=weather.state().pouring;
  for(let i=0;i<210;i++){
    weather.update(t+20+i*4,4);
    const s=weather.state();
    if(s.pouring&&!prev)watches.push(s.hour);
    prev=s.pouring;
  }
  return {peak,crest,between:between.length,palette,sizes,speed,melting:melting.size,residue,
    local,expired,active,ended,watches,geometry};
}
async function test(browser,mobile){
  const mode=mobile?'eco':'high',errors=[];
  const page=await browser.newPage({viewport:mobile?{width:393,height:852}:{width:1400,height:795},
    hasTouch:mobile,isMobile:mobile,deviceScaleFactor:1,reducedMotion:mobile?'reduce':'no-preference'});
  page.on('pageerror',e=>errors.push(String(e)));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,430));});
  const shot=async key=>{if(out)await page.screenshot({path:path.join(out,mode+'-'+key+'.png')});};
  const click=selector=>mobile?page.locator(selector).tap():page.locator(selector).click();
  await page.goto(url+'?quality='+mode+'#view=rainFlowers');
  await page.waitForFunction(()=>window.__pureLand?.roam.ready()&&__pureLand.flowerfall404.state().local>0);
  await page.waitForTimeout(925);await shot('preview');
  const route=await page.evaluate(()=>__pureLand.view404());assert.equal(route.z,-56);
  await page.evaluate(k=>__pureLand.visits402.travel(__pureLand.roam.directory.find(d=>d.key===k)),'tree');
  await page.waitForFunction(()=>__pureLand.view404().x===192);
  await page.waitForTimeout(460);await shot('entry');
  const entry=await page.evaluate(()=>__pureLand.flowerfall404.state());
  assert(entry.count>0);assert.equal(entry.local,0);
  await page.evaluate(()=>__pureLand.visits402.travel({
    x:0,y:76,z:-56,yaw:0,pitch:.24,sel:'rain',desc:'六時散華',name:'天雨寶華'
  }));
  await page.waitForTimeout(420);await shot('high');
  const altitude=await page.evaluate(()=>__flowers.children.reduce((n,m)=>{
    for(let i=0;i<m.count;i++)if(m.instanceMatrix.array[i*16+13]>60)n++;
    return n;
  },0));
  assert(altitude>0);
  // The guide finds the shower inside its sight and starts from there.
  if(mobile)await click('#journeyBtn');else await page.keyboard.press('m');
  await page.fill('#journeyFind404','天雨寶華');await click('[data-sight="triad"]');
  await page.waitForFunction(()=>__pureLand.view404().z===-56&&__pureLand.view404().y<3&&__pureLand.flowerfall404.state().local>0);
  await page.waitForTimeout(730);
  const r=await page.evaluate(examine);
  assert(r.peak>r.between&&r.between>0&&r.crest>.98);
  assert.equal(r.palette,9);assert.equal(r.sizes,3);
  assert(r.local>0&&r.active>0&&!r.expired&&!r.ended);
  assert.equal(r.watches.length,6);assert.equal(new Set(r.watches).size,6);
  assert(r.geometry.every(q=>q.solid&&q.shaded&&q.volume>.72&&q.triangles>125));
  for(const flower of ['曼陀羅華','重瓣天華']){
    const levels=['珠蕊','華冠','遠華'].map(level=>r.geometry.find(q=>q.name===flower+' · '+level).triangles);
    assert(levels[0]>levels[1]&&levels[1]>levels[2]&&levels[0]>levels[2]*9,flower);
  }
  assert(r.speed>0&&(mobile?r.speed<.4:r.speed>.68));
  if(!mobile)assert(r.melting>0);
  assert.equal(r.residue,0);
  assert.equal(await page.evaluate(()=>document.querySelector('#stage canvas').getContext('webgl2').getError()),0);
  assert.deepEqual(errors,[]);
  console.log(mode,r.between,'ambient,',r.peak,'peak,',r.local,'offering,',altitude,
    'high,',r.melting,'landed,',r.speed.toFixed(2),'m/s, six watches, nine colours');
  await page.close();
}
(async()=>{
  const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome',headless:true,
    args:['--enable-gpu','--ignore-gpu-blocklist','--disable-background-timer-throttling']});
  try{for(const mobile of [false,true])await test(browser,mobile);}
  finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
