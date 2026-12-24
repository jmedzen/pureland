// Light is received by the floor of the seven-tier pavilion. The advancing
// ring, lamp, ribs and flower at the soffit use the terrace's own clock.
// The polished slab reflects the light-source ellipsoid analytically, in
// pavilion space. This needs no extra render pass or per-building texture.
const skyLanternRoom405=`
  float sacred405=0.;
  if(vInterior405.w>=.0&&vObj.y<2.69&&d<28.){
    vec2 p=vObj.xz;
    float r=length(p);
    float inside=(1.-smoothstep(2.11,2.673,r))*(1.-smoothstep(13.,28.,d));
    sacred405=inside;
    float age=vInterior405.w;
    vec3 lampCentre=vec3(.0,1.791,.0);
    vec3 at=vObj-lampCentre;
    vec3 axis=normalize(vInterior405.xyz-vObj);
    vec3 roomLight=vec3(2.256,.986,.217);
    vec3 glint=vec3(.073,.551,.688);
    float climb=age-5.01-.773*(vObj.y-.402)-r*.117;
    float swell=exp(-3.76*climb*climb);
    float after=exp(-1.456*(climb-1.62)*(climb-1.62));
    float beam=1./(1.+2.051*dot(at,at));
    float angle=atan(p.y,p.x+.00001);
    float petal=pow(.5+.5*cos(angle*8.),3.);
    float flash=pow(.5+.5*cos(16.*angle+2.*r),3.);
    vec3 amberLight=mix(vec3(1.13,.489,.096),vec3(2.09,1.59,.441),flash);
    vec3 body=c*(.679+.149*metal+.246*beam);
    body+=base*roomLight*beam*(.083+.143*metal);
    body=mix(body,body*vec3(.631,.694,.762)+.108*reflection+.061*base,metal);
    body+=.092*glint*max(.0,N.y)*(.806+.483*petal);
    body+=roomLight*beam*(.021+.062*swell+.041*after);
    if(role==17.&&abs(vObj.y-.4)<.0006){
      float aa=max(.001,.596*length(fwidth(p)));
      vec3 stone=mix(vec3(.061,.301,.374),vec3(.216,.589,.553),.513+.348*petal);
      stone+=c*.097;
      vec3 medallion=roundel405(p*1.245,stone,amberLight,aa*1.245);
      vec3 toLamp=reflect(-axis,vec3(0.,1.,0.));
      vec3 extent=vec3(.335,.327,.335);
      vec3 ray=normalize(toLamp/extent),from=at/extent;
      float t=-dot(ray,from);
      float miss=length(from+max(.0,t)*ray);
      float glaze=exp(-.327*miss*miss)*(.42+.53*exp(-2.*miss*miss));
      vec2 col=fold405(angle+.392699,r,8.)-vec2(2.093,0.);
      float foot=length(col);
      float occ=.71*exp(-11.*foot*foot)+.61*exp(-17.*max(.0,r-.798)*max(.0,r-.798));
      float drift=r-1.99*clamp((age-4.86)/1.34,.0,1.);
      float ring=exp(-27.*drift*drift)*smoothstep(4.89,5.24,age)*(1.-smoothstep(6.,6.96,age));
      body=medallion*(1.-occ)*(.81+.153*petal);
      body+=roomLight*glaze*(.347+.589*swell);
      body+=(glint+roomLight*petal)*ring*.531+base*.043*after;
      body+=.039*reflection;
    }else if(role==18.){
      float coffer=.5+.5*cos(16.*angle+1.67*r);
      // R430. The dome over the lamp is a painted sky of rose and turquoise
      // lotus petals with gold between them, lit through from above.
      float aa=max(.001,.596*length(fwidth(p)));
      vec3 enamel=mix(vec3(.13,.52,.62),vec3(.93,.46,.52),smoothstep(.25,.8,petal))*(.8+.25*smoothstep(.2,1.9,r));
      body=mix(roundel405(p*.93,enamel,vec3(1.35,.93,.3),aa*.93),enamel,.22)+.05*reflection;
      body+=amberLight*(.02+.05*coffer)*(.47+.638*petal);
      body+=roomLight*beam*(.06+.16*petal);
      body+=(.373*roomLight+glint)*swell*(.14+.643*petal);
    }else{
      float uplift=exp(-68.*(r-.289)*(r-.289));
      float fiery=role==6.?1.:.0;
      if(glass>.5&&role!=6.&&role!=15.&&role!=5.){
        float tip=clamp(vTex.y,0.,1.),pet=sin(clamp(vTex.x,0.,1.)*3.141593);
        vec3 silk=mix(base*.62,mix(base,vec3(1.,.84,.74),.5),smoothstep(.1,.95,tip))*(.62+.36*pet);
        silk+=mix(base,vec3(1.,.9,.72),.6)*(.5*pow(1.-nv,2.5)+.2*pow(.5+.5*cos(31.4*vTex.x),8.)*tip);
        body=mix(body,silk+.04*reflection,.62);
      }
      if(role==15.){
        float pet=sin(vTex.x*3.141593);
        float blush=pow(clamp(vTex.y,.0,1.),1.71);
        float ribs=pow(.5+.5*cos(27.71*vTex.x+.731*pet+1.87*vTex.y),4.)*pet;
        body=body*.537+base*(.154+.317*blush+.167*ribs+.154*max(.0,N.y));
        body+=vec3(.197,.038,.047)*(.37+blush);
        body+=vec3(.387,.249,.087)*pow(1.-pet,4.);
      }
      if(role==6.){
        float facet=.5+.5*cos(50.265*vTex.x+5.37*vTex.y);
        float facet2=.5+.5*cos(50.265*vTex.x-5.37*vTex.y);
        float line=pow(facet*facet2,3.);
        float shade=smoothstep(.126,.47,vTex.y)*(1.-smoothstep(.7,.96,vTex.y));
        float pearl=1.-smoothstep(.167,.374,abs(vTex.y-.5));
        body=mix(vec3(.11,.477,.656),vec3(1.487,.839,.239),pearl*nv);
        body*=.64+.287*facet+.199*facet2;
        body+=vec3(2.384,1.843,.723)*(line*.279+.371*pow(nv,3.4))*shade;
        body+=.409*reflection;
      }
      body+=roomLight*swell*(.023+.042*uplift+.377*fiery+.026*metal);
      body+=glint*(.173*glass+.083*after)*(swell+after);
      body+=c*fiery*.049;
      body*=.72+.28*smoothstep(.397,.686,vObj.y);
    }
    c=mix(c,body,inside);
  }
`;

