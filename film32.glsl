// View-space contact shading, halation and lens focus. Linear input.
uniform float focus32, grade32;
float depthM32(vec2 uv){
 return .083*2000./max(.083,2000.-texture2D(depth28,uv).r*(2000.-.083));
}
vec3 optics32(vec3 base,vec2 uv,vec3 halo,vec3 wideGlow){
 float d=depthM32(uv);
 if(d<35.){
  float occ=0.;
  vec2 rad=px*clamp(16./max(d,.5),2.,9.);
  for(int k=0;k<4;k++){
   float a=1.570796*float(k)+.55;
   float delta=d-depthM32(uv+vec2(cos(a),sin(a))*rad);
   occ+=smoothstep(.038,.17,delta)*(1.-smoothstep(.24,.78,delta));
  }
  base*=1.-.071*occ;
 }
 if(focus32>0.){
  float defocus=clamp(abs(d-focus32)/max(.05,d)-.08,0.,1.);
  vec3 acc=base;
  float coverage=1.;
  if(defocus>.05){
   for(int j=0;j<14;j++){
    float t=float(j)+.5;
    float theta=t*2.399963;
    vec2 disc=vec2(cos(theta),sin(theta)*1.2)*sqrt(t/14.);
    vec2 u=uv+disc*defocus*vec2(px.x/px.y,1.)*.007;
    float z=depthM32(u);
    float w=smoothstep(-.155,.04,z-d)+.002;
    vec3 sample32=texture2D(img,u).rgb;
    w*=1.+.15*min(3.,max(sample32.r,sample32.b));
    acc+=w*sample32;coverage+=w;
   }
   base=acc/coverage;
  }
 }
 vec3 fringe=halo*vec3(.33,.287,.265)+wideGlow*vec3(.193,.205,.23);
 vec3 flare=vec3(.0);
 if(storm>0.){
  vec2 v=vec2(.017,.04);
  for(int j=0;j<4;j++){
   vec2 step32=(1.+float(j))*.21*v;
   flare+=texture2D(bloom,uv+step32).rgb+texture2D(bloom,uv-step32).rgb;
  }
 }
 return base+fringe+.012*flare*storm;
}
vec3 print32(vec3 c){
 float l=dot(c,vec3(.26,.67,.07));
 vec3 shadows=vec3(.849,1.005,1.125);
 vec3 key=mix(vec3(1.06,1.,.941),vec3(1.092,.998,.91),warm);
 vec3 grade=mix(shadows,key,smoothstep(.009,.46,l));
 c*=mix(grade,vec3(1.),.19*grade32);
 return mix(c,vec3(l),.12*smoothstep(1.,6.,l));
}
