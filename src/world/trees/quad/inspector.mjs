import * as T from 'three'
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js'
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js'
const $=n=>document.getElementById(n)
const payload=JSON.parse($('source').textContent);$('source').remove()
const W=$('viewport'),V=(...a)=>new T.Vector3(...a)
async function bytes(b64){
 const data=Uint8Array.fromBase64?Uint8Array.fromBase64(b64):Uint8Array.from(atob(b64),x=>x.charCodeAt(0))
 return await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer()
}
const colors={
 stem:['eaca88',.57,.245],gem:['498ef3',.41,.126],spray:['ffcd83',.57,.229],stalk:['ffc268',.65,.21],
 petal:['ffd5bf',.13,.26],fruit:['e3723b',.4,.201],swag:['ffce8d',.68,.246],chain:['f4bd6c',.7,.215],
 pearl:['fff8eb',.22,.18],drop:['41e2c3',.24,.161],peak:['fbf8e2',.13,.18]
}
const presets={
 whole:[[0,4.95,0],[.21,.105,1],11.55,'整樹'],
 stem:[[0,2.42,0],[.345,.013,1],4.35,'幹枝'],
 gem:[[-1.15,3.97,5.018],[.06,.24,1],1.28,'寶葉'],
 fruit:[[.005,4.667,4.36],[.28,.358,1],1.38,'花果'],
 pearl:[[.68,3.75,5.042],[.32,.09,1],1.82,'瓔珞']
}
const groupings={whole:Object.keys(colors),stem:['stem','spray','stalk'],gem:['gem'],fruit:['petal','fruit'],pearl:['swag','chain','pearl','drop','peak']}
let active='whole',kind='color',tier='ctrl',renderer,scene,camera,control,ground,facet,visible,lastTime=0
const models=new Map(),modeButtons=document.querySelectorAll('[data-style]'),areaButtons=document.querySelectorAll('[data-go]')
let frame,queued=false,waiting=false
function studio(){
 renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:false})
 renderer.setPixelRatio(Math.min(devicePixelRatio,2.1));renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.81
 W.appendChild(renderer.domElement)
 scene=new T.Scene();camera=new T.PerspectiveCamera(34,1,.012,160)
 const pmrem=new T.PMREMGenerator(renderer)
 const room=new RoomEnvironment()
 scene.environment=pmrem.fromScene(room,.044).texture
 room.dispose();pmrem.dispose()
 scene.environmentIntensity=.89
 scene.add(new T.HemisphereLight(0xe7f6ff,0xd0b091,.55))
 function spot(col,level,...p){const l=new T.DirectionalLight(col,level);l.position.set(...p);scene.add(l)}
 spot(0xffebc9,1.62,-6,10,5);spot(0x98eeff,1.94,4,6,-6);spot(0xc4dcff,.91,5,1,5)
 ground=new T.Group();scene.add(ground)
 const shader=new T.ShaderMaterial({transparent:true,depthWrite:false,
  vertexShader:'varying vec2 v;void main(){v=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 v;void main(){
   vec2 u=v*2.;float r=length(u);
   float dark=exp(-31.*r*r),ring=exp(-pow(abs(r-.49)*810.,2.))*.48+exp(-pow(abs(r-.512)*570.,2.))*.23;
   float glow=exp(-4.*r*r)*.56;
   gl_FragColor=vec4(mix(mix(vec3(.066,.34,.392),vec3(.007,.042,.059),dark),vec3(.79,.649,.41),ring),glow+ring+dark*.64);}`})
 const disk=new T.Mesh(new T.PlaneGeometry(17,17),shader);disk.rotation.x=-Math.PI/2;disk.position.y=-.018;ground.add(disk)
 control=new OrbitControls(camera,renderer.domElement);control.minDistance=.105;control.maxDistance=75;control.enableDamping=true;control.dampingFactor=.104;control.autoRotateSpeed=.62
 control.addEventListener('change',request);control.addEventListener('start',()=>spin(false))
 new ResizeObserver(()=>{resize();focus(active)}).observe(W)
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)request()})
}
function resize(){
 const w=W.clientWidth,h=W.clientHeight
 camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false)
}
function render(t){
 queued=false
 if(!visible||document.hidden)return
 let dt=Math.max(0,Math.min(.055,(t-lastTime)/1000));lastTime=t
 control.update(dt);renderer.render(scene,camera)
 if(control.autoRotate)request()
}
function request(){if(!queued){queued=true;frame=requestAnimationFrame(render)}}
function spin(v){control.autoRotate=v;$('spin').setAttribute('aria-pressed',String(v));request()}
function focus(key){
 active=key; $('app').classList.toggle('close',key!=='whole')
 const [p,d,h]=presets[key],small=W.clientWidth<=760
 const avail=small?.60:.78,wh=key==='whole'?.813:small?.84:.679
 const height=h/Math.min(avail,wh*camera.aspect)
 const dist=height/(2*Math.tan(camera.fov*Math.PI/360))
 const target=V(...p)
 if(small)target.y-=.022*height
 control.reset()
 control.target.copy(target)
 camera.position.copy(target).addScaledVector(V(...d).normalize(),dist)
 control.update(0)
 $('isolateBox').style.visibility=key==='whole'?'hidden':'visible'
 for(const b of areaButtons)b.setAttribute('aria-pressed',String(b.dataset.go===key))
 update()
}
function material(k){
 const [tint,metal,roughness]=colors[k],gem=k==='gem'
 const m=new T.MeshPhysicalMaterial({vertexColors:true,side:T.DoubleSide,metalness:metal,roughness,
  clearcoat:gem?.46:.262,clearcoatRoughness:.11,emissive:new T.Color('#'+tint),emissiveIntensity:gem?.09:.047,
  sheen:k==='petal'?.24:0,envMapIntensity:gem?1.04:.89})
 if(gem)m.onBeforeCompile=shader=>{
   shader.uniforms.cutTex={value:facet}
   shader.vertexShader='attribute vec4 axisX,axisY;varying vec3 eyeX,eyeY,objectUVW;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    eyeX=normalMatrix*axisX.xyz;eyeY=normalMatrix*axisY.xyz;objectUVW=vec3(uv,axisX.w);`)
   shader.fragmentShader='uniform sampler2D cutTex;varying vec3 eyeX,eyeY,objectUVW;\n'+shader.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    vec3 U=normalize(eyeX),B=normalize(eyeY),D=normalize(cross(U,B));vec4 sampleQ=texture2D(cutTex,objectUVW.xy);
    vec3 flatQ=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition)));
    vec3 local=sampleQ.rgb*2.-1.;
    vec3 facetN=normalize(U*local.x+B*local.y+D*local.z*sign(dot(D,flatQ)));
    if(dot(flatQ,vViewPosition)<0.)flatQ=-flatQ;
    if(dot(facetN,vViewPosition)<0.)facetN=flatQ;
    normal=normalize(mix(flatQ,facetN,smoothstep(.0,.13,sampleQ.a)*.88));
    float rimQ=pow(1.-abs(dot(normalize(vViewPosition),normal)),3.);
    diffuseColor.rgb+=vec3(.061,.248,.205)*rimQ;`)
 }
 if(k==='petal'){
  m.iridescence=.28;m.iridescenceIOR=1.39;m.clearcoat=.42
  m.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec2 petalUV;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npetalUV=uv;')
   shader.fragmentShader='varying vec2 petalUV;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
     float x=petalUV.x*2.-1.,t=petalUV.y;
     float gap=min((1.-abs(x))*pow(max(.001,sin(t*3.141593)),.65),min(t*3.4,(1.-t)*2.9));
     float lip=1.-smoothstep(.004,.012+min(.11,fwidth(gap)),gap);
     float line=abs(sin(x*(.748+.274*t)*12.566));
     float threads=(1.-smoothstep(.01,.133+min(.3,fwidth(line)),line))*(1.-smoothstep(.04,.183,fwidth(x)));
     diffuseColor.rgb+=vec3(.146,.115,.046)*threads*sin(3.14159*t);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.99,.552,.097),lip*.91);`)
  }
 }
 if(k==='fruit')m.onBeforeCompile=shader=>{
  shader.vertexShader='attribute vec4 axisX;varying vec3 vaseUV;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
     vaseUV=vec3(axisX.x,uv.y,axisX.z);`)
  shader.fragmentShader='varying vec3 vaseUV;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   float v=vaseUV.y;
   float curve=abs(sin(atan(vaseUV.x,vaseUV.z)*4.+.32*sin((v-.069)*10.)));
   float trim=1.-smoothstep(.006,.011,min(abs(v-.065),min(abs(v-.346),abs(v-.395))));
   float fillet=(1.-smoothstep(.05,.16,curve))*step(.069,v)*step(v,.346);
   diffuseColor.rgb=mix(vec3(.78,.075,.025),vec3(.975,.53,.066),max(max(trim,fillet),1.-smoothstep(.045,.067,v)));
   float cab=length(vec2(curve*.035,v-.148));
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.916,.837),max(smoothstep(.41,.423,v),1.-smoothstep(.009,.012,cab)));`)
 }
 return m
}
const clay=new T.MeshStandardMaterial({color:0xe6ddcd,roughness:.59,metalness:.015,side:T.DoubleSide})
const flat=new T.MeshStandardMaterial({color:0x0c3946,roughness:.48,metalness:.09,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1})
const lineMat=new T.LineBasicMaterial({color:0xf9d799,transparent:true,opacity:.912,depthWrite:false,toneMapped:false})
async function model(id){
 if(models.has(id))return await models.get(id)
 const loading=(async()=>{
  const entry=payload[id],raw=await bytes(entry.data)
  const arr=Object.fromEntries(Object.entries(entry.meta.attr).map(([name,[C,m,n,offset,len]])=>[name,new window[C](raw,offset,len)]))
  const a=arr.quads,result={root:new T.Group(),objects:{},count:0}
  for(const [k,{off,n,first,count}]of Object.entries(entry.meta.groups)){
   const g=new T.BufferGeometry(),l=new T.BufferGeometry(),index=[],lines=[],edges=new Set()
   function read(name,type=name){
    const [,dim,norm]=entry.meta.attr[name]
    g.setAttribute(type,new T.BufferAttribute(arr[name].subarray(off*dim,(off+n)*dim),dim,norm))
   }
   read('position');read('normal');read('uv')
   if(k==='gem'||k==='fruit'){read('gemAxisX','axisX');read('gemAxisY','axisY')}
   const col=new T.Color(),rgb=new Float32Array(n*3)
   for(let i=0;i<n;i++){
    col.set('#'+colors[k][0])
    const j=off+i
    if(k==='stem'){
      const q=T.MathUtils.smoothstep(arr.organ404[j],.07,1.32),h=arr.uv[j*2]
      col.setRGB(.35+.57*q,.694-.29*q,.63-.56*q).multiplyScalar(.91+.084*h)
    }
    if(k==='gem'){
      const accent=arr.gemAxisY[j*4+3]/32767
      col.setRGB(.006+accent*.012,.061+.289*accent,.454+.522*accent)
    }
    if(k==='fruit'){
     const h=arr.uv[j*2+1]
     if(h<.077||Math.abs(h-.344)<.008||Math.abs(h-.4)<.007)col.set(0xf6bc5c)
     if(h>.417)col.set(0xffebc0)
    }
    if(k==='petal'){
      const t=arr.uv[j*2+1],inner=arr.gemAxisY[j*4+3]/32767
      col.setRGB(.61+.45*t,.047+.74*t*t,.133+.235*t+.445*t*t-.192*inner*t)
    }
    col.toArray(rgb,i*3)
   }
   g.setAttribute('color',new T.BufferAttribute(rgb,3))
   for(let q=first;q<first+count;q++){
     const i=q*4
     const A=a[i]-off,B=a[i+1]-off,C=a[i+2]-off,D=a[i+3]-off
     index.push(A,B,C,A,C,D)
     for(let t=0;t<4;t++){
       const x=a[i+t]-off,y=a[i+((t+1)%4)]-off,h=Math.min(x,y)*n+Math.max(x,y)
       if(!edges.has(h)){edges.add(h);lines.push(x,y)}
     }
   }
   if(edges.size!==entry.meta.groups[k].stats.edges)throw Error('quad edges '+k)
   result.count+=count
   g.setIndex(index);l.setAttribute('position',g.attributes.position);l.setIndex(lines)
   const mat=material(k),surface=new T.Mesh(g,mat),wire=new T.LineSegments(l,lineMat)
   surface.name=k;wire.renderOrder=2
   result.objects[k]={surface,wire,mat,count,lineCount:edges.size}
   result.root.add(surface,wire)
  }
  if(result.count!==entry.meta.quads)throw Error('quad count')
  return result
 })()
 models.set(id,loading);return await loading
}
function update(){
 if(!visible)return
 let count=0
 const names=groupings[active],isolate=active!=='whole'&&$('isolate').checked
 for(const [k,x]of Object.entries(visible.objects)){
   const on=!isolate||names.includes(k)
   x.surface.visible=on;x.wire.visible=on&&kind==='wire'
   x.surface.material=kind==='wire'?flat:kind==='clay'?clay:x.mat
   if(on)count+=x.count
 }
 for(const b of modeButtons)b.setAttribute('aria-pressed',String(b.dataset.style===kind))
 $('count').textContent=count.toLocaleString('en-US')
 $('kind').textContent=(isolate?presets[active][3]:'整樹')+'四邊形'
 $('extra').textContent=({ctrl:'原始布線',near:'近景精修',high:'整樹細分'})[tier]+'　·　三角形 0　其他面 0'
 ground.visible=active==='whole'||active==='stem';request()
}
const choice=()=>$('near').checked?'near':$('sub').checked?'high':'ctrl'
async function change(event){
 if(event?.target.checked)$(event.target.id==='sub'?'near':'sub').checked=false
 const key=choice()
 $('wait').hidden=false
 const obj=await model(key)
 if(key!==choice())return
 if(visible)scene.remove(visible.root)
 visible=obj;tier=key;scene.add(obj.root);$('wait').hidden=true
 update()
}
async function boot(){
 studio()
 const a=await bytes(payload.atlas)
 facet=new T.DataTexture(new Uint8Array(a),512,512,T.RGBAFormat)
 facet.magFilter=T.LinearFilter;facet.minFilter=T.LinearMipmapLinearFilter;facet.generateMipmaps=true;facet.needsUpdate=true
 for(const b of areaButtons)b.onclick=()=>focus(b.dataset.go)
 for(const b of modeButtons)b.onclick=()=>{kind=b.dataset.style;update()}
 $('isolate').oninput=update;$('sub').oninput=change;$('near').oninput=change
 $('spin').onclick=()=>spin(!control.autoRotate)
 $('home').onclick=()=>{spin(false);focus(active)}
 $('note').onclick=()=>$('info').showModal()
 $('dismiss').onclick=()=>$('info').close()
 $('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():$('app').requestFullscreen()
 document.addEventListener('fullscreenchange',()=>{$('full').textContent=document.fullscreenElement?'退出':'全螢幕'})
 if(!document.fullscreenEnabled)$('full').hidden=true
 resize();await change();focus(active)
 $('app').dataset.ready='yes'
}
boot().catch(e=>{console.error(e);$('wait').hidden=false;$('wait').textContent='無法啟動模型檢視，請用支援 WebGL 2 的瀏覽器開啟。'})
