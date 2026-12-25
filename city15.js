// South Port. Geometry dimensions and collision footprints stay in metres.
// Keep a single canvas across visits, but release the GPU copy with each scene.
var vaultCanvas15
function domeTexture15(){
 if(!vaultCanvas15){
  const w=2048,h=1024,c=document.createElement('canvas')
  c.width=w;c.height=h
  const p=c.getContext('2d'),sky=p.createLinearGradient(0,0,0,h)
  for(let [v,col] of [[0,'#030911'],[.22,'#0e1d2d'],[.39,'#5d5961'],[.47,'#d78853'],[.516,'#5a504d'],[.59,'#253343'],[1,'#101522']])sky.addColorStop(v,col)
  p.fillStyle=sky;p.fillRect(0,0,w,h)
  // Fold the panorama at its left and right boundaries. Both poles and the
  // bottom edge of the distant skyline fade into the same haze as the ground.
  const q=document.createElement('canvas');q.width=w;q.height=h
  const ctx=q.getContext('2d'),img=pictures13[30]||pictures13[19]
  ctx.drawImage(img,0,205,w/2,366)
  ctx.save();ctx.translate(w,0);ctx.scale(-1,1);ctx.drawImage(img,0,205,w/2,366);ctx.restore()
  const mask=ctx.createLinearGradient(0,0,0,h)
  for(let [v,a] of [[0,0],[.203,0],[.29,.59],[.39,.89],[.476,.87],[.514,.39],[.554,0],[1,0]])mask.addColorStop(v,'rgba(0,0,0,'+a+')')
  ctx.globalCompositeOperation='destination-in';ctx.fillStyle=mask;ctx.fillRect(0,0,w,h)
  p.drawImage(q,0,0)
  // A low, broken line of far-off towers adds a second layer of depth in flight.
  const skyline=pictures13[19]
  if(skyline){
   ctx.globalCompositeOperation='source-over';ctx.clearRect(0,0,w,h)
   for(let i=0;i<4;i++){
    ctx.save();ctx.translate((i+(i%2))*w/4,0);if(i%2)ctx.scale(-1,1)
    ctx.drawImage(skyline,0,446,w/4,101);ctx.restore()
   }
   const seam=ctx.createLinearGradient(0,446,0,547)
   for(let [v,a] of [[0,0],[.3,.24],[.61,.66],[.93,0],[1,0]])seam.addColorStop(v,'rgba(0,0,0,'+a+')')
   ctx.globalCompositeOperation='destination-in';ctx.fillStyle=seam;ctx.fillRect(0,0,w,h);p.drawImage(q,0,0)
  }
  vaultCanvas15=c
 }
 let out=new T.CanvasTexture(vaultCanvas15);out.wrapS=T.RepeatWrapping;out.colorSpace=T.SRGBColorSpace;return out
}
function port15(t,b){
 const exp=t.air?.00352:.0102
 t.sc.background=new T.Color(0x2d3e50);t.sc.fog=new T.FogExp2(t.air?0x554e52:0x354755,exp)
 const vault=local11(new T.SphereGeometry(1250,64,40),new T.MeshBasicMaterial({map:domeTexture15(),side:T.BackSide,depthWrite:false,fog:false}),0,0,0)
 vault.rotation.y=.77;t.dome=vault
 // Warm light behind the subject, blue-black shadows under projecting canopies.
 t.sc.children.forEach(l=>{
  if(l.isHemisphereLight){l.color.setHex(0xa6cdef);l.groundColor.setHex(0x3a2832);l.intensity=.69}
  if(l.isDirectionalLight){
   let warm=l.position.x>0;l.color.setHex(warm?0xffd8ab:0x72beed)
   l.position.set(warm?7:-4,warm?4:7,warm?2:-5);l.intensity=warm?1.84:1.07
  }
 })
 const load=(n,alt)=>own12(t,wrap13(pictures13[n]?n:alt))
 const asphalt=wrap13(8);asphalt.repeat.set(340,340)
 let ground=local11(new T.PlaneGeometry(2600,2600),new T.MeshStandardMaterial({
  map:asphalt,color:0x757e8b,roughness:.48,metalness:.21,envMapIntensity:.25,bumpMap:asphalt,bumpScale:.021
 }),0,0,0);ground.rotation.x=-Math.PI/2
 // Fade the far ground into the panorama before the finite plane reaches
 // its boundary. Render ahead of the wet mirror and all street lighting.
 ground.material.transparent=true
 ground.renderOrder=-10
 ground.material.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',
   'diffuseColor.a*=1.0-smoothstep(470.,795.,length(vViewPosition));\n#include <opaque_fragment>')
 }
 // Recessed drainage, hazard stripes and a separate painted runway surface.
 let paving=load(37,8);paving.repeat.set(56,3)
 let field=local11(new T.PlaneGeometry(824,47),new T.MeshStandardMaterial({
  map:paving,color:0x777e8b,metalness:.16,roughness:.56,bumpMap:paving,bumpScale:.014,envMapIntensity:.17
 }),0,.009,172);field.rotation.x=-Math.PI/2
 for(let s of [-1,1]){
  b('1a242b',0,.009,172+23.67*s,824,.017,.48)
  b('967843',0,.018,172+23.39*s,824,.011,.078)
  for(let j=-15;j<=15;j++)b('273440',j*26,.03,172+23.71*s,.083,.043,.39)
  for(let j=0;j<16;j++){
   const x=s*(242+6.2*j)
   b('a09e89',x,.02,172-5.2,3.83,.026,.31)
   b('a09e89',x,.02,172+5.2,3.83,.026,.31)
  }
 }
 t.floor=solid12(t,0,-3,0,2600,6,2600)
 const windows=[]
 for(let face=0;face<2;face++)for(let rows of [1,2,3,4]){
  let tex=load(face?31:9,9)
  tex.repeat.set(1,rows);tex.offset.set((rows*7+face*13)%11/11,(rows+face)*.11)
  windows.push(new T.MeshStandardMaterial({map:tex,emissiveMap:tex,emissive:face?0xe0f2ff:0xffe2cf,emissiveIntensity:face?1.22:.96,roughness:.38,metalness:.32,envMapIntensity:.27}))
 }
 const roof=new T.MeshStandardMaterial({map:load(36,8),metalness:.39,color:0x7b8e99,roughness:.59,envMapIntensity:.34})
 const signs=[
  ['SALT & STEAM','PIER KITCHEN','#ffb06c'],['PULSE','NIGHT CLINIC','#71ece6'],
  ['BAY 09','REPAIRS','#ffa558'],['TIDE COURT','HOTEL','#f5c893'],
  ['UNDERTOW','LINE 09','#77edcc'],['LOW TIDE','LISTENING ROOM','#fa887a'],
  ['NORTH PIER','CUSTOMS','#edb866'],['KAIROS','RESIDENCES','#b4caea'],
  ['LAST CUP','NIGHT DINER','#ffb762'],['MERCY','NIGHT CLINIC','#79f6ee'],['CENTRAL','LINE 09','#76edc8'],
  ['PIER 6','FREIGHT DESK','#f8be62'],['BEACON FM','ON AIR','#ff9385']
 ]
 const bands=signs.map(([name,subtitle,ink],i)=>{
  let tex=own12(t,texture12((c,w,h)=>{
   c.fillStyle='#091723';c.fillRect(0,0,w,h);c.fillStyle=ink
   c.fillRect(7,8,7,h-16);c.fillRect(w-14,8,7,h-16)
   c.font='bold 68px sans-serif';c.textAlign='center';c.shadowColor=ink;c.shadowBlur=7;c.fillText(name,w/2,79,w-64)
   c.font='bold 22px monospace';c.shadowBlur=0;c.fillText(subtitle.split('').join(' '),w/2,112,w-62)
   c.fillStyle='#0003';for(let k=0;k<h;k+=4)c.fillRect(0,k,w,1)
  },512,128))
  return new T.MeshBasicMaterial({map:tex})
 })
 const shops=[12,13,14,15,32,33,34,35].map((n,i)=>new T.MeshBasicMaterial({map:load(n,12+(i%4)),color:i===1?0xe1ebed:0xfde7d8}))
 const streetGlow=own12(t,texture12((ctx,w,h)=>{
  let brush=ctx.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2)
  brush.addColorStop(0,'#fff');brush.addColorStop(.28,'#ffffff86');brush.addColorStop(1,'#fff0')
  ctx.fillStyle=brush;ctx.fillRect(0,0,w,h)
 },64,64))
 const pools=[]
 function pool(x,z,w,d,color){
  pools.push([x,z,w,d,new T.Color(color)])
 }
 // Build the dark bays beside the storefronts in real depth. Side-facing
 // panels rotate as complete bays, so facade letters are never mirrored.
 const destinations={'-58,-28':[8,0],'28,58':[9,1],'114,-58':[10,4],'-144,-58':[11,6],'-144,58':[12,3]}
 function retail(x,z,yaw,seed,place){
  const label=place?place[0]:seed%8
  const style=place?place[1]:seed%8,cs=Math.round(Math.cos(yaw)),sn=Math.round(Math.sin(yaw))
  function detail(m,u,v,depth,width,height,thick){
   b(m,x+cs*u+sn*depth,v,z-sn*u+cs*depth,width,height,thick,yaw)
  }
  const hue='!'+signs[label][2].slice(1)
  const handed=seed%3===0?-1:1
  detail('0b1118',0,2.62,.342,23.68,4.97,.11)
  detail(shops[style],-5.82*handed,2.41,.447,10.34,4.43,.034)
  detail(shops[(style+3+(seed%4))%8],5.84*handed,2.385,.444,9.88,4.36,.04)
  for(let k of [-11.23,0,11.23]){
   detail('293944',k,2.72,.61,.67,5.31,.55)
   detail('121c25',k,1.05,.747,.77,1.54,.55)
   if(k===0)detail(hue,k,3.33,.914,.071,2.46,.043)
  }
  detail('172631',0,4.84,1.032,23.68,.284,1.79)
  detail('080f19',0,5.24,.49,23.5,.47,.093)
  detail(hue,-5.8*handed,4.72,1.927,10.82,.052,.063)
  detail('!ffe7c3',5.8*handed,4.709,1.911,8.8,.049,.075)
  if(place){
   detail('0b141a',0,7.19,1.27,17.01,4.47,.46)
   detail(bands[label],0,7.19,1.527,16.7,4.19,.078)
   for(let k of [-1,1])detail(hue,k*9.72,6.37,1.42,.184,2.42,.121)
  }else{
  detail('0b141a',-5.21*handed,6.47,1.27,11.65,3.016,.47)
  detail(bands[style],-5.21*handed,6.47,1.528,11.44,2.82,.072)
  if(seed%3===1)for(let q=0;q<6;q++)detail('394b54',handed*5.46,5.73+q*.23,1.021,8.81,.077,.44)
  else detail(bands[(style+3+(seed%4))%8],5.82*handed,6.39,1.14,7.52,1.81,.082)
  }
  if(!t.air)pool(x+sn*4.86,z+cs*4.86,sn?8:20,sn?20:8,signs[label][2])
 }
 function building(x,z,w,d,h,key,sideX,sideZ){
  const rows=clamp(Math.round(h/31),1,4),top=h+3
  const pattern=(key*73+Math.floor(key/4)*41)%13
  const idx=rows-1+(pattern%3===0?0:4)
  // Dropped mechanical bands, slab pilasters and non-luminous tower caps.
  b(windows[idx],x,h/2+3,z,w,h,d)
  b('19232b',x,3,z,w+.6,6,d+.6)
  b('283746',x,6.17,z,w+1.4,.5,d+1.4)
  b(roof,x,top+.042,z,w+.21,.22,d+.21)
  let tall=pattern%4===1
  b('202d37',x,top+.53,z,w*(tall?.42:.67),.99,d*(tall?.77:.52))
  b(roof,x,top+1,z,w*(tall?.412:.664),.17,d*(tall?.763:.518))
  if(pattern%3===0||h>105){
   for(let s of [-1,1])b('273641',x+w*.366*s,top+.42,z+d*.249,2.11,.76,3.8)
   b('!fa4c33',x,top+1.21,z,.36,.34,.36)
  }
  const color=pattern%2?'!ff9658':'!71cede'
  if(pattern%2===0){
   for(let k of [-1,1]){
    b('1a2836',x+sideX*w*.491,top*.5,z+k*d*.423,.753,top,1.192)
    b('1a2836',x+k*w*.423,top*.5,z+sideZ*d*.491,1.192,top,.753)
   }
  }
  for(let k=1;k<rows;k++){
   b('142433',x,3+h*k/rows,z,w+.39,.87,d+.39)
  }
  if(pattern%3===0){
   b('12212d',x+sideX*w*.5,h*.5+3,z,1.12,h,3.68)
   b(color,x+sideX*(w*.5+.591),h*.66+3,z+.941,.073,h*.57,.123)
  }else if(pattern%3===1)b(color,x,h+2.47,z+sideZ*(d*.5+.17),w*.92,.125,.11)
  if(Math.abs(x)<224&&Math.abs(z)<224){
   retail(x,z+sideZ*d/2,sideZ<0?Math.PI:0,key,destinations[x+','+z])
   retail(x+sideX*w/2,z,sideX*Math.PI/2,key+5)
  }
 }
 function finish(){
  if(t.air||!pools.length)return
  const material=own12(t,new T.MeshBasicMaterial({map:streetGlow,depthWrite:false,transparent:true,blending:T.AdditiveBlending,opacity:.18}))
  const mesh=own12(t,new T.InstancedMesh(own12(t,new T.PlaneGeometry(1,1)),material,pools.length))
  pools.forEach(([x,z,w,d,color],i)=>{
   temp.rotation.set(-Math.PI/2,0,0);temp.position.set(x,.031,z);temp.scale.set(w,d,1);temp.updateMatrix()
   mesh.setMatrixAt(i,temp.matrix);mesh.setColorAt(i,color)
  })
  temp.rotation.set(0,0,0);mesh.renderOrder=2;t.sc.add(mesh)
 }
 return {building,finish,pool}
}
