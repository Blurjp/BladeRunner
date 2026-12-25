import panels13 from './panels13.json'
var pictures13
async function preload13(){
 pictures13={}
 await Promise.all(Object.entries(panels13).map(async ([n,data])=>{
  let im=new Image();im.src='data:image/jpeg;base64,'+data;await im.decode();pictures13[n]=im
 }))
}
function wrap13(n){
 let tex=new T.Texture(pictures13[n]);tex.colorSpace=T.SRGBColorSpace
 tex.anisotropy=1;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.needsUpdate=true;return tex
}
function garment13(o){
 const m=o.material
 let weave=wrap13(10)
 m.onBeforeCompile=s=>{
  s.uniforms.weave13={value:weave}
  s.vertexShader='varying vec3 rest13;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n rest13=position;')
  s.fragmentShader='varying vec3 rest13;uniform sampler2D weave13;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
  float layer=smoothstep(.70,.86,rest13.y)*(1.-smoothstep(1.37,1.46,rest13.y))*(1.-smoothstep(.20,.28,abs(rest13.x)));
  float yarn=texture2D(weave13,(rest13.xy+vec2(rest13.z*.45,0.))*2.2).r;
  diffuseColor.rgb*=mix(1.,.94+min(.25,2.0*yarn),layer);`)
 }
}
function windows13(t,j,z,n){
 let map=(t.panes13??={})[z]??=own12(t,wrap13([16,18,17][j]))
 map.repeat.set(.18,.36)
 map.offset.set(0,.31)
 let mat=new T.MeshBasicMaterial({map,side:T.DoubleSide,color:0xeeeeee})
 return mat
}
function relief13(root){
 root.traverse(o=>{
  if(!o.isMesh||!o.material.map)return
  let m=o.material
  m.map.anisotropy=2;m.bumpMap=m.map
  m.bumpScale=m.name.match(/paint|wine/)?.00095:m.name.match(/graphite|deck/)?.009:.0035
  if(m.name.match(/paint|wine/)){m.roughness=.225;m.metalness=.66}
  m.needsUpdate=true
 })
}
function detail13(t){
 t.focus13=((t.focus13||0)+1)%3
 t.range=1;t.az=t.focus13===2?-.88:.82;t.el=t.focus13===1?.13:.22
 ui11()
}
function lens13(t,c){
 if(!t.focus13)return
 let k=t.focus13-1
 let views=[
  [[1.48,.41,.94,1.86],[-2.24,.61,.36,2.08]],
  [[2.2,.41,.94,1.86],[-3.1,.64,.39,2.36]],
  [[9.85,1.41,.94,4.6],[-6.74,.94,1.98,4.88]],
  [[10.41,1.79,.62,5.6],[-13.49,1.24,1.41,5.22]],
  [[-1.86,.14,4.48,4.42],[-12.36,3.4,.27,8.5]]]
 let [x,y,z,d]=views[t.i][k];d*=t.range
 let base=vec12(x,y+t.y,z)
 c.position.copy(base).add(vec12(Math.cos(t.el)*Math.sin(t.az),Math.sin(t.el),Math.cos(t.el)*Math.cos(t.az)).multiplyScalar(d))
 c.lookAt(base)
}
