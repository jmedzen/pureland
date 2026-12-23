// Offline execution shares the desktop and touch stubs and figure checks.
// Only the environment and callbacks are exported, never a second copy of Three.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const base=path.resolve(__dirname,'../r402');
const harness=fs.readFileSync(path.join(base,'check.cjs'),'utf8').split('async function run(low)')[0]
 .replace('THREE,LOW,realm402','THREE,LOW,landStage410:typeof landStage410!=="undefined"?landStage410:null,TONGZI,tour404,gatherSights404,sights404,areas404,rest404,tourPaths404,statueSource404:typeof statueSource404!=="undefined"?statueSource404:null,minimap404:typeof minimap404!=="undefined"?minimap404:null,assembly404:typeof assembly404!=="undefined"?assembly404:null,hallWind404:typeof hallWind404!=="undefined"?hallWind404:null,poolTower404:typeof poolTower404!=="undefined"?poolTower404:null,poolGallery404:typeof poolGallery404!=="undefined"?poolGallery404:null,terraces,birds,PERCH,updateBirds,birdFlight404,sanctuarySite404,instruments,maitreya404,guanyin404:typeof guanyin404==="undefined"?null:guanyin404,ceremony404,canopyMount404,floralRoof404,blossomBanners404,flight404,ground404,flowerfall404,LAIJIN,RUYI,lecture404,lectureCraft404,classic404,LOTUS_KINDS,waterPlants404,closeups403,jump,setFlying,controls404,clock,GRAVITY,JUMP_V,joy,plinths404,SIDE_SEAT_Y,MAIN_LIFT,MAIN_DAIS_Y,SIDE_DAIS_Y,SIDE_X,THRONE,holy,streams404,lilies404,lakePlans404,towers,canals404,estates404,houses404,roam,court,gates404,MIRROR,field404,daylight403,sanctuary403,atelier404,treeForm404,sequence404,schemes404,pigment404,tintStone404,walk404,visibility,trees,camera,realm402')
 .replace('w.window=w;', "w.window=w;w.location={hash:''};w.testKeys=[];w.addEventListener=(name,fn)=>{if(name==='keydown')w.testKeys.push(fn);};");
module.exports=vm.compileFunction(harness+String.raw`
return async function run(compact=false){
  const w=env(compact);
  const a=await vm.runInNewContext(script,w,{filename:'pureland.js'});
  return {...a,window:w};
}`,['__dirname','require'])(base,require);
