f='pure-land/index.html'; s=open(f).read()
x="""        col += vec3(1.0, 0.97, 0.9) * spec * (0.6 + 0.6 * lum);
        float fog = smoothstep(uFogNear, uFogFar, vDepth);
        gl_FragColor = vec4(mix(col, uFogColor, fog), clamp(uOpacity + fres * 0.12 + bevel * 0.1, 0.0, 1.0));"""
y="""        col += vec3(1.0, 0.97, 0.9) * spec * (0.6 + 0.6 * lum);
        // gold and silver are metal: their colour is what they mirror, the far land a dark band, a bright line at the horizon, the sky above
        float mxc = max(vCol.r, max(vCol.g, vCol.b)), mnc = min(vCol.r, min(vCol.g, vCol.b));
        float metal = (mxc - mnc < 0.3 && lum > 0.7) || (vCol.r > 0.85 && vCol.b < 0.45) ? 1.0 : 0.0;
        if (metal > 0.5) {
          float ry = r.y, raz = atan(r.x, r.z);
          vec3 env2 = mix(vec3(1.4, 1.15, 0.75), vec3(0.3, 0.28, 0.26) * (0.8 + 0.5 * sin(raz * 9.0) * sin(raz * 23.0 + 1.0)), smoothstep(-0.2, -0.04, ry));
          env2 = mix(env2, vec3(0.55, 0.75, 1.3), smoothstep(-0.01, 0.06, ry));
          env2 = mix(env2, vec3(0.22, 0.44, 1.15), smoothstep(0.1, 0.8, ry));
          env2 += vec3(1.2, 1.15, 1.05) * exp(-pow((ry + 0.02) / 0.03, 2.0)) * 0.8;
          float brush = 0.92 + 0.08 * sin(dot(w.xz, vec2(37.0, 11.0)) + sin(w.x * 3.0) * 2.0);    // faint polishing marks
          col = base * env2 * 0.85 * brush + mix(base, vec3(1.0), 0.6) * bevel * 0.85 + vec3(1.0, 0.97, 0.9) * spec * 1.6;
        }
        float fog = smoothstep(uFogNear, uFogFar, vDepth);
        gl_FragColor = vec4(mix(col, uFogColor, fog), metal > 0.5 ? 0.97 : clamp(uOpacity + fres * 0.12 + bevel * 0.1, 0.0, 1.0));"""
assert s.count(x)==1; s=s.replace(x,y)
# pool walls and coping: jewel walls with bevelled edges, coping of polished gold
a=s.index("/* ---------- pool walls (琉璃) and coping ---------- */")
b=s.index("/* jewel steps (階道):")
new='''/* ---------- pool walls (琉璃) and coping of polished gold ---------- */
{
  const h = -FLOOR_Y, walls = [], copes = [];
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2;
    walls.push([Math.sin(a) * (P + 0.12), FLOOR_Y / 2, Math.cos(a) * (P + 0.12), a, P * 2 + 0.24, h, 0.24]);
    copes.push([Math.sin(a) * (P + 0.3), 0.07, Math.cos(a) * (P + 0.3), a, P * 2 + 1.2, 0.14, 0.6]);
  }
  for (const q of GRADE_POOLS) for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2, along = i % 2 ? q.hz : q.hx, across = i % 2 ? q.hx : q.hz;
    walls.push([q.x + Math.sin(a) * (across + 0.12), FLOOR_Y / 2, q.z + Math.cos(a) * (across + 0.12), a, along * 2 + 0.24, h, 0.24]);
    copes.push([q.x + Math.sin(a) * (across + 0.3), 0.07, q.z + Math.cos(a) * (across + 0.3), a, along * 2 + 1.2, 0.14, 0.6]);
  }
  const box = new THREE.BoxGeometry(1, 1, 1), m = new THREE.Matrix4(), qq = new THREE.Quaternion(), sc = new THREE.Vector3(), pp = new THREE.Vector3();
  const put = (list, mat, col) => {
    const mesh = new THREE.InstancedMesh(box, mat, list.length);
    list.forEach(([x, y, z, a, w, hh, d], i) => { qq.setFromAxisAngle(UP, a); m.compose(pp.set(x, y, z), qq, sc.set(w, hh, d)); mesh.setMatrixAt(i, m); mesh.setColorAt(i, C(col, 1)); });
    scene.add(mesh); return mesh;
  };
  put(walls, stepMat({ opacity: 0.5 }), '#6fb4ff');      // the walls are 琉璃: clear blue jewel, the gold sand seen through them
  put(copes, stepMat({ opacity: 0.95 }), '#ffc24a').renderOrder = 3;
}

'''
s=s[:a]+new+s[b:]
open(f,'w').write(s)
