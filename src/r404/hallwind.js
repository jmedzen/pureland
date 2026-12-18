// T12 no.360, scroll II, 273c15–19. Assembly, wind through the four
// quarters, five tones, then flowers borne on the wind. The tuning, timing
// and choreography are interpretations. Use the existing passage reader.
const hallWind404=(()=>{
  const {abs,min,max,sin,cos,atan2,hypot,PI}=Math;
  const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
  const trees=realm402.treeSets.flat();
  const source='《佛說無量壽經》卷下・節錄';
  TEXT.gather404={t:'無量壽佛為諸聲聞、菩薩大眾頒宣法時，都悉集會七寶講堂，廣宣道教，演暢妙法。',s:source,place:'七寶講堂 · 聞法'};
  TEXT.fourWinds404={t:'即時四方自然風起，普吹寶樹出五音聲。',s:source,place:'四方風起 · 五音'};
  TEXT.offeringRain404={t:'雨無量妙華隨風周遍，自然供養如是不絕。',s:source,place:'妙華供養'};

  // A quarter's sound source and first impulse are the same physical
  // crown. Prefer a nearby tree on the intended bearing to a distant one.
  function site(x,z,yaw,hall,group){
    const voices=[];
    for(let j=0;j<4;j++){
      const a=yaw+j*PI/2+(hall?0:PI/4);
      let best=Infinity,chosen;
      for(const [X,,Z] of trees){
        const dx=X-x,dz=Z-z,d=hypot(dx,dz);
        const q=(dx*sin(a)+dz*cos(a))/max(.1,d);
        const score=d+64*(1-q)+(q<.701?144:0);
        if(d>4&&score<best){best=score;chosen={x:X,z:Z,angle:atan2(dx,dz)};}
      }
      voices.push(chosen);
    }
    return {x,z,fx:sin(yaw),fz:cos(yaw),hall,group,voices};
  }
  const sites=[guanyin404.model,maitreya404.model].map(m=>site(m.x,m.z,m.yaw,true,null));
  for(const g of assembly404.groups)sites.push(site(g.x,g.z,g.rot,false,g));

  const wind=new THREE.Vector4(0,0,0,0);
  daylight403.crown.uniforms.uHallWind404={value:wind};
  const state={stage:'',age:0,site:null,wind:0,tones:0,count:0,manual:false};
  const near=(s,p,d)=>abs(p.x-s.x)<d&&abs(p.z-s.z)<d;
  const forward=(s,p)=>(p.x-s.x)*s.fx+(p.z-s.z)*s.fz;
  const side=(s,p)=>(p.x-s.x)*s.fz-(p.z-s.z)*s.fx;
  function approach(s,p){
    if(!near(s,p,29)||p.y>(s.hall?6.8:5.8)||p.y<.2)return false;
    const f=forward(s,p);
    return f>(s.hall?4.4:2.8)&&f<28&&abs(side(s,p))<(s.hall?7.1:11.1);
  }
  // Aiming at the throne or the teacher invites the same response as
  // stopping to listen. No interaction cone over windows, aisles, or sky.
  function pick(p,ell,limit){
    if(roam.review.stop)return null;
    for(const s of sites){
      if(!approach(s,p))continue;
      const {x,z,hall}=s;
      const y=hall?6.15:3.07;
      const t=hall?min(ell(x,2.57,z,3.82,1.31,3.82,limit),ell(x,y,z,2,4.53,2,limit)):
        min(ell(x,1.76,z,2.83,.618,2.83,limit),ell(x,y,z,.84,1.94,.84,limit));
      if(t>=limit)continue;
      let blocked=false;
      if(hall){
        const [hx,hz]=lecture404.site;
        for(const [u,v] of lecture404.columns){
          const X=Math.sign(x)*(hx-v*lecture404.unit),Z=hz+u*lecture404.unit;
          if(ell(X,6.7,Z,.85,12,.85,t)<t){blocked=true;break;}
        }
      }else{
        const {first,n}=s.group;
        for(let i=first+1;i<=first+n;i++){
          const q=assembly404.slots[i];
          if(ell(q.x,1.655,q.z,.84,1.67,.84,t)<t){blocked=true;break;}
        }
      }
      if(!blocked)return {site:s,t,center:new THREE.Vector3(x,y,z)};
    }
    return null;
  }

  // Ring only on the live bus, one strike at a time. Leaving the hall,
  // pausing, or muting never leaves a queue of notes in wall-clock time.
  function ring(p,note,gain){
    const ac=audio.ctx;
    if(!audio.on||!ac||!audio.bus||!audio.pan404||ac.state==='suspended')return;
    const start=ac.currentTime+.013,root=440*2**((note-69)/12),out=audio.pan404(p.x,p.z);
    const partials=[[1,.064,3.7],[2.009,.194*.064,2.07],[3.055,.077*.064,1.12]];
    for(const [ratio,level,tail] of partials){
      const o=ac.createOscillator(),v=ac.createGain();
      o.frequency.value=root*ratio;
      v.gain.setValueAtTime(0,start);
      v.gain.linearRampToValueAtTime(gain*level,start+.039);
      v.gain.exponentialRampToValueAtTime(.0001,start+tail);
      o.connect(v);v.connect(out);o.start(start);o.stop(start+tail+.02);
    }
  }
  let onset=-100,dwell=0,inside=null,heard=null,echo=-100;
  function listen(s,t,manual){
    // A second tap answers softly at the base rather than resetting a verse.
    if(state.site===s&&t-onset<24){
      if(!manual||t-echo<1.65)return false;
      echo=t;state.manual=true;ring(s,69,.67);return true;
    }
    onset=t;echo=t;heard=s;
    state.site=s;state.age=0;state.wind=state.tones=0;
    state.stage='teaching';state.manual=manual;state.count++;
    ring(s,50,.81);
    return true;
  }
  function end(){
    state.site=null;state.stage='';state.wind=0;
    wind.set(0,0,0,0);
  }
  const notes=[62,69,66,71,76],firstTone=4.8,interval=1.55;
  function update(t,dt){
    const eye=camera.position;
    if(ceremony404.active||ritualOn||S6.pg?.lock||roam.review.stop){
      end();inside=heard=null;dwell=0;return;
    }
    if(heard&&(!near(heard,eye,33)||eye.y>15))heard=null;
    if(!state.site){
      if(!roam.ready()||window.__pureLand?.paused)return;
      let next=null;
      for(const s of sites){
        if(s===heard||!approach(s,eye)||forward(s,eye)>(s.hall?19.6:17.9)||abs(side(s,eye))>(s.hall?5.13:8.7))continue;
        const v=camera.matrixWorld.elements;
        if(v[8]*s.fx+v[10]*s.fz>.62){next=s;break;}
      }
      if(inside!==next){inside=next;dwell=0;}
      if(!next||(dwell+=dt)<1.17)return;
      listen(next,t,false);
    }
    const s=state.site,age=state.age=t-onset;
    if(age>=24||age<0||!near(s,eye,34)||eye.y>20){end();inside=null;dwell=0;return;}
    state.stage=age<4?'teaching':age<10.7?'wind':'offering';
    const a=(age-firstTone)/interval;
    while(state.tones<5&&state.tones<=a){
      const i=state.tones++;
      if(a-i<.57&&roam.ready())ring(s.voices[i%4],notes[i],.89-.053*i);
    }
    // Each lobe arrives on the picked tree. Between notes, interpolate
    // bearings by the short arc, avoiding a discontinuity at north.
    const beat=max(0,min(4,a)),j=Math.floor(beat);
    const from=s.voices[j%4].angle,delta=s.voices[(j+1)%4].angle-from;
    const turn=from+atan2(sin(delta),cos(delta))*smooth(beat-j);
    const force=smooth((age-3.14)/1.62)*(1-smooth((age-11)/7));
    state.wind=force*(.8+.2*cos(a*PI*2));
    const strength=reduceMotion?0:state.wind;
    wind.set(s.x,s.z,sin(turn)*strength,cos(turn)*strength);
    shared.uWind.value=max(shared.uWind.value,.98*strength);
  }
  function passage(){
    if(!state.site)return null;
    if(state.stage==='teaching')return state.site.hall?['gather404']:['assembly'];
    return [state.stage==='wind'?'fourWinds404':'offeringRain404'];
  }

  // Reuse the six rain meshes and their shadow, reflection and LOD budgets.
  // Three-dimensional arcs descend on either side of the clear centre line.
  const petals=[];
  const tints=['ffda8b','ff617e','fff2d2','ffb338','ff798d','76ede0','ffbc80','fff3bc','ff78a5']
    .map(hex=>new THREE.Color('#'+hex));
  let seed=373;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let i=0;i<84;i++){
    const direction=i%4,a=direction*PI/2;
    petals.push({direction,start:i<6?.22+i*.464:3.78+direction*interval+random()*6.17,
      rank:random(),s:(i+(i>>2))%2?1:-1,lane:random(),depth:random(),lift:random(),
      speed:.768+.51*random(),r:.138+.206*random(),kind:i%3?1:0,tint:tints[i%tints.length],
      phase:random()*PI*2,spin:.457*(random()-.5),azimuth:a+random(),lean:.47+.506*random(),
      eddy:.71+.47*random(),glide:0,x:0,z:0,h:0});
  }
  function rain(eye,density,emit){
    const {site:s,age}=state;
    if(!s)return;
    const {hall,fx,fz}=s;
    const fade=smooth((24-age)/3.8),rate=reduceMotion?.3:1;
    const floor=hall?lecture404.platform:0;
    for(const q of petals){
      const dt=age-q.start;
      if(dt<=0||q.rank>density*(reduceMotion?.42:1))continue;
      const height=6.42+q.lift*5.67;
      const life=min(dt*rate,height/q.speed);
      const wave=life*.592+q.phase,reach=min(1,life*.25);
      const lateral=q.s*((hall?2.66:3.04)+q.lane*(hall?3.14:6.3)+.576*sin(wave));
      const depth=(hall?4.41:.68)+q.depth*(hall?5.07:13.85)+.598*cos(wave);
      const h=floor+height-dt*rate*q.speed;
      if(h<floor-1.8)continue;
      const drift=(hall?.82:1.12)*reach;
      const u=lateral-drift*sin(q.azimuth);
      const v=depth-drift*cos(q.azimuth);
      const x=s.x+u*fz+v*fx,z=s.z-u*fx+v*fz;
      let alpha=fade*smooth(dt/1.17);
      if(!hall&&h<6.14){
        const {first,n}=s.group;
        for(let i=first;i<=first+n;i++){
          const seat=assembly404.slots[i];
          const distance=hypot(x-seat.x,z-seat.z);
          const width=i===first?1.7+1.28*smooth((3-h)*1.6):1.31+.91*smooth((1.82-h)*1.7);
          const top=i===first?5.24:3.66;
          alpha*=smooth(max(distance-q.r-width,h-top-q.r)/.58);
          if(alpha<.02)break;
        }
      }else if(hall){
        // Keep even the low flowers outside the lotus and above its base.
        alpha*=smooth((hypot(u,v)-q.r-3.97)/.79);
      }
      if(alpha>.02)emit(q,x-eye.x,h,z-eye.z,alpha,false,floor);
    }
  }
  return {sites,state,update,listen,pick,rain,passage};
})();
