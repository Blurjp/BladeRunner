import {favour73} from './after73.mjs'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {floors65} from './lifts65.mjs'

// View baselines are in world metres. Dressing is measured from each prop
// station, positive Z out towards the player on either bank of the street.
export const shots73={
 tray72:{eye:[13.60,15.56,15.42],target:[13.70,14.94,13.97],width:2.15},
 cot72:{eye:[13.80,10.84,-15.52],target:[13.65,9.947,-13.99],width:2.31},
 piano72:{eye:[13.34,20.09,-15.12],target:[13.65,19.37,-13.61],width:1.90}
}
shots73.line73=shots73.cot72
const H=Math.PI/2,X=13.65,ink=0x172129,dark=0x0e1013,blue=0x2377ab,linen=0xdbcbac,teal=0x145857,
      red=0xb5321c,steel=0x849496,brass=0xc19353,bronze=0x885434,cream=0xffedba,wood=0x4b2c21,
      silk=0x8aa5ab,mint=0x52fff3,orange=0xff9d3b
const living={
 cover:['KITCHEN  04','NELL ARCHER','4 HRS   /   PAID'],
 private:['MEAL CREDIT','NIGHT SHIFT','SUN   /   14 - 18'],
 share:['SIX WEEKS','RUTH BELL','RELAY   /   PAID'],
 back:['UNDER REVIEW','CLAIM OPEN','POST SUSPENDED'],
 slot:['97.4   /   LIVE','RELIEF DESK','3 HRS   /   FILLED'],
 loan:['ONE SHIFT','GUEST RELAY','UNTIL 18.00']
}

