import * as T from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import city from './city.json'
import {story,avatars} from './bundle.json'
const $=id=>document.getElementById(id),ui=$('ui'),tags=$('tags'),names=['Mara','Dr. Rowan','Lev','Jett','Vale'],places=['Salvage Quay','Memory Clinic','The Sixth Cup','Tideway Flats','City Hall'],colors=[0xffad57,0x3efcfc,0xff5544,0xef82ff,0x63faff],clamp=T.MathUtils.clamp
let timer
function tip(t){$('msg').textContent=t;clearTimeout(timer);timer=setTimeout(()=>$('msg').textContent='',3300)}
const scene=new T.Scene(),cam=new T.PerspectiveCamera(39,1,.08,86),renderer=new T.WebGLRenderer({antialias:true}),V=T.Vector3
document.body.appendChild(renderer.domElement)
function resize(){cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();renderer.setPixelRatio(Math.min(1.5,devicePixelRatio));renderer.setSize(innerWidth,innerHeight)}
window.onresize=resize;resize();scene.background=new T.Color(0x152a41);scene.fog=new T.FogExp2(0x154454,.063)
const pool={},cube=new T.BoxGeometry(),cyl=new T.CylinderGeometry(.5,.5,1,20),temp=new T.Object3D()
for(let [g,x,y,z,w,h,d,c,t,a] of city){if(g==="FloodWall"&&z>5)continue;let k=c+t+(['Ferry','Taxi'].includes(g)?g:'');let v=pool[k]??={c,t,g,list:[]};temp.position.set(x,y,z);temp.scale.set(w,h,d);temp.rotation.x=a;temp.updateMatrix();v.list.push(temp.matrix.clone())}
let fleet=[[],[]]
for(let {c,t,g,list} of Object.values(pool)){
 let mat=c[0]=='!'?new T.MeshBasicMaterial({color:'#'+c.slice(1)}):new T.MeshStandardMaterial({color:'#'+c,metalness:.28,roughness:.32})
 let m=new T.InstancedMesh(t?cyl:cube,mat,list.length);list.forEach((a,i)=>m.setMatrixAt(i,a));scene.add(m);if(g=='Taxi'||g=='Ferry')fleet[+(g=='Ferry')].push(m)
}
let sun=new T.DirectionalLight(0xffc088,.86);sun.position.set(4,9,5);scene.add(sun,new T.HemisphereLight(0x9bdcff,0x473248,.75))
function texture(draw){let el=document.createElement('canvas');el.width=512;el.height=128;draw(el.getContext('2d'));let t=new T.CanvasTexture(el);t.colorSpace=T.SRGBColorSpace;return t}
let flare=texture(ctx=>{ctx.scale(4,1);let gr=ctx.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'#fff');gr.addColorStop(.3,'#ffffff55');gr.addColorStop(1,'#ffffff00');ctx.fillStyle=gr;ctx.fillRect(0,0,128,128)})
function haze(x,y,z,w,h,col,opacity,ground=false,black=false){
 let opt={map:flare,color:col,transparent:true,depthWrite:false,opacity,blending:black?T.NormalBlending:T.AdditiveBlending}
 let m=ground?new T.Mesh(new T.PlaneGeometry(),new T.MeshBasicMaterial(opt)):new T.Sprite(new T.SpriteMaterial(opt))
 if(ground)m.rotation.x=-Math.PI/2;m.position.set(x,y,z);m.scale.set(w,h,1);scene.add(m);return m
}
for(let i=0;i<5;i++){
 let x=(i-2)*8,c=colors[i],l=new T.PointLight(c,62,8);l.position.set(x,2.7,-1.9);scene.add(l)
 let map=texture(ctx=>{ctx.fillStyle='#041426';ctx.fillRect(0,0,512,128);ctx.fillStyle=ctx.shadowColor='#'+c.toString(16).padStart(6,'0');ctx.shadowBlur=13;ctx.font='bold 74px sans-serif';ctx.textAlign='center';ctx.fillText(places[i].toUpperCase(),256,89,480)})
 let sign=new T.Mesh(new T.PlaneGeometry(5.7,1.15),new T.MeshBasicMaterial({map}));sign.position.set(x,3.94,-2);scene.add(sign)
 haze(x,3.75,-1.9,9,3,c,.38);haze(x,1,-2,6,6,c,.13)
 for(let j=0;j<35;j++)haze(x+Math.random()*4-2,.072,Math.random()*6-1,Math.random()*1.6,.06+Math.random()*.17,c,.3,true)
 haze(x,.073,1,4,9,c,.2,true);haze(x-3.85,3.65,2.7,2,2,0xffcc83,.6)
}
let rain=new Float32Array(950*6);for(let i=0;i<rain.length;i+=6){rain[i]=Math.random()*56-28;rain[i+1]=Math.random()*11;rain[i+2]=Math.random()*17-6}
let rg=new T.BufferGeometry();rg.setAttribute('position',new T.BufferAttribute(rain,3));let drops=new T.LineSegments(rg,new T.LineBasicMaterial({color:0xbad7ed,opacity:.31,transparent:true,depthWrite:false}));drops.frustumCulled=false;scene.add(drops)
import {Reflector} from 'three/examples/jsm/objects/Reflector.js'
const wet=new Reflector(new T.PlaneGeometry(56,10.04),{textureWidth:768,textureHeight:384,clipBias:.0009,multisample:0})
wet.rotation.x=-Math.PI/2;wet.position.set(0,.071,1.3);scene.add(wet)
const wm=wet.material
wm.transparent=true;wm.depthWrite=false;wm.uniforms.phase={value:0}
wm.vertexShader='varying vec2 pavement;\n'+wm.vertexShader.replace('vUv = textureMatrix','pavement=position.xy;vUv = textureMatrix')
wm.fragmentShader=`
 uniform float phase;
 varying vec2 pavement;
 float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 float sm(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(h21(i),h21(i+vec2(1.,0.)),f.x),mix(h21(i+vec2(0.,1.)),h21(i+1.),f.x),f.y);}
`+wm.fragmentShader.replace(/vec4 base = texture2DProj[^]*?1\.0 \);/,`
 vec2 q=pavement;
 float oil=sm(q*vec2(.94,1.55))*.54+sm(q*4.)*.29+sm(q*13.)*.17;
 float grit=sm(q*170.);
 vec2 drop=q*4.5,dc=floor(drop),off=fract(drop)-.5;
 float life=fract(phase*1.68+h21(dc)*12.);
 float rip=sin((length(off)-life*.48)*72.)*(1.-life)*smoothstep(.10,.0,abs(length(off)-life*.48));
 vec2 coord=vUv.xy/vUv.w+vec2((grit-.5)*.005,(sm(q*vec2(30.,115.))-.5)*.04)+off*rip*.051;
 vec3 value=vec3(0.);
 for(int j=-2;j<=2;j++)value+=texture2D(tDiffuse,coord+vec2(.0008,.008)*float(j)*(1.-oil)).rgb*.2;
 vec3 base=vec3(.002,.005,.009)*(1.+grit*2.)+value*(.17+.61*smoothstep(.28,.77,oil));
 gl_FragColor=vec4(base,.39+.48*smoothstep(.27,.71,oil));
`.replace('smoothstep(.10,.0,','1.-smoothstep(.0,.10,').replace('*(1.-life)*1.-smoothstep','*(1.-life)*(1.-smoothstep').replace('life*.48));','life*.48)));'))
// Architectural details and glass signage
function lightbox(x,y,z,w,h,lines,ink,bg,vertical=false){
 let e=document.createElement('canvas');e.width=vertical?200:1000;e.height=vertical?1000:420
 let c=e.getContext('2d');c.fillStyle=bg;c.fillRect(0,0,e.width,e.height)
 c.strokeStyle=ink;c.lineWidth=5;c.strokeRect(12,12,e.width-24,e.height-24);c.fillStyle=ink;c.shadowBlur=12;c.shadowColor=ink
 c.textAlign='center';if(vertical){c.font='bold 125px sans-serif';Array.from(lines).forEach((v,i)=>c.fillText(v,100,160+205*i))}else{
 c.font='bold 195px sans-serif';c.fillText(lines[0],500,245,915);c.font='bold 53px monospace';c.fillText(lines[1],500,360,890)}
 c.shadowBlur=0;c.fillStyle='#0004';for(let i=0;i<e.height;i+=7)c.fillRect(0,i,e.width,2)
 let map=new T.CanvasTexture(e);map.colorSpace=T.SRGBColorSpace
 let m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,side:T.DoubleSide}));m.position.set(x,y,z);scene.add(m);return m
}
for(let i=0;i<5;i++){
 let x=i*8-16,col=['#ffb354','#72fcff','#ff7549','#fdbd76','#81cedd'][i]
 lightbox(x+2.99,5.91,-3.09,.93,3.51,['DIVE','MIND','BAR','RENT','CITY'][i],col,'#04151d',true)
 lightbox(x-1.95,1.5,-3.98,1.41,.69,[['SUBSEA','DIVE  /  24H'],['REVIEW','MEMORY  LAB'],['NIGHTS','AFTER  HOURS'],['District 09','FLAT  09'],['REGISTRY','ARRIVALS']][i],col,'#14272a')
 lightbox(x-.12,6.57,-3.52,4.42,1.66,[['TIDE 09','FLOOD  INDEX     + 1.9'],['ARCHIVE','DO  YOU  REMEMBER'],['LAST BOAT','LAST  FERRY     23:59'],['COME HOME','A  LIGHT  IS  ON'],['QUIET ZONE','SILENCE   •   06']][i],i%2?'#faeccc':'#ffc483',i%2?'#136569':'#8c2816')
 lightbox(x+.05,1.45,-3.89,.92,.42,['0'+(i+1),'D I S T R I C T'],col,'#111619')
 haze(x+2.98,5.7,-2.99,2.7,6,colors[i],.29)
}
const cableMat=new T.MeshStandardMaterial({color:0x0a1318})
for(let x=-24;x<24;x+=8)for(let k=0;k<4;k++){
 let pts=Array.from({length:17},(_,j)=>new V(x+j/2,5.68+k*.29-(.75+k*.13)*Math.sin(Math.PI*j/16),-1.8-k*.24))
 scene.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),24,k===1?.033:.016,5,false),cableMat))
}
let steam=[]
for(let x=-16;x<=16;x+=8){
 for(let j=0;j<5;j++)steam.push([haze(x-2.31,.13,-1,3.8,2,0x7a9da2,.13),x,j])
 let glint=haze(x,3.22,-1.92,12,.13,colors[(x+16)/8],.42)
}
let keylight=new T.PointLight(0xffce9d,11,5),backlight=new T.PointLight(0x62e5ff,27,5)
scene.add(keylight,backlight)
function photography(now,center){
 let time=now*.001;wm.uniforms.phase.value=time;wet.visible=cinema&&room<0&&cam.position.y>.1
 keylight.position.copy(center).add(new V(-1.25,2.32,1.32))
 backlight.position.copy(center).add(new V(1.2,2.12,-1.04))
 keylight.intensity=room>=0?0:focus||title||exhibit?8:3;backlight.intensity=room>=0?0:focus||title||exhibit?19:10
 for(let [m,x,j] of steam){let f=(time*.175+j*.2+x+26)%1;m.position.set(x-2.65+f*1.63+.23*Math.sin(time+x+j),.13+f*2.3,-1.88+f*.88);m.scale.set(2+f*4,1+3*f,1);m.material.opacity=Math.sin(Math.PI*f)*.19}
}


let actors=[],hero,labels=[],target=null,keys={},walk=0,modal=true,zoom=1,focus=0,ride=null
async function init(){
 for(let [i,a] of avatars.entries()){
  let result=await new GLTFLoader().parseAsync(Uint8Array.from(atob(a),v=>v.charCodeAt(0)).buffer,'')
  let obj=result.scene,mixer=new T.AnimationMixer(obj);obj.userData.mixer=mixer
  obj.userData.actions=Object.fromEntries(result.animations.map(c=>[c.name,mixer.clipAction(c)]))
  obj.traverse(m=>{if(m.isSkinnedMesh){m.frustumCulled=false;obj.userData.skin=m}})
  obj.userData.fabric=tailor(obj.userData.skin,i)
  let sh=haze(0,.076,0,1.7,.93,0,1,true,true);obj.userData.shadow=sh;actors.push(obj);scene.add(obj)
  obj.position.set(i?(i-3)*8:1,.07,i?-.66:2.45);obj.rotation.y=i?.38:-.22
  if(i){let e=document.createElement('button');e.className='label';tags.append(e);e.onclick=()=>go(i-1);labels.push(e)}
 }
 await prepare11();hero=actors[0];actorMount.add(hero);buildBoroughs();build5();build7();loadSave();intro();frame()
}
const dir=new V(),ray=new T.Raycaster()
renderer.domElement.onclick=e=>{if(modal||ride)return;ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam)
 let h=ray.intersectObjects(actors.slice(1),true)[0];if(h)return go(Math.round(h.point.x/8)+2)
 let p=ray.ray.intersectPlane(new T.Plane(new V(0,1,0),0),new V());if(p&&district>=0){target={x:clamp(p.x,district>=3&&district<11?-6.65:-11,district>=3&&district<11?6.65:11),z:clamp(p.z-islandZ(district),.24,5.6)};return}if(p)target={x:clamp(p.x,-19,19),z:clamp(p.z,-1.1,5.95)}}
window.onwheel=e=>{if(!modal)zoom=clamp(zoom+e.deltaY*.001,.55,1.5)}
window.onkeydown=e=>{keys[e.key.toLowerCase()]=true;if(bay){if(!e.repeat&&e.key==='Escape'){if(bay.mode==='display')exit11();else if(bay.mode==='inside'&&bay.active&&!bay.idle)pause11();else show11(bay.i)}else if(!e.repeat&&e.key.toLowerCase()==='e')bay.mode==='attack'?decoy11():use11();return}if(run8){if(!e.repeat&&e.key==='Escape')garage8(run8.id);else if(!e.repeat&&e.key.toLowerCase()==='e')inspect8();return}if(ride?.manual&&e.key.toLowerCase()==='e'&&!e.repeat){disembark();return}if(e.repeat||ride)return
 if(e.key=='Escape'&&modal&&canExit)world()
 if(modal)return
 if(e.key.toLowerCase()==='h')return show11(2)
 if(e.key.toLowerCase()==='v')return garage8(district>=20?district-11:13)
 if(e.key.toLowerCase()==='b')return directory5()
 if(e.key.toLowerCase()==='m')return atlas7()
 if(e.key.toLowerCase()==='o')return societies7()
 if(district>=11){if(e.key.toLowerCase()==='e')walk7(clamp(Math.round(hero.position.x/8)+1,0,2));return}
 if(district>=3){if(e.key.toLowerCase()==='e')walk5(clamp(Math.round(hero.position.x/4.35)+1,0,2));return}
 if(e.key.toLowerCase()==='f')return board4();if(e.key.toLowerCase()==='e'&&district>=0)return approach(clamp(Math.round(hero.position.x/8)+1,0,2));if(e.key.toLowerCase()=='e')go(clamp(Math.round(hero.position.x/8)+2,0,4))
 if(e.key.toLowerCase()=='q')book()
}
window.onkeyup=e=>keys[e.key.toLowerCase()]=false;window.onblur=()=>keys={}
function go(i){leaveArea();target={x:8*(i-2)+.74,z:.17,i}}
let last=performance.now(),title=true
function frame(){
 requestAnimationFrame(frame);let now=performance.now(),dt=Math.min(.075,(now-last)/1000);last=now
 if(bay)return update11(now,dt)
 if(run8)return drive8(now,dt)
 let p=hero.position,prev7=p.x,moving=false
 if(ride){
  transport(p,dt)
 }else if(!modal){
  let a=+(keys.d||keys.arrowright||0)-(keys.a||keys.arrowleft||0),b=+(keys.s||keys.arrowdown||0)-(keys.w||keys.arrowup||0)
  if(a||b){target=null;dir.set(a+.4*b,0,b-.4*a).normalize()}else if(target){dir.set(target.x-p.x,0,target.z-p.z);if(dir.length()<.17){let i=target.i,st=target.station;target=target.next7||null;dir.set(0,0,0);if(st!=null){if(district>=11)action7(st);else if(district>=3)visit5(st);else investigate(st)};if(i!=null){hero.rotation.y=-.19;talk(i,0)}}else dir.normalize()}else dir.set(0,0,0)
  if(dir.lengthSq()){moving=true;hero.rotation.y=Math.atan2(dir.x,dir.z);p.addScaledVector(dir,Math.min(target?Math.hypot(target.x-p.x,target.z-p.z):1,dt*(keys.shift?6:3)));p.x=clamp(p.x,-19,19);p.z=clamp(p.z,-1.13,5.95);walk+=dt*10}
 }
 if(district>=11){
 p.x=clamp(p.x,-11.45,11.45);p.z=clamp(p.z,.21,5.68)
 if(district>=14&&p.z<2.31&&Math.abs(Math.abs(p.x)-4)<.31){
 let side=prev7<0?-1:1
 if(Math.abs(Math.abs(prev7)-4)<.31){p.z=2.32;if(target)target=null}
 else p.x=side*(Math.abs(prev7)<4?3.68:4.32)
 if(target&&!target.next7&&target.station==null)target=null
 }
 }else if(district>=3){p.x=clamp(p.x,-6.7,6.7);p.z=clamp(p.z,.21,5.7)}else if(district>=0){p.x=clamp(p.x,-11,11);p.z=clamp(p.z,.21,5.7)}
 if(district<0&&!ride&&!modal){
 let cx=fleet[0][0].position.x-6
 if(Math.abs(p.x-cx)<2.53&&Math.abs(p.z-1.55)<1.29){
  if(target){p.z=.24;if(target.i==null&&Math.abs(target.x-cx)<2.53&&target.z>.25&&target.z<2.85)target=null}
  else if(2.53-Math.abs(p.x-cx)<1.29-Math.abs(p.z-1.55))p.x=cx+(p.x>cx?2.54:-2.54)
  else p.z=p.z>1.55?2.86:.24
 }
}
let f=moving?Math.sin(walk):0
 actors.forEach((o,i)=>animateActor(o,i,dt,now,moving))
 actors.forEach((o,i)=>{o.userData.shadow.position.set(o.position.x,.077,o.position.z);o.userData.shadow.visible=o.visible;o.position.y=.072+.006*Math.sin(now*.002+i)+(i?0:Math.abs(f)*.035)})
 let reverse=!!focus&&playing?.speaker===0&&!voice.paused;hero.visible=(!focus||reverse)&&!ride;hero.userData.shadow.visible=hero.visible;let center=focus&&!reverse?actors[focus].position:p,dist=title?.235:focus?.302:zoom
 cam.position.set(center.x+3.1*dist,center.y+(title?2.45:focus?2.05:4.25)*dist+.98,center.z+9.3*dist)
 if(title||focus){
 if(reverse){
 let ox=Math.sin(hero.rotation.y),oz=Math.cos(hero.rotation.y)
 cam.position.set(center.x+ox*1.52+.05,1.63,center.z+oz*1.52)
 cam.lookAt(center.x-.37*oz,1.52,center.z+.37*ox)
 }else{
 cam.position.set(center.x+(title?.54:.48),1.64,center.z+(title?1.59:1.66))
 cam.lookAt(center.x-Math.max(.36,Math.min(.58,340/innerWidth*1.45))*dist*(title?4.28:3.38)*cam.aspect,1.47,center.z)}
}else cam.lookAt(center.x-(modal?1.65:0)*dist,1.2,center.z);lamp.visible=room>=0;drops.visible=room<0
 if(room>=0){
 let x=(room-2)*13;lamp.position.set(x,2.9,38);lamp.color.setHex(colors[room])
 cam.position.set(x+[3.7,1.65,2.7][view], [4.6,3.8,2.7][view],38+[7.8,4.85,2.75][view])
 cam.lookAt(x-1.4,1,[38,38,35.8][view])
 }
 if(exhibit){
 cam.position.set(1,1.21,4.69);cam.lookAt(1-Math.min(1.14,cam.aspect*.59),.956,1.3)
 }
 photography(now,exhibit?actors[exhibit.i].position:center);scene4(now);scene5(now);draw7(now)
 labels.forEach((el,i)=>{let pt=actors[i+1].position.clone();pt.y+=2.28;pt.project(cam);el.style.left=(pt.x+1)*50+'%';el.style.top=(1-pt.y)*50+'%';el.hidden=district>=0||modal||ride||pt.z>1||Math.abs(pt.x)>.97})
 for(let i=0;i<rain.length;i+=6){rain[i+1]-=dt*10;if(rain[i+1]<0)rain[i+1]+=11;rain[i+3]=rain[i]+.035;rain[i+4]=rain[i+1]+.27;rain[i+5]=rain[i+2]}
 rg.attributes.position.needsUpdate=true;renderCity(now)
}
let s,canExit=false,picks=[],acts=[],slot='ebb09en11'
const fresh=()=>({leads9:Array(8).fill(0),choice9:Array(8).fill(0),runs8:Array(17).fill(0),scans:Array(8).fill(0),owners:Array(8).fill(0),used:Array(8).fill(0),rpg:blank4(),ch:0,notes:[],done:[],choices:[],boards:{},total:0,help:0,end:false,solved:false})
const chapter=()=>story[s.ch],info=()=>chapter()[0],num=()=>String(s.ch+1).padStart(2,'0')
function save(){try{localStorage.setItem(slot,JSON.stringify(s))}catch{tip('Local storage unavailable. Export your save.')}}
function loadSave(){try{s=JSON.parse(localStorage.getItem(slot)||localStorage.getItem('ebb09en10')||localStorage.getItem('ebb09en9')||localStorage.getItem('ebb09en8')||localStorage.getItem('ebb09en7')||localStorage.getItem('ebb09en6')||localStorage.getItem('ebb09v5')||localStorage.getItem('ebb09v4')||localStorage.getItem('ebb09v1'))||fresh();normalize5(s);s.rpg=campaignState(s)}catch{s=fresh()}}
function btn(label,fn,cl=''){return '<button class="'+cl+'" data-id="'+(acts.push(fn)-1)+'">'+label+'</button>'}
ui.onclick=e=>{let b=e.target.closest('button');if(b)acts[b.dataset.id](b)}
function panel(k,h,txt,exit=true,wide=false){
 finishLine();modal=true;target=null;canExit=exit
 ui.innerHTML='<section class="sheet '+(wide?'wide':'')+'"><small>'+k+'</small><h2>'+h+'</h2>'+txt+(exit?'<div class=row>'+btn('Back  Esc',world)+'</div>':'')+'</section>'
}
function intro(){leaveArea();room=-1;title=true;focus=0;acts=[];let started=state().role>=0||s.choices.length||s.notes.length||s.done.length||s.choice9.some(Boolean)||s.runs8.some(Boolean)
 panel('D I S T R I C T    0 9  / V11 EN','<h1>The Ebb Line</h1>','<p>District 09 · South Seawall   <em>23:12</em></p>A locker sealed seven years ago spits out a wet cassette.<br>You put on the headphones and hear your own voice.<div class=row>'+btn(started?'Continue':'Start night shift →',()=>{title=false;s.end?ending():dispatch4()},'primary')+btn('Transit • H',()=>show11(2))+btn('The Borrowed Hour',case10)+btn('After hours',()=>nightMap())+btn('New fleet',()=>garage8(13))+btn('New faces',()=>album(0))+btn('Cast gallery',()=>preview())+btn('Load save',()=>$('load').click())+(started?btn('New game',reset):'')+'</div><p class=quiet>Detective  RPG / 14 buildings · English edition · Offline</p>',false)}
