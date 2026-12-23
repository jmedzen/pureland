'use strict'
// Keep the model interactive on the first screen. Enter the game by normal
// navigation so the browser can retire the model viewer's WebGL context.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const dir=path.resolve(process.argv[2]||path.join(__dirname,'gen'))
const named=fs.existsSync(path.join(dir,'七寶樹四邊形檢視.html'))
const file=(a,b)=>named?b:a
const paths={
  viewer:file('viewer.html','七寶樹四邊形檢視.html'),
  play:file('lean.html','七寶樹輕量試玩.html'),
  switcher:file('trial.html','七寶樹曲面試玩.html'),
  compare:file('compare.html','七寶樹曲面實測.html'),
  review:file('review.html','枝幹與寶花對照.html'),
  index:file('index.html','七寶樹.html'),
  kit:file('Tripo-stem.zip','Tripo-幹枝對照.zip')
}
for(const ext of ['blend','fbx','obj']){
  paths[ext]=file('models/Pureland-R408-25k.'+ext,'七寶樹-25000四邊形.'+ext)
}
const exists=name=>fs.existsSync(path.join(dir,paths[name]))
for(const name of ['viewer','play','switcher','blend','fbx','obj'])assert(exists(name),paths[name])
const read=k=>fs.readFileSync(path.join(__dirname,k),'utf8')
const stats=JSON.parse(read('measurements.json'))
const menu=read('showcase.html')
  .replace(/<!-- IF:(\w+) -->([\s\S]*?)<!-- ENDIF -->/g,(_,k,s)=>exists(k)?s:'')
  .replace(/__PATH_(\w+)__/g,(_,k)=>{assert(exists(k),k);return paths[k]})
  .replace(/__SIZE_(\w+)__/g,(_,k)=>(fs.statSync(path.join(dir,paths[k])).size/1e6).toFixed(1)+' MB')
  .replace('__BENCH__',()=>JSON.stringify(stats.desktop.summary))
const [head,dialogs]=menu.split('<!-- DIALOGS -->')
assert(head&&dialogs)
const output=fs.readFileSync(path.join(dir,paths.viewer),'utf8')
  .replace('極樂世界 · 七寶樹四邊形檢視','極樂世界 · 七寶樹 R408')
  .replace('<small>R408　/　四邊形曲面</small>',()=>head)
  .replace('模型與布線','R408　/　模型與布線')
  .replace('id="near">','id="near" checked>')
  .replace('</body>',()=>dialogs+'\n</body>')
assert.ok(output.includes('id="labMenu"')&&output.includes('id="timings"'))
fs.writeFileSync(path.join(dir,paths.index),output)
console.log('Entry page',paths.index,Buffer.byteLength(output))
