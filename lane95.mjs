// Eastern arcade. The front and rear walks share the Route Four datum.
import * as T from 'three'
export const origin95=[232,.155,10.34]
const stops=[802,814,830,842,858,870,822,878]
const world=(x,y,z)=>[origin95[0]+x,origin95[1]+y,origin95[2]+z]
const shot=(eye,target,width,height)=>({eye:world(...eye),target:world(...target),width,height})
export function views95(i){
 if(!Number.isInteger(i)||i<0||i>=stops.length)return null
 const x=stops[i]
 if(i>=6)return shot([x+.062,1.56,.32],[x,i===6?1.19:1.333,-1.68],i===6?1.946:1.492,1.364)
 if(i%2===0)return portraits95(i)
 return shot([x-.04,i===1?1.76:1.56,-9.015],[x,[0,1.21,0,1.073,0,1.29][i],-10.69],i===3?1.745:1.484,i===3?1.22:1.128)
}
export function portraits95(i){
 if(![0,2,4].includes(i))return null
 const x=stops[i]
 return shot([x+(i===4?.02:.153),1.622,-9.171],[x,1.371+(i===2?.043:0),-10.69],1.42,1.106)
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

export function lane95(){
 const root=new T.Group(),pool=new Set(),sets=new Map()
 root.name='East arcade';root.position.set(...origin95)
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
 const wash=shine('Frosting',.139),bulb=shine('Emergency strips'),light=shine('Opal lamps')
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
 const shades=[0x788b8c,0x898376,0x4d6561,0x61686b]
 const ringShine=shine('Ripple edges',.21)
 const geometry=own(new T.CylinderGeometry(.5,.5,1,32))
 function lampshade(x,y,z,c=warm){
  rod(iron,x,y+.18,z,.045,.43)
  taper(steel,x,y,z,.324,.171,metal)
  rod(c,x,y-.086,z,.262,.034,light)
  ball(c,x,y-.109,z,.379,.116,.376,bloom)
 }
 const rippleRing=own(new T.RingGeometry(.469,.5,14))
 const seaLevel=-2.095
 function wetRun(c,x,y,z,w=1,d=.331){
  add(sheet,glassLight,c,x,y,z,w,d,1,-H)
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

 const street=group('East walk'),back=group('Covered returns'),coast=group('Foreshore')
 const water=group('High water',0,seaLevel,0,coast)
 parent=water
 box(0x122832,842,-.096,0,98,.188,60,enamel)
 for(let j=0;j<160;j++)reflect(j%3?cold:warm,793+rand()*92,1.38+rand()*16,.6+rand()*2,.27+.12*rand())
 const panorama=[]
 for(let k=0;k<4;k++){
  const m=shine('Condensing tower windows '+k)
  m.map=texture(128,(x,z)=>{
   const a=Math.floor(x*6),b=Math.floor(z*14),u=x*6-a,v=z*14-b
   const lit=sin(a*7.456+b*4.719+k*1.546)
   const light=u>.092&&u<.85&&v>.14&&v<.716&&Math.abs(u-.436)>.028
   return [light&&lit>-.16?118+95*lit:22+21*rand(),255]
  })
  panorama.push(m)
 }
 parent=coast
 for(const s of B)for(let j=0;j<13;j++){
  const x=797+8.168*j,h=(j<9?15.612:13.2)+rand()*(j<9?47.189:13.442),z=s>0?21.403+rand()*6.214:-31.23-rand()*8.098
  const c=[0xbcbfbe,0xc29e78,0x9ececd,0xdeb792][j%4]
  box(c,x,h*.5-1,z+s*5,8.092,h+2,10,panorama[j%4])
  for(const q of B)box(iron,x+q*3.821,h*.5,z,.187,h,.64,metal)
  for(let i=0;i<4;i++)box(glaze,x,h*(.234+i*.25),z,8.279,.195,.621,metal)
  box(steel,x,h,z+s*4.855,8.455,.341,10.746,metal)
  const u=x+1.534
  rod(iron,u,h+2.479,z+s*3.559,.062,5.192)
  rod(flame,u,h+5.143,z+s*3.559,.126,.242,light)
  const d=z-s*3.831
  box([iron,sea,brick][j%3],x,1.734,d,8.151,7.841,7.259,enamel)
  for(let i=0;i<5;i++){
   const k=x+(i-2)*1.484
   box(ink,k,2.218,d-s*3.679,1.262,3.387,.169,metal)
   box(i%3?warm:cold,k,2.494,d-s*3.771,1.13,2.174,.064,wash)
   box(brass,k,2.426,d-s*3.817,.069,2.338,.061,metal)
  }
  box(iron,x,4.524,d-s*3.841,8.382,.226,1.246,metal)
  box(j%2?warm:cold,x,4.432,d-s*4.474,8.073,.064,.055,light)
 }


 // Dry docks and travelling sling.
 for(const x of [801,834,867]){
  box(steel,x,-1.754,12,26,4,6,stone)
  for(const s of B){
   line(iron,.41,x+s*3,.06,12,x+s*.64,8.78,12,metal,true)
   line(steel,.19,x+s*2.7,1.45,12,x-s*1,6.88,12,metal,true)
  }
  box(brick,x,8.775,12,6,.96,2.2,enamel)
  box(warm,x,8.373,10.82,5.34,.091,.081,light)
  line(ochre,.37,x-3,8.61,12,x+10,12.7,9,metal,true)
  line(steel,.073,x-2.8,9.2,12,x+.44,13.85,12)
  line(steel,.067,x+.44,13.85,12,x+10,12.7,9)
  for(let j=0;j<9;j++)box(j%2?sea:slate,x-9+j*2,1.16,12,1.984,1.92,3.39,enamel)
 }
 const sling=group('Cabinet sling',844,5,9)
 parent=sling
 for(const s of B){
  line(iron,.069,.944*s,.66,0,0,2,0)
  box(orange,.94*s,0,0,.064,1.38,.921,enamel)
  for(const z of B)ball(ash,.73*s,-.74,.31*z,.216,.254,.21)
 }
 box(honey,0,0,0,1.83,1.322,.874,wood)
 const cable=group('Hoist',844,12.72,9)
 parent=cable
 rod(iron,0,-.5,0,.047,1)
 parent=street
 box(iron,838,-.235,0,90,.47,2.46,metal)
 rail(793,883,1.3)
 for(const [x,y] of [[793,797],[819,820.6],[823.4,825],[847,853],[875,876.7],[879.31,883]])rail(x,y,-1.36)
 for(let j=0;j<90;j++){
  const u=793+j
  box(soot,u,.002,0,.021,.004,2.46)
  if(j%3===1)reflect(j%2?warm:cold,u,.111,.968,1.83)
  if(j%4===0)for(const s of B)box(iron,u,-1.22,s*1.041,.275,2.443,.237,metal)
 }
 for(const s of B)box(brass,838,.003,s*1.123,90,.006,.047,metal)
 for(const y of [.38,.756,1.12])box(brass,883,y,0,.079,.057,2.424,metal)
 for(const x of [795,820,849,876,882]){
  rod(steel,x,2.1,-1.461,.107,4.2)
  line(iron,.088,x,4.138,-1.461,x,4.477,.49)
  lampshade(x,4.285,.32,x===820?warm:cold)
 }
 const tile=surface('Glazed tile',.261,.132)
 tile.map=texture(96,(u,v)=>{
  const x=4*u%1,y=6*v%1
  return [Math.min(x,1-x,y,1-y)<.036?105:216+rand()*39,255]
 })
 const block=surface('Clinker',.869)
 block.map=texture(96,(u,v)=>{
  const y=v*12%1,x=(u*4+(v*12|0)*.5)%1
  return [Math.min(x,1-x,y,1-y)<.051?92:189+rand()*29+25*sin((v*12|0)*8+(x*4|0)),255]
 })

 parent=back
 box(iron,836,-.228,-15,77.8,.456,2.956,metal)
 box(steel,836,2.953,-15,77.8,.175,3.03,metal)
 box(slate,836,1.456,-16.39,77.8,2.94,.16,tile)
 box(ochre,836,.91,-16.297,77.8,.071,.021,enamel)
 for(const [a,b] of [[797,807],[809,835],[837,863],[865,875]])box(slate,(a+b)/2,1.456,-13.61,b-a,2.94,.16,tile)
 for(const s of B)box(slate,836+s*38.849,1.46,-15,.161,2.92,2.91,metal)
 for(let j=0;j<39;j++){
  const x=798+j*2
  if(j%2===0)box(cold,x,2.846,-15,1.129,.114,.238,light)
  for(const s of B)box(brass,x,.006,-15+s,1.519,.012,.055,metal)
 }
 for(const x of [808,836,864]){
  for(const s of B){
   box(iron,x+s*.971,1.46,-12.033,.172,2.92,3.494,metal)
   box(warm,x+s*.88,1.98,-12,.029,.047,3.54,light)
  }
  box(steel,x,-.173,-11.92,1.912,.346,3.855,metal)
  box(iron,x,2.894,-12,2,.126,3.625,metal)
 }

 const lamps=[0x8fe4d4,0xffc286,0xfadb72],paint=[teal,brick,indigo]
 const shops=['FIRST LIGHT','WARD PIANOS','FIELD OFFICE']
 const clip=['AFTER HOURS','NIGHT WALK','RETURNS']
 const faces=['BREAKFAST','REGULATION','SURVEY']
 const rooms=shops.map(s=>group(s))
 for(let i=0;i<3;i++){
  const x=808+28*i,c=paint[i],lit=lamps[i],trim=i===1?walnut:slate
  parent=rooms[i]
  box(steel,x,-.062,-1.416,1.848,.124,.512,metal)
  box(iron,x,-1.19,-7.46,22,2.32,12.06)
  for(let j=0;j<4;j++)box([0x588782,0x844e32,0x52636b][i],x-8.25+5.5*j,-.075,-7.48,5.5,.15,12.06,i===1?wood:tile)
  box(trim,x,3.96,-7.452,22,.231,12.163,metal)
  for(const s of B){
   const u=x+5.906*s
   box(c,u,2,-12.868,9.934,4,.166,i===1?wood:tile)
   box(trim,u,.35,-1.782,9.934,.7,.586,wood)
   box(brass,u,.714,-1.782,9.934,.066,.613,metal)
   box(mint,u,2.06,-1.695,9.91,2.64,.051,glass)
   box(c,u,3.599,-1.759,9.934,1.02,.548,enamel)
   box(lit,u,3.127,-1.491,9.9,.035,.115,light)
   box(slate,x+s*10.827,2,-7.271,.291,4,11.72,metal)
   box(brass,x+s*1.036,1.514,-1.69,.135,3.039,.481,metal)
   box(steel,x+s*1.044,1.756,-10.312,.181,3.53,.159,metal)
   for(let j=0;j<6;j++){
    const a=x+(1.36+j*1.874)*s
    box(iron,a,1.99,-1.672,.097,2.751,.217,metal)
    box(ochre,a,1.99,-1.535,.028,2.713,.025,enamel)
   }
   box(brass,u,2.72,-1.619,9.89,.069,.145,metal)
   for(let j=0;j<4;j++){
    const a=x+(2.747+j*2.221)*s
    box(trim,a,.465,-10.979,2.201,.93,1.114,wood)
    box(i===0?ivory:i===1?honey:steel,a,.945,-10.934,2.217,.086,1.219,i===1?wood:enamel)
    box(brass,a,.874,-10.413,2.18,.037,.031,metal)
    for(const k of B){
     box(c,a+.535*k,.468,-10.412,1.028,.659,.063,wood)
     rod(brass,a+.152*k,.711,-10.36,.049,.071,metal,H)
    }
    const dest=x+s*10.711,z=-3.13-j*2.073
    box(trim,dest,1.644,z,.327,3.33,2.013,wood)
    box(i===1?walnut:steel,dest-.173*s,1.648,z,.049,2.744,1.79,i===1?wood:tile)
    box(lit,dest-.205*s,2.988,z,.043,.044,1.73,light)
    for(let k=0;k<3;k++){
     const y=.397+k*.901
     box(honey,dest-.233*s,y,z,.12,.062,1.832,wood)
     for(let n=0;n<4;n++){
      const d=z-.636+n*.42,t=.26+.464*rand()
      box([c,mint,slate,plum,linen][(n+k+j)%5],dest-.25*s,y+t/2,d,.112,t,.349,i===1?wood:cotton)
      box(cream,dest-.309*s,y+t*.587,d,.016,t*.214,.206,stone)
     }
    }
   }
   for(const y of [1.71,2.43,3.08]){
    box(iron,u,y,-12.35,9.911,.077,.692,metal)
    box(brass,u,y,-12.044,9.913,.085,.064,metal)
    for(let j=0;j<17;j++){
     const a=x+s*(1.375+j*.532),h=.23+rand()*.319
     const hue=[sea,brick,glaze,honey,bone,mint,orange][(j+Math.floor(y*5))%7]
     if(i===0){
      rod(hue,a,y+.044+h*.5,-12.368,.283,h,enamel)
      rod(gold,a,y+h+.058,-12.368,.285,.041,metal)
      rod(bone,a,y+h*.459,-12.368,.286,.096,cotton)
     }else{
      box(hue,a,y+.048+h*.5,-12.368,.486,h,.526,i===1?wood:cotton)
      box(i===1?gold:cream,a,y+.065+h*.5,-12.1,.246,.074,.022,metal)
     }
    }
   }
   for(let j=0;j<5;j++){
    const a=x+s*(1.53+j*1.71)
    box(iron,a,3.723,-6.711,.096,.267,10.1,metal)
    if(j%2)for(const z of [-4.24,-8.44]){
     rod(iron,a,3.322,z,.039,.82)
     lampshade(a,2.842,z,i===2?cold:warm)
     halo(warm,a,2.832,z+.18,.783,.472)
    }
   }
   for(let j=0;j<3;j++){
    const a=x+s*(2.71+j*3.154)
    box(lit,a,3.735,-1.429,2.676,.061,.033,light)
    box(ink,a,5.546,-1.993,2.94,2.442,.34,metal)
    box(j%2?gold:ivory,a,5.615,-1.805,2.698,2.163,.116,panorama[i])
   }
   box(steel,u,7.031,-2.213,9.907,.199,1.47,metal)
   box(slate,u,5.568,-4.516,9.92,3.062,4.991,tile)
   shadow(u,.014,-10.285,9.875,1.057)
  }
  box(trim,x,3.255,-1.62,5.38,.822,.31,metal)
  box(lit,x,2.907,-1.447,5.282,.039,.043,light)
  type(shops[i],lit,x,3.291,-1.438,.463,light)
  halo(lit,x,3.294,-1.328,6.4,1.227)
  type(faces[i],bone,x-5.86,1.716,-1.493,.218,light)
  type('REED ISLAND',bone,x+5.86,1.716,-1.493,.21,light)
  box(c,x,3.731,-.474,6.25,.11,2.29,metal,.103)
  for(let j=0;j<21;j++)box(j%2?c:ivory,x-3+j*.3,3.481,.644,.3,.231,.089,cotton)
  box(trim,x,2.63,-10.412,2.805,.551,.173,enamel)
  type(clip[i],lit,x,2.631,-10.308,.168,light)
  box(lit,x,2.333,-10.413,2.183,.061,.242,light)
  for(const k of B){
   box(brass,x+k*.754,.004,-6.675,.033,.008,8.481,metal)
   line(lit,.011,x+.172*k,.008,-8.79,x,.008,-9.062,light,true)
  }
  box(soot,x,2.523,-13.55,1.872,.447,.156,metal)
  const plate=group(shops[i]+' return marker',x,2.521,-13.644,rooms[i])
  plate.rotation.y=PI
  parent=plate
  type(shops[i],lit,0,0,0,.17,light)
 }

 const marks=stops.map((x,i)=>target(['Grace at the hatch','Steam cooker','Hugh at the counter',
  'Check action','Enid at the desk','Optical register','Cycle dispatch','Night gate'][i],
  i,i<6?rooms[i>>1]:street,x,0,i<6?-10.71:-1.68))
 const switches=[],labels=['I','II','III'],directions=['LEFT','CENTER','RIGHT']
 function key(i,j,x,y,z,size,title){
  const g=group('Dial '+i+' / '+title,x,y,z,marks[i])
  g.userData.index=j
  parent=g
  box(soot,0,0,-.04,size,.133,.11,enamel)
  box(brass,0,0,.013,size*.96,.128,.021,metal)
  box(iron,0,0,.026,size*.892,.11,.01,metal)
  type(title,bone,0,0,.038,.057,light)
  const mark=group('Index '+i+' / '+j,0,.092,0,g)
  parent=mark
  box(lamps[i>>1],0,0,.035,size*.771,.019,.044,light)
  switches.push({g,i,j,y,z,mark})
  parent=marks[i]
 }
 const hot=shine('Steam',.337)
 hot.map=shade.map
 const steam=[]
 function mistJet(p,x,y,z,count){
  const fog=own(new T.InstancedMesh(sheet,hot,count))
  fog.name='Water vapour';fog.frustumCulled=false
  steam.push({fog,x,y,z})
  p.add(fog)
 }
 function breakfast(x,y,z){
  rod(mint,x,y+.018,z,.293,.036,enamel)
  rod(brick,x,y+.053,z,.224,.046,enamel)
  add(cone,enamel,bone,x,y+.085,z,.268,.123,.268,PI)
  rod(oak,x,y+.146,z,.251,.015,wood)
  for(let i=0;i<5;i++)ball([cream,orange,green][i%3],x+.07*cos(1.47*i),y+.153,z+.058*sin(1.47*i),.042,.014,.033,enamel)
  line(silver,.012,x+.018,y+.164,z,x+.198,y+.207,z+.044)
 }
 parent=marks[0]
 for(let j=0;j<4;j++){
  box(cream,-.76,1.027+j*.085,.183,.289,.073,.27,cotton)
  box(teal,-.821,1.028+j*.085,.32,.038,.073,.007,cotton)
 }
 rod(teal,.704,1.178,.118,.147,.38,enamel)
 rod(steel,.704,1.377,.118,.151,.027,metal)
 loop(brass,.809,1.203,.118,.186)
 path(brass,.043,[[.688,1.313,.121],[.585,1.35,.121],[.548,1.399,.121]])
 for(let j=0;j<3;j++)breakfast(-.936-j*.338,.989,-.127)
 const meal=group('Breakfast served',.372,.988,.218,marks[0])
 parent=meal
 breakfast(0,0,0)
 mistJet(meal,0,.17,0,7)
 parent=marks[1]
 box(teal,0,1.218,-.115,1.408,.479,.451,enamel)
 box(slate,0,1.173,.116,1.325,.307,.061,metal)
 for(let i=0;i<8;i++)box(brass,-.58+.165*i,1.06,.154,.093,.019,.026,metal)
 const needles=[]
 for(let j=0;j<3;j++){
  const x=(j-1)*.421
  rod(iron,x,1.462,-.108,.386,.061,metal)
  rod(j===1?brass:silver,x,1.604,-.108,.321,.27,metal)
  taper(ink,x,1.751,-.108,.353,.057)
  rod(brass,x,1.804,-.108,.085,.053,metal)
  for(const s of B)box(soot,x+s*.17,1.662,-.108,.061,.033,.05,metal)
  rod(iron,x,1.36,.131,.19,.052,metal,H)
  rod(bone,x,1.36,.161,.153,.011,enamel,H)
  for(let k=-2;k<=2;k++)box(brass,x+sin(k*.707)*.058,1.36+cos(k*.707)*.058,.168,.005,.021,.004,metal,0,0,-k*.707)
  const hand=group('Pressure '+j,x,1.36,.172,marks[1])
  parent=hand
  box(brick,0,.026,0,.009,.066,.008,enamel)
  needles.push(hand)
  mistJet(marks[1],x,1.787,-.102,8)
  key(1,j,x,1.171,.188,.261,labels[j])
 }
 for(const s of B)path(brass,.027,[[.68*s,1.274,0],[.751*s,1.274,0],[.751*s,1.43,0],[.68*s,1.43,0]])
 // A tray of abandoned hammers and an exposed upright action.
 parent=marks[2]
 box(walnut,-.469,1.016,.07,.674,.061,.432,wood)
 box(plum,-.469,1.052,.07,.612,.012,.401,cotton)
 for(let j=0;j<7;j++){
  const x=-.712+j*.079
  rod(oak,x,1.069,.118,.013,.263,wood,H)
  box(bone,x,1.087,-.012,.057,.034,.061,cotton)
  box(brick,x,1.087,-.002,.059,.016,.009,cotton)
 }
 rod(iron,.428,1.014,.164,.209,.048,metal)
 rod(gold,.428,1.114,.164,.027,.166,metal)
 const fork=group('Shop tuning fork',.428,1.192,.164,marks[2])
 parent=fork
 path(gold,.023,[[-.064,.229,0],[-.064,.039,0],[-.045,0,0],[.045,0,0],[.064,.039,0],[.064,.229,0]])
 parent=marks[3]
 box(walnut,0,1.341,-.384,1.721,.876,.216,wood)
 box(oak,0,1.411,-.262,1.568,.618,.055,wood)
 box(soot,0,1.013,.065,1.767,.137,.445,wood)
 box(brick,0,1.108,-.087,1.715,.046,.038,cotton)
 box(honey,0,1.819,-.199,1.834,.091,.455,wood)
 box(brass,0,1.792,.042,1.801,.019,.021,metal)
 type('WARD',gilt,0,1.818,.055,.048,light)
 for(const s of B){
  box(walnut,.852*s,1.387,-.188,.113,.789,.434,wood)
  box(brass,.849*s,1.38,.038,.047,.749,.021,metal)
  rod(steel,.849*s,1.179,.06,.054,.022,metal,H)
  box(oak,.879*s,1.068,.108,.073,.092,.417,wood)
 }
 for(let j=0;j<36;j++){
  const x=-.751+j*.043
  line(j%5?silver:brass,.004,x,1.098,-.202,x*.981+.083,1.782,-.201)
  rod(brass,x*.981+.083,1.729,-.174,.026,.069,metal,H)
  box(bone,x,1.088,.122,.041,.038,.348,enamel)
  if([0,1,3,4,5].includes(j%7))box(ink,x+.021,1.119,.045,.023,.042,.201,enamel)
  if(j%9!==0){
   box(steel,x,1.296,-.143,.026,.182,.057,metal)
   box(bone,x,1.414,-.143,.035,.085,.061,cotton)
  }
 }
 const actions=[]
 for(let j=0;j<3;j++){
  const x=(j-1)*.392
  const hammer=group('Hammer '+j,x,1.219,-.068,marks[3])
  parent=hammer
  rod(oak,0,.144,0,.017,.28,wood)
  box(bone,0,.312,0,.088,.072,.135,cotton)
  box(red,0,.299,.069,.078,.046,.012,cotton)
  actions.push(hammer)
  key(3,j,x,1.001,.307,.206,labels[j])
 }
 // The drawing behind the travelling glass stays fixed.
 function print(x,y,z,scale){
  box(0x1c4861,x,y,z,1.147*scale,.772*scale,.013,enamel)
  for(let i=-5;i<=5;i++)box(mint,x+.1*scale*i,y,z+.012,.003,.681*scale,.005,metal)
  for(let i=-3;i<=3;i++)box(mint,x,y+.1*scale*i,z+.012,1.015*scale,.003,.005,metal)
  path(cream,.011,[[-.442,-.2],[-.442,.14],[-.265,.14],[-.265,.27],[-.16,.27],
   [-.16,.14],[.431,.14],[.431,-.203],[-.442,-.2]].map(([a,b])=>[x+a*scale,y+b*scale,z+.031]),light,true)
  for(let j=0;j<5;j++)box(cream,x+(-.309+.141*j)*scale,y-.037*scale,z+.031,.009,.294*scale,.011,light)
 }
 parent=marks[4]
 print(-1.004,1.744,-1.151,1.169)
 for(let j=0;j<4;j++){
  rod(j%2?mint:bone,-.62,1.03+.082*j,.07,.079,.498,cotton,0,0,H)
  rod(ochre,-.6,1.03+.082*j,.07,.081,.036,metal,0,0,H)
 }
 rod(iron,.542,1.11,.108,.122,.246,metal)
 for(let j=0;j<7;j++){
  const a=cos(j*.911)
  line(j%3?ochre:orange,.011,.542,1.116,.108,.542+.08*a,1.362+.064*a,.108+sin(j*.91)*.067,wood)
 }
 box(mint,.388,1,.061,.598,.02,.436,cotton,0,-.136)
 parent=marks[5]
 box(iron,0,1.25,-.174,1.557,.573,.293,metal)
 box(brass,0,1.69,-.112,1.543,.079,.173,metal)
 box(ink,0,1.392,-.202,1.503,.58,.072,metal)
 print(0,1.388,-.145,.77)
 for(const s of B){
  box(iron,s*.699,1.396,.007,.077,.651,.226,metal)
  box(gold,s*.699,1.429,.126,.018,.492,.017,light)
  for(let j=0;j<9;j++)box(steel,s*.606,1.19+.052*j,.011,j%3?.031:.069,.013,.039,metal)
 }
 const plate=group('Survey slide',0,1.414,.025,marks[5])
 parent=plate
 box(mint,0,0,0,.51,.471,.021,glass)
 box(gilt,0,0,.021,.433,.007,.009,light)
 box(gilt,0,0,.021,.007,.387,.009,light)
 loop(warm,0,0,.03,.187,light)
 for(const s of B){
  box(brass,s*.242,0,0,.021,.464,.026,metal)
  box(brass,0,s*.232,0,.489,.017,.026,metal)
 }
 for(let j=0;j<3;j++)key(5,j,(j-1)*.448,1.084,.172,.387,directions[j])

 // A hot case, an empty tin and a loose strap have different silhouettes.
 parent=marks[6]
 box(iron,0,-.074,-.221,2.76,.148,1.246,metal)
 box(slate,0,1.098,-.882,2.7,2.312,.129,tile)
 for(const s of B)box(ochre,1.293*s,1.121,-.754,.054,2.247,.19,enamel)
 box(iron,0,2.304,-.552,2.773,.116,.786,metal)
 box(cold,0,2.219,-.198,2.618,.066,.094,light)
 for(const x of [-.61,.584]){
  loop(ink,x,.344,.069,.64,cotton)
  loop(silver,x,.344,.067,.577)
  rod(brass,x,.344,.071,.042,.138,metal,H)
  for(let k=0;k<12;k++){
   const a=tau*k/12
   line(silver,.005,x,.344,.067,x+.283*cos(a),.344+.283*sin(a),.08)
  }
 }
 path(brick,.048,[[-.606,.34,.067],[-.3,.858,.067],[.403,.798,.067],[.584,.34,.067]])
 path(brick,.042,[[-.609,.34,.07],[-.126,.341,.067],[.42,.759,.067]])
 line(brick,.042,-.122,.34,.07,-.341,.974,.07)
 loop(brass,-.122,.34,.109,.193)
 ball(walnut,-.331,.984,.079,.272,.091,.178)
 line(silver,.032,.408,.713,.074,.31,1.061,.079)
 path(steel,.027,[[.22,1.09,-.11],[.316,1.054,-.1],[.316,1.054,.253],[.219,1.089,.253]])
 rod(gold,.318,1.115,.159,.075,.069)
 box(gold,-.616,.742,.071,.476,.037,.28,metal)
 box(steel,-.615,.935,.068,.424,.362,.277,metal)
 box(slate,-.615,.927,.211,.367,.299,.013,enamel)
 type('04',bone,-.615,.934,.223,.146,light)
 box(ink,0,1.187,-.021,1.167,.232,.127,metal)
 type('DISPATCH',gold,0,1.187,.048,.116,light)
 const load=['Waiting','Hot box','Returned'].map((name,j)=>{
  const g=group(name,-.619,1.131,.062,marks[6])
  parent=g
  if(!j)box(rust,0,.02,.019,.418,.037,.216,cotton)
  else {
   rod(j===1?brick:silver,0,.145,0,.265,.275,enamel)
   for(let k=0;k<=3;k++)rod(brass,0,k*.092,0,.271,.02,metal)
   path(ink,.024,[[-.134,.11,0],[-.134,.346,0],[.134,.346,0],[.134,.11,0]])
   if(j===1)mistJet(g,0,.291,0,6)
  }
  return g
 })
 parent=marks[7]
 box(iron,0,-.087,-.13,2.699,.174,.981,metal)
 for(const s of B){
  box(steel,.922*s,1.639,-.146,.171,3.289,.211,metal)
  for(let j=0;j<7;j++)box(j%2?ink:gold,.922*s,.152+.159*j,-.031,.178,.151,.026,enamel)
  rod(brass,s*.773,1.39,-.174,.061,2.773)
  loop(gold,s*.773,1.419,-.137,.187)
 }
 box(iron,0,2.709,-.176,2.144,.626,.242,enamel)
 type('NIGHT GATE',bone,0,2.711,-.044,.199,light)
 box(warm,0,2.372,-.11,1.976,.067,.081,light)
 box(slate,0,1.288,-.106,1.483,1.164,.174,metal)
 box(ink,0,1.354,.021,1.32,.483,.076,enamel)
 const seal=group('Gate lock',0,1.084,.081,marks[7])
 parent=seal
 rod(brass,0,0,0,.241,.051,metal,H)
 box(plum,0,.017,.038,.028,.174,.025,enamel)
 function states(p,words,x,y,z,size){
  return words.map((word,index)=>{
   const g=group(word,x,y,z,p)
   parent=g
   type(word,index===3?orange:index===2?cold:bone,0,0,0,size,light)
   return g
  })
 }
 const lineSigns=states(marks[6],['ON CALL','SCHOOL RUN','STAFF ONLY','WORKS VAN','EXTRA TRIP'],0,1.833,-.784,.169)
 const gateSigns=states(marks[7],['STANDBY','PUBLIC WALK','NIGHT KEY','ROOMS SEALED','SHARED WATCH'],0,1.411,.084,.116)
 const staff=staff95(marks)
 const rain=own(new T.InstancedMesh(cube,shine('Harbour rain',.29),191))
 rain.name='Squall';rain.frustumCulled=false;root.add(rain)
 const inspection=poolLight('Hatch downlight',root,0xffcf91,802,2.167,-9.911,1,4.821)
 for(const {parent:g,g:shape,m,rows} of sets.values()){
  const mesh=own(new T.InstancedMesh(shape,m,rows.length))
  mesh.name=g.name+' / '+m.name
  for(let n=g;n;n=n.parent)if(Number.isInteger(n.userData.site)){mesh.userData={...n.userData,...g.userData};break}
  rows.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color)})
  mesh.computeBoundingSphere();mesh.receiveShadow=!m.isMeshBasicMaterial
  g.add(mesh)
 }
 sets.clear()

 let disposed=false,selectedSite=-1,index=-1,pressTime=0
 function update(t=0,p={}){
  if(disposed)return
  if(!Number.isFinite(t))t=0
  p??={}
  const fit=(n,max,d=0)=>Number.isInteger(n)&&n>=0&&n<=max?n:d
  const site=fit(p.site,7,-1),dial=fit(p.dial,2,1),wet=!!p.wet
  const decision=fit(p.decision,4),service=fit(p.service,4),side=fit(p.side,2)
  const signal=site<0?0:site
  inspection.position.set(stops[signal]-.441,2.167,signal<6?-9.911:-.886)
  inspection.color.setHex(signal===4||signal===5?0x94deff:0xffd1a1)
  inspection.intensity=site<0?0:site%2?1.476:1.871
  if(index!==dial||selectedSite!==site||t<pressTime)pressTime=t
  index=dial;selectedSite=site
  const pulse=Math.sin(PI*clamp((t-pressTime)/.411))**2
  const selected=i=>i===site?dial:1
  for(const {g,i,j,y,z,mark} of switches){
   const active=selected(i)===j
   mark.visible=active
   g.position.y=y-(active&&i===3?.018+.019*pulse:0)
   g.position.z=z-(active?.018:0)
  }
  for(let j=0;j<3;j++){
   actions[j].rotation.x=selected(3)===j?-.038-.299*pulse:.308
   needles[j].rotation.z=(j===selected(1)?-.927:.871)+.041*cos(t*5.31+j)
   load[j].visible=side===j
  }
  plate.position.x=(selected(5)-1)*.351
  fork.rotation.z=.067*sin(11.726*t)
  meal.visible=!!p.served
  for(let j=0;j<5;j++){
   gateSigns[j].visible=j===decision
   lineSigns[j].visible=j===service
  }
  seal.rotation.z=decision&&decision!==3?H:0
  staff.update(t,{site,decision})
  sling.position.y=4.616+2.042*sin(t*.311)
  sling.rotation.y=.066*sin(t*.733)
  cable.scale.y=12.72-sling.position.y-2
  water.position.y=-2.09+(wet?.939:.071)+.064*sin(t*1.154)
  glassLight.opacity=wet?.474:.168
  stone.roughness=wet?.231:.68
  glass.opacity=wet?.151:.077
  rain.visible=wet
  if(wet){
   o.rotation.set(.083,.019,.161)
   for(let j=0;j<rain.count;j++){
    const x=793+89.92*((.61803*j)%1),z=-1.041+14.283*((.347941*j)%1)
    const roof=z<.72&&Math.abs((x-794)%28-14)<3.34
    const v=(.379*j+t*(.753+.102*(j%5)))%1
    rain.setMatrixAt(j,axis(x+.129*v,7.995-v*(roof?4.084:7.853),z,.005,.194,.005))
   }
   rain.instanceMatrix.needsUpdate=true
  }
  o.rotation.set(0,0,0)
  for(const {fog,x,y,z} of steam){
   for(let j=0;j<fog.count;j++){
    const v=(.618*j+t*(.764+.0281*j))%1,r=.049+.256*Math.sin(v*PI)**2
    fog.setMatrixAt(j,axis(x+.088*v*cos(4*t+j)+.102*v**2,y+v*.559,z+.019*sin(j*2.57),r,r*1.47,1))
   }
   fog.instanceMatrix.needsUpdate=true
  }
  Object.assign(root.userData,{site,dial,decision,service,wet,side,served:meal.visible})
 }
 function dispose(){
  if(disposed)return
  disposed=true;staff.dispose()
  root.removeFromParent();root.clear()
  for(const o of pool)o.dispose?.()
  pool.clear()
 }
 update()
 return {root,update,dispose}
}

