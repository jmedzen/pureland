// T0360, 273c06: 隨心所念，華香、伎樂、繒蓋、幢幡，無數無量供養之具自然化生，應念即至。
// T0366, 347a07: 彼佛國土，常作天樂。
// Whatever a thought calls up brings its own music with it: a short phrase of flute, harp or bells that
// comes from where the vision stands, answers itself, and is let go when the vision goes.
// The tunes and the instruments are ours. All keep to the scale the pad and the harps already use.
const music479=mind441.add((()=>{
  // degrees of D E F# A B; '.' rests. One phrase calls, the other answers.
  const S=[62,64,66,69,71],hz=n=>440*2**((n-69)/12),note=d=>S[((d%5)+5)%5]+12*Math.floor(d/5);
  const tunes={
    scatter:['flute',.62,'2 4 5 . 7 5 4 .','4 5 7 . 5 4 2 .'],
    sumeru:['bell',1.5,'0 . 2 .','3 . 0 .'],                    great:['bell',1.7,'0 . 3 .','2 . 0 .'],
    palm:['harp',.42,'5 7 8 10 8 7','7 5 4 2 4 .'],              feast:['harp',.48,'4 5 7 5 8 .','7 5 4 5 2 .'],
    abode:['flute',.78,'0 2 4 5 . 4','5 7 5 4 2 .'],             mani:['harp',.3,'2 4 5 7 8 7 5 4','4 5 7 9 10 9 7 5'],
    forms:['harp',.5,'0 4 5 7 9 .','10 9 7 5 4 .'],              wind:['flute',.55,'7 8 7 5 4 .','5 7 5 4 2 .'],
    smile:['flute',.95,'4 . 5 7 . 5','4 . 2 0 . .'],             pavilion:['bell',.72,'5 7 9 10 . .','12 10 9 7 . .'],
    tremor:['bell',.9,'0 4 5 . 7 .','7 5 4 . 2 .'],              beryl:['harp',.7,'5 . 7 9 . 7','4 . 5 2 . .']};
  const alive=w=>{const o=w.show||w.home||w.set||w.flow;if(o)return !o.end;if(w.key==='sumeru')return !!w.root?.visible;if(w.key==='palm')return !!w.active;return !!w.levels?.some(l=>l.gone==null);};
  const born=new Map();let now=null,step=0,next=0,since=0,out=null;
  function voice(kind,f,at,gain,len,to){
    const ac=audio.ctx,g=ac.createGain(),parts=[];g.gain.setValueAtTime(.0001,at);
    if(kind==='flute'){ // breath first, then the tone, with a slow vibrato that opens late
      g.gain.linearRampToValueAtTime(gain,at+.16);g.gain.setTargetAtTime(gain*.72,at+.2,.4);g.gain.setTargetAtTime(.0001,at+len,.28);
      const vib=ac.createOscillator(),depth=ac.createGain();vib.frequency.value=4.6;depth.gain.setValueAtTime(0,at);depth.gain.linearRampToValueAtTime(f*.0055,at+len);vib.connect(depth);parts.push(vib);
      for(const [m,k] of [[1,1],[2,.2],[3,.055]]){const o=ac.createOscillator(),q=ac.createGain();o.frequency.value=f*m;depth.connect(o.frequency);q.gain.value=k;o.connect(q).connect(g);parts.push(o);}
    }else{
      const bell=kind==='bell',end=bell?4.6:2.2;g.gain.linearRampToValueAtTime(gain,at+(bell?.02:.006));g.gain.exponentialRampToValueAtTime(.0001,at+end);len=end;
      for(const [m,k,type] of bell?[[1,1,'sine'],[2.01,.3,'sine'],[2.76,.14,'sine'],[.5,.25,'sine']]:[[1,.8,'triangle'],[2,.24,'sine'],[3,.08,'sine']]){const o=ac.createOscillator(),q=ac.createGain();o.type=type;o.frequency.value=f*m;q.gain.value=k;o.connect(q).connect(g);parts.push(o);}
    }
    g.connect(to);for(const o of parts){o.start(at);o.stop(at+len+1.4);}
  }
  function update(t){
    // of several visions at once, the one called last is the one that is heard
    let w=null;for(const x of wish442.items){if(!alive(x)){born.delete(x);continue;}if(!born.has(x))born.set(x,t);if(!w||born.get(x)>=born.get(w))w=x;}
    const ac=audio.ctx;
    if(w?.key!==now?.key){now=w||null;step=0;since=t;next=0;}
    if(!now||!ac||!audio.on||!audio.bus||ac.state!=='running'||document.hidden)return;
    const tune=tunes[now.key];if(!tune||t-since<1.6)return;
    const [kind,beat,a,b]=tune;if(next<ac.currentTime-.5)next=ac.currentTime+.05;
    if(next>ac.currentTime+.12)return;
    // the pan follows the place of the vision; a breath of rest between the phrases
    const o=now.show||now.home||now.set,x=o?.x??player.x,z=o?.z??player.z;if(!out||out.x!==x||out.z!==z)out={x,z,to:audio.pan404?audio.pan404(x,z):audio.bus};
    const A=a.split(' '),B=b.split(' '),rest=kind==='bell'?3:4,round=A.length+B.length+2*rest,i=step%round,turn=Math.floor(step/round);step++;
    const d=i<A.length?A[i]:i>=A.length+rest&&i<A.length+rest+B.length?B[i-A.length-rest]:'.';
    if(d!=='.'){const soft=(.75+.25*Math.sin(step*2.4))*Math.min(1,.45+(t-since)/12)*(turn>1?.72:1),n=note(+d)+(kind==='flute'?12:0);
      voice(kind,hz(n),next,(kind==='flute'?.017:kind==='bell'?.02:.024)*soft,beat*1.05,out.to);}
    next+=beat;
  }
  return {update,tunes,alive,voice,get now(){return now?.key??null;},clear(){now=null;}};
})());
