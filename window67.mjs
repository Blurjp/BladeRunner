import * as T from 'three'
import {batched64} from './district64.mjs'
import {paint64} from './wet64.mjs'

export function makeWindow67(){
 const root=new T.Group(),{box,lit,beam,finish}=batched64(root)
 const steel=0x667b7f,brass=0xebb769,teal=0x195362,dark=0x132329,ink=0x081318
 root.position.set(-5,0,18.14);root.rotation.y=Math.PI
 box(steel,0,1.61,0,1.94,2.86,.122)
 box(dark,0,1.795,.071,1.807,2.246,.062)
 for(const side of [-1,1]){
  box(teal,side*.842,1.64,.119,.124,2.533,.075)
  box(brass,side*.795,1.64,.167,.013,2.508,.017)
  for(let j=0;j<5;j++)box(ink,side*.843,.563+.528*j,.16,.02,.02,.009)
  box(steel,side*.625,1.014,.312,.078,.193,.45)
 }
 lit(0xc2e6d6,0,2.773,.147,1.532,.049,.132)
 for(let i=0;i<15;i++){
  const x=-.61+(i%3)*.099,y=1.368+Math.floor(i/3)*.097
  box(ink,x,y,.159,.094,.094,.185)
  box(i===13?brass:steel,x,y,.262,.076,.079,.023)
 }
 for(let i=0;i<17;i++)box(ink,-.08,1.319+i*.036,.18,.327,.013,.043)
 for(let i=0;i<6;i++){
  box(teal,.248+i*.083,1.578,.183,.068,.57,.099)
  lit(i===4?0xffac5a:0x56c8af,.248+i*.083,1.754,.235,.042,.07,.012)
 }
 box(steel,0,1.12,.23,1.63,.077,.647)
 box(teal,0,1.089,.54,1.654,.091,.072)
 box(ink,0,.706,.104,1.32,.434,.11)
 for(let i=0;i<9;i++)box(steel,0,.54+i*.04,.167,1.221,.029,.018)
 box(ink,0,2.29,.131,1.506,.727,.141)
 for(let j=0;j<3;j++)box(j%2?brass:0xc49958,-.143+j*.031,1.184+j*.044,.297,.61,.045,.31,j*.068-.132)
 box(0x633320,-.062,1.276,.297,.051,.079,.324,.04)
 for(const side of [-1,1])beam(steel,[side*.772,1.129,.527],[side*.772,1.399,.147],.026,true)
 finish()
 const tex=paint64(768,340,()=>{})
 const g=tex.image.getContext('2d')
 const panel=new T.Mesh(new T.PlaneGeometry(1.444,.64),new T.MeshBasicMaterial({map:tex}))
 panel.position.set(0,2.29,.207);root.add(panel)
 const colours={admit:'INSPECTION   /   HOLD',private:'AWAITING CLAIM',witness:'WITNESS   /   FILED',receipt:'INTAKE   /   REVIEW',joint:'RELEASE   /   SIGNED'}
 let key=''
 function update(t,story,close){
  const online=story?.place==='havenProp',body=story?.verdict67
  const clock=close&&online?Math.floor(t*9):0
  const next=clock+' / '+online+' / '+body
  if(next===key)return
  key=next
  g.fillStyle='#071b20';g.fillRect(0,0,768,340)
  g.fillStyle='#10343b';g.fillRect(0,0,768,58)
  g.fillStyle='#ccf6e8';g.font='bold 24px monospace';g.fillText('HAVEN    /    MEDICAL',27,38)
  g.fillStyle='#f5bc73';g.fillText('NIGHT   08',572,38)
  g.font='bold 48px monospace'
  g.fillText(online?'R. WARD':body?colours[body]:'PATIENT SERVICES',28,130)
  g.strokeStyle='#80ece1';g.lineWidth=4;g.beginPath()
  for(let i=0;i<125;i++){
   const v=Math.sin(i*2.6+clock*.83)*Math.cos(i*.27+clock*.4)
   const volume=online?(.53+.47*Math.sin(clock*.7+i*.114))*55:2
   g.lineTo(32+i*5.62,204+volume*v)
  }
  g.stroke()
  g.font='25px monospace';g.fillStyle='#c6e8da';g.fillText(online?'DESK   04     /     CONNECTED':body?'SHIFT   13     /     WARD':'PICK UP THE LINE FOR SERVICE',27,303)
  tex.needsUpdate=true
 }
 return {root,update}
}
