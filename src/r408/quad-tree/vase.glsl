if(organ>5.5){
 float h=vaseHeight408;
 vec3 a=normalize(vaseAxis408+vec3(.00001));
 float th=atan(a.x,a.z);
 float aa=clamp(fwidth(h),.0003,.007);
 float along=clamp((h-.066)/.283,0.,1.);
 float wave=4.*th-.292*sin(3.14159265*along);
 float section=abs(sin(wave));
 float footprint=min(.145,fwidth(section));
 float ringD=min(abs(h-.069),min(abs(h-.348),abs(h-.401)));
 float band=1.-smoothstep(.0046,.0056+aa,ringD);
 float neck=1.-smoothstep(.0013,.0021+aa,abs(h-.365));
 float wire=(1.-smoothstep(.037,.064+footprint,section))*smoothstep(.061,.086,h)*(1.-smoothstep(.321,.342,h));
 float archD=abs(h-(.263+.066*pow(section,.68)));
 float scallopD=abs(h-(.253+.066*pow(section,.68)));
 float crownTrim=1.-smoothstep(.0018,.0027+aa,min(archD,scallopD));
 float jewelD=length(vec2(section*.032,h-.263));
 float jewel=1.-smoothstep(.007,.009+aa,jewelD);
 float setting=1.-smoothstep(.011,.012+aa,jewelD);
 float pin=pow(max(0.,dot(R,normalize(vec3(.45,.78,-.61)))),10.);
 float lintel=pow(max(0.,dot(R,normalize(vec3(-.401,.79,.44)))),24.);
 float spec=pin+lintel;
 vec3 gild=vec3(.97,.347,.028)*(.51+.20*vis+.52*max(0.,nl)+.28*abs(R.y))
          +vec3(2.59,1.68,.436)*(.23*flash+.78*spec)+.19*reflected;
 float cap=decor408<0.?smoothstep(.405,.419,h):float(decor408==2.);
 float foot=decor408<0.?1.-smoothstep(.038,.068,h):float(decor408==5.);
 if(foot>0.){
   float scallop=.5+.5*cos(16.*th+3.*sin(23.*h));
   gild*=.565+.44*scallop+.035*cos(92.*th)+.52*pow(scallop,6.);
 }
 float metal=max(max(foot,max(max(band,wire),max(neck,crownTrim))),float(decor408==1.||decor408>=3.));
 vec3 glass=mix(vec3(.322,.006,.037),vec3(1.19,.069,.036),.5+.5*R.y);
 glass=mix(glass,base,(1.-red)*.61);
 glass*=.63+.27*vis+.25*abs(nl);
 float edgeGlow=pow(1.-nv,1.3);
 float window408=pow(max(0.,1.-abs(sin(2.*atan(R.x,R.z+.0001)+1.09))),12.);
 glass+=transmission*.241+reflected*(.083+.36*flash)+spec*vec3(1.75,.75,.36);
 glass+=window408*smoothstep(.06,.55,abs(R.y))*vec3(.82,.51,.321);
 glass+=vec3(.49,.10,.03)*exp(-abs(h-.233)*19.)*edgeGlow;
 if(decor408<1.)metal=max(metal,setting);
 c=mix(glass,gild,metal);
 vec3 nacre408=vec3(1.02,.852,.613)*(.79+.32*flash+.69*spec+.51*max(nl,0.))+.28*reflected;
 if(decor408<1.)c=mix(c,vec3(.019,.587,.64)*(.69+.79*nv)+vec3(.39,.88,.94)*spec,jewel);
 if(decor408==4.)c=mix(gild,nacre408*1.25,.67+.23*max(0.,N.y));
 c=mix(c,nacre408,cap);
}
