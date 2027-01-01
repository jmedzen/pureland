// NODE_PATH=/path/to/node_modules node tests/browser/test-keys.cjs [optional screenshot directory]
const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),path=require('node:path'),fs=require('node:fs');
const url=pathToFileURL(path.resolve(__dirname,'../../index.html')).href+'#view=beryl',out=process.argv[2];
if(out)fs.mkdirSync(out,{recursive:true});
(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist']});
  try{
    const page=await browser.newPage({viewport:{width:1240,height:832}});
    const key=code=>page.keyboard.press(code),click=id=>page.locator(id).click(),get=()=>page.evaluate(()=>({...__pureLand.view404(),...__pureLand.state()}));
    const errors=[];
    page.on('pageerror',e=>errors.push(String(e).slice(0,230)));
    await page.goto(url);
    await page.waitForFunction(()=>window.__pureLand?.roam.ready());
    await page.keyboard.down('w');await key('Space');await key('Space');
    await page.waitForFunction(()=>__pureLand.state().feet>1.62);
    assert(!(await get()).flying);
    await page.waitForFunction(()=>__pureLand.state().onGround);
    await page.keyboard.up('w');const land=await get();assert(land.z<36.4&&!land.flying);
    console.log('double Space crossed the rail and landed at',land.z,land.feet);
    await key('f');await page.keyboard.down('Space');
    await page.waitForFunction(()=>__pureLand.state().feet>2.5);await page.keyboard.up('Space');
    const f0=(await get()).feet;
    await page.keyboard.down('Shift');await page.waitForTimeout(355);await page.keyboard.up('Shift');
    assert.equal(f0,(await get()).feet);
    await page.keyboard.down('c');await page.waitForFunction(h=>__pureLand.state().feet<h-1.2,f0);await page.keyboard.up('c');await key('f');
    await key('Escape');await click('#inputPage404');await click('#bind404 summary');await click('#bind404KeyF');await key('m');
    assert.match(await page.textContent('#keyStatus404'),/固定/);
    await key('Escape');assert(await page.isVisible('#settings404'));
    await click('#bind404KeyF');await key('c');
    assert.equal(await page.textContent('#bind404KeyC kbd'),'F');
    await click('#bind404KeyF');await key('r');
    assert.equal(await page.textContent('#bind404KeyF kbd'),'R');
    if(out)await page.screenshot({path:path.join(out,'keys.png')});
    await key('Escape');await key('r');assert((await get()).flying);
    await page.reload();await page.waitForFunction(()=>window.__pureLand?.roam.ready());
    await key('f');assert(!(await get()).flying);
    await key('r');assert((await get()).flying);
    await key('Escape');await click('#inputPage404');if(!await page.isVisible('#resetKeys404'))await click('#bind404 summary');
    await click('#resetKeys404');await key('Escape');await key('f');assert(!(await get()).flying);
    // Closing the panel with a pending edit or travelling through a direct
    // link must always release the editor without assigning a new key.
    for(const exit of ['close','travel']){
      await key('Escape');await click('#inputPage404');
      if(!await page.isVisible('#bind404KeyF'))await click('#bind404 summary');
      await click('#bind404KeyF');
      if(exit==='close')await click('#dismiss404');
      else await page.evaluate(()=>location.hash='view=tree');
      await page.waitForFunction(()=>__pureLand.roam.ready()&&document.querySelector('#bind404KeyF kbd').textContent==='F');
      await key('r');assert(!(await get()).flying);
      await key('f');assert((await get()).flying);await key('f');
    }
    assert.deepEqual(errors,[]);
    console.log('flight, speed, keyboard capture, cancel, swap, reload, restore, close and travel passed');
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
