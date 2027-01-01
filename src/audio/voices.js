// R514. 光明樂音: every instrument of the orchestra, made by arithmetic. Nothing is recorded and nothing is
// downloaded. This function stands alone, because it is sent as text to a worker, which makes the notes
// one after another while the picture goes on undisturbed.
//   strings  two sets of partials for each string, one that dies quickly and one that lingers a hair out of
//            tune with it, as the two planes of a real string do; the place of the pluck, the stiffness of the
//            string, the wood behind it and the finger on it; and a halo which opens after the pluck.
//   wind     a breath whose strength decides how bright the tone is, air around the partials, a late vibrato.
//   metal    modes of bars, bowls and small bells, each of them a pair that beats slowly.
//   reeds, glass and the ground: clouds of partials woven into loops without a seam (after Paul Nasca's PADsynth).
function voices514(compact=false){
  const SR=compact?24000:32000,TAU=2*Math.PI;
  let seed=1;const R=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;},G=()=>R()+R()+R()-1.5;
  const hz=m=>440*2**((m-69)/12),bump=(f,c,w)=>Math.exp(-(((f-c)/w)**2));
  const pair=sec=>{const n=Math.floor(sec*SR);return [new Float32Array(n),new Float32Array(n)];};
  // Adds one dying partial. `turn` is how far apart its phase is in the two ears, which is what makes it wide.
  function ring(out,f,a,t60,{at=0,turn=0,side=0,ph=R()*TAU,rise=0}={}){
    if(f>SR*.46||a<1e-5)return;
    const [l,r]=out,n0=Math.floor(at*SR),n=Math.min(l.length-n0,Math.floor(t60*1.25*SR)),k=10**(-3/(t60*SR)),c=k*Math.cos(TAU*f/SR),s=k*Math.sin(TAU*f/SR);
    const gl=Math.cos((side+1)*Math.PI/4)*1.414,gr=Math.sin((side+1)*Math.PI/4)*1.414,cl=gl*Math.cos(turn),sl=gl*Math.sin(turn),cr=gr*Math.cos(turn),sr=-gr*Math.sin(turn);
    let x=a*Math.cos(ph),y=a*Math.sin(ph);const up=rise*SR;
    for(let i=0;i<n;i++){
      const e=i<up?.5-.5*Math.cos(Math.PI*i/up):1;l[n0+i]+=e*(x*cl-y*sl);r[n0+i]+=e*(x*cr-y*sr);
      const t=x*c-y*s;y=x*s+y*c;x=t;
    }
  }
  // Noise in a band, for a finger, a nail, a mallet or a breath.
  function puff(out,f,q,a,t60,{at=0,side=0,rise=.001}={}){
    const [l,r]=out,n0=Math.floor(at*SR),n=Math.min(l.length-n0,Math.floor(t60*1.3*SR)),w=TAU*Math.min(f,SR*.42)/SR,al=Math.sin(w)/(2*q),b0=al/(1+al),a1=-2*Math.cos(w)/(1+al),a2=(1-al)/(1+al),k=10**(-3/(t60*SR));
    for(let ear=0;ear<2;ear++){let x1=0,x2=0,y1=0,y2=0,e=a*(1+(ear?side:-side));const d=ear?r:l;
      for(let i=0;i<n;i++){const x=R()*2-1,y=b0*(x-x2)-a1*y1-a2*y2;x2=x1;x1=x;y2=y1;y1=y;d[n0+i]+=y*e*Math.min(1,i/(rise*SR));e*=k;}}
  }
  // Bends the time of a note a little, which bends its pitch: cents(t) is how sharp it is.
  function bend(out,cents){
    const n=out[0].length,res=[new Float32Array(n),new Float32Array(n)];let p=0,rate=1;
    for(let i=0;i<n;i++){
      const j=Math.floor(p),u=p-j;if(j+2<n)for(let c=0;c<2;c++)res[c][i]=out[c][j]+(out[c][j+1]-out[c][j])*u;
      if(!(i&31))rate=2**(cents(i/SR)/1200);p+=rate;
    }
    return res;
  }

  function string(m,v,o){
    const f0=hz(m),long=o.long*(f0/220)**-o.fall,out=pair(Math.min(o.max,Math.max(1.5,long*1.15))),B=o.stiff*(f0/260)**.8;
    const top=o.top[v]*(1+f0/2600);let sum=0;const parts=[];
    for(let h=1;h<=70;h++){
      const f=f0*h*Math.sqrt(1+B*h*h);if(f>11500)break;
      // Where the finger stands decides which partials are missing.
      let a=(.4+Math.abs(Math.sin(Math.PI*h*o.place)))/h**o.slope*Math.exp(-((f/top)**1.5));
      let wood=1;for(const [c,w,g] of o.wood)wood+=g*bump(f,c,w);a*=wood*(.86+.28*R());
      parts.push([h,f,a]);sum+=a*a;
    }
    const k=.3/Math.sqrt(sum);
    for(const [h,f,a] of parts){
      const t=long/(1+(f/o.damp)**1.5)*(.88+.24*R()),turn=.12+.38*R(),side=.3*G();
      ring(out,f,a*k*.42,t*.4,{turn,side,ph:Math.PI/2+.3*G(),rise:o.soft});
      ring(out,f*2**((.5+R())/1200),a*k*.66,t,{turn:turn+.25,side:-side,ph:Math.PI/2+.3*G(),rise:o.soft});
    }
    // The halo: a few partials again, each a small choir, which open after the pluck and outlast it.
    for(const [h,g] of [[1,.6],[2,1],[3,.5],[4,.45],[6,.2]])for(let j=0;j<4;j++)ring(out,f0*h*2**([-7,-2.5,2.5,7][j]*(.7+.5*R())/1200),k*o.halo*g*.25,long*.8/(1+h*.12),{turn:(j-1.5)*.7,side:G()*.6,rise:.22+.25*R(),at:.01});
    puff(out,o.nail[0]*(1+.25*v),o.nail[1],o.nail[2]*(v?1:.55),o.nail[3],{side:.1*G()});
    for(const [c,,g] of o.wood)ring(out,c*(.97+.06*R()),.022*g*(v?1.2:.8),.16,{turn:.6,rise:.002});
    return o.glide?bend(out,t=>o.glide*(v?1.25:.7)*Math.exp(-t/.05)):out;
  }
  const HARP={long:8.6,fall:.55,max:compact?4.5:7,stiff:3e-5,place:.44,slope:.72,top:[1500,2700],damp:1700,soft:.0022,halo:.34,wood:[[190,60,.3],[340,90,.3],[610,140,.25],[1150,300,.25],[2600,600,.35]],nail:[1500,1.1,.05,.03]};
  const KONGHOU={long:7,fall:.55,max:compact?3.8:5.6,stiff:6e-5,place:.29,slope:.95,top:[2100,3900],damp:2300,soft:.0014,halo:.42,glide:7,wood:[[260,80,.3],[520,130,.3],[1400,420,.4],[2700,700,.5]],nail:[2600,1.2,.06,.022]};
  const PIPA={long:3.4,fall:.5,max:compact?2.4:3,stiff:1.1e-4,place:.13,slope:.92,top:[2600,4600],damp:3400,soft:.0008,halo:.16,glide:11,wood:[[430,110,.8],[880,200,.9],[1750,420,.6],[3100,700,.35]],nail:[3300,1.3,.11,.018]};

  function wheel(m){ // 輪指: the five fingers of the pipa, one after another
    const end=compact?2.4:3.3,a=string(m,0,PIPA),b=string(m,1,PIPA),out=pair(compact?2.5:3.4);let t=0,j=0;
    while(t<(compact?2.2:3.1)){const s=j%5===0?b:a,n0=Math.floor(t*SR),g=(j%5===0?.55:.62+.12*R())*Math.min(1,.5+t*1.4)*Math.min(1,(end-t)*1.3),n=Math.min(s[0].length,out[0].length-n0);
      for(let c=0;c<2;c++)for(let i=0;i<n;i++)out[c][n0+i]+=s[c][i]*g*Math.exp(-i/(SR*.5));t+=.087*(.94+.12*R());j++;}
    return out;
  }
  function flute(m){
    const f0=hz(m),sec=compact?3.4:5,out=pair(sec),n=out[0].length,H=[];for(let h=1;h<=12&&f0*h<9500;h++)H.push(h);
    // 笛膜: the thin skin which gives the upper partials their light.
    const base=H.map(h=>[1,.42,.26,.11,.085,.05,.035,.022,.014,.01,.007,.005][h-1]*(h===1?1:(700/f0)**.35)*(1+.8*bump(f0*h,3100,900)));
    const ph=H.map(()=>R()*TAU),wide=H.map(h=>h===1?.08:.15+.3*R()),drift=[R()*9,R()*9,R()*9];
    let amp=H.map(()=>0),step=0,wob=0;const vf=4.7+.4*R();
    // Air, shaped by the pipe: noise heard through the first partials of the note.
    const air=pair(sec);puff(air,f0,14,.9,60,{rise:.05});puff(air,f0*2,16,.6,60,{rise:.05});puff(air,3900,.9,.1,60,{rise:.05});
    for(let i=0;i<n;i++){
      const t=i/SR;
      if(!(i&31)){
        const late=Math.min(1,Math.max(0,(t-.45)/1.1)),vib=late*Math.sin(TAU*vf*t+.6*Math.sin(t*1.3+drift[0]));
        const blow=(1-Math.exp(-t/.055))*(1+.045*Math.sin(t*2.1+drift[1])+.03*Math.sin(t*5.3+drift[2]))*(1+.11*vib)*(1+.14*Math.exp(-(((t-.13)/.08)**2)));
        amp=H.map((h,j)=>base[j]*blow**(1+.32*(h-1)));wob=blow;
        step=TAU*f0/SR*2**((9*vib+3*Math.sin(t*.9+drift[1])-22*Math.exp(-t/.035))/1200);
      }
      let l=0,r=0;for(let j=0;j<H.length;j++){const p=ph[j]+=step*H[j],a=amp[j],w=wide[j];l+=a*Math.sin(p-w);r+=a*Math.sin(p+w);}
      const chiff=.05+.16*Math.exp(-t/.05);out[0][i]=.2*l+air[0][i]*chiff*wob*.55;out[1][i]=.2*r+air[1][i]*chiff*wob*.55;
    }
    return out;
  }
  // 磬: a bowl of clear metal. Every mode is a pair, so that the tone slowly turns.
  function chime(m,v){
    const f0=hz(m),long=6.8*(f0/520)**-.5,out=pair(Math.min(compact?4:6,Math.max(compact?2:2.4,long*.9)));
    for(const [q,a,t] of [[1,1,1],[2.002,.2,.6],[2.76,.15,.3],[4.07,.07,.2],[5.43,.085,.14],[8.2,.03,.07]])for(const d of [-1,1])
      ring(out,f0*q+d*(.16+.22*R())*Math.sqrt(q),.16*a,long*t*(.9+.2*R()),{turn:d*(.12+.3*R()),side:d*.25,rise:q<1.5?.004:.0015,ph:Math.PI/2+.4*G()});
    for(const [h,g] of [[2,1],[3,.5],[4,.6]])for(let j=0;j<3;j++)ring(out,f0*h*2**(5*G()/1200),.012*g,long*.55,{turn:TAU*R(),rise:.3+.2*R(),side:G()*.7});
    puff(out,2600+f0,1.3,.02,.02);return out;
  }
  function bells(list,sec){ // small bells: strikes of [time, frequency, loudness, place]
    const out=pair(sec);
    for(const [at,f,a,side] of list){const t=2.6*(f/2600)**-.6;
      for(const [q,g,d] of [[1,1,1],[1.503,.35,.7],[2.44,.4,.5],[3.31,.2,.33]])for(const s of [-1,1])ring(out,f*q+s*(.6+1.1*R()),.05*a*g,t*d*(.85+.3*R()),{at,side:side+s*.15,turn:s*.5,rise:.0012});}
    return out;
  }
  function drum(k){ // 腰鼓: a skin, struck by the hand
    const f0=[88,98,82][k%3],out=pair(1.9);
    [[1,1,.95],[1.593,.5,.5],[2.135,.32,.36],[2.295,.24,.3],[2.653,.16,.24],[2.917,.12,.2],[3.5,.07,.14],[4.24,.04,.1]].forEach(([q,a,t])=>ring(out,f0*q,.36*a,t*(.9+.2*R()),{turn:q>1?.3+.5*R():.05,ph:Math.PI/2,rise:.0025}));
    puff(out,420,.8,.16,.06);puff(out,1500,.8,.05,.03);return bend(out,t=>150*Math.exp(-t/.045));
  }

  /* ---- loops ---- */
  function weave(kind,midi,N){
    const cosT=new Float32Array(N/2),sinT=new Float32Array(N/2);for(let i=0;i<N/2;i++){cosT[i]=Math.cos(TAU*i/N);sinT[i]=Math.sin(TAU*i/N);}
    const re=new Float32Array(N),im=new Float32Array(N),f0=hz(midi);
    const K={ // loudness of partial h at f, how wide it is in cents, how that grows, where it ends
      warm:[(h,f)=>1/h**1.35*(h%2?1:.72)*Math.exp(-f/2100),21,.96,4200],
      air:[(h,f)=>(h===1?.8:h===2?1:1/h**1.05)*(.25+.9*bump(f,620,330)+.75*bump(f,1180,420)+.42*bump(f,2900,900)+.2*bump(f,4300,1300)),46,.92,7600],
      sheng:[(h,f)=>1/h**.85*(h%2?1:.8)*(.3+bump(f,760,380)+.8*bump(f,1500,480)+.35*bump(f,2700,700))*Math.exp(-f/3600),4,.8,8000,4],
      halo:[(h,f)=>[1,.5,.3,.22,.08,.1,.03,.05][h-1]||0,5,.7,9000,1.8]}[kind];
    for(let h=1;h<60;h++){
      const f=f0*h*(1+1e-5*h*h);if(f>K[3])break;let a=K[0](h,f);if(!a)continue;
      const s=Math.max(.35,(2**(K[1]/1200)-1)*f0*h**K[2]*N/SR/2),mid=f*N/SR;a/=Math.sqrt(s);
      if(K[4]){const i=Math.round(mid),e=a*K[4]*Math.sqrt(s)*1.33;for(let ear=0,p=R()*TAU;ear<2;ear++,p+=.5){const x=e*Math.cos(p),y=e*Math.sin(p);if(!ear){re[i]+=x;im[i]+=y;re[N-i]+=x;im[N-i]-=y;}else{re[i]-=y;im[i]+=x;re[N-i]+=y;im[N-i]+=x;}}}
      for(let i=Math.max(1,Math.floor(mid-4*s));i<Math.min(N/2,mid+4*s+1);i++){
        const e=a*Math.exp(-(((i-mid)/s)**2)/2);
        for(let ear=0;ear<2;ear++){const p=R()*TAU,x=e*Math.cos(p),y=e*Math.sin(p);
          if(!ear){re[i]+=x;im[i]+=y;re[N-i]+=x;im[N-i]-=y;}else{re[i]-=y;im[i]+=x;re[N-i]+=y;im[N-i]+=x;}}
      }
    }
    // One transform for both ears: the left is its real part, the right its imaginary part.
    for(let i=1,j=0;i<N;i++){let b=N>>1;for(;j&b;b>>=1)j^=b;j^=b;if(i<j){let t=re[i];re[i]=re[j];re[j]=t;t=im[i];im[i]=im[j];im[j]=t;}}
    for(let len=2;len<=N;len<<=1){const h=len>>1,step=N/len;
      for(let i=0;i<N;i+=len)for(let k=0,w=0;k<h;k++,w+=step){const a=i+k,b=a+h,c=cosT[w],s=sinT[w],x=re[b]*c-im[b]*s,y=re[b]*s+im[b]*c;re[b]=re[a]-x;im[b]=im[a]-y;re[a]+=x;im[a]+=y;}}
    let e=0;for(let i=0;i<N;i++)e+=re[i]*re[i]+im[i]*im[i];const k=.1/Math.sqrt(e/(2*N));for(let i=0;i<N;i++){re[i]*=k;im[i]*=k;}
    return [re,im];
  }

  // How loud the ear finds it (BS.1770): the loudest 0.4 s of a struck note, the middle of a held one.
  function loud(out,held){
    const f=(f0,kind)=>{const w=TAU*f0/SR,c=Math.cos(w),A=10**(4/40),al=Math.sin(w)/(2*(kind?.7072:.5003));
      const b=kind?[A*((A+1)+(A-1)*c+2*A**.5*al),-2*A*((A-1)+(A+1)*c),A*((A+1)+(A-1)*c-2*A**.5*al)]:[(1+c)/2,-(1+c),(1+c)/2],a=kind?[(A+1)-(A-1)*c+2*A**.5*al,2*((A-1)-(A+1)*c),(A+1)-(A-1)*c-2*A**.5*al]:[1+al,-2*c,1-al];
      return [b[0]/a[0],b[1]/a[0],b[2]/a[0],a[1]/a[0],a[2]/a[0]];},P=f(1682,1),Q=f(38.1,0),hop=1600,n=out[0].length,e=new Float64Array(Math.ceil(n/hop));
    for(const d of out){let a=0,b=0,p=0,q=0,s=0,t=0;for(let i=0;i<n;i++){const x=d[i],y=P[0]*x+P[1]*a+P[2]*b-P[3]*p-P[4]*q;b=a;a=x;const z=Q[0]*y+Q[1]*p+Q[2]*q-Q[3]*s-Q[4]*t;q=p;p=y;t=s;s=z;e[Math.floor(i/hop)]+=z*z;}}
    const w=[];for(let i=0;i+8<=Math.max(8,e.length);i++){let s=0;for(let j=0;j<8;j++)s+=e[i+j]||0;w.push(s/(8*hop));}
    w.sort((a,b)=>a-b);return 10*Math.log10((held?w[w.length>>1]:w[w.length-1])+1e-14)-.691;
  }
  const LOOPS=compact?{warm:1<<16,air:1<<16,sheng:1<<16,halo:1<<16}:{warm:1<<17,air:1<<17,sheng:1<<17,halo:1<<17};
  // One note, ready to be played: `g` brings every one of them to the same loudness.
  function make({i,m,v=1}){
    seed=1+((m*7919+v*104729+i.length*1299709+i.charCodeAt(0)*15485863)%2147483000);
    let out,loop=null;
    if(LOOPS[i]){out=weave(i,m,LOOPS[i]);loop=[0,LOOPS[i]/SR];if(i==='warm'||i==='air')return {i,v,m,sr:SR,d:loop[1],loop,g:1,ch:out};}
    else out=i==='harp'?string(m,v,HARP):i==='konghou'?string(m,v,KONGHOU):i==='pipa'?string(m,v,PIPA):i==='roll'?wheel(m):i==='flute'?flute(m):i==='chime'?chime(m,v):i==='drum'?drum(m):
      i==='bell'?bells([[0,hz(m+12)*[1,1.12,.94][v]*1.01,1,0],[.07+.03*v,hz(m+19),.35,.3]],3.2):
      bells(Array.from({length:30},(_,k)=>[.15+k*(compact?.15:.2)*(.75+.5*R()),hz([110,107,105,102,100,98,95,93,90,88][Math.floor(k/3)]+(R()<.3?2:0)),(.35+.65*R())*Math.sin(Math.PI*(k+2)/33),G()*.8]),compact?6:9);
    const n=out[0].length;
    // A string is let go before the end of its memory, never cut.
    if(!loop){const k=Math.floor(n*.3);for(const d of out)for(let j=0;j<k;j++)d[n-k+j]*=.5+.5*Math.cos(Math.PI*j/k);}
    const L=loud(out,i==='flute'||i==='roll'||!!loop);
    if(compact&&!['warm','air','halo','breeze'].includes(i)){
      for(let j=0;j<n;j++)out[0][j]=(out[0][j]+out[1][j])*.70710678;
      out=[out[0]];
    }
    let top=0;for(const d of out)for(let j=0;j<n;j++){const a=Math.abs(d[j]);if(a>top)top=a;}
    return {i,v,m:i==='drum'?50:i==='bell'||i==='breeze'?86:m,sr:SR,d:n/SR,loop,g:10**((-23-L)/20),peak:top,ch:out};
  }
  // What is made, in the order of need. A phone makes fewer and stretches them a little further.
  function list(compact){
    const first=[],then=[],rich=[],put=(to,i,ms,v)=>{for(const m of ms)to.push({i,m,v});};
    put(first,'warm',[50,57,64],1);put(first,'air',[64],1);
    put(first,'harp',[38,45,52,58,64,70,76,82,88],0);put(first,'harp',[64,70,76,82],1);put(first,'chime',[62,69,76,83,90],1);
    put(first,'warm',[43,70],1);put(first,'air',[71,57,78],1);
    put(then,'flute',[64,69,74,79,84,89,94],1);put(then,'halo',[74,81],1);put(then,'konghou',[38,45,52,58,64,70,76,82,88,94],1);
    put(then,'harp',[94],0);put(then,'sheng',[57,64,71,78,85],1);put(then,'pipa',[50,57,64,70,76,82],1);put(then,'drum',[0,1,2],1);put(then,'bell',[86],0);put(then,'bell',[86],1);put(then,'breeze',[86],1);put(then,'roll',[64,71,78],1);
    put(rich,'harp',[35,41,48,55,61,67,73,79,85,91],0);put(rich,'harp',[45,52,58,61,67,73,79,85,88],1);put(rich,'chime',[59,65,72,79,86,94],1);
    put(rich,'konghou',[41,48,55,61,67,73,79,85,91],1);put(rich,'konghou',[52,58,64,70,76,82],0);put(rich,'pipa',[53,60,67,73,79],1);put(rich,'pipa',[64,70,76],0);put(rich,'flute',[61,66,71,76,81,86,91],1);put(rich,'bell',[86],2);
    return [first,then,...(compact?[]:[rich])];
  }
  return {make,list,SR};
}
