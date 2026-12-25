// Details carried only on the Lantern Court copies of Ada and Rosa.
// Dimensions below are millimetres from the resident head and chest pivots.
function detail23(r,key,a){
 const head=a.o.getObjectByName('head'),chest=a.o.getObjectByName('chest'),pilot=key==='rosa'
 const own=x=>{r.own(x);return x},pi=Math.PI
 const path=pts=>new T.CatmullRomCurve3(pts.map(v=>new T.Vector3(...v)),false,'centripetal')
 const sew=(parent,name)=>{
  const group=new T.Group();group.name=name;group.scale.setScalar(.001);parent.add(group);return group
 }
 const body=sew(chest,pilot?'Mercy / pilot insignia':'Finch / storm medal')
 const batches=new Map()
 // Batch trim by surface and joint to avoid per-stitch draws.
 function add(parent,g,c,mat='metal',p=null,rot=null,dim=null){
  if(dim)g.scale(...dim)
  if(rot)g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(...rot)))
  if(p)g.translate(...p)
  const id=parent.uuid+mat
  if(!batches.has(id))batches.set(id,{parent,mat,xyz:[],nor:[],rgb:[],idx:[]})
  const {xyz,nor,rgb,idx}=batches.get(id),v=g.attributes.position,n=g.attributes.normal,i=g.index,off=xyz.length/3
  const color=new T.Color(c)
  for(let j=0;j<v.count;j++){xyz.push(v.getX(j),v.getY(j),v.getZ(j));nor.push(n.getX(j),n.getY(j),n.getZ(j));rgb.push(color.r,color.g,color.b)}
  for(let j=0;j<(i?i.count:v.count);j++)idx.push(off+(i?i.getX(j):j))
  g.dispose()
 }
 const tube=(p,c,pts,w,mat='metal',steps=24,ns=6)=>add(p,new T.TubeGeometry(path(pts),steps,w,ns,false),c,mat)
 const metal=0xb27838,gold=0xe5bd78,dark=0x302125,ivory=0xffe2ac
 const disk=(p,c,x,y,z,w,d)=>add(p,new T.CylinderGeometry(w,w,d,24),c,'metal',[x,y,z],[pi/2,0,0])
 const loop=(p,c,x,y,z,w,d)=>add(p,new T.TorusGeometry(w,d,6,30),c,'metal',[x,y,z])
 const oval=(p,c,xyz,dim,rot,mat)=>add(p,new T.SphereGeometry(1,dim[0]<3?6:22,dim[0]<3?4:15),c,mat,xyz,rot,dim)
 const chain=(sign,end,depth)=>{
  const coords=[[sign*72,133,29],[sign*69,101,120],[sign*52,47,150],[sign*32,-11,165],[0,end,depth]]
  tube(body,metal,coords,1.4)
  const l=path(coords)
  for(let j=2;j<38;j++){
   const p=l.getPointAt(j/38)
   oval(body,gold,p.toArray(),[1.5,1.8,1.5],null,'metal')
  }
 }
 const mat=a.skin.material,previous=mat.onBeforeCompile
 mat.customProgramCacheKey=()=>pilot?'lanternRosa23':'lanternAda23'
 mat.onBeforeCompile=shader=>{
  previous(shader)
  shader.fragmentShader=shader.fragmentShader.replace('1.04*film19+.09*complexion19','(.84*film19+.033*complexion19)').replace('mappedUV19.z*detailReady19*.92','mappedUV19.z*detailReady19*.98')
  if(pilot)shader.fragmentShader=shader.fragmentShader.replace('strand19=hairColor19*','strand19=vec3(.046,.039,.034)*')
 }
 let cord=null,braid=null
 if(!pilot){
  for(const s of [-1,1])chain(s,-63,185)
  loop(body,gold,0,-65,185,4.5,1.55)
  disk(body,metal,0,-87,185,13,5)
  loop(body,gold,0,-87,187.5,16,1.55)
  disk(body,0x1b4745,0,-87,188,13,2)
  // Red twin windows on a small brass enamel pendant.
  for(const s of [-1,1]){
   add(body,new T.BoxGeometry(5,14,1.5),gold,'metal',[5*s,-87,190])
   add(body,new T.BoxGeometry(3,11,1.2),0xbe4229,'metal',[5*s,-87,191])
  }
 }else{
  // Merge the old short lock into a shoulder-length, three-part plait.
  for(const n of head.children)if(n.name.startsWith('Groom /'))n.visible=false
  const hair=sew(head,'Mercy / brushed silver')
  const shades=[0x362b25,0x241e1c,0x5a504a,0x302523,0x4a3c33,0x473530,0x756c61]
  const trim=[0xcabdb0,0xa19892,0x807973,0xa69d95]
  for(const side of [-1,1])for(let j=0;j<22;j++){
   const u=j/21,x=side*(68+14*u)
   const pts=[[side*9,189,100-u*93],[x*.78,177+12*u,91-111*u],[x,148+16*u,80-124*u],[x*1.08,111+22*u,42-103*u],[x,65+23*u,3-75*u],[side*46,23,-63],[0,13,-63]]
   tube(hair,shades[j%7],pts,6.1,'fiber',13,5)
   if([1,5,10,14,19].includes(j))tube(hair,[0x918882,0x817974,0xaca39e,0x786f66][j%4],pts.map(([x,y,z])=>[x*1.082,y+3,z+3]),.78,'fiber',13,4)
  }
  braid=sew(chest,'Mercy / three locks')
  // Rest curve runs around the collar then follows the outer lapel.
  const line=path([[-55,254,-38],[-83,224,-7],[-114,193,38],[-142,166,81],[-155,107,130],[-157,60,155],[-166,-12,174],[-152,-86,186],[-149,-144,188],[-142,-207,182]])
  for(let k=0;k<3;k++)for(let j=0;j<8;j++){
   const pts=[]
   for(let i=0;i<=90;i++){
    const u=i/90,p=line.getPointAt(u),q=2*pi*(4.31*u+k/3),f=1-.26*u
    const angle=2*pi*j/8+u*4
    p.x+=f*(15*Math.sin(q)+(j?11*Math.cos(angle):0))
    p.z+=f*(9*Math.sin(2*q)+(j?11*Math.sin(angle):0))
    pts.push(p.toArray())
   }
   tube(braid,j===2||j===5?trim[k]:shades[(k*3+j)%7],pts,!j?11:j===2||j===5?1.85:5.75,'fiber',64,5)
  }
  for(let i=0;i<18;i++){
   const v=i/18*2*pi
   tube(braid,i%6?shades[i%7]:trim[i%4],[[-142,-192,184],[-142+14*Math.cos(v),-217,183+12*Math.sin(v)],[-140+21*Math.cos(v),-254-i*1.4,181+18*Math.sin(v)],[-144+15*Math.cos(v),-263-i*1.4,183+13*Math.sin(v)]],3.95,'fiber',10,5)
  }
  for(let i=0;i<5;i++)add(braid,new T.CylinderGeometry(22,22,3.85,22),i===2?gold:0x8d3a2b,'metal',[-142,-190-i*4,184])
  // Gathered pilot silk. Fold contours are in the collar's local frame.
  for(let j=0;j<5;j++){
   const h=j*7
   tube(body,[0x93601c,0xc18928,0xb7781d,0xda9b3a,0xab7025][j],[[-64,154+h,-38],[-90,148+h,42],[-72,123+h,105],[-36,103+h,128],[0,88+h,138],[43,107+h,125],[75,123+h,106],[88,141+h,39],[58,155+h,-35]],12,'silk',35,9)
  }
  oval(body,0xbc7d29,[-2,99,145],[26,22,18],[.1,.2,.46],'silk')
  for(let s of [-1,1]){
   const tail=path([[s*6,95,144],[s*21,65,146],[s*34,18,162],[s*49,s===1?-67:-38,182]])
   for(let j=0;j<8;j++){
    const pts=[]
    for(let n=0;n<10;n++){
     const u=n/9,p=tail.getPoint(u)
     p.x+=(j-3.5)*(3.9+u*2);p.z+=5*Math.sin(j*1.6+u*2.8);p.y+=j*u*u*2.5
     pts.push(p.toArray())
    }
    tube(body,[0x714623,0xe2b961,0xbb7a2b,0xc99234,0xb97726,0xb97729,0xe1ac55,0x955619][j],pts,4.1,'silk',13,6)
   }
  }
  // Brass pea whistle on a leather shoulder thong.
  tube(body,dark,[[95,125,86],[122,94,113],[127,59,128],[124,12,147],[119,-29,171]],2,'fiber')
  cord=sew(chest,'Mercy / signal whistle')
  cord.position.set(.119,-.029,.171)
  loop(cord,gold,0,-6,0,6,1.5)
  add(cord,new T.BoxGeometry(14,36,10),metal,'metal',[0,-29,0])
  add(cord,new T.BoxGeometry(11,10,2),dark,'metal',[0,-33,5])
  disk(cord,metal,0,-53,0,13,17)
  loop(cord,gold,0,-53,8,11,1.6)
  disk(cord,gold,0,-53,8,4.5,2)
 }
 for(const b of batches.values()){
  const g=own(new T.BufferGeometry())
  for(const [n,v] of [['position',b.xyz],['normal',b.nor],['color',b.rgb]])g.setAttribute(n,new T.Float32BufferAttribute(v,3))
  g.setIndex(b.idx);g.computeBoundingSphere()
  const m=own(new T.MeshStandardMaterial({vertexColors:true,metalness:b.mat==='metal'?.68:.02,roughness:b.mat==='metal'?.37:b.mat==='silk'?.68:.77}))
  const piece=new T.Mesh(g,m);piece.castShadow=piece.receiveShadow=true;b.parent.add(piece)
  if(b.parent===braid&&b.mat==='fiber')braid.fiber={g,rest:g.attributes.position.array.slice()}
 }
 if(pilot){
  const anchor=new T.Vector3(),inverse=new T.Matrix4()
  return (dt,time)=>{
   cord.rotation.z=.064*Math.sin(time*1.79)
   head.updateWorldMatrix(true,false)
   inverse.copy(chest.matrixWorld).invert()
   anchor.set(-.055,.046,-.038).applyMatrix4(head.matrixWorld).applyMatrix4(inverse)
   const {g,rest}=braid.fiber,v=g.attributes.position
   const dx=anchor.x*1000+55,dy=anchor.y*1000-254,dz=anchor.z*1000+38
   const swing=3.2*Math.sin(time*2.03)
   for(let j=0;j<v.count;j++){
    const k=j*3,h=rest[k+1],w=T.MathUtils.smoothstep(h,132,252)
    v.setXYZ(j,rest[k]+w*dx+swing*Math.max(0,(-h-23)/251),h+w*dy,rest[k+2]+w*dz)
   }
   v.needsUpdate=true
  }
 }
}
