// Keepsakes in chest-bone coordinates. Measurements are in millimetres.
// Each crew member has one pivot with one metal and one enamel/cloth mesh.
// The rig owner already disposes of these geometries when the deck unloads.
function keepsake37(look,own){
 const {id,bones}=look,tag=look.charm37=new T.Group()
 const tags={17:'Felix / Ninth Bell token',12:'Lena / signal cord',18:'Rosa / compass clasp'}
 tag.name=tags[id]
 const pivot=({17:[-116,36,143],12:[-123,38,146],18:[0,66,195]})[id]
 tag.position.fromArray(pivot).multiplyScalar(.001)
 tag.scale.setScalar(.001)
 tag.rotation.order='YXZ'
 tag.rotation.y=id===18?0:-.241
 tag.rotation.x=id===18?0:-.23
 tag.userData.roll=id===17?-.098:id===12?.114:-.27
 bones.chest.add(tag)
 const brass=0xd89b4d,copper=0x825323,steel=0xa6bcc0,steelDark=0x4f656b
 const velvet=0x8e1d18,red=0xce3420,ink=0x102125,cream=0xffda9d
 const groups=[[],[]],rgb=new T.Color()
 const add=(g,c,x,y,z,rz=0,matte=false)=>{
  g.rotateZ(rz);g.translate(x,y,z);groups[+matte].push([g,c])
 }
 const disc=(c,x,y,z,r,d,matte=false)=>add(new T.CylinderGeometry(r,r,d,26).rotateX(Math.PI*.5),c,x,y,z,0,matte)
 const box=(c,x,y,z,w,h,d,a=0,matte=false)=>add(new T.BoxGeometry(w,h,d),c,x,y,z,a,matte)
 const ring=(c,x,y,z,r,t)=>add(new T.TorusGeometry(r,t,6,28),c,x,y,z)
 const cord=(c,r,points)=>add(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(a=>new V(...a))),23,r,6),c,0,0,0,0,true)
 if(id===17){
  // Nine nail dents in the brass. A narrow polished lip catches light
  // above each dark recess. Only the last one still has its red enamel.
  box(copper,0,2,-6,19,17,20)
  box(brass,0,1,5,23,9,4)
  ring(steel,0,-8,3,7,2)
  disc(copper,0,-38,4,27,5)
  disc(brass,0,-38,7,25,2.7)
  disc(ink,0,-38,9,22.4,1.5,true)
  ring(brass,0,-38,10,24,1.5)
  for(let i=0;i<9;i++){
   const a=-2.19+4.38*i/8
   const x=18.8*Math.sin(a),y=-38+18.8*Math.cos(a)
   disc(brass,x,y,10.4,2.85,1.62)
   disc(i===8?red:0x271913,x+.18,y+.21,11.29,1.97,.36,true)
   ring(i%3?brass:cream,x,y,11.14,2.25,.45)
  }
  disc(brass,0,-35,11,8.5,1.9)
  box(brass,0,-40,11,16.7,9,1.9)
  box(cream,0,-45,11,21,2.5,1.7,0,true)
  disc(brass,0,-49,11,2.8,1.9)
  for(let i=0;i<3;i++)box(copper,-5+i*1.5,-39+i*2.8,12.1,3+i,1,1,-.48)
 }else if(id===12){
  // Faded signal cord tied around a ferrule. The loose ends are unequal.
  box(steelDark,0,1,-6,23,12,23)
  box(steel,0,2,5,21,7,4)
  ring(brass,0,-8,7,7,2.1)
  for(const sign of [-1,1]){
   const y=sign===1?-68:-91
   cord(sign===1?red:velvet,3.8,[[sign*3,-8,7],[sign*3,-19,11],[sign*18,-32,8],[sign*23,-14,10],[sign*12,-11,12],[0,-20,14],[-sign*8,-42,11],[-sign*10,y,10]])
   box(brass,-sign*10,y,11,8,13,8)
   box(steel,-sign*10,y+3,11,9,2,9)
  }
  box(velvet,0,-20,15,13,13,9,.24,true)
  box(cream,0,-19,20,13,2,2,.24,true)
 }else{
  // Pilot's silver compass on the existing amber scarf knot.
  disc(steelDark,0,-8,-6,17,19)
  disc(ink,0,-8,4,16,2,true)
  ring(steel,0,-8,6,16,2.3)
  box(red,0,-8,6,4,24,1.5,-.47,true)
  box(cream,0,-8,7,3,15,1.3,1.1,true)
  disc(brass,0,-8,8,3,2)
 }
 for(const [i,list] of groups.entries()){
  const positions=[],colors=[],normals=[],indices=[]
  for(const [g,tint] of list){
   const index=positions.length/3,count=g.attributes.position.count
   positions.push(...g.attributes.position.array);normals.push(...g.attributes.normal.array)
   rgb.setHex(tint)
   for(let j=0;j<count;j++)colors.push(rgb.r,rgb.g,rgb.b)
   for(const j of g.index.array)indices.push(index+j)
   g.dispose()
  }
  const geo=own(new T.BufferGeometry())
  for(const [key,data] of [['position',positions],['normal',normals],['color',colors]])geo.setAttribute(key,new T.Float32BufferAttribute(data,3))
  geo.setIndex(indices);geo.computeBoundingSphere()
  const material=own(new T.MeshStandardMaterial({vertexColors:true,metalness:i?.05:.55,roughness:i?.72:.418}))
  const mesh=new T.Mesh(geo,material)
  mesh.name=tag.name+(i?' / inlay':' / hardware')
  mesh.castShadow=mesh.receiveShadow=true
  tag.add(mesh)
 }
 look.motion37={angle:0,speed:0,touch:0}
}

