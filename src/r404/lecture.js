// The two halls open towards the central teaching platform. The shell uses
// the column grid as a unit. Goldsmiths and masons work in metres at scale 1.
const lecture404=(()=>{
  const scale=1.4,unit=3.6*scale,steps=5,run=.54/unit,rise=.23/unit,lift=steps*rise;
  const platform=lift*unit,drop=(unit-platform)/scale;
  // Reserve the site before the railings and bird perches are placed.
  // A standing seam goes round the plinth. Leave an aisle at the stair.
  const site=[sanctuarySite404.hallX,sanctuarySite404.z];
  function reserved(x,z){
    const front=site[0]-Math.abs(x),side=Math.abs(z-site[1]);
    return Math.max(Math.abs(front),side)<2.65*unit+.52||
      side<1.1*unit+.84&&front>0&&front<(2.65+steps*run)*unit+.91;
  }
  const columns=[[-2,-2],[-2,2],[2,-2],[2,2],[-2,-.67],[-2,.67],[2,-.67],[2,.67],[-.67,-2],[.67,-2],[-.67,2],[.67,2]];
  const core={};
  function floor(x,z){
    const [hx,hz]=window.__HALLS,front=(hx-Math.abs(x))/unit,side=Math.abs(z-hz)/unit;
    const r=Math.max(Math.abs(front),side);
    if(r<=2.65)return platform;
    if(side<=1.1&&front>2.65&&front<2.65+steps*run)
      return unit*(lift-Math.min(steps-1,Math.floor((front-2.65)/run))*rise);
  }
  return {site,reserved,scale,unit,steps,run,rise,lift,platform,drop,columns,core,floor};
})();
