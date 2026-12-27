import * as T from 'three'

// Local slope, not colour: the street lights and sky provide every
// reflection. RG is a field of standing beads, BA the moving rivulets.
// One repeat spans roughly 60 cm. Mips filter out unresolved highlights.
const size=512
let field
function makeField(){
 const pixels=new Uint8Array(size*size*4).fill(128)
 let seed=68947
 const random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
 const write=(x,y,k,dx,dy)=>{
  const a=(((y&511)*size+(x&511))*4)+k
  pixels[a]=128+Math.round(124*dx)
  pixels[a+1]=128+Math.round(124*dy)
 }
 function drop(x,y,r,stretch,k){
  const h=r*stretch
  for(let j=Math.floor(y-h);j<=y+h;j++)for(let i=Math.floor(x-r);i<=x+r;i++){
   const u=(i-x)/r,v=(j-y)/h,d=u*u+v*v
   if(d>=1)continue
   const gain=Math.min(1,(1-d)*5)*(.64+.36*d)
   write(i,j,k,u*gain,v*gain)
  }
 }
 for(let n=0;n<2080;n++){
  const r=.68+3.82*random()**4
  drop(random()*size,random()*size,r,.89+.4*random(),0)
 }
 for(let n=0;n<38;n++){
  const x=random()*size,y=random()*size,length=18+113*random()**1.7
  const drift=12*random()-6,r=1.8+2.43*random()
  // Thin, meandering trail above the heavy leading drop.
  for(let j=Math.ceil(y);j<y+length;j++){
   const t=(j-y)/length,w=(.54+.43*Math.cos(4*t))*r
   const cx=x+drift*t+.8*Math.sin(7*t)+.34*Math.sin(21*t)
   for(let i=Math.floor(cx-w);i<=cx+w;i++){
    const u=(i-cx)/w
    if(Math.abs(u)<1)write(i,j,2,.68*u*(1-u*u)*(1-t),0)
   }
  }
  drop(x,y,r,1.65,2)
 }
 return pixels
}

const varying=`
 varying vec3 beadPosition68;
 varying vec3 beadAxisX68;
 varying vec3 beadAxisY68;
`
const setup=`
 beadPosition68=position;
 beadAxisX68=normalize(modelViewMatrix[0].xyz);
 beadAxisY68=normalize(modelViewMatrix[1].xyz);
`
const surface=`
 uniform sampler2D relief68;
 uniform vec3 weather68;
`
// Project in object space. Using the car's axes in view space keeps the
// highlights coherent as it turns or appears in a pavement reflection.
const relief=`
 if(weather68.x>0.0){
  vec3 side68=cross(beadAxisX68,beadAxisY68);
  mat3 frame68=mat3(beadAxisX68,beadAxisY68,side68);
  vec3 n68=normal*frame68;
  vec3 w68=n68*n68;
  w68*=w68;
  w68/=max(.001,w68.x+w68.y+w68.z);
  vec3 p68=beadPosition68*1.67;
  vec2 xy68=texture2D(relief68,p68.xy+0.19*p68.z,-.31).rg;
  vec2 zy68=texture2D(relief68,p68.zy-0.13*p68.x,-.31).rg;
  vec2 xz68=texture2D(relief68,p68.xz+0.17*p68.y,-.31).rg;
  vec2 down68=vec2(p68.x+.72*p68.z,p68.y+weather68.y);
  vec2 run68=texture2D(relief68,down68).ba;
  const vec2 flat68=vec2(128.0/255.0);
  vec3 slope68=w68.z*vec3(xy68-flat68,0.0)
              +w68.x*vec3(0.0,zy68-flat68).xzy
              +w68.y*vec3(xz68-flat68,0.0).xzy;
  run68-=flat68;
  vec3 flow68=(1.0-w68.y)*vec3(run68.x,run68.y,.72*run68.x);
  float wet68=weather68.x;
  float pane68=GLASS68;
  slope68=2.0*(slope68*(1.0-weather68.z*.42)+flow68*mix(.45,.99,pane68));
  vec3 tangent68=frame68*(slope68-n68*dot(slope68,n68));
  float edge68=min(1.0,length(tangent68)*2.5);
  roughnessFactor*=1.0-wet68*(.115+.11*edge68);
  diffuseColor.rgb*=1.0-wet68*(.022+.096*edge68);
  #ifdef USE_CLEARCOAT
   clearcoatNormal=normalize(clearcoatNormal+wet68*.81*tangent68);
   normal=normalize(normal+wet68*.24*tangent68);
  #else
   normal=normalize(normal+wet68*mix(.43,.83,pane68)*tangent68);
  #endif
 }
`
const coat=`
 #ifdef USE_CLEARCOAT
  material.clearcoatRoughness*=1.0-.17*weather68.x;
 #endif
`

const active=new WeakMap()
export function rainFinish68(root){
 if(active.has(root))return active.get(root)
 const parts=new Map()
 root.traverse(o=>{
  if(!o.isMesh||!o.material?.isMeshStandardMaterial)return
  const m=o.material
  if(['Ceramic clearcoat','Ceramic lacquer','Smoked electroglass'].includes(m.name)){
   parts.set(m,m.name==='Smoked electroglass')
  }else if(o.name==='Shell'||o.name==='Solar glass'){
   // Freight bodies share stock materials with traffic. Leave the pool
   // untouched and release the two local copies when the chassis clears.
   const local=o.material=m.clone()
   parts.set(local,o.name==='Solar glass')
   function detach(){
    o.removeEventListener('removed',detach)
    o.material=m
    local.dispose()
   }
   o.addEventListener('removed',detach)
  }
 })
 if(!parts.size)return ()=>{}
 field??=makeField()
 const atlas=new T.DataTexture(field,size,size)
 atlas.wrapS=atlas.wrapT=T.RepeatWrapping
 atlas.minFilter=T.LinearMipmapLinearFilter;atlas.magFilter=T.LinearFilter
 atlas.generateMipmaps=true;atlas.needsUpdate=true
 const weather=new T.Vector3()
 function release(){
  this.removeEventListener('dispose',release)
  parts.delete(this)
  if(!parts.size){atlas.dispose();active.delete(root)}
 }
 for(const [m,pane] of parts){
  const previous=m.onBeforeCompile,key=m.customProgramCacheKey()
  m.customProgramCacheKey=()=>key+(pane?'|rain68-pane':'|rain68-enamel')
  m.onBeforeCompile=function(shader,renderer){
   previous.call(this,shader,renderer)
   shader.uniforms.relief68={value:atlas}
   shader.uniforms.weather68={value:weather}
   const begin='#include <begin_vertex>',lights='#include <lights_physical_fragment>'
   shader.vertexShader=varying+shader.vertexShader.replace(begin,begin+setup)
   shader.fragmentShader=varying+surface+shader.fragmentShader.replace(lights,
    relief.replace('GLASS68',pane?'1.0':'0.0')+lights+coat)
  }
  m.addEventListener('dispose',release)
  m.needsUpdate=true
 }
 let last
 function update(t,sky,speed){
  const dt=Number.isFinite(t)&&Number.isFinite(last)?Math.min(.25,Math.max(0,t-last)):0
  last=t
  const rush=Number.isFinite(speed)?Math.min(1,Math.abs(speed)/34):0
  const wet=sky===0?1:sky===1?.21:0
  weather.set(wet,(weather.y+dt*wet*(.038+.064*rush))%1,rush)
 }
 active.set(root,update)
 return update
}
