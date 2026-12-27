'use strict'
// Explicit artist action after rebuilding. No general build overwrites data.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {digest}=require('./bundle.cjs')
const dir=path.join(__dirname,'gen'),target=path.join(__dirname,'data')
const source=name=>fs.readFileSync(path.join(dir,name))
const lights=[0,1].map(i=>digest(source('base'+i+'-pathLight.bin')))
const files=['facet.z','anchors.z','ctrl.meta.json','ctrl.qz','near.meta.json','near.qz']
const packed=files.map(name=>[name,source(name)])
assert.equal(JSON.parse(source('ctrl.meta.json')).quads,25000)
const nearQuads=JSON.parse(source('near.meta.json')).quads
assert(nearQuads>25000&&nearQuads<250000)
fs.mkdirSync(target,{recursive:true})
for(const [name,bytes] of packed)fs.writeFileSync(path.join(target,name),bytes)
fs.writeFileSync(path.join(target,'lighting.json'),JSON.stringify(lights)+'\n')
