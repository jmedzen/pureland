// Three necklaces follow the neckline and the folds of the crossed stole.
// The seven colours that used to be billboards now belong to faceted mani
// in bezels, with the light limited to the interior of the stones.
function devaGarland404(f){
  const {V,P,PI,tau,cos,sin,g,hue:c,oval,profile,grid,seg,part,mix,path,section,sweep,ring,
    ellipsoid,smooth,clamp,skin,satin,lace,paint,au,nacre,florets,chain,jewel,h,nr,far}=f;
  const shade=['0eaaba','ed3154','ed9d12','02c6bc','de6233','b5499f','0b79bf'];
  const {abs,max,pow,sqrt}=Math;
  part(14);
  function necklace(u,d,o=0){
    const a=tau*(u-.5),b=.5+.5*cos(a);
    const reach=.092+.034*d+o,drape=.062+d*.057;
    return V(sin(a)*reach,.605+.017*(1-b)-drape*b**1.75+.022*sin(a)**2,
        (.114+.025*d+o)*cos(a)+.008*d);
  }
  for(const [j,y] of [.017,.424,.912].entries()){
    const at=t=>necklace(t,y);
    sweep(at,j===0?.0047:.0022,c.sun,au,seg(76,44,18,10),seg(8,5,4,3));
    if(!nr)continue;
    if(j===0)sweep(t=>necklace(t,y+.092),.0022,c.fine,au,seg(76,44),5);
    chain(at,j===0?36:56,t=>.003+.0027*(1+cos(t*tau-PI))*.5,c.pearl,nacre,4);
  }
  if(!far){
    const positions=Array.from({length:7},(_,j)=>necklace(.5+(j-3)*.0441,.443,.009));
    for(const [i,p] of positions.entries()){
      const s=1-.081*Math.abs(3-i);
      if(nr){
        sweep(t=>p.clone().add(V(s*.0128*cos(t*tau),s*.0143*sin(t*tau),0)),.00175,c.gold,au,22,5);
        for(let j=0;j<10;j++){
          const a=(j+.5)*PI*.2;
          ellipsoid(p.clone().add(V(s*.0128*cos(a),s*.0143*sin(a),.001)),.00236,.00243,c.ivory,nacre,7,4);
        }
        if(i){
          const swag=t=>positions[i-1].clone().lerp(p,t).add(V(0,-.017*sin(PI*t),.0031*sin(t*PI)));
          sweep(swag,.00094,c.gold,au,16,4);
          chain(swag,7,.00219,c.ivory,nacre);
        }
      }
      jewel(p,.00966*s,.0111*s,.00876*s,shade[i]);
    }
    const centre=necklace(.5,.86,.007);
    if(nr){
      florets(centre,.032,10,c.sun,c.ruby);
      const arc=t=>centre.clone().add(V(.027*cos(t*tau),.027*sin(t*tau),.0087));
      chain(arc,22,.00312,c.pearl,nacre,5);
    }
    jewel(centre.clone().add(V(0,0,.015)),.011,.014,.009,c.teal);
    jewel(centre.clone().add(V(0,-.038,.005)),.0067,.01,.0078,c.ruby);
  }
  if(!nr)return;
  for(const sign of [-1,1]){
    const clasps=V(sign*.197,.472,.154);
    florets(clasps,.031,9,c.sun,c.teal);
    const l=path([clasps,[sign*.192,.46,.159],[sign*.177,.436,.166],[sign*.182,.401,.181]]);
    sweep(l,.0012,c.gold,au,14,5);
    chain(l,8,.00358,c.pearl,nacre,3);
    jewel(l(1),.0066,.0102,.0068,c.ruby);
    const arc=path([clasps,[sign*.169,.43,.144],[sign*.131,.426,.131],
        [sign*.09,.449,.131],necklace(.5+sign*.083,.692,.01)]);
    sweep(arc,.0011,c.gold,au,28,5);
    chain(arc,22,.00345,c.ivory,nacre,5);
  }
}
