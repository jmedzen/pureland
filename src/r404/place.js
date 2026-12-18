const gates404=balustrades404(THREE,LOW,daylight403,ringPlan404,ponds402);
scene.add(gates404.g);
const court=court404(THREE,LOW,daylight403);
scene.add(court.g);
const galleryGlass=court.batches.find(b=>b.mesh.name==='廊下 · 透光琉璃').mesh;
const glassFloor404=MIRROR.ground.material;
galleryGlass.material=new THREE.ShaderMaterial({uniforms:glassFloor404.uniforms,defines:glassFloor404.defines,
  vertexShader:`varying vec3 vWPos,vN; varying float vDepth;
    void main(){
      vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);
      vWPos=w.xyz;vN=vec3(0.,1.,0.);
      vec4 mv=viewMatrix*w;vDepth=-mv.z;gl_Position=projectionMatrix*mv;
    }`,fragmentShader:glassFloor404.fragmentShader});
MIRROR.hide.push(galleryGlass);
const stained404=new THREE.ShaderMaterial({
  side:THREE.DoubleSide,uniforms:daylight403.material.uniforms,
  defines:{...daylight403.material.defines,LATTICE404:1,REFRACT404:1},
  vertexShader:atelierVertex404,fragmentShader:atelierFragment404
});
stained404.defaultAttributeValues.pathLight=[0,0,0,-1];
court.panels.material=stained404;
const water404=new THREE.Mesh(new THREE.PlaneGeometry(24.75,24.75).rotateX(-Math.PI/2),water.material);
water404.position.y=WATER_Y;water404.name='寶樹水庭 · 八功德水';
court.g.add(water404);MIRROR.hide.push(water404);

for(const {mesh,caster} of court.batches)if(!caster&&!/四色|寶沙|窗|地衣/.test(mesh.name))MIRROR.detail.push(mesh);
function compareLight404(){
  screen404.globalLight();
  tip(graphics404.pref.gi?'烘焙間接光　開':'烘焙間接光　關',1480);
}
addEventListener('keydown',e=>{
  if(e.code==='KeyG'&&!e.repeat&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&started&&!ritualOn)compareLight404();
});
