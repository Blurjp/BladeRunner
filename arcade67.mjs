/**
 * Run node arcade67.mjs <build-directory> [--inez | --june] from the game source.
 * Chromium paints the exact canvas labels used by the game. No WebGL renderer,
 * remote page, network service or prior save is involved in the conversion.
 */
import {build} from 'esbuild'
import {fileURLToPath} from 'node:url'
import {spawnSync} from 'node:child_process'
import {resolve,dirname,join} from 'node:path'
import {mkdir,rm,writeFile} from 'node:fs/promises'

const here=dirname(fileURLToPath(import.meta.url))
if(!process.argv[2])throw Error('Specify an output directory, e.g. node arcade67.mjs /tmp/Arcade67')
const inez=process.argv.includes('--inez'),june=process.argv.includes('--june')
if(inez&&june)throw Error('Choose one character per export')
const actor=inez?{name:'Inez Ward',id:6,group:'Inez',prefix:'IW_',maps:5,slots:7}:
 june?{name:'June Blake',id:7,group:'June',prefix:'JB_',maps:3,slots:5}:null
const dest=resolve(process.argv[2]),stage=join(dest,actor?.group??'Stage')
await mkdir(stage,{recursive:true})

function exportStage(T,makeShops64,makeBakehouse67,makeActors65,actor){
 const origin=actor?[0,0,0]:[27,.155,12.5]
 // Bake the game transform into metre coordinates with Blender Z up.
 const basis=new T.Matrix4().makeRotationX(Math.PI/2).multiply(new T.Matrix4().makeTranslation(...origin.map(n=>-n)))
 const rows=new Map(),mats={},images={},texIds=new Map(),materialIds=new Map(),stats={}
 const digits=n=>String(n).padStart(2,'0')
 const invariant=(ok,msg)=>{if(!ok)throw Error(msg)}
 const round=x=>Math.round(x*1e6)/1e6
 function image(texture){
  if(!texture)return null
  if(!texIds.has(texture)){
   const key=('T_'+(actor?.group??'Gannet')+'_')+digits(texIds.size+1)+'.png'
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
  const actorFamily=m.bumpMap?'Coils':m.emissiveMap?'Iris':m.metalness>.4?'Brass':!m.map?'Skin':
   m.side===T.DoubleSide?'Apron':m.map.image.width===96?'Tweed':'Face'
  const id=(actor?actor.prefix+actorFamily:'GA_'+family)+'_'+digits(materialIds.size+1)
  materialIds.set(m,id)
  mats[id]={rough:round(m.roughness??.52),metal:round(m.metalness??0),clear:round(m.clearcoat??0),
   light,power:light?(actor?m.emissiveIntensity:texture?1.38:2.45):0,texture,opacity,double_sided:m.side===T.DoubleSide,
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
     o.parent.name==='Gannet / meal token 13'?'Token13':section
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
 if(actor){
  const cast=makeActors65()
  cast.update(1.47,actor.id,false)
  invariant(cast.root.children[0].name===actor.name,'Wrong character profile')
  visit(cast.root,actor.group)
 }else{
  const shell=makeShops64({seed:1,upper:true,bakery:true})
  shell.root.position.set(0,.138,12.5)
  shell.root.rotation.y=Math.PI
  shell.update(7.2,0)
  const bakery=makeBakehouse67()
  bakery.update(1.47,0,{})
  visit(shell.root,'Arcade')
  visit(bakery.root,'Bakehouse')
  // A narrow freestanding pavement for the studio asset. Drain covers and
  // inset stone slabs stop at the shop line so copies can sit side by side.
  const street=new T.Group(),box=new T.BoxGeometry(),stone=new T.MeshStandardMaterial({roughness:.28,metalness:.11}),
   iron=new T.MeshStandardMaterial({roughness:.225,metalness:.72})
  street.position.set(...origin)
  function paving(mat,c,x,z,width,depth,top=0,h=.09){
   const m=new T.InstancedMesh(box,mat,1)
   m.setColorAt(0,new T.Color(c));m.scale.set(width,h,depth);m.position.set(x,top-h/2,z)
   street.add(m)
  }
  paving(stone,0x182126,0,-1.75,10,3.5,-.075,.1)
  const grey=[0x3b4749,0x434e51,0x4a5353,0x404c50]
  for(let i=0;i<10;i++)for(let j=0;j<4;j++)
   paving(stone,grey[(i*7+j*5+i*j)%4],i-4.5,-.39-.78*j,.991,.77,-.002)
  for(let i=0;i<10;i++){
   const x=i-4.5
   paving(stone,0x566265,x,-3.393,.995,.208,-.012)
   if(i%3!==1)paving(stone,0xc1904b,x,-3.44,.875,.042,-.009,.005)
   paving(iron,0x101819,x,-3.205,.994,.16,-.052,.034)
   for(let n=0;n<14;n++)paving(iron,0x334448,x-.46+n*.071,-3.205,.039,.16,-.011,.041)
  }
  visit(street,'Pavement')
 }
 const pieces=[...rows.values()].filter(r=>r.tri.length>0)
 for(const [id,s] of Object.entries(mats)){
  s.colors_srgb=[...s.colors_srgb].sort()
  invariant(s.colors_srgb.length,'Empty material '+id)
 }
 if(actor){
  invariant(stats[actor.group]>=25&&texIds.size===actor.maps&&materialIds.size===actor.slots,'Incomplete character')
 }else{
  const text=pieces.find(r=>r.name.startsWith('Lettering'))
  invariant(text?.tri.length===30&&mats[text.mat].texture,'Expected 5 complete arcade signs')
  invariant(stats.Shopfront>100&&stats.Upper_storey>30&&stats.Bakehouse>0&&stats.Token13===2,'Incomplete stage')
 }
 return {origin,mats,rows:pieces,stats,images,three:T.REVISION}
}

const entry=[
 "import * as T from 'three'",
 "import {makeShops64} from './shops64.mjs'",
 "import {makeBakehouse67} from './bakehouse67.mjs'",
 "import {makeActors65} from './actors65.mjs'",
 'window.exportStage=()=>('+exportStage.toString()+')(T,makeShops64,makeBakehouse67,makeActors65,'+JSON.stringify(actor)+')'
].join('\n')
const bundle=await build({stdin:{contents:entry,resolveDir:here},bundle:true,write:false,minify:true,platform:'browser'})
const script=join(dest,'capture'+(actor?.group??'Stage')+'67.js')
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
