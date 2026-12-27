/**
 * From V63 run node lane68_export.mjs /tmp/Lane68.
 * Adapted from arcade67.mjs. Only the opposing Pearl business is
 * selected from the batched arcade. --shell previews the bare shop.
 */
import {build} from 'esbuild'
import {fileURLToPath} from 'node:url'
import {spawnSync} from 'node:child_process'
import {resolve,dirname,join} from 'node:path'
import {mkdir,rm,writeFile} from 'node:fs/promises'

const here=dirname(fileURLToPath(import.meta.url))
if(!process.argv[2])throw Error('Supply the destination directory')
const shellOnly=process.argv.includes('--shell')
const dest=resolve(process.argv[2]),stage=join(dest,'Crossing')
await mkdir(stage,{recursive:true})

// A separate crossing mesh shares the bakery's pivot. Kerbs meet the
// existing southern pavement at +9 m. The road is 14 cm below both shops.
function street68(T){
 const root=new T.Group()
 root.position.x=27
 const H=Math.PI/2
 let index=6841092
 const rnd=()=>((index=Math.imul(1664525,index)+1013904223>>>0)/4294967296)
 const steel=0x3e535f,coal=0x0b171c,black=0x060d11,iron=0x22323b,worn=0x83604a,
       gold=0xdb993e,honey=0xffb94e,white=0xe7ede5,ice=0x59deea,red=0xff5623
 const box=new T.BoxGeometry(),rod=new T.CylinderGeometry(.5,.5,1,12),plate=new T.PlaneGeometry(),
       disk=new T.CylinderGeometry(.5,.5,1,32),bulb=new T.SphereGeometry(.5,10,7)
 const metal=new T.MeshStandardMaterial({metalness:.66,roughness:.249}),
       stone=new T.MeshStandardMaterial({roughness:.416,metalness:.074}),
       light=new T.MeshBasicMaterial(),
       water=new T.MeshStandardMaterial({roughness:.071,metalness:.45})
 function part(g,m,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  const o=new T.InstancedMesh(g,m,1)
  o.position.set(x,y,z);o.scale.set(w,h,d)
  if(rx?.isQuaternion)o.quaternion.copy(rx)
  else o.rotation.set(rx,ry,rz,'YXZ')
  o.setColorAt(0,new T.Color(c));root.add(o)
  return o
 }
 const trim=(...a)=>part(box,metal,...a),slab=(...a)=>part(box,stone,...a),
       lit=(...a)=>part(box,light,...a)
 const post=(c,x,y,z,d,h)=>part(rod,metal,c,x,y,z,d,h,d)
 function pipe(c,d,x,y,z,X,Y,Z){
  const axis=new T.Vector3(X-x,Y-y,Z-z)
  const h=axis.length(),rotation=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),axis.normalize())
  part(rod,metal,c,(X+x)/2,(Y+y)/2,(Z+z)/2,d,h,d,rotation)
 }
 function paint(w,h,fn){
  const canvas=document.createElement('canvas')
  canvas.width=w;canvas.height=h
  const ctx=canvas.getContext('2d')
  fn(ctx,w,h)
  const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace
  return t
 }
 // Generate aggregate, rutting, sealed cracks and scuffed paint together.
 // This map is shared across the whole road, with no repeating lane tiles.
 const north=-8.33,south=8.82,length=south-north
 const field=paint(1024,2048,(ctx,w,h)=>{
  const pixels=ctx.createImageData(w,h)
  for(let j=0;j<h;j++){
   const track=Math.abs(Math.sin(Math.PI*j/247))**6
   const stripe=3.6*Math.sin(j*.038)+1.8*Math.cos(j*.34)
   for(let i=0;i<w;i++){
    const k=(j*w+i)*4
    const n=28+stripe+rnd()*28+3*Math.cos(i*.054+j*.02)-8*track+(rnd()>.977?32:0)
    pixels.data[k]=n*.83;pixels.data[k+1]=n*.94;pixels.data[k+2]=n*1.08;pixels.data[k+3]=255
   }
  }
  ctx.putImageData(pixels,0,0)
  ctx.save();ctx.scale(w/10,h/length);ctx.translate(5,-north)
  function rect(col,x,z,d,f){ctx.fillStyle=col;ctx.fillRect(x-d*.5,z-f*.5,d,f)}
  for(let i=0;i<16;i++)rect('#c9c19c',-2.48,-7.232+i*.996,1.74,.412)
  for(const x of [-3.76,-1.206]){
   for(let j=0;j<14;j++)rect('#a19877',x,-7.231+j*1.153,.126,.463)
  }
  for(const z of [-7.902,8.454])for(let j=0;j<16;j++)rect('#df9c42',-4.731+j*.634,z,.489,.105)
  for(const z of [-3.94,4.154])for(const x of [-4.662,.264,3.596])rect('#a6a59a',x,z,x<0?.59:2.19,.089)
  for(const z of [-.081,.099])rect('#c08b4c',2,z,6.144,.071)
  for(const x of [-.602,3.463])for(const z of [-6.811,4.689]){
   rect('#cdcfbb',x,z,1.133,.068);rect('#cdcfbb',x,z+.456,.069,.976)
  }
  for(const z of [-2.31,2.11]){
   ctx.save();ctx.translate(1.847,z);if(z<0)ctx.rotate(Math.PI)
   ctx.beginPath();ctx.moveTo(-1.055,-.138);ctx.lineTo(.294,-.138)
   for(const [u,v] of [[.294,-.504],[1.156,0],[.294,.504],[.294,.138],[-1.055,.138]])ctx.lineTo(u,v)
   ctx.closePath();ctx.fillStyle='#b7b7a3';ctx.fill();ctx.restore()
  }
  ctx.fillStyle='#bcb79a';ctx.textAlign='center';ctx.font='bold .46px monospace'
  ctx.fillText('L O A D I N G     04',1.4,7.952,3.976)
  ctx.fillText('L A S T   L O C K',1.412,-7.184,3.887)
  for(let j=0;j<59;j++){
   let x=rnd()*10-5,z=north+length*rnd()
   ctx.strokeStyle=j%4?'#09131783':'#79888f6b';ctx.lineWidth=.003+rnd()*.014
   ctx.beginPath();ctx.moveTo(x,z)
   for(let i=0;i<12;i++)ctx.lineTo(x+=rnd()*.64-.19,z+=rnd()*.38-.218)
   ctx.stroke()
  }
  ctx.restore()
  for(let i=0;i<89046;i++){
   ctx.fillStyle=i%6?'#1928306f':'#9ca1a82d'
   ctx.fillRect(rnd()*w,rnd()*h,.7+rnd()**3*12,.5+rnd()**2*3.8)
  }
 })
 const asphalt=new T.MeshStandardMaterial({map:field,roughness:.205,metalness:.224})
 slab(0x12191f,0,-.085,.25,10,.197,17.5)
 part(plate,asphalt,0xffffff,0,.015,(north+south)/2,10,length,1,-H)
 // Broken puddle edges catch the window and traffic signals at low angles.
 for(let i=0;i<78;i++){
  const x=(rnd()-.5)*7.43,z=i<28?(i%2?7.81:-7.421)+rnd()*.522:(rnd()-.5)*13.31
  const width=.193+rnd()**1.8*.991,depth=.055+rnd()*.201
  const p=new T.Shape()
  for(let k=0;k<27;k++){
   const a=k*2*Math.PI/27,d=.6+.5*rnd()
   p[k?'lineTo':'moveTo'](Math.cos(a)*d,Math.sin(a)*d)
  }
  p.closePath()
  part(new T.ShapeGeometry(p),water,0x243641,x,.0159+i*.000019,z,width,depth,1,-H,rnd()*.23-.115)
 }
 for(const d of [-1,1]){
  const z=d<0?-8.415:8.91
  for(let i=0;i<10;i++){
   const x=i-4.5
   slab(i%3?0x566060:0x444f54,x,.018,z,.994,.254,.168)
   slab(i%3===2?worn:gold,x,.145,z+d*.048,.915,.011,.062)
   if(i%3===0){
    const Z=z-d*.359
    trim(coal,x,.019,Z,.751,.012,.364)
    for(let j=0;j<14;j++)trim(steel,x-.334+j*.051,.028,Z,.032,.014,.326)
    for(const k of [-1,1])trim(iron,x,.029,Z+k*.157,.749,.018,.019)
   }
  }
  // Inset crossing beacons.
  for(const x of [-3.486,-1.465]){
   trim(iron,x,.155,z,.141,.019,.16)
   lit(ice,x,.167,z,.098,.016,.067)
   for(let j=1;j<11;j++){
    const Z=z-d*(j*1.46-.65)
    if(d>0)continue
    trim(steel,x,.02,Z,.089,.009,.146)
    lit(honey,x,.027,Z,.054,.008,.064)
   }
  }
 }
 for(const [x,z] of [[1.541,-4.852],[3.48,3.071],[-4.422,1.963]]){
  part(disk,metal,iron,x,.02,z,.783,.01,.783)
  part(disk,metal,coal,x,.029,z,.684,.009,.684)
  for(let i=-6;i<=6;i++)trim(steel,x,.036,z+i*.047,Math.sqrt(.111-(i*.047)**2)*2,.009,.018)
  for(let i=0;i<10;i++){
   const a=i*Math.PI*.2
   post(worn,x+.361*Math.cos(a),.034,z+.361*Math.sin(a),.033,.021)
  }
 }
 // Northern pavement, tactile studs and engraved slab joints.
 slab(0x15222a,0,-.021,-10.5,10,.168,4)
 for(let j=0;j<5;j++)for(let i=0;i<10;i++){
  const x=-4.5+i,z=-8.899-j*.799
  slab([0x404c50,0x3b4749,0x435153,0x505756][(i+3*j)%4],x,.106,z,.991,.094,.791)
  if(j===0&&i>0&&i<4){
   slab(0x966339,x,.155,z,.967,.013,.593)
   for(let a=0;a<11;a++)for(let b=0;b<5;b++)post(gold,x-.421+a*.084,.164,z-.202+b*.095,.038,.012)
  }
 }
 for(let j=0;j<46;j++){
  trim(iron,-4.873+j*.216,.154,-10.891,.205,.01,.127)
  for(const d of [-1,1])trim(black,-4.873+j*.216,.161,-10.891+d*.033,.171,.004,.018)
 }
 const fare=paint(512,512,(ctx,w,h)=>{
  ctx.fillStyle='#071e2c';ctx.fillRect(0,0,w,h)
  ctx.strokeStyle='#f4b44c';ctx.lineWidth=6;ctx.strokeRect(14,14,w-28,h-28)
  ctx.fillStyle='#f8c777';ctx.textAlign='center';ctx.font='bold 68px sans-serif';ctx.fillText('PEARL',256,103)
  ctx.font='bold 25px monospace';ctx.fillText('NIGHT   /   LINE  08',256,152)
  ctx.fillStyle='#aefbf2';ctx.font='bold 29px monospace'
  for(const [i,s] of ['HAVEN MEDICAL','NORTH POST','LAST LOCK','QUAY TERMINAL'].entries()){
   const y=223+i*59
   ctx.textAlign='left';ctx.fillText(s,74,y);ctx.fillText('04:'+['13','17','26','42'][i],358,y)
   ctx.beginPath();ctx.arc(49,y-10,7,0,Math.PI*2);ctx.fill()
  }
  ctx.font='21px monospace';ctx.fillText('SERVICE RESUMES AT FOUR',77,468)
 })
 const screen=new T.MeshBasicMaterial({map:fare})
 trim(iron,3.53,.238,-10.04,.948,.171,.69)
 trim(steel,3.53,1.161,-10.04,.846,1.871,.541)
 trim(coal,3.53,1.533,-10.04,.781,.772,.608)
 part(plate,screen,0xffffff,3.53,1.533,-9.731,.703,.712,1)
 for(let i=0;i<7;i++)trim(iron,3.53,.414+i*.042,-9.758,.686,.026,.059,.26)
 trim(black,3.53,1.021,-9.746,.54,.143,.062)
 lit(ice,3.53,1.014,-9.707,.386,.018,.027)
 trim(gold,3.53,2.112,-10.04,.928,.062,.678)
 for(const d of [-1,1]){
  const x=4.53*d,z=-9.31
  post(coal,x,.388,z,.441,.455)
  post(steel,x,2.871,z,.163,5.207)
  for(const y of [.654,.791,1.044,1.819,3.723,4.356,5.238])post(worn,x,y,z,.217,.069)
  pipe(steel,.096,x,4.637,z,x,5.331,z+1.418)
  pipe(iron,.132,x,5.374,z,x,5.374,z+2.29)
  trim(iron,x,5.314,z+2.141,.516,.194,1.117)
  for(const p of [-1,1])lit(d<0?ice:honey,x+.112*p,5.211,z+2.141,.108,.034,.86)
  const u=x-.301*d
  pipe(steel,.056,x,3.309,z,u,3.309,z)
  trim(black,u,3.064,z,.327,.933,.373)
  for(const [j,c] of [red,honey,ice].entries()){
   const y=3.369-j*.288
   part(rod,metal,iron,u,y,z+.186,.25,.14,.25,H)
   part(bulb,j===(d<0?0:2)?light:metal,j===(d<0?0:2)?c:coal,u,y,z+.255,.211,.211,.045)
   trim(iron,u,y+.12,z+.242,.241,.018,.202)
  }
  trim(gold,x,1.533,z+.116,.217,.351,.169)
  part(rod,metal,black,x,1.537,z+.233,.134,.099,.134,H)
  lit(honey,x,1.537,z+.286,.071,.033,.014)
 }
 return root
}


