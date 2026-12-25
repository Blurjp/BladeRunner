// Flight levels. Metres, Y up. The lift opens towards -Z.
// Geometric batching and material helpers adapted from the Window Seat sets.
function inside28(i){
 const names=['Lantern Garage','The Orison','Kestrel Roof','Holloway Bakehouse','Sump Junction','Northglass','Loft 41','Mercy Annex','The Low Room','Rain Market','Meridian Rail','Studio Nine','Low Bell','Cinder Loop','St. Alden','Nine Locks','Hotel Lucent','Dawn Array']
 if(!Number.isInteger(i)||!names[i])throw RangeError('Unknown flight level')
 const stories=[
 // Each row is an object, its location, and a physical trace of one incident.
 [
 ['Trim cradle','Bench 03','Three brass gyros, one smooth bearing. Someone flew the last shift with the other two locked.'],
 ['Night rate','Dispatch','A meter receipt covers a trip of six metres. Under the tip box someone wrote “For the stairs.”'],
 ['Spare pump','Hydraulics','There is a boot print on the pedal. The size matches the little rubber overshoes beside the lift.'],
 ['Tool account','Stores','An apprentice drew a line through “stolen” and wrote “lent to the fourth floor.”']
 ],[
 ['Luggage cart','Reception','The suitcases carry opposite halves of a torn wedding photograph under their name tags.'],
 ['Desk bell','Concierge','A line of felt around the clapper. The night porter has been catching his sleep here.'],
 ['Two glasses','Private bar','One lip print, two sets of initials scratched into the silver. A pair of room keys share a ring.'],
 ['Departure book','Check-out','The last signatures start on different lines and end in the same flourish.']
 ],[
 ['Flight litter','Trauma deck','Someone cut straight through the straps of a new litter. The clips still work.'],
 ['Flight log','Landing desk','The pilot circled the word “walking” and drew a flight of stairs down the margin.'],
 ['Spare mask','Oxygen bay','Its pressure gauge is at zero. The inside smells of oranges and cheap tobacco.'],
 ['Travel case','Recovery','Three folded uniforms, all too big for the name on the claim ticket.']
 ],[
 ['Steam header','Proofing floor','The copper has been polished clean by a hundred palms at exactly shoulder height.'],
 ['Batch ledger','Order window','The same line is added after every total. Six heels, no charge, collect before first light.'],
 ['Warm rack','Bake room','Six loaves have been cut down the middle. The soft crumb has been lifted out in one piece.'],
 ['Lunch tins','Packing','A tiny sealed lunch tin fits neatly into a hollow loaf. A name on the lid reads Wade.']
 ],[
 ['Interlock','Bridge line','Two parallel routes are lit across the tide channel. Only one bridge is still there.'],
 ['Brass token','Night tickets','A token has a hole punched for a string. Its edge is bright where a smaller hand rubbed it smooth.'],
 ['Bridge motor','Relay room','A shoelace holds the spring back. The signal turns green on a dead line.'],
 ['Lost parcels','Platform 6','Someone keeps bringing fresh socks for the coat on the bench.']
 ],[
 ['Transit rings','Sun hall','A paper star stuck to the outer ring brushes the glass once every revolution.'],
 ['Aperture log','Forecasts','Both observers marked rain. One drew the drops climbing back into the clouds.'],
 ['Night glass','Lens room','The barrel is locked at street level. A point of reflected gold appears in a kitchen window.'],
 ['Weather roll','Chart room','The marks are musical notes. One for each time the kitchen light went out.']
 ],[
 ['Rain garden','Winter court','The soil is warm. All the plants lean towards a heating pipe under the tiles.'],
 ['Water table','Caretaker','The tenants pay the water bill in shifts. One shift belongs to a flat with no door.'],
 ['Second kettle','Kitchen','Beans are soaking in two cups. A cotton thread leads from one cup through the wall.'],
 ['Cuttings','Nursery','The leaves are dated in pencil. A plant named for each family that made it across.']
 ],[
 ['Open scanner','Imaging','The last scan caught the ghost of a brass key in a closed fist.'],
 ['Admit slip','Reception','The slip was torn lengthwise to remove the name. Under the carbon it still says “my sister.”'],
 ['Made bed','Ward B','A dent at the foot of the mattress. The visitor sat here long after the patient left.'],
 ['X-ray mount','Diagnostics','A dark crescent lies where the key should be. The radiographer used a coin to cover it.']
 ],[
 ['House piano','Supper club','The top octave has been disconnected. The felt under the keys holds a row of tiny pearls.'],
 ['Dance card','Reservations','One partner is entered ten times in ten different hands. The pencil is still warm.'],
 ['Glass harp','Cellar bar','The glasses are filled to different levels. Tap them in order and you get the opening notes of a waltz.'],
 ['Private booth','Box 04','A bill for one seat and eleven cups of coffee. A pale circle marks the missing ashtray.']
 ],[
 ['Stock pots','Lantern row','The smallest pot boils plain water. Every few minutes somebody brings it a bottle.'],
 ['Milk run','Collections','The list runs from the first floor up to the roof. Each family left a different coloured ribbon.'],
 ['Pearl onions','Soup kitchen','There are no prices. A handwritten sign asks for news of the missing night cook.'],
 ['Parcel shelf','Laundry','A blue ribbon ties a chef’s jacket to a bottle. The hem is heavy with river sand.']
 ],[
 ['Dead clock','Old concourse','A loud click every minute. The minute hand goes back to the same mark.'],
 ['Manual release','Signal desk','Someone rewired the bell across the last live track. Now it rings whenever the wind shifts.'],
 ['Old relay','Power room','The cabinet door still has a railway map inside. Half the lines were drawn with lipstick.'],
 ['Night shelter','Waiting room','The bench is warm. A row of dry footprints stops just short of the wall.']
 ],[
 ['Tape transport','Live room','Two reels run at different speeds. A voice between them keeps trying to pronounce a name.'],
 ['Caller strip','Switchboard','A thumbprint in red ink marks the line usually left open for ships in trouble.'],
 ['Ribbon mic','Booth A','Salt has formed a little white fringe on the grille. The mic was outside last night.'],
 ['Cutting desk','Edit suite','Someone kept the silences and threw the speech away. In each silence, a different foghorn.']
 ],[
 ['Dawn catch','Auction floor','The fish have been sorted by the colour of the thread in their gills. Three lots are empty.'],
 ['Bid counter','Buyers','A bid for a single silver fish was paid in small change by seventeen people.'],
 ['Ice locker','Cold store','The ice holds the shape of a violin case. A strand of bow hair is stuck to the latch.'],
 ['Packing table','Dispatch','A receipt says the buyer took only the thread. The fish went back into the bay.']
 ],[
 ['Fare press','Ticket office','The punch has two teeth. One cuts a neat crescent and the other merely bruises the card.'],
 ['Late service','Information','A child’s drawing of a carriage hangs above the roster. Every seat is occupied by a bird.'],
 ['Card blanks','Print shop','One stack was printed on old sheet music. The conductor marked the rests in blue.'],
 ['Transfer seat','Eastbound','A ticket folded into a swallow rests in a groove between two seats.']
 ],[
 ['Blood carousel','Transfer suite','The vials are empty. Warm paper seals show they came out of the sterilizer minutes ago.'],
 ['Case book','Intake','A porter signed for seven patients in one hand and six passengers in the other.'],
 ['Quiet cot','Isolation','The blanket was tucked around something much smaller than a person. It smells of fresh ink.'],
 ['Tube station','Sample room','A single paper roll inside the carrier lists seven vacant beds at another address.']
 ],[
 ['Gantry model','Harbor control','The little crane swings over a stack of blue containers absent from the official plan.'],
 ['Load slips','Weighbridge','One ton of machine parts lost sixty kilos between the gate and the quay.'],
 ['Flood valve','Pump room','The gauge is dry. Wet handprints on the wheel make a ladder down to the deck.'],
 ['Seal case','Customs','The blue seals are counterfeit. One has a loose milk tooth pressed into the wax.']
 ],[
 ['Mooring model','Cloud salon','A little lead weight hangs from the nose of the liner. It has the shape of a room key.'],
 ['Cabin tags','Steward','The letters fit the brass tags if you read them in a mirror. An old laundry trick.'],
 ['Departure toast','West bar','A flight of glasses waits for a crew whose ship left hours ago. The ice is still whole.'],
 ['Trunk rack','Baggage','The oldest trunk is tied to a new safety harness. The buckles face inwards.']
 ],[
 ['Tracking globe','Perigee','A line of brass pins follows the night side of the planet. One point glows even in daylight.'],
 ['Pulse record','Telemetry','A signal repeats every midnight over the water. The operator labelled it “porch light.”'],
 ['Memory drum','Relay bay','The drum carries a thousand hours of weather and twelve seconds of someone opening a gate.'],
 ['Return seat','Earthward','A folded paper in the harness gives walking directions from the sea wall to a green door.']
 ]]
 const style=stories[i],deco=[1,5,6,8,16].includes(i),medical=[2,7,14,17].includes(i),rail=[4,10,13].includes(i)
 const set=new T.Group(),root=set,loads=[],ams=[],lamps=[],groups=new Map(),resources=new Set()
 const own=o=>{resources.add(o);return o}
 set.name='Flight levels / '+names[i]
 const pi=Math.PI,hp=pi/2,tau=2*pi,pm=[-1,1]
 let seed=19681+i
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const iron=0x3d5360,black=0x101b20,ink=0x06131b,wood=0x875238,gold=0xe6a55a,bronze=0xb47746,tin=0xc8cbc3
 const teal=0x23545b,cyan=0x8efaff,ivory=0xffebce,paper=0xd9bf96,red=0xa04030,amber=0xffc071,white=0xffffff
 function texture(n,name){
  let map
  loads.push(new Promise(ok=>{
   map=own(new T.TextureLoader().load(n,()=>ok(true),undefined,()=>ok(false)))
  }))
  map.name=name;map.colorSpace=T.SRGBColorSpace
  map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4
  map.userData.mimeType='image/jpeg'
  return map
 }
 const plaster=deco?texture(art23(1),'Fan paper'):null,grain=texture(art23(2),'Rosewood')
 const tile=texture(art23(3),'Tile'),alloy=texture(art23(4),'Alloy')
 const photo=(src,name)=>own(new T.MeshBasicMaterial({vertexColors:true,map:texture(src,name)}))
 const vista=photo(i<6?art22(i):i<12?towerImages20[i-6]:frames25[i-12],'Window over '+names[i])
 const frieze=photo(i<6?artwork21[18+i]:i<12?towerImages20[i]:art24(i),names[i]+' / panorama')
 const advert=photo(art22(6+i%6),'Street advertisement')
 const poster=photo(towerImages20[[14,12,15,13,14,15,13,13,12,12,14,12,13,14,15,14,13,15][i]],'Municipal lithograph')
 const fabric=(()=>{
  const data=new Uint8Array(256*256*4)
  for(let i=0;i<65536;i++){
   const f=199+Math.round(31*rnd())+(i%2?8:-8)+((i>>8)%2?11:-11)
   data[i*4]=data[i*4+1]=data[i*4+2]=f;data[i*4+3]=255
  }
  const t=own(new T.DataTexture(data,256,256,T.RGBAFormat));t.wrapS=t.wrapT=T.RepeatWrapping;t.needsUpdate=true
  t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;return t
 })()
 const standard=(roughness,metalness=0,map=null,bumpScale=.0)=>own(new T.MeshStandardMaterial({roughness,metalness,map,
  ...(map&&bumpScale?{bumpMap:map,bumpScale}:{}),vertexColors:true}))
 const paint=standard(.55,.09),metal=standard(.3,.66),brass=standard(.32,.54,alloy,.007),timber=standard(.47,.025,grain,.009)
 const stone=standard(.49,.045,tile,.01),wall=standard(.84,0,plaster,.006),cloth=standard(.89,.0,fabric,.014)
 const bulb=own(new T.MeshBasicMaterial({vertexColors:true})),fixed=own(new T.MeshBasicMaterial({vertexColors:true}))
 const unit=[new T.BoxGeometry(),new T.CylinderGeometry(.5,.5,1,10),new T.SphereGeometry(.5,11,7),new T.PlaneGeometry(),new T.BoxGeometry(1,1,1,3,3,3),new T.CylinderGeometry(.335,.5,1,32,1,true),new T.TorusGeometry(.46,.04,7,48),new T.TorusGeometry(.405,.095,10,44)]
 // Chamfer with a cylindrical tangent through each edge and a smooth corner.
 {
  const {position:p,normal:n}=unit[4].attributes
  const a=new T.Vector3(),b=new T.Vector3(),v=new T.Vector3()
  const round=u=>Math.sign(u)*(Math.abs(u)>.44?.50:.394)
  for(let i=0;i<p.count;i++){
   a.fromBufferAttribute(p,i);a.set(round(a.x),round(a.y),round(a.z))
   b.copy(a).clampScalar(-.394,.394);v.subVectors(a,b).normalize();a.copy(b).addScaledVector(v,.106)
   p.setXYZ(i,a.x,a.y,a.z);n.setXYZ(i,v.x,v.y,v.z)
  }
 }
 let frame=new T.Matrix4(),moving=null
 const tmp=new T.Object3D(),up=new T.Vector3(0,1,0)
 function at(x,y,z,yaw,fn){
  const prev=frame
  frame=prev.clone().multiply(new T.Matrix4().makeRotationY(yaw).setPosition(x,y,z))
  fn();frame=prev
 }
 function part(shape,x,y,z,w,h,d,color,mat=paint,rx=0,ry=0,rz=0,intensity=1,scale=0){
  tmp.position.set(x,y,z)
  if(rx?.isQuaternion)tmp.quaternion.copy(rx);else tmp.rotation.set(rx,ry,rz,'YXZ')
  tmp.scale.set(w,h,d);tmp.updateMatrix()
  const group=moving||groups
  if(!group.has(mat))group.set(mat,[])
  group.get(mat).push([unit[shape],frame.clone().multiply(tmp.matrix),new T.Color(color).multiplyScalar(intensity),scale,w,h,d])
 }
 const box=(...a)=>part(0,...a),tube=(...a)=>part(1,...a),orb=(...a)=>part(2,...a)
 const soft=(...a)=>part(4,...a),plane=(x,y,z,w,h,c,m,rx=0,ry=0,rz=0,k=1,s=0)=>part(3,x,y,z,w,h,1,c,m,rx,ry,rz,k,s)
 function link(x,y,z,a,b,c,w,col,m=metal){
  const v=new T.Vector3(a-x,b-y,c-z),l=v.length()
  tube((x+a)/2,(y+b)/2,(z+c)/2,w,l,w,col,m,new T.Quaternion().setFromUnitVectors(up,v.normalize()))
 }
 function groupMesh(mat,parts,where=set,casts=where!==set){
  let count=0,indices=0
  for(const [g] of parts){count+=g.attributes.position.count;indices+=g.index.count}
  const v=new T.Vector3(),n=new T.Vector3(),normals=new T.Matrix3(),geom=own(new T.BufferGeometry())
  const arrays=[new Float32Array(3*count),new Float32Array(3*count),new Float32Array(2*count),new Float32Array(3*count)]
  const [pos,dir,uv,col]=arrays,idx=count>65535?new Uint32Array(indices):new Uint16Array(indices)
  let offset=0,index=0
  for(const [g,t,c,s,w,h,d] of parts){
   const a=g.attributes
   normals.getNormalMatrix(t)
   for(let i=0;i<a.position.count;i++){
    const j=offset+i
    v.fromBufferAttribute(a.position,i).applyMatrix4(t).toArray(pos,j*3)
    n.fromBufferAttribute(a.normal,i)
    const edge=Math.abs(n.x)>.7,cap=Math.abs(n.y)>.7
    uv[j*2]=a.uv.getX(i)*(s?(edge?d:w)*s:1)
    uv[j*2+1]=a.uv.getY(i)*(s?(cap?d:h)*s:1)
    n.applyNormalMatrix(normals).toArray(dir,j*3);c.toArray(col,j*3)
    if(a.color){
     col[j*3]*=a.color.getX(i)
     col[j*3+1]*=a.color.getY(i)
     col[j*3+2]*=a.color.getZ(i)
    }
   }
   for(let i=0;i<g.index.count;i++)idx[index++]=offset+g.index.array[i]
   offset+=a.position.count
  }
  ;['position','normal','uv','color'].forEach((a,i)=>geom.setAttribute(a,new T.BufferAttribute(arrays[i],i===2?2:3)))
  geom.setIndex(new T.BufferAttribute(idx,1))
  const mesh=new T.Mesh(geom,mat);mesh.name=names[i]+' / '+(mat.map?.name||mat.type)
  mesh.castShadow=casts&&!mat.transparent&&!mat.isMeshBasicMaterial
  mesh.receiveShadow=!mat.isMeshBasicMaterial;mesh.renderOrder=mat.transparent?mat===ao?2:3:0;where.add(mesh)
 }
 function gradient(square){
  const pixels=new Uint8Array(128*128*4)
  for(let j=0;j<128;j++)for(let i=0;i<128;i++){
   const x=(i-63.5)/63.5,y=(j-63.5)/63.5
   const r=square?Math.pow(x**8+y**8,1/8):Math.hypot(x,y)
   const alpha=square?1-T.MathUtils.smoothstep(r,.52,1):Math.max(0,1-r*r)**3
   const off=(j*128+i)*4;pixels[off]=pixels[off+1]=pixels[off+2]=255;pixels[off+3]=Math.round(255*alpha)
  }
  const t=own(new T.DataTexture(pixels,128,128,T.RGBAFormat))
  t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true;return t
 }
 const feather=gradient(false)
 const ao=own(new T.MeshBasicMaterial({transparent:true,map:gradient(true),opacity:.58,depthWrite:false,color:0x070909}))
 const bloom=own(new T.MeshBasicMaterial({transparent:true,map:feather,opacity:.29,blending:T.AdditiveBlending,vertexColors:true,depthWrite:false}))
 const shadow=(x,z,w,d,y=.002)=>plane(x,y,z,w,d,0xffffff,ao,-hp)
 const W=[9,8,8,9,10,8,8,8,9,9,10,8,10,8,8,9,9,9][i],L=10+i%2,H=deco?6.3:rail?6.65:medical?5.1:5.7
 const trim=[0xff9e36,0xffad5c,0xff5541,0xffab5a,0x54fada,0xffc66e,0xffdc89,0x69eef1,0xffcc6a,0xff4726,0xe6b151,0xff7741,0xff7564,0xff393b,0x63deff,0xff983b,0xffcf81,0x6acaff][i]
 const rim=[0x66c8ff,0xff5968,0x8aefff,0x65e6ea,0xcf85ff,0x8ee3ff,0x54edbc,0xffb677,0xff3788,0xffcf5c,0x55b1ff,0x5daaff,0x6feeff,0xf685ff,0xffba55,0x65b6ff,0x9c9eff,0xffa95d][i]
 const enamel=[0xad5b1d,0x652536,0xa1312a,0x964a24,0x10737d,0x9c5c21,0x297861,0x288787,0x731833,0xa32519,0x41657c,0x722e1d,0x237577,0x9c2429,0x386b8d,0xc17c25,0x304176,0x526884][i]
 const panel=deco?brass:metal,tone=deco?ivory:medical?0xd5dbda:0x899499
 const dividingX=[0,.65,-.6,0,.8,0,-.7,.75,0,-.8,.55,0,.9,0,-.7,.8,0,0][i],front=-1.35-((i+1)%3)*.4
 const palette=medical?'ice':rail?'black':deco?'warm':i===9?'pearl':'warm'
 const walls=[],spots=[],spawn=[0,L-2.26]
 const rect=(x,z,w,d)=>walls.push([x,z,w/2,d/2])
 function spot(k,x,z,lookX,lookY,lookZ){
  const [name,room,text]=style[k];spots[k]={x,z,lookX,lookY,lookZ,name,text,room}
 }
 const gloss=standard(.25,.32),rubber=standard(.92,.04)
 const slab=(x,y,z,w,h,d,c=white,m=timber,k=.85)=>box(x,y,z,w,h,d,c,m,0,0,0,1,k)
 const post=(x,z,h=H,w=.16,c=ink)=>box(x,h/2,z,w,h,w,c,metal)
 const halo=(x,y,z,w,h,c,rot=0,p=.55)=>plane(x,y,z,w,h,c,bloom,rot,0,0,p)
 const strip=(x,y,z,w,h,d,c,v=3)=>box(x,y,z,w,h,d,c,bulb,0,0,0,v)
 const key=(x,y,z,c,p,d=9)=>{
  const l=new T.PointLight(c,p,d,2);l.position.set(x,y,z);l.name='Pool '+(lamps.length+1)
  set.add(l);lamps.push([l,p]);return l
 }

 const mats=new Map()
 function graphic(title,tag='',kind='warm'){
  const id=title+tag+kind
  if(mats.has(id))return mats.get(id)
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
  canvas.width=768;canvas.height=192
  const tint={warm:'#ffcb81',ice:'#99effc',acid:'#d3ef5d',red:'#ff5934',pearl:'#fff2d2',black:'#13232b'}[kind]
  ctx.fillStyle=kind==='black'?'#f3a939':kind==='pearl'?'#671b11':'#09171d';ctx.fillRect(0,0,768,192)
  ctx.fillStyle=tint
  ctx.fillRect(10,12,3,168);ctx.fillRect(754,12,3,168)
  for(let x=31;x<746;x+=18){const h=x%5?4:9;ctx.fillRect(x,176-h,2,h)}
  ctx.textAlign='center';ctx.font=(deco?'500 94px Georgia, serif':'bold 87px Arial,sans-serif')
  ctx.fillText(title,384,tag?103:123,690)
  ctx.font='bold 28px monospace';ctx.fillText(tag,384,148,693)
  const tex=own(new T.CanvasTexture(canvas));tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;tex.name=title
  const m=own(new T.MeshBasicMaterial({map:tex,vertexColors:true}));mats.set(id,m);return m
 }
 function sign(x,y,z,w,title,tag='',kind='warm',rot=0){
  box(x,y,z,w+.066,w/4+.066,.066,ink,metal,rot)
  plane(x,y-.035*Math.sin(rot),z+.035*Math.cos(rot),w,w/4,white,graphic(title,tag,kind),rot,0,0,1.45)
 }
 function half(s,fn){at(s*W,0,0,-s*hp,fn)}
 let countParts=0
 const nodes=[]
 function assembly(name,x,y,z,axis,fn,draw){
  const parent=new T.Group();parent.name=name;parent.matrix.copy(frame);parent.matrix.multiply(new T.Matrix4().makeTranslation(x,y,z));parent.matrix.decompose(parent.position,parent.quaternion,parent.scale)
  const pivot=new T.Group();pivot.name='Axis_'+nodes.length
  parent.add(pivot);set.add(parent)
  const saved=frame;frame=new T.Matrix4();moving=new Map();draw()
  for(const [mat,parts] of moving){groupMesh(mat,parts,pivot);countParts+=parts.length}
  const change=(t,v,a)=>{pivot.rotation[axis]=fn(t,v,a)}
  ams.push(change);nodes.push(pivot)
  frame=saved;moving=null
 }
 function bend(points,width,c,m=metal){
  for(let n=1;n<points.length;n++)link(...points[n-1],...points[n],width,c,m)
 }
 function batten(x1,y1,x2,y2,z,w,depth,c,m=metal){
  box((x1+x2)*.5,(y1+y2)*.5,z,Math.hypot(x2-x1,y2-y1)+.006,w,depth,c,m,0,0,Math.atan2(y2-y1,x2-x1))
 }
 const ring=(x,y,z,w,c,m=panel,rx=hp,ry=0,k=1)=>part(6,x,y,z,w,w,w,c,m,rx,ry,0,k)
 const disc=(x,y,z,r,h,c,m=panel)=>part(8,x,y,z,r,h,r,c,m)
 unit.push(new T.CylinderGeometry(.5,.5,1,36))
 function relief(x,y,z,w,h,m,b=1){
  box(x,y,z,w+.22,h+.22,.11,tone,panel)
  box(x,y,z+.065,w+.07,h+.07,.065,ink)
  plane(x,y,z+.103,w,h,white,m,0,0,0,b)
 }
 function lamp(x,y,z,w,c){
  tube(x,(H+y)/2,z,.026,H-y,.026,tin,metal)
  disc(x,y+.15,z,w*.4,.21,bronze)
  part(5,x,y,z,w,.31,w,tone,panel)
  disc(x,y-.133,z,w*.89,.065,c,bulb)
  halo(x,y-.19,z,w*1.8,w*.8,c,0,.82)
 }
 function rivets(x,y,z,n,dx,dy,col=tin){
  for(let j=0;j<n;j++)tube(x+dx*j,y+dy*j,z,.041,.026,.041,col,panel,hp)
 }
 function pilaster(x,d){
  box(x,H/2,d,.36,H,.36,black,panel)
  for(const s of pm)box(x+s*.126,H/2,d+.21,.04,H,.075,tone,panel)
  for(const y of [.36,H-.4])box(x,y,d+.055,.49,.5,.51,tone,panel)
  strip(x,H*.54,d+.193,.078,H-1.85,.066,trim,2.25)
  halo(x,H*.54,d+.25,.81,H-1.3,trim)
 }
 function portal(x,title,n){
  // The lintel clears the head of the actor and the tracking camera.
  const opening=2.66
  slab(x,(H+3.27)/2,0,opening,H-3.27,.26,deco?white:iron,deco?wall:paint)
  for(const s of pm){
   pilaster(x+s*opening/2,0)
   box(x+s*opening*.5,1.63,-.2,.44,3.26,.12,iron,metal)
   for(const h of [.13,2.97])strip(x+s*1.292,h,-.27,.26,.06,.06,rim)
   rectLocal(x+s*opening/2,0,.5,.68)
  }
  box(x,3.27,0,3.1,.2,.52,iron,metal)
  strip(x,3.159,.16,2.41,.045,.069,rim)
  sign(x,3.77,.21,2.8,title,n,palette)
  strip(x,.009,0,2.21,.014,.038,rim,1.2)
  for(const j of pm)box(x,.008,.16*j,2.3,.013,.09,tone,panel)
 }
 function rectLocal(x,z,w,d){
  const p=new T.Vector3(x,0,z).applyMatrix4(frame)
  const turned=Math.abs(frame.elements[0])<.5
  rect(p.x,p.z,turned?d:w,turned?w:d)
 }
 // Shell. Front hall, two through-rooms, after-hours connecting passage.
 const centerX=dividingX,cz=front+1.78,door=s=>(s*W+centerX)/2
 const passage=(front-L)*.5-.12
 function shell(){
  box(0,-.11,0,W*2+.5,.18,2*L+.5,ink,rubber)
  const deck=deco?0x946757:medical?0x8eabad:rail?0x65818a:0x7d898e
  const deckMat=standard(deco?.29:medical?.36:.284,deco?.06:.32)
  deckMat.bumpMap=deco?grain:medical?tile:alloy
  deckMat.bumpScale=deco?.012:medical?.011:.025
  deckMat.roughnessMap=deco?grain:medical?tile:alloy
  deckMat.roughness=.72
  for(let x=-W;x<W;x+=2)for(let z=-L;z<L;z+=2){
   const c=new T.Color(deck).multiplyScalar(.77+rnd()*.22)
   box(x+1,-.034,z+1,1.986,.068,1.986,c,deckMat)
  }
  for(const s of pm){
   rect(s*(W+.06),0,.948,2*L+.5);rect(0,s*(L+.06),W*2+.5,1.006)
   for(const x of [1.68,2.92]){
    box(centerX+s*x,.003,(front+L)/2,.046,.005,L-front,tone,panel)
    for(let z=front+.22;z<L;z+=.75)box(centerX+s*(x+.09),.003,z,.117,.005,.05,tone,panel)
   }
   shadow(s*(W-.18),0,2.2,3*L)
   shadow(0,s*(L-.18),3*W,2.15)
   at(0,0,s*L,s>0?pi:0,()=>{
    slab(0,H/2,-.13,2*W+.5,H,.26,deco?white:iron,deco?wall:paint,.43)
    for(const y of [.15,.91,H-.38])slab(0,y,.06,W*2,y===.91?.072:.24,.15,tone,panel)
    for(let x=-W+1;x<W;x+=2)box(x,H/2,.022,.047,H,.08,tone,panel)
    if(s>0){
     // Return lift.
     for(const u of pm){
      box(u*.708,1.71,.13,1.393,3.42,.13,iron,metal)
      for(let j=0;j<5;j++)box(u*(.15+j*.253),1.72,.21,.048,3.27,.029,tone,panel)
      pilaster(u*1.54,.08)
      relief(u*3.1,2.25,.14,1.29,2.01,u<0?advert:poster)
     }
     sign(0,3.93,.21,3.18,'LIFT','RETURN TO FLIGHT DECK',palette)
    }else for(const u of pm)relief(door(u),2.6,.18,5.51,2.68,vista,1.18)
   })
   // Recessed glazing, canted braces and a parallax layer of rain-lit mullions.
   half(s,()=>{
    const x=s*3.68
    box(0,H/2,-.97,L*2,H,.15,ink)
    for(const u of pm){
     const length=L+u*1.55,d=s*u*length/2-1.55*s
     plane(d,H*.51,-.86,length+.03,H-.22,white,vista,0,0,0,1.36)
    }
    for(const y of [.32,H-.31])box(0,y,-.39,2*L,.66,1.12,iron,metal)
    strip(0,.65,.16,2*L,.04,.042,rim,1.6)
    for(const y of [1.01,H-1])tube(0,y,.035,.065,2*L,.065,tone,panel,0,0,hp)
    for(let j=-L;j<=L;j+=2){
     box(j,H*.5,-.09,.11,H,.4,black,panel)
     box(j,H*.5,.119,.025,H,.027,tone,panel)
     if(rail||i===15||i===17)link(j,.68,-.46,j+1.92,H-.64,-.46,.1,tin)
    }
    for(const z of [front-.2,1.86,6.03]){
     if(z===front-.2||s>0)pilaster(s*z,-.105)
    }
    if(i!==17)for(let k=0;k<84;k++){
     const j=rnd()*(L*2-.24)-L+.11
     box(j,1+(H-2)*rnd(),-.23,.005,.055+rnd()*.42,.006,rim,bulb,0,0,.051,.42)
    }
    if(s<0){
     // Main counter has its own view of the exterior.
     relief(x,2.73,.19,4.64,2.23,frieze,1.42)
     sign(x,4.15,.19,2.55,style[1][1],'01    /    SERVICE',palette)
    }
   })
  }
  // A different floor treatment for each operator, all walkable.
  if(deco){
   const runner=standard(.92,.02,texture(art23(5),'Harbor rug'),.024)
   slab(centerX,.007,4.708,3.01,.012,5.197,white,runner,0)
   for(const s of pm)for(let j=0;j<4;j++){
    const d=1.705+j*.077
    box(centerX+s*d,.008,4.708,.024,.006,5.486,gold,brass)
   }
  }else if(medical){
   for(const s of pm){
    const x=door(s)
    for(const z of [front+.525,2.96,6.32]){
     box(x,.009,z,.12,.009,.76,enamel)
     box(x,.009,z,.67,.01,.126,enamel)
    }
    for(const u of pm)box(x+u*.756,.007,(L+front)/2,.093,.008,L-front,ivory)
   }
  }else if(rail){
   for(const s of pm){
    const x=door(s)
    box(x,.006,front+.72,2.418,.007,.541,enamel)
    for(let j=-5;j<=5;j++)box(x+j*.205,.014,front+.72,.091,.008,.543,amber,paint,0,.252)
    for(let j=0;j<9;j++)box(x,.006,front+1.776+j*.856,.109,.008,.428,paper)
   }
  }else for(const s of pm){
   box(centerX+2.43*s,.005,4.43,.442,.008,8.314,black)
   for(let j=0;j<58;j++)box(centerX+2.43*s,.009,.396+j*.141,.423,.008,.059,iron,metal)
  }
  // Horizontal partition.
  at(0,0,front,0,()=>{
   function span(a,b){
    const x=(a+b)/2,w=b-a
    slab(x,H/2,0,w,H,.26,deco?ivory:iron,deco?wall:paint,.49)
    rectLocal(x,0,w,.673)
    shadow(x,0,w*1.16,1.35)
    for(const y of [.15,H-.43])box(x,y,0,w,.22,.38,tone,panel)
    for(let k=a+.47;k<b-.22;k+=.55){
     box(k,H/2,0,deco?.074:.023,H,.321,tone,panel)
     if(!deco)rivets(k,.55,.162,6,0,.53)
    }
   }
   const a=door(-1),b=door(1)
   span(-W,a-1.33);span(a+1.33,b-1.33);span(b+1.33,W)
   for(const s of pm){
    const k=s<0?2:3
    portal(door(s),style[k][1],s<0?'02   /   WEST':'03   /   EAST')
    relief(s*(W-1.38),2.06,.204,1.39,2.22,s<0?advert:poster)
   }
   // Surface-mounted panels follow the local construction language.
   const mid=(a+b)/2
   rectLocal(mid,.241,b-a-2.66,.776)
   if(medical){
    for(const u of pm){
     box(mid+u*1.95,2.077,.255,.47,3.859,.17,tin,paint)
     for(let n=0;n<14;n++)box(mid+u*1.95,.416+n*.163,.351,.396,.041,.023,iron)
     strip(mid+u*1.95,3.243,.367,.264,.071,.034,enamel)
    }
    box(mid,2.331,.239,2.42,2.66,.15,0x4e6471)
    if(i!==17){
     strip(mid,2.783,.328,.263,1.174,.017,ivory,1.259)
     strip(mid,2.783,.329,1.174,.263,.017,ivory,1.259)
    }
   }else if(rail){
    for(const u of pm)for(let j=0;j<3;j++){
     const y=1.021+j*.51
     tube(mid+u*1.873,1.78,.311,.109,H*.49,.109,iron,panel)
     tube(mid+u*2.098,y,.455,.331,.226,.331,ink,rubber,hp)
     tube(mid+u*2.098,y,.576,.251,.036,.251,j===i%3?trim:0x142c35,j===i%3?bulb:gloss,hp)
    }
   }else if(deco){
    for(let j=-8;j<=8;j++){
     const x=mid+j*.173,h=3.177-.133*Math.abs(j)
     slab(x,h*.5+.341,.235,.163,h,.112,white,timber)
     box(x,h+.34,.275,.163,.064,.139,gold,brass)
    }
   }else{
    for(const s of pm)for(let j=0;j<2;j++){
     const x=mid+(1.071+j*.243)*s
     tube(x,1.943,.284,.117,3.873,.117,j?enamel:tone,panel)
     for(let k=0;k<8;k++)tube(x,.116+k*.473,.284,.141,.052,.141,iron,metal)
    }
   }
   sign(mid,H-.993,.447,4.66,names[i],style[0][1].toUpperCase(),palette)
   for(const u of pm)for(let j=0;j<3;j++){
    const d=1.43+j*.22
    strip(mid+d*u,2.28,.401,.054,2.07+j*.56,.073,trim,2.12)
    halo(mid+d*u,2.28,.473,.55,2.84,trim)
   }
  })
  at(centerX,0,passage,hp,()=>{
   for(const s of pm){
    const w=(s>0?L+passage:front-passage)-1.33,x=s*(1.33+w/2)
    slab(x,H*.5,0,w,H,.23,medical?tone:iron,deco?timber:paint)
    rectLocal(x,0,w,.33)
    for(const u of pm)at(x,0,.126*u,u<0?pi:0,()=>relief(0,2.04,.015,1.02,1.6,poster))
   }
   portal(0,style[2][1],'STAFF PASSAGE')
  })
  // Ceiling and roof plant.
  box(0,H+.16,0,2*W,.32,2*L,ink)
  for(let x=-W;x<=W;x+=.71)box(x,H-.067,0,.17,.134,L*2,deco?wood:iron,deco?timber:metal)
  for(let z=-L+.53;z<L;z+=3.12){
   box(0,H-.205,z,W*2,.23,.39,tone,panel)
   for(const s of pm)strip(door(s),H-.33,z,W*.64,.04,.051,z<front?rim:trim,1.86)
  }
  for(const s of pm)for(let n=0;n<3;n++){
   const x=s*(W-.75-n*.297)
   tube(x,H-.56,0,.216,L*2,.216,n===2?enamel:tone,panel,hp)
   for(let z=-L;z<L;z+=1.69)tube(x,H-.56,z,.242,.083,.242,iron,metal,hp)
  }
  for(const s of pm)for(const z of [1.34,5.82,-5.4])lamp(door(s),z<0?3.3:3.77,z,.96,s>0?rim:trim)
  // The central canopy echoes the silhouette of its own building.
  if(deco||medical||i===0){
   for(let j=0;j<3;j++){
    const d=(medical?2.34:3.07)+.59*j,h=H-.974+j*.196,az=cz+3.04
    ring(centerX,h,az,d,tone)
    ring(centerX,h-.082,az,d-.17,trim,bulb,hp,0,2.74)
    for(const s of pm)link(centerX+s*d*.44,h,az,centerX+s*d*.44,H,az,.039,tone)
   }
  }else if(i===9){
   for(let k=0;k<6;k++)for(let j=0;j<5;j++){
    const x=k*2.46-6.15,z=j*1.92+.34,y=3.38+.26*Math.sin(k+j)
    tube(x,(H+y)/2,z,.02,H-y,.02,black)
    orb(x,y,z,.54,.76,.54,(j+k)%4?trim:ivory,bulb,0,0,0,1.55)
    for(let m=-3;m<=3;m++)disc(x,y+.096*m,z,.554*Math.sqrt(1-(m*.24)**2),.016,red,metal)
    disc(x,y-.394,z,.24,.091,ink);halo(x,y,z+.27,1.24,1.52,trim)
   }
  }else for(const s of pm)for(let j=0;j<6;j++){
   const x=s*(2.4+j*.9)
   link(x,H-.8,cz,x+s*.86,H-1.49,cz,.1,tone)
   link(x,H-1.49,cz,x+s*.86,H-.8,cz,.1,tone)
   for(const y of [H-.8,H-1.49])box(x+s*.43,y,cz,.9,.084,.22,tone,panel)
  }
 }
 // Practical furnishings are authored in local metres. Each module has one
 // conservative solid footprint and an open approach on the positive Z side.
 function crate(x,y,z,w,h,d,c=enamel,casework=false){
  soft(x,y+h*.5,z,w,h,d,c,casework?cloth:paint)
  for(const s of pm){
   box(x+s*.31*w,y+h*.5,z,.032,h+.019,d+.024,casework?bronze:iron,panel)
   box(x,y+h*.5+s*h*.3,z,w+.019,.028,d+.038,tone,panel)
   box(x+.11*s,y+h+.06,z,.033,.12,.054,ink)
  }
  box(x,y+h+.107,z,.248,.031,.054,black)
  box(x,y+h*.54,z+d*.5+.012,.23,.097,.012,paper)
 }
 function base(w=3,d=1.1,h=.88,c=enamel){
  box(0,.072,0,w-.19,.144,d-.15,black,metal)
  slab(0,h/2,0,w-.082,h-.076,d-.042,c,deco?timber:paint)
  slab(0,h-.043,0,w,.086,d,tone,panel)
  for(const s of pm){
   box(0,.186,s*(d*.5-.011),w-.16,.03,.024,tone,panel)
   for(let n=0;n<Math.ceil(w);n++){
    const dw=(w-.18)/Math.ceil(w),x=(n-(Math.ceil(w)-1)*.5)*dw
    box(x,h*.53,s*(d*.5-.012),dw-.024,h-.336,.052,black,metal)
    slab(x,h*.53,s*(d*.5+.018),dw-.055,h-.382,.061,deco?ivory:c,deco?timber:paint)
    box(x,h-.276,s*(d*.5+.061),dw*.48,.046,.047,tone,panel)
   }
  }
 }
 function paperStack(x,y,z){
  for(let j=0;j<7;j++)box(x+(rnd()-.5)*.058,y+.006+j*.012,z+(rnd()-.5)*.061,.287,.01,.371,j%2?paper:ivory,paint,0,rnd()*.4-.2)
  box(x+.12,y+.089,z,.022,.018,.22,black,panel,0,.3)
 }
 function consoleAt(x,y,z,w=1){
  at(x,y,z,0,()=>{
   soft(0,.066,0,w,.132,.55,iron)
   soft(0,.316,-.084,w*.93,.56,.23,black,metal,-.19)
   box(0,.31,.031,w*.79,.396,.024,0x102832,paint,-.19)
   for(let j=0;j<14;j++){
    const h=.024+rnd()*.219
    box((j-6.5)*w*.046,h*.5+.2,.081-h*.102,.022,h,.021,j%4?rim:amber,bulb,-.19)
   }
   for(let k=0;k<12;k++)box((k-5.5)*w*.069,.142,.185,w*.049,.03,.068,k%4?tin:trim,k%4?paint:bulb)
  })
 }
 function trolley(){
  for(const s of pm)for(const u of pm){
   tube(s*1.05,.126,u*.41,.214,.115,.214,black,rubber,hp)
   tube(s*1.05,.126,u*.41,.092,.122,.092,tin,panel,hp)
   link(s*1.05,.128,u*.41,s*1.05,.44,u*.41,.049,tone)
  }
  soft(0,.324,0,2.6,.192,1.19,tone,panel)
 }
 function luggage(){
  trolley()
  for(const s of pm){
   bend([[s*1.22,.41,0],[s*1.22,1.76,0],[s*.87,2.08,0],[0,2.08,0]],.068,ivory,brass)
   orb(s*1.22,1.76,0,.098,.098,.098,bronze,brass)
  }
  orb(0,2.176,0,.19,.22,.19,ivory,brass)
  crate(-.4,.424,0,1.23,.6,.96,wood,true)
  crate(-.4,1.05,0,1,.44,.67,iron,true)
  crate(.638,.424,0,.746,1.05,.948,enamel,true)
  box(.58,1.284,.494,.156,.227,.017,paper,paint,0,0,-.31)
 }
 function cot(){
  trolley()
  for(const s of pm){
   link(-1,.384,s*.38,.86,.833,s*.38,.082,tin)
   link(1,.384,s*.38,-.86,.833,s*.38,.082,tin)
   box(0,.539,s*.486,1.11,.267,.102,enamel)
   bend([[-.93,.87,s*.548],[-.93,1.245,s*.548],[.98,1.245,s*.548],[.98,.865,s*.548]],.037,tin)
  }
  soft(0,.81,0,2.47,.113,1.08,tin,metal)
  soft(0,.951,0,2.39,.18,1.008,ivory,cloth)
  soft(-.868,1.112,0,.55,.16,.855,white,cloth,0,.11)
  soft(.341,1.056,0,1.46,.153,1.042,enamel,cloth)
  for(const x of [.668,-.15])box(x,1.076,0,.07,.127,1.072,ink,rubber)
  tube(1.103,1.62,-.46,.033,1.69,.033,tin)
  box(.982,2.44,-.46,.29,.028,.026,tin,metal)
  soft(.904,2.153,-.46,.217,.438,.099,0xc3fcfa,paint)
  bend([[.904,1.962,-.46],[.76,1.54,-.35],[.595,1.132,-.24]],.017,tin)
 }
 function bench(){
  for(const s of pm){
   box(s*1.18,.31,0,.074,.62,.81,tone,panel)
   box(s*1.18,.706,0,.14,.202,1,wood,timber)
  }
  box(0,.325,0,2.48,.17,.88,ink)
  for(let j=-1;j<=1;j++){
   soft(j*.743,.511,.051,.727,.22,.866,enamel,cloth)
   soft(j*.743,.964,-.353,.727,.914,.21,enamel,cloth,-.185)
   for(let k=-1;k<=1;k++)soft(j*.743+k*.192,1,-.254,.064,.778,.046,deco?wood:iron,cloth,-.185)
  }
  paperStack(.78,.628,.14)
 }
 function plant(x,y,z,h=1.5){
  tube(x,y+.208,z,.499,.416,.499,iron,paint)
  disc(x,y+.426,z,.555,.067,tone)
  disc(x,y+.463,z,.482,.027,0x302010,rubber)
  for(let j=0;j<12;j++){
   const a=j*2.4,len=(.17+rnd()*.285),dx=Math.cos(a)*len,dz=Math.sin(a)*len,b=y+.46+h*(.28+rnd()*.61)
   link(x,y+.41,z,x+dx,b,z+dz,.024,0x438758,paint)
   orb(x+dx,b,z+dz,.185,.076,.593,j%3?0x49965b:0x90b077,paint,.64,hp-a,.15)
  }
 }
 function arbor(){
  base(3,1.29,.59)
  for(let j=-1;j<=1;j++)plant(j*.95,.59,0,1.21+rnd()*1.07)
  for(let s of pm)tube(1.43*s,1.801,-.483,.055,2.42,.055,tone,panel)
  box(0,2.969,-.482,2.97,.139,.35,iron,metal)
  strip(0,2.891,-.47,2.819,.044,.286,0xb1eeae)
 }
 function bar(){
  base(3.15,1.146,.98)
  for(let j=0;j<3;j++){
   const h=.98+j*.45
   box(0,h,-.321,2.95,.039,.41,tone,panel)
   strip(0,h+.068,-.513,2.898,.106,.052,trim,1.6)
   for(let k=-5;k<=5;k++){
    const x=k*.247,c=[0x72512d,0x893e20,0x356658,0x384a4b][Math.floor(rnd()*4)],f=.142+rnd()*.092
    tube(x,h+f*.5+.025,-.307,.124,f,.124,c,gloss)
    tube(x,h+f*.61+.025,-.307,.126,.072,.126,k%3?ivory:gold)
    tube(x,h+f+.071,-.307,.049,.106,.049,c,gloss)
    tube(x,h+f+.146,-.307,.052,.043,.052,gold,brass)
   }
  }
  for(let n=-3;n<=3;n++){
   tube(n*.234,1.068,.283,.024,.176,.024,tin,metal)
   disc(n*.234,.99,.283,.148,.02,tin)
   part(5,n*.234,1.178,.283,.172,.144,.172,ivory,gloss,pi)
   tube(n*.234,1.153+n*.009,.283,.128,.044,.128,trim,bulb)
  }
 }
 function wheel(x,y,z,d,c=red){
  assembly('Valve',x,y,z,'z',(t,v)=>.41*Math.sin(t*.51)+(v===0?.1:0),()=>{
   ring(0,0,0,d,c,paint,0)
   for(let j=0;j<3;j++)box(0,0,0,.046,d*.88,.046,c,paint,0,0,j*pi/3)
   tube(0,0,0,.121,.148,.121,tin,panel,hp)
  })
 }
 function tanks(count=3,brew=false){
  const w=2.76/count,r=w*.83
  box(0,.097,0,2.96,.194,1.01,iron,metal)
  for(let n=0;n<count;n++){
   const x=(n-(count-1)*.5)*w,h=1.41+(.5-Math.abs(n-(count-1)*.5))*.188+(brew?.93:0)
   disc(x,h*.5+.17,0,r,h,brew?ivory:tone,brew?brass:metal)
   orb(x,.17+h,0,r,.378,r,brew?ivory:tone,brew?brass:metal)
   for(const a of [.27,.46,h-.16,h+.116])disc(x,a,0,r+.049,.063,brew?gold:iron,panel)
   for(const a of [.7,h*.71])strip(x,a,r*.5,.18,.051,.037,brew?amber:rim)
   bend([[x,h+.18,0],[x,h+.39,0],[x,h+.49,-.1],[x,h+.49,-.43],[x,.213,-.43]],.084,enamel,panel)
   tube(x,1.35,r*.502,.222,.073,.222,ivory,paint,hp)
   box(x,1.35,r*.502+.04,.016,.163,.021,ink,paint,0,0,-.4)
  }
  tube(0,.539,.544,.138,3.05,.138,tone,panel,0,0,hp)
  wheel(0,.539,.641,.47)
 }
 function relay(){
  base(2.88,.978,.92)
  for(let j=-1;j<=1;j++){
   soft(j*.906,1.75,-.232,.891,1.647,.492,iron,metal)
   for(let n=0;n<7;n++){
    box(j*.906,1.14+n*.197,.032,.809,.176,.074,ink)
    for(let q=-3;q<=0;q++)tube(j*.906+q*.107,1.14+n*.197,.089,.076,.096,.076,q===0?enamel:tone,panel,hp)
    strip(j*.906+.241,1.14+n*.197,.076,rnd()*.192+.044,.047,.029,n%2?rim:trim)
   }
   for(let n=0;n<2;n++)bend([[j*.906-.1,1.14+n*.197,.143],[j*.906-.089,.99,.26+n*.111],[j*.906+.14,1.01,.341],[j*.906+.19,1.45+n*.197,.169],[j*.906,1.73+n*.197,.145]],.023,n?bronze:enamel,paint)
  }
 }
 function dryStore(){
  for(const s of pm)for(const u of pm)box(s*1.428,1.287,u*.441,.063,2.571,.062,tone,panel)
  for(let j=0;j<=3;j++){
   box(0,.143+.791*j,0,3.05,.088,1.067,iron,metal)
   if(j===3)break
   for(let n=-1;n<=1;n++){
    const c=[enamel,bronze,teal,tin,wood][Math.floor(rnd()*5)]
    crate(n*.924,.188+j*.791,0,.81,.392+rnd()*.221,.81,c)
   }
  }
 }
 function cauldrons(){
  base(3.09,1.243,.937)
  for(let j=-1;j<=1;j++){
   let d=j===1?.518:.694,h=j===1?.37:.493
   disc(j,.981,0,d+.083,.073,ink)
   disc(j,1.014,0,d+.028,.025,trim,bulb)
   disc(j,1.034+h/2,0,d,h,tin,metal)
   for(const s of pm)box(j+d*s*.55,1+h*.8,0,.171,.061,.135,wood,timber)
   disc(j,1.049+h,0,d+.05,.037,tone,panel)
   disc(j,1.075+h,0,d-.023,.03,j?0xa87c4c:0xa6341e,gloss)
   link(j,1.073+h,.2,j+.181,1.429+h,.22,.033,iron)
   if(j!==1)for(let k=0;k<17;k++)orb(j+.46*(rnd()-.5),1.085+h,.38*(rnd()-.5),.088,.046,.067,k%2?gold:0x83ac53)
  }
  for(const s of pm)box(1.468*s,1.94,-.476,.073,2,.08,bronze,panel)
  box(0,2.86,-.476,3.05,.084,.08,tone,panel)
  for(let j=-4;j<=4;j++){
   box(j*.311,2.599,-.427,.297,.519,.061,j%2?red:enamel,cloth)
   disc(j*.311,2.596,-.401,.184,.023,paper,paint)
   tube(j*.311,2.602,-.385,.161,.012,.161,paper,cloth,hp)
  }
 }
 function table(kind){
  switch(kind){
   case 'food':case 'print':case 'fish':case 'tins':case 'vials':case 'bread':case 'desk':case 'drums':break
   default:throw Error(kind)
  }
  base(3.14,1.188,.942)
  if(kind==='desk'){
   consoleAt(-.44,.942,-.02,1.42);paperStack(.69,.942,.18)
   for(let n=0;n<2;n++)paperStack(.76+n*.38,.942,-.21)
   return
  }
  if(kind==='drums'){
   for(const s of pm)disc(s*.76,1.23,0,.923,.585,tone)
   for(const s of pm)assembly('Signal spool',s*.76,1.546,0,'y',t=>s*t*1.73,()=>{
    for(let j=0;j<3;j++)box(0,0,0,.069,.124,1,tone,panel,0,j*pi/3)
    ring(0,0,0,1.024,trim,bulb)
   })
   return
  }
  for(let j=-1;j<=1;j++){
   const x=j*.973
   box(x,.975,0,.939,.074,1.06,kind==='fish'?ivory:tone)
   for(const u of pm){
    box(x+u*.455,1.044,0,.04,.145,1.03,iron,metal)
    box(x,1.044,u*.496,.94,.145,.047,iron,metal)
   }
   if(kind==='fish')for(let n=-1;n<=1;n++){
    const z=n*.284
    orb(x+.04,1.106,z,.624,.198,.201,n?0x74a9b4:0x847976,metal)
    orb(x+.196,1.148,z,.265,.112,.145,teal,paint)
    for(const s of pm){
     orb(x+.268,1.162,z+s*.062,.047,.047,.047,ink)
     orb(x-.316,1.115,z+s*.037,.188,.036,.088,tin,metal,0,-s*.55)
    }
   }
   if(kind==='bread')for(let n=-1;n<=1;n++){
    orb(x+n*.268,1.117,0,.269,.232,.766,0xd6904d)
    for(let k=-1;k<=1;k++)box(x+n*.268,1.221,k*.137,.139,.019,.027,paper,paint,0,-.38)
   }
   if(kind==='print')for(let n=-1;n<=1;n++)paperStack(x,1.015+n*.001,n*.268)
   if(kind==='food')for(let n=0;n<31;n++)orb(x+.675*(rnd()-.5),1.111+rnd()*.108,.706*(rnd()-.5),.143,.161,.137,j?paper:0x97754e)
   if(kind==='tins')for(let n=-1;n<=1;n++)crate(x,1.011,n*.295,.575,.255,.262,n?tin:enamel)
   if(kind==='vials')for(let n=-2;n<=2;n++)for(let k=-2;k<=2;k++){
    tube(x+n*.146,1.221,k*.155,.083,.391,.083,0x8ac6cf,gloss)
    tube(x+n*.146,1.431,k*.155,.089,.049,.089,(n+k)%3?enamel:red,paint)
   }
  }
 }
 // Signature instruments and working machinery.
 function gyro(){
  base(3.37,1.57,.579)
  for(const s of pm){
   box(s*1.38,1.131,0,.255,1.1,1.18,enamel,metal)
   link(1.38*s,1.53,-.47,1.18*s,2.037,0,.158,tin)
   link(1.38*s,1.53,.47,1.18*s,2.037,0,.158,tin)
   tube(s*1.116,2.031,0,.307,.38,.307,tin,metal,0,0,hp)
   for(let j=0;j<4;j++)box(s*1.38,.82+j*.185,.601,.196,.072,.034,black,rubber)
  }
  for(let j=0;j<3;j++)assembly('Balance '+(j+1),0,2.031,0,j===1?'y':'x',t=>.48*j+t*(j%2?-.522:.392+j*.43),()=>{
   let d=2.193-.261*j
   ring(0,0,0,d,tin,metal,0)
   ring(0,0,0,d-.107,trim,bulb,0,0,2.46)
   for(let k=0;k<12;k++)box(Math.sin(k*pi/6)*d*.47,Math.cos(k*pi/6)*d*.47,0,.112,.141,.233,iron,panel,0,0,-k*pi/6)
  })
  orb(0,2.031,0,.659,.659,.659,amber,bulb,0,0,0,1.85)
  halo(0,2.031,.374,1.39,1.23,trim)
 }
 function orrery(planet=false){
  disc(0,.131,0,1.73,.26,enamel)
  disc(0,.38,0,1.354,.25,ivory)
  disc(0,.629,0,.937,.307,bronze)
  tube(0,1.41,0,.147,1.59,.147,gold,brass)
  if(!planet)ring(0,2.107,0,2.535,tone,panel,0)
  assembly('Right ascension',0,2.107,0,'y',t=>.309*t,()=>{
   const d=planet?1.438:.578
   orb(0,0,0,d,d,d,planet?0x166791:amber,planet?gloss:bulb)
   if(planet)for(let j=-4;j<=4;j++){
    const r=Math.cos(j*.3)*.715
    for(let k=0;k<32;k++){
     const a=k*pi/16+.025*j
     orb(r*Math.sin(a),Math.sin(j*.3)*.695,r*Math.cos(a),.048,.047,.048,rnd()<.2?trim:cyan,bulb)
    }
   }
   for(let j=0;j<3;j++){
    const dia=2.451-j*.284
    ring(0,0,0,dia,j===1?trim:ivory,j===1?bulb:panel,j===1?hp:.72+j*.613,j*pi/3)
   }
   for(let n=0;n<46;n++){
    const a=n*tau/46
    box(Math.sin(a),0,Math.cos(a),.024,n%4?.109:.205,.041,tone,panel,0,a)
   }
   orb(1.006,0,0,.264,.264,.264,ivory,brass)
  })
 }
 function scan(){
  base(3.394,1.248,.61)
  part(7,0,1.897,0,2.73,2.73,2.73,ivory,paint,0,hp)
  for(const s of pm)ring(s*.23,1.897,0,2.261,trim,bulb,0,hp,2)
  soft(0,1.183,0,3.27,.204,1.053,ivory,cloth)
  soft(1.203,1.354,0,.619,.153,1.016,enamel,cloth)
  for(const s of pm)link(1.296*s,1.13,0,.686*s,.62,0,.11,tin)
 }
 function piano(){
  for(const u of pm)for(const v of pm){
   tube(1.262*u,.49,.452*v,.151,.979,.151,ink,gloss)
   disc(1.262*u,.123,.452*v,.164,.122,gold,brass)
  }
  soft(0,.921,0,2.846,.316,1.264,ink,gloss)
  slab(0,1.26,-.21,2.836,.64,.813,ivory,timber)
  box(0,1.607,-.229,3,.079,.877,ink,gloss)
  for(let j=0;j<48;j++){
   const x=(j-23.5)*.052
   box(x,1.105,.433,.049,.067,.287,ivory)
   if(![2,6].includes(j%7))box(x+.025,1.152,.374,.027,.038,.157,black)
  }
  for(const u of pm){
   box(.193*u,1.374,.254,.375,.427,.023,paper,paint,-.18)
   for(let j=0;j<12;j++)box(.193*u,1.227+j*.028,.298-j*.005,.295,.005,.009,ink)
  }
  for(let j=0;j<32;j++){
   const h=.507+.944*Math.cos(.147*j)**2
   tube((j-15.5)*.087,1.66+h*.5,-.451,.075,h,.075,ivory,brass)
  }
  for(let j=0;j<3;j++)box((j-1)*.097,.116,.478,.059,.057,.268,gold,brass,.29)
 }
 function switchboard(){
  base(3.1,1.21,.974)
  for(let j=-3;j<=3;j++){
   const x=j*.405
   box(x,1.015,0,.311,.107,.863,iron,metal)
   assembly('Interlock '+j,x,1.11,0,'x',t=>.32*Math.sin(.45*t+j*4),()=>{
    box(0,.351,0,.081,.715,.101,tone,panel)
    tube(0,.718,0,.143,.253,.143,j%2?red:enamel,paint,0,0,hp)
   })
  }
  for(const s of pm)box(s*1.423,1.864,-.476,.068,1.849,.058,tone,panel)
  box(0,2.321,-.5,2.957,.868,.124,ink)
  for(const s of pm){
   strip(0,2.329+s*.19,-.427,2.69,.049,.041,s>0?rim:trim,1.356)
   for(let j=-3;j<=3;j++)tube(j*.384,2.329+s*.19,-.406,.113,.056,.113,ivory,bulb,hp)
  }
 }
 function clock(){
  disc(0,.157,0,1.61,.314,iron)
  tube(0,.949,0,.365,1.67,.365,bronze,panel)
  tube(0,2.106,0,2.11,.315,2.11,ivory,paint,hp)
  ring(0,2.106,.121,2.246,tone,panel,0)
  for(let j=0;j<60;j++){
   const a=tau*j/60
   box(.91*Math.sin(a),2.106+.91*Math.cos(a),.179,j%5?.016:.049,j%5?.076:.198,.03,black,paint,0,0,-a)
  }
  assembly('Minute hand',0,2.106,.248,'z',t=>-.65+.034*Math.sin(4*t),()=>box(0,.374,0,.062,.936,.068,red))
  box(-.249,2.24,.221,.714,.092,.048,black,paint,0,0,-.528)
  tube(0,2.106,.312,.126,.084,.126,bronze,panel,hp)
 }
 function recorder(){
  base(3.062,1.139,.956)
  soft(0,1.912,-.272,2.809,1.883,.536,iron,metal)
  for(const s of pm){
   tube(s*.692,2.127,.044,1.138,.136,1.138,wood,rubber,hp)
   assembly('Take-up spool '+s,s*.692,2.127,.163,'z',t=>(s>0?.645:.911)*t,()=>{
    ring(0,0,0,1.195,tin,metal,0)
    for(let j=0;j<3;j++)box(0,0,0,.132,1.11,.042,tin,metal,0,0,j*pi/3)
    tube(0,0,0,.288,.087,.288,tone,panel,hp)
   })
   for(let k=0;k<4;k++)tube(s*(.414+k*.226),1.222,.114,.135,.218,.135,k?tin:enamel,k?metal:paint,hp)
  }
  box(0,1.586,.217,1.71,.025,.04,wood)
  box(0,1.44,.164,.54,.434,.217,ink)
  for(let k=-4;k<=4;k++)strip(k*.047,1.399,.279,.032,.112,.018,k<2?amber:red)
 }
 function mic(){
  for(let s of pm){
   box(s*1.217,1.196,-.272,.636,2.39,.562,ink,rubber)
   for(const y of [.511,1.181,1.907]){
    tube(s*1.217,y,.024,.511,.067,.511,iron,paint,hp)
    ring(s*1.217,y,.061,.492,ink,rubber,0)
    orb(s*1.217,y,.068,.19,.19,.092,tone,panel)
   }
  }
  disc(0,.052,0,.736,.104,iron)
  tube(0,.778,0,.06,1.55,.06,tin)
  soft(0,1.67,0,.25,.426,.18,bronze,brass)
  for(let j=-5;j<=5;j++)box(0,1.672+j*.026,.091,.197,.011,.018,black)
  ring(0,1.662,.174,.41,tin,metal,0)
  bend([[0,1.476,-.029],[-.511,.831,-.102],[-.538,.032,-.17],[-.934,.02,-.054]],.025,ink,rubber)
 }
 function scope(){
  for(let j=0;j<3;j++)link(Math.sin(j*tau/3)*.723,.009,Math.cos(j*tau/3)*.59,0,1.412,0,.093,tone,panel)
  disc(0,1.452,0,.547,.179,enamel)
  assembly('Altitude',0,1.652,0,'z',t=>-.233+.098*Math.cos(.42*t),()=>{
   tube(0,0,0,.386,2.492,.386,tone,panel,0,0,hp)
   tube(-.681,0,0,.588,1.176,.588,ivory,paint,0,0,hp)
   for(let j=-3;j<4;j++)tube(j*.371,0,0,.616,.056,.616,tone,panel,0,0,hp)
   tube(-1.31,0,0,.451,.071,.451,rim,bulb,0,0,hp)
   tube(1.389,0,0,.189,.329,.189,black,rubber,0,0,hp)
  })
 }
 function press(){
  base(2.99,1.154,.91)
  for(const s of pm){
   box(s*.898,1.523,0,.328,1.356,.91,enamel)
   for(const h of [1.26,1.743])tube(0,h,0,.456,2.479,.456,tone,panel,0,0,hp)
   wheel(s*.899,1.591,.49,.747,tone)
   paperStack(s*1.282,.917,0)
  }
  box(0,1.482,.171,1.131,.017,.771,paper)
  for(let j=-3;j<=3;j++)box(j*.141,1.493,.445,.091,.014,.08,ink)
 }
 function gantry(){
  base(3.28,1.466,.817)
  for(let j=-2;j<=2;j++)for(let k=0;k<(j===1?1:3);k++){
   const x=j*.589
   box(x,.989+.293*k,-.183,.554,.278,.732,[0x376390,red,teal,gold][(k+j+2)%4])
   for(let n=-2;n<=2;n++)box(x+n*.097,.988+.293*k,.197,.024,.267,.021,iron,panel)
  }
  for(const s of pm){
   for(const u of pm)link(s*1.483,.808,u*.541,s*1.329,2.652,0,.087,enamel,paint)
   for(const u of pm)box(0,2.51,u*.136,3.195,.177,.081,enamel)
  }
  for(let j=-6;j<6;j++)link(j*.242,2.423,0,j*.242+.242,2.661,0,.044,iron)
  assembly('Cargo swing',.595,2.474,0,'z',t=>.226*Math.sin(1.57*t),()=>{
   for(const s of pm)box(s*.179,-.433,0,.018,.828,.021,ink)
   box(0,-.851,0,.383,.122,.181,enamel)
  })
 }
 function liner(){
  base(3.236,1.134,.794)
  for(const s of pm)link(s, .787,0,s*.937,1.565,0,.045,ivory,panel)
  assembly('Docking rehearsal',0,1.846,0,'y',t=>.369*Math.sin(.636*t),()=>{
   orb(0,0,0,3.044,1.015,.925,0x203551,gloss)
   for(let j=-4;j<=4;j++){
    const r=Math.sqrt(1-(j*.21)**2)
    ring(j*.311,0,0,r*.965,ivory,brass,0,hp)
   }
   soft(.038,-.47,0,1.322,.288,.431,bronze,brass)
   for(const s of pm){
    soft(-1.178,s*.336,0,.493,.468,.065,tin,panel,0,0,-s*.403)
    for(let j=-4;j<=4;j++)strip(j*.119,-.468,.212*s,.069,.075,.029,trim)
    orb(-.837,-.241,s*.377,.631,.176,.162,ivory,brass)
   }
   link(1.3,-.246,0,1.3,-.701,0,.019,bronze)
   orb(1.3,-.749,0,.072,.147,.071,tone,metal)
  })
 }
 function carousel(){
  disc(0,.569,0,1.469,1.138,tone)
  disc(0,.156,0,1.788,.245,iron)
  disc(0,.911,0,1.487,.087,trim,bulb)
  assembly('Specimen storage',0,1.158,0,'y',t=>.352*t,()=>{
   for(let j=0;j<3;j++){
    disc(0,j*.565,0,1.784,.08,enamel,paint)
    disc(0,j*.565+.041,0,1.744,.033,tone)
    if(j<2)for(let k=0;k<23;k++){
     const x=Math.sin(k*tau/23)*.722,z=Math.cos(k*tau/23)*.722
     tube(x,j*.565+.289,z,.113,.45,.113,0xb8e3e6,gloss)
     tube(x,j*.565+.501,z,.121,.065,.121,k%4?red:trim,k%4?paint:bulb)
     tube(x,j*.565+.219,z,.117,.127,.117,ivory,cloth)
    }
   }
   disc(0,.607,0,.861,1.134,trim,bulb)
  })
 }
 const main=[gyro,luggage,cot,()=>tanks(5,true),switchboard,orrery,arbor,scan,piano,cauldrons,clock,recorder,()=>table('fish'),press,carousel,gantry,liner,()=>orrery(true)]
 const west=[tanks,bar,tanks,()=>table('bread'),tanks,scope,cauldrons,cot,bar,()=>table('food'),relay,mic,()=>table('fish'),()=>table('print'),cot,tanks,bar,()=>table('drums')]
 const east=[dryStore,()=>table('desk'),luggage,()=>table('tins'),luggage,()=>table('desk'),arbor,relay,bench,dryStore,bench,()=>table('desk'),()=>table('print'),bench,tanks,dryStore,luggage,bench]
 function furnish(){
  const hw=[2.33,1.37,1.32,1.41,1.3,2.6,1.5,2.66,1.5,1.38,1.7,1.28,1.3,1.35,1.85,1.6,1.69,2.51][i]
  rect(centerX,cz,3.65,hw)
  for(const s of pm){
   const x=s*(W-1.031),z=passage+.266
   rect(x,z,1.363,2.508)
   at(x,0,z,-s*hp,()=>{
    shadow(0,0,3.283,1.915)
    base(2.388,.963,.82)
    if(deco&&s===1){
     plant(-.618,.82,0,1.171);plant(.539,.82,0,.727)
    }else if(medical||rail||i===11||i===15){
     consoleAt(0,.82,0,1.562);paperStack(.911,.82,.174)
    }else{
     for(const u of pm)crate(u*.554,.82,0,.954,.556,.781,u>0?iron:enamel)
    }
    box(0,2.233,-.397,2.257,.057,.438,tone,panel)
    strip(0,2.19,-.316,1.947,.038,.136,s>0?rim:trim,1.66)
   })
  }
  at(centerX,0,cz,0,()=>{
   shadow(0,0,4.7,hw+1.01)
   main[i]()
  })
  spot(0,centerX,cz+hw*.5+1.61,centerX,[2,1.23,1.11,1.45,1.58,2,1.35,1.77,1.21,1.39,2.01,1.76,1.18,1.45,1.7,1.39,1.73,2.01][i],cz)
  rect(-W+1.409,3.68,1.619,4.24)
  at(-W+1.409,0,3.68,hp,()=>{
   shadow(0,0,5.07,2.81)
   base(4.112,1.34,.959)
   consoleAt(-.769,.959,-.048,1.223);paperStack(.481,.959,.218)
   paperStack(.523,.959,-.214);paperStack(.98,.959,-.282)
   disc(1.581,1.008,.233,.329,.098,ink)
   orb(1.581,1.069,.233,.291,.188,.302,gold,brass)
   disc(1.581,1.185,.233,.063,.093,gold,brass)
   // A visible moving timepiece behind reception, even in quieter rooms.
   tube(1.577,1.655,-.29,.757,.115,.757,gold,brass,hp)
   tube(1.577,1.655,-.22,.671,.055,.671,paper,paint,hp)
   for(let j=0;j<12;j++)box(1.577+.295*Math.sin(j*pi/6),1.655+.295*Math.cos(j*pi/6),-.184,.023,.042,.023,black,paint,0,0,-j*pi/6)
   assembly('Counter clock',1.577,1.655,-.152,'z',t=>-t*pi/30,()=>{
    box(0,.117,0,.023,.314,.024,red)
    box(-.071,.066,0,.021,.203,.022,iron,paint,0,0,.81)
   })
   link(1.577,.969,-.29,1.577,1.417,-.29,.048,tone)
  })
  spot(1,-W+3.51,3.68,-W+1.4,1.342,3.68)
  const secondary=i===3||i===9||i===12||i===15?dryStore:medical?relay:i===0?dryStore:bench
  at(W-1.01,0,3.72,-hp,()=>{shadow(0,0,4.31,2.364);secondary()})
  rect(W-1.01,3.72,1.53,3.24)
  for(const s of pm){
   const x=door(s),z=-L+1.77,k=s<0?2:3
   at(x,0,z,0,()=>{
    shadow(0,0,4.57,2.51)
    ;(s<0?west:east)[i]()
    sign(0,4.39,-1.411,2.391,style[k][1],style[k][0].toUpperCase(),palette)
   })
   rect(x,z,3.41,1.585)
   spot(k,x,z+2.34,x,1.35,z)
   for(const end of [-1,1]){
    const X=s*(W-1.226),Z=end*(L-1.44)
    shadow(X,Z,2.484,2.278)
    rect(X,Z,1.612,1.461)
    at(X,0,Z,0,()=>{
     if(deco||i===9)plant(0,0,0,2.795)
     else if(medical){
      for(const u of pm){
       disc(u*.345,.911,0,.531,1.811,tin)
       orb(u*.345,1.81,0,.516,.285,.516,enamel)
       disc(u*.345,1.991,0,.156,.166,iron)
       for(const y of [.14,.551,1.64])disc(u*.345,y,0,.552,.072,iron)
      }
     }else{
      crate(0,0,0,1.336,.907,1.116,enamel)
      crate(0,1.017,0,1.038,.664,.918,iron)
     }
    })
   }
  }
 }
 // Keep the sky key clear of the ceiling. Furniture batches and animated
 // fittings cast onto the floor, walls and each other.
 shell()
 for(const [mat,rows] of groups){groupMesh(mat,rows);countParts+=rows.length}
 groups.clear()
 furnish()
 const hemi=new T.HemisphereLight(deco?0xffdec8:0xc7e7ff,medical?0x528b94:0x725144,medical?1.156:.804)
 hemi.name='Window bounce';set.add(hemi)
 // Light pools and low-cost projected spill on the deck.
 const pools=[[centerX+.81,3.359,cz+1.36,deco?0xffc583:medical?0xc0faff:0xffbb81,26],
  [-W+2.445,2.826,3.91,trim,16],[W-2.41,2.7,3.73,rim,22],
  [door(-1),2.972,-L+3.1,rim,21],[door(1),2.91,-L+3.24,trim,21],[centerX-1.24,3.13,L-2.67,rim,15]]
 for(const [x,y,z,c,p] of pools){
  key(x,y,z,c,p,8.876)
  halo(x,.011,z,5.37,6.3,c,-hp,.459)
  for(let j=0;j<8;j++)halo(x+(rnd()-.5)*1.327,.012,z+.451,.087+.195*rnd(),1.22+rnd()*3.31,c,-hp,.413)
 }
 let pieces=countParts
 for(const [mat,rows] of groups){groupMesh(mat,rows,set,true);pieces+=rows.length}
 for(const g of unit)g.dispose()
 groups.clear()
 const ready=Promise.all(loads)
 function step(t,selected=-1){
  for(const f of ams)f(t,selected)
  for(let n=0;n<lamps.length;n++){
   const [l,p]=lamps[n],focus=[0,1,-2,2,3,-2][n]
   l.intensity=p*(1+(focus===selected?.31:0)+.045*Math.cos(1.62*t+n))
   if(n===2)l.position.z=3.68+2.31*Math.sin(.415*t+i)
  }
 }
 step(0)
 function dispose(){
  set.removeFromParent();set.clear()
  for(const r of resources)r.dispose()
  resources.clear();ams.length=lamps.length=nodes.length=0
 }
 return {root,step,ready,dispose,pieces,nodes,spawn,spots,walls,width:2*W,depth:2*L}
}
