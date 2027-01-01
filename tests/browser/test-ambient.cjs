// NODE_PATH=... node tests/browser/test-ambient.cjs [index.html or URL] [optional capture folder]
// Exercise entry through the ordinary gate with no URL fragment or sky guide.
// Step the real sky clock between snapshots. This is a pixel test, not a timer.
'use strict';
const assert=require('node:assert/strict'),{chromium}=require('playwright-core');
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const file=process.argv[2]||path.resolve(__dirname,'../../index.html');
const capture=process.argv[3];
if(capture)fs.mkdirSync(capture,{recursive:true});
async function run(browser,mode){
  const quiet=mode==='quiet',touch=mode==='touch';
  const page=await browser.newPage({viewport:touch?{width:390,height:844}:{width:1160,height:720},
    isMobile:touch,hasTouch:touch,deviceScaleFactor:1,reducedMotion:quiet?'reduce':'no-preference'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message.slice(0,720)));
  page.on('console',m=>{
    if(m.type()==='error'||/GL_INVALID|context lost/i.test(m.text()))errors.push(m.text().slice(0,720));
  });
  try{
    await page.addInitScript(()=>{
      let time=0,seed=55;
      Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
      const raf=requestAnimationFrame;
      performance.now=()=>time;
      window.requestAnimationFrame=fn=>fn.name==='tick'?(window.draw=fn,1):raf(fn);
      window.advance=(n=1)=>{while(n--){time+=1000/22;window.draw(time);}};
    });
    const url=/^https?:/.test(file)?new URL(file):pathToFileURL(path.resolve(file));
    url.hash='';
    url.searchParams.set('quality',touch?'eco':'high');url.searchParams.set('rt',touch?'off':'on');
    await page.goto(url.href,{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>window.__pureLand&&window.draw,null,{timeout:60000});
    const intro=await page.evaluate(()=>{
      advance(2);
      const s=__pureLand.skyCourt405;
      return [__pureLand.view404().started,s.flow.active];
    });
    assert.deepEqual(intro,[false,-1]);
    await page.waitForSelector('#arrival404',{state:'hidden'});
    const entry=page.locator('#roam404');
    if(touch)await entry.tap();else await entry.click();
    const east=await page.evaluate(save=>{
      advance(4);
      const p=__pureLand,s=p.skyCourt405,{flow,decks}=s,update=s.update;
      const id=decks.findIndex(d=>d.x>130&&d.z<0),d=decks[id];
      if(!p.roam.ready()||!d)throw Error('Gate or eastern court missing');
      const base=flow.uniforms.uSkyTime405.value;
      let time=base,target=base,camera;
      // Never seek directly across a reservation or a 19.2 second wrap.
      s.update=(t,dt,eye)=>{
        camera=eye;
        while(time+.061<target)update(time+=.06,.06,eye);
        update(target,target-time,eye);time=target;
      };
      const canvas=document.createElement('canvas');
      canvas.width=64;canvas.height=32;
      const ctx=canvas.getContext('2d',{willReadFrequently:true});
      // Only move the eye to a clear patch of the public road. This stop
      // has no skyCourt or skyAge, so it cannot trigger a manifestation.
      p.visits402.travel({x:144,z:-16,yaw:Math.atan2(144-d.x,-16-d.z),pitch:.471,key:'walk',
        sel:'terrace',name:'',desc:''});
      window.sampleSky=(at,stop)=>{
        if(stop)p.visits402.travel(p.roam.stops.find(q=>q.key===stop));
        // When recording, also feed the temporal reflection history during
        // the full withdrawal so the last visible roof cannot ghost ahead.
        if(save&&at<=8.61)while(target+.048<base+at){target+=1/22;advance();}
        target=base+at;advance(3);
        const gl=__RT.renderer.getContext();
        if(gl.isContextLost()||gl.getError())throw Error('WebGL context or draw error');
        const src=__RT.renderer.domElement;
        const point=d.sight.center.clone().set(d.x,d.y-1,d.z);
        const left=point.clone().setX(d.x-4.6).project(camera);
        const pos=point.project(camera);
        const w=src.width,h=src.height,r=Math.abs(pos.x-left.x)*w*.5;
        ctx.drawImage(src,(pos.x+1)*w*.5-r,(1-pos.y)*h*.5-.5*r,2*r,r,0,0,64,32);
        const pixels=ctx.getImageData(0,0,64,32).data;
        let occupied=0;
        for(let i=0;i<pixels.length;i+=4)if(pixels[i]>102||pixels[i+1]>179)occupied++;
        const visible=s.batches.flatMap(b=>b.sites).filter(q=>q.court===id&&q.tier>=0).length;
        return {id:flow.active,guided:flow.guided,motion:flow.uniforms.uSkyMotion405.value,
          occupied:occupied/2048,formed:d.formed,visible,quiet:d.chorus.filter(it=>it.skyQuiet).length,
          png:save?src.toDataURL().split(',')[1]:null};
      };
      return id;
    },!!capture);
    const sample=async(name,t,stop)=>{
      const {png,...v}=await page.evaluate(([t,stop])=>sampleSky(t,stop),[t,stop]);
      if(capture)fs.writeFileSync(path.join(capture,mode+'-'+name+'.png'),Buffer.from(png,'base64'));
      return v;
    };
    const start=await sample('full',.6);
    const retreat=await sample('retreat',3.29);
    const sky=await sample('clear',5.81);
    const light=await sample('light',8.61);
    const seat=await sample('seat',10.61);
    const tower=await sample('tower',11.71);
    const music=await sample('instruments',13.97);
    const end=await sample('whole',15.42);
    assert.ok(start.visible>0&&end.visible>0);
    const frames=[start,retreat,sky,light,seat,tower,music,end];
    const fill=frames.map(v=>Math.round(v.occupied*100));
    assert.ok(start.occupied>.25&&end.occupied>.25,'platform lost in the ordinary view '+fill);
    for(const v of frames)assert.ok(!v.guided&&v.motion===(quiet?0:1));
    if(quiet){
      for(const v of frames)assert.ok(v.id<0&&v.formed===10&&v.visible>0&&v.quiet===0&&v.occupied>.25);
    }else{
      for(const v of frames.slice(1,-1))assert.equal(v.id,east);
      assert.ok(retreat.formed>5&&retreat.formed<8);
      for(const v of [sky,light])assert.ok(v.visible===0&&v.quiet>0);
      assert.ok(sky.occupied<.18*start.occupied,'lingering shape in the sky '+fill);
      assert.ok(seat.visible>0&&seat.formed<tower.formed&&tower.formed<music.formed);
      assert.equal(end.formed,10);assert.equal(end.quiet,0);
    }
    const next=await sample('next',20.85);
    if(quiet)assert.equal(next.id,-1);else assert.ok(next.id>=0&&next.id!==east);
    const rise=await sample('guide',21,'lightRise');
    assert.equal(rise.guided,!quiet);
    for(const [t,stop] of [[21.4,'skyMusic'],[22,'skyInner']]){
      const v=await sample(stop,t,stop);
      assert.equal(v.id,-1);assert.equal(v.formed,10);assert.equal(v.quiet,0);
    }
    assert.deepEqual(errors,[]);
    console.log(mode,'entry, ambient rise, road pixel coverage %',fill.join(' / '),'and guided approach OK');
  }finally{
    if(errors.length)console.error(errors.slice(0,2));
    await page.close();
  }
}
(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true,
    args:['--enable-gpu','--ignore-gpu-blocklist','--mute-audio']});
  try{
    for(const mode of ['desktop','touch','quiet'])await run(browser,mode);
  }finally{await browser.close();}
})().catch(e=>{console.error(e.stack?.slice(0,1300));process.exitCode=1;});
