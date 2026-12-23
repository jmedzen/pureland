// A fixed chart. Positions are the same X,Z metres that walk404 uses.
// Only the translation, heading and bearing to the central seat can move.
const minimap404=(()=>{
  const el=k=>document.getElementById(k+'404');
  const map=el('chart'),dial=el('map'),arrow=el('bearing'),lotus=el('lotusPin');
  const {front,axis}=avenues404,{x:tx,z:tz,side,hallX,north,bodhiZ}=sanctuarySite404;
  const lake=(x,z,r)=>`<rect x="${x-r}" y="${z-r}" width="${2*r}" height="${2*r}" rx="7" fill="#307f83" stroke="#93d8ca" stroke-width="2"/>`;
  const mark=(name,x,z,k=1)=>`<use href="#map${name}404" transform="translate(${x} ${z}) scale(${k})"/>`;
  // Draw the principal avenues only. The two branches leave the centre
  // below the three seats empty and run past the steps of both halls.
  let roads=`M-288 ${front}H288M${-axis} ${north}V${front}M${axis} ${north}V${front}`;
  for(let i=-240;i<=240;i+=96)roads+=`M${i} ${front}V456`;
  for(let j=front+96;j<=456;j+=96)roads+=`M-288 ${j}H288`;
  const water=ponds402.map(p=>lake(p.x,p.z,P)).join('');
  const houses=estates404.all.map(p=>mark('Hall',p.x,p.z,.76)).join('');
  const halls=[-1,1].map(s=>mark('Hall',tx+s*hallX,tz,1.24)+mark('Lotus',tx+s*side,tz,.89)).join('');
  const {centre}=court;
  map.innerHTML=`<path d="${roads}" fill="none" stroke="#e2bf82" stroke-opacity=".62" stroke-width="3.4"/>
    <path d="M-288 ${front}H288" stroke="#f1d098" stroke-width="5.4"/>
    ${water}${houses}${halls}${poolTower404.sites.map(q=>mark('Hall',q.x,q.z,1.21)).join('')}
    ${lake(centre.x,centre.z,15)}${mark('Tree',centre.x,centre.z)}${mark('Tree',tx,bodhiZ,1.55)}`;
  let x,z,yaw;
  function tick(){
    const show=roam.ready()&&!roam.silent;
    if(dial.hidden===show)dial.hidden=!show;
    if(!show)return;
    if(x!==player.x||z!==player.z){
      x=player.x;z=player.z;
      map.setAttribute('transform',`translate(${-x} ${-z})`);
      // Keep a single lotus pointing home even outside the local chart.
      const dx=tx-x,dz=tz-z,r=Math.hypot(dx,dz),k=r>106?106/r:1;
      lotus.setAttribute('transform',`translate(${k*dx} ${k*dz})`);
    }
    if(yaw!==player.yaw){
      yaw=player.yaw;
      arrow.setAttribute('transform',`rotate(${-yaw*180/Math.PI})`);
    }
  }
  return {tick};
})();
