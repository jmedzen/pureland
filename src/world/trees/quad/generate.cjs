'use strict'
// Local build only. All generated art, trial pages, and test data stay in gen/.
const fs=require('node:fs'),path=require('node:path'),{spawnSync}=require('node:child_process')
const root=path.resolve(process.env.PURELAND||path.join(__dirname,'../../../..'))
const blender=process.env.BLENDER||(process.platform==='darwin'?'/Applications/Blender.app/Contents/MacOS/Blender':'blender')
const env={...process.env,PURELAND:root}
delete env.SEED_ONLY
if(!fs.existsSync(path.join(root,'tests/scene/simulation.cjs')))throw Error('Set PURELAND to the project root')
function run(file,args,extra={}){
 const child=spawnSync(file,args,{cwd:__dirname,stdio:'inherit',env:{...env,...extra}})
 if(child.error)throw child.error
 if(child.status!==0)throw Error((args.at(-1)||file)+' failed '+(child.signal||child.status))
}
const node=(name,extra)=>run(process.execPath,[name+'.cjs'],extra)
const blenderPass=name=>run(blender,['--background','--factory-startup','--disable-autoexec','--python-exit-code','1','--python',name+'.py'])
run('python3',[path.join(root,'src/build/embed.py'),'--tree-reference','--output',path.join(__dirname,'gen/reference.html')])
node('capture')
node('tripo-source')
node('anchors')
node('bake')
node('pack',{SEED_ONLY:'1'})
blenderPass('fit')
node('pack')
node('check-petals')
blenderPass('blender_asset')
blenderPass('stem_exchange')
node('build')
node('publish-viewer')
node('showcase')
console.log('Local output',path.resolve(__dirname,'gen'))
