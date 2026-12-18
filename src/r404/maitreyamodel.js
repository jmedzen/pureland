// One normalized sculpture for the four levels, the light bake and the
// independent model. The source sheet is never used as a texture.
function maitreyaModel404(T,lod){
  const f=devaKit404(T,lod);
  f.hue.peach='ffdcc1';
  maitreyaVisage404(f);
  maitreyaBody404(f);
  const g=f.geometry();
  g.computeBoundingBox();g.userData.maitreya404={lod};
  return g;
}
