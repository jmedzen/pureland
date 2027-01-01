// The inner and outer walkers accompany the *same* group around each pond.
// The centre line in classic404 is a measured polyline. Keep its chord
// lengths exactly, including full turns and negative distances (trailing
// petals). The offset lanes only diverge in arclength through a bend.
function padmaDistance404(lane,s,reverse=false){
  const straight=2*(P+5.3-5.5),arc=128*5.5*Math.sin(Math.PI/256);
  const home=straight+arc,away=home+lane*Math.PI/2;
  const from=reverse?away:home,to=reverse?home:away;
  const corner=Math.floor(s/from),u=s-corner*from;
  return corner*to+Math.min(straight,u)+Math.max(0,u-straight)*(to-straight)/(from-straight);
}
function padmaPoint404(w,s,out){
  const {lane,pl}=w;
  classic404.procession(0,padmaDistance404(lane,s,true),out);
  out.x+=pl.x+lane*out.tz;out.z+=pl.z-lane*out.tx;out.per+=lane*2*Math.PI;
  return out;
}
