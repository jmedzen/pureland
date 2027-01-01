'use strict'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),z=require('node:zlib')
const src=k=>fs.readFileSync(path.join(__dirname,k),'utf8')
const digest=b=>require('node:crypto').createHash('sha256').update(b).digest('hex')
const renderer=src('renderer.js')
  .replace('__LENS_V__',()=>JSON.stringify(src('lens.vert.glsl')))
  .replace('__PROBE__',()=>JSON.stringify(src('lens-probe.glsl')+'\n'+src('flower.glsl')))
  .replace('__LENS_F__',()=>JSON.stringify(src('lens.frag.glsl')))
  .replace('__STEM__',()=>JSON.stringify(src('stem.glsl')))
  .replace('__VASE__',()=>JSON.stringify(src('petal.glsl')+'\n'+src('vase.glsl')))
  .replace('__VERT__',()=>JSON.stringify(src('pearl.vert.glsl')))
  .replace('__FRAG__',()=>JSON.stringify(src('pearl.frag.glsl')))

function compactLighting(html,dir){
  // Both models already carry baked light. Refuse to mix meshes with
  // another light field, including fields with the same vertex counts.
  const match=html.match(/\/\/ LIGHTFIELD 404\n'([A-Za-z0-9+/=]+)'\n\/\/ END LIGHTFIELD 404/)
  assert.ok(match,'Missing R408 light field')
  const field=z.inflateSync(Buffer.from(match[1],'base64'))
  const begin=24+4*(2*72*28*72+512*512+768*384)
  let off=begin
  for(const level of [0,1]){
    const light=field.subarray(off,off+field.readUInt32LE(4*level)*4)
    const expected=fs.existsSync(path.join(dir,'lighting.json'))?require(path.join(dir,'lighting.json'))[level]:digest(fs.readFileSync(path.join(dir,'base'+level+'-pathLight.bin')))
    assert.equal(digest(light),expected,'Regenerate tree assets after rebaking the orchard')
    field.writeUInt32LE(0,4*level)
    off+=light.length
  }
  const next=z.deflateSync(Buffer.concat([field.subarray(0,begin),field.subarray(off)]),{level:9})
  assert.equal(off-begin,2899788)
  return html.replace(match[1],()=>next.toString('base64'))
}

// Assemble only the two runtime meshes. Keep comparison captures, high
// references and Blender files out of the shipped HTML and Pages.
const packed=path.join(__dirname,'data')
function bundle(){
  const data=k=>fs.readFileSync(path.join(packed,k),'base64')
  const payload={atlas:data('facet.z'),anchors:data('anchors.z')}
  for(const k of ['ctrl','near']){
    const meta=require(path.join(packed,k+'.meta.json'))
    const raw=fs.readFileSync(path.join(packed,k+'.qz'))
    assert.equal(raw.length,meta.compressed)
    assert.equal(z.inflateSync(raw).length,meta.bytes)
    payload[k]={data:raw.toString('base64'),meta}
  }
  const field=fs.readFileSync(path.join(__dirname,'../../../rendering/lightfield.bin'),'base64')
  const compact=compactLighting("// LIGHTFIELD 404\n'"+field+"'\n// END LIGHTFIELD 404",packed).split("'")[1]
  const source=[src('decoder.js'),src('lean.js').replace('__PACKAGE__',()=>JSON.stringify(payload)),renderer,src('game.js')].join('\n')
  assert(!source.includes('</script'))
  return {source,compact}
}
if(require.main===module)process.stdout.write(JSON.stringify(bundle()))
module.exports={renderer,compactLighting,bundle,digest}
