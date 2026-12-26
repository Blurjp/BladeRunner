// The Merrow, after midnight. The windows are transparent to the moving
// city in the layer below. Props stay above the lower caption rail.
export function hotelArt56(place='desk',weather=0,level=0,mark='',uid='merrow'){
 const scene=['desk','press','room','lift'].includes(place)?place:'desk'
 const wx=Number.isInteger(weather)&&weather>=0&&weather<5?weather:0
 const floor=[0,1,2].includes(level)?level:0
 const job=['repair','store','send'].includes(mark)?mark:''
 const scope='mh56-'+scene+'-'+wx+'-'+floor+'-'+(job||'plain')+'-'+String(uid).replace(/[^a-zA-Z0-9_-]/g,'_')+'-'
 const id=k=>scope+k,fill=k=>'url(#'+id(k)+')'
 const each=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
 const r=(x,y,w,h,c,a=1,rx=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'" opacity="'+a+'" rx="'+rx+'"/>'
 const e=(x,y,w,h,c,a=1)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+w+'" ry="'+h+'" fill="'+c+'" opacity="'+a+'"/>'
 const p=(d,c,a=1)=>'<path fill="'+c+'" opacity="'+a+'" d="'+d+'"/>'
 const l=(d,c,w=1,a=1,dash='')=>'<path fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linejoin="round" stroke-linecap="round" opacity="'+a+'"'+(dash?' stroke-dasharray="'+dash+'"':'')+' d="'+d+'"/>'
 const g=(x,y,b,tr='')=>'<g transform="translate('+x+' '+y+') '+tr+'">'+b+'</g>'
 const t=(x,y,v,size,c=ivory,spacing=3,font='Arial, sans-serif')=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" font-family="'+font+'" font-size="'+size+'" font-weight="600" fill="'+c+'" letter-spacing="'+spacing+'">'+v+'</text>'
 const moving=(name,b)=>'<g class="'+id(name)+'">'+b+'</g>'
 const use=(k,x,y)=>'<use href="#'+id(k)+'" x="'+x+'" y="'+y+'"/>'
 let defs='',b=''
 function paint(name,stops,dir='x'){
  const tag=dir==='r'?'radialGradient':'linearGradient'
  const list=stops.split(' ')
  defs+='<'+tag+' id="'+id(name)+'"'+(dir==='y'?' x2="0%" y2="100%"':dir==='d'?' x2="88%" y2="64%"':'')+'>'+
   list.map((v,i)=>{const [c,a='1']=v.split('/');return '<stop offset="'+(i/(list.length-1))+'" stop-color="#'+c+'" stop-opacity="'+a+'"/>'}).join('')+'</'+tag+'>'
  return fill(name)
 }
 const ink='#040c15',blue='#0a1d2b',slate='#294755',jade='#24666e',ice='#99edeb',white='#e0ffff',
  ivory='#fff0cb',gold='#d69045',honey='#ffca77',rust='#783827',ox='#8a1726',teal='#64c6cd'
 const brass=paint('brass','4d3026 c77d36 ffe2a3 f1af60 a25828 6e3726 341e23 ffd290')
 const steel=paint('steel','263239 81b1b4 edfff6 688086 314256 182431 809999')
 const copper=paint('copper','2b1721 7e3826 da6431 ffa45a ffe7a3 ce5922 812c20 421c24 df8238')
 const velvet=paint('velvet','0b1824 283847 273042 0c1722 081019','y')
 const edge=paint('edge','dcb376 684433 322631 0a151e','y')
 const wood=paint('wood','82553a 502c26 31202a 181a24','y')
 const tile=paint('tile','1d404c 142d3a 19404a 0b1d2b','y')
 const linen=paint('linen','d4e9d8 f9efd2 f5deba c7b49c 718485','d')
 const fold=paint('fold','e8c29e 9e9389 4b6575','y')
 const lamp=paint('lamp','fff0a6/.94 ffa530/.45 ff6405/.16 fd5700/.055 ff5200/0','r')
 const neon=paint('neon','bbffff/.75 4bf4ff/.28 14b6d5/.08 0085ac/0','r')
 const cone=paint('cone','ffcb76/.57 e99536/.14 e79340/0','y')
 const shade=paint('shade','030917/0 030c17/.18 020a12/.94','y')
 const glow=(x,y,w,h,c=lamp,a=1)=>e(x,y,w,h,c,a)
 const star=(x,y,k=1)=>g(x,y,p('M0 -18L4 -7L15 -9L8 0L15 9L4 7L0 18L-4 7L-15 9L-8 0L-15 -9L-4 -7Z',ox)+
  l('M-8 -5L8 5M-8 5L8 -5M0 -11V11','#cc3841',1.7),'scale('+k+')')
 const studs=(x,y)=>g(x,y,e(1,2,5,5,ink)+e(0,0,4,4,brass)+l('M-2 1L2 -1',rust,1))
 function windowPane(x,y,w,h){
  // Weather sits on the far side of the glass, away from the actors.
  const wet=wx===0,mist=wx===1,wind=wx===2,snow=wx===3
  let glass=r(0,0,w,h,mist?'#95b7bd':snow?'#80bfd2':wind?'#395566':'#196674',mist?.38:snow?.22:.11)
  glass+=p('M0 0H'+(.56*w)+'L0 '+(.94*h)+'Z',ice,.06)+p('M'+(.57*w)+' 0H'+(.65*w)+'L'+(.04*w)+' '+h+'H0Z',ice,.055)
  glass+=glow(w*.28,h*.39,w*.55,h*.67,neon,mist?.74:.26)
  if(wet||snow||wind)glass+=each(wind?16:52,i=>{
   const u=22+i*191%(w-60),v=12+(i*i*59+i*11)%(h-65)
   if(snow)return e(u,v,1+i%4,1+i%4,white,.19+i%5*.1)
   if(wind)return g(u,v,p('M0 0Q12 -7 30 -3Q14 5 0 0Z',i%2?ivory:teal,.48),'rotate('+(i%7*7-8)+')')
   return g(u,v,l('M0 0v'+(5+i%6*7),ice,1,.24)+e(0,6+i%6*7,1+i%2,2,white,.42))
  })
  if(snow)glass+=r(0,h-6,w,7,white,.72)
  if(mist)glass+=glow(.78*w,.52*h,w*.6,h*.71,neon,.48)
  return g(x,y,glass)
 }
 function frame(x,y,w,h){
  return g(x,y,r(0,0,w,h,blue)+r(0,0,6,h,steel,.65)+r(w-5,0,3,h,jade,.7)+r(10,0,4,h,ink,.78))
 }
 function pendant(x,y,s=1){
  return g(x,y,l('M0 -350V0',ink,6)+l('M-1 -350V0',gold,1)+r(-14,-12,28,30,brass,1,5)+
   p('M-15 4Q-68 8 -84 64H84Q66 5 15 4Z',tile)+l('M-81 59Q-66 10 -24 8',teal,3,.74)+
   p('M-77 64L-215 440H215L77 64Z',cone,.62)+glow(0,79,220,115)+
   e(0,64,84,13,brass)+e(0,66,79,9,honey)+e(0,66,53,7,ivory),'scale('+s+')')
 }
 // Three distinct treatments stay visible as the same linen moves rooms.
 function parcel(x,y,s=1,angle=0){
  let cloth=e(0,21,194,24,ink,.62)+
   each(3,i=>g(0,-i*18,p('M-157 -13Q-182 0 -160 14Q-54 21 145 13Q181 2 161 -13Z',fold)+
    l('M-157 -10Q-173 1 -155 8Q-85 14 49 10',ivory,2,.69)+
    l('M127 -8Q144 0 135 9',slate,2,.41)))+
   p('M-168 -45L-99 -99L165 -92L169 -47Q155 -36 130 -36Q-10 -40 -168 -45Z',linen)+
   l('M-154 -46L-90 -93L153 -87',slate,1.6,.73,'4 4')+
   l('M-94 -95Q-57 -77 -60 -54M121 -87Q129 -75 163 -58',rust,2,.23)+star(-108,-56,.78)
  if(job==='repair')cloth+=p('M-54 -79L40 -84L59 -48L-40 -51Z','#f1cca0')+
   l('M-54 -79L40 -84L59 -48L-40 -51Z',ox,2,.8,'3 4')+
   l('M-38 -72L-21 -61L-10 -74L6 -62L15 -75L31 -63',ox,2.6)+
   l('M31 -63Q85 -99 106 -61Q119 -32 155 -49',ox,1.6)
  if(job==='store')cloth+=p('M-48 -98L-71 -44L-69 18L-24 18L-25 -41L-4 -97Z',wood)+
   r(-70,-13,47,20,brass,1,2)+r(-65,-9,36,12,rust)+
   p('M76 -94L65 -38L65 17L103 16L101 -37L114 -93Z',wood)
  if(job==='send')cloth+=l('M-47 -98L-70 -44L-68 17M75 -94L67 -38V14M-136 -71L164 -66',ox,5)+
   p('M-27 -98L93 -85L75 -38L-44 -51Z',ivory)+
   l('M-27 -96L15 -60L92 -84M-42 -51L0 -70M76 -39L40 -66',rust,1.7)+e(14,-63,10,7,ox)
  const tag=({repair:'REPAIR',store:'STORE',send:'SEND'})[job]||'206'
  return g(x,y,cloth+g(105,-38,r(-42,0,99,38,ink,.4,4)+r(-44,-3,99,38,ivory,1,4)+
   e(-36,15,4,4,rust)+t(12,23,tag,job?15:21,ox,1.8),'rotate(5)'),'rotate('+angle+') scale('+s+')')
 }
 function porter(){
  // The night porter looks over her near lens, pencil still on the sheet.
  const skin=paint('skin','eda261 c87a45 a45532 77382c 54272a 372131 335063','d')
  const deep=paint('deep','92482d 5d2c26 361e29 271a28','d')
  const suit=paint('suit','327c82 154253 0e2e41 0a1b2a 0d2735 216374','d')
  const braid=paint('braid','6799a6 b4c2be 727886 3f414f 1d2436 778597','d')
  const pale='#f5ae72',cool='#76cbd9',lip='#391925'
  let a=p('M-199 458L-183 345Q-179 313 -140 302L-75 276L-61 250L52 243L73 268L154 294Q197 310 205 352L220 458Z',suit)+
   p('M-184 360L-174 323Q-162 308 -77 279L-134 318L-160 380L-160 432Z',jade)+
   l('M-196 397L-182 333Q-176 306 -91 285M78 270L163 298Q200 310 206 365',cool,2.6)+
   p('M-53 216Q-46 258 -65 277L-18 355L54 286L51 190Z',deep)+
   p('M-52 233L46 221L-32 274L-50 261Z',ink,.43)+
   p('M-60 264L-15 305L58 259L47 329L-12 415L-73 304Z',linen)+
   p('M-57 274L-14 306L-37 325L-69 290L-54 316L-14 392L29 319L-4 338L-19 314Z',slate,.52)+
   p('M-17 308L55 266L12 331Z',ivory)+p('M-29 318L-14 306L0 321L-9 332L0 396L-26 392L-20 333Z',ox)+
   p('M-62 252L-111 290L-95 312L-115 318L-22 436L-14 412Z',tile)+
   p('M59 247L115 293L95 315L125 321L-17 441L-28 416Z',suit)+
   l('M-62 254L-110 291L-95 312L-114 319L-38 418M58 252L116 294L96 315L124 323L-9 434',gold,2)+
   l('M60 255L-26 422M-61 257L-20 382M163 310Q128 348 150 411',slate,3)+
   g(98,358,r(-41,-10,82,21,brass,1,3)+r(-38,-7,76,15,blue)+t(1,4,'MERROW',10,honey,1.3),'rotate(-7)')+
   l('M65 389L145 380',ink,7)+l('M65 385L144 376',teal,1,.6)+
   g(80,322,p('M-9 0L0 -13L9 0L0 14Z',brass)+e(0,0,3,3,ox))
  a+=e(2,118,101,102,ink)+e(18,79,77,63,braid)+
   p('M-74 59Q-103 98 -88 166Q-85 212 -43 239Q-24 253 -2 247Q61 228 76 181L84 96Q60 20 -9 31Z',skin)+
   p('M11 242Q52 210 58 172L38 159L63 127L52 88L74 95L80 164Q68 221 11 242Z',deep,.74)+
   p('M-84 111Q-85 61 -40 53Q5 45 37 96Q-25 73 -84 111Z',pale,.28)+
   p('M-85 159Q-79 148 -58 153L-75 183ZM-10 169Q7 149 39 155L12 177Z',pale,.39)+
   l('M-74 94Q-60 85 -37 91M-23 89Q-4 80 20 89M-61 83Q-36 77 -20 81',lip,1.4,.32)+
   p('M63 145Q79 118 93 137Q102 159 81 181Q69 190 62 177Z',skin)+
   l('M71 148Q86 131 88 148Q82 163 72 164L74 173',lip,3,.68)+
   e(75,183,6,6,brass)+e(73,181,2,2,ivory)+
   l('M76 191Q91 203 76 213Q64 206 76 191',honey,3)
  // A short, crossed pair of locks repeated around the braided crown.
  const lock=p('M-18 1Q-13 -21 9 -16Q24 -10 17 7Q4 23 -18 1Z',braid)+
   l('M-15 -1Q-6 -5 4 -15M-12 4Q-1 2 10 -11M-7 8Q4 6 13 -6','#ecdfc8',1.5,.78)+
   l('M-5 11Q8 9 15 -2',ink,2,.72)
  defs+='<g id="'+id('lock')+'">'+lock+'</g>'
  a+=p('M-89 137Q-120 76 -86 42Q-64 5 -5 6Q117 6 85 131L68 148Q71 111 39 94Q4 67 -16 51Q-48 81 -74 84Z',ink)+
   each(8,i=>l('M'+(3+i*10)+' 39Q'+(23+i*11)+' 91 71 '+(106+i*5),i%2?slate:'#737988',3,.8))+
   each(11,i=>g(-85+i*12,81-i*4.2,use('lock',0,0),'rotate(-23) scale(.62)'))+
   each(19,i=>{
    const u=-.13+i*.188
    return g(Math.round(3-96*Math.cos(u)),Math.round(114-93*Math.sin(u)),use('lock',0,0),'rotate('+Math.round(u*57.3-90)+')')
   })+
   each(13,i=>g(-72+i*13,56-Math.round(24*Math.sin(i*.25)),use('lock',0,0),'rotate('+(i*6-40)+') scale(.72)'))+
   l('M-106 110Q-106 62 -78 36M66 31Q110 56 111 112',cool,2.1,.79)
  function eye(x,y,s=1){
   return g(x,y,p('M-24 1Q-8 -18 20 -2Q4 13 -24 1Z','#dfc3a6')+
    e(-5,-2,9,8,'#482921')+e(-6,-2,5.7,6.3,ink)+e(-9,-5,2.3,2.2,white)+
    l('M-24 1Q-8 -18 21 -2L26 -5',lip,4)+l('M-19 4Q-4 12 15 2',deep,2)+
    l('M-19 10Q-2 18 17 7M0 17Q10 16 19 10',lip,1.5,.57)+
    l('M-19 -12Q-1 -22 20 -9',lip,2,.68),'scale('+s+' 1)')
  }
  a+=p('M-83 114Q-69 95 -40 111L-42 116Q-64 108 -83 114M-18 108Q10 89 43 108L54 118Q24 100 -14 115Z',lip)+
   l('M-78 110L-67 105M-66 110L-56 106M-6 108L8 102M5 106L21 101M21 105L36 105',ivory,1.2,.54)+
   eye(-60,130,.83)+eye(11,128,1.13)+
   l('M35 132L49 128M34 135L47 137M-77 134L-85 131',lip,1.4,.57)+
   p('M-29 123L-20 132L-24 159Q-3 161 -10 174Q-20 184 -39 178Q-61 176 -49 164L-39 161Z',skin)+
   p('M-29 133L-31 160L-42 169L-49 166Z',pale,.61)+
   l('M-49 174Q-46 170 -40 176M-30 177Q-23 171 -14 173',lip,3.6)+
   l('M-55 176Q-68 183 -61 206M-9 172Q8 176 15 202M17 180Q24 188 22 194',lip,1.9,.53)+
   p('M-58 196Q-44 194 -35 191L-29 193Q-19 188 10 194Q-24 226 -58 196Z','#863d37')+
   p('M-53 198Q-17 197 7 195Q-19 220 -46 205Z','#b25e4b')+
   l('M-57 196Q-17 201 9 194',lip,2.7)+l('M-39 204L-26 205',pale,2,.73)+
   l('M-43 217Q-31 212 -14 217',lip,2,.44)+l('M-85 155Q-85 216 -37 240',honey,2,.52)
  const lens='M-35 -7Q-33 -11 28 -11Q36 -11 35 -4Q36 22 21 24Q-8 32 -25 19Q-34 13 -35 -7Z'
  const glasses=(x,y,s)=>g(x,y,p(lens,ice,.13)+l(lens,lip,5)+l(lens,brass,2.2)+
   p('M-30 -6L-7 -7L-25 13Z',white,.32)+l('M-9 -6L-24 14',ice,1.3,.63),'scale('+s+' 1)')
  a+=l('M-32 142Q-26 133 -18 141M55 139L80 130',lip,5)+l('M-32 142Q-26 133 -18 141M55 139L80 130',honey,2)+
   glasses(-62,148,.87)+glasses(20,146,1.09)
  return g(1210,70,a,'rotate(2 0 210) scale(1.13)')
 }
 function reception(){
  const key=l('M0 -15V-5',honey,2)+e(0,-5,8,8,brass)+e(0,-5,4,4,blue)+
   l('M0 4V31H5M0 23H5',honey,4)+
   p('M-3 -4L-11 5L-10 24L-27 24L-27 2L-20 -5Z',jade)+e(-18,1,2,2,honey)+
   l('M-22 11H-14M-21 16H-15',ivory,1.6,.75)
  defs+='<g id="'+id('key')+'">'+key+'</g>'
  let a=windowPane(0,0,708,580)+each(3,i=>frame(30+i*307,0,32,600))+
   r(0,116,690,21,blue)+r(0,141,688,2,teal)+pendant(175,78,.89)+
   r(670,0,930,560,velvet)+each(22,i=>r(674+i*44,0,6,546,ink,.55))+
   r(665,0,20,580,brass)+r(688,0,6,540,ink)+
   r(726,113,828,393,wood,1,14)+r(739,123,801,362,ink,1,8)+
   r(746,132,787,342,tile)+each(5,i=>g(746,132+i*68,r(0,58,787,10,edge)+
    each(10,j=>g(40+78*j,25,r(-38,-25,76,54,ink,.24)+r(-39,-25,4,56,edge)+
     e(0,-14,4,4,brass)+(((i*7+j*5)%9>1||i===2&&j===1)?g(0,0,use('key',0,0),'rotate('+((i*39+j*53)%19-8)+')'):'')+
     r(-22,32,44,13,ink)+t(0,43,101+i*100+j,11,honey,1.5)))))+
   r(745,106,786,20,edge)+r(752,105,778,3,gold)+
   t(1074,64,'MERROW HOTEL',41,honey,12,'Georgia, serif')+
   l('M743 52H813M1342 52H1515',gold,2)+glow(969,81,430,135,lamp,.4)+
   glow(1242,185,349,397,neon,.29)+pendant(1521,52,.78)+porter()
  a+=p('M0 518L673 492H1600V620H0Z',wood)+r(0,614,1600,186,velvet)+
   r(0,605,1600,16,edge)+r(0,602,1600,4,gold)+r(0,643,1600,3,gold,.66)+
   each(12,i=>r(i*149,647,5,153,brass,.35))+
   l('M756 590L1073 569L1042 579L1519 551M699 534L1197 505',gold,2,.22)+glow(1186,548,477,104,lamp,.44)
  // Push bell, flared cast base and a contact reflection in the varnish.
  a+=g(808,547,e(3,13,104,18,ink,.7)+e(0,6,82,13,brass)+r(-83,-1,166,10,edge)+
   e(0,0,83,12,ink)+r(-6,-66,12,28,brass)+e(-1,-65,19,6,brass)+
   p('M-71 -1Q-64 -53 0 -53Q62 -53 71 -1Q17 11 -71 -1Z',brass)+
   l('M-65 -12Q-2 0 66 -12M-58 -27Q-44 -45 -12 -48',ivory,2)+
   e(-27,-34,9,6,ivory,.72)+e(0,21,66,4,gold,.31)+glow(-30,-40,86,55,lamp,.64))
  a+=parcel(1208,575,.96,-3)+
   g(1330,501,p('M88 -51L154 -69L186 -7L100 12Z',fill('suit'))+
    p('M79 -40L100 -53L128 4L93 16Z',linen)+
    p('M104 -27Q79 -43 50 -48Q18 -51 -5 -38L-27 -25L-46 -3Q-50 9 -38 8L-26 -1L-34 10Q-34 22 -17 16Q-20 24 -7 23L10 15Q18 24 37 17L83 11Q96 12 106 1Z',skinHand)+
    p('M-66 22L-42 9L24 -81L15 -87L-51 3Z',gold)+
    p('M-66 22L-59 12L-54 17Z',ink)+l('M-45 2L17 -81',ivory,2,.78)+
    l('M13 -83L21 -77',ox,8)+
    p('M34 -26L-7 -32L-30 -18Q-43 -4 -29 0L-9 -11L9 -9L-10 2Q-21 8 -14 14L8 6L29 -2Z',skinHand)+
    l('M-24 -3L-10 -13L9 -10M-16 13L9 3L25 -2M-4 20L15 12L34 8M29 18L42 13',lipInk,2.4,.83)+
    l('M41 -42Q23 -43 2 -36M-29 -18L-37 -9M-15 5L-19 10','#ffc075',2)+
    e(2,9,5,8,brass))+
   l('M1148 525l20 -6l-8 9l19 -6l8 3l14 -6l-3 5l17 -6l8 5l16 -5M1148 534L1254 528',ox,1.9,.86)
  return a
 }
 const skinHand=paint('hand','e09056 ab5633 7a382c 522329 261b29','d'),lipInk='#3c1720'
 function laundry(){
  const enamel=paint('enamel','739594 365b67 254755 102636','d')
  const fire=paint('fire','fff1af ffb247 eb541d 913120 3d1922','y')
  function dryer(x,n){
   const drum=e(0,0,114,114,blue)+
    each(3,i=>g(0,0,p('M-109 -11Q-100 -87 -35 -102L-12 -75Q-61 -65 -76 -13Z',i===1?jade:slate)+
     l('M-103 -23Q-83 -89 -36 -95',steel,8),'rotate('+(120*i)+')'))+
    p('M-96 23Q-113 -20 -67 -26Q-12 -63 10 -40Q48 -66 67 -26Q104 -32 97 21Q80 96 19 102Q-61 118 -96 23Z',fold)+
    p('M-89 33Q-4 -7 18 -39Q12 -5 55 -20Q74 -21 85 -6Q34 9 43 47L4 80L-41 68Z',linen)+
    l('M-86 27Q-75 18 -52 30Q-18 55 -3 18T66 -16M23 67Q26 44 57 40',jade,5,.61)+
    star(-30,19,1.08)+star(47,60,.77)
   return g(x,379,r(-164,-228,329,523,ink,1,16)+r(-159,-223,318,484,enamel,1,15)+
    r(-146,-204,292,56,blue,1,6)+t(-100,-167,'0'+n,31,ice,3)+
    each(6,i=>r(-45+i*16,-183,11,14,i===4?gold:teal,.9,2))+
    e(104,-175,20,20,steel)+e(104,-175,14,14,ink)+l('M104 -176L112 -184',ivory,3)+
    e(0,5,142,142,ink)+e(0,0,139,139,steel)+e(0,0,124,124,ink)+
    moving(n===1?'drum1':'drum2',drum)+e(0,0,114,114,'#103852',.46)+
    p('M-109 -16Q-86 -108 -17 -110L18 -109L-85 64Z',ice,.16)+
    l('M-86 -53Q-49 -111 30 -99M-101 -14L-90 -45',white,5,.74)+
    r(108,-33,29,70,steel,1,9)+r(113,-25,19,56,slate,1,6)+
    each(7,i=>r(-117,166+i*9,234,6,ink,.8,2))+studs(-144,243)+studs(141,243))
  }
  let a=r(0,113,1600,687,tile)+r(670,0,930,113,tile)+each(27,i=>r(i*64,0,2,606,ink,.5))+
   each(14,i=>r(0,45*i,1600,2,ink,.5))+
   windowPane(20,15,651,111)+
   r(0,126,1600,20,edge)+r(20,109,641,7,steel)+
   each(9,i=>frame(20+i*80,0,17,111))+
   l('M34 -10V45Q34 73 54 73H970Q1000 73 1000 90V304',ink,37)+
   l('M34 -10V45Q34 73 54 73H970Q1000 73 1000 90V304',rust,26)+
   l('M23 -10V45Q24 68 54 67H970Q1000 67 1000 90V304',honey,5,.67)+
   each(6,i=>r(105+i*153,53,21,39,copper,1,3))+
   r(1114,0,56,346,copper)+r(1120,85,130,37,wood)+r(1211,0,45,341,copper)+
   each(4,i=>r(1107,32+i*77,69,23,edge,1,4)+r(1205,52+i*77,58,16,edge,1,4))+
   g(1371,108,e(0,0,83,83,ink)+e(0,0,77,77,copper)+e(0,0,65,65,linen)+
    each(21,i=>g(0,0,l('M0 -56V-46',i>16?ox:ink,i%5===0?4:2),'rotate('+(-110+i*11)+')'))+
    l('M-11 9L41 -28',ox,4)+e(0,0,7,7,brass)+t(0,32,'BAR',13,ink))+
   t(824,112,'LAUNDRY',22,honey,7)+dryer(200,1)+dryer(548,2)
  a+=r(831,185,93,414,copper,1,12)+r(1412,98,117,511,copper,1,18)+
   each(6,i=>r(1402,145+i*70,135,25,wood,1,6))+
   l('M1450 288L1403 128L1259 190L1249 265M1364 146L1180 269',ink,45)+
   l('M1450 282L1403 126L1259 190L1249 265M1364 146L1180 269',steel,28)+
   e(1403,128,34,34,brass)+e(1403,128,19,19,ink)+studs(1403,128)+
   p('M804 327Q810 261 866 254L1002 218L1336 212Q1432 221 1466 324L1433 353H851Z',copper)+
   l('M822 307Q825 269 887 259L1012 229L1333 223',honey,6,.77)+
   each(13,i=>r(976+i*23,249,12,51,ink,.61,6))+
   r(804,321,668,30,edge,1,11)+r(830,345,616,31,fire,1,6)+
   glow(1130,374,531,217)+p('M838 375L755 482H1527L1444 375Z',cone)+
   r(786,460,721,91,edge,1,16)+r(805,452,682,27,copper,1,11)+
   p('M857 424Q962 418 1083 432L1386 420L1441 460Q1243 470 1044 469L1022 577Q963 587 844 576L854 464L813 456Z',linen)+
   each(4,i=>star(1088+i*84,445,.8))+star(938,519,1.78)+
   l('M854 460Q934 470 1042 465M854 562Q950 572 1015 565',ox,2,.74,'7 5')
  const vapour=each(5,i=>g(858+i*135,447,p('M-6 0Q31 -40 -3 -74T-7 -138Q-60 -99 -23 -61Q4 -27 -6 0Z',white,.15)+
   l('M9 -13Q29 -44 -4 -74T-7 -136',ivory,3,.18),'scale(1 '+(.6+i%3*.21)+')'))
  a+=moving('steam',vapour)+p('M0 629L1600 557V800H0Z',velvet)+
   l('M0 629L1600 557',steel,7)+
   g(1337,573,r(-174,-38,356,100,wood,1,5)+r(-175,-38,351,10,brass))+
   parcel(1337,534,1.04,-1)+pendant(775,24,.72)
  return a
 }
 function suite(){
  const pleat=paint('pleat','111825 24475a 306070 173444 0b1729')
  const quilt=paint('quilt','61929c 356974 274f5c 173447 0c1927','d')
  const silk=paint('silk','fff9cd ffc776 e4823a 743625','y')
  const curtain=(x,d)=>g(x,0,each(6,i=>g(i*29,0,
   p('M0 0H48L17 366L49 658L-10 663L-14 361Z',pleat)+
   l('M9 0L-8 357L6 646',teal,1.5,.47)))+
   p('M-20 331L174 350L165 379L-19 356Z',wood)+l('M-18 336L174 354',gold,3)+
   l('M39 344Q15 425 65 388V478',honey,3)+r(55,443,21,43,brass,1,8),'scale('+d+' 1)')
  let a=windowPane(18,15,883,568)+each(4,i=>frame(94+i*248,0,24,592))+
   r(0,89,878,17,blue)+r(0,102,876,3,teal,.6)+
   r(0,503,905,18,blue)+r(0,508,900,4,jade)+r(0,573,930,35,steel)+
   r(879,0,721,618,velvet)+each(16,i=>r(885+i*47,0,3,600,ink,.56))+
   r(0,600,1600,200,velvet)+r(0,0,911,37,wood)+
   curtain(12,1)+curtain(921,-1)+
   g(1199,98,r(-135,-48,270,83,brass,1,10)+r(-131,-44,262,75,blue,1,9)+
    t(-63,3,'ROOM',16,honey,3)+t(49,14,'206',52,ivory,8,'Georgia, serif')+studs(-121,-7)+studs(121,-7))
  // Carved headboard with a row of individually buttoned leather panels.
  a+=r(1052,197,592,347,wood,1,51)+r(1064,210,560,327,brass,1,42)+r(1074,220,546,313,blue,1,36)+
   each(9,i=>g(1086+i*59,232,r(0,0,55,267,tile,1,26)+
    l('M6 120V29Q6 6 25 6',teal,2,.32)+studs(26,72)))+
   l('M1062 214L1066 500M1083 210H1600',gold,3)+
   g(933,499,r(-135,-22,273,171,wood,1,11)+r(-155,-27,309,18,edge)+
    r(-117,6,239,51,ink,.6,6)+r(-114,9,233,44,wood,1,5)+r(-48,24,96,9,brass,1,4))
  const light=e(0,0,102,16,ink,.8)+e(0,-7,86,16,brass)+r(-16,-154,32,147,brass)+
   e(0,-88,34,39,brass)+e(0,-115,31,8,edge)+r(-22,-158,44,34,brass)+
   p('M-120 -142L-226 11H225L120 -142Z',cone)+glow(0,-155,378,314,lamp,.82)+
   p('M-82 -279Q-3 -290 82 -279L129 -142Q0 -122 -129 -142Z',silk)+
   each(17,i=>l('M'+(-79+i*10)+' -278L'+(-124+i*15.5)+' -141',rust,2,.35))+
   e(0,-277,84,8,brass)+e(0,-140,130,14,honey)+e(0,-141,119,9,ivory)+
   e(0,-289,12,17,brass)+l('M79 -132V-33',gold,3,.94,'3 5')+e(79,-29,5,8,brass)
  a+=g(933,463,light)+glow(948,466,213,62,lamp,.62)
  a+=p('M1103 436L1600 445V800H519L564 681Z',wood)+
   p('M1062 424Q1241 410 1600 424V762L562 689Q594 617 1062 424Z',linen)+
   p('M592 657L1600 681V757L554 705Z',fold)+
   g(1316,383,e(10,46,217,34,ink,.53)+
    p('M-205 36Q-181 -7 -163 -68Q-121 -48 -72 -67Q-26 -86 90 -65Q140 -61 183 -69Q182 -4 215 47Q155 35 101 52Q-6 69 -136 45Z',linen)+
    l('M-180 24Q-154 2 -152 -52Q-100 -35 -64 -54Q2 -66 155 -55L192 36',rust,2,.42)+
    l('M-169 30Q-129 6 -115 13M-142 -54L-113 -26M158 -51Q105 -26 82 -30M199 36Q139 12 123 26',slate,3,.25)+
    p('M-47 -31L56 -27L72 26L-49 22Z','#d7b385',.65)+
    l('M-48 -31L55 -27L72 26L-49 22Z',rust,2.4,.81,'4 5')+
    l('M-32 -4L-13 -9L-5 -2L12 -7L24 -3L51 -10',ox,1.8)+
    each(9,i=>l('M'+(-29+i*9)+' -11l4 13',ox,2))+star(131,4,.95),'rotate(-3)')+
   p('M940 480L1600 493V800H433L478 669Q671 553 940 480Z',quilt)+
   each(11,i=>l('M'+(951+i*62)+' 496L'+(505+i*112)+' 708',slate,5,.94))+
   each(4,i=>l('M'+(778-i*101)+' '+(542+i*45)+'L1600 '+(548+i*52),teal,2.4,.29))+
   p('M957 471Q1243 482 1600 482V533Q1129 524 862 503Z',linen)+
   l('M899 496L1600 521',rust,2,.58,'5 5')+
   parcel(1242,644,1.07,2)
  return a
 }
 function elevator(){
  const panel=paint('panel','101425 171f29 16404e 092531 18222a')
  const mirror=paint('mirror','0d1c29/.24 83cecd/.13 7bd7e1/.05 1e353c/.3')
  const door=(x,d)=>g(x,0,r(0,0,489,720,panel)+frame(437,0,48,720)+r(430,0,10,720,brass)+
   each(8,i=>r(i*19+16,0,5,728,brass,.44))+
   l('M185 0V164L291 277V650M206 0V157L311 268V650M402 0V169L333 243V654',gold,3,.85)+
   l('M162 0V175L270 286V661M379 0V158L320 223M275 0V156L315 197L353 156V0',honey,1.5,.79)+
   p('M314 29L338 140L314 180L290 140Z',brass)+
   each(5,i=>g(315,418,p('M-4 0L-10 -128L0 -149L10 -128L4 0Z',brass,.86),'rotate('+(i*18-36)+')'))+
   g(315,417,e(0,0,44,44,ink)+e(0,0,36,36,brass)+e(0,0,31,31,blue)+
    l('M-15 11V-12L0 3L15 -12V11',honey,4))+
   r(448,171,12,384,ivory,1,3)+glow(454,346,71,360,lamp,.78)+
   r(471,0,12,719,brass)+r(486,0,8,721,ink),'scale('+d+' 1)')
  let a=windowPane(475,94,653,556)+r(474,92,654,565,mirror)+
   p('M507 424L721 95H778L518 497ZM710 605L1010 115H1062L765 605Z',white,.065)+
   g(0,[0,94,188][floor],r(467,230,656,16,blue,.81)+r(468,231,659,3,teal,.62))+
   r(466,508,672,23,brass)+r(464,530,673,6,ink)+r(486,603,634,51,tile)+
   each(17,i=>r(502+i*36,622,27,11,ink,.87,2))+
   door(0,1)+door(1600,-1)+r(0,0,1600,32,edge)+
   p('M377 23H1223L1124 157H476Z',velvet)+l('M400 32L487 147H1113L1200 32M447 58H555L616 132H984L1045 58H1152',gold,2.5)+
   l('M491 84H1111',brass,7)+r(486,155,627,6,brass)
  a+=each(3,i=>{
   const on=i===floor
   return g(642+i*158,83,(on?glow(0,0,138,95):'')+e(0,0,55,55,ink)+e(0,0,52,52,brass)+
    e(0,0,46,46,blue)+e(0,0,41,41,on?honey:tile)+
    (on?e(0,-6,35,31,ivory,.43):'')+t(1,18,i,54,on?ink:'#90acae',1,'Georgia, serif'))
  })
  a+=r(1342,130,177,385,ink,1,11)+r(1350,138,161,369,brass,1,8)+r(1361,146,139,353,velvet,1,6)+
   t(1431,188,'MERROW',18,honey,3,'Georgia, serif')+l('M1375 205H1487',gold,1)+
   each(3,i=>g(1430,254+i*85,e(0,3,33,33,ink)+e(0,0,31,31,brass)+e(0,0,26,26,floor===2-i?honey:blue)+
    t(0,8,2-i,23,floor===2-i?ink:ivory,1)+each(1+i,j=>e(-5+j*5,15,1.4,1.4,gold))))+
   each(4,i=>studs(1356+i%2*151,145+(i>>1)*356))+
   r(0,649,1600,151,velvet)+r(0,653,1600,12,brass)+r(0,676,1600,8,edge)+
   p('M448 667L1150 667L1500 800H100Z',tile,.62)+glow(808,668,342,30,neon,.45)+
   g(1312,607,l('M-176 44V-60Q-177 -77 -155 -77H196Q211 -77 211 -54V45',ink,16)+
    l('M-176 44V-60Q-177 -77 -155 -77H196Q211 -77 211 -54V45',brass,9)+
    r(-184,14,403,26,edge,1,8))+parcel(1315,598,.92,1)
  return a
 }
 const style=scene==='press'?'<style>@media (prefers-reduced-motion:no-preference){.'+id('drum1')+',.'+id('drum2')+
  '{transform-box:fill-box;transform-origin:center;animation:'+id('roll')+' 8s linear infinite}.'+id('drum2')+
  '{animation-duration:11s;animation-direction:reverse}.'+id('steam')+'{animation:'+id('rise')+' 4s ease-in-out infinite}}'+
  '@keyframes '+id('roll')+'{to{transform:rotate(360deg)}}@keyframes '+id('rise')+
  '{0%{opacity:0;transform:translateY(7px)}35%{opacity:.92}100%{opacity:0;transform:translateY(-49px)}}</style>':''
 b=({desk:reception,room:suite,press:laundry,lift:elevator})[scene]()
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 800" preserveAspectRatio="none" aria-hidden="true" focusable="false" width="100%" height="100%">'+
  '<defs>'+defs+'</defs>'+style+b+r(0,588,1600,212,shade)+'</svg>'
}
