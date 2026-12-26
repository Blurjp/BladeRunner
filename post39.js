// A transfer can travel farther than its owner. Its reply follows the next
// arrival, even when the sender has already saved and left the train.
const railPost39=[
 {car:0,by:'Graham Pike',title:'A stop in pencil',
  letter:'There’s room at the bottom of my statement for one more address. The clerk offered me a copy. Where should I put it?',
  choices:['Pin it up at the inquiry','Take it to the families']},
 {car:2,by:'Eve North',title:'One more circuit',
  letter:'Graham says I can bring someone along for the last run. Kit’s asleep with one shoe on. I could wake him. Or I could ask to work the doors myself.',
  choices:['Ask for the doors','Wake Kit and show him']},
 {car:3,by:'Eve North',title:'Friday, after dark',
  letter:'Ada’s been taking two buses to avoid the steps outside her flat. She says she likes the view. There are two spaces on the rota. Who’s walking with me?',
  choices:['Meet me at the steps','Take Ada the long way']}
]
function railBox39(r,a){
 const h=r.d.half39
 if(!(h?.choice>=0))return
 const {car}=railPost39[h.choice]
 const root=new T.Group(),own=a.own,geo=own(new T.BoxGeometry())
 root.name='Night rail / Half Fare'
 root.position.set(-1.45,1.52,car*14+.73)
 root.rotation.y=Math.PI*.5
 a.sc.add(root)
 const material=new Map()
 function box(c,x,y,z,w,t,d,light=false){
  if(!material.has(c))material.set(c,own(light?new T.MeshBasicMaterial({color:c}):new T.MeshStandardMaterial({color:c,metalness:.49,roughness:.36})))
  const m=new T.Mesh(geo,material.get(c))
  m.position.set(x,y,z);m.scale.set(w,t,d);root.add(m)
  return m
 }
 const brass=0xc4904a,ink=0x061217
 box(0x0c222d,0,0,-.122,.515,.373,.264)
 box(brass,0,.006,.016,.487,.346,.022)
 box(0x364653,0,.007,.034,.472,.328,.016)
 box(ink,0,-.02,.048,.402,.052,.02)
 box(brass,0,.012,.069,.415,.014,.061)
 for(const x of [-.21,.21])for(const y of [-.13,.13]){
  box(brass,x,y,.046,.025,.025,.013).rotation.z=.68
  box(ink,x,y,.054,.018,.003,.002).rotation.z=.68
 }
 for(let i=0;i<13;i++)box(ink,.101+i*.007,-.104,.045,.003,.048,.006)
 const lamp=box(0xffb14a,-.167,-.105,.049,.038,.017,.009,true)
 const board=document.createElement('canvas')
 board.width=768;board.height=160
 const p=board.getContext('2d')
 p.fillStyle='#ffdf98';p.fillRect(0,0,768,160)
 p.fillStyle='#6a341b';p.fillRect(0,0,165,160);p.textAlign='center'
 p.fillStyle='#fff3ce';p.font='bold 97px monospace';p.fillText('0'+(car+1),83,115)
 p.fillStyle='#181b1e';p.font='bold 79px monospace';p.fillText('NIGHT POST',464,110)
 const tex=own(new T.CanvasTexture(board));tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 const plate=new T.Mesh(own(new T.PlaneGeometry(.37,.077)),own(new T.MeshBasicMaterial({map:tex})))
 plate.position.set(0,.094,.047);root.add(plate)
 const paper=box(0xffe1a3,0,-.056,.104,.175,.108,.004,true)
 paper.rotation.x=-.68
 const stripe=box(0xa43629,0,-.084,.13,.173,.015,.005,true);stripe.rotation.x=-.68
 const seal=box(0x77432b,-.026,-.065,.115,.096,.005,.006,true);seal.rotation.x=-.68
 a.post39={update(){
  const waiting=h.post>=0&&!h.delivered
  lamp.material.color.setHex(h.delivered?0x7ffffd:waiting?0x632210:0xffab35)
  stripe.visible=paper.visible=seal.visible=!waiting
 }}
 a.post39.update()
}
function postLabel39(h){
 if(!(h?.choice>=0))return ''
 return h.delivered?'Read reply':h.post>=0?'In transit':'Post · Car 0'+(railPost39[h.choice].car+1)
}
function visitPost39(r){
 const a=r.rail,q=a.q,i=railPost39[r.d.half39.choice].car,z=i*14
 const steps=q.x>=1.86?[[3.18,q.z],[3.18,z],[0,z]]:[[0,q.z],[0,z]]
 path30(r,[...steps,[.13,z+.69]],'post39')
}
function openPost39(r){
 const h=r.d.half39,z=railPost39[h.choice].car*14,c=r.c
 c.position.set(-.59,1.55,z+.54);c.lookAt(-1.36,1.49,z+1.04);c.fov=38;c.updateProjectionMatrix()
 r.eli.o.visible=r.eli.shadow.visible=false
 cityRide31(r,r.rail,0)
 toggle28(r,'postcard39')
}
function keyPost39(r,k){
 const h=r.d.half39,a=r.rail
 if(['b','escape'].includes(k)){
  if(a.reading39){a.reading39.abort();quiet33(r);a.reading39=false}
  toggle28(r);camera30(r,a);cityRide31(r,a,0);return
 }
 if(h.post===-1){
  if(!['1','2'].includes(k)||!send39(h,+k-1,a.q.leg))return
  a.post39.update();r.redraw=true;save();hud28(r);return
 }
 if(k==='e'||k==='enter'){
  if(!h.delivered){toggle28(r);camera30(r,a);cityRide31(r,a,0);return}
  if(a.reading39){a.reading39.abort();quiet33(r);a.reading39=false}
  else if(!s.mute15){
   play33(r,words39['post'+h.post]);a.reading39=new AbortController()
   r.rx33.addEventListener('ended',()=>{
    if(r.rail===a&&a.reading39&&r.menu==='postcard39'){a.reading39.abort();quiet33(r);a.reading39=false;hud28(r)}
   },{once:true,signal:a.reading39.signal})
  }
  hud28(r)
 }
}
function postcard39(r,a,g){
 const h=r.d.half39,d=railPost39[h.choice],sent=h.post>=0,back=h.delivered
 const voice=back&&words39['post'+h.post],title=back?'Return post':sent?'On its way':d.title
 const body=back?voice[1]:sent?'Your answer has gone into the mailbag. Come back to this box after the next stop. A copy will go to the night line at Station Six.':d.letter
 const nav=!sent?d.choices.map((t,j)=>g(String(j+1),t)).join(''):
  back?(s.mute15?'':g('e',a.reading39?'Stop playback':'Play reply','gold28')):g('e','Ride on','gold28')
 ui.innerHTML='<div class="sky28 letter39"><header><div><label>Half Fare &nbsp; / &nbsp; Car 0'+(d.car+1)+'</label></div><nav>'+g('Esc','Close')+'</nav></header>'+
  '<article><label>'+(back?castNames39[voice[0]]:d.by)+' &nbsp; / &nbsp; To Eli</label><h2>'+title+'</h2><p>'+body+'</p>'+
  (sent?'<small>Sent &nbsp; / &nbsp; '+d.choices[h.post%2]+'</small>':'')+'</article><footer><nav>'+nav+'</nav></footer></div>'
}