function staff95(marks){
 const {sin,cos,abs,exp,sqrt,hypot,min,max,PI}=Math, TAU=2*PI, signs=[-1,1]
 const mix=(a,b,p)=>a+(b-a)*p
 const clamp=(x,a=0,b=1)=>Number.isFinite(x)?max(a,min(b,x)):0
 const ramp=(x,a,b)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
 const peak=(x,a,b)=>exp(-(((x-a)/b)**2))
 const lerp=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t))
 const add=(a,b,r=1)=>a.map((v,i)=>v+r*b[i])
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
 const unit=a=>{const h=hypot(...a)||1;return a.map(v=>v/h)}
 const path=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n))
 let seed=9167331
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 function spline(points,t){
  const q=clamp(t)*(points.length-1),i=Math.min(q|0,points.length-2),f=q-i
  const a=points[max(0,i-1)],b=points[i],c=points[i+1],d=points[min(points.length-1,i+2)]
  return b.map((x,k)=>mix(x,c[k],f*f*(3-2*f))+.5*f*(1-f)*((c[k]-a[k])*(1-f)-(d[k]-x)*f))
 }
 const rgbCache=new Map()
 function color(c){
  if(Array.isArray(c))return c
  if(!rgbCache.has(c))rgbCache.set(c,[16,8,0].map(k=>{
   const v=((c>>>k)&255)/255
   return v<.04045?v/12.92:((v+.055)/1.055)**2.4
  }))
  return rgbCache.get(c)
 }
 const dye=(a,b,t)=>lerp(color(a),color(b),clamp(t))

 const owned=new Set(),batches=new Map()
 function group(p,name,x=0,y=0,z=0){
  const g=new T.Group()
  g.position.set(x,y,z);g.name=name
  if(p)p.add(g)
  return g
 }
 function finish(name,roughness,metalness=0){
  const m=new T.MeshStandardMaterial({vertexColors:true,roughness,metalness})
  m.name=name;owned.add(m);return m
 }

 const skin=finish('Skin',.599),cloth=finish('Knit',.811),hair=finish('Hair',.493)
 const steel=finish('Hardware',.279,.54),eyes=finish('Eye light',.241)
 const rubber=finish('Soft leather',.427,.102)
 const black=0x181c24,navy=0x18313c,teal=0x155459,green=0x327377,
  brass=0xc3975c,silver=0x9cafb2,cream=0xead8b1,orange=0xdb792f,plum=0x742f48,
  rose=0xae5966,brown=0x5a3026
 function batch(p,m,tag){
  if(!batches.has(p))batches.set(p,new Map())
  const map=batches.get(p)
  if(!tag&&map.has(m))return map.get(m)
  const row={p,m,tag,X:[],C:[],I:[]}
  if(!tag)map.set(m,row)
  return row
 }
 function build(row){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(row.X,3))
  g.setAttribute('color',new T.Float32BufferAttribute(row.C,3))
  g.setIndex(row.I);g.computeVertexNormals()
  const o=new T.Mesh(g,row.m)
  o.name=row.tag||row.p.name+' / '+row.m.name
  for(let a=row.p;a;a=a.parent)if(Number.isInteger(a.userData.site)){o.userData.site=a.userData.site;break}
  o.castShadow=true;o.receiveShadow=true
  if(row.tag)o.frustumCulled=false
  row.p.add(o);owned.add(g)
  return g
 }
 function grid(p,m,n,k,sample,flip=false,tag=''){
  const b=batch(p,m,tag),offset=b.X.length/3
  for(let j=0;j<=k;j++)for(let i=0;i<=n;i++){
   const [x,y,z,c,gain=1]=sample(i/n,j/k,i,j)
   b.X.push(x,y,z)
   const rgb=color(c)
   b.C.push(rgb[0]*gain,rgb[1]*gain,rgb[2]*gain)
   if(i&&j){
    const d=offset+j*(n+1)+i,a=d-n-2
    if(flip)b.I.push(a,d,a+1,a,d-1,d)
    else b.I.push(a,a+1,d,a,d,d-1)
   }
  }
  if(tag)return build(b)
 }
 function ellipsoid(p,m,c,x,y,z,w,h,d,tilt=0,n=13,k=8){
  const A=cos(tilt),B=sin(tilt)
  grid(p,m,n,k,(u,v)=>{
   const a=(u-.5)*TAU,b=(v-.5)*PI,q=w*sin(a)*cos(b),r=h*sin(b)
   return [x+A*q-B*r,y+A*r+B*q,z+d*cos(a)*cos(b),c]
  })
 }
 function form(p,m,c,rows,wrinkle=0,n=29){
  grid(p,m,n,rows.length-1,(u,v,i,j)=>{
   const [y,w,d,z=0,x=0,g=1]=rows[j]
   const a=(u-.5)*TAU,r=1+wrinkle*(.74*cos(a*9+4*v)+.39*sin(14*a-1.7*v))
   return [x+w*r*sin(a),y,z+d*r*cos(a),c,g*(.954+.062*random())]
  })
 }
 // Parallel transport keeps the seam of each pipe from twisting at bends.
 function tube(p,m,c,points,r,n=12,k=6,flat=1){
  let axis
  const frames=path(n,t=>{
   const pos=spline(points,t),dir=unit(add(spline(points,t+.002),spline(points,t-.002),-1))
   if(!axis||abs(axis[0]*dir[0]+axis[1]*dir[1]+axis[2]*dir[2])>.992)
    axis=abs(dir[2])<.9?[0,0,1]:[1,0,0]
   const side=unit(cross(dir,axis))
   axis=unit(cross(side,dir))
   return [pos,side,axis]
  })
  grid(p,m,k,n,(u,v,i,j)=>{
   const [q,s,b]=frames[j],a=u*TAU,h=typeof r==='function'?r(v):r
   return [...add(add(q,s,h*sin(a)),b,h*flat*cos(a)),c,.926+.074*cos(5*a+v*4)]
  })
 }
 const loop=(p,m,c,f,r,n=26,k=5)=>tube(p,m,c,path(n,f),r,n,k)

 function character(site,station,x,z){
  const keeper=site===0,tuner=site===2,surveyor=site===4
  const name=keeper?'Grace Ford':tuner?'Hugh Ward':'Enid Ward'
  const root=group(station,name,x,0,z)
  root.scale.setScalar(.001)
  root.userData.role=keeper?'Crossing keeper':tuner?'Piano tuner':'Architectural surveyor'
  const chest=group(root,name+' / chest',0,surveyor?995:tuner?1007:953)
  const head=group(chest,name+' / head',0,surveyor?624:tuner?636:619,surveyor?17:28)
  const gaze=group(head,name+' / eyes',0,-1,0)
  const brows=group(head,name+' / brows',0,14)
  const arms=[]
  const colour=surveyor?0x89432e:tuner?0x693521:0xcb8d6b,shade=surveyor?0x4b2825:tuner?0x311a17:0x7e3e30
  const flush=surveyor?0x99453c:tuner?0x914a37:0xc66c4e,tint=surveyor?0xb36d43:tuner?0xa56645:0xf0b48c
  const hairBase=surveyor?0x20151a:tuner?0x201c20:0x676368,streak=surveyor?0x684333:tuner?0xb6ada8:0xddd7c8
  const jacket=surveyor?0x90432b:tuner?0x242734:0xc2872a,edge=surveyor?0x602232:tuner?0x463948:0x29333c,coat=cloth
  const eyeshade=surveyor?0x402520:tuner?0x311e1c:0x566250
  // Each section is height, half breadth, front, temple and rear depth.
  const sections=tuner?[
   [-124,1,48,41,33],[-117,24,79,18,0],[-106,45,98,9,-26],[-91,62,95,1,-46],
   [-67,69,91,1,-71],[-42,71,99,-1,-88],[-21,77,96,1,-101],[0,76,88,-1,-108],
   [17,75,92,-4,-112],[43,74,88,-6,-107],[66,69,82,-9,-98],
   [88,59,68,-8,-86],[107,46,43,-9,-67],[120,21,18,-10,-40],[124,1,-9,-10,-11]
  ]:surveyor?[
   [-118,1,42,40,27],[-113,18,83,21,2],[-103,32,97,11,-26],[-91,47,91,4,-43],
   [-67,63,92,0,-71],[-42,69,98,1,-88],[-21,73,96,0,-101],[0,72,89,0,-105],
   [17,72,91,-5,-109],[43,74,85,-7,-108],[66,68,81,-9,-102],
   [88,59,69,-8,-88],[104,44,51,-9,-63],[119,18,21,-10,-41],[123,1,-9,-10,-11]
  ]:[
   [-113,1,41,35,22],[-109,19,79,18,1],[-102,32,91,9,-23],[-91,54,91,0,-45],
   [-71,60,86,-1,-68],[-48,72,97,-2,-84],[-23,76,91,1,-98],[0,73,89,-1,-105],
   [20,72,92,-4,-105],[45,71,88,-6,-106],[64,64,80,-8,-99],
   [87,56,66,-8,-88],[107,39,44,-8,-66],[117,20,21,-9,-41],[121,1,-9,-10,-11]
  ]
  const ymin=sections[0][0],ymax=sections.at(-1)[0]
 function profile(y,k){
  let j=1
  while(j<sections.length-1&&y>sections[j][0])j++
  const a=sections[j-1],b=sections[j],h=b[0]-a[0],v=clamp((y-a[0])/h)
  const prev=sections[max(0,j-2)],next=sections[min(sections.length-1,j+1)]
  return mix(a[k],b[k],v*v*(3-2*v))+h*v*(1-v)*((1-v)*(b[k]-prev[k])/(b[0]-prev[0])-v*(next[k]-a[k])/(next[0]-a[0]))
 }

  function face(x,y){
   const w=abs(x),k=surveyor?1.063:tuner?1.428:1.133,u=x/profile(y,1)
   const bridge=x+.84*sin(.085*y),corner=surveyor?24:19
   return mix(profile(y,3),profile(y,2),max(0,1-u*u)**.429)
    +11.41*peak(w,42,16)*peak(y,-22,17)
    -(surveyor?4.46:tuner?4.817:6.633)*peak(w,43,17)*peak(y,-51,19)
    -8.52*peak(w,30,16)*peak(y,1,10)+5.68*peak(w,25,21)*peak(y,13,8)
    +2.7*peak(w,27,14)*peak(y,-11,4.9)
    -(surveyor?.91:2.4)*peak(w,30,15)*peak(y,-16,3.3)
    +(surveyor?24.2:tuner?16.48:21.2)*peak(bridge,0,10*k)*peak(y,-22,26)
    +18*peak(bridge,0,11.3*k)*peak(y,-35,11)
    +12*peak(abs(bridge),12.7*k,6*k)*peak(y,-37-.038*x,7.3)
    -4*peak(abs(bridge),12*k,5)*peak(y,-42,2.8)
    -2.5*peak(x,0,4)*peak(y,-49,7)
    -(surveyor?5.12:tuner?4.515:5.689)*peak(w,corner-.441*(y+46),3)*peak(y,-54,20)
    +6.37*peak(w,7,21)*peak(y,-61,15)
    -4.8*peak(x,0,19)*peak(y,-82,5.9)+6.19*peak(x,0,20)*peak(y,-96,11)
  }
  grid(head,skin,74,61,(u,v)=>{
   const theta=TAU*(u-.5),a=theta-.551*sin(theta),y=mix(ymin,ymax,v)
   const x=profile(y,1)*sin(a),w=abs(x)
   if(cos(a)<0)return [x,y,mix(profile(y,3),profile(y,4),-cos(a)),colour,.81]
   const warm=dye(colour,flush,.49*peak(w,39,21)*peak(y,-28,19)+.44*peak(w,4,20)*peak(y,-36,12))
   const socket=dye(warm,shade,.521*peak(w,31,18)*peak(y,-8,12)+.3*peak(w,29,24)*peak(y,8,11))
   const c=dye(socket,tint,.17*peak(w,41,17)*peak(y,-24,12)+.16*peak(w,3,7)*peak(y,-27,29))
   const g=1-.23*ramp(y,43,78)-.34*ramp(-y,93,113)-.42*peak(w,11,11)*peak(y,-44,3)
    -.154*peak(w,24-(y+43)*.44,4)*peak(y,-56,18)-.181*peak(w,16,21)*peak(y,-78,6)
   return [x,y,face(x,y),c,g*(.965+.082*random())]
  })
  function stroke(s,fn,c,w,n=12){
   const pts=path(n,t=>{
    const [u,y,d=.93]=fn(t)
    return [u*s,y,face(u*s,y)+d]
   })
   tube(head,skin,c,pts,w,n,5)
  }
  for(const s of signs){
   const ear=tuner?72:67
   ellipsoid(head,skin,colour,s*ear,-8,-4,12,29,15,-s*.15,10,7)
   ellipsoid(head,skin,shade,s*(ear+3.8),-9,5,5,17,6,0,9,5)
   tube(head,skin,tint,[[s*ear,6,8],[s*(ear+5),15,10],[s*(ear+10),9,8],[s*(ear+8),-15,10]],1.67,9,5)
   if(keeper)ellipsoid(head,steel,brass,s*(ear+3),-29,9,3.7,4.6,3.5,0,8,6)
   stroke(s,t=>[(surveyor?6:4)+(surveyor?13:10)*t,-42+2.1*sin(PI*t)-.9*t],0x35191c,t=>.21+1.72*sin(t*PI))
   for(let j=0;j<2;j++){
    stroke(s,t=>[16+31*t,-10-j*3-4*sin(t*PI)+t*1.2,.52],dye(shade,colour,.42+j*.135),.45)
    stroke(s,t=>[45+14*t,1-2*j+t*(4-j*3),.71],dye(shade,colour,.58),.34)
   }
   for(let j=0;j<(surveyor?20:13);j++){
    const x=s*(18+random()*34),y=-14-random()*27
    ellipsoid(head,skin,dye(shade,colour,.26+.366*random()),x,y,face(x,y)+.6,.26+random()*.71,.54,.32,0,5,3)
   }
   const point=(u,v)=>{
    const q=u*2-1,x=s*(30.8+q*(surveyor?14.8:16.3)),h=max(0,1-q*q)**.681
    const y=h*mix(-4.27,surveyor?5.37:4.62,v)+(surveyor?.54:1.41)*q
    const z=face(x,-1)+1.6+h*(5.7-1.22*(2*v-1)**2)
    return [x,y,z]
   }
   grid(gaze,eyes,26,9,(u,v)=>{
    const [x,y,z]=point(u,v)
    const d=hypot(x-s*30.5,y-.11)
    const spark=hypot(x-s*30.5+1.71,y-1.33)<1.05
    const c=spark?0xfff7dd:d<2.94?0x100e0c:d<5.33?eyeshade:d<6.19?black:0xe2d4bc
    return [x,y,z,c,spark?2.88:.91-.32*v**5]
   },s<0)
   for(const j of [0,1]){
    tube(gaze,hair,j?black:shade,path(19,u=>point(u,j)),t=>.41+sin(PI*t)*(j?.58:.29),19,4)
   }
   stroke(s,t=>[16+t*30,6.27+2.93*sin(PI*t),1.03],shade,.47)
   grid(brows,hair,21,4,(u,v)=>{
    const x=s*(10+43*u),y=12+sin(PI*u)*5+u*(s>0?1.2:-1.6)+
     (v-.5)*(keeper?5.2:6.6)*sin(PI*(.12+.88*u))**.72
    return [x,y-14,face(x,y)+1.52+.74*sin(v*PI),surveyor?0x361f28:tuner?0x2a2020:0x574941,.87+.19*random()]
   },s<0)
  }
  const lips=group(head,name+' / mouth',0,-62)
  grid(lips,skin,29,9,(u,v,i,j)=>{
   const a=u*2-1,x=a*(surveyor?29.4:tuner?31.22:27.94),f=max(0,1-a*a)**.721
   const line=(surveyor?.116:1.763)*a*a+.7*a
   const y=line+mix(surveyor?-7:-8,(surveyor?5.74:7.089)+1.39*peak(abs(a),.279,.218),v)*f
   const c=[colour,shade,surveyor?0x954436:tuner?0x8d4c48:0xac5a52,flush,shade,0x331a1b,shade,surveyor?0x762b2c:tuner?0x69403b:0x834c46,shade,colour][j]
   return [x,y,face(x,y-62)+1.03+f*(.56+3.82*abs(sin(TAU*v))),c]
  })


  function scalp(u,v){
   const a=TAU*(u-.5)
   const y=mix(52-103*(1-cos(a))*.5-14*sin(a)**2+7*sin(a*4),ymax,v)
   const puff=(surveyor?9:tuner?5:13)*(1-v**5)
   return [sin(a)*(profile(y,1)+puff),y+v*12,
    profile(y,3)+(abs(profile(y,cos(a)<0?4:2)-profile(y,3))+puff)*cos(a)]
  }
  grid(head,hair,39,14,(u,v)=>[...scalp(u,v),hairBase,.81+.32*random()])
  if(surveyor){
   // Hair divided at the ear, swept up into a double crown braid.
   for(let j=0;j<48;j++){
    const u=j/48
    tube(head,hair,dye(hairBase,streak,random()*.518),
     [scalp(u,.002),scalp(u,.265),scalp(u+.047,.559),scalp(u+.076,.719),scalp(u+.111,.935)],5.197,13,5)
   }
   for(let j=0;j<22;j++){
    const a=TAU*j/22
    ellipsoid(head,hair,dye(hairBase,streak,random()*.41),71*sin(a),81+15*cos(a)+4*(j%2),86*cos(a)-9,17,18,18,j%2?.418:-.418,10,7)
   }
   ellipsoid(head,hair,hairBase,0,99,-88,61,53,45,0,19,11)
   // Gold wire frames with a doubled bridge and a pencil at her temple.
   for(const s of signs){
    loop(head,steel,brass,t=>[s*(32+25*sin(TAU*t)),21*cos(TAU*t)-3,110-6*sin(TAU*t)],1.63,32)
    tube(head,steel,brass,[[s*53,6,103],[s*68,8,81],[s*74,3,12],[s*72,-6,-6]],1.73)
    ellipsoid(head,steel,brass,74*s,-32,7,3,9,3)
   }
   tube(head,steel,brass,[[-8,1,117],[0,7,120],[8,1,117]],1.43)
   tube(head,steel,brass,[[-10,8,117],[0,12,119],[10,8,117]],1.12)
   tube(head,cloth,orange,[[-78,31,-84],[-78,11,11],[-78,0,56]],3.76,9)
   tube(head,cloth,cream,[[-78,0,56],[-78,-2,68]],v=>3.76*(1-v)+.07,6)
  }else{
   if(tuner){
    // Close finger waves and a salt line at each temple.
    for(let j=0;j<5;j++)for(let i=0;i<23;i++){
     const u=(i+.411*(j%2))/23
     const q=scalp(u,.017+j*.201),temple=abs(u-.5)>.158&&j<2
     ellipsoid(head,hair,dye(hairBase,streak,random()**2*(temple?.76:.21)),
      q[0],q[1]+(temple?8:2),q[2],temple?6:10,7,temple?6:10,.18,6,4)
    }
    for(const s of signs){
     for(let j=0;j<19;j++){
      const w=2+j*1.276
      stroke(s,t=>[w+t*5,-49-.13*w-t*7,.88],dye(hairBase,streak,.37*random()),1.08,4)
     }
     for(let j=0;j<31;j++){
      const w=random()*47
      stroke(s,t=>[w*(1-t*.12),-94+.283*w-t*8,.95],dye(hairBase,streak,.838*random()),.995,5)
     }
    }
    // Ear mould, body and transparent acoustic tube sit behind the pinna.
    ellipsoid(head,rubber,0x382422,-81,3,-11,7,18,9,-.16)
    ellipsoid(head,steel,brass,-87,5,-7,2.8,7,4.4)
    tube(head,eyes,0xd5bc93,[[-82,13,-11],[-84,17,2],[-83,14,12],[-75,-3,11]],1.91,14)
    ellipsoid(head,rubber,0xc78c58,-78,-7,15,6,8,7)
   }else{
    // Grey plait over the collar and a faded burgundy uniform cap.
    for(const s of signs)for(let j=0;j<16;j++){
     const u=.5+s*(.134+.023*j),q=scalp(u,.079)
     tube(head,hair,dye(hairBase,streak,random()*.873),[q,scalp(u,.203),scalp(u+s*.047,.492),scalp(u+s*.053,.689)],4.8,12,4)
    }
    for(let j=0;j<12;j++){
     const v=j/11
     ellipsoid(head,hair,dye(hairBase,streak,.29+.39*random()),-44-v*34+6*(j%2),-5-132*v,-78+v*52,20-v*7,16,16,j%2?.57:-.57,9,6)
    }
    form(head,cloth,0x702435,[[41,82,111,-11],[53,93,124,-9],[74,89,123,-9],[99,93,112,-16],[132,51,71,-9],[141,2,3,-9]],.023)
    form(head,cloth,black,[[43,89,121,-7],[62,93,127,-9]])
    form(head,steel,brass,[[57,94,128,-9],[61,95,128,-9]])
    ellipsoid(head,rubber,black,0,47,105,78,6,41,.032)
    ellipsoid(head,steel,brass,0,85,108,11,16,5)
    for(const s of signs)tube(head,steel,brass,[[s*7,76,114],[s*28,88,102]],2.14,4)
   }
  }
  const high=surveyor?995:tuner?1007:953
  for(const s of signs){
   const X=s*95
   form(root,cloth,surveyor?0x292b46:tuner?0x262635:0x142536,[[64,54,58,0,X],[172,67,66,0,X],[217,56,66,0,X],[337,72,79,-14,X],[425,74,77,20,X],[452,65,71,8,X],[485,73,76,14,X],[621,86,91,-1,X],[793,90,108,2,X],[high,91,104,3,X*.87]],.04,21)
   form(root,rubber,black,[[0,72,129,29,X],[22,73,131,29,X],[31,70,129,29,X],[59,73,126,29,X],[73,70,119,25,X],[105,66,76,-1,X],[153,70,73,0,X],[surveyor?188:166,79,82,1,X],[surveyor?195:171,53,57,0,X]],.01,22)
   for(const h of [32,surveyor?168:142])
    form(root,rubber,surveyor?brown:0x9a5126,[[h,74,h===32?132:82,h===32?29:0,X],[h+9,78,h===32?132:83,h===32?29:0,X]],.01)
  }
  form(chest,skin,colour,[[402,68,66,-18],[502,56,55,-6],[555,56,54,4],[597,64,63,8]])
  form(chest,coat,jacket,[[-173,1,1],[-169,191,141],[-148,198,143],[-12,190,138],[53,175,134],[149,151,126],[194,158,118],[235,155,127],[303,171,151,9],[330,171,153,9],[388,167,135],[428,178,107],[460,158,94],[489,82,79,-9],[490,55,54,-8]],.023,37)

  let pendant
  if(surveyor){
   // A striped scarf knotted under the chin and a small spring rule.
   form(chest,cloth,teal,[[401,88,102,13],[455,109,122,5],[485,103,111,2],[513,86,92,-7],[522,55,66,2]],.061)
   for(const s of signs){
    tube(chest,cloth,edge,[[s*44,478,98],[s*106,388,131],[s*19,219,127]],18.03)
    tube(chest,cloth,cream,[[s*54,478,112],[s*114,388,143],[s*24,227,146]],1.82)
   }
   tube(chest,cloth,teal,[[16,445,121],[-28,367,164],[-69,268,154],[-61,204,146]],22,18,9)
   for(let k=0;k<4;k++)tube(chest,cloth,cream,[[-79,217+14*k,156],[-64,223+14*k,171],[-48,233+14*k,159]],2.51)
   pendant=group(chest,name+' / spring rule',97,272,136)
   ellipsoid(pendant,rubber,black,0,0,0,42,43,26)
   ellipsoid(pendant,steel,brass,0,0,15,33,33,15)
   loop(pendant,cloth,black,t=>[23*sin(TAU*t),23*cos(TAU*t),28],2.21,25)
  }else if(tuner){
   // Tailored herringbone jacket, satin shawl lapel and garnet tie.
   ellipsoid(chest,cloth,cream,0,406,64,96,88,82)
   for(const s of signs){
    tube(chest,cloth,0x151728,[[s*11,136,141],[s*68,308,157],[s*97,379,124],[s*65,477,69]],23.23)
    tube(chest,cloth,0x493c48,[[s*34,181,151],[s*93,326,156],[s*114,377,133],[s*72,456,94]],3.21)
   }
   tube(chest,cloth,plum,[[0,253,166],[0,329,168],[0,407,152],[0,452,126]],15)
   ellipsoid(chest,cloth,plum,0,438,137,18,21,12)
   for(let j=0;j<3;j++)ellipsoid(chest,steel,brass,0,-45+84*j,143,9,9,5)
   tube(chest,steel,brass,[[-15,352,176],[23,352,176]],2.94)
   tube(chest,cloth,cream,[[92,327,142],[112,355,137],[135,328,111]],8.2)
  }else{
   ellipsoid(chest,cloth,0x173047,0,402,68,91,82,82)
   tube(chest,cloth,edge,[[0,-158,146],[0,139,141],[0,298,167]],6)
   for(const s of signs){
    tube(chest,cloth,edge,[[0,288,167],[s*73,388,143],[s*85,414,116],[s*55,491,12]],12)
    tube(chest,cloth,0xdca357,[[s*13,235,160],[s*37,336,167],[s*66,421,137],[s*66,482,52]],5.9)
   }
   for(let j=0;j<5;j++)ellipsoid(chest,steel,brass,0,-113+77*j,j<4?147:143,7,7,5)
  }
  let badge
  if(keeper){
  badge=group(chest,name+' / enamel tag',0,211,159)
  grid(badge,cloth,1,1,(u,v)=>[87*u-43,58*v-29,0,cream])
  ellipsoid(badge,cloth,teal,-21,3,1,11,12,1)
  tube(badge,steel,brass,[[-19,27,1],[19,27,1]],3.6)
  for(const y of [11,3,-5])tube(badge,cloth,navy,[[0,y,1],[24+y*.45,y,1]],1.68,3,4)
 }
  for(const s of signs){
   tube(chest,cloth,edge,[[s*67,-102,138],[s*109,1,116],[s*129,49,99]],6)
   const arm=group(chest,name+' / sleeve '+s,s*171,413)
   const elbow=group(arm,name+' / elbow '+s,s*24,-276,5)
   const wrist=group(elbow,name+' / wrist '+s,0,-231)
   arms.push({arm,elbow,wrist,s})
   form(arm,coat,jacket,[[-319,8,8,0,s*24],[-282,68,63,0,s*24],[-254,72,71,0,s*22],[-211,63,62,1,s*26],[-69,75,79,1,s*9],[-11,75,81],[22,64,65],[41,31,47,1,-14*s],[44,2,3,2,-26*s]],.038,18)
   form(elbow,coat,jacket,[[-245,37,38],[-207,52,51],[-185,61,61],[-141,56,58],[-89,68,67],[-35,65,64],[0,60,62],[39,52,47],[54,5,5]],.039,17)
   form(elbow,cloth,edge,[[-244,44,43],[-207,56,55]])
   if(keeper){
    tube(arm,cloth,edge,[[s*39,31,8],[s*78,-31,2],[s*86,-112,18],[s*92,-227,22]],4.27)
    form(arm,cloth,0xe5c379,[[-183,74,71,1,s*23],[-169,72,71,2,s*24]])
   }
   if(keeper)form(elbow,cloth,silver,[[-191,64,63],[-173,66,65]])
   ellipsoid(wrist,skin,colour,0,-45,0,23,56,41)
   for(let j=0;j<4;j++){
    const z=25-j*17,h=[141,149,140,127][j]
    tube(wrist,skin,dye(colour,tint,.087),[[0,-63,z],[0,-96,z],[-s*14,-h+8,z],[-s*27,-h,z]],t=>8.6-1.7*t,9)
    ellipsoid(wrist,skin,flush,-s*26,-h,z,8,7,7,0,7,5)
   }
   tube(wrist,skin,colour,[[0,-33,25],[-s*18,-59,41],[-s*30,-88,34]],11)
  }


  const phase=surveyor?1.484:tuner?3.178:.613
  function pose(t,p){
   const listening=p.site===site
   const breath=sin(t*1.52+phase),sway=sin(t*1.11+phase)
   const gesture=listening?.64+.36*sin(t*1.872+phase):.07
   const nod=sin(t*3.52+phase)*gesture
   const settled=p.decision>0
   const blink=peak((t+phase)%4.19,1.8,.078)+.83*peak((t*.81+phase)%8.6,4.6,.094)
   gaze.scale.y=max(.04,1-blink)
   brows.position.y=14+.89*nod+(listening?.76:0)
   lips.scale.y=1+(listening?.14*max(0,sin(t*11.7)*cos(t*4.5)):0)
   lips.position.y=-62+.25*breath+.42*nod
   chest.position.y=high+2.61*breath
   chest.rotation.set(.042+.012*breath,(-.105)+.021*sway,.014*sway)
   head.rotation.z=.044*breath+(settled?.034:-.017)
   head.rotation.x=.01+.049*nod+.039*breath+(listening?.01:.315)
   head.rotation.y=.073*sway+(-1)*(listening?(tuner?.055:surveyor?-.107:.094):.547)
   if(badge)badge.rotation.z=.03*sway
   if(pendant)pendant.rotation.z=.097*sway+.113*gesture
   for(const {arm,elbow,wrist,s} of arms){
    const point=s<0
    const show=gesture*(point?(surveyor?.53:tuner?.31:.6):.24)
    arm.rotation.set(-.26-.174*show,.042*sway,s*(.072+.012*breath))
    elbow.rotation.set(-1.216-.64*show+.028*breath,0,-s*(.356+.13*show))
    wrist.rotation.set(.256+.15*nod,s*(.206+.285*show),s*.21*show)
   }
  }
  return {root,pose}
 }
 const actors=[0,2,4].map(i=>character(i,marks[i],-.035,-.292))
 for(const map of batches.values())for(const row of map.values())build(row)
 batches.clear()
 rgbCache.clear()
 return {
  update(t,p){for(const a of actors)a.pose(t,p)},
  dispose(){
   for(const a of actors)a.root.removeFromParent()
   for(const obj of owned)obj.dispose()
   owned.clear()
  }
 }
}