function reset(){panel('09 / RESET','Replace your progress?','<div class=row>'+btn('Export first',download)+btn('Cancel',intro)+btn('Reset and start',()=>{s=fresh();save();title=false;hero.position.set(1,.07,2.45);dispatch4()})+'</div>',false)}
function download(){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(s)],{type:'application/json'}));a.download='D09-EN-'+num()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
$('load').onchange=async e=>{try{let v=JSON.parse(await e.target.files[0].text());if(!Number.isInteger(v.ch)||!story[v.ch]||!['choices','done','notes'].every(k=>Array.isArray(v[k])&&v[k].every(n=>Number.isInteger(n)&&n>=0&&n<5))||(v.finds!==undefined&&(!Array.isArray(v.finds)||!v.finds.every(j=>Number.isInteger(j)&&j>=0&&j<14)))||typeof v.boards!='object'||!Number.isInteger(v.total)||!Number.isInteger(v.help))throw 0;if(v.choices.some(n=>n>1)||v.choices.length!==v.ch+Number(!!v.end)||!v.boards)throw 0
 for(let [i,b] of Object.entries(v.boards)){
  if(!/^[0-4]$/.test(i)||!Number.isInteger(b.n)||b.n<4||b.n>8||typeof b.pipe!='boolean'||![b.cells,b.goal].every(a=>Array.isArray(a)&&a.length===b.n*b.n&&a.every(x=>Number.isInteger(x)&&x>=0&&x<=(b.pipe?15:2))))throw 0
 }
 if(!Number.isInteger(v.ch)||v.end&&v.ch!==13||v.solved!==undefined&&typeof v.solved!=='boolean'||typeof v.end!=='boolean')throw 0
 normalize5(v);v.rpg=campaignState(v);s=v;save();intro()}catch{tip('Invalid save file')}e.target.value=''}
function brief(){leaveArea();acts=[];focus=0;let [h,t,txt,q]=info()
 panel(acts4[stage()]+' / Chapter  '+num()+'  / '+t,h,'<p>'+txt+'</p><p><em>'+q+'</em></p>'+(s.ch?'':'<p class=quiet>Click a name or choose a destination on the map. Follow up for evidence. Restore one signal, then pair two supporting records. A technician can help. Press B to visit buildings or F for fieldwork.</p>')+'<div class=row>'+btn('Enter district',world,'primary')+btn('New districts',atlas7)+btn('Field case · '+nowCase()[2],board4)+btn('Casebook',book)+'</div>',false)}
function world(){finishLine();room=-1;if(district>=11)return arrive7();if(district>=3)return room5();if(district>=0)return districtWorld();
 if(s.end)return ending();focus=0;title=false;modal=false;acts=[];canExit=false
 labels.forEach((e,i)=>e.textContent=(s.done.includes(i)?'◆ ':s.notes.includes(i)?'◇ ':'+ ')+names[i])
 ui.innerHTML='<div class=hud><small>District 09  / '+num()+' '+info()[0]+' · '+info()[1]+'</small>'+info()[3]+'</div><div class=menu>'+btn('Fleet V',()=>garage8(9))+btn('Transit • H',()=>show11(2))+btn('The Borrowed Hour',case10)+btn('After hours',()=>nightMap())+btn('New districts M',atlas7)+btn('Buildings B',directory5,'primary')+btn('Fieldwork F',board4)+btn('Contacts',connections)+btn('Skills',profile)+btn('Map',map)+btn('Inspect '+(s.finds?.length||0),()=>inside(field[s.ch][0]))+btn('Casebook Q '+s.notes.length+'/5',book)+btn('Briefing',brief)+btn('Save',menu)+btn('Options',settings4)+'<span>WASD Move Shift Sprint E Talk · Scroll to zoom</span></div>'
}
function menu(){panel('09 / SAVE','Progress','Saved in this browser. Export before switching devices or moving the file.<div class=row>'+btn('Export  JSON',download)+btn('Load',()=>$('load').click())+btn('Title screen',intro)+'</div>')}
function map(){
 panel('09 / TRANSIT','Seawall transit','<p class=quiet>Walk to a witness or take a ride to a nearby stop.</p><div class=row>'+btn('Drive cab',()=>drive(0))+btn('Pilot ferry',()=>drive(1))+'</div>'+names.map((n,i)=>'<div class=row>'+btn(places[i]+' · '+n,()=>{world();go(i)})+btn('Cab',()=>travel(i,0))+btn('Ferry',()=>travel(i,1))+btn('Enter',()=>inside(i))+'</div>').join(''))
}
function travel(i,id){world();target=null;hero.visible=false;hero.position.z=id?9:1.55;ride={id,start:hero.position.x,end:(i-2)*8,t:0};ui.innerHTML=''}
const echoes=[
 [0,'I kept the case. If you change your mind, come to the quay.','Keep the receipt. The holes tell you more than the print.'],
 [2,'Back door is open. Two new entries in that ledger you saved.','Everybody pays cash since you turned in the names. You too?'],
 [1,'The sample is salty. Look at the frost on the rim.','I scrubbed the jar. I still remember the name.'],
 [3,'Pager working? Good. One route still open.','That half ticket cost me eighteen flights of stairs.'],
 [0,'The lady upstairs let me in with your key.','The seal is intact. Someone swam in from below.'],
 [4,'The man who lined up twice took one breakfast.','When the new card stopped working somebody split breakfast in two.'],
 [2,'Three short, two long. Hear it coming back down the street?','Without the code I spent all night testing lamps.'],
 [3,'The neighbors sorted the list. Non-swimmers first.','Nobody had time to pack. I went back for them.'],
 [1,'Someone recognized a surname. Other patients stopped coming.','No names. I let them in when the code matched.'],
 [2,'Got my hand back. First thing it did was pour out my drink.','Opening bottles left-handed now. Still no word from the clinic.'],
 [0,'So quiet down there. First time I could hear you scared.','Jett found writing on the shaft wall. I carved it on my first dive.'],
 [4,'Two whole pads of ink for the revote. Nobody complained.','The clerk punched the ballot and admitted he got the count wrong.'],
 [1,'You walk softer since you heard it. Afraid to wake someone?','The delegates shared the headphones. They had to sit close.']
]
function talk(i,k){speechTime=performance.now()/1000+(k===2?0:4.4);
 acts=[];focus=i+1;let l=chapter()[1+i],e=echoes[s.ch-1],extra=e&&e[0]===i?'<p><em>'+e[1+s.choices[s.ch-1]]+'</em></p>':''
 if(k===2&&!s.notes.includes(i)){s.notes.push(i);save()}
 panel(places[i]+'  / '+num(),names[i],k<2?(k===0?extra:'')+'<p class=quiet>ELI  '+l[k*2]+'</p><p>'+l[k*2+1]+'</p><div class=row>'+btn(k?('Log · '+l[4]):l[2],()=>talk(i,k+1),'primary')+'</div>':'<strong>'+l[4]+'</strong><p>'+l[5]+'</p><div class=row>'+(!s.done.includes(i)?btn('Repair signal',()=>puzzle(i),'primary'):'')+btn('Open casebook',book)+btn('Private channel',()=>bond(i))+'</div>')
 if(k<2)conversation(i,k)
}
function book(){leaveArea();picks=[];notebook()}
function notebook(){
 focus=0;acts=[]
 let l=chapter(),h=info()
 panel('CASE '+num()+' /  Evidence  '+s.notes.length+' · Restored  '+s.done.length,h[3],'<div class=quiet>Select two records that support each other. Restore at least one before submitting.</div>'+s.notes.map(i=>'<div class=row>'+btn((picks.includes(i)?'✓ ':'')+l[i+1][4]+' · '+names[i],()=>{if(picks.includes(i))picks.splice(picks.indexOf(i),1);else{if(picks.length==2)picks.shift();picks.push(i)}notebook()},picks.includes(i)?'on':'')+(s.done.includes(i)?'<em>◆ Restored</em>':btn('Repair',()=>puzzle(i)))+'</div><div class=quiet>'+l[i+1][5]+'</div>').join('')+'<div class=row>'+btn(s.solved?'Resume decision':'Submit theory',check,'primary')+btn('Hint',()=>tip('Ask '+h[4].split('').map(n=>names[n]).join(' and ')+'.'))+btn('History',historyLog)+btn('Fieldwork',board4)+btn('Map',map)+'</div>',true,true)
}
function historyLog(){panel('ARCHIVE / '+s.total+'  manual repairs','Decisions',(s.finds??[]).map(j=>'<p>◆ '+field[j][1]+' '+field[j][6]+'</p>').join('')+s.choices.map((a,i)=>'<p><strong>'+story[i][0][0]+'</strong> '+story[i][0][5+a]+'<br>'+story[i][0][7+a]+'</p>').join('')||'No decisions yet.')}
function check(){
 if(s.solved)return choice()
 if(!s.done.length)return tip('Repair one signal in the casebook first.')
 if([...picks].sort().join('')!=info()[4])return tip('These records do not line up. Try a hint.')
 let t=chapter()[6];panel('09 / Cross-check',t[0],'<div class=stack>'+t.slice(1,4).map((v,i)=>btn(v,()=>{if(i!=t[4])return tip('The accounts still conflict. Try again.');s.solved=true;save();choice()})).join('')+'</div>')
}
function choice(){panel('09 / '+num(),info()[0],'<p>'+chapter()[6][5]+'</p><p class=quiet>This decision saves and closes the current field case. Check expiring requests first.</p><div class=stack>'+[0,1].map(a=>btn(info()[5+a],()=>decide(a))).join('')+'</div>'+row4(btn('Check requests',connections),btn('Review field case',board4)))}
function decide(a){
 leaveArea();let txt=info()[7+a]+turn4(a);s.choices.push(a);s.end=s.ch===story.length-1;if(!s.end)s.ch++;s.notes=[];s.done=[];s.boards={};s.solved=false;save()
 panel('09 / Saved','Turning tide','<p>'+txt+'</p>'+btn('Continue →',s.end?ending:dispatch4,'primary'),false)
}
function ending(){
 let a=s.choices,reach=[0,3,6,7,11].filter(i=>a[i]===0).length,connect=reach>=3
 let [h,txt]=[
 ['A Warm Meal','Nine of the seventy-six cups stay silent. You leave them unanswered. A patrol boat checks the addresses. At dawn someone sets a table on the quay and keeps a pot of porridge warm for the late arrivals.'],
 ['Counterpoint','The bell travels round the district on lines spliced by neighbors. Some want boats. Some want to stay. Renn wants the rest of today. Tomorrow you owe him breakfast.'],
 ['The Night Light','The gates close on time. Every home gets a key, but the locks only turn from outside. You take the night shift and knock on seventy-six doors. Next morning someone knocks back.'],
 ['The Roster','The heat stays on. Neighbors bring their own roster to the gatehouse. Vale surrenders the master key. No permanent names on this list. Just a note anyone can peel off.']
 ][2*a[13]+Number(connect)]
 panel('District 09  / Epilogue',h,'<p>'+txt+'</p><p>'+(a[5]?'The clinic gives Renn a temporary card. He fills in his own name.':'Two cards arrive at the flat. You leave one outside for him.')+'</p><p>'+(s.total>=28?'Your repaired signals open the sound archive. Visitors hear the sea hitting the locker door.':'The old locker reopens. Its first customer collects a pair of dry shoes.')+'</p>'+aftermath()+'<small>Manual repairs  '+s.total+'  / Assisted  '+s.help+'</small><div class=row>'+btn('Title screen',intro)+btn('Export save',download)+'</div>',false)
}
const rotate=x=>(x<<1&15)|(x>>3)
function make(i){
 let seed=9125+s.ch*83+i*367,r=()=>(seed=seed*16807%2147483647)/2147483647
 let n=4+Math.floor(s.ch/4)+(i===4?1:0),pipe=(i+s.ch)%2===1,len=n*n,goal=Array(len).fill(0),cells=goal.slice()
 if(pipe){
  let visited=new Set()
  function visit(j){visited.add(j);let ds=[0,1,2,3];while(ds.length){let d=ds.splice(Math.floor(r()*ds.length),1)[0],q=j+[-n,1,n,-1][d];if(q<0||q>=len||visited.has(q)||d===1&&q%n===0||d===3&&j%n===0)continue;goal[j]|=1<<d;goal[q]|=1<<((d+2)%4);visit(q)}}
  visit(0);cells=goal.map(v=>{for(let k=Math.floor(r()*4);k>0;k--)v=rotate(v);return v})
 }else goal=goal.map(()=>Number(r()<.57))
 return {n,pipe,goal,cells}
}
const runs=a=>a.map(x=>x===1?'1':'0').join('').split(/0+/).filter(Boolean).map(x=>x.length).join(' ')||'0'
function line(a,n,i,col){return Array.from({length:n},(_,j)=>a[col?j*n+i:i*n+j])}
function network(c,n){
 let seen=new Set(),ok=true
 function visit(j){seen.add(j);for(let d=0;d<4;d++)if(c[j]&(1<<d)){let q=j+[-n,1,n,-1][d];if(d===1&&q%n===0||d===3&&j%n===0||!(c[q]&(1<<((d+2)%4))))ok=false;else if(!seen.has(q))visit(q)}}
 visit(0);return {seen,ok:ok&&seen.size===c.length}
}
function puzzle(i){
 focus=0;acts=[];let b=s.boards[i]??=make(i),{n,pipe,goal,cells}=b,net=pipe&&network(cells,n),html='',ok=pipe?net.ok:true
 function head(j,col){let a=runs(line(goal,n,j,col)),match=a==runs(line(cells,n,j,col));if(!match)ok=false;return '<div style="color:'+(match?'#5bdcb4':'#ffc276')+'">'+(col?a.split(' ').join('<br>'):a)+'</div>'}
 if(!pipe){html='<div></div>';for(let j=0;j<n;j++)html+=head(j,true)}
 cells.forEach((v,j)=>{if(!pipe&&j%n===0)html+=head(j/n,false)
 html+=btn(pipe?' ╵╶└╷│┌├╴┘─┴┐┤┬┼'[v]:['','◆','×'][v],()=>{cells[j]=pipe?rotate(v):(v+1)%3;save();puzzle(i)},(pipe?net.seen.has(j):v==1)?'on':'')})
 function solve(help){s.done.push(i);if(help)s.help++;else s.total++;save();book();tip(help?'Technician finished':'Signal restored and logged.')}
 panel(chapter()[1+i][4]+' / '+n+' × '+n,pipe?'Reconnect the pipes':'Develop the tape','<div class=quiet>'+(pipe?'Rotate the pipes. Connect every tile to the upper left without leaving any open ends.':'Numbers show the lengths of filled runs in each row and column. Leave at least one gap between runs. Click to fill, mark empty or clear.')+'</div><div class=grid style="grid-template-columns:'+(pipe?'':'1.3fr ')+'repeat('+n+',1fr)">'+html+'</div><div class=row>'+(ok?btn('Verify repair',()=>solve(false),'primary'):btn('Fix one tile',()=>{let j=cells.findIndex((v,k)=>(pipe?v:Number(v==1))!=goal[k]);if(j>=0)cells[j]=goal[j];save();puzzle(i)}))+btn('Call technician',()=>solve(true))+btn('Casebook',book)+'</div>')
}
const rooms=['Tidal well · Dive chamber','Clinic · Review room','The Sixth Cup · Cellar','Tideway · Old kitchen','Civic offices · Ballot vault']
const field=[
 [0,'Lost property','001','Three digits. Last delivery was  998. Add one for each arrival.','Three marks on the wall read  999,000, blank.','The counter resets after  999 . Two items arrived before the cassette.','Someone collected both items overnight. Only the tape required a personal signature.'],
 [2,'Seat lights','615','Enter the three seat numbers from hottest to coldest.','Cup one has half its wax. Five has a full ring.','Six has only a dry wick. Same wax, same burn time.','No lipstick on six. No oval where lips would press.'],
 [1,'Salt gauge','018','Three trays hold  30  grams in total. Enter the weight of the heaviest in grams.','Tray one weighs less than tray two by  4  grams.','Tray two weighs  8  grams.','Dr. Rowan tried to sand a patient number off the heaviest tray.'],
 [4,'Reverse ticket','471','The punches on the front read  1,7,4.','The leftmost hole on the front is on the right at the back.','The machine reads the reverse from left to right.','The ticket jammed at the exit. Blue ink fills the empty seat box.'],
 [3,'Gas meter','246','Three consecutive positive even numbers, in ascending order.','Their sum is  12.','The lowest dial is worn. The one to its right reads  4.','Someone turned the burner low and waited until the metal went cold.'],
 [1,'Twin cards','359','Enter the common digits in the order they appear on card one.','First card   3 7 5 9 1.','Second card   9 5 4 3 8.','Both cards are original. Each is worn in a different place.'],
 [2,'Shift bell','322','Enter knocks, replies, then seconds of silence.','Three knocks. One fewer reply.','The pause lasts as many seconds as there are replies.','An unanswered leave request is taped behind the brass bell.'],
 [4,'Evacuation roll','065','The roll has  76  rows. Enter households still waiting.','Blue means moved. Red means waiting.','Eleven distinct blue stamps.','A number stamped blue still calls once a minute.'],
 [3,'Paper boats','528','Enter boat numbers from smallest to largest.','Two holds five. Five holds none.','Eight holds both others.','A note in the folds teaches a child how to mail a letter without an address.'],
 [2,'Palm rhythm','183','Enter the order the knuckles light up. Left to right they read  1,3,8.','Left first.','Right lights half a beat before the middle.','The valve answered a beat late. Lev hid his hand but the table kept shaking.'],
 [0,'Service ladder','042','A lamp every  3  rungs. The first is on rung  3 . Enter the last lit rung.','At lamp number  12  the water reached your chest.','Two more lamps glowed underwater. Then darkness.','A glove covers the last lamp so someone below can sleep.'],
 [4,'Paper counter','075','The display shows  76  yes votes. Enter the total without blanks.','The machine counts a blank as yes.','Only one sheet is unmarked.','A thumbprint on the back. Someone folded and unfolded it three times.'],
 [1,'Heart monitor','432','Sort the intervals longest to shortest.','The first gap lasts  3  beats. The second is longer by  1  beat.','The third is shorter than the first by  1  beat.','The other earpiece is still warm. You decide against asking who sat here.'],
 [0,'Tide clock','010','Enter minutes until the alarm.','Minute hand reads  02.','The bell rings in the same hour at minute  12 .','Two soft knocks from below. This time you wait.']
]
let room=-1,view=0,code='',speechTime=0
const lamp=new T.PointLight(0xffffff,58,9);scene.add(lamp)
function inside(i){
 room=i;focus=0;view=0;code='';canExit=true;modal=true;target=null;showRoom()
}
function showRoom(){
 acts=[];let a=field[s.ch],active=room===a[0],won=s.finds?.includes(s.ch)
 let html='<div class=row>'+['Door','Counter','Behind wall'].map((t,i)=>btn(t,()=>{view=i;showRoom()},i===view?'on':'')).join('')+'</div>'
 if(active){
  html+='<p>'+a[view+3]+'</p>'
  if(won)html+='<em>'+a[6]+'</em>'
  else html+='<small>Three digits, pad with zeros  / '+code.padEnd(3,'_')+'</small><div class=row>'+Array.from('1234567890').map(d=>btn(d,()=>{code=(code+d).slice(-3);showRoom()})).join('')+btn('Clear',()=>{code='';showRoom()})+btn('Unlock',()=>{if(code!==a[2])return tip('Still locked. Check all three angles.');(s.finds??=[]).push(s.ch);save();showRoom()},'primary')+'</div>'
 }else html+='<p>'+[['Fresh salt coats the gauge.','The valve has been tightened.','The water level is falling.'],['A faded lab coat hangs on the wall.','One silver hair on the pillow.','The heart monitor runs to the floor below.'],['Unmarked keys behind the door.','Dry base, wet rim.','Same batch. Different fill levels.'],['Two pairs of shoes, same size.','A scorch on the lid.','A wet towel seals the window.'],['Half a ferry ticket marks a page.','Yesterday’s date on the stamp.','Top drawer locked.']][room][view]+'</p>'+btn('Go to scene · '+rooms[a[0]],()=>inside(a[0]))
 panel('Site inspection / '+rooms[room],active?a[1]:places[room],html)
}
function roomVisible(){return room>=0}
function animateActor(o,i,dt,now,moving){
 const a=o.userData,t=now*.001
 let speaking=playing?.speaker===i&&!voice.paused,clip=speaking?'Talk':exhibit?exhibit.clip:speaking?'Talk':i===0&&moving?(keys.shift?'Run':'Walk'):'Idle'
 if(clip!==a.current){a.actions[a.current]?.fadeOut(.18);a.actions[clip].reset().fadeIn(.18).play();a.current=clip}
 a.mixer.update(dt)
 let v=a.skin.morphTargetInfluences,k=a.skin.morphTargetDictionary
 v[k.Blink]=Math.pow(Math.max(0,Math.cos(t*1.73+i*1.3)),180)
 let shape=viseme(i,t)
 if(exhibit&&exhibit.clip==='Talk'&&!playing)shape={...silent,open:.45*Math.abs(Math.sin(t*8))}
 v[k.JawOpen]=shape.open
 if(!roomVisible()&&o.visible&&(!exhibit||exhibit.i===i))a.fabric(dt,o.rotation.y,clip==='Run'?5:clip==='Walk'?2.7:0,shape)
 v[k.BrowRaise]=speaking?.39+.29*Math.sin(t*3):.08
 v[k.Smile]=speaking?.18+.13*Math.sin(t*2):0
}

