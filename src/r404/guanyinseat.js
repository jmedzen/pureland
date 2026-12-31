// T0365 342c24–343a03 and 343b02 describe the petals, luminous veins,
// jewels between the leaves, and the left lotus. The colour progression
// and the three opening angles here are particular to the west hall.
function guanyinSeat404(T,day,model){
  const {x,y,z,H,yaw}=model,scale=H/8.4,centre=.07;
  const {sin,cos,PI,min,max,abs}=Math,tau=2*PI,count=18,arc=tau/count;
  const batches=[],pose=new T.Object3D(),compact=LOW;
  const uniforms={...day.uniforms,uRobeBase:{value:new T.Vector4(x,y,z,1/scale)},
    uHallCentre404:{value:new T.Vector3(-lecture404.site[0],lecture404.platform+9.12,lecture404.site[1])},
    uRobeTurn:{value:new T.Vector2(cos(yaw),sin(yaw))}};
  const materials=[false,true].map(far=>maitreyaSeatLight404(T,uniforms,compact,far));
  const palette={sea:'008477',malachite:'15ad96',celadon:'74dfca',ice:'bbf5e3',
    lapis:'1f70d7',opal:'b7d9ff',pearl:'fff4ed',red:'c62b47',
    gold:'efa744',wire:'ffe9ae',honey:'f9c16b'};
  const deferClose=compact&&!!document.defaultView;
  let builtClose=null;
  function build(level,capture=null){
    const f=atelier404(T),{V,P,lathe,ring,sweep,grid,part,ellipsoid,bead,geometry,mix,
      au,jade,crystal,nacre}=f;
    const {sea,malachite,celadon,ice,lapis,opal,pearl,red,gold,wire,honey}=palette;
    const close=level===0,far=level===2;
    const seg=(n,m,k)=>close?(compact?max(m,Math.round(n*.64)):n):far?k:m;
    function add(g,name,offset=0,n=1,shadow=false){
      if(capture){capture.push(g);return;}
      const mesh=new T.InstancedMesh(g,materials[far?1:0],n),at=[];
      mesh.name='觀世音菩薩 · '+name;mesh.layers.set(1);
      const X=x+sin(yaw)*offset*scale,Z=z+cos(yaw)*offset*scale;
      pose.position.set(X,y,Z);pose.scale.setScalar(scale);
      for(let i=0;i<n;i++){
        const angle=yaw+tau*i/n;
        pose.rotation.y=angle;pose.updateMatrix();
        mesh.setMatrixAt(i,pose.matrix);at.push([X,y,Z,scale,angle]);
      }
      mesh.computeBoundingSphere();mesh.visible=false;scene.add(mesh);
      if(shadow)day.cast(mesh);
      batches.push({mesh,at,level,far:!close});
    }
    function dot(p,r,h,c,k=nacre){
      if(k===crystal)part(4+h/r);
      if(far||(!close&&r<.064)||(compact&&r<.018))bead(p,r,h,c,k);
      else if(r>.06)ellipsoid(p,r,h,c,k,seg(24,10,5),seg(14,6,3));
      else ellipsoid(p,r,h,c,k,seg(9,6,5),seg(5,4,3));
      if(k===crystal)part(0);
    }
    const base=(lecture404.platform-y)/scale,sections=seg(144,90,54);
    // A glazed bell foot sweeps back through a narrow waist. The top is
    // nearly flat across the whole 5.88 x 4.36 m footprint of the robe.
    part(0);
    lathe(V(),[
      [.004,base+.004,lapis],[3.218,base+.004,sea],[3.346,-2.363,sea],
      [3.427,-2.294,malachite],[3.429,-2.237,celadon],[3.352,-2.186,sea],
      [3.313,-2.171,lapis],[3.178,-2.044,malachite],[2.988,-1.922,sea],
      [2.882,-1.841,lapis],[2.815,-1.724,sea],[2.803,-1.614,malachite],
      [2.902,-1.477,celadon],[3.149,-1.341,sea],[3.154,-1.276,malachite],
      [3.017,-1.18,sea]
    ],jade,sections);
    // The recess behind the opening leaves is also part of the flower.
    // A fluted, warm nacre return covers the stone neck under the drapery.
    lathe(V(),[[3.017,-1.18,'af2846'],[2.956,-.894,'c43558',.014],
      [2.937,-.702,'dd496b',.022],[3.021,-.357,'f88e82',.023],
      [3.171,-.082,'ffae91',.012],[3.207,-.037,'ffc59f'],[3.195,-.013,'ffd49f'],
      [3.109,.007,'ffddae'],[2.966,.017,'fff1da'],[2.304,.036,pearl],
      [1.73,.042,'ffddb1'],[.003,.042,'f8bf74']],nacre,sections,pearl,0,count);
    for(const [r,h,w,c] of [[3.367,-2.342,.031,gold],[3.429,-2.255,.016,wire],
      [3.319,-2.18,.024,gold],[2.927,-1.88,.041,gold],[2.856,-1.809,.018,wire],
      [2.875,-1.504,.036,gold],[3.14,-1.324,.05,gold],[3.198,-.031,.016,honey]]){
      if(!far||w>.03)ring(V(0,h),r,w,c,au,sections,seg(8,6,4));
    }
    add(geometry(),'青瓷束腰與暖玉蓮心',centre,1,true);

    // Eighteen instanced sectors share the same hand-cut mount. Alternating
    // rows open from the inside out. Both sides and the rounded edge use one
    // continuous section so that a walk under the corolla reveals its depth.
    const layers=[
      [2.83,3.397,-.668,.198,.498,.450,'ec6873','fff0df'],
      [2.997,3.736,-1.105,.037,.011,.462,'da2852','ffc8b2'],
      [2.957,4.069,-1.327,-.433,.491,.474,'bb214e','ff947d']
    ];
    for(const [i,[r0,r1,h0,h1,shift,width,root,tip]] of layers.entries()){
      function leaf(v,t,s=0){
        const w=sin(PI*t),cup=v*v*w;
        const lobe=(.003+w**.736)*(1.104-.189*t);
        const a=arc*(shift+v*width*lobe+.041*t+.033*w);
        const ridge=w*(.063*cos(3.72*v)+.014*cos(11.8*v));
        const thick=s*(.00056+.058*w);
        const r=r0+(r1-r0)*t+.127*w+ridge-.123*cup+.047*t**7+.594*thick;
        const h=h0+(h1-h0)*t+.118*cup-.181*w-.239*ridge-.762*thick;
        // All eighteen upper leaves open outward by the same amount.
        // Leave a 3.4 m clear radius for the descending hand and cuff.
        const spread=i===0?.116*(1-cos(PI*min(1,max(0,(h+.441)/.412)))):0;
        return P(a,r+spread,h);
      }
      part(1);
      grid(seg(44,24,8),seg(26,14,8),(u,t)=>{
        const a=tau*u,v=far?u*2-1:sin(a),e=abs(v);
        const dye=mix(root,tip,.081+.876*t**1.54);
        const color=mix(dye,pearl,.062*(1-e)+.414*e**6+.276*t**4);
        return [leaf(v,t,far?0:cos(a)),color,crystal,0,(1+v)*.5,t];
      },!far);
      part(0);
      if(!far){
        for(const s of [-1,1])sweep(t=>leaf(s,t),t=>.006+.004*sin(PI*t),wire,au,seg(31,16,6),seg(5,4,3));
        for(const b of close?[-2,-1,0,1,2]:[0]){
          const path=t=>{
            const v=b*(.038+.289*sin(2.66*t));
            return leaf(v,.083+.856*t,Math.sqrt(1-v*v));
          };
          sweep(path,t=>(.0017+.0032*sin(PI*t))*(b?.647:1),b?'ffcda5':honey,au,seg(26,14,4),4);
        }
      }
      if(i===0){
        // Carved rays on the broad, shallow receptacle show through the gap
        // between the draped knees and the first circle of upright leaves.
        for(const dir of [-1,1]){
          const point=(u,t,under=false)=>{
            const a=arc*(.26*dir+.219*(2*u-1)*(.006+sin(PI*t)**.684));
            const w=sin(PI*t)*(1-(2*u-1)**2);
            return P(a,2.637+.741*t,.031-.03*t-.038*t**3+(under?-.044:.012)*w);
          };
          if(!far)grid(seg(11,6,3),seg(13,8,4),(u,t)=>[point(u,t),mix(pearl,honey,.153+.442*abs(2*u-1)),nacre]);
          if(close){
            grid(seg(7,5,3),seg(13,8,4),(u,t)=>[point(1-u,t,true),mix(pearl,'ff9894',t*.371),nacre]);
            sweep(t=>point(.5,t),.0045,wire,au,14,4);
            for(const u of [0,1])sweep(t=>point(u,t),.0036,honey,au,14,4);
          }
        }
      }
    }
    // A cabochon is held above the two outer leaves by an open setting.
    // The light shader traces the entry, return, and exit through the cut.
    function jewel(a,r,h){
      const p=P(a,r,h);
      const mount=t=>P(a,3.139+(r-3.139)*t,-1.318+.304*t-.088*sin(PI*t));
      sweep(mount,t=>.019+.029*(1-t)**4,gold,au,seg(18,9,4),seg(9,6,4));
      dot(p,.127,.176,'13858d',crystal);
      const loop=(t,d)=>P(a+.141*sin(t*tau)/r,r+d,h+.192*cos(t*tau));
      sweep(t=>loop(t,.012),.017,gold,au,seg(34,17,8),seg(7,5,4));
      if(!far){
        for(let j=0;j<12;j++){
          const p=loop(j/12,.029);
          dot(p,j%3?.015:.028,j%3?.015:.028,j%3?wire:pearl,j%3?au:nacre);
        }
        for(const dir of [-1,1]){
          const arm=t=>P(a+dir*(.022+.069*t),r+.017+.128*t+.012*sin(PI*t),
            h-.152+.277*t-.132*sin(PI*t));
          sweep(arm,t=>.01+.007*sin(PI*t),honey,au,seg(21,12,5),5);
          const curl=t=>{
            const w=.077*(1-.733*t),phi=t*PI*1.81;
            return P(a+dir*(.091+w*sin(phi)/r),r+.145+.012*t,h+.202-w*cos(phi));
          };
          sweep(curl,t=>.012-.006*t,wire,au,seg(24,12,6),5);
          dot(curl(1),.022,.022,pearl);
          if(close){
            for(let j=1;j<8;j++)dot(arm(j/8).add(P(a,.015)),.012,.012,pearl);
            const hook=t=>P(a+dir*(.022+.044*t),r+.076*t,h+.153+.093*sin(PI*t)-.115*t);
            sweep(hook,.008,wire,au,22,4);
            dot(hook(1),.021,.03,pearl);
          }
        }
      }
    }
    jewel(.025,3.911,-.822);
    if(!far)for(const sign of [-1,1]){
      const a=sign*arc*.251;
      const cut=(u,t)=>{
        const v=u*2-1,w=sin(PI*t);
        const r=2.927+.392*t+.096*w*(1-.83*v*v)+.018*cos(5.34*v)*w;
        return P(a+.078*v*(.006+w**.732),r,-1.873-.288*t);
      };
      grid(seg(13,8,4),seg(14,7,3),(u,t)=>[cut(u,t),mix(sign<0?ice:opal,sea,abs(2*u-1)*.693),jade]);
      if(close)for(const u of [.003,.5,.997])sweep(t=>cut(u,t),u===.5?.006:.009,wire,au,14,4);
      const cord=t=>P(sign*arc*.496*t,2.879+.018*sin(PI*t),-1.536-.184*sin(PI*t));
      sweep(cord,.011,honey,au,seg(19,9,4),4);
      for(let j=1;j<=9;j++)dot(cord(j/10),.024,.024,j%3?pearl:opal);
    }
    if(!far){
      dot(P(0,2.866,-1.646),.082,.122,red,crystal);
      sweep(t=>P(.0323*sin(t*tau),2.881,-1.646+.134*cos(t*tau)),.012,wire,au,seg(22,12,5),5);
    }
    add(geometry(),'金剛摩尼華與珠絡',centre,count,true);
    guanyinScreen404(f,{add,seg,dot,close,far,palette});
  }
  for(let i=deferClose?1:0;i<3;i++)build(i);
  if(deferClose){
    const mid=batches.filter(b=>b.level===1);
    const getClose=k=>{
      if(!builtClose){builtClose=[];build(0,builtClose);}
      const g=builtClose[k];builtClose[k]=null;
      return g;
    };
    const closeBatches=[];
    for(let k=0;k<mid.length;k++){
      const src=mid[k],g=buffers406.lazy(src.mesh.geometry,()=>getClose(k));
      const mesh=new T.InstancedMesh(g,materials[0],src.at.length);
      mesh.name=src.mesh.name;mesh.layers.set(1);
      for(let i=0;i<src.at.length;i++){
        const [X,Y,Z,S,A]=src.at[i];
        pose.position.set(X,Y,Z);pose.scale.setScalar(S);pose.rotation.y=A;pose.updateMatrix();
        mesh.setMatrixAt(i,pose.matrix);
      }
      mesh.computeBoundingSphere();mesh.visible=false;scene.add(mesh);
      if(k<2)day.cast(mesh);
      closeBatches.push({mesh,at:src.at,level:0,far:false});
    }
    batches.unshift(...closeBatches);
  }
  let selected=-1;
  function update(eye){
    const zoom=max(1,min(3.8,.625/Math.tan(camera.fov*PI/360)));
    const r=Math.hypot(eye.x-x,eye.z-z,max(0,y-eye.y,eye.y-y-H));
    const d=r/(zoom*budget404.distance*(compact?.793:1));
    const level=r>285?3:d<(selected===0?27:24)?0:d<(selected===1?68:63)?1:2;
    if(deferClose&&level!==0&&r>90){
      let dropped=false;
      for(const b of batches)if(b.level===0&&buffers406.unload(b.mesh.geometry))dropped=true;
      if(dropped)builtClose=null;
    }
    if(level===selected)return;
    if(deferClose&&level===0)for(const b of batches)if(b.level===0)buffers406.ensure(b.mesh.geometry);
    for(const b of batches){
      const on=b.level===level;
      if(!on&&compact&&b.mesh.visible&&!buffers406.waiting(b.mesh.geometry))b.mesh.geometry.dispose();
      b.mesh.visible=on;
    }
    selected=level;
  }
  update(camera.position);
  return {batches,update};
}
