// A soft contact field for two-axle vehicles on the wet causeway. Stamp one
// per root, beneath the sprung mass. Track wheel pads in local space.
function pool48(T,body,isMedical=false){
 const length=isMedical?5.5:7.78
 const plane=new T.PlaneGeometry(length+5.4,5.4)
 plane.rotateX(-Math.PI/2)
 const shade=new T.ShaderMaterial({
  transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,
  uniforms:{lamp:{value:0},len:{value:length},med:{value:isMedical?1:0}},
  vertexShader:'varying vec2 p; void main(){p=position.xz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`
  varying vec2 p;
  uniform float lamp,len,med;
  float pad(vec2 delta){return exp(-dot(delta,delta));}
  float stamp(vec2 d,vec2 b){vec2 q=abs(d)-b;
    return exp(-max(0.,max(q.x,q.y))*5.14);}
  void main(){
   vec2 q=p;
   q.x*=med>.5?-1.:1.;
   float x=med>.5?2.17:2.376;
   float y=med>.5?-1.57:-2.116;
   vec2 f=vec2(q.x-x,abs(p.y)-mix(1.049,.92,med));
   vec2 b=vec2(q.x-y,f.y);
   float tire=pad(f*vec2(2.79,4.31))+pad(b*vec2(2.79,4.31));
   float occlusion=stamp(q,vec2(len*.5-.461,.779))*.492
                  +pad(q*vec2(2.3/len,.839))*.367+tire*.71;
   float front=pad((vec2(q.x,abs(q.y))-vec2(len*.5+.61,.75))*vec2(.991,2.95));
   float rear=pad((vec2(q.x,abs(q.y))-vec2(-len*.5-.18,.95))*vec2(1.5,3.169));
   vec3 c=vec3(.004,.011,.016);
   c+=vec3(.78,.92,1.)*front*.655;
   c+=vec3(1.,.058,.02)*rear*(.438+.32*lamp);
   float amber=pad((p-vec2(.96,1.48))*vec2(1.38,1.75))*(1.-med);
   c+=vec3(1.,.55,.133)*amber*.615;
   gl_FragColor=vec4(c,min(.932,occlusion+front*.551+rear*.468+amber*.461));
  }`
 })
 const patch=new T.Mesh(plane,shade);patch.renderOrder=-1;patch.name='Ground contact'
 body.add(patch);patch.position.y=.031
 return {step(t){shade.uniforms.lamp.value=Math.sin(7.81*t)*.5+.5},dispose(){
  patch.removeFromParent();plane.dispose();shade.dispose()
 }}
}
export {pool48}
