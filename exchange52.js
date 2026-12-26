// WEST PIER / manual trunk desk. All switching is break-before-make:
// the instant a lead comes out, neither the bell nor the recorder stays live.
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
const dials=['cabinet','bay','extension'],first=[31,1,0],sizes=[12,12,10]
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k)
export const firstExchange52=()=>({cabinet:31,bay:1,extension:0,source:null,patch:false,mode:'idle',record:false})
export function validExchange52(s){
 return !!s&&typeof s==='object'&&!Array.isArray(s)&&Object.keys(s).length===7&&Object.keys(firstExchange52()).every(k=>own(s,k))&&
  dials.every((k,i)=>Number.isInteger(s[k])&&s[k]>=first[i]&&s[k]<first[i]+sizes[i])&&
  [null,'local','external'].includes(s.source)&&typeof s.patch==='boolean'&&typeof s.record==='boolean'&&
  ['idle','listen','ring'].includes(s.mode)&&(s.mode==='idle'||s.source!==null&&s.patch)&&(!s.record||s.mode==='listen')
}
export const routed52=s=>validExchange52(s)&&s.cabinet===36&&s.bay===10&&s.extension===8&&s.source!==null&&s.patch
export function setExchange52(s,key,value){
 if(!validExchange52(s)||typeof key!=='string'||!own(s,key))return false
 if(s[key]===value)return true
 const pull=key==='source'&&value===null||key==='patch'&&value===false
 if(s.record&&key!=='record'&&!pull)return false
 const next={...s,[key]:value}
 if(dials.includes(key)||key==='source'||key==='patch'){next.mode='idle';next.record=false}
 if(!validExchange52(next))return false
 Object.assign(s,next)
 return true
}
export function turnExchange52(s,key,dir){
 const i=dials.indexOf(key)
 if(i<0||!validExchange52(s)||!Number.isInteger(dir)||Math.abs(dir)!==1)return false
 return setExchange52(s,key,first[i]+(s[key]-first[i]+sizes[i]+dir)%sizes[i])
}

