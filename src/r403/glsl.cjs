// Optional offline ESSL-300 preflight for the custom vertex/fragment pairs, independent of the GPU.
// Three supplies the built-in matrices, attributes and output transfer in the real renderer.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),cp=require('node:child_process');
module.exports=function testGLSL(scene,compact){
  const seen=new Set();
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'glsl403-')),pair=['world.vert','world.frag'];
  try{
    scene.traverse(o=>{
      const m=o.material;
      if(!m?.fragmentShader?.includes('uDepth403')&&!m?.fragmentShader?.includes('vec3 zenith ='))return;
      const prefix='#version 300 es\nprecision highp float; precision highp int;\n'+
        (o.isInstancedMesh?'#define USE_INSTANCING\nin mat4 instanceMatrix;\n':'')+
        (o.instanceColor?'#define USE_INSTANCING_COLOR\nin vec3 instanceColor;\n':'');
      const declarations=Object.entries(m.defines||{}).map(([k,v])=>'#define '+k+' '+v+'\n').join('')+
        'uniform mat4 viewMatrix;uniform vec3 cameraPosition;\n#define texture2D texture\n';
      const vertex=prefix+declarations+'#define attribute in\n#define varying out\n'+
        'in vec3 position;in vec3 normal;in vec2 uv; uniform mat4 modelMatrix,modelViewMatrix,projectionMatrix;uniform mat3 normalMatrix;\n'+m.vertexShader;
      const fragment='#version 300 es\nprecision highp float;precision highp int;\n'+declarations+
        '#define varying in\n#define gl_FragColor result403\nout vec4 result403;\n'+m.fragmentShader;
      const k=vertex+fragment;if(seen.has(k))return;seen.add(k);
      if(!process.env.GLSLANG)return;
      [vertex,fragment].forEach((s,i)=>fs.writeFileSync(path.join(dir,pair[i]),s.replace(/#include <(tonemapping|colorspace)_fragment>/g,'')));
      const result=cp.spawnSync(process.env.GLSLANG,['-l',...pair],{cwd:dir,encoding:'utf8'});
      if(result.status!==0)throw Error((result.error||'')+o.name+' program '+seen.size+'\n'+result.stdout+'\n'+result.stderr);
    });
    console.log(compact?'compact':'full',seen.size,process.env.GLSLANG?'GLSL program pairs compiled and linked':'shader pairs (set GLSLANG for optional compilation)');
  }finally{fs.rmSync(dir,{recursive:true,force:true});}
};