function exportStage(T,makeShops64,makePearl68,street68){
 const origin=[27,.155,12.5]
 // Bake the game transform into metre coordinates with Blender Z up.
 const basis=new T.Matrix4().makeRotationX(Math.PI/2).multiply(new T.Matrix4().makeTranslation(...origin.map(n=>-n)))
 const rows=new Map(),mats={},images={},texIds=new Map(),materialIds=new Map(),stats={}
 const digits=n=>String(n).padStart(2,'0')
 const invariant=(ok,msg)=>{if(!ok)throw Error(msg)}
 const round=x=>Math.round(x*1e6)/1e6
 function image(texture){
  if(!texture)return null
  if(!texIds.has(texture)){
   const key='T_Pearl_'+digits(texIds.size+1)+'.png'
   let canvas=texture.image
   if(texture.isDataTexture){
    // Convert untagged linear masks into sRGB for a single loader path.
    const {data,width,height}=canvas,rgba=new Uint8ClampedArray(data)
    if(texture.colorSpace!==T.SRGBColorSpace){
     for(let i=0;i<rgba.length;i++)if(i%4!==3){
      const c=rgba[i]/255
      rgba[i]=255*(c<=.0031308?12.92*c:1.055*c**(1/2.4)-.055)
     }
    }
    canvas=document.createElement('canvas')
    canvas.width=width;canvas.height=height
    canvas.getContext('2d').putImageData(new ImageData(rgba,width,height),0,0)
   }
   invariant(canvas?.toDataURL&&canvas.width>1&&canvas.height>1,'Expected painted canvas for '+key)
   images[key]=canvas.toDataURL('image/png').split(',')[1]
   texIds.set(texture,key)
  }
  texture.updateMatrix()
  return texIds.get(texture)
 }
 function material(m){
  if(materialIds.has(m))return materialIds.get(m)
  const texture=image(m.map),opacity=m.opacity??1
  const light=!!(m.isMeshBasicMaterial||m.emissiveMap&&m.emissiveIntensity>0)
  const alpha=!!(texture&&(m.alphaTest>0||m.transparent))
  const family=opacity<1?'Glass':texture?(light?'Sign':'Print'):light?'Lamp':m.metalness>.4?'Metal':'Finish'
  const id='PC_'+family+'_'+digits(materialIds.size+1)
  materialIds.set(m,id)
  mats[id]={rough:round(m.roughness??.52),metal:round(m.metalness??0),clear:round(m.clearcoat??0),
   light,power:light?(texture?1.38:2.45):0,texture,opacity,double_sided:m.side===T.DoubleSide,
   alpha,vertex_color:true,colors_srgb:new Set()}
  return id
 }
 const xyz=new T.Vector3(),normal=new T.Vector3(),tint=new T.Color(),uv=new T.Vector2()
 const center=new T.Vector3(),inst=new T.Matrix4(),world=new T.Matrix4(),baked=new T.Matrix4(),normalMatrix=new T.Matrix3()
 const triV=[new T.Vector3(),new T.Vector3(),new T.Vector3()]
 function visit(root,section){
  root.updateMatrixWorld(true)
  root.traverseVisible(o=>{
   if(!o.isMesh)return
   const g=o.geometry,m=o.material,a=g.attributes,index=g.index
   invariant(!Array.isArray(m)&&a.position&&!o.isSkinnedMesh,'Unexpected source mesh '+o.name)
   if(!a.normal)g.computeVertexNormals()
   if(!g.boundingBox)g.computeBoundingBox()
   invariant(!m.map||a.uv,'Missing UV on '+o.name)
   const instances=o.isInstancedMesh?o.count:1
   for(let j=0;j<instances;j++){
    world.copy(o.matrixWorld)
    if(o.isInstancedMesh){o.getMatrixAt(j,inst);world.multiply(inst)}
    g.boundingBox.getCenter(center).applyMatrix4(world)
    // The row stores every shop in shared batches. Its lettering is the
    // only noninstanced geometry, with separate faces for each sign.
    const partial=section==='Arcade'&&!o.isInstancedMesh
    if(section==='Arcade'&&!partial&&(center.x<22||center.x>32))continue
    const id=material(m),info=mats[id]
    const group=section==='Arcade'?(partial?'Lettering':center.y>4.5?'Upper_storey':'Shopfront'):
     section
    const key=group+'_'+id
    if(!rows.has(key))rows.set(key,{name:key,mat:id,xyz:[],n:[],uv:[],clr:[],tri:[]})
    const r=rows.get(key),base=m.color.clone()
    if(o.instanceColor){o.getColorAt(j,tint);base.multiply(tint)}
    baked.multiplyMatrices(basis,world)
    normalMatrix.getNormalMatrix(baked)
    const reverse=(baked.determinant()<0)!==(m.side===T.BackSide)
    const ids=new Map()
    const vertex=i=>{
     if(ids.has(i))return ids.get(i)
     const n=r.xyz.length
     ids.set(i,n)
     xyz.fromBufferAttribute(a.position,i).applyMatrix4(baked)
     normal.fromBufferAttribute(a.normal,i).applyNormalMatrix(normalMatrix)
     if(m.side===T.BackSide)normal.negate()
     if(a.uv)uv.fromBufferAttribute(a.uv,i)
     else uv.set(0,0)
     if(m.map){uv.applyMatrix3(m.map.matrix);if(!m.map.flipY)uv.y=1-uv.y}
     tint.copy(base)
     if(m.vertexColors&&a.color)tint.multiply(new T.Color().fromBufferAttribute(a.color,i))
     // Preserve the hue of overbright lamps in 8-bit FBX vertex paint.
     tint.multiplyScalar(1/Math.max(1,tint.r,tint.g,tint.b))
     info.colors_srgb.add('#'+tint.getHexString())
     r.xyz.push(xyz.toArray().map(round));r.n.push(normal.toArray().map(round))
     r.uv.push(uv.toArray().map(round));r.clr.push(tint.toArray().map(round))
     return n
    }
    const get=i=>index?index.getX(i):i
    const end=Math.min(index?.count??a.position.count,g.drawRange.start+g.drawRange.count)
    for(let t=g.drawRange.start;t<end;t+=3){
     const i=get(t),k=get(t+1),l=get(t+2)
     const p=triV[0].fromBufferAttribute(a.position,i).applyMatrix4(world)
     const q=triV[1].fromBufferAttribute(a.position,k).applyMatrix4(world)
     const s=triV[2].fromBufferAttribute(a.position,l).applyMatrix4(world)
     if(partial&&(Math.min(p.x,q.x,s.x)<22||Math.max(p.x,q.x,s.x)>32))continue
     if(q.sub(p).cross(s.sub(p)).lengthSq()<1e-20)continue
     r.tri.push(vertex(i),vertex(reverse?l:k),vertex(reverse?k:l))
    }
    if(ids.size)stats[group]=(stats[group]??0)+1
   }
  })
 }

 const shell=makeShops64({seed:0,upper:true})
 shell.root.position.set(0,.138,-12.5)
 shell.update(7.2,0)
 visit(shell.root,'Arcade')
 if(makePearl68){
  const pearl=makePearl68()
  pearl.update(1.47,{})
  visit(pearl.root,'Pearl')
  invariant(stats.Pearl>0,'Missing laundry interior')
 }
 visit(street68(T),'Crossing')
 const pieces=[...rows.values()].filter(r=>r.tri.length>0)
 for(const [id,s] of Object.entries(mats)){
  s.colors_srgb=[...s.colors_srgb].sort()
  invariant(s.colors_srgb.length,'Empty material '+id)
 }
 const text=pieces.find(r=>r.name.startsWith('Lettering'))
 invariant(text?.tri.length>=30&&mats[text.mat].texture,'Missing arcade signs')
 invariant(stats.Shopfront>100&&stats.Upper_storey>30&&stats.Crossing>650,'Incomplete crossing '+JSON.stringify(stats))
 return {origin,mats,rows:pieces,stats,images,three:T.REVISION}
}

