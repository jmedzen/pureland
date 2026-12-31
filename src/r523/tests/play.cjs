// Real-time playback of both lectures. Interactions use only the game's controls.
'use strict';
const {chromium}=require('playwright-core'),{fixture}=require('./harness.cjs'),{resolve}=require('node:path');
const fs=require('node:fs'),assert=require('node:assert/strict');
const proof=process.env.PROOF,checks=[];
let errors=[],requests=[];
function note(msg,data){checks.push({msg,data});console.log(msg,JSON.stringify(data));}
(async()=>{
  const browser=await chromium.launch({channel:process.env.BROWSER||'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist']});
  try{
    const p=await browser.newPage({viewport:{width:1360,height:810},deviceScaleFactor:1});
    p.setDefaultTimeout(15000);
    if(proof)fs.mkdirSync(proof,{recursive:true});
    // Meter the actual speech bus after volume and panning, before mixing
    // with the garden. A running source alone cannot detect a muted route.
    await p.addInitScript(()=>{
      const connect=AudioNode.prototype.connect,spatialBuses=new WeakSet();
      AudioNode.prototype.connect=function(...args){
        const sink=args[0];
        if(this instanceof StereoPannerNode&&sink instanceof GainNode)spatialBuses.add(sink);
        if(spatialBuses.has(this)&&sink instanceof DynamicsCompressorNode&&!window.speechLevel){
          const tap=this.context.createAnalyser();tap.fftSize=1024;
          const samples=new Float32Array(tap.fftSize);
          connect.call(this,tap);
          window.speechLevel=()=>{
            tap.getFloatTimeDomainData(samples);
            let sum=0;
            for(const x of samples)sum+=x*x;
            return Math.sqrt(sum/samples.length);
          };
        }
        return connect.apply(this,args);
      };
    });
    // Optional review of only this game's output. No audio input devices.
    if(process.env.MIX)await p.addInitScript(()=>{
      const real=AudioNode.prototype.connect;
      AudioNode.prototype.connect=function(...args){
        if(args[0] instanceof AudioDestinationNode&&!window.busCapture){
          const tap=this.context.createMediaStreamDestination();
          real.call(this,tap);
          const parts=[],rec=new MediaRecorder(tap.stream,{mimeType:'audio/webm;codecs=opus',audioBitsPerSecond:160000});
          rec.ondataavailable=e=>parts.push(e.data);
          window.busCapture={rec,parts};rec.start();
        }
        return real.apply(this,args);
      };
    });
    const wait=ms=>p.waitForTimeout(ms),state=()=>p.evaluate(()=>__pureLand.hearing523.snapshot());
    const click=q=>p.locator(q).click(),key=k=>p.keyboard.press(k);
    const shot=name=>proof?p.screenshot({path:resolve(proof,name+'.jpg'),quality:94}):Promise.resolve();
    const phase=name=>p.waitForFunction(name=>__pureLand.hearing523.snapshot().state===name,name,{timeout:22000});
    const until=s=>p.waitForFunction(s=>__pureLand.hearing523.snapshot().elapsed>=s,s,{timeout:42000});
    const boot=Date.now();
    ({errors,external:requests}=await fixture(p,process.env.QUALITY||''));
    const choose=id=>click('[data-action="'+id+'"]');
    async function menu(){
      await key('e');
      await p.waitForFunction(()=>__pureLand.hearing523.snapshot().interaction.open,null,{timeout:2500});
    }
    async function act(id){await menu();await choose(id);}
    async function view(id){await act('views');await choose('view-'+id);}
    await wait(510);assert.equal((await state()).state,'idle');
    note('loaded',{ms:Date.now()-boot,height:810,quality:await p.evaluate(()=>__pureLand.roam.quality)});
    await shot('entry');
    await p.evaluate(()=>{
      window.hearingTests={};
      function poll(t){
        const p=__pureLand.hearing523.snapshot();
        const lens=__RT.composer.passes.find(pass=>pass.copy?.uniforms?.diameter);
        if(lens?.enabled&&![lens.copy.uniforms.diameter.value,lens.copy.uniforms.subject.value].every(Number.isFinite))
          throw Error('Invalid lens at '+p.view);
        if(p.state==='playing'){
          const log=hearingTests[p.speaker]??={steps:[],notes:0,wind:0,blink:0,open:0,samples:0,voiced:0,peak:0,first:t,last:t,fluctuation:0,durations:[]};
          const rms=window.speechLevel?.()||0;
          log.peak=Math.max(log.peak,rms);
          if(rms>.004)log.voiced++;
          if(p.step!==log.steps.at(-1))log.steps.push(p.step);
          log.notes=Math.max(log.notes,p.notes);log.wind=Math.max(log.wind,p.wind);
          log.blink=Math.max(log.blink,p.eye[0]);log.open=Math.max(log.open,p.eye[1]);
          if(log.samples)log.durations.push(t-log.last);
          log.fluctuation=Math.max(log.fluctuation,Math.abs(p.animal[0]));
          log.last=t;log.samples++;
        }
        requestAnimationFrame(poll);
      }
      requestAnimationFrame(poll);
    });
    await menu();await wait(425);await shot('menu');await choose('enter');await phase('playing');
    for(const speaker of ['wenshu','puxian']){
      if(speaker==='puxian'){await act('swap');await phase('playing');}
      let info=await state();
      assert.ok(info.decoded&&info.active&&info.settled===1&&!info.missing);
      assert.equal(info.speaker,speaker);
      await until(1.32);await shot(speaker+'-seat');
      await until(2.6);await view('whole');await wait(680);await shot(speaker+'-whole');
      await until(4.1);await view('face');await wait(620);await shot(speaker+'-face');
      await until(5.6);await act('salute');
      await p.waitForFunction(()=>__pureLand.hearing523.snapshot().eye[0]>.61);
      await shot(speaker+'-blink');
      await until(8.6);await view('mount');await wait(730);await shot(speaker+'-mount');
      await until(11.7);await view('court');await wait(580);
      await until(14.64);await act('offer');await wait(1870);await shot(speaker+'-offering');
      await until(18.4);await menu();await wait(500);await shot(speaker+'-menu');await key('e');await phase('done');
      info=await state();await shot(speaker+'-end');
      const log=await p.evaluate(k=>hearingTests[k],speaker),times=log.durations.slice().sort((a,b)=>a-b);
      note(speaker,{duration:info.duration,completed:info.stats.complete,cues:log.steps.length,notes:log.notes,wind:+log.wind.toFixed(3),lids:+log.blink.toFixed(3),lip:+log.open.toFixed(3),
        peakRms:+log.peak.toFixed(4),voicedFrames:log.voiced,mount:+log.fluctuation.toFixed(4),fps:+(log.samples*1000/(log.last-log.first)).toFixed(1),frameP95ms:+times[Math.floor(times.length*.95)].toFixed(1)});
      assert.equal(info.active,false);
      assert.ok(log.peak>.02&&log.voiced>log.samples*.15,speaker+' lecture bus is silent');
      assert.deepEqual(log.steps,info.marks.map((v,i)=>i));
      assert.equal(log.notes,5);assert.ok(log.wind>.85);
      assert.ok(log.blink>.9&&log.open>.45&&log.fluctuation>.007);
    }
    if(process.env.MIX){
      const b64=await p.evaluate(async()=>{
        const {rec,parts}=busCapture;
        await new Promise(ok=>{rec.onstop=ok;rec.stop();});
        const reader=new FileReader();
        return new Promise(ok=>{reader.onload=()=>ok(reader.result.split(',')[1]);reader.readAsDataURL(new Blob(parts));});
      });
      fs.writeFileSync(process.env.MIX,Buffer.from(b64,'base64'));
    }
    await menu();await click('#h-play');await phase('playing');await until(.69);
    await menu();await click('#h-play');await phase('paused');
    const a=await state();await wait(388);
    assert.equal(a.elapsed,(await state()).elapsed);assert.ok(!a.active);
    assert.ok(await p.evaluate(()=>speechLevel()<.0001),'Speech did not stop on pause');
    await act('settings');await click('#h-volume');assert.ok((await state()).muted);
    await click('#h-cc');assert.equal((await state()).subtitles,false);
    await click('#h-volume');await click('#h-cc');await click('#h-options [data-close]');
    await menu();await click('#h-play');await phase('playing');
    await act('read');await phase('paused');
    await shot('passage');
    assert.ok((await p.locator('#h-lines').innerText()).includes('普皆迴向'));
    await key('Escape');await phase('playing');
    await act('settings');await phase('paused');await shot('preferences');
    await click('#h-animate');await key('Escape');await phase('playing');await wait(1110);
    assert.ok((await state()).life.every(v=>v===0));
    await act('settings');await click('#h-animate');await click('#h-options [data-close]');await act('exit');await phase('idle');await wait(950);
    const b=await state();
    assert.equal(b.lock,false);assert.equal(b.active,false);assert.ok(b.duck>.92);assert.equal(b.stats.plays,3);
    note('controls',{plays:b.stats.plays,completed:b.stats.complete,duckAfterExit:+b.duck.toFixed(3)});
    assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);
    note('offline',{externalRequests:requests.length,errors:errors.length});
    if(proof)fs.writeFileSync(resolve(proof,'play.json'),JSON.stringify(checks,null,2)+'\n');
  }finally{await browser.close();}
})().catch(e=>{console.error(e.stack,errors);process.exitCode=1;});
