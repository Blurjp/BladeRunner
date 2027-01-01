import {blue98,margin98,visit98,sites98,stops98,trace98,title98,cue98,taps98,ambient98,accept98,match98} from './blue98.mjs'
import {name99,title99} from './name99.mjs'
import {present100,title100} from './present100.mjs'
import {waxSound97} from './wax97.mjs'
import {call97,visit97,sites97,stops97,trace97,title97,cue97,taps97,ambient97,accept97,match97,signal97,band97} from './call97.mjs'
import {answer96,visit96,sites96,stops96,trace96,title96,cue96,taps96,ambient96,match96,order96,closed96} from './answer96.mjs'
import {place95,visit95,sites95,stops95,trace95,title95,cue95,taps95,ambient95,match95,target95} from './place95.mjs'
import {pipeSound94} from './hydro94.mjs'
import {reed94,visit94,sites94,stops94,trace94,title94,cue94,taps94,ambient94,contact94,match94,accept94,inRange94} from './reed94.mjs'
import {bed93,visit93,sites93,stops93,trace93,title93,cue93,windows93,cycles93,ambient93,phase93,turn93,match93,bond93,accept93} from './bed93.mjs'
import {deckSound92} from './carrier92.mjs'
import {key92,visit92,sites92,stops92,trace92,title92,cue92,windows92,ambient92,tune92,relay92} from './key92.mjs'
import {sole91,visit91,rainChoice91,sites91,stops91,trace91,title91,cue91,windows91} from './sole91.mjs'
import {reel90,visit90,sites90,stops90,trace90,title90,cue90,windows90} from './reel90.mjs'
import {towel89,afterWash89,sites89,stops89,trace89,title89,cue89,windows89} from './towel89.mjs'
import {signature88,home88,sites88,stops88,trace88,title88,cue88,windows88} from './signature88.mjs'
import {route98} from './route98.mjs'
import {window87,sites87,stops87,trace87,title87,windows87,cue87} from './window87.mjs'
import {ward86} from './ward86.mjs'
import {relief86,sites86,stops86,trace86,title86,windows86,cue86,outcomes86} from './relief86.mjs'
import {crossing85} from './crossing85.mjs'
import {manifest85,sites85,stops85,trace85,title85,windows85,cue85} from './manifest85.mjs'
import {passenger84,sites84,stops84,trace84,title84,words84,focus84} from './passenger84.mjs'
import {foley83} from './springs83.mjs'
import {visitor83,sites83,stops83,trace83,title83,times83,glint83} from './visitor83.mjs'
import {forward82,title82,sites82,stops82,slots82,receipt82,window82} from './forward82.mjs'
import {sounding81,wake81,cue81,bands81,soundingTitle81,soundingSites81,soundingStops81} from './sounding81.mjs'
import {hydrophone81} from './pickups81.mjs'
import {needle80,trace80,fittingTitle80,fittingSites80} from './needle80.mjs'
import {drawSwatch80} from './swatch80.mjs'
import {drawGlass79} from './saltglass79.mjs'
import {undertow79,trace79,sites79,title79} from './undertow79.mjs'
import {chime78,imprint78,chimeSites78,chimeTitle78} from './chime78.mjs'
import {strikes78,serviceBell78} from './tin78.mjs'
import {echo77,imprint77,echoSites77} from './echo77.mjs'
import {house76,stops76,sites76,cuts76,imprint76} from './house76.mjs'
import {works75,stops75,sites75,imprint75} from './works75.mjs'
import {quiet74} from './quiet74.mjs'
import {revisit73} from './after73.mjs'
import {deck71} from './deck71.mjs'
import {directStart71,stops71} from './window71.mjs'
import {read73,meet73,choose73,available73,addresses73,destination73,directStart73,stops73} from './sunday73.mjs'
import {ticket73} from './ticket73.mjs'
import {mountLesson71} from './speech71.mjs'
import {createLens98} from './lens98.mjs'
import {makeStreetSound64} from './streetSound64.mjs'
import {traffic64,flow64,reset64,safeCar64,drive64,walk64,exit64,bound64,clear64} from './drive64.mjs'
import {begin64,sites64,fleet64} from './meter64.mjs'
import {profile65,rooms65,directStart65} from './bell65.mjs'
import {directStart67} from './table67.mjs'
import {directStart68} from './coat68.mjs'
import {directStart69,driving69,curb69,bay69,bays69} from './green69.mjs'
import {directStart70,stops70} from './tenant70.mjs'
import {hire69,stamp69,loadHire69,taxi69,reservation69} from './hire69.mjs'
import {directStart66,actors66} from './aircase66.mjs'
import {freshFlight66,validFlight66,fly66,setCourse66,pads66,clearance66} from './flight66.mjs'
import {stepAt66,atPort} from './roofs66.mjs'
import {floors65} from './lifts65.mjs'
import {migrateWalk73,elevation,freshTransit,cab,here,inCab,validTransit,stepTransit,travelPlan,advance} from './passage84.mjs'
const saltAddresses={gallery79:['Salt Steps · Change drum',-46,-17.05,0],chute79:['Salt Steps · Laundry chute',-38,-17.05,0]}
const addresses={...addresses73,...stops75,...stops76,...saltAddresses,...soundingStops81,...stops82,...stops83,...stops84,...stops85,...stops86,...stops87,...stops88,...stops89,...stops90,...stops91,...stops92,...stops93,...stops94,...stops95,...stops96,...stops97,...stops98}
const spawn=(v=0,x=4)=>({...reset64(v),x,quay:true})
import coach from 'four:page'
const $=id=>document.getElementById(id)
const bind=(id,fn)=>$(id).onclick=fn
const label=(id,s)=>{if($(id).textContent!==s)$(id).textContent=s}
const put=(id,s)=>$(id).hidden=!s
const panel=$('panel'),canvas=$('road'),hud=$('hud')
const held=new Set(),s={flight:freshFlight66(),pilot:false,car:spawn(2,13),transit:freshTransit(),cars:traffic64(true),walk:null,pan:0,tilt:0,view:0,sky:0,ultra:false}
const flatSound83=foley83(),receiver81=hydrophone81(),audio=makeStreetSound64(),bellSound78=serviceBell78()
let sound=false,slot='ebb.market.98',memory=false,caseFile=begin64(),bell=[],air=[],meal=[],coat=[],run=[],room=[],seat=[],sunday=[],quiet=[],work=[],film=[],wheel=0,echo=[],fareLog=[],toothLog=[],needleLog=[],signalLog=[],postLog=[],visitorLog=[],passengerLog=[],manifestLog=[],reliefLog=[],windowLog=[],signatureLog=[],towelLog=[],reelLog=[],soleLog=[],keyLog=[],bedLog=[],reedLog=[],placeLog=[],answerLog=[],callLog=[],blueLog=[],marginLog=[],nameLog=[],finalLog=[],status=read73(caseFile,bell,air,meal,coat,run,room,seat,sunday)
let lens,noticeTimer,port,last=0,redraw=true,menuChoices=[],drag,route=[],heading,saveAt=0,parked=false
const waxDeck97=waxSound97()
let audible97=false
const pipe94=pipeSound94()
let audible94=false
const onDeck92=deckSound92()
let audible92=false
const weather=['Rain','Fog','Daybreak']
const names=['Rear quarter','Chase','Bonnet','Front quarter']
const resetView=(view=0)=>{s.pan=s.tilt=0;s.view=view;redraw=true}
const clear=()=>{held.clear();route=[];drag=null}
const dist=(x,z,l=0)=>{
 const h=s.walk||s.car
 return Math.hypot(h.x-x,h.z-z,elevation(s.transit)-floors65[l])
}
function note(message){
 label('banner',message);put('banner',true)
 clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>put('banner',false),3200)
}
const ticket=ticket73($('ticket73'))
const desk=deck71($('deck71'),note)
const lesson=mountLesson71($('lesson'),note)
function open(type,tag,title,copy,items){
 if(type!=='window'){onDeck92.stop();pipe94.stop();waxDeck97.stop()}
 clear();parked=false
 put('practice78',false);put('crank79',false);put('glass79',false);put('paper80',false);put('listen81',false);put('gate82',false);put('alarm83',false);put('cloth84',false);put('groove85',false);put('groove86',false);put('groove87',false);receiver81.stop();s.ring78=null;bellSound78.stop()
 put('gate76',false);panel.dataset.kind=type;menuChoices=items
 label('tag',tag);label('headTitle',title);label('copy',copy)
 const div=$('choices');div.replaceChildren()
 items.forEach(([txt,run],i)=>{
  const b=document.createElement('button'),k=document.createElement('kbd')
  k.textContent=(type==='rilllift'||type==='milllift'||type==='marketlift'||type==='bathlift')?(i<2?i:'·'):(type==='lift'||type==='meridianlift')&&i<3?i:i<9?i+1:i===9?'0':run===blueStart?'[':run===callStart?']':run===answerStart?'E':run===placeStart?'N':run===halfSunday?'I':run===quietStart?'Q':run===worksStart?'W':run===filmStart?'X':run===returnStart?'J':run===fareStart?'K':run===bedStart?'G':run===keyStart?'H':run===soleStart?'R':run===tramStart?'C':run===bathStart?'O':run===mailStart?'U':run===hillStart?'L':run===wardStart?'S':run===schoolStart?'T':run===passengerStart?'P':run===visitorStart?'V':run===forwardStart?'A':run===soundingStart?'D':run===fittingStart?'F':run===toothStart?'Y':'·';b.append(k,document.createTextNode(txt));b.onclick=()=>{b.blur();run()};div.append(b)
 })
 put('panel',true);panel.scrollTop=0
 if(type==='talk'&&status.row?.clock73)div.lastElementChild.dataset.holdTicket='true'
 ticket.bind(type,status)
 lesson.bind(type,status,sound);desk.bind(type,status,sound)
 audio.pause(type!=='talk'||!status.home67)
}
function close(){pipe94.stop();waxDeck97.stop();onDeck92.stop();bellSound78.stop();s.ring78=null;put('practice78',false);put('crank79',false);put('glass79',false);put('paper80',false);put('listen81',false);put('gate82',false);put('alarm83',false);put('cloth84',false);put('groove85',false);put('groove86',false);put('groove87',false);receiver81.stop();desk.clear();lesson.clear();s.contact=null;menuChoices=[];put('panel',false);audio.pause(false);redraw=true;last=0}
function serialize(){
 const {x,z,a,variant}=s.car,crossing=s.cross?s.cross.save():null,ward=s.ward?s.ward.save():null,bus=s.bus?s.bus.save():null
 return {format:slot,pilot:s.pilot,flight:s.flight,air,meal,coat,run,room,seat,sunday,quiet,work,film,wheel,echo,fareLog,toothLog,needleLog,signalLog,postLog,visitorLog,passengerLog,manifestLog,crossing,reliefLog,ward,windowLog,signatureLog,towelLog,reelLog,soleLog,keyLog,bedLog,reedLog,placeLog,answerLog,callLog,blueLog,marginLog,nameLog,finalLog,escort98:s.bus?.escort98?.d??null,guide98:s.bus?.target>=0&&!s.after87?s.bus.target:null,bus,hire:stamp69(s.hire),transit:s.transit,bell,data:caseFile,car:{x,z,a,variant},walk:s.walk?{...s.walk}:null,sky:s.sky}
}
// The newest chapter has a separate rehearsal. The data format is identical
// across slots so exported copies can be used in another browser.
let rehearsal80=false,mainCopy80=null,sampleCopy80=null
const quick98=typeof location!=='undefined'&&location.hash==='#rill'
const quick97=typeof location!=='undefined'&&location.hash==='#spindle'
const quick96=typeof location!=='undefined'&&location.hash==='#meridian'
const quick95=typeof location!=='undefined'&&location.hash==='#first-light'
const quick94=quick98||quick97||quick96||quick95||typeof location!=='undefined'&&location.hash==='#route-four'
const sampleKey80=slot+(quick98?'.rill':quick97?'.spindle':quick96?'.meridian':quick95?'.firstlight':quick94?'.route4':'.sample')
function save(){
 if(!lens)return
 try{
  const file=JSON.stringify(serialize())
  if(rehearsal80)sampleCopy80=file
  localStorage.setItem(rehearsal80?sampleKey80:slot,file);memory=false
 }
 catch{memory=true}
}
function restore(raw){
 if(![slot,'ebb.market.97','ebb.market.96','ebb.market.95','ebb.market.94','ebb.market.93','ebb.market.92','ebb.market.91','ebb.market.90','ebb.market.89','ebb.market.88','ebb.market.87','ebb.market.86','ebb.market.85','ebb.market.84','ebb.market.83','ebb.market.82','ebb.market.81','ebb.market.80','ebb.market.79','ebb.market.78','ebb.market.77','ebb.market.76','ebb.market.75','ebb.market.74','ebb.market.73','ebb.market.71','ebb.market.70','ebb.market.69','ebb.market.68','ebb.market.67','ebb.market.66','ebb.market.65','ebb.market.64'].includes(raw?.format))return null
 const v98=raw.format===slot,v97=v98||raw.format==='ebb.market.97',v96=v97||raw.format==='ebb.market.96',v95=v96||raw.format==='ebb.market.95',v94=v95||raw.format==='ebb.market.94',v93=v94||raw.format==='ebb.market.93',v92=v93||raw.format==='ebb.market.92',v91=v92||raw.format==='ebb.market.91',v90=v91||raw.format==='ebb.market.90',v89=v90||raw.format==='ebb.market.89',v88=v89||raw.format==='ebb.market.88',v87=v88||raw.format==='ebb.market.87',v86=v87||raw.format==='ebb.market.86',v85=v86||raw.format==='ebb.market.85',v84=v85||raw.format==='ebb.market.84',v83=v84||raw.format==='ebb.market.83',v82=v83||raw.format==='ebb.market.82',v81=v82||raw.format==='ebb.market.81',v80=v81||raw.format==='ebb.market.80',v79=v80||raw.format==='ebb.market.79',v78=v79||raw.format==='ebb.market.78',v77=v78||raw.format==='ebb.market.77',v76=v77||raw.format==='ebb.market.76',v75=v76||raw.format==='ebb.market.75'
 if(v98&&!Array.isArray(raw.blueLog))return null
 if(v97&&!Array.isArray(raw.callLog))return null
 if(v96&&!Array.isArray(raw.answerLog))return null
 if(v95&&!Array.isArray(raw.placeLog))return null
 if(v94&&!Array.isArray(raw.reedLog))return null
 if(v93&&!Array.isArray(raw.bedLog))return null
 if(v92&&!Array.isArray(raw.keyLog))return null
 if(v91&&!Array.isArray(raw.soleLog))return null
 if(v90&&!Array.isArray(raw.reelLog))return null
 if(v89&&!Array.isArray(raw.towelLog))return null
 if(v88&&!Array.isArray(raw.signatureLog))return null
 if(v87&&(!Array.isArray(raw.windowLog)||raw.bus!==null&&typeof raw.bus!=='string'))return null
 if(v86&&(!Array.isArray(raw.reliefLog)||raw.ward!==null&&typeof raw.ward!=='string'))return null
 if(v85&&(!Array.isArray(raw.manifestLog)||raw.crossing!==null&&typeof raw.crossing!=='string'))return null
 if(v84&&!Array.isArray(raw.passengerLog))return null
 if(v83&&!Array.isArray(raw.visitorLog))return null
 if(v82&&!Array.isArray(raw.postLog))return null
 if(v81&&!Array.isArray(raw.signalLog))return null
 if(v80&&!Array.isArray(raw.needleLog))return null
 if(v79&&!Array.isArray(raw.toothLog))return null
 if(v78&&!Array.isArray(raw.fareLog))return null
 if(v77&&!Array.isArray(raw.echo))return null
 if(v76&&(!Array.isArray(raw.film)||!Number.isInteger(raw.wheel)))return null
 const v74=v75||raw.format==='ebb.market.74'
 const v73=v74||raw.format==='ebb.market.73'
 const v71=v73||raw.format==='ebb.market.71'
 if(v71&&!Array.isArray(raw.seat))return null
 if(v73&&!Array.isArray(raw.sunday))return null
 if(v75&&!Array.isArray(raw.work))return null
 if(v74&&!Array.isArray(raw.quiet))return null
 if(!v73)raw=migrateWalk73(raw)
 const older=raw.format==='ebb.market.64'
 const transit=older?freshTransit():raw.transit,log=older?[]:raw.bell
 const v70=v71||raw.format==='ebb.market.70',v69=v70||raw.format==='ebb.market.69'
 const v68=v69||raw.format==='ebb.market.68',v67=v68||raw.format==='ebb.market.67'
 const v66=v67||raw.format==='ebb.market.66',meal=v67?raw.meal:[],coat=v68?raw.coat:[],run=v69?raw.run:[],room=v70?raw.room:[],seat=v71?raw.seat:[],sunday=v73?raw.sunday:[],quiet=v74?raw.quiet:[],work=v75?raw.work:[],film=v76?raw.film:[],wheel=v76?raw.wheel:0,echo=v77?raw.echo:[],fareLog=v78?raw.fareLog:[],toothLog=v79?raw.toothLog:[],needleLog=v80?raw.needleLog:[],signalLog=v81?raw.signalLog:[],postLog=v82?raw.postLog:[],visitorLog=v83?raw.visitorLog:[],passengerLog=v84?raw.passengerLog:[],manifestLog=v85?raw.manifestLog:[],crossing=v85?raw.crossing:null,reliefLog=v86?raw.reliefLog:[],ward=v86?raw.ward:null,windowLog=v87?raw.windowLog:[],signatureLog=v88?raw.signatureLog:[],towelLog=v89?raw.towelLog:[],reelLog=v90?raw.reelLog:[],soleLog=v91?raw.soleLog:[],keyLog=v92?raw.keyLog:[],bedLog=v93?raw.bedLog:[],reedLog=v94?raw.reedLog:[],placeLog=v95?raw.placeLog:[],answerLog=v96?raw.answerLog:[],callLog=v97?raw.callLog:[],blueLog=v98?raw.blueLog:[],bus=v87?raw.bus:null
 const flight=v66?raw.flight:freshFlight66(),pilot=v66?raw.pilot:false,air=v66?raw.air:[]
 if(typeof pilot!=='boolean'||!validFlight66(flight)||(!pilot&&!flight.docked))return null
 const {car:c,sky,walk:h,data}=raw
 const st=read73(data,log,air,meal,coat,run,room,seat,sunday)
 const late=st&&quiet74(st,quiet),registry=late&&works75(late,work),print=registry&&house76(registry,film,wheel)
 const ticketCase=print&&echo77(print,echo)
 const priorTrip=ticketCase&&chime78(ticketCase,fareLog)
 const stops=priorTrip&&undertow79(priorTrip,toothLog)
 const cloth=stops&&needle80(stops,needleLog)
 const signal=cloth&&sounding81(cloth,signalLog)
 const letter=signal&&forward82(signal,postLog)
 const night=letter&&visitor83(letter,visitorLog)
 const prior=night&&passenger84(night,passengerLog)
 const school=prior&&manifest85(prior,manifestLog),shift=school&&relief86(school,reliefLog)
 const hill=shift&&window87(shift,windowLog)
 const mail=hill&&signature88(hill,signatureLog)
 const screened=mail&&towel89(mail,towelLog)
 const movie=screened&&reel90(screened,reelLog)
 const shoes=movie&&sole91(movie,soleLog)
 const latch=shoes&&key92(shoes,keyLog)
 const bed=latch&&bed93(latch,bedLog)
 const island=bed&&reed94(bed,reedLog)
 const arcade=island&&place95(island,placeLog)
 const court=arcade&&answer96(arcade,answerLog)
 const quay=court&&call97(court,callLog)
 const filed=quay&&blue98(quay,blueLog)
 const marginLog=v98&&raw.marginLog!==undefined?raw.marginLog:[]
 if(!filed||!margin98(filed,marginLog))return null
 const nameLog=v98&&raw.nameLog!==undefined?raw.nameLog:[]
 if(!name99(filed,marginLog,nameLog))return null
 const finalLog=v98&&raw.finalLog!==undefined?raw.finalLog:[]
 if(!present100(filed,marginLog,nameLog,finalLog))return null
 const guide98=v98?raw.guide98??null:null
 if(guide98!==null&&(bus===null||!Number.isInteger(guide98)||guide98<0||guide98>=roads88.length))return null
 const escort98=v98?raw.escort98??null:null
 if(escort98!==null&&bus===null)return null
 if(bus!==null){
  const trip=route98();trip.wet=sky===0
  if(crossing!==null||ward!==null||!trip.load(bus)||trip.exit||pilot||flight.docked!=='home'||transit.level||transit.riding||h?.x!==231||h?.z!==10.34)return null
  if(escort98!==null&&!trip.startEscort98(marginLog.length,escort98))return null
 }
 if(ward!==null){
  const wing=ward86();wing.access=shift.access
  if(crossing!==null||!wing.load(ward)||wing.exit||pilot||flight.docked!=='home'||transit.level||transit.riding||h?.x!==205.7||h?.z!==23.36)return null
 }
 if(crossing!==null){
  const vessel=crossing85()
  if(!vessel.load(crossing)||vessel.exit||pilot||flight.docked!=='home'||transit.level||transit.riding||h?.x!==188||h?.z!==23.36)return null
 }
 const coords=b=>b&&Number.isFinite(b.x)&&Number.isFinite(b.z)&&Number.isFinite(b.a)&&Math.abs(b.a)<5000
 if(!st||st.place==='reader'&&st.vehicle!=null&&c?.variant!==st.vehicle||!coords(c)||!Number.isInteger(c.variant)||!fleet64[c.variant]||!Number.isInteger(sky)||!weather[sky]||h!==null&&!coords(h))return null
 const car={...spawn(c.variant),x:c.x,z:c.z,a:c.a}
 if(!safeCar64(car,[]))return null
 if(pilot||flight.docked!=='home'){
  if(!validTransit(transit,null,lens.maps,car)||transit.level||transit.riding)return null
  if(pilot?h!==null:!h||!lens.roofs[flight.docked].clear(h))return null
 }else if(!validTransit(transit,h,lens.maps,car))return null
 const hire=v69&&raw.hire!=null?loadHire69(raw.hire,car):null
 const to=st.sunday73?roadTrip73(st):st.east71?null:driving69[st.place]??curb69[st.place]??(st.green70?1:null)
 if(v69&&raw.hire!=null&&(!hire||!st.coat69||h||pilot||st.done||hire.dest!==to))return null
 return {data,st,car,sky,transit,bell:log,flight,pilot,air,meal,coat,run,room,seat,sunday,quiet,work,film,wheel,echo,fareLog,toothLog,needleLog,signalLog,postLog,visitorLog,passengerLog,manifestLog,crossing,reliefLog,ward,windowLog,signatureLog,towelLog,reelLog,soleLog,keyLog,bedLog,reedLog,placeLog,answerLog,callLog,blueLog,marginLog,nameLog,finalLog,escort98,guide98,bus,hire,walk:h?{x:h.x,z:h.z,a:h.a}:null}
}
// Imported cases stay usable after a guide moves the lift or a pilot taxis.
function snapshot80(value){
 return typeof structuredClone==='function'?structuredClone(value):JSON.parse(JSON.stringify(value))
}
function resume(p){
 flatSound83.stop()
 clear();s.transfer=null;s.radioHold=false;air=p.air||[];meal=p.meal||[];coat=p.coat||[];run=p.run||[];room=p.room||[];seat=p.seat||[];sunday=p.sunday||[];quiet=p.quiet||[];work=p.work||[];film=p.film||[];wheel=p.wheel??0;echo=p.echo||[];fareLog=p.fareLog||[];toothLog=p.toothLog||[];needleLog=p.needleLog||[];signalLog=p.signalLog||[];postLog=p.postLog||[];visitorLog=p.visitorLog||[];passengerLog=p.passengerLog||[];manifestLog=p.manifestLog||[];reliefLog=p.reliefLog||[];windowLog=p.windowLog||[];signatureLog=p.signatureLog||[];towelLog=p.towelLog||[];reelLog=p.reelLog||[];soleLog=p.soleLog||[];keyLog=p.keyLog||[];bedLog=p.bedLog||[];reedLog=p.reedLog||[];placeLog=p.placeLog||[];answerLog=p.answerLog||[];callLog=p.callLog||[];blueLog=p.blueLog||[];marginLog=p.marginLog||[];nameLog=p.nameLog||[];finalLog=p.finalLog||[];s.drum93=0;s.bus=null;s.after87=null;s.step87=0;s.chase87=false;s.ward=null;s.after86=null;s.cross=null;s.chase85=false;s.after85=null;s.step85=0;if(p.crossing){const ferry=crossing85();if(ferry.load(p.crossing))s.cross=ferry}s.hire=p.hire||null;s.pilot=p.pilot||false;s.flight=p.flight?snapshot80(p.flight):freshFlight66()
 bell=p.bell||[];s.transit=p.transit?snapshot80(p.transit):freshTransit();caseFile=p.data;status=p.st;s.sky=p.sky;s.cars=traffic64(true)
 s.car={...p.car};s.walk=p.walk?{...p.walk}:null
 const streetWalker=s.walk&&!atPort(s)&&!s.transit.level&&!s.transit.riding
 const hold=s.hire?.travel?reservation69(s.hire):null
 const safe=()=>(!hold||s.cars.every(o=>Math.abs(o.x-hold.mid)>=hold.half+o.half))&&safeCar64(s.car,s.cars)&&(!streetWalker||clear64(s.walk.x,s.walk.z,lens.maps(s.transit),[s.car,...s.cars]))
 if(!safe()){
  // Shift the entire regular flow along its loop, preserving the parked car and person.
  for(let i=0;i<3600;i++){
   flow64(s.cars,1/75,reset64(),null,s.sky)
   if(safe())break
  }
 }
 if(p.bus){
  const trip=route98();trip.wet=p.sky===0
  if(trip.load(p.bus)){s.bus=trip;if(p.escort98!=null)trip.startEscort98(marginLog.length,p.escort98);trip.setWestShut(closed96(case96()));if(p.guide98!=null)trip.guide(p.guide98)}
 }
 if(p.ward){
  const wing=ward86();wing.access=case86().access
  if(wing.load(p.ward))s.ward=wing
 }
 resetView();close()
}
function transfer(data){
 const record=restore(data),market=!!record
 const fresh=!market&&data?.format==='ebb.four.63'&&data.ticket?begin64(data.ticket):null
 if(!record&&!fresh){note('Choose a market save or a completed Route Four ticket.');return}
 const st=record?.st||read73(fresh,[],[],[],[],[],[]),r=st.ride
 const source=r?(r.repair?'Jo':'Eli')+' arrived at '+(r.sonAboard?'Hatch Steps':'Northlight')+' with '+(r.visitor==='vivian'?'Vivian':'Graham')+'.':'Independent visit.'
 open('confirm','Rain Market · Transfer',market?'Resume the case':'Bring the crossing',source+(rehearsal80?' This replaces only your sample.':' This replaces your local market save. The original ticket and the coach saves stay intact.'),[
  [market?'Resume market save':'Begin with this passenger',()=>{
   resume(record||{data:fresh,st,car:spawn(0,-24),sky:data.ticket.sky,walk:null});save()
  }],['Back up my market save',backup],['Keep current visit',close]
 ])
}
function backup(){
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(serialize())],{type:'application/json'}))
 a.download=rehearsal80?'The-Sixth-Window-87-sample.json':'The-Sixth-Window-87.json';a.href=url;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)
}
$('load').onchange=async e=>{
 const file=e.target.files[0];e.target.value=''
 if(!file)return
 try{if(file.size>1500000)throw Error();transfer(JSON.parse(await file.text()))}catch{note('Unreadable save. Your current visit is safe.')}
}
function journal(){
 if(s.bus){s.bus.cancel();s.after87=null}
 if(s.ward){s.ward.cancel();s.after86=null}
 if(s.cross){s.cross.cancel();s.after85=null}
 const late=quiet74(status,quiet)
 const next=works75(late,work)
 const show=house76(next,film,wheel)
 const tickets=echo77(show,echo)
 const tin=chime78(tickets,fareLog)
 const salt=undertow79(tin,toothLog)
 const fitting=needle80(salt,needleLog)
 const signal=sounding81(fitting,signalLog)
 const letter=forward82(signal,postLog)
 const visitor=visitor83(letter,visitorLog),passenger=passenger84(visitor,passengerLog),trip=manifest85(passenger,manifestLog),shift=relief86(trip,reliefLog),hill=window87(shift,windowLog),mail=signature88(hill,signatureLog),wash=towel89(mail,towelLog),cut90=reel90(wash,reelLog),shoes91=sole91(cut90,soleLog),keys92=key92(shoes91,keyLog),night93=bed93(keys92,bedLog),tide94=reed94(night93,reedLog),dawn95=place95(tide94,placeLog),morning96=answer96(dawn95,answerLog),sound97=call97(morning96,callLog),baths98=blue98(sound97,blueLog)
 const ongoing=baths98.open&&!baths98.done||sound97.open&&!sound97.done||morning96.open&&!morning96.done||dawn95.open&&!dawn95.done||tide94.open&&!tide94.done||night93.open&&!night93.done||keys92.open&&!keys92.done||shoes91.open&&!shoes91.done||cut90.open&&!cut90.done||wash.open&&!wash.done||mail.open&&!mail.done||hill.open&&!hill.done||shift.open&&!shift.done||trip.open&&!trip.done||passenger.open&&!passenger.done||visitor.open&&!visitor.done||letter.open&&!letter.done||signal.open&&!signal.done||fitting.open&&!fitting.done||salt.open&&!salt.done||tin.open&&!tin.done||show.open&&!show.done||tickets.open&&!tickets.done
 const now=baths98.open?title98+'   /   '+baths98.label+'\n'+(baths98.done&&nameLog.length?(nameLog.length===10?title100:title99)+'   /   '+call99().hint:baths98.done?trace98(baths98,baths98.place)+'\n'+(marginLog.length===29?title99+'   /   '+name99(baths98,marginLog).hint+'\n':'')+(marginLog.length<8?'In the Margin   /   ':marginLog.length===8||marginLog.length===11||marginLog.length===14||marginLog.length===17?'':marginLog.length<11?'A Seat Kept Warm   /   ':marginLog.length<14?'Eleven Sundays   /   ':marginLog.length<17?'The First Hour   /   ':marginLog.length<21?'Eleven Minutes   /   ':marginLog.length<24?'The Other Handle   /   ':'The Quiet Key   /   ')+margin98(baths98,marginLog).hint:'P at the proof table shows both photographs. E calls the service lift. Use 0 for the press and 1 for the upper gallery.') :sound97.open?title97+'   /   '+sound97.label+'\n'+(sound97.done?trace97(sound97,sound97.place):'F calls or drives the Kite. Use the middle gangway. Try the recorder between the white buoys or take the quay copy. Two doors lead into the loft.') :morning96.open?title96+'   /   '+morning96.label+'\n'+(morning96.done?trace96(morning96,'june96'):trace96(morning96,'step96')+' The stair reaches floor 1. Call the east lift with E, step inside and press 0, 1 or 2. G alternates leads.')+(morning96.slot>=0?'\n'+trace96(morning96,'pouch96'):'')+(morning96.cycle>=0?'\n'+trace96(morning96,'foot96')+'   /   '+trace96(morning96,'cloth96'):''):dawn95.open?title95+'   /   '+dawn95.label+'\n'+(dawn95.done?trace95(dawn95,'grace95'):'East of the exchange. Three shops share a covered back lane. G follows the next lead or switches appointments. Use the arrows to preview, E to commit.')+(dawn95.slot>=0?'\n'+trace95(dawn95,'range95'):'')+(dawn95.cycle>=0?'\n'+trace95(dawn95,'keys95'):'')+(dawn95.side?'\n'+trace95(dawn95,'box95'):''):tide94.open?title94+'   /   '+tide94.label+'\n'+(tide94.done?trace94(tide94,'leon94'):'East of the washhouse. Visit the turning shed or board Route Four. F runs the bus. The bell is clearer near the middle of the causeway.'):night93.open?title93+'   /   '+night93.label+'\n'+(night93.done?trace93(night93,'cot93'):'East of Anchor House. Glassworks west, washhouse east. Both lifts serve the bridge. E calls a lift. Inside, 0 is street level and 1 is upstairs. Use the arrows at the drum or press F to run it. E takes a print. Turn the first mark to the second on the bridge.')+'\n\n'+trace92({...keys92,promise:night93.west===undefined?keys92.promise:null},'key92')+(night93.slot>=0?'\n'+trace93(night93,'pane93'):'')+(night93.cycle>=0?'\n'+trace93(night93,'drum93'):''):keys92.open?title92+'   /   '+keys92.label+'\n'+(keys92.done?trace92(keys92,'key92'):'Walk east from the market. F calls the Linnet or sets off once you’re aboard. At the deck receiver use the arrows and E. The kitchen signal reaches the boat between the orange buoys. You can make the trip in either direction.')+'\n\n'+trace91({...shoes91,promise:keys92.studio===undefined?shoes91.promise:null},'bell91')+(keys92.slot>=0?'\n'+trace92(keys92,'band92'):''):shoes91.open?title91+'   /   '+shoes91.label+'\n'+(shoes91.done?trace91(shoes91,'bell91'):'East of the Cameo. Ramp on the left, fish hall on the right. Call the freight lift with E. Inside, 0 returns to market and 1 goes down. G switches between the two counters. The scale catches rain. Inspect the wax with the arrows and E.')+'\n\n'+trace90({...cut90,promise:shoes91.work===undefined?cut90.promise:null},'screen90'):cut90.open?title90+'   /   '+cut90.label+'\n'+(cut90.done?trace90(cut90,'screen90'):'Follow the seawall east from the baths. F calls the tram or departs when aboard. C switches views. Walk the length of the aisle. At the Cameo use the arrows to examine frames and E to enlarge one.')+'\n\n'+trace89({...wash,promise:cut90.boarded===undefined?wash.promise:null},'steps89'):wash.open?title89+'   /   '+wash.label+'\n'+(wash.done?trace89(wash,'steps89'):'The street phone is east of Low Water Post. At the baths use E to call the lift, then step inside. 0 for the changing rooms, 1 for the pumps. G lets you switch leads. Preview the press with the arrows and confirm with E.')+'\n\n'+trace88(mail,'diver88'):mail.open?title88+'   /   '+mail.label+'\n'+(mail.done?trace88(mail,'chute88'):'G follows a lead. At the two gates you can switch leads. The west crossing floods. The covered east bridge stays open. At the press use the arrows to preview and E to keep one impression.')+'\n\n'+trace87(mail.trust===undefined?hill:{...hill,promise:null},'fare87'):hill.open?title87+'   /   '+hill.label+'\n'+(hill.done?trace87(hill,'fare87'):'G follows the case. Walk through the centre doors or use F to call the bus and again to leave. The covered footway runs to Lantern Hill.')+'\n\n'+trace86(shift,'ledger86'):shift.open?title86+'   /   '+shift.label+'\n'+(shift.done?trace86(shift,'ledger86'):'G follows the case. E calls the service lift. Inside, 0 returns to Admissions, 1 opens Ward Six and 2 is Night Service.')+'\n\n'+trace85(trip,'shore85'):trip.open?title85+'   /   '+trip.label+'\n'+(trip.done?trace85(trip,'shore85'):trip.decision?'Return to the boat. At the East Quay landing Irene has one last request.':'Use G to follow the case. F sails from inside Cab 119. C shows the crossing from outside. Walk through the bow door at East Tide. Both school clues are open.')+'\n\n'+title84+'   /   '+passenger.label:passenger.open?title84+'   /   '+passenger.label+'\n'+(passenger.done?trace84(passenger,'watch84')+'\n'+trace84(passenger,'slot84'):passenger.decision?'Go back to the reading lamp inside No. 12. Daniel needs an entry in the night book.':'East Quay, No. 14. Search the mirror and the machine in either order. Slide the cloth with the arrows. E takes one impression.')+'\n\n'+title83+'   /   '+visitor.label:visitor.open?title83+'   /   '+visitor.label+'\n'+(visitor.done?trace83(visitor,'threshold83'):'East Quay, No. 12. Ring the bell. The kitchen and bedroom can be searched in either order. Turn the alarm hand with the arrows. E releases the spring.')+'\n\n'+title82+'   /   '+letter.label:letter.open?title82+'   /   '+letter.label+'\n'+(letter.done?receipt82(letter,'mail82'):'Follow with G or use the lift. Slide the postal gate with the arrows. E punches one file. The bridge crosses on level 2.')+'\n\n'+soundingTitle81+'   /   '+signal.label:signal.open?soundingTitle81+'   /   '+signal.label+'\n'+(signal.done?wake81(signal,'listen81'):'G leads to East Steps and the quay. The pickup can be previewed with Left and Right, then confirmed with E. M toggles sound. Each cue also has a written description.')+'\n\n'+fittingTitle80+'   /   '+fitting.label:fitting.open?fittingTitle80+'   /   '+fitting.label+'\n'+(fitting.done?trace80(fitting,'cot72'):'G follows the case through the lifts. E opens a record. Turn the light with the arrows. N reads the older record.')+'\n\n'+title79+'   /   '+salt.label:salt.open?title79+'   /   '+salt.label+'\n'+(salt.done?trace79(salt,salt.place):'Salt Steps is on the south pavement east of Low Tide. Use G to walk, E to inspect. A crank preview is reversible until you answer.')+'\n\n'+chimeTitle78+'   /   '+tin.label:tin.open?chimeTitle78+'   /   '+tin.label+'\n'+(tin.done?imprint78(tin,tin.place):'G follows the service bell. E opens the tin. You can leave the line and come back.')+'\n\nThe Return Half   /   '+tickets.label:tickets.open?'The Return Half   /   '+tickets.label+'\n'+(tickets.done?imprint77(tickets,tickets.place):'A new pair of tickets. Follow the lead with G or make your own way there. E reads the evidence again.')+'\n\nThe House Light   /   '+show.label:show.open?'The House Light   /   '+show.label+'\n'+(show.done?imprint76(show,'booth76'):'G follows the print between Low Tide and West Pier. Use the arrows at the projection gate. E inspects an object. Escape lets you leave and come back.')+'\n\nWest Pier   /   '+next.label:next.open?'The Third Weight   /   '+next.label+'\n'+(next.done?imprint75(next,'desk75'):'G leads to the next stop. West Pier Lift Works is opposite the attendant locker.')+'\n\nQuiet Hours   /   '+late.label+'\n'+late.trace:status.sunday73?(status.done?'Quiet Hours · A call is waiting by the upright at Salt Terrace. Press G to go there, or revisit a different room.':'G follows the lead. Walk or take the car to West Pier. Use L for the lift directory.'):status.east71&&!status.done?'G follows the lead. L opens the tower directory. On the bridge, use Play or drag the time slider. Mark a channel to keep the transcript.':status.green70&&!status.done?'G follows the lead to East Steps. M turns on the voices. Use the play buttons for individual lines.':status.coat69&&!status.done?'G follows the case. Drive to the marked bay and stop. F steps out. R restores the car at Gannet for assistance.':status.done?'Follow the street or return to the coach.':status.place==='reader'?'Stop inside the blue lane at the east scale. The vehicle you scan matters.':'G follows a lead on foot or by air. P boards the Petrel. L selects a flight plan while aboard.'
 const intro=status.ride?(status.ride.repair?'Jo':'Eli')+' · Arrived by the Four':'Eli · Independent visit'
 open('case',intro,finalLog.length?title100+(finalLog.length===10?' · Filed':''):nameLog.length?title99+(nameLog.length===10?' · Filed':''):baths98.open?title98+(baths98.done?' · Filed':''):sound97.open?title97+(sound97.done?' · Filed':''):morning96.open?title96+(morning96.done?' · Filed':''):dawn95.open?title95+(dawn95.done?' · Filed':''):tide94.open?title94+(tide94.done?' · Filed':''):night93.open?title93+(night93.done?' · Filed':''):keys92.open?title92+(keys92.done?' · Filed':''):shoes91.open?title91+(shoes91.done?' · Filed':''):cut90.open?title90+(cut90.done?' · Filed':''):wash.open?title89+(wash.done?' · Filed':''):mail.open?title88+(mail.done?' · Filed':''):hill.open?title87+(hill.done?' · Filed':''):shift.open?title86+(shift.done?' · Filed':''):trip.open?title85+(trip.done?' · Filed':''):passenger.open?title84+(passenger.done?' · Filed':''):visitor.open?title83+(visitor.done?' · Filed':''):letter.open?title82+(letter.done?' · Filed':''):signal.open?soundingTitle81+(signal.done?' · Filed':''):fitting.open?fittingTitle80+(fitting.done?' · Filed':''):salt.open?title79+(salt.done?' · Filed':''):tin.open?chimeTitle78+(tin.done?' · Filed':''):tickets.open?'The Return Half'+(tickets.done?' · Filed':''):show.open?'The House Light'+(show.done?' · Filed':''):next.open?'The Third Weight'+(next.done?' · Filed':''):status.chapter+(status.done?' · Filed':''),[
  now,...status.notes.slice().reverse().map(a=>'— '+a),memory?'Memory only. Export before closing.':'Progress saved on this device.'
 ].join('\n\n'),[[status.done&&!ongoing&&(!next.open||next.done)?'Back to the market':'Follow the lead',()=>{close();if(ongoing||!status.done||next.open&&!next.done)guide()}],['Export case',backup],['Import case or completed Four ticket',()=>$('load').click()],['Choose chapter',restart],
  ...(baths98.open?sites98.map(site=>[addresses[site][0],()=>go87(site)]):[]),
  ...(sound97.open?sites97.map(site=>[addresses[site][0],()=>go87(site)]):[]),
  ...(morning96.open?sites96.map(site=>[addresses[site][0],()=>go87(site)]):[]),
  ...(dawn95.open?sites95.map(site=>[addresses[site][0],()=>go87(site)]):[]),
  ...(tide94.open?sites94.map(site=>[addresses[site][0],()=>go87(site)]):[]),
  ...(night93.open?sites93.map(site=>[addresses[site][0],()=>go87(site)]):[]),
  ...(keys92.open?sites92.map(site=>[addresses[site][0],()=>go87(site)]):[]),
  ...(shoes91.open?sites91.map(site=>[addresses[site][0],()=>go87(site)]):[]),
  ...(cut90.open?sites90.map(site=>[addresses[site][0],()=>go87(site)]):[]),
  ...(wash.open?sites89.map(site=>[addresses[site][0],()=>go87(site)]):[]),
  ...(mail.open?sites88.map(site=>[addresses[site][0],()=>go87(site)]):[]),
  ...(hill.open?sites87.map(site=>[addresses[site][0],()=>go87(site)]):[]),
  ...(shift.open?sites86.filter((_,i)=>i!==5||shift.access).map(site=>[addresses[site][0],()=>go86(site)]):[]),
  ...(trip.open?sites85.map(site=>[addresses[site][0],()=>go85(site)]):[]),
  ...(passenger.open?sites84.filter(k=>k!=='watch84'||passenger.decision).map(site=>[addresses[site][0],()=>go84(site)]):[]),
  ...(visitor.open?sites83.map(site=>[addresses[site][0],()=>go83(site)]):[]),
  ...(letter.open?sites82.map(site=>[addresses[site][0],()=>go82(site)]):[]),
  ...(signal.open?soundingSites81.map(site=>[addresses[site][0],()=>go81(site)]):[]),
  ...(fitting.open?fittingSites80.map(site=>['Fitting · '+addresses[site][0],()=>go80(site)]):[]),
  ...(salt.open?[['Salt Steps · Change drum',()=>visit('gallery79')],['Salt Steps · Laundry chute',()=>visit('chute79')]]:[]),
  ...(tin.open?[['The Exchange · Service bell',()=>visit('tray72')]]:[]),
  ...(tickets.open?[['Salt Terrace · Trial ticket',()=>visit('piano72')]]:[]),
  ...(show.open?[[show.done?'Back to Miles':'Visit Low Tide Cinema',()=>visit('booth76')]]:[]),
  ...(next.open?[[next.done?'Revisit Alma':'West Pier Lift Works',()=>visit(next.place)]]:[]),
  ...(status.result?.later?[['Return the call from the lunch hall',()=>{
   // Only the explicit deferral may be reopened. Never discard a decision in an active case.
   if(sunday.length!==1||sunday[0]!=='later')return
   sunday=[];status=read73(caseFile,bell,air,meal,coat,run,room,seat,sunday)
   close();save();guide()
  }]]:[]),
  ...(status.done&&status.sunday73?['tray72','cot72','piano72'].map(site=>[(site==='piano72'&&!late.done?'Quiet Hours · ':'Revisit · ')+addresses[site][0],()=>revisit(site)]):[])
 ])
}
function launch(){
 const {data,bell}=directStart66()
 resume({data,bell,st:read73(data,bell,[],[],[],[],[]),car:spawn(2,172),sky:s.sky,walk:{x:178,z:-18.18,a:-.06}})
 save()
}
function supper(){
 const {data,bell,air}=directStart67()
 resume({data,bell,air,st:read73(data,bell,air,[],[],[],[]),car:spawn(2,34),sky:s.sky,walk:{x:27,z:9.87,a:Math.PI*.5}})
 save()
}
function sleeves(){
 const {data,bell,air,meal}=directStart68()
 resume({data,bell,air,meal,st:read73(data,bell,air,meal,[],[],[]),car:spawn(2,28.3),sky:s.sky,walk:{x:27,z:-10.02,a:-Math.PI*.5}})
 save()
}
function green(){
 const {data,bell,air,meal,coat}=directStart69()
 resume({data,bell,air,meal,coat,st:read73(data,bell,air,meal,coat,[],[]),car:spawn(2,28.3),sky:s.sky,walk:{x:28.28,z:8.74,a:-1.61}})
 save()
}
function tenant(){
 const {data,bell,air,meal,coat,run}=directStart70()
 resume({data,bell,air,meal,coat,run,st:read73(data,bell,air,meal,coat,run,[]),car:spawn(2,97),sky:s.sky,walk:{x:94.4,z:10,a:Math.PI*.5}})
 save()
}
function halfSunday(){
 const {data,bell,air,meal,coat,run,room,seat,sunday}=directStart73()
 resume({data,bell,air,meal,coat,run,room,seat,sunday,st:read73(data,bell,air,meal,coat,run,room,seat,sunday),car:spawn(2,28.3),sky:s.sky,walk:{x:17,z:10.02,a:Math.PI*.5}})
 save()
}
// Disposable sample history. Never append choices to the player's own case.
function filmStart(){quietStart('film')}
function enterSample80(){
 if(rehearsal80)return true
 const checkpoint=JSON.stringify(serialize())
 if(!restore(JSON.parse(checkpoint))){close();note('Wait for a safe place before opening the sample.');return false}
 if(!quick94)save()
 mainCopy80=checkpoint;rehearsal80=true
 return true
}
function continueSample80(){
 let restored
 try{restored=restore(JSON.parse(sampleCopy80??localStorage.getItem(sampleKey80)??(quick94?'null':null)??localStorage.getItem('ebb.market.97.sample')??localStorage.getItem('ebb.market.96.sample')??localStorage.getItem('ebb.market.95.sample')??localStorage.getItem('ebb.market.94.sample')??localStorage.getItem('ebb.market.93.sample')??localStorage.getItem('ebb.market.92.sample')??localStorage.getItem('ebb.market.91.sample')??localStorage.getItem('ebb.market.90.sample')??localStorage.getItem('ebb.market.89.sample')??localStorage.getItem('ebb.market.88.sample')??localStorage.getItem('ebb.market.87.sample')??localStorage.getItem('ebb.market.86.sample')??localStorage.getItem('ebb.market.85.sample')??localStorage.getItem('ebb.market.84.sample')??localStorage.getItem('ebb.market.83.sample')??localStorage.getItem('ebb.market.82.sample')??localStorage.getItem('ebb.market.81.sample')??localStorage.getItem('ebb.market.80.sample')))}catch{}
 if(!restored){close();note('No saved sample. B then T starts a new one.');return}
 if(!enterSample80())return
 resume(restored);save();note('Sample   ·   B then M for your main case')
}
function mainCase80(){
 if(!rehearsal80)return
 const restored=mainCopy80&&restore(JSON.parse(mainCopy80))
 if(!restored){close();note('Could not restore the main case. Export your sample before reloading.');return}
 save();rehearsal80=false;mainCopy80=null
 resume(restored);save();note('Main case   ·   B then Z to reopen the sample')
}
function blueStart(){quietStart('school',true,true,true,true,true,true,true,true,true,true,true,true,true)}
function callStart(){quietStart('school',true,true,true,true,true,true,true,true,true,true,true,true)}
function answerStart(){quietStart('school',true,true,true,true,true,true,true,true,true,true,true)}
function placeStart(){quietStart('school',true,true,true,true,true,true,true,true,true,true)}
function reedStart(){quietStart('school',true,true,true,true,true,true,true,true,true)}
function bedStart(){quietStart('school',true,true,true,true,true,true,true,true)}
function keyStart(){quietStart('school',true,true,true,true,true,true,true)}
function soleStart(){quietStart('school',true,true,true,true,true,true)}
function tramStart(){quietStart('school',true,true,true,true,true)}
function bathStart(){quietStart('school',true,true,true,true)}
function mailStart(){quietStart('school',true,true,true)}
function hillStart(){quietStart('school',true,true)}
function wardStart(){quietStart('school',true)}
function schoolStart(){quietStart('school')}
function passengerStart(){quietStart('passenger')}
function visitorStart(){quietStart('visitor')}
function forwardStart(){quietStart('forward')}
function soundingStart(){quietStart('sounding')}
function fittingStart(){quietStart('fitting')}
function toothStart(){quietStart('salt')}
function fareStart(){quietStart('fare')}
function returnStart(){quietStart('tickets')}
function worksStart(){quietStart(true)}
function quietStart(pier=false,hospital=false,hill=false,mail=false,bath=false,tram=false,soles=false,keys=false,beds=false,reed=false,place=false,answer=false,spindle=false,rill=false){
 const {data,bell,air,meal,coat,run,room,seat,sunday}=directStart73()
 const order=['ask','piano','pair','tap','yes','share','sit','look','turn','holdTicket','book']
 for(let count=0;count<59;count++){
  const st=read73(data,bell,air,meal,coat,run,room,seat,sunday)
  if(!st)break
  if(st.done){
   if(pier===true||pier==='film'||(pier==='tickets'||(pier==='fare'||(pier==='salt'||(pier==='fitting'||(pier==='sounding'||(pier==='forward'||(pier==='visitor'||(pier==='passenger'||pier==='school'))))))))){
    const quiet=['take','lift','ask','wait','name','switch','desk','meeting']
    if(!quiet74(st,quiet)?.done)break
    if(pier==='film'||(pier==='tickets'||(pier==='fare'||(pier==='salt'||(pier==='fitting'||(pier==='sounding'||(pier==='forward'||(pier==='visitor'||(pier==='passenger'||pier==='school'))))))))){
     const work=['appeal','iron','hold','front','why','conduct','stay','name']
     if(!house76(works75(quiet74(st,quiet),work))?.open)break
     if((pier==='tickets'||(pier==='fare'||(pier==='salt'||(pier==='fitting'||(pier==='sounding'||(pier==='forward'||(pier==='visitor'||(pier==='passenger'||pier==='school'))))))))){
      const film=['work','thread','wide','visit','read','return','credit','show','sit','file']
      if(!echo77(house76(works75(quiet74(st,quiet),work),film))?.open)break
      const prior=(pier==='fare'||(pier==='salt'||(pier==='fitting'||(pier==='sounding'||(pier==='forward'||(pier==='visitor'||(pier==='passenger'||pier==='school')))))))?['edge','hands','two','invite','carry','open','pair']:[]
      const base=echo77(house76(works75(quiet74(st,quiet),work),film),prior)
      if((pier==='fare'||(pier==='salt'||(pier==='fitting'||(pier==='sounding'||(pier==='forward'||(pier==='visitor'||(pier==='passenger'||pier==='school')))))))&&!chime78(base)?.open)break
      if((pier==='salt'||(pier==='fitting'||(pier==='sounding'||(pier==='forward'||(pier==='visitor'||(pier==='passenger'||pier==='school'))))))){
       const fareLog=['wire','family','double','tin','driver','book','stop']
       if(!undertow79(chime78(base,fareLog))?.open)break
       if((pier==='fitting'||(pier==='sounding'||(pier==='forward'||(pier==='visitor'||(pier==='passenger'||pier==='school')))))){
        const log=['hook','bell','coin','shade','coin','know','still']
        if(!needle80(undertow79(chime78(base,fareLog),log))?.open)break
        if((pier==='sounding'||(pier==='forward'||(pier==='visitor'||(pier==='passenger'||pier==='school'))))){
         const needleLog=['self','rail','guide','back','ask','alone','time','uncut']
         const completed=needle80(undertow79(chime78(base,fareLog),log),needleLog)
         if(!sounding81(completed)?.open)break
         if((pier==='forward'||(pier==='visitor'||(pier==='passenger'||pier==='school')))){
          const signalLog=['shoe','clock','close','keel','keel','child','wait','consent','along']
          if(!forward82(sounding81(completed,signalLog))?.open)break
          if((pier==='visitor'||(pier==='passenger'||pier==='school'))){
           const postLog=['listen','home','mark','ask','show','door','deliver']
           const letter=forward82(sounding81(completed,signalLog),postLog)
           const visiting=(pier==='passenger'||pier==='school')?['name','late','lift','turn','invite','inside','pair']:[]
           const night=visitor83(letter,visiting)
           const rolled=pier==='school'?['mute','steam','pull','cab','ask','offer','ride','both']:[]
           const prep=passenger84(night,rolled)
           if(!night?.open||visiting.length&&!prep?.open||rolled.length&&!manifest85(prep)?.open)break
           const history=hospital?['live','answer','warm','now','ask','name','ride','keep']:[]
           if(hospital&&!manifest85(prep,history)?.done)break
           const relief=hill?['chair','line','count','tell','pair','sweet','ask','relief','ring']:[]
           if(hill&&!relief86(manifest85(prep,history),relief)?.done)break
           const fare=mail?['show','rider','oven','box','knock','name','table','take','stay']:[]
           if(mail&&!window87(relief86(manifest85(prep,history),relief),fare)?.done)break
           const crossing88=route98()
           if(place){crossing88.reedPhase=2;crossing88.reed=750}
           if(rill){crossing88.launchPhase=2;crossing88.launchPose()}
           crossing88.x=rill?1151:spindle?963:answer?885:place?795:reed?622.1:beds?544.1:keys?421.05:soles?358.65:tram?258.75:bath?213:165
           const signed=bath?['dry','patch','dial','fold','ask','relay','key','stairs']:[]
           const movie=soles?['board','ask','measure','light','palms','pause','live','collect']:[]
           const washed=tram?['wait','hold','hem','feed','warm','quiet','share','ride']:[]
           if(bath&&!signature88(window87(relief86(manifest85(prep,history),relief),fare),signed)?.done)break
           if(!enterSample80())return
           resume({data,bell,air,meal,coat,run,room,seat,sunday,quiet,work,film,echo:prior,fareLog,toothLog:log,needleLog,signalLog,postLog,visitorLog:visiting,passengerLog:rolled,manifestLog:history,reliefLog:relief,windowLog:fare,signatureLog:signed,towelLog:washed,reelLog:movie,soleLog:keys?['work','book','ask','rain','dry','toe','why','pair','studio']:[],keyLog:beds?['door','home','mute','off','kitchen','tap','sit','joint','glass']:[],bedLog:reed?['kiln','sign','clock','bird','steam','fit','curtain','let','arrears','marsh']:[],reedLog:place?['paid','seat','bell','tell','return','blank','school','join','double','kitchen']:[],placeLog:answer?['apron','egg','high','carry','wait','wall','trace','watch','stairs']:[],answerLog:spindle?['bare','school','thread','loose','take','fit','return','lift0','lift1','lift2','second','launch']:[],callLog:rill?['silk','dawn','take','live','slow','ask','mount','splice0','duet','home','press']:[],bus:mail?crossing88.save():null,st,
            car:{...spawn(2,135.5),z:5.85,a:0},sky:s.sky,walk:hill?{x:mail?231:228,z:10.34,a:0}:{x:hospital?205.7:rolled.length?188:visiting.length?131:139,z:rolled.length?20.1:9.9,a:Math.PI/2}})
           save();note(rill?title98+'   ·   G to Rill Baths':spindle?title97+'   ·   G to Spindle Sound':answer?title96+'   ·   G to Meridian Court':place?title95+'   ·   G to First Light':reed?title94+'   ·   G to the transfer punch':beds?title93+'   ·   G to the night clock':keys?title92+'   ·   G to the public phone':soles?title91+'   ·   G to the collection slips':tram?title90+'   ·   G to the tram clock':bath?title89+'   ·   G to reach the party line':mail?title88+'   ·   G to meet Nadine at Low Water Post':hill?title87+'   ·   G to reach the night depot':hospital?title86+'   ·   G to enter East Quay Hospital':rolled.length?title85+'   ·   G to board Cab 119':visiting.length?title84+'   ·   No. 14   /   G to the letter slot':title83+'   ·   No. 12   /   G to the entry bell');return
          }
          if(!enterSample80())return
          resume({data,bell,air,meal,coat,run,room,seat,sunday,quiet,work,film,echo:prior,fareLog,toothLog:log,needleLog,signalLog,postLog:[],st,
           car:{...spawn(2,-53),z:-5.2,a:Math.PI},sky:s.sky,walk:{x:17,z:9.8,a:Math.PI/2}})
          save();note(title82+'   ·   G to Night Mail');return
         }
         if(!enterSample80())return
         resume({data,bell,air,meal,coat,run,room,seat,sunday,quiet,work,film,echo:prior,fareLog,toothLog:log,needleLog,signalLog:[],st,
          car:{...spawn(2,-53),z:-5.2,a:Math.PI},sky:s.sky,walk:{x:94.4,z:9.95,a:Math.PI/2}})
         save();note(soundingTitle81+'   ·   G to meet Grace');return
        }
        if(!enterSample80())return
        resume({data,bell,air,meal,coat,run,room,seat,sunday,quiet,work,film,echo:prior,fareLog,toothLog:log,needleLog:[],st,
         car:{...spawn(2,-53),z:-5.2,a:Math.PI},sky:s.sky,walk:{x:-42,z:-10.8,a:-Math.PI/2}})
        save();note(fittingTitle80+'   ·   G to the private line');return
       }
       resume({data,bell,air,meal,coat,run,room,seat,sunday,quiet,work,film,echo:prior,fareLog,st,
        car:{...spawn(2,-53),z:-5.2,a:Math.PI},sky:s.sky,walk:{x:-49.9,z:-10.47,a:-.21}})
       save();note(title79+'   ·   G to the old stop');return
      }
      resume({data,bell,air,meal,coat,run,room,seat,sunday,quiet,work,film,echo:prior,st,car:{...spawn(2,-53),z:-5.2,a:Math.PI},sky:s.sky,walk:{x:-70,z:-15.75,a:-1.57}})
      save();note((pier==='fare'||(pier==='salt'||(pier==='fitting'||(pier==='sounding'||(pier==='forward'||(pier==='visitor'||(pier==='passenger'||pier==='school')))))))?chimeTitle78+'   ·   G to the Exchange, level 2':'The Return Half   ·   G to Salt Terrace, level 3');return
     }
     resume({data,bell,air,meal,coat,run,room,seat,sunday,quiet,work,st,car:{...spawn(2,-53),z:-5.2,a:Math.PI},sky:s.sky,walk:{x:-70.82,z:-8.23,a:-1.46}})
     save();note('The House Light  ·  G leads inside Low Tide Cinema');return
    }
    resume({data,bell,air,meal,coat,run,room,seat,sunday,quiet,st,car:{...spawn(2,-53),z:-5.2,a:Math.PI},sky:s.sky,
     walk:{x:-56.85,z:8.23,a:1.4}})
    save();note('The Third Weight  ·  G leads inside West Pier Lift Works');return
   }
   resume({data,bell,air,meal,coat,run,room,seat,sunday,st,car:spawn(2,28.3),sky:s.sky,
    transit:{...freshTransit(),level:2},walk:{x:20.35,z:15.77,a:Math.PI}})
   save();note('Quiet Hours  ·  G leads to Salt Terrace, level 3');return
  }
  const ids=st.row.choices.map(([k])=>k)
  sunday.push(order.find(k=>ids.includes(k))||ids[0])
 }
 note('Could not prepare this sample. Your case is unchanged.')
}
function windowSeat(){
 const {data,bell,air,meal,coat,run,room}=directStart71()
 resume({data,bell,air,meal,coat,run,room,st:read73(data,bell,air,meal,coat,run,room,[]),car:spawn(2,28.3),sky:s.sky,walk:{x:17,z:10.02,a:Math.PI*.5}})
 save()
}
function restart(){
 if(rehearsal80){
  open('confirm','Rain Market   /   Sample','Separate case','[ starts The Blue Hour. ] starts The Wake-Up Call. E starts The Morning Answer. N starts A Place Laid Twice. B starts A Rest Between Stops. G starts The First Bed. H starts The Spare Key. R starts The Other Foot. C starts The Back Row. O starts The Last Towel. U starts The Second Signature. L starts The Sixth Window. S starts The Second Cup. T starts The Roll Call. P starts A Passenger in Winter. V starts The Night Visitor. A starts The Forwarding Address. D starts The Sounding Line. F starts The First Fitting. Each replaces only the sample.',[
   ['Continue sample',close],['M   Return to main case',mainCase80],['Export sample',backup],['F   The First Fitting',fittingStart],['D   The Sounding Line',soundingStart],['A   The Forwarding Address',forwardStart],['V   The Night Visitor',visitorStart],['P   A Passenger in Winter',passengerStart],['T   The Roll Call',schoolStart],['S   The Second Cup',wardStart],['L   The Sixth Window',hillStart],['U   The Second Signature',mailStart],['O   The Last Towel',bathStart],['C   The Back Row',tramStart],['R   The Other Foot',soleStart],['H   The Spare Key',keyStart],['G   The First Bed',bedStart],['B   A Rest Between Stops',reedStart],['N   A Place Laid Twice',placeStart],['E   The Morning Answer',answerStart],[']   The Wake-Up Call',callStart],['[   The Blue Hour',blueStart]
  ])
  return
 }
 function start(skip){
  const data=skip?directStart65():begin64()
  resume({data,st:read73(data,[],[],[],[],[],[]),car:spawn(skip?2:3,skip?13:-24),sky:s.sky,walk:null});save()
 }
 open('confirm','The Ebb Line   /   Rain Market','Choose chapter','[ starts The Blue Hour. ] starts The Wake-Up Call. E starts The Morning Answer. N starts A Place Laid Twice. B starts A Rest Between Stops. G starts The First Bed. H starts The Spare Key. R starts The Other Foot. C starts The Back Row. O starts The Last Towel. U starts The Second Signature. L starts The Sixth Window. S starts The Second Cup. T starts The Roll Call. P starts A Passenger in Winter. V starts The Night Visitor. A starts The Forwarding Address. D starts The Sounding Line. F starts The First Fitting. These chapters share the separate sample slot. Z resumes it. Other starts replace your local case. Export first. Y opens The Tooth That Slips, K opens The Fare in the Lid, J opens The Return Half, X opens The House Light, W opens The Third Weight, Q opens Quiet Hours, I opens Half a Sunday, 0 opens The Window Seat. G follows the next lead.',[
  ['Keep my progress',close],['Export case',backup],['Waiting Time · Begin at Pilot Marine',()=>start(false)],['The Second Bell · Begin at the towers',()=>start(true)],['The Home Line · Fly the Petrel',launch],['The Thirteenth Place · Gannet Bakery',supper],['Borrowed Sleeves · Pearl Laundry',sleeves],['One More Green · Night hire',green],['The Quiet Tenant · East Steps',tenant],['The Window Seat · Beacon Radio',windowSeat],['Half a Sunday · The Exchange   /   I',halfSunday],['Quiet Hours · Salt Terrace   /   Q',quietStart],['The Third Weight · West Pier   /   W',worksStart],['The House Light · Low Tide Cinema   /   X',filmStart],['The Return Half · Gabriel Vega   /   J',returnStart],[chimeTitle78+' · June Mercer   /   K',fareStart],[title79+' · Salt Steps   /   Y',toothStart],[fittingTitle80+' · New sample   /   F',fittingStart],[soundingTitle81+' · New sample   /   D',soundingStart],[title82+' · New sample   /   A',forwardStart],[title83+' · New sample   /   V',visitorStart],[title84+' · New sample   /   P',passengerStart],[title85+' · New sample   /   T',schoolStart],[title86+' · New sample   /   S',wardStart],[title87+' · New sample   /   L',hillStart],[title88+' · New sample   /   U',mailStart],[title89+' · New sample   /   O',bathStart],[title90+' · New sample   /   C',tramStart],[title91+' · New sample   /   R',soleStart],[title92+' · New sample   /   H',keyStart],[title93+' · New sample   /   G',bedStart],[title94+' · New sample   /   B',reedStart],[title95+' · New sample   /   N',placeStart],[title96+' · New sample   /   E',answerStart],[title97+' · New sample   /   ]',callStart],[title98+' · New sample   /   [',blueStart],['Z   Resume sample',continueSample80]
 ])
}
function flightMenu(){
 if(s.bus||s.ward||s.cross)return note('Return to the quay with R before flying.')
 if(s.transit.riding||s.transfer)return
 if(!s.pilot)return boardFlight()
 const f=s.flight
 const items=Object.keys(pads66).filter(k=>k!==f.docked).map(k=>[pads66[k].name+'   /   '+Math.round(Math.hypot(f.x-pads66[k].x,f.z-pads66[k].z))+' m',()=>{close();course(k)}])
 open('flight','Rescue 04    /    Petrel','Flight plan','Choose a pad for an assisted flight. Take over with WASD. Arrow up and down change altitude. Hold Space to brake. A slow descent over a marked pad engages the landing gear.',[
  ...items,[f.docked?'Step out':'Cancel route and hover',()=>{close();if(f.docked)exitFlight();else cancelCourse()}],['Resume',close]
 ])
}
function cancelCourse(){
 const f=s.flight
 if(f.assist){f.assist=null;f.leg=0}
 held.clear();note('Manual control · Space to brake')
}
function course(k){
 if(!s.pilot||s.transfer)return
 if(setCourse66(s.flight,k)){
  clear();resetView(s.view===1?1:0)
  save();note('Flying to '+pads66[k].name+' · Steer to take over')
 }
}
function boardFlight(k=null){
 if(s.transit.riding||s.transfer)return
 if(s.pilot)return k?course(k):flightMenu()
 if(!s.walk&&!exit())return
 const dest=stepAt66(s.flight.docked)
 if(Math.hypot(s.walk.x-dest.x,s.walk.z-dest.z)>.66||s.transit.level){
  direct(dest.x,dest.z,.46,'aircraft',0)
  heading.pad=k
  return
 }
 startTransfer(true,k)
}
function startTransfer(enter,k=null){
 clear();resetView();parked=false
 s.transfer={enter,t:0,pad:k,from:s.walk?{...s.walk}:stepAt66(s.flight.docked)}
 save()
}
function exitFlight(lead=false){
 if(s.transfer)return
 if(!s.flight.docked)return note('Descend over a landing pad or select Flight plan.')
 startTransfer(false,lead?'lead':null)
}
function transferStep(dt){
 const tr=s.transfer
 tr.t+=dt/1.37
 if(tr.t<1)return
 s.transfer=null;s.pilot=tr.enter;s.walk=tr.enter?null:stepAt66(s.flight.docked)
 resetView();save()
 if(tr.enter){
  if(tr.pad)course(tr.pad)
  else note('W to launch · C for cockpit · L for flight plan')
 }else{
  s.walk.a+=Math.PI;save()
  if(tr.pad==='lead')guide()
  else note(pads66[s.flight.docked].name+' · P to board')
 }
}
function roof(){return lens.roofs[s.flight.docked]}
function flightStats(){
 const f=s.flight,info=clearance66(f),target=f.assist||info.key,port=pads66[target]
 const speed=Math.round(3.6*Math.hypot(f.vx,f.vz))
 const bearing=Math.atan2(port.x-f.x,f.z-port.z)-f.a
 const angle=Math.atan2(Math.sin(bearing),Math.cos(bearing))
 const dir=Math.abs(angle)<.12?'↑':angle>0?'→':'←'
 const left=Math.round(Math.hypot(f.x-port.x,f.z-port.z))
 const arrival=f.docked||left<3
 label('speed',f.docked?'Docked':speed+' km/h')
 label('vehicle','Petrel   /   '+(f.assist?'Auto':'Manual')+'   /   '+Math.round(f.y)+' m')
 label('stat','W S  Thrust   /   A D  Turn   /   ↑ ↓  Altitude   /   Space  Brake')
 label('act',f.docked?'F   Step out':'L   Flight plan')
 label('camera',['Cockpit','Starboard','Chase'][s.view])
 label('floors','Flight plan')
 label('garage','Petrel')
 label('where',f.docked?port.name:dir+' '+port.name+'  ·  '+left+' m')
 label('how',s.transfer?'Boarding':met()?'G   Answer radio':f.assist?'G   Manual control':status.done?'L   Flight plan':'G   Follow the case')
 label('bearing',f.docked?'RESCUE   /   04':(f.assist?'AUTO   /   ':'HDG   '+String((Math.round(f.a*180/Math.PI)+360)%360).padStart(3,'0')+'°   /   ')+
  (arrival?'DECK   '+Math.round(info.height)+' M':'V/S   '+f.vy.toFixed(1)+' M/S'))
 $('dash').style.width=(12+speed*1.1)+'px'
}
function updateFlight(dt,down){
 const f=s.flight
 const input={forward:down('w')-down('s'),turn:down('d','arrowright')-down('a','arrowleft'),
  strafe:down('e')-down('q'),rise:down('arrowup','i')-down('arrowdown','k'),brake:down(' ')}
 const evt=fly66(f,dt,input,s.sky)
 if(evt==='landed'){note('Locked · '+pads66[f.docked].name+' · F to step out');save()}
 if(evt==='impact'){audio.impact();note('Clearance warning · L for a guided approach')}
 if(evt==='boundary')note('End of the flight zone')
 if(status.place==='air'&&met()&&!s.radioHold){s.radioHold=true;talk()}
}
function met(){return meet73(status,s)}
function contact(){
 const site=status.place,[,x,z,l=0]=destination73(site,s),side=Math.sign(z),prop=site.endsWith('Prop')
 let profile=site==='june'?7:['bench','gannet'].includes(site)?6:actors66[site]??profile65[site]
 if(site==='court'&&status.row.actor==='Leon')profile=1
 if(site in stops73)s.contact={sunday:true,focus:site,x,side,l,prop:!['nell73','return73'].includes(site),talking:status.row.actor==='Nell Archer'}
 else if(site in stops71)s.contact={seat:true,x,side,l,prop,talking:status.row.actor==='Marnie Cole'}
 else if(site in stops70)s.contact={steps:true,prop,talking:!!status.row.actor?.endsWith(' Palmer')}
 else if(site in driving69){s.contact={wheel:true,prop:true,talking:false}}
 else if(prop||profile!=null){
  s.contact={profile,x,side,l,prop,pad:site==='pad'||site==='dispatch',roof:atPort(s)?s.flight.docked:null,talking:!!status.row.actor&&!prop&&(!status.home67||/^(Inez|Perry|Frances|June)/.test(status.row.actor))&&!/telephone|Dispatch|door|Relay|^Eli$|^Jo$/.test(status.row.actor)}
 }else s.contact=null
 redraw=true
}
function talk(){
 if(status.done)return nearest73()?lookAgain(nearest73()):journal()
 if(!met())return
 const row=status.row
 contact()
 open('talk',status.chapter+'   /   '+addresses[status.place][0],row.actor||'Rain Market',row.text,available73(status,s.car.variant).map(([id,text])=>[text,()=>{
  if(!ticket.accepts(id))return note('Line up the two brass punches on the time strip.')
  const last=status.place,oldChapter=status.chapter
  if(!choose73(caseFile,bell,air,meal,coat,run,room,seat,sunday,id,s))return close()
  status=read73(caseFile,bell,air,meal,coat,run,room,seat,sunday)
  if(status.home67&&['stamp','delivery','lift'].includes(id))audio.strike(id)
  if(status.place==='radioProp'&&last==='radio'&&status.home67)audio.strike('tape')
  if(status.supper68&&!status.coat69&&['copy','original','private','refund','relief','strike','joint'].includes(id))audio.strike('stamp')
  if(status.supper68&&!status.coat69&&['seat','meter','listen','play'].includes(id))audio.strike('tape')
  if(status.coat69&&['touch','pair','stop'].includes(id))audio.strike('delivery')
  if(status.sunday73&&['turn','wire','privateLine','punch','holdTicket','return','page','paper'].includes(id))audio.strike('stamp')
  if(status.east71&&['hall','launch','carbon','forward','local'].includes(id))audio.strike('tape')
  if(status.green70&&['cut','turn','draw','lace'].includes(id))audio.strike('tape')
  if(last!==status.place)s.radioHold=false;save()
  if(status.done){close();note(status.result?.later?'Call held · Return to your notes with N':'Filed · Your notes have been updated');return}
  if(last===status.place)return talk()
  close();note((status.chapter!==oldChapter?'Case filed · '+status.chapter+' / ':'Next · ')+addresses[status.place][0])
 }]))
}
function changeSky(){s.sky=(s.sky+1)%3;if(s.bus){s.bus.wet=s.sky===0;s.bus.tick(0)}redraw=true;save();stats()}
function cycle(){
 if(s.bus?.onboard()){s.chase87=!s.chase87;redraw=true;return}
 if(s.cross?.onboard()){s.chase85=!s.chase85;redraw=true;return}
 if(s.pilot){resetView((s.view+1)%3);note(['Chase','Cockpit','Starboard'][s.view]);return}
 if(s.walk){s.walk.a+=Math.PI;resetView();return}
 resetView((s.view+1)%4);note(names[s.view])
}
function garage(){
 if(s.pilot||atPort(s))return flightMenu()
 if(s.hire)return note('Take manual control before changing cars.')
 if(!panel.hidden)return
 if(s.walk)return note('Get back in the car to change vehicles.')
 if(Math.abs(s.car.v)>.5)return note('Stop to change vehicles.')
 if(status.place==='reader'&&status.vehicle!=null)return note('Finish this scan before changing vehicles.')
 open('fleet','Public fleet · Last Lock','Choose a vehicle','Vale coupes turn more tightly than the long-wheelbase service fleet. The scale reads each vehicle’s class.',fleet64.map((name,variant)=>[name+(variant===s.car.variant?'   /   Current':''),()=>{
  const replace={...spawn(variant),x:s.car.x,z:s.car.z,a:s.car.a}
  if(!safeCar64(replace,s.cars))return note('Move away from the kerb or traffic first.')
  s.car=replace;resetView();close();save();stats()
 }]))
}
function recover(){
 if(s.bus)return back87()
 if(s.ward)return back86()
 if(s.cross){close();return go85('shore85')}
 const c=spawn(s.car.variant,status.coat69?28.3:-24);s.hire=null;s.transit=freshTransit();s.flight=freshFlight66();s.pilot=false;s.transfer=null;s.radioHold=false
 clear();s.car=c;s.walk=null;s.cars=traffic64(true);resetView();close();save();note(status.coat69?'Car restored at Gannet · G to continue':'Returned to Pilot Marine')
}
function toggleAudio(){
 sound=!sound
 try{sound=audio.enable(sound)}catch{sound=false}
 if(!sound)flatSound83.stop()
 note(sound?'Street sound on':'Street sound off')
}
function menu(){
 if(!panel.hidden)return close()
 if(s.bus)return busMenu87()
 if(s.ward)return wardMenu86()
 if(s.cross)return waterMenu85()
 open('menu','Last Lock   /   04','Rain Market','WASD moves or drives. Drag to look. Use the arrows to steer or turn. Space brakes. F enters or leaves your vehicle. G follows the lead. L opens the directory or lift. C changes view. V opens the fleet. H hides the display.',[
 ['Case notes and saves',journal],['Open Route Four',board],[s.pilot?'Flight plan':atPort(s)?'Board the Petrel':'Tower directory and East Quay',directory],['Choose chapter',restart],['Street sound · '+(sound?'On':'Off'),()=>{close();toggleAudio()}],
 ['Quality · '+(s.ultra?'Ultra':'Standard'),()=>{close();quality()}],
 ['Recover vehicle',recover],['Hide display · Press H or double-tap',()=>{close();put('hud',false)}],['Resume',close],[s.pilot?'Flight plan · P':'Board the Petrel · P',()=>{close();flightMenu()}]
 ])
}
function quality(){s.ultra=!s.ultra;redraw=true;note(s.ultra?'Ultra · Shadows and supersampling':'Standard')}
function board(){
 if(s.bus)return back87()
 if(s.ward)return back86()
 if(s.cross){close();return go85('shore85')}
 if(port)return
 close();clear();save();audio.pause(true)
 put('hud',false);put('port',true)
 port=document.createElement('iframe');port.title='The Four · Night Service';port.id='routeFrame'
 port.onload=()=>port?.focus()
 port.srcdoc=coach
 $('port').append(port)
}
bind('leavePort',()=>{
 const ticket=port?.contentWindow?.marketTicket64?.()
 port?.remove();port=null;put('port',false);put('hud',true)
 last=0;redraw=true;audio.pause(false)
 if(ticket)transfer({format:'ebb.four.63',ticket})
})
function reachCar(){
 if(s.transit.riding)return
 if(!s.transit.level&&dist(s.car.x,s.car.z)<=4.14){s.walk=null;clear();resetView(1);save();return}
 direct(s.car.x,s.car.z,2.96,'car',0)
}
function exit(){
 if(s.bus)return drive87()
 if(atRoad87())return join87()
 if(s.ward)return lift86()
 if(atWing86())return join86()
 if(s.cross)return sail85()
 if(atGate85())return board85()
 if(s.hire){note("G to take over. Stop before stepping out.");return false}
 if(s.pilot)return exitFlight()
 if(atPort(s))return boardFlight()
 if(s.walk){if(!s.transit.riding)reachCar();return}
 const spot=exit64(s.car,lens.maps(s.transit),s.cars)
 if(!spot){note(Math.abs(s.car.v)>.6?'Brake before getting out':'Move to a clear stretch of kerb.');return false}
 s.walk=spot;s.car.v=0;s.car.brake=1;clear();resetView();save();return true
}
function direct(x,z,r,goal,l=0){
 if(s.bus){s.after87=[x,z,r,goal,l];s.bus.guide(6);note('Returning via East Quay');return}
 if(s.ward){s.after86=[x,z,r,goal,l];s.ward.guide(6);note('Returning through Admissions');return}
 if(s.cross){s.after85=[x,z,r,goal,l];s.cross.guide(5);note('Returning via Cab 119');return}
 if(s.transit.riding)return
 clear();heading={x,z,goal};resetView()
 if(atPort(s)){
  route=roof().direct(s.walk,x,z,r)
  if(!route.length)note('Path blocked. Try the centre aisle.')
 }else route=travelPlan(s.transit,s.walk,x,z,l,r)
}
function visit(key){
 close()
 if(!s.walk&&!exit())return
 const [,x,z,l=0]=addresses[key]
 direct(x,z,.54,key,l)
}
function nearLift(){
 const h=s.walk
 return h&&(s.transit.level||h.x>14)&&Math.abs(h.x-17)<1.56&&Math.abs(h.z)>=16.4&&Math.abs(h.z)<21.15?Math.sign(h.z):0
}
function directory(){
 if(s.bus?.x>792.78)return eastDirectory98()
 if(s.bus)return busMenu87()
 if(s.ward)return wardMenu86()
 if(s.cross)return waterMenu85()
 if(s.pilot||atPort(s)){close();return flightMenu()}
 if(s.transit.riding){close();return note('Wait until the doors open.')}
 const side=nearLift(),tr=s.transit
 const items=[...(case82()?.open?sites82:[]),...Object.keys(stops76),...sites75,...(status.sunday73?['tray72','cot72','piano72','pier73']:[]),'spoolProp','marnie71','grace70',...rooms65.map(([key])=>key),...sites79,'office','pad','gannet','havenProp','pearlProp',...sites83,...sites84]
 function all(){
  open('directory','Rain Market   /   Last Lock','Directory','N · North Post       S · Salt Market\nCross on level 2. Select a destination to walk there. Use movement keys to leave the guide.',[
   ...items.map(key=>[addresses[key][0],()=>visit(key)]),
   ['Choose chapter',restart],['Board the Petrel',()=>{close();boardFlight()}],['Return to vehicle',()=>{close();if(s.walk)reachCar()}]
  ])
 }
 if(!side)return all()
 const room=l=>l===0?(side>0?'post':'counter'):rooms65.find(a=>a[3]===side&&a[4]===l)[0]
 const board=(l)=>{
  close()
  if(l===tr.level){
   if(here(tr,side))return direct(17,side*16.0,.5,'exit',l)
   clear();route=[{call:side}];heading={goal:'call',x:17,z:20*side};return
  }
  direct(17,side*15.6,.51,'floor',l)
 }
 const inside=inCab(s.walk,side),ready=here(tr,side)
 open('directory',addresses[room(0)][0]+'   /   '+(tr.level||'G'),inside?'Lift controls':ready?'Lift waiting':'Call lift','Choose a floor to board. Level 2 connects the two towers.',[
  ...[0,1,2,3].map(l=>[(l||'G')+'   /   '+addresses[room(l)][0]+(l===tr.level?(ready?'   ·   Exit':'   ·   Call here'):''),()=>board(l)]),
  ['Full directory',all]
 ])
}
const visits73=['tray72','cot72','piano72']
function nearest73(){
 if(!status.done||!status.sunday73||!s.walk||s.transit.riding||atPort(s)||s.pilot)return
 return visits73.find(k=>dist(...addresses[k].slice(1))<1.04)
}
function reply74(id){
 if(nearest73()!=='piano72')return close()
 const next=[...quiet,id],result=quiet74(status,next)
 if(!result)return note('That line is no longer available.')
 quiet=next
 if(id==='lift'||id==='ring')audio.strike('tap')
 save()
 lookAgain('piano72')
}
function lookAgain(site){
 const late=quiet74(status,quiet)
 let text=revisit73(status,site)
 if(site==='tray72'&&late.outcome==='meeting')
  text+='\n\nTwo place settings at table four. Both cups have been moved to the same side of the table.'
 const [,x,z,l]=addresses[site]
 s.contact={sunday:true,focus:site,x,side:Math.sign(z),l,prop:true,talking:false}
 if(site==='piano72'&&late.open){
  const {actor,text:words,choices}=late.row
  open('quiet','Quiet Hours   /   Salt Terrace   /   S3',actor,words,choices.map(([id,label])=>[label,()=>reply74(id)]))
 }else{
  const piano=site==='piano72'
  if(piano&&late.done)text=late.trace+'\n\n'+text
  open('review',piano?'Quiet Hours   /   '+(late.label||'After hours'):'Half a Sunday   /   After hours',addresses[site][0],text,[
    ...(piano&&!late.done?[['Take the call on the far left key',()=>reply74('take')]]:[]),
    ['Step away',close],['Case notes',()=>{close();journal()}]
  ])
 }
 redraw=true
}
function revisit(site){
 close()
 if(s.pilot||atPort(s)||s.transit.riding)return note('Return to the market on foot to revisit a room.')
 if(!s.walk&&!exit())return
 if(nearest73()===site)return lookAgain(site)
 const [,x,z,l]=addresses[site]
 direct(x,z,.52,site,l)
}
function atWorks(){
 if(!s.walk||s.transit.riding||atPort(s)||s.pilot||s.transit.level)return
 return sites75.find(k=>dist(...addresses[k].slice(1))<.88)
}
function workshop(site){
 if(!site||site!==atWorks())return close()
 clearTimeout(noticeTimer);put('banner',false)
 const late=quiet74(status,quiet),page=works75(late,work),row=page.place===site?page.row:null
 const [,x]=addresses[site]
 s.walk.a=Math.PI/2
 s.contact={sunday:true,focus:site,x,side:1,l:0,prop:true,talking:!!row&&site==='desk75'}
 const replies=row?row.choices.map(([id,label])=>[label,()=>{
  if(atWorks()!==site)return close()
  const log=[...work,id],after=works75(late,log)
  if(!after)return close()
  work=log
  if(site!=='desk75')audio.strike('stamp')
  save()
  if(after.done){close();note('A ticket for Low Tide Cinema  ·  G to cross the street')}
  else if(after.place===site)workshop(site)
  else{close();note('G   '+after.label)}
 }]):[['Step away',close],['Case notes',()=>{close();journal()}]]
 open('works','The Third Weight   /   '+(page.done?page.label:'West Pier'),row?.actor||addresses[site][0],
  row?.text||imprint75(page,site),replies)
 redraw=true
}
function show76(){return house76(works75(quiet74(status,quiet),work),film,wheel)}
function atFilm(page=show76()){
 if(!s.walk||s.transit.riding||atPort(s)||s.pilot||s.transit.level)return
 return sites76.find(k=>(k!=='desk75'||page.done||page.place===k)&&dist(...addresses[k].slice(1))<.88)
}
function turn76(n){
 if(panel.hidden||panel.dataset.kind!=='film'||atFilm()!=='reel76'||!show76().row?.editor)return
 wheel=bound64(Math.round(n),0,2)
 $('dial76').value=String(wheel)
 label('cut76',cuts76[wheel][1]);label('detail76',cuts76[wheel][2])
 $('rew76').disabled=wheel===0;$('fwd76').disabled=wheel===2
 redraw=true;save()
}
bind('rew76',()=>turn76(wheel-1))
bind('fwd76',()=>turn76(wheel+1))
$('dial76').oninput=e=>turn76(Number(e.target.value))
function screening(site){
 const page=show76()
 if(!site||site!==atFilm(page))return close()
 clearTimeout(noticeTimer);put('banner',false)
 const row=page.place===site?page.row:null
 const [,x,z]=addresses[site],side=Math.sign(z)
 s.walk.a=side*Math.PI/2
 s.contact={sunday:true,focus:site,x,side,l:0,prop:true,talking:!!row&&(site==='booth76'||site==='desk75')}
 function answer(id){
  if(atFilm()!==site||show76().place!==site)return close()
  const log=[...film,id],after=house76(works75(quiet74(status,quiet),work),log)
  if(!after)return close()
  film=log;wheel=0;save()
  if(site==='reel76'||id==='file')audio.strike('stamp')
  if(after.place===site)screening(site)
  else{close();note('G   '+after.label)}
 }
 const replies=row?.editor?[['Thread this strip',()=>answer(cuts76[wheel][0])]]:
  row?row.choices.map(([id,title])=>[title,()=>answer(id)]):[['Step away',close],['Case notes',()=>{close();journal()}]]
 open('film','The House Light   /   '+(page.done?page.label:site==='desk75'?'West Pier':'Low Tide'),row?.actor||addresses[site][0],row?.text||imprint76(page,site),replies)
 if(row?.editor){put('gate76',true);turn76(wheel)}
 redraw=true
}
function return77(){return echo77(show76(),echo)}
function near77(page=return77()){
 if(!page.open||!s.walk||s.pilot||atPort(s)||s.transit.riding)return
 return echoSites77.find(k=>(page.place===k||page.done||k==='piano72'&&echo.length>0)&&dist(...addresses[k].slice(1))<.88)
}
function unfold77(site){
 const page=return77()
 if(!site||near77(page)!==site)return close()
 const [,x,z,l]=addresses[site],row=page.place===site?page.row:null
 clearTimeout(noticeTimer);put('banner',false)
 s.walk.a=site==='piano72'?Math.PI/2:-Math.PI/2
 s.contact={sunday:true,focus:site,x,side:Math.sign(z),l,prop:true,talking:!!row&&site==='booth76',ticket:true}
 const old=site==='booth76'?['Read the screening record',()=>screening(site)]:['Read the earlier call record',()=>lookAgain(site)]
 const actions=row?row.choices.map(([id,title])=>[title,()=>{
  if(near77()!==site||return77().place!==site)return close()
  const next=[...echo,id],after=echo77(show76(),next)
  if(!after)return close()
  echo=next;save()
  if(after.done)audio.strike('stamp')
  if(after.place===site)unfold77(site)
  else{close();note('G   '+after.label)}
 }]):[['Step away',close],old,['Case notes',()=>{close();journal()}]]
 open('echo','The Return Half   /   '+(page.done?page.label:site==='piano72'?'Salt Terrace · S3':'Low Tide'),row?.actor||addresses[site][0],row?.text||imprint77(page,site),actions)
 redraw=true
}
function fare78(){return chime78(return77(),fareLog)}
function near78(page=fare78()){
 if(!page?.open||!s.walk||s.pilot||atPort(s)||s.transit.riding)return
 return chimeSites78.find(k=>(page.done||page.place===k||k==='tray72'&&fareLog.length>0)&&dist(...addresses[k].slice(1))<.88)
}
function signal78(kind,reply=false){
 if(!strikes78[kind])return
 s.ring78={kind,start:performance.now()*.001,reply}
 bellSound78.play(kind,sound,reply)
 label('pattern78',kind==='double'?'Two close • •   then   •':'One tap •')
 redraw=true
}
function rehearse78(kind){
 if(!s.contact?.tin||!fare78().row?.bell||$('practice78').hidden||hud.hidden)return
 signal78(kind)
}
$('one78').onclick=()=>rehearse78('single')
$('three78').onclick=()=>rehearse78('double')
$('sound78').onclick=()=>{
 toggleAudio()
 if(!sound)bellSound78.stop()
 label('sound78',sound?'Mute bell · M':'Enable sound · M')
}
function handleTin78(site){
 const page=fare78()
 if(!site||near78(page)!==site)return close()
 const [,x,z,l]=addresses[site],row=page.place===site?page.row:null
 clearTimeout(noticeTimer);put('banner',false)
 s.walk.a=-Math.PI/2
 s.contact={sunday:true,focus:site,x,side:Math.sign(z),l,prop:true,talking:false,tin:true}
 const old=site==='tray72'?['Read the earlier table record',()=>lookAgain(site)]:['Read the ticket record',()=>unfold77(site)]
 const actions=row?row.choices.map(([id,title])=>[title,()=>{
  if(near78()!==site||fare78().place!==site)return close()
  const next=[...fareLog,id],after=chime78(return77(),next)
  if(!after)return close()
  fareLog=next;save()
  if(after.place===site)handleTin78(site)
  else{close();note('G   '+after.label)}
  if(row.bell)signal78(id,after.answer)
 }]):[['Step away',close],old,['Case notes',()=>{close();journal()}]]
 open('chime',chimeTitle78+'   /   '+(page.done?page.label:site==='tray72'?'The Exchange · N2':'Low Tide'),
  row?.actor||addresses[site][0],row?.text||imprint78(page,site),actions)
 if(row?.bell){
  put('practice78',true)
  label('sound78',sound?'Mute bell · M':'Enable sound · M')
  label('pattern78','Rehearse before answering')
 }
 redraw=true
}
function case79(){return undertow79(fare78(),toothLog)}
function near79(){
 if(!s.walk||s.pilot||atPort(s)||s.transit.riding||s.transit.level)return
 return sites79.find(key=>dist(...addresses[key].slice(1))<.89)
}
let glassPage79=null,glassAt79=0,glassTick79=0,glassHeld79=false,glassTime79=0
function drawPlate79(now,force=false){
 if(!glassPage79||$('glass79').hidden||panel.hidden||hud.hidden)return
 if(!force&&(glassHeld79||now-glassTick79<80))return
 glassTick79=now
 drawGlass79($('plate79'),glassTime79+(glassHeld79?0:Math.max(0,now-glassAt79))*.001,glassPage79)
}
function holdPlate79(held){
 const now=performance.now()
 if(!glassHeld79)glassTime79+=Math.max(0,now-glassAt79)*.001
 glassAt79=now;glassHeld79=held
 $('glass79').setAttribute('aria-pressed',String(held))
 label('hold79',held?'Release the image':'Hold the image')
 drawPlate79(now,true)
}
$('glass79').onclick=()=>{holdPlate79(!glassHeld79);$('glass79').blur()}
function turn79(delta){
 if(!s.contact?.crank||panel.hidden||panel.dataset.kind!=='salt'||hud.hidden)return
 const index=(s.contact.view+delta+3)%3
 s.contact.view=index
 const views=['01   COIN','02   HEM','03   EYE']
 const detail=['A crescent of light crosses the brass lip.','A line of stitching cuts the beam.','The light narrows to a pinprick.']
 if(glassPage79){glassPage79.view=index;drawPlate79(performance.now(),true)}
 label('position79',views[index])
 label('preview79',detail[index])
 Array.from($('choices').children).forEach((el,i)=>el.dataset.aligned=index===i?'yes':'no')
 if(delta)audio.strike('lift')
 redraw=true
}
$('back79').onclick=()=>turn79(-1)
$('next79').onclick=()=>turn79(1)
function open79(site){
 if(!site||near79()!==site)return close()
 const p=case79(),drum=site==='gallery79',row=p.place===site?p.row:null
 const [name,x,z,l]=addresses[site]
 clearTimeout(noticeTimer);put('banner',false)
 s.walk.a=-Math.PI/2
 s.contact={sunday:true,focus:site,x,side:Math.sign(z),l,prop:true,salt:true,crank:!!row?.crank,view:p.view??0}
 const ambient=drum?'A brass change drum, polished bare on the right. Three little openings face the street. In the blind wall above them the brickwork still follows the arch of a bus shelter.':
  'A thin draught pushes a loose blue thread towards you. The laundry motor cuts out overhead. You can hear the rain all the way down the shaft.'
 const choices=row?row.choices.map(([id,caption])=>[caption,()=>{
  if(near79()!==site||case79().place!==site)return close()
  const path=[...toothLog,id],after=undertow79(fare78(),path)
  if(!after)return close()
  toothLog=path;save()
  if(row.crank)audio.strike('lift')
  if(after.done){open79(site);note('The First Fitting   ·   G to the private line')}
  else if(after.place===site)open79(site)
  else{close();note('G   '+after.label)}
 }]):[['Step away',close],...(p.open&&!p.done?[['Follow the sound',()=>visit(p.place)]]:[]),
 ['Cross to the '+(drum?'chute':'change drum'),()=>visit(drum?'chute79':'gallery79')],['Case notes',()=>{close();journal()}]]
 open('salt',(p.open?title79:'Salt Steps')+'   /   '+(p.done?p.label:drum?'Change drum':'Laundry chute'),
  row?.actor||name,row?.text||(p.open?trace79(p,site):ambient),choices)
 if(row?.crank||p.first!==undefined&&(drum||!p.done)){
  glassPage79={...p,view:s.contact.view}
  glassAt79=performance.now();glassTime79=0;glassHeld79=true
  put('glass79',true);holdPlate79(false)
 }
 if(row?.crank){put('crank79',true);turn79(0)}
 redraw=true
}
function case80(){return needle80(case79(),needleLog)}
function go80(site){
 close()
 if(!fittingSites80.includes(site)||s.pilot||atPort(s)||s.transit.riding)return note('Step onto a landing or pavement first.')
 if(!s.walk&&!exit())return
 if(nearest73()===site)return fitting80(site)
 const [,x,z,l]=addresses[site]
 direct(x,z,.54,'pattern/'+site,l)
}
function archive80(site){
 if(nearest73()!==site)return close()
 if(site==='tray72'&&near78()!=='tray72'||site==='piano72'&&near77()!=='piano72')return visit(site)
 if(site==='tray72')handleTin78(site)
 else if(site==='piano72')unfold77(site)
 else lookAgain(site)
}
let litAt80=-1,plate80=null
function paper80(now,force=false){
 if(!plate80||$('paper80').hidden||panel.hidden||hud.hidden||!s.contact?.fitting)return
 if(!force&&now-litAt80<100)return
 litAt80=now
 const preview=s.contact.preview
 label('lamp80',['01   Flat light','02   Raking light','03   Backlight'][preview])
 drawSwatch80($('swatch80'),now*.001,{...plate80,site:s.contact.focus,preview})
}
function angle80(step){
 if(!s.contact?.fitting||panel.hidden||hud.hidden)return
 s.contact.preview=(s.contact.preview+step+3)%3
 paper80(performance.now(),true);redraw=true
}
$('prev80').onclick=()=>angle80(-1)
$('next80').onclick=()=>angle80(1)
$('older80').onclick=()=>archive80(s.contact?.focus)
function fitting80(site){
 const p=case80()
 if(!p.open||!site||nearest73()!==site)return close()
 const [,x,z,l]=addresses[site],row=p.place===site?p.row:null
 clearTimeout(noticeTimer);put('banner',false)
 const index=fittingSites80.indexOf(site)
 const choices=row?row.choices.map(([id,caption])=>[caption,()=>{
  if(!s.contact?.fitting||nearest73()!==site||case80().place!==site)return close()
  const log=[...needleLog,id],after=needle80(case79(),log)
  if(!after)return close()
  needleLog=log;save()
  if(!p.first&&after.first)audio.strike('stamp')
  else if(id==='back'||id==='face'||after.done)audio.strike('tap')
  if(after.place===site)fitting80(site)
  else{close();note('G   '+after.label)}
 }]):[['Step away',close],...(!p.done?[['Follow Rowan',()=>go80(p.place)]]:[]),
  ['Visit '+addresses[fittingSites80[(index+1)%3]][0],()=>go80(fittingSites80[(index+1)%3])],
  ['Case notes',()=>{close();journal()}]]
 s.contact={sunday:true,focus:site,x,side:Math.sign(z),l,prop:true,fitting:true,preview:0}
 open('fitting',fittingTitle80+'   /   '+(p.done?p.label:addresses[site][0]),
  row?.actor||addresses[site][0],row?.text||trace80(p,site),choices)
 plate80=p;put('paper80',true);paper80(performance.now(),true)
 redraw=true
}
function case81(){return sounding81(case80(),signalLog)}
function near81(page=case81()){
 if(!page.open||!s.walk||s.pilot||atPort(s)||s.transit.riding||s.transit.level)return
 return soundingSites81.find(k=>dist(...addresses[k].slice(1))<.86)
}
function next81(){
 const page=case81()
 return page.done?soundingSites81[(soundingSites81.indexOf(near81(page))+1)%3]:page.place
}
function go81(site){
 close()
 if(!soundingSites81.includes(site)||atPort(s)||s.pilot||s.transit.riding)return note('Leave the aircraft or lift first.')
 if(!s.walk&&!exit())return
 if(near81()===site)return harbour81(site)
 const [,x,z]=addresses[site]
 direct(x,z,.46,site,0)
}
let pulseStart81=0,drawAt81=0
function meter81(now,force=false){
 if(!s.contact?.dial||$('listen81').hidden||panel.hidden||hud.hidden)return
 const elapsed=Math.max(0,now-pulseStart81)
 if(!force&&(now-drawAt81<42||drawAt81>=pulseStart81+2500))return
 drawAt81=now
 const canvas=$('trace81'),g=canvas.getContext('2d')
 if(!g)return
 const band=s.contact.band,data=receiver81.trace(band),w=canvas.width,h=canvas.height,dx=w/data.length
 g.fillStyle='#081d25';g.fillRect(0,0,w,h)
 g.fillStyle='#1d3d41'
 for(let j=0;j<10;j++)g.fillRect(w*j/10,0,1,h)
 for(let j=1;j<4;j++)g.fillRect(0,h*j/4,w,1)
 for(let i=0;i<data.length;i++){
  const a=data[i],b=Math.max(h*.018,a*h*.88)
  g.fillStyle=i/data.length<=elapsed/2500?['#81e4ed','#ffc261','#ffefd3'][band]:'#416168'
  g.fillRect(i*dx,(h-b)/2,dx*.73,b)
 }
 g.fillStyle='#fff2cb';g.fillRect(Math.min(w-2,w*elapsed/2500),0,2,h)
}
function tune81(step){
 if(!s.contact?.dial||panel.hidden||hud.hidden)return
 const band=(s.contact.band+step+3)%3
 s.contact.band=band
 label('band81','0'+(band+1)+'   '+bands81[band])
 label('cue81',cue81(band))
 const live=receiver81.play(band,sound)
 label('hear81',!sound?'Enable sound · M':live?'Mute · M':'Sound unavailable · M')
 Array.from($('choices').children).forEach((el,i)=>el.dataset.aligned=band===i?'yes':'no')
 pulseStart81=performance.now();meter81(pulseStart81,true)
 redraw=true
}
$('left81').onclick=()=>tune81(-1)
$('right81').onclick=()=>tune81(1)
$('again81').onclick=()=>tune81(0)
$('hear81').onclick=()=>{toggleAudio();tune81(0)}
function harbour81(site){
 const p=case81()
 if(!p.open||!site||near81(p)!==site)return close()
 const [,x,z,l]=addresses[site],row=p.place===site?p.row:null,boat=site==='listen81'
 clearTimeout(noticeTimer);put('banner',false)
 const choices=row?row.choices.map(([id,caption])=>[caption,()=>{
  if(!s.contact?.sound81||near81()!==site||case81().place!==site)return close()
  const log=[...signalLog,id],after=sounding81(case80(),log)
  if(!after)return close()
  signalLog=log;save()
  if(after.place===site)harbour81(site)
  else{close();note('G   '+after.label)}
 }]):[['Step away',close],['Walk to '+addresses[next81()][0],()=>go81(next81())],['Case notes',()=>{close();journal()}]]
 s.walk.a=Math.PI/2
 s.contact={focus:site,x,side:1,l,sound81:true,steps:!boat,boat,dial:!!row?.dial,band:p.band,row,prop:boat,talking:!!row}
 open('sounding',soundingTitle81+'   /   '+(p.done?p.label:addresses[site][0]),
  row?.actor||addresses[site][0],row?.text||wake81(p,site),choices)
 if(row?.dial){put('listen81',true);tune81(0)}
 redraw=true
}
function case82(){return forward82(case81(),postLog)}
function near82(page=case82()){
 if(!page?.open||!s.walk||s.pilot||atPort(s)||s.transit.riding)return
 return sites82.find(k=>addresses[k][3]===s.transit.level&&dist(...addresses[k].slice(1))<.86)
}
function next82(){
 const p=case82()
 return p.done?sites82[(sites82.indexOf(near82())+1)%3]:p.place
}
function go82(site){
 close()
 if(!sites82.includes(site)||!case82()?.open||atPort(s)||s.pilot||s.transit.riding)return note('Step out onto a street or landing first.')
 if(!s.walk&&!exit())return
 if(near82()===site)return post82(site)
 const [,x,z,l]=addresses[site]
 direct(x,z,.49,site,l)
}
function slide82(step){
 if(panel.hidden||hud.hidden||!s.contact?.gate82)return
 const k=(s.contact.slot82+step+3)%3
 s.contact.slot82=k
 label('address82','0'+(k+1)+'   '+slots82[k])
 label('mark82',window82(k))
 Array.from($('choices').children).forEach((el,i)=>el.dataset.aligned=k===i?'yes':'no')
 redraw=true
}
$('left82').onclick=()=>slide82(-1)
$('right82').onclick=()=>slide82(1)
$('punch82').onclick=()=>{
 if(!panel.hidden&&!hud.hidden&&s.contact?.gate82)menuChoices[s.contact.slot82]?.[1]()
}
function post82(site){
 const p=case82()
 if(!p.open||!site||near82(p)!==site)return close()
 const [,x,z,l]=addresses[site],row=p.place===site?p.row:null
 const choices=row?row.choices.map(([id,caption])=>[caption,()=>{
  if(!s.contact?.post82||s.contact.row!==row||near82()!==site||case82().place!==site)return close()
  const path=[...postLog,id],after=forward82(case81(),path)
  if(!after)return close()
  if(row.gate||after.done)audio.strike('stamp')
  postLog=path;save()
  if(row.gate||after.place===site)post82(site)
  else{close();note('G   '+after.label)}
 }]):[['Step away',close],['Walk to '+addresses[next82()][0],()=>go82(next82())],['Case notes',()=>{close();journal()}]]
 s.walk.a=-Math.sign(z)*Math.PI/2
 s.contact={focus:site,post82:true,x,side:Math.sign(z),l,row,gate82:!!row?.gate,slot82:p.slot,prop:true,talking:false}
 open('forward',title82+'   /   '+(p.done?p.label:addresses[site][0]),row?.actor||addresses[site][0],row?.text||receipt82(p,site),choices)
 if(row?.gate){put('gate82',true);slide82(0)}
 redraw=true
}
function case83(){return visitor83(case82(),visitorLog)}
function near83(page=case83()){
 if(!page?.open||!s.walk||s.transit.level||s.transit.riding||s.pilot||atPort(s))return
 return sites83.find(k=>dist(...addresses[k].slice(1))<.79)
}
function next83(){
 const p=case83()
 return p.done?sites83[(sites83.indexOf(near83())+1)%4]:p.place
}
function go83(site){
 close()
 if(!sites83.includes(site)||atPort(s)||s.pilot||s.transit.riding)return note('Leave the vehicle or lift before visiting.')
 if(!s.walk&&!exit())return
 if(near83()===site)return enter83(site)
 const [,x,z]=addresses[site]
 direct(x,z,.51,site,0)
}
function wind83(n){
 if(!s.contact?.hand83||panel.hidden||hud.hidden)return
 const k=(s.contact.minute83+n+3)%3
 s.contact.minute83=k
 label('time83',times83[k]);label('tick83',glint83(k))
 label('sound83',sound?'M · Mute':'M · Enable sound')
 if(n)flatSound83.play(k,sound)
 Array.from($('choices').children).forEach((el,i)=>el.dataset.aligned=i===k?'yes':'no')
 redraw=true
}
$('back83').onclick=()=>wind83(-1)
$('later83').onclick=()=>wind83(1)
$('sound83').onclick=()=>{
 if(!s.contact?.hand83||panel.hidden||hud.hidden)return
 toggleAudio();wind83(0)
 if(sound)flatSound83.play(s.contact.minute83,true)
}
$('hear83').onclick=()=>{
 if(!s.contact?.hand83||panel.hidden||hud.hidden)return
 if(!sound){toggleAudio();wind83(0)}
 flatSound83.play(s.contact.minute83,sound)
}
$('release83').onclick=()=>{
 if(s.contact?.hand83&&!panel.hidden&&!hud.hidden)menuChoices[s.contact.minute83]?.[1]()
}
function enter83(site){
 const p=case83()
 if(!site||!p.open||near83(p)!==site)return close()
 const row=p.rows.find(r=>r.place===site)
 const choices=row?row.choices.map(([id,caption])=>[caption,()=>{
  if(!s.contact?.visit83||s.contact.row!==row||near83()!==site)return close()
  const path=[...visitorLog,id],after=visitor83(case82(),path)
  if(!after)return close()
  if(row.dial)flatSound83.play(after.slot,sound)
  if(site==='pot83')flatSound83.play(after.wet?3:4,sound)
  if(site==='threshold83'&&path.length===1)flatSound83.play(5,sound)
  visitorLog=path;save()
  if(after.rows.some(r=>r.place===site)||after.done)enter83(site)
  else{close();note('G   '+after.label)}
 }]):[['Step away',close],['Walk to '+addresses[next83()][0],()=>go83(next83())],['Case notes',()=>{close();journal()}]]
 if(p.rows.length===2){
  const other=p.rows.find(r=>r.place!==site).place
  choices.push(['Leave this untouched. Try '+addresses[other][0],()=>go83(other)])
 }
 s.walk.a=site==='threshold83'?0:Math.PI/2
 s.contact={visit83:true,focus:site,x:addresses[site][1],l:0,row,hand83:!!row?.dial,minute83:p.slot<0?1:p.slot,prop:true,talking:false}
 open('visitor',title83+'   /   '+(p.done?p.label:addresses[site][0]),row?.actor||addresses[site][0],row?.text||trace83(p,site),choices)
 if(row?.dial){put('alarm83',true);wind83(0)}
 redraw=true
}
function case84(){return passenger84(case83(),passengerLog)}
function near84(page=case84()){
 if(!page?.open||!s.walk||s.transit.level||s.transit.riding||s.pilot||atPort(s))return
 return sites84.find(k=>(k!=='watch84'||page.decision)&&dist(...addresses[k].slice(1))<.79)
}
function next84(){
 const p=case84()
 return p.done?sites84[(sites84.indexOf(near84())+1)%5]:p.place
}
function go84(site){
 close()
 if(!sites84.includes(site)||site==='watch84'&&!case84()?.decision||atPort(s)||s.pilot||s.transit.riding)return note('Leave the vehicle or lift before visiting.')
 if(!s.walk&&!exit())return
 if(near84()===site)return enter84(site)
 const [,x,z]=addresses[site]
 direct(x,z,.51,site,0)
}
function slide84(n){
 if(!s.contact?.cloth84||panel.hidden||hud.hidden)return
 const k=(s.contact.position84+n+3)%3
 s.contact.position84=k
 label('place84',words84[k]);label('image84',focus84(k))
 Array.from($('choices').children).forEach((el,i)=>el.dataset.aligned=i===k?'yes':'no')
 redraw=true
}
$('back84').onclick=()=>slide84(-1)
$('next84').onclick=()=>slide84(1)
$('take84').onclick=()=>{
 if(s.contact?.cloth84&&!panel.hidden&&!hud.hidden)menuChoices[s.contact.position84]?.[1]()
}
function enter84(site){
 const p=case84()
 if(!site||!p.open||near84(p)!==site)return close()
 const row=p.rows.find(r=>r.place===site)
 const choices=row?row.choices.map(([id,caption])=>[caption,()=>{
  if(!s.contact?.fare84||s.contact.row!==row||near84()!==site)return close()
  const path=[...passengerLog,id],after=passenger84(case83(),path)
  if(!after)return close()
  passengerLog=path;save()
  if(after.rows.some(r=>r.place===site)||after.done)enter84(site)
  else{close();note('G   '+after.label)}
 }]):[['Step away',close],['Walk to '+addresses[next84()][0],()=>go84(next84())],['Case notes',()=>{close();journal()}]]
 if(p.rows.length===2){
  const other=p.rows.find(r=>r.place!==site).place
  choices.push(['Leave this untouched. Try '+addresses[other][0],()=>go84(other)])
 }
 s.walk.a=site==='mirror84'?0:site==='screen84'||site==='watch84'?Math.PI/2:Math.PI
 s.contact={fare84:true,focus:site,x:addresses[site][1],l:0,row,cloth84:!!row?.dial,position84:p.slot<0?1:p.slot,prop:true,talking:false}
 open('passenger',title84+'   /   '+(p.done?p.label:addresses[site][0]),row?.actor||addresses[site][0],row?.text||trace84(p,site),choices)
 if(row?.dial){put('cloth84',true);slide84(0)}
 redraw=true
}
// Keep the legal street checkpoint under the ramp. The crossing owns
// relative feet, door interlocks and the transform of the moving cabin.
function case85(){return manifest85(case84(),manifestLog)}
function atGate85(){
 return !!s.walk&&!s.cross&&!s.pilot&&!atPort(s)&&!s.transit.riding&&!s.transit.level&&dist(188,23.36)<.94
}
function near85(){
 if(s.cross)return sites85[s.cross.near()]
 if(atGate85())return 'shore85'
}
function next85(){
 const p=case85()
 return !p.open||p.done?sites85[(sites85.indexOf(near85())+1)%6]:p.place
}
function board85(target=-1,feet=false){
 if(!atGate85()||s.cross)return false
 const b=crossing85(),dx=s.walk.x-188
 if(feet){b.x=Math.max(-.6,Math.min(.6,dx));b.z=.012}
 else{s.walk.a=Math.PI/2;resetView()}
 s.step85=s.walk.z-24.38-b.z;s.walk.x=188;s.walk.z=23.36;s.cross=b;s.chase85=false;s.after85=null;route=[]
 if(target>=0)b.guide(target)
 save();redraw=true
 return true
}
function sail85(){
 const b=s.cross
 if(!b)return
 if(!b.onboard())return go85('shore85')
 if(b.moving())return note('Cab 119 is crossing. C for the exterior view.')
 if(!b.depart())return note('Step clear of the door to sail.')
 b.cancel();s.after85=null;save()
}
function go85(site){
 close()
 const i=sites85.indexOf(site)
 if(i<0||atPort(s)||s.pilot||s.transit.riding)return note('Return to the street to reach East Quay.')
 if(!s.walk&&!exit())return
 s.after85=null
 if(near85()===site)return enter85(site)
 if(s.cross){s.cross.guide(i);return}
 if(atGate85())return board85(i)
 direct(188,23.36,.38,'ferry85/'+site)
}
function use85(){
 const here=near85(),p=case85()
 if(here==='shore85'&&!p.decision)return board85()
 if(here&&p.open)return enter85(here)
 waterMenu85()
}
function waterMenu85(){
 open('cruise','East Quay   /   East Tide','Cab 119','F sails from inside the cabin. Walk out through the open end when the boat stops. C toggles the exterior view. R takes you back to the city.',[
  ['Resume',close],['Case notes and saves',journal],['Follow case',()=>{close();guide()}],
  ['Cross the water',()=>{close();sail85()}],['Return to East Quay',()=>go85('shore85')],
  ['Cabin or exterior',()=>{close();cycle()}],['Choose chapter',restart],['Weather',()=>{close();changeSky()}],
  ['Street sound',()=>{close();toggleAudio()}]
 ])
}
function advance85(dt,f,down){
 const b=s.cross,w=s.walk,turn=down('arrowright')-down('arrowleft'),side=down('d')-down('a')
 const start=b.target,old=b.moving(),x=b.x,z=b.z-22*b.progress
 w.a+=turn*dt*2.45
 const p=Math.cos(w.a),q=Math.sin(w.a),v=dt*(down('shift')?4.2:2.24)/Math.max(1,Math.hypot(f,side))
 if(f||side){s.after85=null;s.chase85=false}
 b.tick(dt,v*(p*f-q*side),v*(q*f+p*side))
 if(b.exit){
  const follow=s.after85
  s.cross=null;s.chase85=false;s.after85=null
  w.x=188+b.x;w.z=23.36;s.step85=1.02;w.a=-Math.PI/2;resetView()
  save()
  if(follow)direct(...follow)
  else if(start===5&&case85().open)enter85('shore85')
  return
 }
 if(!b.onboard())s.chase85=false
 if(start>=0&&!f&&!side){
  const dx=b.x-x,dz=b.z-22*b.progress-z
  if(Math.abs(dx)+Math.abs(dz)>.00001){
   const diff=Math.atan2(dz,dx)-w.a
   w.a+=bound64(Math.atan2(Math.sin(diff),Math.cos(diff)),-dt*3.72,dt*3.72)
  }
  if(b.target<0&&b.near()===start){save();if(case85().open)enter85(sites85[start])}
 }
 if(old!==b.moving())save()
}
function scrub85(n){
 if(!s.contact?.groove85||panel.hidden||hud.hidden)return
 const k=(s.contact.position85+n+3)%3
 s.contact.position85=k
 label('track85',windows85[k]);label('line85',cue85(k))
 Array.from($('choices').children).forEach((el,i)=>el.dataset.aligned=i===k?'yes':'no')
 redraw=true
}
$('prev85').onclick=()=>scrub85(-1)
$('next85').onclick=()=>scrub85(1)
$('hold85').onclick=()=>{
 if(s.contact?.groove85&&!panel.hidden&&!hud.hidden)menuChoices[s.contact.position85]?.[1]()
}
function enter85(site){
 const p=case85()
 if(!site||!p.open||near85(p)!==site)return close()
 const row=p.rows.find(r=>r.place===site)
 const choices=row?row.choices.map(([id,caption])=>[caption,()=>{
  if(!s.contact?.roll85||s.contact.row!==row||near85()!==site)return close()
  const path=[...manifestLog,id],after=manifest85(case84(),path)
  if(!after)return close()
  manifestLog=path;save()
  if(after.rows.some(r=>r.place===site)||after.done)enter85(site)
  else{close();note('G   '+after.label)}
 }]):[['Step away',close],['Walk to '+addresses[next85()][0],()=>go85(next85())],['Case notes',()=>{close();journal()}]]
 if(p.rows.length===2){
  const other=p.rows.find(r=>r.place!==site).place
  choices.push(['Leave this untouched. Try '+addresses[other][0],()=>go85(other)])
 }
 s.cross?.cancel();s.chase85=false
 s.walk.a=site==='shore85'||site==='desk85'?Math.PI/2:site==='jump85'||site==='booth85'?0:Math.PI
 s.contact={roll85:true,focus:site,x:addresses[site][1],l:0,row,groove85:!!row?.dial,position85:p.slot<0?1:p.slot,prop:true,talking:false}
 open('manifest',title85+'   /   '+(p.done?p.label:addresses[site][0]),row?.actor||addresses[site][0],row?.text||trace85(p,site),choices)
 if(row?.dial){put('groove85',true);scrub85(0)}
 redraw=true
}
const levels86=['Admissions','Ward Six','Night Service']
function case86(){return relief86(case85(),reliefLog)}
function atWing86(){
 return !!s.walk&&!s.ward&&!s.cross&&!s.pilot&&!atPort(s)&&!s.transit.riding&&!s.transit.level&&dist(205.7,23.36)<.94
}
function atLift86(){
 const b=s.ward
 return b&&(b.inside()||Math.hypot(b.x-4.4,b.z-11.2)<=1.2)
}
function near86(){return s.ward?sites86[s.ward.station()]:null}
function next86(){
 const p=case86()
 if(p.open&&!p.done)return p.place
 const i=(sites86.indexOf(near86())+1)%6
 return sites86[i===5&&!p.access?0:i]
}
function join86(target=-1,feet=false){
 if(!atWing86())return false
 const b=ward86()
 b.access=case86().access
 if(feet){b.x=s.walk.x-205.7;b.z=.012}
 else{s.walk.a=Math.PI/2;resetView()}
 s.step85=s.walk.z-24.38-b.z;s.walk.x=205.7;s.walk.z=23.36;s.ward=b;s.after86=null;route=[]
 if(target>=0)b.guide(target)
 save();redraw=true
 return true
}
function back86(){close();if(s.ward){s.after86=null;s.ward.guide(6)}}
function go86(site){
 close()
 const i=sites86.indexOf(site)
 if(i<0||atPort(s)||s.pilot||s.transit.riding)return note('Return to street level to reach East Quay Hospital.')
 if(i===5&&!case86().access)return note('Laundry locked · Check the tea kitchen on 2')
 if(!s.walk&&!exit())return
 s.after86=null
 if(near86()===site)return enter86(site)
 if(s.ward){s.ward.guide(i);return}
 if(atWing86())return join86(i)
 direct(205.7,23.36,.38,'ward86/'+site)
}
function floor86(i){
 const b=s.ward
 if(!b?.inside())return
 if(!b.request(i))return note(b.moving()?'Lift in motion':'You are on this floor')
 s.after86=null;save();note('Lift to '+levels86[i])
}
function lift86(){
 const b=s.ward
 if(!b)return
 if(b.moving())return note('Lift in motion')
 if(b.inside())return open('lift','East Quay Hospital','Service lift','Choose a floor. Walk through the doors when they open.',[
  ...levels86.map((name,i)=>[name,()=>{close();floor86(i)}]),['Resume',close]
 ])
 if(!b.call())return wardMenu86()
 s.after86=null;save();note(b.moving()?'Lift called':'Doors open · Walk inside')
}
function use86(){
 if(!s.ward)return join86()
 if(atLift86())return lift86()
 if(near86())return enter86(near86())
 wardMenu86()
}
function wardMenu86(){
 const b=s.ward
 if(!b)return
 open('ward','East Quay Hospital',levels86[b.level],'The lift is at the back, opposite the entrance. E calls the lift. Walk in and use 0, 1 or 2. R guides you back to the street.',[
  ['Resume',close],['Case notes and saves',journal],['Follow case',()=>{close();guide()}],
  ['Walk to the quay',back86],['Choose chapter',restart],['Weather',()=>{close();changeSky()}],
  ...sites86.filter((_,i)=>i!==5||b.access).map(site=>[addresses[site][0],()=>go86(site)])
 ])
}
function advance86(dt,f,down){
 const b=s.ward,w=s.walk,side=down('d')-down('a'),old=b.moving(),x=b.x,z=b.z,start=b.target
 w.a+=(down('arrowright')-down('arrowleft'))*dt*2.45
 const p=Math.cos(w.a),q=Math.sin(w.a),v=dt*(down('shift')?4.2:2.24)/Math.max(1,Math.hypot(f,side))
 if(f||side)s.after86=null
 b.tick(dt,v*(p*f-q*side),v*(q*f+p*side))
 if(b.exit){
  const then=s.after86
  s.ward=null;s.after86=null
  w.x=205.7+bound64(b.x,-.83,.83);w.z=23.36;w.a=-Math.PI/2;s.step85=1.02;resetView();save()
  if(then)direct(...then)
  return
 }
 if(start>=0&&!f&&!side){
  if(Math.hypot(b.x-x,b.z-z)>.00001||b.inside()&&b.moving()){
   const a=(b.moving()&&b.inside()?-Math.PI/2:Math.atan2(b.z-z,b.x-x))-w.a
   w.a+=bound64(Math.atan2(Math.sin(a),Math.cos(a)),-dt*3.72,dt*3.72)
  }
  if(b.target<0&&b.station()===start){
   save()
   enter86(sites86[start])
  }
 }
 if(old!==b.moving())save()
}
function scrub86(n){
 if(!s.contact?.groove86||panel.hidden||hud.hidden)return
 const k=(s.contact.position86+n+3)%3
 s.contact.position86=k
 label('track86',windows86[k]);label('line86',cue86(k))
 Array.from($('choices').children).forEach((el,i)=>el.dataset.aligned=i===k?'yes':'no')
 redraw=true
}
$('prev86').onclick=()=>scrub86(-1)
$('next86').onclick=()=>scrub86(1)
$('hold86').onclick=()=>{
 if(s.contact?.groove86&&!panel.hidden&&!hud.hidden)menuChoices[s.contact.position86]?.[1]()
}
// Allow the player to find the hospital before the night clerk knows Eli.
const ambient86=[
 'The desk bell has been wrapped in a strip of gauze. Behind the glass, every other chair faces the wall.',
 'The minute hand twitches. Another one stays still. The clock keeps two sets of hours.',
 'Someone has worn a groove in the clip at the top of the chart. The paper smells of orange peel.',
 'The cord runs through a ring screwed into the bed frame. It reaches the chair beside the bed.',
 'Two rings have dried on the counter. A strip of sticking plaster holds the handle on the smaller cup.',
 'The blue jackets have numbers stitched inside the cuffs.'
]
function enter86(site){
 const p=case86()
 if(!site||near86()!==site)return close()
 const row=p.rows.find(r=>r.place===site)
 const choices=row?row.choices.map(([id,caption])=>[caption,()=>{
  if(!s.contact?.shift86||s.contact.row!==row||near86()!==site)return close()
  const path=[...reliefLog,id],after=relief86(case85(),path)
  if(!after)return close()
  reliefLog=path;s.ward.access=after.access;save()
  if(after.rows.some(r=>r.place===site)||after.done)enter86(site)
  else{close();note('G   '+after.label)}
 }]):[['Step away',close],['Walk to '+addresses[next86()][0],()=>go86(next86())],['Case notes',()=>{close();journal()}]]
 if(p.rows.length===2){
  const other=p.rows.find(r=>r.place!==site).place
  choices.push(['Leave this untouched. Try '+addresses[other][0],()=>go86(other)])
 }
 s.ward.cancel();s.after86=null
 s.walk.a=sites86.indexOf(site)%2?0:Math.PI
 s.contact={shift86:true,focus:site,x:addresses[site][1],l:0,row,groove86:!!row?.dial,position86:p.slot<0?1:p.slot,prop:true,talking:false}
 open('relief',title86+'   /   '+(p.done?p.label:addresses[site][0]),row?.actor||addresses[site][0],row?.text||trace86(p,site)||ambient86[sites86.indexOf(site)],choices)
 if(row?.dial){put('groove86',true);scrub86(0)}
 redraw=true
}
function case87(){return window87(case86(),windowLog)}
function atRoad87(){
 return !!s.walk&&!s.bus&&!s.ward&&!s.cross&&!s.pilot&&!atPort(s)&&!s.transit.riding&&!s.transit.level&&dist(231,10.34)<.98
}
function case88(){return signature88(case87(),signatureLog)}
function case89(){return towel89(case88(),towelLog)}
function case90(){return reel90(case89(),reelLog)}
function case91(){return sole91(case90(),soleLog)}
function case92(){return key92(case91(),keyLog)}
function case93(){return bed93(case92(),bedLog)}
function case98(){return blue98(case97(),blueLog)}
function case97(){return call97(case96(),callLog)}
function case96(){return answer96(case95(),answerLog)}
function case95(){return place95(case94(),placeLog)}
function case94(){return reed94(case93(),reedLog)}
const roads88=[...sites87,null,null,null,...sites88,...sites89,...sites90,...sites91,...sites92,...sites93,...sites94,...sites95,...sites96,...sites97,...sites98]
const dock90=b=>b.x>960.78?(b.x<1051?1006:1096):b.x>=623?(b.x<705?660:750):b.x>=422?(b.x<481?449:513):b.x>=258?(b.x>304?344:264):(b.x>81?153:9)
const atDock90=b=>b.x>960.78?b.launchCall():b.x>=623?b.reedCall():!b.onboard()&&Math.hypot(b.x-dock90(b),b.z-.65)<=1.3
const inMotion90=b=>b.x>960.78?b.launchMoving():b.x>=623?b.reedMoving():b.x>=422?b.ferryMoving():b.x>=258?b.tramMoving():b.moving()
// Once A Name Aboard is filed, the last chapter leads. Rooms it hasn't reached
// keep their earlier notes.
function call99(site=''){
 const baths=case98(),names=name99(baths,marginLog,nameLog,site)
 const end=names?.done?present100(baths,marginLog,nameLog,finalLog,site):null
 if(end?.active&&(!site||end.note))return {...end,final:true,title:end.step?title100:title99,label:end.step?end.label:names.label,tag:end.step?'Roll call':''}
 return names&&{...names,title:title99,tag:'The bath steps'}
}
function near87(){return s.bus?roads88[s.bus.station()]:null}
function next87(){
 const baths=case98()
 if(baths.open&&!baths.done)return baths.rows.some(r=>r.place===near87())?near87():baths.place
 const calling=call99()
 if(calling?.active&&(calling.step||calling.final?!calling.done||near87()!==calling.target:marginLog.length===29&&near87()===margin98(baths,marginLog).target))return calling.target
 const margin=nameLog.length?null:margin98(baths,marginLog)
 if(margin?.active&&(!margin.done||near87()!==margin.target))return margin.target
 if(baths.done&&near87()==='mae98')return baths.promise==='locker'?'june97':'omar97'
 if(sites98.includes(near87()))return sites98[(sites98.indexOf(near87())+1)%8]
 const pier=case97()
 if(pier.open&&!pier.done)return pier.rows.some(r=>r.place===near87())?near87():pier.place
 if(sites97.includes(near87()))return sites97[(sites97.indexOf(near87())+1)%8]
 const tower=case96()
 if(tower.open&&!tower.done)return tower.rows.some(r=>r.place===near87())?near87():tower.place
 if(sites96.includes(near87()))return sites96[(sites96.indexOf(near87())+1)%8]
 const lane=case95()
 if(lane.open&&!lane.done)return lane.rows.some(r=>r.place===near87())?near87():lane.place
 if(sites95.includes(near87()))return sites95[(sites95.indexOf(near87())+1)%8]
 const island=case94()
 if(island.open&&!island.done)return island.rows.some(r=>r.place===near87())?near87():island.place
 if(sites94.includes(near87()))return sites94[(sites94.indexOf(near87())+1)%8]
 const night=case93()
 if(night.open&&!night.done)return night.place
 if(sites93.includes(near87()))return sites93[(sites93.indexOf(near87())+1)%8]
 const keys=case92()
 if(keys.open&&!keys.done)return keys.place
 if(sites92.includes(near87()))return sites92[(sites92.indexOf(near87())+1)%8]
 const shoes=case91()
 if(shoes.open&&!shoes.done)return shoes.rows.some(r=>r.place===near87())?near87():shoes.place
 if(sites91.includes(near87()))return sites91[(sites91.indexOf(near87())+1)%8]
 const cut90=case90()
 if(cut90.open&&!cut90.done)return cut90.place
 if(sites90.includes(near87()))return sites90[(sites90.indexOf(near87())+1)%7]
 const bath=case89()
 if(bath.open&&!bath.done)return bath.rows.some(r=>r.place===near87())?near87():bath.place
 const m=case88()
 if(m.open&&!m.done)return m.rows.some(r=>r.place===near87())?near87():m.place
 if(bath.done&&near87()){const all=roads88.filter(Boolean);return all[(all.indexOf(near87())+1)%all.length]}
 if(sites89.includes(near87()))return sites89[(sites89.indexOf(near87())+1)%6]
 if(sites88.includes(near87()))return sites88[(sites88.indexOf(near87())+1)%6]
 const p=case87()
 return p.open&&!p.done?p.place:sites87[(sites87.indexOf(near87())+1)%6]
}
function join87(target=-1,feet=false){
 if(!atRoad87())return false
 const b=route98()
 b.setWestShut(closed96(case96()))
 b.wet=s.sky===0
 if(feet){b.z=s.walk.z-10.34;b.x=.012}
 else{s.walk.a=0;resetView()}
 s.step87=s.walk.x-232-b.x;s.step85=s.walk.z-10.34-b.z
 s.walk.x=231;s.walk.z=10.34;s.bus=b;s.chase87=false;s.after87=null;route=[]
 if(target>=0)b.guide(target)
 save();redraw=true
 return true
}
function back87(){close();if(s.bus){s.after87=null;s.bus.guide(6)}}
function docket98(page=0){
 const c=s.contact
 if(c?.focus!=='case98'||marginLog.length<14)return
 if(page<0){enter87('case98');redraw=true;return}
 const test=marginLog[13]==='trial',alone=marginLog[11]==='initials',quiet=marginLog[12]==='quiet'
 const official=["Eleven claims for Sunday work. Attendance required. The clerk has rubbed out the date twice.","One disputed shift. No other names appear. The date box has worn through to the cork.","Pump test, Bay 2, 06:00. Bring work shoes. The bottom stub says the wages claim has been withdrawn."]
 const reply=["Rosa read the names out slowly. By the third one we were correcting the clerk together. I wish you’d heard her say hers.","You gave them our names before we could say them. Rosa asked me to find out whether she can bring her son.","They called just my name. Ten women stood up. We had to borrow chairs from the baths.","Mum ironed a collar for me. I put it on and spent the whole walk rehearsing a sentence you’d already said for me.","We drew lots for the first turn on the pump. Rosa won. She made me go second so I could watch where she put her hands.","Rosa returned the register wrapped in a towel. We sat on the floor and pulled wet paper out of the seams.","I asked them to wait outside the bay. I could hear ten pairs of shoes moving every time I moved.","Agnes lent me her shoes. They’re a size too big. I put the ticket in the toe of the left one and my application in the right."]
 c.filing98=page
 open('window','Rill Street   /   Eleven Sundays',page?(quiet?'For Eli':'For the whole shift'):'Yard office   /   Filed',
  page?'In Nell’s hand.\n\n“'+reply[4*Number(test)+2*Number(alone)+Number(quiet)]+'”':official[test?2:Number(alone)],
  [[page?'Read the filing':'Read Nell’s reply',()=>docket98(1-page)],['Return to the street notice',()=>docket98(-1)]])
 redraw=true
}
function register98(side){
 const c=s.contact
 if(c?.focus!=='clock97'||marginLog.length<19||c.row)return
 if(side<0){enter87('clock97');redraw=true;return}
 const cut=marginLog.length>=20
 c.register98=side
 const lines=side?'The first outbound sheet lists one extra breakfast. In the margin, a child has drawn a cup with two handles.':'The last inbound sheet has a wet ring where a cup stood. Someone traced the ring in pencil and added two handles.'
 const words=cut?((marginLog[19]==='departure')===!!side?'The teeth fit the holes in your stub.':'Flat paper. The old impression is gone.'):'Eli remembers trying to lift a cup in mittens. He can’t remember who held the other handle.'
 open('window','Spindle Sound   /   Shift clock',side?'06:00   /   First departure':'05:49   /   Last arrival',lines+'\n\n'+words+'\n\n← →   Compare registers     P   Return'+(cut?'':'     No punch while inspecting'),[[side?'Check arrivals':'Check departures',()=>register98(1-side)],['Return to the clock',()=>register98(-1)]])
 redraw=true
}
function wageSlip98(){
 const c=s.contact
 if(c?.focus!=='kit97'||marginLog.length<11)return
 if(c.wage98){enter87('kit97');redraw=true;return}
 c.wage98=true
 const crew=marginLog[10]==='correct',named=marginLog[9]==='name'
 const words=crew?(named?'Mum says I owe her a new pass. I thought she was joking until she gave me the photograph.':'Kit, I put your half in the tea tin. You can tell me it was a gift when you can afford one.'):(named?'I’ve saved Mum a seat. She can see the whole crossing from the steps, but she waves until we turn.':'When the inspector asks what I’ve learnt today I say the names of the islands. Today I learnt to bleed a fuel line.')
 open('window','Kite   /   Under the brass clip',crew?'N. Shaw   /   Engine room   /   1 hr':'Passenger 18   /   Return   /   06:00','In pencil on the back, in Nell’s hand.\n\n“'+words+'”',[['Return to Kit',wageSlip98]])
 redraw=true
}
function go87(site){
 close()
 const i=site?roads88.indexOf(site):-1
 if(i<0||atPort(s)||s.pilot||s.transit.riding)return note('Meet the bus on foot at East Quay.')
 if(!s.walk&&!exit())return
 s.after87=null
 if(near87()===site)return enter87(site)
 if(s.bus){s.bus.guide(i);save();return}
 if(atRoad87())return join87(i)
 direct(231,10.34,.38,'bus87/'+site)
}
function floor98(dest){
 const b=s.bus
 if(!b?.rillInside())return
 close()
 if(!b.rillFloor(dest))return note(b.rillRising()?'Lift in motion':'Already on this floor')
 s.after87=null;save()
}
function lift98(){
 const b=s.bus
 if(b.rillRising())return note('Wait for the lift to stop.')
 if(b.rillInside()){
  open('rilllift','Rill Baths','Service lift','The print works and the baths share both landings.',[
   ['Night press and bath entrance',()=>floor98(0)],['Type loft and pool',()=>floor98(1)],['Stay here',close]
  ])
 }else if(b.rillCall()){
  if(b.rillSummon()){s.after87=null;save()}
  note(b.rillRising()?'Lift on its way.':'Walk in and press 0 or 1.')
 }
}
function floor96(dest){
 const b=s.bus
 if(!b?.towerInside())return
 close()
 if(!b.towerFloor(dest))return note(b.towerRising()?'Lift in motion':'Already on this floor')
 s.after87=null;save()
}
function lift96(){
 const b=s.bus
 if(b.towerRising())return note('Wait for the lift to stop.')
 if(b.towerInside()){
  open('meridianlift','Meridian Court','East lift','The west stair runs between the lobby and the sewing room.',[
   ['Street and parcels',()=>floor96(0)],['Alterations',()=>floor96(1)],['Flat 2B',()=>floor96(2)],['Stay here',close]
  ])
 }else if(b.towerCall()){
  if(b.towerSummon()){s.after87=null;save()}
  note(b.towerRising()?'Lift called. Wait for the gate.':'Walk in and press 0, 1 or 2.')
 }
}
const liftBits93=b=>b?8*Number(b.rillRising())+4*Number(b.towerRising())+Number(b.worksRising(0))+2*Number(b.worksRising(1)):0
const atWorksLift93=b=>b&&(b.worksInside()>=0||b.worksCall()>=0)
function floor93(dest){
 const b=s.bus,i=b?.worksInside()??-1
 if(i<0)return
 close()
 if(!b.worksFloor(dest))return note(b.worksRising(i)?'Lift in motion':'Already on this floor')
 s.after87=null;save()
}
function lift93(){
 const b=s.bus,i=b.worksInside(),j=b.worksCall()
 if(i>=0){
  if(b.worksRising(i))return note('Doors open at the landing')
  open('milllift',i?'Keel Washhouse':'Bellwether Glass',i?'East lift':'West lift','Walk through the upper gallery to change buildings.',[
   [i?'Laundry   /   Street':'Glass floor   /   Street',()=>floor93(0)],
   [i?'Beds   /   Bridge':'Accounts   /   Bridge',()=>floor93(1)],['Stay here',close]
  ])
 }else if(j>=0){
  if(b.worksSummon()){s.after87=null;save()}
  note(b.worksRising(j)?'Lift called. Wait for the gate':'Walk inside. 0 for street, 1 for the bridge')
 }
}
function floor91(destination){
 const b=s.bus
 if(!b?.marketInside())return
 close()
 if(!b.marketFloor(destination))return note(b.marketRising()?'Lift in motion':'Already on this floor')
 s.after87=null;save()
}
function lift91(){
 const b=s.bus
 if(b?.marketInside()){
  if(b.marketRising())return note('Freight lift in motion')
  open('marketlift','The Soundings','Freight lift','Walk out when the gates open.',[
   ['Street   /   Fish hall',()=>floor91(0)],['Below   /   Shoe repairs',()=>floor91(1)],['Step back',close]
  ])
 }else if(b?.marketCall()){
  if(b.marketSummon()){s.after87=null;save()}
  note(b.marketRising()?'Freight lift called':'Walk inside. 0 for fish, 1 for repairs')
 }
}
function floor89(destination){
 const b=s.bus
 if(!b?.inside())return
 close()
 if(!b.floor(destination))return note(b.rising()?'Lift in motion':'Already on this floor')
 s.after87=null;save()
}
function lift89(){
 const b=s.bus
 if(b?.inside()){
  if(b.rising())return note('Lift in motion')
  open('bathlift','Argent Baths','Service lift','Choose a floor. Step through the doors when they open.',[
   ['Ground   /   Towels and changing rooms',()=>floor89(0)],['Upper   /   Washhouse and pumps',()=>floor89(1)],['Step back',close]
  ])
 }else if(b?.atLift()){
  if(b.summon()){s.after87=null;save()}
  note(b.rising()?'Lift on its way':'Walk in and use 0 or 1')
 }
}
function drive87(){
 const b=s.bus
 if(!b)return
 if(b.x>1148.78)return note('The Kite departs west of the baths. L   Stops')
 if(b.x>960.78){
  if(b.launchMoving())return note('Kite crossing Spindle Sound')
  if(!b.launchUse())return note('Step inside the launch or call it from the dock')
  s.after87=null;save();redraw=true;return
 }
 if(b.x>=883)return note('E at the east lift. The stair reaches floor 1.')
 if(b.x>=623){
  if(b.reedMoving())return note('Route Four in motion')
  if(!b.reedUse())return note('Step inside the bus or call it by the stop')
  s.after87=null;save();redraw=true;return
 }
 if(b.x>=545)return note('E at either lift. The bridge upstairs connects both buildings.')
 if(b.x>=358&&b.x<422)return note('Tram west of the market. E at the freight lift or follow the ramp.')
 if(inMotion90(b))return note('In motion · The doors open at the stop')
 if(b.onboard()){
  if(!b.depart())return note('Move clear of the door to leave')
  s.after87=null;save();return
 }
 if(!b.call())return note(b.x>=422?'Ring for the Linnet at Mariner Pier or Anchor House':b.x>=258?'Call the tram at Argent Steps or Farthing Market':'Call the bus from the stop opposite the depot or the driver’s flat')
 s.after87=null;save();note(inMotion90(b)?b.x>=422?'Linnet called':b.x>=258?'Tram called':'Bus called':'Walk in through the centre doors')
}
function use87(){
 if(!s.bus)return join87()
 if(s.bus.rillInside()||s.bus.rillCall())return lift98()
 if(s.bus.towerInside()||s.bus.towerCall())return lift96()
 if(atWorksLift93(s.bus))return lift93()
 if(s.bus.marketInside()||s.bus.marketCall())return lift91()
 if(s.bus.inside()||s.bus.atLift())return lift89()
 if(near87())return enter87(near87())
 if(atDock90(s.bus))return drive87()
 busMenu87()
}
function eastDirectory98(page){
 const b=s.bus
 if(!b)return
 const local=b.x>1148.78?3:b.x>960.78?2:b.x>882.78?1:0
 const i=page??local
 const names=['First Light','Meridian Court','Spindle Sound','Rill Baths']
 const sections=[
  ['West shop','West shop','Middle shop','Middle shop','East shop','East shop','Lane','East gate'],
  ['Street','G','G','1','1','2','2','Street'],
  ['West','West','West','Kite','Kite','East','East','East'],
  ['G','G','G','G','1','1','Street','1']
 ]
 const advice=['Each shop has a second door onto the service lane. Walk through to reach the next shop.',
  (b.westShut?'West door locked. Use the east entrance. ':'')+'The west stair ends on 1. Take the east lift for 2.',
  'The Kite connects both quays. Walk aboard to reach the helm and recorder.',
  'The print works and pool share a lift. The lane gate is upstairs.']
 const here=b.station(),floor=local===1?b.towerLevel:local===3?b.rillLevel:null
 const location=b.towerInside()&&local===1?'East lift':local===1&&b.towerStair()?'West stair':local===3&&b.rillInside()?'Service lift':b.onboard()?'Kite':floor===null||b.z>=-1.23?'Street':'Floor '+floor
 const items=sections[i].map((area,j)=>{
  const id=60+i*8+j,site=roads88[id]
  return [(id===here?'Here   ·   ':id===b.target?'Going to   ·   ':'')+area+'   /   '+addresses[site][0],()=>go87(site)]
 })
 open('east98','Waterfront   /   '+names[local]+'   /   '+location,names[i],
  advice[i]+'\n\n← →   Districts     1–8   Walk to stop     L   Back',
  [...items,['Next   /   '+names[(i+1)%4],()=>eastDirectory98((i+1)%4)],['All routes and saves',busMenu87]])
 panel.dataset.district=String(i)
}
function busMenu87(){
 const b=s.bus
 if(!b)return
 open('route','East Quay   /   Lantern Hill',b.x>1148.78?'Rill Baths':b.x>960.78?'Spindle Sound':b.x>=883?'Meridian Court':b.x>=793?'First Light':b.x>=623?'Route Four':b.x>=545?'Kiln Walk':b.x>=422?'The Linnet':b.x>=358?'The Soundings':b.x>=258?'The market tram':'The night bus','F calls a vehicle at either platform. Walk in, step clear of the doors and press F to travel. C changes the camera. Continue east past Lantern Hill to Low Water Post. The baths are east of the parcel chute. Use E at the lift. Beyond the baths catch the market tram or walk past the tin birds to the Cameo. East of the screen take the ramp or the freight lift downstairs. From the next pier sail to Anchor House on the Linnet. Two lifts east of Anchor House connect to the glass bridge. Beyond the turning shed take Route Four across the submerged road to Reed Island. In rain use the high side of the viaduct and the covered east bridge.',[
  ['Resume',close],['Case notes and saves',journal],['Follow case',()=>{close();guide()}],
  ['Return to East Quay',back87],[b.onboard()?'Leave the stop':b.x>960.78?'Call the Kite':b.x>=623?'Call Route Four':b.x>=422?'Call the Linnet':b.x>=258?'Call the tram':'Call the bus',()=>{close();drive87()}],
  ['East Quay platform',()=>{close();s.after87=null;b.guide(7)}],['Lantern Hill platform',()=>{close();s.after87=null;b.guide(8)}],
  ['Weather',()=>{close();changeSky()}],['Choose chapter',restart],
  ...roads88.filter(Boolean).map(site=>[addresses[site][0],()=>go87(site)])
 ])
}
function advance87(dt,f,down){
 const b=s.bus,w=s.walk,side=down('d')-down('a'),old=b.moving(),lifts93=liftBits93(b),ferryWas=b.ferryMoving(),previousBoat=b.ferry,launchWas=b.launchMoving(),previousLaunch=b.launch,reedWas=b.reedMoving(),previousReed=b.reed,tramWas=b.tramMoving(),priorRail=b.rail,freightMoving=b.marketRising(),liftMoving=b.rising(),x=b.x,z=b.z,start=b.target,at=b.progress
 b.wet=s.sky===0
 w.a+=(down('arrowright')-down('arrowleft'))*dt*2.45
 const p=Math.cos(w.a),q=Math.sin(w.a),v=dt*(down('shift')?4.2:2.24)/Math.max(1,Math.hypot(f,side))
 if(f||side){s.after87=null;s.chase87=false}
 b.tick(dt,v*(p*f-q*side),v*(q*f+p*side))
 if(b.exit){
  const then=s.after87
  s.bus=null;s.after87=null;s.chase87=false
  w.x=231;w.z=10.34+b.z;w.a=Math.PI;s.step87=1;resetView();save()
  if(then)direct(...then)
  return
 }
 if(!b.onboard())s.chase87=false
 if(start>=0&&!f&&!side){
  const dx=b.x-x-(b.launchAboard()?b.launch-previousLaunch:b.reedAboard()?b.reed-previousReed:b.onFerry()?b.ferry-previousBoat:b.onTram()?b.rail-priorRail:b.onboard()?144*(b.progress-at):0),dz=b.z-z
  if(Math.hypot(dx,dz)>.00001||b.onboard()&&inMotion90(b)){
   const a=(inMotion90(b)&&b.onboard()?-Math.PI/2:Math.atan2(dz,dx))-w.a
   w.a+=bound64(Math.atan2(Math.sin(a),Math.cos(a)),-dt*3.72,dt*3.72)
  }
  if(b.target<0){
   save()
   if(roads88[start]&&b.station()===start)enter87(roads88[start])
   else if(start>=7)note('Walk through the centre doors or use F to call the bus')
  }
 }
 if((start>=0&&(f||side)&&b.target<0)||launchWas!==b.launchMoving()||reedWas!==b.reedMoving()||lifts93!==liftBits93(b)||ferryWas!==b.ferryMoving()||freightMoving!==b.marketRising()||tramWas!==b.tramMoving()||old!==b.moving()||liftMoving!==b.rising())save()
}
// The clock is live until the operator engages a detent. Taking a print
// commits one mark. Moving either control is safe with the journal open.
function machine93(delta=0,warning=false){
 const c=s.contact
 if(!c?.works93||!c.row||!['drum93','span93'].includes(c.focus))return
 const drum=c.focus==='drum93',p=c.exposure93
 if(drum){
  const current=Math.floor((s.drum93||0)*3)
  if(delta){
   c.manual93=true
   s.drum93=((current+delta+3)%3+.5)/3
  }
  c.position87=Math.floor((s.drum93||0)*3)
 }else c.position87=(c.position87+delta+3)%3
 const i=c.position87
 const ready=drum||match93(p,i)
 const time=Math.ceil((1-((s.drum93||0)*3%1))*4)
 label('track87',drum?cycles93[i]+'   /   '+(i+1):'TURN   +'+i)
 label('line87',drum?(c.manual93?'Held by hand. F restarts the drum.':'Next phase in '+time+' s. Arrows select a phase and hold it.'):'Mark '+(p.slot+1)+' plus '+i+' reaches '+((p.slot+i)%3+1)+'. '+bond93(p,i))
 label('hold87',drum?'E · Take print':ready?'E · Lock frame':'Align marks')
 label('copy',c.row.text+(warning?(drum?'\n\nThat mark is not over the glass. Turn the drum with the arrows.':'\n\nThe catch is open. Rotate with the arrows before pressing E.'):''))
 Array.from($('choices').children).forEach((el,j)=>el.dataset.aligned=(drum?j===i:ready&&j===0)?'yes':'no')
 redraw=true
}
function listen94(){
 const c=s.contact
 if(c?.focus!=='ear94'||!s.bus||panel.hidden||document.hidden){pipe94.stop();return ''}
 const live=!!c.row,band=live?c.position87:c.exposure94.cycle
 if(band<0){pipe94.stop();return ''}
 const clip=live&&band===1&&!inRange94(s.bus.reed,s.sky===0)?3:band
 const playing=pipe94.play(clip,audible94)
 return audible94?playing?'M   Mute':'Sound unavailable':live?'M   Listen':'M   Replay'
}
function listen97(){
 const c=s.contact
 if(c?.focus!=='wax97'||!s.bus||panel.hidden||document.hidden){waxDeck97.stop();return ''}
 const clip=c.row?(c.row.dial?c.position87:band97(s.bus.launch,s.sky===0)?2:3):c.exposure97.cycle
 if(clip<0){waxDeck97.stop();return ''}
 const heard=waxDeck97.play(clip,audible97)
 return audible97?heard?'M   Mute':'Sound unavailable':c.row?'M   Listen':'M   Replay'
}
function controls98(n=0){
 const c=s.contact,p=c.exposure98
 if(!c.row?.dial)return
 const i=c.position87=(c.position87+n+3)%3
 const site=sites98.indexOf(c.focus),gate=site===7
 label('track87',taps98[gate?2:site===5?1:0][i])
 label('hold87',gate?'E · Open':site===2?'E · Take print':'E · Read sheet')
 label('line87',cue98(p,site,i))
 Array.from($('choices').children).forEach((el,j)=>el.dataset.aligned=(gate?match98(p,i)&&j===0:j===i)?'yes':'no')
 redraw=true
}
function controls97(n=0){
 const c=s.contact,p=c.exposure97
 if(!c.row){
  if(c.focus==='wax97'&&p.cycle>=0)label('copy',trace97(p,c.focus)+'\n\n'+listen97())
  return
 }
 if(c.focus==='wax97'&&!c.row.dial){
  const x=s.bus.launch
  label('copy',c.row.text+'\n\n'+signal97(x,s.sky===0)+'   /   '+listen97())
  const first=$('choices').children[0]
  if(first)first.dataset.aligned=band97(x,s.sky===0)?'yes':'no'
 }else if(c.row.dial){
  const i=c.position87=(c.position87+n+3)%3
  const site=sites97.indexOf(c.focus),patch=site===6
  label('track87',taps97[patch?2:site===4?1:0][i])
  label('hold87',patch?'E · Patch':site===2?'E · Pull card':'E · Play groove')
  label('line87',cue97(p,site,i)+(site===4?'   /   '+listen97():''))
  Array.from($('choices').children).forEach((el,j)=>el.dataset.aligned=(patch?match97(p,i)&&j===0:j===i)?'yes':'no')
 }
 redraw=true
}
function controls96(n=0){
 const c=s.contact,p=c.exposure96,i=c.position87=(c.position87+n+3)%3
 const site=sites96.indexOf(c.focus),view=site===6,ok=!view||match96(p,i)
 label('track87',taps96[view?2:site===4?1:0][i])
 label('hold87',view?'E · Lift strand':site===2?'E · Take ticket':'E · Run machine')
 label('line87',cue96(p,site,i))
 put('weave96',view)
 if(view){
  const order=order96(p)
  for(let j=0;j<3;j++){
   const strand=$('strand96'+j)
   strand.dataset.picked=order.indexOf(j)<p.unpicked?'yes':'no'
   strand.dataset.active=j===i?'yes':'no'
   strand.dataset.loose=order[p.unpicked]===j?'yes':'no'
   strand.dataset.color=['amber','blue','ivory'][j]
   strand.style.zIndex=String(4-order.indexOf(j))
  }
 }
 Array.from($('choices').children).forEach((el,j)=>el.dataset.aligned=ok&&j===(view?0:i)?'yes':'no')
 redraw=true
}
function controls95(n=0){
 const c=s.contact,p=c.exposure95,site=sites95.indexOf(c.focus),glass=site===5
 const i=c.position87=(c.position87+n+3)%3,aligned=!glass||match95(p,i)
 label('track87',taps95[glass?2:site===3?1:0][i])
 label('line87',cue95(p,site,i))
 label('hold87',glass?'E · Trace handrail':site===1?'E · Pack meal':'E · Press key')
 put('plan95',glass)
 if(glass){
  $('pin95').style.left=(50+(i-1)*17)+'%'
  $('rail95').style.left=(50+(target95(p)-1)*17)+'%'
  $('plan95').dataset.fit=aligned?'yes':'no'
 }
 Array.from($('choices').children).forEach((el,j)=>el.dataset.aligned=aligned&&j===(glass?0:i)?'yes':'no')
 redraw=true
}
function controls94(n=0){
 const c=s.contact,b=s.bus
 if(!c?.island94||!c.groove87||!b)return
 const p=c.exposure94,site=sites94.indexOf(c.focus),i=c.position87=(c.position87+n+3)%3,link=site===7
 const bell=site===4&&i===1,heard=inRange94(b.reed,s.sky===0)
 const good=link?match94(p,i):!bell||heard
 label('track87',taps94[link?2:site===4?1:0][i])
 label('line87',link?(p.slot+1)+' cuts + '+(p.cycle+1)+' beats   /   '+(good?'Contact made. E sends.':'Turn past three to one. 2 keeps it local.'):
  bell?heard?'BELL   /   Two beats. E to record.':(s.sky===0?'Rain   /   696–714 m':'Clear   /   681–729 m')+'   ·   '+Math.round(b.reed)+' m   /   '+(b.reedMoving()?'Wait for the bell':'F to start crossing'):cue94(site,i))
 if(site===4)label('line87',$('line87').textContent+'   /   '+listen94())
 label('hold87',link?'E · Send count':site===4?'E · Catch sound':'E · Take impression')
 Array.from($('choices').children).forEach((el,j)=>el.dataset.aligned=good&&j===(link?0:i)?'yes':'no')
 redraw=true
}
function scrub87(n){
 if(!s.contact?.groove87||panel.hidden||hud.hidden)return
 if(s.contact.rill98)return controls98(n)
 if(s.contact.spindle97)return controls97(n)
 if(s.contact.meridian96)return controls96(n)
 if(s.contact.lane95)return controls95(n)
 if(s.contact.island94)return controls94(n)
 if(s.contact.works93&&s.contact.focus!=='pane93')return machine93(n)
 const k=(s.contact.position87+n+3)%3
 s.contact.position87=k
 const post=s.contact.mail88,bath=s.contact.bath89,tram=s.contact.tram90,market=s.contact.market91,radio=s.contact.radio92,works=s.contact.works93
 label('track87',(works?windows93:radio?windows92:market?windows91:tram?windows90:bath?windows89:post?windows88:windows87)[k]);label('line87',(works?cue93:radio?cue92:market?cue91:tram?cue90:bath?cue89:post?cue88:cue87)(k))
 if(radio)radioStatus92()
 label('hold87',works?'E · Expose pane':radio?'E · Record band':market?'E · Press the wax':tram?'E · Enlarge this frame':bath?'E · Run the press':post?'E · Lift this mark':'E · Pull this cord')
 Array.from($('choices').children).forEach((el,i)=>el.dataset.aligned=i===k?'yes':'no')
 redraw=true
}
$('prev87').onclick=()=>scrub87(-1)
$('next87').onclick=()=>scrub87(1)
$('hold87').onclick=()=>{
 if(s.contact?.groove87&&!panel.hidden&&!hud.hidden)menuChoices[['span93','block94','glass95','cloth96','wire97','lane98'].includes(s.contact.focus)?0:s.contact.position87]?.[1]()
}
const ambient87=[
 'There is a pocket for every driver’s cap. One still has a pair of spectacles in it.',
 'One handle is polished bright. The other smells of hot brass.',
 'The bell cord has been mended with the ribbon from a birthday cake.',
 'A tray of buns is cooling. Someone has cut the corner off the smallest one.',
 'The latch has been painted shut. An upstairs window is open a crack.',
 'The telephone has a second receiver on a cord long enough to reach a child.'
]
const ambient88=[
 'A pair of bright yellow gloves has been filled with hot water.',
 'Salt sticks to the edge of the glass. You can smell the old oil through it.',
 'A shopping list is tucked behind the earpiece. The last item is a pencil.',
 'Under the keys there are three shallow pools of different colours.',
 'A left-handed pair of scissors hangs from the counter on a chain.',
 'The door of the parcel chute opens in both directions.'
]
const ambient89=[
 'Salt has gathered under the mouthpiece. You can hear a tram pulling away.',
 'Someone has folded a white towel into a swan. Its neck droops as the door opens.',
 'A strip of green wool is caught under the latch of locker fourteen.',
 'The press is just warm enough to keep a cup of tea from cooling.',
 'The second boiler has a name painted on it. You can only read the last three letters.',
 'A brass bell rings once for every towel returned. The spring is wound down.'
]
const ambient90=['A folded timetable. Inside is the price of a second ticket.','A roll of blue paper turns on a spindle.','Seat twelve faces the baths.','A tin bird with a tail made of paper.','A reel waits on the bench.','A ring of dust on the ticket counter.','The screen is still dark.']
const ambient91=['Two brass rollers. Today’s first ticket.','The scale pan is stippled with rust.','A row of numbers written on waxed paper.','A strip of leather and a tin of yellow polish.','A lever at rest.','A pair of gloves on an old wooden peg.','A green curtain behind the glass.','The bell has a salt stain running down its side.']
function monitor92(){
 const contact=s.contact
 if(contact?.focus!=='band92'||!s.bus||panel.hidden||document.hidden){onDeck92.stop();return ''}
 const tuned=contact.groove87,band=tuned?contact.position87:case92().slot
 if(band<0){onDeck92.stop();return ''}
 const cue=tuned&&band===1&&!relay92(s.bus.ferry)?3:band
 const playing=onDeck92.play(cue,audible92)
 return !audible92?(tuned?'M · Listen':'M · Replay recording'):playing?'M · Mute receiver':'Receiver audio unavailable'
}
function radioStatus92(){
 const b=s.bus,contact=s.contact
 if(!b||contact?.focus!=='band92'||!contact.groove87)return
 const signal=relay92(b.ferry)
 const hint=signal?'KITCHEN LIVE   /   E to record selected band':b.ferryMoving()?'Out of range   /   '+Math.ceil(Math.max(462-b.ferry,b.ferry-500))+' m beyond relay':'F to sail   /   Kitchen offline at the pier'
 const controls=monitor92()
 label('copy',contact.row.text+'\n\n'+hint+'   /   '+controls)
}
function enter87(site){
 if(s.bus?.escort98&&site===(s.bus.escort98.from?'rosa98':'lane98')){
  s.bus.guide(roads88.indexOf(site));return
 }
 if(site!=='wax97')waxDeck97.stop()
 if(site!=='ear94')pipe94.stop()
 if(site!=='band92')onDeck92.stop()
 const postal=sites88.includes(site),bath=sites89.includes(site),tram=sites90.includes(site),market=sites91.includes(site),radio=sites92.includes(site),works=sites93.includes(site),island=sites94.includes(site),lane=sites95.includes(site),tower=sites96.includes(site),pier=sites97.includes(site),rill=sites98.includes(site)
 const p=rill?case98():pier?case97():tower?case96():lane?case95():island?case94():works?case93():radio?case92():market?case91():tram?case90():bath?case89():postal?case88():case87()
 if(!site||near87()!==site)return close()
 const row=p.rows.find(r=>r.place===site)
 const choices=row?row.choices.map(([id,caption])=>[caption,()=>{
  if(!s.contact?.hill87||s.contact.row!==row||near87()!==site)return close()
  if(rill&&!accept98(p,site,id,s.contact.position87)){controls98();return}
  if(pier&&!accept97(p,site,id,s.bus.launch,s.sky===0,s.contact.position87)){controls97();return}
  if(site==='cloth96'&&!match96(p,s.contact.position87)){controls96();return}
  if(site==='glass95'&&!match95(p,s.contact.position87)){controls95();return}
  if(island&&!accept94(p,site,id,s.bus.reed,s.sky===0,s.contact.position87)){
   if(site==='ear94')s.contact.position87=1
   controls94();return
  }
  if(works&&!accept93(p,site,id,s.drum93||0,s.contact.position87)){machine93(0,true);return}
  if(radio&&!tune92(id,s.bus.ferry)){radioStatus92();redraw=true;return}
  if(market&&!rainChoice91(site,id,s.sky===0)){
   label('copy',row.text+'\n\nThe gutter is dry. Z changes weather. You can also take a different reading.')
   redraw=true;return
  }
  const path=[...(rill?blueLog:pier?callLog:tower?answerLog:lane?placeLog:island?reedLog:works?bedLog:radio?keyLog:market?soleLog:tram?reelLog:bath?towelLog:postal?signatureLog:windowLog),id]
  const after=rill?blue98(case97(),path):pier?call97(case96(),path):tower?answer96(case95(),path):lane?place95(case94(),path):island?reed94(case93(),path):works?bed93(case92(),path):radio?key92(case91(),path):market?sole91(case90(),path):tram?reel90(case89(),path):bath?towel89(case88(),path):postal?signature88(case87(),path):window87(case86(),path)
  if(!after)return close()
  if(rill)blueLog=path
  else if(pier)callLog=path
  else if(tower)answerLog=path
  else if(lane)placeLog=path
  else if(island)reedLog=path
  else if(works)bedLog=path
  else if(radio)keyLog=path
  else if(market)soleLog=path
  else if(tram)reelLog=path
  else if(bath)towelLog=path
  else if(postal)signatureLog=path
  else windowLog=path
  if(tower||lane)s.bus.setWestShut(closed96(case96()))
  save()
  if(after.rows.some(r=>r.place===site)||after.done)enter87(site)
  else{close();note('G   '+after.label)}
 }]):[['Step away',close],['Walk to '+addresses[next87()][0],()=>go87(next87())],['Case notes',()=>{close();journal()}]]
 if(p.rows.length===2){
  const other=p.rows.find(r=>r.place!==site).place
  choices.push(['Leave this untouched. Try '+addresses[other][0],()=>go87(other)])
 }
 s.bus.cancel();s.chase87=false;s.after87=null
 s.walk.a=['punch87','cord87','diver88','tide88','call88','chute88','steps89','punch90','seat90','milo92','band92','leon94','ear94','kit97','wax97'].includes(site)?Math.PI/2:-Math.PI/2
 s.contact={hill87:true,rill98:rill,exposure98:rill?p:null,spindle97:pier,exposure97:pier?p:null,meridian96:tower,exposure96:tower?p:null,lane95:lane,exposure95:lane?p:null,island94:island,exposure94:island?p:null,works93:works,exposure93:works?p:null,radio92:radio,market91:market,tram90:tram,bath89:bath,mail88:postal,focus:site,x:addresses[site][1],l:0,row,groove87:!!row?.dial||!!row&&(site==='drum93'||site==='span93'),position87:rill?1:pier?1:tower?1:lane?1:island?(site==='block94'?0:1):site==='span93'?0:p.slot<0?1:p.slot,prop:true,talking:false}
 const evidence=nameLog.length&&!marginLog.length?null:margin98(case98(),marginLog,site,s.sky===0)
 const calling=(rill||pier)&&!row?call99(site):null
 const follow=evidence?.active&&(rill||pier||(lane||tower)&&evidence.step>=25)&&!row
 if(follow&&evidence.actions.length){
  const who=s.contact
  choices.unshift(...evidence.actions.map(([id,caption])=>[caption,()=>{
   if(s.contact!==who||near87()!==site||marginLog.length!==evidence.step)return
   if(!margin98(case98(),marginLog,site,s.sky===0)?.actions.some(a=>a[0]===id))return enter87(site)
   const path=[...marginLog,id]
   const next=margin98(case98(),path,site)
   if(!next)return
   marginLog=path
   if(path.length>=15&&path.length<=17)s.bus?.startEscort98(path.length)
   save();close();note('G   '+next.hint)
  }]))
 }
 if(calling?.actions?.length){
  const who=s.contact,lines=calling.actions.map(([id,caption])=>[caption,()=>{
   if(s.contact!==who||near87()!==site||(calling.final?finalLog:nameLog).length!==calling.step)return
   const path=[...(calling.final?finalLog:nameLog),id]
   const next=calling.final?present100(case98(),marginLog,nameLog,path,site):name99(case98(),marginLog,path,site)
   if(!next)return
   if(calling.final)finalLog=path
   else nameLog=path
   save()
   if(next.target===site)enter87(site)
   else{close();note('G   '+next.hint)}
  }])
  // The guide already leads here, so leave out the walk.
  const walkOn=choices.findIndex(c=>c[0]==='Walk to '+addresses[site][0])
  if(walkOn>=0)choices.splice(walkOn,1)
  // An untouched errand at the same door keeps its original place on the menu.
  if(follow&&evidence.actions.length)choices.splice(evidence.actions.length,0,...lines)
  else choices.unshift(...lines)
 }
 if(follow&&site==='case98'&&evidence.step>=14)choices.push(['P   Compare the notices',()=>docket98()])
 if(follow&&site==='clock97'&&evidence.step>=19)choices.push(['P   Inspect the stub under the clock',()=>register98(marginLog[19]==='departure'?1:0)])
 if(follow&&site==='kit97'&&evidence.step>=11)choices.push(['P   Read the slip above the throttle',wageSlip98])
 const echo98=pier?visit98(case98(),site):null
 const echo97=tower?visit97(case97(),site):null
 const later96=lane?case96():null,echo96=visit96(later96,site)
 const later95=island?case95():null,echo95=visit95(later95,site)
 const later94=works?case94():null,echo94=visit94(later94,site)
 const later93=radio?case93():null,echo93=visit93(later93,site)
 const later92=market?case92():null,echo92=visit92(later92,site)
 const later91=tram?case91():null
 const echo91=visit91(later91,site)
 const delivered=!island&&!works&&!radio&&!market&&!tram&&!postal&&!bath&&case88().trust!==undefined
 const later90=bath?case90():null
 const echo90=visit90(later90,site)
 const washAtPost=postal?case89():null
 const echo89=afterWash89(washAtPost,site)
 const letterHome=delivered?home88(case88(),site):''
 put('plan95',false);put('weave96',false)
 open('window',(calling?.note&&(calling.step||calling.final||marginLog.length)?calling.title:rill?title98:pier?title97:tower?title96:lane?title95:island?title94:works?title93:radio?title92:market?title91:tram?title90:bath?title89:postal?title88:title87)+'   /   '+((calling?.decision||calling?.final&&!calling.step)&&calling.note?calling.label:calling?.step&&calling.note?calling.tag:p.done?p.label:addresses[site][0]),row?.actor||addresses[site][0],row?.text?row.text+(site==='scale91'?(s.sky===0?'\n\nRain is falling into the pan.':'\n\nThe gutter is dry. Z changes weather.'):''):(rill?trace98(p,site)||ambient98[sites98.indexOf(site)]:pier?echo98||trace97(p,site)||ambient97[sites97.indexOf(site)]:tower?echo97||trace96(p,site)||ambient96[sites96.indexOf(site)]:lane?(echo96||trace95(p,site)||ambient95[sites95.indexOf(site)]):island?(trace94(later95?.west===undefined?p:{...p,promise:null},site)||ambient94[sites94.indexOf(site)])+(echo95?'\n\n'+echo95:''):works?(trace93(later94.stub===undefined?p:{...p,promise:null},site)||ambient93[sites93.indexOf(site)])+(echo94?'\n\n'+echo94:''):radio?(trace92(later93.west===undefined?p:{...p,promise:null},site)||ambient92[sites92.indexOf(site)])+(echo93?'\n\n'+echo93:''):market?(trace91(later92.studio===undefined?p:{...p,promise:null},site)||ambient91[sites91.indexOf(site)])+(echo92?'\n\n'+echo92:''):tram?(trace90(later91.work===undefined?p:{...p,promise:null},site)||ambient90[sites90.indexOf(site)])+(echo91?'\n\n'+echo91:''):bath?(trace89(later90.boarded===undefined?p:{...p,promise:null},site)||ambient89[sites89.indexOf(site)])+(echo90?'\n\n'+echo90:''):postal?(trace88(washAtPost.kept!==undefined?{...p,promise:null}:p,site)||ambient88[sites88.indexOf(site)])+(echo89?'\n\n'+echo89:''):(trace87(delivered?{...p,promise:null}:p,site)||ambient87[sites87.indexOf(site)])+(letterHome?'\n\n'+letterHome:'')),choices)
 if(s.contact.groove87){put('groove87',true);scrub87(0)}
 else if(pier)controls97()
 if(follow){
  const text=evidence.note||$('copy').textContent
  label('copy',text+(!evidence.done?'\n\n'+(evidence.step<8?'In the Margin   /   ':'')+evidence.hint:''))
 }
 if(calling?.note){
  const text=calling.step||calling.final||marginLog.length?calling.note:$('copy').textContent+'\n\n'+title99+'   /   '+calling.note
  label('copy',text+(calling.step&&!calling.done&&!calling.actions.length&&calling.hint?'\n\n'+calling.hint:''))
 }
 if(site==='proof98')label('copy',$('copy').textContent+'\n\nP   View prints   /   ← →   Compare   /   Esc   Return')
 else if(site==='ear94'&&p.cycle>=0)label('copy',$('copy').textContent+'\n\n'+listen94())
 else if(site==='band92'&&p.slot>=0)label('copy',$('copy').textContent+'\n\n'+monitor92())
 redraw=true
}
function use(){if(s.bus||atRoad87())return use87();if(s.ward||atWing86())return use86();if(s.cross||atGate85())return use85();if(near84())enter84(near84());else if(near83())enter83(near83());else if(near82())post82(near82());else if(near81())harbour81(near81());else if(nearest73()&&case80().open)fitting80(nearest73());else if(near79())open79(near79());else if(near78())handleTin78(near78());else if(near77())unfold77(near77());else if(atFilm())screening(atFilm());else if(atWorks())workshop(atWorks());else if(nearest73())lookAgain(nearest73());else if(nearLift()&&!met())directory();else guide()}
function guide(){
 if(!lens||!panel.hidden||s.transit.riding||s.transfer)return
 if(s.hire){s.hire=null;note('Manual control · Space to brake');save();return}
 if(status.place==='air'&&met())return talk()
 if(s.pilot&&s.flight.assist)return cancelCourse()
 if(route.length){clear();note('Walking guide off');return}
 if(s.bus&&s.bus.target>=0){s.bus.cancel();s.after87=null;save();note('Walking guide off');return}
 if(s.ward&&s.ward.target>=0){s.ward.cancel();s.after86=null;note('Walking guide off');return}
 if(s.cross&&s.cross.target>=0){s.cross.cancel();s.after85=null;note('Walking guide off');return}
 const ws=works75(quiet74(status,quiet),work)
 const print=house76(ws,film,wheel)
 const follow=echo77(print,echo),tin=chime78(follow,fareLog),salt=undertow79(tin,toothLog)
 const fitting=needle80(salt,needleLog)
 const signal=sounding81(fitting,signalLog)
 const letter=forward82(signal,postLog)
 const visitor=visitor83(letter,visitorLog),passenger=passenger84(visitor,passengerLog),trip=manifest85(passenger,manifestLog),shift=relief86(trip,reliefLog),hill=window87(shift,windowLog),mail=signature88(hill,signatureLog),wash=towel89(mail,towelLog),cut90=reel90(wash,reelLog),shoes91=sole91(cut90,soleLog),keys92=key92(shoes91,keyLog),night93=bed93(keys92,bedLog),tide94=reed94(night93,reedLog),dawn95=place95(tide94,placeLog),morning96=answer96(dawn95,answerLog),sound97=call97(morning96,callLog),baths98=blue98(sound97,blueLog)
 if(baths98.open&&(!baths98.done||marginLog.length>0&&marginLog.length<29||nameLog.length>0&&nameLog.length<10||nameLog.length===10&&finalLog.length<10)&&!s.pilot&&!atPort(s))return go87(next87())
 if(sound97.open&&!sound97.done&&!s.pilot&&!atPort(s))return go87(next87())
 if(morning96.open&&!morning96.done&&!s.pilot&&!atPort(s))return go87(next87())
 if(dawn95.open&&!dawn95.done&&!s.pilot&&!atPort(s))return go87(next87())
 if(tide94.open&&!tide94.done&&!s.pilot&&!atPort(s))return go87(next87())
 if(night93.open&&!night93.done&&!s.pilot&&!atPort(s))return go87(next87())
 if(keys92.open&&!keys92.done&&!s.pilot&&!atPort(s))return go87(next87())
 if(shoes91.open&&!shoes91.done&&!s.pilot&&!atPort(s))return go87(next87())
 if(cut90.open&&!cut90.done&&!s.pilot&&!atPort(s))return go87(next87())
 if(wash.open&&!wash.done&&!s.pilot&&!atPort(s))return go87(next87())
 if(mail.open&&!mail.done&&!s.pilot&&!atPort(s))return go87(next87())
 if(hill.open&&!hill.done&&!s.pilot&&!atPort(s))return go87(hill.rows.some(r=>r.place===near87())?near87():hill.place)
 if(s.bus)return go87(next87())
 if(shift.open&&!shift.done&&!s.pilot&&!atPort(s))return go86(shift.rows.some(r=>r.place===near86())?near86():shift.place)
 if(s.ward)return go86(next86())
 if(trip.open&&!trip.done&&!s.pilot&&!atPort(s))return go85(trip.rows.some(r=>r.place===near85())?near85():trip.place)
 if(s.cross)return go85('shore85')
 if(trip.done&&atGate85())return go85('meter85')
 if(passenger.open&&!passenger.done&&!s.pilot&&!atPort(s))return go84(passenger.rows.some(r=>r.place===near84(passenger))?near84(passenger):passenger.place)
 if(visitor.open&&!visitor.done&&!s.pilot&&!atPort(s))return go83(visitor.rows.some(r=>r.place===near83(visitor))?near83(visitor):visitor.place)
 if(letter.open&&!letter.done&&!s.pilot&&!atPort(s))return go82(letter.place)
 if(signal.open&&!signal.done&&!s.pilot&&!atPort(s))return go81(signal.place)
 if(fitting.open&&!fitting.done&&!s.pilot&&!atPort(s))return go80(fitting.place)
 if(salt.open&&!salt.done&&!s.pilot&&!atPort(s))return near79()===salt.place?open79(salt.place):visit(salt.place)
 if(tin.open&&!tin.done&&!s.pilot&&!atPort(s))return near78(tin)===tin.place?handleTin78(tin.place):visit(tin.place)
 if(follow.open&&!follow.done&&!s.pilot&&!atPort(s))return near77(follow)===follow.place?unfold77(follow.place):visit(follow.place)
 if(print.open&&!print.done&&!s.pilot&&!atPort(s))return atFilm(print)===print.place?screening(print.place):visit(print.place)
 if(ws.open&&!ws.done&&!s.pilot&&!atPort(s))return atWorks()===ws.place?workshop(ws.place):visit(ws.place)
 if(status.sunday73&&status.done&&!quiet74(status,quiet).done)return revisit('piano72')
 if(status.done)return nearest73()?lookAgain(nearest73()):journal()
 if(met())return talk()
 const [,x,z,l=0,pad='home']=destination73(status.place,s)
 const dest=pad==='air'?(!status.first?'wind':'home'):pad
 if(s.pilot){
  if(s.flight.docked===dest&&pad!=='air')return exitFlight(true)
  return course(s.flight.docked===dest?(dest==='home'?'wind':'home'):dest)
 }
 if(s.flight.docked!==dest||pad==='air')return boardFlight(s.flight.docked===dest?(dest==='home'?'wind':'home'):dest)
 const stop=journey()
 if(stop!=null){
  if(s.walk){reachCar();return}
  if(Math.abs(s.car.v)>.38)return note('Brake to a stop or drive to the bay.')
  if(stop<0)return talk()
  s.hire=hire69(s.car,stop)
  if(s.hire){resetView(1);save();note('Following the kerb · Steer or brake to take over')}
  else note('Drive to the marked bay or R to restore the car at Gannet.')
  return
 }
 if(status.place==='reader'){
  if(s.walk)return reachCar()
  if(Math.abs(s.car.v)>.6)return note('Follow the blue strip east. Stop on the scale.')
  const remaining=x-s.car.x
  if(remaining>4&&Math.abs(s.car.z-z)<1.0&&Math.abs(s.car.a)<.1){
   parked=true;resetView(1);note('East scale assist · Steer or brake to cancel');return
  }
  return note('Use the eastbound kerb lane. Stop on the blue scale.')
 }
 if(!s.walk&&!exit())return
 if(met())return talk()
 direct(x,z,status.place==='carProp'?3.12:.64,'lead',l)
}
function roadTrip73(st){
 if(st.place==='pier73')return 2
 if(st.delivery73&&['return73','line73'].includes(st.place))return 0
 return null
}
function journey(){
 if(status.sunday73&&!status.done&&!s.walk){
  if(s.hire)return s.hire.dest
  const dest=roadTrip73(status)
  if(dest!=null&&bay69(s.car)!==dest&&hire69(s.car,dest))return dest
 }
 if(!status.coat69||status.done||status.east71)return null
 if(status.green70)return !s.walk&&Math.abs(s.car.x-97)>12?1:null
 const stop=curb69[status.place]
 if(stop!=null)return bay69(s.car)===stop?null:stop
 return driving69[status.place]??null
}
function stats(){
 const c=s.car,tr=s.transit,side=nearLift()
 const late=quiet74(status,quiet)
 const ws=works75(late,work)
 const show=house76(ws,film,wheel)
 const follow=echo77(show,echo),tin=chime78(follow,fareLog),salt=undertow79(tin,toothLog)
 const fitting=needle80(salt,needleLog)
 const signal=sounding81(fitting,signalLog)
 const letter=forward82(signal,postLog)
 const visitor=visitor83(letter,visitorLog),passenger=passenger84(visitor,passengerLog),trip=manifest85(passenger,manifestLog),shift=relief86(trip,reliefLog),hill=window87(shift,windowLog),mail=signature88(hill,signatureLog),wash=towel89(mail,towelLog),cut90=reel90(wash,reelLog),shoes91=sole91(cut90,soleLog),keys92=key92(shoes91,keyLog),night93=bed93(keys92,bedLog),tide94=reed94(night93,reedLog),dawn95=place95(tide94,placeLog),morning96=answer96(dawn95,answerLog),sound97=call97(morning96,callLog),baths98=blue98(sound97,blueLog)
 s.story={...status,quiet74:late,works75:ws,house76:show,echo77:follow,chime78:tin,undertow79:salt,needle80:fitting,sounding81:signal,forward82:letter,visitor83:visitor,passenger84:passenger,manifest85:trip,relief86:shift,window87:hill,signature88:mail,towel89:wash,reel90:cut90,sole91:shoes91,key92:keys92,bed93:night93,reed94:tide94,place95:dawn95,answer96:morning96,call97:sound97,blue98:baths98,cup98:marginLog.length>=24?(marginLog[23]==='breakfast'?1:2):0,nell98:marginLog.length<14?0:Math.min(4,marginLog.length-13),reading98:marginLog[15]==='read',stayed98:marginLog[16]==='chair',keepsake98:marginLog.length>=15?(marginLog[14]==='child'?1:2):0,filing98:marginLog.length>=14?(marginLog[13]==='trial'?3:marginLog[11]==='carbon'?1:2):0,reply98:marginLog.length>=14?(marginLog[12]==='invite'?1:2):0,stub98:marginLog.length<19?0:marginLog.length===19?1:marginLog[19]==='arrival'?2:3,wage98:baths98.done&&marginLog.length>=11?(marginLog[10]==='correct'?1:2):0,return98:baths98.done&&marginLog.length>=8?(baths98.promise==='pilot'?2:0)+(marginLog[7]==='share'?1:2):0,custody98:baths98.done&&marginLog.length>=6?marginLog[5]==='seal'?2:1:0}
 $('hud').classList.toggle('pilot',s.pilot)
 put('bearing',s.pilot)
 put('fly',!atPort(s)&&!s.pilot);put('garage',!atPort(s)&&!s.pilot)
 label('garage',atPort(s)?'Board':'Fleet')
 label('edition80',rehearsal80?'Sample   /   B then M for main case':'The Ebb Line   /   04')
 label('title98',finalLog.length?title100:nameLog.length?title99:title98)
 label('chapter',finalLog.length?title100:nameLog.length?title99:baths98.open?title98:sound97.open?title97:morning96.open?title96:dawn95.open?title95:tide94.open?title94:night93.open?title93:keys92.open?title92:shoes91.open?title91:cut90.open?title90:wash.open?title89:mail.open?title88:hill.open?title87:shift.open?title86:trip.open?title85:passenger.open?title84:visitor.open?title83:letter.open?title82:signal.open?soundingTitle81:fitting.open?fittingTitle80:salt.open?title79:tin.open?chimeTitle78:follow.open?'The Return Half':show.open?'The House Light':ws.open?'The Third Weight':status.sunday73&&status.done?'Quiet Hours':status.chapter)
 label('floors',tr.riding?'Riding':side?'Lift':'Directory')
 label('sky',weather[s.sky])
 if(s.pilot){flightStats();return}
 if(atPort(s))label('floors','Board')
 label('speed',tr.riding?'Lift → '+(cab(tr,tr.riding).target||'G'):tr.level?'Level '+tr.level:s.walk?'On foot':Math.round(Math.abs(c.v)*3.6)+' km/h')
 $('dash').style.width=s.walk?'0px':15+Math.abs(c.v)*5+'px'
 label('vehicle',s.walk?(Math.round(dist(c.x,c.z))+' m   /   '+fleet64[c.variant]):fleet64[c.variant])
 label('stat',s.walk?'WASD  Walk    /    Drag  Look    /    Shift  Run    /    N  Notes':'WASD  Drive    /    Space  Brake    /    C  View    /    U  Ultra')
 label('act',s.walk?tr.level||dist(c.x,c.z)>4.14?'F   Walk to car':'F   Get in':'F   Step out')
 label('camera',s.walk?'Turn':'Camera')
 if(atPort(s)){
  label('vehicle',pads66[s.flight.docked].name+'   /   '+Math.round(Math.hypot(s.flight.x-s.walk.x,s.flight.z-s.walk.z))+' m to aircraft')
  label('act','F   Board Petrel')
 }
 if(s.bus){
  const b=s.bus,aboard=b.onboard(),here=near87(),call=atDock90(b)
  if(b.x>1148.78){
   const cab=b.rillInside(),lift=b.rillCall(),moving=b.rillRising()
   const room=cab?'Service lift':b.z>=-1.23?'Rill Street':b.rillLevel?(b.x<1198?'Type loft':'Rill Baths · Pool'):(b.x<1188?'Night press':'Bath entrance')
   label('vehicle',room)
   label('where',roads88[b.target]?addresses[roads88[b.target]][0]:here?addresses[here][0]:baths98.label||room)
   label('speed',moving?'Lift in motion':b.rillLevel?'Upper floor':'Street level')
   label('act',here?'E   Inspect':cab?'E   Floors':lift?'E   Call lift':'L   Stops')
   label('camera','Turn');label('stat','WASD   Walk   /   G   Guide   /   R   Return')
   label('how',b.target>=0?'G   Cancel guide   /   WASD   Take over':here?'E   Inspect   /   G   Follow lead':moving?'Wait for the gate':cab?'0   Press   /   1   Pool':lift?'E   Call lift   /   Step inside':'G   Follow lead   /   N   Notes')
   return
  }
  if(b.x>960.78){
   const room=aboard?'Kite':b.x<1051?'Spindle Sound':b.z< -1.23?(b.x>1131?'Sail loft':'Floating exchange'):'East float'
   label('vehicle',room)
   label('where',roads88[b.target]?addresses[roads88[b.target]][0]:here?addresses[here][0]:sound97.label||room)
   label('speed',Math.round(b.x)+' m')
   label('act',here?'E   Inspect':call?'F   Call Kite':aboard?'F   Cross':'L   Stops')
   label('camera',aboard?'C   View':'Turn');label('stat','WASD   Walk   /   G   Guide   /   R   Return')
   label('how',b.target>=0?'G   Cancel guide   /   WASD   Take over':here?'E   Inspect   /   G   Follow lead':aboard?b.launchMoving()?'Walk the deck   /   C   View':'F   Cross   /   C   View':call?'F   Call the Kite   /   Board in the middle':'G   Follow lead   /   N   Notes')
   return
  }
  if(b.x>=883){
   const cab=b.towerInside(),callLift=b.towerCall(),stair=b.towerStair(),going=b.towerRising(),west=b.z>=-1.23&&Math.abs(b.x-895)<2
   const room=cab?'East lift':stair?'West stair':b.z>=-1.23?'Meridian Court':['Parcel hall','Alterations','Flat 2B'][b.towerLevel]
   label('vehicle',room)
   label('where',roads88[b.target]?addresses[roads88[b.target]][0]:here?addresses[here][0]:west&&b.westShut?'West locked · East entrance →':morning96.label||room)
   label('speed',cab||stair?b.y.toFixed(1)+' m':'Floor '+b.towerLevel)
   label('act',cab?'E   Floors':callLift?'E   Call lift':here?'E   Inspect':'L   Stops')
   label('camera','Turn');label('stat','WASD   Walk   /   G   Guide   /   R   Return')
   label('how',b.target>=0?'G   Cancel guide   /   WASD   Take over':(cab||callLift)&&going?'Wait for the gate':cab?'0   Street   /   1   June   /   2   Omar':callLift?'E   Call lift':here?'E   Inspect   /   G   Guide':'G   Follow lead   /   N   Notes')
   return
  }
  if(b.x>=793){
   const room=b.z< -12?'Covered walk':b.z>=-1.23?'Harbour walk':b.x<822?'First Light':b.x<850?'Ward Pianos':'Field Office'
   label('vehicle',room)
   label('where',roads88[b.target]?addresses[roads88[b.target]][0]:here?addresses[here][0]:dawn95.label||room)
   label('speed','On foot');label('act',here?'E   Inspect':'L   Stops')
   label('camera','Turn');label('stat','WASD   Walk   /   G   Guide   /   R   Return')
   label('how',b.target>=0?'G   Cancel guide   /   WASD   Take over':here?'E   Inspect   /   G   Guide':'G   Follow lead   /   N   Notes')
   return
  }
  if(b.x>=623){
   const moving=b.reedMoving(),off=b.x<705?'Turning shed':'Tidal exchange'
   label('vehicle',aboard?'Route Four':b.z< -1.23?off:b.x<705?'Kiln terminus':'Reed Island')
   label('where',roads88[b.target]?addresses[roads88[b.target]][0]:here?addresses[here][0]:aboard?moving?'Crossing the drowned road':'Boarding':tide94.decision?['Public line','Night service','Maintenance only','Second circuit'][['public','night','repair','double'].indexOf(tide94.decision)]:'Route Four')
   label('speed',aboard?Math.round(b.reed)+' m':'On foot')
   label('act',here?'E   Inspect':aboard?'F   Depart':call?'F   Call bus':'L   Stops')
   label('camera',aboard?'C   View':'Turn')
   label('stat','WASD   Walk   /   G   Guide   /   R   Return')
   label('how',b.target>=0?'G   Cancel guide   /   WASD   Take over':here?'E   Inspect   /   G   Guide':aboard?moving?'Walk to either end   /   C   View':'F   Cross the causeway':call?'F   Call Route Four':'G   Follow lead   /   N   Notes')
   return
  }
  if(b.x>=545){
   const cab=b.worksInside(),callLift=b.worksCall(),i=Math.max(cab,callLift),up=!!b.worksLevel
   const bridge=up&&b.x>575.65&&b.x<592.35,west=b.x<584,going=i>=0&&b.worksRising(i)
   label('vehicle',i>=0?i?'East lift':'West lift':bridge?'Glass bridge':b.z>=-1.23?'Kiln Walk':west?'Bellwether Glass':'Keel Washhouse')
   label('where',roads88[b.target]?addresses[roads88[b.target]][0]:here?addresses[here][0]:going?'Lift in motion':bridge?'Accounts west   /   Dormitory east':up?west?'1   Accounts':'1   Beds':west?'0   Glass floor':'0   Laundry')
   label('speed',i>=0?b.worksHeight[i].toFixed(1)+' m':'On foot')
   label('act',cab>=0?'E   Floors':callLift>=0?'E   Call lift':here?'E   Inspect':'L   Stops')
   label('camera','Turn')
   label('stat','WASD   Walk   /   G   Guide   /   R   Return')
   label('how',b.target>=0?'G   Cancel guide   /   WASD   Take over':cab>=0?going?'Wait until the doors open':'0   Street   /   1   Bridge':callLift>=0?going?'Wait at the landing':Math.abs(b.y-b.worksHeight[callLift])<.05?'Walk through the gate':'E   Call the lift':here?'E   Inspect   /   G   Guide':'G   Follow lead   /   N   Notes')
   return
  }
  if(b.x>=422){
   const underway=b.ferryMoving(),pier=b.x<481?'Mariner Pier':'Anchor House'
   label('vehicle',aboard?'The Linnet':b.z< -1.23&&b.x<481?'Mariner Radio':pier)
   label('where',roads88[b.target]?addresses[roads88[b.target]][0]:here?addresses[here][0]:aboard?(underway?relay92(b.ferry)?'Kitchen in range':'Crossing the channel':pier):call?'Ferry landing':keys92.open?keys92.label:'Harbour walk')
   label('speed',aboard?underway?Math.round(100*(b.ferry-449)/64)+'% east':'At pier':'On foot')
   label('act',aboard?underway?'In transit':'F   Depart':call?'F   Call boat':'L   Stops')
   label('camera',aboard?s.chase87?'Deck':'Exterior':'Turn')
   label('stat','WASD   Walk   /   G   Guide   /   R   Return')
   label('how',b.target>=0?'G   Cancel guide   /   WASD   Take over':here?'E   Inspect   /   G   Guide':aboard?'F   Depart   /   C   View   /   G   Guide':call?'F   Call launch   /   Walk through the gate':'G   Follow lead   /   N   Notes')
   return
  }
  if(b.x>=358){
   const cage=b.marketInside(),callLift=b.marketCall(),ramp=b.marketRamp(),going=b.marketRising()
   label('vehicle',cage||callLift?'Freight lift':ramp?'West ramp':'The Soundings')
   label('where',b.target>=9?addresses[roads88[b.target]][0]:here?addresses[here][0]:cage&&going?'Lift in motion':ramp?'Repairs below the market':b.marketLevel?'1   /   Shoe repairs':b.z< -1.23?'0   /   Fish hall':'East landing')
   label('speed',cage||ramp?(Math.round(b.y*10)/10)+' m':'On foot')
   label('act',cage?'E   Floors':callLift?'E   Call lift':here?'E   Inspect':'L   Stops')
   label('camera','Turn')
   label('stat','WASD   Walk   /   G   Guide   /   R   Return')
   label('how',b.target>=0?'G   Cancel guide   /   WASD   Take over':cage?going?'Doors open at the landing':'0   Market   /   1   Repairs':callLift?going?'Keep clear of the gate':Math.abs(b.y-b.marketHeight)<.05?'Walk inside the gate':'E   Call the freight lift':here?'E   Inspect   /   G   Guide':ramp?'Follow the ramp and turn right below':'G   Follow lead   /   N   Notes')
   return
  }
  label('vehicle',b.onTram()?'Car 12  /  '+Math.round(b.rail-264)+' m':b.x>=258?b.z< -1.23?'The Cameo':b.x>322?'Farthing Market':b.x>280?'Weather Walk':'Argent Steps':aboard?'Night bus  /  '+Math.round(b.progress*144)+' m':b.x>=212?'Argent Baths':b.x>=164?'Low Water Post':b.x>115?'Lantern Hill':b.x>19?'Basin Viaduct':'East Quay')
  if(b.x>=212&&(b.inside()||b.atLift())){
   label('vehicle','Argent Baths   /   Service lift')
   label('where',b.rising()?'Lift in motion':b.level?'1   /   Washhouse and pumps':'0   /   Changing rooms')
   label('speed',Math.round(b.height*10)/10+' m')
   label('camera','Turn')
   label('act',b.inside()?'E   Floors':'E   Call lift')
   label('stat','WASD   Walk   /   G   Guide   /   R   Return')
   label('how',b.rising()?'Keep clear of the doors':b.inside()?'0   Ground   /   1   Washhouse':b.from89===b.level?'Walk into the lift':'E   Call the lift')
   return
  }
  label('speed',b.onTram()?b.tramMoving()?Math.round(b.tramSpeed*38.57)+' km/h':'At stop':aboard?b.moving()?Math.round(b.speed*48.6)+' km/h':'At stop':'On foot')
  label('act',aboard?'F   Depart':call?b.x>=258?'F   Call tram':'F   Call bus':'L   Stops')
  label('camera',aboard?s.chase87?'Cabin':'Exterior':'Turn')
  label('where',b.target>=9?addresses[roads88[b.target]][0]:b.target>=6?['East Quay','West platform','East platform'][b.target-6]:b.target>=0?addresses[sites87[b.target]][0]:here?addresses[here][0]:b.x>=258?aboard?'Farthing Market line':call?'Tram stop':b.z< -1.23?'Ticket hall':'Seawall':aboard?'Lantern Hill line':call?'Night bus stop':b.x>=212?b.z>=-1.23?'Seawall':b.inside()?'Service lift':b.level?'Washhouse':'Changing rooms':b.x>=164?b.z<=-9?'Sorting hall':b.z< -1.23?b.x<190?'Low crossing':'East bridge':'Post walk':b.x>116?'North Row':b.x>21?'Basin Viaduct':'Night depot')
  label('stat','WASD   Walk   /   C   View   /   L   Stops   /   R   Return')
  label('how',b.target>=0?'G   Stop guide   /   WASD   Walk':here?'E   Inspect   /   G   Guide':aboard?inMotion90(b)?'C   Exterior   /   WASD   Walk':'F   Depart   /   C   View':call?'F   Call   /   Walk through the doors':b.x>=212?'G   Follow lead   /   E   Inspect':b.wet&&b.x>=164?'High water   /   Use the covered east bridge':b.wet&&b.x>20&&b.x<119?'Flooded lane   /   Keep to the covered side':'G   Follow lead   /   L   Stops')
  return
 }
 if(s.ward){
  const b=s.ward,i=b.level,here=near86(),inside=b.inside(),near=atLift86()
  label('vehicle','East Quay Hospital   /   '+levels86[i])
  label('speed',inside&&b.moving()?b.y.toFixed(1)+' m':'Floor '+i)
  label('act',inside?'F   Floors':near?'F   Call lift':'F   Directory')
  label('where',b.target===6?'To East Quay':b.target>=0?addresses[sites86[b.target]][0]:here?addresses[here][0]:inside?'Service lift':levels86[i])
  label('stat','WASD   Walk    L   Directory    N   Notes    R   Exit')
  label('how',b.target>=0?'G   Stop guide   /   WASD   Walk':inside?b.moving()?'Lift moving':'0   Admissions   /   1   Ward Six   /   2   Night Service':near?'E   Call lift   /   G   Guide':here?'E   Inspect   /   G   Guide':i===2&&!b.access?'Laundry locked   /   G   Follow lead':'Lift at the rear   /   L   Directory')
  return
 }
 if(s.cross){
  const b=s.cross,here=near85(),aboard=b.onboard()
  label('vehicle',aboard?'Cab 119   /   '+Math.round(b.progress*22)+' m':'East Tide Night School')
  label('speed',b.moving()?Math.round(b.speed*13.5)+' km/h':aboard?'Moored':'On foot')
  label('act',aboard?'F   Sail':'F   Return')
  label('camera',aboard?s.chase85?'Cabin':'Exterior':'Turn')
  label('where',b.target>=0?'Walking to '+addresses[sites85[b.target]][0]:here?addresses[here][0]:aboard?'Cab 119 · '+(b.moving()?'Crossing':b.atSchool()?'East Tide':'East Quay'):'East Tide · Classroom')
  label('stat','WASD   Walk    C   View    L   Stops    R   Return to quay')
  label('how',!trip.open?'F   Sail   /   C   Change view   /   R   Return to city':b.target>=0?'G   Stop guide   /   WASD   Take over':here?'E   Inspect   /   G   Follow lead':b.moving()?'C   Exterior view   /   WASD   Walk   /   G   Guide':'G   Follow lead   /   L   Stops')
  return
 }
 if(atRoad87()){
  label('where','East Quay · Night depot');label('how','E   Enter depot   /   G   Follow lead')
  label('act','F   Enter');return
 }
 if(atWing86()){
  label('where','East Quay · Hospital');label('how',shift.open?'E   Enter    /    G   Guide':'E   Enter Admissions')
  label('act','F   Enter');return
 }
 if(atGate85()){
  label('where','East Quay · Cab 119')
  label('how',shift.open&&!shift.done?'G   East Quay Hospital    /    F   Board':trip.decision?'E   Return receipt    /    F   Board':'E   Board    /    G   Guide')
  label('act','F   Board');return
 }
 if(route.length&&heading.goal!=='lead'){
  label('where',addresses[heading.goal?.replace(/^pattern\//,'')]?.[0]||'Following route');label('how','G   Stop walking');return
 }
 if(baths98.open&&!baths98.done&&!atPort(s)){label('where',baths98.label);label('how','G   Rill Baths   /   N   Notes');return}
 if(sound97.open&&!sound97.done&&!atPort(s)){label('where',sound97.label);label('how','G   Spindle Sound   /   N   Notes');return}
 if(morning96.open&&!morning96.done&&!atPort(s)){label('where',morning96.label);label('how','G   Meridian Court   /   N   Notes');return}
 if(dawn95.open&&!dawn95.done&&!atPort(s)){label('where',dawn95.label);label('how','G   First Light   /   N   Notes');return}
 if(tide94.open&&!tide94.done&&!atPort(s)){
  label('where',tide94.label);label('how','G   Route Four   /   N   Notes');return
 }
 if(night93.open&&!night93.done&&!atPort(s)){
  label('where',night93.label);label('how','G   Kiln Walk   /   N   Notes');return
 }
 if(keys92.open&&!keys92.done&&!atPort(s)){
  label('where',keys92.label);label('how','G   Mariner Pier   /   N   Notes');return
 }
 if(shoes91.open&&!shoes91.done&&!atPort(s)){
  label('where',shoes91.label);label('how','G   The Soundings   /   N   Notes');return
 }
 if(cut90.open&&!cut90.done&&!atPort(s)){
  label('where',cut90.label);label('how','G   Farthing Market   /   N   Notes');return
 }
 if(wash.open&&!wash.done&&!atPort(s)){
  label('where',wash.label);label('how','G   Argent Baths   /   N   Notes');return
 }
 if(mail.open&&!mail.done&&!atPort(s)){
  label('where',mail.label);label('how','G   Low Water Post   /   N   Notes');return
 }
 if(hill.open&&!hill.done&&!atPort(s)){
  label('where',hill.label);label('how','G   Lantern Hill line   /   N   Notes');return
 }
 if(shift.open&&!shift.done&&!atPort(s)){
  label('where',shift.label);label('how','G   East Quay Hospital   /   N   Notes');return
 }
 if(trip.open&&!trip.done&&!atPort(s)&&!near84(passenger)){
  label('where',trip.label);label('how','G   Follow the crossing   /   N   Notes');return
 }
 if(passenger.open&&!atPort(s)){
  const at=near84(passenger)
  if(at||!passenger.done&&!near83(visitor)){
   label('where',at?addresses[at][0]:passenger.label)
   label('how',at?'E   Inspect   /   G   Follow lead':passenger.rows.length===2?'Choose the mirror or the machine   /   G   Guide':'G   Follow the coat   /   N   Notes')
   return
  }
 }
 if(visitor.open&&!atPort(s)){
  const at=near83(visitor)
  if(at||!visitor.done){
   label('where',at?addresses[at][0]:visitor.label)
   label('how',at?'E   Inspect   /   G   Follow lead':visitor.rows.length===2?'Choose the alarm or the kitchen window   /   G   Guide':'G   Follow the visit   /   N   Notes')
   return
  }
 }
 if(letter.open&&!atPort(s)){
  const at=near82(letter)
  if(at||!letter.done){
   label('where',at?addresses[at][0]:letter.label)
   label('how',at?'E   Inspect   /   G   Follow lead':near81(signal)?'E   Earlier line   /   G   Night Mail':'G   Follow the letter   /   L   Lift')
   return
  }
 }
 if(signal.open&&!atPort(s)){
  const at=near81(signal)
  if(at||!signal.done){
   label('where',at?addresses[at][0]:signal.label)
   label('how',at?(!signal.done&&signal.place!==at?'E   Inspect   /   G   Follow the lead':'E   Open line'):'G   Follow the sounding line')
   return
  }
 }
 if(fitting.open&&!atPort(s)){
  const at=nearest73()
  if(at||!fitting.done){
   label('where',at?addresses[at][0]:fitting.label)
   label('how',at?'E   Open pattern   /   G   Follow lead':near79()?'E   Salt Steps   /   G   Private line':'G   Follow the fitting')
   return
  }
 }
 const station=near79()
 if(station){
  label('where',addresses[station][0]);label('how',salt.open&&!salt.done&&salt.place!==station?'E   Inspect   /   G   Next lead':'E   Inspect');return
 }
 const atTin=near78(tin)
 if(salt.open&&!salt.done){
  label('where',salt.label);label('how',atTin||near77(follow)?'E   Earlier records   /   G   Salt Steps':'G   Follow the line');return
 }
 if(atTin||tin.open&&!tin.done&&!near77(follow)){
  label('where',atTin?addresses[atTin][0]:tin.label)
  label('how',atTin&&atTin===tin.place&&!tin.done?'E   Answer':atTin?'E   Inspect tin'+(tin.done?'':'   /   G   Next lead'):'G   Follow the service bell')
  return
 }
 const local=near77(follow)
 if(local||follow.open&&!follow.done){
  label('where',local?addresses[local][0]:addresses[follow.place][0])
  label('how',tin.open&&!tin.done?'E   Inspect ticket   /   G   Follow service bell':local&&local===follow.place&&!follow.done?'E   Talk':local?'E   Inspect ticket'+(follow.done?'':'   /   G   Next lead'):'G   Follow the ticket')
  return
 }
 const spot=atFilm(show)
 if(spot||show.open&&!show.done){
  label('where',spot?addresses[spot][0]:show.label)
  label('how',spot&&spot===show.place&&!show.done?'E   Investigate':spot?'E   Inspect'+(show.open&&!show.done?'   /   G   Next lead':''):'G   Follow the print')
  return
 }
 const here75=atWorks()
 if(here75||ws.open&&!ws.done){
  label('where',here75?addresses[here75][0]:ws.label)
  label('how',here75&&here75===ws.place&&!ws.done?'E   Investigate':here75?'E   Inspect'+(ws.open&&!ws.done?'   /   G   Next lead':''):'G   Walk to West Pier')
  return
 }
 if(status.done){
  const key=nearest73()
  if(status.sunday73&&!late.done){
   label('where','Salt Terrace   /   S3')
   label('how',key==='piano72'?late.open?'E   Return to the line':'E   Inspect the upright':'G   Follow the call')
   return
  }
  label('where',key?addresses[key][0]:status.result?.later?'Call on hold':'Case filed')
  label('how',key?'E   Inspect again':'N   View notes')
  return
 }
 const stop=journey()
 if(status.green70&&stop===1)label('stat','G   East Steps    /    Space   Brake    /    F   Step out')
 if(stop!=null&&s.flight.docked==='home'){
  const [,a,b]=bays69[stop]||['Car',c.x,c.z]
  const d=Math.hypot(a-c.x,b-c.z)
  const target=stop<0?'Take the wheel':bays69[stop][0]+'  ·  '+Math.round(d)+' m'
  const prompt=s.walk?route.length?'G   Stop walking':'F   Return to the car':s.hire?s.hire.waiting?'Yielding to traffic':'G   Manual control':met()?'E   Answer':stop<0?'Brake to take the call':Math.abs(c.v)>.38?'Space   Brake in the bay':'G   Drive assist'
  label('where',target);label('how',prompt)
  label('vehicle',s.hire?'Auto   /   '+fleet64[c.variant]:s.walk?Math.round(dist(c.x,c.z))+' m   /   '+fleet64[c.variant]:fleet64[c.variant])
  return
 }
 const [name,x,z,l=0,pad='home']=destination73(status.place,s)
 const remote=pad!==s.flight.docked,range=remote?Math.hypot((s.walk?.x??c.x)-x,(s.walk?.z??c.z)-z,(pads66[pad]?.y??25)-s.flight.y):atPort(s)?Math.hypot(s.walk.x-x,s.walk.z-z):dist(x,z,l)
 label('where',name+(pad==='air'?'':('  ·  '+Math.round(range)+' m')))
 label('how',route.length?'G   Stop walking':met()?'E   Investigate':remote?'G   Fly to lead':status.place==='reader'?s.walk?'F   Return to car':parked?'Brake to cancel':'G   East scale':'G   Walk to lead')
}
const actions={fly:()=>flightMenu(),floors:directory,garage,camera:cycle,sky:changeSky,ride:board,menu,act:()=>atWorksLift93(s.bus)?lift93():s.bus&&(s.bus.marketInside()||s.bus.marketCall())?lift91():s.bus&&(s.bus.inside()||s.bus.atLift())?lift89():s.bus&&!s.bus.onboard()&&!atDock90(s.bus)?busMenu87():exit(),mission:()=>s.bus?s.bus.target>=0?guide():near87()?use87():guide():atRoad87()?use87():s.story?.bed93?.open&&!s.story.bed93.done?guide():s.story?.key92?.open&&!s.story.key92.done?guide():s.story?.sole91?.open&&!s.story.sole91.done?guide():s.story?.reel90?.open&&!s.story.reel90.done?guide():s.story?.towel89?.open&&!s.story.towel89.done?guide():s.story?.signature88?.open&&!s.story.signature88.done?guide():s.story?.window87?.open&&!s.story.window87.done?guide():s.ward?s.ward.target>=0?guide():near86()||atLift86()?use86():guide():atWing86()?use86():s.story?.relief86?.open&&!s.story.relief86.done?guide():s.cross?.target>=0?guide():s.cross?near85()?use():guide():atGate85()?use():s.story?.manifest85?.open&&!s.story.manifest85.done?guide():!route.length&&near84()?use():s.story?.passenger84?.open&&!s.story.passenger84.done?guide():!route.length&&near83()?use():s.story?.visitor83?.open&&!s.story.visitor83.done?guide():!route.length&&near82()?use():s.story?.forward82?.open&&!s.story.forward82.done?guide():!route.length&&near81()?use():s.story?.sounding81?.open&&!s.story.sounding81.done?guide():!route.length&&s.story?.needle80?.open&&nearest73()?use():s.story?.needle80?.open&&!s.story.needle80.done?guide():!route.length&&near79()?use():case79().open&&!case79().done?guide():!route.length&&near78()?use():fare78().open&&!fare78().done?guide():!route.length&&near77()?use():return77().open&&!return77().done?guide():!route.length&&atFilm()&&(!show76().open||show76().done||show76().place===atFilm())?use():!route.length&&atWorks()&&!(show76().open&&!show76().done)&&(!s.story?.works75?.open||s.story.works75.done)?use():guide(),close}
for(const [id,fn] of Object.entries(actions))bind(id,()=>{
 if(s.transfer)return
 if(!lens&&id!=='ride'&&id!=='menu'&&id!=='close')return
 if(!panel.hidden&&id!=='close'&&id!=='menu')return
 parked=false;fn();$(id).blur();stats()
})
const keyMap={p:()=>flightMenu(),b:restart,f:exit,v:garage,c:cycle,z:changeSky,n:journal,g:guide,r:recover,m:toggleAudio,u:quality,e:use,l:directory,x:()=>resetView(1)}
window.addEventListener('keydown',e=>{
 if(s.transfer||!lens||port||e.ctrlKey||e.metaKey||e.altKey)return
 const k=e.key.toLowerCase()
 if(e.target?.closest?.('#ticket73')&&['arrowleft','arrowright','arrowup','arrowdown','home','end',' '].includes(k))return
 if(e.target?.closest?.('#deck71')&&['arrowleft','arrowright','arrowup','arrowdown','home','end','enter',' '].includes(k))return
 if((k==='enter'||k===' ')&&e.target?.dataset?.voice)return
 if(k===' '||k.startsWith('arrow'))e.preventDefault()
 if(!panel.hidden&&s.contact?.focus==='case98'&&marginLog.length>=14){
  const page=s.contact.filing98
  if(k==='p'||page>=0&&['escape','arrowleft','arrowright'].includes(k)){
   if(!e.repeat){put('hud',true);docket98(page===undefined?0:k==='p'||k==='escape'?-1:1-page)}
   return
  }
 }
 if(!panel.hidden&&s.contact?.focus==='clock97'&&marginLog.length>=19&&!s.contact.row){
  const side=s.contact.register98
  if(k==='p'||side>=0&&['escape','arrowleft','arrowright'].includes(k)){
   if(!e.repeat){put('hud',true);register98(side===undefined?(marginLog[19]==='departure'?1:0):k==='p'||k==='escape'?-1:1-side)}
   return
  }
 }
 if(!panel.hidden&&s.contact?.focus==='kit97'&&marginLog.length>=11&&(k==='p'||k==='escape'&&s.contact.wage98)){
  if(!e.repeat){put('hud',true);wageSlip98()}
  return
 }
 if(!panel.hidden&&s.contact?.focus==='proof98'){
  const c=s.contact
  if(c.proof98>=0){
   if(e.repeat)return
   if(k==='arrowleft'||k==='arrowright')c.proof98=1-c.proof98
   else if(k==='p'||k==='escape'||k==='h'){delete c.proof98;put('hud',true)}
   redraw=true;return
  }
  if(k==='p'&&!e.repeat){c.proof98=0;put('hud',false);redraw=true;return}
 }
 if(k==='escape'&&!e.repeat){if(hud.hidden)put('hud',true);else menu();return}
 if(!panel.hidden){
  if(e.repeat)return
  if(panel.dataset.kind==='east98'){
   if(k==='l')return close()
   if(k==='arrowleft'||k==='arrowright')return eastDirectory98((Number(panel.dataset.district)+(k==='arrowleft'?3:1))%4)
  }
  if(k==='h'&&['talk','review','quiet','works','film','echo','chime','salt','fitting','sounding','forward','visitor','passenger','manifest','relief','window'].includes(panel.dataset.kind)){hud.hidden=!hud.hidden;redraw=true;return}
  if(k==='m'&&panel.dataset.kind==='talk'&&status.supper68){toggleAudio();lesson.bind('talk',status,sound);desk.bind('talk',status,sound);return}
  if(hud.hidden)return
  if(panel.dataset.kind==='film'&&!$('gate76').hidden){
   if(k==='arrowleft'||k==='arrowright')return turn76(wheel+(k==='arrowright'?1:-1))
   if(k==='home'||k==='end'){e.preventDefault();return turn76(k==='home'?0:2)}
  }
  if(panel.dataset.kind==='chime'&&!$('practice78').hidden){
   if(k==='m')return $('sound78').onclick()
   if(k==='z'||k==='v')return rehearse78(k==='z'?'single':'double')
  }
  if(panel.dataset.kind==='salt'&&s.contact?.crank){
   if(k==='arrowleft'||k==='arrowright')return turn79(k==='arrowleft'?-1:1)
   if(k==='e'||k==='enter'){e.preventDefault();return menuChoices[s.contact.view]?.[1]()}
  }
  if(panel.dataset.kind==='fitting'&&s.contact?.fitting){
   if(k==='arrowleft'||k==='arrowright')return angle80(k==='arrowleft'?-1:1)
   if(k==='n')return archive80(s.contact.focus)
  }
  if(k==='m'&&menuChoices.some(([,fn])=>fn===mainCase80))return mainCase80()
  if(k==='z'&&menuChoices.some(([,fn])=>fn===continueSample80))return continueSample80()
  if(k==='['&&menuChoices.some(([,fn])=>fn===blueStart))return blueStart()
  if(k===']'&&menuChoices.some(([,fn])=>fn===callStart))return callStart()
  if(k==='e'&&menuChoices.some(([,fn])=>fn===answerStart))return answerStart()
  if(k==='n'&&menuChoices.some(([,fn])=>fn===placeStart))return placeStart()
  if(k==='b'&&!e.repeat&&menuChoices.some(([,fn])=>fn===reedStart))return reedStart()
  if(k==='g'&&menuChoices.some(([,fn])=>fn===bedStart))return bedStart()
  if(k==='h'&&menuChoices.some(([,fn])=>fn===keyStart))return keyStart()
  if(k==='r'&&menuChoices.some(([,fn])=>fn===soleStart))return soleStart()
  if(k==='c'&&menuChoices.some(([,fn])=>fn===tramStart))return tramStart()
  if(k==='o'&&menuChoices.some(([,fn])=>fn===bathStart))return bathStart()
  if(k==='u'&&menuChoices.some(([,fn])=>fn===mailStart))return mailStart()
  if(k==='l'&&menuChoices.some(([,fn])=>fn===hillStart))return hillStart()
  if(k==='s'&&menuChoices.some(([,fn])=>fn===wardStart))return wardStart()
  if(k==='t'&&menuChoices.some(([,fn])=>fn===schoolStart))return schoolStart()
  if(panel.dataset.kind==='meridianlift'&&/^[012]$/.test(k)){floor96(+k);return}
  if(panel.dataset.kind==='rilllift'&&/^[01]$/.test(k)){floor98(+k);return}
  if(panel.dataset.kind==='milllift'&&/^[01]$/.test(k)){floor93(+k);return}
  if(panel.dataset.kind==='marketlift'&&/^[01]$/.test(k)){floor91(+k);return}
  if(panel.dataset.kind==='bathlift'&&/^[01]$/.test(k)){floor89(+k);return}
  if(panel.dataset.kind==='lift'&&/^[012]$/.test(k)){close();floor86(+k);return}
  if(panel.dataset.kind==='window'&&s.contact?.hill87){
   if(k==='g'&&!s.contact.row)return go87(next87())
   if(k==='z'&&s.contact.focus==='scale91'&&!e.repeat){changeSky();return enter87('scale91')}
   if(k==='m'&&s.contact.focus==='band92'&&(s.contact.groove87||case92().slot>=0)){
    audible92=!audible92
    if(s.contact.groove87)radioStatus92()
    else enter87('band92')
    return
   }
   if(k==='m'&&s.contact.focus==='wax97'){
    if(!e.repeat){audible97=!audible97;controls97()}
    return
   }
   if(k==='m'&&s.contact.focus==='ear94'){
    audible94=!audible94
    if(s.contact.row)controls94()
    else enter87('ear94')
    return
   }
   if(k==='f'&&s.contact.spindle97&&s.contact.focus==='wax97'){if(!s.bus.launchMoving())drive87();controls97();return}
   if(k==='f'&&s.contact.island94&&s.contact.focus==='ear94'){if(!s.bus.reedMoving())drive87();controls94();return}
   if(k==='f'&&s.contact.groove87&&s.contact.radio92){if(!s.bus.ferryMoving())drive87();radioStatus92();redraw=true;return}
   if(k==='f'&&s.contact.row&&s.contact.focus==='drum93'){
    s.contact.manual93=false;machine93();return
   }
   const active=s.contact.rill98?case98():s.contact.spindle97?case97():s.contact.meridian96?case96():s.contact.lane95?case95():s.contact.island94?case94():s.contact.works93?case93():s.contact.radio92?case92():s.contact.market91?case91():s.contact.tram90?case90():s.contact.bath89?case89():s.contact.mail88?case88():case87()
   if(k==='g'&&s.contact.row&&active.rows.length===2)return go87(active.rows.find(r=>r.place!==s.contact.focus).place)
   if(s.contact.groove87){
    if(k==='arrowleft'||k==='arrowright'){e.preventDefault();return scrub87(k==='arrowleft'?-1:1)}
    if(k==='e'||k==='enter'){e.preventDefault();return $('hold87').onclick()}
   }
  }
  if(panel.dataset.kind==='relief'&&s.contact?.shift86){
   if(k==='g'&&!s.contact.row){const hill=case87(),mail=case88(),bath=case89(),tram=case90(),market=case91(),radio=case92(),night=case93(),tide=case94(),lane=case95(),tower=case96(),pier=case97(),rill=case98();return rill.open&&!rill.done?go87(rill.place):pier.open&&!pier.done?go87(pier.place):tower.open&&!tower.done?go87(tower.place):lane.open&&!lane.done?go87(lane.place):tide.open&&!tide.done?go87(tide.place):night.open&&!night.done?go87(night.place):radio.open&&!radio.done?go87(radio.place):market.open&&!market.done?go87(market.place):tram.open&&!tram.done?go87(tram.place):bath.open&&!bath.done?go87(bath.place):mail.open&&!mail.done?go87(mail.place):hill.open&&!hill.done?go87(hill.place):go86(next86())}
   if(k==='g'&&s.contact.row&&case86().rows.length===2)return go86(case86().rows.find(r=>r.place!==s.contact.focus).place)
   if(s.contact.groove86){
    if(k==='arrowleft'||k==='arrowright'){e.preventDefault();return scrub86(k==='arrowleft'?-1:1)}
    if(k==='e'||k==='enter'){e.preventDefault();return $('hold86').onclick()}
   }
  }
  if(panel.dataset.kind==='manifest'&&s.contact?.roll85){
   if(k==='g'&&!s.contact.row){const shift=case86();return shift.open&&!shift.done?go86(shift.place):go85(next85())}
   if(k==='g'&&s.contact.row&&case85().rows.length===2)return go85(case85().rows.find(r=>r.place!==s.contact.focus).place)
   if(s.contact.groove85){
    if(k==='arrowleft'||k==='arrowright'){e.preventDefault();return scrub85(k==='arrowleft'?-1:1)}
    if(k==='e'||k==='enter'){e.preventDefault();return $('hold85').onclick()}
   }
  }
  if(k==='p'&&menuChoices.some(([,fn])=>fn===passengerStart))return passengerStart()
  if(panel.dataset.kind==='passenger'&&s.contact?.fare84){
   if(k==='g'&&!s.contact.row)return go84(next84())
   if(k==='g'&&case84().rows.length===2)return go84(case84().rows.find(r=>r.place!==s.contact.focus).place)
   if(s.contact.cloth84){
    if(k==='arrowleft'||k==='arrowright'){e.preventDefault();return slide84(k==='arrowleft'?-1:1)}
    if(k==='e'||k==='enter'){e.preventDefault();return $('take84').onclick()}
   }
  }
  if(k==='v'&&menuChoices.some(([,fn])=>fn===visitorStart))return visitorStart()
  if(panel.dataset.kind==='visitor'&&s.contact?.visit83){
   if(k==='g'&&!s.contact.row)return go83(next83())
   if(k==='g'&&case83().rows.length===2)return go83(case83().rows.find(r=>r.place!==s.contact.focus).place)
   if(s.contact.hand83){
    if(k==='m')return $('sound83').onclick()
    if(k==='r')return $('hear83').onclick()
    if(k==='arrowleft'||k==='arrowright'){e.preventDefault();return wind83(k==='arrowleft'?-1:1)}
    if(k==='e'||k==='enter'){e.preventDefault();return $('release83').onclick()}
   }
  }
  if(k==='a'&&menuChoices.some(([,fn])=>fn===forwardStart))return forwardStart()
  if(panel.dataset.kind==='forward'&&s.contact?.post82){
   if(k==='g'&&!s.contact.row)return go82(next82())
   if(s.contact.gate82){
    if(k==='arrowleft'||k==='arrowright'){e.preventDefault();return slide82(k==='arrowleft'?-1:1)}
    if(k==='e'||k==='enter'){e.preventDefault();return $('punch82').onclick()}
   }
  }
  if(k==='d'&&menuChoices.some(([,fn])=>fn===soundingStart))return soundingStart()
  if(panel.dataset.kind==='sounding'&&s.contact?.sound81){
   if(k==='g'&&!case81().row?.dial)return go81(next81())
   if(s.contact.dial){
    if(k==='arrowleft'||k==='arrowright')return tune81(k==='arrowleft'?-1:1)
    if(k==='e'||k==='enter'){e.preventDefault();return menuChoices[s.contact.band]?.[1]()}
    if(k==='m')return $('hear81').onclick()
    if(k==='r')return tune81(0)
   }
  }
  if(k==='f'&&menuChoices.some(([,fn])=>fn===fittingStart))return fittingStart()
  if(k==='y'&&menuChoices.some(([,fn])=>fn===toothStart))return toothStart()
  if(k==='k'&&menuChoices.some(([,fn])=>fn===fareStart))return fareStart()
  if(k==='j'&&menuChoices.some(([,fn])=>fn===returnStart))return returnStart()
  if(k==='x'&&menuChoices.some(([,fn])=>fn===filmStart))return filmStart()
  if(k==='w'&&menuChoices.some(([,fn])=>fn===worksStart))return worksStart()
  if(k==='q'&&menuChoices.some(([,fn])=>fn===quietStart))return quietStart()
  if(k==='i'&&menuChoices.some(([,fn])=>fn===halfSunday))return halfSunday()
  if(k==='0')menuChoices[9]?.[1]()
  if(+k>0)menuChoices[+k-1]?.[1]()
  if((k==='e'||k==='enter')&&menuChoices.length===1){e.preventDefault();menuChoices[0][1]()}
  return
 }
 if(s.bus?.rillInside()&&/^[01]$/.test(k)){if(!e.repeat)floor98(+k);return}
 if(s.bus?.towerInside()&&/^[012]$/.test(k)){if(!e.repeat)floor96(+k);return}
 if(s.bus&&s.bus.worksInside()>=0&&/^[01]$/.test(k)){if(!e.repeat)floor93(+k);return}
 if(s.bus?.marketInside()&&/^[01]$/.test(k)){if(!e.repeat)floor91(+k);return}
 if(s.bus?.inside()&&/^[01]$/.test(k)){if(!e.repeat)floor89(+k);return}
 if(s.ward&&/^[012]$/.test(k)&&s.ward.inside()){if(!e.repeat)floor86(+k);return}
 if(!e.repeat&&k==='h'){hud.hidden=!hud.hidden;return}
 if(s.pilot&&(k==='q'||k==='e')){held.add(k);return}
 if(!e.repeat&&keyMap[k]){if(parked&&(k==='g'||k==='e')){parked=false;return}parked=false;keyMap[k]();stats();return}
 held.add(k)
})
window.addEventListener('keyup',e=>held.delete(e.key.toLowerCase()))
window.addEventListener('blur',()=>{clear();parked=false;save()})
window.addEventListener('pagehide',()=>{lesson.stop();save()})
document.addEventListener('visibilitychange',()=>{if(document.hidden){pipe94.stop();waxDeck97.stop();onDeck92.stop();flatSound83.stop();lesson.stop();bellSound78.stop()}else if(s.contact?.focus==='wax97')controls97();else if(s.contact?.focus==='ear94')listen94();else if(s.contact?.focus==='band92')monitor92();clear();last=0;audio.pause(document.hidden||!!port||!panel.hidden&&!(status.home67&&panel.dataset.kind==='talk'))})
for(const b of document.querySelectorAll('[data-hold]')){
 const k=b.dataset.hold
 b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);held.add(k)}
 b.onpointercancel=b.onpointerup=b.onlostpointercapture=()=>held.delete(k)
}
canvas.onpointerdown=e=>{
 if(!panel.hidden&&!hud.hidden&&s.contact?.gate82){
  const box=canvas.getBoundingClientRect()
  const index=lens.pick82(2*(e.clientX-box.left)/box.width-1,1-2*(e.clientY-box.top)/box.height)
  if(index>=0)slide82(index-s.contact.slot82)
  return
 }
 if(!panel.hidden||s.transfer)return
 canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]
}
canvas.onpointermove=e=>{
 if(!drag)return
 const dx=e.clientX-drag[0],dy=e.clientY-drag[1]
 if(s.walk)s.walk.a+=dx*.006
 else s.pan+=dx*.006
 s.tilt=bound64(s.tilt-dy*.004,-.72,.75);redraw=true;drag=[e.clientX,e.clientY]
}
canvas.onpointerup=canvas.onpointercancel=()=>{drag=null}
canvas.ondblclick=()=>{if(hud.hidden)put('hud',true);else resetView()}
function update(dt){
 if(s.step87)s.step87=Math.sign(s.step87)*Math.max(0,Math.abs(s.step87)-dt*3.8)
 if(s.step85)s.step85=Math.sign(s.step85)*Math.max(0,Math.abs(s.step85)-dt*3.8)
 const down=(...keys)=>Number(keys.some(k=>held.has(k)))
 const c=s.car
 if(s.transfer||s.pilot){
  stepTransit(s.transit,dt)
  if(s.transfer)transferStep(dt)
  else updateFlight(dt,down)
  flow64(s.cars,dt,c,null,s.sky)
  return
 }
 let f=down('w','arrowup')-down('s','arrowdown'),r=down('d','arrowright')-down('a','arrowleft'),brake=down(' ')
 if(f||r||brake){route=[];parked=false;s.hire=null}
 const tr=s.transit,was=tr.riding
 stepTransit(tr,dt)
 if(was&&!tr.riding)save()
 if(s.walk){
  if(s.bus){advance87(dt,f,down);flow64(s.cars,dt,c,null,s.sky);return}
  if(s.ward){advance86(dt,f,down);flow64(s.cars,dt,c,null,s.sky);return}
  if(s.cross){advance85(dt,f,down);flow64(s.cars,dt,c,null,s.sky);return}
  if(!tr.riding&&route.length){
   const err=atPort(s)?(roof().follow(s.walk,route,dt)?'':'Try the centre aisle.'):advance(tr,s.walk,route,dt,lens.maps,[c,...s.cars])
   if(err){clear();note(err)}
   else if(!route.length){
    const goal=heading.goal
    if(goal.startsWith('bus87/')&&atRoad87())go87(goal.slice(6))
    else if(goal.startsWith('ward86/')&&atWing86())go86(goal.slice(7))
    else if(goal.startsWith('ferry85/')&&atGate85())go85(goal.slice(8))
    else if(goal==='aircraft')startTransfer(true,heading.pad)
    else if(goal==='car'&&dist(c.x,c.z)<4.14&&!tr.level){s.walk=null;resetView(1)}
    else if(goal==='lead'&&met())talk()
    else if(sites84.includes(goal)&&near84()===goal)enter84(goal)
    else if(sites83.includes(goal)&&near83()===goal)enter83(goal)
    else if(sites82.includes(goal)&&near82()===goal)post82(goal)
    else if(soundingSites81.includes(goal)&&near81()===goal)harbour81(goal)
    else if(goal.startsWith('pattern/')&&goal.slice(8)===nearest73())fitting80(goal.slice(8))
    else if(sites79.includes(goal)&&near79()===goal)open79(goal)
    else if(chimeSites78.includes(goal)&&near78()===goal)handleTin78(goal)
    else if(echoSites77.includes(goal)&&near77()===goal)unfold77(goal)
    else if(sites76.includes(goal)&&atFilm()===goal)screening(goal)
    else if(sites75.includes(goal)&&atWorks()===goal)workshop(goal)
    else if(visits73.includes(goal)&&nearest73()===goal)lookAgain(goal)
    else{
     const dir=goal==='exit'||goal==='floor'||goal.endsWith('Prop')?-1:1
     s.walk.a=goal==='spoolProp'?0:goal==='pad'?-.055:Math.sign(heading.z)*dir*Math.PI/2
     if(goal==='call')note('Lift ready · L to choose a floor')
     else if(addresses[goal])note(addresses[goal][0]+(met()?' · E to investigate':''))
    }
    save()
   }
  }else if(!tr.riding){
   s.walk.a+=dt*2.45*(down('arrowright')-down('arrowleft'))
   if(atPort(s))roof().walk(s.walk,dt,f,down('d')-down('a'),down('shift'))
   else {
    walk64(s.walk,dt,f,down('d')-down('a'),down('shift'),lens.maps(tr),tr.level?[]:[c,...s.cars])
    if(!tr.level&&Math.abs(s.walk.z-10.34)<.78&&s.walk.x>=230.91&&f*Math.cos(s.walk.a)-(down('d')-down('a'))*Math.sin(s.walk.a)>.18)join87(-1,true)
    else if(!tr.level&&Math.abs(s.walk.x-205.7)<.72&&s.walk.z>=23.56&&f*Math.sin(s.walk.a)+(down('d')-down('a'))*Math.cos(s.walk.a)>.18)join86(-1,true)
    else if(!tr.level&&Math.abs(s.walk.x-188)<.62&&s.walk.z>=23.56&&f*Math.sin(s.walk.a)+(down('d')-down('a'))*Math.cos(s.walk.a)>.18)board85(-1,true)
   }
  }
 }else{
  if(s.hire){
   const result=taxi69(s.hire,c,s.cars,s.sky,dt)
   flow64(s.cars,dt,c,null,s.sky,reservation69(s.hire))
   if(result==='blocked'||result==='arrived'){
    s.hire=null;save()
    if(result==='blocked')note('Lane blocked · Take the wheel or R to recover')
    else if(met())talk()
    else note('Parked · F to get out or G to follow the lead')
   }
   return
  }
  if(parked){
   const left=sites64.reader[1]-c.x
   if(left<.86&&c.v<.3||left<-.35){c.v=0;c.brake=1;parked=false;talk();return}
   const target=Math.min(12,Math.sqrt(Math.max(.01,16*(left-.23))))
   f=c.v<target-.04?1:0;brake=c.v>target+.12
   r=bound64((sites64.reader[2]-c.z)*.34-c.a*2.38,-.55,.55)
  }
  if((f||r||parked)&&s.view===0&&!drag)resetView(1)
  if(drive64(c,dt,f,r,brake,s.cars,s.sky)){audio.impact();parked=false;note('Impact · Reposition or press R to recover')}
 }
 flow64(s.cars,dt,c,tr.level||tr.riding||atPort(s)?null:s.walk,s.sky)
}
function loop(now){
 const ridingBus=!panel.hidden&&(liftBits93(s.bus)||s.bus?.moving()||s.bus?.launchMoving()||s.bus?.reedMoving()||s.bus?.ferryMoving()||s.bus?.tramMoving()||s.bus?.marketRising()||s.bus?.rising())&&['case','window'].includes(panel.dataset.kind)
 const movingWing=!panel.hidden&&s.ward?.moving()&&['case','relief'].includes(panel.dataset.kind)
 const readingAfloat=!panel.hidden&&s.cross?.moving()&&(panel.dataset.kind==='manifest'||panel.dataset.kind==='case')
 if(port||document.hidden||!panel.hidden&&!redraw&&!s.contact&&!readingAfloat&&!movingWing&&!ridingBus){last=now;requestAnimationFrame(loop);return}
 if(!redraw&&now-last<(s.contact?50:s.ultra?15:29)){requestAnimationFrame(loop);return}
 const dt=last?bound64((now-last)/1000,0,.16):0;last=now
 if(panel.hidden){
  const n=Math.ceil(dt*80)
  for(let i=0;i<n&&panel.hidden;i++)update(dt/n)
  audio.step(s,dt)
 }else if(ridingBus){
  s.bus.tick(dt)
  if(s.contact?.radio92)radioStatus92()
  if(s.contact?.spindle97)controls97()
  if(s.contact?.island94)controls94()
  if(!liftBits93(s.bus)&&!s.bus.launchMoving()&&!s.bus.reedMoving()&&!s.bus.ferryMoving()&&!s.bus.moving()&&!s.bus.tramMoving()&&!s.bus.marketRising()&&!s.bus.rising())save()
 }else if(movingWing){
  s.ward.tick(dt)
  if(!s.ward.moving())save()
 }else if(readingAfloat){
  s.cross.tick(dt)
  if(!s.cross.moving())save()
 }
 if(s.bus&&s.bus.x>465&&!s.contact?.manual93){
  const prev=s.drum93||0
  s.drum93=phase93(12*prev+dt)
  if(s.contact?.focus==='drum93'&&s.contact.row&&Math.floor(prev*12)!==Math.floor(s.drum93*12))machine93()
 }
 if(now-saveAt>3500){save();saveAt=now}
 if(!$('practice78').hidden){
  const taps=strikes78[s.ring78?.kind]||[]
  const elapsed=performance.now()*.001-(s.ring78?.start||0)
  for(let i=0;i<3;i++)$('lamp78'+i).classList.toggle('on',i<taps.length&&elapsed>=taps[i]&&elapsed<taps[i]+.165)
 }
 drawPlate79(now)
 paper80(now)
 meter81(now)
 stats();s.clean=hud.hidden;s.deck=desk.frame(status,s.sky);s.mouth=status.row?.voice?lesson.mouth(status.row.voice):null;redraw=false;lens.render(s,dt)
 requestAnimationFrame(loop)
}
window.addEventListener('resize',()=>redraw=true)
function boot(){
 try{
  lens=createLens98(canvas,s)
  try{const saved=restore(JSON.parse(localStorage.getItem(slot)??localStorage.getItem('ebb.market.97')??localStorage.getItem('ebb.market.96')??localStorage.getItem('ebb.market.95')??localStorage.getItem('ebb.market.94')??localStorage.getItem('ebb.market.93')??localStorage.getItem('ebb.market.92')??localStorage.getItem('ebb.market.91')??localStorage.getItem('ebb.market.90')??localStorage.getItem('ebb.market.89')??localStorage.getItem('ebb.market.88')??localStorage.getItem('ebb.market.87')??localStorage.getItem('ebb.market.86')??localStorage.getItem('ebb.market.85')??localStorage.getItem('ebb.market.84')??localStorage.getItem('ebb.market.83')??localStorage.getItem('ebb.market.82')??localStorage.getItem('ebb.market.81')??localStorage.getItem('ebb.market.80')??localStorage.getItem('ebb.market.79')??localStorage.getItem('ebb.market.78')??localStorage.getItem('ebb.market.77')??localStorage.getItem('ebb.market.76')??localStorage.getItem('ebb.market.75')??localStorage.getItem('ebb.market.74')));if(saved)resume(saved)}catch{memory=true}
  if(quick94){
   let raw
   try{raw=localStorage.getItem(sampleKey80)}catch{memory=true}
   if(raw)continueSample80()
   else if(quick98){
    blueStart()
    if(s.bus&&rehearsal80&&case98().place==='june98'){
     s.bus.x=1161;s.bus.z=-9.65
     enter87('june98')
     save()
    }
   }else if(quick97){
    callStart()
    if(s.bus&&rehearsal80&&case97().place==='june97'){
     s.bus.x=968
     enter87('june97')
     save()
    }
   }else if(quick96){
    answerStart()
    if(s.bus&&rehearsal80&&case96().place==='step96'){
     s.bus.x=890
     enter87('step96')
     save()
    }
   }else if(quick95){
    placeStart()
    if(s.bus&&rehearsal80&&case95().place==='grace95'){
     s.bus.x=802;s.bus.z=-9.65
     enter87('grace95')
     save()
    }
   }else{
    reedStart()
    if(s.bus&&rehearsal80&&case94().place==='fare94'){
     s.bus.x=625
     enter87('fare94')
     save()
    }
   }
  }
  stats();lens.render(s,0)
  $('loadscreen').classList.add('ok');requestAnimationFrame(loop)
 }catch(e){
  console.error(e);label('loader','Rain Market needs WebGL 2. Try a browser with graphics acceleration, or open Route Four.');$('loadscreen').style.zIndex=0;put('road',false)
 }
}
requestAnimationFrame(boot)
