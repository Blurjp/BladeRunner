// The Inside Seat / Lowmere to South Port. A window-sized, repeatable
// strip for each depth. Haze and the passenger-side glass stay in place.
// Pass a distinct uid for each simultaneous window in the document.
export function city55(weather=0,uid='sky'){
 const mode=Number.isInteger(weather)&&weather>=0&&weather<=4?weather:0
 const prefix='eb55'+Array.from(String(uid),c=>c.codePointAt(0).toString(36)).join('_')+'-'
 const id=name=>prefix+name,fill=name=>'url(#'+id(name)+')'
 const mist=mode===1,snow=mode===3,wind=mode===2,wet=mode===0
 let seed=854055
 const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed*n/4294967296)}
 const rect=(x,y,w,h,c,a=1)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'" opacity="'+a+'"/>'
 const path=(d,c,a=1)=>'<path fill="'+c+'" opacity="'+a+'" d="'+d+'"/>'
 const line=(d,c,w=1,a=1,dash='')=>'<path fill="none" d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" opacity="'+a+'"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>'
 const use=(k,x=0,y=0)=>'<use href="#'+id(k)+'" x="'+x+'" y="'+y+'"/>'
 const group=(x,y,kids,transform='')=>'<g transform="translate('+x+' '+y+') '+transform+'">'+kids+'</g>'
 const lit=(x,y,rx,ry,c,a=1)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+fill(c)+'" opacity="'+a+'"/>'
 const words=(x,y,size,c,str,spacing=2)=>'<text x="'+x+'" y="'+y+'" fill="'+c+'" font-family="Arial, sans-serif" font-weight="700" font-size="'+size+'" letter-spacing="'+spacing+'">'+str+'</text>'
 let defs='',style=''
 const define=(k,inner)=>{defs+='<g id="'+id(k)+'">'+inner+'</g>'}
 function gradient(name,stops,type='v'){
  const tag=type==='r'?'radialGradient':'linearGradient'
  defs+='<'+tag+' id="'+id(name)+'"'+(type==='v'?' x2="0" y2="1"':'')+'>'+
   stops.map(([u,c,a=1])=>'<stop offset="'+u+'" stop-color="'+c+'" stop-opacity="'+a+'"/>').join('')+'</'+tag+'>'
 }
 const ink='#07151e',deep='#102631',blue='#213f50',cold='#82e4ed',frost='#d6ffff',honey='#ffba64',fire='#ff6930'
 gradient('sky',[[0,snow?'#213448':'#071524'],[.27,'#204159'],[.54,'#3a7887'],[.8,'#182f3f'],[1,ink]])
 gradient('face',[[0,'#102732'],[.09,'#234553'],[.17,'#122b39'],[.96,'#091b29'],[1,'#315968']],'h')
 gradient('side',[[0,'#08131e'],[.56,'#101f2d'],[1,'#132838']],'h')
 gradient('bay',[[0,'#163546'],[.47,'#30606a'],[.57,'#1a4451'],[1,'#091e2f']])
 gradient('shaft',[[0,'#b0f5ff',.29],[1,'#7cc9ec',0]])
 gradient('metal',[[0,'#54727a'],[.08,'#253841'],[.87,'#0f202d'],[1,'#3b525c']])
 gradient('rail',[[0,'#86ffff',0],[.36,'#94f2ff',.26],[.88,'#adefff',.86],[1,'#ffffff',0]],'h')
 gradient('sunset',[[0,'#ff833f',0],[.26,'#ff9756',.42],[.93,'#ffad72',1],[1,'#feedbc',0]],'h')
 gradient('vignette',[[.36,ink,0],[.8,'#030d16',.15],[1,'#020a11',.41]],'r')
 gradient('veil',[[0,'#1d435b',0],[.34,'#91c7cc',.42],[.56,'#69c3ca',.94],[.85,'#294b5e',.55],[1,'#132637',0]])
 gradient('base',[[0,'#0a1d29',0],[1,'#050d18',.91]])
 for(const [key,c] of [['aqua','#42dbea'],['amber','#ff722b'],['haze','#9cd8e6'],['ruby','#ff432c']])
  gradient(key,[[0,c,.94],[.11,c,.69],[.39,c,.29],[.7,c,.09],[1,c,0]],'r')
 function drift(k,dx,dy,seconds,lag=0){
  const name=id(k)
  style+='.'+name+'{animation:'+name+' '+seconds+'s linear -'+lag+'s infinite}@keyframes '+name+
   '{from{transform:translate(0,0)}to{transform:translate('+dx+'px,'+dy+'px)}}'+
   '@media(prefers-reduced-motion:reduce){.'+name+'{animation:none}}'
 }
 function ribbon(k,body,seconds,right=false){
  const stride=right?-1440:1440
  define(k,body)
  drift(k+'Track',-stride,0,seconds)
  return '<g class="'+id(k+'Track')+'">'+[-1,0,1,2].map(i=>use(k,stride*i)).join('')+'</g>'
 }
 // Consolidating the lights by tint keeps the moving strips small.
 function windows(k,pitch,rows,palette){
  const w=pitch*9,h=rows*9,layers=palette.map(()=>'')
  for(let i=0;i<9;i++)for(let j=0;j<9;j++){
   const t=rand(13),index=t<4?0:t<7?1:t<8?2:t===12?3:-1
   if(index>=0)layers[index]+='M'+(i*pitch+1)+' '+(j*rows+1)+'h'+(pitch-2)+'v'+Math.max(1,Math.floor(rows*.44))+'h-'+(pitch-2)+'z'
  }
  defs+='<pattern id="'+id(k)+'" patternUnits="userSpaceOnUse" width="'+w+'" height="'+h+'">'+
   layers.map((d,i)=>path(d,palette[i])).join('')+'</pattern>'
 }
 windows('homes',6,8,['#294857','#3b7782','#9dcecf','#ea985e'])
 windows('office',4,5,['#396275','#538491','#f9bb85','#bbf4eb'])
 windows('loft',12,13,['#1a3949','#31515a','#7dc0bd','#d38a61'])
 define('mast',path('M-8 0L-1-12V-49H1V-12L8 0Z',deep)+
  line('M-4-25H4M-5-20H5M-3-32H3','#456878',1.7)+lit(0,-49,11,8,'ruby')+rect(-1,-50,2,2,'#ffb099'))
 define('lamp',path('M0 0V-22L7-25H19V-23H8L2-21V0Z',ink)+
  path('M10-23H19L34 1H-4Z',fill('shaft'))+lit(15,-23,46,24,'amber',.63)+rect(9,-24,11,2,'#ffe5ae'))
 define('pad',path('M0 0L21 12H76L99 0Z',deep)+line('M1 0H98',cold,1.4,.85,'10 2 2 2')+
  line('M8 2L22 9H74L89 2M26 5H70','#537781',1.5)+rect(14,-3,3,2,fire)+rect(84,-3,3,2,fire))
 let horizon='',block='',front=''
 for(let layer=0;layer<2;layer++){
  let mass=''
  for(let x=0;x<1440;){
   const w=15+rand(54),y=96+97*layer+rand(174)+Math.floor(39*Math.sin(x*.014))
   let tower=rect(0,0,w,550-y,layer?'#254558':'#2c5364')+
    rect(4,7,w-8,448-y,fill('office'),.31)+rect(0,0,2,488-y,'#b6e9ec',.15)
   if(rand(3))tower+=rect(5,-13,w-8,13,blue)+use('mast',Math.floor(w*.62),-12)
   else tower+=line('M3 5h'+(w-4),rand(2)?frost:honey,2,.63,'7 2')
   mass+=group(x,y,tower)
   x+=w+rand(6)
  }
  horizon+='<g opacity="'+(layer?.77:.63)+'">'+mass+'</g>'
 }
 // The orange heat exchanger hangs from an old pump stack. Twin rails
 // below its lantern give the distant city a persistent point of reference.
 let stack=path('M-61 510L-34 99L-18 67L-11 4H14L25 64L45 113L70 510Z',fill('face'))+
  path('M14 4L25 64L45 113L70 510H7L4 4Z',fill('side'))+
  line('M-47 376L-21 117V78L-13 65V6M-35 364L-12 104V65',cold,2,.71,'47 9 1 6')+
  line('M21 114L31 426M27 129L38 444M34 139L46 429','#4e785f',2,.75,'6 6')+
  use('mast',0,7)+use('mast',-20,79)+lit(1,104,242,183,'amber',.55)
 for(const h of [69,84,112,161,224])stack+=group(-50,h,use('pad'))
 for(let j=0;j<6;j++){
  const y=78+8*j
  stack+='<ellipse cx="1" cy="'+y+'" rx="94" ry="14" stroke="'+(j===1||j===5?'#ffe7ad':fire)+'" fill="none" stroke-width="'+(j===1?3:1.6)+'"/>'
 }
 stack+=lit(0,104,160,81,'amber',.68)+lit(-84,103,44,13,'amber')+
  rect(-32,135,65,13,deep)+words(-28,145,10,'#ffd6a8','P  /  09',2)
 horizon+=group(762,40,stack)
 let pipes=''
 for(let i=0;i<3;i++)pipes+=line('M0 '+(345+i*6)+'H1440',blue,4)
 for(let i=0;i<23;i++)pipes+=rect(i*64,347,4,140,blue)
 horizon+=pipes+line('M0 341H1440',honey,1.8,.86,'11 53')
 function highrise(x,y,w,n){
  const r=w-19,c=n%2?cold:honey
  let b=rect(0,0,w,564-y,fill('face'))+rect(r,0,19,564-y,fill('side'))+
    rect(4,-10,w-19,11,deep)+rect(9,-21,17,12,blue)+use('mast',r-6,-6)+
    rect(4,11,r-9,499-y,fill(n%2?'homes':'office'),.78)+
    line('M5 6H'+r+'V'+(483-y),c,1,.7)+line('M'+(r+4)+' 4v'+(457-y),cold,1,.56,'12 18')
  for(let i=29;i<503-y;i+=39){
   b+=rect(-3,i,w+6,6,fill('metal'))+rect(-1,i+6,w+3,4,ink,.6)
   if(rand(4)===0)b+=rect(2,i+1,r-2,1.5,c,.81)
  }
  for(let i=22;i<r-5;i+=24)b+=rect(i,0,4,511-y,deep,.86)
  if(n===2||n===9){
   b+=rect(r-18,26,34,167,ink)+rect(r-15,29,28,160,n===2?'#81372e':'#145562')+
    line('M'+(r-16)+' 29h30v161h-30z',c,1.5)+lit(r,105,66,174,n===2?'amber':'aqua',.64)
   const name=n===2?'HOTEL':'BATHS'
   for(let j=0;j<5;j++)b+=words(r-10,51+31*j,20,frost,name[j])
  }
  if(n===3||n===8)b+=group(-20,37,use('pad'),'scale(1.6 1.4)')
  return group(x,y,b)
 }
 const towers=[[26,134,87],[122,221,78],[205,50,116],[331,205,137],[474,277,76],[555,318,69],
  [649,369,76],[827,351,91],[943,241,122],[1102,113,99],[1215,194,124],[1351,196,82]]
 towers.forEach(([x,y,w],n)=>block+=highrise(x,y,w,n))
 // Pontoon transit, reflected in breaks across the water.
 block+=rect(0,441,1440,121,fill('bay'))+rect(0,431,1440,11,fill('metal'))+
  line('M0 430H1440',honey,2,.9,'7 31 22 5')+line('M0 420H1440',deep,1.2)
 let pavement=''
 for(let i=0;i<30;i++){
  const x=15+i*48
  pavement+='M'+x+' 419v14'
  if(i%3!==0)block+=lit(x,443,4+rand(14),148,rand(2)?'amber':'aqua',.56)
 }
 block+=line(pavement,deep,2)
 for(let i=0;i<130;i++)block+=rect(rand(1440),448+rand(100),5+rand(58),1,i%3?ink:frost,.29)
 let bus=path('M-34 0L-23-6H11L24-4L35 2L19 6H-25Z',ink)+path('M-16-5H11L26 0H-18Z','#75d6da')+
  line('M-14-5V0M-7-5V0M0-5V0M7-5V0M14-5V0',deep,2)+rect(-28,3,47,1,fire)+
  rect(-97,-1,64,2,fill('sunset'))+lit(-33,0,18,9,'amber')+rect(28,1,8,2,frost)+lit(32,1,38,11,'aqua')
 for(const x of [-21,16])bus+=rect(x,6,8,2,cold)+path('M'+x+' 8h8l4 16h-16z',fill('shaft'))
 define('cab',bus)
 const convoy=group(398,168,use('cab'),'scale(.61)')+group(602,161,use('cab'),'scale(.34)')+
  group(1300,117,use('cab'),'scale(.47)')+group(58,105,use('cab'),'scale(.32)')
 const local=group(917,278,use('cab'),'scale(-1.04 1.04)')+group(1186,283,use('cab'),'scale(-.65 .65)')+
  group(219,359,use('cab'),'scale(-.71 .71)')
 // The elevated line below the coach. Its repeated supports stay below
 // eye level so the street never obscures the low central skyline.
 front+=rect(0,480,1440,30,fill('metal'))+rect(0,520,1440,7,ink)+rect(0,494,1440,3,fire)+
  line('M0 461H1440M0 470H1440',ink,1.5)
 let rail=''
 for(let i=0;i<40;i++)rail+='M'+i*36+' 459v24M'+i*36+' 509l28 13'
 front+=line(rail,ink,3)
 for(let i=0;i<6;i++){
  const x=240*i
  front+=group(x+34,0,path('M-41 510H89L49 554L40 695H3L-1 554Z',ink)+
   path('M-27 517H78L41 547H7Z',blue)+rect(8,549,9,113,deep)+use('lamp',21,479))+
   use('lamp',x+175,479)+lit(x+96,496,173,21,'amber',.64)
 }
 front+=rect(0,580,1440,100,ink)+rect(0,578,1440,4,blue)+rect(0,590,1440,64,fill('loft'))+
  line('M0 559Q240 630 480 559Q720 630 960 559Q1200 630 1440 559',ink,4)
 const weatherVeil=[.28,.73,.11,.45,.075][mode]
 let out=rect(0,0,1440,680,fill('sky'))+lit(680,187,873,260,'haze',.46)+lit(1088,107,288,203,'amber',.37)+
  lit(332,319,478,307,'aqua',.22)+ribbon('distant',horizon,wind?106:162)+
  rect(0,0,1440,680,fill('veil'),weatherVeil+.22)+ribbon('air',convoy,22,true)+
  ribbon('quay',block,52)+rect(0,25,1440,681,fill('veil'),weatherVeil)+
  ribbon('express',local,9.2)+ribbon('road',front,16)+rect(0,460,1440,220,fill('base'))
 if(wet||wind||snow){
  const dx=wind?-248:snow?-45:-106,dy=snow?238:308
  for(let row=0;row<2;row++){
   let d=''
   const count=snow?104:wind?17:56
   for(let i=0;i<count;i++){
    const k=1+rand(3)+row
    d+='M'+rand(1800)+' '+rand(dy)+'l'+(snow?'0 1':wind?'-'+(11*k)+' '+(4*k):'-'+k+' '+(3*k))
   }
   const name='weather'+row
   define(name,line(d,frost,snow?row+1.5:row*.4+.55,snow?.54:wind?.11:.25))
   drift(name+'Track',dx,dy,snow?7.2-row*3.1:wind?.79-row*.22:.66-row*.27)
   out+='<g stroke-linecap="round" class="'+id(name+'Track')+'">'
   for(let n=-1;n<4;n++)out+=use(name,0,n*dy)
   out+='</g>'
  }
 }
 if(wet){
  let beads=''
  for(let i=0;i<80;i++){
   const x=rand(1440),y=rand(680),r=1+rand(3)
   beads+='M'+x+' '+y+'q-'+r+' '+r+' -'+(2*r)+' 0'
  }
  out+=line(beads,frost,1.1,.24)
 }
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 680" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">'+
  '<defs>'+defs+'<style>'+style+'</style></defs>'+out+rect(0,0,1440,680,fill('vignette'))+'</svg>'
}
