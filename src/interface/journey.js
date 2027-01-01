// Hold to inspect the world at full size without losing a selection, a
// search or the dialog's scroll position. Capture keeps release local.
function holdPreview404(panel,peek){
  function preview(hide){panel.classList.toggle('preview404',hide);}
  const restorePanel=()=>preview(false);
  peek.addEventListener('contextmenu',e=>e.preventDefault());
  peek.addEventListener('pointerdown',e=>{
    if(e.button!==0)return;
    peek.setPointerCapture?.(e.pointerId);preview(true);
  });
  for(const k of ['pointercancel','pointerup','lostpointercapture','blur'])peek.addEventListener(k,restorePanel);
  addEventListener('keydown',e=>{
    if(e.target===peek&&(e.code==='Space'||e.code==='Enter')){e.preventDefault();preview(true);}
  },true);
  peek.addEventListener('keyup',restorePanel);
  addEventListener('blur',restorePanel);panel.addEventListener('close',restorePanel);
}
// Build the list on first opening, once every district has supplied its
// stops. One button stands for one main sight. Choosing it starts the tour.
function journeyGuide404(panel,directory,begin){
  if(!document.defaultView)return {open(){},mark(){}};
  const id=k=>document.getElementById('journey'+k+'404');
  const field=id('Find'),region=id('Group'),header=id('Current'),help=id('Help');
  holdPreview404(panel,id('Peek'));
  const scroller=panel.querySelector('.stops404');
  const variants={台:'臺',華:'花',黄:'黃',宝:'寶',观:'觀',弥:'彌',萨:'薩',盖:'蓋',莲:'蓮',讲:'講',楞:'稜',棱:'稜',
    国:'國',现:'現',树:'樹',变:'變',发:'發',经:'經',红:'紅',蓝:'藍',双:'雙',两:'兩',并:'並',
    贤:'賢',狮:'獅',闻:'聞',说:'說',课:'課',听:'聽',众:'眾',颜:'顏',脸:'臉',
    侧:'側',边:'邊',饰:'飾',写:'寫',璎:'瓔',镶:'鑲'};
  const normalize=s=>s.toLowerCase().replace(/./gu,c=>variants[c]||c).replace(/\s+/g,'');
  const aliases={
    lotusLight:'蓮花放光 蓮華現佛 花中現佛 光中出佛 紫金色 佛身 寶池 觀佛',
    lightRise:'琉璃地 寶光 光明臺 台 地光成臺 光化樓閣 變現 天上的樓閣 八種清風 幻化',
    skyMusic:'天樂 箜篌 樂器 天上音樂 琵琶 鼓 笙 簫',
    skyBell:'天樂 音樂 空中樓閣 光明臺 寶鈴 鈴鐺 風鈴 铃铛',
    skyWalk:'漫遊 步行 地面 黃金道 琉璃地 光明台 空中樓閣 幻化 地涌寶光',
    skyWell:'光明臺 光源 地涌寶光 琉璃地 金繩 八瓣 來源',
    skyInner:'空中樓閣 寶樓 樓內 七層 宮殿 天上 光明台 樓心 珠燈',
    galleryInlay:'觀池寶樓 中庭 琉璃地 伎樂 天人 聽樂 蓮紋',
    lights:'空中宮殿 天上的樓閣 光明臺 虛空 空中樓閣 天樂 層樓',
    shoreLamp:'欄楯 圍欄 路燈 路邊 寶珠燈 七寶燈 黃金燈 幢燈',
    padmaPair:'雙尊經行 兩位行走菩薩 蓮池經行 兩位觀音 白衣與紅衣 雙人 並肩 同行 行走的菩薩',
    treeMirror:'如明鏡 隨願應現 隨願映國 第四十願 他方國土 十方佛國土 樹中觀國 寶樹隨願 隨願應果',
    tenLands:'寶蓋 十方佛國土 映現十方佛國 蓋中佛土 蓋中十方 近觀 小花蓋 樹上花果',
    fruitLight:'寶果 發光 放光 花蓋 寶蓋 小花蓋 幻化 花果變化 寶果放光',
    shaftPanel:'黃金柱 地下金幢 七寶金床 側面',
    shaftArch:'金幢寶窗 金幢拱窗 梨形 白鑽 密鑲 金幢上段',
    shaftJewel:'黃金柱子側邊的寶石 黃金柱側面寶石 側邊寶石 柱身寶石 金幢珠飾 寶石特寫 蓮花鑲座 紅寶石 瓔珞特寫',
    listen:'聽法 說法 聽眾 眾會 地面講課 觀音菩薩',sanctum:'聽法 說法 七寶講堂 五音',
    wenshu:'文殊說法 文殊講席 華嚴聞法 淨行品 聽經',puxian:'普賢說法 普賢講席 華嚴聞法 普賢行願品 聽經',
    wenshuFace:'文殊微笑 文殊眼神 文殊臉部',puxianFace:'普賢微笑 普賢眼神 普賢臉部',
    standards:'花蓋 華蓋 蓋下',flowerBanners:'垂珠 寶幡 寶幔 瓔珞',
    berylLight:'琉璃光 琉璃地 光明 金幢 珠光 星月 七色 七彩 月輪 青蓮開敷 水精星河 翠玉瓔珞 金珀月輪 紅蓮重華 紅碧珠網 紫晶雲光',
    shaftCrown:'黃金柱 柱頭 八面金幢 八方柱 琉璃地下',
    shaftDepth:'往下看 低頭看 俯視柱群 地下柱群 柱腳 金幢深處 俯看黃金柱',
    goldShaft:'黃金柱 地下金柱 金剛七寶金幢 八方柱 琉璃地下',
    songGuanyin:'宋式觀世音 觀音菩薩 左講堂',
    maitreya:'右講堂',flowerCanopy:'花蓋',streamers:'寶幡 珠幡'
  };
  for(const blue of [true,false])for(const suffix of ['','Face','Quarter','Side','Back']){
    aliases[(blue?'padmaBlue':'padma')+suffix]='經行 走路 行走 地面 菩薩 觀世音 立像 经行 '+
      (blue?'白衣 藍髮 蓝发 青髮 花苞':'紅衣 紅髮 红衣 红发 珊瑚')+
      ({Side:' 侧脸 側臉 侧面 90度',Quarter:' 45度 側顏 侧颜',Back:' 背影',Face:' 五官 臉 脸'}[suffix]||'');
  }
  const sights=gatherSights404(directory),home=new Map(),shelf=document.getElementById('sights404');
  const groups=areas404.map(([area,label])=>{
    const members=sights.filter(s=>s.area===area);
    if(!members.length)return null;
    const title=document.createElement('h3'),list=document.createElement('section'),choice=document.createElement('option');
    title.textContent=choice.textContent=label;list.id=area+'Sights';choice.value=list.id;
    region.append(choice);shelf.append(title,list);
    const entries=members.map(sight=>{
      const b=document.createElement('button'),name=document.createElement('span'),small=document.createElement('small');
      const n=sight.stops.length,about=n>1?n+' 景　'+sight.desc:sight.desc;
      b.type='button';b.dataset.sight=sight.key;b.style.setProperty('--stone',sight.tint);
      name.textContent=sight.name;small.textContent=about;b.append(name,small);list.append(b);
      const entry={b,small,about,sight,from:null,own:normalize(sight.name+sight.desc+'|'+label),
        stops:sight.stops.map(d=>({d,match:normalize(d.name+d.desc+'|'+(aliases[d.key]||''))}))};
      for(const d of sight.stops)home.set(d,entry);
      b.addEventListener('click',()=>begin(sight,entry.from?.key));
      return entry;
    });
    return {list,title,entries};
  }).filter(Boolean);
  {
    // The depth of the pools stays below the sights, as a setting.
    const list=document.getElementById('depthStops'),title=list.previousElementSibling,choice=document.createElement('option');
    choice.textContent=title.textContent;choice.value=list.id;region.append(choice);
    groups.push({list,title,entries:Array.from(list.children,b=>({b,own:normalize(b.textContent+title.textContent),stops:[]}))});
  }
  let current=null;
  function mark(d){
    const next=home.get(d);
    if(current!==next){
      current?.b.removeAttribute('aria-current');
      next?.b.setAttribute('aria-current','location');
      current=next;
    }
    header.textContent=next?next.sight.name:'';
    help.textContent=isTouch?'點一處主景，自動巡看各個角度。輕觸畫面就能停下。':
      '點一處主景，自動巡看各個角度與細節。點畫面或按移動鍵就能停下。';
  }
  function filter(){
    const key=normalize(field.value);
    let count=0;
    for(const {list,title,entries} of groups){
      const included=!region.value||region.value===list.id;
      let n=0;
      for(const e of entries){
        // A search for a detail finds its sight and starts from that detail.
        const inside=key&&included?e.stops.find(s=>s.match.includes(key)):null;
        const own=e.own.includes(key);
        e.b.hidden=!included||!(own||inside);if(!e.b.hidden)n++;
        if(!e.small)continue;
        e.from=inside&&!(own&&normalize(e.sight.name).includes(key))?inside.d:null;
        e.small.textContent=e.from&&e.stops.length>1?'從「'+e.from.name+'」看起':e.about;
      }
      title.hidden=list.hidden=n===0;
      if(list.id==='depthStops')id('Detail').hidden=list.hidden;
      count+=n;
    }
    id('Empty').hidden=count>0;
    scroller.scrollTop=0;
  }
  field.addEventListener('input',filter);
  region.addEventListener('change',()=>{field.value='';filter();});
  id('All').addEventListener('click',()=>{field.value=region.value='';filter();});
  function open(d){
    region.value=field.value='';filter();mark(d);
    if(current){
      const item=current.b.getBoundingClientRect(),area=scroller.getBoundingClientRect();
      if(item.top<area.top||item.bottom>area.bottom)
        scroller.scrollTop+=item.top-area.top-area.height*.32;
    }
  }
  return {mark,open,sights};
}