function swing37(v,r,dt){
 const tag=v.charm37,move=v.motion37
 // Small, damped displacement from gravity in the banked cabin. A hand
 // approaching the coat touches the tag once. Release lets it settle.
 const tip=r.ferry33?.p?.bank||0
 const sway=v.bones.chest.rotation.z
 const base=v.id===18?0:clamp(-sway-.53*tip+.23*move.touch,-.28,.28)
 const spring=v.id===12?113:168
 let t=clamp(dt,0,.1)
 while(t>0){
  const step=Math.min(1/120,t)
  move.speed+=((base-move.angle)*spring-move.speed*9.4)*step
  move.angle+=move.speed*step
  t-=step
 }
 tag.rotation.z=tag.userData.roll+move.angle
 move.touch=T.MathUtils.damp(move.touch,0,8,dt)
}

// The eye darts before the head. Hands rise after the glance, and settle
// before the speaker looks back. Profiles also hold a distinct silent pose
// while the player considers the two replies.
//    gaze side, gaze drop, jaw set, squint, brow, posture, final smile
const shades37={
 wary:    [.23,.062,.23,.13,.096,.018,.00],
 open:    [.12,.035,.07,.027,.22,-.018,.143],
 hurt:    [.12,.123,.31,.093,.155,.061,.018],
 resolve: [.17,.031,.17,.079,.052,-.046,.029]
}
//    start, release, preferred side, gesture strength
const gestures37={
 wrist:[.17,.46,-1,.91],
 keys:[.28,.58,-1,.85],
 heart:[.23,.51,-1,.87],
 route:[.31,.56,1,.78],
 weight:[.32,.60,-1,.90],
 palm:[.37,.64,1,.92]
}

function cue37(r){
 const a=r.speech33
 const action=Object.hasOwn(gestures37,a.beat37)?a.beat37:'palm'
 const mood=Object.hasOwn(shades37,a.mood37)?a.mood37:'wary'
 const [rise,release,sign,strength]=gestures37[action]
 const insert=a.insert37===true
 const start=insert?Math.max(rise,.4):rise
 const end=insert?Math.max(.62,release):release
 const span=r.voice33?.clip?.[2]||a.span37||5
 const t=seconds36(r),f=clamp(t/Math.max(.05,span),0,1)
 const hold=arc36(f,start,end,.084)*T.MathUtils.smoothstep(t,0,.29)
 return {start,end,sign,strength,mood,action,t,f,span,hold,insert:insert&&f>=.09&&f<.31}
}

