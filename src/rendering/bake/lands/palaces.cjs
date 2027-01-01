// Offline plate generator. Usage: node src/rendering/bake/lands/palaces.cjs OUTPUT_DIR
// Optional BLENDER overrides the executable, and --cpu forces CPU rendering.
// Use the project's own idol in every one of the ten realms. The background
// and shore are deliberately separate images, for parallax and reflections.
'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const assert=require('node:assert/strict'),{execFileSync}=require('node:child_process'),sharp=require('sharp');
const statue=path.resolve(__dirname,'../../../figures/triad/buddha.glb');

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
  assert(fs.existsSync(statue),'Missing the painted Amitabha GLB');
  const dir=path.resolve(target);
  fs.mkdirSync(dir,{recursive:true});
  const temp=fs.mkdtempSync(path.join(dir,'.palaces-'));
  try{
    const mac='/Applications/Blender.app/Contents/MacOS/Blender';
    const blender=process.env.BLENDER||(fs.existsSync(mac)?mac:'blender');
    const env={...process.env,HOME:path.join(temp,'home'),BLENDER_USER_CONFIG:path.join(temp,'config'),
      BLENDER_USER_EXTENSIONS:path.join(temp,'extensions'),TMPDIR:path.join(temp,'tmp')};
    for(const d of [env.HOME,env.BLENDER_USER_CONFIG,env.BLENDER_USER_EXTENSIONS,env.TMPDIR])fs.mkdirSync(d);
    execFileSync(blender,['-b','--factory-startup','--disable-autoexec','--python-exit-code','1',
      '-P',path.join(__dirname,'palaces.py'),'--','--mesh',statue,'--out',temp,...(option?[option]:[])],{env,stdio:'inherit'});
    const names=Array.from({length:10},(_,i)=>i+'.png');
    for(const name of names)await check(path.join(temp,name));
    for(const name of names)fs.renameSync(path.join(temp,name),path.join(dir,name));
  }finally{fs.rmSync(temp,{recursive:true,force:true});}
})().catch(e=>{console.error(e);process.exitCode=1;});
