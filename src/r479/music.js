// T0360, 273c06: 隨心所念，華香、伎樂、繒蓋、幢幡，無數無量供養之具自然化生，應念即至。
// T0366, 347a07: 彼佛國土，常作天樂。
// Whatever a thought calls up brings its own music with it: a short phrase of flute, harp or bells that
// comes from where the vision stands, answers itself, and is let go when the vision goes.
// The tunes and the setting are ours. All keep to the scale the harps already use.
// R514: played by the orchestra. Each vision has a leader, a harp under it, and a colour of its own.
const music479=mind441.add((()=>{
  // degrees of D E F# A B; '.' rests. One phrase calls, the other answers.
  // leader, beat in seconds, call, answer, what the harp does, colour
  const tunes={
    scatter:['flute',.62,'2 4 5 . 7 5 4 .','4 5 7 . 5 4 2 .','wave','chime'],
    sumeru:['chime',1.5,'0 . 2 .','3 . 0 .','pillar','halo'],       great:['chime',1.7,'0 . 3 .','2 . 0 .','pillar','sheng'],
    palm:['harp',.42,'5 7 8 10 8 7','7 5 4 2 4 .','roll','chime'],   feast:['pipa',.48,'4 5 7 5 8 .','7 5 4 5 2 .','wave','drum'],
    abode:['flute',.78,'0 2 4 5 . 4','5 7 5 4 2 .','wave','halo'],   mani:['harp',.3,'2 4 5 7 8 7 5 4','4 5 7 9 10 9 7 5','roll','bell'],
    forms:['konghou',.5,'0 4 5 7 9 .','10 9 7 5 4 .','roll','chime'], wind:['flute',.55,'7 8 7 5 4 .','5 7 5 4 2 .','wave','bell'],
    smile:['flute',.95,'4 . 5 7 . 5','4 . 2 0 . .','pillar','halo'], pavilion:['chime',.72,'5 7 9 10 . .','12 10 9 7 . .','roll','harp'],
    tremor:['chime',.9,'0 4 5 . 7 .','7 5 4 . 2 .','roll','drum']};
  const LEVEL={flute:.5,harp:.68,konghou:.68,pipa:.56,chime:.5};
  const alive=w=>{const o=w.show||w.home||w.set||w.flow;if(o)return !o.end;if(w.key==='sumeru')return !!w.root?.visible;if(w.key==='palm')return !!w.active;return !!w.levels?.some(l=>l.gone==null);};
  const born=new Map();let now=null,step=0,next=0,since=0,place=null;
  // How long a step of the tune is held: up to the next one, a rest included.
  const held=(row,i)=>{let n=1;while(row[i+n]==='.')n++;return n;};
  function under(band,how,at,beat,row,soft,answer,s,pos){ // the harp below a phrase of the tune
    const root=answer?57:50,o=(v,side)=>({at:at+v[0],vel:v[1]*soft,side,pos});
    band.note('harp',root-12,o([0,.46],s-.25));
    if(how==='pillar'){for(const [i,m] of [[0,root],[1,root+7],[2,root+12],[3,root+16]])band.note('harp',m,o([.05+.07*i,.4-.02*i],s-.2+.1*i));return;}
    const rungs=how==='roll'?[0,7,12,14,19]:[0,7,12,16,19,16,12,7],step=how==='roll'?.075:beat/2*(beat<.7?2:1),n=how==='roll'?5:Math.min(rungs.length,Math.floor(row.length*beat/step));
    for(let i=0;i<n;i++)band.note('harp',root+(answer&&rungs[i]===16?17:rungs[i]),o([.04+i*step,(.4-.012*i)],s-.3+.07*i));
  }
  function colour(band,kind,at,beat,row,soft,answer,s,pos){
    if(kind==='halo'||kind==='sheng')band.note(kind,(answer?76:74)-(kind==='sheng'?12:0),{at:at+.1,vel:.4*soft,len:row.length*beat,side:-s*.6,pos});
    else if(kind==='drum'){band.note('drum',50,{at,vel:.42*soft,side:s*.5,pos});band.note('drum',52,{at:at+beat*2.5,vel:.3*soft,side:s*.5+.15,pos});}
    else if(kind==='bell')band.note('bell',86,{at:at+beat*(row.length-1),vel:.45*soft,side:s,pos});
    else if(kind==='harp')band.gliss(answer?'As':'D',at+beat*4.2,!answer,.34*soft,1.3,pos);
    else band.note('chime',answer?81:86,{at:at+beat*(row.length-1),vel:.4*soft,side:s*.8,pos});
  }
  // One step of the tune of a vision, at `at`; returns its length.
  function sound(band,key,i,at,soft,s,pos=null){
    const [kind,beat,a,b,how,tint]=tunes[key],A=a.split(' '),B=b.split(' '),rest=kind==='chime'?3:4,round=A.length+B.length+2*rest,j=i%round;
    const answer=j>=A.length+rest,row=answer?B:A,k=answer?j-A.length-rest:j;
    if(k===0){under(band,how,at,beat,row,soft,answer,s,pos);colour(band,tint,at,beat,row,soft,answer,s,pos);}
    if(k<row.length&&row[k]!=='.'){
      const n=band.deg(+row[k])+(kind==='flute'||kind==='chime'?12:0),len=held(row,k)*beat,late=(Math.random()-.5)*.016;
      band.note(kind,n,{at:at+late+.01,vel:LEVEL[kind]*(k===0?1.08:.96)*soft,side:s,pos,len:kind==='flute'?len*1.03:0});
      if(kind==='harp'&&k%2===0)band.note('harp',n-12,{at:at+late+.03,vel:.42*soft,side:s-.15,pos});
    }
    return beat;
  }
  function update(t){
    // of several visions at once, the one called last is the one that is heard
    let w=null;for(const x of wish442.items){if(!alive(x)){born.delete(x);continue;}if(!born.has(x))born.set(x,t);if(!w||born.get(x)>=born.get(w))w=x;}
    const ac=audio.ctx,band=audio.band;
    if(w?.key!==now?.key){now=w||null;step=0;since=t;next=0;band?.guest(!!(now&&tunes[now.key]));}
    if(!now||!ac||!band||!audio.on||ac.state!=='running'||document.hidden)return;
    if(!tunes[now.key]||t-since<1.6||!band.has('harp'))return;
    if(next<ac.currentTime-.5)next=ac.currentTime+.08;
    if(next>ac.currentTime+.2)return;
    // the 3D position follows the place of the vision; a breath of rest between the phrases
    const o=now.show||now.home||now.set||now.flow||now.levels?.findLast?.(l=>l.gone==null);
    const x=o?.x??player.x,y=o?.y??((player.y??1.7)+(now.key==='scatter'||now.key==='pavilion'?5:1.6)),z=o?.z??player.z;
    const pos=o?.x!=null?{x,y,z,ref:14,roll:.42}:null;
    const s=audio.side513?audio.side513(x,z)*.8:0,soft=(.92+.08*Math.sin(step*1.7))*Math.min(1,.62+(t-since)/20)*(step>40?.86:1);
    next+=sound(band,now.key,step++,next,soft,s,pos);
  }
  return {update,tunes,alive,sound,get now(){return now?.key??null;},clear(){now=null;audio.band?.guest(false);}};
})());
