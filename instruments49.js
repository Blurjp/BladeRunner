// All handling shots take place at their world positions. The source
// sample, gradual blue bloom, plate and the waterline persist across cuts.
function makeInstruments49(T,door){
 const root=new T.Group(),assets=new Set(),own=a=>(assets.add(a),a)
 const pi=Math.PI,half=pi*.5,clamp=x=>Math.min(1,Math.max(0,x))
 const smooth=x=>(x=clamp(x),x*x*(3-2*x)),box=own(new T.BoxGeometry()),
  roll=own(new T.CylinderGeometry(.5,.5,1,32)),ball=own(new T.SphereGeometry(.5,32,16))
 const stone=own(new T.MeshStandardMaterial({roughness:.57})),glaze=own(new T.MeshStandardMaterial({roughness:.28,metalness:.092})),
  steel=own(new T.MeshStandardMaterial({roughness:.38,metalness:.538}))
 const butter=0xffedc4,ink=0x0a1e2d,azure=0x2347a9,gold=0xde9f4e,red=0xbe351d,metal=0x829797,green=0x105450
 function group(parent,name,x,y,z){
  const g=new T.Group();parent.add(g);g.name=name;g.position.set(x,y,z);return g
 }
 const batches=[]
 const proto=new T.Object3D()
 function part(p,g,m,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  let reg=batches.find(v=>v.g===g&&v.p===p&&v.m===m)
  if(!reg)batches.push(reg={p,m,g,list:[]})
  proto.position.set(x,y,z);proto.rotation.set(rx,ry,rz);proto.scale.set(w,h,d);proto.updateMatrix()
  reg.list.push([proto.matrix.clone(),new T.Color(c)])
 }
 const slab=(p,c,...v)=>part(p,box,stone,c,...v)
 const tube=(p,c,...v)=>part(p,roll,steel,c,...v)
 const oval=(p,c,...v)=>part(p,ball,glaze,c,...v)
 function ring(p,c,x,y,z,r,d,rx=0){
  const geo=own(new T.TorusGeometry(r,d,7,58))
  part(p,geo,steel,c,x,y,z,1,1,1,rx)
 }
 function dish(p,x,y,z,scale=1){
  const m=group(p,'Enamel plate',x,y,z);m.scale.setScalar(scale)
  part(m,roll,glaze,butter,0,0,0,.282,.019,.282)
  oval(m,butter,0,.006,0,.278,.018,.278)
  ring(m,azure,0,.016,0,.133,.006,half)
  ring(m,gold,0,.017,0,.121,.0012,half)
  return m
 }
 const trolley=group(root,'Relief trolley',46.96,0,-2.54)
 for(const side of [-1,1])for(const end of [-1,1]){
  tube(trolley,ink,side*.403,.123,end*.271,.236,.072,.236,half)
  tube(trolley,metal,side*.403,.123,end*.273,.124,.079,.124,half)
  tube(trolley,gold,side*.403,.123,end*.28,.058,.085,.058,half)
  tube(trolley,metal,side*.423,.543,end*.216,.034,.73,.034)
 }
 for(const y of [.239,.866]){
  slab(trolley,green,0,y,0,1.01,.052,.643)
  for(const s of [-1,1])slab(trolley,gold,0,y+.045,.301*s,1.02,.046,.016)
 }
 slab(trolley,ink,0,.368,0,.787,.199,.431)
 for(let i=0;i<13;i++)slab(trolley,metal,(i-6)*.055,.368,-.221,.031,.187,.014)
 for(const s of [-1,1])tube(trolley,metal,.459,1.014,s*.225,.023,.307,.023)
 tube(trolley,red,.459,1.17,0,.055,.496,.055,half)
 const goods=group(trolley,'Ward bag',.169,.9,0)
 const bridge=group(trolley,'Portable bridge',.179,.9,0)
 slab(goods,green,0,.111,0,.445,.22,.338)
 slab(goods,0x3e8276,0,.22,0,.46,.049,.352)
 for(const s of [-1,1])slab(goods,amber49(),s*.132,.114,-.173,.03,.222,.011)
 function amber49(){return 0xc29a63}
 ring(goods,ink,0,.266,0,.062,.011)
 slab(goods,butter,0,.116,-.177,.106,.028,.012);slab(goods,butter,0,.116,-.177,.028,.106,.012)
 for(let i=0;i<3;i++)slab(bridge,metal,0,i*.042+.021,0,.448,.036,.438)
 for(let i=0;i<12;i++)slab(bridge,i%2?gold:ink,0,.133,(i-5.5)*.035,.44,.012,.014)
 for(const s of [-1,1])slab(bridge,green,s*.153,.081,0,.023,.154,.469)
 const tin=dish(trolley,-.246,.937,-.064,.975)
 // A capped service line hangs beneath the sill of the cart. A little
 // fold-out shelf lets the cook swap samples without moving the trolley.
 const tap=group(trolley,'Sea outlet',-.505,.312,-.177)
 slab(tap,green,0,-.034,.011,.335,.028,.307)
 slab(tap,gold,-.161,-.018,.011,.011,.027,.305)
 tube(tap,metal,.105,.307,0,.042,.232,.042,0,0,half)
 tube(tap,gold,0,.274,0,.047,.113,.047)
 oval(tap,gold,0,.308,0,.053,.053,.053)
 for(const x of [.067,.086,.154])tube(tap,gold,x,.307,0,.054,.012,.054,0,0,half)
 tube(tap,ink,0,.219,0,.035,.013,.035)
 tube(tap,metal,.164,.415,0,.05,.223,.05)
 const saucer=dish(tap,0,-.012,0,.72),second=dish(tap,0,-.007,0)
 function cross(p){
  slab(p,red,0,.016,0,.054,.001,.012)
  slab(p,red,0,.016,0,.012,.001,.054)
 }
 cross(saucer);cross(second);cross(tin)
 const drops=group(tap,'Falling blue drops',0,0,0)
 oval(drops,0x206fdf,0,0,0,.017,.029,.017)
 oval(drops,0xbadfff,-.006,.004,-.005,.004,.008,.005)
 const bead=group(tap,'Last drop',0,.211,0)
 oval(bead,0x3485ce,0,-.004,0,.014,.021,.014)
 const sampleA=group(saucer,'Control sample',0,.019,0)
 oval(sampleA,azure,0,.001,0,.223,.005,.223)
 ring(sampleA,0x4d99cb,0,.004,0,.097,.002,half)
 const sampleB=group(second,'Second warm pulse',0,.018,0)
 for(let j=0;j<6;j++)oval(sampleB,j%2?0x12489c:0x2376cc,-.012*j,0,-.007*j,.038-j*.003,.004,.053-j*.003)
 // The guide brings back a different piece of evidence from each errand.
 const proof=['Five punched tickets','Tied laces','Relief bus print','Six empty pouches'].map(name=>
  group(trolley,name,.218,.9,-.019))
 const [tickets,bows,photo,pack]=proof
 for(let j=0;j<5;j++){
  const x=(j-2)*.071
  slab(tickets,j%2?0xe5ae65:butter,x,.002,.056,.065,.004,.159)
  slab(tickets,red,x,.004,.007,.061,.001,.012)
  oval(tickets,ink,x,.005,.109,.015,.002,.015)
  for(let k=0;k<6;k++)slab(tickets,ink,x,.005,.033+k*.009,.044-k*.003,.001,.002)
 }
 // A child's little ink dog drawn across the paper band.
 slab(tickets,butter,0,.003,-.101,.204,.005,.121)
 oval(tickets,ink,0,.006,-.104,.086,.003,.033)
 oval(tickets,ink,.047,.006,-.081,.047,.004,.041)
 oval(tickets,red,.042,.009,-.067,.021,.003,.031)
 for(const s of [-1,1])slab(tickets,ink,.026*s,.006,-.129,.009,.002,.032)
 slab(tickets,ink,-.053,.006,-.088,.036,.002,.008,0,.81)
 for(const s of [-1,1]){
  const x=s*.093
  for(const k of [-1,1]){
   const col=s<0?0xffc141:0xf8dfb3
   ring(bows,col,x+.034*k,.014,.031,.034,.006,half)
   tube(bows,col,x+.024*k,.011,-.049,.011,.168,.011,half,0,.292*k)
   tube(bows,red,x+.047*k,.01,-.135,.013,.032,.013,half,0,.292*k)
  }
  oval(bows,red,x,.015,.031,.029,.021,.024)
 }
 slab(photo,butter,0,.003,0,.366,.004,.232)
 slab(photo,0x273743,0,.006,.012,.34,.002,.184)
 slab(photo,0x728f95,0,.008,.061,.323,.003,.069)
 for(let i=0;i<5;i++){
  const x=(i-2)*.063
  slab(photo,i%2?red:gold,x,.011,.008,.049,.004,.071)
  oval(photo,ink,x,.013,-.031,.058,.004,.042)
  oval(photo,metal,x,.015,-.031,.042,.003,.031)
 }
 slab(pack,0x357876,0,.012,0,.336,.023,.266)
 for(let i=0;i<6;i++){
  const x=(i%3-1)*.098,z=i<3?.058:-.06
  slab(pack,butter,x,.026,z,.085,.011,.094)
  slab(pack,red,x,.033,z,.04,.003,.011);slab(pack,red,x,.033,z,.011,.003,.04)
  ring(pack,0xe9cb8b,x,.035,z*.26,.022,.003,half)
 }
 for(const k of [-1,1])oval(pack,green,.027*k,.057,0,.089,.051,.058)
 const key=group(door||root,'Kitchen key',.97,1.08,.18)
 tube(key,gold,0,0,.079,.018,.186,.018,half)
 ring(key,gold,0,0,.185,.044,.008,.53)
 for(let i=0;i<4;i++)slab(key,gold,.012+i*.0008,0,.031+i*.013,.017+i*.003,.011,.007)
 for(let i=0;i<3;i++)tube(key,metal,0,0,.124+i*.009,.023,.003,.023,half)
 const lever=group(root,'Return lever',40.16,-5.78,-27.52)
 tube(lever,metal,0,0,0,.134,.393,.134,half)
 tube(lever,gold,-.032,.186,0,.028,.39,.028,0,0,.17)
 tube(lever,red,-.066,.402,0,.074,.198,.074,half)
 tube(root,metal,40.495,-5.785,-27.52,.116,.741,.116,0,0,half)
 tube(root,gold,40.422,-5.471,-26.954,.098,.729,.098,0,0,half)
 for(let i=0;i<5;i++)tube(root,metal,40.32+i*.042,-5.471,-26.954,.126,.022,.126,0,0,half)
 tube(root,gold,40.084,-5.542,-26.954,.104,.202,.104)
 tube(root,ink,40.084,-5.635,-26.954,.076,.029,.076)
 slab(root,green,40.177,-6.029,-27.043,.737,.042,1.52)
 const plate=dish(root,40.084,-5.993,-26.954)
 const bloom=group(plate,'Blue starch',0,.016,0)
 for(let i=0;i<9;i++){
  const a=2.398*i
  oval(bloom,i%2?0x2c519b:0x264180,Math.cos(a)*i*.005,.001,Math.sin(a)*i*.005,.119-i*.009,.003,.115-i*.006)
 }
 ring(bloom,azure,0,.002,0,.087,.003,half)
 const stream=group(root,'Backwash',40.084,-5.64,-26.954)
 tube(stream,0x609ab8,0,-.173,0,.021,.353,.021)
 const cord=group(root,'Emergency pull',18.33,-4.49,-24.77)
 const line=group(cord,'Bell rope',0,0,0)
 tube(line,0xb79565,0,-.393,0,.011,.79,.011)
 const grip=group(cord,'Varnished pull',0,-.811,0)
 tube(grip,red,0,0,0,.039,.251,.039,0,0,half)
 for(const side of [-1,1])tube(grip,gold,.122*side,0,0,.044,.012,.044,0,0,half)
 const flour=group(root,'Folded hem',26.7,-5.309,-24.849)
 slab(flour,0x90532e,0,.427,.028,.74,.039,.044)
 const ties=[]
 for(const s of [-1,1]){
  slab(flour,gold,s*.179,.406,-.002,.023,.096,.024,.087)
  tube(flour,ink,s*.179,.419,-.019,.013,.015,.013,half)
  tube(flour,metal,s*.332,.427,.029,.063,.027,.063,0,0,half)
  const line=group(root,'Hoist line',26.7+s*.332,-4.272,-24.82)
  tube(line,0xa18456,0,-.5,0,.009,1,.009);ties.push(line)
 }
 slab(root,0x603c28,26.7,-4.243,-24.82,.953,.062,.077)
 const cloth=own(new T.PlaneGeometry(.484,.84,22,44)),g=cloth.attributes.position
 const original=g.array.slice(),color=own(new T.BufferAttribute(new Float32Array(g.count*3),3))
 cloth.setAttribute('color',color)
 const cotton=own(new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.82}))
 flour.add(new T.Mesh(cloth,cotton))
 const left=new T.Color(0xfff1cb),right=new T.Color(0x1a459a),mix=new T.Color()
 const puddle=own(new T.MeshStandardMaterial({color:0x278795,transparent:true,opacity:.7,roughness:.12,metalness:.3,depthWrite:false}))
 const water=new T.Mesh(box,puddle);root.add(water)
 water.scale.set(7.45,.012,7.37)
 const match=dish(root,17.288,-5.974,-24.867)
 ring(match,azure,0,.017,0,.094,.004,half)
 const witness=dish(root,16.96,-5.985,-24.867,1.096)
 ring(witness,0x397abf,0,.017,0,.094,.004,half)
 // The pair of alignment bands sit just outside the pump plate's rim.
 ring(witness,azure,0,.019,0,.144,.003,half)
 for(const b of batches){
  const m=own(new T.InstancedMesh(b.g,b.m,b.list.length))
  b.list.forEach(([mat,c],i)=>{m.setMatrixAt(i,mat);m.setColorAt(i,c)})
  b.p.add(m)
 }
 let dead=false,phase=0
 function update(t,{at,amount=0,story:b,wet=0,elapsed=0,rain=.5}={}){
  if(dead)return
  const u=smooth(elapsed/.83),location=b?.place
  const back=location==='return',loaded=!b||location==='bay'&&['meet','load','heave','loaded'].includes(at)
  goods.visible=loaded&&b?.rescue!=='ramp';bridge.visible=loaded&&!goods.visible
  tin.visible=!b||location==='bay'
  goods.position.y=bridge.position.y=.896+(at==='heave'?.135*u:at==='loaded'?.135*(1-u):0)
  const item=(b?.guide==='mika'?2:0)+(b?.rescue==='ramp'?0:1)
  proof.forEach((o,i)=>o.visible=back&&item===i)
  const fresh=back&&['streak','other','end'].includes(at)
  const set=!!b&&(location!=='bay'||['control','ready'].includes(at))
  saucer.visible=set&&!fresh
  saucer.position.x=at==='control'?-.137*(1-u):at==='dry'?-.114*u:0
  second.visible=fresh;second.position.x=at==='streak'?-.137*(1-u):0
  sampleA.visible=set&&at!=='dry'
  sampleA.scale.setScalar(at==='control'?.24*u:at==='ready'?.39:1)
  sampleB.scale.setScalar(at==='streak'?smooth((u-.48)*2):1)
  drops.visible=at==='control'&&u>.65||at==='ready'||fresh&&(at!=='streak'||u>.54)
  drops.position.y=.2-.184*((t*1.84)%1)**2
  bead.visible=at==='pipe'||drops.visible
  key.visible=location==='door'&&['key','turn','bolt','open'].includes(at)
  key.rotation.z=-1.48*(at==='key'?amount:1)
  const flow=at==='sample'
  const active=flow?smooth(elapsed/.29)*(1-smooth((elapsed-1.11)/.59)):0
  lever.rotation.z=active*1.43
  plate.position.z=-26.954+(at==='spout'?(1-amount)*.42:0)
  stream.visible=active>.01;stream.scale.set(active+.07,1,active+.07)
  bloom.visible=!!b?.pump||flow;bloom.scale.setScalar(flow?.045+.95*u:1)
  const compared=location==='kitchen'&&!['join','welcome','cook','parcel','receiver','greeting','eggs','rack'].includes(at)
  witness.visible=true
  if(!compared&&!back)witness.position.set(16.24,-5.982,-24.88)
  else witness.position.set(16.96,-5.985,-24.867)
  witness.scale.setScalar(compared||back?1.096:.954)
  match.visible=location==='kitchen'
  match.position.x=17.288-.328*(at==='match'?amount:compared?1:0)
  match.position.y=compared?-5.948:-5.974
  const pull=at==='ring'?Math.sin(pi*smooth(elapsed/1.23)):0
  line.scale.y=1+.257*pull;grip.position.y=-.811-.202*pull
  cord.rotation.z=b?.choice==='bell'?.145*Math.sin(t*5.7)*Math.exp(-elapsed*.85):0
  water.visible=wet>.004
  water.position.set(17,-6.899+.125*wet+.004*Math.sin(t*2.64),-26.51)
  puddle.opacity=.5+.21*wet+.032*Math.sin(t*4)
  const dip=at==='hem'?amount:at==='dip'?1:at==='stain'?1-u*.72:0
  const blue=b?.laundry?1:at==='dip'?u:0
  flour.position.y=-5.309-.746*dip
  for(const rope of ties)rope.scale.y=rope.position.y-flour.position.y-.427
  phase=t*2.04
  for(let i=0;i<g.count;i++){
   const x=original[i*3],y=original[i*3+1],fold=Math.sin(42*x+.37*Math.cos(y*3.56))
   const edge=.104+.012*Math.sin(46*x)+.022*fold
   g.setXYZ(i,x+.012*Math.sin(y*3.35+phase),y,.025*fold+.046*Math.sin(phase+y*6.8)*(.49-y))
   const damp=smooth((edge-y-.43+.031*Math.sin(7*x)-.17*(1-blue))/.044)
   mix.copy(left).lerp(right,blue*damp).multiplyScalar(1-.067*fold*fold)
   if(Math.abs(y+.349)<.011)mix.multiplyScalar(.719)
   color.setXYZ(i,mix.r,mix.g,mix.b)
  }
  g.needsUpdate=color.needsUpdate=true;cloth.computeVertexNormals()
 }
 function dispose(){
  if(dead)return
  dead=true;root.removeFromParent();key.removeFromParent()
  for(const a of assets)a.dispose()
  assets.clear();root.clear()
 }
 return {root,update,dispose,flour,plate,stream,key,water}
}
export {makeInstruments49}
