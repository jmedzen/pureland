// Both figures look into the central court. The same seat frame is used
// for the cameras, the lotus and the wind in each lecture hall.
TEXT.maitreya404={t:'於蓮華上結加趺坐，身如閻浮檀金色。',s:'《佛說觀彌勒菩薩上生兜率天經》',place:'右講堂 · 彌勒菩薩'};
function seatedModel404(side){
  const [hx,z]=lecture404.site;
  return {x:side*(hx+2.16*lecture404.scale),y:lecture404.platform+2.4,z,yaw:-side*Math.PI/2,H:8.4};
}
const maitreya404=await installSmilingMaitreya408(THREE,daylight403,maitreyaGLB408,seatedModel404(1));
