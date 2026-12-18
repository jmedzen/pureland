function pilgrimModel404(T,lod){
  const f=devaKit404(T,lod);
  pilgrimRobes404(f);
  pilgrimVisage404(f);
  pilgrimFlowers404(f);
  pilgrimNimbus404(f);
  const geo=f.geometry();
  // Keep the bracelets, nails and the many stamens at the exact
  // anatomical height of the lifted wrists in all four meshes.
  const {organ404,position}=geo.attributes,wristRise=.045;
  for(let i=0;i<position.count;i++){
    const part=organ404.getX(i);
    if(part===12||part===13)position.array[3*i+1]+=wristRise;
  }
  geo.computeBoundingSphere();geo.computeBoundingBox();
  geo.userData.pilgrim404={lod,wristRise};
  return geo;
}
