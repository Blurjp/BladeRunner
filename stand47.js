// Existing South Port canopy outside Station Six. Bench front is +Z.
// Keep both the concourse and the lane at 19.35 clear for pedestrians.
const seat47={x:-8.8,z:16.91}
function seatBlock47(x,z){
 return Math.abs(x-seat47.x)<1.86&&z>16.38&&z<17.87
}
function bySeat47(p){
 return Math.abs(p.x-seat47.x)<1.88&&p.z>=17.87&&p.z<19.49
}
function makeStand47(T){
 const root=new T.Group(),assets=new Set(),own=o=>(assets.add(o),o)
 root.position.set(seat47.x,0,seat47.z);root.name='South Port / relief drivers'
 const iron=0x172327,rust=0x7e3321,gold=0xc3995a,putty=0xd7ba93,
  jade=0x136863,green=0x89ffe0,orange=0xffb570,brass=0xb17836,black=0x09151c,steel=0x697373
 const stock=own(new T.MeshStandardMaterial({metalness:.27,roughness:.44})),lit=own(new T.MeshBasicMaterial())
 const box=own(new T.BoxGeometry()),rod=own(new T.CylinderGeometry(.5,.5,1,18))
 const batches=[],proto=new T.Object3D()
 function add(mesh,mat,c,x,y,z,w,h,d,ax=0,ay=0,az=0){
  let batch=batches.find(b=>b.mesh===mesh&&b.mat===mat)
  if(!batch)batches.push(batch={mesh,mat,parts:[]})
  proto.position.set(x,y,z);proto.rotation.set(ax,ay,az);proto.scale.set(w,h,d)
  proto.updateMatrix();batch.parts.push([proto.matrix.clone(),new T.Color(c)])
 }
 const slab=(c,...args)=>add(box,stock,c,...args)
 const strip=(c,...args)=>add(box,lit,c,...args)
 const pipe=(c,...args)=>add(rod,stock,c,...args)
 const pi=Math.PI,half=pi*.5
 let seed=776
 const next=()=>((seed=seed*48271%2147483647)/2147483647)
 function placard(x,y,z,w,h,draw){
  if(typeof document==='undefined')return
  const c=document.createElement('canvas')
  c.width=1024;c.height=Math.round(1024*h/w)
  const a=c.getContext('2d')
  a.scale(c.width/1024,c.height/256)
  a.fillStyle='#10222a';a.fillRect(0,0,1024,256)
  a.textBaseline='alphabetic'
  draw(a)
  for(let n=0;n<2300;n++){
   a.fillStyle=next()>.5?'#04232a36':'#edd38419'
   a.fillRect(next()*1024,next()*256,next()*4,1.5)
  }
  const texture=own(new T.CanvasTexture(c));texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4
  const material=own(new T.MeshBasicMaterial({map:texture}))
  const sign=new T.Mesh(own(new T.PlaneGeometry(w,h)),material)
  sign.position.set(x,y,z);root.add(sign)
 }
 // A wall of fluted ceramic. Its longer seams run down to the brass kick plate.
 slab(black,0,1.51,-.652,3.75,3.02,.142)
 for(let i=0;i<34;i++){
  const x=(i-16.5)*.109
  slab(i%3===0?0x264441:0x123732,x,1.415,-.562,.103,2.666,.072)
  slab(i%4===0?0x29473a:0x285052,x+.029,1.404,-.52,.013,2.63,.033)
 }
 slab(iron,0,.129,-.48,3.72,.255,.082)
 for(const y of [.14,.24,1.64,2.79])slab(brass,0,y,-.43,3.72,.016,.043)
 for(const s of [-1,1]){
  pipe(iron,s*1.776,1.565,-.355,.11,3.13,.11)
  for(const h of [.18,.81,1.74,2.54,2.73])pipe(gold,s*1.776,h,-.355,.126,.03,.126)
  strip(s===1?green:orange,s*1.776,1.686,-.289,.028,2.115,.022)
 }
 slab(iron,0,2.947,.2,3.66,.14,1.72)
 for(let i=0;i<14;i++)slab(steel,(i-6.5)*.257,2.856,.2,.016,.047,1.645)
 strip(0xffefcc,0,2.821,.81,3.41,.031,.095)
 strip(0x92e5e6,0,2.824,-.24,3.41,.023,.061)
 slab(brass,0,2.892,1.074,3.7,.091,.057)
 slab(black,0,2.269,-.391,3.148,.828,.102)
 placard(0,2.269,-.335,3.089,.768,a=>{
  a.fillStyle='#ffb268';a.fillRect(0,0,208,256);a.fillStyle='#101e23'
  a.font='bold 145px sans-serif';a.fillText('07',21,177)
  a.fillStyle='#a5e9da';a.font='bold 32px monospace';a.fillText('S T A T I O N   S I X   /   C R E W',252,54)
  a.fillStyle='#fff1cd';a.font='68px Georgia, serif';a.fillText('North Apron',244,146)
  a.fillStyle='#f9b065';a.font='bold 29px monospace';a.fillText('FIRST COACH     05.00      BAY   2',251,216)
  a.fillStyle='#e8bc81';a.fillRect(785,121,150,7)
  a.beginPath();a.moveTo(935,101);a.lineTo(966,124);a.lineTo(935,147);a.fill()
 })
 // Spaced sapele slats. Front lip and the bright side of the varnish are separate.
 for(let j=0;j<2;j++)for(let i=0;i<8;i++){
  const y=j?.53+i*.079:.4375,z=j?-.243-i*.014:-.207+i*.076
  slab([0x68331c,0x793d20,0x904820,0x673418][(j+i)%4],0,y,z,3.14,.045,.068,j?1.392:0)
  slab(0xb6723d,0,y+(j?.028:.023),z+(j?.021:.025),3.11,.002,.004)
  for(const s of [-1,1])pipe(iron,s*1.37,y+(j?0:.023),z+(j?.025:0),.016,.004,.016,j?half:0)
 }
 for(const x of [-1.452,.215,1.452]){
  slab(iron,x,.373,.033,.076,.083,.619)
  slab(iron,x,.741,-.342,.064,.712,.048,-.188)
  for(const s of [-1,1]){
   slab(iron,x,.175,s*.165,.058,.368,.07,s*.32)
   slab(steel,x,.019,s*.215,.124,.038,.14)
  }
 }
 for(const s of [-1,1]){
  pipe(brass,s*1.509,.545,.241,.041,.324,.041)
  slab(brass,s*1.509,.71,.002,.058,.036,.516)
  slab(iron,s*1.509,.729,.002,.063,.011,.397)
 }
 slab(black,0,.343,.351,3.036,.093,.019)
 strip(orange,0,.364,.362,2.983,.009,.002)
 // The clock rests on a stamped seat stub rather than floating over a slat.
 slab(putty,.147,.461,.201,.268,.002,.167,0,.17)
 for(let i=0;i<9;i++)slab(rust,.068+i*.02,.4624,.275-i*.00345,.011,.00064,.004,0,.17)
 for(let i=0;i<12;i++)slab(i%2?steel:gold,-1.482+.27*i,.009,3.15,.136,.006,.072)
 for(const batch of batches){
  const group=own(new T.InstancedMesh(batch.mesh,batch.mat,batch.parts.length))
  batch.parts.forEach(([m,c],i)=>{group.setMatrixAt(i,m);group.setColorAt(i,c)})
  root.add(group)
 }
 let done=false
 function dispose(){
  if(done)return
  done=true;root.removeFromParent()
  for(const a of assets)a.dispose()
  assets.clear()
 }
 return {root,dispose}
}
export {seat47,seatBlock47,bySeat47,makeStand47}
