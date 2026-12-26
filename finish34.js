// The V34 plate is a new Higgsfield output. The archive faces and facade
// photography already ship in this game. Texture ownership follows the city.
let sheet34
function map34(key){
 if(!sheet34){
  sheet34=new T.TextureLoader().load(art34[key])
  sheet34.wrapS=sheet34.wrapT=T.RepeatWrapping
  sheet34.anisotropy=4;sheet34.name='Nightjar / brushed gunmetal'
 }
 return sheet34
}
function finishShip34(ship){
 const plate=map34('alloy')
 const seen=new Set()
 ship.root.traverse(o=>{
  const m=o.material
  if(!m?.isMeshStandardMaterial||seen.has(m)||!o.geometry.attributes.uv)return
  seen.add(m)
  if(m.name==='Alloy'||m.name==='Marine enamel'){
   m.bumpMap=plate;m.bumpScale=.033;m.roughnessMap=plate;m.roughness=.86
   m.envMapIntensity=1.24
   m.onBeforeCompile=sh=>{
    sh.uniforms.raking34={value:plate}
    sh.fragmentShader='uniform sampler2D raking34;\n'+sh.fragmentShader.replace('#include <map_fragment>',
     '#include <map_fragment>\nfloat grain34=texture2D(raking34,vBumpMapUv).r;diffuseColor.rgb*=clamp(.48+1.52*grain34,.48,1.38);')
   }
  }else if(m.name==='Cabin glass'){m.envMapIntensity=1.7;m.roughness=.11}
 })
}
function signs34(p,near,panel,tex,mats,own){
 if(!near||p.id>=0||p.height<82)return
 const k=seed28(p.a,p.b,166)
 if(k<.32)return
 const who=Math.min(4,Math.floor(5*seed28(p.a,p.b,82)))
 const name='Lenticular '+who
 if(!mats.has(name)){
  const map=tex(art24([24,25,29,32,35][who]))
  const m=own(new T.MeshBasicMaterial({map,color:0xddebf5,fog:true}))
  m.onBeforeCompile=sh=>{
   sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>',
    '#include <map_fragment>\nfloat lines34=smoothstep(.63,.98,fract(vMapUv.y*156.))*(1.-smoothstep(.001,.008,fwidth(vMapUv.y)));diffuseColor.rgb=diffuseColor.rgb*vec3(.96,1.08,1.21)*(1.59-.48*lines34)+vec3(.003,.025,.046);')
  }
  mats.set(name,m)
 }
 const frame='Weathered edge'
 if(!mats.has(frame))mats.set(frame,own(new T.MeshStandardMaterial({color:0x333b40,metalness:.77,roughnessMap:map34('alloy'),roughness:.91})))
 const trim=mats.get(frame),image=mats.get(name)
 const w=Math.min(19,p.w*1.43),h=w*1.41,side=k<.69?1:-1,y=Math.min(p.height-19,118+.13*(p.height-166)),z=p.z+side*(p.d+.51)
 panel(trim,p.x,y,z,w+1.15,h+1.65,.21)
 panel(image,p.x,y,z+side*.126,w,h,.044)
 for(let j=0;j<4;j++)panel(trim,p.x,y-h*.5+(j+.5)*h/4,z+.16*side,w+.25,.052,.051)
}
function fx34(r,kind,power=1){
 if(s.mute15||!audioBus17||document.hidden)return
 const {ctx,master}=audioBus17
 const p=clamp(power,.015,1)
 const [start,end,t,level]=({shot:[460,72,.204,.075],zap:[1250,86,.34,.062],hit:[163,45,.29,.118],alarm:[636,409,.3,.052],boom:[113,22,1.34,.26]})[kind]||[180,39,.214,.063]
 const a=ctx.currentTime,osc=ctx.createOscillator(),gain=ctx.createGain(),tone=ctx.createGain()
 gain.gain.setValueAtTime(.00001,a);gain.gain.exponentialRampToValueAtTime(level*p,a+.006)
 gain.gain.exponentialRampToValueAtTime(.00001,a+t)
 gain.connect(master);tone.connect(gain);osc.connect(tone)
 tone.gain.value=.69;osc.type=kind==='shot'?'triangle':'sine'
 osc.frequency.setValueAtTime(start,a);osc.frequency.exponentialRampToValueAtTime(end,a+t*.8)
 osc.start(a);osc.stop(a+t)
 const b=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*t),ctx.sampleRate),data=b.getChannelData(0)
 for(let j=0;j<data.length;j++)data[j]=(Math.random()-.5)*1.76
 const air=ctx.createBufferSource(),filter=ctx.createBiquadFilter()
 air.buffer=b;air.connect(filter);filter.connect(gain);filter.type='lowpass'
 filter.frequency.setValueAtTime(kind==='shot'?6220:2920,a)
 filter.frequency.exponentialRampToValueAtTime(127,a+t*.85)
 air.start(a);air.onended=()=>{air.disconnect();filter.disconnect();osc.disconnect();tone.disconnect();gain.disconnect()}
}
function deckOptions34(r,g){
 const b=r.d.command34
 return '<div class="cards34"><article><label>04   /   Free flight</label><h3>Captain’s seat</h3><p>Take the helm. Land on the streets or hover and walk the deck.</p>'+g('4','Fly Nightjar','gold28')+'</article><article><label>05   /   Intercept</label><h3>Dead Letter</h3><p>Chase a stolen passenger list through the towers. Hold the bridge.</p>'+g('5',b?.clears?'Replay pursuit':'Start pursuit','gold28')+'</article><article><label>06   /   Training</label><h3>Aft breach</h3><p>Practise defending the cabin against three boarders.</p>'+g('6','Boarding drill')+'</article></div>'
}
function look34(r){
 const n=r.nj34,sc=r.sc,owned=new Set(),own=o=>(owned.add(o),o)
 const root=new T.Group();root.name='Nightjar / bridge controls';sc.add(root)
 const m=(color,metalness=.44)=>own(new T.MeshStandardMaterial({color,metalness,roughness:.52,roughnessMap:map34('alloy')}))
 const coal=m(0x11232b),titan=m(0x586167),ochre=m(0xb77639)
 const led=own(new T.MeshBasicMaterial({color:0x9effff}))
 const unit=own(new T.BoxGeometry()),flat=own(new T.PlaneGeometry())
 function part(geo,mat,x,y,z,w,h,d=1,angle=0){
  let o=new T.Mesh(geo,mat);o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.z=angle;root.add(o);return o
 }
 for(let side of [-1,1]){
  for(let j=0;j<3;j++)part(unit,[titan,coal,ochre][j],side*(.953-.012*j),.11,-.86,.092-.036*j,1.85,.085-j*.018,-.296*side)
  part(unit,coal,.93*side,-.456,-.794,.941,.125,.22,.13*side)
  part(unit,titan,.86*side,-.397,-.824,.73,.025,.128,.13*side)
  for(let j=0;j<9;j++)part(unit,j%4?coal:led,side*(.60+.049*j),-.432+.006*j,-.711,.029,.022,.045)
 }
 part(unit,coal,0,-.531,-.802,1.29,.31,.13)
 part(unit,titan,0,-.377,-.802,1.29,.014,.145)
 part(unit,ochre,0,.636,-.872,2.08,.029,.058)
 part(unit,coal,0,.689,-.872,2.08,.08,.09)
 const canvas=document.createElement('canvas');canvas.width=1200;canvas.height=150
 const g=canvas.getContext('2d'),map=own(new T.CanvasTexture(canvas));map.colorSpace=T.SRGBColorSpace
 const face=own(new T.MeshBasicMaterial({map,toneMapped:false}))
 part(flat,face,0,-.459,-.729,1.14,.148)
 let last=-1
 function tape(){
  const y=n.yaw*180/Math.PI
  g.fillStyle='#05141b';g.fillRect(0,0,1200,150)
  g.textAlign='center'
  for(let j=0;j<4;j++){
   const x=134+j*309
   g.fillStyle='#77b6c0';g.font='bold 20px monospace';g.fillText(['SPEED   KM/H','ALTITUDE    M','HEADING   DEG','HULL    %'][j],x,32)
   g.fillStyle=j>1?'#f9b065':'#c2faff';g.font='bold 49px monospace';g.fillText(String([Math.round(n.v.length()*3.6),Math.max(0,Math.round(n.pos.y-4.42)),Math.round((3600-y)%360)%360,Math.ceil(n.hp)][j]).padStart(3,'0'),x,89)
   for(let i=-10;i<=10;i++)g.fillRect(x+9*i,110,3,i%5?7:14)
  }
  g.fillStyle='#fe9d44';g.fillRect(472,6,256*n.boost,4)
  map.needsUpdate=true
 }
 const rim=own(new T.PointLight(0x87f4ff,0,29)),warm=own(new T.PointLight(0xff763e,0,33))
 sc.add(rim,warm)
 function hide(){root.visible=false;rim.intensity=warm.intensity=0}
 function step(dt){
  const c=r.c,inside=n.cam===2
  root.visible=inside
  if(inside){
   r.ferry33.ship.root.visible=false
   root.position.copy(c.position);root.quaternion.copy(c.quaternion)
   root.scale.set(c.aspect/(16/9),1,1)
   if(r.time-last>.078||last<0){last=r.time;tape()}
  }
  const light=(o,x,y,z,v)=>{
   const a=place33(r.ferry33.p,x,y,z);o.position.set(a.x,a.y,a.z)
   o.intensity=v
  }
  light(rim,-7,5,8,inside?19:288+n.speed)
  light(warm,8,4,-10,inside?16:163+44*Math.sin(r.time*4))
 }
 function dispose(){hide();root.removeFromParent();rim.removeFromParent();warm.removeFromParent();for(let o of owned)o.dispose()}
 return {step,hide,dispose}
}