let exhibit=null
function preview(i=0,clip='Idle',angle=0){
 if(!exhibit)exhibit=actors.map(o=>[o.position.clone(),o.rotation.y])
 actors.forEach((o,j)=>{o.position.set(j===i?1:60,.07,1.3);o.rotation.y=angle})
 exhibit.i=i;exhibit.clip=clip;focus=0;title=false;modal=true;acts=[]
 panel('D09  /  Cast gallery',['Eli',...names][i],'<div class=row>'+['Eli',...names].map((n,j)=>btn(n,()=>preview(j,clip,angle),j===i?'on':'')).join('')+'</div><div class=row>'+['Idle','Walk','Run','Talk'].map((k,j)=>btn(['Idle','Walk','Run','Talk'][j],()=>preview(i,k,angle),clip===k?'on':'')).join('')+'</div><div class=row>'+btn('Turn 45°',()=>preview(i,clip,angle+Math.PI/4))+btn('Back to title',()=>{actors.forEach((o,j)=>{o.position.copy(exhibit[j][0]);o.rotation.y=exhibit[j][1]});exhibit=null;intro()})+'</div>',false)
}
function disembark(){
 let p=hero.position;p.z=ride.id?5:2.97;hero.visible=true;ride=null;world()
}
function drive(id){
 world();target=null;hero.visible=false;hero.position.z=id?9:1.55
 ride={id,manual:true,v:0,t:0}
 ui.innerHTML='<div class=hud><small>Seawall transit / '+(id?'Ferry':'Cab')+'</small>A / D Steer · Space to brake E Get out<br><em id=speed></em></div><div class=menu>'+btn('Pull over',disembark)+'</div>'
}
function transport(p,dt){
 let {id,manual}=ride
 if(manual){
  let d=Number(!!(keys.d||keys.arrowright))-Number(!!(keys.a||keys.arrowleft))
  ride.v+=dt*(d*(id?3.5:7)-ride.v*(id?.65:.89))
  if(keys[' '])ride.v*=Math.exp(-dt*7)
  p.x=clamp(p.x+ride.v*dt,-19,19)
  if(Math.abs(p.x)>=19)ride.v=0
  $('speed').textContent=Math.round(Math.abs(ride.v)*3.6)+' km/h   ·   '+(t.air?'ALT '+Math.round(t.alt)+' m   ·   ':'')+places[clamp(Math.round(p.x/8)+2,0,4)]
  ride.t+=dt*.3
 }else{
  ride.t=Math.min(1,ride.t+dt*.32)
  p.x=ride.start+(ride.end-ride.start)*ride.t**2*(3-2*ride.t)
 }
 for(let part of fleet[id]){part.position.x=p.x-(id?5:-6);if(id)part.position.y=.068*Math.sin(ride.t*16)}
 if(!manual&&ride.t>=1)disembark()
}

const recordings={}
const voice=new Audio()
let playing=null,epoch=0,enableVoice=false
function finishLine(){
 ++epoch;voice.pause();voice.onended=null;voice.onerror=null;playing=null
}
function sequence(parts){
 finishLine()
 if(!enableVoice)return
 const generation=epoch
 let i=0
 function advance(){
  if(generation!==epoch)return
  playing=null
  if(i>=parts.length)return
  let [id,speaker]=parts[i++],track=recordings[id]
  if(!track){advance();return}
  playing={id,speaker,track}
  voice.src='data:audio/mpeg;base64,'+track.a
  voice.onended=()=>{playing=null;setTimeout(advance,200)}
  voice.onerror=()=>{if(generation===epoch){playing=null;tip('Audio unavailable. Read the transcript.')}}
  voice.play().catch(()=>{if(epoch===generation){playing=null;tip('Read the transcript.')}})
 }
 advance()
}
function conversation(i,k){
 const parts=[],e=echoes[s.ch-1]
 if(k===0&&e&&e[0]===i)parts.push(['e'+(s.ch-1)+'_'+s.choices[s.ch-1],i+1])
 parts.push([s.ch+'_'+i+'_'+(2*k),0],[s.ch+'_'+i+'_'+(2*k+1),i+1])
 sequence(parts)
}
const silent={open:0,close:0,wide:0,round:0}
function viseme(i,time){
 if(!playing||i!==playing.speaker||voice.paused)return silent
 const f=voice.currentTime*50,b=playing.track.m,j=Math.floor(f)*4,z=f%1
 function read(d){return ((b[j+d]||0)*(1-z)+(b[j+d+4]||0)*z)/99}
 return {open:read(0),close:read(1),round:read(2),wide:read(3)}
}
function soundSwitch(b){
 enableVoice=!enableVoice
 if(!enableVoice)finishLine()
 b.textContent=enableVoice?'Dialogue · On':'Dialogue · Off'
}
function replayDemo(i){
 sequence([[i?'0_'+(i-1)+'_1':'intro',i]])
}

// Cylindrical soft body cage, fixed 120 Hz, pinned top, hem resists stretch.
function tailor(mesh,index){
 const p=mesh.geometry.attributes.position,src=p.array.slice(),verts=[],lips=[],C=24,R=8,step=2*Math.PI/C
 const top=[1.04,.1+1.02,1.025,1.2,1.13,1.04][index],bottom=[.382,.876,.64,.789,.777,.39][index]
 const low=[.247,.202,.192,.216,.195,.247][index],high=[.182,.16,.168,.21,.175,.19][index]
 const nose=[1.664,1.64,1.66,1.657,1.655,1.645][index]
 let cage=[],links=[]
 const cell=(a,b)=>b*C+(a+C)%C
 for(let y=0;y<=R;y++)for(let x=0;x<C;x++){
  let a=x*step,r=T.MathUtils.lerp(high,low,y/R)
  let anchor=new V(Math.sin(a)*r,top+(bottom-top)*y/R,Math.cos(a)*r*.82)
  cage.push({anchor,pos:anchor.clone(),prev:anchor.clone(),free:y/R})
 }
 function tie(i,j,stiff){let a=cage[i],b=cage[j];links.push([a,b,a.anchor.distanceTo(b.anchor),stiff])}
 for(let y=1;y<=R;y++)for(let x=0;x<C;x++){
  let i=cell(x,y);tie(i,i-C,.93);tie(i,cell(x+1,y),.72);tie(i,cell(x+1,y-1),.37);tie(i,cell(x-1,y-1),.37)
  if(y>1)tie(i,i-C*2,.28)
 }
 let stepFn=T.MathUtils.smoothstep
 for(let i=0;i<src.length;i+=3){
  let x=src[i],y=src[i+1],z=src[i+2],rad=Math.hypot(x,z*1.22)
  if(y<top&&y>bottom&&Math.abs(x)<.32){
   let u=(Math.atan2(x,z*1.22)/step+C)%C,v=R*(top-y)/(top-bottom),a=Math.floor(u),b=Math.floor(v)
   let w=stepFn(rad,.107,.183)*stepFn(y,bottom,bottom+.052)*stepFn(.323-Math.abs(x),0,.085)
   if(w>.0001)verts.push([i,cell(a,b),cell(a+1,b),u-a,v-b,w])
  }
  if(z>.037&&Math.abs(x)<.063&&Math.abs(y-nose+.028)<.035){
   let g=Math.exp(-(x*x/.00109+(y-nose+.029)**2/.000223))
   lips.push([i,g,x,Math.sign(y-nose+.029)])
  }
 }
 p.setUsage(T.DynamicDrawUsage)
 let time=0,tail=0,prevYaw=0,velocity=0,delta=new V(),shift=new V(),force=new V()
 return function update(dt,yaw,speed,vis){
  let turn=clamp(Math.atan2(Math.sin(yaw-prevYaw),Math.cos(yaw-prevYaw))/Math.max(.01,dt),-6,6)
  prevYaw=yaw;tail+=Math.min(.066,dt)
  let accel=clamp((speed-velocity)/Math.max(dt,.01),-14,14);velocity=speed
  while(tail>=1/120){
   tail-=1/120;time+=1/120
   for(let k=C;k<cage.length;k++){
    let {pos,prev,anchor,free}=cage[k],gust=Math.sin(time*3+anchor.x*5)+.4*Math.cos(7*time+anchor.z*10)
    delta.subVectors(pos,prev).multiplyScalar(.961);prev.copy(pos)
    force.subVectors(anchor,pos).multiplyScalar((index===1||index===3?195:68)+(1-free)*134)
    force.x+=free*(1.2*gust-.82*turn+Math.sin(time*8)*speed*.37)
    force.z+=free*(-.87*speed-.29*accel+turn*anchor.x*4+.47*gust)
    force.y-=9.81
    pos.add(delta).addScaledVector(force,1/14400)
   }
   for(let iter=0;iter<4;iter++){
    for(let [a,b,l,k] of links){
     delta.subVectors(a.pos,b.pos);let d=delta.length()||.00001;delta.multiplyScalar(k*(d-l)/d*(b.free?.5:1));a.pos.sub(delta);if(b.free)b.pos.add(delta)
    }
    for(let j=C;j<cage.length;j++){
     let {pos,anchor,free}=cage[j],r=Math.hypot(pos.x,pos.z*1.22),min=Math.hypot(anchor.x,anchor.z*1.22)-.013
     if(r<min){pos.x*=min/r;pos.z*=min/r}
     shift.subVectors(pos,anchor).clampLength(0,.115*free);pos.copy(anchor).add(shift)
    }
   }
  }
  for(let [i,a,b,u,v,w] of verts){
   for(let d=0;d<3;d++){
    let t=d===0?'x':d===1?'y':'z',val=k=>cage[k].pos[t]-cage[k].anchor[t]
    p.array[i+d]=src[i+d]+w*((val(a)*(1-u)+val(b)*u)*(1-v)+(val(a+C)*(1-u)+val(b+C)*u)*v)
   }
  }
  for(let [i,g,x,side] of lips){
   p.array[i]=src[i]+x*g*(.19*vis.wide-.26*vis.round)
   p.array[i+1]=src[i+1]+side*g*(.0033*vis.open-.0017*vis.close)
   p.array[i+2]=src[i+2]+g*(.007*vis.round+.002*vis.close)
  }
  p.needsUpdate=true
 }
}

