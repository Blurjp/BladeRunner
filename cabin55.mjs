// Coach 04, Lowmere line. All the glass between the stanchions is
// translucent. This pane goes above the exterior and below the actors.
export function cabin55({seat='aisle',screen=false,turn=false,wire='open',weather=0,stage=0}={}){
 const district=['LARK BATHS','GLASS VIADUCT','CINDER BRIDGE','THE SPILLWAY','ORCHARD LOOP','BRIDGE STREET']
 const stop=Number.isInteger(stage)&&stage>=0&&stage<6?stage:0
 const sky=Number.isInteger(weather)&&weather>=0&&weather<5?weather:0
 const side=seat==='beth'?-1:seat==='graham'?1:0
 const back=seat==='vestibule',drawn=!!screen,across=!!turn
 const line=wire==='june'?2:wire==='family'?1:0
 const prefix='c55-'+(back?3:side+1)+Number(drawn)+Number(across)+line+sky+stop+'-'
 const id=k=>prefix+k,ref=k=>'url(#'+id(k)+')'
 const defs=[],art=[],add=a=>art.push(a)
 const path=(d,f,o=1)=>add('<path d="'+d+'" fill="'+f+'" opacity="'+o+'"/>')
 const stroke=(d,c,w=1,o=1)=>add('<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" opacity="'+o+'"/>')
 const box=(x,y,w,h,r,c,o=1)=>add('<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'" opacity="'+o+'"/>')
 const dot=(x,y,r,c,o=1)=>add('<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" opacity="'+o+'"/>')
 const label=(x,y,t,size,c,spacing=2)=>add('<text x="'+x+'" y="'+y+'" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" font-size="'+size+'" letter-spacing="'+spacing+'" fill="'+c+'">'+t+'</text>')
 const group=(transform,opacity=1)=>add('<g transform="'+transform+'" opacity="'+opacity+'">')
 const end=()=>add('</g>')
 function paint(k,ramp,axis='x'){
  const stops=ramp.split(' ').map((c,i,a)=>{
   const [hex,alpha]=c.split('/')
   return '<stop offset="'+(100*i/(a.length-1)).toFixed(2)+'%" stop-color="#'+hex+'" stop-opacity="'+(alpha||1)+'"/>'
  }).join('')
  const radial=axis==='r'
  const tag=radial?'radialGradient':'linearGradient'
  const dir=radial?'':axis==='y'?' x2="0%" y2="100%"':' x2="100%" y2="0%"'
  defs.push('<'+tag+' id="'+id(k)+'"'+dir+'>'+stops+'</'+tag+'>')
  return ref(k)
 }
 function pattern(k,w,h,contents){
  defs.push('<pattern id="'+id(k)+'" patternUnits="userSpaceOnUse" width="'+w+'" height="'+h+'">'+contents+'</pattern>')
  return ref(k)
 }
 function capture(k,draw){
  const n=art.length
  draw()
  defs.push('<g id="'+id(k)+'">'+art.splice(n).join('')+'</g>')
 }
 const stamp=(k,x=0,y=0)=>add('<use href="#'+id(k)+'" x="'+x+'" y="'+y+'"/>')
 const black='#060c15',rubber='#0d131a',cream='#ffefc2',gold='#ebad66'
 const cyan=['#86eaf1','#b2d7dd','#81d4eb','#c8efff','#6fcaca'][sky]
 const cabin=['#f4b375','#e2ad89','#fdc088','#ffe1ab','#ffa765'][sky]
 const steel=paint('rail','07131e 46616b 172d39 253d48 182938 101b27 728b89 112a34')
 const blue=paint('blue','10232f 2f525b 18303e 182432 0b121a','y')
 const brass=paint('brass','482b24 b07948 f4ca82 8e5a35 3a2621 876649')
 const chrome=paint('chrome','06101b 263e4b 7a9295 1f3a40 18252a 0c151d','y')
 const chair=paint('chair','0b131e 34616a 203e46 14303a 0d202b 0b141f','y')
 const leather=paint('leather','160e18 673b32 89523e 54312a 30202a 0e1321')
 const coat=paint('coat','080f16 424149 1c2836 524341 171d2a 0c1623')
 const sheen=paint('sheen','c7eeff/0 c7eeff/.16 bddaff/.04 bddaff/0')
 const halo=paint('spill','ffd898/.56 ffc575/.13 f89d4e/0','r')
 const frost=paint('frost','aae5ed/.35 73cee2/.14 74c3dd/0','r')
 const glass=paint('glass','052536/.6 195165/.09 7ab4ba/.015 527d84/.02 031528/.55','y')
 const weave=pattern('weave',6,6,'<path d="M1 0L0 1M6 1L1 6M5 6L6 5" stroke="#e9dcc0" stroke-opacity=".12"/><path d="M1 0L6 5" stroke="#03070b" stroke-opacity=".22"/>')
 const hairline=pattern('grain',9,7,'<path d="M0 2H9M0 6H9" stroke="#cadee5" stroke-width=".5" opacity=".13"/>')
 const lamps=[cyan,cream,'#fcaf71'],live=lamps[line]
 const join=800+side*31
 // Glass reflections are deliberately shallow. Leave the skyline in
 // control of the exposure, including on the two unoccupied seats.
 box(60,63,1480,603,48,glass)
 if(sky===1||sky===3)box(60,70,1480,585,40,cyan,sky===1?.074:.032)
 for(const dx of [0,1432]){
  box(46+dx,122,80,407,36,cyan,.044)
  box(52+dx,122,106,450,32,sheen,.56)
 }
 const weatherFilm=pattern('beads',191,173,
  '<path d="M34 12q-4 11 -2 19m111 45 -3 18m-68 4 -2 5m96 21 -1 6m-141 24 -1 5" fill="none" stroke="#a6e6f2" stroke-opacity=".28" stroke-width="1.7"/>'+
  '<path d="M30 31l2 3m106 60l2 2m28 32l-2 3M69 102l1 2m43 46l1 4" stroke="#ecffe9" stroke-opacity=".57" stroke-width="2"/>')
 if(sky===0){
  box(80,72,1440,580,32,weatherFilm,.56)
  stroke('M171 145Q156 182 166 209T155 292M1452 81Q1439 174 1450 223T1446 257M1307 145L1303 162Q1305 191 1294 217',cyan,1.7,.29)
 }
 for(const x of [247,1155]){
  path('M'+x+' 82h159l-270 544h-62Z',sheen,.26)
  path('M'+(x+174)+' 76h22l-301 550h-9Z',cyan,.029)
 }
 path('M104 135Q180 88 610 112L604 125Q202 112 104 135M1032 108Q1450 119 1492 163Q1434 133 1026 117Z',cream,.09)
 // Accordion folds move along the brass curtain rail. The passenger
 // compartment stays visible when the listening screen has been drawn.
 const cloth=paint('pleat','060f1b 25414d 3a525c 243744 101827 192c39')
 const pleats=pattern('fold',46,17,'<rect width="46" height="17" fill="'+cloth+'"/><path d="M13 0V17M15 0V17M39 0V17" stroke="#d3c9ac" stroke-opacity=".16" stroke-width="1"/>')
 for(let i=0;i<2;i++){
  group(i?'translate(1600 0) scale(-1 1)':'translate(0 0)')
  if(drawn){
   box(78,84,722,552,0,pleats,.27)
   box(76,86,257,548,0,pleats,.52)
   box(310,88,19,548,0,cloth,.62)
   stroke('M324 109V627M317 114V625',gold,1.3,.58)
   for(let j=0;j<13;j++)box(145+46*j,85,18,13,4,brass,.78)
  }else{
   path('M80 99H145L120 273 144 603 111 642H73Z',pleats,.84)
   stroke('M145 106L121 273 143 601',cyan,1.8,.42)
   box(88,258,44,32,7,leather)
   stroke('M99 262H129M99 283H128',gold,1.1,.8)
  }
  end()
 }
 // Thin double glazing bar at the middle of the view.
 box(join-11,71,22,594,3,black)
 box(join-8,80,16,582,2,steel)
 stroke('M'+(join-7)+' 157v457',cyan,1.5,.56)
 stroke('M'+(join+7)+' 206v416',gold,1,.73)
 for(const y of [214,553]){
  box(join-13,y,26,37,3,chrome)
  dot(join,y+17,5,black);dot(join,y+17,3,brass)
 }
 // Twin cast metal window frames and hardware.
 capture('screw',()=>{
  dot(0,0,6,black);dot(0,0,4.5,'#748684')
  stroke('M-2 1L2 -1',black,1.4)
 })
 capture('frame',()=>{
  const body='M0 0H467V61H214Q91 61 91 181V521Q91 606 216 606H268V666H0Z'
  path(body,blue);path(body,hairline)
  const edge='M469 65H225Q91 65 91 182V524Q91 610 218 610H374'
  stroke(edge,black,31)
  stroke(edge,'#365469',21)
  stroke(edge,'#152636',16)
  stroke(edge,'#b7a68d',4,.74)
  stroke('M449 76H229Q104 76 104 184V489',cyan,2.4,.78)
  stroke('M60 323V135Q60 38 186 38H481',black,8)
  stroke('M60 323V135Q60 38 186 38H481',gold,2,.7)
  box(6,94,32,490,11,steel)
  box(39,149,10,436,3,brass)
  box(49,170,28,344,5,'#0a171d')
  for(let i=0;i<14;i++)box(54,338+9*i,18,5,2,chrome)
  for(const [x,y] of [[21,118],[21,192],[21,489],[21,554],[61,188],[61,490],[127,65]])stamp('screw',x,y)
  // Retractable strap.
  box(148,39,94,43,10,chrome)
  box(158,49,72,29,5,black)
  path('M178 57H210L208 155Q190 178 180 155Z',leather)
  stroke('M183 61L185 150M205 61L204 151','#d29968',1,.9)
  dot(194,130,5,brass)
  const handle='M195 147Q212 147 223 174L236 202Q245 222 223 222H162Q146 220 152 203L168 166Q176 147 195 147Z'
  stroke(handle,black,18)
  stroke(handle,'#42606b',13)
  stroke(handle,'#142633',8)
  stroke('M181 151Q175 152 167 174L155 203Q150 214 161 216',cyan,2)
  stroke('M165 222H222','#8e6542',16)
  stroke('M165 218H222',cream,2,.72)
  box(174,135,40,30,7,steel);stamp('screw',194,150)
 })
 stamp('frame');group('translate(1600 0) scale(-1 1)');stamp('frame');end()
 // A fluted roof panel and isolated warm reading lights.
 box(0,0,1600,64,0,blue)
 box(0,0,1600,48,0,hairline)
 box(0,0,1600,14,0,chrome)
 for(let j=0;j<4;j++){
  box(312+j*267,16,213,11,5,black)
  stroke('M'+(328+j*267)+' 20h181','#698489',1)
 }
 box(0,36,1600,15,4,chrome)
 box(221,49,1158,27,6,chrome)
 box(233,66,1134,8,2,black)
 stroke('M245 75H1355',cabin,2,.89)
 for(const x of [282,954]){
  box(x-18,48,401,32,6,rubber)
  box(x,57,364,15,6,cabin)
  box(x+3,61,357,6,3,cream)
  for(let j=0;j<9;j++)box(x+14+42*j,56,4,18,0,black,.77)
  box(x-88,-15,535,166,72,halo,.72)
  for(const y of [37,389])stamp('screw',x-24+y,43)
 }
 // Suspended stop board. The two round lights identify the current
 // audio circuit, never a promise that a particular person is speaking.
 group('translate('+join+' 0)')
 path('M-179 31H179L141 131H-141Z',steel)
 box(-166,50,332,134,29,black)
 box(-161,55,322,124,25,chrome)
 box(-155,59,310,116,22,brass)
 box(-152,62,304,110,18,'#182433')
 box(-140,77,280,85,14,'#070f18')
 stroke('M-127 165H127',gold,2,.82)
 for(let j=0;j<6;j++){
  const x=-72+29*j
  box(x-10,96,21,5,2,j<stop?'#946e47':j===stop?cabin:'#24404a')
  if(j===stop)box(x-22,79,44,38,10,halo)
 }
 label(0,131,district[stop],16,cream,1.35)
 label(0,154,['OPEN','FAMILY','JUNE'][line],11,live,2.5)
 for(const x of [-111,111]){
  box(x-21,99,42,60,15,steel)
  dot(x,129,19,black);dot(x,129,16,'#152c36')
  stroke('M'+(x-9)+' 130a9 9 0 0 1 18 0',live,2.1)
  box(x-11,128,5,9,2,live);box(x+6,128,5,9,2,live)
  box(x-33,95,66,68,27,line===0?frost:halo,.65)
  stroke('M'+(x<0?-78:35)+' 150h43',live,1.7,.8)
 }
 for(const x of [-144,144])for(const y of [84,148])stamp('screw',x,y)
 end()
 // Worn transfer plate on the jamb and an old wool coat on its peg.
 group('translate(43 258) rotate(-90)')
 box(-50,-28,100,56,12,brass);box(-45,-24,90,48,9,'#182935')
 label(-3,11,'04',33,cream,2)
 end()
 box(1516,232,78,97,18,steel)
 box(1524,245,62,36,7,rubber)
 label(1555,270,'04',23,cream)
 for(let j=0;j<4;j++)dot(1539+j*11,302,3,j<2?gold:cyan)
 dot(1553,354,17,black);dot(1553,354,14,brass)
 stroke('M1544 383Q1547 321 1570 377','#131b24',9)
 const wool='M1484 419Q1485 399 1518 394L1538 359 1578 365 1600 402V685H1450Z'
 path(wool,coat);path(wool,weave)
 path('M1538 362L1515 396 1536 444 1518 538 1571 457 1581 396Z',leather)
 stroke('M1459 593L1486 424 1498 407 1513 401',cyan,2.5,.73)
 stroke('M1538 362L1515 396 1536 444 1518 538',cabin,2,.78)
 stroke('M1580 422L1520 565 1502 649','#141923',10)
 for(const y of [488,543,598])dot(1579,y,9,brass)
 // Sill and the opening between the benches.
 box(0,604,1600,196,0,blue)
 box(48,600,1504,31,9,chrome)
 box(81,613,1438,6,3,'#79b3b4',.63)
 box(26,635,1548,18,3,chrome)
 box(535,664,530,132,11,black)
 for(let j=0;j<6;j++)box(578,676+15*j,444,9,4,steel,.54)
 function bench(right){
  const pivot=right&&across,focus=side===(right?1:-1)
  group((right?'translate(1600 0) scale(-1 1) ':'')+
   (pivot?'translate(115 8) skewY(3) scale(.7 1)':'translate(0 0)'))
  const trim='M0 800V680Q22 600 91 600H572Q649 601 703 736L716 800Z'
  path(trim,chair)
  path('M16 678Q19 622 81 611H572Q642 616 688 727L695 800H11Z',pivot?leather:coat)
  path(trim,weave,.58)
  stroke('M14 681Q29 608 90 606H577Q637 609 673 685',focus?cabin:cyan,3,.83)
  stroke('M27 695Q33 619 96 618H555Q615 619 664 697',gold,1,.61)
  for(let j=0;j<10;j++){
   const x=68+54*j
   stroke('M'+x+' 639l-12 161',rubber,5,.48)
   stroke('M'+(x+4)+' 639l-12 161',cyan,1.4,.32)
  }
  box(622,677,86,103,21,steel)
  dot(665,724,32,rubber);dot(665,724,27,brass)
  group('translate(665 724) rotate('+(pivot?55:-20)+')')
  box(-9,-40,18,62,7,black);box(-6,-42,12,16,4,cabin)
  end()
  end()
 }
 bench(false);bench(true)
 if(!back){
  box(729,630,142,49,13,chrome)
  box(736,635,128,35,8,rubber)
  label(800,658,drawn?'PRIVATE':'04',15,drawn?cabin:cyan,3)
 }
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 800" preserveAspectRatio="none" aria-hidden="true"><defs>'+defs.join('')+'</defs><g stroke-linejoin="round" stroke-linecap="round">'+art.join('')+'</g></svg>'
}
