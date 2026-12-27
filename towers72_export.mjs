/**
 * npm install --no-save @napi-rs/canvas
 * node towers72_export.mjs /tmp/Deck72 [Rooms | Cabin | Gate]
 * blender -b -t 4 --python-exit-code 1 -P towers72_blender.py -- /tmp/Deck72 [--preview]
 * Outputs one intermediate JSON per model outside the delivery folders.
 * With no group specified both commands process all three assets. The
 * native scene places the span, lift cars, sliding leaves and collision.
 */
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {mkdir,writeFile} from 'node:fs/promises'
import {makeTowers65} from './towers65.mjs'
import {floors65} from './lifts65.mjs'

const {createCanvas}=createRequire(import.meta.url)('@napi-rs/canvas')
globalThis.document??={createElement:n=>n==='canvas'?createCanvas(1,1):undefined}
const origin=[17,floors65[0],0],sides=[-1,1]
const charcoal=0x101b22,iron=0x293b43,smoke=0x43535b,silver=0x92a09e,cream=0xe5d3ac,
      oak=0x875137,brass=0xc28a4f,amber=0xffb869,ice=0x82e1ef
const named=(title,material)=>Object.assign(material,{name:title})
const shell=named('Masonry',new T.MeshStandardMaterial({roughness:.73,metalness:.05}))
const trim=named('Brushed',new T.MeshStandardMaterial({roughness:.34,metalness:.69}))
const lamp=named('Opal',new T.MeshBasicMaterial())
const pane=named('RainGlass',new T.MeshStandardMaterial({
 roughness:.21,metalness:.09,transparent:true,opacity:.18,side:T.DoubleSide
}))
let seed=7215
const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
const texture=canvas=>Object.assign(new T.CanvasTexture(canvas),{colorSpace:T.SRGBColorSpace})

// 4:1 enamel plates with a gutter around each cell to keep distant mips clean.
function directory(){
 const atlas=createCanvas(2048,2048),c=atlas.getContext('2d')
 for(let i=0;i<16;i++){
  const north=i<8,role=i%8
  const cream='#f4e9cf',dark=north?'#152830':'#1e2221',accent=north?'#ffb154':'#77e4dc'
  c.save()
  c.translate(i%2*1024,(i>>1)*256)
  c.fillStyle=dark;c.fillRect(0,0,1024,256)
  const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
  const print=(text,x,y,size,max,col=cream,face='sans-serif')=>{
   c.textBaseline='middle';c.fillStyle=col;c.font='bold '+size+'px '+face
   c.fillText(text,x,y,max)
  }
  if(role===0){
   rect(32,29,198,198,accent)
   c.lineWidth=13;c.strokeStyle=dark;c.lineJoin='round'
   if(north){
    c.strokeRect(70,81,122,94)
    c.beginPath();c.moveTo(69,86);c.lineTo(131,136);c.lineTo(193,86);c.stroke()
   }else{
    for(const j of [-1,0,1]){
     c.beginPath();c.moveTo(64,127+j*35)
     c.bezierCurveTo(102,76+j*35,154,178+j*35,198,127+j*35)
     c.stroke()
    }
   }
   print(north?'NORTH POST':'SALT MARKET',269,109,121,706)
   print(north?'PARCEL OFFICE    /    NIGHT SERVICE':'FRESH PRODUCE    /    LOWER QUAY',273,193,32,697,accent,'monospace')
  }else if(role===1){
   const names=north?['NIGHT MAIL','THE EXCHANGE','BEACON RADIO']:['FLAT 09','HEARING ROOM','SALT TERRACE']
   rect(29,26,213,204,accent)
   print('LIFT',55,95,72,160,dark)
   print('00',101,172,57,114,dark,'monospace')
   for(const [j,name] of names.entries()){
    const y=191-j*64
    rect(281,y-31,687,2,'#65706c')
    print('0'+(j+1),288,y,47,94,accent,'monospace')
    print(name,388,y,43,404)
    if(j===1)print('EAST SPAN',802,y,27,185,accent,'monospace')
   }
  }else{
   const [title,sub]=[
    [north?'COLLECTION':'NIGHT STALLS',north?'CLOSED   /   USE LOCKERS':'CLOSED   /   OPENS AT 04:00'],
    [north?'DEAD LETTERS':'MARKET HALL',north?'UNCLAIMED AFTER 30 DAYS':'QUAY COOPERATIVE'],
    [north?'LAST PICKUP   02:10':'FIRST BOAT   03:30',north?'EXPRESS   /   RIVER ROUTE':'CARGO   /   PIER 6'],
    [north?'LOCKERS   A1 - D6':'PRICES PER KILO',north?'SCAN YOUR PARCEL SLIP':'CITRUS   /   4.80'],
    ['STREET EXIT','GROUND   /   00'],
    ['PASSENGER LIFT','EAST SPAN   /   LEVEL 02']
   ][role-2]
   rect(33,34,14,188,accent)
   print(title,75,103,92,900,cream)
   print(sub,81,191,38,863,accent,'monospace')
  }
  for(let j=0;j<5600;j++)rect(random()*1024,random()*253,random()*5,.9,j%2?'#bbe0e61a':'#120c0b22')
  c.restore()
 }
 return named('Directory',new T.MeshBasicMaterial({map:texture(atlas)}))
}