const entry=[
 "import * as T from 'three'",
 "import {makeShops64} from './shops64.mjs'",
 shellOnly?"const makePearl68=null":"import {makePearl68} from './pearl68.mjs'",
 'window.exportStage=()=>('+exportStage.toString()+')(T,makeShops64,makePearl68,('+street68.toString()+'))'
].join('\n')
const bundle=await build({stdin:{contents:entry,resolveDir:here},bundle:true,write:false,minify:true,platform:'browser'})
const script=join(dest,'captureLane68.js')
await writeFile(script,bundle.outputFiles[0].contents)
const run=spawnSync(process.env.PYTHON||'python', ['-c',String.raw`
import json,sys,os,base64
from pathlib import Path
from playwright.sync_api import sync_playwright
target=Path(sys.argv[1])
with sync_playwright() as pw:
    chrome=os.environ.get("CHROME_BIN")
    if not chrome and Path('/tmp/chromium').is_file():
        chrome='/tmp/chromium'
    browser=pw.chromium.launch(executable_path=chrome,headless=True,args=['--disable-dev-shm-usage'])
    page=browser.new_page()
    page.route("**/*", lambda route: route.abort())
    page.add_script_tag(path=Path(sys.argv[2]))
    data=json.loads(page.evaluate('JSON.stringify(window.exportStage())'))
    data['chromium']=browser.version
    browser.close()
for key,img in data.pop("images").items():
    (target/key).write_bytes(base64.b64decode(img))
(target.parent/(target.name+'.json')).write_text(json.dumps(data,separators=(',',':'),allow_nan=False))
print("Captured stage",data['stats'],"with",len(data["mats"]),"materials")
`,stage,script],{stdio:'inherit'})
await rm(script,{force:true})
if(run.error)throw run.error
if(run.status!==0)process.exit(run.status??1)
