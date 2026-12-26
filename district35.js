// Shipyard residential decks. Fit extensions on the existing side wings
// so neither street-level routes nor the curbside entrances get sealed.
function bays35(p){
 if(p.id>=0||atPier33(p))return []
 if(p.bays35)return p.bays35
 const out=p.bays35=[]
 const {a,b}=p
 for(const side of [-1,1]){
  const rng=i=>seed28(a,b,1050+i*13+side)
  if(rng(0)<.19)continue
  const X=27*side,Z=-12,W=4.25+rng(6)*2.54,D=6.22+rng(7)*3
  const podium=11+seed28(a,b,67+side)*Math.min(41,p.height*.35)
  const y0=podium+5+seed28(a,b,74+side)*Math.min(60,p.height*.45)
  let h=Math.floor(53+206*rng(2)**2+62*rng(3)+48*Math.pow(rng(10),6))
  // V33 Petrel release and avoidance legs can pass inside the corner lots.
  const flank=[0,1,-4,-5].includes(a)&&b>=-3&&b<=2
  const run=[-3,-2,1,2].includes(b)&&a>=-5&&a<=1
  if(flank||run)h=Math.min(h,64+Math.floor(rng(3)*17))
  if(h<y0+12)continue
  const type=Math.floor(rng(4)*5),cut=(h-y0)*(.52+.32*rng(8))
  out.push([X,Z,W+.36,D+.36,y0+cut,y0])
  out.push([X+side*.58,Z-.87,W-.74,D-1,h,y0+cut])
  if(type===1||type===4)out.push([X+.57*side,Z-1,1.6,2.8,h+6.5,h])
 }
 return out
}
function insert35(p,dist,ctx){
 const {a,b,x,z}=p,deck=bays35(p)
 const {panel,face,gray,lit,neon}=ctx,close=dist<4
 for(let j=0;j<deck.length;j++){
  const [dx,dz,w,d,hi,lo]=deck[j]
  const side=Math.sign(dx),X=x+dx,Z=z+dz,h=hi-lo,H=(hi+lo)*.5
  const k=seed28(a,b,123+side),style=Math.floor(6*k)
  const plum=[0xcac0b6,0x7aa3b3,0x8a838a,0x858e9b,0xbba694,0x96b2ae][style]
  const hue=[0xfd593b,0x8bfaff,0xffac64,0xff622a,0xffd695,0xacfff0][style]
  const trim=0x17242e,halo=dist<5.5?neon:lit
  if(w<2){
   gray(X,H,Z,w*2,h,d*2,0x334553)
   halo(X,hi-.19,Z,w*2+.06,.28,d*2+.06,0xff4b2b)
   continue
  }
  panel(face((style+j*3)%6),X,H,Z,w*2-.53,h,d*2-.53,plum)
  gray(X,hi-.45,Z,w*2,.88,d*2,trim)
  if(dist>6.15)continue
  if(k>.26)halo(X,hi-.96,Z,w*2-.04,.18,d*2-.04,hue)
  // Elevator spines, louvres and rainscreens, with separate cable trays.
  gray(X+side*(w-.28),H,Z+1.61,.46,h-.16,1.52,0x304453)
  if(!close)continue
  const lead=X+side*(w-.02)
  gray(X,H,Z+d-.28,.64,h,.52,trim)
  for(let f=-1;f<=1;f+=2){
   gray(X+f*(w-.49),H,Z+d-.32,.75,h,.69,trim)
   gray(X+side*(w-.28),H,Z+f*(d-1.37),.43,h,1.35,0x2e383e)
  }
  if(k<.56)halo(lead,H+.08*h,Z+1.61,.09,h*.74,.24,hue)
  const floors=Math.max(1,Math.round(h/(k<.47?8:13)))
  for(let n=0;n<floors;n++){
   const Y=hi-2.06-h/floors*n
   gray(X,Y,Z,w*2,.35,d*2,trim)
   if(n%3===0)gray(X,Y-.7,Z,w*2-.08,.18,d*2-.1,0x66747e)
   if(n%4===1&&k>.52)halo(lead,Y+.34,Z-2,.115,.2,d*1.32,hue)
  }
 }
}

