// Meridian Court. Local metres relative to the East Quay route datum.
// Geometry and floor clearances on the wet landing are shared with Route96.
import * as T from 'three'
export const origin96=[232,.155,10.34]
const stops=[890,899,920,895,930,899,928,955]
const heights=[1.36,1.39,1.34,1.34,1.21,1.408,1.296,1.617]
const levels=[0,0,0,1,1,2,2,0]
const outdoor=i=>i===0||i===7
const world=(x,y,z)=>[origin96[0]+x,origin96[1]+y,origin96[2]+z]
export function views96(i){
 if(!Number.isInteger(i)||i<0||i>=stops.length)return null
 const x=stops[i],h=4.4*levels[i],z=outdoor(i)?-1.68:-10.69
 const target=world(x,h+heights[i],z)
 const eye=world(x+[.114,.002,.044,-.041,.13,.091,-.059,-.224][i],h+[1.62,1.648,1.592,1.59,1.634,1.674,1.552,1.548][i],z+(i===7?1.998:1.659))
 const width=[1.298,1.328,1.783,1.262,1.644,1.451,1.546,1.551][i]
 return {eye,target,width,height:i===7?1.296:1.084}
}
export function portraits96(i){return [0,1,3,5].includes(i)?views96(i):null}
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

export function stairs96(){
 const root=new T.Group(),pool=new Set(),sets=new Map()
 root.name='Meridian Court';root.position.set(...origin96)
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

 // A texture using longitudinal fibres on tongue and groove ash.
 const parquet=surface('Herringbone parquet',.418,.052)
 parquet.map=texture(128,(u,v)=>{
  const a=(u+v)*4,b=(u-v+1)*4
  const deck=((Math.floor(a)+Math.floor(b))&1)===1
  const x=(deck?a:b)%1,y=((deck?b:a)*4)%1
  return [Math.min(x,y,1-x,1-y)<.051?113:197+22*sin(11*(deck?b:a))+8*sin(23*y+.55*sin(x*4))+rand()*21,255]
 })
 const canvas=surface('Sash cord',.736)
 canvas.map=texture(96,(x,y)=>[193+24*cos(tau*9*x+sin(7*tau*y)*.213)+34*rand(),255])
 const wallpaper=surface('Printed thistle paper',.827)
 wallpaper.map=texture(128,(x,y)=>{
  const b=(4*y)%1,a=(x*9+.5*(1&(4*y|0)))%1
  const bud=(a-.5)**2+(b-.6)**2
  return [bud<.037||Math.abs(a-.5-.11*sin(b*7))<.014?153:222+26*rand(),255]
 })
 const signWhite=shine('Screen print')
 const glassPrint=shine('Evening windows')
 glassPrint.map=texture(128,(u,v)=>{
  const x=(u*6)%1,y=(v*12)%1,k=sin(7.354*(u*6|0)+23.746*(v*12|0))
  return [x<.86&&x>.12&&Math.abs(x-.5)>.024&&y>.23&&y<.82&&k>-.234?119+95*k:23+rand()*13,255]
 })
 const sun=0xffaf65,torch=0xff6951,corn=0xcdb873,algae=0x254b4b,fog=0x91a8ad,
 tealInk=0x1d3943,caramel=0x965c34,moss=0x444531,midnight=0x202333,mallow=0x682f4d
 const st=group('Lantern quay'),coast=group('North locks'),water=group('Salt pool',0,-1.964,0,coast)
 const fronts=group('Meridian masonry')
 const floors=['Left luggage','The mending room','Night porter'].map((name,i)=>group(name,0,4.4*i))
 parent=water
 box(0x142f39,922,-.126,6,78,.251,62,enamel)
 for(let j=0;j<109;j++)reflect(j%3?cold:sun,883+rand()*78,1.277+rand()*15,.391+rand()*2.32,.11+rand()*.212)
 const windows=shine('Signal window',.468)
 parent=coast
 for(let j=0;j<15;j++){
  const x=888+j*7.59,h=14+rand()*36,z=26+rand()*9
  box([0xb4cbde,0xc19b8b,0xd6b78d][j%3],x,h*.5-1,z,7.49,h+2,10,glassPrint)
  box(iron,x,h+.11,z,7.69,.344,10.4,metal)
  for(const side of B)box(slate,x+3.43*side,h*.5,z-5,.224,h,.332,metal)
  rod(steel,x-1.49,h+1.735,z,.103,3.477)
  rod(torch,x-1.49,h+3.475,z,.134,.142,light)
  if(j%3===0){
   box(iron,x,3.2,z-7,7.25,9.4,4.611,metal)
   for(let k=0;k<8;k++)box(k%3?warm:cold,x-2.95+k*.859,4.93,z-9.31,.522,3.515,.055,windows)
  }
 }
 // The floodgate frames reflect the towers' light down onto the water.
 for(const x of [898,930,962]){
  for(const s of B){
   box(slate,x+s*5.8,1.17,13,1.036,7.38,1.55,metal)
   box(cold,x+s*5.8,3.814,12.18,.121,1.466,.081,light)
   line(steel,.202,x+s*5.8,1,13,x+s*3.025,4.935,13,metal,true)
  }
  box(iron,x,5.305,13,12.8,.981,1.608,metal)
  for(let i=0;i<8;i++)box(i%3?gold:ivory,x+(i-3.5)*1.426,5.313,12.14,1.206,.331,.071,light)
  for(let i=0;i<5;i++)box(i%2?slate:algae,x,-1.8+i*.57,13,10.77,.51,.734,metal)
 }
 parent=st
 box(iron,922,-.258,0,78,.516,2.459,metal)
 for(let j=0;j<78;j++){
  const x=883+j
  box(ink,x+.012,.002,0,.021,.004,2.41,tar)
  if(j%2)reflect(j%6===1?sun:cold,x,.034,.674,1.816)
  if(j%4===0)for(const s of B){
   box(steel,x,-1.217,s*1.041,.246,2.432,.198,metal)
   line(iron,.113,x,-1.697,s*1.02,x+1.104,-.39,s*1.02,metal,true)
  }
 }
 for(const s of B)box(brass,922,.004,s*1.143,78,.008,.042,metal)
 rail(883,961,1.306)
 for(const [u,w] of [[883,887.5],[951.5,953.619],[956.381,961]])rail(u,w,-1.347)
 for(const x of [885,901,916,929,950,959]){
  rod(iron,x,2.07,-1.382,.113,4.14)
  line(steel,.091,x,3.921,-1.39,x,4.255,.61)
  lampshade(x,4.056,.472,x===901||x===929?cold:warm)
  for(let j=0;j<5;j++)rod(j%2?ochre:ink,x,.319+j*.067,-1.382,.137,.066,enamel)
 }
 parent=fronts
 box(iron,919.5,-1.323,-8.786,64,2.496,14.46,metal)
 box(slate,919.5,13.197,-8.73,64.62,.536,14.872,metal)
 // The older municipal tower rises to the west above two occupied floors.
 for(let i=0;i<5;i++){
  const x=893.53+i*12.986,h=[19,29,35,25,16][i]
  box([fog,0xbdb2a6,0xa3c7d0][i%3],x,13.437+h/2,-9.01,12.65,h,11.556,glassPrint)
  for(const s of B)box(slate,x+s*6.07,13.437+h/2,-3.123,.448,h,.671,metal)
  box(steel,x,13.437+h,-9.01,12.9,.383,12.037,metal)
  for(let j=0;j<4;j++)box(iron,x,13.673+h*.25*j,-3.05,12.646,.132,.693,metal)
  const k=13.433+h
  rod(steel,x-2,k+1.505,-7,.096,3.047)
  rod(red,x-2,k+3.017,-7,.153,.235,light)
 }
 // Two front doors. The brass gate slides into the wall to the west.
 const gate=group('West security grille',895,0,-1.645,fronts)
 parent=gate
 box(tealInk,0,.293,0,2.022,.586,.082,enamel)
 for(let j=-5;j<=5;j++)box(brass,j*.193,1.727,0,.036,2.361,.082,metal)
 for(const y of [.58,1.408,2.684])box(iron,0,y,0,2.023,.08,.098,metal)
 box(mallow,0,1.417,.052,1.22,.222,.049,enamel)
 type('EAST DOOR',ivory,0,1.414,.08,.115,light)
 parent=fronts
 for(const x of [895,943]){
  box(steel,x,-.07,-1.701,2.162,.14,.944,metal)
  box(tealInk,x,3.147,-1.624,6.413,.897,.498,enamel)
  type(x===895?'MERIDIAN COURT':'RESIDENT LIFT',x===895?gold:cold,x,3.211,-1.363,.449,light)
  type(x===895?'WEST':'EAST',bone,x,2.865,-1.364,.148,light)
  halo(x===895?gold:cold,x,3.194,-1.274,7.28,1.606)
  for(const s of B){
   box(brass,x+s*1.122,1.38,-1.601,.182,2.76,.38,metal)
   box(warm,x+s*1.02,1.845,-1.592,.028,1.788,.18,light)
  }
  box(iron,x,3.734,-.538,6.538,.116,2.462,metal,.092)
  box(ochre,x,3.583,.688,6.561,.132,.049,enamel)
  for(let i=-2;i<=2;i++)box(cream,x+1.17*i,3.536,.614,.897,.026,.095,light)
  for(const j of B)line(steel,.061,x+j*2.869,4.332,-1.534,x+j*2.869,3.611,.576)
 }

 const wallHue=[0x5b8072,0x673854,0x29324f],lineHue=[0xba8054,0xc59b63,0x9da8bf]
 const glow=[0x91e2ce,sun,0xa5ccff]
 for(let i=0;i<3;i++){
  const floor=floors[i],c=wallHue[i],trim=lineHue[i],lit=glow[i],panel=i===0?tile:i===1?wallpaper:canvas
  parent=floor
  function slab(x1,x2,z1,z2){
   box(i===0?0x3c514d:i===1?0x775044:0x484858,(x1+x2)/2,-.132,(z1+z2)/2,x2-x1,.264,z2-z1,i===0?tile:parquet)
  }
  if(i===1){
   slab(887.5,904,-14.49,-1.23)
   slab(918,951.5,-11.441,-1.23)
   slab(904,918,-14.49,-8.5)
   slab(904,918,-5.5,-1.23)
  }else slab(887.5,951.5,-11.441,-1.23)
  slab(887.5,941.561,-14.49,-11.441)
  slab(944.439,951.5,-14.49,-11.441)
  for(const [a,b] of i===0?[[887.5,888.48],[891.481,893.96],[896.04,941.96],[944.04,951.5]]:[[887.5,951.5]]){
   const x=(a+b)/2,n=Math.ceil((b-a)/2.543)
   box(c,x,.438,-1.74,b-a,.876,.487,panel)
   box(trim,x,.907,-1.71,b-a,.068,.51,metal)
   box(mint,x,2.047,-1.627,b-a,2.223,.042,glass)
   box(algae,x,3.596,-1.677,b-a,1.139,.461,tile)
   box(ivory,x,3.089,-1.439,b-a,.066,.033,metal)
   box(lit,x,3.181,-1.435,b-a,.037,.049,light)
   for(let j=0;j<=n;j++){
    const u=a+(b-a)*j/n
    box(tealInk,u,2.002,-1.693,.091,2.315,.204,metal)
    box(brass,u,1.975,-1.562,.031,2.073,.061,metal)
    if(i&&j<n){
     const w=(b-a)/n
     const length=.174+rand()*1.433
     box(j%3?bone:c,u+w/2,3.021-length/2,-1.861,w-.134,length,.07,canvas)
     box(trim,u+w/2,3.02-length,-1.852,w-.109,.039,.081,metal)
    }
   }
  }
  for(const [u,z] of [[887.71,-7.86],[951.29,-7.86]]){
   box(c,u,2.065,z,.309,4.13,13.254,panel)
   box(trim,u,1.21,z,.413,.097,13.119,metal)
  }
  for(const [l,r] of [[887.5,941.446],[944.554,951.5]]){
   const cx=(l+r)/2
   box(c,cx,2.086,-14.196,r-l,4.172,.22,panel)
   box(trim,cx,.811,-14.044,r-l,.065,.197,metal)
   box(iron,cx,3.521,-14.028,r-l,.267,.124,metal)
   for(let k=l+1.205;k<r-.25;k+=2.441)box(trim,k,1.744,-14.025,.049,3.339,.127,metal)
  }
  // Narrow brass guide rails follow both dry corridors, including the
  // strip along the counters that must remain clear of the staircase.
  for(const z of [-9.907,-8.967,-3.297,-4.688]){
   box(trim,919.5,.003,z,62.634,.006,.044,metal)
  }
  for(let j=0;j<11;j++){
   const x=889+j*5.86
   box(iron,x,3.942,-3.366,.163,.262,4.201,metal)
   box(iron,x,3.942,-11.382,.163,.262,5.697,metal)
   for(const z of [-3.863,-9.653]){
    rod(iron,x,3.584,z,.027,.669)
    lampshade(x,3.087,z,i===2?cold:warm)
    halo(lit,x,3.003,z+.182,.846,.644)
    add(sheet,bloom,i===2?cold:warm,x,.012,z,2.832,2.37,1,-H)
   }
  }
  for(const x of [895,926,943]){
   box(c,x,3.613,-4.993,2.621,.703,.148,enamel)
   type(x===943?'LIFT':x===895?['LEFT LUGGAGE','MENDING','NIGHT DESK'][i]:['DELIVERIES','MACHINES','TEXTILES'][i],lit,x,3.632,-4.908,.211,light)
   for(const s of B)rod(brass,x+.978*s,4.053,-4.993,.019,.241)
  }
  // Aged rugs with raised woven borders. Nothing stands in the aisle.
  for(const x of [895,928,947]){
   if(i===0)continue
   box(i===1?mallow:midnight,x,.004,-6.713,7.39,.008,3.243,canvas)
   for(const s of B){
    for(const w of [1.328,1.455])box(trim,x,.009,-6.713+w*s,7.013,.005,.038,cotton)
    for(let j=0;j<11;j++)box(linen,x+s*3.68,.008,-8.073+j*.278,.22,.006,.053,cotton)
   }
   for(let j=-5;j<=5;j++)box(i===1?plum:indigo,x+j*.614,.01,-6.713,.42,.004,.421,cotton,0,PI/4)
  }
 }
 // Staircase rises 4.4 metres over the 14 m clear run. Half-rise nosing
 // offsets keep a smooth traversal at most 6.9 cm from a tread.
 const stair=group('Meridian stair')
 parent=stair
 const rise=4.4/32,run=14/32
 for(let j=0;j<32;j++){
  const x=904+(j+.5)*run,y=(j+.5)*rise
  box(iron,x,y/2,-7,run,y,2.911,metal)
  box(0x4e5851,x,y-.017,-7,run+.014,.034,2.914,stone)
  box(brass,x-run*.5+.031,y+.002,-7,.056,.004,2.875,metal)
  if(j%4===0)for(const s of B)box(warm,x-run*.5-.001,y-.049,-7+s*1.126,.016,.028,.322,light)
 }
 for(const s of B){
  const z=-7+1.494*s
  line(oak,.082,904,1.131,z-s*.099,918,5.531,z-s*.099,wood)
  line(brass,.041,904,.31,z-s*.099,918,4.71,z-s*.099)
  box(mint,911,2.159,z,14,4.318,.099,glass)
  for(let j=0;j<=8;j++)box(iron,904+j*1.75,2.16,z,.079,4.32,.097,metal)
  box(oak,911,5.499,z,14,.087,.091,wood)
  for(let j=0;j<=32;j++)box(brass,904+j*run,4.932,z,.046,1.16,.069,metal)
  for(let j=0;j<=16;j++){
   const x=904+j*run*2,y=4.4*j/16
   rod(brass,x,.571+y,z-s*.099,.045,1.143)
   box(trimColor(j),x,.216+y,z-s*.102,.133,.094,.136,j%4?metal:light)
  }
 }
 function trimColor(i){return i%4?brass:gold}
 box(iron,918.014,2.066,-7,.093,4.113,2.947,metal)
 box(algae,904,4.882,-7,.089,.959,3.046,tile)
 box(oak,904,5.45,-7,.093,.088,3.089,wood)
 // The overhead opening must not be crossed by a beam.

 const lift=group('Meridian lift'),car=group('Lift car',943,0,-12.8,lift)
 const leaves=[],indicator=[]
 parent=lift
 for(const s of B){
  box(slate,943+s*1.493,6.424,-12.189,.235,13.832,3.998,metal)
  box(steel,943+s*1.35,6.424,-13.65,.055,13.832,.122,metal)
  box(algae,943+s*1.23,6.473,-10.787,.661,13.35,1.106,metal)
 }
 box(iron,943,6.539,-14.376,2.95,13.297,.111,metal)
 for(let i=0;i<3;i++){
  const y=4.4*i
  parent=lift
  box(iron,943,y+3.323,-10.564,3.113,1.656,.726,metal)
  box(steel,943,y+2.577,-10.186,2.779,.089,.125,metal)
  box(gold,943,y+2.514,-10.229,1.912,.063,.072,light)
  type(['G','1','2'][i],ivory,942.068,y+3.114,-10.163,.402,light)
  type(['COURT','LOFT','PORTER'][i],bone,943.348,y+3.084,-10.162,.213,light)
  for(let j=0;j<3;j++){
   for(const s of B)box(slate,943+s*1.074,y+1.54+j*.09,-10.163,.214,.056,.049,metal)
   box(tealInk,943+(j-1)*.39,y+2.792,-10.182,.366,.14,.054,enamel)
  }
  const lamp=group('Floor repeater '+i,943,y+2.792,-10.149,lift)
  indicator.push(lamp)
  parent=lamp
  box(sun,0,0,0,.316,.095,.024,light)
  for(const s of B){
   parent=lift
   box(brass,943+1.012*s,y+1.228,-10.255,.072,2.452,.114,metal)
   box(slate,943+.913*s,y+1.238,-11.033,.074,2.517,.644,metal)
   const shutter=group('Landing '+i+' / '+(s<0?'west':'east'),943+.45*s,y,-10.688,lift)
   leaves.push({i,s,shutter})
   parent=shutter
   box(algae,0,1.238,0,.903,2.476,.066,metal)
   box(slate,0,1.351,.034,.819,1.757,.031,metal)
   for(let k=0;k<4;k++)box(k===2?ochre:brass,0,.382+.079*k,.054,.891,.022,.019,metal)
   for(let k=-2;k<=2;k++)box(steel,.149*k,1.497,.058,.027,1.372,.019,metal)
   box(brass,-s*.441,1.227,.028,.029,2.449,.065,metal)
  }
  parent=lift
  rod(iron,944.204,y+1.137,-10.218,.25,.076,metal,H)
  rod(cold,944.204,y+1.137,-10.159,.146,.04,light,H)
  for(let j=0;j<7;j++)box(brass,943,y+.004,-10.345-.178*j,1.757,.008,.033,metal)
 }
 parent=car
 box(ink,0,2.664,0,2.719,.127,2.784,metal)
 box(cream,0,2.586,0,1.684,.031,1.601,light)
 box(algae,0,1.301,-1.347,2.72,2.602,.066,tile)
 box(slate,0,1.561,-1.284,1.938,1.37,.045,metal)
 type('MERIDIAN',warm,0,1.814,-1.243,.173,light)
 type('G    1    2',ivory,0,1.386,-1.243,.107,light)
 const carMarker=group('Floor hand',0,1.198,-1.221,car)
 parent=carMarker
 box(sun,0,0,0,.223,.069,.03,light)
 parent=car
 for(const s of B){
  box(iron,s*1.318,1.293,0,.078,2.586,2.67,metal)
  box(mint,s*1.269,1.747,0,.036,1.041,2.318,glass)
  box(brass,s*1.209,1.079,0,.056,.07,2.269,metal)
  for(const j of B)box(gold,s*1.25,1.267,j*1.207,.051,2.53,.049,light)
 }
 for(let k=0;k<5;k++)box(k%2?steel:slate,0,-.043,-1.084+.542*k,2.641,.086,.543,metal)

 // Distinct lives along the back wall. Contents stay within their
 // apartment bays so the common passage never clips a chair or parcel.
 function valise(x,y,z,w,c){
  box(c,x,y+.27,z,w,.522,.487,wood)
  for(const s of B){
   box(ink,x+.31*s*w,y+.275,z,.041,.546,.524,tar)
   box(brass,x+.31*s*w,y+.235,z+.268,.078,.086,.026,metal)
   box(steel,x+.063*s,y+.561,z,.025,.076,.036,metal)
  }
  box(oak,x,y+.594,z,.153,.051,.063,wood)
  box(bone,x,y+.28,z+.253,w*.245,.107,.021,cotton)
 }
 function print(x,y,z,w,c){
  box(walnut,x,y,z,w,.782*w,.073,wood)
  box(ivory,x,y,z+.047,w*.91,w*.69,.029,cotton)
  box(c,x,y,z+.07,w*.817,w*.593,.028,canvas)
  // June saved botanical pattern cards. Each one is embroidered
  // from a different arrangement of leaves and one gold flower.
  if(parent===floors[1]){
   const d=z+.098
   const a=sin(x)*.12
   for(let j=0;j<3;j++){
    const off=(j-1)*.217*w
    const tx=x+off,ty=y+(.123+cos(j*2+x)*.064)*w
    line(gold,.011,tx-.043*w,y-.258*w,d,tx,ty,d,cotton)
    for(let k=0;k<5;k++){
     const sign=k%2?1:-1
     const u=tx-.04*w+.008*w*k,v=y-.24*w+(ty-y+.24*w)*k/5
     ball(j===1?cream:mint,u+.033*sign*w,v+.041*w,d+.016,.048*w,.134*w,.009,canvas,0,0,a-.69*sign)
    }
    for(let k=0;k<6;k++){
     const turn=k*PI/3+a
     ball(j===1?gold:rose,tx-.043*w*sin(turn),ty+.043*w*cos(turn),d+.023,.032*w,.063*w,.013,canvas,0,0,turn)
    }
    rod(j===1?brick:bone,tx,ty,d+.026,.044*w,.011,metal,H)
   }
   return
  }
  if(parent===floors[2]){
   // Salt-silver prints of the harbour after the tide turns.
   const d=z+.098,u=x+.154*w*sin(x)
   rod(linen,u,y+.089*w,d,w*.228,.01,cotton,H)
   for(let j=0;j<8;j++){
    const ty=y-(j*.031+.049)*w
    box(j%2?tealInk:midnight,x,ty,d+.012,w*.817,.034*w,.013,canvas)
    box(j%2?mint:cream,u+.012*w*sin(j*3+x),ty,d+.025,w*(.212-j*.018),.008*w,.003,cotton)
   }
   const tx=x+(u>x?-.21:.21)*w
   box(soot,tx,y-.081*w,d+.032,w*.235,.032*w,.018,wood)
   line(soot,.011,tx,y-.076*w,d+.032,tx,y+.18*w,d+.032,wood)
   for(let j=0;j<14;j++){
    const w0=(.012+.009*j)*w
    box(cream,tx+w0/2,y+(.166-j*.015)*w,d+.032,w0,.015*w,.018,cotton)
   }
   return
  }
  rod(ochre,x+.139*w,y+.101*w,z+.097,w*.253,.01,metal,H)
  for(let j=-5;j<=5;j++){
   const height=w*(.084+.219*rand())
   box(j%2?slate:tealInk,x+.069*w*j,y-w*.291+height/2,z+.114,.063*w,height,.019,metal)
  }
 }
 function table(x,y,z,w,c){
  for(const s of B)for(const k of B)box(iron,x+s*(w/2-.113),y*.5,z+.271*k,.082,y,.089,metal)
  box(c,x,y-.041,z,w,.082,.806,wood)
  box(brass,x,y-.068,z+.412,w,.024,.031,metal)
  shadow(x,.01,z,w+.516,1.532)
 }
 function dresser(x,z,h,c){
  box(c,x,h/2,z,1.644,h,.613,wood)
  for(let k=0;k<5;k++){
   const y=h*(.112+k*.193)
   box(oak,x,y,z+.338,1.548,.172*h,.05,wood)
   for(const s of B)rod(brass,x+.472*s,y,z+.387,.05,.068,metal,H)
  }
 }
 function bed(x,z,c){
  box(oak,x,.241,z,2.278,.443,1.675,wood)
  box(cream,x,.541,z,2.236,.196,1.682,cotton)
  box(c,x-.278,.644,z,1.673,.143,1.711,canvas)
  box(walnut,x+1.139,.637,z,.101,1.253,1.834,wood)
  for(const s of B)ball(linen,x+.834,.715,z+s*.366,.512,.19,.79)
  for(const j of B)box(gold,x+.318+j*.081,.716,z,.061,.019,1.694,cotton)
  shadow(x,.013,z,2.963,2.291)
 }
 function sofa(x,z,c){
  box(oak,x,.141,z,2.486,.26,1.033,wood)
  box(c,x,.734,z-.42,2.452,1.067,.264,canvas,-.125)
  for(const s of B){
   box(c,x+s*1.107,.469,z,.256,.917,1.054,canvas)
   box(c,x+s*.485,.359,z+.126,.947,.228,.869,canvas)
   ball(s===1?bone:rose,x+s*.64,.832,z-.143,.72,.667,.334,cotton,-.268,0,s*.159)
   for(let k=0;k<4;k++)ball(ochre,x+s*(.183+.234*k),1.104,z-.273,.039,.034,.058,enamel)
  }
  shadow(x,.017,z,3.281,1.933)
 }
 function potted(x,y,z){
  rod(algae,x,y+.236,z,.421,.472,enamel)
  rod(cream,x,y+.415,z,.441,.06,enamel)
  rod(oak,x,y+.484,z,.399,.03,wood)
  for(let j=0;j<9;j++){
   const a=tau*j/9,h=.336+.711*rand(),u=.264*sin(a),v=.226*cos(a)
   line(green,.016,x,y+.464,z,x+u,y+.477+h,z+v)
   ball(j%2?mint:green,x+u,y+.472+h,z+v,.158,.446,.088,cotton,.48*cos(a),a,.309*sin(a))
  }
 }
 function bay(x,i,end,offset=0){
  x+=offset
  const c=wallHue[i],lit=glow[i]
  box(c,x,1.975,-12.156,.143,3.949,3.577,i===0?tile:wallpaper)
  box(lineHue[i],x,1.929,-10.318,.196,3.859,.105,metal)
  x-=offset
  if(!end){
   box(tealInk,x+3.429,3.537,-10.311,6.932,.755,.231,wood)
   box(lit,x+3.429,3.134,-10.316,6.813,.038,.121,light)
  }
 }
 for(let i=0;i<3;i++){
  parent=floors[i]
  for(let j=0;j<8;j++){
   const x=887.667+j*6.677
   bay(x,i,false,i===2&&j===6?-1.16:i===1&&j===1?-.442:0)
   const name=i===0?['','PARCELS','LOCKERS','BAGGAGE','DELIVERY','AUTOMATIC','HOLD','PORTER'][j]:
    i===1?['ALTERATIONS','FITTING','CURTAINS','VELVET','FITTING','REPAIRS','SEWING','LINEN'][j]:'ROOM '+(201+j)
   if(name)type(name,bone,x+3.348,3.512,-10.175,.219,light)
  }
  bay(941.08,i,true)
  for(const x of [945.142,950.793])bay(x,i,true)
  for(const x of [891.122,897.8,904.476,911.151,917.832,924.515,931.19,937.854,947.954]){
   lampshade(x,2.742,-11.76,i===2?cold:warm)
   rod(iron,x,3.371,-11.76,.026,1.274)
   halo(i===2?cold:warm,x,2.614,-11.467,1.123,.76)
   shadow(x,.013,-10.658,6.81,1.247)
  }
 }
 parent=floors[0]
 for(const x of [891.122,904.476,911.151,924.515,931.19,937.854,947.954]){
  for(let j=0;j<5;j++){
   const u=x-2.435+j*1.208
   box(iron,u,1.237,-13.225,1.183,2.475,1.366,metal)
   for(let k=0;k<3;k++){
    box(j%2?algae:slate,u,.469+k*.798,-12.515,1.12,.746,.028,enamel)
    box(steel,u,.538+k*.798,-12.455,.513,.064,.096,metal)
    box(bone,u,.366+k*.798,-12.492,.331,.092,.037,cotton)
   }
  }
  if(x===911.151||x===931.19)sofa(x,-11.364,tealInk)
  else for(let j=0;j<4;j++){
   const u=x-1.94+j*1.27
   valise(u,0,-11.142,1.108,[caramel,mallow,moss,indigo][j])
   if(j%2)valise(u+.085,.536,-11.143,.876,slate)
  }
 }
 table(899,1.003,-10.866,3.546,oak)
 table(920,.853,-10.914,1.938,algae)
 print(897.73,1.899,-13.997,2.521,teal)
 potted(896.436,0,-11.158)
 parent=floors[1]
 for(const x of [891.123,897.803,904.476,911.151,917.832,924.515,931.19,937.854,947.954]){
  const reed=x===891.123||x===911.151||x===947.954
  if(reed)sofa(x,-11.411,mallow)
  else if(x!==897.803&&x!==931.19) dresser(x-1.893,-11.244,1.141,walnut)
  print(x,1.728,-13.979,2.981,reed?indigo:algae)
  for(const s of B){
   const u=x===897.803&&s<0?894.397:x+s*2.51
   rod(iron,u,.979,-13.026,.07,1.967)
   rod(brass,u,.041,-13.026,.473,.066)
   loop(ochre,u,1.91,-13.026,.171)
   ball(s<0?bone:plum,u,1.426,-13.026,.553,.833,.371,canvas)
   taper(s<0?bone:plum,u,1.019,-13.026,.609,.501,canvas)
   rod(gold,u,1.186,-13.026,.447,.05,cotton)
  }
 }
 table(895,.946,-10.853,1.368,honey)
 table(930,.938,-10.847,2.031,oak)
 parent=floors[2]
 for(const x of [891.122,897.8,904.476,911.151,917.832,924.515,931.19,937.854,947.954]){
  bed(x-1.307,-12.842,x===917.832?plum:tealInk)
  dresser(x+(x===924.515?1.014:1.846),-13.428,1.186,tealInk)
  print(x+1.599,2.231,-13.951,1.838,blue)
  if(x!==897.8&&x!==931.19)potted(x+(x===924.515?1.179:2.159),0,-11.813)
  if(x===891.122||x===911.151||x===937.854)sofa(x-1.228,-11.115,midnight)
 }
 table(899,.985,-10.865,2.837,walnut)
 table(928,.916,-10.811,1.746,slate)

 const marks=stops.map((x,i)=>target(['West steps','Ruth at the counter','Parcel carousel',
  'June at the form','Sewing machine','Apartment 202','Light table','Public address'][i],
  i,floors[levels[i]],x,0,outdoor(i)?-1.68:-10.69))
 // Postal wax, fibre cord and hand-ruled paper are repeated at both
 // counters. The returned parcel is identifiable by its cut fastening.
 function parcel(x,y,z,w,tied=true){
  box(0xc79f6a,x,y+.091,z,w,.182,.285,canvas)
  box(0xbc8c58,x,y+.187,z,w+.019,.037,.297,canvas)
  if(tied){
   for(const s of B)box(cream,x+s*w*.281,y+.106,z,.009,.212,.305,cotton)
   box(bone,x,y+.101,z,w+.027,.013,.313,cotton)
   rod(red,x,y+.22,z,.063,.016,enamel)
   loop(brass,x,y+.231,z,.039,metal,H)
  }else{
   box(linen,x,y+.209,z,w*.913,.013,.259,cotton)
   box(caramel,x,y+.293,z-.087,w,.231,.017,canvas,-.39)
  }
  box(ivory,x,y+.106,z+.154,w*.409,.102,.011,cotton)
  for(let k=0;k<3;k++)box(ink,x-.018,y+.124-.014*k,z+.161,w*(.268-.041*k),.004,.003,metal)
 }
 function spools(x,y,z,n){
  for(let j=0;j<n;j++){
   const u=x+j*.122
   rod([mallow,blue,teal,brick,sun,linen][j%6],u,y+.084,z,.086,.15,canvas)
   for(const s of B)rod(oak,u,y+.084+s*.077,z,.104,.011,wood)
   rod(brass,u,y+.173,z,.019,.022,metal)
  }
 }
 parent=marks[0]
 // A shallow recessed porch, just wide enough for Grace and her post.
 box(algae,0,2.035,-.329,3.079,4.069,.067,tile)
 box(steel,0,.055,-.011,3.026,.11,.692,metal)
 box(cream,0,2.621,-.079,2.914,.074,.556,light)
 box(tealInk,0,3.251,-.039,3.126,.881,.531,enamel)
 type('MERIDIAN',gold,0,3.24,.259,.361,light)
 for(const s of B){
  box(brass,1.43*s,1.279,0,.089,2.571,.408,metal)
  box(warm,1.43*s,1.434,.21,.032,1.736,.021,light)
 }
 for(const y of [.365,.759,1.01])box(iron,0,y,.378,2.907,.033,.047,metal)
 for(const x of [-1.028,-.612,.656,1.079])box(algae,x,.524,.377,.042,1.049,.052,metal)
 box(iron,.571,1.101,-.007,.078,.361,.218,metal)
 box(steel,.571,1.018,.181,.075,.066,.409,metal)
 for(const s of B)box(iron,-.683+s*.163,.476,.058,.038,.85,.038,metal)
 box(ink,.571,1.293,.112,.566,.344,.119,metal)
 type('04',warm,.572,1.296,.177,.162,light)
 box(oak,-.683,.833,.074,.438,.072,.374,wood)
 parcel(-.673,.87,.069,.339)
 parent=marks[1]
 const signed=group('Parcel at desk',.382,1.008,.046,marks[1])
 parent=signed
 parcel(0,0,0,.411)
 parent=marks[1]
 const keyRack=group('Residents register',-.473,1.007,.026,marks[1])
 keyRack.scale.setScalar(.75)
 parent=keyRack
 box(tealInk,0,.237,0,.694,.481,.102,enamel)
 for(const s of B)box(brass,s*.303,.235,.061,.022,.471,.011,metal)
 for(let j=0;j<4;j++){
  const x=(j-1.5)*.129
  rod(brass,x,.266,.072,.021,.057,metal,H)
  loop(gold,x,.231,.101,.078)
  box(brass,x,.145,.104,.012,.119,.011,metal)
  box(gold,x+.022,.097,.104,.046,.031,.012,metal)
 }
 const docket=['NO ENTRY','PUBLIC WALK','NIGHT KEY','SEALED','SHARED WATCH'].map((s,i)=>{
  parent=group(s,0,.384,.055,keyRack)
  type(s,i===3?torch:ivory,0,0,.017,.051,light)
  return parent
 })
 parent=marks[1]
 box(mint,-.154,1.016,.104,.267,.016,.243,cotton,0,-.153)
 line(ink,.011,-.238,1.033,.041,-.135,1.033,.243)
 // A curved pressurised feeder lifts the selected envelope into view.
 parent=marks[2]
 box(algae,0,1.296,-.163,1.838,.889,.531,enamel)
 box(iron,0,1.316,.11,1.72,.79,.062,metal)
 box(brass,0,1.801,.114,1.648,.157,.049,metal)
 type('MERIDIAN / DISPATCH',ink,0,1.801,.148,.082,metal)
 const letters=[],dials=[]
 function control(i,j,x,y,z){
  const title=(i===6?['LEFT','CENTER','RIGHT']:['I','II','III'])[j]
  const g=group('Dial '+i+' / '+title,x,y,z,marks[i])
  g.userData.index=j
  parent=g
  const w=i===6?.354:.281
  box(ink,0,0,-.016,w,.136,.087,enamel)
  box(brass,0,0,.03,w*.968,.121,.012,metal)
  box(slate,0,0,.041,w*.892,.097,.012,enamel)
  type(title,bone,0,0,.056,.049,light)
  const mark=group('Index '+i+' / '+j,0,.094,.019,g)
  parent=mark
  box(i===4?sun:cold,0,0,.015,w*.772,.016,.036,light)
  dials.push({i,j,g,mark,z})
  parent=marks[i]
 }
 for(let j=0;j<3;j++){
  const x=(j-1)*.547
  rod(brass,x,2.003,-.394,.127,.619)
  rod(silver,x,2.991,-.395,.085,1.28)
  for(const y of [1.902,2.174,2.324])rod(iron,x,y,-.393,.147,.044)
  box(ink,x,1.361,.142,.489,.439,.045,metal)
  box(steel,x,1.322,.189,.456,.037,.059,metal)
  const item=group('Envelope '+j,x,1.355,.194,marks[2])
  letters.push(item)
  parent=item
  box([cream,ivory,bone][j],0,0,0,.398,.216,.029,canvas)
  for(const s of B)line(honey,.004,0,-.022,.019,.198*s,.104,.019,wood,true)
  rod(j===1?brick:algae,0,-.006,.024,.056,.016,enamel,H)
  control(2,j,x,1.054,.219)
 }
 for(const s of B)rod(brass,.876*s,1.314,.152,.038,.758)
 const dialGate=group('Pneumatic carriage',0,1.584,.225,marks[2])
 parent=dialGate
 box(corn,0,0,0,.477,.046,.086,metal)
 for(const s of B)box(brass,.205*s,-.072,0,.041,.137,.072,metal)
 parent=marks[3]
 spools(-.587,.951,.089,4)
 // June's tailoring ticket has two different measures on its faces.
 box(ivory,.281,.957,.141,.404,.016,.302,cotton,0,.107)
 for(let j=0;j<27;j++)box(j%5?ink:brick,.113+j*.012,.969,.227-j*.001,.003,.006,j%5?.027:.043,metal)
 loop(brass,.487,.959,.197,.068,metal,H)
 loop(brass,.558,.959,.197,.068,metal,H)
 line(silver,.011,.555,.959,.181,.466,.959,.031)
 line(silver,.011,.487,.959,.181,.542,.959,.033)
 const returned=group('Returned box',.456,.951,-.125,marks[3])
 parent=returned
 parcel(0,0,0,.351,false)
 // Mending room. The linkage and setting wheel rotate from a common
 // phase; the take-up lever rises with the needle and thread.
 parent=marks[4]
 box(walnut,0,.982,.038,1.626,.088,.53,wood)
 box(ink,0,1.046,.017,1.349,.068,.432,enamel)
 box(silver,-.249,1.088,.063,.379,.017,.237,metal)
 box(mallow,-.128,1.103,.118,.747,.016,.319,canvas)
 box(gold,-.128,1.113,.096,.684,.004,.01,cotton)
 box(midnight,.358,1.356,-.024,.266,.631,.231,enamel)
 box(midnight,.076,1.632,-.022,.869,.218,.246,enamel)
 ball(midnight,.359,1.63,-.031,.343,.284,.256,enamel)
 ball(midnight,.39,1.105,-.014,.463,.214,.276,enamel)
 rod(iron,-.319,1.55,-.009,.177,.361,metal)
 for(const y of [1.403,1.613,1.678])rod(brass,-.319,y,-.009,.187,.021,metal)
 rod(brass,-.307,1.309,-.034,.029,.29)
 box(steel,-.306,1.128,-.006,.082,.034,.133,metal)
 box(brass,.009,1.354,.074,.039,.302,.018,metal)
 loop(brass,.009,1.224,.082,.047)
 line(cream,.005,.009,1.224,.082,-.304,1.113,.088,cotton)
 type('MERCER',gold,.075,1.643,.106,.078,light)
 for(const y of [1.567,1.699])box(gold,.089,y,.112,.58,.008,.014,metal)
 spools(.147,1.741,-.003,2)
 const fly=group('Flywheel',.451,1.558,0,marks[4])
 parent=fly
 loop(brass,0,0,.154,.386)
 loop(steel,0,0,.154,.312)
 rod(ink,0,0,.156,.094,.108,metal,H)
 for(let j=0;j<7;j++)line(brass,.014,0,0,.156,.176*cos(tau*j/7),.176*sin(tau*j/7),.156)
 rod(oak,.122,.047,.207,.044,.109,wood,H)
 const needle=group('Needle bar',-.31,1.275,.082,marks[4])
 parent=needle
 rod(silver,0,0,0,.022,.269)
 rod(steel,0,-.147,0,.007,.058)
 box(brass,.037,.057,.002,.078,.025,.026,metal)
 const gauge=group('Tension spring',.347,1.345,.152,marks[4])
 parent=gauge
 rod(steel,0,0,0,.162,.047,metal,H)
 rod(bone,0,0,.03,.136,.034,enamel,H)
 box(ink,0,.026,.053,.007,.051,.009,metal)
 parent=marks[4]
 path(gold,.004,[[.154,1.844,.046],[.036,1.787,.076],[-.273,1.766,.065],[-.309,1.492,.086],[-.31,1.16,.084]],cotton)
 for(let j=0;j<3;j++)control(4,j,(j-1)*.431,.964,.304)

 parent=marks[5]
 // A small shift clock, cut brass keys and a glass of water.
 rod(iron,-.412,1.212,.072,.317,.127,metal,H)
 rod(cream,-.412,1.212,.151,.281,.044,enamel,H)
 for(let k=0;k<12;k++)box(steel,-.412+sin(tau*k/12)*.113,1.212+cos(tau*k/12)*.113,.176,.007,.026,.005,metal,0,0,-tau*k/12)
 for(const s of B){
  rod(brass,-.412+s*.084,1.035,.072,.021,.095)
  taper(steel,-.412+s*.114,1.36,.073,.115,.077,metal)
 }
 const clock=group('Second hand',-.412,1.212,.185,marks[5])
 parent=clock
 box(brick,0,.046,0,.008,.099,.007,enamel)
 parent=marks[5]
 line(slate,.012,-.411,1.212,.182,-.348,1.187,.182,metal,true)
 line(slate,.008,-.411,1.212,.181,-.473,1.271,.181,metal,true)
 rod(mint,.54,1.117,.12,.127,.249,glass)
 rod(cold,.54,1.073,.12,.114,.157,windows)
 loop(brass,.213,1.014,.171,.116,metal,H)
 for(let k=0;k<4;k++){
  const a=k*.478-.347
  line(brass,.012,.213+sin(a)*.061,1.018,.171-cos(a)*.061,.213+sin(a)*.18,1.018,.171-cos(a)*.18,metal,true)
  box(gold,.213+sin(a)*.162,1.018,.171-cos(a)*.162,.033,.012,.034,metal,0,-a)
 }
 // Three textile views. The travelling loupe reveals a repaired seam.
 parent=marks[6]
 box(iron,0,1.34,-.112,1.581,.851,.31,metal)
 box(0x6ea6b2,0,1.391,.056,1.357,.568,.059,light)
 for(let j=0;j<3;j++){
  const x=(j-1)*.447
  box([indigo,algae,plum][j],x,1.391,.088,.438,.562,.013,canvas)
  for(let k=-8;k<=8;k++){
   line(mint,.004,x+k*.024,1.137,.105,x+k*.024,1.654,.105,cotton,true)
   line(bone,.004,x-.201,1.391+k*.031,.112,x+.201,1.391+k*.031,.112,cotton,true)
  }
  for(let k=0;k<=10;k++){
   const a=x+(k-5)*.036,h=1.353+.052*sin(j*1.16+k*.529)
   line(gold,.009,a,h-.029,.131,a+.026,h+.029,.131,light)
  }
  control(6,j,x,1.006,.208)
 }
 const lens=group('Weave lens',0,1.376,.163,marks[6])
 parent=lens
 loop(brass,0,0,0,.372)
 rod(cream,0,0,0,.352,.019,glass,H)
 box(brass,0,.247,0,.046,.142,.037,metal)
 for(const s of B)box(warm,s*.134,0,.029,.075,.006,.018,light)
 box(brass,0,.337,0,.274,.054,.113,metal)
 parent=marks[7]
 box(iron,0,-.172,-.087,2.803,.344,.961,metal)
 for(const s of B){
  box(slate,s*.764,1.468,-.155,.117,2.936,.249,metal)
  for(let j=0;j<7;j++)box(j%2?gold:ink,s*.764,.211+.104*j,-.011,.124,.097,.046,enamel)
  box(cream,s*.764,1.812,-.016,.049,.874,.031,light)
 }
 box(algae,0,1.356,-.363,1.481,2.712,.132,tile)
 box(ink,0,2.371,-.171,1.373,.478,.119,enamel)
 type('MERIDIAN',cream,0,2.467,-.091,.153,light)
 const relays=['STANDBY','ON AIR','HOUSE ONLY','LINE DOWN','SECOND LINE'].map((name,j)=>{
  parent=group(name,0,2.241,-.091,marks[7])
  type(name,j===3?torch:jade,0,0,0,.095,light)
  return parent
 })
 parent=marks[7]
 const coneVoice=own(new T.CylinderGeometry(.5,.122,1,32,1,true))
 const horn=surface('Oxblood lacquer',.302,.286)
 horn.side=T.DoubleSide
 add(coneVoice,horn,brick,0,1.613,-.06,.852,.524,.852,H)
 loop(gilt,0,1.613,.205,.844)
 rod(soot,0,1.613,-.253,.344,.056,metal,H)
 rod(brass,0,1.613,.018,.077,.491,metal,H)
 const speaker=group('Paging horn',0,1.613,.086,marks[7])
 parent=speaker
 rod(ink,0,0,0,.193,.137,metal,H)
 rod(brass,0,0,.077,.156,.031,metal,H)
 for(const s of B)box(iron,0,.011*s,.099,.107,.006,.01,metal)
 parent=marks[7]
 box(ink,0,.77,-.083,.655,.391,.282,metal)
 rod(steel,0,.773,.096,.179,.091,metal,H)
 rod(red,0,.773,.152,.129,.058,enamel,H)
 type('CALL',ivory,0,.931,.086,.071,light)
 const staff=staff97(marks)
 const rain=own(new T.InstancedMesh(cube,shine('Harbour rain',.31),193))
 rain.name='Salt rain';rain.frustumCulled=false;st.add(rain)
 const rivulets=own(new T.InstancedMesh(cube,windows,221))
 rivulets.name='Window rivulets';rivulets.frustumCulled=false;fronts.add(rivulets)
 const inspection=poolLight('Desk lamp',root,0xffcf91,899,2.167,-9.911,1,4.821)
 const kicker=poolLight('Window rim',root,0x66d5ed,899,2.312,-11.781,.661,3.21)
 for(const {parent:g,g:shape,m,rows} of sets.values()){
  const mesh=own(new T.InstancedMesh(shape,m,rows.length))
  mesh.name=g.name+' / '+m.name
  for(let n=g;n;n=n.parent)if(Number.isInteger(n.userData.site)){mesh.userData={...n.userData,...g.userData};break}
  rows.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color)})
  mesh.computeBoundingSphere();mesh.receiveShadow=!m.isMeshBasicMaterial
  g.add(mesh)
 }
 sets.clear()


 let disposed=false,active=-1,mode=-1,changed=0
 function update(t=0,p={}){
  if(disposed)return
  p??={}
  if(!Number.isFinite(t))t=0
  const id=(n,max,d=0)=>Number.isInteger(n)&&n>=0&&n<=max?n:d
  const site=id(p.site,7,-1),dial=id(p.dial,2,1),wet=!!p.wet,locked=!!p.locked
  const decision=id(p.decision,4),prior=id(p.prior,4),side=id(p.side,2)
  const level=id(p.level,2),height=Number.isFinite(p.height)?8.8*clamp(p.height/8.8):level*4.4
  const opening=Number.isFinite(p.gate)?clamp(p.gate):1
  gate.position.x=locked?895:892.899
  car.position.y=height
  const nearest=Math.round(height/4.4)
  for(const {i,s,shutter} of leaves){
   const local=Math.abs(height-4.4*i)<.002?opening:0
   shutter.position.x=943+(.451+.899*local)*s
  }
  for(const lamp of indicator)lamp.position.x=943+(nearest-1)*.39
  carMarker.position.x=(nearest-1)*.429
  // Only remove rooms separated by the solid second storey floor.
  // All three elevations remain visible from the public walk.
  const interior=p.x>888&&p.x<951&&p.z< -2.2&&p.z> -10.1
  for(const [k,g] of floors.entries())g.visible=!interior||levels[site]===k||(level===2)===(k===2)
  if(active!==site||mode!==dial||changed>t)changed=t
  active=site;mode=dial
  const pulse=sin(PI*clamp((t-changed)/.472))**2
  for(const {g,mark,i,j,z} of dials){
   const chosen=(i===site?dial:1)===j
   mark.visible=chosen
   g.position.z=z-(chosen?.017:0)
  }
  dialGate.position.x=(site===2?dial-1:0)*.547
  letters.forEach((g,i)=>g.position.y=i===(site===2?dial:1)?1.388+.031*pulse:1.312)
  const drive=site===4?(5.62+2.19*dial)*t:0
  gauge.rotation.z=site===4?(1-dial)*.841:0
  fly.rotation.z=drive
  needle.position.y=1.297+.038*cos(drive)
  clock.rotation.z=-Math.floor(t)*tau/60
  lens.position.x=(site===6?dial-1:0)*.447
  signed.visible=side===0
  returned.visible=side===2
  for(let i=0;i<5;i++){
   relays[i].visible=decision===i
   docket[i].visible=prior===i
  }
  speaker.position.z=.086+(decision&&decision!==3?.009*sin(t*31.12):0)
  staff.update(t,{site,decision,side})
  water.position.y=-1.951+(wet?.841:.071)+.053*sin(t*1.132)
  glassLight.opacity=wet?.521:.149
  glass.opacity=wet?.169:.117
  stone.roughness=wet?.24:.67
  rain.visible=rivulets.visible=wet
  if(wet){
   o.rotation.set(.053,0,.149)
   for(let j=0;j<rain.count;j++){
    const x=883+j*.61803%1*78,z=-1.023+j*.38107%1*13.571
    const cover=(Math.abs(x-895)<3.443||Math.abs(x-943)<3.443)&&z<.861
    const v=(j*.379+t*(.876+.059*(j%5)))%1
    rain.setMatrixAt(j,axis(x+.211*v,8.367-v*(cover?4.56:8.172),z,.004,.193,.006))
   }
   rain.instanceMatrix.needsUpdate=true
   o.rotation.set(.018,0,.032)
   for(let j=0;j<rivulets.count;j++){
    const v=(j*.239+t*(.14+.059*(j%5)))%1
    const x=887.713+j*.61803%1*63.337
    const k=(j%3===0&&(Math.abs(x-895)<1.144||Math.abs(x-943)<1.144||x<891.61))?1:j%3
    rivulets.setMatrixAt(j,axis(x+.036*v,4.4*k+2.961-1.875*v,-1.588,.006,.014+.071*v,.006))
   }
   rivulets.instanceMatrix.needsUpdate=true
  }
  const i=site<0?0:site,x=stops[i],h=levels[i]*4.4,z=outdoor(i)?-1.68:-10.69
  inspection.position.set(x-.478,h+2.091,z+.864)
  inspection.color.setHex(i===5||i===6?0x9fdbff:0xffdbb1)
  inspection.intensity=site<0?0:i===0||i===1||i===3||i===5?1.752:1.209
  kicker.position.set(x+.494,h+1.965,z-.746)
  kicker.intensity=site<0?0:.84
  Object.assign(root.userData,{site,dial,prior,decision,side,wet,level,height,gate:opening,locked})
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


export function staff97(marks,port=false){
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
  const pilot=port&&site===3,operator=port&&site===5
  const keeper=!port&&site===0,mender=site===(port?0:3),porter=pilot||site===(port?1:5),surveyor=operator||!port&&site===1
  const name=pilot?'Kit West':operator?'Elsie Shaw':keeper?'Grace Ford':porter?'Omar Bell':mender?'June Ford':'Ruth Ward'
  const root=group(station,name,x,keeper?.106:0,z)
  root.scale.setScalar(.001)
  root.userData.role=pilot?'Launch pilot':operator?'Exchange operator':keeper?'Crossing keeper':porter?'Night porter':mender?'Mender':'Architectural surveyor'
  const chest=group(root,name+' / chest',0,surveyor?995:porter?1007:953)
  const head=group(chest,name+' / head',0,surveyor?624:porter?636:619,surveyor?17:28)
  const gaze=group(head,name+' / eyes',0,-1,0)
  const brows=group(head,name+' / brows',0,14)
  const arms=[]
  const colour=pilot?0x794124:operator?0xba7859:surveyor?0x89432e:porter?0x673720:mender?0xc78864:0xcb8d6b,shade=operator?0x773525:surveyor?0x4b2825:porter?0x321b17:0x7e3e30
  const flush=operator?0xb96659:surveyor?0x99453c:porter?0x914a37:0xc66c4e,tint=operator?0xffcfb1:surveyor?0xb36d43:porter?0xa56645:0xf0b48c
  const hairBase=pilot?0x100e0e:operator?0x938e94:surveyor?0x20151a:porter?0x19141b:mender?0x837878:0x676368,streak=pilot?0x312327:operator?0xede3d7:surveyor?0x684333:porter?0x554844:0xddd7c8
  const jacket=pilot?0x15324b:operator?0x795e8c:surveyor?0x90432b:porter?0x14273d:mender?0x782b42:0xc2872a,edge=pilot?0xda5527:operator?0xbd9ece:surveyor?0x602232:porter?0xad772c:mender?0xca9243:0x29333c,coat=cloth
  const eyeshade=operator?0x437269:pilot?0x4b2b18:surveyor?0x402520:porter?0x311e1c:0x566250
  // Each section is height, half breadth, front, temple and rear depth.
  const sections=porter?[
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
  if(pilot)for(const row of sections){
   const t=ramp(row[0],-119,-38)
   row[1]*=.863+.132*t
   row[2]-=1.8*(1-t)
  }
  if(operator)for(const row of sections){
   row[1]*=1+.143*peak(row[0],-88,21)
   row[2]-=4*peak(row[0],-42,22)
  }
  const ymin=sections[0][0],ymax=sections.at(-1)[0]
 function profile(y,k){
  let j=1
  while(j<sections.length-1&&y>sections[j][0])j++
  const a=sections[j-1],b=sections[j],h=b[0]-a[0],v=clamp((y-a[0])/h)
  const prev=sections[max(0,j-2)],next=sections[min(sections.length-1,j+1)]
  return mix(a[k],b[k],v*v*(3-2*v))+h*v*(1-v)*((1-v)*(b[k]-prev[k])/(b[0]-prev[0])-v*(next[k]-a[k])/(next[0]-a[0]))
 }

  function face(x,y){
   const w=abs(x),k=pilot?1.223:surveyor?1.063:porter?1.428:1.133,u=x/profile(y,1)
   const bridge=x+.84*sin(.085*y),corner=surveyor?24:19
   return mix(profile(y,3),profile(y,2),max(0,1-u*u)**.429)
    +11.41*peak(w,42,16)*peak(y,-22,17)
    -(pilot?2.7:operator?6.6:surveyor?4.46:porter?4.817:6.633)*peak(w,43,17)*peak(y,-51,19)
    -8.52*peak(w,30,16)*peak(y,1,10)+5.68*peak(w,25,21)*peak(y,13,8)
    +2.7*peak(w,27,14)*peak(y,-11,4.9)
    -(surveyor?.91:2.4)*peak(w,30,15)*peak(y,-16,3.3)
    +(surveyor?24.2:porter?16.48:21.2)*peak(bridge,0,10*k)*peak(y,-22,26)
    +18*peak(bridge,0,11.3*k)*peak(y,-35,11)
    +12*peak(abs(bridge),12.7*k,6*k)*peak(y,-37-.038*x,7.3)
    -4*peak(abs(bridge),12*k,5)*peak(y,-42,2.8)
    -2.5*peak(x,0,4)*peak(y,-49,7)
    -(pilot?1.42:operator?7.523:surveyor?5.12:porter?4.515:5.689)*peak(w,corner-.441*(y+46),3)*peak(y,-54,20)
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
   const ear=porter?72:67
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
    const y=h*mix(pilot?-5.22:-4.27,surveyor?5.37:4.62,v)+(surveyor?.54:1.41)*q
    const z=face(x,-1)+1.6+h*(5.7-1.22*(2*v-1)**2)
    return [x,y,z]
   }
   grid(gaze,eyes,26,9,(u,v)=>{
    const [x,y,z]=point(u,v)
    const d=hypot(x-s*30.5,y-(pilot?.74:.11))
    const spark=hypot(x-s*30.5+1.71,y-1.33)<1.05
    const c=spark?0xfff7dd:d<2.94?0x100e0c:d<5.33?eyeshade:d<6.19?black:0xe2d4bc
    return [x,y,z,c,spark?2.88:.91-.32*v**5]
   },s<0)
   for(const j of [0,1]){
    tube(gaze,hair,j?black:shade,path(19,u=>point(u,j)),t=>.41+sin(PI*t)*(j?.58:.29),19,4)
   }
   stroke(s,t=>[16+t*30,6.27+2.93*sin(PI*t),1.03],shade,.47)
   grid(brows,hair,21,4,(u,v)=>{
    const x=s*(10+43*u),y=12+(pilot?6*(1-u)**2:0)+sin(PI*u)*5+u*(s>0?1.2:-1.6)+
     (v-.5)*(keeper?5.2:6.6)*sin(PI*(.12+.88*u))**.72
    return [x,y-14,face(x,y)+1.52+.74*sin(v*PI),surveyor?0x361f28:porter?0x2a2020:0x574941,.87+.19*random()]
   },s<0)
  }
  const lips=group(head,name+' / mouth',0,-62)
  grid(lips,skin,29,9,(u,v,i,j)=>{
   const a=u*2-1,x=a*(surveyor?29.4:porter?31.22:27.94),f=max(0,1-a*a)**.721
   const line=(pilot?-3.2:operator?-1.48:surveyor?.116:1.763)*a*a+.7*a
   const y=line+mix(surveyor?-7:-8,(surveyor?5.74:7.089)+1.39*peak(abs(a),.279,.218),v)*f
   const c=[colour,shade,surveyor?0x954436:porter?0x8d4c48:0xac5a52,flush,shade,0x331a1b,shade,surveyor?0x762b2c:porter?0x69403b:0x834c46,shade,colour][j]
   return [x,y,face(x,y-62)+1.03+f*(.56+3.82*abs(sin(TAU*v))),c]
  })


  function scalp(u,v){
   const a=TAU*(u-.5)
   const y=mix(52-103*(1-cos(a))*.5-14*sin(a)**2+7*sin(a*4),ymax,v)
   const puff=(surveyor?9:porter?5:13)*(1-v**5)
   return [sin(a)*(profile(y,1)+puff),y+v*12,
    profile(y,3)+(abs(profile(y,cos(a)<0?4:2)-profile(y,3))+puff)*cos(a)]
  }
  grid(head,hair,39,14,(u,v)=>[...scalp(u,v),hairBase,.81+.32*random()])
  if(mender){
   // Grey hair drawn into a plait, tortoise readers and needle case.
   for(let j=0;j<44;j++){
    const u=j/44
    tube(head,hair,dye(hairBase,streak,random()*.727),[scalp(u,.01),scalp(u,.251),scalp(u+.041,.552),scalp(u+.074,.829),scalp(u+.088,.974)],4.211,12,5)
   }
   for(let j=0;j<17;j++){
    const v=j/16
    ellipsoid(head,hair,dye(hairBase,streak,.21+.46*random()),-59-v*29+9*(j%2),16-211*v,-73+v*168,20-v*6,16,18,j%2?.626:-.626,10,7)
   }
   for(const s of signs){
    loop(head,rubber,0x733725,t=>[s*(32+25*sin(TAU*t)),-13+16*cos(TAU*t),111-6*sin(TAU*t)],2.73,33)
    tube(head,steel,brass,[[s*56,-9,103],[s*72,-3,78],[s*75,5,5]],1.93)
    for(let j=0;j<3;j++){
     stroke(s,t=>[36+21*t,4+t*(4-j*4),.97],dye(shade,colour,.419),.64)
     stroke(s,t=>[17+27*t,-19-j*3-4*sin(t*PI),.81],dye(shade,colour,.65),.49)
    }
    stroke(s,t=>[17+17*t,-44-29*t,.91],dye(shade,colour,.41),.81)
   }
   tube(head,steel,brass,[[-9,-9,118],[0,-4,122],[9,-9,118]],1.77)
  }else if(surveyor){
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
   if(operator){
    // The operator's headphones are connected to a sprung carbon mic.
    tube(head,steel,teal,[[-91,-5,-6],[-89,78,-11],[-52,135,-33],[0,153,-36],[52,135,-33],[89,78,-11],[91,-5,-6]],6.51,28,9)
    for(const s of signs){
     ellipsoid(head,rubber,black,s*81,-6,-4,15,38,34)
     ellipsoid(head,steel,teal,s*94,-6,-4,12,36,32)
     ellipsoid(head,steel,brass,s*103,-6,-4,6,22,21)
     loop(head,steel,0xe4ac53,t=>[s*(32+25*sin(TAU*t)),21*cos(TAU*t)-3,110-6*sin(TAU*t)],3.124,38)
     for(let i=0;i<3;i++){
      stroke(s,t=>[45+16*t,4-i*5+(4-i*4)*t,1],shade,.562)
      stroke(s,t=>[16+27*t,25+i*6+2*sin(PI*t),.79],dye(shade,colour,.51),.594)
     }
    }
    tube(head,steel,brass,[[101,-6,8],[102,-33,35],[79,-59,91],[38,-72,131]],2.34,18)
    ellipsoid(head,rubber,black,31,-71,132,14,9,9)
   }else{
   tube(head,cloth,orange,[[-78,31,-84],[-78,11,11],[-78,0,56]],3.76,9)
   tube(head,cloth,cream,[[-78,0,56],[-78,-2,68]],v=>3.76*(1-v)+.07,6)
   }
  }else{
   if(porter){
    // Close curls with a clipped temple and a precisely trimmed beard.
    for(let j=0;j<6;j++)for(let i=0;i<23;i++){
     const u=(i+.411*(j%2))/23
     const q=scalp(u,.024+j*.173),temple=abs(u-.5)>.158&&j<2
     ellipsoid(head,hair,dye(hairBase,streak,random()**2*.588),
      q[0],q[1]+(temple?5:4),q[2],temple?6:pilot?16:14,temple?8:pilot?14:12,temple?7:14,.18,7,5)
    }
    if(pilot){
     for(let j=0;j<61;j++){
      const a=j*2.39996,r=sqrt(1-j/64)
      ellipsoid(head,hair,dye(hairBase,streak,random()),67*r*sin(a),91+56*sqrt(1-r*r),85*r*cos(a)-8,14,17,15,.27*sin(a),8,6)
     }
     for(const s of signs)for(let i=0;i<5;i++)stroke(s,t=>[19+9*i+t,10+4*sin(i)+t*5,1.74],hairBase,.94,5)
    }else for(const s of signs){
     for(let j=0;j<14;j++){
      const w=2+j*1.56
      stroke(s,t=>[w+t*4,-48-.157*w-t*8,.97],dye(hairBase,streak,.39*random()),1.24,4)
     }
     for(let j=0;j<62;j++){
      const w=random()*53
      stroke(s,t=>[w*(1-t*.174),-87+.198*w-t*17,1.35],dye(hairBase,streak,.664*random()),1.47,6)
     }
    }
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
  const high=surveyor?995:porter?1007:953
  for(const s of signs){
   const X=s*95
   form(root,cloth,surveyor?0x292b46:porter?0x262635:0x142536,[[64,54,58,0,X],[172,67,66,0,X],[217,56,66,0,X],[337,72,79,-14,X],[425,74,77,20,X],[452,65,71,8,X],[485,73,76,14,X],[621,86,91,-1,X],[793,90,108,2,X],[high,91,104,3,X*.87]],.04,21)
   form(root,rubber,black,[[0,72,129,29,X],[22,73,131,29,X],[31,70,129,29,X],[59,73,126,29,X],[73,70,119,25,X],[105,66,76,-1,X],[153,70,73,0,X],[surveyor?188:166,79,82,1,X],[surveyor?195:171,53,57,0,X]],.01,22)
   for(const h of [32,surveyor?168:142])
    form(root,rubber,surveyor?brown:0x9a5126,[[h,74,h===32?132:82,h===32?29:0,X],[h+9,78,h===32?132:83,h===32?29:0,X]],.01)
  }
  form(chest,skin,colour,[[402,68,66,-18],[502,56,55,-6],[555,56,54,4],[597,64,63,8]])
  form(chest,coat,jacket,[[-173,1,1],[-169,191,141],[-148,198,143],[-12,190,138],[53,175,134],[149,151,126],[194,158,118],[235,155,127],[303,171,151,9],[330,171,153,9],[388,167,135],[428,178,107],[460,158,94],[489,82,79,-9],[490,55,54,-8]],.023,37)

  let pendant
  if(pilot){
   // Inflatable yoke: four separate chambers, sail tape and webbing.
   for(const s of signs){
    for(const [a,b,m] of [[-12,148,126],[157,316,156],[324,415,143],[420,489,91]]){
     form(chest,cloth,0xcb4e22,[[a,55,14,m,s*84],[a+11,71,27,m,s*87],[b-11,76,32,m,s*88],[b,51,17,m,s*86]],.031)
    }
    tube(chest,cloth,0xe07331,[[s*129,385,149],[s*121,468,78],[s*109,477,-44],[s*97,369,-116]],43)
    for(const h of [235,351])tube(chest,cloth,0xffdfa4,[[s*47,h,188],[s*87,h+7,194],[s*138,h+9,164]],10)
   }
   for(const h of [86,209]){
    tube(chest,rubber,black,[[-156,h,141],[-89,h,194],[0,h,189],[89,h,194],[156,h,141]],14)
    ellipsoid(chest,steel,brass,0,h,195,29,21,9)
   }
   pendant=group(chest,name+' / whistle',-94,314,185)
   tube(pendant,steel,silver,[[0,0,0],[-3,-45,15]],7)
   tube(pendant,cloth,cream,[[0,0,0],[-12,89,-21],[26,132,-81]],2.2)
  }else if(operator){
   form(chest,cloth,teal,[[381,105,119,22],[467,96,112,-4],[508,77,79,4]],.037)
   for(const s of signs){
    tube(chest,cloth,edge,[[s*67,442,109],[s*62,325,165],[s*15,203,137],[s*4,-151,148]],11.91)
    tube(chest,cloth,cream,[[s*61,441,114],[s*53,322,177],[s*11,213,143]],2.41)
   }
   for(let i=0;i<6;i++)ellipsoid(chest,steel,brass,12,-104+56*i,158,7,7,6)
   for(let i=0;i<7;i++)ellipsoid(chest,cloth,0xcab2dd,82+20*sin(TAU*i/7),311+20*cos(TAU*i/7),164,9,12,7)
   ellipsoid(chest,steel,brass,82,311,168,13,13,4)
   tube(chest,rubber,black,path(84,t=>[114+6*sin(t*95),623-582*t,14+168*sin(t*2.1)+6*cos(t*95)]),2.7,122,5)
  }else if(surveyor){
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
  }else if(porter){
   form(chest,cloth,0x223349,[[396,131,138,10],[444,111,114,7],[493,88,91,2],[515,77,82,0]],.019)
   form(chest,steel,brass,[[497,85,91,3],[509,84,91,3]])
   for(const s of signs){
    tube(chest,cloth,edge,[[s*51,-143,154],[s*77,263,149],[s*69,406,128],[s*21,486,107]],5.71)
    for(let k=0;k<5;k++)ellipsoid(chest,steel,brass,s*57,-89+k*98,k<3?143:163,9,9,5)
    tube(chest,cloth,edge,[[s*91,469,68],[s*137,465,59],[s*167,442,30]],12)
   }
   pendant=group(chest,name+' / master keys',106,295,145)
   loop(pendant,steel,brass,t=>[31*sin(TAU*t),31*cos(TAU*t)-31,13],4.86,24)
   for(let i=0;i<4;i++){
    const x=i*12-18
    tube(pendant,steel,i%2?silver:brass,[[x,-49,11],[x+6,-91,23],[x+14,-128+i*5,21]],3.55,11)
    ellipsoid(pendant,steel,brass,x+18,-121+i*5,21,8,7,3)
   }
  }else if(mender){
   form(chest,cloth,0x82b49c,[[384,116,131,17],[433,127,137,8],[458,109,113,6],[501,86,89,2],[515,61,75,-3]],.063)
   tube(chest,cloth,0x82b49c,[[-87,481,84],[-59,389,158],[10,322,174],[19,197,155]],22,19,9)
   for(const s of signs){
    tube(chest,cloth,edge,[[s*69,467,93],[s*91,399,136],[s*43,202,139],[s*16,-131,146]],12)
    tube(chest,cloth,cream,[[s*57,455,117],[s*79,394,155],[s*36,205,153],[s*11,-129,151]],3.91)
   }
   pendant=group(chest,name+' / thimble',74,276,158)
   form(pendant,steel,brass,[[-36,18,18],[-27,15,15],[0,12,12],[4,7,7],[5,1,1]])
   for(let j=0;j<5;j++)ellipsoid(chest,cloth,cream,0,-116+71*j,147,7,7,4)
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
   if(keeper||mender){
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


  const phase=mender?2.391:surveyor?1.484:porter?3.178:.613
  function pose(t,p){
   const listening=p.site===site
   const breath=sin(t*1.52+phase),sway=sin(t*1.11+phase)
   const holding=port?(p.side===1&&pilot||p.side===2&&operator):(p.side===1&&surveyor||p.side===2&&mender)
   const gesture=listening?.64+.36*sin(t*1.872+phase):holding?.364:.07
   const nod=sin(t*3.52+phase)*gesture
   const settled=p.decision>0
   const chop=pilot?Math.min(1,Math.abs(p.speed||0))*.039*sin(t*2.41):0
   const blink=peak((t+phase)%4.19,1.8,.078)+.83*peak((t*.81+phase)%8.6,4.6,.094)
   gaze.scale.y=max(.04,1-blink)
   brows.position.y=14+.89*nod+(listening?.76:0)
   lips.scale.y=1+(listening?.14*max(0,sin(t*11.7)*cos(t*4.5)):0)
   lips.position.y=-62+.25*breath+.42*nod
   chest.position.y=high+2.61*breath
   chest.rotation.set(.042+.012*breath+chop,(-.105)+.021*sway,.014*sway)
   head.rotation.z=.044*breath+(settled?.034:-.017)
   head.rotation.x=.01-chop+(pilot&&!settled?.091:0)+.049*nod+.039*breath+(listening?.01:.315)
   head.rotation.y=.073*sway+(-1)*(listening?(porter?.055:surveyor?-.107:.094):.547)
   if(badge)badge.rotation.z=.03*sway
   if(pendant)pendant.rotation.z=.097*sway+.113*gesture
   for(const {arm,elbow,wrist,s} of arms){
    const point=s<0
    const show=gesture*(point?(surveyor?.53:porter?.31:.6):.24)
    arm.rotation.set(-.26-.174*show,.042*sway,s*(.072+.012*breath))
    elbow.rotation.set(-1.216-.64*show+.028*breath,0,-s*(.356+.13*show))
    wrist.rotation.set(.256+.15*nod,s*(.206+.285*show),s*.21*show)
   }
  }
  return {root,pose}
 }
 const actors=[0,1,3,5].map(i=>character(i,marks[i],-.035,port?(i===5?-.285:i===3?-.176:-.121):i===0?-.116:-.292))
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
