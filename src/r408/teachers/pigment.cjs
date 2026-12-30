// Build the diffuse material of the replacement eye and lip surfaces. Local
// coordinates run in half-widths. This runs while packing, never per frame.
'use strict';
const fs = require('node:fs');
const {name,boxes} = JSON.parse(process.argv[2]);
const w = name==='wenshu';
const clamp = x=>Math.min(1,Math.max(0,x));
const smooth = (a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
const mix = (a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
const bell = x=>Math.exp(-x*x);
const base = w?[243,206,181]:[245,203,178];
const tone = (a,k)=>a.map(v=>v+k);

function eye(x,y,upper,lower,side,skin){
  const a=Math.abs(x),edge=1-smooth(.86,1.06,a),t=y-upper,h=y-lower;
  const cover=(1-smooth(1.04,1.39,a))*(1-smooth(.295,.57,Math.abs(y-.05-.069*x)));
  if(!cover)return skin;
  const warmth=bell((y+.09)/.38)*edge;
  const clay=tone(base,3*bell((x+.08)/.67)-4*x*x+2*y);
  let c=mix(clay,[222,163,135],.32*warmth);
  c=mix(c,[255,229,202],.36*edge*bell((h+.108)/.038));
  c=mix(c,[185,119,102],.35*edge*bell((h+.079)/.068));
  c=mix(c,[132,78,60],.62*edge*bell((h+.017)/.030));
  c=mix(c,[162,108,83],.28*edge*bell((t-.114-.042*bell((x-.04)/.6))/.038));
  c=mix(c,[253,230,211],.34*edge*bell((t-.081)/.034));
  const open=smooth(-.025,.031,h)*(1-smooth(-.017,.025,t))*(1-smooth(.724,.978,a));
  if(open){
    const pearl=tone([239,223,211],-33*bell(t/.095)-17*a*a);
    const u=x+(w ? .10 : .081), v=y-.143;
    const d=Math.hypot(u/(w ? .47 : .485),v/.410);
    const iris=1-smooth(.89,1.034,d);
    const glow=bell((d-.782)/.242)*smooth(-.02,.18,-y);
    const ink=mix([18,20,26],[81,55,46],.47*glow);
    const catchlight=bell((u+.185*side)/.054)*bell((y+.025)/.039);
    const sky=bell((u+.19*side)/.163)*bell((y+.04)/.065);
    const pupil=mix(ink,[222,211,194],.324*catchlight+.11*sky);
    c=mix(c,mix(pearl,pupil,iris),open);
  }
  const lash=smooth(-1.035,-.86,x)*(1-smooth(.78,1.13,x));
  const width=(w ? .045 : .042)-.012*a*a;
  c=mix(c,[137,87,72],lash*.5*bell((t-.012)/.085));
  c=mix(c,[51,39,38],lash*(1-smooth(width*.42,width*1.27,Math.abs(t+.006))));
  c=mix(c,[169,108,85],.4*bell((x+.962)/.05)*bell((y+.007)/.068));
  return mix(skin,c,cover);
}

function lips(x,y,line,skin){
  const a=Math.abs(x),h=y-line;
  const cover=(1-smooth(1.1,1.38,a))*(1-smooth(.45,.66,Math.abs(y+.025)));
  if(!cover)return skin;
  const bow=(w ? .169 : .176)+.039*bell((a-.34)/.185)-.026*bell(a/.169);
  const high=bow*clamp(1-(a/.84)**2);
  const low=((w ? .372 : .339)+.85*line)*clamp(1-(a/(w ? .805 : .792))**2)**.85;
  const taper=1-smooth(.64,.884,a);
  let c=tone(base,3*bell(x/.75)-2*a*a);
  c=mix(c,[216,154,129],.31*bell((a-.98)/.186)*bell((h+.015)/.121));
  c=mix(c,[149,93,82],.27*taper*bell((h+low+.035)/.049));
  const colour=smooth(-low-.056,-low+.051,h)*(1-smooth(high-.054,high+.047,h))*taper;
  const lower=tone(w?[232,169,159]:[234,167,156],10*bell((x-.067)/.383)*bell((h+.187)/.099));
  const upper=w?[217,148,141]:[222,145,135];
  c=mix(c,mix(lower,upper,smooth(-.068,.048,h)),colour);
  const ends=1-smooth(.803,1.044,a);
  c=mix(c,[154,88,80],ends*.57*bell(h/.066));
  c=mix(c,[139,77,72],ends*.49*bell(h/.032));
  c=mix(c,[150,91,77],.46*bell((a-.974)/.067)*bell((h+.003)/.043));
  return mix(skin,c,cover);
}

function brow(x,y,u,v,skin){
  // Follow the continuous arc of the opposite brow only at the temple.
  const mask=smooth(2458,2467,x)*(1-smooth(2498,2510,x))*smooth(2046,2049,y)*(1-smooth(2064,2068,y));
  return mix(skin,sample(u,v+1.22),mask);
}

// The source material is followed by a surface sample for each new texel.
// Six floats give local x/y, source UV in texels, and the two contour heights.
// The eyebrow uses the last pair for UVs on the opposite brow.
const raw=fs.readFileSync(0),side=4096;
const bytes=raw.subarray(0,side*side*3);
const points=new Float32Array(raw.buffer,raw.byteOffset+bytes.length,(raw.length-bytes.length)/4);
function sample(u,v){
  const x=Math.floor(u-.5),y=Math.floor(v-.5),a=u-x-.5,b=v-y-.5;
  if(x<0||x+1>=side||y<0||y+1>=side)throw Error('UV outside source material');
  const m=(y*side+x)*3,n=m+3*side;
  return [0,1,2].map(i=>(1-b)*(bytes[m+i]*(1-a)+bytes[m+3+i]*a)+b*(bytes[n+i]*(1-a)+bytes[n+3+i]*a));
}
let i=0;
for(const [part,[X,Y,W,H]] of boxes.entries()){
  for(let j=0;j<H;j++)for(let k=0;k<W;k++){
    const x=points[i++],y=points[i++],skin=sample(points[i++],points[i++]);
    const u=points[i++],l=points[i++];
    const c=part===3?brow(x,y,u,l,skin):part===2?lips(x,y,u,skin):eye(x,y,u,l,part?1:-1,skin);
    let off=((Y+j)*side+(X+k))*3;
    for(const v of c)bytes[off++]=Math.round(v);
  }
}
if(i!==points.length)throw Error('Unexpected material sample count');
fs.writeFileSync(1,bytes);
