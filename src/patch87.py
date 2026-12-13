p='pure-land/index.html'; s=open(p).read()
def R(a,b):
    global s
    assert s.count(a)==1, a[:70]; s=s.replace(a,b)
R("const hd = ell(PART.face, 0.091, 0.106, 0.094, 0, 0.775, 0.005, seg(34), seg(26)), hp = hd.attributes.position;",
  "const hd = ell(PART.face, 0.091, 0.106, 0.094, 0, 0.775, 0.005, hi ? 120 : seg(34), hi ? 90 : seg(26)), hp = hd.attributes.position;")
R("""          const sock = -0.0055 * Math.exp(-Math.pow((ax - 0.036) / 0.017, 2) - Math.pow((y - 0.776) / 0.011, 2));   // the soft hollow of the eye
          const brow = 0.0035 * Math.exp(-Math.pow((y - (0.796 - 3 * (ax - 0.035) * (ax - 0.035))) / 0.007, 2)) * (1 - smooth(0.06, 0.08, ax));   // the long brow ridge
          const cheek = 0.003 * Math.exp(-Math.pow((ax - 0.045) / 0.02, 2) - Math.pow((y - 0.748) / 0.014, 2));
          const philtrum = -0.0018 * Math.exp(-Math.pow(ax / 0.006, 2) - Math.pow((y - 0.737) / 0.004, 2));
          hp.setZ(i, z + (sock + brow + cheek + philtrum) * fz); } }""",
"""          const G = (a, b) => Math.exp(-a * a - b * b);
          const sock = (hi ? -0.011 : -0.0055) * G((ax - 0.036) / 0.019, (y - 0.776) / 0.012);   // the hollow of the eye under the brow
          const brow = (hi ? 0.0055 : 0.0035) * Math.exp(-Math.pow((y - (0.796 - 3 * (ax - 0.035) * (ax - 0.035))) / 0.008, 2)) * (1 - smooth(0.06, 0.08, ax));   // the long brow ridge, curving like a new moon
          const cheek = (hi ? 0.005 : 0.003) * G((ax - 0.047) / 0.022, (y - 0.75) / 0.016);
          let d = sock + brow + cheek;
          if (hi) {
            // the nose: a straight bridge from the brow, rounding to a full tip (鼻高修直)
            const nh = 0.021 * smooth(0.797, 0.748, y) * (1 - smooth(0.746, 0.737, y)), nw = 0.0058 + 0.0065 * smooth(0.79, 0.747, y);
            d += nh * Math.exp(-Math.pow(ax / nw, 2.2));
            d += 0.004 * G((ax - 0.009) / 0.006, (y - 0.744) / 0.005);                                   // the wings of the nose
            d -= 0.0025 * G((ax - 0.017) / 0.006, (y - 0.742) / 0.008);                                  // where the nose meets the cheek
            // the lips (唇色赤好如頻婆果): a full upper and lower lip, the line between, softly drawn in at the corners
            const lipW = 1 - smooth(0.012, 0.019, ax);
            d += 0.0045 * lipW * Math.exp(-Math.pow((y - 0.7312) / 0.0028, 2)) + 0.0052 * lipW * Math.exp(-Math.pow((y - 0.7238) / 0.0032, 2));
            d -= 0.0022 * (1 - smooth(0.014, 0.02, ax)) * Math.exp(-Math.pow((y - (0.7276 + 0.9 * x * x)) / 0.0012, 2));
            d -= 0.0016 * G((ax - 0.019) / 0.004, (y - 0.7285) / 0.004);
            d -= 0.0024 * G(ax / 0.0045, (y - 0.737) / 0.0035);                                          // the philtrum
            d -= 0.003 * G(ax / 0.016, (y - 0.7175) / 0.0035);                                           // the hollow under the lower lip
            d += 0.006 * G(ax / 0.019, (y - 0.708) / 0.009);                                            // the rounded chin
            d -= 0.0028 * G((ax - 0.03) / 0.008, (y - 0.738) / 0.016) * smooth(0.02, 0.03, ax);         // the soft line from nose to mouth
          } else d += -0.0018 * Math.exp(-Math.pow(ax / 0.006, 2) - Math.pow((y - 0.737) / 0.004, 2));
          hp.setZ(i, z + d * fz); } }""")
R("""    parts.push(ell(PART.face, 0.0105, 0.027, 0.015, 0, 0.759, 0.087, seg(14), seg(14), -0.2));             // the nose""",
  """    if (!hi) parts.push(ell(PART.face, 0.0105, 0.027, 0.015, 0, 0.759, 0.087, seg(14), seg(14), -0.2));             // the nose (near, it is carved in the face itself)""")
R("""      parts.push(...mirror(s => { const g = new THREE.SphereGeometry(1, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.55); g.scale(0.0175, 0.0062, 0.0058); g.rotateZ(-0.12 * s); g.translate(0.037 * s, 0.7745, 0.0835); return [tag(g, PART.face)]; }));
      // full lips with the faintest smile, and a rounded chin
      parts.push(ell(PART.face, 0.0145, 0.0034, 0.0042, 0, 0.7306, 0.0858, 16, 8));
      parts.push(ell(PART.face, 0.011, 0.0036, 0.0042, 0, 0.7254, 0.0846, 16, 8));
      parts.push(ell(PART.face, 0.02, 0.012, 0.009, 0, 0.7085, 0.0745, 16, 10));""",
"""      parts.push(...mirror(s => { const g = new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.55); g.scale(0.0175, 0.0062, 0.0068); g.rotateZ(-0.12 * s); g.translate(0.037 * s, 0.7745, 0.0805); return [tag(g, PART.face)]; }));""")
R("""    parts.push(...mirror(s => [ell(PART.face, 0.006, 0.006, 0.006, 0.0085 * s, 0.745, 0.091, 6, 5)]));    // its wings""",
  """    if (!hi) parts.push(...mirror(s => [ell(PART.face, 0.006, 0.006, 0.006, 0.0085 * s, 0.745, 0.091, 6, 5)]));    // its wings""")
open(p,'w').write(s)
