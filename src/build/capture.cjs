// NODE_PATH=/path/to/node_modules node src/build/capture.cjs output-dir [keys]
// Without an output directory, use screenshots/captures.
// Add --webp after the keys for compact, full-resolution release stills.
// Use berylLight,berylLight_1,...,berylLight_6 to compare the seven motifs.
// Render the real local game canvas. Stable simulation steps give each lens
// time to settle and ensure the moving procession follows its recorded pose.
'use strict';
const {chromium}=require('playwright-core'),fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../..');
const output=path.resolve(process.argv[2]||path.join(root,'screenshots','captures'));
const webp=process.argv.includes('--webp');
const keys=(process.argv[3]||[
  'goldShaft,shaftDepth,shaftCrown,shaftArch,shaftPanel,shaftJewel,berylLight,beryl,panorama,approach,precinct,goldWalk,thrones,guanyinBase,shizhiBase',
  'songGuanyin,songQuarter,songFace,songSide,songHand,songLotus,maitreya,maitreyaFace,maitreyaSide,maitreyaHands,lotusThrone',
  'flowerCanopy,heavenlyCrown,florets,flowerWeave,flowerBanners,streamers,standards,rainFlowers',
  'gallery,ensemble,galleryLamp,galleryInlay,galleryStairs,balcony,skyWell,lightRise,lights,skyInner,skyMusic,skyBell,skyWalk,shoreLamp,lotusLight,padmaPair,treeMirror,rails,finial,channels,spring,waterPulse,jewelBird,lotus,ponds,plan',
  'listen,wenshu,puxian,puxianFace,wenshuFace,sanctum,bridge,tree,branch,crystal,crown,fruitLight,tenLands,avenue,rotunda,loggia,upper,petal,harp',
  'child,childFront,face,mani,hands,shrine,tile',
  'padmaBlue,padmaBlueFace,padmaBlueQuarter,padmaBlueSide,padmaBlueBack,padma,padmaFace,padmaQuarter,padmaSide,padmaBack',
  'pilgrim,tiara,posture,contemplation,offering,homage'
].join(',')).split(',');
fs.mkdirSync(output,{recursive:true});
if(!webp)fs.mkdirSync(path.join(output,'thumbs'),{recursive:true});
(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist']});
  try{
    const page=await browser.newPage({viewport:{width:1500,height:938},deviceScaleFactor:1});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message.slice(0,200)));
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,200));});
    await page.addInitScript(()=>{
      let seed=404,time=0;
      Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
      const raf=requestAnimationFrame;
      performance.now=()=>time;
      window.requestAnimationFrame=fn=>fn.name==='tick'?(window.draw=fn,1):raf(fn);
      window.advance=(n=1)=>{while(n--){time+=1000/30;window.draw(time);}};
    });
    await page.goto(pathToFileURL(path.join(root,'index.html')).href+'?quality=high&rt=on#view=tree');
    await page.waitForFunction(()=>window.__pureLand&&window.draw,null,{timeout:60000});
    const directory=await page.evaluate(()=>{
      document.body.classList.add('silent404');
      const {roam,closeups403,visits402}=__pureLand;
      window.destinations=[...roam.stops,...closeups403,...visits402.destinations];
      advance(4);
      return destinations.map(d=>d.key);
    });
    assert.equal(new Set(directory).size,directory.length);
    for(const key of keys){
      const name=/^berylLight_[1-6]$/.test(key)?'berylLight':key;
      assert(directory.includes(name),'Missing camera '+name);
      const shot=await page.evaluate(([name,webp,key])=>{
        const {visits402,ceremony404:c,berylCycle519:b}=__pureLand;
        // A tour can take longer than one full colour cycle. Use the
        // requested phase even if other views precede this one.
        b.at(name==='berylLight'?Number(key.split('_')[1]||0)*b.STEP:null);
        const d=destinations.find(x=>x.key===name);
        visits402.travel(d);
        if(name==='homage'){
          advance(3);c.action();advance(2);c.bypass();advance(3);
          c.action(0);c.state.age=2.63;
        }
        const settle={lotusLight:255,homage:5,lightRise:237,skyWell:34,skyInner:88,treeMirror:113,fruitLight:153,tenLands:169,shaftArch:32,shaftPanel:25,shaftJewel:36,listen:175,sanctum:335};
        advance(settle[name]??(d.lens||name==='tiara'||name==='contemplation'?23:13));
        const r=__RT.renderer,g=r.getContext();
        const v=__pureLand.view404();
        if(!v.started||v.locked||g.getError()||g.isContextLost())throw Error('Invalid render at '+name);
        if(webp)return [r.domElement.toDataURL('image/webp',.91),r.domElement.width,r.domElement.height];
        // Make light thumbnails at the source. Opening the catalogue
        // should not decode hundreds of MB of offscreen full-size PNGs.
        const thumb=document.createElement('canvas');
        thumb.width=256;thumb.height=160;
        const ctx=thumb.getContext('2d',{alpha:false});
        ctx.imageSmoothingQuality='high';
        ctx.drawImage(r.domElement,0,0,thumb.width,thumb.height);
        return [r.domElement.toDataURL('image/png'),thumb.toDataURL('image/webp',.86)];
      },[name,webp,key]);
      assert.deepEqual(errors,[]);
      assert(shot[webp?0:1].startsWith('data:image/webp;'));
      const data=Buffer.from(shot[0].split(',')[1],'base64');
      assert(data.length>(webp?12000:48000),'Empty canvas '+key);
      if(webp){
        fs.writeFileSync(path.join(output,key+'.webp'),data);
        console.log(key,shot[1],shot[2],data.length);
        continue;
      }
      fs.writeFileSync(path.join(output,key+'.png'),data);
      fs.writeFileSync(path.join(output,'thumbs',key+'.webp'),Buffer.from(shot[1].split(',')[1],'base64'));
      console.log(key,data.readUInt32BE(16),data.readUInt32BE(20),data.length);
    }
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