function perform37(r,rig,dt){
 const v=rig.look35,{actor,bones,id}=v,skin=actor.skin
 const {action,mood,t,f,span,start,end,hold,sign,strength}=cue37(r)
 const [offset,dip,press,squint,brow,lean,soften]=shades37[mood]
 const motion=v.motion37
 const ease=(name,target,rate=8)=>motion[name]=T.MathUtils.damp(motion[name]??0,target,rate,dt)
 const voice=f<1?r.voice33?.mouth||silent:silent
 const open=voice.open*(1-voice.close)
 const p=ease('voice',open,9)
 const acting=ease('acting',1,11)
 const sw=T.MathUtils.smoothstep
 const glance=arc36(f,start-.033,end-.026,.049)
 const slow=ease('beat',glance,7.5)
 const down=action==='route'?-.011:dip
 const breathe=Math.sin(r.time*(mood==='wary'?2.19:1.56)+id*2)
 const emphasis=arc36(f,end+.06,end+.071,.057)
 const tail=sw(f,.68,.96)
 const flick=Math.tanh(3.4*Math.sin(r.time*.87+id)+Math.sin(r.time*2.86))*.032
 const eyes=ease('eyes',offset*glance*sign,27)
 const tension=ease('press',press*(.39+.61*tail)*(1-open))
 const vulnerable=ease('flinch',+(mood==='hurt')*arc36(f,.15,.53,.14))
 const gaze=ease('gaze',slow*down+vulnerable*.029,14)
 const blink=at=>arc36(t,at,at+.022,.083)
 const shut=Math.max(v.eye.value.z,blink(span*start-.099),blink(span*end+.11),vulnerable*blink(span*end-.14))
 const forward=mood==='resolve'?.034:.011
 const eyeSide=([1,-1,-1][r.speech33.i])*(.058-.043*tail)
 const eyeHeight=.013+.19*slow*(action==='route'?-.37:1)
 const depth=clamp(squint+.093*tension+.036*slow+.024*p,.008,.24)
 v.act36.value.set(acting,depth,Math.max(tension,voice.close),0)
 v.eye.value.set(eyes+eyeSide+flick,eyeHeight+.88*gaze,shut,p)
 const dict=skin.morphTargetDictionary,weights=skin.morphTargetInfluences
 if(dict.Blink!==undefined)weights[dict.Blink]=clamp(shut+depth*.25,0,1)
 if(dict.BrowRaise!==undefined)weights[dict.BrowRaise]=clamp(.034+brow*(1-.41*slow)+p*.18+.115*vulnerable,0,.64)
 if(dict.Smile!==undefined)weights[dict.Smile]=.009+.117*voice.wide+soften*(.19+.81*tail)
 // The short, quiet tilt after a difficult answer lingers through the
 // decision. Old idle animation, breath and phoneme tracks remain active.
 const follow=ease('turn',offset*sign*glance,5)
 bones.chest.rotateY(follow*.18)
 bones.chest.rotateX(ease('lean',lean+.018*breathe-.015*hold))
 bones.neck.rotateY(follow*.33+.16*eyeSide)
 bones.neck.rotateX(.31*gaze)
 bones.head.rotateY(follow*.24+.28*eyeSide)
 bones.head.rotateX(.74*gaze-.095*open+.033*emphasis-forward+.028*vulnerable)
 bones.head.rotateZ(-sign*(.027*slow+.051*vulnerable)+soften*.21)
 // Pull a shoulder inward around a memory, then leave the wrist at rest.
 bones.clavicle_r?.rotateZ(-.036*vulnerable-.027*slow)
 bones.clavicle_l?.rotateZ(.036*vulnerable)
 // Keep both sleeves clear of the insert's sight line. Return control to
 // the speech gesture before it reaches the first mark on the collar.
 const relax=r.speech33.insert37?arc36(f,.071,.306,.077):0
 const gesture=hold*strength
 if(gesture+relax<.004)return
 let right,left
 switch(action){
 case 'wrist':
  right=[-.071,1.35,.287];left=[.035,1.37,.356];break
 case 'keys':
  right=[-.156,1.355+.013*Math.sin(t*5.9),.263]
  motion.touch=hold;break
 case 'heart':
  right=[id===12?-.092:-.05,id===18?1.296:1.35,.238];motion.touch=hold;break
 case 'route':
  left=[.315-.09*hold,1.37+.033*emphasis,.374];break
 case 'weight':
  right=[-.204,1.297,.335];left=[.193,1.308,.336];break
 case 'palm':
  left=[.158,1.344+.024*hold,.39];break
 }
 const pose=(side,point)=>{
  const o=actor.o,dir=side==='r'?-1:1
  const weight=Math.min(1,(point?gesture:0)+relax*.91)
  if(weight<.004)return
  const target=new V(dir*.257,1.024,.132)
  if(point)target.lerp(new V(...point),gesture/(gesture+relax*.91))
  const pole=new V(dir*.44,-1,-.17).applyQuaternion(o.getWorldQuaternion(new T.Quaternion()))
  solve17(bones['upperarm_'+side],bones['lowerarm_'+side],bones['hand_'+side],o.localToWorld(target),pole,weight)
  const hand=bones['hand_'+side]
  hand.rotateX((action==='palm'?-.43:-.18)*weight)
  hand.rotateZ(dir*(action==='weight'?.17:.36)*weight)
  hand.rotateY(-dir*(action==='wrist'?.49:action==='palm'?.68:.23)*weight)
 }
 pose('r',right);pose('l',left)
}

