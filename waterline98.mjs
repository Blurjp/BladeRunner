// Spindle Sound. Walkable positions use the East Quay datum. The deck
// stays level with both lips while the sea, fenders, wakes and wind move.
import * as T from 'three'
import {staff97} from './stairs97.mjs'
export const origin97=[232,.155,10.34]
const stops=[968,984,1000,-4,4,1106,1123,1140]
const heights=[1.411,1.457,1.314,1.436,1.293,1.418,1.346,1.239]
const aboard=i=>i===3||i===4
const originZ=i=>aboard(i)?5.947:i<3?-1.68:-10.69
const valid=i=>Number.isInteger(i)&&i>=0&&i<8
const hullX=n=>Number.isFinite(n)?Math.min(1096,Math.max(1006,n)):1006
export function anchors97(i,launch){
 if(!valid(i))return null
 return [origin97[0]+stops[i]+(aboard(i)?hullX(launch):0),origin97[1]+heights[i],origin97[2]+originZ(i)]
}
export function views97(i,launch){
 if(!valid(i))return null
 const target=anchors97(i,launch),[x,,z]=target
 const eye=[x+[.065,-.032,.011,-.086,.041,.064,-.012,.108][i],
  origin97[1]+[1.574,1.624,1.532,1.602,1.586,1.585,1.495,1.589][i],
  z+(aboard(i)?-1:1)*[1.386,1.427,1.618,1.358,1.631,1.472,1.699,1.617][i]]
 const width=[1.066,1.107,1.593,1.166,1.761,1.243,1.763,1.583][i]
 return {target,eye,width,height:[.931,.962,1.088,.962,1.124,.941,1.131,1.214][i]}
}
export function wageView98(launch){
 const [x,,z]=anchors97(3,launch)
 // The helm is turned 180 degrees on the travelling deck.
 const target=[x+.364,origin97[1]+1.446,z-.165]
 return {target,eye:[target[0]-.009,target[1]+.019,target[2]-.59],width:.302,height:.374}
}
export function portraits97(i,launch){
 return [0,1,3,5].includes(i)?views97(i,launch):null
}
const PI=Math.PI,H=PI/2,tau=2*PI,B=[-1,1],{sin,cos}=Math
const ink=0x101822,iron=0x27353e,steel=0x5d747c,silver=0xb2bcbc,
 brass=0xba864b,gold=0xf3c26a,walnut=0x482822,honey=0x9b5736,oak=0x714332,
 sea=0x164c51,green=0x36635a,deep=0x10333d,mint=0x77988d,rust=0x993727,
 orange=0xc35b30,plaster=0xa19881,linen=0xd3c1a0,cream=0xf5dfb4,pearl=0xf5efd7,
 red=0xcd442a,blue=0x345b7b,cold=0xa0e3f5,warm=0xffca79
const clamp=x=>Math.max(0,Math.min(x,1))

const slugs={
 0:['0020240400'],1:['011014','0424'],2:['002022020424'],3:['00202404','0222'],
 5:['200002222404'],6:['200004242202'],7:['002004'],8:['0020240400','0222'],9:['2420000222'],
 4:['000222','2024'],A:['0401102124','0323'],B:['0004','0010211202','12231404'],
 C:['20000424'],D:['00041423211000'],E:['20000424','0222'],I:['0020','1014','0424'],
 P:['0400202202'],R:['0400202202','1224'],T:['0020','1014']
}

Object.assign(slugs,{
 F:['040020','0222'],G:['200004242212'],H:['0004','2024','0222'],
 L:['000424'],M:['0400122024'],N:['04002420'],O:['0020240400'],
 S:['200002222404'],U:['00042420'],W:['0004122420'],Y:['001220','1214'],
 J:['0020','2024140403'],K:['0004','200224'],Q:['0020240400','1224'],Z:['00200424'],X:['0024','0420'],V:['0002142220'],'/':['0420']
})
const teal=0x1d6a73,gilt=0xffd778,glaze=0x536b71,ash=0x343733,plum=0x692c39

