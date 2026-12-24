// The great crosswise approach takes over the existing 144 m street.
// Beyond the junction the two gold ways run between the outer lotuses
// and the lecture-hall stairs. Keep the entire central precinct in glass.
const avenues404={front:-144,axis:144,half:4.8,branch:3.2};
function onRoad(x,z,m=0){
  const {front,axis,half,branch}=avenues404;
  if(Math.abs(z-front)<half+m)return true;
  if(z<front)return Math.abs(Math.abs(x)-axis)<branch+m;
  return onGrid404(x,z,m);
}
