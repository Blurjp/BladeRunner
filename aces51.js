import * as T from 'three'

// Seven. The main sheet ends at y=2.9785. All the fine geometry lives
// within half a metre of its origin to preserve the thin card edges.
export function makeAces51(){
 const root=new T.Group(),assets=new Set(),own=a=>(assets.add(a),a)
 root.name='Seven / the unfinished hand'
 root.position.set(1469.2,2.9785,19.2)
 const pi=Math.PI,half=pi/2,tau=2*pi
 let seed=518
 const random=()=>((seed=Math.imul(seed,48271)>>>0)/4294967296)
 const group=(p,name,x=0,y=0,z=0)=>{
  const g=new T.Group();g.name=name;g.position.set(x,y,z);p.add(g);return g
 }
 const mesh=(p,name,geo,mat,x=0,y=0,z=0)=>{
  const m=new T.Mesh(geo,mat);m.name=name;m.position.set(x,y,z);p.add(m);return m
 }
 const atlas=[
  'deck','2D','3C','4H','5S','6D','7C','8H','9S','10D','3S','5H','AH','note'
 ]
 const W=384,H=536,cols=4,rows=4
 const paper=own(new T.MeshBasicMaterial({color:0xe9e5db,side:T.FrontSide}))
 const symbols={D:'♦',C:'♣',S:'♠',H:'♥'}
 // Each digit and letter on the hidden card has its own pen path.
 // The little terminal ticks and unequal crossbars are intentional.
 const pen={
  '3':['1,2 4,0 8,1 9,4 7,7 4,8 7,8 9,10 9,13 7,16 3,16 0,14'],
  '6':['8,1 6,0 3,2 1,6 0,10 1,14 3,16 7,15 9,12 8,9 5,7 1,9'],
  '1':['1,4 6,0 5,16','1,16 9,16'],
  '0':['5,0 2,2 0,8 1,14 3,16 6,16 9,12 9,4 8,1 5,0'],
  '8':['5,8 2,6 1,3 3,0 7,0 9,3 8,5 1,11 0,14 3,16 7,16 9,13 8,10 5,8'],
  E:['9,0 1,0 0,16 9,16','1,8 7,8'],X:['0,0 9,16','9,0 0,16'],
  C:['9,2 6,0 2,2 0,8 1,14 5,16 9,14'],H:['1,0 0,16','9,0 8,16','0,8 9,7'],
  A:['0,16 4,0 9,16','1,11 8,11'],N:['0,16 1,0 9,16 9,0'],
  G:['9,2 6,0 2,2 0,8 1,14 5,16 9,14 9,9 5,9']
 }
 function hand(g,word,cx,cy,size){
  g.save();g.translate(cx,cy);g.scale(size,size)
  g.lineCap='round';g.lineJoin='round';g.strokeStyle='#173c53';g.fillStyle='#173c53'
  const advance=13
  for(let i=0;i<word.length;i++){
   const ch=word[i]
   g.save();g.translate((i-(word.length-1)/2)*advance-4.5,random()*1.2)
   g.rotate((random()-.58)*.099);g.transform(1,0,-.071,1,0,0)
   if(ch==='•'){g.beginPath();g.arc(4.5,8,1.46,0,tau);g.fill()}
   else for(const row of pen[ch]){
    g.lineWidth=1.36+random()*.37;g.beginPath()
    for(const [x,y] of row.split(' ').map(p=>p.split(',').map(Number)))g.lineTo(x+random()*.32,y+random()*.26)
    g.stroke()
   }
   g.restore()
  }
  g.restore()
 }
 function printDeck(){
  if(typeof document==='undefined')return
  const canvas=document.createElement('canvas')
  canvas.width=W*cols;canvas.height=H*rows
  const g=canvas.getContext('2d')
  if(!g)return
  function pip(x,y,sym,size,inverted=false){
   g.save();g.translate(x,y);if(inverted)g.rotate(pi)
   g.font='bold '+size+'px serif';g.fillText(sym,0,.038*size);g.restore()
  }
  atlas.forEach((id,i)=>{
   g.save();g.translate(i%cols*W,(i/cols|0)*H)
   g.fillStyle='#f2e7c8';g.fillRect(0,0,W,H)
   g.strokeStyle='#b9a480';g.lineWidth=2;g.strokeRect(9,9,W-18,H-18)
   g.textAlign='center';g.textBaseline='middle'
   if(id==='deck'||id==='note'){
    g.fillStyle='#71362c';g.fillRect(19,19,W-38,H-38)
    g.strokeStyle='#d3aa78';g.strokeRect(28,28,W-56,H-56)
    for(let v=0;v<21;v++)for(let u=0;u<14;u++){
     const x=43+u*23,y=47+v*22
     g.beginPath();g.moveTo(x-9,y);g.lineTo(x,y-9);g.lineTo(x+9,y)
     g.lineTo(x,y+9);g.closePath();g.stroke()
     g.fillStyle='#f6c087';g.fillRect(x-2,y-2,4,4)
    }
    if(id==='note'){
     g.save();g.translate(192,267);g.rotate(-.061)
     g.fillStyle='#38201791';g.fillRect(-176,-126,360,274)
     g.fillStyle='#efe1be';g.fillRect(-180,-132,360,274)
     for(let j=0;j<7;j++){g.fillStyle='#d6c59f';g.fillRect(-179,-108+j*38,358,1.65)}
     hand(g,'EXCHANGE',0,-83,2.46)
     hand(g,'36•10•8',1,3,3.78)
     g.strokeStyle='#324a5e';g.lineWidth=3.6;g.beginPath();g.moveTo(-137,96)
     g.quadraticCurveTo(-85,88,149,97);g.stroke()
     for(const x of [-162,162])for(let j=0;j<4;j++){
      g.fillStyle='#735b3680';g.fillRect(x,-120+j*12,2,4)
     }
     g.restore()
    }
   }else{
    const suit=id.at(-1),sym=symbols[suit],rank=id.slice(0,-1)
    g.fillStyle=suit==='D'||suit==='H'?'#b13223':'#162d38'
    for(let k=0;k<2;k++){
     g.save();if(k){g.translate(W,H);g.rotate(pi)}
     g.font='bold 57px serif';g.fillText(rank,49,52)
     pip(49,107,sym,44)
     g.restore()
    }
    if(rank==='A'){
     pip(192,254,sym,237)
     g.font='bold 16px serif';g.fillText('WEST   •   PIER',192,399)
    }else{
     const n=+rank
     if(n===2||n===3){pip(192,105,sym,74);pip(192,431,sym,74,true)}
     else{
      const rowCount=n>8?4:n>5?3:2
      for(let j=0;j<rowCount;j++)for(const x of [119,265]){
       const y=104+j*328/(rowCount-1);pip(x,y,sym,72,y>268)
      }
     }
     if([3,5,9].includes(n))pip(192,268,sym,71)
     if([7,8,10].includes(n))pip(192,185,sym,68)
     if(n===8||n===10)pip(192,351,sym,68,true)
    }
   }
   for(let j=0;j<1630;j++){
    g.fillStyle=random()>.5?'#6b4c2323':'#fffae022'
    g.fillRect(random()*W,random()*H,.63+random()*2,.6+random()*2)
   }
   // Thumb-polished edges, an old diagonal corner crease and coffee tide.
   for(let j=0;j<46;j++){
    g.fillStyle='#92622f2a';g.fillRect(random()*W,random()>.5?random()*6:H-7,1+random()*11,4)
   }
   g.strokeStyle='#95613955';g.lineWidth=2.6;g.beginPath();g.moveTo(W-71,H);g.lineTo(W,H-56);g.stroke()
   g.strokeStyle='#7b411520';g.lineWidth=8;g.beginPath();g.arc(47,-24,139,.24,1.97);g.stroke()
   g.restore()
  })
  const map=own(new T.CanvasTexture(canvas))
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;paper.map=map
 }
 printDeck()
 // Sub-millimetre curled paper with real edge thickness. A single
 // indexed surface includes the front, reverse and worn paper edge.
 const cache=new Map()
 function stock(id){
  if(cache.has(id))return cache.get(id)
  const P=[],U=[],F=[],w=.0662,h=.0924,r=.0038
  const face=(x,y,i,n)=>{
   const z=.0015*Math.max(0,x/w+y/h-.66)**2+.00011*Math.sin(82*x)
   P.push(x,y,z+.00038*n)
   U.push(((i%cols)+.5+n*x/w*.977)/cols,1-((i/cols|0)+.5-y/h*.978)/rows)
  }
  for(const n of [1,-1]){
   const i=atlas.indexOf(n>0?id:id==='AH'?'note':'deck')
   face(0,0,i,n)
   for(let k=0;k<4;k++)for(let j=0;j<6;j++){
    const a=k*half+j*half/5,x=k===0||k===3?1:-1,y=k<2?1:-1
    face(x*(w/2-r)+Math.cos(a)*r,y*(h/2-r)+Math.sin(a)*r,i,n)
   }
  }
  for(let j=0;j<24;j++){
   const a=j+1,b=(j+1)%24+1
   F.push(0,a,b,25,b+25,a+25,a,a+25,b,b,a+25,b+25)
  }
  const geo=own(new T.BufferGeometry())
  geo.setAttribute('position',new T.Float32BufferAttribute(P,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(U,2));geo.setIndex(F)
  cache.set(id,geo);return geo
 }
 const shades=own(new T.MeshBasicMaterial({color:0x321c0e,transparent:true,opacity:.21,depthWrite:false}))
 const shadowShape=own(new T.PlaneGeometry(.0678,.0932))
 function card(id,x,z,h,yaw,back=false){
  const g=group(root,id==='AH'?'Hidden ace / hearts':'Family hand / '+id,x,h,z)
  g.rotation.y=yaw
  const shadow=mesh(g,'Paper / contact shade',shadowShape,shades,.0008,-.00053,.0008)
  shadow.rotation.x=-half
  const seat=group(g,'Paper / hinge');seat.rotation.x=-half
  const leaf=mesh(seat,'Card / '+id,stock(id),paper);leaf.rotation.y=back?pi:0
  return {g,leaf,shadow}
 }
 for(const [x,z,ranks,a] of [[-.19,-.146,['2D','8H','5S'],.428],[.212,-.158,['3C','6D','10D'],-.541],[.064,.032,['9S','4H','7C'],.216]]){
  for(let i=-1;i<=1;i++)card(ranks[i+1],x+.049*i,z+i*.009,.00089+.00117*(i+1),a-i*.25)
 }
 card('3S',-.055,-.088,.00086,.268)
 card('5H',.014,-.196,.00086,-.53)
 for(let j=0;j<12;j++)card('deck',.369,-.167,.00135+.00084*j,.039+.016*Math.sin(j),true)
 const hero=card('AH',.213,.18,.00094,-.105)
 hero.g.userData.inscription='36  •  10  •  8'
 hero.g.userData.destination='EXCHANGE'

 // Batched keepsakes. The green cloth is an unpicked offcut with a
 // narrow stitched hem, three pleats, a clipped thread and brass button.
 const box=own(new T.BoxGeometry()),tube=own(new T.CylinderGeometry(.5,.5,1,24))
 const ring=own(new T.TorusGeometry(.452,.048,8,32))
 const linen=own(new T.MeshStandardMaterial({metalness:.092,roughness:.675}))
 const metal=own(new T.MeshStandardMaterial({metalness:.58,roughness:.391}))
 const parts=new Map(),temp=new T.Object3D()
 function add(g,m,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  const key=g.id+'-'+m.id
  if(!parts.has(key))parts.set(key,{g,m,list:[]})
  temp.position.set(x,y,z);temp.scale.set(w,h,d)
  temp.rotation.set(rx,ry,rz,'YXZ');temp.updateMatrix()
  parts.get(key).list.push([temp.matrix.clone(),new T.Color(c)])
 }
 const slab=(...args)=>add(box,linen,...args)
 const post=(c,x,y,z,w,h,m=linen)=>add(tube,m,c,x,y,z,w,h,w)
 const hoop=(c,x,y,z,w,a=half,b=0,m=linen)=>add(ring,m,c,x,y,z,w,w,w,a,b,0)
 slab(0x1b3a31,-.138,.008,.205,.428,.015,.193)
 slab(0x2b5647,-.128,.019,.207,.418,.012,.181,0,-.012)
 slab(0x1c4e40,-.127,.028,.206,.408,.009,.175,0,-.021)
 for(let j=0;j<28;j++){
  const u=-.315+j*.0107
  slab(0x507253,u,.034,.208,.005,.0017,.154,0,-.033)
  slab(0xb09e6b,u,.035,.281,.006,.002,.002)
  slab(0xb09e6b,u,.035,.135,.006,.002,.002)
 }
 for(const z of [.163,.201,.239]){
  for(let k=0;k<8;k++){
   const size=.0172*Math.sin((k+.5)*pi/8)
   slab(k<4?0x396242:0x2c5742,-.155,.034+size*.238,z+(k-3.5)*.0039,.334,.0018,.0044,-.392*Math.cos(pi*(k+.5)/8))
  }
 }
 slab(0x265641,.031,.042,.209,.104,.016,.187,0,.027)
 slab(0x658965,.075,.051,.209,.003,.001,.18,0,.025)
 for(let i=0;i<18;i++)slab(0xb1925b,.069,.052,.127+i*.0094,.0016,.001,.006)
 post(0xb87728,.044,.053,.213,.028,.006,metal)
 hoop(0xdbac52,.044,.057,.213,.026,half,0,metal)
 slab(0x553827,.044,.058,.212,.0016,.0011,.014)
 slab(0x553827,.044,.058,.209,.008,.0012,.0016)
 hoop(0x624319,.044,.058,.203,.005)
 for(const s of [-1,1])slab(0x624319,.044+s*.003,.058,.217,.007,.0016,.0019,0,s*.48)
 // Looped thread coiled around a wooden spool on the quilt.
 post(0x845338,-.408,.006,.152,.047,.011)
 post(0x194632,-.408,.037,.152,.038,.056)
 for(let j=0;j<17;j++)hoop(j%3?0x265339:0x346143,-.408,.015+j*.0028,.152,.039)
 post(0xad7942,-.408,.067,.152,.047,.009)
 post(0x402715,-.408,.072,.152,.012,.001)
 for(let j=0;j<13;j++){
  const u=j/12
  slab(0x194632,-.415+.061*u,.0014,.162+u*.112,.0018,.0013,.012,0,.48+.341*Math.sin(j*.703))
 }
 const trayY=.035
 slab(0x6c3825,-.127,trayY,-.507,.477,.007,.223)
 for(const x of [-.357,.103])slab(0x815030,x,.046,-.507,.012,.026,.226)
 for(const z of [-.611,-.403])slab(0x885533,-.127,.046,z,.477,.025,.008)
 for(const [x,c] of [[-.26,0xe1c697],[.008,0x215066]]){
  const z=-.511
  post(0xe6d4b7,x,.044,z,.141,.011)
  hoop(0xaf8e55,x,.05,z,.143)
  post(c,x,.093,z,.086,.088)
  post(0x5f351c,x,.1375,z,.077,.0027)
  hoop(0xe5cd9c,x,.139,z,.086)
  hoop(c,x+(x<-.1?-.044:.044),.091,z,.048,0)
  for(let j=0;j<5;j++)slab(0x7c6038,x+.016*Math.sin(j),.139,z+.023*Math.cos(j),.004,.001,.002)
 }
 for(let i=0;i<5;i++)slab(0xd0b999,-.141+.023*(i%3),.049,-.484-.022*(i/3|0),.018,.018,.018,0,random()*.4)
 slab(0xc9a377,-.121,.043,-.574,.072,.008,.036,0,-.117)
 slab(0xb1844b,-.123,.052,-.571,.068,.008,.039,0,.052)
 for(let j=0;j<5;j++)post(0x714624,-.148+j*.012,.057,-.575,.0026,.001)
 for(const {g,m,list} of parts.values()){
  const inst=own(new T.InstancedMesh(g,m,list.length))
  list.forEach(([matrix,col],i)=>{inst.setMatrixAt(i,matrix);inst.setColorAt(i,col)})
  inst.name='Seven / tea and sewing';inst.computeBoundingSphere();root.add(inst)
 }
 parts.clear()
 const views={
  deal:[1469.262,3.868,19.643,1469.188,3.021,19.077,42],
  swatch:[1469.13,3.316,19.679,1469.108,3.022,19.405,42],
  ace:[1469.409,3.204,19.446,1469.409,2.987,19.388,43]
 }
 let dead=false
 const smooth=u=>(u=Math.max(0,Math.min(1,u)),u*u*(3-2*u))
 function update(w,clock=0,dt=0){
  if(dead)return
  const at=w?.a?.at
  const show=!!w?.talk&&(at==='sleeve'||at==='witness'||at==='back')
  hero.g.visible=show
  if(!show)return
  // Derive position from dialogue time so a paused or restored visit
  // presents exactly the same evidence. Rotate about the long edge.
  const t=Number.isFinite(clock)?Math.max(0,clock):0
  const draw=at==='sleeve'?smooth(t/.67):1
  const turn=at==='back'?1:at==='witness'?smooth((t-.076)/.682):0
  const angle=turn*pi
  const lift=.036*Math.sin(angle)
  hero.g.position.set(.132+.081*draw,.00096,.187-.008*draw)
  hero.g.rotation.y=.016-.121*draw
  hero.leaf.rotation.y=angle
  hero.leaf.position.z=lift
  hero.shadow.scale.x=Math.max(.118,Math.abs(Math.cos(angle)))
 }
 function dispose(){
  if(dead)return
  dead=true
  root.removeFromParent()
  for(const a of assets)a.dispose()
  root.clear();cache.clear();assets.clear()
 }
 update(null)
 return {root,update,dispose,views}
}