// A worn terrazzo pavement, laid in half-metre tiles. The finite UVs
// keep this portable to the importer's clamp sampler.
function paving(){
 const canvas=createCanvas(2048,1024),c=canvas.getContext('2d')
 c.fillStyle='#2a3437';c.fillRect(0,0,2048,1024)
 for(let x=0;x<24;x++)for(let y=0;y<12;y++){
  const v=Math.floor(100+random()*15)
  c.fillStyle='rgb('+v+','+(v+8)+','+(v+7)+')'
  c.fillRect(x*2048/24+1,y*1024/12+1,2048/24-1.3,1024/12-1.3)
 }
 for(let j=0;j<112000;j++){
  c.fillStyle=j%3?'#09142135':'#eaf6da4a'
  c.fillRect(random()*2048,random()*1024,random()*3,.6+random()*1.5)
 }
 return named('Terrazzo',new T.MeshStandardMaterial({map:texture(canvas),roughness:.31,metalness:.14}))
}

const cube=new T.BoxGeometry(),quad=new T.PlaneGeometry(),barrel=new T.CylinderGeometry(.5,.5,1,16),
      orange=new T.SphereGeometry(.5,8,6),round=new RoundedBoxGeometry(1,1,1,1,.075)
const labels=directory(),stone=paving()

