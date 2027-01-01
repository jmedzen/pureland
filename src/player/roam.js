// Orbit the installed model in place. The centre of the hands is in front of
// the body, so it needs its own pivot. Looking around stays first-person unless
// the visitor explicitly chooses this control. Walking or lifting releases it.
function canopyReview404(T,destinations,deva,button){
  const stand=TONGZI.halls[deva.hall],at=new T.Vector3();
  let preset=null,orbit=false,frame=null;
  function reset(d){
    preset=destinations.includes(d)||d?.altar||d?.bloom?d:null;frame=null;orbit=false;
    button.hidden=!preset;
    button.setAttribute('aria-pressed','false');
    button.querySelector('span').textContent='環看';
    if(preset)at.set(preset.x,preset.y+EYE,preset.z);
  }
  function recenter(){
    if(!preset)return;
    const {x,y,z,pitch,yaw}=preset;
    Object.assign(player,{x,z,feet:y,y:y+EYE,pitch,yaw});
    at.set(x,y+EYE,z);
    lens404.aim(preset);MIRROR.invalidate();RT.reset=true;
  }
  function toggle(){
    if(!preset)return;
    button.blur();
    if(orbit){
      orbit=false;frame=null;
      button.setAttribute('aria-pressed','false');
      button.querySelector('span').textContent='環看';
      tip('自由飛行',1240);return;
    }
    const d=preset,hall=d.key==='shrine'||d.key==='tile';
    const hand=d.key==='hands'||d.key==='mani';
    const face=d.key==='face';
    const centre=d.pivot?new T.Vector3(...d.pivot):d.altar?new T.Vector3(...d.altar):hall?stand.p.clone().add(new T.Vector3(0,.452*stand.s,0)):
      hand?deva.mani.clone().add(new T.Vector3(0,d.key==='mani'?.044:-.031,0).multiplyScalar(deva.sz)):
      deva.p.clone().add(new T.Vector3(0,face?.767:.488,0).multiplyScalar(deva.sz));
    // Preserve the authored off-centre composition even for the side views.
    const dx=d.x-centre.x,dy=d.y+EYE-centre.y,dz=d.z-centre.z;
    const axis=Math.atan2(dx,dz),pitch=Math.atan2(-dy,Math.hypot(dx,dz));
    // Keep the eye above the hall floor when looking up from a lotus.
    // Crossing that boundary would make flight physics cancel the orbit.
    const range=Math.hypot(dx,dy,dz),pitchOffset=pitch-d.pitch;
    const indoor=d.altar&&d.sel!=='assembly';
    const floor=indoor?lecture404.platform:0;
    const floorLimit=d.altar?Math.asin(T.MathUtils.clamp((centre.y-floor-EYE-.04)/range,-1,1))-pitchOffset:0;
    // The two full views start between the front pillars. A circular path
    // would cross both. Ease inside their lotus feet as the camera turns.
    const front=indoor?lecture404.unit*Math.hypot(2.6,.67):Infinity;
    const inset=Math.max(0,range-front+lecture404.unit*.296+.54);
    frame={centre,altar:d.altar,bearing:d.altar?d.bearing:deva.a,range,yawOffset:axis-d.yaw,pitchOffset,inset,fit:1,
      hall,hand,face,span:d.altar?d.arc:hand?.856:face?1.186:hall?.926:1.218,
      low:d.altar?d.down:hand?-.846:hall?-.18:face?-.532:-.267,
      high:d.altar?Math.min(d.up,floorLimit):hand?.423:hall?.261:face?.359:.35};
    // An open pond allows a complete circuit. On the bank the eye must
    // still clear both the water floor and the height of the rail.
    if(d.bloom){
      frame.bearing=d.yaw;frame.span=Infinity;frame.low=-1.49;
      frame.high=Math.asin(T.MathUtils.clamp((centre.y-EYE-.07)/range,-1,1))-pitchOffset;
    }
    recenter();orbit=true;
    button.setAttribute('aria-pressed','true');
    button.querySelector('span').textContent='退出環看';
    tip(isTouch?'拖曳環看，雙指縮放':'拖曳環看，滾輪縮放，0 回正。移動可退出。',isTouch?2400:3230);
  }
  function tick(){
    if(!preset)return;
    if(!player.flying||Math.hypot(player.x-at.x,player.feet+EYE-at.y,player.z-at.z)>.0001){
      reset();return;
    }
    if(!orbit)return;
    const {centre,range,yawOffset,pitchOffset,span,hall,hand,face,low,high,altar,bearing}=frame;
    // The branch behind the hall and the low eaves bound the open arc.
    // Leave the full back of the hall available to free flight.
    player.yaw=Math.max(bearing-span,Math.min(bearing+span,player.yaw));
    player.pitch=Math.max(low,Math.min(high,player.pitch));
    const pitch=player.pitch+pitchOffset,yaw=player.yaw+yawOffset;
    const moveIn=frame.inset*T.MathUtils.smoothstep(Math.abs(yaw-bearing),0,Math.atan2(.67,2.6));
    const radius=range-moveIn;
    frame.fit=range/radius;
    player.x=centre.x+radius*Math.sin(yaw)*Math.cos(pitch);
    player.y=centre.y-radius*Math.sin(pitch);
    player.z=centre.z+radius*Math.cos(yaw)*Math.cos(pitch);
    player.feet=player.y-EYE;
    at.set(player.x,player.y,player.z);
    camera.position.copy(at);camera.rotation.set(player.pitch,player.yaw,0,'YXZ');
    // Keep the crown, fingers and the setting in focus at close range.
    const target=altar||preset.bloom?preset.focus-moveIn:hall?range-.656*stand.s:hand?range:range-deva.sz*(face?.141:.137);
    lens404.aim({x:player.x,y:player.feet,z:player.z,yaw:player.yaw,pitch:player.pitch,focus:target,
      aperture:preset.aperture});
  }
  return {reset,tick,recenter,toggle,get active(){return orbit;},get stop(){return preset;},get fit(){return frame?.fit??1;}};
}
TEXT.hanging404={t:'幢上寶縵如夜摩天宮，復有五百億微妙寶珠，以為映飾。',s:TEXT.throne2.s,place:'寶縵垂珠'};
TEXT.throne2.place='蓮花臺・寶珠交飾';
TEXT.shaftCrown404={...TEXT.lapis,place:'八稜幢首'};
TEXT.shaftDepth529={...TEXT.lapis,place:'俯看金幢'};
TEXT.berylLight527={t:'其光如花，又似星月。',s:TEXT.lapis.s,place:'琉璃散彩'};
TEXT.shaftLight404={t:'一一寶珠，有千光明，一一光明，八萬四千色，映琉璃地。',s:TEXT.lapis.s,place:'七寶金幢'};
TEXT.shaftArch528={...TEXT.shaftLight404,place:'如意寶窗'};
TEXT.shaftJewel528={...TEXT.shaftLight404,place:'金幢寶飾'};
const roam=(()=>{
  const el=id=>document.getElementById(id);
  const prefs=el('settings404'),map=el('journey'),now=el('roam404');
  const action=el('action404'),aim=el('aim404'),prompt=el('actText404');
  const stops=[
    {key:'tree',name:'寶樹光庭',desc:'廊下觀樹',sel:'tree404',x:248,z:-42,yaw:0,pitch:.15},
    {key:'bridge',name:'白玉步橋',desc:'樹下聽風',sel:'music404',x:238.5,z:-64,yaw:-Math.PI/2,pitch:.334},
    {key:'crown',name:'妙華寶果',desc:'飛入花間',sel:'crown404',x:248.351,y:6.246,z:-56.139,yaw:.172,pitch:-.304},
    {key:'treeMirror',name:'寶樹映國',desc:'隨願觀十方',sel:'treeMirror405',x:248,y:6.81-EYE,z:-49.64,yaw:0,pitch:.247},
    {key:'fruitLight',name:'寶果化蓋',desc:'樹間觀放光',sel:'treesI',x:248.285,y:7.89-EYE,z:-55.39,yaw:.1072,pitch:-.128},
    {key:'tenLands',name:'蓋映十方',desc:'輕觸蓋中佛土換景',sel:'tenLands404',x:248.62,y:6.5-EYE,z:-49.2,yaw:0,
      get pitch(){return .20-.05*(1-Math.min(1,camera.aspect*1.44));},focus:6.3,stand:[248.62,7.75,-55.5,1.9]},
    {key:'bank',name:'寶池映樹',desc:'階前聽水',sel:'tree404',x:242.43,z:-50.883,yaw:-.385,pitch:.227},
    {key:'window',name:'蓮華圓窗',desc:'西廊光影',sel:'openHall',x:229.423,z:-70.574,yaw:1.083,pitch:.171},
    {key:'spire',name:'重簷觀樹',desc:'飛覽全庭',sel:'order404',x:277.513,y:19.667,z:-32.36,yaw:.756,pitch:-.342},
    {key:'branch',name:'寶樹枝幹',desc:'硨磲與紫金',sel:'tree404',x:244.978,z:-64.537,yaw:-1.747,pitch:.489},
    ...inspection408,
    {key:'crystal',name:'琉璃寶葉',desc:'葉葉相向',sel:'treesG',x:248.172,y:6.956,z:-56.233,yaw:.143,pitch:.017},
    {key:'softness',name:'七寶柔軟',desc:'輕觸或步行',sel:'softness404',x:-18.91,z:43.52,yaw:Math.PI/2,pitch:-1.179},
    {key:'beryl',name:'琉璃地',desc:'地下金幢',sel:'lapis',x:-13.8,z:39.55,yaw:.066,pitch:-.747},
    {key:'berylLight',name:'琉璃散彩',desc:'蓮華、星光與月輪',sel:'berylLight527',x:-13.783,z:-85.185,y:8.328,yaw:2.96,pitch:-1.45},
    // The same standing height, lens and lighting as looking down on foot.
    {key:'shaftDepth',name:'俯看金幢',desc:'從四幢之間望向柱腳',sel:'shaftDepth529',x:-21,z:-91,yaw:Math.PI/4,pitch:-1.46},
    {key:'shaftCrown',name:'八稜幢首',desc:'俯觀百寶',sel:'shaftCrown404',x:42.32,z:-14.78,y:.97,yaw:2.756,pitch:-1.417},
    {key:'goldShaft',name:'七寶金幢',desc:'珠光映地',sel:'shaftLight404',x:-6.1374,z:-80.7183,yaw:1.175398,pitch:-.777},
    {key:'shaftArch',name:'如意寶窗',desc:'近看密鑲白鑽',sel:'shaftArch528',x:-4,z:-84,yaw:Math.PI/2,pitch:-.633,
      shaftFrame:{depth:1.642,height:.129,width:.146}},
    {key:'shaftJewel',name:'金幢寶飾',desc:'近看蓮紋瓔珞',sel:'shaftJewel528',x:-4,z:-84,yaw:Math.PI/2,pitch:-.94022618,
      shaftFrame:{depth:7.282,height:.133,width:.099}},
    {key:'shaftPanel',name:'金幢側面',desc:'八面七寶瓔珞',sel:'shaftLight404',x:-4,z:-84,yaw:Math.PI/2,pitch:-.94022618,
      shaftFrame:{depth:7.282,height:.3842,width:.269}},
    {key:'roof',name:'迴廊翼角',desc:'高低疊簷',sel:'openHall',x:278.7,y:11.61,z:-40.64,yaw:.997,pitch:-.362},
    {key:'hip',name:'翠瓦金脊',desc:'俯看簷口',sel:'openHall',x:259.25,y:8.51,z:-54.87,yaw:-2.26,pitch:-.239},
    {key:'portico',name:'北殿重簷',desc:'雙層簷廊',sel:'openHall',x:276.96,y:12.5,z:-70.76,yaw:.913,pitch:-.413}
  ];
  // These stops in the tree court were surveyed before the court had its own block.
  const inCourt=new Set(['tree','bridge','crown','treeMirror','fruitLight','tenLands','bank','window','spire','branch','crystal','roof','hip','portico']);
  for(const d of stops)if(inCourt.has(d.key)){
    d.x+=courtSite404.dx;d.z+=courtSite404.dz;
    if(d.stand){d.stand[0]+=courtSite404.dx;d.stand[2]+=courtSite404.dz;}
  }
  stops.push(...skyCourt405.viewpoints());
  for(const d of stops)if(d.y==null){
    const h=court.floor(d.x,d.z);
    if(typeof h==='number')d.floor=h;
  }
  // A spot in the east gallery, in its own drawing. See pooltower.js.
  const hall=(u,v,a=0)=>{
    const q=poolTower404.sites[0],[x,z]=q.point(u,v);return {x,z,yaw:q.yaw(a)};
  };
  // The eastern houses were surveyed before their court moved off the road.
  const court404z=estates404.back;
  const palaceStops=[
    {key:'rotunda',name:'明月圓殿',desc:'羅馬柱廊',sel:'palace404',x:231.91,z:-125.6+court404z,yaw:-.581,pitch:.258},
    {key:'oculus',name:'穹頂天光',desc:'仰觀藻井',sel:'vista404',x:248,z:-142.04+court404z,yaw:0,pitch:.893},
    {key:'pearl',name:'明月摩尼',desc:'池畔聽音',sel:'pearl404',x:245.66,z:-144.19+court404z,yaw:-.383,pitch:.292},
    {key:'loggia',name:'瓔珞水邸',desc:'臨池雙廊',sel:'palace404',x:248,z:-166.492+court404z,yaw:0,pitch:.205},
    {key:'alcove',name:'水榭憩席',desc:'珠簾與華蓋',sel:'palace404',x:243.74,z:-192.29+court404z,yaw:1.116,pitch:.124},
    {key:'upper',name:'花窗樓廊',desc:'樓上望池',sel:'vista404',x:254.52,floor:5.34,z:-193.26+court404z,yaw:1.27,pitch:.179},
    {key:'petal',name:'水精華館',desc:'八瓣彩璃',sel:'palace404',x:248,z:-204.976+court404z,yaw:0,pitch:.239},
    {key:'harp',name:'懸空箜篌',desc:'撥弦聽音',sel:'music',x:247.958,z:-224.647+court404z,yaw:-.011,pitch:.232},
    {key:'vault',name:'孔雀金穹',desc:'仰望珠網',sel:'pearl404',x:248,z:-223.142+court404z,yaw:0,pitch:.955},
    // A wide screen takes in both halls and the open way. A narrow one turns
    // to the east hall, seen across its front corner.
    {key:'gallery',name:'觀池寶樓',desc:'東西兩樓相對',sel:'tower',y:5.52,
      get x(){return camera.aspect<1.2?-3:0;},get z(){return camera.aspect<1.2?25:9;},
      get yaw(){return camera.aspect<1.2?Math.PI+.57:Math.PI;},pitch:.111},
    {...hall(0,-20.52,Math.PI),key:'gallerySteps',name:'樓前五階',desc:'由中道入樓',sel:'tower',pitch:.23},
    {key:'ensemble',name:'天人奏樂',desc:'一樓聽樂',sel:'tower',
      get x(){return hall(0,-6.72-4.31*THREE.MathUtils.smoothstep(1.12-camera.aspect,0,.64)).x;},
      z:hall(0,0).z,floor:poolTower404.deck,yaw:hall(0,0,Math.PI).yaw,pitch:.024},
    {...hall(-.54,-3.85,Math.PI+.12),key:'galleryInlay',name:'金鈿蓮紋',desc:'琉璃聽樂中庭',sel:'tower',y:2.23,pitch:-.618,focus:5.7},
    {...hall(-11.4,-8.8,Math.PI),key:'galleryStairs',name:'折梯登樓',desc:'沿右廊登閣',sel:'tower',floor:poolTower404.deck,pitch:.311},
    {...hall(0,4.7,0),key:'galleryLamp',name:'寶樓懸燈',desc:'輕叩明珠',sel:'tower',floor:poolTower404.floors[1],pitch:.374},
    {...hall(10.6,-.4),key:'balcony',name:'高閣望池',desc:'三樓遠眺三聖',sel:'tower',floor:poolTower404.floors[2],yaw:.092,pitch:.122}
  ];
  // Locate the visitor on the installed deck before aiming the view.
  for(const d of palaceStops){
    const floor=houses404.floor(d.x,d.z,(d.floor||0)+estates404.rise);
    if(floor!=null)d.floor=floor;
  }
  // Centre each arc on the actual installation. A short arc keeps views
  // of the full hall inside its columns; portraits can turn past profile.
  function altar(key,name,desc,level,depth,angle,distance,pitch,focus,arc,down,up,lens=1,lateral=0){
    const west=key.startsWith('song'),m=(west?guanyin404:maitreya404).model;
    const altar=[m.x+(west?depth:-depth),level,m.z+(west?-lateral:lateral)],yaw=m.yaw+angle*Math.PI/180;
    return {key,name,desc,sel:west?'guanyin404':'maitreya404',bearing:m.yaw,altar,arc,down,up,lens,focus,yaw,pitch,
      x:altar[0]+distance*Math.sin(yaw),z:altar[2]+distance*Math.cos(yaw),
      y:level-EYE-distance*Math.tan(pitch)};
  }
  const [hx,hz]=lecture404.site;
  const gathering=assembly404.groups[4],aisle=17.1;
  // Look over the front petals so the clouds and both mounts stay visible.
  // The two southern views keep the great figures clear of the teachers.
  const southCourt=key=>assembly404.groups.find(s=>s.speaker===key&&s.cz>0);
  function speakerView(key,name,desc,angle){
    const g=southCourt(key),yaw=g.rot+angle;
    const distance=()=>Math.max(4.62,2.85/camera.aspect);
    return {key,name,desc,sel:'assembly',yaw,y:4.04-EYE,
      get x(){return g.x+distance()*Math.sin(yaw);},get z(){return g.z+distance()*Math.cos(yaw);},
      get pitch(){return Math.atan2(3.37-4.04,distance());}};
  }
  // Orbit the face from outside the lotus. Use the same seat transform as
  // the mounted figure. The long lens keeps the front row out of the way.
  function speakerFace(key,name,desc,u,v,w){
    const g=southCourt(key),s=assembly404.slots[g.first],yaw=s.yaw;
    const a=Math.sin(yaw),b=Math.cos(yaw),distance=3.65;
    const x=s.x+s.H*(b*u+a*w),z=s.z+s.H*(b*w-a*u);
    const y=s.seatY+.02+s.H*(.066+v);
    return {key:key+'Face',name,desc,sel:'assembly',altar:[x,y,z],bearing:yaw,
      x:x+distance*a,y:y-EYE,z:z+distance*b,yaw,pitch:0,focus:distance,
      arc:1.22,down:-.38,up:.38,
      get lens(){return .14*Math.max(1,.9/camera.aspect);}};
  }
  const shrineStops=[
    {key:'homage',name:'來覲供養',desc:'隨蓮奉華',sel:'pilgrim404',x:-17,y:63,z:19,yaw:0,pitch:-.18},
    {key:'standards',name:'寶蓋懸空',desc:'蓋下瞻佛',sel:'floralCanopy404',x:0,y:24.87,z:-33.5,yaw:0,pitch:.302},
    {key:'flowerBanners',name:'寶縵垂珠',desc:'琉璃瓔珞',sel:'hanging404',x:46.341,y:45.950,z:-83.254,yaw:0.94000,pitch:0.41388},
    {key:'streamers',name:'微風垂幡',desc:'流彩與垂珠',sel:'hanging404',x:-51.5,y:47.37,z:-49,yaw:-.391,pitch:-.151},
    {key:'florets',name:'華間細觀',desc:'重重寶華',sel:'floralCanopy404',x:0,y:55.4,z:-86,yaw:0,pitch:1.415},
    {key:'flowerWeave',name:'珠網細觀',desc:'真珠交飾',sel:'throne3',x:34.382,y:55.780,z:-96.162,yaw:-2.98859,pitch:0.06713},
    {key:'panorama',name:'三聖全景',desc:'池上遠觀雙殿',sel:'triad',x:0,y:76-EYE,z:32,yaw:0,pitch:-.0123},
    {key:'approach',name:'池畔瞻禮',desc:'仰觀三聖與寶蓋',sel:'triad',x:0,z:-39,yaw:0,pitch:.336},
    {key:'thrones',name:'三聖華座',desc:'正觀三臺',sel:'triad',x:0,z:-30,yaw:0,pitch:.215},
    {key:'guanyinBase',name:'觀音華臺',desc:'摩尼珠網',sel:'guanyin',x:SIDE_X,z:-85,yaw:0,pitch:.201},
    {key:'shizhiBase',name:'勢至華臺',desc:'覆蓮金飾',sel:'shizhi',x:-SIDE_X,z:-85,yaw:0,pitch:.201},
    {key:'goldWalk',name:'講堂金道',desc:'兩道繞三聖',sel:'triad',x:144,z:-133,yaw:.083,pitch:.087},
    {key:'precinct',name:'俯觀雙道',desc:'主道與兩廂',sel:'triad',x:0,y:238-EYE,z:-53,yaw:0,pitch:-.995},
    {key:'listen',name:'菩薩聞法',desc:'觀音說法，眾會聽五音',sel:'assembly',x:gathering.x+aisle*Math.sin(gathering.rot),
      z:gathering.z+aisle*Math.cos(gathering.rot),yaw:gathering.rot,pitch:Math.atan2(3.9-EYE,aisle)},
    speakerView('wenshu','文殊菩薩','青獅座上說法',-.17),
    speakerView('puxian','普賢菩薩','白象座上說法',.12),
    speakerFace('puxian','普賢慈顏','垂眸含笑',.0096,.869,.041),
    speakerFace('wenshu','文殊慈顏','眉眼與微笑',-.0078,.853,.050),
    {key:'eastHall',name:'藍琉璃殿',desc:'右側七寶講堂',sel:'netHall',x:hx-28,y:16.6,z:hz+43,yaw:Math.atan2(-28,43),pitch:.002},
    {key:'westHall',name:'碧琉璃殿',desc:'左側七寶講堂',sel:'netHall',x:-hx+30,y:23.6,z:hz-42,yaw:Math.atan2(30,-42),pitch:-.156},
    {key:'sanctum',name:'講堂內殿',desc:'七寶講堂聞法',sel:'gather404',x:hx-14.42,floor:lecture404.platform,z:hz,yaw:-Math.PI/2,pitch:.211},
    altar('songGuanyin','觀世音菩薩','左殿宋式坐像',6.57,0,0,13.157,-.00479,12.17,.61,-.53,.282),
    altar('songQuarter','白衣觀音','斜觀披帛與瓔珞',7.41,.28,-36,8.61,-.084,7.78,1.524,-.61,.354),
    altar('songFace','觀音慈顏','眉眼與寶冠',9.98,.39,0,5.31,.006,4.9,1.773,-.64,.5,.603),
    altar('songSide','側觀寶髻','耳鏈與髮髻',10.02,0,76,4.72,-.023,4.39,1.794,-.64,.5,.697),
    altar('songHand','接引寶手','玉鐲與指印',8.68,1.52,26,4.09,.021,3.9,1.56,-.69,.54,.432,1.22),
    altar('songLotus','觀音蓮座','碧玉與重瓣',2.52,.07,-16,8.851,-.082,5.44,1.392,-.57,.053,.685),
    altar('maitreya','彌勒菩薩','右殿合掌像',6.57,0,0,13.157,-.00479,12.17,.61,-.53,.282),
    altar('maitreyaQuarter','白衣合掌','斜觀衣冠',7.41,.28,43,8.61,-.084,7.78,1.524,-.61,.354),
    altar('maitreyaFace','彌勒慈顏','眉目與天冠',10.376,.32,0,5.31,.031,4.87,1.773,-.64,.5,.551),
    altar('maitreyaSide','側觀垂眸','耳垂與髮髻',10.263,0,75,4.52,-.023,4.15,1.794,-.64,.5,.626),
    altar('maitreyaHands','合掌心光','微觀掌指',7.30,1.3,12,4.46,-.0168,3.78,1.56,-.69,.54,.675),
    altar('lotusThrone','寶蓮華座','仰覆蓮瓣',2.52,.42,16,8.851,-.082,5.44,1.392,-.57,.053,.685),
    {key:'rainFlowers',name:'天雨寶華',desc:'六時散華',sel:'rain',x:0,z:-56,yaw:0,pitch:.278},
    {key:'flowerCanopy',name:'天華寶蓋',desc:'仰觀重華',sel:'floralCanopy404',x:0,y:4.93,z:-71.44,yaw:0,pitch:1.057},
    {key:'heavenlyCrown',name:'頂上摩尼',desc:'俯覽花鬘',sel:'throne3',x:55,y:95.4,z:-58.9,yaw:Math.atan2(55,47.1),pitch:-.356}
  ];
  for(const d of shrineStops){
    if(['standards','flowerBanners','streamers','florets','flowerWeave','thrones',
      'guanyinBase','shizhiBase','flowerCanopy','heavenlyCrown'].includes(d.key))
      sanctuarySite404.view(d,EYE);
  }
  // The open-air front porch of the first great-tree pavilion. Frame all
  // destinations from the installed figure so the statue and focus agree.
  const deva=TONGZI.kids.find(k=>k.sz>2);
  function detail(key,name,desc,distance,degrees,eye,focus,plane){
    const theta=deva.a+degrees*Math.PI/180,s=deva.sz;
    return {key,name,desc,sel:'treesH',x:deva.p.x+s*distance*Math.sin(theta),
      y:deva.p.y+eye*s-EYE,z:deva.p.z+s*distance*Math.cos(theta),
      yaw:theta,pitch:Math.atan2(focus-eye,distance),focus:s*plane};
  }
  const canopyStops=[
    detail('shrine','妙華宮殿','雙簷珠閣',3.24,18,1.41,1.097,3.25),
    detail('child','諸天童子','蓮上捧珠',1.457,-12,.686,.492,1.312),
    detail('childFront','正觀童子','珠網與蓮座',1.416,0,.566,.467,1.261),
    detail('face','雙髻寶冠','眉目與髮絲',.575,17,.767,.748,.439),
    detail('mani','摩尼瓔珞','七彩寶珠',.674,11,.519,.419,.449),
    detail('hands','蓮華捧珠','指尖與金蓮',.495,-5,.419,.341,.237),
    detail('tile','翠瓦垂鈴','飛簷下觀華',3.18,-24,.484,1.06,3.02)
  ];
  const waterStops=[
    lotusLight407.stop,
    {key:'rails',name:'四寶欄楯',desc:'金銀與琉璃',sel:'rails404',x:14.23,z:38.97,yaw:.215,pitch:-.346,focus:2.39},
    {key:'shoreLamp',name:'四隅寶燈',desc:'金縷與珠瓔',sel:'rails404',
      get framing(){return Math.max(1,Math.min(1.78,.64/camera.aspect));},
      get x(){return 37.9+1.04*this.framing;},get y(){return 1.99-.22*this.framing;},
      get z(){return 37.9+1.42*this.framing;},get focus(){return 1.59+1.775*(this.framing-1);},
      yaw:Math.atan2(1.04,1.42),pitch:Math.atan2(.22,Math.hypot(1.04,1.42))},
    {key:'finial',name:'蓮苞欄柱',desc:'頗胝迦寶',sel:'rails404',x:14.22,z:37.89,yaw:-.075,pitch:-.464,focus:1.247},
    {key:'channels',name:'黃金為渠',desc:'十四支水',sel:'channels404',x:.614,z:31.83,yaw:-.071,pitch:-.503},
    {key:'spring',name:'如意珠王',desc:'珠中金光',sel:'channels404',x:-5.764,y:2.76,z:9.837,yaw:-.53,pitch:-.079},
    {key:'waterPulse',name:'微瀾迴流',desc:'水流華間',sel:'wave402',x:9.39335,y:3.8,z:6.40718,yaw:-1.743854,pitch:-.808733},
    {key:'jewelBird',name:'百寶色鳥',desc:'觸珠聞鳥音',sel:'jewelBird404',x:0,y:4.97,z:-8.58,yaw:Math.PI,pitch:-.147},
    {key:'ponds',name:'四色蓮池',desc:'俯覽池岸',sel:'lotus',x:0,y:35.7,z:39.67,yaw:0,pitch:-.857},
    {key:'plan',name:'池中蓮華',desc:'俯看全池',sel:'lotus',x:0,y:62,z:1.212,yaw:0,pitch:-1.551}
  ];
  const orbitButton=el('orbit404');
  const review=processionReview404(THREE,canopyReview404(THREE,canopyStops,deva,orbitButton),orbitButton);
  stops.push(...palaceStops,...shrineStops,...canopyStops,...review.stops,...waterStops,...wish442.stops);
  let silent=false,view=64,shaftStop=null,landStop=null,throneStop=null;
  const pressed=(btn,flag)=>btn.setAttribute('aria-pressed',String(flag));
  const ready=()=>started&&!ceremony404.active&&!ritualOn&&!S6.pg?.lock&&!prefs.open&&!map.open;
  const locked=()=>document.pointerLockElement===canvas;
  const canLock=!!canvas.requestPointerLock&&!isTouch;
  let clickLook=canLock,pending=false,hadLock=false,unlockAt=-Infinity;
  const methodKey='pureland.mouse.v1';
  try{if(window.localStorage.getItem(methodKey)==='drag')clickLook=false;}catch{}
  function showMethod(){
    pressed(el('clickLook404'),clickLook);
    pressed(el('dragLook404'),!clickLook);
    el('clickLook404').disabled=!canLock;
    el('lookHint404').textContent=clickLook?
      '點一下遊戲畫面，移動滑鼠即可轉頭。按 Esc 顯示游標，再按一次開啟設定。':
      canLock?'按住滑鼠左鍵拖曳轉頭，按 P 可隨時鎖定滑鼠。':'此瀏覽器未開放滑鼠鎖定，按住滑鼠左鍵拖曳即可轉頭。';
  }
  function choose(on){
    clickLook=on&&canLock;showMethod();
    try{window.localStorage.setItem(methodKey,clickLook?'click':'drag');}catch{}
  }
  el('clickLook404').addEventListener('click',()=>choose(true));
  el('dragLook404').addEventListener('click',()=>choose(false));showMethod();
  function release(){
    pending=false;
    walk404.stop();touch.cancel();
    if(locked())document.exitPointerLock?.();
    keys.clear();looks.clear();joy.x=joy.y=touchVert=0;joyId=null;knob.style.transform='';
  }
  addEventListener('blur',release);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)release();});
  function failed(){
    if(!pending)return;
    pending=false;
    tip('瀏覽器未允許鎖定。按住左鍵拖曳轉頭，按 P 重試。',3400);
  }
  document.addEventListener('pointerlockerror',failed);
  function setCapture(){
    if(locked()){release();return;}
    if(pending||!started||map.open||S6.pg?.lock||!canLock||ritualOn)return;
    if(prefs.open)prefs.close();
    pending=true;
    try{canvas.requestPointerLock()?.catch?.(failed);}catch{failed();}
  }
  function enterFromJourney(e){
    if(!ready())return;
    if(clickLook&&canLock&&e.pointerType!=='touch'&&!locked())setCapture();
    else tip(isTouch?'滑動轉頭，左側移動':'按住滑鼠左鍵拖曳轉頭　P 鎖定滑鼠',1850);
  }
  function clickCapture(e){
    if(hearing523?.modal||hearing523?.locked||hearing523?.inCourt)return;
    if(clickLook&&ready()&&!locked()&&!review.active&&e.pointerType==='mouse'&&e.button===0&&
       !e.ctrlKey&&!e.altKey&&!e.metaKey&&!e.shiftKey)setCapture();
  }
  function hide(){
    if(!started)return;
    silent=!silent;document.body.classList.toggle('silent404',silent);
    if(silent)setImmersed(false);else wakeHud();
    if(prefs.open)prefs.close();
    if(!silent)tip(isTouch?'介面已恢復':'介面已恢復　H 隱藏',1200);
  }
  const hudKey='pureland.hud.v1',IDLE_WAIT=isTouch?4800:4200;
  let autoImmerse=true,immersed=false,wakeAt=performance.now(),hudHover=false,lastMouseX=-999,lastMouseY=-999,seenPrompt='';
  try{if(window.localStorage.getItem(hudKey)==='stay')autoImmerse=false;}catch{}
  const immerseBtn=el('immerse404');
  function paintImmerse(){if(immerseBtn)pressed(immerseBtn,autoImmerse);}
  function setImmersed(on){
    if(on===immersed)return;
    immersed=on;document.body.classList.toggle('immerse517',on);
  }
  function wakeHud(){
    wakeAt=performance.now();
    if(immersed)setImmersed(false);
  }
  if(immerseBtn){
    paintImmerse();
    immerseBtn.addEventListener('click',()=>{
      autoImmerse=!autoImmerse;paintImmerse();wakeHud();
      try{window.localStorage.setItem(hudKey,autoImmerse?'auto':'stay');}catch{}
    });
  }
  // R518. Optional mobile gyroscope look: lift the phone to gaze naturally at the canopy and triad.
  const gyroBtn=el('gyro404');
  let gyroOn=false,gyroLast=null;
  function onGyro518(e){
    if(!gyroOn||!ready()||e.alpha==null||e.beta==null)return;
    const deg=Math.PI/180,ang=(screen.orientation?.angle??window.orientation??0)||0;
    const yaw=e.alpha*deg;
    const pitch=ang===90?-e.gamma*deg:ang===-90||ang===270?e.gamma*deg:e.beta*deg;
    if(!gyroLast){gyroLast={yaw,pitch};return;}
    let dy=yaw-gyroLast.yaw;
    if(dy>Math.PI)dy-=2*Math.PI;else if(dy<-Math.PI)dy+=2*Math.PI;
    let dp=pitch-gyroLast.pitch;
    if(dp>Math.PI)dp-=2*Math.PI;else if(dp<-Math.PI)dp+=2*Math.PI;
    gyroLast={yaw,pitch};
    if(Math.abs(dy)>.6||Math.abs(dp)>.6)return;
    if(Math.abs(dy)>.0004)player.yaw+=dy*.72;
    if(Math.abs(dp)>.0004)player.pitch=clamp(player.pitch+dp*.68,-1.46,1.46);
  }
  async function toggleGyro518(){
    if(gyroOn){
      gyroOn=false;gyroLast=null;removeEventListener('deviceorientation',onGyro518);
      if(gyroBtn)pressed(gyroBtn,false);tip('已關閉陀螺儀轉頭',1600);return;
    }
    if(typeof DeviceOrientationEvent==='undefined'){tip('此裝置不支援陀螺儀',2200);return;}
    try{
      if(typeof DeviceOrientationEvent.requestPermission==='function'){
        const res=await DeviceOrientationEvent.requestPermission();
        if(res!=='granted'){tip('未授權陀螺儀感測器',2400);return;}
      }
      gyroOn=true;gyroLast=null;addEventListener('deviceorientation',onGyro518);
      if(gyroBtn)pressed(gyroBtn,true);tip('已開啟陀螺儀轉頭，舉起手機即可環視',2600);
    }catch{tip('無法開啟陀螺儀感測器',2400);}
  }
  if(gyroBtn)gyroBtn.addEventListener('click',toggleGyro518);
  // R518. Six-Watch luminous mood ("晝夜六時恆明光韻"): gentle color-temperature
  // breathing across the 140s cycle while staying perpetually bright (常如晝日).
  const moodKey518='pureland.sixwatch.v1',moodBtn518=el('sixWatch518');
  let sixWatchOn=true;
  try{if(window.localStorage.getItem(moodKey518)==='off')sixWatchOn=false;}catch{}
  const paintSixWatch518=()=>{if(moodBtn518)pressed(moodBtn518,sixWatchOn);};
  paintSixWatch518();
  const watches518=[
    [1.036,1.005,.956],
    [.966,1.008,1.038],
    [1.004,1.002,.994],
    [1.034,.990,1.012],
    [1.028,1.000,.968],
    [.972,1.018,1.022]
  ];
  function updateSixWatch518(active){
    const m=typeof film404!=='undefined'&&film404?.uniforms?.mood518?.value;
    if(!m)return;
    if(!active||!sixWatchOn){m.set(1,1,1);return;}
    const cyc=((rain.t+95)%140+140)%140/140*watches518.length;
    const i=Math.floor(cyc)%watches518.length,j=(i+1)%watches518.length;
    const u=cyc-Math.floor(cyc),s=u*u*(3-2*u);
    const a=watches518[i],b=watches518[j],amp=reduceMotion?.35:1,rv=rain.v||0;
    const r=a[0]+(b[0]-a[0])*s+.014*rv;
    const g=a[1]+(b[1]-a[1])*s+.004*rv;
    const bl=a[2]+(b[2]-a[2])*s-.010*rv;
    m.set(1+(r-1)*amp,1+(g-1)*amp,1+(bl-1)*amp);
  }
  if(moodBtn518){
    moodBtn518.addEventListener('click',()=>{
      sixWatchOn=!sixWatchOn;paintSixWatch518();
      try{window.localStorage.setItem(moodKey518,sixWatchOn?'on':'off');}catch{}
      if(!sixWatchOn)updateSixWatch518(false);
      tip(sixWatchOn?'已開啟晝夜六時恆明光韻':'已關閉六時光韻（純色原光）',2000);
    });
  }
  const berylKey519='pureland.berylcycle.v1',berylBtn519=el('berylCycle519');
  const motifKey527='pureland.berylmotif.v1',motif527=el('berylMotif527');
  const designs527=berylCycle519.motifs;
  let choice527=-1;
  try{
    if(window.localStorage.getItem(berylKey519)==='off'){
      const n=Number(window.localStorage.getItem(motifKey527));
      choice527=Number.isInteger(n)&&designs527[n]?n:0;
    }
  }catch{}
  if(motif527&&document.defaultView){
    for(const [i,[name]] of designs527.entries()){
      const opt=document.createElement('option');
      opt.value=String(i);opt.textContent=name;motif527.append(opt);
    }
  }
  function chooseLight527(n,announce=true){
    choice527=n;
    const cycle=n<0;
    berylCycle519.setEnabled(cycle,n);
    if(berylBtn519)pressed(berylBtn519,cycle);
    if(motif527)motif527.value=String(n);
    if(!announce)return;
    try{
      window.localStorage.setItem(berylKey519,cycle?'on':'off');
      if(!cycle)window.localStorage.setItem(motifKey527,String(n));
    }catch{}
    MIRROR.invalidate();RT.reset=true;
    tip(cycle?(reduceMotion?'減少動態效果已開啟，保留青蓮開敷':'琉璃光隨七寶流轉'):'琉璃光已固定為「'+designs527[n][0]+'」',2000);
  }
  chooseLight527(choice527,false);
  motif527?.addEventListener('change',()=>chooseLight527(Number(motif527.value)));
  berylBtn519?.addEventListener('click',()=>{
    const state=berylCycle519.state();
    chooseLight527(choice527===-1?(state.blend>.5?state.next:state.index):-1);
  });
  for(const id of ['hud','place','action404','pray','tour404','acts','joy']){
    const node=el(id);if(!node)continue;
    node.addEventListener('pointerenter',()=>{hudHover=true;wakeHud();});
    node.addEventListener('pointerleave',()=>{hudHover=false;wakeAt=performance.now();});
  }
  addEventListener('pointerdown',wakeHud,true);
  addEventListener('pointermove',e=>{
    if(e.pointerType==='touch'||locked())return;
    if(Math.hypot(e.clientX-lastMouseX,e.clientY-lastMouseY)>2.5){
      lastMouseX=e.clientX;lastMouseY=e.clientY;wakeHud();
    }
  },true);
  addEventListener('wheel',wakeHud,{passive:true});
  const quietMoveKeys=new Set(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','KeyC','ShiftLeft','ShiftRight']);
  addEventListener('keydown',e=>{
    const act=controls404.action?.(e.code)||e.code;
    if(!locked()||!quietMoveKeys.has(act))wakeHud();
  },true);
  function tickImmerse(){
    const curPrompt=hearing523?.target||(!hearing523&&!el('act404')?.hidden&&prompt?.textContent)||'';
    if(!isTouch&&curPrompt&&curPrompt!==seenPrompt)wakeHud();
    seenPrompt=curPrompt;
    const focused=document.activeElement&&document.activeElement!==document.body&&document.activeElement!==canvas;
    const modalOpen=prefs.open||map.open||hearing523?.modal||hearing523?.focused||!el('mirror405')?.hidden||(card.classList.contains('full')&&card.classList.contains('show'));
    const arrival=el('arrival404'),loading=arrival&&!arrival.hidden&&!arrival.classList.contains('arrived404');
    const sitting=typeof immersion520!=='undefined'&&immersion520.sit.active;
    const hold=!autoImmerse||!started||loading||silent||sitting||ritualOn||ceremony404.active||S6.pg?.lock||modalOpen||hudHover||focused||joyId!==null||touchVert!==0;
    if(hold){if(immersed)setImmersed(false);wakeAt=performance.now();return;}
    if(!immersed&&performance.now()-wakeAt>=IDLE_WAIT)setImmersed(true);
  }
  function setup(){
    if(ritualOn||S6.pg?.lock||map.open)return;
    if(prefs.open){prefs.close();return;}
    release();el('hide404').disabled=!started;
    el('lock404').disabled=!started||!canvas.requestPointerLock;
    el('full404').disabled=!(document.documentElement?.requestFullscreen||document.documentElement?.webkitRequestFullscreen);
    screen404.page();prefs.showModal();prefs.scrollTop=0;screen404.paint();
  }
  const {scale,trace}=screen404;
  for(const k of ['guide404','tuneButton404'])el(k).addEventListener('click',()=>setup());
  function visitTriad(){
    if(ritualOn||S6.pg?.lock||map.open||prefs.open)return;
    release();
    if(!started)enterWorld();
    visits402.travel(stops.find(d=>d.key==='thrones'));
  }
  for(const k of ['triadButton405','triadIntro405'])el(k).addEventListener('click',visitTriad);
  prefs.addEventListener('click',e=>{if(e.target===prefs)prefs.close();});
  prefs.addEventListener('close',()=>{keys.clear();});
  el('hide404').addEventListener('click',hide);
  el('lock404').addEventListener('click',setCapture);
  el('full404').addEventListener('click',async()=>{
    try{
      const root=document.documentElement;
      if(document.fullscreenElement||document.webkitFullscreenElement)await (document.exitFullscreen||document.webkitExitFullscreen).call(document);
      else await (root.requestFullscreen||root.webkitRequestFullscreen).call(root);
    }catch(e){tip('此瀏覽器不支援全螢幕',1800);}
  });
  function start(){
    if(started||prefs.open)return;
    enterWorld();
    const d=stops[0];visits402.travel(d);
    tip(isTouch?'滑動轉頭，輕點景物互動':controls404.hint(),isTouch?3000:4550);
  }
  now.addEventListener('click',e=>{start();if(e.detail&&clickLook&&ready())setCapture();});
  now.disabled=false;
  function flowerView(d){
    if(d?.key!=='rainFlowers')return;
    flowerfall404.bless(simT,[0,0,-72],26);
    if(audio.on&&!rain.on)audio.rainChime?.();
  }
  // At first launch the public API does not exist yet. The inspection
  // lens, glass budget and passage must match a later trip via the guide.
  function arrive(d,soft){
    hearing523?.arrive(d);
    lotusLight407.arrive(d,simT);
    treeMirror405.arrive(d,simT);
    flowerView(d);fruitCanopy404.arrive(d,simT);ground404.yieldGlass.begin(d);
    shaftStop=(d?.shaftFrame||['shaftCrown','goldShaft','berylLight'].includes(d?.key))?d:null;
    throneStop=d?.key==='thrones'?d:null;
    landStop=d?.key==='tenLands'?{d,start:simT}:null;
    shaftGlow404.clear(shaftStop);
    ceremony404.select(d);review.reset(d,soft);wish442.arrive(d);
  }
  function openView(list){
    // Saved links to the former picker now open the three seats directly.
    const hash=window.location?.hash;
    const home=list.find(d=>hash==='#view=statues'?d.key==='thrones':hash==='#view='+d.key);
    if(!home||ritualOn||S6.pg?.lock)return;
    if(!started){
      intro.hidden=true;intro.classList.add('gone');started=true;audio.on=false;
      soundBtn.textContent='聲音：關';pressed(soundBtn,false);
    }
    if(prefs.open)prefs.close();
    visits402.travel(home);
    if(!window.__pureLand)arrive(home);
    document.body.classList.remove('welcome404');
  }
  const directory=[...stops,...closeups403,...visits402.destinations];
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
  function zoom(delta){
    if(hearing523?.lens)return hearing523.zoom(delta);
    view=clamp(view+delta,27,84);
  }
  canvas.addEventListener('wheel',e=>{
    if(!ready()||e.ctrlKey)return;
    e.preventDefault();zoom(Math.sign(e.deltaY)*Math.min(8,.046*Math.abs(e.deltaY)));
  },{passive:false});
  document.addEventListener('pointerlockchange',()=>{
    const nowLocked=locked();
    if(nowLocked&&(!pending||!ready()||document.hidden)){document.exitPointerLock?.();return;}
    pending=false;looks.clear();touch.cancel();aim.hidden=!nowLocked;
    if(!nowLocked)wakeHud();
    if(nowLocked){
      hadLock=true;
      tip('移動滑鼠轉頭　左鍵互動　Esc 顯示游標',3550);
    }else if(hadLock){
      hadLock=false;keys.clear();walk404.stop();unlockAt=performance.now();
      if(ready()&&!document.hidden)tip(clickLook?'游標已顯示　點畫面回到漫遊　Esc 設定':'游標已顯示　Esc 設定',2800);
    }
  });
  document.addEventListener('mousemove',e=>{
    if(locked()&&ready()){
      player.yaw-=e.movementX*.0022*camera.fov/64;
      player.pitch=clamp(player.pitch-e.movementY*.0022*camera.fov/64,-1.46,1.46);
    }
  });
  addEventListener('keydown',e=>{
    if(e.metaKey||e.ctrlKey||e.altKey)return;
    if(prefs.open){e.stopImmediatePropagation();return;}
    if(map.open)return;
    if(e.code==='Escape'&&tour404.leave()){e.preventDefault();e.stopImmediatePropagation();return;}
    if(e.code==='Escape'&&(locked()||pending||performance.now()-unlockAt<90)){
      // Some browsers reserve Escape. Others dispatch it while still locked.
      if(locked()||pending)release();
      e.stopImmediatePropagation();return;
    }
    if(treeMirror405.keyboard(e)){e.stopImmediatePropagation?.();return;}
    if(e.code==='Escape'&&!e.repeat&&!ritualOn){
      e.preventDefault();
      if(card.classList.contains('full')&&card.classList.contains('show'))card.classList.remove('show','full');
      else if(silent)hide();
      else if(S6.pg?.birth&&S6.pg?.lock)S6.skipBirth();
      else setup();
      return;
    }
    if(!started&&e.code==='Enter'&&e.target===document.body){e.preventDefault();e.stopImmediatePropagation();start();return;}
    if(e.repeat||!ready())return;
    if(e.code==='KeyM')release();
    if(e.code==='KeyP')setCapture();
    if(e.code==='KeyH')hide();
    if(e.code==='KeyL')trace();
    if(e.code==='Digit0'){view=64;if(review.active)review.recenter();}
    if(e.code==='Equal')zoom(-4);if(e.code==='Minus')zoom(4);
  },true);
  let ease=0;
  function opening(t){
    const portrait=camera.aspect<1.25;
    if(!prefs.open)ease=reduceMotion?0:Math.sin(t*.153);
    const w=clamp(camera.aspect/1.6,.69,1.86);
    camera.position.set(courtSite404.x+(portrait?0:-1+.151*ease),1.871+.047*ease,courtSite404.z+(portrait?21.79:20.95+.138*ease));
    camera.rotation.set(portrait?.154:.213,portrait?0:.262*w+.005*ease,0,'YXZ');
    const angle=portrait?clamp(55./camera.aspect,63,97):61.4;
    if(camera.fov!==angle){camera.fov=angle;camera.updateProjectionMatrix();}
  }
  function tick(t,dt){
    berylCycle519.update(t);
    if(!started){updateSixWatch518(false);opening(t);return;}
    updateSixWatch518(true);
    tickImmerse();
    if(ceremony404.tick(t,dt))return;
    tour404.tick(dt);
    review.tick();
    if(hearing523?.lens)return;
    const nearTree=Math.abs(player.x-courtSite404.x)<24&&Math.abs(player.z-courtSite404.z)<27;
    const portrait=camera.aspect<.98&&view===64;
    const nearHouse=portrait&&(poolTower404.clear(player.x,player.z,7)||Math.hypot(Math.abs(player.x)-hx,player.z-hz)<59||houses404.sites.some(d=>Math.hypot(player.x-d.x,player.z-d.z)<37.));
    const front=portrait&&Math.abs(player.x)<4&&[-39*sanctuarySite404.scale,-39].some(z=>Math.abs(player.z-z)<6);
    const alcove=portrait&&review.stop||portrait&&canopyStops.find(q=>Math.hypot(q.x-player.x,q.z-player.z)<.93&&Math.abs(q.y-player.feet)<1.3);
    const nearCanopy=portrait&&shrineStops.some(d=>(d.key==='flowerCanopy'||d.key==='heavenlyCrown')&&
      Math.hypot(player.x-d.x,player.feet-d.y,player.z-d.z)<1.75);
    const shrineLens=alcove?.altar&&(alcove.key==='maitreya'||alcove.key==='songGuanyin');
    const broad=view===64&&Math.abs(player.x)<6&&(
      (Math.abs(player.z-32)<6&&player.feet>68&&player.feet<80)||
      (Math.abs(player.z+53)<6&&player.feet>230));
    const homeFov=broad?clamp(2*Math.atan(.927/camera.aspect)*180/Math.PI,64,133):shrineLens?clamp(2*Math.atan(.413/camera.aspect)*180/Math.PI,64,113):nearCanopy?clamp(68/camera.aspect,66,113):portrait&&review.tracking?clamp((review.stop.key==='offering'?45:53)/camera.aspect,68,106):alcove?clamp((['shrine','tile'].includes(alcove.key)?59:47)/camera.aspect,66,109):front?clamp(91./camera.aspect,69,117):portrait&&(nearTree||nearHouse)?clamp(55./camera.aspect,64,nearHouse?98:95):view;
    // Frame the entire mount on tall screens. The width and height are
    // fractions of the normal field, so manual zoom stays continuous.
    let lens=homeFov;
    // Keep both attendants in the direct view on narrow screens. Use the
    // normal lens ratio for pinch zoom and ease back as the visitor walks.
    if(throneStop){
      const d=throneStop,delta=Math.hypot(player.x-d.x,player.z-d.z,player.feet-(d.y||0));
      if(delta>6)throneStop=null;
      else{
        const fit=Math.max(1,.84/(.62487*camera.aspect));
        const angle=2*Math.atan(fit*Math.tan(view*Math.PI/360))*180/Math.PI;
        lens+=(Math.min(133,angle)-lens)*(1-THREE.MathUtils.smoothstep(delta,1,6));
      }
    }
    if(shaftStop&&(shaftStop.shaftFrame||camera.aspect<1.08)){
      const s=shaftStop,delta=Math.hypot(player.x-s.x,player.z-s.z,player.feet-(s.y||0));
      const frame=s.shaftFrame,width=(s.key==='shaftCrown'||s.key==='berylLight') ? .658 : .395;
      const scale=frame?Math.max(frame.height,frame.width/camera.aspect):Math.max(1,width/(.62487*camera.aspect));
      const angle=2*Math.atan(scale*Math.tan(view*Math.PI/360))*180/Math.PI;
      lens+=(Math.min(angle,126)-view)*clamp(1.42-delta*.51,0,1)*clamp(-player.pitch*3.6-1,0,1);
    }
    if(landStop){
      const {d,start}=landStop;
      const delta=Math.hypot(player.x-d.x,player.z-d.z,player.feet-d.y);
      if(delta>1.22||view!==64)landStop=null;
      else{
        // Establish the real vessel and its world-space radius before
        // narrowing the lens. Leave the swimmer's own zoom controls free.
        const a=camera.aspect,fit=Math.max(.575,.64/a);
        const time=reduceMotion?Number(t-start>.53):THREE.MathUtils.smoothstep(t-start,1.82,4.32);
        lens=64+(2*Math.atan(fit)*180/Math.PI-64)*time*(1-THREE.MathUtils.smoothstep(delta,.51,1.22));
      }
    }
    const frame=review.tracking&&review.stop.key;
    const walker=review.stop?.walker;
    // Both portrait presets already account for tall screens in the lens.
    // Keep that fit through the first zoom gesture and on return to 64°.
    if(walker||review.stop?.sel==='assembly')lens=view;
    const padmaFit=walker?Math.max(1,(walker==='pair'?1.16:review.stop.radius<1?.721:.432)/camera.aspect):1;
    const rider=key=>key==='tiara'?.318:key==='contemplation'?.269:key==='posture'?.716:1;
    const turn=review.stop?.turn;
    const portraitLens=walker?review.stop.lens*padmaFit:review.stop?.altar?review.stop.lens:
      turn?THREE.MathUtils.lerp(rider(turn.from),rider(turn.to),turn.u):rider(frame);
    const fit=portraitLens*review.fit;
    const framed=fit!==1?2*Math.atan(fit*Math.tan(lens*Math.PI/360))*180/Math.PI:lens;
    const flySpd=player.flying&&ready()&&!reduceMotion&&!review.active?(walk404.velocity?.().speed??0):0;
    const flyBreath=flySpd>3?clamp((flySpd-3)*.34,0,3.6):0;
    const f=keys.has('KeyQ')&&ready()?Math.min(framed,29*portraitLens):framed+flyBreath;
    if(Math.abs(f-camera.fov)>.003){
      camera.fov+=reduceMotion?f-camera.fov:(f-camera.fov)*(1-Math.exp(-tour404.zoomRate*dt));
      camera.updateProjectionMatrix();
    }
  }
  function reset(d,soft=false){
    arrive(d,soft);view=64;release();
    if(!soft){lens404.reset();MIRROR.invalidate();}
  }
  const touch=interactions404(THREE,{ready,locked,clickCapture,hide,zoom,action,aim,prompt,review,silent:()=>silent});
  openView(directory);
  addEventListener('hashchange',()=>openView(directory));
  if(started)document.body.classList.remove('welcome404');
  return {tick,reset,stops,directory,touch,review,release,ready,scale,trace,start,enterFromJourney,wake:wakeHud,hide,get silent(){return silent;},get immersed(){return immersed;},get autoImmerse(){return autoImmerse;},get sixWatch(){return sixWatchOn;},get berylCycle(){return berylCycle519.enabled;},get quality(){return graphics404.pref.mode;}};
})();
