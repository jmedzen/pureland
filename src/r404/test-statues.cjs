// NODE_PATH=/path/to/node_modules node src/r404/test-statues.cjs [draft.html]
// The additional choices exist only in these fresh browser contexts.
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
  async function open(id){
    await click(id);await click('#statuePage404');
    assert(!await visible(),'A dialog must hide the map');
    assert(await page.isVisible('#statueOptions404'));
    assert.equal(await page.getAttribute('#statuePage404','aria-pressed'),'true');
    assert.equal(await page.locator('#statueList404 :checked').count(),1);
  }
  async function visit(){
    await click('#seeTriad404');await ready();
    const here=await state(),stop=await page.evaluate(()=>__pureLand.roam.stops.find(s=>s.key==='thrones'));
    assert(here.started&&!await page.isVisible('#settings404'));
    for(const k of ['x','z','yaw','pitch'])assert(Math.abs(here[k]-stop[k])<1e-4,'Visit '+k);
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
    await page.goto(href+'?quality=eco&rt=off');
    await page.waitForFunction(()=>window.__pureLand&&__RT.renderer.info.render.frame>0,null,{timeout:60000});
    assert(!await visible());assert(!((await state()).started));
    assert.equal(await page.locator('#btnNf,#pray .n').count(),0);
    assert.equal(await page.getByRole('button',{name:'念佛',exact:true,includeHidden:true}).count(),0);
    await open('#guide404');
    const cards=page.locator('#statueList404 input');
    assert.equal(await cards.count(),3);assert.equal(await cards.first().inputValue(),'painted');
    assert.equal(await page.evaluate(()=>__pureLand.statues404.selected),'painted');
    await page.waitForFunction(()=>document.querySelector('#statueList404 img')?.naturalWidth>0);
    await click('#statueList404 label:nth-child(3) img');
    assert.equal(await page.evaluate(()=>__pureLand.statues404.selected),'jade');
    await visit();await chart();
    await click('#triadButton405');
    await click('#statueList404 label:nth-child(2) img');
    await click('#dismiss404');await ready();
    assert.equal(await page.evaluate(()=>__pureLand.statues404.selected),'golden');
    const n=await page.evaluate(()=>__pureLand.S6.count);
    const recite=async()=>{
      await page.keyboard.press('e');await click('[data-action="recite"]');
    };
    await recite();assert.equal(await page.evaluate(()=>__pureLand.S6.count),n+1);
    await page.keyboard.press('h');assert(!await visible());await page.keyboard.press('h');await ready();
    await page.evaluate(()=>{
      const {statues404:s,holy,visits402,roam}=__pureLand;
      visits402.travel(roam.stops.find(d=>d.key==='shaftCrown'));
      const preview=s.choices[0].preview;
      const original=holy.map(({key,body,halo})=>({key,body,halo}));
      s.register('qa-clone','測試三尊',preview,()=>Object.fromEntries(original.map(({key,body,halo})=>
        [key,{body:body.clone(),halo:halo.clone()}])));
      s.register('qa-bad','缺少背光',preview,()=>({}));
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
    const view=await state();
    for(const id of ['qa-clone','qa-bad','golden','qa-clone','golden']){
      await click('#statueList404 input[value="'+id+'"]');
      const expected=id==='qa-bad'?'qa-clone':id;
      assert.equal(await page.evaluate(()=>__pureLand.statues404.selected),expected);
      assert.equal(await page.inputValue('#statueList404 :checked'),expected);
      assert.equal(await page.evaluate(()=>localStorage.getItem('pureland.triad.v2')),expected);
      if(id==='qa-bad')assert.match(await page.textContent('#statueNote404'),/保留/);
    }
    const after=await state();
    for(const k of ['x','z','yaw'])assert.equal(view[k],after[k],'Picking a set moved '+k);
    await visit();await chart();
    assert.equal(await page.evaluate(()=>__RT.renderer.getContext().getError()),0);
    assert.deepEqual([...new Set(errors)],[]);
    console.log(touch?'320px touch':'desktop','statue picker, visits, map, H and E passed');
    // Coming back to the supplied figures decodes their colour maps again.
    await open('#tuneButton404');
    await click('#statueList404 input[value="painted"]');
    await page.waitForFunction(()=>__pureLand.statues404.selected==='painted');
    assert.deepEqual([...new Set(errors)],[]);
  }finally{await page.close();}
}
(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist']});
  try{for(const touch of [false,true])await check(browser,touch);}
  finally{await browser.close();}
})().catch(e=>{console.error(e.stack.slice(0,1600));process.exitCode=1;});