export function waterline97(){
 const root=new T.Group(),pool=new Set(),sets=new Map()
 root.name='Spindle Sound';root.position.set(...origin97)
 const own=o=>(pool.add(o),o)
 function group(name,x=0,y=0,z=0,parent=root){
  const g=new T.Group();g.name=name;g.position.set(x,y,z);parent.add(g);return g
 }
 function target(name,site,p,x,y,z,a=0){
  const g=group(name,x,y,z,p)
  g.rotation.y=a;g.userData.site=site;return g
 }
 function surface(name,r,m=0){
  const mat=own(new T.MeshStandardMaterial({roughness:r,metalness:m}))
  mat.name=name;return mat
 }
 function shine(name,opacity=1){
  const m=own(new T.MeshBasicMaterial({transparent:opacity<1,opacity,depthWrite:opacity===1}))
  m.name=name;return m
 }

 const stone=surface('Rain-worn concrete',.342,.087),wood=surface('Varnished oak',.45,.058),
 metal=surface('Brushed steel',.317,.617),enamel=surface('Chipped enamel',.219,.111),cotton=surface('Cotton drilling and wool',.904)
 const light=shine('Opal lamps')
 const glass=own(new T.MeshStandardMaterial({color:0x7fb5ce,roughness:.135,metalness:.143,
  transparent:true,opacity:.189,depthWrite:false,side:T.DoubleSide}))
 glass.name='Misted glass';glass.forceSinglePass=true
 const cube=own(new T.BoxGeometry()),cylinder=own(new T.CylinderGeometry(.5,.5,1,14)),
 cone=own(new T.CylinderGeometry(.335,.5,1,19)),sphere=own(new T.SphereGeometry(.5,12,8)),
 ring=own(new T.TorusGeometry(.5,.056,6,26))
 const o=new T.Object3D(),v=new T.Vector3(),up=new T.Vector3(0,1,0)
 let parent=root,seed=539483
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 function add(g,m,c,x,y,z,w,h,d,p=0,a=0,r=0){
  const id=g.id+'/'+parent.id+'/'+m.id
  if(!sets.has(id))sets.set(id,{parent,g,m,rows:[]})
  o.position.set(x,y,z)
  if(p?.isQuaternion)o.quaternion.copy(p)
  else o.rotation.set(p,a,r,'YXZ')
  o.scale.set(w,h,d);o.updateMatrix()
  sets.get(id).rows.push([o.matrix.clone(),new T.Color(c)])
 }
 const box=(c,x,y,z,w,h,d,m=stone,...a)=>add(cube,m,c,x,y,z,w,h,d,...a)
 const rod=(c,x,y,z,d,h,m=metal,...a)=>add(cylinder,m,c,x,y,z,d,h,d,...a)
 const taper=(c,x,y,z,d,h,m=enamel,...a)=>add(cone,m,c,x,y,z,d,h,d,...a)
 const ball=(c,x,y,z,w,h,d,m=cotton,...a)=>add(sphere,m,c,x,y,z,w,h,d,...a)
 const loop=(c,x,y,z,d,m=metal,...a)=>add(ring,m,c,x,y,z,d,d,d,...a)
 function line(c,w,x,y,z,u,h,d,m=metal,square=false){
  v.set(u-x,h-y,d-z)
  const len=v.length()
  add(square?cube:cylinder,m,c,(x+u)/2,(y+h)/2,(z+d)/2,w,len,w,o.quaternion.setFromUnitVectors(up,v.normalize()))
 }
 function type(word,c,x,y,z,size,m=metal){
  const q=size*.25
  for(const [j,char] of [...word].entries())for(const path of slugs[char]||[]){
   const u=k=>x+q*(3.19*(j-(word.length-1)/2)+Number(path[k])-1)
   const h=k=>y+q*(2-Number(path[k+1]))
   for(let k=2;k<path.length;k+=2)line(c,q*.441,u(k-2),h(k-2),z,u(k),h(k),z,m,true)
  }
 }

 // Local diffuse grain and contact falloff survive low shadow settings
 // and the headless build. No canvas or downloaded image is needed.
 function texture(size,colour){
  const bytes=new Uint8Array(size*size*4)
  for(let i=0;i<size*size;i++){
   const x=(i%size+.5)/size,z=(Math.floor(i/size)+.5)/size
   const [c,a]=colour(x,z)
   bytes.set([c,c,c,a],i*4)
  }
  const map=own(new T.DataTexture(bytes,size,size,T.RGBAFormat))
  map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter
  map.generateMipmaps=true;map.needsUpdate=true
  return map
 }
 wood.map=texture(128,(x,z)=>{
  const kink=.011*sin(tau*x)+.009*cos(4*tau*x+sin(tau*z))
  const band=sin((z+kink)*tau*14+1.58*sin(5*tau*z))
  return [210+17*band+rand()*24,255]
 })
 cotton.map=texture(64,(x,z)=>[213+23*rand()+14*sin(64*x*PI)*cos(64*z*PI),255])
 stone.map=texture(64,()=>[219+rand()*35,255])
 seed=539483
 const shade=shine('Contact falloff',.78)
 shade.map=texture(48,(x,z)=>[255,239*clamp(1-4*((x-.5)**2+(z-.5)**2))**2])
 const sheet=own(new T.PlaneGeometry())
 const shadow=(x,y,z,w,d)=>add(sheet,shade,0x100c14,x,y,z,w,d,1,-H)

 function path(c,w,points,m=metal,square=false){
  for(let i=1;i<points.length;i++)line(c,w,...points[i-1],...points[i],m,square)
 }

 const glassLight=shine('Reflected strip light',.31)
 glassLight.map=texture(96,(u,v)=>{
  const x=2*u-1,z=2*v-1
  const feather=clamp(1-x*x-(z+.02*sin(95*u))**2)
  const streak=clamp(1-11*Math.abs(z)-x*x)
  return [220+rand()*33,feather*(67+rand()*43)+135*streak]
 })
 const bloom=shine('Lamp halation',.43)
 bloom.map=shade.map
 bloom.blending=T.AdditiveBlending
 const reflect=(c,x,z,w,d)=>add(sheet,glassLight,c,x,.005,z,w,d,1,-H)
 const halo=(c,x,y,z,w,h)=>add(sheet,bloom,c,x,y,z,w,h,1)
 function poolLight(name,p,c,x,y,z,power,range){
  const bulb=own(new T.PointLight(c,power,range,2))
  bulb.name=name
  bulb.position.set(x,y,z)
  p.add(bulb)
  return bulb
 }

 function axis(x,y,z,w=1,h=1,d=1){
  o.position.set(x,y,z);o.scale.set(w,h,d);o.updateMatrix();return o.matrix
 }
 const tar=surface('Pitch and rubber',.733,.029),brick=0x813537,port=0x53242e,
 ochre=0xc78b4b,shell=0xe1cfa6,lagoon=0x1e5159,soot=0x24282a,
 lilac=0xb69af2,flame=0xfe5937,jade=0x73efae
 const bone=0xe3d1ad,indigo=0x16273b,rose=0xab6775,reed=0x19614d,slate=0x31414a,ivory=0xfff5d7
 function lampshade(x,y,z,c=warm){
  rod(iron,x,y+.18,z,.045,.43)
  taper(steel,x,y,z,.324,.171,metal)
  rod(c,x,y-.086,z,.262,.034,light)
  ball(c,x,y-.109,z,.379,.116,.376,bloom)
 }
 function rail(a,b,z){
  const n=Math.max(1,Math.ceil((b-a)/2.51))
  for(let j=0;j<=n;j++){
   const x=a+(b-a)*j/n
   box(iron,x,.546,z,.096,1.102,.087,metal)
   box(j%3?steel:warm,x,1.132,z,.126,.072,.103,j%3?metal:light)
   box(brass,x,.26,z,.119,.102,.097,metal)
  }
  for(const y of [.19,.413,.662,1.051])box(y>1?brass:steel,(a+b)*.5,y,z,b-a,.052,.058,metal)
 }

 const tile=surface('Glazed tile',.261,.132)
 tile.map=texture(96,(u,v)=>{
  const x=4*u%1,y=6*v%1
  return [Math.min(x,1-x,y,1-y)<.036?105:216+rand()*39,255]
 })
 const canvas=surface('Sash cord',.736)
 canvas.map=texture(96,(x,y)=>[193+24*cos(tau*9*x+sin(7*tau*y)*.213)+34*rand(),255])
 const glassPrint=shine('Evening windows')
 glassPrint.map=texture(128,(u,v)=>{
  const x=(u*6)%1,y=(v*12)%1,k=sin(7.354*(u*6|0)+23.746*(v*12|0))
  return [x<.86&&x>.12&&Math.abs(x-.5)>.024&&y>.23&&y<.82&&k>-.234?119+95*k:23+rand()*13,255]
 })
 const sun=0xffaf65,torch=0xff6951,corn=0xcdb873,algae=0x254b4b,fog=0x91a8ad,
 tealInk=0x1d3943,caramel=0x965c34,moss=0x444531,midnight=0x202333,mallow=0x682f4d

 const bricks=surface('Pointed red brick',.821,.027)
 bricks.map=texture(192,(u,v)=>{
  const h=v*14,y=h%1,q=u*5+((h|0)%2)*.5,x=q%1
  const dirt=sin((h|0)*34+(q|0)*7.73)
  const edge=Math.min(x,1-x,y*.47,(1-y)*.47)
  return [edge<.016?228:edge<.027?101:174+24*dirt+rand()*42,255]
 })
 const salt=surface('Salt scoured paint',.458,.219)
 salt.map=texture(128,(u,v)=>{
  const stain=Math.max(0,sin(81*u+sin(52*u)*1.146)-.421)*v
  const grain=rand()
  return [grain>.02?225+30*grain-138*stain:74,255]
 })
 const stations=['June on the quay','Omar at dispatch','Time clock','At the helm',
  'Cylinder recorder','Exchange booth','Spindle switchboard','Loft filing lever']
 const west=group('Harbour walk'),east=group('Pontoon landing'),loft=group('Shipwrights loft')
 const kite=group('Kite',1006)
 const marks=stops.map((x,i)=>target(stations[i],i,aboard(i)?kite:i<3?west:loft,x,0,originZ(i),aboard(i)?PI:0))
 const zinc=0x798787,scarlet=0xd75429,greenLight=0x6dfad6,spray=0x90ccdf
 function plaque(word,x,y,z,w,h,bg=midnight,fg=ivory){
  box(bg,x,y,z,w,h,.055,enamel)
  for(const s of B)box(brass,x,y+s*h*.437,z+.031,w*.972,.012,.017,metal)
  type(word,fg,x,y,z+.042,Math.min(h*.471,w/(.85*word.length)),light)
 }
 function cord(c,pts,d=.024,bend=.32){
  let last
  for(let j=1;j<pts.length;j++){
   const a=pts[j-1],b=pts[j]
   for(let k=0;k<=11;k++){
    const t=k/11,q=a.map((v,i)=>v+(b[i]-v)*t)
    q[1]-=4*bend*t*(1-t)
    if(last&&k)line(c,d,...last,...q,tar)
    last=q
   }
  }
 }
 function lifeRing(x,y,z,d){
  loop(scarlet,x,y,z,d,tar);loop(scarlet,x,y,z,d*.929,tar);loop(scarlet,x,y,z,d*.854,tar)
  for(let j=0;j<4;j++){
   const a=PI*.25+j*H
   box(cream,x+.466*d*sin(a),y+.466*d*cos(a),z,d*.121,d*.124,d*.062,canvas,0,0,-a)
  }
  loop(cream,x,y,z,d*1.088,canvas)
 }
 function reel(x,y,z,d,c){
  rod(c,x,y,z,d,d*.84,canvas)
  for(const s of B)rod(walnut,x,y+s*.437*d,z,1.218*d,.073*d,wood)
  for(let k=0;k<6;k++)loop(c,x,y+d*(k*.141-.349),z,d,canvas,H)
  rod(steel,x,y+.478*d,z,d*.127,d*.09)
 }

 // Analytic reflections, projected from rows of arc lights on the two
 // retaining walls. Wake age depends on distance from the travelling stern.
 const tide={time:{value:0},ferry:{value:45},speed:{value:0},sky:{value:0},wake:{value:0}}
 const waterMat=own(new T.ShaderMaterial({
  uniforms:tide,
  vertexShader:`
   uniform float time;
   varying vec3 pt,eye;
   void main(){
    vec3 q=position;
    q.z=.081*sin(q.x*.76+time*1.42)+.047*cos(1.33*q.y+.34*q.x-time*1.46);
    pt=vec3(q.x,q.z,-q.y);
    vec4 v=modelMatrix*vec4(q,1.);
    eye=cameraPosition-v.xyz;
    gl_Position=projectionMatrix*viewMatrix*v;
   }`,
  fragmentShader:`
   varying vec3 pt,eye;
   uniform float time,ferry,speed,sky,wake;
   void main(){
    vec2 p=pt.xz;
    vec2 hull=p-vec2(ferry,0.);
    float rain=1.-step(.5,sky),fog=step(.5,sky)-step(1.5,sky);
    vec3 view=normalize(eye);
    float amp=.071+.077*rain;
    float wave=sin(p.x*1.16+p.y*8.-time*2.1)+.62*sin(24.*p.y+3.*p.x+time*3.1)+.18*cos(46.*p.y-13.*p.x-time*6.);
    vec3 normal=normalize(vec3(amp*cos(5.*p.x-2.7*time+wave),1.,amp*wave));
    vec3 r=reflect(-view,normal);
    float fres=pow(1.-clamp(dot(normal,view),0.,1.),3.);
    vec3 c=vec3(.008,.026,.036)+vec3(.042,.098,.129)*(.15+fres+.14*wave);
    vec2 row=vec2(p.x+(.86+wave*.02)*r.x*20./(abs(r.z)+.45),p.y);
    float beam=pow(.5+.5*cos(row.x*.576+wave*1.1),23.);
    float glow=pow(.5+.5*cos(row.x*.341-1.6+wave*.21),38.);
    c+=mix(vec3(.99,.39,.068)*glow,vec3(.33,.77,1.)*beam,.48)*(.06+fres)*(.7+.26*wave);
    float side=abs(hull.y+wave*.069);
    float frame=1.-smoothstep(6.35,8.2,abs(hull.x));
    c=mix(c,vec3(.022,.044,.035),frame*(1.-smoothstep(2.1,3.8,side)));
    c+=vec3(.54,.119,.016)*frame*(1.-smoothstep(.07,.46,abs(side-2.283)))*(.4+.17*wave);
    float d=-(hull.x+wave*.23)*sign(speed);
    float foam=1.-smoothstep(.04,.56,abs(side-(1.8+.174*(d+4.))));
    float prop=(1.-smoothstep(1.,2.2,side))*smoothstep(5.,8.,d);
    c+=vec3(.58,.78,.82)*wake*(foam+.81*prop)*smoothstep(-7.,-4.,d)*(1.-smoothstep(7.,28.,d))*(.44+.28*wave);
    c=mix(c,vec3(.122,.207,.242),clamp(length(eye)*(.005+.015*fog),0.,.91));
    gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 }))
 const seaMesh=new T.Mesh(own(new T.PlaneGeometry(220,154,121,74)),waterMat)
 seaMesh.name='Spindle tidal basin'
 seaMesh.position.set(1071,-.936,4.14);seaMesh.rotation.x=-H
 root.add(seaMesh)
 const dockyard=group('East lock skyline')
 parent=dockyard
 // Refuge towers on steel risers. The gantries have good sight lines
 // through their open trusses, letting a second city show through.
 for(const s of B)for(let i=0;i<21;i++){
  const x=965.86+i*9.513,z=4.15+s*(32+8*rand()),h=17+rand()**2*52
  if(s>0&&x<1000)continue
  const c=[0xb5cdcf,0xd0bf90,0xa5cce1,0xcb8b70][i%4]
  box(c,x,h/2-1,z,9.217,h+2.8,11,glassPrint)
  const k=h*.419
  for(const j of B)box(iron,x+j*4.187,h/2,z-s*5.5,.376,h,1.14,metal)
  box(slate,x,h+.212,z,9.72,.694,11.338,metal)
  box(steel,x,k,z-s*5.54,9.89,.632,1.66,metal)
  box(i%3?cold:warm,x,k,z-s*6.39,8.258,.194,.041,light)
  for(const j of B)rod(iron,x+2.611*j,h+2.26,z,.161,5.25)
  rod(flame,x+2.611,h+4.947,z,.219,.19,light)
  if(i%2){
   box(iron,x,h+2.61,z,5.8,5.671,6.431,salt)
   for(let j=0;j<6;j++)box(zinc,x,h+j*.686+1,z-s*3.363,5.371,.237,.601,metal)
  }
 }
 for(const s of B){
  const z=4.15+s*(s<0?19.811:17.24)
  box(algae,1051,-.83,z,130,3.43,2.05,salt)
  for(let i=0;i<13;i++){
   const x=990.97+10.91*i
   if(s<0&&(x<1010||x>1089))continue
   box(steel,x,.712,z,1.326,4.217,2.6,metal)
   box(i%2?warm:cold,x,1.452,z-s*1.337,.376,1.732,.145,light)
   cord(iron,[[x,2.376,z],[x+10.91,2.376,z]],.085,1.091)
   if(i%3===1){
    const y=9.098+(i%2)*4
    for(const d of B){
     line(ochre,.42,x+2.914*d,.78,z,x+.524*d,y,z,metal,true)
     line(steel,.207,x+2.75*d,.78,z,x-.454*d,y,z,metal,true)
    }
    box(ochre,x,y,z,4.19,.863,3.138,salt)
    box(iron,x,y+1.233,z,3.2,1.628,2.922,metal)
    box(warm,x,y+1.675,z-1.522*s,2.912,.556,.105,light)
    const q=x-5.97
    for(let j=0;j<7;j++){
     const u=q+1.491*j
     for(const a of [0,.786])line(brass,.14,u,y+2.21+a,z,u+1.5,y+2.21+a,z,metal,true)
     line(ochre,.124,u,y+2.21+(j%2)*.786,z,u+1.5,y+2.21+(1-j%2)*.786,z,metal,true)
    }
    line(iron,.059,q,y+2.387,z,q,4.617,z)
    loop(ochre,q,4.464,z,.48)
    for(const a of B)box(flame,x+1.272*a,y+3.073,z,.247,.214,.229,light)
   }
  }
 }

 const piers=[1006,1096],bridges=[]
 for(const [k,dock] of [west,east].entries()){
  const l=k?1092:961,h=k?1149:1010,x=piers[k],w=h-l
  parent=dock
  box(iron,l+w/2,-.231,0,w,.46,2.5,salt)
  for(let j=l;j<h;j++){
   box(j%2?slate:0x47545a,j+.5,-.034,0,.986,.068,2.465,stone)
   if(j%3===0)reflect(j%2?warm:cold,j+.21,.02,.792,2.418)
   if(j%4===0)for(const s of B){
    rod(iron,j+.46,-1.134,1.061*s,.249,2.19)
    rod(orange,j+.46,-.631,1.061*s,.267,.111,salt)
    line(slate,.131,j+.31,-1.664,1.061*s,j-.853,-.281,1.061*s,metal,true)
   }
   for(const s of B){
    box(j%7===1?cream:brass,j+.5,.004,1.116*s,.952,.006,.054,metal)
    if(j%2)box(j%4===1?warm:cold,j+.52,.009,1.049*s,.112,.008,.044,light)
   }
  }
  rail(l,x-1.046,1.322)
  rail(x+1.046,h,1.322)
  for(const y of [.346,.731,1.039]){
   box(brass,k?l:h,y,0,.049,.051,2.58,metal)
  }
  if(k){
   rail(l,1102.64,-1.356)
   rail(1144.283,h,-1.356)
  }else rail(1003,h,-1.356)
  for(const j of B){
   const a=x+j*1.071
   box(steel,a,1.326,1.428,.191,2.673,.262,metal)
   box(ink,a,.701,1.433,.224,1.445,.298,salt)
   for(let q=0;q<4;q++)box(ochre,a,.27+q*.281,1.433,.238,.127,.311,salt)
   box(algae,a,-.108,1.814,.176,.239,.99,salt)
   box(steel,a,.513,1.825,.064,.042,.853,metal)
   box(steel,a,.998,1.825,.064,.042,.853,metal)
  }
  box(slate,x,-.116,1.801,2.247,.224,1.119,salt)
  for(let j=0;j<6;j++)box(j%2?steel:zinc,x,-.019,1.33+j*.184,1.968,.038,.162,metal)
  box(iron,x,2.598,1.421,2.421,.211,.393,salt)
  box(warm,x,2.476,1.431,1.843,.026,.236,light)
  const name=k?'LOFT':'SPINDLE SOUND'
  plaque(name,x,2.908,1.358,3.144,.497,tealInk,warm)
  const sign=group('Departure '+k,x,2.896,1.293,dock)
  parent=sign;sign.rotation.y=PI
  plaque(k?'KITE   MERIDIAN':'KITE   SAIL LOFT',0,0,0,3.144,.51,tealInk,cream)
  const g=group('Pontoon gate '+k,x,0,1.337,dock)
  parent=g
  for(const y of [.394,.738,1.148])box(orange,0,y,0,1.967,.074,.077,salt)
  for(let j=-3;j<=3;j++)box(iron,j*.281,.764,0,.039,.833,.042,metal)
  box(flame,0,1.191,-.041,1.472,.037,.071,light)
  bridges.push(g)
  parent=dock
  // Folded canvas shelters cover the mooring. Hangers and markers stay
  // off the opening, including when Kite is passing rather than moored.
  for(let j=l+2;j<h;j+=6){
   if(Math.abs(x-j)<2||k&&Math.min(Math.abs(j-1106),Math.abs(j-1140))<1.61)continue
   rod(iron,j,1.714,-1.362,.11,3.427)
   line(zinc,.064,j,3.377,-1.359,j,3.595,.441)
   lampshade(j,3.346,.359,j%4===1?cold:warm)
   if(j+6<h)cord(iron,[[j,3.367,-1.362],[j+6,3.367,-1.362]],.039,.376)
  }
 }
 parent=west
 // Half-submerged counters on the chain workshop side of the quay.
 box(iron,982,-1.054,-5.09,42.112,1.796,7.052,salt)
 for(let j=0;j<5;j++){
  const x=965.18+8.401*j,lit=[cold,warm,cream,cold,flame][j]
  box(j%2?0xbb7758:0x98554a,x,3.162,-6.87,8.4,6.574,5.154,bricks)
  box(algae,x,1.419,-4.164,8.218,2.923,.314,enamel)
  box(slate,x,4.882,-4.214,7.196,2.254,.22,salt)
  for(let u=-2;u<=2;u++){
   const a=x+u*1.382
   box(ink,a,4.941,-4.049,1.363,2.331,.181,metal)
   box((u+j)%3?lit:slate,a,4.945,-3.943,1.21,2.163,.033,(u+j)%3?glassPrint:glass)
   for(const s of B)box(iron,a,4.951+.407*s,-3.91,1.31,.041,.067,metal)
  }
  for(let n=-6;n<=6;n++){
   box(n%2?tealInk:algae,x+n*.617,3.024,-1.856,.615,.126,4.458,canvas,.114)
   box(n%2?tealInk:algae,x+n*.617,2.693,.356,.614,.225,.104,canvas)
  }
  for(const s of B)box(steel,x+s*4.124,1.374,-1.54,.123,2.761,.151,metal)
  box(lit,x,2.471,-1.684,6.893,.048,.159,light)
  plaque(['WINDERS','SPLICE','PORTERS','CHANDLERY','WATCH'][j],x,3.294,-1.586,4.147,.629,midnight,lit)
  for(let n=-2;n<=2;n++){
   const u=x+1.539*n
   rod(slate,u,.914,-3.92,.135,1.939)
   const y=.579+rand()*.87
   for(const h of [y,y-.266])box(steel,u,h,-3.384,1.344,.085,.817,metal)
   reel(u,y+.391,-3.387,.784,[oak,brass,mallow][(n+2)%3])
  }
  for(let k=0;k<3;k++){
   const u=x-1.78+k*1.689
   box(oak,u,.494,-2.354,1.639,.988,.836,wood)
   for(const s of B)box(iron,u+s*.681,.496,-1.927,.057,.988,.036,metal)
   box(walnut,u,1.014,-2.351,1.683,.076,.869,wood)
   if(Math.min(...stops.slice(0,3).map(t=>Math.abs(t-u)))<1.447)continue
   reel(u-.312,1.352,-2.239,.635,k%2?rust:mint)
   rod(brass,u+.382,1.29,-2.362,.259,.491)
  }
  box(iron,x,6.561,-6.69,8.615,.325,5.868,metal)
  for(let i=0;i<3;i++)box(steel,x+1.584,7.223+i*.421,-6.217,2.614,.391,2.447,salt)
 }
 for(const x of [968,984,1000]){
  box(tealInk,x,1.361,-2.369,2.792,2.718,.113,salt)
  for(const s of B){
   box(brass,x+s*1.204,1.283,-2.297,.091,2.483,.062,metal)
   box(warm,x+s*1.11,1.355,-2.276,.026,1.778,.036,light)
  }
  box(oak,x,.393,-1.498,2.397,.778,.29,wood)
  box(brass,x,.811,-1.498,2.466,.064,.334,metal)
  shadow(x,.011,-1.006,2.912,1.114)
 }

 // Kite. Oak deck over a plated steel hull, with transom engine, live
 // wheelhouse, cork fenders and a low stowage hold under the foredeck.
 parent=kite
 const timber=surface('Wet teak',.307,.126)
 timber.map=texture(192,(u,v)=>{
  const a=v*21
  const q=(u*5+.266*Math.floor(a))%1
  const grain=13*sin(374*v+.988*sin(28*u)+.612*cos(313*v))
  return [a%1<.059||q<.008?75:187+grain+24*sin(413*(a|0)+5*(u*5|0))+27*rand(),255]
 })
 const frame=group('Displacement hull',0,0,4.319,kite)
 parent=frame
 const sections=[[-7.14,1.584],[-6.43,2.005],[-5.78,2.019],[4.948,2.019],[6.36,1.976],[7.24,1.651],[8.12,.974],[8.932,.04]]
 const chines=[[-1.631,.131],[-1.182,.741],[-.973,.876],[-.434,.993],[-.171,1]]
 function hull(){
  const pos=[],colors=[],indices=[]
  for(const s of B)for(let j=1;j<sections.length;j++){
   const a=sections[j-1],b=sections[j]
   for(let k=1;k<chines.length;k++){
    const n=pos.length/3,c=new T.Color([ink,soot,brick,lagoon,tealInk][k])
    for(const [x,w] of [a,b])for(const [y,r] of [chines[k-1],chines[k]]){
     pos.push(x,y+(1-r)*Math.max(0,x-6)*.167,s*w*r)
     colors.push(c.r,c.g,c.b)
    }
    for(const i of s>0?[0,2,3,0,3,1]:[0,3,2,0,1,3])indices.push(n+i)
   }
  }
  const g=own(new T.BufferGeometry())
  g.setIndex(indices);g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.computeVertexNormals()
  const m=surface('Copper and tar',.338,.284);m.vertexColors=true;m.side=T.DoubleSide
  const mesh=new T.Mesh(g,m);mesh.name='Riveted chines';frame.add(mesh)
 }
 hull()
 box(0x99634b,0,-.096,0,12.817,.192,3.996,timber)
 box(iron,-6.735,-.569,0,.862,1.119,3.298,salt)
 for(let j=4;j<sections.length;j++){
  const [a,u]=sections[j-1],[b,v]=sections[j]
  if(a<6.31)continue
  for(let k=0;k<6;k++)box(algae,a+(b-a)*(k+.5)/6,-.107,0,(b-a)/6+.001,.216,2*(u+(v-u)*(k+.5)/6),salt)
 }
 for(const s of B){
  for(let j=1;j<sections.length;j++){
   const [a,u]=sections[j-1],[b,v]=sections[j]
   line(orange,.146,a,-.171,s*u,b,-.171,s*v,tar)
   line(brass,.072,a,-.257,s*u,b,-.257,s*v)
   line(cream,.048,a,-.481,s*u*.976,b,-.481,s*v*.976,salt)
  }
 }
 for(let j=-6;j<=6;j++){
  if(!j)continue
  box(cream,j,.006,-1.71,.892,.008,.051,metal)
  for(const s of B)rod(brass,j,.005,s*1.514,.041,.012)
 }
 for(const s of B){
  box(algae,s*6.397,.338,0,.158,.671,3.89,salt)
  box(brass,s*6.387,.704,0,.171,.082,3.911,metal)
  for(const d of B)rod(steel,s*6.399,.96,d*1.799,.066,.589)
  line(cream,.054,s*6.413,1.17,-1.832,s*6.413,1.17,1.816)
  for(const a of [0,1]){
   const z=a?1.974:-2.019
   box(iron,s*3.672,.139,z,5.398,.279,.091,salt)
   for(let j=0;j<=4;j++)box(slate,s*(.996+j*1.329),.592,z,.084,1.171,.089,metal)
   for(const y of [.486,.762,1.106])box(y>1?brass:steel,s*3.637,y,z,5.381,.044,.052,metal)
  }
  box(steel,s*1.017,1.354,-2.033,.138,2.701,.082,metal)
  box(warm,s*1.018,1.84,-2.08,.043,.761,.022,light)
 }
 for(const s of B){
  rod(tealInk,s*4.061,-.441,-2.125,.265,.576,tar)
  for(const y of [-.244,-.589])rod(bone,s*4.061,y,-2.125,.284,.089,canvas)
  line(cream,.033,s*4.061,-.228,-2.109,s*4.061,.762,-2.021,canvas)
  box(tealInk,s*4.132,.617,1.991,4.406,1.234,.072,salt)
  box(tealInk,s*4.132,2.428,1.991,4.406,.487,.072,salt)
  for(const d of B)box(tealInk,s*4.132+d*2.036,1.708,1.991,.348,1.046,.072,salt)
  box(glaze,s*4.132,1.707,1.927,3.817,.904,.026,glass)
  for(const y of [1.222,2.186])box(brass,s*4.132,y,1.925,3.871,.042,.099,metal)
  for(let j=-2;j<=2;j++)box(brass,s*4.132+j*.893,1.728,1.879,.061,1.011,.047,metal)
  for(const x of [s*6.237,s*2.012]){
   box(algae,x,1.294,1.708,.179,2.58,.281,salt)
   box(cream,x,1.55,1.563,.056,1.353,.032,light)
   box(steel,x,1.339,-2.011,.131,2.697,.089,metal)
  }
 }
 box(ink,0,.481,1.969,3.996,.931,.073,salt)
 box(iron,0,1.03,1.977,4.139,.092,.104,metal)
 box(cream,0,2.697,-.043,13.192,.161,4.276,salt)
 for(const s of B){
  box(algae,0,2.672,s*2.042,13.261,.297,.188,salt)
  for(const x of [-4.233,0,4.233]){
   box(steel,x,2.592,s*.979,3.029,.118,.488,metal)
   box(x===0?cold:warm,x,2.521,s*.979,2.908,.031,.421,light)
  }
  for(let j=0;j<6;j++)box(brass,s*(.689+1.002*j),2.56,0,.067,.154,3.961,metal)
 }
 box(steel,0,2.945,.11,4.751,.397,2.996,metal)
 for(let j=0;j<8;j++)box(zinc,0,3.168,.11+(j-3.5)*.312,4.654,.056,.202,salt)
 for(const s of B)rod(iron,1.36*s,3.89,.068,.083,1.59)
 line(iron,.074,-1.36,4.588,.068,1.36,4.588,.068)
 for(const s of B)rod(s>0?flame:jade,1.36*s,4.692,.068,.148,.136,light)
 const blades=group('Direction finder',0,4.669,.068,frame)
 parent=blades
 box(ivory,0,.08,0,2.083,.144,.112,salt)
 rod(tealInk,0,.107,0,.174,.239,metal)
 parent=frame
 // Machinery is mounted behind the stern wall, outside the player bounds.
 for(const s of B){
  box(slate,-7.087,.328,.703*s,1.166,.692,.843,enamel)
  box(cream,-7.089,.681,.704*s,1.129,.103,.811,salt)
  rod(iron,-7.377,-.523,.69*s,.301,1.556)
  for(let j=0;j<7;j++)box(ink,-7.578,.219+j*.055,s*.706,.211,.027,.717,metal)
  loop(orange,-7.125,.159,s*1.084,.589,tar)
 }
 for(const x of [6.783,7.826]){
  rod(iron,x,.343,0,.154,.689)
  rod(brass,x,.687,0,.319,.046)
  for(const s of B)line(steel,.083,x,.639,0,x+.193,.625,.482*s)
 }
 cord(cream,[[6.78,.651,0],[7.826,.639,0],[8.87,.158,.022]],.036,.137)
 const portside=group('Port side',0,0,-2.154,frame)
 portside.rotation.y=PI
 parent=portside
 plaque('KITE',-4.059,1.179,0,2.57,.536,tealInk,gold)
 for(const x of [-4.059,4.063]){
  for(const s of B){
   box(iron,x+s*.424,1.786,-.124,.074,1.713,.087,metal)
   box(steel,x+s*.424,1.133,-.078,.093,.051,.181,metal)
   box(brass,x+s*.424,1.849,-.078,.086,.058,.181,metal)
  }
 }
 cord(cream,[[3.64,1.886,-.046],[4.059,1.716,.091],[4.486,1.886,-.046]],.024,.056)
 lifeRing(4.063,1.467,.077,.862)
 plaque('MOTOR LAUNCH',0,2.735,.038,3.138,.406,algae,ivory)
 parent=frame
 plaque('KITE',4.496,1.378,2.122,2.521,.786)
 lifeRing(-4.344,1.336,2.18,.922)
 const door=group('Kite gate',0,0,2.295,kite)
 parent=door
 for(const y of [.193,.487,.749,1.129])box(orange,0,y,0,1.966,.06,.056,salt)
 for(const s of B)box(ink,.903*s,.62,.029,.041,1.073,.044,metal)
 const deckName=group('Kite deck',0,0,5.986,kite)
 deckName.rotation.y=PI;parent=deckName
 plaque('SPINDLE SOUND',0,1.574,0,2.337,.382,indigo,gold)
 for(const x of [-.944,.944])box(iron,x,1.139,-.083,.077,2.254,.063,metal)
 box(steel,0,.502,-.087,2.213,.995,.157,salt)
 for(let j=-3;j<=3;j++){
  box(tealInk,.287*j,.306,.005,.246,.519,.046,salt)
  for(const y of [.135,.512])rod(brass,j*.287,y,.042,.036,.019,metal,H)
 }
 for(const s of B){
  box(ink,1.391*s,.815,-.026,.422,1.102,.192,metal)
  for(let j=0;j<6;j++)box(steel,1.391*s,.697+j*.094,.073,.346,.052,.059,salt,.134)
  box(warm,1.391*s,.463,.089,.233,.037,.046,light)
 }
 box(oak,0,.646,.117,1.849,.093,.361,wood)
 box(brass,0,.928,.014,1.945,.072,.155,metal)
 for(const s of B)box(ochre,s*.42,.588,.043,.042,.623,.072,metal)

 // The exchange occupies an old wet sail loft. A line of scuppers is
 // below the dry path, with a strip of salt left above both wall panels.
 parent=loft
 for(let j=0;j<42;j++){
  const x=1103+j
  for(const z of [-4.948,-8.316]){
   box(iron,x,.001,z,.933,.004,.281,metal)
   for(let i=-3;i<=3;i++)box(steel,x+.116*i,.005,z,.061,.006,.249,salt)
  }
 }
 for(const x of [1103.17,1143.83]){
  for(let j=0;j<6;j++)box(ink,x,.003,-2.85-j*1.728,.211,.006,1.528,salt)
 }
 const floors=surface('Split ash boards',.418,.109)
 floors.map=timber.map
 box(iron,1123.498,-.889,-7.416,41.791,1.461,11.713,salt)
 for(let j=0;j<7;j++){
  const x=1105.556+j*5.976
  box(j%3?0x79534c:0x705250,x,-.104,-7.349,5.972,.208,11.887,floors)
  const y=7.421
  box(0x9f5943,x,3.282,-13.371,6.06,7.553,.37,bricks)
  box(ink,x,5.33,-13.162,5.377,2.613,.173,metal)
  for(let k=-3;k<=3;k++){
   box(k%2?cold:bone,x+.732*k,5.343,-13.05,.663,2.384,.044,glassPrint)
   box(warm,x+.732*k,4.192,-13.01,.661,.042,.046,light)
  }
  box(steel,x,5.706,-13.017,5.329,.041,.044,metal)
  box(0x276064,x,1.175,-13.119,5.983,2.349,.132,salt)
  for(const h of [.42,.594,2.316])box(h<2?plaster:oak,x,h,-13.032,5.984,h>2?.162:.057,.103,wood)
  for(const s of B){
   // Translucent ridge lights stay at the very top of the truss.
   box(brick,x,y,-7.431+3.262*s,6.097,.217,6.935,salt,-.314*s)
   box(fog,x,8.446,-7.431+.502*s,5.492,.078,1.009,glass,-.314*s)
   line(iron,.163,x,8.288,-7.425,x,6.227,-7.425+5.79*s,metal,true)
   line(iron,.108,x,6.293,-7.425,x,7.168,-7.425+3.069*s,metal,true)
   line(brass,.08,x,6.247,-7.425+2.973*s,x,7.164,-7.425+2.973*s,metal,true)
  }
  box(slate,x,6.135,-7.356,.209,.192,11.481,metal)
  rod(iron,x,6.189,-7.36,.071,4.289)
  lampshade(x,4.005,-7.36,j%2?cold:warm)
  halo(j%2?cold:warm,x,3.938,-7.752,2.24,1.615)
  reflect(j%2?cold:warm,x,-7.186,3.484,7.976)
  box(steel,x,5.183,-1.594,6.033,2.797,.411,salt)
  box(brass,x,6.327,-1.581,6.044,.102,.537,metal)
  for(let k=-3;k<=3;k++)box(j%3?warm:cold,x+.792*k,5.138,-1.326,.7,2.016,.079,glassPrint)
  if(j===6)continue
  box(slate,x+2.983,3.439,-12.887,.142,6.959,.189,metal)
  const a=x+2.99
  if(Math.min(...stops.slice(5).map(u=>Math.abs(u-a)))<2.89)continue
  box(iron,a,.931,-12.791,2.784,1.862,.312,salt)
  for(let h=0;h<4;h++){
   box(oak,a,h*.483+.284,-12.757,2.873,.049,.396,wood)
   for(let d=-3;d<=3;d++){
    const c=[cream,algae,ivory,mallow][(d+h+j+5)%4]
    rod(c,a+d*.383,h*.483+.466,-12.79,.319,.386,canvas,H)
    rod(ink,a+d*.383,h*.483+.466,-12.586,.089,.024,tar,H)
   }
  }
 }
 for(const x of [1102.772,1144.221]){
  box(0xaf6143,x,3.291,-7.395,.341,6.725,11.867,bricks)
  box(algae,x,1.207,-7.419,.404,2.414,11.912,salt)
  box(iron,x,2.446,-7.411,.418,.086,11.941,metal)
  for(let j=-6;j<=6;j++){
   const z=-7.429+j*.863,h=1.925-.294*Math.abs(j)
   box(0xae6046,x,6.458+h*.5,z,.336,h,.884,bricks)
  }
 }
 for(const z of [-3.013,-9.738]){
  box(ochre,1123.49,.004,z,40.883,.005,.062,salt)
  box(gold,1123.49,.004,z-.104,40.883,.005,.026,salt)
 }
 for(const [a,b] of [[1102.641,1104.968],[1107.032,1138.968],[1141.032,1144.353]]){
  const w=b-a,n=Math.max(1,Math.round(w/2))
  for(let j=0;j<n;j++){
   const x=a+w/n*(.5+j),u=w/n
   box(0xaf6048,x,.483,-1.648,u+.001,.968,.616,bricks)
   box(oak,x,1.005,-1.648,u+.001,.103,.677,wood)
   box(fog,x,2.384,-1.689,u-.074,2.732,.037,glass)
   for(const s of B)box(algae,x+s*(u*.5-.049),2.396,-1.667,.087,2.726,.217,salt)
   box(steel,x,2.608,-1.673,u,.074,.151,metal)
   box(iron,x,3.592,-1.667,u,.482,.274,metal)
   box(warm,x,3.337,-1.759,u*.646,.073,.059,light)
   if(j%3===1){
    box(orange,x,-.681,-1.912,1.645,.611,1.107,tar)
    lifeRing(x,1.845,-1.477,.739)
   }
  }
 }
 for(const x of [1106,1140]){
  for(const s of B){
   const a=x+1.019*s
   box(iron,a,1.812,-1.643,.162,3.635,.613,metal)
   box(warm,a,1.847,-1.321,.052,2.671,.024,light)
   box(steel,a,1.817,-1.977,.084,1.17,.128,metal)
   box(cream,a,1.812,-2.058,.043,1.106,.029,light)
  }
  box(algae,x,3.301,-1.631,2.116,1.144,.639,salt)
  plaque(x===1106?'EXCHANGE':'LOFT',x,3.221,-1.277,2.253,.632)
  shadow(x,.012,-1.421,2.386,2.16)
 }
 plaque('SPINDLE SOUND   PUBLIC EXCHANGE',1123.4,4.273,-1.023,16.03,.99,tealInk,gold)
 // Each side of a hoisted mainsail has crossed warp and weft. Spline
 // strips follow the luff and a double row of rivets holds the foot.
 function mainsail(x,z,top,left,right,s,c){
  const rows=16
  function pt(u,v){
   const q=1-v
   return [x+s*(u*q*left+.372*v*v),top-right*q,
    z+sin(PI*u)*q*.316+sin(v*4.17)*.154+.051*cos(u*13.483)]
  }
  const coords=[],faces=[],uv=[]
  for(let j=0;j<=rows;j++)for(let k=0;k<=rows;k++){
   const u=k/rows,v=j/rows,n=j*(rows+1)+k
   coords.push(...pt(u,v));uv.push(u,v)
   if(j&&k)faces.push(n-rows-2,n-1,n,n-rows-2,n,n-rows-1)
  }
  const g=own(new T.BufferGeometry())
  g.setAttribute('position',new T.Float32BufferAttribute(coords,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(faces);g.computeVertexNormals()
  const m=surface('Linen duck',.909)
  m.color.setHex(c);m.side=T.DoubleSide;m.map=cotton.map
  const mesh=new T.Mesh(g,m)
  mesh.name='Mainsail';loft.add(mesh)
  for(const k of [0,.25,.5,.75,1])for(let j=1;j<=13;j++)
   line(k%1?plaster:cream,k%1?.017:.036,...pt(k,(j-1)/13),...pt(k,j/13),canvas)
  for(const j of [0,1])for(let k=1;k<=9;k++)line(cream,.041,...pt((k-1)/9,j*.841),...pt(k/9,j*.841),canvas)
  for(let i=0;i<8;i++)loop(brass,...pt(i/8,.021),.062)
 }
 for(const [x,s] of [[1109,1],[1137,-1]]){
  mainsail(x,-11.681,5.927,5.285,3.469,s,cream)
  mainsail(x+s*8.893,-11.973,5.928,3.772,3.376,-s,rust)
  cord(iron,[[x,6.105,-11.601],[x+s*4.371,6.033,-11.601],[x+s*9.042,6.122,-11.601]],.054,.061)
  for(let d=0;d<3;d++){
   reel(x+s*(2.781+1.431*d),3.921,-12.247,.791,d%2?mallow:green)
   rod(steel,x+s*(2.781+1.431*d),5.025,-12.247,.059,2.231)
  }
 }
 for(const x of stops.slice(5)){
  box(walnut,x,.459,-11.313,3.911,.917,1.835,wood)
  box(honey,x,.913,-11.328,4.083,.082,1.941,wood)
  box(ochre,x,.883,-10.329,4.123,.054,.065,metal)
  for(let k=-6;k<=6;k++)box(oak,x+k*.294,.444,-10.362,.273,.829,.071,wood)
  box(0x285258,x,2.12,-12.783,4.095,4.193,.175,tile)
  for(const s of B){
   box(brass,x+s*1.966,1.617,-11.574,.102,3.243,2.621,metal)
   box(oak,x+s*1.874,3.295,-11.571,.163,.148,2.609,wood)
   box(cream,x+s*1.844,1.886,-10.302,.062,1.92,.086,light)
   box(iron,x+s*1.896,1.574,-10.336,.138,3.136,.102,metal)
  }
  box(iron,x,3.342,-11.444,4.109,.21,2.785,metal)
  for(let j=-2;j<=2;j++)box(j%2?oak:tealInk,x+j*.787,3.226,-11.387,.774,.108,2.605,wood)
  box(cream,x,3.123,-10.599,3.267,.062,.287,light)
  plaque(x===1106?'OPERATOR':x===1123?'PATCH':'RECORDS',x,2.951,-10.249,3.941,.563)
  reflect(gold,x,-9.648,3.006,1.785)
  shadow(x,.011,-10.042,4.917,1.804)
  for(const s of B){
   const a=x+1.974*s
   for(const y of [.481,.887,2.473,3.041]){
    box(algae,a,y,-11.612,.148,.085,2.516,salt)
    for(let j=0;j<6;j++)rod(brass,a+.081*s,y,-12.607+j*.433,.033,.024,metal,0,0,H)
   }
  }
 }

 const dials=[]
 function selector(i,j,title,x,y,z){
  const g=group('Dial '+i+' / '+title,x,y,z,marks[i])
  g.userData.index=j
  parent=g
  const w=i===4?.441:.39
  box(ink,0,0,-.019,w,.132,.073,enamel)
  box(brass,0,0,.018,w*.981,.12,.018,metal)
  box(tealInk,0,0,.034,w*.921,.102,.014,enamel)
  type(title,ivory,0,0,.051,Math.min(.061,w/(title.length*.967)),light)
  const mark=group('Index '+i+' / '+j,0,.086,.029,g)
  parent=mark
  box(i===6?jade:gold,0,0,0,w*.838,.019,.037,light)
  dials.push({i,j,g,mark,z})
  parent=marks[i]
 }
 function status(words,holder,x,y,z,w){
  const tags=words.map((word,i)=>{
   const g=group(word,x,y,z,holder)
   parent=g
   plaque(word,0,0,0,w,.162,ink,i===3?torch:i?jade:gold)
   return g
  })
  parent=holder
  return tags
 }
 function retainer(x,y,z,d=.024){
  rod(brass,x,y,z,d,d*.341,metal,H)
  box(iron,x,y,z+d*.201,d*.7,d*.071,d*.071,metal,0,0,1.177*x)
 }
 function key(name,g,x,y,z){
  const q=group(name,x,y,z,g);parent=q
  loop(gilt,0,0,0,.077)
  loop(brass,0,0,-.007,.064)
  rod(brass,0,-.093,0,.016,.122)
  box(gold,.016,-.147,0,.039,.018,.016,metal)
  box(gold,.014,-.118,0,.036,.012,.015,metal)
  rod(gilt,0,-.072,0,.024,.012)
  parent=g
  return q
 }
 parent=marks[0]
 // June pinned the same flowers from the pattern cards at Meridian on
 // this canvas bag. A second reel is tucked into the open gusset.
 box(mallow,.304,.956,.128,.337,.225,.212,canvas)
 for(const s of B)box(honey,.304+s*.138,.946,.238,.028,.201,.016,wood)
 cord(brass,[[.164,1.049,.239],[.216,1.157,.184],[.394,1.163,.186],[.446,1.049,.241]],.019,-.022)
 for(let j=0;j<6;j++){
  const a=j*tau/6
  ball(rose,.304+.049*sin(a),.956+.049*cos(a),.239,.031,.056,.017,cotton,0,0,-a)
 }
 rod(cream,.304,.956,.247,.041,.012,enamel,H)
 reel(-.386,.971,.151,.245,teal)
 plaque('ALTERATIONS',.503,1.886,-.603,1.11,.216)
 for(let j=0;j<4;j++){
  const u=.546+.116*j
  line(cream,.005,u,1.735,-.601,u,1.375-.044*j,-.599,canvas)
  ball(j%2?warm:rust,u,1.391-.044*j,-.589,.064,.13,.041,cotton)
 }
 parent=marks[1]
 const priorTags=status(['NO LINE','ON AIR','HOUSE ONLY','LINE DOWN','SECOND LINE'],marks[1],.342,1.195,.164,.472)
 box(ink,.343,1.043,.119,.497,.386,.156,enamel)
 for(let i=0;i<7;i++)box(zinc,.165+i*.034,1.012,.204,.018,.152,.022,metal)
 rod(silver,.487,1.011,.208,.129,.038,metal,H)
 rod(algae,.487,1.011,.241,.097,.035,enamel,H)
 for(let j=0;j<4;j++){
  const y=.864+j*.022
  box(j%2?honey:algae,-.374,y,.148,.319,.019,.199,wood,0,.04*j)
  box(bone,-.368,y,.149,.303,.012,.205,canvas,0,.04*j)
 }
 // Clock face, articulated knuckle, receipts & spring-loaded punch.
 parent=marks[2]
 box(soot,0,1.239,0,1.623,.803,.403,enamel)
 box(steel,0,1.264,.213,1.548,.748,.041,metal)
 box(ink,0,1.298,.234,1.483,.599,.029,metal)
 for(const s of B){
  box(brass,.762*s,1.302,.238,.039,.711,.052,metal)
  for(const y of [.954,1.634])retainer(.758*s,y,.269)
 }
 box(algae,0,1.814,-.07,1.521,.401,.293,salt)
 plaque('WATCH',-.471,1.852,.081,.437,.238)
 plaque('PUNCH',.471,1.852,.081,.437,.238)
 rod(brass,0,1.813,.139,.446,.136,metal,H)
 rod(cream,0,1.813,.219,.377,.057,enamel,H)
 for(let i=0;i<12;i++){
  const a=i*tau/12
  box(ink,.149*sin(a),1.813+.149*cos(a),.254,.007,i%3?.024:.046,.008,metal,0,0,-a)
 }
 const hand=group('Sweep',0,1.813,.266,marks[2]);parent=hand
 box(orange,0,.061,0,.012,.161,.011,salt)
 rod(brick,0,0,.006,.035,.036,metal,H)
 parent=marks[2]
 box(ink,-.063,1.814,.261,.139,.012,.011,metal,0,0,-.349)
 const cards=[]
 for(let j=0;j<3;j++){
  const x=(j-1)*.481
  box(oak,x,1.378,.252,.37,.403,.024,wood)
  box(brass,x,1.175,.312,.394,.029,.089,metal)
  const g=group('Time card '+j,x,1.339,.286,marks[2])
  cards.push(g)
  parent=g
  box([bone,shell,cream][j],0,0,0,.296,.295,.013,canvas)
  for(let i=0;i<7;i++)box(i%3?slate:brick,-.031,.084-.026*i,.009,.173,.003,.004,metal)
  box(brick,.072,0,.009,.004,.243,.004,cotton)
  for(let i=0;i<=j;i++)rod(soot,.108,.079-.054*i,.011,.026,.011,tar,H)
  selector(2,j,['DAWN','NOON','DUSK'][j],x,1.038,.272)
 }
 const punch=group('Punch press',0,1.596,.316,marks[2])
 parent=punch
 box(slate,0,.042,0,.37,.089,.078,metal)
 rod(brass,.117,-.03,0,.041,.124)
 box(torch,-.053,.033,.043,.138,.024,.027,light)
 const stub=group('Left luggage / ELI',0,1.35,.385,marks[2])
 parent=stub
 box(bone,0,0,0,.338,.204,.012,canvas)
 box(brick,0,.078,.008,.312,.005,.003,canvas)
 type('ELI',ink,-.077,.023,.011,.049,canvas)
 for(let j=0;j<9;j++)box(slate,-.142+.035*j,-.063,.009,.015,.006,.003,canvas)
 const pins=[]
 for(const side of [-1,1]){
  parent=stub
  const pin=group('Ticket punch '+side,.079,.029*side,.013,stub)
  pins.push(pin);parent=pin
  for(let i=0;i<3;i++)rod(ink,i*.022,0,0,.014,.006,metal,H)
 }
 const plates=[]
 for(const side of [-1,1]){
  const tag=group('Register '+side,.481*side,1.125,.318,marks[2])
  plates.push(tag);parent=tag
  plaque(side<0?'0549':'0600',0,0,0,.285,.085)
 }
 parent=marks[3]
 // Helm, throttle and key eye. The spokes move with Kit's weight.
 box(slate,0,.442,.223,1.846,.893,.263,salt)
 box(iron,0,.893,.218,1.859,.059,.334,metal)
 const keyOnDeck=key('Winding key on Kite',marks[3],.422,1.346,.129)
 rod(gold,.422,1.368,.049,.025,.193,metal,H)
 box(tealInk,.422,1.162,-.051,.154,.537,.166,salt)
 const wheel=group('Kite wheel',-.088,1.066,.183,marks[3])
 wheel.scale.setScalar(.583)
 parent=wheel
 for(let j=0;j<8;j++){
  const a=j*tau/8
  line(brass,.018,0,0,0,.263*sin(a),.263*cos(a),0)
  line(honey,.033,.24*sin(a),.24*cos(a),0,.311*sin(a),.311*cos(a),0,wood)
 }
 loop(honey,0,0,0,.453,wood)
 loop(brass,0,0,.009,.472)
 rod(brass,0,0,0,.119,.072,metal,H)
 rod(oak,0,0,.046,.083,.031,wood,H)
 parent=marks[3]
 rod(steel,-.088,.961,.183,.061,.188)
 for(const x of [-.649,.643]){
  rod(brass,x,.984,.178,.142,.093,metal,H)
  rod(cream,x,.984,.229,.125,.013,enamel,H)
  for(let i=-2;i<=2;i++)box(ink,x+.049*sin(.699*i),.984+.049*cos(.699*i),.241,.006,.016,.008,metal,0,0,-.699*i)
  line(ink,.007,x,.984,.243,x+.039,.992,.243)
 }
 for(let i=-5;i<=5;i++){
  box(algae,i*.145,.441,.351,.129,.753,.016,salt)
  for(const y of [.157,.712])retainer(i*.145,y,.369)
 }
 rod(zinc,-.467,1.033,.229,.047,.217)
 ball(brick,-.467,1.183,.231,.092,.083,.088,enamel)
 plaque('KITE',.571,1.972,-.299,.947,.311,lagoon,gold)

 // Kit keeps one slip above the throttle, on the same local frame as the helm.
 const wages98=['Nell / crew sheet','Nell / return fare'].map((name,i)=>{
  const g=group(name,-.364,1.446,.165,marks[3]);parent=g
  box(brass,0,-.327,-.051,.022,.392,.024,metal)
  box(walnut,0,0,-.026,.251,.321,.034,wood)
  box(i?linen:pearl,0,0,-.004,.224,.289,.009,canvas)
  box(i?rust:teal,0,.092,.001,.222,.048,.002,enamel)
  type(i?'KITE':'ENGINE',cream,0,.092,.005,.028,canvas)
  type(i?'RETURN':'N SHAW',ink,0,.036,.005,.028,canvas)
  type(i?'18':'1 HR',deep,0,-.024,.005,.054,canvas)
  for(let j=0;j<12;j++)box(oak,-.094+j*.017,-.078,.004,.008,.003,.003,wood)
  type(i?'0600':'PAID',i?rust:teal,0,-.109,.006,.029,canvas)
  box(brass,0,.142,.009,.086,.027,.018,metal)
  for(const j of B)rod(ink,.031*j,.142,.02,.009,.008,metal,H)
  return g
 })
 parent=marks[4]
 box(oak,0,.498,.045,1.951,.996,.552,wood)
 box(ink,0,.99,.04,1.986,.058,.59,salt)
 box(brass,0,1.066,.048,1.69,.103,.495,metal)
 box(walnut,0,1.131,.054,1.598,.089,.491,wood)
 for(const s of B){
  box(iron,s*.549,1.279,.047,.087,.369,.279,metal)
  rod(brass,s*.546,1.334,.046,.296,.124,metal,0,0,H)
  for(const k of B)retainer(.547*s,1.236+k*.028,.191,.029)
 }
 const wax=group('Wax cylinder',0,1.336,.052,marks[4])
 parent=wax
 rod(0xb47349,0,0,0,.22,.951,enamel,0,0,H)
 for(let i=-27;i<=27;i++)rod(i%4?0x804629:0x5f2e1b,i*.0168,0,0,.224,.0023,wood,0,0,H)
 for(let j=0;j<9;j++)box(cream,.391-j*.006,.11,.009,.008,.007,.014,canvas)
 parent=marks[4]
 line(brass,.037,-.479,1.585,.061,.489,1.585,.061)
 const pickup=group('Playback head',0,1.581,.057,marks[4])
 parent=pickup
 rod(steel,0,-.063,.034,.123,.146)
 rod(gold,0,-.116,.046,.085,.052)
 rod(silver,0,-.138,.044,.009,.027)
 parent=marks[4]
 path(brass,.044,[[-.469,1.583,.061],[-.596,1.583,.049],[-.596,1.791,-.059],[-.544,1.839,-.019]])
 const cornet=own(new T.CylinderGeometry(.5,.056,1,27,1,true))
 const horn=surface('Spun bronze',.27,.431);horn.side=T.DoubleSide
 add(cornet,horn,ochre,-.521,1.862,.058,.483,.29,.483,H)
 loop(brass,-.521,1.862,.206,.481)
 rod(ink,-.521,1.862,-.091,.068,.022,metal,H)
 plaque('WAX   09',.269,1.827,-.149,.643,.191)
 for(let j=0;j<3;j++)selector(4,j,['SLOW','NORMAL','FAST'][j],(j-1)*.52,1.041,.317)

 parent=marks[5]
 // Elsie's handset has a coiled drop lead and dual earpieces. The bell
 // swings only after the small brass key has crossed to her counter.
 for(const s of B){
  rod(brass,s*.906,1.203,-.196,.071,.523)
  box(walnut,.906*s,1.596,-.19,.289,.436,.309,wood)
  for(const y of [1.441,1.634])rod(brass,.906*s,y,-.034,.099,.072,metal,H)
 }
 box(ink,-.389,1.027,.043,.358,.142,.299,enamel)
 rod(brass,-.389,1.063,.22,.213,.094,metal,1.096)
 for(let j=0;j<10;j++){
  const a=tau*j/10
  ball(ink,-.389+.082*sin(a),1.092+.042*cos(a),.267-.035*cos(a),.034,.021,.036,tar)
 }
 path(tealInk,.055,[[-.529,1.151,-.012],[-.489,1.209,-.013],[-.289,1.209,-.011],[-.246,1.151,-.012]],enamel)
 for(const s of B)rod(ink,-.389+s*.136,1.153,-.011,.108,.055,enamel)
 const coil=[]
 for(let j=0;j<100;j++){
  const a=j*.863,v=j/99
  coil.push([-.519-.137*v+.013*sin(a),1.167-.194*v,.015+.129*v+.017*cos(a)])
 }
 path(soot,.009,coil,tar,true)
 box(walnut,.412,.99,.041,.412,.069,.267,wood)
 box(brass,.412,1.127,.011,.267,.234,.143,metal)
 for(const x of [.271,.547])rod(brass,x,1.315,-.074,.031,.639)
 line(brass,.038,.269,1.619,-.074,.55,1.619,-.074)
 const keyInBooth=key('Winding key in booth',marks[5],.407,1.169,.112)
 const bell=group('Fog bell',.412,1.606,-.06,marks[5])
 parent=bell
 rod(brass,0,-.042,0,.035,.087)
 ball(gold,0,-.129,0,.139,.177,.139,metal)
 taper(brass,0,-.169,0,.198,.107,metal)
 rod(gold,0,-.219,0,.224,.027)
 const clapper=group('Tongue',0,-.154,0,bell)
 parent=clapper
 rod(steel,0,-.046,0,.021,.131)
 ball(brass,0,-.099,0,.054,.056,.053,metal)
 parent=marks[5]
 plaque('OPERATOR',-.616,1.982,-1.598,1.477,.361)
 for(let j=0;j<3;j++){
  const u=.447+j*.267
  box(bone,u,1.756,-1.669,.244,.409,.043,canvas)
  for(let k=0;k<5;k++)box(steel,u,1.857-k*.054,-1.64,.141,.013,.01,metal)
 }
 parent=marks[6]
 box(walnut,0,1.418,-.121,1.944,.939,.534,wood)
 box(iron,0,1.418,.157,1.839,.873,.042,enamel)
 for(const s of B)for(const y of [1.025,1.802])retainer(.848*s,y,.182,.036)
 const connections=[]
 for(let j=0;j<3;j++){
  const x=(j-1)*.532,c=[scarlet,greenLight,gold][j]
  for(let k=-1;k<=1;k++)for(let i=0;i<2;i++){
   const u=x+k*.132,y=1.636+.112*i
   rod(brass,u,y,.192,.098,.037,metal,H)
   rod(k===0&&j%2===i?c:ink,u,y,.216,.062,.021,k===0&&j%2===i?light:tar,H)
  }
  rod(brass,x,1.414,.189,.226,.043,metal,H)
  rod(soot,x,1.414,.216,.164,.03,tar,H)
  rod(brass,x,1.414,.241,.08,.052,metal,H)
  const plug=group('Patch plug '+j,x,1.414,.267,marks[6])
  connections.push(plug)
  parent=plug
  rod(brass,0,0,-.016,.067,.089,metal,H)
  rod(c,0,0,.016,.113,.101,tar,H)
  rod(ink,0,0,.051,.073,.051,tar,H)
  rod(c,0,0,.074,.047,.018,light,H)
  parent=marks[6]
  cord(c,[[x-.019,1.414,.311],[x-.127,1.296,.325],[x-.19,1.478,.323],[x-.132,1.634,.252]],.024,.054)
  rod(brass,x-.132,1.635,.215,.053,.097,metal,H)
  selector(6,j,['BELL','VOICE','RETURN'][j],x,1.116,.249)
 }
 box(slate,0,1.908,.059,1.923,.082,.156,salt)
 parent=marks[7]
 // Two guide rails feed a stamped log underneath the filing arm.
 box(iron,0,1.148,.017,1.556,.386,.489,enamel)
 box(oak,0,1.329,.015,1.586,.039,.479,wood)
 box(slate,-.233,1.591,-.121,.941,.491,.084,metal)
 for(let k=0;k<8;k++)box(k%2?ivory:bone,-.233+.006*k,1.374+.026*k,.051,.738,.025,.337,canvas,0,.007*k)
 for(const x of [-.664,.218])box(brass,x,1.48,.047,.056,.326,.216,metal)
 box(honey,.511,1.424,.01,.34,.223,.268,wood)
 rod(silver,.519,1.529,.024,.174,.276,metal,0,0,H)
 const lever=group('Filing lever',.524,1.524,.071,marks[7])
 parent=lever
 rod(brass,0,.171,0,.044,.363)
 ball(brick,0,.387,0,.161,.144,.143,enamel)
 rod(brass,0,.334,0,.106,.037)
 parent=marks[7]
 plaque('FILE',.534,1.146,.275,.371,.218,tealInk,ivory)
 const outcome=status(['AWAITING FILE','OPEN LOG','LIVE CALL','CUT OFF','PAIRED LINE'],marks[7],-.221,1.152,.274,.793)
 const record=group('Shift log',-.223,1.66,.043,marks[7]);parent=record
 box(cream,0,0,0,.63,.261,.014,canvas)
 for(let j=0;j<5;j++)box(steel,-.048,.084-.035*j,.014,.388,.006,.007,metal)
 rod(brick,.199,.012,.009,.105,.015,enamel,H)
 box(brass,0,-.102,.088,.831,.061,.091,metal)
 // The original tracing stays at the press or with the family. These are Eli's words.
 const returns98=['June / green question','June / tea for two','Omar / six seats','Omar / crossing for two'].map((name,i)=>{
  const pilot=i>=2
  const stand=group(name,-.427,pilot?1.143:1.114,.105,marks[pilot?1:0])
  parent=stand
  box(walnut,0,-.012,0,.326,.024,.191,wood)
  for(const s of B)box(brass,s*.148,-.145,-.072,.017,.259,.019,metal)
  if(!(i%2)){
   box(oak,0,.172,-.036,.291,.359,.027,wood)
   box(cream,0,.174,-.019,.267,.328,.009,canvas)
   for(const s of B)rod(brass,s*.111,.319,-.01,.018,.012,metal,H)
   type('ELI',ink,0,.293,-.011,.037,canvas)
   for(let j=0;j<4;j++)box(blue,-.012*(j%3),.256-.017*j,-.011,.206-.024*(j%3),.005,.002,canvas)
   if(pilot){
    for(let j=0;j<6;j++){
     const u=(j%3-1)*.074,h=.127-.076*Math.floor(j/3)
     box(0xe39b17,u,h+.016,-.008,.048,.044,.009,canvas,0,0,.09*sin(j*7))
     box(gilt,u,h,-.004,.059,.014,.009,canvas)
     for(const s of B)box(oak,u+s*.018,h-.014,-.008,.006,.022,.004,wood)
    }
   }else{
    type('DID YOU',green,0,.148,-.009,.033,canvas)
    type('WRITE BACK',deep,0,.102,-.009,.028,canvas)
    const path=[[-.018,.055],[-.006,.068],[.014,.066],[.019,.054],[0,.04],[0,.031]]
    for(let j=1;j<path.length;j++)line(green,.006,...path[j-1],-.009,...path[j],-.009,canvas)
    ball(green,0,.019,-.009,.009,.009,.005,canvas)
   }
  }else if(!pilot){
   for(const s of B){
    const u=.072*s
    rod(cream,u,.011,0,.129,.014,enamel)
    rod(s<0?teal:ivory,u,.059,0,.088,.083,enamel)
    loop(brass,u,.101,0,.086,metal,H)
    rod(walnut,u,.102,0,.079,.003,wood)
    loop(s<0?teal:ivory,u+s*.051,.063,0,.043,enamel)
    rod(gold,u,.031,0,.09,.005,metal)
   }
  }else{
   box(deep,0,.084,-.041,.314,.161,.042,enamel)
   for(const s of B){
    const u=.073*s
    box(s<0?linen:cream,u,.107,-.011,.13,.179,.014,canvas)
    type(s<0?'17':'18',deep,u,.131,.001,.046,canvas)
    for(let j=0;j<8;j++)box(honey,u-.052+j*.015,.077,.001,.008,.004,.004,wood)
    rod(red,u,.05,.002,.033,.006,enamel,H)
   }
   box(brass,0,.023,.013,.304,.027,.017,metal)
  }
  return stand
 })
 const staff=staff97(marks,true)
 const rain=own(new T.InstancedMesh(cube,shine('Sea rain',.292),264))
 rain.name='Sea rain';rain.frustumCulled=false;root.add(rain)
 const trails=own(new T.InstancedMesh(cube,shine('Bow spray',.436),111))
 trails.name='Bow spray';trails.frustumCulled=false;kite.add(trails)
 const keyLight=poolLight('Inspection lantern',root,0xffce94,0,0,0,0,4.462)
 const rimLight=poolLight('Cross light',root,0xb1f0ff,0,0,0,0,3.002)

 const buoys=[]
 for(const s of B){
  const q=group('Recording boundary '+s)
  buoys.push(q);parent=q
  for(const z of [-1.37,9.176]){
   rod(ink,0,.076,z,.993,.272,tar)
   taper(cream,0,.406,z,.819,.41,salt)
   for(let j=0;j<5;j++)rod(j%2?zinc:ivory,0,.684+j*.213,z,.194,.216,j%2?metal:light)
   rod(ivory,0,1.784,z,.271,.239,light)
   halo(ivory,0,1.825,z+.138,1.81,1.66)
   halo(ivory,0,1.825,z-.138,1.81,1.66)
  }
 }
 for(const {parent:g,g:shape,m,rows} of sets.values()){
  const mesh=own(new T.InstancedMesh(shape,m,rows.length))
  mesh.name=g.name+' / '+m.name
  for(let n=g;n;n=n.parent)if(Number.isInteger(n.userData.site)){mesh.userData={...n.userData,...g.userData};break}
  rows.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color)})
  mesh.computeBoundingSphere();mesh.receiveShadow=!m.isMeshBasicMaterial
  g.add(mesh)
 }
 sets.clear()



 let disposed=false,prev=-1,mode=-1,changed=0,lastX=null,heading=1
 function update(t=0,p={}){
  if(disposed)return
  p??={}
  if(!Number.isFinite(t))t=0
  const id=(q,max,d=0)=>Number.isInteger(q)&&q>=0&&q<=max?q:d
  const site=id(p.site,7,-1),dial=id(p.dial,2,1),weather=id(p.weather,2)
  const prior=id(p.prior,4),decision=id(p.decision,4),side=id(p.side,2)
  const x=hullX(p.launch),speed=Number.isFinite(p.speed)?clamp(Math.abs(p.speed)):0
  const dock=piers.indexOf(x),wet=weather===0
  const gate=dock<0?0:Number.isFinite(p.gate)?clamp(p.gate):1
  if(p.phase===3||p.speed<0)heading=-1
  else if(p.phase===1)heading=1
  else if(lastX!==null&&lastX!==x)heading=Math.sign(x-lastX)
  lastX=x
  const center=site<0?(Number.isFinite(p.x)&&p.x>=961?p.x:x):stops[site]+(aboard(site)?x:0)
  for(let i=0;i<2;i++){
   bridges[i].position.x=piers[i]+(i===dock?gate*2.041:0)
   buoys[i].position.set(1051+B[i]*(wet?12:24),-.924+.11*sin(t*1.722+i*5),0)
   buoys[i].rotation.z=.067*cos(t*1.886+i)
  }
  kite.position.x=x
  door.position.x=gate*2.067
  const chop=sin(t*2.581)
  blades.rotation.y=t*(.523+speed*1.231)
  wheel.rotation.z=.144*speed*chop-.047*cos(t)
  tide.time.value=t%8192
  tide.ferry.value=x-1071
  tide.speed.value=heading*speed
  tide.sky.value=weather
  tide.wake.value=speed
  glassLight.opacity=wet?.53:weather===1?.302:.091
  glass.opacity=wet?.302:.141
  stone.roughness=wet?.23:.664
  timber.roughness=wet?.167:.579
  floors.roughness=wet?.289:.513
  rain.visible=wet
  trails.visible=speed>.032
  if(wet){
   o.rotation.set(.033,0,.175)
   for(let j=0;j<rain.count;j++){
    const u=center+29.471*(j*.618197%1-.5),z=-4.8+19.274*(j*.3977%1)
    const h=(u>1102&&u<1145&&z< -1.22)?7.431:(u<1003&&z<.483)||(Math.abs(u-x)<6.818&&z>2.064&&z<6.668)?3.714:-.761
    const v=(j*.393+t*(.856+.039*(j%6)))%1
    rain.setMatrixAt(j,axis(u+.546*v,9.414-v*(9.384-h),z,.005,.182,.006))
   }
   rain.instanceMatrix.needsUpdate=true
  }
  if(trails.visible){
   for(let j=0;j<trails.count;j++){
    const v=(t*(.937+.056*(j%5))+j*.3967)%1
    const side=j%2?-1:1
    o.rotation.set(.21*side,0,-heading*(.83+v))
    const u=(heading>0?6.371:-6.358)-heading*v*(1.361+3.231*speed)
    trails.setMatrixAt(j,axis(u,-.948+speed*v*(1-v)*(1.8+j%7*.421),4.325+side*(2.147+.748*v),.021,.14,.023))
   }
   trails.instanceMatrix.needsUpdate=true
  }
  if(prev!==site||mode!==dial||t<changed)changed=t
  prev=site;mode=dial
  const pulse=sin(PI*clamp((t-changed)/.418))**2
  for(const {g,mark,i,j,z} of dials){
   const chosen=j===(i===site?dial:1)
   mark.visible=chosen;g.position.z=z-(chosen?.014:0)
  }
  const inspecting=site===2&&p.stub>=1&&(p.register===0||p.register===1)
  const clockSide=inspecting?p.register:p.stub===3?1:0
  stub.visible=site===2&&p.stub>=1&&(inspecting||p.stub>=2)
  stub.position.x=clockSide?.481:-.481
  pins.forEach((g,i)=>g.visible=p.stub===i+2)
  plates.forEach(g=>g.visible=site===2&&p.stub>=1)
  const card=stub.visible?clockSide*2:site===2?dial:1,play=site===4?dial:1,patch=site===6?dial:1
  cards.forEach((g,j)=>g.position.y=card===j?1.383-.016*pulse:1.312)
  punch.position.set((card-1)*.481,1.644-(stub.visible?0:.082*pulse),.321)
  hand.rotation.z=stub.visible?(clockSide?0:11*tau/60):-Math.floor(t)*tau/60
  wax.rotation.x=site===4?-t*[2.3,5.7,9.4][play]:-.051
  pickup.position.x=(play-1)*.263+(site===4?.041*sin(1.44*t):0)
  keyOnDeck.visible=side===1
  keyInBooth.visible=side===2
  const ring=side===2?Math.exp(-1.57*(t%4.147))*sin(13.2*t):0
  bell.rotation.z=.31*ring
  clapper.rotation.z=-.567*ring
  for(let j=0;j<3;j++)connections[j].position.z=patch===j?.239:.289
  for(let j=0;j<5;j++){
   priorTags[j].visible=j===prior
   outcome[j].visible=j===decision
  }
  record.position.y=decision?1.749:1.633
  lever.rotation.x=decision?1.017:site===7?.193+.067*sin(2*t):.117
  lever.rotation.z=decision?-.287:0
  const wage=id(p.wage,2)
  wages98.forEach((g,j)=>{g.visible=wage===j+1})
  root.userData.wage=wage
  const account=id(p.account,4)
  root.userData.account=account
  returns98.forEach((g,j)=>{g.visible=account===j+1})
  staff.update(t,{site,decision,side,speed})
  // Keep both boat stations alive across the full crossing. Only the
  // actor batches on distant shores are hidden from the render queue.
  for(let j=0;j<marks.length;j++)marks[j].visible=site===j||Math.abs(stops[j]+(aboard(j)?x:0)-center)<52
  if(site>=0){
   const z=originZ(site),s=aboard(site)?-1:1
   keyLight.position.set(center-.416*s,2.151,z+s*.961)
   rimLight.position.set(center+.46*s,1.901,z-s*.581)
  }else{
   keyLight.position.set(center,2.261,Number.isFinite(p.z)?p.z:0)
   rimLight.position.set(x,2.287,4.32)
  }
  keyLight.intensity=site<0?.916:1.98
  rimLight.intensity=site<0?1.161:1.304
  Object.assign(root.userData,{site,dial,prior,decision,side,weather,launch:x,gate,speed})
 }
 function dispose(){
  if(disposed)return
  disposed=true;staff.dispose();root.removeFromParent();root.clear()
  for(const o of pool)o.dispose?.()
  pool.clear()
 }
 update()
 return {root,update,dispose}
}