function lobby(side){
 const north=side===1,root=new T.Group()
 root.name=north?'North Post':'Salt Market'
 root.position.set(origin[0],origin[1],0)
 const paint=north?0x8f3e27:0x175754,border=north?0x502b22:0x0b353d,light=north?amber:ice
 const bins=new Map(),temp=new T.Object3D()
 function place(g,m,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  const key=m.id+'/'+g.id
  if(!bins.has(key))bins.set(key,{g,m,items:[]})
  temp.position.set(x,y,z*side);temp.rotation.set(rx*side,ry*side,rz,'YXZ');temp.scale.set(w,h,d)
  temp.updateMatrix()
  bins.get(key).items.push([temp.matrix.clone(),new T.Color(c)])
 }
 const b=(...a)=>place(cube,shell,...a),metal=(...a)=>place(cube,trim,...a),lit=(...a)=>place(cube,lamp,...a)
 const pipe=(c,x,y,z,r,h)=>place(barrel,trim,c,x,y,z,r,h,r)
 const soft=(...a)=>place(round,shell,...a)
 const glass=(x,y,z,w,h)=>place(quad,pane,0xa6deec,x,y,z,w,h,1)
 function plate(k,x,y,z,w,back=false){
  const i=k+(north?0:8),g=quad.clone(),uv=g.attributes.uv
  for(let j=0;j<4;j++){
   uv.setXY(j,((i%2)+.011+uv.getX(j)*.978)/2,1-((i>>1)+.965-uv.getY(j)*.93)/8)
  }
  place(g,labels,0xffffff,x,y,z,w,w*.25,1,0,north!==back?Math.PI:0)
 }
 // The street slab stops exactly at the lift. The well is open through
 // all floors, with no bridge deck or proxy collision box in this export.
 place(cube,stone,0xffffff,0,-.125,15.4,12.5,.25,6.2)
 b(iron,0,11.185,21.65,3.28,22.63,.16)
 b(border,0,5.815,18.42,1.88,6.07,.16)
 for(const s of sides){
  b(iron,s*1.535,11.185,20.035,.21,22.63,3.07)
  b(charcoal,s*3.925,4.3,20.07,4.57,9.09,3.13)
  b(border,s*3.595,4.425,18.42,5.31,8.85,.16)
  b(iron,s*6.17,4.425,15.4,.16,8.85,6.2)
  metal(smoke,s*6.345,4.425,12.505,.19,8.85,.402)
  metal(brass,s*6.333,4.425,12.293,.047,8.85,.027)
  metal(charcoal,s*6.346,4.425,15.59,.187,8.85,5.799)
  for(const z of [12.42,15.15,18.12]){
   metal(smoke,s*6.07,4.41,z,.27,8.82,.29)
   metal(brass,s*5.91,4.47,z,.06,8.71,.072)
  }
  // Two-storey lantern window. Closely spaced balcony fins keep the
  // lower doorway legible from both sides of the approach.
  for(let j=0;j<4;j++){
   const x=s*(1.68+1.46*j)
   metal(charcoal,x,4.39,12.44,.206,8.79,.27)
   metal(silver,x,4.36,12.29,.045,8.75,.037)
   if(j===0)lit(light,x,1.87,12.262,.041,3.34,.026)
   if(j<3){
    glass(x+s*.73,2.19,12.42,1.34,3.22)
    metal(smoke,x+s*.73,2.84,12.399,1.41,.09,.077)
   }
  }
  b(paint,s*3.87,.27,12.43,4.62,.54,.26)
  metal(brass,s*3.87,.564,12.42,4.62,.044,.344)
  metal(silver,s*3.87,.19,12.294,4.62,.031,.032)
  // Shop windows are set back from the public passage behind the grilles.
  b(paint,s*1.65,.516,15.46,.238,1.032,5.85)
  metal(charcoal,s*1.65,1.044,15.46,.296,.057,5.83)
  metal(brass,s*1.65,1.073,15.46,.225,.019,5.77)
  for(let j=0;j<=12;j++){
   const z=12.6+j*.468
   if(j%4===0)metal(smoke,s*1.656,2.47,z,.125,2.82,.091)
   else pipe(brass,s*1.656,2.47,z,.021,2.82)
   metal(border,s*1.526,.523,z,.024,.94,.033)
  }
  metal(brass,s*1.518,.191,15.46,.02,.037,5.78)
  lit(light,s*1.514,.904,15.46,.017,.023,5.78)
  for(const y of [3.78,4.08,7.89,8.49]){
   metal(charcoal,s*3.83,y,15.45,4.61,.135,5.93)
   lit(cream,s*1.55,y-.011,15.45,.031,.045,5.93)
  }
  metal(brass,s*1.213,.002,15.265,.033,.004,5.93)
  metal(charcoal,s*1.164,.002,15.265,.034,.004,5.93)
 }
 // Cantilever over the rain line. The struts terminate on the facade,
 // leaving the entire pavement at street level clear.
 metal(iron,0,3.956,11.496,12.52,.207,2.259)
 metal(charcoal,0,3.941,10.356,12.54,.303,.125)
 lit(light,0,3.931,10.28,12.44,.054,.028)
 metal(brass,0,3.802,10.288,12.43,.025,.04)
 for(let i=-4;i<=4;i++){
  const x=i*1.49
  metal(smoke,x,3.78,11.421,.104,.184,2.033)
  if(i!==0){
   metal(silver,x,4.826,11.443,.068,.068,2.29,-.688)
   metal(brass,x,4.08,10.56,.167,.144,.19)
  }
 }
 for(let j=0;j<8;j++)lit(j===0||j===7?light:cream,0,3.828,10.6+j*.214,11.84,.035,.035)
 glass(0,6.267,12.43,12.1,4.42)
 for(let j=-11;j<=11;j++){
  const x=j*.538
  metal(smoke,x,6.296,12.277,.077,4.494,.31)
  if(j%3===0)lit(light,x,6.353,12.11,.032,4.173,.032)
  metal(brass,x,6.193,18.31,.054,4.86,.041)
 }
 for(const y of [4.186,7.959,8.672])metal(iron,0,y,12.44,12.51,.196,.338)
 metal(iron,0,6.166,11.986,7.892,2.186,.226)
 metal(brass,0,6.166,11.863,7.791,2.059,.038)
 plate(0,0,6.166,11.83,7.711)
 metal(charcoal,0,3.291,18.196,3.573,.959,.19)
 plate(1,0,3.291,18.09,3.501)
 metal(charcoal,0,3.413,12.464,2.763,.748,.15)
 plate(7,0,3.413,12.372,2.69)
 plate(6,0,3.413,12.552,2.69,true)
 // Light wells mark each step from the rain into the concourse.
 for(let j=0;j<4;j++){
  const z=13.35+j*1.31
  metal(iron,0,4.111,z,3.359,.071,.126)
  lit(cream,0,4.054,z,2.931,.046,.096)
 }
 for(let j=-7;j<=7;j++)metal(charcoal,j*.12,.003,12.715,.055,.006,.582)
 for(const s of sides){
  const x=3.78*s
  // Roll shutters and enamel signs over each closed shop.
  metal(charcoal,x,3.25,13.37,3.65,.978,.156)
  plate(s>0?2:3,x,3.25,13.281,3.58)
  metal(charcoal,x,2.366,18.227,3.55,.927,.105)
  plate(s>0?4:5,x,2.366,18.164,3.48)
  for(let j=0;j<8;j++)metal(smoke,x,3.722+.044*j,13.235,3.628,.017,.018)
  metal(charcoal,x,2.857,14.522,3.547,.125,.212)
  lit(cream,x,2.783,14.521,3.24,.037,.179)
  for(const k of sides)pipe(brass,x+1.487*k,3.287,14.52,.034,.86)
  if(north){
   // A key left in one open drawer, labelled envelopes in the night rack.
   b(iron,x,1.023,15.99,3.41,1.975,.678)
   for(let j=0;j<6;j++)for(let i=0;i<4;i++){
    const X=x+(.548*j-1.37),y=.38+i*.442,open=s>0&&i===2&&j===3
    const z=open?15.377:15.655
    soft((i+j)%3?paint:border,X,y,z,.527,.415,open?.544:.052)
    metal(brass,X,y+.08,open?15.082:15.614,.298,.039,.042)
    b(cream,X,y-.059,open?15.09:15.624,.179,.092,.031)
    if(open){
     pipe(brass,X+.135,y-.089,15.061,.024,.27)
     metal(silver,X+.135,y-.109,15.061,.052,.073,.042)
    }
   }
   b(oak,x,.517,13.602,3.37,1.002,.7)
   metal(brass,x,1.037,13.602,3.447,.08,.769)
   for(let i=0;i<5;i++){
    const X=x+1.271-.616*i
    for(let j=0;j<=i%3;j++){
     const y=1.201+.253*j
     soft((i+j)%2?0xb17b49:0x925e34,X,y,13.608,.556,.241,.446)
     b(cream,X+.057,y,13.609,.058,.244,.452)
     b(0xe6d7b8,X-.146,y+.025,13.38,.182,.103,.012)
     b(iron,X-.142,y+.045,13.37,.13,.012,.011)
    }
   }
  }else{
   for(let j=0;j<4;j++){
    const y=.337+.467*j
    b(oak,x,y,15.788,3.474,.059,.496)
    for(let i=0;i<12;i++){
     const X=x-1.52+.278*i
     const color=[0x913622,0xa8874f,0x617345][(j+(i>>2))%3]
     place(barrel,shell,color,X,y+.197,15.78,.184,.327,.184)
     pipe(brass,X,y+.366,15.78,.193,.026)
     place(barrel,shell,cream,X,y+.174,15.78,.186,.134,.186)
    }
   }
   for(const k of sides)b(border,x+1.713*k,1.046,15.788,.077,2.092,.541)
   for(let i=0;i<3;i++){
    const X=x+(i-1)*1.102
    b(oak,X,.488,13.657,1.02,.964,.872)
    for(let j=0;j<4;j++)b(brass,X,.289+.222*j,13.212,1.05,.049,.04)
    for(const k of sides)b(border,X+.457*k,.541,13.218,.105,1.082,.076)
    for(let j=0;j<20;j++){
     const Y=1.032+random()*.066
     place(orange,shell,[0xe6952f,0xad4222,0x9ea63b][i],X+(j%5-2)*.192,Y,
      13.641+((j>>2)-1.5)*.189,.186,.18,.183)
    }
   }
  }
 }
 for(const {g,m,items} of bins.values()){
  const o=new T.InstancedMesh(g,m,items.length)
  items.forEach(([matrix,color],index)=>{o.setMatrixAt(index,matrix);o.setColorAt(index,color)})
  root.add(o)
 }
 return root
}

