// Measure the shipped page in Chrome with a fresh profile. No game-side hooks.
// node tests/browser/benchmark.cjs index.html weak auto 66 tree,panorama /tmp/sample.json 1
'use strict';
const {chromium}=require('playwright-core');
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const [file='index.html',device='weak',quality='auto',count='66',
  tour='tree,panorama,shoreLamp,lightRise,ensemble,treeMirror',output,rate='1']=process.argv.slice(2);
const frames=Number(count),throttle=Number(rate),stops=tour.split(','),touch=device==='mobile';
if(!Number.isInteger(frames)||frames<1||!['weak','desktop','mobile'].includes(device)||!(throttle>=1))
  throw Error('Expected desktop, weak or mobile, a positive frame count and throttle ≥ 1');

// A low-memory hint exercises the same code path as a small device. It
// does not change the GPU or impose an actual limit on available memory.
function instrument(small){
  if(small)for(const [k,v] of Object.entries({hardwareConcurrency:4,deviceMemory:2}))
    Object.defineProperty(navigator,k,{get:()=>v});
  let seed=4913;
  Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  const now=()=>performance.now(),raf=requestAnimationFrame,MiB=1048576;
  let renderer,last=0,first=null,total=0,peak=0,vao=null;
  // WebGL buffer allocations, excluding textures, renderbuffers and any
  // copies or padding owned by the driver. ELEMENT bindings follow the VAO.
  const gl=WebGL2RenderingContext.prototype,sizes=new WeakMap(),bound=new Map(),indices=new WeakMap();
  const none={};
  function hook(name,fn){
    const original=gl[name];
    gl[name]=function(...args){fn(...args);return original.apply(this,args);};
  }
  function size(b,n){
    if(!b)return;
    total+=n-(sizes.get(b)||0);sizes.set(b,n);peak=Math.max(peak,total);
  }
  hook('bindVertexArray',v=>{vao=v;});
  hook('bindBuffer',(t,b)=>{
    if(t===gl.ELEMENT_ARRAY_BUFFER)indices.set(vao||none,b);
    else bound.set(t,b);
  });
  hook('bufferData',(t,d,u,offset=0,length=0)=>{
    const b=t===gl.ELEMENT_ARRAY_BUFFER?indices.get(vao||none):bound.get(t);
    const stride=d?.BYTES_PER_ELEMENT||1;
    size(b,typeof d==='number'?d:length?length*stride:d.byteLength-offset*stride);
  });
  hook('deleteBuffer',b=>size(b,0));
  const recorder=window.bench={rows:[],get start(){return first;}};
  window.requestAnimationFrame=fn=>fn.name!=='tick'?raf(fn):raf(t=>{
    const begin=now();
    if(!renderer&&window.__RT?.renderer){
      renderer=__RT.renderer;
      // Count every pass, including secondary cameras and shadows.
      renderer.info.autoReset=false;
    }
    renderer?.info.reset();
    fn(t);
    if(!renderer)return;
    const end=now(),q=__pureLand.graphics(),r=renderer.info,heap=performance.memory?.usedJSHeapSize;
    const row={t:begin,ms:begin-last,cpu:end-begin,mode:q.mode,w:q.width,h:q.height,
      tris:r.render.triangles,calls:r.render.calls,bufferMiB:total/MiB,peakMiB:peak/MiB,
      heapMiB:heap?heap/MiB:null};
    first??=row;last=begin;
    recorder.rows.push(row);
  });
}

function summarize(key,rows){
  const quantile=(k,p=.5)=>rows.map(r=>r[k]).sort((a,b)=>a-b)[Math.floor((rows.length-1)*p)];
  const rounded=x=>Math.round(x*100)/100;
  return {key,mode:rows.at(-1).mode,size:[quantile('w'),quantile('h')],
    fps:rounded(1000*rows.length/rows.reduce((s,a)=>s+a.ms,0)),
    median:rounded(quantile('ms')),p95:rounded(quantile('ms',.95)),cpu:rounded(quantile('cpu')),
    tris:quantile('tris'),calls:quantile('calls'),bufferMiB:rounded(quantile('bufferMiB'))};
}
(async()=>{
  const b=await chromium.launch({channel:'chrome',headless:true,
    args:['--ignore-gpu-blocklist','--enable-gpu','--mute-audio','--enable-precise-memory-info']});
  try{
    const p=await b.newPage({viewport:touch?{width:390,height:844}:{width:1366,height:768},
      isMobile:touch,hasTouch:touch,deviceScaleFactor:touch?2:1});
    if(throttle>1){
      const c=await p.context().newCDPSession(p);
      await c.send('Emulation.setCPUThrottlingRate',{rate:throttle});
    }
    const errors=[];
    p.on('pageerror',err=>errors.push(err.message.slice(0,180)));
    p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,180));});
    await p.addInitScript(instrument,device!=='desktop');
    const url=new URL(/^https?:/.test(file)?file:pathToFileURL(path.resolve(file)));
    url.hash='view='+stops[0];url.searchParams.set('quality',quality);
    await p.goto(url.href,{timeout:120000,waitUntil:'domcontentloaded'});
    await p.waitForFunction(()=>window.__pureLand?.roam.ready()&&window.bench?.start,null,{timeout:160000});
    const info=await p.evaluate(()=>{
      const gl=__RT.renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info');
      return {version:__pureLand.version,start:bench.start,gpu:ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),
        cores:navigator.hardwareConcurrency,ram:navigator.deviceMemory};
    });
    const result={device,quality,throttle,frames,chrome:b.version(),info,route:[]};
    console.log(info.version,info.gpu);
    for(const [i,key] of stops.entries()){
      await p.evaluate(({key,i})=>{
        const w=__pureLand,list=[...w.roam.stops,...w.visits402.destinations,...w.closeups403];
        const d=list.find(x=>x.key===key);
        if(!d)throw Error('Unknown destination '+key);
        if(i)w.visits402.travel(d);
        bench.rows=[];
      },{key,i});
      await p.waitForFunction(n=>bench.rows.length>=n,frames+12,{timeout:120000});
      const rows=await p.evaluate(n=>{
        const gl=__RT.renderer.getContext();
        if(gl.isContextLost()||gl.getError())throw Error('WebGL failure');
        return bench.rows.slice(12,n+12);
      },frames);
      if(errors.length)throw Error(errors.join(' '));
      const summary=summarize(key,rows);
      result.route.push({summary,frames:rows});
      console.log(JSON.stringify(summary));
    }
    if(output)fs.writeFileSync(output,JSON.stringify(result));
  }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
