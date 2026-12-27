import * as T from 'three'

// A shoe repair shop, built at the same scale and origin as Bell Road.
// All geometry, including the lettering, carries UVs for the Blender port.
const P=Math.PI,H=P/2,D=[-1,1],ink=0x121d20,coal=0x19262a,green=0x15534d,
 sage=0x397569,sea=0x88d8bf,mint=0xb8ffe6,umber=0x683b26,oak=0xa56839,hide=0x8f4020,
 rye=0xdfae71,gilt=0xd29347,brass=0xc08540,glint=0xffcf78,cream=0xffe9af,ivory=0xefe2c3,
 iron=0x364347,steel=0x738587,burnt=0x9f321d,coral=0xff7e41,yellow=0xfbe16f,rubber=0x171414
function sheet(w,h,draw){
 const c=globalThis.document?.createElement?.('canvas')
 if(!c)return null
 c.width=w;c.height=h;draw(c.getContext('2d'),w,h)
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 return tex
}
function quarry(c,w,h,r){
 c.fillStyle='#3a3231';c.fillRect(0,0,w,h)
 for(let i=0;i<28;i++)for(let j=0;j<16;j++){
  const x=i*72,y=j*72
  c.fillStyle=i===0||i===27||j===0||j===15?'#534139':i===1||i===26||j===1||j===14?'#325149':(i+j)%2?'#a77855':'#946147'
  c.fillRect(x+1,y+1,70,70)
  c.fillStyle='#dfd7ac62';c.fillRect(x+1,y+1,70,1)
  c.fillStyle='#121c1e61';c.fillRect(x+1,y+69,70,2)
  c.fillStyle=r()>.4?'#ceb68c28':'#231e2049';c.fillRect(x+2,y+2,68,68)
  if(r()<.09){
   c.beginPath();c.moveTo(x+7,y)
   for(let k=1;k<=11;k++)c.lineTo(x+k*5+10*r(),y+k*6.53)
   c.strokeStyle='#4a3629a5';c.lineWidth=1;c.stroke()
  }
 }
 for(let i=0;i<35000;i++){
  c.fillStyle=i%5?'#361b1745':'#faf2c957'
  c.fillRect(w*r(),h*r(),r()*3+.5,.6+r()*2)
 }
 for(let i=0;i<56;i++){
  const x=r()*w,y=r()*h,a=c.createRadialGradient(x,y,2,x,y,70+r()*145)
  a.addColorStop(0,'#24140b93');a.addColorStop(1,'#24140b00');c.fillStyle=a
  c.fillRect(x-225,y-225,450,450)
 }
 // Treads track in from the rain. The outline breaks down as the mud dries.
 for(let k=0;k<12;k++){
  c.save();c.translate(470+Math.sin(k*1.15)*48+(k>5?(k-5)*86:0),1105-k*54)
  c.rotate(k>5?1.1:.16);c.globalAlpha=1-k*.053
  for(let j=0;j<45;j++){
   c.fillStyle='#1d232339'
   c.fillRect(-7+r()*11,(j%4?2:-18)+r()*(j%4?17:10),r()*6,r()*4)
  }
  c.restore()
 }
}
export function makeRepair70(){
 const root=new T.Group(),wheel=new T.Group(),needle=new T.Group(),key=new T.Group()
 root.name='East Steps / Shoe Repair';wheel.name='Flywheel';needle.name='Walking foot';key.name='Hidden key / 12'
 const pivot=new T.Group(),cord=new T.Group()
 pivot.name='Loan boot / 12';cord.name='Heel tether'
 pivot.position.set(92.55,1.3,17);key.add(cord)
 root.add(wheel,needle,key,pivot)
 const solids=[[91,93.25,12.01,13.25],[95.55,105,12.01,13.25],
  [91,91.39,12,20],[91,105,19.18,20],[103.1,105,12,20],[91.37,92.9,14.13,19.18],
  [95.38,102.99,16.51,17.2]]
 let random=7054
 const r=()=>((random=Math.imul(random,1664525)+1013904223>>>0)/4294967296)
 const resources=new Set(),own=v=>(resources.add(v),v)
 const surface=(roughness,metalness)=>own(new T.MeshStandardMaterial({roughness,metalness,vertexColors:true}))
 const paint=surface(.56,.09),metal=surface(.3,.61),leather=surface(.31,.16),stone=surface(.36,.26)
 const neon=own(new T.MeshBasicMaterial({vertexColors:true})),print=own(new T.MeshBasicMaterial({vertexColors:true}))
 const glass=own(new T.MeshStandardMaterial({color:0x77b8c4,vertexColors:true,roughness:.12,metalness:.35,opacity:.16,transparent:true,depthWrite:false}))
 stone.map=sheet(2016,1152,(c,w,h)=>quarry(c,w,h,r))
 // Texture generation must not influence the placement of physical props.
 random=25012
 const plates=new Map(),batches=new Map(),temp=new T.Object3D(),v=new T.Vector3(),n=new T.Vector3(),normal=new T.Matrix3(),color=new T.Color()
 const cube=new T.BoxGeometry(),post=new T.CylinderGeometry(.5,.5,1,12),plane=new T.PlaneGeometry(),
  ring=new T.TorusGeometry(.46,.04,6,22),oval=new T.SphereGeometry(.5,14,9),shade=new T.CylinderGeometry(.17,.5,1,22)
 let node=root
 function add(g,m,c,x,y,z,w,h,d,rx=0,ry=0,rz=0,uv=null){
  const id=m.id+'/'+node.id
  if(!batches.has(id))batches.set(id,{node,m,pos:[],norm:[],col:[],uv:[],index:[]})
  const b=batches.get(id),start=b.pos.length/3
  temp.position.set(x,y,z);temp.scale.set(w,h,d)
  if(rx?.isQuaternion)temp.quaternion.copy(rx)
  else temp.rotation.set(rx,ry,rz,'YXZ')
  temp.updateMatrix();normal.getNormalMatrix(temp.matrix);color.set(c)
  const a=g.attributes
  for(let i=0;i<a.position.count;i++){
   v.fromBufferAttribute(a.position,i).applyMatrix4(temp.matrix)
   n.fromBufferAttribute(a.normal,i).applyNormalMatrix(normal)
   b.pos.push(v.x,v.y,v.z);b.norm.push(n.x,n.y,n.z);b.col.push(color.r,color.g,color.b)
   const u=a.uv.getX(i),t=a.uv.getY(i)
   if(uv)b.uv.push(uv[0]+u*uv[2],uv[1]+t*uv[3])
   else b.uv.push(u,t)
  }
  for(const i of g.index.array)b.index.push(start+i)
 }
 const box=(...a)=>add(cube,paint,...a),trim=(...a)=>add(cube,metal,...a),
  lit=(...a)=>add(cube,neon,...a),band=(...a)=>add(ring,metal,...a),
  rounded=(...a)=>add(oval,leather,...a)
 function cyl(c,x,y,z,w,h,tilt=0,m=metal){add(post,m,c,x,y,z,w,h,w,tilt)}
 function rod(c,a,b,t,m=metal){
  const pt=new T.Vector3(...a),dst=new T.Vector3(...b),q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dst.clone().sub(pt).normalize())
  const h=pt.distanceTo(dst)
  add(post,m,c,...pt.lerp(dst,.5).toArray(),t,h,t,q)
 }
 function label(s,x,y,z,w,h,sty=0,yaw=P,pitch=0){
  const id=sty+'|'+s
  if(!plates.has(id))plates.set(id,plates.size)
  const i=plates.get(id)
  if(i>=64)throw Error('Repair label atlas overflow')
  add(plane,print,0xffffff,x,y,z,w,h,1,pitch,yaw,0,
   [(512*(i%4)+3)/2048,1-(128*(1+(i>>2))-3)/2048,506/2048,122/2048])
 }
 function practical(x,y,z,intensity){
  const l=new T.PointLight(0xffdeaa,intensity,2.69,1.8)
  l.position.set(x,y,z);root.add(l)
 }
 // Shop shell. The doorway has a flush threshold. The windows are real glass,
 // with an unobstructed sight line across the workshop from the pavement.
 box(umber,98,.055,16,14,.18,8)
 add(plane,stone,0xffffff,98,.155,16,14,8,1,-H)
 for(const x of [91.175,104.825])box(green,x,2.76,16,.35,5.52,8)
 box(green,98,2.76,19.83,14,5.52,.34)
 box(iron,98,5.505,16.89,14,1.82,9.88)
 box(ink,98,4.67,16,14,.31,8)
 for(let i=0;i<23;i++){
  const x=91.4+i*.6
  box(i%5?0x45322b:0x503a2d,x,4.49,16,.585,.09,7.98)
  if(i%5===0)trim(coal,x,4.35,16,.123,.29,7.99)
 }
 for(let j=0;j<58;j++){
  const x=91.46+j*.23
  box(j%2?green:0x185a53,x,2.21,19.632,.224,4.28,.069)
  if(j%3===0)trim(sage,x,2.25,19.59,.026,4.36,.037)
 }
 for(const y of [.39,1.3,3.5,4.15])trim(brass,98,y,19.53,13.66,.051,.063)
 for(const [s,e] of [[91,93.25],[95.55,105]]){
  const x=(s+e)/2,w=e-s,n=Math.round(w/1.56)
  box(green,x,.488,12.24,w,.68,.446)
  box(umber,x,.81,12.606,w,.075,1.19)
  trim(gilt,x,.816,11.985,w,.028,.054)
  for(let i=0;i<n;i++){
   const X=s+(i+.5)*w/n
   box(ink,X,.504,12.007,w/n-.074,.43,.048)
   box(sage,X,.504,11.98,w/n-.14,.351,.037)
   add(cube,glass,0xffffff,X,2.09,12.163,w/n-.026,2.48,.012)
   for(let f=0;f<6;f++)trim(sage,X,3.16-.072*f,12.102,w/n,.028,.094,.4)
   if(i)trim(ink,s+i*w/n,2.01,12.09,.076,2.62,.23)
  }
  for(const X of [s+.105,e-.105]){
   box(green,X,1.85,12.21,.21,3.69,.52)
   trim(brass,X,1.78,11.932,.052,3.36,.044)
   for(const y of [.45,2.86])trim(ink,X,y,12.12,.214,.096,.408)
  }
  for(const y of [2.764,3.31])trim(ink,x,y,12.1,w,.095,.251)
  lit(cream,x,2.71,12.255,w-.24,.025,.03)
 }
 for(let i=0;i<18;i++)trim(i%2?ink:iron,94.4,.158,12.4+(i-9)*.055,2.26,.006,.052)
 box(ink,98,3.923,12.091,13.99,1.224,.471)
 box(green,98,3.927,11.83,13.84,1.133,.159)
 label('EAST  STEPS',100.29,3.929,11.737,7.95,.953)
 label('SHOE  REPAIR',93.94,3.929,11.737,4.135,.89,1)
 label('OPEN',94.4,3.077,12.011,1.59,.351,2)
 box(ink,94.4,3.094,12.081,2.31,.5,.111)
 for(const y of [3.385,4.449])trim(gilt,98,y,11.745,13.74,.04,.055)
 box(coal,98,4.617,11.66,13.9,.179,1.39)
 for(let i=0;i<31;i++){
  const x=91.25+i*.45
  box(i%3?green:0xa78355,x,4.748,11.581,.44,.067,1.46,-.131)
  box(i%3?green:0xa78355,x,4.547,10.89,.441,.242,.071)
  if(i%7===0)rod(brass,[x,4.58,10.966],[x,5.36,12.12],.055)
 }
 lit(glint,98,4.51,11.122,13.65,.044,.04)
 for(let i=0;i<7;i++){
  const x=91.95+i*2
  box(steel,x,5.457,11.938,1.93,.952,.141)
  for(let k=0;k<9;k++)trim(coal,x,5.084+k*.097,11.846,1.82,.066,.102,-.24)
 }
 // Backlit work counters. Both operators stand on clear floor behind them.
 for(let j=0;j<9;j++){
  const x=95.826+j*.837
  box(umber,x,.63,16.866,.831,.936,.562)
  for(let k=0;k<3;k++){
   const y=.378+k*.294
   box((k+j)%3?oak:0x875238,x,y,16.571,.791,.257,.055)
   trim(coal,x,y,16.536,.206,.106,.027)
   trim(gilt,x,y+.022,16.515,.139,.033,.019)
   for(const d of D)trim(brass,x+d*.338,y,16.528,.034,.031,.031)
   for(let a=0;a<6;a++)box(umber,x+r()*.553-.28,y+.091*r(),16.541,.024+r()*.12,.003,.005)
  }
 }
 box(oak,99.185,1.108,16.86,7.61,.105,.676)
 trim(brass,99.185,1.076,16.514,7.6,.029,.015)
 for(let i=0;i<240;i++)box(i%3?umber:rye,95.6+r()*7.2,1.1613,16.54+r()*.64,r()*.32,.001,.002+r()*.005,0,r()*.055)
 label('REPAIRS',98.1,.915,16.48,.789,.188,1)
 label('COLLECTION',100.54,.915,16.48,.849,.188,1)
 // A broad stitched rubber mat below the shoe and an inset holding tray.
 box(ink,96.32,1.178,16.86,1.234,.035,.637)
 box(green,96.32,1.198,16.86,1.202,.009,.603)
 for(const d of D)for(let i=0;i<48;i++)box(rye,95.745+i*.024,1.203,16.86+d*.286,.016,.002,.002)
 label('HAND FINISHED',96.32,1.123,16.511,.617,.108,0)

 // Cross-sections are cut from the bootmaker's last, with a waisted
 // arch, raised heel, sprung toe and separate welt and outsole.
 function loft(rows,segments,section,arc=2*P){
  const pos=[],uv=[],idx=[]
  for(let i=0;i<rows.length;i++)for(let j=0;j<=segments;j++){
   const a=arc*j/segments,n=i*(segments+1)+j,k=n+segments+1
   pos.push(...section(rows[i],a));uv.push(i/(rows.length-1),j/segments)
   if(i<rows.length-1&&j<segments)idx.push(n,k,n+1,n+1,k,k+1)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals()
  return g
 }
 const last=[
  [-.211,.002,.037,.112],[-.205,.034,.036,.126],[-.178,.058,.036,.123],
  [-.135,.069,.036,.115],[-.089,.067,.036,.119],[-.062,.063,.035,.144],
  [-.046,.061,.033,.149],[-.022,.06,.029,.136],[.004,.064,.023,.12],
  [.03,.071,.014,.107],[.054,.079,.008,.091],[.075,.084,.007,.079],
  [.116,.087,.008,.071],[.154,.081,.012,.062],[.178,.068,.018,.053],
  [.199,.047,.025,.042],[.21,.025,.031,.032],[.214,.002,.034,.021]
 ]
 const upper=([x,w,y,h],a)=>[x,y+.018+h*Math.pow(Math.max(0,Math.sin(a)),.72),w*Math.cos(a)]
 const vamp=loft(last,17,upper,P)
 const sole=loft(last,12,([x,w,y],a)=>[x,y+.006+.012*Math.sin(a),w*1.071*Math.sign(Math.cos(a))*Math.pow(Math.abs(Math.cos(a)),.62)])
 const welt=loft(last,8,([x,w,y],a)=>[x,y+.018+.005*Math.sin(a),w*1.06*Math.cos(a)])
 const heel=loft(last.slice(0,5).concat([[-.085,.003,.035]]),10,([x,w,y],a)=>[x,.018+y*.51*Math.sin(a),w*1.05*Math.cos(a)])
 function oxford(x,y,z,c,scale=1,yaw=0,hero=false){
  const stamp=(g,k)=>add(g,leather,k,x,y,z,scale,scale,scale,0,yaw)
  stamp(vamp,c);stamp(sole,rubber);stamp(welt,hero?oak:umber);stamp(heel,rubber)
  if(!hero)return
  const to=([u,v,w])=>[x+u,y+v,z+w]
  // Hand-stitched toecap, quarter seams and double row of tiny perforations.
  for(const i of [2,5,12]){
   let prior
   for(let k=0;k<=20;k++){
    const a=P*k/20,p=to(upper(last[i],a))
    if(prior)rod(i===12?0x604339:0x392b21,prior,p,.0033,paint)
    prior=p
    if(k>1&&k<19)rounded(i===12?0x09090a:umber,p[0]+.007,p[1]+.001,p[2],.0039,.0039,.0039)
   }
  }
  for(const d of D){
   for(let i=1;i<last.length;i++){
    const [a,b,e]=last[i-1],[j,k,f]=last[i]
    for(let l=0;l<4;l++){
     const t=l*.25
     box(rye,x+a*(1-t)+j*t,y+e*(1-t)+f*t+.018,z+d*1.058*(b*(1-t)+k*t),.003,.0019,.002)
    }
   }
   for(let j=0;j<8;j++)box(iron,x+.035+j*.017,y+.006,z+d*.039,.008,.008,.062)
  }
  rounded(0x332021,x-.134,y+.168,z,.142,.024,.092)
  rounded(0x0e1012,x-.134,y+.171,z,.121,.025,.076)
  add(ring,leather,0x372923,x-.134,y+.177,z,.149,.097,.126,H)
  for(let i=0;i<5;i++)for(const d of D){
   const [u,w,base,h]=last[6+i],v=base+h+.014
   band(brass,x+u,y+v,z+d*.024,.013,.013,.012,H-d*.4,0,-.625)
   rounded(ink,x+u,y+v-.0006,z+d*.024,.009,.004,.009)
   if(i===4)continue
   const [U,W,B,F]=last[7+i]
   const pt=to([u,v+.004,d*.024]),end=to([U,B+F+.017,-d*.024])
   const mid=to([(u+U)*.5,(v+B+F+.017)*.5+.012+d*.002,0])
   rod(0x956846,pt,mid,.0048,paint);rod(0x76533d,mid,end,.0048,paint)
  }
  for(const d of D){
   add(ring,paint,0x94613b,x-.061,y+.203,z+d*.029,.033,.08,.044,H,.41*d)
   rod(0x95694b,to([-.055,.202,0]),to([-.071,.192,.053*d]),.005,paint)
   rod(0x95694b,to([-.071,.192,.053*d]),to([-.105,.129,.07*d]),.005,paint)
   rod(brass,to([-.105,.129,.07*d]),to([-.117,.108,.07*d]),.0056)
  }
  for(let j=0;j<4;j++)trim(0x714923,x-.139,y+.008+j*.006,z-.07,.061,.0015,.0018)
  // Spring release at the blind heel. Moving the pin lets the clasp open.
  trim(ink,x-.134,y+.035,z-.071,.102,.023,.007)
  cyl(brass,x-.134,y+.035,z-.075,.013,.009,H)
 }
 oxford(96.28,1.204,16.99,0x222227,1,0,true)
 node=key;key.position.set(96.28,1.225,16.78);key.rotation.x=1.204
 band(glint,-.061,0,0,.064,.064,.073)
 band(brass,-.061,0,-.002,.049,.049,.059)
 trim(glint,.018,0,0,.109,.019,.008)
 trim(brass,.021,.002,-.004,.098,.005,.003)
 trim(glint,-.031,0,0,.008,.034,.012)
 trim(glint,.079,0,0,.027,.014,.008)
 for(let i=0;i<4;i++)trim(gilt,.037+.012*i,-.013,0,.009,i%2?.017:.026,.009)
 node=cord
 for(let j=0;j<6;j++)band(brass,-.089-j*.007,.02+j*.016,0,.025,.025,.03,0,j%2?.95:0)
 node=root
 // The single child's boot. Shaft and insole are hollow down to the ankle.
 const foot=last.map(([u,w,y,h])=>[u,w*.91,.006+.2*y,h*.65])
 const bootVamp=loft(foot,20,upper,P)
 const bootSole=loft(foot,16,([x,w,y],a)=>[x,y+.011+.016*Math.sin(a),w*.983*Math.cos(a)])
 function boot(x,y,z,c,scale=1){
  const put=(g,k)=>add(g,leather,k,x,y,z,scale,scale,scale)
  put(bootVamp,c);put(bootSole,0x314242)
  const shaft=loft([[.039,.103,.064],[.106,.099,.061],[.152,.081,.061],[.194,.083,.064],[.282,.095,.072],[.324,.099,.076],[.33,.089,.069],[.17,.079,.053]],26,
   ([a,u,w],t)=>[-.096+u*Math.cos(t),a,w*Math.sin(t)])
  put(shaft,c)
  const coord=(u,v,w)=>[x+u*scale,y+v*scale,z+w*scale]
  const rim=(k,a,w,d,t)=>add(ring,leather,k,...coord(-.096,a,0),w*scale,d*scale,t*scale,H)
  rim(0xac502d,.327,.221,.166,.163);rim(cream,.304,.21,.157,.088)
  rim(0xe1ab41,.127,.202,.134,.13);rim(rye,.144,.191,.135,.103)
  rounded(0x56391f,...coord(-.096,.228,0),.173*scale,.012*scale,.128*scale)
  for(const d of D){
   add(ring,leather,burnt,...coord(-.096,.331,.067*d),.063*scale,.111*scale,.07*scale)
   rounded(gilt,...coord(-.096,.29,.076*d),.019*scale,.019*scale,.009*scale)
  }
  rounded(burnt,...coord(-.004,.24,0),.013*scale,.067*scale,.067*scale)
  for(let j=0;j<6;j++)rounded(cream,...coord(.004,.24+.017*Math.cos(j*P/3),.017*Math.sin(j*P/3)),.006*scale,.017*scale,.017*scale)
  for(let j=0;j<11;j++)box(ink,...coord(-.172+j*.033,.005,0),.014*scale,.009*scale,.105*scale)
 }
 // Numbered loan rack with the twelfth cubby at eye height.
 box(0x34201b,91.884,1.812,16.71,1.051,3.103,5.14)
 for(let i=0;i<7;i++)box(oak,92.533,1.843,17+(i-3.5)*.722,.647,3.136,.049)
 for(let j=0;j<=4;j++){
  const y=.657+j*.607
  box(oak,92.55,y,16.639,.68,.068,4.401)
  trim(brass,92.891,y,16.639,.011,.017,4.4)
  for(let i=0;i<6&&j<4;i++){
   const z=17+(3-i)*.722,num=1+i+6*j
   const focal=i===3&&j===1
   const no=focal?12:num===12?10:num
   label(('0'+no).slice(-2),92.902,y,z,.181,.077,focal?2:1,H)
   if(focal){
    node=pivot;boot(0,0,0,yellow,.865);node=root
    lit(cream,92.782,y+.557,z,.025,.019,.575)
   }else if(no%7!==0)for(const d of D){
    const colors=[hide,green,0x342824,umber,0xc49256,0x1c2426]
    oxford(92.65+r()*.032,y+.037,z+d*.129,colors[no%6],.842,.104*d)
   }
  }
 }
 box(ink,92.555,3.331,16.644,.688,.388,4.519)
 label('LOAN  SHOES',92.903,3.327,16.654,3.78,.324,0,H)
 label('PLEASE  RETURN  BOTH',92.905,.423,16.639,2.33,.234,1,H)
 practical(92.89,1.72,16.95,.462)

 // No. 4 treadle. The thread follows a tension guide past the take-up
 // arm, the needle and the driving crank rotate in the same phase.
 function bobbin(x,y,z,c,t=1){
  cyl(c,x,y+.078*t,z,.096*t,.134*t,0,paint)
  for(const v of [.011,.149])cyl(rye,x,y+v*t,z,.117*t,.019*t,0,paint)
  cyl(brass,x,y+.169*t,z,.029*t,.03*t)
 }
 function lamp(x,y,z,d){
  cyl(iron,x,y+.021,z,.178,.042)
  const h=[x,y+.036,z],mid=[x-.137*d,y+.417,z+.033],top=[x+.347*d,y+.718,z-.131]
  for(const a of D)rod(steel,[x+.028*a,h[1],z],[mid[0]+.028*a,mid[1],mid[2]],.018)
  rod(steel,mid,top,.025)
  cyl(brass,...mid,.077,.099,H)
  cyl(green,...top,.093,.115)
  add(shade,metal,green,top[0],top[1]-.108,top[2],.237,.174,.237)
  band(brass,top[0],top[1]-.191,top[2],.253,.253,.121,H)
  add(oval,neon,cream,top[0],top[1]-.2,top[2],.21,.061,.21)
 }
 lamp(95.631,1.204,17.109,1)
 practical(96.5,1.87,16.67,1.42)
 lamp(102.63,1.16,16.921,-1)
 const axle=[97.406,1.477,16.789]
 wheel.position.set(...axle);needle.position.set(97.023,1.245,16.822)
 box(ink,97.277,1.195,16.91,.851,.067,.362)
 trim(brass,97.279,1.226,16.911,.83,.014,.35)
 trim(ink,97.279,1.239,16.911,.793,.019,.323)
 add(oval,metal,green,97.483,1.42,16.966,.278,.481,.212)
 add(oval,metal,green,97.228,1.596,16.969,.662,.183,.196)
 cyl(green,97.028,1.523,16.969,.135,.252)
 cyl(brass,97.028,1.407,16.969,.149,.038)
 trim(iron,97.024,1.438,16.859,.118,.098,.189)
 trim(brass,97.248,1.603,16.875,.194,.037,.015)
 cyl(gilt,97.051,1.557,16.872,.071,.069,H)
 cyl(coal,97.406,1.477,16.839,.088,.193,H)
 bobbin(97.279,1.656,16.96,burnt,.926)
 rod(cream,[97.28,1.741,16.907],[97.004,1.686,16.881],.004,paint)
 rod(cream,[97.004,1.686,16.881],[97.013,1.265,16.82],.004,paint)
 node=wheel
 band(brass,0,0,0,.356,.356,.373)
 band(ink,0,0,.011,.321,.321,.276)
 for(let i=0;i<8;i++){
  const a=i*P/4
  trim(gilt,.084*Math.cos(a),.084*Math.sin(a),0,.164,.012,.018,0,0,a)
 }
 cyl(brass,0,0,-.015,.094,.053,H);cyl(ink,0,0,-.044,.059,.014,H)
 cyl(umber,.127,0,-.042,.042,.076,H)
 node=needle
 trim(steel,0,.121,0,.019,.136,.02);trim(brass,0,.036,0,.004,.052,.004)
 trim(iron,.014,.01,0,.045,.009,.059)
 node=root
 for(let i=0;i<9;i++){
  bobbin(101.426+.123*(i%3),1.161,16.678+.145*Math.floor(i/3),[green,coral,sea,ivory,hide,iron][i%6],.8+r()*.39)
 }
 // Hammer, awls, tins of polish, a daybook, and the bell.
 for(let i=0;i<5;i++){
  const x=102.041+i*.088
  rod(i%2?oak:burnt,[x,1.189,16.643],[x+.06,1.187,16.84],.044,paint)
  rod(steel,[x+.06,1.187,16.84],[x+.102,1.174,17.022],.012)
 }
 rod(umber,[95.854,1.238,16.637],[95.924,1.238,16.952],.048,paint)
 trim(steel,95.92,1.248,16.948,.218,.069,.066,0,.201)
 for(let j=0;j<4;j++){
  cyl(j%2?green:burnt,96.723,1.23+j*.044,17.049,.124,.039)
  cyl(brass,96.723,1.248+j*.044,17.049,.129,.011)
 }
 for(let i=0;i<5;i++)box(i===4?hide:ivory,99.244,1.17+i*.018,16.928,.348,.017,.239,0,.057*i)
 label('DAY  BOOK',99.251,1.255,16.94,.246,.079,1,P,-H)
 cyl(ink,98.856,1.186,16.693,.165,.047)
 add(oval,metal,brass,98.856,1.229,16.693,.144,.093,.144)
 cyl(gilt,98.856,1.287,16.693,.042,.038)
 // Glazed frontage with individual boot stands, stacked polish and
 // matching wooden display lasts. The light falls through a half blind.
 for(let i=0;i<8;i++){
  const x=i===0?92.132:96.281+(i-1)*1.294,h=.29+.226*(i%2)
  box(umber,x,.85+h*.5,12.651,.783,h,.574)
  box(oak,x,.859+h,12.651,.825,.047,.594)
  oxford(x,.885+h,12.574,[hide,green,umber,ink][i%4],1.03,-.255)
  for(let j=0;j<3;j++){
   cyl(i%2?burnt:green,x+.289,.921+h+j*.055,12.794,.142,.055)
   cyl(gilt,x+.289,.945+h+j*.055,12.794,.144,.009)
  }
  label(['LEATHER','RESOLE','WAX','LACES'][i%4],x,.85+h*.52,12.357,.483,.093,i%2)
 }
 // Rear wall of drawers, hand tools on pegs and supplies.
 for(let k=0;k<3;k++){
  const x=94.573+3.851*k
  box(umber,x,.736,19.411,3.78,1.14,.412)
  box(oak,x,1.31,19.389,3.837,.095,.449)
  for(let i=0;i<6;i++)for(let j=0;j<4;j++){
   const u=x-1.565+i*.627,y=.339+.269*j
   box((i+j)%3?0x966039:oak,u,y,19.215,.61,.23,.047)
   trim(brass,u,y,19.175,.12,.051,.045)
  }
  for(let i=0;i<3;i++)trim(brass,x-1.82+i*1.82,2.149,19.474,.031,1.436,.037)
  box(ink,x,2.389,19.418,3.726,1.819,.103)
  for(let j=0;j<4;j++)box(oak,x,1.544+j*.573,19.334,3.773,.063,.289)
  for(let j=0;j<3;j++)for(let i=0;i<13;i++){
   const u=x-1.676+i*.277,y=1.579+j*.573
   if(k===1){
    const tall=.204+r()*.215
    rod(i%2?oak:hide,[u,y+.458,19.271],[u-.025,y+.296,19.264],.052,paint)
    rod(steel,[u-.025,y+.296,19.264],[u-.066,y+.46-tall,19.247],.019)
    trim(brass,u,y+.419,19.244,.069,.022,.009)
    if(i%3===0)trim(steel,u-.066,y+.46-tall,19.247,.166,.078,.094,0,0,.168)
   }else{
    const tall=.191+r()*.256
    box([hide,green,rye,0x985f3c,umber,iron][Math.floor(r()*6)],u,y+tall*.5,19.281,.248,tall,.146)
    box(rye,u,y+tall-.02,19.277,.261,.046,.165)
    box(i%4?ivory:coral,u,y+tall*.351,19.202,.089,.042,.016)
   }
  }
  label(['SOLE  LEATHER','EAST  STEPS','THREAD  &  POLISH'][k],x,3.769,19.456,3.303,.463,k%2?1:0)
 }
 for(const x of [94.3,97.18,99.44,102.46])for(const z of [14.317,18.047]){
  rod(ink,[x,4.517,z],[x,3.103,z],.03)
  cyl(brass,x,3.134,z,.118,.146)
  add(shade,metal,green,x,2.976,z,.61,.26,.61)
  band(brass,x,2.845,z,.636,.636,.264,H)
  add(oval,neon,cream,x,2.846,z,.591,.087,.591)
 }
 // Pipe runs and a ribbed partition close the fitting alcove.
 box(iron,103.99,2.28,16.143,1.686,4.471,7.839)
 for(let j=0;j<28;j++)trim(j%2?sage:green,103.132,2.18,12.397+.263*j,.052,4.281,.256)
 for(const y of [.52,.69,3.27,3.44])rod(brass,[103.1,y,12.371],[103.1,y,19.579],.079)
 label('FITTINGS',103.09,2.769,15.81,2.253,.493,1,-H)
 print.map=sheet(2048,2048,c=>{
  for(const [tag,i] of plates){
   const [style,s]=tag.split('|')
   const [bg,fg]=[['#0d3734','#ffdc90'],['#e0b579','#391b11'],['#962817','#ffedc0']][style]
   c.save();c.translate((i%4)*512,Math.floor(i/4)*128)
   c.fillStyle=bg;c.fillRect(0,0,512,128)
   c.strokeStyle=fg;c.lineWidth=2;c.strokeRect(10,9,492,110);c.strokeRect(15,14,482,100)
   c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle'
   c.font=s.length===2?'bold 91px monospace':'bold 77px serif'
   c.fillText(s,256,65,s.length===2?246:433)
   for(const x of [30,482])for(const y of [26,102]){c.beginPath();c.arc(x,y,3,0,P*2);c.fill()}
   for(let j=0;j<700;j++){
    c.fillStyle=j%2?'#2f15133a':'#ffe6b334';c.fillRect(r()*510,r()*127,r()*3,r()*2)
   }
   c.restore()
  }
 })
 for(const tex of [print.map,stone.map])if(tex)own(tex)
 for(const b of batches.values()){
  const g=own(new T.BufferGeometry())
  for(const [field,buff,size] of [['position',b.pos,3],['normal',b.norm,3],['color',b.col,3],['uv',b.uv,2]])
   g.setAttribute(field,new T.Float32BufferAttribute(buff,size))
  g.setIndex(b.index);g.computeBoundingSphere()
  const mesh=new T.Mesh(g,b.m)
  mesh.name=b.node.name+' / '+([paint,metal,leather,stone,print,neon,glass].indexOf(b.m)+1)
  mesh.receiveShadow=true;b.node.add(mesh)
 }
 batches.clear()
 root.userData={shoe:[96.28,1.28,16.99],key:key.position.toArray(),boot:[92.55,1.45,17],labels:[...plates.keys()].map(v=>v.slice(2))}
 function update(t=0,st={}){
  key.visible=!!st.key70
  cord.visible=st.seam70!==false
  pivot.rotation.y=st.turn70?H:0
  const stopped=!!st.privacy70||st.row?.choices?.some(a=>a[0]==='askGrace')
  const phase=stopped?0:t*4.5
  wheel.rotation.z=phase;needle.position.y=1.245+.019*(1-Math.cos(phase))
 }
 update()
 return {root,solids,update,dispose(){
  root.removeFromParent()
  for(const res of resources)res.dispose()
  resources.clear()
 }}
}