const models={Rooms:['SM_Tower_Rooms','TR'],Cabin:['SM_Cabin72','TC'],Gate:['SM_Gate72','TG']}
function capture(source,label){
 const [model,prefix]=models[label],rooms=label==='Rooms'
 const pivot=rooms?origin:[0,0,0]
 // Bake the game transform into metre coordinates with Blender Z up.
 const basis=new T.Matrix4().makeRotationX(Math.PI/2).multiply(new T.Matrix4().makeTranslation(...pivot.map(n=>-n)))
 const rows=new Map(),mats={},images={},texIds=new Map(),materialIds=new Map(),stats={}
 const digits=n=>String(n).padStart(2,'0')
 const invariant=(ok,msg)=>{if(!ok)throw Error(msg)}
 const round=x=>Math.round(x*1e6)/1e6
 function image(texture){
  if(!texture)return null
  if(!texIds.has(texture)){
   const key='T_'+label+'_'+digits(texIds.size+1)+'.png'
   let canvas=texture.image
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
  const clean=(m.name||'').replace(/[^a-zA-Z0-9]+/g,'_').replace(/^_|_$/g,'').slice(0,22)
  const id=prefix+'_'+(clean||family)+'_'+digits(materialIds.size+1)
  materialIds.set(m,id)
  invariant(!m.map||m.map.wrapS===m.map.wrapT,'Mixed UV wrapping on '+id)
  invariant(!m.normalMap&&!m.isShaderMaterial&&!m.roughnessMap,'Unexpected shader for '+id)
  invariant(!m.bumpMap||m.bumpMap===m.map,'Independent height map on '+id)
  invariant(!m.emissiveMap||m.emissiveMap===m.map,'Independent emission map on '+id)
  mats[id]={rough:round(m.roughness??.52),metal:round(m.metalness??0),clear:round(m.clearcoat??0),
   light,power:light?(m.isMeshBasicMaterial?texture?1.38:2.45:m.emissiveIntensity):0,
   texture,repeat:!!(m.map&&m.map.wrapS===T.RepeatWrapping),opacity,double_sided:m.side===T.DoubleSide,bump:m.bumpMap?m.bumpScale:0,
   alpha,vertex_color:true,colors_srgb:new Set()}
  return id
 }
 // Keep components editable in the blend. Share the material even when
 // the same finish appears on different objects and in different groups.
 function sectionOf(o,z){
  if(!rooms)return label
  if(o.parent===source.root)return Math.abs(z)>0?(z>0?'North':'South')+'_Upper':'Upper_Print'
  return o.parent.name.replace(' ','_')+'_Hall'
 }
 const xyz=new T.Vector3(),normal=new T.Vector3(),tint=new T.Color(),uv=new T.Vector2()
 const inst=new T.Matrix4(),world=new T.Matrix4(),baked=new T.Matrix4(),normalMatrix=new T.Matrix3()
 const triV=[new T.Vector3(),new T.Vector3(),new T.Vector3()]
 function visit(root){
  root.updateMatrixWorld(true)
  root.traverseVisible(o=>{
   if(!o.isMesh)return
   const g=o.geometry,m=o.material,a=g.attributes,index=g.index
   invariant(!Array.isArray(m)&&a.position&&!o.isSkinnedMesh,'Unexpected source mesh '+o.name)
   if(!a.normal)g.computeVertexNormals()
   // Omit transparent fake shadow stamps. Native objects cast shadows.
   if(m.map?.isDataTexture)return
   invariant(!m.map||a.uv,'Missing UV on '+o.name)
   const instances=o.isInstancedMesh?o.count:1
   for(let j=0;j<instances;j++){
    world.copy(o.matrixWorld)
    if(o.isInstancedMesh){o.getMatrixAt(j,inst);world.multiply(inst)}
    // The original East Span is a separate UE asset. Its outermost
    // posts are at 11.910 m, and the first tower ribs are at 12.081 m.
    if(rooms&&root===source.root&&o.isInstancedMesh&&Math.abs(world.elements[14])<12)continue
    if(Math.abs(world.determinant())<1e-13)continue // hidden conditional props
    // V65 adds nine pigeonhole cells between only nine uprights.
    // Drop the extra right-hand cell and its letters from the car mouth.
    const [x,y,z]=world.elements.slice(12,15)
    if(rooms&&root===source.root&&Math.abs(x-15.919)<.001&&y>9.79&&y<12.43&&z>18.06&&z<18.21)continue
    const section=sectionOf(o,z)
    const id=material(m),info=mats[id]
    const key=section+'_'+id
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
     if(info.colors_srgb.size<32)info.colors_srgb.add('#'+tint.getHexString())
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
     // Upper signs share one non-instanced mesh across both towers
     // and the span, so cull only the signs that belong to the latter.
     if(rooms&&root===source.root&&!o.isInstancedMesh&&Math.abs(p.z+q.z+s.z)<3*12)continue
     if(q.sub(p).cross(s.sub(p)).lengthSq()<1e-20)continue
     r.tri.push(vertex(i),vertex(reverse?l:k),vertex(reverse?k:l))
    }
    if(ids.size)stats[section]=(stats[section]??0)+1
   }
  })
 }



 visit(source.root)
 if(rooms)for(const side of sides)visit(lobby(side))
 const pieces=[...rows.values()].filter(r=>r.tri.length)
 invariant(!!pieces.length,'Empty source '+label)
 for(const [id,m] of Object.entries(mats)){
  if(!pieces.some(r=>r.mat===id)){delete mats[id];continue}
  m.colors_srgb=[...m.colors_srgb].sort()
 }

 const cm=n=>Math.round(n*1000)/10
 const meta=rooms?{
  floors_cm:floors65.map(y=>cm(y-origin[1])),
  // [left, right, min UE Y, max UE Y] relative to this FBX. Exclude the
  // original bridge rails since they belong to the separate span.
  solids_cm:source.solids.map(boxes=>boxes.filter(([, ,a,b])=>a*b>0)
   .map(([a,b,c,d])=>[a-origin[0],b-origin[0],c,d].map(cm))),
  contacts_cm:source.contacts.map(({key,x,z,actor,inspect,floor})=>({
   key,floor,stand:[x-origin[0],z].map(cm),actor:[actor[0]-origin[0],actor[1]].map(cm),
   inspect:[inspect[0]-origin[0],inspect[1]].map(cm)
  })),
  lobby_clear_cm:[-150,150,1230,1834],landing_opening_cm:[188,278],
  shaft_clear_cm:[-143,143,1850,2157]
 }:(label==='Cabin'?{opening_cm:[188,278],entry_ue_cm:[0,-150,0]}:{slide_cm:94})
 if(rooms)invariant(meta.contacts_cm.length===6,'Unexpected tower room count')
 return {model,label,origin:pivot,mats,rows:pieces,stats,meta,images,three:T.REVISION,node:process.versions.node}
}

