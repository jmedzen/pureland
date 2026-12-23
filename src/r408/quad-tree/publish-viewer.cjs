'use strict'
const fs=require('fs'),path=require('path'),esbuild=require('esbuild')
const folder=__dirname,dir=path.join(folder,'gen')
const out=process.env.VIEWER||path.join(dir,'viewer.html')
const payload={atlas:fs.readFileSync(dir+'/facet.z','base64')}
for(const k of ['ctrl','high','near'])payload[k]={data:fs.readFileSync(dir+'/'+k+'.qz','base64'),meta:require(dir+'/'+k+'.meta.json')}
const html=fs.readFileSync(folder+'/viewer.html','utf8')
const mark=fs.readFileSync(folder+'/mark.html','utf8').trim()
const js=esbuild.buildSync({nodePaths:[path.resolve(path.dirname(require.resolve('three')),'../..')],entryPoints:[folder+'/inspector.mjs'],bundle:true,write:false,minify:true,format:'iife',target:'es2022'}).outputFiles[0].text
const license=fs.readFileSync(path.resolve(path.dirname(require.resolve('three')),'../LICENSE'),'utf8')
fs.writeFileSync(out,html.replace('__MARK__',()=>mark).replace('__DATA__',()=>JSON.stringify(payload)).replace('__CODE__',()=>'/*! Three.js\n'+license+'*/\n'+js.replaceAll('</script','<\\/script')))
console.log(out,fs.statSync(out).size)
