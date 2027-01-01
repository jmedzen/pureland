// Render a near bank of flowers, on a separate focal plane, with the
// same six rings of cupped petals as the great pond. No external images.
const path=require('node:path'),fs=require('node:fs'),{chromium}=require('playwright-core'),sharp=require('sharp');
const dir=path.resolve(process.argv[2]),src=path.resolve(__dirname,'../..');
const read=f=>fs.readFileSync(path.join(src,f),'utf8');
const game=read('../../index.html').split('<script>')[1];
const engine=game.slice(game.indexOf('/*! three.js'),game.indexOf('// BEGIN src/rendering/field.js'));
async function render(){
  const T=window.THREE;
  const renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});
  renderer.setSize(1536,640);renderer.setClearColor(0,0);
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-1.2,1.2,.5,-.5,.01,40);
  camera.position.set(0,0,6);
  function build(open){
    const points=[],indices=[],normals=[],uv=[],g=new T.BufferGeometry();
    const root=new T.Matrix4();
    for(const r of window.rings)for(let i=0;i<r.n;i++){
      const mesh=window.flowers[r.ri].clone().applyMatrix4(window.mount(root,r,i,open));
      const start=points.length/3;
      for(const q of mesh.index.array)indices.push(q+start);
      points.push(...mesh.attributes.position.array);normals.push(...mesh.attributes.normal.array);uv.push(...mesh.attributes.uv.array);
    }
    for(const [name,buf,k] of [['position',points,3],['normal',normals,3],['uv',uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(buf,k));
    return g.setIndex(indices);
  }
  const petals=[.98,.67,.35].map(build);
  const {sin,cos,PI,pow}=Math;let seed=519323;
  const rand=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const shader=new T.ShaderMaterial({
    side:T.DoubleSide,vertexColors:false,vertexShader:`

      varying vec3 N;varying vec2 V;
      void main(){
        N=normalMatrix*normal;V=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec3 N;varying vec2 V;
      void main(){
        vec3 n=normalize(N);if(n.z<0.)n=-n;
        vec3 a=normalize(vec3(.45,.79,.54)),l=normalize(vec3(.35,.61,1.56));
        float d=clamp(dot(a,n),-.45,1.),s=pow(max(0.,dot(l,n)),65.);
        float rim=pow(1.-max(n.z,0.),3.);
        float t=fract(V.y),blade=floor(V.y);
        vec3 c=mix(vec3(1.,.35,.075),vec3(1.,.71,.49),smoothstep(.05,.44,t));
        c=mix(c,vec3(.93,.014,.112),smoothstep(.29,1.02,t));
        c*=.69+.52*d+.027*blade+.047*cos(31.*V.x);
        c+=vec3(.57,.17,.13)*(.49*rim+.25*s+smoothstep(.93,1.,abs(V.x*2.-1.))*.85);
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`
  });
  const pad=new T.SphereGeometry(1,24,9),colours=[0x209f91,0x69b99c,0x9fdda6,0x02666f,0x37908d];
  const mats=colours.map(c=>new T.MeshStandardMaterial({color:c,roughness:.26}));
  scene.add(new T.HemisphereLight(0xffeee3,0x5083cb,1.52));
  const key=new T.DirectionalLight(0xffdfa1,2.6);key.position.set(.5,1,.21);scene.add(key);
  for(let j=0;j<224;j++){
    const q=rand(),w=rand(),sign=rand()>.5?1:-1;
    const x=sign*(.23+1.06*w),y=-.596+.166*w+.156*q;
    const r=(.016+.11*(1-q)**2)*(.43+.98*w);
    const disk=new T.Mesh(pad,mats[Math.floor(rand()*mats.length)]);
    disk.position.set(x,y,-q*.85);disk.scale.set(r,.125*r,r*.93);disk.rotation.set(.129+.242*rand(),rand()*PI,.29*rand()-.16);
    scene.add(disk);
    if(rand()<.32){
      const flower=new T.Mesh(petals[j%3],shader);flower.position.set(x,y+.25*r,-q*.85+.004);
      flower.rotation.set(rand()*.39+.165,rand()*PI,.57*rand()-.26);
      flower.scale.setScalar(r*(.379+rand()*.54));flower.scale.y*=.914;
      scene.add(flower);
    }
  }
  for(const [x,y,r,yaw] of [[-.548,-.455,.126,0],[.624,-.429,.124,.52],[.83,-.35,.109,-.128],[-.884,-.332,.132,.391],[-.229,-.485,.054,.66],[.401,-.462,.056,.27]]){
    const flower=new T.Mesh(petals[0],shader);flower.scale.set(r,r*.91,r);flower.rotation.set(.223,yaw,-.105*x);
    flower.position.set(x,y,.42);scene.add(flower);
  }
  renderer.render(scene,camera);
  return renderer.domElement.toDataURL().split(',')[1];
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist']});
 try{
  const p=await browser.newPage();p.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,640));});
  const lotus=game.slice(game.indexOf('const REF_RINGS ='),game.indexOf('function refPetalMat('));
  await p.evaluate(engine+'\n'+'const LOW=false;'+lotus+'\nwindow.THREE=THREE;window.mount=refPetalMatrix;window.flowers=REF_GEOS;window.rings=REF_RINGS;void 0;');
  const raw=await p.evaluate(render);
  await sharp(Buffer.from(raw,'base64')).resize(768,320).png().toFile(path.join(dir,'shore.png'));
 }finally{await browser.close();}
})().catch(e=>{console.error(String(e.stack).slice(-460));process.exitCode=1;});
