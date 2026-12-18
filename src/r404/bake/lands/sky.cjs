// Farther than the jeweled shore. Integrate a bank of clouds, including
// attenuation along the lighting direction, once at authoring time.
'use strict';
const path=require('node:path'),sharp=require('sharp');
const {sin,cos,exp,floor,abs,pow,min,max,sqrt,PI}=Math;
const dir=path.resolve(process.argv[2]),W=768,H=320;
let seed=9751;
const rand=()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
const field=Float32Array.from({length:65536},rand);
const s=t=>t*t*(3-2*t),sat=x=>min(1,max(0,x));
function noise(x,y,z){
  const i=floor(x),j=floor(y),k=floor(z);
  const a=i+71*j+1973*k,u=s(x-i),v=s(y-j),w=s(z-k);
  const l0=field[a&65535]*(1-u)+field[(a+1)&65535]*u;
  const l1=field[(a+71)&65535]*(1-u)+field[(a+72)&65535]*u;
  const l2=field[(a+1973)&65535]*(1-u)+field[(a+1974)&65535]*u;
  const l3=field[(a+2044)&65535]*(1-u)+field[(a+2045)&65535]*u;
  return ((1-v)*l0+v*l1)*(1-w)+((1-v)*l2+v*l3)*w;
}
function density(x,y,z){
  let d=.61-.82*y+.334*x*x-.53*(z-.4)*(z-.4);
  d+=noise(4*x,5*y,6*z)-.652;
  d+=.43*(noise(8.12*x,10.44*y,12.34*z)-.5);
  if(d<-.168)return 0;
  d+=.223*(noise(16.8*x,21.22*y,26*z)-.5);
  d+=.101*(noise(32.1*x,43.87*y,51*z)-.5);
  d+=.038*(noise(66.22*x,86.1*y,105*z)-.5);
  return max(0,d);
}
const raw=Buffer.alloc(W*H*3);
for(let j=0;j<H;j++)for(let i=0;i<W;i++){
  const u=i/W,v=1-j/H,x=(u-.5)*2;
  let T=1,R=0,G=0,B=0;
  const jitter=rand()*.018;
  for(let k=0;k<55;k++){
    const z=k*.018+jitter,px=x*(1+.214*z),py=v*(1+.09*z);
    const d=density(px,py,z);
    if(!d)continue;
    const q=1-exp(-d*1.08);
    let a=0;
    for(const t of [.042,.094,.178,.298])a+=t*density(px+.43*t,py+.79*t,z+.42*t);
    const direct=exp(-17*a),thin=exp(-9*d);
    R+=(.52+.53*direct+.23*thin+.065*z)*T*q;
    G+=(.63+.287*direct+.116*thin+.045*z)*T*q;
    B+=(.732+.12*direct+.111*thin+.067*z)*T*q;
    T*=1-q;
    if(T<.006)break;
  }
  const high=sat(v+.097*x*x-.061);
  const w=pow(noise(4*x,21*v,.91)*noise(6*x,45*v,.25),3)*.36;
  const crest=pow(.5+.5*cos(39*Math.atan2(x,1.5-v)),5)*.075;
  const light=w+crest;
  R+=T*(.962-.874*high+light);
  G+=T*(.882-.447*high+light);
  B+=T*(.736+.034*high+light);
  const idx=(j*W+i)*3;
  raw[idx]=Math.round(255*sat(R));raw[idx+1]=Math.round(255*sat(G));raw[idx+2]=Math.round(255*sat(B));
}
// Two continuous distant cities at different elevations. These are
// backlit and below the high-contrast relief of the central buildings.
const paths=[];
for(const [row,colour] of [[0,'#8b94a6'],[1,'#5c818a']]){
  let chain='';
  for(let x=-20;x<W+20;){
    const edge=abs(2*x/W-1);
    const y=H*(.784+.046*row-.115*edge+.023*sin(x/64));
    const h=(.26+.69*edge)*(18+rand()**2*135)/(1+row*.37),r=5+rand()*9;
    const roof=3+floor(rand()*4),base=h*.29;
    chain+='M'+(x-r)+','+H+'V'+y+'h'+(.55*r)+'v-'+base;
    for(const sign of [-1,1]){
      const p=[];
      for(let k=0;k<roof;k++){
        const a=k/roof,t=y-base-h*.52*a,r0=r*(1.19-.73*a);
        p.push([x+sign*r0*.547,t],[x+sign*r0,t+.014*h],[x+sign*r0*1.08,t-.028*h],[x+sign*r0*.464,t-.063*h]);
      }
      const q=sign<0?p:p.reverse();
      if(sign>0)chain+=' L'+x+','+(y-h);
      chain+=' L'+q.map(pt=>pt.join(',')).join(' ');
    }
    chain+=' V'+y+' H'+(x+r)+' V'+H+'Z';
    x+=1.58*r;
  }
  paths.push('<path d="'+chain+'" opacity=".36" fill="'+colour+'"/>');
}
const veil=Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="768" height="320">'+paths.join('')+'</svg>');
sharp(raw,{raw:{width:W,height:H,channels:3}}).composite([{input:veil}]).png().toFile(path.join(dir,'sky.png'));