// The pearl net nests in the eight arches. The bottom beading and the
// gilded fillets have physical depth when the observer passes the door.
function skyFiligree405(k,base,w,h){
  const {V,P,PI,tau,sin,cos,ring,lathe,bead,sweep,grid,mix,part,seg,detail,
    au,jade,nacre,crystal,chain,moon,indigo,gold,rim,lake,shell,coral,emerald,ruby}=k;
  const y=t=>base+h*t;
  for(const [r,t,thick] of [[1.071,.04,.012],[.918,.069,.009],[.809,.117,.013],
    [.769,.162,.015],[.411,.232,.011],[.589,.269,.011],[.723,.315,.015]]){
    ring(V(0,y(t)),w*r,thick,rim,au,seg(48,24),seg(6,4));
  }
  lathe(V(0,base),[[.29,.461],[.337,.482],[.414,.539],[.437,.555],[.417,.562]],jade,
    seg(48,24),indigo,.042,12);
  for(let j=0;j<16;j++){
    const a=j*PI/8;
    const petal=(u,t)=>{
      const dx=u*2-1;
      const v=.087+.89*sin(Math.pow(t,.86)*PI);
      return P(a+.183*dx*v,w*(.422+.369*t+.089*v*(1.-dx*dx)),y(.219-.066*t));
    };
    grid(seg(6,3),seg(8,4),(u,t)=>[petal(u,t),
      mix(j%2?indigo:emerald,j%2?lake:shell,.196+.681*t+.12*sin(PI*u)),jade]);
    for(const s of detail?[0,1]:[1])sweep(t=>petal(s,t),.005,rim,au,seg(10,5),4);
    if(detail){
      const gem=P(a,w*.554,y(.254));
      k.set(gem,.027,j%2?lake:ruby,1.452,P(a+PI/2,1),k.up);
      const rimP=t=>P(a+PI*t/8,.805,y(.042)-.027*sin(PI*t));
      chain(rimP,8,.008,moon);
      const pt=rimP(.5);
      bead(pt,.017,.021,j%2?coral:indigo,crystal);
      const leaf=t=>P(a,w*(.754+.037*sin(t*PI)),y(.286+.03*t));
      sweep(leaf,.009,gold,au,6,4);
    }
  }
  // Raised filigree on the jewel bowl. Gold and mother-of-pearl are
  // kept in distinct recessed rings under each rank of petals.
  for(let j=0;j<8;j++){
    const a=j*PI/4;
    const p=t=>P(a+PI*t/4,w*.741,y(.298+.012*cos(t*tau)));
    sweep(p,.006,rim,au,seg(16,9),4);
    if(detail)for(let i=0;i<7;i++){
      const q=P(a+PI*i/28,w*.751,y(.298));
      bead(q,.013,.014,i===0?coral:shell,i===0?crystal:nacre);
    }
  }
}
