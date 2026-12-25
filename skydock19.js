// Skyport registry. The landscape and names depend only on exact integer coordinates.
// Contract prices, destinations and freight are reconstructed from the signed route.
let dockScene19=null
const dockThemes19=[
 ['Air post',0xff9e61,'sorting spindle','letters with no return street','the envelopes arrive warm, as if somebody held them all the way up','The last bag came up on a balloon with a little brass wedding ring tied to it.','Bring the letters inside. There’s one for the superintendent. He retired before they built this place.'],
 ['Winter garden',0x8dffc4,'grow lamps','salt-resistant plum grafts','the trees are starting to blossom inside the freight cases','The oldest tree grows through a crack in the landing deck. Nobody will sign the work order to move it.','Quick, give me the roots. My father used to get these plums in his lunch tin.'],
 ['Wind observatory',0x83ddff,'cloud recorder','barometric glass','the low clouds keep catching the roofs and tearing the vanes off','Three times last night we saw the same shoe fall past the windows. There’s a strong updraft under us.','Careful with the glass. We can give the fishermen an extra twenty minutes now.'],
 ['Engine hall',0xff744c,'turbine governor','ceramic bearing shells','the northern rotors are running hot enough to bake bread','My father could tell which engine he was under by the way his coffee moved.','Those bearings will keep the lift turning. We’ve been lowering the groceries on a string.'],
 ['Night café',0xffbe75,'warming coils','vacuum tins of coffee','the late shift is back to heating barley on a shovel','Ask for the window table at sunrise. The cook paints a tiny gold sun on your cup if it’s cloudy.','That smell. Leave the lid off for a minute. They’ll come down without me ringing the bell.'],
 ['Recovery ward',0x80f0ea,'air scrubbers','sterile valve packs','the pressure doors have been hissing all night','The patients insist on a window even in fog. They’re watching for their families’ landing lights.','I can open the west ward. We’ve had a patient waiting in a chair since Tuesday.'],
 ['Signal archive',0xd6adff,'playback heads','glass sound reels','a family has been waiting years to hear the uncut recording','We record the sky for people underground. Mostly they ask for the sound of a passing engine.','The hub’s still turning. Listen. Somebody left a message at the very end of the reel.'],
 ['Flight yard',0xf1dd82,'alignment lamps','a set of canvas wing ribs','the mail cutter has been patched so often that daylight comes through the seams','We paint a white eye under every nose. A pilot once came back to tell us she saw hers blink.','They fit. You’ve just bought that old bird another winter.']
]
const dockDirections19=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]]
const dockCoord19=(x,z)=>x+','+z
const dockInt19=x=>indexGrid19(x)
const dockKey19=d=>dockCoord19(d.ix,d.iz)
const dockHex19=c=>'#'+c.toString(16).padStart(6,'0')
function dockSeed19(ix,iz,salt=0){
 let t=0x811c9dc5
 for(const ch of (ix+'|'+iz+'|'+salt))t=Math.imul(t^ch.charCodeAt(0),16777619)
 t=Math.imul(t^(t>>>16),0x7feb352d);t=Math.imul(t^(t>>>15),0x846ca68b)
 return (t^(t>>>16))>>>0
}
const dockFirst19='Amber Ash Bell Black Blue Brass Briar Bright Cedar Cinder Copper Crown Dove Ember Fallow Field Finch Frost Glass Gold Granite Gray Gull Half Harbor Hawk High Hollow Indigo Iron Ivory Jade Juniper Keel Kite Lark Last Linen Low Marrow Mica Mirror Mist Moon Moss North Opal Orange Pearl Pine Plum Queen Rain Reed Red Rook Rose Salt Sable Shell Silver Slate Snow South Star Steel Still Stone Swan Tall Temple Tin Union Velvet West White Willow Winter Wood Wren'.split(' ')
const dockLast19='Anchorage Annex Arcade Arch Arches Bank Basin Beacon Bend Bower Bridge Cairn Canal Cape Channel Circle Cliffs Court Cove Crossing Crown Delta End Exchange Falls Ferry Field Fold Forge Gate Gardens Glass Green Hall Haven Heights Hill Hollows Island Junction Key Knoll Lake Landing Lane Lift Locks Market Mill Narrows Nest Observatory Orchard Park Pass Passage Peak Pier Point Port Reach Reef Ridge River Rock Row Run Sands Shelf Shoal Sound Spire Springs Square Station Stead Steps Strait Terminal Terrace Tower Turn Vale Wall Watch Wharf Wood Yard'.split(' ')
function dockData19(ix,iz){
 const seed=dockSeed19(ix,iz)
 const theme=({'0,0':2,'0,-4':6,'4,-4':0,'4,-8':1,'0,-8':4})[dockCoord19(ix,iz)]??seed%8
 const [kind,accent]=dockThemes19[theme]
 const name=dockFirst19[(seed>>>4)%dockFirst19.length]+' '+dockLast19[(seed>>>13)%dockLast19.length]
 return {ix,iz,name,kind,accent,seed,theme}
}
const dockRoster19=(d,k)=>{
 const q=dockSeed19(d.ix,d.iz,100+k),id=(d.seed+7*k)%24
 const first=(id%2?'Adam Abel Alan Ben Blake Byron Cal Curtis David Elliot Finn Fred Gary Glen Ian Jack James Leo Louis Luke Neil Noah Owen Perry Reece Rich Robin Ryan Sam Sean Simon Tom Victor Will Zane':'Abby Adele Anne Ava Belle Beth Bree Clara Dawn Eden Ellen Eve Grace Helen Iris Jade Kate June Kelly Lana Lisa Liz Mae Martha Max May Nell Nora Olivia Pearl Rachel Rose Ruth Stella Tess Zoe').split(' ')
 const last='Abbott Ames Avery Banks Bell Blair Brooks Brown Burns Carver Chase Cole Cross Dean Ellis Fisher Fox Gray Green Hart Hill James Jones Lake Lee Lewis Long Lowe Marsh Mason Moore Nash North Owen Page Park Pine Porter Powers Price Reed Ross Sawyer Scott Shaw Stone Taylor Turner West White Wood York'.split(' ')
 return {id,name:first[q%first.length]+' '+last[(q>>>13)%last.length],role:['Dispatch clerk','Relay engineer','Night steward'][k]}
}
function dockBook19(){return s.skyJobs19??={runs:0,active:null,sites:{},receipts:[]}}
function normalizeDock19(v){
 const f=v.skyJobs19
 if(f===undefined)return
 const check=x=>{if(!x)throw Error('Invalid air post save')}
 const route=a=>Array.isArray(a)&&a.length===3&&dockInt19(a[0])&&dockInt19(a[1])&&Number.isInteger(a[2])&&a[2]>=0&&a[2]<=2
 check(f&&Number.isSafeInteger(f.runs)&&f.runs>=0&&f.sites&&typeof f.sites==='object'&&!Array.isArray(f.sites))
 check(f.active===null||route(f.active))
 check(Array.isArray(f.receipts)&&f.receipts.length<=6&&f.receipts.every(route)&&f.receipts.length<=f.runs)
 for(const [key,n] of Object.entries(f.sites)){
  const a=key.split(',').map(coord19)
  check(a.length===2&&a.every(dockInt19)&&dockCoord19(...a)===key&&Number.isInteger(n)&&n>=0&&n<6)
 }
}
function dockStatus19(d){return dockBook19().sites[dockKey19(d)]||0}
function dockStamp19(d,n){dockBook19().sites[dockKey19(d)]=n;save()}
function dockJob19(origin,slot,sequence){
 const {ix,iz}=origin,angle=(dockSeed19(ix,iz,sequence+9)%8+slot*3)%8
 const dist=slot+1
 const directions=dockDirections19
 let x,z
 for(let i=0;i<8;i++){
  const [dx,dz]=directions[(angle+i)%8]
  x=addGrid19(ix,dx*dist);z=addGrid19(iz,dz*dist)
  if(dockInt19(x)&&dockInt19(z))break
 }
 const dest=dockData19(x,z),type=dockThemes19[dest.theme]
 return {origin,dest,slot,dist,ix:x,iz:z,label:type[3],why:type[4],fare:4+dist*4}
}
function skyContract19(){
 const f=s?.skyJobs19
 if(!f?.active)return null
 const [ix,iz,n]=f.active
 return dockJob19(dockData19(ix,iz),n,f.runs)
}
function dockHere19(d,k){return !!k&&d.ix===k.ix&&d.iz===k.iz}
function dockPay19(job){
 const a=dockStatus19(job.origin),b=dockStatus19(job.dest)
 return job.fare+((a&1)?2:0)+((b&1)?2:0)+(a>=2&&(a>>1)===(b>>1)?3:0)
}
function takeDock19(d,n){
 const f=dockBook19()
 if(f.active||!Number.isInteger(n)||n<0||n>2||!dockHere19(d,dockScene19?.station)||nearWard18()!==0)return false
 f.active=[d.ix,d.iz,n];save()
 const c=skyContract19()
 setSkyNav19(c.ix,c.iz)
 return true
}
function deliverDock19(d){
 const f=dockBook19(),c=skyContract19()
 if(!dockHere19(d,c)||!dockHere19(d,dockScene19?.station)||nearWard18()!==0)return 0
 const pay=dockPay19(c),p=state()
 p.credits=Math.min(10000,p.credits+pay)
 f.receipts.unshift(f.active);f.receipts.length=Math.min(6,f.receipts.length)
 f.active=null;f.runs++
 if(f.runs%4===0)p.xp=Math.min(10000,p.xp+1)
 save();return pay
}
function makeDock19(d){
 // The player, wardrobe, gait and proximity checks use the on-foot room controller.
 const sc=new T.Scene(),owned=new Set(),own=obj=>{owned.add(obj);return obj}
 const t=d.theme,q=d.seed,rand=k=>dockSeed19(d.ix,d.iz,k)/4294967296
 const r={station:d,sc,owned,own,c:new T.PerspectiveCamera(58,cam.aspect,.055,130),blocks:[],points:[],people:[],finds:[],lamps:[],live:[],seek:-1,guide:0,
  x:0,z:5.1,pitch:0,yaw:0,clock:0,stride:0,near:-2,view:'walk',moving:[],turns:[],slots:[0,1,2].map(k=>dockRoster19(d,k))}
 const TAU=Math.PI*2,hp=Math.PI*.5,main=d.accent,outline=[0x6ce6ed,0xffad68,0xfac560,0x94d3ef,0xf77f5a,0xb1d5fc,0x77eef1,0xe48e5c][t]
 const ink=0x0f1821,steel=0x455461,gun=0x243039,brass=0xb47941,oak=0x753d29,bone=0xdfd5b8
 const height=[5.8,7.6,8,7.4,5.15,5.8,6.3,8.3][t]+rand(3)*.65
 const fog=[0x242633,0x173a37,0x19304c,0x412721,0x281723,0x123343,0x1f1838,0x253140][t]
 sc.background=new T.Color(fog);sc.fog=new T.FogExp2(fog,.032)
 sc.add(new T.HemisphereLight(t===4?0xffdfc8:0xc2deff,0x62524c,.98))
 const pBox=own(new T.BoxGeometry()),pRound=own(new T.CylinderGeometry(.5,.5,1,20)),pBall=own(new T.SphereGeometry(.5,18,12)),pPanel=own(new T.PlaneGeometry()),pRing=own(new T.TorusGeometry(.47,.034,7,40))
 const mats=new Map(),textures=new Map()
 function surface(c,lit=false,n=-1){
  const code=c+'/'+lit+'/'+n
  if(mats.has(code))return mats.get(code)
  let map=null
  if(n>=0){if(!textures.has(n))textures.set(n,own(wrap13(n)));map=textures.get(n)}
  const m=own(lit?new T.MeshBasicMaterial({color:c,map}):new T.MeshStandardMaterial({map,color:c,roughness:c===brass?.28:.44,metalness:c===oak?.12:.47}))
  mats.set(code,m);return m
 }
 function fit(g,m,x,y,z,w,h,l,parent=sc){
  const o=new T.Mesh(g,m);o.scale.set(w,h,l);o.position.set(x,y,z);parent.add(o);return o
 }
 const box=(x,y,z,w,h,l,c=steel,lit=false)=>fit(pBox,surface(c,lit),x,y,z,w,h,l)
 const drum=(x,y,z,w,h,c=gun,lit=false)=>fit(pRound,surface(c,lit),x,y,z,w,h,w)
 const orb=(x,y,z,w,h,l,c,lit=false)=>fit(pBall,surface(c,lit),x,y,z,w,h,l)
 const loop=(x,y,z,w,c=main,lit=true)=>fit(pRing,surface(c,lit),x,y,z,w,w,w)
 const image=(x,y,z,w,h,id,ry=0,col=0xb8c4ce)=>{const o=fit(pPanel,surface(col,true,id),x,y,z,w,h,1);o.rotation.y=ry;return o}
 const sign=(x,y,z,w,h,line,sub,c=main,ry=0)=>{
  const o=lightbox(x,y,z,w,h,[line.toUpperCase(),sub.toUpperCase()],dockHex19(c),'#071520')
  own(o.material);own(o.material.map);own(o.geometry);o.rotation.y=ry;sc.add(o);return o
 }
 const glow=(x,y,z,col,intensity,reach)=>{
  const a=new T.PointLight(col,intensity,reach,1.9);a.position.set(x,y,z);sc.add(a);r.lamps.push([a,intensity]);return a
 }
 const shade=own(new T.MeshBasicMaterial({map:flare,color:0,transparent:true,depthWrite:false,opacity:.78}))
 function shadow(x,z,w,l){
  const o=fit(pPanel,shade,x,.024,z,w,.98*l,1);o.rotation.x=-hp;o.renderOrder=4;return o
 }
 function block(x,z,w,l){r.blocks.push([x,z,w*.5+.29,l*.5+.29]);shadow(x,z,w*1.5,l*1.65)}
 const deck=own(wrap13([93,1,8,2,1,0,93,8][t]));deck.repeat.set(4,3.2);deck.anisotropy=4
 const floor=fit(pPanel,own(new T.MeshStandardMaterial({map:deck,bumpMap:deck,bumpScale:.017,metalness:.34,roughness:.39,color:t===4?0xcaa079:0x8b97a3})),0,0,0,20.22,16.19,1)
 floor.rotation.x=-hp
 const outside=[54,99,36,46,54,55,99,37][t]
 image(0,height*.52,-13.9,46,19,outside,0,0xd4e0ee)
 for(let s of [-1,1]){
  image(s*12,height*.5,0,24,11,(q>>>7)%2?outside:54,-s*hp,0x94abc5)
  image(s*5,height*.48,8.07,10.1,height*1.15,[82,85,76,92,81,80,77,34][t],Math.PI,0x939caf)
  for(let j=-2;j<=2;j++){
   const z=j*3.88
   box(s*9.82,height*.5,z,.28,height,.35,gun)
   box(s*9.66,2.1,z,.056,2.6,.069,main,true)
   box(s*9.76,.52,z,4.1,.17,.23,steel).rotation.y=hp
  }
  box(9.82*s,.42,0,.37,.84,16,steel)
  box(9.59*s,.86,0,.056,.044,16,outline,true)
  for(let y of [height-.62,height-.42,2.85])box(9.72*s,y,0,.17,.13,16,gun)
  for(let j=0;j<6;j++){
   const x=s*(.65+j*1.8)
   box(x,height*.5,-7.8,.097,height,.23,gun)
   box(x,.8,-7.67,.115,.067,.055,outline,true)
  }
  for(let z of [-7.72,-3.9,0,3.9,7.72]){
   box(s*5,height-.06,z,10,.26,.24,ink)
   box(s*7.52,height-1.1,z,5.3,.264,.17,steel).rotation.z=-s*.47
   box(s*7.52,height-1.24,z,5.3,.052,.104,main,true).rotation.z=-s*.47
  }
  for(let i=0;i<3;i++)box(s*(1.08+2.85*i),height-.11,0,.12,.18,16,steel)
  for(let z of [-5,1.6,6.85])box(s*4.5,height-.23,z,5.6,.04,.109,outline,true)
 }
 box(0,.23,-7.93,20,.46,.27,ink)
 for(let y of [.94,height-.6])box(0,y,-7.74,20,.136,.2,steel)
 if(t===1||t===2||t===7){
  image(0,height+.57,0,24,19,30).rotation.x=hp
 }else box(0,height+.12,0,20,.22,16,ink)
 const shift=(rand(11)-.5)*1.36,side=q%16>=8?-1:1
 const deskY=t===4?oak:gun
 const deskZ=-5.8+rand(17)*.7
 block(shift,deskZ,6,1.06)
 box(shift,.58,deskZ,5.93,1.16,1.03,deskY)
 box(shift,1.17,deskZ,6.1,.07,1.17,brass)
 for(let k=-13;k<=13;k++)box(shift+.22*k,.53,deskZ+.525,.04,.87,.042,k%4?steel:brass)
 box(shift,1.06,deskZ+.523,5.9,.043,.043,main,true)
 const shelf=deskZ-.26
 for(let signSide of [-1,1]){
  let x=signSide*2.23+shift
  box(x,1.56,shelf,1.1,.64,.08,ink)
  image(x,1.56,shelf+.045,1,.56,38)
  box(x,1.25,shelf+.23,1,.041,.32,steel)
  for(let k=0;k<5;k++)box(x-.4+k*.2,1.28,shelf+.174,.098,.033,.064,k%2?main:outline,true)
  box(x,2.73,deskZ-.69,.04,1.96,.041,brass)
  orb(x,2.01,deskZ-.69,.32,.32,.32,outline,true)
 }
 const signH=3.53+rand(23)*.48
 box(shift,signH,deskZ-.86,6.48,1.66,.24,ink)
 sign(shift,signH,deskZ-.73,6.29,1.51,d.name,d.kind+'   /   '+dockKey19(d))
 for(let x of [-2.73,2.73])box(x+shift,(height+signH)*.5,deskZ-.87,.098,height-signH,.11,steel)
 const tableZ=-.8+2.1*rand(4)
 for(let s of [-1,1]){
  const x=s*(6.95+rand(10+s)*.27),z=s*tableZ
  block(x,z,3.32,1)
  box(x,.97,z,3.36,.127,1.09,deskY)
  box(x,.87,z,3.29,.034,1.03,s===side?main:outline,true)
  for(let f of [-1,1])box(x+f*1.46,.47,z,.19,.94,.94,brass)
  for(let j=-2;j<=2;j++){
   const m=x+j*.51
   if(s===side){
    drum(m,1.12,z,.41,.18,steel)
    loop(m,1.38,z,.39,j?brass:main,!j)
    box(m,1.37,z,.19,.021,.014,bone).rotation.z=rand(j+29)*2
   }else{
    box(m,1.094,z,.43,.093,.57,j%2?oak:bone).rotation.y=j*.12
    box(m,1.16,z,.31,.02,.041,ink)
   }
  }
  const cen=s*(6.25+.52*rand(s+45)),rear=-5.47
  const stand=(w,l,h=.33)=>{
   block(cen,rear,w,l);box(cen,h*.5,rear,w,h,l,gun);box(cen,h,rear,w+.02,.048,l+.02,brass)
  }
  if(t===0){
   stand(4.2,2.1)
   for(let j=-3;j<=3;j++)for(let k=0;k<6;k++){
    let px=cen+j*.56,py=.66+k*.54
    box(px,py,rear,.515,.5,1.46,(k+j)%3?steel:oak);box(px,py,rear+.737,.27,.085,.024,(k+j)%4?bone:outline,!((k+j)%4))
    box(px,py+.029,rear+.756,.16,.018,.031,ink)
   }
  }else if(t===1){
   stand(3.6,2.2,.75)
   for(let i=0;i<54;i++){
    const n=100+i+60*(s+1),u=cen+(rand(n)-.5)*3.18,v=rear+(rand(n+400)-.5)*1.8,h=.78+rand(n+630)*2.25
    drum(u,.72+h*.5,v,.04,h,0x5b6947)
    for(let m of [-1,1])orb(u+m*.19,.62+h,v,.47,.78,.26,m<0?0x2b8b62:0x609f5c).rotation.z=m*-.66
    if(i%4===0)orb(u,.76+h,v,.18,.17,.17,outline,true)
   }
   for(let m of [-1,1])box(cen+m*1.46,3.1,rear,.097,4.6,.13,steel)
   box(cen,5.16,rear,3.4,.07,1,main,true)
  }else if(t===2){
   stand(3.3,2.2)
   drum(cen,1.45,rear,.24,2.3,brass)
   orb(cen,2.94,rear,1.04,1.04,1.04,main,true)
   for(let i=0;i<4;i++){
    const obj=loop(cen,2.94,rear,2.1+i*.53,i%2?brass:main,i%2===0)
    obj.rotation.z=i*.51;const axis=new T.Group();sc.add(axis);axis.add(obj);r.moving.push([obj,.13+i*.13,'x'])
   }
  }else if(t===3){
   stand(3.72,2.36)
   for(let m of [0,1,2])loop(cen,2.36,rear+m*.19,3.55-.147*m,m===1?outline:steel,m===1)
   drum(cen,2.36,rear-.15,3.41,.22,gun).rotation.x=hp
   const fan=new T.Group();sc.add(fan);fan.position.set(cen,2.36,rear+.27);r.moving.push([fan,s*.73,'z'])
   for(let m=0;m<11;m++){
    const a=TAU*m/11
    fit(pBox,surface(m%3?steel:brass),Math.cos(a)*.92,Math.sin(a)*.92,0,1.2,.34,.09,fan).rotation.z=a+.19
   }
   drum(cen,2.36,rear+.47,.48,.38,brass).rotation.x=hp
  }else if(t===4){
   stand(4.25,1.78,1.17)
   for(let j=0;j<3;j++){
    const y=1.31+j*.61
    box(cen,y,rear,4.25,.062,1.51,oak)
    for(let k=-6;k<=6;k++){
     let x=cen+.3*k
     drum(x,y+.22,rear,.147,.36,[0x277d65,0x771a2a,0xb77c28][k*k%5===1?2:j%2]);drum(x,y+.411,rear,.072,.14,brass)
     drum(x,y+.21,rear,.158,.112,bone)
    }
   }
   for(let k=-1;k<=1;k++){
    drum(cen+k*1.5,3.72,rear+.22,.042,2.1,brass)
    orb(cen+k*1.5,2.86,rear+.22,.44,.56,.44,outline,true)
   }
  }else if(t===5){
   stand(4.25,2.2,.64)
   for(let k=-1;k<=1;k++){
    let x=cen+1.27*k
    box(x,.81,rear,1.03,.27,2.01,0x4d9c93)
    box(x,1.04,rear-.66,.83,.22,.37,bone)
    loop(x,1.33,rear-.39,1.23)
    box(x,1.99,rear-.39,.51,.25,.18,steel)
    box(x,1.99,rear-.29,.11,.15,.014,main,true)
   }
  }else if(t===6){
   stand(3.55,1.63)
   for(let m of [-1,1]){
    const x=cen+.85*m
    box(x,2.19,rear,1.6,3.69,1,ink)
    for(let j=0;j<2;j++){
     let y=1.49+j*1.53
     drum(x,y,rear+.57,1.23,.094,steel).rotation.x=hp
     const spool=new T.Group();sc.add(spool);spool.position.set(x,y,rear+.65);r.moving.push([spool,.68,'z'])
     for(let u=0;u<6;u++){
      const a=TAU*u/6
      fit(pRound,surface(ink),Math.cos(a)*.389,Math.sin(a)*.389,0,.23,.063,.23,spool).rotation.x=hp
     }
     loop(x,y,rear+.71,1.3,main,true)
    }
   }
  }else{
   stand(4.08,2.45)
   for(let i=0;i<9;i++){
    const x=cen-1.68+.42*i
    loop(x,2.33,rear,2.43,brass,false).rotation.y=hp
    for(let m of [-1,1])box(x,2.32,rear+m,.046,2.42,.054,steel)
   }
   orb(cen,2.34,rear,4.46,1.66,1.65,0xcfab7f)
   box(cen,2.32,rear+.85,4.12,.079,.065,main,true)
   box(cen+s*2.23,2.32,rear,.065,1.87,.38,steel)
  }
  const rack=s*7.63
  block(rack,5.98,2.91,1.62)
  for(let i=-1;i<=1;i++){
   const x=rack+i*.91
   const count=1+Math.floor(rand(82+i+s*4)*3)
   for(let k=0;k<count;k++){
    const y=k*.79+.41
    box(x,y,5.98,.88,.76,1.43,k%2===0?steel:oak)
    for(let n of [-1,1])box(x+n*.28,y,5.98,.07,.776,1.45,brass)
    box(x,y+.1,5.247,.35,.112,.045,k===0?main:bone,!k)
   }
  }
  sign(x,3.68,z-.71,3.34,.81,s===side?'Relay':'Watch',s===side?'Instrument bench':'Night ledger',s===side?main:outline)
  for(let k of [-1,1])box(x+k*1.37,(height+4.06)*.5,z-.71,.039,height-4.06,.036,steel)
  glow(cen,3.79,rear+2.19,main,16,7.1)
  glow(x,2.91,z+.85,outline,11,5.1)
  box(s*1.35,.018,.2,.077,.022,11.84,main,true)
  for(let k=0;k<16;k++)box(s*1.55,.02,k*.679-5.1,.2,.026,.042,bone)
 }
 glow(.45,3.3,-2.3,0xffc595,18,7);r.fill=glow(0,2.4,4.2,0xffddb6,3.2,4.2)
 batch16(r)
 const mirror=own(new Reflector(own(new T.PlaneGeometry(20,16)),{textureWidth:480,textureHeight:270,multisample:0,clipBias:.0005}))
 mirror.material.vertexShader=wm.vertexShader
 mirror.material.fragmentShader=wm.fragmentShader.replace('float rip=sin','float rip=0.*sin').replace('*.04)+off','*.016)+off').replace('.39+.48','.22+.37')
 mirror.material.uniforms.phase={value:0};mirror.material.uniforms.pool17=wm.uniforms.pool17
 mirror.material.transparent=true;mirror.material.depthWrite=false;mirror.renderOrder=2
 mirror.rotation.x=-hp;mirror.position.y=.008;sc.add(mirror);r.mirror=mirror
 {
  const src=actors[0],info=src.userData
  let o;src.userData={}
  try{o=copyRig(src)}finally{src.userData=info}
  const mix=new T.AnimationMixer(o),clips={}
  o.position.set(0,.024,r.z);o.rotation.set(0,Math.PI,0);o.visible=true;sc.add(o)
  o.traverse(b=>{if(b.isSkinnedMesh){own(b.skeleton);b.geometry=own(b.geometry.clone());r.fabric=tailor(b,0)}})
  for(let k of ['Idle','Walk','Run'])clips[k]=mix.clipAction(info.actions[k].getClip())
  clips.Idle.play();r.actor={o,mix,clips,name:'Idle',shadow:shadow(0,r.z,1.46,1.19)}
 }
 for(let [k,[x,z]] of [[shift,deskZ+1.83],[side*5.34,side*tableZ+1.42],[-side*5.34,-side*tableZ+1.42]].entries()){
  const bundle=openWard18(t%6,r.slots[k].id)
  bundle.owned.forEach(own)
  const a=bundle.actor
  a.x=x;a.z=z;a.home=k?(x<0?1.15:-1.15):0;a.id=k
  a.o.position.set(x,.024,z);a.o.rotation.y=a.home;a.shadow.position.set(x,.023,z);a.mark.position.set(x,2.2,z)
  sc.add(a.o,a.shadow,a.mark);r.people.push(a);r.points.push([x,z]);r.blocks.push([x,z,.45,.45])
 }
 const dots=r.dots=own(new T.InstancedMesh(pRound,surface(0xffc779,true),64))
 dots.count=0;dots.frustumCulled=false;sc.add(dots)
 r.beacon=fit(own(new T.RingGeometry(.67,.69,38)),surface(outline,true),0,.031,0,1,1,1)
 r.beacon.rotation.x=-hp;r.beacon.visible=false
 grid16(r)
 return r
}

