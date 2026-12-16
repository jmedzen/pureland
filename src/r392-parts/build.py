import sys
src, out = sys.argv[1], sys.argv[2]
h = open(src).read()
def rep(a, b, n=1):
    global h
    assert h.count(a) == n, (a, h.count(a)); h = h.replace(a, b)
rep("import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';",
    "import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';\nimport { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';")
rep("const rt = new THREE.WebGLRenderTarget(innerWidth * pixelRatio, innerHeight * pixelRatio, { type: THREE.HalfFloatType, samples: LOW ? 0 : 4 });",
    "const RT_ON = !isTouch || !!window.__forceRT;   // ray-traced light: computers only, phones stay as they were\n"
    "const rt = new THREE.WebGLRenderTarget(innerWidth * pixelRatio, innerHeight * pixelRatio, { type: THREE.HalfFloatType, samples: LOW ? 0 : 4, depthTexture: RT_ON ? new THREE.DepthTexture(4, 4) : null });")
rep("const composer = new EffectComposer(renderer, rt);\n",
    "const composer = new EffectComposer(renderer, rt);\n// each buffer keeps its own depth (a cloned depth texture would share one, and reading it while drawing into the other is not allowed)\nif (RT_ON) composer.renderTarget2.depthTexture = new THREE.DepthTexture(4, 4);\n")
rep("composer.addPass(new RenderPass(scene, camera));\n",
    "composer.addPass(new RenderPass(scene, camera));\n" + open('rt.js').read() + "\n")
rep("const bob = started && player.onGround && !player.flying ? Math.sin(t * 1.2) * 0.015 : 0;",
    "const bob = started && player.onGround && !player.flying ? Math.sin(t * 1.2) * 0.015 * (1 - RT.calm) : 0;")
rep("  MIRROR.render();\n  composer.render(dt);", "  RT.update(dt, started && !ritualOn);\n  MIRROR.render();\n  composer.render(dt);")
open(out, 'w').write(h)
