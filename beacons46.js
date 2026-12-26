// A removable landing stencil. Keep the entire fitting within the clear
// 11.8-by-14-metre minimum deck, including its low edge lights.
function runway46(T,root,own){
 const deck=new T.Group()
 deck.visible=false;root.add(deck)
 const strip=own(new T.PlaneGeometry(10.68,13.34))
 const c=document.createElement('canvas')
 c.width=1024;c.height=1280
 const pen=c.getContext('2d')
 const tex=own(new T.CanvasTexture(c))
 tex.colorSpace=T.SRGBColorSpace
 const paint=own(new T.MeshBasicMaterial({map:tex,transparent:true,opacity:.91,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}))
 const stencil=new T.Mesh(strip,paint)
 stencil.rotation.x=-Math.PI/2
 stencil.position.y=.049;deck.add(stencil)
 const unit=own(new T.BoxGeometry(.88,.048,.08))
 const bulb=own(new T.MeshBasicMaterial({color:0x8eefe6}))
 const lights=own(new T.InstancedMesh(unit,bulb,12)),m=new T.Matrix4()
 let n=0
 for(const sign of [-1,1])for(const x of [-4.68,-3.47,-2.26,2.26,3.47,4.68]){
  lights.setMatrixAt(n++,m.makeTranslation(x,.072,6.46*sign))
 }
 deck.add(lights)
 let previous=''
 function redraw(code,ink,off){
  pen.clearRect(0,0,1024,1280)
  pen.strokeStyle=ink;pen.fillStyle=ink
  pen.lineWidth=7;pen.setLineDash([57,22]);pen.beginPath();pen.arc(512,640,445,0,Math.PI*2);pen.stroke()
  pen.setLineDash([])
  pen.lineWidth=10
  for(const x of [111,913])for(const z of [110,1170]){
   pen.beginPath()
   pen.moveTo(x<512?x+111:x-111,z)
   pen.lineTo(x,z);pen.lineTo(x,z<640?z+117:z-117)
   pen.stroke()
  }
  pen.textAlign='center'
  for(let i=0;i<2;i++){
   pen.save()
   pen.translate(512,640);pen.rotate(Math.PI*i)
   pen.font='bold 83px monospace';pen.fillText(code,0,-485)
   pen.font='bold 35px monospace';pen.fillText(off?'UNLIT   /   07':'RELAY   /   07',0,-431)
   pen.restore()
  }
  tex.needsUpdate=true
 }
 return (d,time)=>{
  const b=d.channel46
  const pin=d.pin44?.[1]===3&&d.track44<0?d.pin44[0]:-1
  if(!b&&pin!==69){deck.visible=false;return}
  const goal=beaconCode46(d)
  deck.visible=pin===goal.id||!!b&&goal.present&&b.ending===null
  if(!deck.visible)return
  const signal=b?.signal??first46(d).signal
  const signature=goal.code+'-'+signal
  if(previous!==signature){
   previous=signature
   const [x,z,,,height]=surfaces43[goal.id]
   deck.position.set(x,height,z)
   lights.visible=signal!==0
   redraw(goal.code,['#bebda6','#83dcff','#ffb354','#92f3e2'][signal],!lights.visible)
  }
  const u=time%4.8
  const glow=u<.36||(u>=.88&&u<1.24)||(u>=1.8&&u<3.2)
  bulb.color.setHex([0,0x339de7,0xff8c2c,0x4fd7c5][signal]).multiplyScalar(glow?1.96:.45)
 }
}