// The head binds to the existing portrait projector. Preserve the lip mask,
// sun shadows and donor expressions. Lift the eyes without washing out skin.
function portrait34(actor){
 const skin=actor.skin
 if(!skin?.geometry?.attributes.portraitCoords19)return
 const m=skin.material,prior=m.onBeforeCompile,id=m.customProgramCacheKey()
 m.customProgramCacheKey=()=>id+'-portrait34'
 m.onBeforeCompile=function(sh,renderer){
  prior.call(this,sh,renderer)
  if(!sh.fragmentShader.includes('mappedFace19'))return
  sh.fragmentShader=sh.fragmentShader
   .replace('1.04*film19+.09*complexion19','(.79*pow(film19,vec3(1.09))+.015*complexion19)')
   .replace('mappedUV19.z*detailReady19*.92','clamp(mappedUV19.z*1.14,0.,1.)*detailReady19')
   .replace('#include <roughnessmap_fragment>',[
   '#include <roughnessmap_fragment>',
   'float mask34=smoothstep(.03,.93,mappedUV19.z)*detailReady19;',
   'vec3 face34=texture2D(mappedFace19,mappedUV19.xy).rgb;',
   'vec3 shade34=(texture2D(mappedFace19,mappedUV19.xy+vec2(.0022,0.)).rgb+texture2D(mappedFace19,mappedUV19.xy-vec2(.0022,0.)).rgb)*.5;',
   'diffuseColor.rgb=max(vec3(.0),diffuseColor.rgb+clamp(face34-shade34,-.055,.055)*.47*mask34);',
   'float pore34=dot(face34,vec3(.2126,.7152,.0722));',
   'roughnessFactor=mix(roughnessFactor,.69-.23*sqrt(max(.0,pore34)),mask34);'
  ].join('\n')).replace('#include <lights_fragment_end>',[
   '#include <lights_fragment_end>',
   'float grazing34=pow(clamp(1.-abs(dot(normal,normalize(vViewPosition))),0.,1.),2.1);',
   'reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(.165,.082,.047)*grazing34*mask34;',
   'float flesh34=max(skinMask19.x*.66,mask34);',
   'float key34=dot(reflectedLight.directDiffuse,vec3(.213,.715,.072));',
   'reflectedLight.directDiffuse*=mix(vec3(1.),vec3(.98,.86,.84)/(.98+.64*key34),flesh34);',
   'reflectedLight.indirectDiffuse*=1.-.25*flesh34;',
   'reflectedLight.directSpecular*=1.-.36*mask34;',
   'reflectedLight.indirectSpecular*=1.-.27*mask34;'
  ].join('\n'))
 }
 m.needsUpdate=true
}

