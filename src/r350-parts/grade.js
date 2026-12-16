// colour grade on the final picture: the land's jewels were reading washed-out and milky.
// Vibrance lifts the pale, greyish colours most and leaves already rich ones nearly alone, so jewels become vivid but never harsh;
// a gentle tone curve gives depth to the bright mid-tones without making anything dark.
const GRADE = { uVib: { value: 1.0 }, uSat: { value: 0.22 }, uCon: { value: 0.18 }, uWarm: { value: 0.0 }, uOn: { value: 1 } };
composer.addPass(new ShaderPass({
  uniforms: { tDiffuse: { value: null }, ...GRADE },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uVib, uSat, uCon, uWarm, uOn; varying vec2 vUv;
    void main(){ vec3 c = clamp(texture2D(tDiffuse, vUv).rgb, 0.0, 1.0);
      if (uOn < 0.5) { gl_FragColor = vec4(c, 1.0); return; }
      float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
      float mx = max(c.r, max(c.g, c.b)), mn = min(c.r, min(c.g, c.b)), sat = (mx - mn) / (mx + 1e-4);
      // vibrance: strongest on pale colours, eased off in the deepest shade and at pure white so nothing tips into harshness
      float k = uSat + uVib * (1.0 - sat) * smoothstep(0.08, 0.35, l) * (1.0 - smoothstep(0.96, 1.0, mn));
      // gold and amber already fill much of the picture (the golden ground, the light): lift them less, so they stay soft and never turn brassy
      float yel = clamp((min(c.r, c.g) - c.b) / (mx + 1e-4) * 1.6, 0.0, 1.0) * smoothstep(0.35, 0.7, c.g / (c.r + 1e-4));
      k *= 1.0 - 0.45 * yel;   // gold stays gold, not orange
      vec3 g = clamp(vec3(l) + (c - vec3(l)) * (1.0 + k), 0.0, 1.0);
      // soft S-curve pivoting high (bright world): mids gain body, highlights keep their light, shade never sinks into darkness
      vec3 s = g + uCon * (g - 0.62) * (1.0 - abs(g - 0.62) * 1.3);
      s = max(s, g * 0.9);
      // and nothing in the land grows darker than it was: the deeper tones keep (a little more than) their old brightness
      float lum = dot(c, vec3(0.2126, 0.7152, 0.0722));
      s = mix(s, max(s, g * 1.1), 1.0 - smoothstep(0.3, 0.62, lum));
      s += uWarm * vec3(0.02, 0.0, -0.02);
      gl_FragColor = vec4(clamp(s, 0.0, 1.0), 1.0); }`,
}));
window.__GRADE = GRADE;
