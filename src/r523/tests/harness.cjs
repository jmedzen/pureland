// Load only project files into a fresh browser context, with no external network.
'use strict';
const path=require('node:path'),{pathToFileURL}=require('node:url');
const root=path.resolve(__dirname,'../../..');
async function fixture(p,suffix='',options={}){
  const external=[],errors=[],web=options.web??!!process.env.WEB;
  const dir=web?path.join(root,'docs'):root;
  const seen=options.seen||[];
  const entry=web?'https://hearing.test/':pathToFileURL(path.join(dir,'index.html')).href;
  if(!web)await p.context().setOffline(true);
  p.on('pageerror',e=>{errors.push(e.stack.slice(0,560));console.error(e.stack.slice(0,380));});
  p.on('console',e=>{if(e.type()==='error'){errors.push(e.text().slice(-660));console.error(e.text().slice(-420));}});
  await p.route('**/*',async route=>{
    const url=new URL(route.request().url());
    if(!web&&url.protocol==='file:'&&url.pathname===new URL(entry).pathname)return route.continue();
    if(web&&url.origin==='https://hearing.test'){
      if(url.pathname==='/')return route.fulfill({path:path.join(dir,'index.html'),contentType:'text/html; charset=utf-8'});
      if(/^\/data\/[\w-]+\.[\da-f]{10}\.js$/.test(url.pathname)){
        seen.push(url.pathname);
        if(options.intercept&&await options.intercept(route,url.pathname))return;
        return route.fulfill({path:path.join(dir,url.pathname),contentType:'text/javascript'});
      }
    }
    external.push(url.origin+url.pathname.slice(0,92));return route.abort();
  });
  if(options.intro!==true&&!suffix.includes('#'))suffix+='#view=wenshuSeat';
  await p.goto(entry+suffix,{timeout:60000});
  await p.waitForFunction(intro=>window.__pureLand?.hearing523&&(intro||__pureLand.roam.ready())&&
    document.getElementById('arrival404').hidden,!!options.intro,{timeout:55000});
  return {external,errors};
}
module.exports={fixture};
