// The Song study has 960 intervals from the top of the coiled hair to
// the seat plane. Draw in that coordinate system, with +Z towards the pool.
function guanyinModel404(T,lod){
  const f=devaKit404(T,lod);
  f.hue.peach='ffdebe';
  guanyinVisage404(f);
  guanyinBody404(f);
  const g=f.geometry();
  g.computeBoundingBox();g.userData.guanyin404={lod};
  return g;
}
