const fs=require('fs'),path=require('path');
const c=require('@sparticuz/chromium');const {chromium}=require('playwright-core');
const S=process.argv[2], OUT=process.argv[3], mobile=process.argv[4]==='m';
const body=fs.readFileSync(S,'utf8');
const html='<!doctype html><html><head><meta charset="utf-8"></head><body>'+body+'</body></html>';
(async()=>{
 const b=await chromium.launch({executablePath:await c.executablePath(),args:[...c.args,'--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'],headless:true});
 const ctx=await b.newContext(mobile?{viewport:{width:390,height:844},hasTouch:true,isMobile:true}:{viewport:{width:640,height:360}});
 if(process.env.HC) await ctx.addInitScript(`Object.defineProperty(navigator,'hardwareConcurrency',{get:()=>${process.env.HC}})`);
 const p=await ctx.newPage();
 p.on('pageerror',e=>console.log('pageerror',e.message));
 await p.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**',r=>{const f=path.join('node_modules/three',r.request().url().split('three@0.170.0/')[1]);r.fulfill({path:f,contentType:'text/javascript'})});
 await p.route('https://fonts.**',r=>r.abort());
 await p.route('http://local/',r=>r.fulfill({body:html,contentType:'text/html'}));
 await p.goto('http://local/');
 await p.waitForFunction(()=>window.__HOLY,null,{timeout:120000});
 for (const [kind,hi] of JSON.parse(process.env.FIGS)) {
   const d=await p.evaluate(([k,h])=>{const g=window.__HOLY.figureGeo(k,h);const P=g.attributes.position.array,N=g.attributes.normal.array,A=g.attributes.aPart.array;
     return {n:P.length/3,idx:g.index?Array.from(g.index.array):null,pos:Array.from(P),nrm:Array.from(N),part:Array.from(A)};},[kind,hi]);
   fs.writeFileSync(`${OUT}/${kind}-${hi?'hi':'lo'}-${mobile?'m':'d'}.json`,JSON.stringify(d));
   console.log(kind,hi,d.n,d.idx?d.idx.length/3:'nonindexed');
 }
 await b.close();
})();
