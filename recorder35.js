// Controlled approach goes through the normal flight probes and crash solver.
// The three tests reset the same vessel, instead of playing a baked animation.
const studies35=['Head-on','Offset','Vertical','Low speed']
function study35(r,kind){
 const n=r.nj34
 n.study=kind;n.recSpeed=.2;n.plot=true;n.live35=false
 n.yaw=kind===3?0:Math.PI/2
 n.pos.set(56,kind===3?94:72,kind===2?18:0)
 n.v.set(0,0,0);n.speed=0
 r.city.stream(n.pos.x,n.pos.z)
 turnDeck34(r,false)
 n.cam=0
 camera34(r,0)
}
function practice35(r,n,k){
 if(!n.study)return false
 if(['1','2','3','4'].includes(k)){launch34(r,'fly',false,+k);return true}
 if(n.mode!=='fly')return false
 if(n.study===4&&n.damage){
  if(k==='b'){
   n.study=0;n.plot=false;n.live35=false;n.cam=0;r.orbit=r.tilt=0;hud28(r);return true
  }
  if(k==='f'||k==='enter'){launch34(r,'fly',false,4);return true}
 }
 if(k==='f'||k==='enter'){
  if(n.live35)return true
  n.live35=true
  if(n.study===3)n.v.set(0,-44,0)
  else n.v.set(n.study===4?-9.8:-66,0,0)
  return true
 }
 if(k==='r'){launch34(r,'fly',false,n.study);return true}
 return !['o','n','t','v','h','c'].includes(k)
}
function wreckKey35(r,n,k){
 if(n.mode!=='crash')return false
 if(k==='p'||k===' '||k==='space')n.still=!n.still
 else if(k==='.') {n.still=true;n.advance=true}
 else if(k==='v')n.angle35=((n.angle35||0)+1)%3
 else if(k==='g')n.recSpeed=n.recSpeed===.2?1:.2
 else if(k==='x')n.plot=!n.plot
 else if(k==='h')r.hidden=!r.hidden
 else return false
 hud28(r);return true
}
function recorder35(n,g){
 const extra=n.study?g('1','Head-on')+g('2','Offset')+g('3','Vertical')+g('4','Low speed'):''
 if(n.mode==='fly'&&n.study===4&&n.damage)return g('b','Take helm','gold28')+g('r','Retry')+g('o','Flights')
 if(n.mode==='fly')return g('f','Launch','gold28')+extra+g('t','Petrel')
 return g('p',n.still?'Play':'Pause','gold28')+g('.','Step')+g('g',n.recSpeed===.2?'Normal':'Slow')+g('v','View')+g('x','Strain')+g('r','Retry')+g('t','Petrel')
}
function read35(n,root){
 let canvas=root.querySelector('canvas.lattice35')
 if(!n.plot||!n.damage||n.mode!=='crash'&&n.study!==4){canvas?.remove();return}
 if(!canvas){
  canvas=document.createElement('canvas')
  canvas.className='lattice35';canvas.width=590;canvas.height=370
  canvas.setAttribute('aria-label','Local structural strain and deformation, top view')
  root.appendChild(canvas)
 }
 const time=n.damage.stats.age
 if(Math.abs((canvas.at35??-6)-time)<.045&&!n.still)return
 if(canvas.at35===time)return
 canvas.at35=time
 const sample=n.damage.sample35(),s=sample.stats,g=canvas.getContext('2d')
 const c='#e0f5f8',b='#8bc6cd',hot='#ff8961',amber='#ffcb7c'
 const text=(x,y,str,ink=c,w=20)=>{
  g.fillStyle=ink;g.font='500 '+w+'px monospace';g.fillText(str,x,y)
 }
 g.fillStyle='#04111dfa';g.fillRect(0,0,590,370)
 g.fillStyle='#f8bc74';g.fillRect(0,0,4,370)
 text(24,37,'NIGHTJAR    /    LOCAL STRAIN',amber,23)
 for(let j=0;j<=2;j++){
  const tint=['#68c5d364','#ffbd3fb0','#ff5f46e8'][j]
  g.beginPath()
  for(const [a,k,deform,plastic,snap] of sample.beams){
   if((snap?2:Math.abs(plastic)>.005||Math.abs(deform)>.049?1:0)!==j)continue
   const A=sample.nodes[a],B=sample.nodes[k]
   g.moveTo(178+A[2]*5.17,189+A[0]*5.17)
   g.lineTo(178+B[2]*5.17,189+B[0]*5.17)
  }
  g.strokeStyle=tint;g.lineWidth=j?1.68:.87;g.stroke()
 }
 text(36,316,'BOW',b,18);text(264,316,'AFT',b,18)
 const counts=[['NODES',sample.nodes.length],['BEAMS',sample.beams.length],['YIELDED',s.yielded],['TORN',s.torn],['PEAK',(100*s.peakDent).toFixed(1)+' cm'],['NOW',(100*s.deformation).toFixed(1)+' cm']]
 counts.forEach(([label,num],i)=>{
  text(336,90+i*41,label,b,18)
  g.textAlign='right';text(564,90+i*41,String(num),i===3?hot:i===2?amber:c);g.textAlign='left'
 })
 text(25,348,'ELASTIC',b,18);text(158,348,'PLASTIC',amber,18);text(286,348,'TORN',hot,18);text(427,348,'SOUTH PORT',b,18)
}
function recCamera35(n,f,dir){
 const a=n.angle35
 if(!a)return
 const y=n.yaw+(a===1?1.33:-.72)
 dir.set(Math.sin(y),a===1?.28:1.63,Math.cos(y)).normalize().multiplyScalar(a===1?43:52)
}
