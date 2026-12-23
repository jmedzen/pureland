'use strict'
// Only change the checked-in measurement snapshot with an explicit npm run record.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {digest}=require('./bundle.cjs')
const gen=f=>path.join(__dirname,'gen',f)
const json=f=>JSON.parse(fs.readFileSync(gen(f)))
const sha=f=>digest(fs.readFileSync(gen(f)))
function topology(name){
 const m=json(name+'.meta.json')
 return {vertices:m.v,quadFaces:m.quads,parts:Object.fromEntries(Object.entries(m.groups).map(([k,p])=>[k,p.stats]))}
}
function capture(name){
 const {info,rounds,N,modes,summary}=json(name+'.json')
 for(const row of Object.values(summary)){
   for(const mode of modes)assert.equal(row[mode].blocks.length,rounds)
 }
 return {info,rounds,samplesPerBlock:N,modes,summary}
}
const data={
 scope:'R408 offline jewel tree. Baseline is the dense source. Revision compares previous and current crystal mode.',
 baselineSha256:sha('reference.html'),leanSha256:sha('lean.html'),trialSha256:sha('trial.html'),
 topology:{...topology('ctrl'),refinedQuads:json('high.meta.json').quads,near:topology('near')},
 surfaceError:json('stem/deviation.json'),
 startup:json('startup.json'),desktop:capture('bench'),simulatedPhone:capture('eco'),
 captures:json('shots/metrics.json')
}
if(fs.existsSync(gen('revision.json'))){
 const {info,rounds,N,summary}=json('revision.json')
 data.revision={info,rounds,samplesPerBlock:N,summary}
}
for(const [mode,name]of [['lean','lean'],['base','reference']]){
 assert.equal(data.startup.summary[mode].fileBytes,fs.statSync(gen(name+'.html')).size,'Run npm run startup again')
}
assert.equal(Object.keys(data.captures).length,6)
for(const row of Object.values(data.captures)){
 assert.equal(row.lens.model,data.topology.near.quadFaces*2)
 assert.equal(row.polish.model,data.topology.quadFaces*2)
 assert.equal(row['base-repeat'].mad,0)
}
fs.writeFileSync(path.join(__dirname,'measurements.json'),JSON.stringify(data,null,2)+'\n')
console.log('Updated R408 measurements for',data.trialSha256)
