'use strict'
// Keep exact interaction anchors even when the original near/mid surfaces
// never exist on the player's device.
const assert=require('node:assert/strict'),fs=require('node:fs'),z=require('node:zlib')
const {source,dir}=require('./capture.cjs')
const {get,rawGet,hi}=source(),mid=(rawGet||get)(1)
assert.ok(Buffer.from(mid.g.attributes.position.array.buffer).equals(fs.readFileSync(dir+'/base1-position.bin')))
const {leaves,sockets}=mid.g.userData.fruit404
assert.equal(leaves.length,1708*10)
assert.equal(sockets.length,33)
const {fruit,branches,pairs}=hi
for(let i=0;i<33;i++)assert.ok(fruit[i].distanceTo(sockets[i].center)<1.e-6)
const {joins,forks}=hi.g.userData.framework
assert.equal(joins,108);assert.equal(forks,72)
const json=JSON.stringify({fruit,branches,pairs,sockets,joins,forks,leaves:Buffer.from(leaves.buffer).toString('base64')})
const data=z.deflateSync(json,{level:9})
fs.writeFileSync(dir+'/anchors.z',data)
console.log('Saved anchors',sockets.length,leaves.length/10,branches.length,pairs.length,data.length)
