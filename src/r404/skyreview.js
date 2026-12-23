// Use the moving pilgrim in the world itself. Walking, rising or leaving
// flight releases the camera in place. No hidden studio model is swapped in.
function processionReview404(T,canopy,button){
  const stops=[];
  let hero=flight404.hero;
  const at=new T.Vector3();
  let preset=null,heading=0,tracking=false;
  function stop(key,name,desc,angle,radius,level,y,z,focus){
    const d={key,name,desc,sel:'pilgrim404',angle:angle*Math.PI/180,radius,level,cy:y,cz:z,plane:focus};
    const delta=hero.a+d.angle;
    d.yaw=delta;d.pitch=Math.atan2(y-level,radius);
    d.x=hero.p.x+hero.s*(z*Math.sin(hero.a)+radius*Math.sin(delta));
    d.z=hero.p.z+hero.s*(z*Math.cos(hero.a)+radius*Math.cos(delta));
    d.y=hero.p.y+hero.s*level-EYE;d.focus=hero.s*focus;
    stops.push(d);
  }
  stop('pilgrim','乘蓮菩薩','隨行環看',-14,1.546,.591,.409,0,1.39);
  stop('tiara','菩薩慈顏','眉目與寶冠',19,1.456,.736,.767,.021,1.352);
  hero=flight404.pensive;flight404.seek(0,flight404.arrival);
  stop('contemplation','思惟垂眸','側觀眉眼',73,1.222,.772,.725,.09,1.138);
  hero=flight404.hero;flight404.seek(0);
  stop('offering','天妙華','捧華供養',-19,.38,.532,.444,.252,.334);
  stop('posture','捧華儀態','肩臂與坐姿',31,.854,.534,.442,.067,.742);
  stop('stole','天衣披帛','側觀飛行',69,1.653,.797,.39,-.205,1.478);
  stop('underside','蓮底寶飾','仰看覆蓮',-19,1.273,-.746,.097,0,1.166);
  stop('procession','十方來覲','雲上遠觀',148,3.186,1.645,.436,0,2.88);
  // These are the actual walkers in the first group at the great pool.
  // Place the camera on the open side of the lane for each true profile.
  function place(d,actor){
    const {p,s,a}=actor;
    d.yaw=a+d.angle;
    d.x=p.x+s*(d.cz*Math.sin(a)+d.radius*Math.sin(d.yaw));
    d.z=p.z+s*(d.cz*Math.cos(a)+d.radius*Math.cos(d.yaw));
    d.pitch=Math.atan2(d.cy-d.level,d.radius);
    d.y=Math.max(.04,p.y+s*d.level-EYE);
    d.focus=s*d.plane;
  }
  const pair={key:'padmaPair',name:'雙尊經行',desc:'白衣與紅衣觀音同行',sel:'padma404',
    walker:'pair',angle:0,radius:1.79,level:.583,cy:.507,cz:.026,lens:.589,plane:1.738};
  place(pair,padma404.centre);stops.push(pair);
  for(const actor of padma404.leaders){
    const {title,blue}=actor,dir=blue?-1:1;
    function lotus(suffix,label,desc,degrees,radius,level,cy,cz,lens,plane){
      const d={key:(blue?'padmaBlue':'padma')+suffix,name:label,desc,sel:'padma404',
        walker:blue?'blue':'red',angle:degrees*Math.PI/180,radius,level,cy,cz,lens,plane};
      place(d,actor);stops.push(d);
    }
    const face=blue?.889:.878;
    lotus('',title,blue?'蓮池經行 · 含苞':'蓮池經行 · 開敷',0,1.407,.546,.512,.025,.687,1.352);
    lotus('Face',title+' · 正面','垂眸與眉心',0,.583,face,face,.031,.351,.549);
    lotus('Quarter',title+' · 斜側','四十五度看眉眼',dir*45,.571,face,face,.028,.366,.537);
    lotus('Side',title+' · 側面','正側看鼻唇輪廓',dir*90,.568,face,face,.026,.378,.544);
    lotus('Back',title+' · 背面','髮髻與披帛',dir*180,1.407,.546,.512,-.018,.687,1.352);
  }
  function leave(){
    if(!preset)return;
    button.hidden=true;button.setAttribute('aria-pressed','false');
    button.querySelector('span').textContent='環看';
    preset=null;tracking=false;
  }
  function recenter(){
    if(!preset){canopy.recenter();return;}
    player.yaw=hero.a+preset.angle;heading=hero.a;
    player.pitch=preset.pitch;
    lens404.reset();MIRROR.invalidate();RT.reset=true;
  }
  const rider=d=>d===pair?padma404.centre:d.walker?padma404.leaders[d.walker==='blue'?0:1]:
    d.key==='contemplation'?flight404.pensive:flight404.hero;
  // Turn round one moving figure, from the framing of one stop to the next.
  // Interpolate the orbit itself, so the camera never crosses the body.
  const turning={turn:{from:'',to:'',u:0}};
  function canTurn(a,b){
    if(!tracking||preset!==a||!stops.includes(b)||rider(a)!==rider(b))return false;
    return !!a.walker||hero.u<.86;
  }
  function turn(a,b,u){
    const d=turning,mix=k=>T.MathUtils.lerp(a[k]??1,b[k]??1,u);
    Object.assign(d,{key:'turn',name:b.name,desc:b.desc,sel:b.sel,walker:a.walker&&b.walker});
    for(const k of ['angle','radius','level','cy','cz','lens','plane'])d[k]=mix(k);
    Object.assign(d.turn,{from:a.key,to:b.key,u});
    d.near=T.MathUtils.lerp(+(a.radius<1),+(b.radius<1),u);
    preset=d;heading=hero.a;
    player.yaw=hero.a+d.angle;player.pitch=Math.atan2(d.cy-d.level,d.radius);
  }
  function reset(d,soft=false){
    leave();canopy.reset(d);
    if(!stops.includes(d))return;
    if(d.walker){
      hero=rider(d);
      place(d,hero);
    }else{
      const side=d.key==='contemplation';
      hero=side?flight404.pensive:flight404.hero;
      if(!soft)flight404.seek(simT,side?flight404.arrival:0);
    }
    preset=d;tracking=true;heading=hero.a;
    at.set(d.x,d.y+EYE,d.z);
    button.hidden=false;button.setAttribute('aria-pressed','true');
    button.querySelector('span').textContent='退出隨行';
  }
  button.addEventListener('click',()=>{
    if(!preset){canopy.toggle();return;}
    button.blur();leave();tip('自由飛行',1300);
  });
  function tick(){
    if(!preset){canopy.tick();return;}
    if(!player.flying||S6.pg?.lock||ritualOn||
       Math.hypot(player.x-at.x,player.feet+EYE-at.y,player.z-at.z)>.0001){
      leave();return;
    }
    if(preset.walker){
      const d=preset,{p,s,a,gait}=hero;
      const q=player.yaw+=a-heading;heading=a;
      const phi=player.pitch=T.MathUtils.clamp(player.pitch,-.71,.54);
      const near=d.near??+(d.radius<1);
      const range=Math.hypot(d.radius,d.cy-d.level);
      const r=range*Math.cos(phi);
      // A close inspection uses a stabilised pivot just behind the eyes.
      // The free-flight collision body stays above the glass even when
      // the optical centre is at the figure's eye level.
      const dx=near*.9*gait.z,dy=near*.9*gait.w;
      player.x=p.x+s*(d.cz*Math.sin(a)+dx*Math.cos(a)+r*Math.sin(q));
      player.z=p.z+s*(d.cz*Math.cos(a)-dx*Math.sin(a)+r*Math.cos(q));
      const y=Math.max(.12,p.y+s*(d.cy+dy-range*Math.sin(phi)));
      player.y=Math.max(EYE+.04,y);player.feet=player.y-EYE;
      at.set(player.x,player.y,player.z);
      camera.position.set(player.x,y,player.z);camera.rotation.set(phi,q,0,'YXZ');
      lens404.aim({x:player.x,y:y-EYE,z:player.z,yaw:q,pitch:phi,focus:s*d.plane,track:true,
        aperture:d===pair?.019:d.radius<1?.0096:.022});
      return;
    }
    if(hero.u>.912||hero.u<.62){
      leave();tip('已抵達三聖前方，現在可自由飛行',2600);return;
    }
    const {p,s,a}=hero,d=preset;
    const range=Math.hypot(d.radius,d.cy-d.level);
    const q=player.yaw+=a-heading;heading=a;
    const phi=player.pitch=Math.max(-1.29,Math.min(1.29,player.pitch));
    const planar=range*Math.cos(phi);
    player.x=p.x+s*(d.cz*Math.sin(a)+planar*Math.sin(q));
    player.z=p.z+s*(d.cz*Math.cos(a)+planar*Math.cos(q));
    player.y=p.y+s*(d.cy-range*Math.sin(phi));player.feet=player.y-EYE;
    at.set(player.x,player.y,player.z);
    camera.position.copy(at);camera.rotation.set(phi,q,0,'YXZ');
    lens404.aim({x:at.x,y:player.feet,z:at.z,yaw:q,pitch:phi,focus:s*d.plane});
  }
  return {stops,reset,tick,recenter,canTurn,turn,leave,get active(){return tracking||canopy.active;},get stop(){return preset||canopy.stop;},
    get fit(){return canopy.fit;},get tracking(){return tracking;}};
}
