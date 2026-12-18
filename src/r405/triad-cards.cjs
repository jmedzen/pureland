// Capture both selector thumbnails through exactly the same in-game lens.
// Rebuild index.html first, run this script, and embed once more.
'use strict';
const {chromium}=require('playwright-core');
const fs=require('node:fs'), path=require('node:path'), {pathToFileURL}=require('node:url');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist']});
  try{
    for(const id of ['golden','jade']){
      const page=await browser.newPage({viewport:{width:1600,height:690}});
      const errors=[];
      page.on('pageerror',e=>errors.push(e.message));
      page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,130));});
      await page.addInitScript(()=>{
        let seed=405;
        Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
        const raf=requestAnimationFrame;
        window.requestAnimationFrame=fn=>fn.name==='tick'?(window.draw=fn,1):raf(fn);
        performance.now=()=>0;
      });
      await page.goto(pathToFileURL(path.resolve(__dirname,'../../index.html')).href+'?quality=high&rt=on#view=statues');
      await page.waitForFunction(()=>window.__pureLand&&window.draw,null,{timeout:30000});
      const card=await page.evaluate(id=>{
        document.getElementById('settings404').classList.add('preview404');
        __pureLand.statues404.select(id,false);
        for(let k=1;k<=21;k++)draw(k*1000/30);
        const r=__RT.renderer,g=r.getContext();
        if(g.getError()||g.isContextLost())throw Error(id);
        const c=document.createElement('canvas');c.width=744;c.height=322;
        const a=c.getContext('2d',{alpha:false});
        a.imageSmoothingQuality='high';a.drawImage(r.domElement,0,0,c.width,c.height);
        return c.toDataURL('image/webp',.921);
      },id);
      assert.deepEqual(errors,[]);
      assert.match(card,/^data:image\/webp;base64,/);
      const data=Buffer.from(card.split(',')[1],'base64');
      assert(data.length>5000);
      fs.writeFileSync(path.resolve(__dirname,id==='golden'?'../r404/triad.webp':'jade.webp'),data);
      await page.close();
    }
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
