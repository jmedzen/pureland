// Pin the throne and canopy, including the source markers. The guests and
// offerers use sangha417, and the independent triad checks cover the painted GLBs.
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const digest=s=>require('node:crypto').createHash('sha256').update(s).digest('hex');
module.exports=source=>{
  function section(first,last){
    const i=source.indexOf(first),j=source.indexOf(last,i);
    assert(i>=0&&j>i,'Missing figure section '+first);
    return source.slice(i,j);
  }
  const throne=section('/* ---------- 第四階段','/* ---------- 第五階段');
  assert.equal(digest(throne),'5d848580eb2a25bb313884c1aaf7428e20fbe05c5724630b8f81018ebc0f19b6',
    'Protected throne or canopy changed');
  const seats=section('/* ---------- 第五階段：','/* ---------- 天雨');
  assert.equal(digest(seats),'677e1a45785a43aaaeda28a481bda8b0848bb1f9dbe9f62ea586fd0187645ea8',
    'Protected seats, lights or nimbus changed');
  let actors=section('/* ---------- 觀經第五觀：其摩尼水','/* ---------- player & controls');
  for(const name of ['src/figures/walkers/walkers.js','src/figures/pilgrims/routes.js']){
    const body=fs.readFileSync(path.resolve(__dirname,'../..',name),'utf8').trimEnd();
    const embedded='// BEGIN '+name+'\n'+body+'\n// END '+name;
    assert.equal(actors.split(embedded).length,2,'Re-embed '+name);
    actors=actors.replace(embedded,'// '+name);
  }
  assert.equal(digest(actors),'82e360b310ce92d189d07bc9c22a00b512cb1a9117af843b94cb6c8995e25b25',
    'Protected water, assembly or actor section changed');
};
