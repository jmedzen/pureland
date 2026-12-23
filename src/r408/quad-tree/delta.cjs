'use strict'
const fs=require('fs'),sharp=require('sharp'),assert=require('node:assert/strict');
const input=process.argv[2]||'gen/shots'
const stats=JSON.parse(fs.readFileSync(input+'/stats.json'))
const read=async(k,m)=>await sharp(input+'/'+k+'-'+m+'.png').removeAlpha().raw().toBuffer({resolveWithObject:true})
function metric(A,B){
 assert.deepEqual(A.info,B.info)
 const {width:w,height:h}=A.info,a=A.data,b=B.data
 let sumA=0,sumB=0,mae=0,worst=0,ssim=0,n=0,frac=0
 for(let y=0;y<h;y+=8)for(let x=0;x<w;x+=8){
  let ax=0,ay=0,xx=0,yy=0,xy=0,k=0
  for(let v=y;v<Math.min(y+8,h);v++)for(let u=x;u<Math.min(x+8,w);u++){
   const i=3*(v*w+u),r=a[i],g=a[i+1],s=a[i+2],R=b[i],G=b[i+1],S=b[i+2]
   const H=Math.max(r,g,s),K=Math.max(R,G,S)
   if(H)sumA+=(H-Math.min(r,g,s))/H
   if(K)sumB+=(K-Math.min(R,G,S))/K
   const a1=.2126*r+.7152*g+.0722*s,b1=.2126*R+.7152*G+.0722*S
   const m=(Math.abs(r-R)+Math.abs(g-G)+Math.abs(s-S))/3
   mae+=m;worst=Math.max(worst,m);if(m>8)frac++
   k++;ax+=a1;ay+=b1;xx+=a1*a1;yy+=b1*b1;xy+=a1*b1
  }
  const mx=ax/k,my=ay/k,sa=xx/k-mx*mx,sb=yy/k-my*my,c=xy/k-mx*my
  ssim+=k*(2*mx*my+6.5025)*(2*c+58.5225)/((mx*mx+my*my+6.5025)*(sa+sb+58.5225));n+=k
 }
 const f=x=>+x.toFixed(5)
 return {mad:f(mae/n),changed:f(100*frac/n),ssim:f(ssim/n),satA:f(100*sumA/n),satB:f(100*sumB/n),satDelta:f(100*(sumB-sumA)/n)}
}
;(async()=>{
 const info={},keys=[...new Set(stats.map(s=>s.key))]
 for(const k of keys){
   const base=await read(k,'base')
   const rows=stats.filter(r=>r.key===k)
   const all=info[k]={}
   for(const r of rows){
    assert.deepEqual(rows[0].cam,r.cam)
    const m=r.mode==='base'&&r.pass?'base-repeat':r.mode
    const out=m==='base'?base:await read(k,m)
    const val=metric(base,out)
    all[m]={...val,tri:r.tri,v:r.info.report[0][2],size:r.info.report[0][3],model:r.info.report[0][1],mid:r.info.report[1][1]}
   }
   console.log(k,Object.entries(all).map(([m,v])=>m+'='+v.ssim+'/'+v.mad+'/'+v.satDelta).join(' '))
 }
 fs.writeFileSync(input+'/metrics.json',JSON.stringify(info,null,2))
})().catch(e=>{console.error(e);process.exit(1)})
