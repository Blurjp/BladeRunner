// The six relays of the West Pier post run through existing South Port hardware.
function trail33(b){
 if(!b.power)return ''
 if(b.sent)return 'Six receipts delivered   /   Revisit slot 07 to listen again'
 if(b.forward===63)return 'Six replies ready   /   Take them to slot 07 in Unit Seven and press P'
 return 'Forwarding book   /   '+bitCount28(b.forward)+' of 6 replies   ·   K then 4–9   ·   Use 1 then R at each address'
}
function forward33(r,i){
 const b=r.d.post33
 if(!b.power||i<3||i>8)return
 b.forward|=1<<(i-3)
 play33(r,post33.forwards[i-3])
 save()
}
function stamps33(r,room){
 const shape=new T.BoxGeometry(.179,.039,.028)
 const lit=new T.MeshBasicMaterial({color:0x69fff4})
 const dim=new T.MeshStandardMaterial({color:0x162528,metalness:.25,roughness:.36})
 const lamps=[]
 for(let j=0;j<6;j++){
  const slot=j===5?6:j
  const light=new T.Mesh(shape,dim)
  light.name='Forwarded / '+count32.sites[j][0]
  light.position.set(-5.44+((slot%4)-1)*1.151-.33,2.112-.699*Math.floor(slot/4),-.024)
  lamps.push(light);room.root.add(light)
 }
 const dispose=room.dispose,step=room.step
 room.step=(...args)=>{
  step(...args)
  const b=r.d.post33
  for(let j=0;j<6;j++)lamps[j].material=(b.forward>>j&1)?lit:dim
  lit.color.setHex(b.sent?0xffbb69:0x69fff4)
 }
 room.dispose=()=>{shape.dispose();lit.dispose();dim.dispose();dispose()}
}
function receive33(r){
 const b=r.d.post33
 if(r.room?.post33!==2||r.focus!==0||b.forward!==63)return false
 b.sent=true
 play33(r,post33.home);hud28(r);save()
 return true
}