if(!process.argv[2])throw Error('Provide a build directory')
// Twin-bank cars are instanced by UE with a half-turn for the south well.
// The plate intentionally names both banks and has no painted current floor.
function cabPlate(){
 const canvas=createCanvas(1024,1024),c=canvas.getContext('2d')
 const fill=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 const text=(words,x,y,size,width,color,face='sans-serif')=>{
  c.fillStyle=color;c.textBaseline='middle';c.font='bold '+size+'px '+face
  c.fillText(words,x,y,width)
 }
 const salt='#83dace',post='#ffbc73',bone='#ece6d4',dim='#91a5a4',black='#122632'
 fill(black,0,0,1024,1024)
 for(let i=0;i<25000;i++)fill(i%2?'#ffc76606':'#0204061a',random()*1024,random()*1024,random()*27,1)
 fill(salt,42,72,98,98)
 for(const j of [-1,0,1])fill(black,69+j*19+18,100-Math.abs(j)*-9,10,44-18*Math.abs(j))
 text('EAST SPAN',170,123,93,637,bone)
 text('L  /  72',796,120,38,181,dim,'monospace')
 fill(dim,38,206,942,3)
 text('NORTH POST',194,269,43,332,post)
 text('SALT MARKET',582,269,43,390,salt)
 const rows=[['BEACON RADIO','SALT TERRACE'],['THE EXCHANGE','HEARING ROOM'],['NIGHT MAIL','FLAT 09'],['STREET','STREET']]
 for(const [j,[north,south]] of rows.entries()){
  const y=373+114*j
  if(j===1)fill('#275053',32,y-54,959,113)
  text('0'+(3-j),62,y,63,109,j===1?salt:bone,'monospace')
  text(north,192,y,40,350,bone)
  text(south,580,y,40,383,bone)
  fill('#637781',42,y+55,938,2)
 }
 text('CROSS AT LEVEL 02',46,841,50,730,salt)
 text('8 PASSENGERS     /     630 KG',48,923,35,698,dim,'monospace')
 fill(salt,846,836,88,9)
 for(let j=0;j<5;j++)for(const k of sides)fill(salt,928-j*9,836+k*(j+1)*8,11,11)
 return named('Enamel',new T.MeshBasicMaterial({map:texture(canvas)}))
}

