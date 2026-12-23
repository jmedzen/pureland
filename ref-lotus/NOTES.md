# Reference lotus (from the user's 無為web channel; user says it looks very good)

[Original transparent render from Blender Cycles](https://github.com/jmedzen/pureland/blob/a96792d66b23e7956da0025645d046746acb8ed4/ref-lotus/lotus-hero.png)
Source scripts live in the other channel (mahabodhi-site/tools/lotus9.py geometry + blight.py render). Key facts copied here so the three.js version can match the look.

## Geometry (lotus9.surface)
- 6 rings of petals, outer to inner. Tuple = (count, base radius, length, half-width, start tilt deg, inward bend deg, tone 0..1):
  (22,100, 46,14, 4,26,0.00) (19,95, 62,18,12,32,0.20) (16,90, 80,24,20,38,0.40)
  (14,85,100,30,28,50,0.60) (12,81,120,36,34,58,0.80) (10,78,138,42,40,64,1.00)
  Outer rings: many short, nearly flat petals; inner rings: fewer, longer, more upright and curling INWARD toward the centre. Alternate rings offset by pi/n.
- Each petal follows a curved spine: angle phi = phi0 + curl * s^1.3 (s 0..1 along the petal), so it bends steadily inward.
- Outline (obovate): width profile (0.06+s)^1.25 * (1-s)^0.75, normalised; narrow claw at base, widest ~60% out, rounded shoulders, short point.
- Cupped cross-section: offset along inner normal = 0.62 * halfwidth * u^2 * (1 - 0.25 s), u in [-1,1] (boat/spoon hollow). Small random twist (+-0.12), length +-5%, width +-6%, tilt +-3 deg per petal.
- Mesh grid 12 across x 28 along, solidify thickness ~0.8 (model units/100), subdivided smooth.
- Seed pod: wide flat cone (top radius POD_R, bottom 0.62*POD_R), beveled edge, top at ~84 units; 19 seeds (1 centre, ring of 6, ring of 12) as flattened spheres slightly sunk in.

## Material (blight.py ramp_mat)
- Colour gradient along each petal (base -> tip): deep gold #D98A2E -> warm gold #F2C878 -> cream #FBE6D8 -> pink #F6B3C0 -> rose tip #E8849C (inner rings lighter: #EBAE4E, #F8DCA0, #FDEEE6, #F9C3CD, #EE98AC).
- Translucent: transmission 0.88, IOR 1.45, roughness 0.28, clearcoat 0.25 (coat roughness 0.18), slight subsurface 0.12 (radius 1,0.45,0.3).
- Faint lengthwise veins (wave bands, multiply 0.07, small bump), per-petal tiny hue/value variation.
- Emission = base colour, strength 0.16 + 0.5*(1-s): glows from the base outward.
- Lighting: soft key upper-left front, warm rim from behind, warm point light inside the cup (makes the centre glow), soft fill.

## three.js translation hints
- MeshPhysicalMaterial: transmission ~0.6-0.9 (or opacity+additive glow if perf is tight), thickness small, roughness ~0.28, clearcoat 0.25, vertex colours or a 1D gradient texture along UV.v, emissive from the same gradient with emissiveIntensity fading toward the tip.
- Build petals as BufferGeometry from the formulas above; merge per lotus; instance across the pool.
- Add a warm PointLight (or emissive sprite) inside large lotuses.
