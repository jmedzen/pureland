// Byte-level protection for the verified R407 sculpture and assembly.
// The replaceable routes and walkers must match their editable modules.
// The rest is pinned to the published game in Git commit a96792d, but for the
// seated guests, which R417 moved to src/r417/sangha.js.
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const digest=s=>require('node:crypto').createHash('sha256').update(s).digest('hex');
module.exports=source=>{
  function section(first,last){
    const i=source.indexOf(first),j=source.indexOf(last,i);
    assert(i>=0&&j>i,'Missing figure section '+first);
    return source.slice(i,j);
  }
  const triad=section('/* ---------- 第四階段','/* ---------- 天雨');
  // Pinned anew for the smile (R470), then for R522 compact-browser golden triad deferral (blankGolden / deferGolden404; figureGeo unchanged).
  assert.equal(digest(triad),'ac0a7e1011af5bdfc1fc7c420c46c85c32817e77e8887ac6af6a833d2ae1fa03',
    'Protected triad, throne or canopy changed');
  let actors=section('/* ---------- 觀經第五觀：其摩尼水','/* ---------- player & controls');
  for(const [rev,id] of [['r405','walkers'],['r404','routes']]){
    const body=fs.readFileSync(path.join(__dirname,'..',rev,id+'.js'),'utf8').trimEnd();
    const name=rev+' '+id;
    const embedded='// BEGIN '+name+'\n'+body+'\n// END '+name;
    assert.equal(actors.split(embedded).length,2,'Re-embed '+name);
    actors=actors.replace(embedded,'// '+name);
  }
  assert.equal(digest(actors),'46e43daef8f37beeb2b80101ef2bae46c834350d2ab7c3269d03ba652aa9a8e9',
    'Protected water, assembly or actor section changed');
};
