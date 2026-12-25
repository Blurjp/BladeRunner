varying vec2 uv0;
uniform sampler2D beauty,zbuf;
uniform float clock,plane,power,focal17,look17;
uniform vec2 texel,clip17;
float dist(vec2 uv){
 return clip17.x*clip17.y/(clip17.y-texture2D(zbuf,uv).r*(clip17.y-clip17.x));
}
// Pair samples across the tangent plane. A slant cancels out. A recess darkens.
float horizon17(float d, float other, float r){
 float delta=d-other;
 return clamp(delta/r,-1.,1.)*(1.-smoothstep(r,r*3.,abs(delta)));
}
float contact17(vec2 uv,float d){
 if(d>82.)return 1.;
 float sum=0.,scale=clamp(focal17*.18/d,texel.y*2.,.032);
 for(int j=0;j<5;j++){
  float a=float(j)*2.4;
  float k=.29+.17*float(j);
  vec2 u=vec2(cos(a)*texel.x/texel.y,sin(a))*scale*k;
  float r=max(.027,scale*k*d/focal17);
  float h=horizon17(d,dist(uv-u),r)+horizon17(d,dist(uv+u),r);
  sum+=max(0.,h-.042);
 }
 return 1.-min(.58,sum*.148)*(1.-smoothstep(28.,82.,d));
}
void main(){
 vec2 uv=uv0;
 float d=dist(uv);
 float defocus=smoothstep(.28,2.9,abs(d-plane))*power;
 vec3 light=texture2D(beauty,uv).rgb;
 vec3 sum=light,halo=vec3(0.),streak=vec3(0.);float w=1.;
 for(int i=0;i<12;i++){
  float t=float(i)+.5;
  vec2 ring=vec2(cos(2.4*t),sin(2.4*t))*sqrt(t/12.);
  vec2 q=uv+ring*texel*(.41+defocus*8.);
  vec3 px=texture2D(beauty,q).rgb;
  float a=(1.+min(3.,dot(px,vec3(.3,.6,.1)))*defocus)*(1.-.98*smoothstep(.19,.55,d-dist(q)));
  sum+=px*a;w+=a;
  vec3 cloud=texture2D(beauty,uv+ring*texel*vec2(21.,10.)).rgb;
  halo+=max(cloud-.42,vec3(0.))/(1.+cloud*.18);
  vec3 flare=texture2D(beauty,uv+texel*vec2((t-6.)*3.25,0.)).rgb;
  streak+=clamp(flare-.94,0.,2.)*(1.-abs(t-6.)/6.);
 }
 vec3 col=(sum/w)*contact17(uv,d)+halo*.025+streak*vec3(.008,.014,.019);
 float grey=dot(col,vec3(.2126,.7152,.0722));
 vec2 lens=(uv-.5)*vec2(1.11,.97);
 float vig=smoothstep(.05,.52,dot(lens,lens));
 col*=mix(vec3(.91,.99,1.055),vec3(1.06,1.016,.972),smoothstep(.068,.52,grey));
 col*=mix(1.05,.88,look17)*(1.-.24*vig);
 // Filmic highlight shoulder with a softer toe for night scenes.
 col=col*(1.19+.94*col)/(.94+1.37*col+.885*col*col);
 col=mix(col,vec3(dot(col,vec3(.22,.69,.09))),.045);
 col+=vec3(.00068,.0022,.0036);
 float grain=fract(52.982*fract(dot(gl_FragCoord.xy+floor(clock*24.),vec2(.06711056,.00583715))))-.5;
 col+=grain*(.0022+min(col,vec3(.3))*.021);
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
}
