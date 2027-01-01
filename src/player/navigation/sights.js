// The guide lists main sights. Each one gathers the stops that look at it,
// from the wide view to the details, in the order the tour plays them.
//
// To add a stop: put its key in one of these lists, or give the stop object
// a field sight:'<key of a sight>'. A stop that does neither is never lost.
// It appears in the guide as a sight of its own, under the last area.
// Optional: rest gives a stop more seconds than usual before moving on.
const areas404=[
  ['triad','三聖與講堂'],['pools','寶池與寶地'],['trees','寶樹'],['houses','樓閣'],['sky','虛空'],['more','其他']
];
const sights404=[
  {key:'triad',area:'triad',name:'西方三聖',desc:'全景與三座華臺',tint:'#d8a557',
    stops:['panorama','precinct','approach','thrones','shizhiBase','guanyinBase','goldWalk','rainFlowers']},
  {key:'canopy',area:'triad',name:'天華寶蓋',desc:'花蓋、垂幡與珠網',tint:'#d77e99',
    stops:['standards','flowerCanopy','florets','flowerWeave','flowerBanners','streamers','heavenlyCrown']},
  {key:'westHall',area:'triad',name:'左講堂觀世音',desc:'宋式坐像',tint:'#589d9d',
    stops:['westHall','songGuanyin','songQuarter','songFace','songSide','songHand','songLotus']},
  {key:'eastHall',area:'triad',name:'右講堂彌勒',desc:'微笑坐像與珠網',tint:'#578fab',
    stops:['eastHall','net','lecture','sanctum','maitreya','maitreyaQuarter','maitreyaFace','maitreyaSide','maitreyaHands','lotusThrone']},
  {key:'homage',area:'triad',name:'來覲供養',desc:'親手奉華',tint:'#c87367',stops:['homage']},

  {key:'pond',area:'pools',name:'七寶蓮池',desc:'四色蓮華放光',tint:'#2f9aa0',
    stops:['ponds','plan','lotus','lotusLight']},
  {key:'spring',area:'pools',name:'如意珠王',desc:'珠光、寶鳥與金渠',tint:'#c5854a',
    stops:['spring','jewelBird','waterPulse','channels']},
  {key:'grades',area:'pools',name:'九品蓮池',desc:'上品至下品九池',tint:'#ab79a4',
    stops:['pool1','pool2','pool3','pool4','pool5','pool6','pool7','pool8','pool9']},
  {key:'rails',area:'pools',name:'七寶欄楯',desc:'欄柱與四隅寶燈',tint:'#bf9045',
    stops:['rails','finial','shoreLamp']},
  {key:'walkers',area:'pools',name:'雙尊經行',desc:'白衣與紅衣觀音',tint:'#d77e99',
    stops:['padmaPair','padmaBlue','padmaBlueFace','padmaBlueQuarter','padmaBlueSide','padmaBlueBack',
      'padma','padmaFace','padmaQuarter','padmaSide','padmaBack']},
  {key:'ground',area:'pools',name:'琉璃地與金幢',desc:'地下金柱與琉璃散彩',tint:'#538e95',
    stops:['beryl','softness','goldShaft','shaftArch','shaftPanel','shaftJewel','shaftCrown','berylLight','shaftDepth']},
  {key:'listen',area:'pools',name:'菩薩聞法',desc:'觀音、文殊與普賢',tint:'#408863',stops:['listen','wenshu','puxian','puxianFace','wenshuFace']},

  {key:'tree',area:'trees',name:'七寶樹',desc:'枝葉、寶花與根',tint:'#408863',
    stops:['tree','bridge','bank','root','branch','branchSide','petalSide','crown','petalBelow','crystal']},
  {key:'visions',area:'trees',name:'樹中佛國',desc:'寶果化蓋映十方',tint:'#ab79a4',
    stops:['treeMirror','fruitLight','tenLands']},
  {key:'avenue',area:'trees',name:'七重行樹',desc:'行行相值',tint:'#76a56f',stops:['avenue']},
  {key:'sandalwood',area:'trees',name:'旃檀林',desc:'池岸花樹',tint:'#c5854a',stops:['sandalwood','candana']},
  {key:'shrine',area:'trees',name:'妙華宮殿',desc:'道場樹上諸天童子',tint:'#d8a557',
    stops:['bodhi','shrine','tile','child','childFront','face','mani','hands']},

  {key:'cloister',area:'houses',name:'寶樹光庭',desc:'迴廊、簷角與花窗',tint:'#40878e',
    stops:['spire','roof','hip','portico','window']},
  {key:'gallery',area:'houses',name:'觀池寶樓',desc:'三層樓與天人奏樂',tint:'#d8a557',
    stops:['gallery','gallerySteps','ensemble','galleryInlay','galleryStairs','galleryLamp','balcony']},
  {key:'rotunda',area:'houses',name:'明月圓殿',desc:'穹頂與摩尼',tint:'#578fab',stops:['rotunda','pearl','oculus']},
  {key:'loggia',area:'houses',name:'瓔珞水邸',desc:'水榭與花窗',tint:'#2f9aa0',stops:['loggia','alcove','upper']},
  {key:'petal',area:'houses',name:'水精華館',desc:'箜篌與金穹',tint:'#aa83b6',stops:['petal','harp','vault']},
  {key:'pagoda',area:'houses',name:'重簷寶閣',desc:'外園藻井與寶果',tint:'#c87367',
    stops:['pagoda','court','ceiling','fruit']},

  {key:'lights',area:'sky',name:'光明臺',desc:'地光化成樓閣',tint:'#d8a557',
    stops:['skyWell','lightRise','skyWalk','lights','skyBell','skyInner','skyMusic']},
  {key:'minds',area:'sky',name:'應念變現',desc:'一念化現，隨心轉變',tint:'#2f9aa0',
    stops:['mindSumeru','mindForms','mindScatter','mindFeast','mindAbode','mindWind','mindMani','mindPalm','mindSmile','mindGreat','mindPavilion','mindTremor']},
  {key:'pilgrims',area:'sky',name:'十方來覲',desc:'乘蓮而來的菩薩',tint:'#ab79a4',
    stops:['procession','pilgrim','posture','tiara','offering','underside','stole','contemplation']}
];
// Resolve the lists against the stops that this build really has.
function gatherSights404(directory){
  const byKey=new Map(directory.map(d=>[d.key,d])),used=new Set();
  const list=sights404.map(s=>{
    const stops=s.stops.map(k=>byKey.get(k)).filter(Boolean);
    stops.forEach(d=>used.add(d));
    return {...s,stops};
  });
  for(const d of directory){
    if(used.has(d))continue;
    used.add(d);
    const home=d.sight&&list.find(s=>s.key===d.sight);
    if(home)home.stops.push(d);
    else list.push({key:d.key,area:'more',name:d.name,desc:d.desc,tint:'#d8a557',stops:[d]});
  }
  return list.filter(s=>s.stops.length);
}
// A tower that rises, a wish that takes form or a land that hangs in the air
// begins with the stop and fills the way there. Dissolve to and from these.
function flies404(a,b){
  return [a,b].every(d=>d.skyCourt==null&&!d.mind)&&a.key!=='treeMirror';
}
// Stops where something unfolds are given the time to finish.
const rest404={mindSumeru:18,mindForms:54,mindScatter:12,mindFeast:14,mindAbode:13,mindWind:14,mindMani:15,mindPalm:11,mindGreat:24,mindPavilion:34,mindTremor:26,mindSmile:27,
  shaftArch:9,shaftJewel:10,berylLight:15,shaftDepth:10,lotusLight:12,lightRise:11.5,tenLands:12,fruitLight:8,treeMirror:10,skyWell:8,waterPulse:8,
  rainFlowers:9,flowerCanopy:7.5,panorama:8,skyWalk:8,listen:9,wenshu:9,puxian:9};
