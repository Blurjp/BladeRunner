// Painted foregrounds for the coach journey. Keep the lead's mark
// clear on the left and the important props above the lower letterbox.
export function landing55(place='walk',weather=0){
 const scene=['walk','shelter','table','steps','alone'].includes(place)?place:'walk'
 const wx=Number.isInteger(weather)&&weather>=0&&weather<=4?weather:0
 const wet=wx===0,fog=wx===1,wind=wx===2,snow=wx===3
 const tag='ld55-'+scene+'-'+wx+'-',id=k=>tag+k,f=k=>'url(#'+id(k)+')'
 const ink='#051018',night='#0a1d27',jet='#122c36',indigo='#1c3946',stone='#425a5e',
  caustic='#4faeb3',mint='#8de8de',glint='#d7fff6',paper='#efdfb9',
  rust='#ae4829',gold='#e89346',lamp='#ffc56d',peach='#fff2b7',glass='#207676'
 const r=(x,y,w,h,c,a=1,rx=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'" opacity="'+a+'" rx="'+rx+'"/>'
 const o=(x,y,w,h,c,a=1)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+w+'" ry="'+h+'" fill="'+c+'" opacity="'+a+'"/>'
 const p=(d,c,a=1)=>'<path d="'+d+'" fill="'+c+'" opacity="'+a+'"/>'
 const l=(d,c,w=1,a=1,dash='')=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" opacity="'+a+'"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>'
 const g=(x,y,b,t='')=>'<g transform="translate('+x+' '+y+') '+t+'">'+b+'</g>'
 const txt=(x,y,size,name,c=paper,space=3,face='Arial, sans-serif')=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+c+'" letter-spacing="'+space+'" font-family="'+face+'" font-weight="700">'+name+'</text>'
 const glow=(x,y,w,h,k='dew',a=1)=>o(x,y,w,h,f(k),a)
 const each=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
 let defs='',b=''
 function band(name,stops,type='v'){
  const t=type==='r'?'radialGradient':'linearGradient'
  defs+='<'+t+' id="'+id(name)+'"'+(type==='v'?' x2="0" y2="1"':'')+'>'+
   stops.map(([at,c,a=1])=>'<stop offset="'+at+'" stop-color="'+c+'" stop-opacity="'+a+'"/>').join('')+'</'+t+'>'
 }
 for(const [k,c] of [['dew','#4ef2eb'],['heat','#ff7820'],['glare','#dbf9ff']])
  band(k,[[0,c,.93],[.17,c,.6],[.48,c,.22],[.86,c,.04],[1,c,0]],'r')
 band('nickel',[[0,'#25373c'],[.16,'#9bab9e'],[.26,glint],[.44,'#657f82'],[.8,jet],[1,'#aeb3a1']],'h')
 band('brass',[[0,'#743c21'],[.16,gold],[.26,'#fff0b0'],[.47,'#d69346'],[.8,'#69301a'],[1,'#f5ae64']],'h')
 band('wall',[[0,'#131e27'],[.4,'#284451'],[.8,'#0d252f'],[1,ink]])
 band('rim',[[0,'#abc6ba'],[.15,stone],[.23,night],[1,ink]])
 band('tile',[[0,'#122a39'],[.09,'#25616a'],[.72,'#20515b'],[1,'#0e343a']])
 band('light',[[0,'#ffad53',.5],[1,gold,0]])
 band('water',[[0,indigo],[.16,'#295361'],[.86,'#0b212c'],[1,ink]])
 band('marble',[[0,'#d2e2d4'],[.18,'#a1c1ba'],[.84,'#5f8891'],[1,'#405a64']])
 band('desk',[[0,'#7a6f5e'],[.04,'#d49b65'],[.39,'#865241'],[1,'#3d3031']])
 band('black',[[0,ink,.04],[1,'#030a11',.73]])
 band('citrus',[[0,'#ffc334'],[.5,'#ff8214'],[.76,'#da4411'],[1,'#7d270e']],'r')
 const tread=snow?'#e1f1ec':wet?'#9edfd8':'#577680'
 const shade=(x,y,scale)=>g(x,y,l('M0 -332V0',ink,4)+r(-11,-25,22,27,f('brass'),1,4)+
  p('M-13 -8Q-44 -3 -56 27H56Q43 -3 13 -8Z',jet)+l('M-44 9Q-25 -7 3 -7',caustic,2,.7)+
  p('M-50 27L-188 316H182L46 27Z',f('light'))+glow(0,31,198,88,'heat',.72)+
  o(0,27,56,7,lamp)+o(0,27,43,4,peach),'scale('+scale+')')
 const orange=(x,y,rot=0,scale=1)=>g(x,y,o(9,25,46,9,ink,.48)+
  '<g transform="rotate('+rot+')">'+o(0,0,33,29,f('citrus'))+
  p('M-30 7Q-24 29 6 27Q26 22 30 7Q25 30 -4 29Q-27 28 -30 7',rust,.81)+
  p('M-30 -3Q-24 -26 -5 -24Q-18 -18 -21 -7Z',peach,.48)+
  l('M-10 -12Q5 -20 19 -7',peach,2,.57,'1 5')+l('M5 8Q12 14 23 0',rust,2,.38,'1 3')+
  o(0,-23,4,2,'#51371b')+p('M0 -24Q13 -43 30 -34Q25 -21 0 -24Z','#427b42')+
  l('M-1 -24Q9 -32 27 -34','#c1c54e',1.5)+'</g>','scale('+scale+')')
 function rail(y){
  return each(8,i=>r(i*118,y,7,161,night)+r(i*118,y,2,145,stone))+
   r(0,y,911,14,f('rim'))+r(0,y,911,snow?7:2,tread)+r(0,y+72,911,6,ink)
 }
 function pavement(){
  return r(0,558,1600,244,f('water'))+l('M0 586H1600M0 645H1600M0 733H1600',ink,3)+
   each(15,i=>l('M'+(i*115)+' 558L'+(i*244-841)+' 800',ink,3,.7))+
   (wet?each(37,i=>r((43+i*197)%1600,564+(i*91)%187,13+i%5*29,1+i%4,i%3?mint:lamp,.18)):'')
 }
 const slats=(x,y,w,n)=>each(n,i=>r(x,y+i*10,w,9,f('rim'))+r(x,y+i*10+8,w,2,ink,.5))
 function block(x,y,w,h){
  const k=Math.floor(w/48),n=Math.floor(h/35)
  return g(x,y,r(0,0,w,h,f('tile'))+
   each(k,i=>r(i*48,0,1.8,h,night,.77))+each(n,i=>r(0,i*35,w,2,night,.7)+r(0,i*35+3,w,1,caustic,.37)))
 }
 function frame(){
  return r(0,0,1600,31,ink)+r(0,29,1600,17,f('rim'))+
   r(0,0,52,800,night)+r(45,37,8,557,f('nickel'))+r(53,37,6,557,ink)
 }
 if(scene==='walk'){
  b+=pavement()+rail(435)
  // Machinist's window. Clocks and benches are elsewhere on this street.
  b+=r(858,0,742,626,f('wall'))+r(897,120,675,360,ink)+r(915,168,632,282,'#3e3731')+
   r(920,171,623,266,f('light'),.56)+r(922,161,9,275,f('nickel'))+
   each(17,i=>r(936+36*i,179,2,248,ink,.34))+
   r(868,449,725,158,indigo)+slats(889,480,675,11)+r(885,413,703,40,f('rim'))
  const boot=p('M-43 -61L-7 -57L-10 -32L6 -24L36 -15Q44 -13 42 -4H-44L-48 -21Z','#54291f')+
   p('M-41 -55H-16L-27 -34L-43 -19Z','#825038')+l('M-45 -61L-9 -57L-10 -32L8 -23L36 -15',gold,2.1)+
   p('M-47 -8Q-18 -11 0 -6Q27 -2 44 -8L45 0H-47Z',ink)+
   l('M-24 -47L-9 -53M-22 -42L-8 -48M-21 -36L-8 -42M-14 -30L-5 -36',paper,2)+
   l('M11 -21L2 -9M-45 -13L-29 -20',lamp,1.2,.79,'2 2')
  b+=r(1001,268,490,11,night)+each(5,i=>g(1050+i*92,268,boot,'scale(.8)'))+
   r(865,128,727,57,night)+txt(991,170,35,'SHOE  REPAIR',peach,9)+
   l('M892 150H960M1398 150H1566',gold,3,.96,'5 6')+
   l('M998 332H1212Q1261 327 1269 363',ink,6)+
   g(1098,411,boot,'rotate(-7) scale(1.55)')+g(1342,410,boot,'scale(-1.16 1.16)')+
   each(4,i=>r(1444,383-i*20,48,19,i%2?gold:rust,1,5)+r(1440,380-i*20,56,5,night))+
   shade(1179,286,.78)+shade(1491,198,.44)
  b+=r(837,20,32,651,f('nickel'))+r(852,182,96,234,ink)+r(861,191,78,212,glass)+
   glow(893,302,145,198)+each(4,i=>txt(880,239+i*47,40,'OPEN'[i],glint,0))+
   r(850,183,95,3,tread)
  b+=p('M0 0H1600V87L0 178Z',night)+
   each(18,i=>g(i*95-26,144-i*5.42,p('M-5 -155H70L94 0Q47 40 0 0Z',i%2?'#2f545b':'#8b3c29')+
    l('M0 0Q47 40 94 0',i%2?caustic:gold,3)))+
   l('M0 137L1600 46',tread,snow?7:2,.77)+glow(1180,405,270,54,'heat',.43)
 }
 if(scene==='shelter'){
  b+=pavement()+rail(422)
  // Covered entrance. The brass pull sits in front of the near jamb.
  b+=p('M791 628L791 0H1600V724Z',f('wall'))+r(762,0,57,582,f('nickel'))+
   r(815,0,34,615,night)+r(849,6,742,103,jet)+
   each(31,i=>r(858+i*24,0,5,106,ink,.64))+
   r(847,98,769,89,'#131b21')+r(859,111,733,62,f('tile'))+
   l('M865 117H1586V166H865Z',gold,1.6)+
   txt(924,154,35,'LOWMERE LIBRARY',peach,5,'Georgia, serif')+
   r(821,184,779,31,f('rim'))+r(825,181,768,snow?9:3,tread)+
   r(1062,212,478,419,ink)+r(1078,219,440,390,'#bc7440')+
   r(1082,224,433,379,f('light'))+
   each(7,i=>r(1094+i*62,224,7,95,jet))+
   each(5,i=>r(1083,347+i*57,429,8,night)+
    each(17,j=>r(1098+j*23,309+i*57+(j+3*i)%5*3,15,38-(j+3*i)%5*3,
      [night,jet,indigo,'#562619'][((i+1)*(j+3))%4],.86)))+
   each(2,i=>g(1077+i*225,219,r(0,0,16,390,jet)+r(15,0,3,389,f('brass'))+
     r(0,81,224,18,jet)+r(0,245,224,138,jet)+r(25,259,170,108,night)+r(29,263,163,100,indigo)+
     p('M17 240L111 98H159L64 240Z',peach,.17)+r(i?32:181,164,12,98,f('brass'),1,4)))+
   each(5,i=>p('M'+(938-i*69)+' '+(595+i*36)+'H1600v36H'+(865-i*69)+'Z',f('marble'))+
    r(872-i*69,625+i*36,730+i*69,8,indigo))+
   r(899,210,148,385,night)+r(916,215,118,368,'#173337')+
   r(937,258,77,211,f('brass'),1,6)+r(943,264,65,199,'#773b24',1,5)+
   r(933,483,86,46,ink,1,3)+txt(944,511,19,'PULL',lamp,4)
  const cord=wind?22:0
  b+=g(977,334,l('M0 -48V-18',gold,5)+o(0,-45,9,9,f('brass'))+
   p('M-46 16Q-26 8 -26 -10Q-26 -35 0 -35Q26 -35 26 -10Q27 11 46 16L47 23H-47Z',f('brass'))+
   o(0,21,48,8,'#522f26')+l('M-46 21Q-4 36 46 21M-28 -11H26',lamp,3)+
   l('M-42 13H42',peach,2)+o(0,31,8,9,gold)+
   l('M0 36Q'+cord+' 75 '+cord+' 87',paper,5)+
   l('M0 36Q'+cord+' 75 '+cord+' 87','#8f512f',2,1,'2 6')+
   g(cord,89,o(0,12,19,19,f('brass'))+o(0,12,12,12,'#613b29')+l('M-16 10Q-16 -1 -4 -3',peach,3)))+
   shade(976,208,.53)+glow(976,322,126,188,'heat',.41)+glow(1260,166,342,90,'heat',.25)+
   r(1537,207,63,412,night)+r(1541,210,22,410,f('nickel'))
 }
 if(scene==='table'){
  b+=r(0,378,1600,37,f('rim'))+r(0,412,1600,388,f('wall'))+slats(0,422,1600,12)+frame()
  for(const x of [118,790,1548])b+=r(x,22,18,363,ink)+r(x+18,22,4,363,stone)
  b+=p('M19 507L1240 326L1600 376V800H0Z',f('desk'))+
   l('M43 529L1251 344L1600 394',peach,4,.48)+
   p('M35 502L1229 327L1600 371V378L1233 333L35 508Z',f('nickel'))+
   each(27,i=>l('M'+(i*71-329)+' 769l476 -'+(52+i*5),'#442529',1,.3))+
   shade(1052,82,1.4)+glow(1057,417,318,190,'heat',.51)
  band('bottle',[[0,'#123b34'],[.17,'#459a78'],[.42,'#21745e'],[.65,'#185243'],[1,'#071f24']],'h')
  let flex='M104 -104'
  for(let i=0;i<16;i++)flex+='q34 3 13 12t-2 -2'
  const dial=o(0,0,72,72,ink)+o(0,0,67,67,stone)+o(0,0,62,62,'#bdb8a1')+
   each(10,i=>g(0,0,o(0,-49,10,10,'#123233')+o(0,-48,6,6,night),'rotate('+(62-28*i)+')'))+
   o(0,0,33,33,f('brass'))+o(0,0,30,30,paper)+l('M-21 -9H21M-21 10H21',rust,2)+
   txt(-21,6,17,'04',ink,8)
  b+=g(1245,432,o(37,32,186,32,ink,.42)+
   p('M-119 20L-101 -47L-73 -108H76L124 -74L162 13L152 37L-100 58Z',f('bottle'))+
   p('M81 -86L124 -74L162 13L151 30L96 32Z','#0b302e')+
   l('M-114 35L100 19L80 -67',mint,3,.57)+
   g(-10,-20,dial,'skewX(-6) scale(1 .8)')+
   l('M-71 -96Q-46 -129 77 -107',ink,13)+g(0,0,l(flex,ink,5)+l(flex,caustic,1.4,.73),'scale(.93 1)')+
   p('M-128 -87Q-147 -152 -114 -158Q0 -183 106 -158Q131 -154 131 -99L77 -94Q76 -129 51 -129H-67Q-78 -127 -77 -94Z',f('bottle'))+
   l('M-126 -139Q-120 -154 -100 -154Q-6 -174 101 -153',mint,3)+
   each(2,i=>g(i*204-101,-96,r(-33,-12,66,33,f('bottle'),1,12)+
     o(0,16,34,9,'#0d3029')+l('M-29 12Q-4 21 28 13',mint,2,.7)))+
   l('M260 56Q259 78 207 84T122 54',ink,5),'rotate(-5) scale(1.17)')
  b+=o(901,493,157,41,ink,.55)+o(901,469,158,36,f('marble'))+
   o(901,462,152,33,paper)+o(901,463,130,26,'#b87741')+
   orange(881,429,-21,1.48)+orange(954,442,27,1.18)+orange(845,461,9,1.06)+
   p('M934 467Q1018 452 1007 477Q974 519 1068 485Q1074 493 1065 505Q938 541 981 478Q978 472 933 483Z',gold)+
   l('M935 478Q1003 462 989 481Q956 529 1064 498',peach,4,.72)
 }
 if(scene==='steps'){
  b+=pavement()+rail(435)
  // Subway tile and cold white marble above the steam room.
  b+=block(798,0,802,800)+r(786,0,35,600,f('nickel'))+
   r(950,137,551,610,ink)+r(964,151,523,510,f('water'))+
   r(980,179,491,230,night)+slats(994,186,465,16)+
   r(890,24,668,127,f('wall'))+r(901,34,646,102,ink)+
   each(3,i=>l('M926 '+(55+26*i)+'h61q23 -16 47 0h14M1401 '+(55+26*i)+'h121',mint,4))+
   glow(1210,86,407,103)+txt(1075,112,72,'BATHS',glint,12)+
   r(862,148,730,21,f('rim'))+r(869,148,705,snow?7:2,tread)+
   glow(1236,172,434,82)+r(975,166,489,6,glint)+
   each(2,i=>r(i?1469:964,170,14,242,f('brass')))+
   glow(1212,342,263,116,'glare',.5)
  for(let i=0;i<9;i++){
   const x=940-49*i,y=353+47*i
   b+=g(x,y,p('M0 0H'+(577+54*i)+'l7 20H-49Z',paper)+
    r(-49,20,633+54*i,27,f('marble'))+r(-49,44,635+54*i,4,jet)+
    l('M-46 19H'+(578+54*i),glint,snow?9:3)+
    each(6,j=>l('M'+(j*103+37)+' 0l-17 18',indigo,1,.48)))
  }
  b+=g(0,0,each(4,i=>r(934-i*139,264+i*134,17,101,f('nickel')))+
   l('M960 248Q947 248 934 260L393 782',ink,30)+
   l('M960 245Q947 245 934 257L393 779',gold,17)+
   l('M960 241Q947 241 934 253L393 775',peach,4))+
   orange(1324,380,-21,1.02)+orange(1069,464,26,1.37)+orange(1174,510,-43,1.55)+
   glow(1250,249,418,202,'dew',.35)
 }
 if(scene==='alone'){
  b+=pavement()+rail(448)+r(0,0,1600,62,ink)+
   each(20,i=>p('M'+(94*i)+' 0h50l-132 64h-42Z',jet))+
   r(0,57,1600,19,f('rim'))+each(2,i=>r(i?1513:710,74,43,545,f('nickel')))+
   l('M749 76Q914 202 1140 76Q1388 193 1514 76',ink,4)+
   r(943,62,13,80,jet)+r(1410,62,13,80,jet)+r(870,116,621,119,ink,1,12)+
   r(886,128,592,93,jet,1,9)+r(1355,128,123,93,gold,1,8)+
   txt(926,171,33,'COACH DEPOT',paper,7)+txt(929,203,15,'BRIDGE STREET',mint,6)+
   txt(1377,197,64,'04',ink,2)+glow(1185,229,461,113,'heat',.49)+
   r(900,226,547,7,peach)+p('M907 236L640 714H1600L1447 236Z',f('light'))
  // Slatted bench, with the hooked earring left at the front lip.
  b+=each(2,i=>r(i?1466:800,315,36,342,f('nickel'),1,6))+
   each(4,i=>g(751,308+i*36,r(0,0,796,32,f('desk'),1,6)+
    l('M7 1H789',lamp,2,.71)+o(64,15,5,5,f('nickel'))+o(734,15,5,5,f('nickel'))))+
   each(4,i=>g(750-i*14,451+i*19,p('M0 0H'+(797+i*24)+'l10 17H-13Z',f('desk'))+
    l('M-10 16H'+(803+i*24),lamp,2,.55)))+
   r(690,526,905,49,night,1,6)+r(690,527,905,7,f('nickel'))+
   each(2,i=>g(i?1504:749,426,l('M-43 132V58Q-46 30 -18 30H87V-28',ink,24)+
    l('M-49 132V58Q-49 28 -18 24H83V-27',stone,8)))+
   o(1159,506,93,13,ink,.65)+glow(1161,497,145,74,'glare',.45)
  b+=g(1167,481,l('M-43 0Q-69 -25 -77 -3Q-82 15 -65 16L-51 14',ink,7)+
   l('M-43 0Q-69 -25 -77 -3Q-82 15 -65 16L-51 14',glint,4)+
   o(-49,14,7,7,f('nickel'))+
   p('M-45 14Q-23 -18 26 8L56 -8L50 15L60 34L25 20Q-12 46 -45 14Z',f('nickel'))+
   l('M-45 14Q-23 -16 26 8L56 -8M-40 17Q-16 40 25 20L60 34',glint,3)+
   o(-29,11,5,5,night)+o(-30,10,2,2,glint)+each(5,i=>l('M'+(i*7-18)+' 5q9 9 2 17',jet,1.6,.75))+
   l('M13 1V-14M8 -5H20',glint,2),'rotate(-7) scale(1.28)')
 }
 // Weather outside the canopy or on the diner glass.
 if(fog)b+=glow(225,348,910,517,'glare',.44)+r(0,0,1600,800,'#adcfcb',.1)
 if(wet)b+=each(76,i=>l('M'+(i*149%1600)+' '+(i*53%487)+(scene==='table'?'l-1 12':'l-9 21'),glint,1+i%2,.09+i%4*.04))
 if(snow)b+=each(101,i=>o(i*139%1600,i*57%563,1+i%3,1+i%3,glint,.26+i%5*.1))
 if(wind)b+=each(9,i=>g(i*91%711,274+i*157%281,p('M0 0Q9 -9 28 -5Q16 6 0 0Z',lamp,.65),'rotate('+(43*i)+')'))
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 800" preserveAspectRatio="none" aria-hidden="true" focusable="false"><defs>'+defs+'</defs>'+b+r(0,522,1600,280,f('black'))+'</svg>'
}