// Fit the existing hardware to the deck crew instead of the donor skeleton.
function crewKit34(id,bones,own){
 const cut=(colour,metalness=.25,roughness=.51)=>own(new T.MeshStandardMaterial({
  color:colour,metalness,roughness,roughnessMap:map34('alloy')
 }))
 if(id===12){
  const stripes=bones.chest.children.filter(q=>q.isMesh&&Math.abs(q.position.x)>.20)
  const trim=cut(0xb16a2e,.62,.76)
  for(const q of stripes){
   const side=Math.sign(q.position.x)
   q.position.set(side*.184,.063,.009)
   q.scale.set(.071,.012,.164);q.rotation.z=-.23*side;q.material=trim
  }
 }
 if(id===17){
  const [dome,brim,crest,...lenses]=bones.head.children.filter(q=>q.isMesh)
  if(!crest)return
  for(const q of lenses)q.visible=false
  dome.scale.set(.228,.156,.244);dome.position.set(0,.158,-.009)
  dome.material=cut(0x183438,.28,.76)
  brim.scale.set(.219,.015,.268);brim.position.set(0,.124,.016)
  brim.material=cut(0x10181f,.42,.67)
  crest.scale.set(.032,.025,.012);crest.position.set(0,.16,.111)
  crest.material=cut(0xb67737,.68)
  const seam=new T.Mesh(own(new T.TorusGeometry(.109,.0031,6,40)),crest.material)
  seam.position.set(0,.138,-.006);seam.rotation.x=1.571;seam.scale.y=1.066
  bones.head.add(seam)
 }
}
function cabinKey34(room,speech){
 if(!room.eye34){
  const rim=room.eye34=new T.PointLight(0xffd5b4,0,2.2,2)
  rim.name='Nightjar / bounced aisle light'
  room.root.add(rim)
 }
 room.eye34.intensity=0
 if(!speech||speech.i>=6)return
 const h=room.staff[speech.i%3],q=room.eye34
 const a=Math.atan2(h.approach[0]-h.x,h.approach[1]-h.z)-.44
 q.position.set(h.x+.86*Math.sin(a),1.886,h.z+.86*Math.cos(a))
 q.intensity=[1.54,3.85,.73,.95,1.37,1.04][speech.i]
}
