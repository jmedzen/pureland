// The chart turns with the visitor: whatever lies ahead is drawn upward.
// Positions are the same X,Z metres that walk404 uses. The arrow never
// moves, the ground turns and slides beneath it, and every sign stays upright.
const minimap404=(()=>{
  const el=k=>document.getElementById(k+'404');
  const map=el('chart'),dial=el('map'),lotus=el('lotusPin');
  const {front,axis}=avenues404,{x:tx,z:tz,side,hallX,bodhiZ}=sanctuarySite404;
  // The sheet is 360 by 270 with the visitor below its middle, so that more
  // of the way ahead is in sight. A phone shows less ground, drawn larger.
  const zoom=isTouch?1.42:1,EDGE={side:174/zoom-22,ahead:160/zoom-22,behind:98/zoom-22},REACH=246/zoom+30;
  el('mapZoom').setAttribute('transform',`scale(${zoom})`);
  const petals=(r,w,turn)=>Array.from({length:8},(_,i)=>`<path transform="rotate(${45*i+turn})" d="M0-3C${-w}${-.42*r} ${-w}${-.7*r} 0${-r}C${w}${-.7*r} ${w}${-.42*r} 0-3Z"/>`).join('');
  const lake=(x,z,r)=>`<g transform="translate(${x} ${z}) scale(${r/36})"><rect x="-36" y="-36" width="72" height="72" rx="8" fill="url(#mapLake404)" stroke="#fff3c9" stroke-width="2.8"/>
    <g fill="#ffc2dc" fill-opacity=".5" stroke="#fff0f6" stroke-opacity=".85" stroke-width="1.1">${petals(27,10,22.5)}${petals(20,8.5,0)}</g><circle r="4.6" fill="#ffe08a"/></g>`;
  const icons=[],mark=(name,x,z,k=1)=>{icons.push({x,z,k});return `<use href="#map${name}404" class="sign404" transform="translate(${x} ${z}) scale(${k})"/>`;};
  // The streets have no end in the shader of the ground. Draw them past
  // anywhere the visitor may turn, and leave each pool its whole block.
  const FAR=1536,at=n=>front+96*n;
  let roads='',lanes='';
  for(let x=-FAR+48;x<FAR;x+=96)roads+=`M${x} ${front}V${FAR}`;
  for(let n=1;at(n)<FAR;n++)roads+=`M${-FAR} ${at(n)}H${FAR}`;
  roads+=`M${-axis} ${front}V${-FAR}M${axis} ${front}V${-FAR}`;
  for(let x=-576;x<=576;x+=96)for(let z=-96;z<=672;z+=96)if(!inBlock(x,z))lanes+=`M${x-48} ${z}h96M${x} ${z-48}v96`;
  const water=ponds402.map(p=>lake(p.x,p.z,P)).join('');
  const houses=estates404.all.map(p=>mark('Hall',p.x,p.z,.86)).join('');
  const halls=[-1,1].map(s=>mark('Hall',tx+s*hallX,tz,1.24)+mark('Lotus',tx+s*side,tz,.89)).join('');
  const {centre}=court;
  map.innerHTML=`<path d="${lanes}" fill="none" stroke="#fff0c0" stroke-opacity=".34" stroke-width="2.2"/>
    <path d="${roads}" fill="none" stroke="#b98431" stroke-opacity=".42" stroke-width="7.4"/>
    <path d="${roads}" fill="none" stroke="#ffe39a" stroke-width="4.8"/>
    <path d="M${-FAR} ${front}H${FAR}" stroke="#b98431" stroke-opacity=".42" stroke-width="11"/>
    <path d="M${-FAR} ${front}H${FAR}" stroke="#ffedb4" stroke-width="8"/>
    ${water}${lake(centre.x,centre.z,15)}${houses}${halls}${poolTower404.sites.map(q=>mark('Hall',q.x,q.z,1.21)).join('')}
    ${mark('Tree',centre.x,centre.z)}${mark('Tree',tx,bodhiZ,1.4)}`;
  const signs=[...(map.querySelectorAll('.sign404')||[])];
  let x,z,yaw;
  function tick(){
    const show=roam.ready()&&!roam.silent;
    if(dial.hidden===show)dial.hidden=!show;
    if(!show||x===player.x&&z===player.z&&yaw===player.yaw)return;
    x=player.x;z=player.z;yaw=player.yaw;
    const turn=yaw*180/Math.PI,c=Math.cos(yaw),s=Math.sin(yaw);
    map.setAttribute('transform',`rotate(${turn}) translate(${-x} ${-z})`);
    // Signs out of sight are set upright when they come near.
    for(let i=0;i<signs.length;i++){
      const p=icons[i];
      if(p.turn===turn||Math.hypot(p.x-x,p.z-z)>REACH)continue;
      p.turn=turn;signs[i].setAttribute('transform',`translate(${p.x} ${p.z}) rotate(${-turn}) scale(${p.k})`);
    }
    // One golden lotus always tells where the Buddha is. Past the edge of
    // the sheet it rests on the frame, in his direction.
    const dx=tx-x,dz=tz-z,u=c*dx-s*dz,v=s*dx+c*dz;
    const k=1/Math.max(1,Math.abs(u)/EDGE.side,-v/EDGE.ahead,v/EDGE.behind);
    lotus.setAttribute('transform',`translate(${k*u} ${k*v})`);
  }
  return {tick,EDGE};
})();
