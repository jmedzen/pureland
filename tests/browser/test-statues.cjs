// NODE_PATH=/path/to/node_modules node tests/browser/test-statues.cjs [draft.html]
// Exercise both entry points and the old shared URL with a stale style saved.
'use strict';
const assert=require('node:assert/strict'),path=require('node:path');
const {chromium}=require('playwright-core'),{pathToFileURL}=require('node:url');
const href=pathToFileURL(path.resolve(process.argv[2]||path.join(__dirname,'../../index.html'))).href;
async function check(browser,touch){
  const viewport=touch?{width:320,height:568}:{width:1260,height:768};
  const page=await browser.newPage({viewport,isMobile:touch,hasTouch:touch,deviceScaleFactor:1});
  const errors=[],click=id=>touch?page.tap(id):page.click(id);
  page.setDefaultTimeout(15000);
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error'||/GL_INVALID|context lost/i.test(m.text()))errors.push(m.text().slice(0,180));});
  const visible=()=>page.locator('#map404').isVisible();
  const state=()=>page.evaluate(()=>__pureLand.view404());
  const ready=()=>page.waitForFunction(()=>__pureLand.roam.ready()&&document.querySelector('#map404').clientWidth>0);
  async function onlyPainted(){
    assert.equal(await page.locator('#statuePage404,#statueOptions404,#statueList404,[name="triad404"]').count(),0);
    const found=await page.evaluate(()=>{
      const {statues404:s,holy,scene}=__pureLand;
      const seats=holy.map(h=>({name:h.body.name,visible:h.grp.visible&&h.body.visible&&h.grp.parent===scene,
        mounted:h.grp.children.includes(h.body)&&h.grp.children.includes(h.halo),
        map:h.body.material.uniforms.uMap?.value?.image?.width||0,
        ring:h.halo.children.find(o=>o.name==='圓光化佛')?.count}));
      return {id:s.selected,choices:s.choices.map(c=>c.id),seats,old:!!(s.select||s.golden||s.register||window.__HOLY)};
    });
    assert.equal(found.id,'painted');assert.deepEqual(found.choices,['painted']);assert(!found.old);
    assert.deepEqual(found.seats.map(s=>s.name),['buddha','guanyin','shizhi'].map(k=>'彩塑三聖 · '+k));
    assert(found.seats.every(s=>s.visible&&s.mounted&&s.map&&s.ring),JSON.stringify(found));
  }
  async function open(id){
    await click(id);
    assert(!await visible(),'A dialog must hide the map');
    assert(await page.isVisible('#imageOptions404'));
    await click('#inputPage404');assert(await page.isVisible('#inputOptions404'));
    await click('#imagePage404');
  }
  async function visit(id){
    if(id)await click(id);
    await ready();
    const here=await state(),stop=await page.evaluate(()=>__pureLand.roam.stops.find(s=>s.key==='thrones'));
    assert(here.started&&!await page.isVisible('#settings404'));
    for(const k of ['x','z','yaw','pitch'])assert(Math.abs(here[k]-stop[k])<1e-4,'Visit '+k);
    // This preset looks along -Z. Wait for the entrance zoom and check that
    // the outer figures fit inside the horizontal field, even in portrait.
    await page.waitForFunction(()=>{
      const {x,y,z,pitch,fov}=__pureLand.view404(),slope=Math.tan(fov*Math.PI/360)*innerWidth/innerHeight;
      return __pureLand.holy.every(h=>{
        const depth=(z-h.z)*Math.cos(pitch)+(h.y-y)*Math.sin(pitch);
        return Math.abs(h.x-x)+h.H*.5<depth*slope;
      });
    });
  }
  async function chart(){
    await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
    const r=await page.evaluate(()=>{
      const node=id=>document.getElementById(id+'404'),map=node('map'),box=map.getBoundingClientRect();
      const hit=document.elementFromPoint(box.x+box.width/2,box.y+box.height/2);
      const read=id=>node(id).transform.baseVal.consolidate().matrix;
      const m=read('chart'),l=node('lotusPin').transform.baseVal.getItem(0).matrix;
      const {x,z,yaw}=__pureLand.view404(),s=__pureLand.sanctuarySite404,c=Math.cos(yaw),n=Math.sin(yaw);
      const dx=s.x-x,dz=s.z-z,u=c*dx-n*dz,v=n*dx+c*dz,zoom=read('mapZoom').a;
      const side=174/zoom-22,ahead=160/zoom-22,behind=98/zoom-22;
      const k=1/Math.max(1,Math.abs(u)/side,-v/ahead,v/behind);
      const overlaps=[...document.querySelectorAll('#acts button,#pray button,#action404 button,#hud button,#joy,#tip,#h-interact')].filter(el=>{
        const c=getComputedStyle(el),b=el.getBoundingClientRect();
        return b.width&&b.height&&c.visibility!=='hidden'&&+c.opacity>.1&&
          Math.min(box.right,b.right)>Math.max(box.left,b.left)&&Math.min(box.bottom,b.bottom)>Math.max(box.top,b.top);
      }).map(el=>el.id);
      return {error:Math.max(...[m.a-c,m.b-n,m.e+c*x-n*z,m.f+n*x+c*z,l.e-k*u,l.f-k*v].map(Math.abs)),
        corner:box.left>innerWidth/2&&box.bottom>innerHeight/2&&box.right<=innerWidth&&box.bottom<=innerHeight,
        pass:getComputedStyle(map).pointerEvents==='none'&&!!hit&&!map.contains(hit),overlaps};
    });
    assert(r.corner&&r.pass&&r.error<.001,JSON.stringify(r));
    if(r.overlaps.length)errors.push('Map overlaps '+r.overlaps.join(','));
  }
  try{
    // Two old choices, one on each platform. Neither may influence the installed figures.
    await page.addInitScript(value=>{if(location.href!=='about:blank')localStorage.setItem('pureland.triad.v2',value);},touch?'jade':'golden');
    const entry=href+(touch?'?quality=eco&rt=off':'?quality=high&rt=on');
    await page.goto(entry);
    await page.waitForFunction(()=>window.__pureLand&&__RT.renderer.info.render.frame>0,null,{timeout:60000});
    assert(!await visible());assert(!((await state()).started));
    assert.equal(await page.locator('#btnNf,#pray .n').count(),0);
    assert.equal(await page.getByRole('button',{name:'念佛',exact:true,includeHidden:true}).count(),0);
    await open('#guide404');
    assert.equal(await page.evaluate(()=>localStorage.getItem('pureland.triad.v2')),touch?'jade':'golden');
    await onlyPainted();
    await click('#dismiss404');
    await visit('#triadIntro405');await chart();
    await onlyPainted();
    const n=await page.evaluate(()=>__pureLand.S6.count);
    const recite=async()=>{
      await page.keyboard.press('e');await click('[data-action="recite"]');
    };
    await recite();assert.equal(await page.evaluate(()=>__pureLand.S6.count),n+1);
    await page.keyboard.press('h');assert(!await visible());await page.keyboard.press('h');await ready();
    await page.evaluate(()=>{
      const {visits402,roam}=__pureLand;
      visits402.travel(roam.stops.find(d=>d.key==='shaftCrown'));
    });
    await page.waitForFunction(()=>Math.abs(__pureLand.view404().yaw)>1&&__pureLand.roam.ready());
    await chart();
    if(touch){
      // Check the shaft prompt next to the chart, then finish the ten
      // recitations through the world menu to reveal the extra control.
      await page.evaluate(()=>__pureLand.visits402.travel(__pureLand.roam.stops.find(d=>d.key==='goldShaft')));
      await page.waitForSelector('#h-interact');await chart();
      await page.evaluate(()=>__pureLand.visits402.travel(__pureLand.roam.stops.find(d=>d.key==='thrones')));
      await ready();
      for(let i=1;i<10;i++){
        await page.waitForFunction(()=>performance.now()-__pureLand.S6.last>455);
        await recite();
      }
      await page.waitForSelector('#btnPg');await chart();
    }
    await open('#tuneButton404');
    const before=await page.evaluate(()=>__pureLand.S6.count);
    await page.keyboard.press('e');assert.equal(await page.evaluate(()=>__pureLand.S6.count),before);
    await click('#dismiss404');await ready();
    await page.evaluate(()=>__pureLand.visits402.travel(__pureLand.roam.stops.find(d=>d.key==='shaftDepth')));
    await visit('#triadButton405');await chart();
    await onlyPainted();
    // A full launch through a bookmark must also land here without a modal.
    await page.goto('about:blank');
    if(touch)await page.addInitScript(()=>Object.defineProperty(window,'DecompressionStream',{value:undefined}));
    await page.goto(entry+'#view=statues');
    await page.waitForFunction(()=>window.__pureLand&&__RT.renderer.info.render.frame>0,null,{timeout:60000});
    await page.waitForSelector('#arrival404',{state:'hidden'});
    await visit();await onlyPainted();await chart();
    assert.equal(await page.evaluate(()=>__RT.renderer.getContext().getError()),0);
    assert.deepEqual([...new Set(errors)],[]);
    console.log(touch?'320px touch':'desktop','painted triad only, legacy saves, direct visits, bookmark, map, H and E passed');
  }finally{await page.close();}
}
(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist']});
  try{for(const touch of [false,true])await check(browser,touch);}
  finally{await browser.close();}
})().catch(e=>{console.error(e.stack.slice(0,1600));process.exitCode=1;});