function enterDock19(ix,iz){
 if(!dockInt19(ix)||!dockInt19(iz))throw Error('Air pier outside the survey grid')
 leaveDock19()
 if(ward18)dropWard18()
 tags.hidden=true;keys={};modal=true;target=null
 const d=dockData19(ix,iz)
 dockScene19=ward18=makeDock19(d)
 bed16(['rail','home','exchange','exchange','home','exchange','home','rail'][d.theme])
 dockBook19();dockHud19()
}
function leaveDock19(){
 if(!dockScene19)return
 cutEcho19();if(ward18===dockScene19)dropWard18()
 dockScene19=null;keys={};acts=[];stop16()
}
function pathDock19(r){
 const c=$('dockMap19')?.getContext('2d')
 if(!c)return
 c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,324,268)
 c.fillStyle='#05121be8';c.fillRect(0,0,324,268);c.translate(162,134)
 c.fillStyle='#2d4248'
 for(let [x,z,w,l] of r.blocks)c.fillRect((x-w)*15,(z-l)*15,w*30,l*30)
 c.lineWidth=3;c.strokeStyle='#ffc785';c.beginPath();c.moveTo(r.x*15,r.z*15)
 for(let [x,z] of path16(r,r.guide))c.lineTo(15*x,15*z)
 c.stroke()
 c.font='bold 16px monospace';c.textAlign='center';c.textBaseline='middle'
 for(let [k,[x,z]] of r.points.entries()){
  c.fillStyle=k===r.guide?'#ffca82':'#99d9d1';c.beginPath();c.arc(x*15,z*15,13,0,2*Math.PI);c.fill()
  c.fillStyle='#0b161b';c.fillText(String(k+1),x*15,z*15)
 }
 c.translate(r.x*15,r.z*15);c.rotate(r.yaw)
 c.fillStyle='white';c.beginPath();c.moveTo(0,-12);c.lineTo(8,8);c.lineTo(0,4);c.lineTo(-8,8);c.fill()
}
function tickDock19(dt){
 const r=dockScene19
 if(!r||r!==ward18)return
 if(r.view!=='walk'){
  // The conversation panel holds the camera in place. Continue the ambient scene without moving Eli.
  const old=keys;keys={}
  try{tickWard18(dt)}finally{keys=old}
 }else{
  tickWard18(dt)
  if(nearWard18()!==r.near)dockHud19()
  else if(r.clock-(r.lastMap||0)>.08){r.lastMap=r.clock;pathDock19(r)}
 }
 for(const [o,speed,axis] of r.moving)o.rotation[axis]+=speed*Math.min(.085,dt)
}
function keyDock19(e){
 const r=dockScene19
 if(!r)return false
 const k=e.key.toLowerCase()
 if(e.repeat)return true
 if(r.view!=='walk'){
  if(k==='l')flyAgain19()
  else if(k==='escape'||k==='j')dockHud19()
  return true
 }
 if(k==='e'){
  const n=nearWard18()
  if(n<0)tip('Choose a crew member with 1–3 and follow the lights.')
  else chatDock19(n)
 }else if(k==='l')flyAgain19()
 else if(k==='j'||k==='escape')manifestDock19()
 else if(/^[1-3]$/.test(k))guideDock19(Number(k)-1)
 return true
}
function guideDock19(k){
 const r=dockScene19
 if(!r||![0,1,2].includes(k))return
 r.guide=k;dockHud19()
}
function deskDock19(job){
 const pay=dockPay19(job)
 const distance=Math.round(420*Math.hypot(subGrid19(job.ix,job.origin.ix),subGrid19(job.iz,job.origin.iz)))
 return '<section class="cargoDock19"><small>'+job.dest.kind+' &nbsp; / &nbsp; '+dockKey19(job.dest)+'</small><h3>'+job.dest.name+'</h3><p>'+job.label[0].toUpperCase()+job.label.slice(1)+'</p><footer><strong>₵'+pay+'</strong><span>'+distance+' m &nbsp; · &nbsp; '+dockRoster19(job.dest,0).name+'</span></footer></section>'
}
function dockHud19(){
 const r=dockScene19
 if(!r)return
 if(r.view!=='walk')keys={}
 cutEcho19();r.view='walk';acts=[]
 const d=r.station,job=skyContract19(),arrived=dockHere19(d,job)
 const n=r.near=nearWard18(),person=r.slots[n]
 const pins=r.slots.map((a,i)=>btn('<b>'+(i+1)+'</b> '+a.role,()=>guideDock19(i),'dockPin19'+(i===r.guide?' onDock19':''))).join('')
 const status=job?(arrived?'Hand over to '+r.slots[0].name:'For '+job.dest.name+' · ₵'+dockPay19(job)):'Three dispatches available'
 ui.innerHTML='<main class="dockHUD19" style="--port:'+dockHex19(d.accent)+'">'+
  '<aside><small>'+d.kind+' &nbsp; / &nbsp; '+dockKey19(d)+'</small><h2>'+d.name+'</h2><p>'+status+'</p>'+
  '<section>'+pins+'</section>'+echoButton19()+(n===r.guide?'':btn('Meet '+r.slots[r.guide].name,()=>{warpWard18(r.guide);dockHud19()},'dockMeet19'))+'</aside>'+
  '<canvas id="dockMap19" width="324" height="268"></canvas>'+
  (person?btn('<small>'+person.role+'</small><br>E &nbsp; '+(n===0&&arrived?'Deliver to ':'Talk to ')+person.name,()=>chatDock19(n),'dockUse19'):'')+
  '<footer>'+btn('Manifest · J',manifestDock19,'dockLog19')+btn('Night Directory',()=>skyDirectory19(),'dockDir19')+
  soundButton16()+btn(cinema?'FX on':'FX off',()=>{cinema=!cinema;dockHud19()})+btn('Title',()=>skyExit19())+
  '<span>WASD &nbsp; Walk &nbsp; / &nbsp; Shift &nbsp; Run &nbsp; / &nbsp; Drag &nbsp; Turn</span>'+
  btn('Launch · L',()=>flyAgain19(),'launchDock19')+'</footer></main>'
 pathDock19(r)
}
function panelDock19(n,heading,subtitle,body){
 const r=dockScene19,d=r.station,a=r.slots[n]
 acts=[];keys={};r.view='panel'
 const person=a?'<header><img alt="" src="'+photo18(a.id)+'"><div><small>'+a.role+'</small><h3>'+a.name+'</h3></div></header>':''
 ui.innerHTML='<main class="dockOverlay19" style="--port:'+dockHex19(d.accent)+'"><article>'+
  '<nav><small>'+d.name+' &nbsp; / &nbsp; '+dockKey19(d)+'</small>'+btn('Back · Esc',dockHud19,'backDock19')+'</nav>'+
  person+'<h2>'+heading+'</h2>'+(subtitle?'<p class="deckQuote19">'+subtitle+'</p>':'')+body()+'</article></main>'
}
function manifestDock19(){
 const r=dockScene19,d=r.station,f=dockBook19(),job=skyContract19(),status=dockStatus19(d)
 const past=f.receipts.map(([ix,iz,slot],k)=>{
  const j=dockJob19(dockData19(ix,iz),slot,f.runs-k-1)
  return '<p class="stampDock19">'+j.origin.name+' → '+j.dest.name+' &nbsp; / &nbsp; '+j.label+'</p>'
 }).join('')
 panelDock19(-1,'Flight manifest',job?'Your cargo stays aboard when you leave the dock.':'Choose a dispatch with the clerk, then launch and use the marked approach.',()=>
  '<div class="statsDock19"><b>'+f.runs+' delivered</b><b>₵'+state().credits+'</b><b>'+(4-f.runs%4)+' to next skill point</b></div>'+
  echoButton19()+(job?deskDock19(job):'')+
  '<div class="buttonsDock19">'+btn('Find dispatch',()=>guideDock19(0),'hotDock19')+
  (job&&!dockHere19(d,job)?btn('Mark destination',()=>{setSkyNav19(job.ix,job.iz);dockHud19()}):'')+
  btn('Night Directory',()=>skyDirectory19())+btn('Launch',()=>flyAgain19())+'</div>'+
  '<section class="benefitsDock19"><small>Local services</small><p>'+((status&1)?'Beacon online.':'The relay engineer needs help.')+' A tuned beacon adds ₵2 at each end of a delivery.</p>'+
  '<p>'+(status<2?'Speak to the night steward.':status>>1===1?'The rescue crew has priority.':'The night kitchens have priority.')+' Matching priorities on both ends add ₵3.</p></section>'+
  (past?'<section><small>Recent receipts</small>'+past+'</section>':'')+
  '<div class="buttonsDock19">'+btn('Export save',download)+btn('Return to title',()=>skyExit19())+'</div>')
}
function chatDock19(n){
 const r=dockScene19
 if(!r||nearWard18()!==n||n<0)return
 const d=r.station,f=dockBook19(),job=skyContract19(),words=dockThemes19[d.theme]
 if(n===1)return tuneDock19()
 if(n===2)return watchDock19()
 if(job&&dockHere19(d,job)){
  return panelDock19(0,'Signed on arrival','“We have been waiting for '+job.label+'. Is the seal still intact?”',()=>
   deskDock19(job)+'<div class="buttonsDock19">'+btn('Deliver · ₵'+dockPay19(job),()=>{
    const paid=deliverDock19(d)
    if(!paid)return dockHud19()
    fx16('step',.26)
    panelDock19(0,'Delivery received','“'+words[6]+'”',()=>
      '<p class="stampDock19">+₵'+paid+(f.runs%4===0?' &nbsp; / &nbsp; +1 skill point':'')+'</p><div class="buttonsDock19">'+btn('Next dispatch',()=>chatDock19(0),'hotDock19')+btn('Back to the hall',dockHud19)+'</div>')
   },'hotDock19 deliverDock19')+btn('Hold the cargo',dockHud19)+'</div>')
 }
 if(job){
  const origin=dockHere19(d,job.origin)
  return panelDock19(0,'Cargo aboard','“'+dockRoster19(job.dest,0).name+' is still on watch at '+job.dest.name+'. I’ll mark the landing for you.”',()=>
   deskDock19(job)+'<p>Launch with L, then use X to approach and E to land. Follow the floor lights to dispatch.</p>'+
   '<div class="buttonsDock19">'+btn('Launch',()=>flyAgain19(),'hotDock19')+
   (origin?btn('Unload without payment',()=>{if(f.active&&dockHere19(d,skyContract19()?.origin)){f.active=null;save();dockHud19()}}):'')+
   btn('Inspect manifest',manifestDock19)+'</div>')
 }
 const opts=[0,1,2].map(slot=>dockJob19(d,slot,f.runs))
 const phrase=f.runs?'“Word gets around. I’ve got three more cases that need a lift tonight.”':'“I can fit one sealed case in that cabin of yours. Which way are you flying?”'
 return panelDock19(0,'Air post',phrase,()=>
  '<div class="routeGrid19">'+opts.map((j,k)=>
   btn(deskDock19(j)+'<p>They called because '+j.why+'.</p><b>Load cargo &nbsp; →</b>',()=>{
    if(takeDock19(d,k))chatDock19(0)
   },'jobDock19')).join('')+'</div><p class="dockMinor19">One case per flight. You can unload at the departure pier before leaving.</p>')
}
function coilDock19(d){
 // Each relay switch drives its own lamp and the next. The fourth only drives itself.
 const switches=1+d.seed%15
 return switches^((switches<<1)&15)
}
function markRelay19(d,mask){
 if(!dockHere19(d,dockScene19?.station)||nearWard18()!==1||(dockStatus19(d)&1)||mask!==coilDock19(d))return false
 dockStamp19(d,dockStatus19(d)|1);return true
}
function tuneDock19(mask=0,miss=0){
 const r=dockScene19,d=r.station,words=dockThemes19[d.theme],goal=coilDock19(d)
 if(dockStatus19(d)&1){
  return panelDock19(1,'Signal clear','“I’ve got a steady reading on the '+words[2]+'. You should see our beacon all the way from '+dockData19(addGrid19(d.ix,1),d.iz).name+'.”',()=>
   '<p>This station adds ₵2 to any incoming or outgoing dispatch.</p><div class="buttonsDock19">'+btn('Find dispatch',()=>guideDock19(0),'hotDock19')+btn('Back to the hall',dockHud19)+'</div>')
 }
 const show=(code)=>'<div class="pulseDock19">'+[0,1,2,3].map(j=>'<b class="'+(code&(1<<j)?'litDock19':'')+'">'+(code&(1<<j)?'ON':'OFF')+'</b>').join('')+'</div>'
 panelDock19(1,'Tune the beacon','“The '+words[2]+' dropped out. I need the lamps to match the top row.”',()=>
  '<small>Required</small>'+show(goal)+'<small>Live</small>'+show(mask)+
  '<div class="switchDock19">'+[0,1,2,3].map(j=>btn('Switch '+(j+1),()=>tuneDock19(mask^((3<<j)&15),miss),'coilDock19')).join('')+'</div>'+
  '<p>Each switch reverses its own lamp and the lamp immediately to its right. Switch 4 acts alone.</p>'+
  (miss?'<p class="stampDock19">Start on the left. Fix each unmatched lamp with the switch directly below it.</p>':'')+
  '<div class="buttonsDock19">'+btn('Reconnect',()=>markRelay19(d,mask)?tuneDock19():tuneDock19(mask,miss+1),'hotDock19 reconnectDock19')+btn('Reset',()=>tuneDock19())+'</div>')
}
function pledgeDock19(d,n){
 if(![1,2].includes(n)||!dockHere19(d,dockScene19?.station)||nearWard18()!==2||dockStatus19(d)>=2)return false
 dockStamp19(d,dockStatus19(d)|(n<<1));return true
}
function watchDock19(){
 const r=dockScene19,d=r.station,a=dockStatus19(d)>>1,t=dockThemes19[d.theme]
 const current=['The night watch has one spare berth. Should we give it to the rescue crew or the kitchen boat?',
  'The rescue crew took the berth. We put fresh socks by the hatch and left the light on.',
  'The kitchen boat came in. People I haven’t seen in months are standing together in the supper line.'][a]
 panelDock19(2,'The spare berth','“'+t[5]+'”',()=>'<p>'+current+'</p>'+
  '<p class="dockMinor19">Two stations with the same priority pay a ₵3 courier bonus. Berth assignments stay on record.</p>'+
  '<div class="buttonsDock19">'+(a?btn('Find dispatch',()=>guideDock19(0),'hotDock19'):['Rescue crew','Night kitchens'].map((text,k)=>
   btn(text,()=>{if(pledgeDock19(d,k+1))watchDock19()},'pledgeDock19')).join(''))+btn('Back to the hall',dockHud19)+'</div>')
}
let dragDock19=null
renderer.domElement.addEventListener('pointerdown',e=>{
 if(!dockScene19||dockScene19.view!=='walk')return
 dragDock19=e.pointerId;renderer.domElement.setPointerCapture(e.pointerId)
})
renderer.domElement.addEventListener('pointermove',e=>{
 if(!dockScene19||dockScene19.view!=='walk'||e.pointerId!==dragDock19)return
 dockScene19.yaw+=e.movementX*.005;dockScene19.pitch=clamp(dockScene19.pitch-e.movementY*.006,-.75,.78)
})
renderer.domElement.addEventListener('lostpointercapture',()=>dragDock19=null)
