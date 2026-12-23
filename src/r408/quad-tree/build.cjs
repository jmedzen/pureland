'use strict'
// Build private offline pages from the R408 entry point without changing it.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const folder=__dirname,dir=path.join(folder,'gen')
const src=k=>fs.readFileSync(path.join(folder,k),'utf8')
const data=k=>fs.readFileSync(path.join(dir,k),'base64')
const original=fs.readFileSync(path.join(dir,'reference.html'),'utf8')
const inspection=JSON.parse(src('views.json'))
const {renderer,compactLighting}=require('./bundle.cjs')
const code=renderer+'\n'+src('trial.js')
function build(lean,file){
  let html=lean?compactLighting(original,dir):original
  const payload={atlas:data('facet.z')}
  for(const k of lean?['ctrl','near']:['raw','ctrl','near','high']){
    payload[k]={data:data(k+'.qz'),meta:require(path.join(dir,k+'.meta.json'))}
  }
  function substitute(find,body){
    assert.equal(html.split(find).length,2,find)
    html=html.replace(find,()=>body)
  }
  const options=inspection.map(d=>'<option value="'+d.key+'">'+d.name+' ▾</option>').join('')
  let panel=src('panel.html').replace('<option value="fruitLight">',options+'<option value="fruitLight">')
  const decoder=src('decoder.js')
  let runtime
  if(lean){
    payload.anchors=data('anchors.z')
    panel=panel.replace(/<button type="button" data-qmode="(?:raw|base|ctrl|high)">[^<]+<\/button>/g,'')
      .replace('repeat(3,1fr)','repeat(2,1fr)').replace('R408　七寶樹','R408　輕量寶樹')
    const boot=src('lean.js').replace('__PACKAGE__',()=>JSON.stringify(payload))
    substitute('const grove408=null;',decoder+'\n'+boot)
    runtime=code+'\nawait installQuadStudy408(grove408.payload,grove408);'
  }else{
    runtime=decoder+'\n'+code+'\nawait installQuadStudy408('+JSON.stringify(payload)+');'
  }
  substitute('<body class="welcome404">','<body class="welcome404">\n'+panel)
  const home="const home=list.find(d=>compare?d.key==='thrones':window.location?.hash==='#view='+d.key);"
  substitute(home,home.slice(0,-1)+"||list.find(d=>d.key==='tree');")
  const insert="await arrival404.stage(96,'繪製光影');"
  substitute(insert,runtime+'\n'+insert)
  fs.writeFileSync(file,html)
  console.log('Local trial',file,Buffer.byteLength(html))
}
build(false,process.env.OUTPUT||path.join(dir,'trial.html'))
build(true,process.env.LEAN||path.join(dir,'lean.html'))
