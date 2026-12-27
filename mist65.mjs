import * as T from 'three'
import {dice64} from './wet64.mjs'

// Camera-facing steam plumes and low tyre spray in one additive draw.
export function makeMist65(){
 const seed=dice64(610072),g=new T.InstancedBufferGeometry(),tile=new T.PlaneGeometry()
 g.setAttribute('position',tile.getAttribute('position'))
 g.setAttribute('uv',tile.getAttribute('uv'));g.index=tile.index
 const n=224,field=new Uint8Array(256*256)
 for(let i=0;i<field.length;i++)field[i]=255*seed()
 const texture=new T.DataTexture(field,256,256,T.RedFormat)
 texture.wrapS=texture.wrapT=T.RepeatWrapping
 texture.magFilter=texture.minFilter=T.LinearFilter
 texture.needsUpdate=true
 function uniform(tag){
  const attr=new T.InstancedBufferAttribute(new Float32Array(n*4),4)
  attr.setUsage(T.DynamicDrawUsage);g.setAttribute(tag,attr)
  return attr
 }
 const center=uniform('plume'),light=uniform('tint')
 const material=new T.ShaderMaterial({
  transparent:true,depthWrite:false,uniforms:{wind:{value:0},field:{value:texture}},
  vertexShader:`
   attribute vec4 plume,tint; varying vec3 mist; varying vec2 v; varying float serial;
   void main(){
    vec4 p=modelViewMatrix*vec4(plume.xyz,1.);
    p.xy+=position.xy*vec2(plume.w,tint.w);
    mist=tint.xyz*smoothstep(.4,3.,-p.z)*(1.-smoothstep(22.,65.,-p.z));
    v=uv;serial=float(gl_InstanceID)*.881;
    gl_Position=projectionMatrix*p;
   }`,
  fragmentShader:`
   uniform float wind; uniform sampler2D field; varying vec3 mist; varying vec2 v; varying float serial;
   void main(){
    vec2 uv=v-.5;
    float r=dot(uv,uv)*4.;
    if(r>=1.)discard;
    vec2 q=(v+vec2(serial*.053,-wind*.51))*.024;
    float detail=texture2D(field,q+vec2(serial,.014*wind)).r;
    float billow=texture2D(field,vec2(q.x-detail*.006+serial,q.y+serial)).r;
    float a=(1.-r)*(1.-r)*(.15+.85*billow)*(.46+detail*.54);
    gl_FragColor=vec4(mist*a,1.);
   }`,blending:T.AdditiveBlending
 })
 const root=new T.Mesh(g,material)
 root.frustumCulled=false;root.name='Street / brake spray and relief steam'
 const vents=[]
 for(let i=-5;i<=6;i++){
  const side=i%2?1:-1
  vents.push([i*16.96+side*6.81,7.92*side,side,seed()*52])
 }
 function update(t,sky,body,cars){
  let k=0
  material.uniforms.wind.value=t
  function puff(x,y,z,width,height,r,g,b){
   if(k>=n)return
   center.setXYZW(k,x,y,z,width);light.setXYZW(k,r,g,b,height);k++
  }
  for(const [x,z,s,phase] of vents){
   if(Math.abs(body.x-x)>58)continue
   const pulse=.5+.5*Math.sin(t*.61+phase)
   const f=(sky===2?.016:.049)*(1+pulse)
   for(let j=0;j<7;j++){
    const a=(phase+t*.24+j/7)%1,w=a*(1-a)*4,swell=.38+1.74*a
    const l=w*f
    puff(x+.68*a+.24*Math.sin(j+phase+t*1.4),.09+a*(1.28+.43*pulse),z-a*.52*s,
     swell*1.51,swell,s===1?l:l*.37,l*.79,s===1?l*.54:l)
   }
  }
  if(sky===0)for(const c of cars){
   if(Math.abs(c.x-body.x)>43||Math.abs(c.v)<1.7)continue
   const p=Math.cos(c.a),q=Math.sin(c.a),f=Math.min(1,Math.abs(c.v)/16)
   const sign=Math.sign(c.v)
   for(const side of [-1,1])for(let j=0;j<6;j++){
    const u=(t*1.83+j/6+side*.045+1)%1
    const z=side*c.width*(.86+.56*u*f)
    const x=-sign*(c.half*.62+u*(1.35+f*3))
    const a=f*.087*(1-u*u),red=sign===1&&u<.54
    puff(c.x+p*x-q*z,.078+f*u*(.56-.29*u),c.z+q*x+p*z,1.12+u*2.3,.19+f*(.38+u*.52),
     a*(red?1.47:.51),a*(red?.54:.82),a*(red?.37:.99))
   }
  }
  g.instanceCount=k;root.visible=k>0;center.needsUpdate=light.needsUpdate=true
 }
 function dispose(){root.removeFromParent();tile.dispose();g.dispose();material.dispose();texture.dispose()}
 return {root,update,dispose}
}
