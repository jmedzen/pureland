// The great crosswise approach takes over the existing 144 m street.
// Beyond the junction the two gold ways run between the outer lotuses
// and the lecture-hall stairs. Keep the entire central precinct in glass.
const avenues404={front:-144,axis:144,half:4.8,branch:3.2};
function onRoad(x,z,m=0){
  const {front,axis,half,branch}=avenues404;
  if(Math.abs(z-front)<half+m)return true;
  if(z<front)return Math.abs(Math.abs(x)-axis)<branch+m;
  // The ground draws the eastern walk on the axis of the tree court, and
  // every road stops at the gold fillet round that court.
  if(Math.abs(x-248)<26.6&&Math.abs(z+64)<27.87)return false;
  if(x>231.4&&x<264.42&&z<144){
    const row=Math.round(z/48)*48;
    return Math.abs(x-248)<3.2+m||!(inBlock(x,z)&&roadHW(row)<2)&&Math.abs(z-row)<roadHW(row)+m;
  }
  return onGrid404(x,z,m);
}