// Constant-space stream of air traffic. Generate stable lane IDs and continuous
// flow in world space. These are decorative distant services, outside the chase.
function streamLights35(r,root,unit,steel,neon){
 const n=260,glints=r.own(new T.InstancedMesh(unit,neon,5*n)),shapes=r.own(new T.InstancedMesh(unit,steel,3*n))
 root.add(glints,shapes)
 const matrix=new T.Matrix4(),tint=new T.Color()
 glints.frustumCulled=shapes.frustumCulled=false
 function fly(t,x,z){
  let count=0,total=0
  const cube=(mesh,X,Y,Z,W,H,D,C,gain=1)=>{
   const i=mesh===glints?count++:total++
   matrix.makeScale(W,H,D).setPosition(X,Y,Z)
   mesh.setMatrixAt(i,matrix)
   mesh.setColorAt(i,tint.setHex(C).multiplyScalar(gain))
  }
  const A=Math.floor(x/112),B=Math.floor(z/112)
  for(let i=0;i<n;i++){
   const across=i%2===0,s=Math.floor(i/2)%13-6,L=(across?B:A)+s
   const m=seed28(i,L,45),fast=m>.68,y=(across?166:62)+Math.floor(m*5)*(across?39:19)
   const dir=i%4<2?1:-1,v=(fast?47:26)+m*19
   const h=y+m*5,along=across?x:z
   const cross=(L+.5)*112+(across?1:-1)*dir*(3.5+m*6)
   const a=((seed28(i,L,0)*1570+v*t*dir-along+785)%1570+1570)%1570-785+along
   const d=Math.hypot(along-a,cross-(across?z:x))
   if(d<78||d>830||Math.abs(h-112)<18&&d<160)continue
   const k=.53+seed28(i,L,53)*.85
   const place=(obj,u,j,q,w,H,D,C,m=1)=>cube(obj,across?a+q:cross+u,h+j,across?cross+u:a+q,across?D:w,H,across?w:D,C,m)
   place(shapes,0,0,0,3.2*k,.97*k,7.7*k,i%5===0?0x895237:0x22313d)
   place(shapes,0,.68*k,-.1,2.54*k,.72*k,4.17*k,0x102330)
   if(d<380)place(shapes,0,-.02,-1.3*dir,5.1*k,.32,2.2*k,0x233b46)
   const bright=.8+1.5*Math.min(1,d/320)
   for(let side of [-1,1]){
    place(glints,1.22*k*side,.06,3.85*k*dir,.62*k,.21,.24,0xa5f4ff,bright)
    place(glints,1.06*k*side,.03,-3.89*k*dir,.91*k,.29,.39,i%4?0xff5423:0xd299ff,bright)
   }
   if(fast)place(glints,0,.02,-(3.86*k+1.58)*dir,.23,.12,3.16,0xff451e,.63)
  }
  glints.count=count;shapes.count=total
  for(const o of [shapes,glints]){o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true}
 }
 return fly
}

