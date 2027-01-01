// Offline step, run once when a model used by the lands changes:
//   node <render tool> page.html out 320x180 high tree --probe src/world/realms/bake-lands.js   (again with --touch)
// It keeps every vertex of the garden's own models and stores only shorter
// triangle lists for them. The page never simplifies anything itself.
'use strict';
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib');
module.exports=async({P,log,warm,argv=process.argv})=>{
  await warm(2);
  const {MeshoptSimplifier:m}=await import('file://'+path.join(process.cwd(),'node_modules/meshoptimizer/meshopt_simplifier.js'));
  await m.ready;
  const layout=argv.includes('--touch')?1:0,file=[],header=[];
  // kind: [triangles close to the visitor, triangles far away or in the mirror]
  const plan={dais:[7000,2200],listener:[13000,2600],tree:[17000,6000],grove:[6200,3000],pagoda7:[14000,4600],pagoda3:[8200,3000],
    far:[3000,1400],isle:[4000,1500],pavilion:[11000,4000],rotunda:[15000,5000],house:[17000,6000],tent:[15000,5000],throne:[12000,4000],buddha:[30000,9000],
    white:[22000,6000],rose:[22000,6000],song:[13000,4000],smile:[13000,4000]};
  for(const [kind,goals] of Object.entries(plan)){
    const g=P.landStage410.model(kind)?.[0];if(!g){log('missing',kind);continue;}
    const a=g.attributes,n=a.position.count,index=Uint32Array.from(g.index.array),p=new Float32Array(n*3),w=new Float32Array(n*7);
    for(let i=0;i<n;i++){
      p[3*i]=a.position.getX(i);p[3*i+1]=a.position.getY(i);p[3*i+2]=a.position.getZ(i);
      const at=[a.normal.getX(i),a.normal.getY(i),a.normal.getZ(i),a.finish?.getX(i)||0,a.jewel?.getX(i)||a.uv?.getX(i)||0,a.jewel?.getY(i)||a.uv?.getY(i)||0,a.jewel?.getZ(i)||0];
      w.set(at,i*7);
    }
    for(const [level,goal] of goals.entries()){
      if(goal*3>=index.length*.94)continue;
      let best=null;
      for(const flags of [[],['Permissive'],['Permissive','Prune']]){
        const [out,e]=m.simplifyWithAttributes(index,p,3,w,7,[.02,.02,.02,.05,.05,.05,.05],null,goal*3,level?.05:.02,flags);
        if(!best||out.length<best[0].length*.93)best=[out,e,flags.join('+')];
        if(out.length<=goal*3*1.1)break;
      }
      const [out,e,how]=best;
      if(out.length>=index.length*.95)continue;
      const offset=file.length;let last=0;
      for(const v of out){const d=v-last;last=v;let c=(d<<1)^(d>>31);c>>>=0;while(c>=128){file.push(128|(c&127));c>>>=7;}file.push(c);}
      header.push([kind,level,layout,n,index.length,out.length,offset]);
      log(kind,level,index.length/3,'→',out.length/3,'error',(e*m.getScale(p,3)).toFixed(3),how);
    }
  }
  const body=Buffer.concat([Buffer.from(JSON.stringify(header)+'\n'),Buffer.from(file)]),out=path.join(__dirname,'lands-'+layout+'.bin');
  fs.writeFileSync(out,zlib.deflateSync(body,{level:9}));log(out,fs.statSync(out).size);
};
