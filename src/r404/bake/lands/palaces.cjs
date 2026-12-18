// Offline plate generator. Usage: node src/r404/bake/lands/palaces.cjs OUTPUT_DIR
// Optional BLENDER overrides the executable, and --cpu forces CPU rendering.
// Use the project's own idol in every one of the ten realms. The background
// and shore are deliberately separate images, for parallax and reflections.
'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),vm=require('node:vm');
const assert=require('node:assert/strict'),{execFileSync}=require('node:child_process'),sharp=require('sharp');
const root=[path.resolve(__dirname,'../../../..'),process.cwd()].find(d=>fs.existsSync(path.join(d,'src/r402/check.cjs')));
const bytes=a=>Buffer.from(a.buffer,a.byteOffset,a.byteLength);

async function statue(file){
  // Borrow only the headless DOM and renderer stubs. Stop before the first
  // frame. This does not require the new atlas being built to be embedded.
  const stub=fs.readFileSync(path.join(root,'src/r402/check.cjs'),'utf8');
  const code=stub.slice(stub.indexOf('const noop='),stub.indexOf(' clock.getDelta='))
    .replace('w.window=w;', "w.window=w;w.location={hash:''};");
  const page=fs.readFileSync(path.join(root,'index.html'),'utf8').split('<script>')[1].split('</script>')[0];
  const {env,script}=vm.compileFunction(code+'return holy[0].body.geometry;})()`; return {env,script};',['src'])(page);
  const geo=await vm.runInNewContext(script,env(false),{filename:'pureland.js'});
  const {position,normal,aPart}=geo.attributes,n=position.count;
  assert(n>100000&&normal.count===n&&aPart.count===n,'Missing high-resolution holy figure');
  const index=Uint32Array.from(geo.index.array);
  const v=Buffer.concat([new Uint32Array([n,index.length]),position.array,normal.array,aPart.array,index].map(bytes));
  assert.equal(os.endianness(),'LE');
  assert.equal(index.length%3,0);
  assert.equal(v.length,8+n*28+index.length*4);
  fs.writeFileSync(file,v);
  console.log(n,'vertices and',index.length/3,'triangles in the central statue');
}

async function check(file){
  const {info,data}=await sharp(file).raw().toBuffer({resolveWithObject:true});
  assert.deepEqual([info.width,info.height,info.channels],[768,320,4]);
  let first=320,last=0,covered=0,centre=0;
  for(let y=0;y<320;y++)for(let x=0;x<768;x++){
    const a=data[4*(x+768*y)+3];
    if(a===0)continue;
    first=Math.min(first,y);last=Math.max(last,y);covered++;
    assert(x>1&&x<766,'Clipped a terrace or an eave');
    if(a>235&&Math.abs(x-384)<21&&y>=108&&y<185)centre++;
  }
  assert(first>3&&first<65&&last>=269&&last<272,'Sky or reflection margin changed');
  assert(covered>71000&&covered<145000&&centre>2140,'Check transparent sky and face');
  assert(!data.includes(Buffer.from('tEXtFile\0')),'Remove filename stamp');
  console.log(path.basename(file),'visible rows',first,last,'coverage',covered);
}
(async()=>{
  const [, ,target,option]=process.argv;
  assert(target&&(!option||option==='--cpu'),'Pass an output directory, optionally followed by --cpu');
  assert(root,'Run inside the project');
  const dir=path.resolve(target);
  fs.mkdirSync(dir,{recursive:true});
  const temp=fs.mkdtempSync(path.join(dir,'.palaces-'));
  try{
    const mesh=path.join(temp,'idol.bin');
    await statue(mesh);
    const mac='/Applications/Blender.app/Contents/MacOS/Blender';
    const blender=process.env.BLENDER||(fs.existsSync(mac)?mac:'blender');
    const env={...process.env,HOME:path.join(temp,'home'),BLENDER_USER_CONFIG:path.join(temp,'config'),
      BLENDER_USER_EXTENSIONS:path.join(temp,'extensions'),TMPDIR:path.join(temp,'tmp')};
    for(const d of [env.HOME,env.BLENDER_USER_CONFIG,env.BLENDER_USER_EXTENSIONS,env.TMPDIR])fs.mkdirSync(d);
    execFileSync(blender,['-b','--factory-startup','--disable-autoexec','--python-exit-code','1',
      '-P',path.join(__dirname,'palaces.py'),'--','--mesh',mesh,'--out',temp,...(option?[option]:[])],{env,stdio:'inherit'});
    const names=Array.from({length:10},(_,i)=>i+'.png');
    for(const name of names)await check(path.join(temp,name));
    for(const name of names)fs.renameSync(path.join(temp,name),path.join(dir,name));
  }finally{fs.rmSync(temp,{recursive:true,force:true});}
})().catch(e=>{console.error(e);process.exitCode=1;});
