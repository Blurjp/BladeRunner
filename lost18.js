// The night return service. Counter -> examine in person -> identify -> hand back.
import parcels18 from './returns18.json'
import objects18 from './found18.json'
const found18=()=>ledger18().lost
const returned18=()=>found18().filter(n=>n===3).length
function property18(){
 page18('property',ward18?resumeWalk18:()=>board18(port18.v))
 const stages=found18()
 const cards=parcels18.map((a,i)=>{
  const stage=stages[i],g=residents18[a.giver],owner=residents18[a.owner]
  const action=['Locate in 3D','Identify the owner','Return to '+owner.name,'Returned'][stage]
  const line=stage<2?g.name+' · '+a.spot:owner.name+' · '+owner.role
  return btn('<img src="'+(stage===0?photo18(a.giver):objects18[i])+'" alt=""><section><small>'+action+'</small><h3>'+a.title+'</h3><p>'+venues18[stage<2?g.venue:owner.venue]+'<br>'+line+'</p></section>',()=>stage===0?seek18(i):inspect18(i),'record18')
 }).join('')
 set18(header18('property')+'<main class="journal18"><div class="venue18"><div><small>South Port &nbsp; / &nbsp; '+returned18()+' of 12 returned</small><h2>Lost property</h2><p>Choose a lead. Follow the amber trail on foot and press F at the diamond. Identify the owner, then return the item for ₵2.</p></div></div><div class="records18">'+cards+'</div></main>')
}
function seek18(i){
 if(found18()[i]!==0)return inspect18(i)
 const v=i>>1
 walk18(v)
 ward18.guide=-1
 ward18.seek=i
 ward18.lastFind=-1
 hud18()
}
function findNear18(r){
 let id=-1,d=1.83
 if(!r||!s.network18?.lost)return id
 for(const a of parcels18.slice(2*r.venue,2*r.venue+2)){
  const gap=Math.hypot(r.x-a.x,r.z-a.z)
  if(!found18()[a.id]&&gap<d&&visible16(r,r.x,r.z,a.x,a.z)){id=a.id;d=gap}
 }
 return id
}
function collect18(i){
 if(i<0||!canWalk18()||findNear18(ward18)!==i||found18()[i]!==0)return false
 const a=parcels18[i]
 found18()[i]=1
 if(ward18.seek===i)ward18.seek=-1
 save();inspect18(i);return true
}
function inspect18(i,wrong=false){
 const a=parcels18[i],stage=found18()[i],g=residents18[a.giver],owner=residents18[a.owner]
 if(stage===0)return property18()
 page18('object',property18)
 let text=stage===3?quote18(a.reply):quote18(a.line)
 if(wrong)text+='<p class="wrong18" role="alert">That person has no claim. Check the trade or workplace in the message.</p>'
 let commands=stage===1?'<p>Who left this behind?</p>'+a.choices.map(id=>{
  const c=residents18[id]
  return cardLine18(i,c.name+' &nbsp; / &nbsp; '+c.role,()=>{
   if(found18()[i]!==1)return inspect18(i)
   if(id!==a.owner)return inspect18(i,true)
   found18()[i]=2;save();inspect18(i)
  })
 }).join(''):stage===2?
  cardLine18(i,'Meet '+owner.name,()=>talk18(owner.id),'bright18')+
  cardLine18(i,'Walk to '+owner.name+' · '+venues18[owner.venue],()=>walk18(owner.venue,owner.id)):
  cardLine18(i,'Visit '+owner.name,()=>talk18(owner.id))
 const tag=stage===3?'Returned · '+owner.name:stage===2?'Owner · '+owner.name:'Message from '+g.name
 set18('<div class="split18"><div class="vertical18 item18"><img alt="'+a.title+'" src="'+objects18[i]+'"><section><small>'+venues18[g.venue]+'</small><h2>'+a.spot+'</h2></section></div>'+
  '<article class="dialogue18"><header>'+btn('Lost property',property18)+btn('Residents',()=>board18(port18.v))+(ward18?btn('Back to room',resumeWalk18):'')+'</header><main><small>'+tag+'</small><h3>'+a.title+'</h3>'+text+
  '<div class="answers18">'+commands+cardLine18(i,'Other lost items',property18)+'</div></main></article></div>','portrait18')
}
function returnActions18(id){
 return parcels18.filter(a=>a.owner===id&&found18()[a.id]===2).map(a=>cardLine18(a.id,'Return · '+a.title+' &nbsp; / &nbsp; ₵2',()=>handBack18(a.id,id),'bright18')).join('')
}
function handBack18(i,id){
 const a=parcels18[i]
 if(a.owner!==id||found18()[i]!==2)return false
 found18()[i]=3
 const wallet=state()
 wallet.credits=Math.min(10000,wallet.credits+2)
 save()
 portrait18(id,'Lost property &nbsp; / &nbsp; +₵2',quote18(a.reply),()=>cardLine18(i,'Other lost items',property18,'bright18')+
  cardLine18(i,'Stay with '+residents18[id].name,()=>talk18(id)),()=>talk18(id),a.title)
 return true
}
// A second navigation layer, with its own goal ids. The four contact slots remain unchanged.
function pointLost18(r,own){
 r.seek=-1;r.lastFind=-1;r.finds=[]
 const pathPoints=r.points.slice()
 for(const a of parcels18.slice(2*r.venue,2*r.venue+2)){
  const group=new T.Group()
  const stone=new T.Mesh(own(new T.OctahedronGeometry(.115)),own(new T.MeshBasicMaterial({color:0xf5b779,wireframe:true})))
  const ring=new T.Mesh(own(new T.TorusGeometry(.158,.009,5,32)),own(new T.MeshBasicMaterial({color:0xf5b779})))
  ring.rotation.x=Math.PI*.5;ring.position.y=-.23
  group.add(stone,ring);group.position.set(a.x,a.y+.27,a.z)
  r.sc.add(group);r.finds.push({group,a});pathPoints.push([a.x,a.z])
 }
 r.parcelPoints=pathPoints
}
function trail18(r){
 if(r.seek>=0){
  const saved=r.points
  r.points=r.parcelPoints
  try{return path16(r,4+r.seek%2)}finally{r.points=saved}
 }
 return r.guide>=0?path16(r,r.guide%4):[]
}
function tickFind18(r){
 for(const {a,group} of r.finds){
  group.visible=!r.hideMarkers&&!s.network18?.lost?.[a.id]
  group.rotation.y=r.clock*1.3
  group.children[0].position.y=.048*Math.sin(r.clock*3)
  group.scale.setScalar(a.id===r.seek?1.36:1)
 }
}
function prompt18(n){
 if(n<0)return ''
 const g=residents18[n]
 return btn('<img src="'+photo18(n)+'" alt=""><span><small>'+g.role+'</small><br>E &nbsp; Talk to '+g.name+'</span>',()=>talk18(n),'speak18')
}
