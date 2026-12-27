import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// The cook faces the street. Local x increases towards the back stair on the left.
export function makeHatch73(level){
 const root=new T.Group(),sets=new Map()
 root.name='N2 / The Exchange / kitchen pass'
 root.position.set(20.35,level,18.236)
 function box(color,x,y,z,w,h,d,angle=0,glow=false){
  const key=color+':'+glow
  if(!sets.has(key))sets.set(key,{material:glow?new T.MeshBasicMaterial({color}):new T.MeshStandardMaterial({color,metalness:.56,roughness:.41}),parts:[]})
  sets.get(key).parts.push(new T.BoxGeometry(w,h,d).rotateZ(angle).translate(x,y,-z))
 }
 const black=0x102428,jade=0x1e4a48,brass=0xcd8e47
 const sx=-.735,sy=1.584
 box(black,sx,sy,.046,.728,.368,.085)
 box(jade,sx,sy,.088,.712,.341,.03)
 box(black,sx,sy,.106,.656,.288,.015)
 for(const j of [-1,1]){
  box(brass,sx,sy+j*.169,.104,.712,.007,.007)
  for(const k of [-1,1])box(brass,sx+j*.339,sy+k*.145,.107,.011,.011,.008,.78)
  box(jade,sx+j*.278,1.902,.03,.025,.295,.025)
 }
 // Angled canopy and a warm light under the edge.
 box(black,-.17,2.02,.088,2.7,.045,.157)
 box(brass,-.17,1.999,.167,2.704,.017,.009)
 box(0xffe2a1,-.17,1.986,.137,2.63,.017,.048,0,true)
 box(black,-.12,1.26,.022,2.8,.033,.04)
 box(brass,-.12,1.263,.047,2.799,.008,.01)
 box(black,.715,1.756,.026,.844,.057,.05)
 box(brass,.715,1.776,.054,.838,.011,.007)
 const paper=document.createElement('canvas')
 paper.width=1024;paper.height=384
 const c=paper.getContext('2d')
 const map=new T.CanvasTexture(paper)
 map.colorSpace=T.SRGBColorSpace
 map.anisotropy=4
 function card(x,y,z,w,h,uv0,uv1,twist=0){
  const g=new T.PlaneGeometry(w,h),uv=g.getAttribute('uv')
  for(let i=0;i<4;i++)uv.setX(i,uv0+uv.getX(i)*(uv1-uv0))
  const plate=new T.Mesh(g,new T.MeshBasicMaterial({map}))
  plate.position.set(x,y,-z)
  plate.rotation.set(0,Math.PI,twist)
  root.add(plate)
 }
 card(sx,sy,.116,.645,.279,0,.75)
 for(let i=0;i<4;i++){
  const x=.398+i*.191,h=[.22,.286,.247,.314][i]
  const angle=[-.066,.04,-.037,.09][i]
  card(x,1.749-h/2,.06,.143,h,.75,1,angle)
  box(brass,x,1.739,.067,.052,.058,.014)
  box(black,x,1.75,.08,.04,.011,.01)
 }
 for(const {material,parts} of sets.values()){
  root.add(new T.Mesh(mergeGeometries(parts),material))
  for(const g of parts)g.dispose()
 }
 let last
 function update(st){
  const finished=st.shift73,decision=st.duty73?.decision
  const key=[finished,decision,st.done].join('/')
  if(last===key)return
  last=key
  c.fillStyle='#e7d5af';c.fillRect(768,0,256,384)
  c.fillStyle='#3e3332';c.font='bold 33px monospace';c.fillText('EXCHANGE',808,75)
  for(let j=0;j<8;j++)c.fillRect(794,98+j*30,j%3?189:125,4)
  c.fillStyle='#a24d33';c.font='bold 26px monospace';c.fillText('SALT  /  N2',807,360)
  c.fillStyle='#091e21';c.fillRect(0,0,768,384)
  c.fillStyle='#8de4cd';c.font='bold 49px monospace';c.fillText('THE EXCHANGE',36,69)
  c.fillRect(38,94,690,5)
  c.fillStyle='#ffc574';c.font='bold 116px monospace';c.fillText(finished?'CLOSED':'SERVING',33,232)
  c.fillStyle=decision==='back'?'#ffc574':'#8de4cd';c.font='bold 38px monospace'
  c.fillText(decision==='back'?'RELAY  /  ON HOLD':finished?'CLEAN DOWN  /  N2':'BREAKFAST  /  N2',40,332)
  c.fillStyle='#d3ab70';c.font='bold 45px monospace';c.fillText('02',649,69)
  for(let j=0;j<9;j++)c.fillRect(650+j*8,151,j%3?4:2,80)
  c.fillStyle='rgba(0,0,0,.3)'
  for(let y=0;y<384;y+=6)c.fillRect(0,y,768,2)
  map.needsUpdate=true
 }
 return {root,update}
}
