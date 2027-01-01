// node tests/browser/test-world.cjs [index.html or hosted URL]
// Use real Three/WebGL, the in-game clock and the actual inputs on each platform.
'use strict';
const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),path=require('node:path');
const file=process.argv[2]||path.resolve(__dirname,'../../index.html');
const source=/^https?:/.test(file)?file:pathToFileURL(path.resolve(file)).href;
async function run(browser,width,height,touch,quiet){
  const page=await browser.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch,deviceScaleFactor:1,
    reducedMotion:quiet?'reduce':'no-preference'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message.slice(0,300)));
  page.on('console',m=>{if(m.type()==='error'||/GL_INVALID|context lost/i.test(m.text()))errors.push(m.text().slice(0,300));});
  try{
    await page.addInitScript(()=>{
      let time=0,seed=55;
      Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
      const raf=requestAnimationFrame;
      performance.now=()=>time;
      window.requestAnimationFrame=fn=>fn.name==='tick'?(window.draw=fn,1):raf(fn);
      window.advance=(n=1)=>{while(n--){time+=1000/22;window.draw(time);}};
    });
    const url=new URL(source);
    url.searchParams.set('quality',touch?'eco':'high');url.searchParams.set('rt',touch?'off':'on');
    url.hash='view=treeMirror';
    await page.goto(url.href,{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>window.__pureLand?.roam.ready()&&window.draw,null,{timeout:60000});
    const step=(n=1,stop)=>page.evaluate(([n,stop])=>{
      const p=window.__pureLand,g=p.treeMirror405,s=p.skyCourt405;
      if(stop){
        const d=p.roam.stops.find(d=>d.key===stop);
        if(!d)throw Error('Unknown stop '+stop);
        p.visits402.travel(d);
      }
      advance(n);
      const gl=__RT.renderer.getContext();
      if(gl.isContextLost()||gl.getError())throw Error('WebGL error');
      const active=document.querySelector('#compass405 button[aria-pressed=true]');
      const tower=s.decks[s.viewpoints()[0].skyCourt];
      return {...g.state,visible:g.visible,hit:p.view404().target,version:p.version,
        label:active?.textContent,chosen:document.getElementById('bearingName405').textContent,
        room:p.poolGallery404.level.value,age:tower.age,reveal:s.flow.uniforms.uManifest405.value.w,
        moving:s.flow.uniforms.uSkyMotion405.value,count:__ground.material.uniforms.uWellCount405.value,
        notes:tower.chorus.map(it=>it.pulse),terraces:s.decks.length};
    },[n,stop]);
    const press=target=>touch?target.tap():target.click();
    const interact=async action=>{
      if(touch)await press(page.locator('#h-interact'));else await page.keyboard.press('e');
      await press(page.locator('[data-action="'+action+'"]'));
    };
    const buttons=page.locator('#compass405 button');
    const home=await step(54);
    assert.equal(home.version,Number(require('node:fs').readFileSync(path.join(__dirname,'../../src/release.txt'),'utf8')));
    assert.equal(home.terraces,touch?4:6);
    assert.deepEqual([home.site[0],home.site[2]],[192,-96]);
    assert.ok(home.opened&&home.visible&&home.phase===1&&home.power>.8);
    assert.equal(await buttons.count(),10);
    const names=new Set();
    for(const i of [1,2,3,4,5,6,7,8,9,0]){
      const b=buttons.nth(i),rect=await b.boundingBox();
      assert.ok(rect&&rect.x>=0&&rect.x+rect.width<=width+.5&&rect.y>=0&&rect.y+rect.height<=height+.5);
      await press(b);
      const s=await step(i===1?31:2);
      assert.equal(s.direction,i);assert.equal(s.label,s.chosen);names.add(s.label);
      assert.ok(s.visible&&s.opened);
    }
    assert.equal(names.size,10);
    await press(page.locator('#endWish405'));
    const closed=await step(22);assert.ok(!closed.visible&&!closed.opened&&!closed.site);
    if(!touch){
      assert.equal(closed.hit,'tree');
      await interact('seeTree');assert.ok((await step(48)).visible);
      for(const [action,i] of [['lastWorld',9],['nextWorld',0],['nextWorld',1]]){
        await interact(action);assert.equal((await step(6)).direction,i,action);
      }
      await page.keyboard.press('Escape');assert.ok(!(await step(24)).visible);
      for(const [z,y,pitch] of [[-74,.82,.15],[-86,.82,.72],[-88,6,.165],[-92,.82,.812],[-93,.82,.12]]){
        await page.evaluate(({z,y,pitch})=>{
          const p=__pureLand;p.visits402.travel({...p.roam.stops[0],x:192,z,y,pitch,yaw:0,key:'guide'});
        },{z,y,pitch});
        assert.equal((await step(13)).hit,'tree');
        await interact('seeTree');
        const near=await step(47);
        assert.ok(near.visible&&near.power>.8,'angle at z='+z);
      }
    }else{
      await interact('seeTree');assert.ok((await step(48)).visible);
    }
    const ground=await step(4,'skyWell');
    assert.ok(!ground.opened&&ground.count>0&&ground.count<=4);
    const start=await step(1,'lightRise');
    assert.equal(start.reveal,quiet?0:1);assert.equal(start.moving,quiet?0:1);
    let last=start,playing=false;
    for(let i=0;i<60&&last.age<10.5;i++){
      last=await step(5);
      if(last.notes.some(n=>n>.25)&&last.age>8.5)playing=true;
      if(!quiet&&last.age<8.9)assert.equal(last.reveal,1);
    }
    assert.ok(last.age>10&&last.reveal===0);if(!quiet)assert.ok(playing);
    assert.equal((await step(9,'skyInner')).count,0);
    await step(6,'skyMusic');
    for(const [key,level] of [['galleryInlay',0],['galleryLamp',1],['balcony',2],['tree',-1]]){
      assert.equal((await step(7,key)).room,touch?-1:level,key);
      if(!touch&&level===0){
        await page.evaluate(()=>{
          const p=__pureLand,here=p.roam.stops.find(d=>d.key==='galleryInlay');
          p.visits402.travel({...here,pitch:1.43});
        });
        assert.equal((await step(8)).room,-1,'no mirror pass looking straight up');
        assert.equal((await step(8,key)).room,0,'mirror returns on looking down');
      }
    }
    assert.deepEqual(errors,[]);
    console.log(width+'x'+height,quiet?'reduced motion':'motion','tree, ground, sky, music and three floors OK');
  }finally{
    if(errors.length)console.error(errors.slice(0,3));
    await page.close();
  }
}
(async()=>{
  const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist','--mute-audio']});
  try{
    await run(b,1350,850,false,false);
    await run(b,390,844,true,false);
    await run(b,844,390,true,true);
  }finally{await b.close();}
})().catch(e=>{console.error(e.stack?.slice(0,1300));process.exitCode=1;});
