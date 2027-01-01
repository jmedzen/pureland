// A pluck excites one string at the actual point touched. Interpolating
// adjacent notes makes a glissando independent of pointer event frequency.
function music404(T,materials){
  const picked=new Float32Array(21).fill(-100);
  const position=new T.Vector2(0,0),current={value:0};
  const tuning=[0,2,4,7,9];
  const harp=new T.ShaderMaterial({side:T.DoubleSide,
    uniforms:{...materials.uniforms,uHarp404:{value:picked},uHand404:{value:position},uNow404:current},
    defines:{...materials.defines,STRINGS404:1},
    vertexShader:atelierVertex404,fragmentShader:atelierFragment404});
  harp.defaultAttributeValues.pathLight=[0,0,0,-1];
  let last=0,sounding=null,played=-10,near=null,automatic=-1;
  function query(a,d,limit){
    for(const estate of houses404.sites){
      if(estate.kind!==2||Math.abs(estate.x-a.x)>14||Math.abs(estate.z-a.z)>14)continue;
      const {s,c,n,x,z}=estate;
      const k=n*d.x+c*d.z;
      if(Math.abs(k)<.037)continue;
      const t=(n*(x-a.x)+c*(z-a.z))/k;
      if(t<=.06||t>Math.min(11.35,limit))continue;
      const X=a.x+t*d.x,Y=a.y+t*d.y,Z=a.z+t*d.z;
      const u=((X-x)*c-(Z-z)*n)/s,v=(Y-estate.y)/s;
      const strings=houses404.plans[2].strings;
      const stride=strings[1][0]-strings[0][0];
      const note=Math.round((u-strings[0][0])/stride);
      if(note<0||note>=strings.length)continue;
      const [,lo,hi]=strings[note];
      if(v<lo-.082||v>hi+.073)continue;
      return {type:'harp',hit:new T.Vector3(X,Y,Z),scale:s,center:new T.Vector3(X,Y,Z),t,note,estate};
    }
    return null;
  }
  function pluck(estate,j,t,level){
    const [u,lo,hi]=houses404.plans[2].strings[j],[x,z]=estate.point(u,0),y=estate.y+(lo+hi)*.5*estate.s;
    if(estate!==sounding){
      picked.fill(-100);sounding=estate;position.set(estate.x,estate.z);
    }
    picked[j]=t;
    const note=38+tuning[j%5]+12*Math.floor(j/5);
    if(audio.on)audio.string404?.(x,z,note,level,Math.max(0,t-simT),y);
  }
  function stroke(hit,previous,manual=true){
    const {estate,note}=hit;
    if(manual)played=simT;
    const n=previous==null?1:Math.abs(note-previous);
    const step=note>previous?1:-1;
    let at=Math.max(simT,Math.min(simT+.079,last));
    for(let j=0;j<n;j++){
      const key=note-step*(n-j-1);
      pluck(estate,key,at,manual?(n===1?.906:.642):.34);
      at+=.022;
    }
    last=at;
  }
  function tick(t){
    current.value=t;
    if(!started||ritualOn||!audio.on||!audio.ctx||t-played<9)return;
    let room=null;
    for(const site of houses404.sites)if(site.kind===2&&Math.hypot(camera.position.x-site.x,camera.position.z-site.z)<9.1*site.s&&camera.position.y<site.y+9*site.s)room=site;
    if(!room){near=null;return;}
    if(room!==near){automatic=t+.871;near=room;}
    if(t<automatic)return;
    const chord=[2,4,6,9,12,11,14],when=[0,.22,.553,.726,1.342,1.711,2.51];
    for(let j=0;j<chord.length;j++)pluck(room,chord[j],t+when[j],.326-.021*j);
    automatic=t+23.371;
  }
  return {harp,query,stroke,tick,picked};
}
const strings404=music404(THREE,daylight403.material);
