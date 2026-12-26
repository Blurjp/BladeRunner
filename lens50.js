// Room Tone. A mark gives camera position, point of interest and vertical
// field of view. Keep the observer on the landward side of the action.
// Desk marks are in metres relative to the room centre, deck and desk mat.
import {points50} from './berth50.js'
const marks50={
 one:[[.53,1.27,.64],[-.23,1.13,-.39],34,.13,-.045],
 button:[[-.103,1.28,.291],[0,.904,0],39,.15,.025],
 sew:[[-.652,1.419,.834],[-.079,1.03,-.196],38,.11,.091],
 two:[[.121,1.522,.373],[-.025,.88,0],47,.152,.084],
 garden:[[-.75,1.75,.92],[.01,1.248,-.628],34,.121,-.062],
 count:[[.124,1.725,.11],[-.643,1.112,-.095],43,.108,-.081],
 three:[[-.22,1.463,1.175],[0,1.337,-.322],43,.128,.024],
 window:[[.147,1.37,.472],[0,.923,-.002],39,.177,-.051],
 tapeFirst:[[-.046,1.348,.149],[0,.854,.006],36,.141,.033],
 tapeLast:[[.029,1.307,.154],[0,.854,.006],39,.141,-.08],
 four:[[.675,1.425,1.016],[-.199,1.043,-.116],40,.139,.042],
 cobbler:[[-.062,1.257,.606],[-.732,1.162,-.379],43,.118,.032],
 heel:[[.282,1.192,.243],[.168,.872,.02],36,.156,-.054],
 five:[[-.215,1.629,.823],[.019,.903,-.063],42,.14,-.089],
 baker:[[.934,1.334,.831],[-.386,1.067,-.609],32,.135,-.079],
 quay:[[.128,1.209,.218],[.094,.884,.069],36,.142,.015],
 six:[[-.285,1.512,1.857],[0,1.365,-.414],47,.131,.059],
 ledger:[[-.303,1.705,.96],[0,.923,.01],42,.159,.037],
 bookFirst:[[.153,1.773,.25],[.072,.93,0],45,.145,-.033],
 bookLast:[[.056,1.657,.264],[.113,.929,0],46,.128,.068]
}
const first50=['one','two','three','four','five','six']
// Actor marks in his local frame. Looking space shifts with the direction
// of the glance. Give the late exchange longer holds on his reaction.
const portraits50={
 crossing:[[-.652,1.482,1.986],[0,1.435,.164],37,.086,.203],
 coat:[[.391,1.44,1.71],[0,1.469,.165],40,.116,-.127],
 medium:[[-.21,1.614,1.49],[0,1.504,.166],41,.079,.096],
 side:[[-.87,1.668,1.208],[-.04,1.475,.17],44,.078,.133],
 call:[[-.452,1.617,1.162],[-.058,1.586,.128],37,.084,.127],
 address:[[.462,1.702,1.15],[0,1.642,.134],32,.186,-.117],
 reaction:[[-.478,1.688,1.16],[0,1.637,.139],31,.158,.153],
 intimate:[[-.149,1.65,1.16],[0,1.658,.138],28,.145,.039],
 boots:[[-.388,.36,1.116],[0,.176,.061],43,.118,-.053]
}
const cuts50={
 bridgeBell:'crossing',bridgeDrain:'crossing',eliBell:'medium',eliDrain:'medium',
 boot:'reaction',stop:'call',still:'boots',rewind:'medium',name:'address',
 mIntro:'coat',tIntro:'coat',rinse:'side',where:'reaction',home:'intimate',
 iris:'call',ask:'tape',terms:'reaction',book:'coat',tell:'tape',honest:'medium',
 promise:'address',wary:'reaction',rooms:'crossing',
 onTime:'tape',tune:'tape',seam:'tape',shoe:'boots',blank:'medium',original:'address',
 paid:'side',pause:'reaction',roof:'intimate',roots:'medium',hot:'coat',
 call:'call',kept:'side',direct:'medium',voice:'call',tea:'intimate',
 click:'tape',child:'call',secret:'reaction',reply:'intimate',cut:'intimate',
 job:'side',send:'medium',witness:'reaction',straight:'call',public:'call',
 private:'address',debt:'side',berthBell:'crossing',berthDrain:'crossing',
 crewBell:'crossing',crewDrain:'crossing',line:'medium',cost:'call',
 choose:'reaction',stay:'intimate',court:'coat',withdraw:'medium',boat:'side',
 countBack:'call',loss:'address',inbound:'side',tick:'call',yes:'intimate',
 smile:'reaction',buttonEnd:'medium',courtCoda:'coat',watchCoda:'medium',
 boatCoda:'coat',end:'crossing'
}
function lens50(T,c,ellis,b={},t=0){
 const V=T.Vector3,elapsed=Number.isFinite(t)?Math.max(0,t):0
 const u=Math.min(1,elapsed/6.35),slide=u*u*(3-2*u)
 const index=first50.indexOf(b.at)
 const room=/^flat[1-6]$/.test(b.place)?b.place:index>=0?'flat'+(1+index):null
 let focus,from,fov,lift,look
 if(room){
  const p=points50[room]
  const mark=marks50[b.at]||marks50[first50[+room[4]-1]]
  const world=([x,y,z])=>new V(p.x+x,y-6.9,z-49.74)
  from=world(mark[0]);focus=world(mark[1])
  ;[,,fov,lift,look]=mark
 }else{
  const cut=cuts50[b.at]||(b.actor===71?'call':b.actor===70?'address':'medium')
  const local=([x,y,z])=>ellis.root.localToWorld(new V(x,y,z))
  if(cut==='tape'){
   // Following the recording rather than the hand keeps the cassette
   // face in shot if a line starts while Ellis is extending his arm.
   focus=ellis.tape()
   const delta=b.at==='seam'?[-.073,-.258,.297]:[.076,-.218,.324]
   from=focus.clone().add(local(delta).sub(local([0,0,0])))
   fov=36;lift=b.at==='tune'?.146:.133
   look=b.at==='tune'?-.546:b.at==='seam'?.076:-.068
  }else{
   const mark=portraits50[cut]||portraits50.medium
   from=local(mark[0]);focus=local(mark[1])
   ;[,,fov,lift,look]=mark
   if(cut!=='boots'){
    // Damp head motion. A rigid attachment to the eye bones would move
    // the entire horizon every time he nods or draws breath.
    focus.addScaledVector(ellis.eyes().sub(local([0,1.665,.14])),.22)
   }
  }
 }
 from.lerp(focus,.037*slide)
 const width=Math.max(.35,c.aspect)
 const tan=Math.tan(fov*Math.PI/360)*Math.max(1,Math.min(2.3,1.28/width))
 c.fov=Math.atan(tan)*360/Math.PI
 c.near=.024
 c.position.copy(from)
 if(c.parent)c.parent.worldToLocal(c.position)
 c.lookAt(focus)
 // Place the subject above centre, below the nameplate and clear of the
 // choice bar. Rotating the optical axis leaves no sticky view offsets.
 c.rotateY(Math.atan(look*tan*width))
 c.rotateX(-Math.atan(lift*tan))
 c.updateProjectionMatrix();c.updateMatrixWorld(true)
 return {focus}
}
export {lens50}