// One canvas, dirty only on a change of evidence. No per-frame downloads.
function makePress(){
 const paper=globalThis.document?.createElement?.('canvas'),W=512,H=236
 if(paper){paper.width=W*3;paper.height=H*4}
 const g=paper?.getContext('2d')
 function draw(d={}){
  const state=living[d.decision]||[d.deal==='clock'?'CARD HELD':'MEAL CREDIT','KIT ARCHER','SUNDAY   /   06 - 18']
  const closed=d.decision==='back',canceled=d.deal==='clock'&&!d.decision
  const dark='#1d2729',faded='#5f543f',paper='#ecdcc0',blue='#2d5774',red='#ad3d27'
  function label(slot,bg,accent,fn){
   if(!g)return
   g.save()
   g.translate((slot%3)*W,Math.floor(slot/3)*H)
   g.beginPath();g.rect(0,0,W,H);g.clip()
   const fill=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
   const text=(s,x,y,h,c,style='bold monospace',w=464)=>{
    g.textBaseline='middle';g.font=style.replace(' ', ' '+h+'px ')
    g.fillStyle=c;g.fillText(s,x,y,w)
   }
   fill(0,0,W,H,bg);fill(12,10,6,H-20,accent)
   let seed=73
   const r=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
   for(let i=0;i<450;i++)fill(W*r(),H*r(),r()*17+3,1.4,r()<.4?'#fbd88616':'#07131512')
   for(let i=0;i<16;i++)fill(W-16,i*16,4,8,accent)
   fn(fill,text,r)
   g.restore()
  }
  label(0,'#223a3c','#e58845',(f,t)=>{
   t('THE EXCHANGE',31,51,60,'#ffe4b1','bold sans-serif')
   if(d.quiet?.outcome==='meeting'){
    t('TABLE 04   /   TWO',34,112,34,'#72d1c9')
    f(34,145,439,2,'#98ae9e');t('BEHIND THE DOOR',34,185,30,'#ffe4b1')
    return
   }
   t('02   /   ALL SHIFTS',34,112,30,'#72d1c9')
   f(34,145,439,2,'#98ae9e');t('RETURN YOUR TRAY',34,185,30,'#ffe4b1')
  })
  label(1,paper,red,(f,t,r)=>{
   if(d.after&&favour73[d.after]){
    const [title,memo]=favour73[d.after]
    t(title,33,48,39,red)
    f(32,84,435,2,faded)
    t(memo,36,152,58,blue,'italic serif',428)
    return
   }
   if(d.terms==='here'){
    if(!d.pick){
     for(let i=0;i<7;i++)t('I hope the water was all right',33+r()*18,24+i*31,29,i<6?faded:blue,'italic serif',415)
     return
    }
    t('Dear Mae,',26,44,43,blue,'italic serif')
    if(d.pick==='plain')t('I missed you.',68,133,66,blue,'italic serif')
    else{
     for(const x of [160,303]){
      g.beginPath();g.moveTo(x,77);g.lineTo(x-7,202)
      g.moveTo(x-3,145);g.lineTo(x+79,146);g.lineTo(x+97,x===160?183:202)
      g.moveTo(x+75,147);g.lineTo(x+22,128);g.lineTo(x,132)
      g.strokeStyle=blue;g.lineWidth=5;g.stroke()
     }
    }
    return
   }
   t('SUNDAY    /    SUNDAY',32,37,38,red)
   for(let i=0;i<3;i++){
    const y=92+i*50
    t(['06 - 10','10 - 14','14 - 18'][i],32,y,32,dark)
    f(184,y+15,273,1,faded)
    if(i===2)t('Nell Archer',204,y,38,blue,'italic serif')
    else for(let j=0;j<56;j++)f(197+r()*178,y-11+r()*18,22+r()*45,1.4,'#594e3f39')
   }
  })
  label(2,canceled||closed?'#343d3f':'#152a28',canceled||closed?'#c1b2a7':'#63f4bb',(f,t)=>{
   const col=canceled||closed?'#cfcec7':'#72fac7'
   t(state[0],31,42,37,col);f(34,75,424,2,col)
   t(state[1],31,119,53,'#fff2cc')
   t(state[2],31,185,35,col)
  })
  label(3,'#c6d6cf',blue,(f,t)=>{
   t('MUNICIPAL BATHS',34,38,46,blue,'bold serif')
   f(33,72,432,2,blue);t('SUNDAY   /   WOMEN',34,107,36,blue)
   t('15.00  -  16.00',51,174,45,dark)
   if(d.choice==='offer'||d.choice==='pair'){
    g.beginPath();g.ellipse(251,174,221,40,-.04,0,Math.PI*2);g.lineWidth=5;g.strokeStyle=red;g.stroke()
   }
  })
  label(4,paper,red,(f,t)=>{
   if(d.pick==='wire'){
    t('EXTENSION    09',30,40,44,blue)
    t(d.line==='privateLine'?'PRIVATE':d.line==='company'?'CONFERENCE':'CONNECTING',30,118,60,red)
    t(d.line==='privateLine'?'01    /    02':'01    /    02    /    03',30,195,31,dark)
   }else if(d.choice==='paper'){
    t('CALL RECORD   /   09',30,36,33,faded)
    t('Kit Archer',40,90,42,blue,'italic serif')
    t('Kit Archer',40,149,42,blue,'italic serif')
    for(let i=0;i<6;i++)for(const j of [0,1])f(256+27*i+(j*8),188+j*11,5,5,blue)
   }else{
    t(closed?'HOLD':'FLAT   /   09',32,46,57,dark)
    t(d.decision?state[1]:d.choice==='pair'?'LINE   /   02':'NIGHT SERVICE',34,122,44,blue)
    t(d.decision?state[2]:d.choice==='offer'?'06.00 - 12.00':'RING FOR HELP',34,186,34,red)
   }
  })
  label(5,paper,blue,(f,t)=>{
   t('RELAY     /     03',33,39,43,blue)
   for(let i=0;i<12;i++)f(46+i*36,i<6?105:72,7,i<6?28:61,d.proof?dark:'#907957')
   t(d.want==='yes'?'Ruth Bell':'........................',33,181,45,blue,'italic serif')
  })
  label(6,paper,faded,(f,t)=>{
   if(d.proof==='copy'){
    g.translate(W,0);g.scale(-1,1)
    t('Please send',28,39,45,faded,'italic serif')
    t('my wages up',28,103,45,faded,'italic serif')
    t('in my own name',28,166,45,faded,'italic serif')
   }else{
    t('SALT TERRACE',32,42,47,dark,'bold serif')
    t('IN    /    ANSWERED',34,109,35,red)
    t(d.want==='yes'?'CLAIM SIGNED':d.want==='no'?'PRIVATE LINE':'....... / .......',34,181,38,blue)
   }
  })
  label(7,'#0d1e22','#d9904e',(f,t)=>{
   t('SALT',34,57,75,'#fff1c8');t('TERRACE',34,160,67,'#fff1c8')
  })
  label(8,closed?'#d04724':paper,closed?paper:blue,(f,t)=>{
   t(closed?'CLOSED':d.decision==='cover'?'ROOM RELEASED':d.decision==='share'?'RUTH BELL':'POST 09',31,57,54,closed?paper:blue)
   t(d.decision?state[2]:'AFTERNOON LINE',31,158,43,closed?paper:dark)
  })
  if(d.quiet){
   const q=d.quiet,action=q.outcome
   label(9,action==='quieter'?'#c2986a':paper,red,(f,t,r)=>{
    t('SERVICE  /  06',29,38,39,blue)
    f(33,72,443,2,faded)
    t(q.label,29,129,61,dark)
    const memo={quieter:'Keep the wire',shift:'Allow one minute',ring:'Once each',letter:'Leave with the desk',meeting:'Behind the door'}
    t(memo[action]||(q.open?'Hold the line':'Call waiting'),34,197,39,blue,'italic serif')
    for(let i=0;i<13;i++)f(429+r()*40,30+r()*29,2,8,faded)
   })
   label(10,paper,blue,(f,t)=>{
    t(action==='meeting'?'04   /   TWO':'06:10   /   TEST',33,49,52,red)
    if(action==='meeting'){
     f(369,132,54,47,blue);f(369,117,54,6,blue)
     for(const side of [-1,1]){
      g.beginPath();g.moveTo(58,154+side*47)
      g.bezierCurveTo(210,154+side*80,204,154-side*22,352,154+side*7)
      g.strokeStyle=side>0?blue:red;g.lineWidth=5;g.stroke()
     }
     return
    }
    for(let i=0;i<2;i++){
     f(45,115+60*i,398,1,faded)
     t(['Start','Keep open 60s'][i],40,139+60*i,37,blue,'italic serif')
    }
   })
  }
  return state
 }
 return {paper,draw}
}