// Depth-based lens pass, with luminance-weighted highlight diffusion.
const filmBuffer=new T.WebGLRenderTarget(2,2,{depthTexture:new T.DepthTexture(2,2),type:renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType})
const display=new T.Scene(),screenCam=new T.OrthographicCamera(-1,1,1,-1,0,1)
const uniforms={beauty:{value:filmBuffer.texture},zbuf:{value:filmBuffer.depthTexture},texel:{value:new T.Vector2()},clock:{value:0},plane:{value:2},power:{value:1}}
const shader=new T.ShaderMaterial({uniforms,depthWrite:false,depthTest:false,
 vertexShader:`varying vec2 uv0;void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`
 varying vec2 uv0;uniform sampler2D beauty,zbuf;uniform float clock,plane,power;uniform vec2 texel;
 float dist(vec2 uv){return 6.88/(86.-texture2D(zbuf,uv).r*85.92);}
 void main(){
 vec2 uv=uv0;
 float d=dist(uv);
 float defocus=smoothstep(.28,2.9,abs(d-plane))*power;
 vec3 light=texture2D(beauty,uv).rgb;
 vec3 sum=light,halo=vec3(0.);float w=1.;
 for(int i=0;i<16;i++){
  float t=float(i)+.5;
  vec2 ring=vec2(cos(2.4*t),sin(2.4*t))*sqrt(t/16.);
  vec2 q=uv+ring*texel*(.42+defocus*8.);
  vec3 px=texture2D(beauty,q).rgb;
  float a=(1.+min(3.,dot(px,vec3(.3,.6,.1)))*defocus)*(1.-.98*smoothstep(.19,.55,d-dist(q)));
  sum+=px*a;w+=a;
  vec3 cloud=texture2D(beauty,uv+ring*texel*vec2(24.,11.)).rgb;
  halo+=max(cloud-.31,vec3(0.));
 }
 vec3 col=sum/w+halo*.017;
 col+=vec3(.001,.004,.006);
 col=col*(1.14+col*.48)/(1.+col*.97);
 col=mix(col,vec3(dot(col,vec3(.22,.69,.09))),.096);
 float grain=fract(52.982*fract(dot(gl_FragCoord.xy+floor(clock*24.),vec2(.06711056,.00583715))))-.5;
 col+=grain*(.003+min(col,.3)*.028);
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 }`.replace('min(col,.3)','min(col,vec3(.3))')})
display.add(new T.Mesh(new T.PlaneGeometry(2,2),shader))
let cinema=true
function renderCity(now){
 if(!cinema){renderer.render(scene,cam);return}
 let w=renderer.domElement.width,h=renderer.domElement.height
 if(w!==filmBuffer.width||h!==filmBuffer.height)filmBuffer.setSize(w,h)
 uniforms.texel.value.set(1/w,1/h);uniforms.clock.value=now/1000;uniforms.plane.value=exhibit?3.25:focus||title?1.59:9
 uniforms.power.value=room>=0?0:exhibit?.51:focus||title?1:.055
 renderer.setRenderTarget(filmBuffer);renderer.render(scene,cam);renderer.setRenderTarget(null);renderer.render(display,screenCam)
}

import {cases as cases4,contacts} from './campaign.json'
const boroughs=['Rust Market','North Quay','Ivory Heights'],guild=['Mutual Aid','Dock Union','Tide Authority'],routes=['Forensics','Persuasion','Stealth'],gear=['Thermal lens','Voice analyzer','Quiet soles'],stations=['Salvage stall','Exchange','Witness'],colors4=['#ffa461','#68edec','#cbabff']
const professions=['Claims examiner','Mediator','Night courier']
const acts4=['South of the Wall','Borrowed Rooms','The Missing Shift','Before Departure','Please Respond']
const stage=()=>Math.floor(s.ch/3)
const nowCase=()=>cases4[s.ch],contact=()=>+nowCase()[1],placeOf=i=>+contacts[i][2],where=()=>placeOf(contact())
let district=-1,home=null,walkTo=-1
function blank4(){return {role:-1,credits:24,skills:[1,1,1],rep:[0,0,0],xp:0,items:[0,0,0],rapport:[0,0,0,0,0],bonds:Array(5).fill(-1),jobs:Array(14).fill(-1),paths:Array(14).fill(-1),personal:Array(10).fill(-1),search:Array(14).fill(0),seen:Array(14).fill(0),heat:0,passes:0,privacy:-1,actSeen:0,friendships:0}}
function campaignState(v){
 let d=blank4()
 if(!v.rpg){
 if(v.ch||v.notes.length||v.done.length){d.role=d.privacy=0;d.skills[0]=2;d.xp=Math.floor(v.ch/2);d.actSeen=31;d.jobs.fill(2,0,v.choices.length);d.personal.fill(6,0,Math.max(0,v.choices.length-2))}
 return d}
 let ranges={skills:[1,6],items:[0,1],rep:[-100,100],bonds:[-1,1],jobs:[-1,2],paths:[-1,5],personal:[-1,6],search:[0,3],seen:[0,15],role:[-1,2],privacy:[-1,1],heat:[0,3]}
 for(let k in d){let x=v.rpg[k], [lo,hi]=ranges[k]||[0,10000],ok=n=>Number.isInteger(n)&&n>=lo&&n<=hi
 if(Array.isArray(d[k])?(!Array.isArray(x)||x.length!==d[k].length||!x.every(ok)):!ok(x))throw Error('save '+k)
 d[k]=x}
 return d
}
function state(){return s.rpg??=campaignState(s)}
const level=k=>state().skills[k]+state().items[k]
function budget(){let d=state();return '₵ '+d.credits+' / Passes  '+d.passes+' / Skill points  '+d.xp}
const row4=(...x)=>'<div class=row>'+x.join('')+'</div>',stack4=(...x)=>'<div class=stack>'+x.join('')+'</div>'
function screen4(...args){panel(...args)}
function strongest(){let r=state().rep;return r.indexOf(Math.max(...r))}
function dispatch4(){
 acts=[];let d=state(),j=stage()
 if(d.role<0)return panel('Prologue / Night credentials','Eli · Background','<p>The clerk glances at your photograph. “What did you do before this?”</p>'+stack4(...professions.map((n,i)=>btn(n+' / '+routes[i]+' +1',()=>{d.role=i;d.skills[i]++;save();dispatch4()}))),false)
 if(d.privacy<0)return morning()
 if(j&&!(d.actSeen&1<<j))return panel('Interlude / 0'+(j+1),acts4[j],'<p>'+['','A chair arrives next door. Three tenants share that flat. One works days, one nights, and one only comes home between shifts. The chair belongs to the third.','Two night rosters in the paper. Your name appears on both. One is printed in ink. On the other, every name rubs off on your fingers.','Two taps on a kitchen pipe. Someone downstairs remembers the old dock signal. You tap twice. Half a minute later the whole building answers.','Your key no longer works. A hand reaches through the slot and tries it from inside. The lock turns. The hand gives your key back.'][j]+'</p>'+row4(btn('Collect pass and continue',()=>{d.passes++;d.actSeen|=1<<j;save();brief()})),false)
 brief()
}
function morning(){
 acts=[];let d=state()
 function choose(k){d.privacy=k;d.rep[k*2]++;if(k)d.credits+=6;else d.passes++;save();acts=[]
 panel('23:11 / Elevator',k?'A second receipt':'A blue-rimmed bowl','<p>'+(k?'The inspector pays you. Your neighbor asks for two receipts. “My husband and I still count as two.” ₵ +6':'When you return she still has one foot inside. She slips you an old transit pass from under the bowl. Pass  +1')+'</p>'+row4(btn('Sign for the tape',()=>{brief();sequence([['intro',0]])})),false)}
 panel('Prologue / 23:08','Three minutes','<p>Your elderly neighbor asks you to cook noodles downstairs. She dare not leave her flat.</p><p>The door system just announced a new rule. Three minutes outside counts as voluntarily moving out.</p>'+stack4(btn('Take her bowl downstairs',()=>choose(0)),btn('Call a residency inspector',()=>choose(1))),false)
}
function board4(){
 acts=[];let a=nowCase(),d=state(),v=d.jobs[s.ch]
 panel(acts4[stage()]+' / '+budget(),a[2],'<p>'+ (v<0?a[3]:a[18+v])+'</p><p class=quiet>Optional until chapter end. Check the stall and exchange before visiting the witness, or try persuasion or stealth. Earn one piece of main case evidence.</p>'+row4(btn('Visit  '+boroughs[where()],()=>arrive(where()),'primary'),btn('Contacts and requests',connections),btn('Skills and gear',profile),btn('Field log',journal4),btn('Casebook',book))+row4(...boroughs.map((n,i)=>btn(n,()=>arrive(i))),btn('Back to seawall',back)),true,true)
}
function profile(){
 acts=[];let d=state()
 function shop(i,k){if(!k){if(!d.xp||d.skills[i]>=6)return tip('Needs skill points. Base cap  6');d.xp--;d.skills[i]++}
 else{let cost=k===1?18:10;if(d.credits<cost||k===1&&d.items[i])return tip('Insufficient funds or already owned');d.credits-=cost;if(k===1)d.items[i]=1;else d.passes++}save();profile()}
 panel(professions[d.role]+' / '+budget(),'Night gear',routes.map((n,i)=>row4(btn(n+' '+level(i)+' Train  −1  pt',()=>shop(i,0)),btn(gear[i]+(d.items[i]?'  Equipped':' +1 ₵18'),()=>shop(i,1)))).join('')+'<p>'+guild.map((g,i)=>g+' '+d.rep[i]).join(' ')+'</p>'+row4(btn('Pass  ₵10',()=>shop(0,2)),btn('Fieldwork',board4)))
}
function connections(){
 acts=[];let d=state()
 panel('Radio / Contact twice before the deadline','Contacts',row4(...names.map((n,i)=>btn(n+' '+d.rapport[i]+(d.friendships&1<<i?' ◆':d.bonds[i]>=0&&s.ch>=i+3?' ✉':''),()=>bond(i))))+stack4(...contacts.slice(0,s.ch+1).map((p,i)=>btn(p[0]+' '+p[3]+' / '+(d.personal[i]===6?'Expired':d.personal[i]>=2?'Complete':(d.personal[i]<0?'Incoming':s.ch===i?'Call next chapter':'Reply due')+' · Ch. '+(i+3)+' deadline'),()=>errand(i))))+row4(btn('Field desk',board4)),true,true)
}
const private4=[
 ['My brother’s life vest is still aboard. They charge me for his bunk every month.','Pay one more month','Use it to mend the nets','His old crewmate moved in. Someone else paid for once.','We hauled up a ring of keys. Now I know where he parked.'],
 ['My daughter forgot my voice. What should I send?','The poem you misread','The argument','She wrote back to correct my pronunciation.','She says I got it backwards. She slammed the door first.'],
 ['A regular wants his birthday here. He died last year.','Set two places as usual','Ask who he wants to invite','The second pair of chopsticks moved. Please don’t ask.','He invited the hearse driver. They stayed until closing.'],
 ['Dad left half a roll of film. Finish it?','Photograph the new place','Develop it now','Last frame is me in the doorway. The one before is him walking out.','Sixteen blank frames. I took ID photos for the neighbors.'],
 ['Can I take the oath under my old surname tomorrow?','Use the old name','Write both names','Someone answered from the audience. My sister. Ten years since I saw her.','Payroll gave me two meal tickets. You can have the other.']]
function bond(i){
 acts=[];let d=state(),a=private4[i],v=d.bonds[i],can=s.ch>=i&&s.notes.includes(i),ready=s.ch>=i+3
 function pick(k){d.bonds[i]=k;d.rapport[i]+=2-k;save();bond(i)}
 let content=v<0?(can?'<p>'+a[0]+'</p>'+stack4(btn(a[1],()=>pick(0)),btn(a[2],()=>pick(1))):'<p>Starting in chapter  '+(i+1)+' , get this witness’s record first.</p>'+row4(btn('Go to '+places[i],()=>{back();go(i)}))):'<p>'+a[0]+'</p><p>Eli  '+a[1+v]+'</p><p>'+(ready?a[3+v]:'Ch.  '+(i+4)+' to call back.')+'</p>'
 if(v>=0&&ready&&!(d.friendships&1<<i))content+=row4(btn('Accept advice and pass',()=>{let k=[0,1,2,2,1][i];d.skills[k]=Math.min(6,d.skills[k]+1);d.friendships|=1<<i;d.passes++;save();bond(i)}))
 panel('Private line / '+places[i],names[i],content+row4(btn('Contacts',connections)))
}
function errand(i){
 acts=[];let p=contacts[i],d=state(),v=d.personal[i]
 function choose(k){if(v<0)d.personal[i]=k;else{d.personal[i]=2+2*v+k;d.credits+=9;d.xp++;d.rep[placeOf(i)]++;d.rapport[i%5]++}save();errand(i)}
 let choices=k=>stack4(...[0,1].map(x=>btn(p[k+x],()=>choose(x))))
 panel(p[0]+' / Chapter  '+(i+3)+'  deadline',p[3],faceCard(i)+'<p>'+p[4]+'</p>'+(v===6?'<p>'+p[14]+'</p>':v<0?choices(5):'<p>'+p[7+(v<2?v:Math.floor((v-2)/2))]+'</p>'+(v>=2?'<p>'+p[12+v%2]+'</p>Completed ₵9 · Skill points  +1':s.ch>i?'<p>'+p[9]+'</p>'+choices(10):'Call back next chapter.'))+row4(btn('Contacts',connections),btn('Fieldwork',board4)))
}
function journal4(){
 acts=[];let d=state()
 panel('Local archive / '+budget(),'Field log',cases4.slice(0,s.ch+1).map((a,i)=>'<p>'+a[2]+' / '+(d.jobs[i]<0?'Open':(ways[d.paths[i]]||'No intervention')+'<br>'+a[18+d.jobs[i]])+'</p>').reverse().join('')+row4(btn('Fieldwork',board4)),true,true)
}
function personalLabel(i){return contacts[i][3]}

function investigate(i){
 let d=state(),j=s.ch,a=nowCase()
 if(district!==where()){let group=contacts.map((p,k)=>k).filter(k=>k<=j&&placeOf(k)===district);acts=[]
 return screen4(boroughs[district],stations[i],'<p>'+['The merchant turns a price tag face down.','Calls from other wards come through here.','The ink is still wet.'][i]+'</p>'+row4(btn('Trade and train',profile),btn('Show destination',board4))+stack4(...group.map(k=>btn(contacts[k][0]+' · '+personalLabel(k),()=>errand(k)))))}
 if(i===2)return witness(0)
 d.search[j]|=1<<i;save();acts=[]
 screen4(boroughs[district]+' / Search  '+(d.search[j]===3?'2':'1')+'/2',['Inspect object','Review footage'][i],'<p>'+a[13+i]+'</p>'+row4(btn('Walk to witness',()=>{world();approach(2)},'primary'),btn('Check other site',()=>{world();approach(1-i)})))
}
function witness(step){
 acts=[];let d=state(),i=contact(),j=s.ch,p=contacts[i],a=nowCase(),v=d.jobs[j],memory=j>=10?d.jobs[i]:-1
 if(v>=0)return screen4('Field case closed',p[0],'<p>'+a[9]+'</p><p>'+a[18+v]+'</p>'+row4(btn('Personal request',()=>errand(i)),btn('Back to seawall',back)))
 if(step===0)d.seen[j]|=1
 if(step===1)d.seen[j]|=2
 save()
 let past=memory<0?'':'<p class=quiet>Last encounter  '+cases4[i][memory+18]+'</p>'
 let dialogue='<p>'+a[3]+'</p>'+past+'<p class=quiet>Eli '+a[step?6:4]+'</p><p>'+a[step?7:5]+'</p>'
 screen4(boroughs[where()]+' / '+p[1],p[0],faceCard(i)+dialogue+row4(step?btn('Request original',access4,'primary'):btn(a[6],()=>witness(1),'primary'),btn(p[3]+' · Personal',()=>errand(i)),btn('Interview log',access4)))
}
const ways=['Compare evidence','Persuade','Evade patrol','Pay storage fee','Ask a sponsor','Impersonate an inspector']
function access4(){
 acts=[];let d=state(),j=s.ch,a=nowCase(),f=where(),cost=12+3*d.heat,need=2+Math.floor(j/4)
 const r=d.search[j]
 let local=d.rep[f]>=2||d.passes>0
 screen4('Records room / '+budget(),a[8],'<p>'+a[10]+'</p><p class=quiet>'+(r&1?a[13]:'Salvage stall · Unchecked')+'<br>'+(r&2?a[14]:'Exchange · No record')+'</p>'+stack4(
 btn('Forensics / '+(r===3?'Compare both clues':level(0)>=need?'Use expertise':'Search both sites first'),()=>{if(r===3||level(0)>=need)return reconstruct();tip('Check the salvage stall and exchange first.')}),
 btn('Persuade / Skill  '+level(1)+' · Requires  '+need,()=>parley(0)),
 btn('Stealth / Avoid patrol lights',sneak),
 btn('Pay storage fee ₵ '+cost,()=>{if(d.credits<cost)return tip('Short on funds. Try another approach.');d.credits-=cost;resolve4(3)}),
 btn('Request access / '+(d.rep[f]>=2?guild[f]:d.passes?'Use one pass':'Reputation  2  or pass'),()=>{if(!local)return tip('Help locals or buy a pass under Skills.');if(d.rep[f]<2)d.passes--;resolve4(4)}),
 btn('Pose as inspector / Higher alert, lower Authority standing',()=>{d.heat=Math.min(3,d.heat+1);d.rep[2]--;resolve4(5)})),true,true)
}
function reconstruct(){
 acts=[];let a=nowCase(),j=s.ch
 screen4('Compare records / '+a[2],a[10],'<p>01 '+a[13]+'</p><p>02 '+a[14]+'</p>'+stack4(...[0,1].map(k=>btn(a[11+k],()=>k===+a[15]?resolve4(0):tip('One detail does not fit. Check both records.'))))+row4(btn('Try another approach',access4)))
}
const tactics=[
 ['Keep her courtyard secret','Question her father’s legal status','You remembered he needs a bed.'],
 ['Protect the second paycheck','Freeze both paychecks','His coworker gets to eat tomorrow.'],
 ['Keep the family anonymous','Call out the third row','Her eyes say thank you.'],
 ['Let passengers decide which floor stays','Move the whole block','He finally lowers both fingers.'],
 ['Ask who her mother meant to feed','Demand her hearing aid','She dries her hands and offers chopsticks.'],
 ['Wait for both subjects to agree','Take the only chair','He finds you a stool.'],
 ['Leave listeners a return line','Publish caller addresses','She offers you an earpiece.'],
 ['Promise a collar alone won’t identify the dead','Sell their grief as an ad','He cuts the collar off his own shirt.'],
 ['Leave the lectern for the teacher','Suggest forgetting is easier','He opens the door a crack.'],
 ['Let the wearer stop the test','Repeat the heat test','He takes the soap from the hand.'],
 ['Admit you wanted to be remembered too','Demand proof from her father','She finally calls you Eli.'],
 ['Let the standing guest speak','Let others answer for her','She pushes a chair toward you.'],
 ['Respect a choice to hang up','Remove the disconnect button','She gives you the mute switch.'],
 ['Let him decide how often to sign','Delete repeated surnames','He breaks his chalk in half and hands you a piece.']
]
function parley(k){
 acts=[];let d=state(),j=s.ch,r=tactics[j],t=contacts[contact()],need=2+Math.floor(j/4),enough=level(1)>=need
 if(!k)return screen4(t[0]+' / Skill ','What can you promise?','<p>'+nowCase()[7]+'</p>'+stack4(...(j%3?[1,0]:[0,1]).map(x=>btn(r[x],()=>parley(x?2:1))))+row4(btn('Back to records',access4)))
 let text=k===2?'“Did you hear a word I said?”':r[2]
 screen4(t[0]+' / Skill ',text,k===2?row4(btn('Read again',()=>witness(1)),btn('Change approach',access4)):enough?row4(btn('Take the original',()=>resolve4(1),'primary')):'<p>“I believe you. Now show me something you checked yourself.”</p>'+row4(btn('Show field notes',()=>{if(!d.search[j])return tip('Check the stall or exchange for one record.');resolve4(1)}),btn('Train',profile),btn('Alternatives',access4)))
}
let grid4
function startGrid(j,skill,heat){
 const n=6+(j%3),walls=new Set(),offset=j%2
 for(let y=1;y<n-1;y++)for(let x=1;x<n-1;x++)if((x*17+y*13+j*3)%7===0)walls.add(x+n*y)
 return {n,walls,p:0,turn:0,offset,charges:skill-1,heat,j}
}
function swept(g,q,t){let x=q%g.n,y=Math.floor(q/g.n)
 return q!==0&&q!==g.n*g.n-1&&((x+2*y+t+g.j)%5===0||g.heat>1&&(2*x+y-t+20)%7===0)}
function sneak(){grid4=startGrid(s.ch,level(2),state().heat);patrol()}
function patrol(){
 let g=grid4,n=g.n;acts=[];let cells=''
 for(let q=0;q<n*n;q++){
  let bad=swept(g,q,g.turn+1)
  cells+=btn(q===g.p?'●':q===n*n-1?'Exit':g.walls.has(q)?'▦':bad?'×':'·',()=>step4(q),q===g.p?'on':bad?'risk':'')
 }
 screen4('Patrol / Steps  '+g.turn+' / Silencers  '+g.charges,'Retrieve the original','<div class=quiet>Click a neighboring tile to move. Click yourself to wait. ×  marks the next sweep. ▦  blocks movement. A silencer absorbs one alert. Reach the lower right exit.</div><div class="grid guard" style="grid-template-columns:repeat('+n+',1fr)">'+cells+'</div>'+row4(btn('Other routes',access4),btn('Restart',sneak)))
}
function step4(q){
 let g=grid4,n=g.n,p=g.p
 if(g.walls.has(q)||Math.abs(p%n-q%n)+Math.abs(Math.floor(p/n)-Math.floor(q/n))>1)return tip('Move one tile or wait.')
 g.turn++
 if(swept(g,q,g.turn)){
  if(!g.charges){tip('Spotted. Back to the entrance.');return sneak()}
  g.charges--
 }
 g.p=q
 if(q===n*n-1)return resolve4(2)
 patrol()
}
function resolve4(path){
 acts=[];let d=state(),j=s.ch,a=nowCase()
 screen4('Original recovered / '+ways[path],a[2],'<p>'+a[9]+'</p><p class=quiet>Decide what happens to the original. Your choice saves immediately. Reward  ₵8.</p>'+stack4(...[0,1].map(k=>btn(a[16+k],()=>settle(path,k)))),false)
}
function settle(path,k){
 let d=state(),j=s.ch,a=nowCase(),f=where(),fav=k?2:f===2?0:f
 if(d.jobs[j]!==-1)return board4()
 d.paths[j]=path;d.jobs[j]=k;d.rep[fav]++;if(path===1)d.rep[f]++
 if(path===2)d.heat=Math.max(0,d.heat-1)
 d.credits+=8;d.rapport[contact()%5]++
 let pair=info()[4].split('').map(Number),id=pair.find(i=>!s.notes.includes(i))??pair[0]
 if(!s.notes.includes(id))s.notes.push(id)
 if(!s.done.includes(id))s.done.push(id)
 save();acts=[]
 screen4('Filed / '+guild[fav]+' +1',a[2],'<p>'+a[18+k]+'</p><p>Evidence logged “'+chapter()[id+1][4]+'”.'+(pair.every(i=>s.notes.includes(i))?'Open the casebook to submit your theory.':'Find one more independent account.')+'</p>'+row4(btn('Back to seawall',back,'primary'),btn('Personal request',()=>errand(contact())),btn('Casebook',book)))
}
function turn4(k){
 let d=state(),j=s.ch,notes=[]
 d.xp++;d.credits+=6;d.rep[k?2:0]++
 if(d.jobs[j]===-1){d.jobs[j]=2;notes.push(cases4[j][20])}
 for(let i=0;i<10;i++)if(j===i+2&&d.personal[i]<2){d.personal[i]=6;notes.push(contacts[i][0]+' '+contacts[i][14])}
 if(j>=3&&j<=7&&d.bonds[j-3]!==-1)notes.push(names[j-3]+'  sent a private message. Check Contacts.')
 if(d.heat>0&&d.paths[j]!==5)d.heat--
 return notes.map(t=>'<p class=quiet>'+t+'</p>').join('')
}
function aftermath(){
 let d=state(),done=d.personal.filter(v=>v>=2&&v<=5).length,attended=d.jobs.filter(v=>v<2&&v>=0).length
 let ep=['Shop keys hang in a chain the length of the street. Even people without papers can recognize a door and find their way home.','The first boat back carries the night shift. They put their own names on the passenger list.','A long table outside the archives. Everyone can read their own page. Some sit all day before signing.'][strongest()]
 return '<hr><p>'+ep+'</p><p>'+(done>=5?'Neighbors line the stairs. They have nothing to give you but light. One by one they turn on every landing lamp.':d.privacy===1?'Two receipts next door. One for moving out. One for coming back tomorrow to collect a bowl.':'Your neighbor asks you to wash the bowl. She has reheated your noodles three times.')+'</p><small>Fieldwork '+attended+' / 14 Requests  '+done+' / 10</small>'
}

const islandZ=i=>i>=3?400+(i-3)*100:100+i*75,actorMount=new T.Group()
scene.add(actorMount)
const plaques=[],sprites4=[],cityGas=[],districtLamp=new T.PointLight(0xff8640,50,9)
scene.add(districtLamp)
function buildBoroughs(){
 let seed=392,w=()=> (seed=seed*16807%2147483647)/2147483647
 const groups={}
 for(let i=0;i<3;i++){
  const off=islandZ(i),ink=colors4[i],accent='!'+ink,black='#0b1b27',steel='#425767',copper='#86543d',white='#a8afac',lit='!#ffe2a7',deep='#101726'
  function block(x,y,z,a,b,d,col=steel,round=false,rz=0){
   const key=i+col+round,u=groups[key]??={i,col,round,list:[]}
   temp.position.set(x,y,z+off);temp.rotation.set(0,0,rz);temp.scale.set(a,b,d);temp.updateMatrix();u.list.push(temp.matrix.clone())
  }
  function tube(x,y,z,a,b,c){block(x,y,z,a,b,a,c,true)}
  function glow(x,y,z,a,b,opacity=.28){let f=haze(x,y,z+off,a,b,parseInt(ink.slice(1),16),opacity);sprites4.push([i,f])}
  block(0,-.21,1,48,.45,13,deep)
  for(let x=-20;x<=20;x+=2){
   block(x,.025,1,1.983,.05,11,i===2?'#64747e':'#293940')
   block(x,.058,4.9,1.82,.02,.06,x%6?white:accent)
   block(x,.062,1.88,.87,.014,.067,copper)
   block(x,.06,-.1,1.986,.017,.064,accent)
   for(let a=0;a<4;a++)block(x+w()*2,.061,.4+w()*4,.15+w()*.42,.008,.024,'#627983')
   if(x%4===0){tube(x,.45,6.27,.07,.9,steel);block(x,.92,6.27,4,.049,.062,steel)}
   let h=8+w()*19
   block(x,h/2,-10,2.12,h,3,black)
   for(let j=4;j<h;j++)if(w()>.38)block(x,j,-8.46,1.33,.12,.05,w()>.75?accent:'!#536573')
   block(x,.24,-2,1.96,.42,3,steel)
  }
  for(let j=-2;j<=2;j++){
   const x=j*8
   if(!i){
    block(x,2.1,-5,7.74,4.2,3.4,'#362529')
    for(let k=-3;k<=3;k++){
     block(x+k,3.32,-2.64,.98,.16,3.4,k%2?'#a83b28':'#572f25')
     block(x+k,3.11,-.98,.98,.32,.09,k%2?'#c44c2b':'#6d3226')
     tube(x+k,2.65,-1.47,.023,1.2,black)
     tube(x+k,2.1+.24*w(),-1.47,.3,.43,k%2?accent:'!#e25129')
     block(x+k,.94,-2.26,.97,1.01,1.1,copper)
     for(let u=0;u<3;u++)tube(x+k-.32+u*.31,1.55,-1.95,.24,.13+w()*.34,u%2?'#44a599':'#ca7953')
    }
    for(let s of [-1,1]){
     tube(x+3.5*s,2,-1.36,.09,4,steel)
     for(let a=0;a<3;a++)block(x+3.5*s,.65+a*.54,-.91,.75,.49,.7,'#915439')
    }
    for(let y=0;y<4;y++)block(x,4.52+y*.33,-4.92,7.4,.08,.07,steel)
   }
   if(i===1){
    block(x,.43,-3.8,7.7,.32,5.2,'#243443')
    for(let s of [-1,1]){
     block(x+s*2.75,4,-4,.62,8,.81,'#a95430')
     block(x+s*2.75,4,-3.56,.17,7.8,.08,lit)
     block(x+s*2.16,.89,-1.9,2.13,1.75,1.78,steel)
     for(let k=0;k<8;k++)block(x+s*2.16-.96+k*.26,.92,-.98,.052,1.65,.07,black)
     tube(x+s*1.3,.65,-.69,.34,1.21,black);tube(x+s*1.3,1.24,-.69,.42,.092,accent)
    }
    block(x,7.95,-3.97,8.38,.62,1.25,'#b05a31')
    for(let k=-1;k<=1;k++)block(x+k*.23,5.98,-3.56,.033,3.7,.03,black)
    block(x,4.1,-3.56,.87,.54,.62,'#ff9a45')
    for(let y=1;y<=4;y++)block(x,1.85+y*.44,-6.39,7.7,.12,.1,y===3?accent:steel)
    for(let a=0;a<12;a++)block(x-3.5+a*.58,.065,3.92,.24,.025,.9,'#bf6c33')
   }
   if(i===2){
    block(x,5.1,-5,7.98,10.2,2.35,'#728398')
    for(let k=0;k<5;k++)block(x,.15+k*.155,-.76-k*.56,7.93,.2,.59,white)
    for(let s of [-1,1]){
     for(let k=0;k<3;k++){
      let a=x+s*(2.22+k*.62)
      block(a,5.59,-2.97,.42,11,1.46,'#b3bacc')
      block(a,5.59,-2.22,.068,10.6,.035,k===0?accent:steel)
     }
     block(x+s*.81,2.2,-3.66,1.54,3.44,.28,'#182538')
     block(x+s*.16,1.84,-3.49,.038,1.1,.074,lit)
    }
    block(x,4.5,-2,7.72,.38,3.27,white)
    block(x,4.28,-.38,7.72,.064,.08,accent)
    for(let k=-2;k<=2;k++)block(x+k*.77,7,-3.67,.64,3.65,.17,k%2?deep:'#64637c')
   }
   if(Math.abs(j)<=1){
    lightbox(x,i===0?3.92:i===1?3.07:3.54,off-(i===0?1.1:i===1?.97:1.13),4.92,1.1,[[['Spare Ribs','Exchange','Courtyard Tea'],['Parts Depot','Dispatch','Ticket Gate'],['Archive','Review','Hearing Room']][i][j+1],['NIGHT MARKET','NORTH QUAY','IVORY HEIGHTS'][i]+'   /   0'+(j+2)],ink,'#0b171f')
    glow(x,3,-.91,7,3);let f=haze(x,.083,1,3.2,7,parseInt(ink.slice(1),16),.25,true);sprites4.push([i,f])
   }
  }
  for(let a=0;a<9;a++){let f=haze(-13+a*3,1,off-1,5,2,parseInt(ink.slice(1),16),.1);cityGas.push([f,i,a])}
 }
 for(let {i,list,col,round} of Object.values(groups)){
  let mat=col.startsWith('!')?new T.MeshBasicMaterial({color:col.slice(1)}):new T.MeshStandardMaterial({color:col,metalness:.2,roughness:.46})
  let m=new T.InstancedMesh(round?cyl:cube,mat,list.length)
  list.forEach((a,k)=>m.setMatrixAt(k,a));scene.add(m);sprites4.push([i,m])
 }
 for(let i=0;i<3;i++){let e=document.createElement('button');e.className='label';e.hidden=true;e.onclick=()=>approach(i);tags.append(e);plaques.push(e)}
}
function arrive(i){
 if(district<0)home=hero.position.clone()
 district=i;room=-1;focus=0;target=null;title=false;hero.position.set(0,.07,3.76)
 actorMount.position.z=islandZ(i);hero.userData.shadow.position.z=islandZ(i)+hero.position.z
 districtLamp.color.set( +('0x'+(i>=11?'#'+acc[currentWard()]:i>=3?'#'+addresses[i-3][3]:colors4[i]).slice(1)));districtLamp.position.set(0,2.9,islandZ(i))
 world()
}
function leaveArea(){
 if(district>=0){hero.position.copy(home);district=-1;actorMount.position.z=0;target=null;home=null;walkTo=-1}
}
function back(){leaveArea();if(state().role<0)return intro();world()}
function approach(i){target={x:(i-1)*8+.12,z:.69,station:i}}
function districtWorld(){
 modal=false;title=false;room=-1;focus=0;acts=[];canExit=false;target=null
 let j=s.ch,d=state(),active=district===where(),m=active?(d.jobs[j]<0?nowCase()[8]:'Original filed'):'Local calls available'
 ui.innerHTML='<div class=hud><small>'+boroughs[district]+' / '+guild[district]+'</small>'+m+'</div><div class=menu>'+btn('Return to seawall',back,'primary')+btn('Fleet V',()=>garage8(9))+btn('Transit • H',()=>show11(2))+btn('The Borrowed Hour',case10)+btn('After hours',()=>nightMap())+btn('New districts M',atlas7)+btn('Buildings B',directory5)+btn('Field desk',board4)+btn('Contacts',connections)+btn('Gear',profile)+btn('Save',menu)+'<span>Select a station / Press  E  for nearest station</span></div><div class=compass>'+stations.map((n,i)=>btn((i===0?'‹ ':i===2?'› ':'')+(active?i===2?contacts[contact()][0]:n:n),()=>approach(i))).join('')+'</div>'
}
function scene4(now){
 const outside=district>=0,off=outside?islandZ(district):0
 for(let [id,o] of sprites4)o.visible=id===district
 for(let [f,id,a] of cityGas){f.visible=id===district;if(f.visible){let t=(now*.00021+a/9)%1;f.position.y=.13+2.32*t;f.material.opacity=.16*Math.sin(t*Math.PI)}}
 districtLamp.visible=outside&&district<3
 drops.position.z=off
 wet.position.z=1.3+off
 if(outside){
  districtLamp.position.x=hero.position.x
  hero.userData.shadow.position.z+=off
  cam.position.z+=off;keylight.position.z+=off;backlight.position.z+=off
 }
 scene.fog.color.set(outside&&district<3?[0x653028,0x154454,0x45385f][district]:0x154454)
 cam.updateMatrixWorld()
 plaques.forEach((e,i)=>{
  if(!outside||modal||district>=3){e.hidden=true;return}
  let pt=new V((i-1)*8,2.05,off-.4).project(cam)
  e.hidden=Math.abs(pt.x)>.92||pt.z>1;e.style.left=(pt.x+1)*50+'%';e.style.top=(1-pt.y)*50+'%'
  let active=district===where(),d=state(),name=active?i===2?contacts[contact()][0]:stations[i]:stations[i]
  e.textContent=(active&&(i===2?d.jobs[s.ch]>=0:d.search[s.ch]&(1<<i))?'◆ ':'+ ')+name
 })
}

function settings4(){acts=[];screen4('System / 09','Sound and graphics',row4(btn('Toggle rain',sound),btn('Graphics',()=>{cinema=!cinema;tip(cinema?'Cinematic':'Performance')}))+'<p class=quiet>English transcripts. F  field desk, Q  casebook, E  interact.</p>')}
import {rows as addresses,parts as interiors} from './interiors.json'
const areaNames=['South Seawall',...boroughs],heads=[],hotspots=[],doorTags=[],lights5=[],reward5=['Clear alert','Skill points  +1','Credits  +16','Pass  +1']
let speaking5=false
function normalize5(v){init9(v);check7(v);
 for(let [key,max] of [['scans',3],['owners',2],['used',14]]){
 let data=v[key]??Array(8).fill(0)
 if(!Array.isArray(data)||data.length!==8||!data.every(x=>Number.isInteger(x)&&x>=0&&x<=max))throw Error(key)
 v[key]=data
 }
}
function build5(){
 const batches={},face=cyl.clone().rotateX(Math.PI/2)
 for(let i=0;i<8;i++){
 let off=400+i*100,a=addresses[i],head=new T.Group()
 scene.add(head);heads.push(head);head.position.set(0,1.77,off-.61)
 lightbox(0,3.31,off-2.64,4.18,1.08,[a[0],a[4]+'     /    D09   0'+(i+1)],'#'+a[3],'#091724')
 for(let side of [-1,1])haze(side*4.35,1.78,off-.45,4.6,2.8,parseInt(a[3],16),.22)
 }
 for(let [g,x,y,z,w,h,d,c,t,a] of interiors){
 let isHead=g.startsWith('Head'),id=+g.slice(-1),k=g+c+t
 let o=batches[k]??={id,isHead,c,t,ms:[]}
 temp.position.set(x,y-(isHead?1.77:0),z-(isHead?399.39+id*100:0));temp.rotation.set(0,0,a);temp.scale.set(w,h,d);temp.updateMatrix();o.ms.push(temp.matrix.clone())
 }
 for(let {id,isHead,c,t,ms} of Object.values(batches)){
 let mat=c[0]=='!'?new T.MeshBasicMaterial({color:'#'+c.slice(1)}):new T.MeshStandardMaterial({color:'#'+c,roughness:.35,metalness:.29})
 let m=new T.InstancedMesh([cube,cyl,face][t],mat,ms.length);ms.forEach((a,j)=>m.setMatrixAt(j,a));(isHead?heads[id]:scene).add(m)
 }
 for(let k=0;k<3;k++){
 let e=document.createElement('button');e.className='label';e.hidden=true;e.onclick=()=>walk5(k);hotspots.push(e);tags.append(e)
 let l=new T.PointLight(0xffffff,12,6);scene.add(l);lights5.push(l)
 }
 for(let k=0;k<2;k++){
 let e=document.createElement('button');e.className='label entrance';e.hidden=true;e.onclick=()=>enter5(2*(district+1)+k);doorTags.push(e);tags.append(e)
 }
}
function directory5(){
 acts=[];let count=s.owners.filter(Boolean).length
 panel('District 09 / Open tonight '+count+' / 8','Building directory',row4(btn('New districts · 6 more buildings',atlas7,'primary'))+'<p class=quiet>Find two clues and explain them to the resident. Help them to unlock a service once per chapter.</p><div class=doors>'+addresses.map((a,i)=>btn((s.owners[i]?'◆ ':'')+a[0]+'<br><small>'+areaNames[i>>1]+' / '+a[1]+' · '+a[2]+'</small>',()=>enter5(i))).join('')+'</div>',true,true)
}
function enter5(i){
 finishLine();speaking5=false;arrive(3+i)
}
function exit5(){
 let z=Math.floor((district-3)/2)-1
 if(z<0)back();else arrive(z)
}
function walk5(k){
 if(modal||district<3)return
 target={x:(k-1)*4.35,z:.68,station:k}
}
function room5(){
 acts=[];modal=false;canExit=false;target=null;focus=0;speaking5=false
 let i=district-3,a=addresses[i],v=s.owners[i],m=s.scans[i]
 ui.innerHTML='<div class=hud><small>'+areaNames[i>>1]+' / '+a[4]+'</small>'+a[0]+' · '+(v?'Helped '+a[1]:'Evidence  '+((m&1)+(m>>1))+' / 2')+'</div><div class=menu>'+btn('Exit',exit5,'primary')+btn('Fleet V',()=>garage8(9))+btn('Transit • H',()=>show11(2))+btn('The Borrowed Hour',case10)+btn('After hours',()=>nightMap())+btn('New districts M',atlas7)+btn('Buildings B',directory5)+btn(a[6],()=>walk5(0))+btn(a[1]+' · '+a[2],()=>walk5(1))+btn(a[8],()=>walk5(2))+btn('Save',menu)+'<span>Click a target or press  E  to approach</span></div>'
}
function visit5(k){
 let i=district-3,a=addresses[i],v=s.owners[i]
 acts=[];speaking5=k===1
 if(k!==1){
  s.scans[i]|=k?2:1;save()
  panel(a[0]+' / Inspect',a[k?8:6],'<p>'+a[k?9:7]+'</p>'+row4(btn('Visit '+a[1],()=>{world();walk5(1)},'primary'),btn('Check other site',()=>{world();walk5(2-k)})));return
 }
 let label=a[1]+' · '+a[2]
 if(v)return panel(a[0]+' / '+budget(),label,'<p>'+a[15+v]+'</p><p>'+a[18]+'</p>'+row4(s.used[i]===s.ch+1?btn('Used this chapter',world):btn(a[19]+' / '+reward5[i%4],()=>use5(i),'primary'),btn('Exit',exit5)))
 let m=s.scans[i]
 panel(a[0]+' / Resident',label,'<p>'+a[5]+'</p>'+(m===3?'<p>'+a[10]+'</p>'+stack4(...[0,1].map(q=>btn(a[11+q],()=>{if(q!==+a[13])return tip('Check both clues again.');acts=[];panel(a[0],label,'<p>“What would you do?”</p>'+stack4(...[0,1].map(b=>btn(a[14+b],()=>finish5(i,b)))))}))):row4(...[0,2].map(j=>btn((m&(j?2:1)?'◆ ':'')+a[j?8:6],()=>{world();walk5(j)})))))
}
function finish5(i,b){
 if(s.owners[i])return
 s.owners[i]=1+b;state().rep[Math.max(0,(i>>1)-1)]++;save();visit5(1)
}
function use5(i){
 if(!s.owners[i]||s.used[i]===s.ch+1)return
 let d=state(),q=i%4;if(!q&&!d.heat)return tip('No alert. Your use is saved.')
 if(!q)d.heat=0;else if(q===1)d.xp++;else if(q===2)d.credits+=16;else d.passes++
 s.used[i]=s.ch+1;save();visit5(1);tip(reward5[q])
}
function scene5(now){
 if(district>=11){for(let el of [...hotspots,...doorTags])el.hidden=true;for(let l of lights5)l.visible=false;return}
 let i=district-3,off=400+i*100
 function project5(e,x,y,z,hide){
  if(hide){e.hidden=true;return}
  let p=new V(x,y,z).project(cam);e.hidden=p.z>1||Math.abs(p.x)>.88||Math.abs(p.y)>.8;e.style.left=(p.x+1)*50+'%';e.style.top=(1-p.y)*50+'%'
 }
 if(i>=0){
  let a=addresses[i];wet.visible=false;drops.visible=false;scene.fog.color.set(0x132534)
  heads[i].rotation.y=clamp(Math.atan2(hero.position.x,hero.position.z+.61),-.75,.75)+.05*Math.sin(now*.002)
  heads[i].rotation.x=.038*Math.sin(now*(speaking5?.009:.0017))
  if(modal&&speaking5){
   hero.visible=false;hero.userData.shadow.visible=false;cam.position.set(.36,1.68,off+1.88);cam.lookAt(-.46*cam.aspect,1.53,off-.55)
  }else{
   let p=hero.position;cam.position.set(p.x*.78+.65,3.47,off+6.68+p.z*.78);cam.lookAt(p.x*.78,1.21,off+p.z*.76-.4)
  }
  cam.updateMatrixWorld()
 }
 for(let k=0;k<3;k++){
  let l=lights5[k];l.visible=i>=0
  if(i>=0){l.position.set((k-1)*4.35,2.83,off+.55);l.color.set(k===1?0xffe8d5:parseInt(addresses[i][3],16));l.intensity=k===1?8:18
  hotspots[k].textContent=((k===1?s.owners[i]:s.scans[i]&(k===2?2:1))?'◆ ':'+ ')+addresses[i][[6,1,8][k]]}
  project5(hotspots[k],(k-1)*4.35,k===1?2.29:1.72,off-.36,i<0||modal)
 }
 doorTags.forEach((e,k)=>{
 let idx=(district+1)*2+k
 if(i<0)e.textContent='↳ '+addresses[idx][0]
 project5(e,k?4:-4,1.38,(district<0?0:islandZ(district))-.51,i>=0||modal||ride)
 })
}

import imagesEN from './cast.json'
function faceCard(i){
 return '<div class="idphoto" aria-hidden="true" style="background-image:url(data:image/jpeg;base64,'+imagesEN[i]+');background-position:'+([0,0,0,0,0,0,0,0,0,33.33][i])+'% top;background-size:'+([400,400,500,400,400,500,400,500,400,400][i])+'% auto"></div>'
}
function album(i){
 acts=[];let a=contacts[i]
 panel('DISTRICT 09 / PERSONNEL     '+String(i+1).padStart(2,'0')+' / 10',a[0],'<p class=byline>'+a[1]+'   ·   '+boroughs[+a[2]]+'</p><img class=turnaround src="data:image/jpeg;base64,'+imagesEN[i]+'" alt="'+a[0]+' costume studies">'+row4(btn('Previous',()=>album((i+9)%10)),btn('Next',()=>album((i+1)%10),'primary'),btn('Title screen',intro)),false,true)
}
import city7 from './wards.json'
const {wards,sites,orgs,acc}=city7
const marker7=[],beams7=[],scenery7=[],panels7=[]
const clean7=()=>({seen:[0,0,0,0,0,0],rulings:[0,0,0,0,0,0],joined:-1,claimed:[0,0,0,0]})
function check7(v){
 const d=v.wards??=clean7()
 for(let [key,n,max] of [['seen',6,7],['rulings',6,2],['claimed',4,14]])if(!Array.isArray(d[key])||d[key].length!==n||!d[key].every(x=>Number.isInteger(x)&&x>=0&&x<=max))throw Error(key)
 if(!Number.isInteger(d.joined)||d.joined< -1||d.joined>3)throw Error('membership')
}
const civic=()=>s.wards??=clean7()
const standing=k=>civic().rulings.reduce((v,x,i)=>v+Number(x>0&&+sites[i][15+x]===k),0)
const currentWard=()=>district>=20?[0,2,1,2,2,0,1,2][district-20]:district<14?district-11:Math.floor((district-14)/2)
function build7(){calls9();
 let bins={},disc=cyl.clone().rotateX(Math.PI/2)
 for(let [id,x,y,z,w,h,d,c,t,a] of city7.parts){
 let u=bins[id+c+t]??={id:+id,c,t,ms:[]}
 temp.position.set(x,y,z);temp.rotation.set(0,0,a);temp.scale.set(w,h,d);temp.updateMatrix();u.ms.push(temp.matrix.clone())
 }
 for(let {id,c,t,ms} of Object.values(bins)){
 let mat=c[0]==='!'?new T.MeshBasicMaterial({color:'#'+c.slice(1)}):new T.MeshStandardMaterial({color:'#'+c,roughness:.41,metalness:.22})
 let m=new T.InstancedMesh([cube,cyl,disc][t],mat,ms.length);ms.forEach((a,i)=>m.setMatrixAt(i,a));scene.add(m);scenery7.push([id,m]);m.visible=false
 }
 for(let [id,x,y,z,w,h,t,c] of city7.signs){
 let m=lightbox(x,y,z,w,h,[t.toUpperCase(),id<3?wards[id].toUpperCase():'D09   /   '+String(id-2).padStart(2,'0')+'    •    '+(id>=9?places9[id-9]:sites[id-3])[0].toUpperCase()],'#'+c,'#08131d')
 scenery7.push([id,m]);m.visible=false
 }
 for(let k=0;k<3;k++){
 let el=document.createElement('button');el.className='label';el.hidden=true;el.onclick=()=>walk7(k);tags.append(el);marker7.push(el)
 let l=new T.PointLight(0xffffff,22,7);scene.add(l);beams7.push(l);l.visible=false
 }
}
function atlas7(){
 acts=[];let d=civic()
 panel('CITY TRANSIT   /   '+d.rulings.filter(Boolean).length+' OF 6 CASES CLOSED','Beyond the seawall','<p class=quiet>Take the tram to a neighborhood or choose a building below. Each address holds three connected rooms.</p>'+wards.map((w,i)=>'<div class="rail">'+btn('0'+(i+1)+'　'+w,()=>arrive(11+i),'primary')+sites.slice(i*2,i*2+2).map((r,k)=>btn((d.rulings[i*2+k]?'◆ ':'')+r[0],()=>arrive(14+i*2+k))).join('')+'</div>').join('')+row4(btn('After hours',()=>nightMap()),btn('Organizations',societies7),btn('Case journal',log7),btn('Other buildings',directory5),btn('Seawall',back)),true,true)
}
function societies7(){
 acts=[];let d=civic()
 panel('CIVIC NETWORK   /   '+budget(),'Organizations','<p class=quiet>Back an organization in a building case to earn trust. Join one partner per campaign. Your partner grants a benefit each chapter. Other groups grant it once you earn two trust.</p>'+orgs.map(([name,desc,benefit],i)=>{
 let trust=standing(i)
 return '<article class=org><strong>'+name+'</strong>　'+trust+' trust'+(d.joined===i?'　• MEMBER':'')+'<br>'+desc+row4(...(d.joined<0&&trust?[btn('Join',()=>pledge7(i))]:[]),btn((d.claimed[i]===s.ch+1?'Used · ':'')+benefit,()=>claim7(i)))+'</article>'}).join('')+row4(btn('City map',atlas7),btn('Case journal',log7)),true,true)
}
function pledge7(i){
 acts=[];panel('MEMBERSHIP',orgs[i][0],'<p>This affiliation lasts until the end of this playthrough. You can still support other organizations.</p>'+row4(btn('Sign membership',()=>{if(civic().joined===-1&&standing(i)>0)civic().joined=i;save();societies7()},'primary'),btn('Cancel',societies7)))
}
function claim7(i){
 let d=civic(),r=state()
 if(d.claimed[i]===s.ch+1)return tip('Already used this chapter.')
 if(i!==d.joined&&standing(i)<2)return tip('Membership or two trust required.')
 if(i===2&&!r.heat)return tip('No active alert. Benefit preserved.')
 if(i===0)r.credits+=18;if(i===1)r.xp++;if(i===2)r.heat--;if(i===3)r.passes++
 d.claimed[i]=s.ch+1;save();societies7()
}
function log7(){
 acts=[];let d=civic()
 panel('FIELD NOTES','Neighborhood cases',sites.map((r,i)=>'<article class=org>'+btn(r[0],()=>arrive(14+i))+'　'+r[1]+'<p>'+ (d.rulings[i]?r[19+d.rulings[i]]:[0,1,2].map(k=>(d.seen[i]&(1<<k)?'◆ ':'◇ ')+r[4+3*k]).join(' · '))+'</p></article>').join('')+row4(btn('Organizations',societies7),btn('City map',atlas7)),true,true)
}
function point7(k){if(district>=20)return places9[district-20][2+k]
 let a=currentWard()
 return district<14?(k===1?'Tram stop':sites[2*a+(k===2?1:0)][0]):sites[district-14][4+3*k]
}
function arrive7(){if(district>=20)return here9()
 acts=[];modal=false;canExit=false;target=null;focus=0;title=false
 let a=currentWard(),inside=district>=14,n=district-14,r=sites[n],d=civic()
 ui.innerHTML='<div class=hud><small>'+wards[a]+(inside?'  /  '+r[0]:'  /  TRAM 0'+(a+1))+'</small>'+(inside?r[1]+(d.rulings[n]?' · Resolved':' · '+[1,2,4].filter(bit=>d.seen[n]&bit).length+'/3 visited'):'Choose an entrance or change lines')+'</div><div class=menu>'+btn(inside?'Exit building':'City map M',inside?()=>arrive(11+a):atlas7,'primary')+[0,1,2].map(k=>btn(point7(k),()=>walk7(k))).join('')+btn('Fleet V',()=>garage8(9))+btn('Organizations',societies7)+btn('Journal',log7)+btn('Save',menu)+btn('Seawall',back)+'</div>'
}
function walk7(k){
 if(modal||district<11)return
 let x=(k-1)*8
 if(district>=14&&Math.abs(hero.position.x-x)>3.55)target={x:hero.position.x,z:3.38,next7:{x,z:3.38,next7:{x,z:.64,station:k}}}
 else target={x,z:.66,station:k}
}
function action7(k){if(district>=20)return talk9(k)
 const a=currentWard()
 if(district<14){
 if(k===1)return atlas7()
 return arrive(14+2*a+(k===2?1:0))
 }
 acts=[];let n=district-14,r=sites[n],d=civic(),v=d.rulings[n];d.seen[n]|=1<<k;save()
 let head=r[0]+'  /  '+point7(k)
 let go=q=>()=>{world();walk7(q)}
 if(k<2)return panel(head,r[5+3*k],'<p>'+r[6+3*k]+'</p>'+row4(btn(point7(1-k),go(1-k)),btn(point7(2),go(2),'primary')))
 let info7=faceCard(+r[2])+'<small>CALL  /  '+contacts[+r[2]][0]+'</small><p>'+r[3]+'</p>'
 if(v)return panel(head,r[1],info7+'<p>'+r[19+v]+'</p><p>'+r[22]+'</p>'+row4(btn('Organizations',societies7),btn('Exit to '+wards[a],()=>arrive(11+a))))
 if((d.seen[n]&3)!==3)return panel(head,r[11],info7+'<p>Check both rooms before making a finding.</p>'+row4(btn(point7(0),go(0)),btn(point7(1),go(1))))
 panel(head,r[1],info7+'<p>'+r[12]+'</p>'+stack4(...[0,1].map(i=>btn(r[13+i],()=>{if(i!==+r[15])return tip('One detail contradicts that. Compare the room notes.');decide7(n)})))+row4(btn('Review notes',()=>{acts=[];panel(head,'Room notes','<p>'+r[6]+'</p><p>'+r[9]+'</p>'+btn('Resume call',()=>action7(2)))})))
}
function decide7(n){
 let r=sites[n];acts=[]
 panel(r[0],r[1],'<p>Your choice changes the local response and earns one trust with the group you support.</p>'+stack4(...[0,1].map(k=>btn(r[18+k]+'<br><small>'+orgs[+r[16+k]][0]+'  +1</small>',()=>resolve7(n,k))))+row4(btn('Decide later',world)))
}
function resolve7(n,k){
 if(!civic().rulings[n]&&civic().seen[n]===7){civic().rulings[n]=k+1;state().credits+=8;save()}
 action7(2)
}
function draw7(now){
 let id=district-11,out=id<3
 for(let [key,m] of scenery7)m.visible=id===key
 if(id<0){marker7.forEach(e=>e.hidden=true);beams7.forEach(l=>l.visible=false);return}
 let a=currentWard(),p=hero.position,z=islandZ(district)
 scene.fog.color.set([0x563730,0x235058,0x372f54][a])
 if(!out){
  wet.visible=false;drops.visible=false
  let fx=clamp(p.x,-7.78,7.78);cam.position.set(fx+.64,3.62,z+7.17+p.z*.8);cam.lookAt(fx,1.35,z+p.z*.78-.86);cam.updateMatrixWorld()
 }
 for(let k=0;k<3;k++){
 let x=(k-1)*8,l=beams7[k],e=marker7[k]
 l.visible=true;l.position.set(x,3.12,z+(out?.85:-.36));l.intensity=out?36:22
 l.color.set(out?'#'+acc[a]:['#ffdda4','#c9faff','#f1dbff'][a])
 let pt=new V(x,out?2.2:1.91,z-.35).project(cam)
 e.hidden=modal||pt.z>1||Math.abs(pt.x)>.77||Math.abs(pt.y)>.83
 e.style.left=(pt.x+1)*50+'%';e.style.top=(1-pt.y)*50+'%'
 e.textContent=(!out&&(id>=9?s.leads9[id-9]:civic().seen[id-3])&(1<<k)?'◆ ':'+ ')+point7(k)
 if(id>=9&&k!==1){
  let j=2*(id-9)+(k===2?1:0)
  e.textContent+='  /  '+people9[j][0]
 }
 }
}

init().catch(e=>{console.error(e);tip('Cannot load models. Please use a desktop browser with  WebGL 2  support.')})

let audio
function sound(){
 if(audio){audio.close();audio=null;tip('Muted');return}
 audio=new AudioContext()
 const b=audio.createBuffer(1,audio.sampleRate*4,audio.sampleRate),v=b.getChannelData(0)
 for(let j=0;j<v.length;j++)v[j]=.09*(Math.random()-.5)
 let src=audio.createBufferSource(),filter=audio.createBiquadFilter()
 filter.frequency.value=2300;src.buffer=b;src.loop=true;src.connect(filter).connect(audio.destination);src.start()
 tip('Rain on')
}

import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {records as jobs8,models as parts8,pics as photos8} from './fleet.json'
let run8=null
const marks8=[64,166],runs8=()=>s.runs8??=Array(6).fill(0)
function garage8(id){
 if(run8){
  const gs=new Set(),ms=new Set()
  run8.sc.traverse(o=>{if(o.geometry)gs.add(o.geometry);if(o.material)ms.add(o.material)})
  gs.forEach(g=>g.dispose());ms.forEach(m=>{m.map?.dispose();m.dispose()})
  run8=null
 }
 keys={};tags.hidden=true;acts=[]
 let r=jobs8[id],mission=id<6||id>=9
 panel('Seawall Motor Pool   /   '+runs8().reduce((a,b)=>a+b,0)+' of 14 runs logged',r[0]+'  ·  '+r[1],
 '<img alt="'+r[0]+' concept" style="width:100%;height:min(34vh,350px);object-fit:contain;background:#020b10;display:block" src="'+photos8[id]+'"><p><em>'+r[2]+(mission?'  /  '+r[3]+'  →  '+port9(id):'')+'</em><br>'+(mission?r[4]:r[3])+'</p>'+
 row4(btn('3D hangar',()=>show11(id===15?1:0)),mission?btn(runs8()[id]?'Replay route':((id>=9&&id<12||id===13)?'Fly route':'Drive route')+'  +₵6',()=>start8(id),'primary'):btn('View first assignment',()=>garage8(jobs8.findIndex(x=>x.slice(7,9).includes(String(id)))),'primary'),btn(title?'Title screen':'Back to city',()=>{tags.hidden=false;title?intro():world()}))+
 row4(btn('After hours',()=>{tags.hidden=false;nightMap(id>=9?id-9:0)}),...jobs8.map((j,i)=>btn((runs8()[i]?'✓ ':'')+j[0],()=>garage8(i),i===id?'primary':''))),false,true)
}
function start8(id){
 keys={};tags.hidden=true;modal=true;target=null
 const sc=new T.Scene(),roadCam=new T.PerspectiveCamera(40,cam.aspect,.08,92),air=id>=9&&id<=11||id===13,water=id===5||id===12||id===14,rail=id===4||id===16,r=jobs8[id]
 const t=run8={sc,roadCam,id,r,x:0,v:0,phase:0,paused:false,wheels:[],actors:[],air,alt:0}
 sc.background=new T.Color(0x37505d);sc.fog=new T.FogExp2(0x37505d,.035)
 sc.add(new T.HemisphereLight(0xfff6ee,0x89b9da,1.75))
 let sun=new T.DirectionalLight(0xffdeb6,2.3);sun.position.set(4,8,4);sc.add(sun)
 const mats={},box=new T.BoxGeometry(),round=new RoundedBoxGeometry(1,1,1,2,.115),disc=new T.CylinderGeometry(.5,.5,1,28).rotateX(Math.PI/2)
 function make(parent,x,y,z,w,h,d,c,g=box){
  let m=mats[c]??=(c[0]==='!'?new T.MeshBasicMaterial({color:'#'+c.slice(1)}):new T.MeshStandardMaterial({color:'#'+c,roughness:c==='102937'?.12:c==='111820'?.76:.31,metalness:c==='94a9ae'?.72:.3}))
  let o=new T.Mesh(g,m);o.position.set(x,y,z);o.scale.set(w,h,d);parent.add(o);return o
 }
 let axis=new T.CylinderGeometry(.5,.5,1,32).rotateZ(Math.PI/2);function model(i){
  let a=new T.Group(),groups={};sc.add(a)
  for(let [k,x,y,z,w,h,d,c,angle,tag,mesh] of parts8[i]){
   if(k==='hull'){
    let geo=new T.BufferGeometry(),ix=[]
    geo.setAttribute('position',new T.Float32BufferAttribute(mesh[0].flat(),3))
    for(let f of mesh[1])for(let q=1;q<f.length-1;q++)ix.push(f[0],f[q],f[q+1])
    geo.setIndex(ix);geo.computeVertexNormals();make(a,0,0,0,1,1,1,c,geo);continue
   }
   if(tag==='Blade'){
    let cx=id===9?1.36*Math.sign(x):-.38,cz=(id===9?1.68:3)*Math.sign(z)
    let pivot=groups['Spin'+cx+','+cz]
    if(pivot){let o=make(pivot,x-cx,y-pivot.position.y,z-cz,w,h,d,c,round);o.rotation.y=angle;continue}
   }

   if(tag==='Spin')tag='Spin'+x+','+z;let parent=a
   if(tag.startsWith('Wheel')||tag==='Fan'||tag.startsWith('Spin')){
    let pivot=groups[tag]
    if(!pivot){
     pivot=groups[tag]=new T.Group();a.add(pivot)
     pivot.position.set(x,tag==='Fan'?1.65:y,z);t.wheels.push([pivot,y,tag==='Fan'?1:tag.startsWith('Spin')?2:0])
    }
    parent=pivot;x-=pivot.position.x;y-=pivot.position.y;z-=pivot.position.z
   }
   let o=make(parent,x,y,z,w,h,d,c,k==='disc'?disc:k==='axis'?axis:round)
   if(tag==='Guard')o.rotation.x=angle
   else if(tag==='Rotor')o.rotation.y=angle
   else o.rotation.z=angle;if(k==='axis')o.scale.set(d,h,w)
  }
  return a
 }
 t.car=id===0||id===15?ride11(id===0?0:1,t.wheels):model(id)
 if(id===0||id===15){sc.add(t.car);sc.environment=sky11;t.car.traverse(o=>{if(o.isMesh){o.geometry=o.geometry.clone();o.material=o.material.clone()}})}
 let rim=new T.DirectionalLight(0xffa657,2.2);rim.position.set(-3,2,-4);sc.add(rim)

 let shade=new T.Mesh(new T.CircleGeometry(1,32),new T.MeshBasicMaterial({color:0x00070d,transparent:true,opacity:.66}))
 shade.rotation.x=-Math.PI/2;shade.scale.set([2.7,3.5,1.4,3.5,5.4,3,0,0,0,2.4,3.6,5,4,4.3,4,3.4,5.6][id],id===2?.55:1.55,1);shade.position.y=.028;sc.add(shade);t.shade=shade
 let fill=t.fill=new T.PointLight(0x68deff,42,12);sc.add(fill)
 const b=(...args)=>make(sc,...args)
 b(91,-.26,0,244,.5,11,water?'115469':'263644')
 for(let s of [-1,1]){
  b(90,.1,5*s,240,.42,1.55,'3b515a')
  if(rail)b(90,.025,.81*s,240,.052,.15,'a7b1ae')
  if(!water&&!air)b(90,.008,3.8*s,240,.02,.088,'de9840')
 }
 for(let j=-5;j<39;j++){
  let x=j*6,c=j%3?'!7ce3ec':'!ffb964',h=7+(j+6)*13%15
  b(x,h/2,-13,5.98,h,7,j%3?'233745':'35434b')
  b(x,1.81,-9.34,5.5,3.6,.47,'10212c');b(x,3.91,-8.93,6,.22,1.52,'536571')
  b(x,3.75,-8.36,5.2,.084,.09,c)
  for(let l=0;l<5;l++)b(x,5+l*2.1,-9.42,4.8,.45,.21,(j+l)%4?'152733':c)
  if(water){for(let w=0;w<9;w++)b(x+Math.sin(w*x)*2,.014,Math.cos(w*4+j)*3.73,1.31+.61*Math.sin(j+w),.018,.042,w%3?'357380':'698892')}
  if(id===16){b(x,5.38,-3.9,.18,10.7,.182,'354259');b(x,9.73,0,.213,.17,8,'43555d')}
  if(air){b(x,14,-21,5.92,28,5,'1e3748');for(let l=0;l<7;l++)b(x,10+l*2.5,-18.45,4.75,.39,.14,(j+l)%3?'364e5a':c)}if(!(j%3)){
   b(x,3,-4.85,.137,6,.137,'28343b');b(x,6,-3.7,.106,.09,2.45,c)
   b(x,.33,4.78,2.31,.071,.242,c)
  }
  if(water)b(x,.012,Math.sin(j*19)*3,2.5,.017,.068,'58848e')
  else if(!rail&&!air)b(x,.009,-2.9,2.9,.022,.115,'acbbc1')
 }
 for(let k=0;k<2;k++){
  let x=marks8[k],i=+r[7+k],o=model(i);o.position.set(x,i===7?2:.34,-4.1);t.actors.push([o,i])
  b(x,.17,-4.35,6,.31,2.47,'47616c')
  for(let dx of [-5.8,5.8])b(x+dx,.017,0,.155,.019,7.8,'!ffc364')
  sc.add(lightbox(x,4.14,-5.3,5.7,1.84,[jobs8[i][0].toUpperCase(),'STOP  0'+(k+1)+'    /    '+port9(id).toUpperCase()],'#ffce88','#172431'))
 }
 let rain=new Float32Array(600*6)
 for(let j=0;j<rain.length;j+=6){let x=Math.random()*34-17,y=Math.random()*12,z=Math.random()*19-12;rain.set([x,y,z,x+.04,y+.29,z],j)}
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(rain,3))
 t.rain=new T.LineSegments(geo,new T.LineBasicMaterial({color:0xbdd9e8,transparent:true,opacity:.27}));sc.add(t.rain)
 hud8()
}
function hud8(){
 acts=[];run8.paused=false;keys={}
 ui.innerHTML='<div class=hud><small>'+run8.r[0]+'  /  '+run8.r[2]+'</small><div id=miles8></div></div><div class=menu>'+btn('Fleet · Esc',()=>garage8(run8.id))+
 ['Reverse · A','Brake · Space','Forward · D'].map((n,j)=>'<button style="touch-action:none" data-drive="'+j+'">'+n+'</button>').join('')+btn('Inspect · E',inspect8,'primary')+'</div>'
 ui.querySelectorAll('[data-drive]').forEach((b,i)=>{let key=['a',' ','d'][i];b.onclick=e=>e.stopPropagation();b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys[key]=true};b.onlostpointercapture=b.onpointerup=b.onpointercancel=()=>keys[key]=false})
}
function drive8(now,dt){
 let t=run8,{sc,roadCam:c,id}=t
 if(!t.paused){
  let input=Number(!!(keys.d||keys.arrowright||keys.w))-Number(!!(keys.a||keys.arrowleft||keys.s))
  let top=[23,16,24,13,15,18,0,0,0,28,24,17,21,35,14,22,29][id]
  t.v=T.MathUtils.damp(t.v,keys[' ']?0:input*top,keys[' ']?9:input?1.4:2.6,dt)
  t.x=clamp(t.x+t.v*dt,0,190)
  if(t.x===0||t.x===190)t.v=0
  let d=marks8[t.phase]-t.x
  $('miles8').textContent=Math.round(Math.abs(t.v)*3.6)+' km/h   ·   '+(t.air?'ALT '+Math.round(t.alt)+' m   ·   ':'')+jobs8[+t.r[7+t.phase]][0]+'   '+(Math.abs(d)<6?Math.abs(t.v)<1?'Press E to inspect':'Brake now':Math.ceil(Math.abs(d))+' m '+(d<0?'← reverse':'→'))
 }
 let alt=t.air?Math.min(1,Math.min(t.x,Math.abs(t.x-64),Math.abs(t.x-166))/24)**2*9:0
 t.alt=alt;t.shade.position.x=t.x;t.shade.material.opacity=.62/(1+alt)
 t.car.position.set(t.x,t.air?alt+.15+.07*Math.sin(now*.003):id===5||id===12||id===14?.048+.047*Math.sin(now*.003):0,0);t.fill.position.set(t.x-2,4+alt,-2)
 for(let [o,r,fan] of t.wheels)if(fan===2)o.rotation.y+=dt*21;else if(fan)o.rotation.x+=dt*(5+Math.abs(t.v));else o.rotation.z=-t.x/r
 for(let [o,i] of t.actors)if(i===7)o.position.y=2+.12*Math.sin(now*.003)
 t.rain.position.set(t.x,alt-(now*.009%3),0)
 c.aspect=cam.aspect;c.updateProjectionMatrix()
 let u=(id===11?1.94:id===16?1.91:id===13||id===14?1.72:id===10?1.58:id>=9?1.29:id===4?1.55:id===2?.79:1)*Math.max(1,1.36/c.aspect)
 c.position.set(t.x+5.6*u,3.45*u+alt,8.4*u);c.lookAt(t.x+1.22,1.1*u+alt,-.62)
 if(id===0||id===15){let mult=(id===0?1:1.24)*Math.max(1,1.45/c.aspect);c.position.set(t.x+4.76*mult,1.88*mult,5.87*mult);c.lookAt(t.x+.685,.968,0)}
 renderer.render(sc,c)
}
function inspect8(){
 let t=run8
 if(!t||t.paused)return
 if(Math.abs(t.x-marks8[t.phase])>=6||Math.abs(t.v)>=1)return tip('Stop between the amber lines. Hold Space to brake.')
 t.paused=true;t.v=0;keys={};acts=[]
 let i=t.id,k=t.phase,r=t.r,a=+r[7+k],pay=k&&!runs8()[i]
 if(pay){runs8()[i]=1;state().credits+=6;save()}
 panel(r[2]+'   /   '+r[3],jobs8[a][0],'<p>'+r[5+k]+'</p>'+(pay?'<em>Run logged   ·   +₵6</em>':'')+row4(k?btn(title?'Return to fleet':'Enter '+port9(i),()=>{garage8(i);if(!title){tags.hidden=false;arrive((i>=9?20:11)+Number(r[9]))}},'primary'):btn('Continue to '+jobs8[+r[8]][0],()=>{t.phase=1;hud8()},'primary'),btn('Fleet',()=>garage8(i))),false)
}

import night from './tide.json'
const {venues:places9,cast:people9,pics:images9}=night
jobs8.push(...night.records);parts8.push(...night.models.slice(0,8));photos8.push(...images9.slice(16,24))
const port9=i=>i>=9?places9[+jobs8[i][9]][0]:wards[+jobs8[i][9]]
const tint9=['ffb25a','ff6694','65ecd8','ffe298','ffb96b','92fafd','ff9372','f5dba7']
for(let i=0;i<8;i++){
 let r=places9[i],z0=islandZ(20+i)
 for(let [k,x,y,z,w,h,d,c,a] of night.models[i+8])
 city7.parts.push([9+i,x,y,z+z0,w,h,d,c,k==='disc'?2:k==='cyl'?1:0,a])
 for(let k=0;k<3;k++)city7.signs.push([9+i,8*(k-1),i===4&&k===1?4.34:3.19,z0-3.88,4.05,i===4&&k===1?.68:1.18,r[k+2],tint9[i]])
}
function init9(v){if(!Array.isArray(v.transit11)||v.transit11.length!==3||!v.transit11.every(x=>Number.isInteger(x)&&x>=0&&x<=3))v.transit11=[0,0,0];
 let d=docket10(v)
 if(!d||typeof d!=='object'||Array.isArray(d))throw Error('invalid order')
 for(let [k,max] of [['pairs',7],['questions',8],['verdict',4],['errors',100000]])if(!Number.isInteger(d[k])||d[k]<0||d[k]>max)throw Error(k)

 if(!Array.isArray(v.runs8))v.runs8=[]
 v.runs8=Array.from({length:17},(_,i)=>Number((i<6||i>8)&&v.runs8[i]===1))
 for(let [key,lim] of [['leads9',7],['choice9',2]])v[key]=Array.from({length:8},(_,i)=>{let n=v[key]?.[i];return Number.isInteger(n)&&n>=0&&n<=lim?n:0})
}
function nightMap(i=0){
 acts=[];target=null;let r=places9[i]
 panel('After hours  /  '+s.choice9.filter(Boolean).length+' of 8 cases  /  Night transit',r[0]+' · '+r[1],
 '<img style="width:100%;height:31vh;object-fit:cover" src="'+images9[24+i]+'"><div style="display:flex;gap:18px">'+people9.slice(2*i,2*i+2).map((a,j)=>'<div style="display:flex;align-items:center;gap:9px"><img style="width:60px;height:74px;object-fit:cover" src="'+images9[2*i+j]+'"><div>'+a[0]+'<br><small>'+a[1]+'</small></div></div>').join('')+'</div>'+
 row4(btn('Enter '+r[0],()=>{tags.hidden=false;arrive(20+i)},'primary'),btn(jobs8[i+9][1],()=>garage8(i+9)),btn(title?'Title screen':'Back',()=>title?intro():world()))+
 row4(btn('Transit',()=>show11(2)),btn('The Borrowed Hour',case10),...places9.map((v,k)=>btn((s.choice9[k]?'◆ ':'')+v[0],()=>nightMap(k),i===k?'primary':''))),false,true)
}
function here9(){
 acts=[];modal=false;canExit=false;target=null;title=false;focus=0
 let i=district-20,r=places9[i]
 ui.innerHTML='<div class=hud><small>'+r[0]+' / '+r[1]+'</small>'+r[5]+' · '+(s.choice9[i]?'Filed':[1,2,4].filter(b=>s.leads9[i]&b).length+'/3 visited')+'</div><div class=menu>'+btn('Case board',case10)+btn('After hours',()=>nightMap(i),'primary')+[0,1,2].map(k=>btn(point7(k),()=>walk7(k))).join('')+btn('Fleet V',()=>garage8(9+i))+btn('Map M',atlas7)+btn('Save',menu)+btn('Seawall',back)+'</div>'
}
function talk9(k,answer=false){if(district>=24)return interview10(k,answer)
 let i=district-20,r=places9[i],idx=2*i+Number(k===2),a=people9[idx],prop=k===1
 acts=[];s.leads9[i]|=1<<k;save()
 let body='<img style="float:left;width:38%;max-height:39vh;object-fit:cover;margin:0 21px 14px 0" src="'+images9[prop?24+i:idx]+'">'+(prop?r[6]:'<em>'+a[1]+'</em><p>“'+a[2]+'”</p>'+(answer?'<p>Eli  /  '+a[3]+'</p>“'+a[4]+'”':btn(a[3],()=>talk9(k,true))))+'<div style="clear:both"></div>'
 if(s.choice9[i])body+='<p>'+r[8+s.choice9[i]]+'</p>'
 else if(s.leads9[i]===7)body+=row4(...[1,2].map(j=>btn(r[6+j],()=>{if(!s.choice9[i]){s.choice9[i]=j;state().credits+=8;save();tip('Case filed · +₵8')}talk9(k,true)})))
 else body+='<p class=quiet>Visit all three rooms to decide how to handle the evidence.</p>'
 panel(r[0]+' / '+r[k+2],prop?r[5]:a[0],body,true,true)
}
function calls9(){
 const loader=new T.TextureLoader()
 for(let j=0;j<16;j++){
  const i=j>>1,x=(j%2?8:-8)+(j%2?-2.32:2.32),z=islandZ(i+20)-1.53
  let map=loader.load(images9[j]);map.colorSpace=T.SRGBColorSpace
  let portrait=new T.Mesh(new T.PlaneGeometry(1.02,1.36),new T.MeshBasicMaterial({map,color:0xc2eee9}))
  portrait.position.set(x,2.05,z)
  const panel=lightbox(x,1.24,z,1.39,.36,[people9[j][0].toUpperCase(),'LIVE   /   INTERCOM'],'#'+tint9[i],'#071624')
  for(let m of [portrait,panel]){m.visible=false;scene.add(m);scenery7.push([9+i,m])}
 }
}

function docket10(v=s){return v.hearing??={pairs:0,verdict:0,questions:0,errors:0}}
const threads10=[
 ['Whose midnight?','Which record can date the crossing independently of the bell?','The radio schedule','The keel recorder','The schedule repeats the purchased signal. Look for something in the water.','The keel touched the berth at 23:49. The rented midnight signal covered an eleven-minute gap.',1],
 ['A passenger without weight','What explains both the chapel whistle and the unloaded hull?','Wax recordings travelled in the rack','A choir sang on the upper deck','A live choir would put the load line underwater. Listen for the same flaw in every oath.','The port counted twelve voices as twelve bodies. Someone bought a fare for a box.',0],
 ['One pen, twelve votes','At 23:55, did the clerk still have authority to sign?','Yes, before the official chime','No, the ferry had already docked','The rule names docking, even when the public clock disagrees.','The signature came six minutes too late. Reversing it could also void twelve leases.',1]]
const links10=[[0,1],[1,2],[1,3]]
function access10(){
 let a=s.choice9,p=s.runs8
 return [a[6]===1||a[1]===1||p[15]===1,a[4]===2||a[3]===2||p[16]===1,p[13]===1&&p[14]===1]
}
function case10(){
 acts=[];let d=docket10(),a=access10(),count=s.choice9.slice(4).filter(Boolean).length
 let notes='<p>At midnight a ferry carried twelve votes to a housing hearing. The families who cast them never left their rooms. Find out what crossed the water before the court clears the building.</p>'
 if(s.choice9[1])notes+='<em>'+ (s.choice9[1]===1?'Clara kept the ledger. She can reach a family reader.':'Payroll froze the shuttle. A private reader needs another way to court.')+'</em>'
 if(s.choice9[3])notes+='<p>'+ (s.choice9[3]===2?'The hotel lounge is open. Reporters can meet the tenants there.':'Room 608 is still under repair. The press needs another meeting point.')+'</p>'
 notes+=row4(...places9.slice(4).map((r,i)=>btn((s.choice9[i+4]?'◆ ':'')+r[0],()=>nightMap(i+4))))
 notes+=threads10.map((t,i)=>{let ready=links10[i].every(k=>s.choice9[k+4]);return '<article class=org>'+btn((d.pairs&(1<<i)?'◆ ':'')+t[0],()=>pair10(i))+' '+(d.pairs&(1<<i)?t[5]:ready?'Ready to compare':links10[i].filter(k=>!s.choice9[k+4]).map(k=>places9[4+k][0]).join(' + '))+'</article>'}).join('')
 if(d.verdict)notes+='<p><em>'+out10[d.verdict-1]+'</em></p><p>A new summons slips out of the printer. This one is addressed to Eli. The return address is a pier that burned down before he was born.</p>'
 else if(d.pairs===7)notes+='<p>Choose one order. It will change what the witnesses can tell you. Filed orders are permanent in this save.</p>'+row4(btn('Adjourn for seven days',()=>file10(1)),...['Closed family hearing','Public correction','Independent tide audit'].map((x,i)=>a[i]?btn(x,()=>file10(i+2),'primary'):btn(['Get consent · Vesper','Find the press · Arrow',s.runs8[13]?'Collect gauge · Hawser':'Trace signal · Shrike'][i],()=>garage8([15,16,s.runs8[13]?14:13][i]))))
 else notes+='<p class=quiet>Interview both witnesses and inspect the middle room at each address. Choose how to handle the evidence. Then compare the records above.</p>'
 if(history11().some(Boolean))notes+='<p><em>Transit records</em></p>'+history11().map((v,i)=>v?'<p>'+fleet11[i+2]+' • '+reports11[i][v-1]+'</p>':'').join('')
 notes+=row4(btn('Transit',()=>show11(2)),btn('After hours',()=>nightMap(4)),btn(title?'Title screen':'Back to city',()=>title?intro():world()))
 panel('The Borrowed Hour   /   '+count+' of 4 files   /   '+d.questions+' interviews on record','Twelve empty chairs',notes,false,true)
}
function pair10(i){
 let d=docket10(),t=threads10[i],missing=links10[i].filter(k=>!s.choice9[k+4]);acts=[]
 if(missing.length)return panel('Unfiled evidence',t[0],row4(...missing.map(k=>btn('Visit '+places9[k+4][0],()=>nightMap(k+4))),btn('Back',case10)),false)
 let proof=links10[i].map(k=>'<p><em>'+places9[k+4][0]+'</em> · '+places9[k+4][6]+'</p>').join('')
 panel('Compare sworn records',t[0],proof+(d.pairs&(1<<i)?t[5]:t[1]+row4(...[0,1].map(k=>btn(t[k+2],()=>{if(k===t[6]){d.pairs|=1<<i;save();pair10(i)}else{d.errors++;save();tip(t[4])}}))))+row4(btn('Case board',case10)),false,true)
}
const out10=['The landlord gets a week to produce the originals. The eviction crew keeps the van outside.','A family reader plays one oath in private. The court stays the evictions and seals the names. The carrier keeps its license.','The paper prints both clocks. The ferry company loses its contract. The tenants spend the morning taking calls from strangers.','Two independent instruments force a harbor-wide audit. Rent collection stops, along with the wages of the night crew.']
function file10(n){
 let d=docket10();if(d.verdict||d.pairs!==7||n>1&&!access10()[n-2])return
 d.verdict=n;state().credits+=12;save();case10()
}
function interview10(k,reply=false){
 let i=district-20,r=places9[i],j=i*2+(k===2?1:0),a=people9[j],prop=k===1,d=docket10()
 acts=[]
 if(prop||reply){if(!prop&&!(s.leads9[i]&(1<<k)))d.questions++;s.leads9[i]|=1<<k;save()}
 let body='<img style="width:35%;float:left;margin:0 18px 14px 0" src="'+images9[prop?24+i:j]+'">'+(prop?r[6]:'<em>'+a[1]+'</em><p>“'+a[2]+'”</p>'+(reply?'<p>Eli  /  '+a[3]+'</p>“'+a[4]+'”':btn(a[3],()=>interview10(k,true))))+'<div style="clear:both"></div>'
 if(s.choice9[i]){
  body+='<p>'+r[8+s.choice9[i]]+'</p>'
  if(!prop)body+='<p>“'+a[4+s.choice9[i]]+'”</p>'
  if(d.verdict)body+='<em>'+['Ruth has set a second clock for the hearing.','The family reader has left a sealed message.','The newsroom wants your source.','A wage petition circulates outside the docks.'][d.verdict-1]+'</em>'
 }else if(s.leads9[i]===7)body+='<p>Choose who gets this record. Your decision will stand.</p>'+row4(...[1,2].map(n=>btn(r[6+n],()=>{if(!s.choice9[i]){s.choice9[i]=n;state().credits+=8;save()}interview10(k,true)})))
 else body+='<small>Ask both follow-up questions and examine the middle room.</small>'
 panel(r[0]+' / '+r[k+2],prop?r[5]:a[0],body+row4(btn('Case board',case10)),true,true)
}

import hangarFiles from './hangar.json'
import {clone as copyRig} from 'three/examples/jsm/utils/SkeletonUtils.js'
const fleet11=['Kestrel','Vesper','Undertow','Solstice','Albatross'],kind11=['Investigation coupe','Executive limousine','Metro • Line 09','Orbital shuttle','Passenger jet'],sizes11=[5.65,7.13,21.7,34,38]
const hangar=[],rig11=[]
let bay=null,sky11
async function prepare11(){
 await Promise.all(hangarFiles.map(async (x,i)=>{
  const g=(await new GLTFLoader().parseAsync(Uint8Array.from(atob(x),v=>v.charCodeAt(0)).buffer,'')).scene
  g.traverse(o=>{if(o.isMesh){o.material.side=T.DoubleSide;if(o.material.name==='glass'){o.material.roughness=.14;o.material.metalness=.64}o.material.envMapIntensity=.82}})
  hangar[i]=g
 }))
 let w=512,h=256,data=new Float32Array(w*h*4)
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  let a=i/w,b=j/h,r=.028,g=.046,l=.076
  function strip(x,y,dx,dy,v,R,G,B){if(Math.abs(a-x)<dx&&Math.abs(b-y)<dy){r+=v*R;g+=v*G;l+=v*B}}
  strip(.5,.74,.5,.21,.41,.58,.76,1)
  strip(.5,.92,.5,.06,2,.64,.88,1)
  for(let x of [.16,.45,.76])strip(x,.743,.116,.015,5,.79,.91,1)
  strip(.72,.583,.172,.013,5.5,1,.51,.18)
  strip(.13,.56,.113,.064,2,.34,.79,1)
  for(let k=0;k<10;k++)strip(.062+k*.098,.527,.004,.066,3,.85,.92,1)
  data.set([r,g,l,1],(j*w+i)*4)
 }
 let tex=new T.DataTexture(data,w,h,T.RGBAFormat,T.FloatType);tex.mapping=T.EquirectangularReflectionMapping;tex.needsUpdate=true
 let gen=new T.PMREMGenerator(renderer);sky11=gen.fromEquirectangular(tex).texture;gen.dispose();tex.dispose()
}
function ride11(i,wh){
 let m=hangar[i].clone()
 m.traverse(o=>{if(o.name.startsWith('Wheel')&&!o.isMesh)wh.push([o,.389,0])})
 return m
}
function history11(){return s.transit11??=[0,0,0]}
function close11(){
 if(!bay)return
 bay.sc.traverse(o=>{if(o.userData.local11){o.geometry.dispose();o.material.map?.dispose();o.material.dispose()}})
 bay=null;keys={};tags.hidden=false
}
function exit11(){close11();title?intro():world()}
const flights=['The Man in the Coat','Silent Running','A River of Lights']
const briefing=[
 'A courier in the last car has one of the missing coats. Catch him before the platform screen opens. The recorder in his pocket could expose a passenger who testified under seal.',
 'Two pursuit drones have locked on to a civilian shuttle. Cross the cabin to the defense console, deflect the strikes, then restore power at the rear breaker.',
 'A flight to the inland courts has lost hydraulic pressure. The pilot needs a pump reset and a landing decision. The cabin crew are waiting for you at the middle panel.']
function new11(i,mode){
 close11();modal=true;canExit=false;target=null;keys={};tags.hidden=true;finishLine()
 let sc=new T.Scene(),c=new T.PerspectiveCamera(34,cam.aspect,.035,330),m=ride11(i,[])
 sc.background=new T.Color(0x081727);sc.environment=sky11;sc.add(m)
 m.traverse(o=>{if(o.name.startsWith("Interior")||o.name.startsWith("NearWall"))o.visible=false})
 let t=bay={i,sc,c,m,mode,az:.84,el:.24,range:1,clock:0,px:-7.5,pz:.17,step:0,runner:-2.7,hits:0,injury:0,stage:0,flash:0,actors:[],fx:[],idle:false}
 let sun=new T.DirectionalLight(0xffecd2,1.16);sun.position.set(4,7,2);sc.add(sun)
 let backlight=new T.DirectionalLight(0x7ecfff,1.38);backlight.position.set(-4,3,-4);sc.add(backlight)
 sc.add(new T.HemisphereLight(0xade6ff,0x663342,.84))
 return t
}
function local11(g,m,x,y,z){
 let a=new T.Mesh(g,m);a.position.set(x,y,z);a.userData.local11=true;bay.sc.add(a);return a
}
function block11(x,y,z,w,h,d,c,lit=false){
 return local11(new T.BoxGeometry(w,h,d),lit?new T.MeshBasicMaterial({color:c}):new T.MeshStandardMaterial({color:c,metalness:.48,roughness:.39}),x,y,z)
}
function glow11(x,y,z,w,h,color,opacity){
 let a=document.createElement('canvas');a.width=a.height=96
 let b=a.getContext('2d'),f=b.createRadialGradient(48,48,0,48,48,48)
 f.addColorStop(0,'white');f.addColorStop(.43,'#ffffffa0');f.addColorStop(1,'#ffffff00');b.fillStyle=f;b.fillRect(0,0,96,96)
 let m=new T.MeshBasicMaterial({map:new T.CanvasTexture(a),transparent:true,color,opacity,depthWrite:false})
 let obj=local11(new T.PlaneGeometry(w,h),m,x,y,z);obj.rotation.x=-Math.PI/2;return obj
}
function show11(i=0){
 let t=new11(i,'display'),r=sizes11[i],car=i<2
 t.y=car?0:i===2?1.17:1.94;t.m.position.y=t.y
 t.sc.fog=new T.FogExp2(0x0e2436,.14/r)
 let floor=block11(0,-.102,0,r*12,.2,r*12,0x101d2b);floor.material.roughness=.56;floor.material.metalness=.21
 let e=glow11(0,.002,0,r*1.47,car?3.82:r*.61,0x020409,1)
 glow11(0,.006,0,r*1.15,car?2.47:r*.33,0x000000,.99)
 if(car)for(let s of [-1,1])for(let f of [-1,1])glow11(f*(i?2.195:1.475),.012,s*.92,1.56,.75,0,.94)
 for(let j=0;j<36;j++){
  let a=j*tau11/36,x=Math.cos(a)*r*1.77,z=Math.sin(a)*r*1.77
  let wall=block11(x,r*.276,z,r*.309,r*.65,r*.055,j%3?0x102432:0x152a39);wall.rotation.y=-a+Math.PI/2
  let col=j%5===0?0xff9742:0x7dd1ea
  if(j%2===0){
   let o=block11(x*.971,r*.239,z*.971,r*.015,r*.426,r*.019,col,true);o.rotation.y=-a
   glow11(x*.67,.001,z*.67,r*.18,r*1.8,col,.17).rotation.set(-Math.PI/2,0,-a+Math.PI/2)
  }
  let stripe=block11(x*.385,.008,z*.385,r*.002,.01,r*.107,j%3?0x354958:0xa97948,true);stripe.rotation.y=-a
 }
 let l=new T.PointLight(0xff882a,1.1*r*r,r*1.62);l.position.set(-r*.47,r*.36,-r*.51);t.sc.add(l)
 let k=new T.PointLight(0x6abcee,0.8*r*r,r*1.22);k.position.set(r*.34,r*.41,r*.57);t.sc.add(k)
 ui11()
}
const tau11=Math.PI*2
function ui11(){
 let t=bay,i=t.i;acts=[]
 ui.innerHTML='<div class=hud><small>PORT AUTHORITY  /  0'+(i+1)+'   •   '+kind11[i]+'</small><strong style="font:28px Georgia">'+fleet11[i]+'</strong></div><div class=menu>'+btn(i<2?'Drive':'Board • '+flights[i-2],()=>{if(i<2){close11();start8(i?15:0)}else brief11(i)},'primary')+fleet11.map((n,j)=>btn(n,()=>show11(j),j===i?'primary':'')).join('')+btn('Rotate',()=>{t.az+=Math.PI*.5})+btn('Back',exit11)+'<span>Drag to orbit · Wheel to zoom</span></div>'
}
renderer.domElement.addEventListener('pointerdown',e=>{if(bay?.mode==='display'){bay.drag=[e.clientX,e.clientY];renderer.domElement.setPointerCapture(e.pointerId)}})
renderer.domElement.addEventListener('pointermove',e=>{if(bay?.drag){bay.az-=(e.clientX-bay.drag[0])*.009;bay.el=clamp(bay.el+(e.clientY-bay.drag[1])*.007,.036,1.49);bay.drag=[e.clientX,e.clientY]}})
renderer.domElement.addEventListener('lostpointercapture',()=>{if(bay)bay.drag=null})
renderer.domElement.addEventListener('wheel',e=>{if(bay?.mode==='display')bay.range=clamp(bay.range+e.deltaY*.00062,.53,1.46)})
function brief11(i){
 acts=[];let j=i-2,h=history11()
 let ripple=j===0?(s.hearing?.verdict===3?'The open hearing put his photograph on the front page.':'The ticket bears the seal of Tide Court.'):j===1?(h[0]===1?'The recovered transponder buys you six extra seconds.':'A second beacon is giving away your position.'):h[1]===1?'The saved shuttle is relaying runway lights. You have extra time.':'The landing corridor is dark. Watch the clock.'
 panel(fleet11[i]+'  /  On board',flights[j],'<p>'+briefing[j]+'</p><em>'+ripple+'</em><p>A / D or arrows to move · Shift to sprint · E to interact at the highlighted station. You can also click the station buttons to run there.</p>'+row4(btn('Start incident',()=>interior11(i,true),'primary'),btn('Explore cabin',()=>interior11(i,false)),btn('Back',ui11)),false)
}
function interior11(i,active){
 let t=new11(i,'inside');t.active=active;t.time=[11,23,25][i-2]+(i===3&&history11()[0]===1?6:i===4&&history11()[1]===1?8:0)
 t.m.traverse(o=>{if(o.name.startsWith("Shell")||o.name.startsWith("NearWall"))o.visible=false;else if(o.name.startsWith("Interior"))o.visible=true})
 t.sc.background=new T.Color(0x061321)
 for(let x of [-7,0,7]){let l=new T.PointLight(i===2?0xffb96e:0x9ce4ff,6,5);l.position.set(x,2.17,.43);t.sc.add(l)}
 t.warning=new T.PointLight(0xff3215,0,6);t.sc.add(t.warning)
 t.beam=glow11(0,.04,0,2.7,2.35,0xffa833,.88)
 for(let k=0;k<(i===2&&active?2:1);k++){
  let src=actors[k?3:0],data=src.userData;src.userData={};let o=copyRig(src);src.userData=data
  let mix=new T.AnimationMixer(o),acts={}
  for(let name of ['Walk','Run','Idle'])acts[name]=mix.clipAction(data.actions[name].getClip())
  o.visible=true;t.sc.add(o);t.actors.push({o,mix,acts})
 }
 for(let j=0;j<30;j++)t.fx.push(block11(j*.7,1.51,-1.359,.353,.039,.046,i===2?0xf3ba5f:0xa6dcff,true))
 cabinUI()
}
function station11(t){
 if(!t.active)return [0,'Inspect the cabin']
 if(t.i===2)return [t.runner,'Catch courier']
 if(t.i===3)return [[0,7,-7][t.step],['Read threat display','Fire countermeasure','Restore rear breaker'][t.step]]
 return [[-7,0,7][t.step],['Reset aft pump','Secure passengers','Choose landing'][t.step]]
}
const onboard11=[['Brake cabinet','Manifest scanner','Platform doors'],['Rear breaker','Threat display','Countermeasures'],['Hydraulic pump','Cabin call','Flight deck']]
function cabinUI(){
 let t=bay;acts=[];t.idle=false;keys={}
 ui.innerHTML='<div class=hud><small>'+fleet11[t.i]+'   /   '+(t.active?flights[t.i-2]:'Cabin tour')+'</small><span id="objective11"></span></div><div class=menu>'+onboard11[t.i-2].map((n,j)=>btn(n,()=>{t.target=j*7-7})).join('')+btn('Interact E',use11,'primary')+btn(t.active?'Pause':'Start incident',()=>t.active?pause11():interior11(t.i,true))+btn('Leave',()=>show11(t.i))+'</div>'
}
function pause11(){let t=bay;t.idle=true;acts=[];panel(fleet11[t.i], 'Incident paused',row4(btn('Resume',cabinUI,'primary'),btn('Restart',()=>interior11(t.i,true)),btn('Leave',()=>show11(t.i))),false)}
function use11(){
 let t=bay;if(!t||t.mode!=='inside'||t.idle)return
 if(!t.active){let j=clamp(Math.round(t.px/7)+1,0,2);return tip(Math.abs(t.px-7*(j-1))>1.35?'Move closer to a station':[['The emergency brake is still warm.','Twelve fares. One coat.','Last stop • Tide Court'],['The breaker feeds the tracking relay.','Two returns hide inside a single echo.','Only one decoy remains.'],['The pressure line is leaking.','All twelve seat sensors are active.','The river runs parallel to the runway.']][t.i-2][j])}
 let [x]=station11(t);if(Math.abs(x-t.px)>1.29)return tip('Move to the amber marker.')
 t.target=null
 if(t.i===2){
  t.idle=true;acts=[];panel('Line 09 / Intercept','The wrong man','<p>“I took the coat because it keeps calling my sister’s name.” The courier offers the transponder if you let him walk.</p>'+row4(btn('Take the transponder',()=>end11(1),'primary'),btn('Escort him to court',()=>end11(2))),false);return
 }
 if(t.i===3){
  if(t.step===0)tip('Two drones closing. Get to the forward launcher.')
  if(t.step===1){return volley11(t)}
  if(t.step===2)return end11(t.injury>=2?2:1)
 }else{
  if(t.step===0)tip('One pump online. Reach the middle call panel.')
  if(t.step===1)tip('Cabin secured. Run to the flight deck.')
  if(t.step===2){t.idle=true;acts=[];panel('Flight deck / Final approach','One turn left','<p>The runway is clear, but the brakes may fail. The river is wider. The evidence hold is below the waterline.</p>'+row4(btn('Runway',()=>finishFlight(1),'primary'),btn('Ditch in the river',()=>finishFlight(2))),false);return}
 }
 t.step++
}
function finishFlight(out){
 let t=new11(4,'landing');t.out=out;t.sc.fog=new T.FogExp2(0x344656,.008);t.sc.background=new T.Color(0x253c50)
 block11(0,-.81,0,370,1,260,out===2?0x185267:0x1c2c32)
 for(let j=-8;j<10;j++){
  if(out!==2)block11(j*10,-.287,0,5,.07,.35,0xddddbb,true)
  for(let z of [-16,16])block11(j*10,-.24,z,.65,.2,.57,0xffaa44,true)
  block11(j*10,5,-45,8,10+9*Math.sin(j*7),8,0x314558)
 }
 t.warning=new T.PointLight(0xff6722,0,27);t.sc.add(t.warning)
 for(let j=0;j<36;j++){let m=local11(new T.SphereGeometry(1,8,6),new T.MeshBasicMaterial({color:out===2?0x9edeea:j%2?0xff8e2b:0x42373a}),0,0,0);m.visible=false;t.fx.push(m)}
 acts=[];ui.innerHTML='<div class=hud><small>Flight 608</small>'+['','Runway approach','Emergency ditching','Impact warning'][out]+'</div>'
}
const reports11=[
 ['The transponder broadcasts a second flight plan. The shuttle crew can now spot the ambush early.','The courier gives a sealed deposition. His sister signs the visitor log twice.','The doors open before you reach him. The coat is on the train. The beacon is gone.'],
 ['The decoy leads both drones away. The crew relays runway lights to Flight 608.','The shuttle limps home under reserve power. The relay is offline.','An impact tears out the relay. The crew evacuates into a rescue capsule. The jet is on its own.'],
 ['The jet rolls to a stop. A clerk opens the evidence hold and finds twelve unused boarding passes.','All passengers reach the ferry. The original records go under with the hold.','The aircraft strikes the outer embankment. Rescue teams recover a recorder still playing a harbor bell.']]
function end11(n){
 let t=bay,j=t.i-2,h=history11();if(t.done)return;t.done=true;t.idle=true;keys={};let first=!h[j]
 if(first)state().credits+=10;h[j]=n;save();acts=[]
 panel(flights[j]+'  /  '+(first?'+₵10':'Replay logged'),['Line 09','Shuttle report','Flight 608'][j],'<p>'+reports11[j][n-1]+'</p><p class=quiet>Replays update this incident. Only the first report earns credits.</p>'+row4(j<2?btn('Next • '+fleet11[t.i+1],()=>{show11(t.i+1);brief11(t.i+1)},'primary'):btn('Case board',()=>{close11();case10()},'primary'),btn('Replay',()=>interior11(t.i,true)),btn('Hangar',()=>show11(t.i))),false)
}
function update11(now,dt){
 let t=bay,{i,sc,c,m}=t;c.aspect=cam.aspect;c.updateProjectionMatrix()
 if(!t.idle)t.clock+=dt
 if(t.mode==='attack')return fight11(t,dt)
 if(t.mode==='display'){
  let r=sizes11[i]*t.range*Math.max(i<2?1.08:1.28,1.64/c.aspect),y=t.y+(i===0?.64:i===1?.75:1.22)
  c.position.set(r*Math.cos(t.el)*Math.sin(t.az),y+r*Math.sin(t.el),r*Math.cos(t.el)*Math.cos(t.az));c.lookAt(0,y,0)
 }else if(t.mode==='landing'){
  let u=Math.min(1,t.clock/3.3),v=Math.max(0,t.clock-3.3),crash=t.out===3
  m.position.set(-33+33*u+12*(1-Math.exp(-v)),1.095+(1-u)*(crash?17:9)-Math.min(v,1)*(crash?.92:.08),0)
  m.rotation.z=(crash?-.22:.109)*(1-Math.min(1,v*4));m.rotation.x=crash?.43*Math.min(1,v+.32):.08*(1-u)
  c.position.set(m.position.x+21,9,44);c.lookAt(m.position.x,3,0)
  t.warning.position.set(m.position.x,3,1);t.warning.intensity=crash&&v>0?4300*Math.exp(-v*2):0
  if(v>0&&t.out!==1)t.fx.forEach((o,j)=>{o.visible=true;o.position.set(6*Math.cos(j)*v,Math.abs(Math.sin(j*8))*v*6,Math.sin(j)*v*8);o.scale.setScalar((crash?2.2:.78)*Math.sin(Math.min(3.14,v*1.82)))})
  if(v>1.65)end11(t.out)
 }else{
  if(!t.idle){
   let h=Number(!!(keys.d||keys.arrowright))-Number(!!(keys.a||keys.arrowleft)),z=Number(!!(keys.s||keys.arrowdown))-Number(!!(keys.w||keys.arrowup))
   if(h||z)t.target=null
   let auto=t.target!=null
   if(auto){if(Math.abs(t.target-t.px)<.14)t.target=null;else h=Math.sign(t.target-t.px)}
   let speed=keys.shift||auto?5.2:3
   t.px=clamp(t.px+h*speed*dt,-8.37,8.37);t.pz=clamp(t.pz+z*dt*2,-.28,1.17)
   if(t.active){
    t.time=Math.max(0,t.time-dt)
    if(i===2)t.runner=Math.min(7.94,t.runner+1.94*dt)
    if(i===3&&t.step<2&&t.clock>5+t.injury*5){t.flash=1;t.injury++;tip('Impact '+t.injury+' • Launch the decoy from the front.')}
    if(t.time<=0||t.injury>=3)return i===4?finishFlight(3):end11(3)
   }
   t.flash=Math.max(0,t.flash-dt*1.51)
   let [x,label]=station11(t),d=x-t.px
   t.beam.position.x=x;t.beam.visible=t.active
   $('objective11').textContent=t.active?Math.ceil(t.time)+' s   /   '+label+'   '+(Math.abs(d)<1.29?'• Press E':(d<0?'← ':'→ ')+Math.ceil(Math.abs(d))+' m'):'Walk the aisle • E to examine'
   t.actors.forEach(({o,mix,acts},j)=>{
    let moving=j?t.runner<7.93:h||z,clip=moving?(j||speed>4?'Run':'Walk'):'Idle'
    if(o.userData.anim!==clip){acts[o.userData.anim]?.fadeOut(.1);acts[clip].reset().fadeIn(.1).play();o.userData.anim=clip}
    mix.update(dt);o.position.set(j?t.runner:t.px,.042,j?-.23:t.pz)
    if(moving)o.rotation.y=j?Math.PI/2:Math.atan2(h,z)
   })
   t.fx.forEach((o,k)=>{o.position.x=((k*.7+t.clock*4)%18)-9})
   t.warning.position.set(t.px,2,1);t.warning.intensity=43*t.flash+(t.active&&i>2?3+Math.sin(t.clock*6)*3:0)
  }
  let x=clamp(t.px,-6.68,6.68);c.position.set(x+.24,2.04,Math.max(6.45,7.8/c.aspect));c.lookAt(x,1.22,0)
  c.rotateZ(t.flash*.043*Math.sin(now*.061)+(i===4&&t.active?.039*Math.sin(t.clock):0))
 }
 renderer.render(sc,c)
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&bay?.mode==='inside'&&bay.active&&!bay.idle)pause11()})
function volley11(t){
 t.mode='attack';t.volley=0;t.target=null;keys={};t.actors.forEach(a=>a.o.visible=false);t.fx.forEach(o=>o.visible=false);t.beam.visible=false
 t.m.traverse(o=>{if(o.name.startsWith('Shell'))o.visible=true;else if(o.name.startsWith('Interior'))o.visible=false})
 t.sc.background=new T.Color(0x061020)
 let points=[];for(let i=0;i<880;i++)points.push((Math.random()-.5)*166,(Math.random()-.5)*93,-33-Math.random()*32)
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3))
 let stars=new T.Points(g,new T.PointsMaterial({size:.126,color:0xb1d4fc}));stars.userData.local11=true;t.sc.add(stars);t.stars=stars
 t.drones=[]
 for(let k=0;k<2;k++){
  let drone=new T.Group();t.sc.add(drone)
  for(let s of [-1,1]){
   drone.add(block11(0,0,s*1.22,.86,.51,1.9,0x687686))
   drone.add(block11(-.48,0,s*2.09,1.8,.63,.53,0x273342))
   drone.add(block11(.44,0,s*2.09,.057,.303,.34,0xff4025,true))
  }
  drone.add(local11(new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial({color:0x545966,metalness:.61}),0,0,0))
  let shot=block11(0,0,0,1,.101,.101,0xff3821,true)
  t.drones.push({drone,shot})
 }
 acts=[];ui.innerHTML='<div class=hud><small>EXTERNAL FEED / SOLSTICE</small><span id=lock11>Two hostile contacts</span></div><div class=menu>'+btn('Release decoy · E',decoy11,'primary')+'<span>Release during the amber lock window</span></div>'
}
function decoy11(){
 let t=bay
 if(!t||t.mode!=='attack'||t.fired)return
 if(t.volley<1.25||t.volley>4.35)return tip('Wait for the amber lock signal.')
 t.fired=true;t.warning.color.setHex(0x47d6ff)
}
function fight11(t,dt){
 t.volley+=dt;let u=t.volley,lock=u>=1.25&&u<=4.35
 $('lock11').textContent=t.fired?'Decoy tracked • return fire diverted':lock?'LOCK  /  E to divert both strikes':u<1.25?'Acquiring targets…':'Hull strike • reserve power'
 $('lock11').style.color=lock?'#ffc357':'white'
 t.c.position.set(19,15,39);t.c.lookAt(-3,1,0);t.m.rotation.x=.146*Math.sin(2*u)
 t.stars.position.x=-3*u
 for(let [i,{drone,shot}] of t.drones.entries()){
  let a=i?1:-1,v=t.fired?Math.max(0,u-1.25):0
  drone.position.set(-17+1.8*u,4+2*Math.cos(u+i)+v*2,a*(10+1.8*Math.sin(u)+v*4));drone.rotation.y=-a*.46
  let point=new V(-1,t.fired?v*4+4:1,a*(t.fired?17:1)),d=point.clone().sub(drone.position)
  shot.visible=u>.75&&u<4.61
  shot.position.copy(drone.position).addScaledVector(d,(u*1.34+i*.44)%1);shot.scale.x=d.length()*.27
  shot.quaternion.setFromUnitVectors(new V(1,0,0),d.normalize())
 }
 t.warning.position.set(-1,3,3);t.warning.intensity=(!t.fired&&u>4.35?900:65)*Math.abs(Math.sin(8*u))
 if(u>5.24){
  t.mode='inside';t.step=2;t.flash=.8;t.hits=2;if(!t.fired)t.injury+=2
  t.warning.color.setHex(0xff3215);t.m.rotation.x=0;t.stars.visible=false
  t.m.traverse(o=>{if(o.name.startsWith('Shell'))o.visible=false;else if(o.name.startsWith('Interior'))o.visible=true})
  for(let {shot,drone} of t.drones)shot.visible=drone.visible=false
  t.actors.forEach(a=>a.o.visible=true);t.fx.forEach(o=>o.visible=true);cabinUI();tip('Restore power at the rear breaker.')
 }
 renderer.render(t.sc,t.c)
}
