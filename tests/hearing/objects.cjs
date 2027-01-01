// Inspect the original raycaster at authored camera stops. Only camera placement
// uses the game API. Every interaction goes through a physical E or a click.
'use strict';
const {chromium}=require('playwright-core'),{fixture}=require('./harness.cjs');
const {resolve}=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const out=process.env.PROOF;
(async()=>{
  const b=await chromium.launch({channel:process.env.BROWSER||'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist']});
  try{
    const p=await b.newPage({viewport:{width:1090,height:700},deviceScaleFactor:1});
    p.setDefaultTimeout(6500);
    const log=await fixture(p,'?lite=1');
    const wait=ms=>p.waitForTimeout(ms),press=()=>p.keyboard.press('e'),choose=id=>p.click('[data-action="'+id+'"]');
    const snap=()=>p.evaluate(()=>__pureLand.hearing523.snapshot()),ui=async()=>(await snap()).interaction;
    const state=()=>p.evaluate(()=>{const t=__pureLand.roam.touch.state;return {type:t.type,count:t.count,at:t.at};});
    const mirror=()=>p.evaluate(()=>__pureLand.treeMirror405.state);
    const shot=async name=>{
      if(!out)return;
      fs.mkdirSync(out,{recursive:true});
      await p.screenshot({path:resolve(out,name+'.jpg'),quality:92});
    };
    async function aim(type){
      const point=await p.evaluate(type=>{
        // Pick a stable point inside a visible region, preferring the centre.
        const at=(x,y)=>__pureLand.roam.touch.query(x*2/innerWidth-1,1-y*2/innerHeight)?.type||'empty';
        const X=innerWidth/2,Y=innerHeight/2;
        for(let r=0;r<23;r++)for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){
          if(Math.max(Math.abs(i),Math.abs(j))!==r)continue;
          const x=X+i*X/23,y=Y+j*Y/23;
          if(y>2*Y-82||y<70||at(x,y)!==type)continue;
          const margin=type==='bird520'?19:2;
          if([[margin,0],[-margin,0],[0,margin],[0,-margin]].some(([u,v])=>at(x+u,y+v)!==type))continue;
          return [x,y];
        }
        return null;
      },type);
      assert.ok(point,'No visible point on '+type);
      await p.mouse.move(...point);await wait(180);
      return point;
    }
    async function menu(name){
      await press();
      const info=await ui();
      assert.equal(info.page,name,JSON.stringify(info));
      return info.choices;
    }
    async function move(key){
      await p.evaluate(k=>{
        const g=window.__pureLand,d=g.roam.directory.find(row=>row.key===k);
        if(!d)throw Error('Missing stop '+k);
        g.visits402.travel(d,'cut');
      },key);
      await wait(460);
    }
    await wait(260);
    for(const type of ['hearGuest','hearMount']){
      await aim(type);assert.equal((await ui()).lastTarget,type);
      const prev=(await ui()).actions;
      await press();assert.equal((await ui()).lastEvent,type);
      assert.equal((await ui()).actions,prev+1);assert.ok(!(await ui()).open);
      // Wait until the bow returns the camera to its standing angle.
      await wait(type==='hearGuest'?2180:465);
    }
    assert.equal((await snap()).view,'mount');
    await menu('root');await choose('views');await choose('view-court');await wait(720);
    await aim('empty');await menu('root');await choose('wishes');await wait(460);
    const wishes=await p.evaluate(()=>__pureLand.wish442.items.map(w=>'wish-'+w.key));
    assert.deepEqual((await ui()).choices,wishes);assert.equal(wishes.length,13);
    assert.ok(await p.evaluate(()=>__pureLand.wish442.open&&!document.querySelector('#mind442,#mindBtn442,#sitBtn520,#sitBar520')));
    await shot('wishes');await choose('wish-scatter');
    assert.ok(!await p.evaluate(()=>__pureLand.wish442.open));
    await p.waitForFunction(()=>__pureLand.scatter442.levels.length>0);
    await wait(260);await menu('root');await choose('wishes');await choose('wish-sit520');
    await p.waitForFunction(()=>__pureLand.hearing523.snapshot().interaction.meditating);
    await p.waitForFunction(()=>document.querySelector('#h-phase').textContent===__pureLand.immersion520.sit.phase);
    await wait(270);await shot('meditation');await menu('meditate');
    const before=await p.evaluate(()=>__pureLand.immersion520.sit.chant);
    await choose('chant');assert.equal(await p.evaluate(()=>__pureLand.immersion520.sit.chant),!before);
    await menu('meditate');await choose('stand');assert.equal((await ui()).meditating,false);
    console.log('court',JSON.stringify({guest:true,mount:true,wishes:wishes.length,scatter:true,meditate:true,chant:true}));
    await move('tree');await aim('tree');await menu('tree');await wait(450);await shot('tree-menu');
    await choose('hearTree');assert.equal((await state()).type,'tree');
    await wait(350);await aim('tree');await menu('tree');await choose('seeTree');
    await wait(680);const initial=await mirror();assert.ok(initial.opened);
    await menu('mirror');await choose('nextWorld');
    assert.equal((await mirror()).direction,(initial.direction+1)%10);
    await menu('mirror');await choose('lastWorld');assert.equal((await mirror()).direction,initial.direction);
    await menu('mirror');await choose('closeWorld');assert.ok(!(await mirror()).opened);
    const types=[];
    for(const [key,type] of [
      ['spring','ruyi'],['waterPulse','water'],['pearl','chime'],['harp','harp'],
      ['skyBell','skyBell'],['window','window'],['mani','mani'],['shoreLamp','lamp'],
      ['lotusLight','lotus'],['softness','silken'],['goldShaft','shaft'],['listen','listening'],
      ['tile','bell'],['tenLands','realm'],['mindPalm','bird520']
    ]){
      await move(key);
      if(type==='realm')await p.waitForFunction(()=>__pureLand.roam.touch.query()?.type==='realm',null,{timeout:12000});
      if(type==='bird520'){
        // Leave the camera still while a bird descends and the tiny land opens.
        await p.waitForFunction(()=>__pureLand.palm445.active&&__pureLand.immersion520.bird.state==='perch',null,{timeout:44000});
      }
      await aim(type);
      const current=await ui();assert.equal(current.lastTarget,type,key+' prompt');
      const prev=await state();await press();await wait(185);
      const after=await state();
      assert.equal(after.count,prev.count+1,key+' must strike once');
      assert.equal(after.type,type,key);assert.ok(!(await ui()).open);
      types.push(type);
    }
    const [x,y]=await aim('palmLand');
    const terrain=await p.evaluate(([x,y])=>{
      const place=__pureLand.roam.touch.query(x*2/innerWidth-1,1-y*2/innerHeight).place;
      return [place.name,place.d.x,place.d.z];
    },[x,y]);
    const here=await snap();assert.equal(here.interaction.prompt,'前往'+terrain[0]);
    await press();await wait(235);const portal=await snap();
    assert.equal(portal.interaction.lastEvent,'palmLand');
    assert.equal(portal.interaction.actions,here.interaction.actions+1);
    // No intermediate cut through the lecture seats while the portal dissolves.
    assert.ok(Math.hypot(here.position[0]-portal.position[0],here.position[2]-portal.position[2])<.4);
    await wait(980);const there=(await snap()).position;
    assert.ok(Math.hypot(terrain[1]-there[0],terrain[2]-there[2])<.4);
    console.log('objects',JSON.stringify({tree:true,mirror:true,direct:types,palm:terrain[0],errors:log.errors,external:log.external}));
    assert.deepEqual(log,{errors:[],external:[]});
  }finally{await b.close();}
})().catch(e=>{console.error(e.stack);process.exitCode=1;});