// Reuse the tower's individual key and eggs. Save their exact matrices and
// return them on release, including when a previous chapter is loaded.
function borrow(towers){
 const aim=[[3,.0868,.821,-13.591]]
 for(const plate of [-.316,.316])for(const x of [-.082,.082]){
  aim.push([2,plate+x,.958,13.965],[2,plate+x,.978,13.965])
 }
 // The two leftmost wooden keys are real tower instances. Both turn
 // around the back edge of the original key bed.
 const baseCount=aim.length
 for(const j of [51,50])aim.push([3,-.896+.0351*j,.839,-13.591])
 const refs=[]
 towers?.root.traverse(m=>{
  if(!m.isInstancedMesh||m.material.transparent)return
  const v=new T.Matrix4()
  for(let i=0;i<m.count;i++){
   m.getMatrixAt(i,v)
   const [x,y,z]=v.elements.slice(12,15)
   const at=aim.findIndex(([l,j,k,h])=>Math.abs(x-X-j)<.0002&&Math.abs(y-floors65[l]-k)<.0002&&Math.abs(h-z)<.0002)
   if(at>=0)refs.push({m,i,at,source:v.clone()})
  }
 })
 let shown=false,was=-1,first=0,second=0
 const k=new T.Matrix4()
 function edit(on,dip,a=0,b=0){
  for(const {m,i,at,source} of refs){
   if(at>=baseCount){
    const n=at-baseCount,hit=n?b:a
    if(hit===(n?second:first))continue
    k.copy(source)
    if(hit){
     const angle=-.055*hit,c=Math.cos(angle),s=Math.sin(angle)
     const e=k.elements
     for(let j=0;j<12;j+=4){
      const y=e[j+1],z=e[j+2]
      e[j+1]=c*y-s*z;e[j+2]=s*y+c*z
     }
     e[13]+=s*.1835;e[14]+=(1-c)*.1835
    }
    m.setMatrixAt(i,k)
    m.instanceMatrix.needsUpdate=true
    continue
   }
   if(at?(shown===on):(shown===on&&was===dip))continue
   k.copy(source)
   if(on){
    if(!at)k.elements[13]+=.018*(1-dip)
    else if(at===3||at===4||at===7||at===8){
     // A single poached egg on each plate. The second is tucked inside the tray.
     k.makeScale(.00001,.00001,.00001);k.setPosition(X,floors65[2]+.871,13.94)
    }else k.elements[12]+=.082
   }
   m.setMatrixAt(i,k)
   m.instanceMatrix.needsUpdate=true
  }
  shown=on;was=dip;first=a;second=b
 }
 return {edit,count:refs.filter(a=>a.at<baseCount).length,keys:refs.filter(a=>a.at>=baseCount).length}
}

