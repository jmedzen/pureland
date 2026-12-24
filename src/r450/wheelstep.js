// T0365, 344a05: 舉足時，足下有千輻輪相，自然化成五百億光明臺。下足時，有金剛摩尼花，布散一切，莫不彌滿。
// Come near the walking bodhisattvas: a seat of light, bearing the wheel of a thousand
// spokes, opens where each foot rests, and jewel flowers run outward over the lapis.
TEXT.wheel450={t:'舉足時，足下有千輻輪相，自然化成五百億光明臺。下足時，有金剛摩尼花，布散一切，莫不彌滿。',s:'《佛說觀無量壽佛經》第十觀',place:'菩薩足下'};
const wheelstep450=mind441.add((()=>{
  const {T,flowers,motes,smooth,lapis}=mind441,FN=LOW?90:300,TN=LOW?14:36,NEAR=LOW?17:27,LIFE=6.6;
  const set=flowers(FN,{tiny:true,pod:.42,glass:.8,name:'金剛摩尼花',order:6.15}),spray=[],steps=[],seen=new Map(),point={};
  const seat=flowers(TN,{glass:.62,low:true,name:'足下寶華座',order:6.05}),pale=[new T.Color(1.,.86,.52),new T.Color(.98,.9,.8),new T.Color(.7,.93,.96)];
  // the wheel itself: rim, inner rim, hub and spokes, all of drawn gold
  const geo=(()=>{const list=[],ring=(r,w)=>{const g=new T.TorusGeometry(r,w,4,LOW?24:40);g.rotateX(Math.PI/2);list.push(g);};ring(1,.045);ring(.86,.018);ring(.24,.03);
    const n=LOW?16:32;for(let i=0;i<n;i++){const g=new T.CylinderGeometry(.007,.017,.62,4,1,true);g.rotateX(Math.PI/2);g.translate(0,0,.55);g.rotateY(i/n*6.2832);list.push(g);
      if(i%2===0){const b=new T.SphereGeometry(.042,5,3);b.translate(0,.01,1.085);b.rotateY(i/n*6.2832);list.push(b);}}
    const hub=new T.SphereGeometry(.13,12,6);hub.scale(1,.55,1);list.push(hub);for(const g of list)g.deleteAttribute('uv');return mergeGeometries(list);})();
  const terrace=mind441.pool(TN,geo,new T.ShaderMaterial({uniforms:{...shared},transparent:true,
    vertexShader:'attribute vec4 at450,life450;varying vec3 o,w,nn;varying vec4 life;void main(){o=position;life=life450;float c=cos(life.z),s=sin(life.z);mat3 m=mat3(c,0.,-s,0.,1.,0.,s,0.,c);vec3 p=m*o*at450.w+at450.xyz;nn=m*normal;w=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
    fragmentShader:aurum411+`varying vec3 o,w,nn;varying vec4 life;
      void main(){vec3 v=normalize(cameraPosition-w),n=normalize(nn);
        vec3 col=gold411(n,v,o*3.,vec3(.86,.34,.032),.2,.95,1.,.003)+vec3(1.2,.8,.32)*(life.w*.9+.12);
        gl_FragColor=vec4(col,life.y);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`}),[['at450',4],['life450',4]],6.1,'千輻輪相');
  function fall(t,w,k){
    padmaPoint404(w,(k+.5)*w.stride,point);const side=((k%2)+2)%2?1:-1,x=point.x+point.tz*side*.1,z=point.z-point.tx*side*.1;
    if(steps.length>=TN)steps.shift();steps.push({x,z,at:t,a:Math.atan2(point.tx,point.tz),tone:(k%7+7)%7});
    const n=LOW?5:9;for(let i=0;i<n;i++){
      const u=(i+.35)/n,r=.5+4.1*Math.pow(u,.72),a=i*2.39996+k*1.13,X=x+Math.sin(a)*r,Z=z+Math.cos(a)*r;
      if(!lapis(X,Z,.3))continue;if(spray.length>=FN)spray.shift();
      spray.push({x,z,X,Z,at:t+.1+r*.17,s:.13+.17*((i*7+k*3)%10)/10,tone:(i+k)%9,spin:a});}
  }
  function update(t){
    const e=camera.position;
    for(const w of WALK.walkers){
      const near=Math.hypot(w.x-e.x,w.z-e.z)<NEAR&&e.y<26,k=Math.floor(w.travel/w.stride+.5);
      if(!near){seen.delete(w);continue;}
      const p=seen.get(w);seen.set(w,k);if(p!=null&&k===p+1)fall(t,w,k);
      else if(p==null)for(let j=4;j>=0;j--){fall(t-j*w.stride/WALK.speed,w,k-j);} // the path behind them is already laid
    }
    set.begin();
    for(let i=spray.length-1;i>=0;i--){const f=spray[i],age=t-f.at;if(age>LIFE||age<-9){spray.splice(i,1);continue;}if(age<=0)continue;
      // it runs out along the ground, settles, opens, and melts
      const u=smooth(age,0,1.3),go=smooth(age,LIFE-1.7,LIFE);
      set.put(f.x+(f.X-f.x)*u,.02+.32*Math.sin(u*Math.PI)*(1-u*.4),f.z+(f.Z-f.z)*u,f.s*(.35+.65*u),reduceMotion?1:smooth(age,.5,2.1),smooth(age,0,.4)*(1-go),f.spin+2*(1-u),f.tone,null,f.spin);}
    set.end();
    const D=terrace.data;let n=0;seat.begin();
    for(let i=steps.length-1;i>=0;i--){const f=steps[i],age=t-f.at;if(age>7.5){steps.splice(i,1);continue;}
      const show=smooth(age,0,.5)*(1-smooth(age,5.2,7.5));if(show<=.004||n>=TN)continue;
      const lift=.1*smooth(age,1.2,3)+.12*smooth(age,5.2,7.5);
      seat.put(f.x,-.19+.4*lift,f.z,.44,smooth(age,.1,2),show*.9,f.a,pale[f.tone%3],null,f.a);
      D.at450.setXYZW(n,f.x,.025+lift,f.z,.2+.03*smooth(age,1.2,3));D.life450.setXYZW(n,0,show,f.a+.35*Math.max(0,age-1.2),Math.exp(-age*1.4));n++;}
    seat.end();
    terrace.m.visible=n>0;terrace.g.instanceCount=n;if(n)for(const k in D)D[k].needsUpdate=true;
  }
  return {update,steps,spray,clear(){steps.length=spray.length=0;seen.clear();}};
})());