// Window interiors are evaluated at a second depth. A sidelong flyby reveals
// the lit return wall, partially drawn blinds and a darker window jamb.
function glazing35(sh,u){
 sh.uniforms.rain35=u.rain;sh.uniforms.star35=u.star;sh.uniforms.sun35=u.solar
 const shared='varying vec3 world35,n35; varying vec2 unit35;\n'
 sh.vertexShader=shared+sh.vertexShader.replace('#include <project_vertex>',[
  'world35=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;',
  'n35=normal;',
  'unit35=uv*max(vec2(1.),floor(vec2(abs(normal.x)>.5?range.z:range.x,range.y)/vec2(2.68,3.36)+.5));',
  '#include <project_vertex>'
 ].join('\n'))
 sh.fragmentShader=shared+'uniform float rain35; uniform vec3 star35,sun35;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',[
  'vec2 pix35=fract(unit35);',
  'float band35=max(fwidth(unit35.x),fwidth(unit35.y));',
  'vec3 eye35=normalize(cameraPosition-world35);',
  'float vis35=clamp(abs(dot(eye35,n35)),.22,1.);',
  'vec2 bias35=vec2(dot(eye35,vec3(n35.z,0.,-n35.x)),eye35.y)/vis35;',
  'vec2 back35=pix35-.19*bias35;',
  'vec2 wid35=abs(pix35-.5)+vec2(.019,.12);',
  'float aa35=clamp(band35*.46,.011,.2);',
  'float window35=(1.-smoothstep(.425-aa35,.425+aa35,max(wid35.x,wid35.y)))*(1.-abs(n35.y));',
  'vec2 id35=floor(unit35)+floor(world35.xz*abs(n35.xz))*vec2(1.5,4.7);',
  'vec3 r35=fract(vec3(id35.xyx)*vec3(.1031,.11369,.13787));',
  'r35+=dot(r35,r35.yzx+19.19);r35=fract((r35.xxy+r35.yzz)*r35.zyx);',
  'float recess35=1.-smoothstep(.444,.52,max(abs(back35.x-.5),abs(back35.y-.5)));',
  'float cover35=mix(.28,1.,smoothstep(.17,.22,pix35.y+.57*r35.b));',
  'float interior35=(.16+.71*recess35)*cover35*(.28+.99*back35.y);',
  'vec3 office35=mix(vec3(1.,.42,.16),vec3(.38,.73,1.),smoothstep(.54,.6,r35.z));',
  'float active35=smoothstep(.76,.87,r35.r)*(.13+rain35*.78);',
  'float cut35=(1.-smoothstep(.09,.64,band35))*(1.-abs(n35.y));',
  'vec3 dir35=reflect(-eye35,n35);',
  'float sky35=smoothstep(-.18,.57,dir35.y);',
  'vec3 reflected35=mix(vec3(.014,.029,.048),mix(vec3(.28,.19,.117),vec3(.046,.112,.167),rain35),sky35);',
  'reflected35+=1.7*(1.-rain35)*sun35*pow(max(dot(dir35,star35),0.),55.);',
  'vec3 room35=window35*(reflected35*(.15+pow(1.-vis35,2.)) + office35*active35*max(.0,interior35)*(.41+1.52*r35.y));',
  'outgoingLight=outgoingLight*mix(1.,.58+.22*window35,cut35)+cut35*room35;',
  'outgoingLight*=.64+.36*smoothstep(0.,49.,world35.y);',
  '#include <opaque_fragment>'
 ].join('\n'))
}
function asphalt35(sh){
 sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',[
  'vec2 lamp35=abs(lot-vec2(41.8,40.));',
  'float cone35=exp(-.017*dot(lamp35,lamp35));',
  'float canopy35=exp(-.016*dot(lot-vec2(21.,20.),lot-vec2(21.,20.)));',
  'outgoingLight+=(vec3(.42,.162,.044)*cone35+vec3(.04,.18,.247)*canopy35)*(.18+pool*.53+rain*.36);',
  'vec2 seam35=fract(walk28.xz*.22);',
  'float patch35=texture2D(road,walk28.zx*.028).b;',
  'float cavity35=smoothstep(.012,.14,patch35)*rain;',
  'float groove35=1.-smoothstep(.018,.028,min(seam35.x,seam35.y));',
  'outgoingLight*=1.-.21*groove35*(1.-slab);',
  'outgoingLight+=.22*cavity35*reflection*ref;',
  '#include <opaque_fragment>'].join('\n'))
}
// Camera-relative low fog with blue skylight and a backlit lower amber layer.
// Anchored world-space density avoids mist sliding as the pilot banks.
function mist35(){
 return [
 'uniform mat3 orient35;uniform float grade35;',
 'vec3 harbour35(vec3 c,vec2 uv,vec3 halo,vec3 veil){',
 'float z=depthM32(uv);',
 'if(air<.02||z<7.)return c;',
 'vec3 ray=orient35*vec3((uv*2.-1.)*frustum28,-1.);',
 'float far35=min(z,1100.);',
 'float density=0.;float l=0.;',
 'for(int j=0;j<5;j++){',
 'float t=(float(j)+.51)*.2;float h=altitude28+ray.y*far35*t;',
 'float fog=exp(-abs(h-54.)*.026);',
 'density+=fog;l+=exp(-abs(h-167.)*.047);}',
 'float wt=(1.-exp(-far35*.0027))*(density*.096+l*.041+.018);',
 'vec3 tungsten=vec3(.51,.212,.061);',
 'vec3 light=mix(mix(vec3(.34,.347,.344),vec3(.094,.221,.304),storm),tungsten,warm);',
 'float haze35=1.-smoothstep(780.,1660.,z);',
 'c=mix(c,light,clamp(wt*air*haze35,0.,.48));',
 'vec3 shadow35=mix(vec3(.78,.89,.98),vec3(.82,.94,1.04),storm);',
 'vec3 hi35=mix(vec3(1.08,1.,.91),vec3(1.04,.99,.98),storm);',
 'vec3 flare35=veil*vec3(.11,.125,.148)+halo*.022;',
 'float grey=dot(c,vec3(.24,.66,.10));',
 'vec3 shaded=c*mix(shadow35,hi35,smoothstep(.017,.63,grey));',
 'return mix(c,shaded+flare35,grade35*air);',
 '}'].join('\n')
}

function release35(item){
 item.dispose()
 if(item.isCanvasTexture&&item.image?.getContext)item.image.width=item.image.height=1
}