function liftPart(gate){
 const root=new T.Group(),bins=new Map(),temp=new T.Object3D()
 root.name=gate?'Sliding leaf':'Cabin'
 const black=0x091722,alloy=0x667477,bronze=0x99623a,warm=0xfedaa7,teal=0x244747
 function part(g,m,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  const id=m.id+'/'+g.id
  if(!bins.has(id))bins.set(id,{g,m,items:[]})
  temp.position.set(x,y,z);temp.rotation.set(rx,ry,rz,'YXZ');temp.scale.set(w,h,d)
  temp.updateMatrix()
  bins.get(id).items.push([temp.matrix.clone(),new T.Color(c)])
 }
 const b=(...a)=>part(cube,shell,...a),metal=(...a)=>part(cube,trim,...a),lit=(...a)=>part(cube,lamp,...a)
 const rounded=(...a)=>part(round,trim,...a)
 const pipe=(c,x,y,z,d,h,rx=0,rz=0)=>part(barrel,trim,c,x,y,z,d,h,d,rx,0,rz)
 if(gate){
  // Both faces are detailed so the same leaf works on either side.
  metal(black,0,1.385,0,.94,2.77,.032)
  for(const s of sides){
   metal(alloy,0,1.385,s*.019,.878,2.742,.006)
   for(const x of [-.447,.447]){
    metal(bronze,x,1.385,s*.021,.027,2.752,.01)
    lit(amber,x,1.764,s*.027,.009,1.436,.003)
   }
   for(const [y,h] of [[.143,.224],[.702,.84],[1.758,1.2],[2.551,.351]]){
    metal(iron,0,y,s*.023,.846,h,.005)
    metal(y<.2?alloy:teal,0,y,s*.027,.806,h-.037,.006)
   }
   for(let j=0;j<10;j++)metal(black,(j-4.5)*.073,2.556,s*.03,.02,.183,.002,.0,.0,-.272)
   for(const x of [-.362,.362]){
    metal(brass,x,1.764,s*.03,.009,1.105,.002)
    for(const y of [.064,.225,1.187,2.335])pipe(silver,x,y,s*.03,.017,.002,Math.PI*.5)
   }
   metal(brass,0,1.143,s*.026,.866,.021,.006)
  }
 }else{
  metal(iron,0,-.076,-.083,2.564,.137,2.834)
  metal(black,0,-.009,-.093,2.361,.01,2.724)
  for(let j=-3;j<=3;j++)for(let i=-2;i<=2;i++){
   b((i+j)%2?0x536664:0x475d59,j*.333,-.0045,-.07+i*.482,.328,.009,.477)
  }
  for(const s of sides){
   metal(brass,1.09*s,.0008,-.074,.018,.0016,2.38)
   metal(brass,0,.0008,-.074+s*1.191,2.19,.0016,.018)
  }
  // No lip in the path of the moving leaf or between cab and deck.
  for(let i=0;i<6;i++)metal(i%2?alloy:charcoal,0,-.003,-1.48+i*.034,1.874,.006,.032)
  metal(charcoal,0,1.409,1.291,2.564,2.826,.082)
  b(teal,0,1.715,1.242,2.352,2.113,.016)
  for(let j=-19;j<=19;j++){
   const x=.0583*j
   metal(j%4?bronze:brass,x,.441,1.216,.049,.695,.056)
   if(Math.abs(j)>8)metal(iron,x,1.855,1.221,.044,1.476,.039)
  }
  for(const s of sides){
   metal(charcoal,1.232*s,1.435,-.088,.104,2.878,2.635)
   b(teal,1.173*s,1.848,-.077,.014,1.886,2.591)
   metal(black,1.116*s,1.39,-1.363,.352,2.78,.094)
   metal(brass,.962*s,1.39,-1.312,.041,2.756,.011)
   lit(warm,1.017*s,1.64,-1.309,.022,1.691,.016)
   for(let j=-16;j<=16;j++){
    const z=-.05+j*.074
    metal(j%5?bronze:brass,1.155*s,.442,z,.048,.695,.065)
   }
   for(let j=-2;j<=2;j++){
    const z=-.05+j*.492
    rounded(alloy,1.157*s,1.865,z,.02,1.63,.471)
    b(j%2?0x425153:0x2a4546,1.143*s,1.865,z,.014,1.579,.422)
    for(const k of sides)metal(brass,1.13*s,1.873,z+.19*k,.006,1.52,.009)
   }
   for(const y of [.086,.795,1.039,2.694]){
    metal(iron,1.137*s,y,-.035,.094,.079,2.539)
    metal(brass,1.086*s,y,-.035,.014,.019,2.529)
    if(y===.086)lit(warm,1.094*s,.038,-.035,.025,.022,2.507)
   }
   pipe(brass,1.042*s,.918,-.094,.049,2.292,Math.PI*.5)
   for(const z of [-1.194,-.484,.274,.977])pipe(bronze,1.093*s,.918,z,.041,.098,0,Math.PI*.5)
   for(const y of [1.144,1.652,2.143,2.589])pipe(silver,1.083*s,y,-1.309,.021,.013,Math.PI*.5)
  }
  // An enamel map sighted directly from the threshold above the grip rail.
  rounded(brass,0,1.842,1.191,.982,1.234,.071)
  rounded(black,0,1.842,1.148,.941,1.193,.029)
  part(quad,cabPlate(),0xffffff,0,1.842,1.129,.899,1.148,1,0,Math.PI)
  for(const y of [.073,.796,1.039,2.693]){
   metal(iron,0,y,1.166,2.275,.072,.107)
   metal(brass,0,y,1.109,2.255,.022,.009)
  }
  pipe(brass,0,.918,1.042,.05,2.107,0,Math.PI*.5)
  for(const x of [-.987,-.437,.437,.987])pipe(bronze,x,.918,1.125,.04,.163,Math.PI*.5)
  // Recessed twin diffusers and perforated centre plenum, above door height.
  metal(iron,0,2.85,-.083,2.568,.136,2.834)
  for(const s of sides){
   rounded(black,.658*s,2.767,-.073,.635,.072,2.283)
   rounded(brass,.658*s,2.734,-.073,.582,.022,2.236)
   for(let j=-2;j<=2;j++)part(round,lamp,warm,.658*s,2.722,-.078+j*.427,.531,.022,.397)
  }
  for(let j=-7;j<=7;j++)metal(alloy,j*.034,2.754,-.078,.014,.054,2.084)
  metal(charcoal,0,2.825,-1.371,2.463,.09,.101)
 }
 for(const {g,m,items} of bins.values()){
  const o=new T.InstancedMesh(g,m,items.length)
  items.forEach(([matrix,color],i)=>{o.setMatrixAt(i,matrix);o.setColorAt(i,color)})
  root.add(o)
 }
 return {root}
}

const base=resolve(process.argv[2]),requested=process.argv.slice(3)
for(const label of requested.length?requested:Object.keys(models)){
 if(!Object.hasOwn(models,label))throw Error('Expected Rooms, Cabin or Gate')
 if(label==='Cabin')seed=720
 const dir=join(base,label)
 await mkdir(dir,{recursive:true})
 const source=label==='Rooms'?makeTowers65():liftPart(label==='Gate')
 const data=capture(source,label),maps=Object.keys(data.images).length
 for(const [name,pixels] of Object.entries(data.images))await writeFile(join(dir,name),Buffer.from(pixels,'base64'))
 delete data.images
 await writeFile(join(base,label+'.json'), JSON.stringify(data))
 console.log(data.model,data.rows.length,'objects',Object.keys(data.mats).length,'materials',maps,'maps',data.stats)
 source.dispose?.()
}