const pi=Math.PI,half=pi/2,tau=2*pi
const cap=x=>Math.max(0,Math.min(1,x))
const ease=x=>(x=cap(x),x*x*(3-2*x))
const turn=x=>Math.atan2(Math.sin(x),Math.cos(x))
// Engraved monoline lettering. Points are XY pairs on a 4 by 6 grid.
// A geometric alphabet keeps brass scales sharp in macro views, even offline.
const cuts={
 A:'002640 1232',B:'00063645443303 3342413000',C:'4536160501103041',D:'00063645413000',
 E:'46060040 0333',F:'000646 0333',G:'45361605011030414323',H:'0006 0343 4640',
 I:'062646 2620 0040',J:'064641301001',K:'0600 0346 1340',L:'060040',M:'0006234640',
 N:'00064046',O:'010516364541301001',P:'00063645443303',Q:'010516364541301001 2240',
 R:'00063645443303 2340',S:'453616050413334241301001',T:'0646 2620',U:'060110304146',
 V:'062046',W:'0610233046',X:'0640 0046',Y:'062346 2320',Z:'06460040',
 '0':'010516364541301001 0135','1':'052620 0040','2':'0516364544010040','3':'063645443313 3342413000',
 '4':'160242 3630','5':'4606033342413000','6':'36160501103041423303','7':'064610',
 '8':'133344453616050413 1302011030414233','9':'00104045361605041343','-':'0343','/':'0046','.':'2021'
}
export function makeExchange52(){
 const root=new T.Group(),assets=new Set(),keep=x=>(assets.add(x),x)
 root.name='West Pier / trunk exchange'
 const views={
  wide:[.296,1.526,2.62,0,1.26,0,43],cabinet:[-.505,1.546,.842,-.445,1.505,.083,42],
  bay:[.04,1.528,.85,0,1.504,.083,42],extension:[.53,1.52,.855,.445,1.505,.083,42],
  patch:[-.113,1.235,1.51,0,.93,.115,39],listen:[-.28,1.193,.921,-.117,1.064,.124,36],
  record:[.36,1.155,.783,.171,1.036,.13,34]
 }
 function group(parent,name,x=0,y=0,z=0){
  const g=new T.Group();g.name=name;g.position.set(x,y,z);parent.add(g);return g
 }
 const black=0x111718,ebony=0x211b1b,teal=0x175453,hull=0x103338,salt=0xe4d9b9,
   gold=0xca934b,copper=0xbc6742,burnt=0x713d2b,chrome=0x96a2a1,red=0x963727,glass=0x123f40
 let seed=367118
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 function texture(size,pixel){
  const data=new Uint8Array(size*size*4)
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
   const i=(y*size+x)*4,v=pixel(x,y,size)
   data[i]=data[i+1]=data[i+2]=255*cap(v);data[i+3]=255
  }
  const tex=keep(new T.DataTexture(data,size,size))
  tex.needsUpdate=true;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter
  tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.generateMipmaps=true
  return tex
 }
 const grain=texture(192,(x,y)=>.76+.21*rand()+.07*Math.cos(3*Math.sin(x*.136)+y*.22))
 const silk=texture(64,(x,y)=>.67+.17*Math.cos((x+y)*tau/16)+.14*Math.cos((x-y)*tau/16))
 silk.repeat.set(2,51)
 const glow=texture(64,(x,y,n)=>Math.max(0,1-2*Math.hypot((x+.5)/n-.5,(y+.5)/n-.5))**3)
 const mat=(roughness,metalness,extras={})=>keep(new T.MeshStandardMaterial({vertexColors:true,metalness,roughness,...extras}))
 const paint=mat(.45,.24,{map:grain}),metal=mat(.31,.59,{map:grain}),hard=mat(.37,.14)
 const ink=keep(new T.MeshBasicMaterial({vertexColors:true})),lit=keep(new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}))
 const V=T.Vector3,tmp=new T.Object3D(),normal=new T.Matrix3(),v=new V(),col=new T.Color(),batches=new Map()
 const cube=keep(new T.BoxGeometry()),round=keep(new RoundedBoxGeometry(1,1,1,1,.079))
 const coin=keep(new T.CylinderGeometry(.5,.5,1,42)),stud=keep(new T.CylinderGeometry(.5,.5,1,10))
 const ring=keep(new T.TorusGeometry(1,.036,6,64))
 // Bake rigid parts per parent/material. Only the dials, meters, clock,
 // lamps, plugs and silk leads need moving draw calls.
 function part(p,g,m,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  const key=p.uuid+'-'+m.uuid
  if(!batches.has(key))batches.set(key,{p,m,pos:[],normal:[],color:[],uv:[],idx:[]})
  const out=batches.get(key),base=out.pos.length/3
  tmp.position.set(x,y,z);tmp.rotation.set(rx,ry,rz);tmp.scale.set(w,h,d);tmp.updateMatrix()
  normal.getNormalMatrix(tmp.matrix);col.set(c)
  const a=g.attributes
  for(let i=0;i<a.position.count;i++){
   v.fromBufferAttribute(a.position,i).applyMatrix4(tmp.matrix).toArray(out.pos,out.pos.length)
   v.fromBufferAttribute(a.normal,i).applyNormalMatrix(normal).toArray(out.normal,out.normal.length)
   out.color.push(col.r,col.g,col.b);out.uv.push(a.uv.getX(i),a.uv.getY(i))
  }
  if(g.index)for(const i of g.index.array)out.idx.push(i+base)
  else for(let i=0;i<a.position.count;i++)out.idx.push(i+base)
 }
 function mesh(p,name,g,m){
  const o=new T.Mesh(g,m);o.name=name;p.add(o);return o
 }
 function bake(){
  for(const b of batches.values()){
   const g=keep(new T.BufferGeometry())
   for(const [key,arr,n] of [['position',b.pos,3],['normal',b.normal,3],['color',b.color,3],['uv',b.uv,2]])
    g.setAttribute(key,new T.Float32BufferAttribute(arr,n))
   g.setIndex(b.idx);mesh(b.p,b.p.name+' / fittings',g,b.m)
  }
  batches.clear()
 }
 const slab=(m,c,x,y,z,w,h,d,a=0,p=root)=>part(p,cube,m,c,x,y,z,w,h,d,0,0,a)
 const plate=(m,c,x,y,z,w,h,d,p=root)=>part(p,round,m,c,x,y,z,w,h,d)
 const disk=(m,c,x,y,z,r,d,p=root,g=coin)=>part(p,g,m,c,x,y,z,2*r,d,2*r,half)
 const rim=(m,c,x,y,z,r,p=root)=>part(p,ring,m,c,x,y,z,r,r,1.15*r)
 function screw(x,y,z,r=.006){
  disk(metal,chrome,x,y,z,r,.006,root,stud)
  slab(paint,black,x,y,z+.00325,r*1.48,r*.24,.001,pi*rand())
 }
 // Stroke quads rather than one material or texture per character.
 const legends=[]
 function print(str,x,y,z,h,color=salt,m=ink){
  legends.push(str)
  const u=h/6,spacing=5.91*u
  const key=root.uuid+'-'+m.uuid
  if(!batches.has(key))batches.set(key,{p:root,m,pos:[],normal:[],color:[],uv:[],idx:[]})
  const out=batches.get(key)
  col.set(color)
  let ox=x-(str.length-1)*spacing*.5-2*u
  for(const letter of str){
   for(const path of (cuts[letter]||'').split(' '))for(let j=0;j<path.length-2;j+=2){
    const x0=ox+path[j]*u,y0=y+(path[j+1]-3)*u,x1=ox+path[j+2]*u,y1=y+(path[j+3]-3)*u
    const dx=x1-x0,dy=y1-y0,r=Math.hypot(dx,dy)
    if(r===0)continue
    const l=.37*u/r,a=dx*l,b=dy*l,i=out.pos.length/3
    out.pos.push(x0-a+b,y0-b-a,z,x1+a+b,y1+b-a,z,x1+a-b,y1+b+a,z,x0-a-b,y0-b+a,z)
    for(let k=0;k<4;k++){out.normal.push(0,0,1);out.color.push(col.r,col.g,col.b);out.uv.push(0,0)}
    out.idx.push(i,i+1,i+2,i,i+2,i+3)
   }
   ox+=spacing
  }
 }
 // Two working shells on an old copper trunk. A brush of worn bright
 // edges is concentrated on the handles and the operator's side.
 plate(paint,hull,0,1.052,-.112,1.623,1.921,.327)
 slab(metal,burnt,0,.104,-.06,1.641,.127,.376)
 plate(hard,black,0,.042,-.068,1.674,.083,.389)
 plate(paint,ebony,0,1.472,.028,1.607,1.19,.089)
 slab(metal,gold,0,2.024,.016,1.636,.024,.168)
 slab(paint,black,0,1.486,.072,1.516,1.051,.022)
 for(const sign of [-1,1]){
  plate(metal,burnt,sign*.8,1.043,-.046,.096,1.983,.355)
  slab(metal,copper,sign*.804,1.042,.136,.019,1.924,.017)
  slab(metal,gold,sign*.787,1.39,.126,.012,1.176,.012)
  for(let i=0;i<12;i++)screw(sign*.772,.199+i*.161,.133,.0074)
  plate(paint,teal,sign*.368,.505,.058,.719,.682,.069)
  slab(metal,burnt,sign*.064,.46,.105,.015,.235,.017)
  plate(metal,gold,sign*.064,.47,.129,.025,.12,.041)
  for(let i=0;i<16;i++){
   slab(paint,black,sign*.344,.224+i*.019,.096,.361,.011,.012)
   slab(metal,0x54817a,sign*.344,.23+i*.019,.103,.354,.003,.009)
  }
  for(let j=0;j<3;j++){
   const path=new T.CatmullRomCurve3([
    new V(sign*(.71+j*.022),.63,.123),new V(sign*(.818+j*.008),.815,.196),
    new V(sign*(.82+j*.008),1.115,.175),new V(sign*(.712+j*.019),1.334,.13),
    new V(sign*(.712+j*.019),1.756,.13),new V(sign*(.739+j*.016),1.846,.084)])
   const thread=keep(new T.TubeGeometry(path,38,.00379,7,false))
   part(root,thread,j===1?lit:metal,j===1?0x65fbdb:copper,0,0,0,1,1,1)
  }
 }
 for(const y of [.871,1.219,1.783,1.994]){
  slab(metal,copper,0,y,.094,1.51,.011,.014)
  slab(metal,gold,0,y+.005,.101,1.49,.0025,.003)
 }
 for(let i=0;i<239;i++){
  const x=(rand()-.5)*1.48,y=[.871,1.219,1.783,1.994][i%4]+(rand()-.5)*.008
  slab(metal,i%5?burnt:salt,x,y,.102,.0016+rand()**3*.018,.00045+.0009*rand(),.001,.26*rand()-.13)
 }
 // A few of the old copper legends have survived the fibre conversion.
 print('WEST PIER',0,.712,.098,.031)
 print('TRUNK SERVICE',0,.66,.098,.019,copper)
 slab(metal,black,0,1.491,.087,1.365,.529,.012)
 const heads=[],numbers=[],lamps=[]
 function lamp(key,x,y,color,r=.012){
  disk(metal,gold,x,y,.116,r*1.41,.021,root,stud)
  disk(hard,black,x,y,.128,r*1.12,.007,root,stud)
  lamps.push({key,x,y,z:.133,r,color:new T.Color(color)})
 }
 const amber=0xffb64d,mint=0x64ffe2,scarlet=0xff4427
 for(let j=0;j<3;j++){
  const k=dials[j],x=(j-1)*.444,y=1.471
  const count=sizes[j]
  disk(metal,burnt,x,y,.103,.202,.016);disk(metal,gold,x,y,.114,.195,.012)
  disk(hard,black,x,y,.121,.185,.015)
  rim(metal,copper,x,y,.128,.185)
  for(let i=0;i<count;i++){
   const theta=tau*i/count,s=Math.sin(theta),c=Math.cos(theta)
   const n=String(first[j]+i)
   print(n,x+.152*s,y+.152*c,.13,.0215)
   slab(ink,salt,x+.128*s,y+.128*c,.131,.0035,.011,.0015,-theta)
   const a=theta+pi/count
   slab(metal,copper,x+.176*Math.sin(a),y+.176*Math.cos(a),.131,.0026,.007,.002,-a)
  }
  for(let i=0;i<4;i++){
   const r=pi*.25+i*half
   screw(x+.20*Math.sin(r),y+.20*Math.cos(r),.117)
  }
  disk(metal,copper,x,y,.139,.112,.034)
  disk(hard,black,x,y,.146,.104,.032)
  const knob=group(root,k+' / selector',x,y,.167)
  disk(hard,ebony,0,0,.013,.091,.053,knob)
  for(let i=0;i<28;i++){
   const r=i*tau/28
   slab(hard,i%2?black:0x4a3730,.091*Math.sin(r),.091*Math.cos(r),.011,.01,.014,.041,-r,knob)
  }
  disk(hard,black,0,0,.039,.079,.012,knob)
  disk(metal,gold,0,0,.05,.017,.009,knob)
  plate(hard,0x463127,0,0,.061,.047,.165,.047,knob)
  slab(ink,salt,0,.074,.086,.009,.069,.004,0,knob)
  heads.push(knob)
  print(k.toUpperCase(),x,1.246,.106,.0186)
  plate(metal,burnt,x,1.724,.105,.179,.083,.028)
  slab(hard,glass,x,1.724,.121,.16,.065,.007)
  for(let col=0;col<2;col++){
   const u=x+(col-.5)*.048
   for(const [dx,dy,vert] of [[0,2,0],[1,1,1],[1,-1,1],[0,-2,0],[-1,-1,1],[-1,1,1],[0,0,0]]){
    numbers.push({x:u+dx*.012,y:1.724+dy*.0116,w:vert ? .004:.021,h:vert ? .019:.004})
   }
  }
  lamp(k,x+.119,1.721,mint)
  screw(x-.12,1.721,.103)
 }
 // Clock hands and needles all have real pivots behind raised brass rims.
 const needles=[]
 for(let j=0;j<2;j++){
  const x=j ? .429:-.429
  plate(metal,copper,x,1.89,.099,.414,.164,.018)
  plate(hard,ebony,x,1.89,.112,.397,.155,.017)
  slab(ink,0xdbbd85,x,1.892,.123,.366,.13,.006)
  for(const side of [-1,1])screw(x+side*.191,1.892,.119)
  for(let i=0;i<=24;i++){
   const theta=(i-12)*.066
   slab(ink,i>19?red:black,x+.138*Math.sin(theta),1.799+.138*Math.cos(theta),.128,
     i%4 ? .0017:.0036,i%4 ? .008:.016,.0013,-theta)
  }
  print(j?'RETURN':'CURRENT',x,1.872,.129,.0145,black)
  const hand=group(root,j?'Return meter':'Line meter',x,1.806,.136)
  slab(hard,red,0,.069,0,.0034,.137,.004,0,hand)
  needles.push(hand)
  slab(hard,ebony,x,1.812,.143,.36,.035,.012)
  print(j?'V':'MA',x,1.818,.151,.0115,gold)
 }
 const clock=group(root,'Station time',0,1.889,.129)
 disk(metal,gold,0,1.889,.105,.096,.031)
 disk(hard,black,0,1.889,.12,.088,.015)
 for(let i=0;i<12;i++){
  const a=tau*i/12
  slab(ink,salt,.076*Math.sin(a),1.889+.076*Math.cos(a),.132,.0036,i%3 ? .007:.014,.002,-a)
 }
 const hands=[0,1,2].map(i=>{
  const o=group(clock,['Hour','Minute','Second'][i],0,0,.006+i*.003)
  const length=[.049,.063,.073][i]
  slab(ink,i===2?copper:salt,0,length*.4,0,i===2 ? .002:.005,length,.002,0,o)
  return o
 })
 disk(metal,copper,0,1.889,.149,.007,.006,root,stud)
 print('W P',-.183,1.882,.104,.023,gold)
 print('07',.181,1.882,.104,.024,gold)
 for(const side of [-1,1]){
  for(let i=0;i<8;i++){
   const y=1.298+i*.061
   lamp((side<0?'feed':'back')+i,side*.676,y,i>5?amber:mint,.0063)
   slab(metal,chrome,side*.731,y,.131,.073,.006,.014)
  }
 }
 // Cloth entry and line jacks. Plugs point down when hanging. When
 // patched, the entire nose is below the faceplate and the grip projects.
 const ports={local:-.57,external:-.381,patch:.515}
 for(const [id,x] of Object.entries(ports)){
  disk(metal,copper,x,1.034,.115,.063,.041)
  disk(hard,black,x,1.034,.14,.049,.017)
  rim(metal,gold,x,1.034,.15,.041)
  disk(metal,chrome,x,1.034,.148,.028,.012)
  disk(hard,black,x,1.034,.155,.021,.006)
  print(id.toUpperCase(),x,1.143,.105,.0157)
  lamp(id,x,1.178,id==='patch'?mint:amber,.009)
  for(const s of [-1,1])screw(x+.069*s,1.034,.11,.005)
 }
 const shunt=group(root,'Call key',-.126,1.03,.133)
 disk(metal,gold,-.126,1.03,.109,.067,.036)
 disk(hard,ebony,-.126,1.03,.132,.058,.025)
 plate(hard,black,0,.032,.028,.031,.112,.036,shunt)
 disk(ink,salt,0,.074,.047,.014,.009,shunt,stud)
 print('IDLE',-.126,.925,.103,.013)
 for(const s of [-1,1]){
  const name=s<0?'LISTEN':'RING',x=-.126+.092*s
  print(name,x,1.143,.104,.017)
  lamp(name.toLowerCase(),x,1.178,s<0?mint:amber)
 }
 print('RECORD',.171,1.143,.104,.017)
 lamp('record',.171,1.178,scarlet)
 disk(metal,copper,.171,1.03,.113,.058,.049)
 disk(hard,black,.171,1.03,.14,.046,.009)
 const key=group(root,'Record lock',.171,1.03,.143)
 disk(metal,gold,0,0,.04,.012,.093,key,stud)
 plate(metal,gold,0,0,.093,.122,.043,.011,key)
 slab(hard,ebony,0,0,.102,.091,.021,.009,0,key)
 print('LINE',.338,.962,.107,.013)
 lamp('line',.338,1.027,mint,.017)
 for(const i of [-1,1])screw(i*.718,.928,.107,.006)
 function lead(sign,index){
  const x=sign*.711,y=1.042
  disk(metal,burnt,x,y,.119,.036,.054)
  disk(hard,black,x,y,.163,.023,.056)
  const name=index?'Line':'Source',plug=group(root,name+' / ivory plug')
  const tint=index?0x137776:0xb44729
  disk(metal,chrome,0,0,-.036,.014,.073,plug)
  disk(metal,gold,0,0,-.077,.0145,.015,plug)
  for(const at of [-.055,-.016])disk(hard,black,0,0,at,.0144,.004,plug)
  disk(metal,gold,0,0,.006,.027,.011,plug)
  disk(hard,tint,0,0,.049,.022,.076,plug)
  disk(hard,black,0,0,.095,.013,.03,plug)
  for(let i=0;i<7;i++)disk(metal,i<6?burnt:chrome,0,0,.018+.009*i,.023,.0024,plug,stud)
  for(let i=0;i<5;i++)disk(metal,copper,0,0,.087+.005*i,.014,.002,plug,stud)
  const guide=Array.from({length:7},()=>new V())
  const curve=new T.CatmullRomCurve3(guide,false,'catmullrom',.45)
  const sides=8,links=38,geo=keep(new T.BufferGeometry()),ids=[]
  const pos=new T.Float32BufferAttribute(new Float32Array(3*(sides+1)*(links+1)),3)
  const norm=pos.clone(),uv=new T.Float32BufferAttribute(new Float32Array(2*(sides+1)*(links+1)),2)
  const centers=Array.from({length:links+1},()=>new V())
  for(let i=0;i<=links;i++)for(let j=0;j<=sides;j++){
   const k=i*(sides+1)+j
   uv.setXY(k,j/sides,i/links)
   if(i<links&&j<sides)ids.push(k,k+1,k+sides+1,k+1,k+sides+2,k+sides+1)
  }
  pos.setUsage(T.DynamicDrawUsage);norm.setUsage(T.DynamicDrawUsage)
  geo.setIndex(ids);geo.setAttribute('position',pos);geo.setAttribute('normal',norm);geo.setAttribute('uv',uv)
  const thread=mesh(root,name+' / braided silk',geo,keep(new T.MeshStandardMaterial({roughness:.68,color:tint,map:silk})))
  thread.frustumCulled=false
  const along=new V(),u=new V(),w=new V(),basis=new V(),normal=new V()
  let slot=null,stroke=0,previous=-1
  return (desired,dt,instant)=>{
   if(instant){slot=desired;stroke=slot?1:0}
   else{
    if(stroke===0)slot=desired
    stroke=cap(stroke+(slot&&slot===desired?1:-1)*dt*2.73)
   }
   if(!instant&&previous===stroke)return
   previous=stroke
   const v=ease(stroke),join=ease((stroke-.72)/.28),reach=ease(stroke/.77)
   const px=sign*.563+(slot?ports[slot]-sign*.563:0)*reach
   const py=.553+(1.034-.553)*reach
   plug.position.set(px,py,.226+.061*v+.035*Math.sin(pi*v)-.131*join)
   plug.rotation.x=-half*(1-ease((stroke-.079)/.58))
   const end=guide[6].set(0,0,.105).applyQuaternion(plug.quaternion).add(plug.position)
   guide[0].set(x,y,.186)
   guide[1].set(x,1.016,.238)
   guide[2].set(x+sign*.011,.833-.039*v,.257+.039*v)
   guide[3].set((x+px)*.5,.737-.116*v,.239+.062*v)
   guide[4].set(px+sign*.04,.777-.011*v,.226+.119*v)
   guide[5].set(px,end.y+.069*(1-v)-.066*v,end.z+.057*v)
   // Parallel transport the circular cross section along the changing
   // catenary and update only the existing position and normal buffers.
   for(let i=0;i<=links;i++)curve.getPoint(i/links,centers[i])
   u.set(1,0,0)
   for(let i=0;i<=links;i++){
    along.subVectors(centers[Math.min(links,i+1)],centers[Math.max(0,i-1)]).normalize()
    w.crossVectors(along,u).normalize()
    u.crossVectors(w,along).normalize()
    for(let j=0;j<=sides;j++){
     const k=i*(sides+1)+j,r=tau*j/sides
     normal.copy(u).multiplyScalar(Math.cos(r)).addScaledVector(w,Math.sin(r))
     basis.copy(centers[i]).addScaledVector(normal,.0085)
     pos.setXYZ(k,basis.x,basis.y,basis.z);norm.setXYZ(k,normal.x,normal.y,normal.z)
    }
   }
   pos.needsUpdate=norm.needsUpdate=true
  }
 }
 const source=lead(-1,0),line=lead(1,1)
 bake()
 root.userData.legends=legends
 const color=new T.Color()
 function array(name,geometry,material,items,scale){
  const inst=keep(new T.InstancedMesh(geometry,material,items.length))
  inst.name=name;root.add(inst)
  items.forEach((e,i)=>{
   const r=e.r?e.r*scale:0
   tmp.rotation.set(0,0,0)
   tmp.position.set(e.x,e.y,e.z?e.z+(scale>1 ? .012:0):.128)
   tmp.scale.set(r||e.w,r||e.h,scale>1 ? .001:r||.001)
   tmp.updateMatrix()
   inst.setMatrixAt(i,tmp.matrix);inst.setColorAt(i,color.setRGB(0,0,0))
  })
  inst.instanceColor.setUsage(T.DynamicDrawUsage)
  return inst
 }
 const basic=keep(new T.MeshBasicMaterial({toneMapped:false}))
 const lenses=array('Status / glass eyes',keep(new T.SphereGeometry(1,12,8)),basic,lamps,1)
 const halo=keep(new T.MeshBasicMaterial({map:glow,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}))
 const spills=array('Status / lens bloom',keep(new T.PlaneGeometry()),halo,lamps,7.25)
 const display=array('Readout / six digits',cube,basic,numbers,0)
 // One short-throw source catches the bevels of the live key and plugs.
 const fill=new T.PointLight(mint,0,.64,1.72)
 fill.name='Patch light';fill.position.set(0,1.18,.31);root.add(fill)
 const segments=[63,6,91,79,102,109,125,7,127,111]
 let dead=false,initialized=false,lastRead=''
 function update(t,s,dt=1/60){
  if(dead||!validExchange52(s)||!Number.isFinite(t)||!Number.isFinite(dt)||dt<0)return false
  const snap=!initialized
  const h=Math.min(.25,dt)
  const spin=(o,angle,speed=22)=>{
   const delta=turn(angle-o.rotation.z)
   if(snap||Math.abs(delta)<.00003)o.rotation.z=angle
   else o.rotation.z=turn(o.rotation.z+delta*(1-Math.exp(-speed*h)))
  }
  const talk=s.mode==='listen',ringing=s.mode==='ring',hit=routed52(s)
  const bell=ringing&&t%3.75<1.49 ? .6+.4*Math.sin(t*32.6):0
  const audio=talk ? .44+.27*Math.sin(12.72*t)+.14*Math.cos(23.47*t):0
  const row=dials.map(k=>String(s[k]).padStart(2,'0')).join('')
  if(row!==lastRead){
   for(let i=0;i<numbers.length;i++){
    const n=segments[Number(row[Math.floor(i/7)])]
    display.setColorAt(i,color.set(n&(1<<(i%7))?mint:0x0c3632))
   }
   display.instanceColor.needsUpdate=true;lastRead=row
  }
  for(let i=0;i<3;i++)spin(heads[i],-tau*(s[dials[i]]-first[i])/sizes[i])
  source(s.source,h,snap);line(s.patch?'patch':null,h,snap)
  spin(shunt,talk ? .907:ringing?-.907:0)
  spin(key,s.record?half:0,15)
  key.position.z=.143-.013*Math.sin(key.rotation.z)
  const face=21*3600+17*60+t
  hands[0].rotation.z=-tau*face/43200;hands[1].rotation.z=-tau*face/3600
  hands[2].rotation.z=-tau*Math.floor(face)/60
  spin(needles[0],.74-(s.source ? .36:0)-.52*audio-.59*bell,12)
  spin(needles[1],.74-(s.patch ? .22:0)-.24*Number(hit)-.72*audio-.89*bell,10)
  const levels={
   cabinet:s.cabinet===36,bay:s.bay===10,extension:s.extension===8,
   local:s.source==='local',external:s.source==='external',patch:s.patch,
   record:s.record,listen:talk,ring:ringing ? .45+.55*bell:0,line:hit
  }
  for(let i=0;i<8;i++){
   levels['feed'+i]=!!s.source&&i<1+5*audio+5*bell
   levels['back'+i]=s.patch&&i<1+2*Number(hit)+4*audio+4*bell
  }
  lamps.forEach((a,i)=>{
   const intensity=Number(levels[a.key])
   lenses.setColorAt(i,color.copy(a.color).multiplyScalar(.035+.965*intensity))
   spills.setColorAt(i,color.copy(a.color).multiplyScalar(.57*intensity))
  })
  lenses.instanceColor.needsUpdate=spills.instanceColor.needsUpdate=true
  fill.color.set(s.record?scarlet:ringing?amber:mint)
  fill.intensity=.01+.043*audio+.049*bell+.019*Number(hit)
  initialized=true
  return true
 }
 function dispose(){
  if(dead)return
  dead=true;root.removeFromParent()
  for(const resource of assets)resource.dispose()
  assets.clear();root.clear()
 }
 update(0,firstExchange52(),0)
 initialized=false
 return {root,update,views,dispose}
}
