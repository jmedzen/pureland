// The fluted waist follows the original polar profile. Recover the two gold
// lines from object space, so their arcs never follow individual quad edges.
// Above the sculpted waist, fade residual UV ridge coordinates smoothly so
// every upper branch and shoot shades as a seamless, cylindrical jewel stem.
float stemSmooth515=shaft?smoothstep(1.22,1.82,vObj.y):0.;
float channel408=mix(vTex.y,1.,stemSmooth515),flute408=mix(vTex.x,.379,stemSmooth515);
if(shaft&&vObj.y<1.26){
  float y=vObj.y;
  float theta=atan(vObj.x,vObj.z+.0000001)+.054*sin(.936*y)+.024*sin(2.136*y);
  float phase=8.*theta+.21*sin(2.3*y);
  float strength=1.-smoothstep(.94,1.26,y);
  float crest=cos(phase);
  float d=y-(.641+.163*crest+.029*cos(2.*phase));
  channel408=mix(channel408,d,strength);
  flute408=mix(flute408,crest,strength);
}
