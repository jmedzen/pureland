{
  const rows = TREE_ROWS;                               // 七重行樹, wide apart so the land stays open
  const DETAIL = LOW ? 2 : 7;                          // every tree fully grown (LOW: the inner rows)
  const spacing = 24;
  const ts = []; for (let t = 12; t <= 190; t += spacing) ts.push(t, -t); ts.sort((a, b) => a - b);   // the same places in every row (行行相當); the four paths stay wide
  rows.forEach((R, ri) => {
    for (let side = 0; side < 4; side++) {
      for (const original of ts) {
        // Leave a full crown-width around the return at a square corner.
        const t=Math.abs(original)===R-4?Math.sign(original)*(R-11.75):original;
        if (t > R || t <= -R) continue;               // each corner tree belongs to one side only
        const a = side * Math.PI / 2, dx = Math.sin(a), dz = Math.cos(a), tx = Math.cos(a), tz = -Math.sin(a);
        let X = dx * R + tx * t, Z = dz * R + tz * t;
        // The tree court has the block these twelve stood in. They keep their
        // colours, nets and palaces, in two files along the eastern gold road.
        if (Math.max(Math.abs(X - courtSite404.x), Math.abs(Z - courtSite404.z)) < 48) { X = ri === 5 ? 276 : 252; if (ri === 6) Z += 96; }
        if (nearThrone(X, Z)) continue;
        { if (Z < -28 && Z > sanctuarySite404.z && Math.abs(X) < 56) continue; if (poolTower404.clear(X,Z,7.1) || inFrame(X, Z, 3.6) || onRoad(X, Z, 3.6) || toBuddha(X, Z, 9)) continue; }   // the way to the Buddha lies open: from the pools one sees Him directly
        trees.push({ x: X, z: Z, row: ri, side, lvl: ri < DETAIL ? 0 : LOW ? 2 : 1, s: 1.22, j: (ts.indexOf(original) + side * 3) % 6 });
      }
    }
  });
  // Carry the four trees on the gallery lot to matching rows just behind
  // the three thrones, with no change to their materials or net palaces.
  for(const side of [-1,1])for(const [x,z,row] of [[60,-276,0],[108,-276,1]])
    trees.push({x:x*side,z,row,side:2,lvl:0,s:1.22,j:side>0?1:4});
  // The sites formerly in the lateral pool vistas and the new
  // sanctuary footprint continue in two identical groves behind the
  // halls. Carry the original row palette and palace density with them.
  const rear=[[60,-308,1],[84,-308,1],[108,-308,1],
              [60,-328,2],[84,-328,5],[108,-328,5],
              [60,-348,6],[84,-348,6],[108,-348,6],
              [164,-320,3],[188,-320,3],[164,-340,3],[188,-340,4],
              [164,-360,4],[188,-360,4],[164,-380,5],[188,-380,6]];
  for(const side of [-1,1])for(const [i,[x,z,row]] of rear.entries()){
    trees.push({x:x*side,z,row,side:2,lvl:row<DETAIL?0:LOW?2:1,s:1.22,j:(i+3+(side>0?0:1))%6});
  }
  // The west gallery takes the place of four more. They keep their rows and
  // palaces, and add one even row to the pair of groves behind the halls.
  for(const side of [-1,1])for(const [x,z,row] of [[164,-400,0],[188,-400,1]])
    trees.push({x:x*side,z,row,side:2,lvl:0,s:1.22,j:side>0?1:4});
  // 道場樹 (《無量壽經》): behind the Buddha's seat one great tree of all the jewels, its crown spreading over Him like a canopy of light,
  // hung with jewel-garlands and covered with nets; it stands well behind the throne so nothing comes between the pools and the Buddha
  trees.push({ x: 0, z: sanctuarySite404.bodhiZ, row: 99, side: 2, lvl: 0, s: 7.25, j: 2, bodhi: true });

  const v = (x, y, z) => new THREE.Vector3(x, y, z);
  const palaces=[];
  for (const tr of trees) {
    const {x,z,s}=tr;
    tr.combo=sequence404(tr.row)[4]+'葉';
    tr.c=v(x,6.48*s,z);tr.cy=tr.c.y;tr.rad=5.66*s;
    tr.perch=[0,1,2].map(i=>v(x+Math.sin(i*Math.PI/2)*2.58*s,8.07*s,z+Math.cos(i*Math.PI/2)*2.58*s));
    if(tr.lvl!==0)continue;
    // 妙華宮殿 · paired across each gallery. Child figures still use the
    // original palace sockets, including their relative height and orientation.
    for(let j=0;j<(LOW?1:3);j++)for(let side=0;side<(LOW?1:2);side++){
      const a=Math.PI*(side+.25*j+.125),r=(3.75-j*.88)*s;
      palaces.push({p:v(x+Math.sin(a)*r,(5.05+j*1.53)*s,z+Math.cos(a)*r),
        s:.71*s,c:['#296563','#236472','#497a77'][j],rot:a});
    }
  }
  window.__TREEKIT={trees};
  window.__PALACES = palaces;
}