export function makeDressing73(towers){
 const root=new T.Group(),owned=new Set(),own=obj=>(owned.add(obj),obj),press=makePress(),borrowed=borrow(towers)
 root.name='Half a Sunday / shifts'
 const body=own(new T.MeshStandardMaterial({vertexColors:true,roughness:.63,metalness:.07})),
       satin=own(new T.MeshStandardMaterial({vertexColors:true,roughness:.35,metalness:.49,side:T.DoubleSide})),
       signal=own(new T.MeshBasicMaterial({vertexColors:true,toneMapped:false})),
       print=own(new T.MeshStandardMaterial({roughness:.74,metalness:.02,emissive:0xffffff,emissiveIntensity:.19,side:T.DoubleSide}))
 if(press.paper){
  const map=own(new T.CanvasTexture(press.paper))
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;print.map=print.emissiveMap=map
 }
 const queue=new Map(),temp=new T.Object3D()
 const group=(parent,name,x=0,y=0,z=0)=>{
  const g=new T.Group()
  g.position.set(x,y,z);g.name=name;parent.add(g)
  return g
 }
 const atStation=(key,l,side)=>{
  const r=group(root,key,X,floors65[l],0)
  if(side<0)r.rotation.y=Math.PI
  return r
 }
 function build(g,geometry,m,c,x,y,z,rx=0,ry=0,rz=0){
  if(!queue.has(g))queue.set(g,new Map())
  const a=queue.get(g)
  if(!a.has(m))a.set(m,[])
  const data=geometry.index?geometry.toNonIndexed():geometry
  if(geometry!==data)geometry.dispose()
  if(m!==print){
   const col=new T.Color(c),buf=new Float32Array(data.attributes.position.count*3)
   for(let n=0;n<buf.length;n+=3)col.toArray(buf,n)
   data.setAttribute('color',new T.BufferAttribute(buf,3))
  }
  temp.position.set(x,y,z);temp.rotation.set(rx,ry,rz,'YXZ');temp.updateMatrix()
  data.applyMatrix4(temp.matrix)
  a.get(m).push(data)
 }
 const box=(g,c,x,y,z,w,h,d,m=body,r=0,rx=0,ry=0,rz=0)=>build(g,r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),m,c,x,y,z,rx,ry,rz)
 const knob=(g,c,x,y,z,r,h,m=satin,rx=0)=>build(g,new T.CylinderGeometry(r,r,h,24),m,c,x,y,z,rx)
 const ring=(g,c,x,y,z,r,s=.003,m=satin,rx=0)=>build(g,new T.TorusGeometry(r,s,6,40),m,c,x,y,z,rx)
 const wire=(g,c,r,points)=>build(g,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a))),Math.max(points.length*3,15),r,7,false),body,c,0,0,0)
 const stamp=(g,k,x,y,z,w,h,rx=0,ry=0,rz=0)=>{
  const geom=new T.PlaneGeometry(w,h)
  const uv=geom.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setXY(i,(k%3+.011+.978*uv.getX(i))/3,(3-(k/3|0)+.021+.958*uv.getY(i))/4)
  build(g,geom,print,0xffffff,x,y,z,rx,ry,rz)
 }
 const fastener=(g,x,y,z,dx=.009)=>{
  knob(g,brass,x,y,z,dx,.006,satin,H)
  box(g,wood,x,y,z+.0036,dx*1.37,.002,.0015,body,0,0,0,x*6)
 }
 const finish=()=>{
  for(const [g,slots] of queue)for(const [m,data] of slots){
   const geometry=own(mergeGeometries(data,false))
   for(const geo of data)geo.dispose()
   const mesh=new T.Mesh(geometry,m)
   mesh.name=g.name+' / '+(m===print?'letterpress':m===signal?'bulbs':m===satin?'turned metal':'enamel')
   g.add(mesh)
  }
  queue.clear()
 }
 const tray=atStation('tray72',2,1),cot=atStation('cot72',1,-1),piano=atStation('piano72',3,-1)
 // Contact patches on veneered tabletops. They share the local draw
 // batch and take account of which surface each fitting rests on.
 const mask=new Uint8Array(64*64*4)
 for(let i=0;i<4096;i++){
  const a=((i%64)-31.5)/31.5,b=((i>>6)-31.5)/31.5
  mask[4*i]=mask[4*i+1]=mask[4*i+2]=255
  mask[4*i+3]=Math.round(215*Math.max(0,1-a*a-b*b)**1.58)
 }
 const texture=own(new T.DataTexture(mask,64,64))
 texture.magFilter=T.LinearFilter;texture.minFilter=T.LinearFilter;texture.needsUpdate=true
 const shade=own(new T.MeshBasicMaterial({map:texture,vertexColors:true,transparent:true,depthWrite:false,opacity:.78,toneMapped:false}))
 const patch=(g,x,y,z,w,d)=>build(g,new T.PlaneGeometry(w,d),shade,0x0b0b0b,x,y,z,-H)
 for(const a of [-1,1]){
  const p=a*.316
  patch(tray,p,.8898,13.913,.538,.528)
  patch(tray,p,.9345,13.963,.213,.149)
  patch(tray,p-.056,.9345,13.856,.245,.181)
  ring(tray,0x495d61,p,.9264,13.913,.177,.0017,body,H)
  // Pepper and a few crumbs caught at the rim.
  for(let k=0;k<28;k++){
   const offset=k*2.39996,r=k<11?.035+(k%5)*.005:.109+(k%3)*.014
   const x=p+Math.cos(offset)*r,z=(k<11?13.961:13.913)+Math.sin(offset)*r*(k<11?.73:1)
   box(tray,k<11?wood:brass,x,k<11?.974:.935,z,.004+(k%3)*.001,.003,.004,body,0,0,offset)
  }
 }
 patch(tray,.883,.853,13.772,.64,.295)
 patch(piano,0,.589,14.084,.72,.305)
 // 02. Stationer's chit clamped against the original time display.
 box(tray,bronze,0,1.300,13.779,1.312,.456,.026,satin,.009)
 box(tray,teal,0,1.300,13.799,1.288,.434,.019,body,.010)
 stamp(tray,0,-.336,1.302,13.811,.556,.365)
 box(tray,linen,.297,1.29,13.818,.614,.352,.009,body,.003,0,0,-.046)
 stamp(tray,1,.297,1.29,13.824,.607,.347,0,0,-.046)
 box(tray,brass,.282,1.478,13.831,.159,.048,.021,satin,.008,0,0,-.023)
 for(const x of [-1,1])for(const y of [-1,1])fastener(tray,.614*x,1.30+.190*y,13.811)
 // The machine is fitted beside the original tea cup, not over its saucer.
 box(tray,ink,.885,1.207,13.757,.444,.638,.159,body,.029)
 box(tray,bronze,.885,1.230,13.843,.421,.562,.029,satin,.021)
 box(tray,dark,.885,1.219,13.863,.406,.536,.020,body,.010)
 stamp(tray,2,.885,1.361,13.876,.385,.197)
 for(let i=0;i<15;i++)box(tray,i===7?brass:silk,.727+.0226*i,1.174,13.878,.008,.118,.009,satin)
 for(const sign of [-1,1]){
  knob(tray,brass,.885+.152*sign,1.025,13.892,.031,.034,satin,H)
  knob(tray,ink,.885+.152*sign,1.025,13.911,.021,.008,body,H)
 }
 stamp(tray,7,.885,1.028,13.882,.179,.091)
 const row=group(tray,'Call lamps',.885,1.263,13.881)
 for(let i=0;i<16;i++)box(row,i>13?orange:mint,-.167+i*.022,0,0,.014,.009,.006,signal)
 wire(tray,blue,.008,[[1.036,1.023,13.926],[1.129,.862,13.958],[1.17,.871,14.252],[1.254,.792,14.393],[1.279,.535,14.368],[1.276,.173,14.016],[1.273,.063,13.828]])
 // A brushed steel service lid. Hinge along the outer edge of the tray.
 const lid=group(tray,'Breakfast lid',-.520,.937,13.937)
 const hood=new T.LatheGeometry([[.193,0],[.193,.008],[.186,.014],[.176,.081],[.151,.115],[.109,.147],[.052,.159],[.001,.164]].map(q=>new T.Vector2(...q)),56)
 build(lid,hood,satin,0x809498,.204,0,0)
 for(const [r,h] of [[.193,.006],[.151,.116],[.091,.153]])ring(lid,brass,.204,h,0,r,.003,satin,H)
 knob(lid,bronze,.204,.17,0,.011,.021)
 knob(lid,wood,.204,.19,0,.029,.021,body)
 box(tray,brass,-.518,.914,13.937,.022,.050,.114,satin,.005)
 const cap=group(tray,'Swimming cap',-.316,.939,13.94)
 const bonnet=new T.SphereGeometry(.184,36,14,0,Math.PI*2,0,H)
 bonnet.scale(1,.66,.97);build(cap,bonnet,body,0x3da49f,0,0,0)
 ring(cap,cream,0,.007,0,.181,.007,body,H)
 for(let k=0;k<8;k++)ring(cap,k===3?cream:0x217f80,0,.018+.009*k,0,Math.sqrt(1-Math.pow((.018+.009*k)/.122,2))*.183,.003,body,H)
 const third=group(tray,'Third setting',0,.891,13.983)
 box(third,linen,0,.003,0,.199,.007,.266,body,.003,0,.077)
 knob(third,cream,0,.016,0,.089,.021,body)
 ring(third,teal,0,.027,0,.077,.003,body,H)
 knob(third,teal,0,.066,0,.055,.087,body)
 ring(third,teal,.056,.068,0,.026,.007,body)
 knob(third,wood,0,.112,0,.048,.005,body)
 // Warm vapor fades as the food cools, while the static glass remains.
 const steam=group(tray,'Cup vapor')
 const mist=own(new T.MeshBasicMaterial({color:0xffecca,transparent:true,opacity:.12,depthWrite:false,toneMapped:false}))
 const wisps=own(new T.PlaneGeometry(.105,.196))
 const vapor=globalThis.document?.createElement?.('canvas')
 if(vapor){
  vapor.width=64;vapor.height=128
  const c=vapor.getContext('2d')
  for(let i=0;i<128;i++){
   const k=i/128,x=32+Math.sin(k*10)*7,r=29-23*k
   const grd=c.createLinearGradient(x-r,0,x+r,0)
   grd.addColorStop(0,'#ffffff00');grd.addColorStop(.5,'#ffffff');grd.addColorStop(1,'#ffffff00')
   c.globalAlpha=Math.pow(Math.max(0,Math.sin(k*Math.PI)),.58);c.fillStyle=grd;c.fillRect(0,i,64,1)
  }
  mist.map=own(new T.CanvasTexture(vapor))
 }
 for(let i=0;i<4;i++){
  const wisp=new T.Mesh(wisps,mist)
  wisp.position.set(i<2?-.857:.857,1.093,14.032);steam.add(wisp)
 }
 const pencil=group(tray,'Menu pencil',-.112,.901,14.240)
 pencil.rotation.z=H;pencil.rotation.x=.08
 knob(pencil,0xe69e37,0,0,0,.011,.23,body)
 knob(pencil,brass,0,.111,0,.012,.026)
 knob(pencil,0xb04c40,0,.134,0,.011,.022,body)
 build(pencil,new T.ConeGeometry(.011,.030,8),body,linen,0,-.130,0,Math.PI)
 knob(pencil,dark,0,-.145,0,.003,.011,body)
 // Flat 09. The day pass is folded along its old crease. The relay is
 // clamped to the bed rail, with the thumb rocker on the existing switch.
 const holder=group(cot,'Relay holder',.021,.523,14.262)
 box(holder,ink,0,0,0,.453,.316,.072,body,.015)
 box(holder,brass,0,0,.044,.431,.298,.022,satin,.009)
 box(holder,teal,0,0,.059,.411,.28,.016,body,.004)
 stamp(holder,4,0,.017,.070,.367,.198)
 const ready=group(holder,'Call return',-.120,-.103,.070)
 for(let j=0;j<3;j++)knob(ready,mint,j*.118,0,0,.011,.009,signal,H)
 for(const x of [-1,1])for(const y of [-1,1])fastener(holder,.194*x,.128*y,.068,.006)
 wire(cot,blue,.008,[[-.492,.569,14.325],[-.363,.44,14.329],[-.283,.402,14.339],[-.229,.431,14.316],[-.196,.534,14.289]])
 wire(cot,blue,.007,[[.195,.572,14.246],[.622,.51,14.252],[1.23,.642,14.254],[1.25,.646,13.984],[1.24,.606,13.439],[1.236,.609,12.693],[1.236,1.17,12.698]])
 const switchKey=group(cot,'Bed call',-.492,.578,14.333)
 box(switchKey,bronze,0,-.052,.014,.149,.108,.023,satin,.008)
 for(let j=0;j<5;j++)box(switchKey,brass,0,-.013-.019*j,.028,.135,.006,.006,satin)
 box(switchKey,orange,0,-.013,.033,.041,.006,.005,signal)
 const pass=group(cot,'Paper timetable',.286,.777,13.949)
 pass.rotation.y=.08
 box(pass,blue,0,0,0,.49,.009,.269,body,.004)
 box(pass,linen,0,.008,0,.476,.008,.253,body,.003)
 stamp(pass,3,0,.014,0,.472,.25,-H)
 box(pass,linen,-.114,.015,.003,.003,.002,.244)
 box(pass,linen,.117,.015,.003,.002,.002,.244)
 const carton=group(cot,'A square of the view',.807,.838,13.694)
 for(const k of [-1,1]){
  box(carton,0xa37140,k*.230,.207,0,.01,.411,.467)
  box(carton,0xbf8f59,k*.175,.206,.229,.121,.411,.010)
  box(carton,0xbf8f59,0,.206+k*.160,.229,.23,.091,.010)
  box(carton,0xb99169,k*.264,.477,0,.008,.146,.466,body,0,0,0,-k*.49)
 }
 box(carton,bronze,0,.205,-.229,.452,.41,.008)
 box(carton,wood,0,.004,0,.462,.008,.441)
 box(carton,linen,-.183,.204,.236,.028,.407,.001)
 const closure=group(cot,'Review order',.038,.922,14.253)
 box(closure,cream,0,0,0,.624,.298,.012,body,.005)
 stamp(closure,8,0,0,.008,.593,.268)
 // Salt Terrace. The silent action transfers a single pulse through the
 // muted key. Wire ends in the wooden baffle, with no music or audio cue.
 box(piano,bronze,-.672,1.11,13.406,.41,.291,.031,satin,.008)
 box(piano,wood,-.672,1.11,13.427,.395,.272,.016,body,.006)
 for(let j=0;j<12;j++){
  const x=-.827+.028*j,y=j<6?1.115:1.093,h=j<6?.071:.115
  box(piano,dark,x,y,13.436,.009,h,.003,body,0,0,0,-.11)
  box(piano,brass,x+.005,y,13.438,.002,h,.002,satin,0,0,0,-.11)
 }
 for(const k of [-1,1])for(const v of [-1,1])fastener(piano,-.672+k*.170,1.11+.111*v,13.436,.007)
 for(const i of [-1,1]){
  box(piano,linen,.155*i,1.119,13.576,.288,.323,.006,body,0,-.198)
  stamp(piano,i===-1?5:6,.155*i,1.12,13.581,.282,.281,-.198)
  box(piano,brass,.155*i,1.273,13.553,.118,.034,.018,satin,.005,-.198)
 }
 knob(piano,brass,.637,1.103,13.408,.088,.039,satin,H)
 knob(piano,dark,.637,1.103,13.431,.069,.011,body,H)
 ring(piano,bronze,.637,1.103,13.439,.059,.007)
 wire(piano,blue,.009,[[.637,1.103,13.441],[.641,1.039,13.513],[.421,.968,13.669],[.291,.955,13.655],[.108,.977,13.646],[-.056,.978,13.631]])
 box(piano,brass,-.087,.973,13.633,.164,.039,.097,satin,.009)
 box(piano,bronze,-.087,.958,13.663,.168,.011,.036,satin)
 const relay=group(piano,'Mute relay',-.087,0,13.721)
 box(relay,brass,0,.969,-.028,.018,.022,.094,satin)
 knob(relay,brass,0,.915,.011,.008,.104)
 knob(relay,ink,0,.863,.011,.013,.01,body)
 knob(relay,orange,0,.984,.011,.012,.008,signal)
 const claim=group(piano,'Wage advice',.008,.592,14.11)
 box(claim,linen,0,0,0,.401,.009,.225,body,.004)
 stamp(claim,8,0,.006,0,.387,.196,-H)
 // A slow paper feed leaves a private receipt hanging from the old
 // shutter. No caller's name or address ever appears on the public slip.
 const service=group(piano,'Service Six',-.672,1.245,13.474)
 box(service,ink,0,-.107,-.019,.393,.274,.033,body,.009)
 box(service,brass,0,-.013,.004,.385,.039,.024,satin,.004)
 box(service,dark,0,-.018,.018,.336,.014,.009)
 const roll=group(service,'Service receipt',0,-.021,.025)
 box(roll,cream,0,-.101,0,.334,.206,.005)
 stamp(roll,9,0,-.101,.004,.331,.202)
 for(const side of [-1,1])fastener(service,.178*side,-.013,.02,.006)
 const flap=group(roll,'Letter flap',0,-.19,.009)
 box(flap,0xae7841,0,-.034,0,.323,.067,.004)
 for(const side of [-1,1])box(flap,wood,.077*side,-.035,.004,.163,.003,.002,body,0,0,0,.37*side)
 const pegs=[0,1].map(i=>{
  const p=group(service,i?'Return plunger':'Call plunger',-.222+i*.0351,-.382,.24)
  box(p,bronze,0,.004,0,.023,.008,.076,satin,.002)
  knob(p,brass,0,.052,0,.006,.093)
  knob(p,ink,0,.102,0,.012,.014)
  return p
 })
 box(service,wood,-.204,-.261,.204,.086,.038,.124,body,.006)
 box(service,bronze,-.213,-.264,.092,.026,.026,.208,satin)
 const lamps=pegs.map((p,i)=>{
  box(p,bronze,0,.077,.024,.017,.014,.049,satin)
  knob(p,dark,0,.077,.049,.015,.013,body,H)
  const light=group(p,i?'Answer light':'Caller light',0,.077,.059)
  knob(light,i?mint:orange,0,0,0,.012,.012,signal,H)
  return light
 })
 const chit=group(piano,'Service chit',-.087,.948,13.643)
 box(chit,cream,0,0,.061,.277,.003,.144)
 stamp(chit,10,0,.002,.061,.267,.136,-H)
 chit.rotation.x=.22
 finish()
 let last='',start=0,record=undefined
 function update(t=0,{story={},focus=null,level,side,weather}={}){
  const active=!!story.sunday73
  root.visible=active
  if(!active){
   service.visible=false;root.userData.quiet=null
   borrowed.edit(false,0)
   last='';return
  }
  tray.visible=level===2&&side>0;cot.visible=level===1&&side<0;piano.visible=level===3&&side<0
  const d=story.duty73||{}
  const quiet=story.done&&story.quiet74||null
  const action=quiet?.outcome
  const key=[d.deal,d.order,d.choice,d.proof,d.want,d.decision,d.last,story.terms73,story.delivery73,story.line73,story.after73,quiet?.open,quiet?.done,quiet?.label,action].join('|')
  if(record!==key){
   record=key
   root.userData.print=press.draw({...d,terms:story.terms73,pick:story.delivery73,line:story.line73,after:story.after73,quiet})
   if(print.map)print.map.needsUpdate=true
  }
  const beat=key+focus
  if(last!==beat){last=beat;start=t}
  const age=Math.max(0,t-start)
  const off=d.decision==='back',share=d.last==='sit'&&d.want==='yes',reply=d.proof==='tap'||share
  const wave=(t*1.11)%3.6
  const pulse=Math.exp(-Math.pow((wave-.34)*8,2))+Math.exp(-Math.pow((wave-.86)*9,2))
  const hit=reply&&!off&&!quiet?pulse:0
  // Match the native switch's timing exactly. The second pulse is a
  // response, delayed just over a second. Closed lines stay still.
  const phase=t%4.8,pressAt=x=>x>0&&x<.41?Math.sin(x*7.66)**2:0
  const a=quiet&&(!quiet.done||action==='shift'||action==='ring')?pressAt(phase):0
  const b=action==='ring'?pressAt(phase-1.27):0
  borrowed.edit(true,hit,a,b)
  service.visible=!!quiet
  pegs[0].position.y=-.382-.017*a;pegs[1].position.y=-.382-.017*b
  lamps[0].visible=a>.12;lamps[1].visible=b>.12
  roll.rotation.x=-.05-.094*(a+b)-.16*Math.exp(-age*4)
  roll.position.y=-.021-.015*(a+b)
  flap.visible=action==='quieter'||action==='letter'
  flap.rotation.x=action==='quieter'?-.98:0
  chit.visible=action==='shift'||action==='meeting'
  root.userData.quiet=quiet?.label||null
  relay.position.y=-.018*hit
  relay.visible=!off
  claim.visible=d.decision==='share'||off
  switchKey.rotation.x=-.03-(focus==='cot72'?1:hit)*.28*(d.choice==='pair'?1:pulse)
  switchKey.visible=!off
  ready.visible=story.delivery73==='wire'||!off&&(d.choice==='pair'||pulse>.23)
  ready.scale.x=story.line73==='privateLine'?.50:1
  pencil.visible=story.terms73==='here'
  pass.position.z=13.949+(d.choice==='offer'?.107:0)
  closure.visible=off;carton.visible=d.decision==='cover'
  if(carton.visible){
   const dest=story.shift73?tray:cot
   if(carton.parent!==dest){
    dest.add(carton)
    if(dest===tray)carton.position.set(.661,2.488,17.848)
    else carton.position.set(.807,.838,13.694)
   }
  }
  const opened=d.last==='tell'?1.551:d.last==='sit'?1.272:d.decision==='private'?.06:d.choice?.08:d.deal?1.21:.805
  lid.rotation.z=focus==='tray72'?opened*(1-.37*Math.exp(-age*3.4)):opened
  lid.visible=d.decision!=='private'||d.last==='tell'
  cap.visible=!lid.visible
  third.visible=share||action==='meeting'
  row.visible=!(off||d.deal==='clock'&&!d.decision)
  row.scale.x=.11+.89*Math.abs(Math.sin(2.5*t)*Math.cos(1.28*t))
  steam.visible=!d.order&&!!mist.map
  if(steam.visible){
   mist.opacity=weather===1?.176:.121
   steam.children.forEach((o,i)=>{
    const k=(t*.512+i*.47)%1
    o.position.set((i>1?.857:-.857)+.031*Math.sin(t*1.5+i),1.091+k*.192,14.032)
    o.scale.setScalar(.915*Math.sin(Math.PI*k)+.011)
   })
  }
 }
 function dispose(){
  borrowed.edit(false,0)
  root.removeFromParent()
  for(const obj of owned)obj.dispose()
  owned.clear()
 }
 update()
 return {root,update,dispose,refs:borrowed.count,keys:borrowed.keys}
}
