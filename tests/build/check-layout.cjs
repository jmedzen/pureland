// Confirm the editable modules and the two distributions use the same paths.
// Usage: node tests/build/check-layout.cjs
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {createRequire}=require('node:module');
const root=path.resolve(__dirname,'../..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');

function* files(dir){
  for(const item of fs.readdirSync(path.join(root,dir),{withFileTypes:true})){
    if(item.name.startsWith('.')||['__pycache__','node_modules','gen'].includes(item.name))continue;
    const file=dir+'/'+item.name;
    if(item.isDirectory()){
      assert(!/\d/.test(item.name),'Organize this directory by function: '+file);
      yield* files(file);
    }else if(item.isFile())yield file;
  }
}

function validate(page=read('index.html'),web=read('docs/index.html')){
  const runtime=new Set();
  for(const dir of ['src','tests','screenshots']){
    for(const file of files(dir)){
      // Resolve test helpers and fixtures without launching a browser or the game.
      if(dir==='tests'&&file.endsWith('.cjs')){
        const local=createRequire(path.join(root,file));
        for(const [,ref] of read(file).matchAll(/\brequire\(\s*['"](\.\.?\/[^'"\n]+)['"]\s*\)/g)){
          local.resolve(ref);
        }
      }
      if(dir!=='src'||!file.endsWith('.js'))continue;
      // Quad tools produce their own bundle. The offline sculpture studies
      // and the realm export probe are never runtime modules.
      if(file.startsWith('src/world/trees/quad/')||file==='src/world/realms/bake-lands.js')continue;
      if(file.startsWith('src/figures/sculpture/')){
        assert(!page.includes(read(file).trimEnd()),'Offline builder embedded: '+file);
      }else runtime.add(file);
    }
  }
  const modules=html=>{
    const markers=/^\/\/ BEGIN (src\/(?:[\w-]+\/)*[\w.-]+\.js)\n([\s\S]*?)^\/\/ END \1$/gm;
    const found=new Set();
    for(const [,file,body] of html.matchAll(markers)){
      assert(runtime.has(file),'Unknown module: '+file);
      assert(!found.has(file),'Repeated module: '+file);
      let expected=read(file).replace(/\n+$/,'')+'\n';
      if(file==='src/world/realms/landlight.js'){
        // This one module carries a baked index, supplied by a script on the web.
        const raw=fs.readFileSync(path.join(root,'src/world/realms/lands.bin')).toString('base64');
        let payload="'"+raw+"'";
        if(html===web){
          const id=body.match(/__early496\("(scene\d+)"\)/)?.[1];
          assert(id,'Missing realm geometry part');
          const part=fs.readdirSync(path.join(root,'docs/data')).find(x=>x.startsWith(id+'.'));
          assert(part&&web.includes(part)&&read('docs/data/'+part).includes('"'+raw+'"'),'Stale realm geometry');
          payload='__early496("'+id+'")';
        }
        expected=expected.replace("// LANDS LOD 410\n''","// LANDS LOD 410\n"+payload);
      }
      assert(body===expected,'Rebuild '+file);
      found.add(file);
    }
    assert.deepEqual(found,runtime,'Missing modules in the game');
    return [...found];
  };
  assert.deepEqual(modules(web),modules(page),'Web and offline module order differ');
  console.log(runtime.size,'source modules match the offline and web builds');
}
module.exports=validate;
if(require.main===module)validate();
