// A thin, two-sided pink quartz lamina. Its engraved fan and rolled gold
// lip stay in petal coordinates as the wind moves the supporting branches.
if(abs(organ-5.)<.45){
 float t=clamp(vTex.y,0.,1.),x=vTex.x*2.-1.;
 float upper=vGemY.w,offset=vGemX.w;
 float curve=sin(3.14159265*t);
 float b=abs(x);
 float width=max(.01,pow(max(.001,curve),.733));
 float gap=min((1.-b)*width,min(3.4*t,2.9*(1.-t)));
 float footprint=clamp(fwidth(gap),.001,.11);
 float lip=1.-smoothstep(.005,.011+footprint,gap);
 float thin=1.-smoothstep(.014,.36,gap);
 float roll=pow(max(0.,1.-b),3.)*curve;
 float strand=x*(.748+.274*t)+.014*sin(9.*t+offset)*curve;
 float phase=3.14159*strand;
 float falloff=1.-smoothstep(.015,.121,fwidth(strand));
 float ribs=(1.-smoothstep(.023,.142+min(.42,8.*fwidth(strand)),abs(sin(phase*4.))))*falloff;
 float heart=(1.-smoothstep(.01,.061+footprint,b))*curve;
 float sheen=pow(.5+.5*cos(phase*17.+.6*curve),4.)*falloff;
 float open=smoothstep(.28,1.02,t+.051*thin+.036*upper+.038*offset);
 vec3 root=mix(vec3(.51,.013,.047),vec3(.65,.021,.073),upper);
 vec3 blush=mix(vec3(1.02,.096,.323),vec3(1.02,.132,.267),upper);
 vec3 rim=mix(vec3(1.01,.741,1.04),vec3(1.186,.868,.691),upper);
 vec3 stone=mix(root,blush,smoothstep(.075,.597,t));
 stone=mix(stone,rim,open*.864);
 stone=mix(stone,base*(.286+.844*t),.66*(1.-ice));
 float edgeLight=.32+.48*abs(nl)+.16*max(0.,N.y)+.16*vis;
 float shaded=.58+.42*smoothstep(-.8,.4,x+.18);
 float scatterLight=(.68+.39*open+.28*roll+.06*thin)*shaded;
 vec3 shell=stone*(edgeLight*scatterLight+.085*scatter);
 vec3 warm=vec3(1.,.743,.417);
 vec3 caustic408=vec3(.35,.73,.93)*(.218+.65*flash)*open;
 float gleam=pow(max(0.,dot(R,normalize(vec3(.18,.64,-.63)))),22.);
 vec3 opal=mix(vec3(1.3,.75,.345),vec3(.46,1.06,1.15),.5+.5*cos(nv*8.7+5.7*t-1.91*x));
 float arch=abs(sin(3.*atan(R.x,R.z+.0001)+.27*R.y+.64));
 float lightbox=pow(max(0.,1.-arch),4.)*(.23+.77*smoothstep(.0,.94,abs(R.y)));
 vec3 highlight=reflected*(.177+.44*flash)+.34*min(sun,vec3(3.))+vec3(.58,.45,.411)*gleam;
 highlight+=opal*(.48*lightbox+.083*flash+.042*open);
 vec3 innerLight=mix(transmission*stone,stone,.14)*(.25+.17*open);
 vec3 threads=warm*(.149*ribs+.216*heart+.062*sheen)*curve*(.48+.81*nv);
 c=shell+innerLight+highlight+threads+caustic408;
 c+=warm*(.055+.078*upper)*pow(1.-t,2.);
 c*=.67+.33*smoothstep(.068,.535,t+.096*x);
 vec3 filament=vec3(1.36,.645,.112)*(.59+.38*vis+.32*abs(nl))+vec3(.91,.687,.367)*flash;
 c=mix(c,filament,lip*(.89-.42*smoothstep(.025,.15,footprint))*closeup);
}
