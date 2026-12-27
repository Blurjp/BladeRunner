import * as T from 'three'
import {pads66,clearance66} from './flight66.mjs'

// Attach to the two vectoring nozzles. Their authored local +Z axis
// carries the jet with the pod and preserves the existing thrust animation.
export function mountWake66(scene,craft){
 const clock={value:0},power={value:0},rain={value:1},height={value:0}
 const plumes=[]
 const noise=`
  float h(vec2 p){
   vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
   q+=dot(q,q.yzx+33.33);
   return fract((q.x+q.y)*q.z);
  }
  float valueNoise(vec2 v){
   vec2 p=floor(v),u=fract(v);
   u=u*u*(3.-2.*u);
   return mix(mix(h(p),h(p+vec2(1,0)),u.x),mix(h(p+vec2(0,1)),h(p+1.),u.x),u.y);
  }`
 for(const sign of ['L','R']){
  const pod=craft.o.getObjectByName('Vector turbine '+sign)
  const jet=pod?.children.find(o=>o.isMesh&&o.material.transparent&&o.geometry.type==='CylinderGeometry')
  if(!jet)throw Error('Missing exhaust '+sign)
  // Fade the old cone into a translucent, turbulent sleeve with bright
  // streamlines and successive compression rings behind the compressor.
  const old=jet.material
  const shader=new T.ShaderMaterial({
   transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
   uniforms:{clock,power,seed:{value:sign==='L'?13:76}},
   vertexShader:`varying vec2 u;varying vec3 n;varying vec3 view;
    void main(){
     u=uv;n=normalMatrix*normal;
     vec4 p=modelViewMatrix*vec4(position,1.);
     view=-p.xyz;gl_Position=projectionMatrix*p;
    }`,
   fragmentShader:`varying vec2 u;varying vec3 n;varying vec3 view;
    uniform float clock,power,seed;
    `+noise+`
    void main(){
     float y=u.y,spin=u.x*6.283185;
     vec2 p=vec2(9.*sin(spin)+seed,12.*y-14.*clock+4.*cos(spin));
     float rough=valueNoise(p)*.57+valueNoise(p*2.14)*.43;
     float ray=pow(.5+.5*cos(14.*spin+rough*4.),3.);
     float ring=pow(.5+.5*cos(y*24.+rough*2.2),5.);
     float fall=pow(max(0.,1.-y),1.36)*smoothstep(-.16,.26,rough-y*.43);
     float edge=abs(dot(normalize(n),normalize(view)));
     vec3 hot=mix(vec3(.024,.21,1.),vec3(.49,1.23,1.6),1.-smoothstep(0.,.42,y));
     float beam=(.37+ray*.72+ring*.35)*(.28+.72*edge)*fall;
     gl_FragColor=vec4(hot,beam*power);
    }`
  })
  // Three's rotated cylinder has its narrow end at v=1.
  jet.material=shader;plumes.push({shader,jet,old})
 }
 const wash=new T.Mesh(new T.PlaneGeometry(11.6,11.6),new T.ShaderMaterial({
  transparent:true,depthWrite:false,uniforms:{clock,power,rain,height},
  vertexShader:`varying vec2 p;void main(){
   p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`,
  fragmentShader:`varying vec2 p;
   uniform float clock,power,rain,height;
   `+noise+`
   void main(){
    vec2 q=vec2(abs(p.x)-1.72,p.y+2.65);
    float r=length(q);
    float ao=exp(-dot(p*vec2(.59,.35),p*vec2(.59,.35))*.92);
    float wet=valueNoise(p*8.8)+.5*valueNoise(p*17.);
    float eddy=valueNoise(vec2(r*2.7-clock*6.,q.x+q.y*2.7));
    float crest=pow(.5+.5*cos(r*28.-clock*52.+eddy*9.),7.);
    float water=rain*power*exp(-r*.69)*(.14+crest)*(.2+wet)*eddy;
    float light=exp(-r*r*1.38)*power*(.18+wet*.74)+water;
    float alpha=(.57*ao+light)*(1.-smoothstep(1.,11.,height))*(1.-smoothstep(4.8,5.8,length(p)));
    gl_FragColor=vec4(vec3(.001,.005,.012)+vec3(.05,.52,.78)*light,min(.8,alpha));
   }`
 }))
 wash.name='Twin jet wash';wash.rotation.x=-Math.PI/2;scene.add(wash)
 function update(t,f,sky,thrust){
  clock.value=t;power.value=thrust;rain.value=sky===0?1:0
  const c=clearance66(f),p=pads66[c.key]
  wash.visible=c.height>=-.05&&c.height<11&&c.distance<3
  if(!wash.visible)return
  height.value=c.height+Math.max(c.distance-1,0)*4
  wash.position.set(f.x,p.y+.012,f.z);wash.rotation.order='YXZ';wash.rotation.y=-f.a
 }
 function dispose(){
  for(const {jet,shader,old} of plumes){jet.material=old;shader.dispose()}
  wash.removeFromParent();wash.geometry.dispose();wash.material.dispose()
 }
 return {update,dispose}
}
