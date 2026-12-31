// Integration with the actual title, full scene and travel system. Hardware
// keys and touch drive actions. Only the walking start points are staged.
'use strict';
const {chromium}=require('playwright-core'),{fixture}=require('./harness.cjs');
const {join}=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const proof=process.env.PROOF,web=!!process.env.WEB,mobile=!!process.env.TOUCH;
(async()=>{
  const b=await chromium.launch({channel:process.env.BROWSER||'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist']});
  try{
    const viewport=mobile?{width:390,height:844}:{width:1280,height:800};
    const p=await b.newPage({viewport,hasTouch:mobile,isMobile:mobile,deviceScaleFactor:1,reducedMotion:'reduce'});
    await p.addInitScript(()=>localStorage.setItem('pureland.mouse.v1','drag'));
    p.setDefaultTimeout(11000);
    const seen=[],log=await fixture(p,'?lite=1',{web,seen,intro:true});
    const voices=()=>seen.filter(v=>v.includes('/voice-')).map(v=>v.split('/voice-')[1].split('.')[0]);
    const wait=n=>p.waitForTimeout(n),key=k=>p.keyboard.press(k);
    const click=q=>mobile?p.tap(q):p.click(q);
    const choose=id=>click('[data-action="'+id+'"]');
    const snap=()=>p.evaluate(()=>__pureLand.hearing523.snapshot());
    const phase=state=>p.waitForFunction(state=>__pureLand.hearing523.snapshot().state===state,state);
    const activate=()=>mobile?click('#h-interact'):key('e');
    const act=async id=>{await activate();await choose(id);};
    const shot=async name=>{
      if(!proof)return;
      fs.mkdirSync(proof,{recursive:true});
      await p.screenshot({path:join(proof,name+'.jpg'),quality:94});
    };
    const visit=async k=>{
      await p.evaluate(k=>{
        const g=window.__pureLand,d=g.roam.directory.find(d=>d.key===k);
        if(!d)throw Error('Unknown stop '+k);
        g.visits402.travel(d,'cut');
      },k);
      await wait(400);
    };
    assert.ok(await p.isVisible('#intro'));assert.ok(!await p.isVisible('#h-interact'));
    await wait(550);await shot('welcome');
    for(const id of ['roam404','enter','contemplate','listen523']){
      const rect=await p.locator('#'+id).boundingBox();
      assert.ok(rect&&rect.x>=0&&rect.y>0&&rect.y+rect.height<viewport.height&&rect.x+rect.width<=viewport.width,id);
    }
    await click('#listen523');
    await p.waitForFunction(()=>__pureLand.hearing523.snapshot().interaction.prompt==='文殊菩薩');
    await wait(1350);await shot('entrance');
    assert.deepEqual(voices(),[],'Neither voice is needed on entry');
    await act('salute');await wait(350);
    assert.deepEqual(voices(),[],'A greeting should not download narration');
    await act('enter');await phase('playing');
    assert.ok((await snap()).active);
    assert.deepEqual(voices(),web?['wenshu']:[]);
    await act('settings');await click('#h-journey');await phase('paused');
    assert.ok(await p.isVisible('#journey'));await shot('journey');
    // A text field must accept E even when the interaction key is bound to E.
    await p.locator('#journeyFind404').fill('');await key('e');
    assert.equal(await p.inputValue('#journeyFind404'),'e');
    await key('Escape');
    if(await p.isVisible('#journey'))await key('Escape');
    await phase('playing');await wait(170);
    await visit('tree');
    let s=await snap();assert.ok(!s.lock&&!s.active&&!s.lens&&s.state==='idle');
    await wait(1700);assert.ok((await snap()).duck>.9);
    await shot('world');
    await activate();
    assert.equal((await snap()).interaction.page,'tree');
    await choose('all');await wait(270);await shot('world-menu');
    await choose('teachers');await choose('puxian');await wait(420);
    s=await snap();assert.equal(s.speaker,'puxian');assert.equal(s.state,'idle');
    assert.deepEqual(voices(),web?['wenshu']:[],'Standing at the new aisle is still silent');
    await act('enter');await phase('playing');
    assert.deepEqual(voices(),web?['wenshu','puxian']:[]);
    await visit('maitreyaFace');
    assert.ok(await p.isVisible('#orbit404'));
    assert.ok(!(await snap()).lock);
    await click('#orbit404');assert.ok(await p.evaluate(()=>__pureLand.roam.review.active));
    await click('#orbit404');assert.ok(!await p.evaluate(()=>__pureLand.roam.review.active));
    for(const k of ['wenshuFace','puxianFace','listen','sanctum','skyWalk']){
      await visit(k);assert.ok(!(await snap()).lens,k+' should keep authored framing');
      if(k==='listen'||k==='sanctum')assert.equal(await p.evaluate(()=>__pureLand.roam.touch.query()?.type),'listening',k);
    }
    const groups=await p.evaluate(()=>__pureLand.assembly404.groups.filter(g=>g.speaker!=='guanyin'));
    assert.equal(groups.length,4);
    // Do not let a selection in one section silently relocate a person to
    // the opposite section of the map.
    for(const g of groups){
      const at=r=>[g.x+Math.sin(g.rot)*r,g.z+Math.cos(g.rot)*r];
      const [x,z]=at(19.2),[sx,sz]=at(14.84);
      await p.evaluate(({x,z,yaw})=>__pureLand.visits402.travel({x,z,yaw,pitch:.05,sel:'assembly',key:'aisle',name:'聞法',desc:''},'cut'),{x,z,yaw:g.rot});
      await wait(410);
      s=await snap();
      assert.deepEqual(s.group,[g.cx,g.cz]);assert.ok(s.nearby&&s.lens);
      assert.equal(s.speaker,g.speaker);
      await act('enter');await phase('playing');await wait(190);
      s=await snap();
      assert.ok(s.active&&s.lock&&!s.missing&&s.decoded);
      assert.ok(Math.hypot(s.position[0]-sx,s.position[2]-sz)<.015,JSON.stringify(s.position));
      await shot('court-'+g.cx+'-'+g.cz);
      await act('swap');await phase('playing');s=await snap();
      assert.equal(Math.sign(s.group[1]),Math.sign(g.cz));
      assert.notEqual(s.speaker,g.speaker);
      await act('exit');await phase('idle');
    }
    assert.deepEqual(voices(),web?['wenshu','puxian']:[],'Revisits should use the decoded voices');
    await visit('tree');await click('#sound');
    await visit('wenshu');await activate();await choose('enter');await phase('playing');
    s=await snap();assert.ok(s.muted&&s.decoded,'Explicit main-game mute survives the next lecture');
    await act('settings');await click('#h-volume');await click('#h-options [data-close]');
    assert.equal(await p.getAttribute('#sound','aria-pressed'),'true');
    await visit('tree');await key('f');
    assert.equal(await p.evaluate(()=>__pureLand.state().flying),true);
    await key('f');assert.equal(await p.evaluate(()=>__pureLand.state().flying),false);
    console.log('world',JSON.stringify({web,mobile,courts:groups.map(g=>[g.cx,g.cz]),voices:voices(),...log}));
    assert.deepEqual(log,{errors:[],external:[]});
  }finally{await b.close();}
})().catch(e=>{console.error(e.stack);process.exitCode=1;});