function cut37(r,h,angle,dt){
 const frame=cut36(r,h,angle,dt)
 const {action,mood,f,hold,insert}=cue37(r),line=r.speech33
 frame.insert37=insert
 const dir=[1,-1,-1][line.i],ease=T.MathUtils.smoothstep
 const pace=ease(frame.age,0,3.6)
 const close=ease(f,.53,.97)
 const tilt=action==='route'?.52:1
 const reveal=(frame.reveal37=T.MathUtils.damp(frame.reveal37||0,hold*tilt,6,dt))
 const lean=mood==='hurt'?.056:mood==='resolve'?.039:.016
 const narrow=clamp(1.23/r.c.aspect,1,1.38)
 frame.arm=1.39-.069*pace-lean*close+.047*reveal
 frame.side=dir*(.116-.055*pace-.022*close)
 frame.cheat=dir*(.079-.021*pace)*Math.min(1,r.c.aspect/1.48)
 frame.y-=.018+.031*reveal
 frame.aim-=.021+.073*reveal-.026*close
 frame.fov=(29.7-1.78*pace-1.23*close+1.99*reveal)*narrow
 frame.focus=Math.hypot(frame.arm,frame.side)-.105-.037*reveal
 const lamp=r.room.eye34
 if(lamp){
  lamp.color.setHex({wary:0xffd8b1,open:0xffc99c,hurt:0xffddc0,resolve:0xe5f1ff}[mood])
  lamp.intensity*=mood==='hurt'?.906:mood==='open'?1.083:1
 }
 return frame
}

// A short cutaway during the prop's own line. Bind the eye point to the
// actual object, including cabin roll and the animated chest, instead of
// using a still image or rendering an enlarged duplicate of the piece.
function detailShot37(r,rig,frame){
 const v=rig?.look35,tag=v?.charm37
 if(!tag)return
 const h=v.id===18?-8:v.id===17?-38:-42
 const p=tag.localToWorld(new V(0,h,8))
 const q=tag.getWorldQuaternion(new T.Quaternion())
 const arm=v.id===18?.266:.337
 const drift=T.MathUtils.smoothstep(frame.age,0,3)
 const side=v.id===18?-.033:.084-.017*drift
 const offset=new V(side,.028-.014*drift,arm).applyQuaternion(q)
 const c=r.c
 c.position.copy(p).add(offset)
 c.lookAt(p)
 c.fov=(v.id===12?30.4:25.8)*clamp(.91/c.aspect,1,1.42)
 c.updateProjectionMatrix()
 frame.focus=offset.length()
}
