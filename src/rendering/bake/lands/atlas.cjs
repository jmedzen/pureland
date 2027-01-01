// Two columns leave the full atlas below 2048 px on the longer edge.
// Keep straight alpha for the shader's separate shore and skyline planes.
'use strict';
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict'),sharp=require('sharp');
const dir=path.resolve(process.argv[2]),out=path.resolve(process.argv[3]||path.join(__dirname,'../../../world/realms/realms.webp'));
(async()=>{
  const layers=[];
  for(const [i,key] of [...Array(10).keys(),'sky','shore'].entries()){
    const input=path.join(dir,key+'.png');
    const {width,height}=await sharp(input).metadata();
    assert.equal(width,768);assert.equal(height,320);
    layers.push({input,top:320*Math.floor(i/2),left:768*(i%2)});
  }
  const bytes=await sharp({create:{width:1536,height:1920,channels:4,background:'#00000000'}})
    .composite(layers).webp({quality:91,alphaQuality:91,smartSubsample:true,effort:5}).toBuffer();
  fs.writeFileSync(out,bytes);
  console.log('10 lands, sky and shore',bytes.length,'bytes');
})().catch(e=>{console.error(e);process.exitCode=1;});
