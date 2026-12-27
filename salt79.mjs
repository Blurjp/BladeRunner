// Salt Steps, a tiled public waiting room beneath the night laundry.
// Metres from the centre of the south-bank doorway, looking down -Z.
import * as T from 'three'

export const origin79=[-42,.155,-12.5]
export const shots79={
 gallery79:{eye:[-45.717,1.892,-16.286],target:[-46,1.478,-18.116],width:2.92},
 chute79:{eye:[-38.214,1.799,-16.354],target:[-38,1.654,-18.17],width:2.86}
}
const P=Math.PI,H=P/2,B=[-1,1],PI2=2*P
const soot=0x101619,coal=0x1d292e,slate=0x425057,steel=0x748080,nickel=0xbbbcb1,
 brass=0xc09759,bronze=0x956239,copper=0xbc7244,umber=0x5a2e1e,oxblood=0x712b23,
 enamel=0x176264,lake=0x289394,deep=0x163d41,ivory=0xdddbc9,flour=0xb8b2a0,
 clay=0x994631,red=0xd34827,amber=0xffb64c,milk=0xffedcd,ice=0x70dff9,green=0x86ffd5
const modes={still:[0,0,0],call:[0,.29,1],carry:[1,.74,2],flood:[2,1,0]}
const marks=['COIN','HEM','EYE']

function paint(w,h,render){
 const a=globalThis.document?.createElement?.('canvas')
 if(!a)return null
 a.width=w;a.height=h
 const g=a.getContext?.('2d')
 if(!g)return null
 let seed=798139
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 render(g,rand)
 const map=new T.CanvasTexture(a)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return map
}
function rect(c,col,x,y,w,h){c.fillStyle=col;c.fillRect(x,y,w,h)}
function spot(c,col,x,y,r){
 c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,PI2);c.fill()
}
function stroke(c,col,width,...p){
 c.lineWidth=width;c.strokeStyle=col;c.beginPath();c.moveTo(p[0],p[1])
 for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
 c.stroke()
}
function print(c,s,x,y,h,w,col,font='sans-serif',align='center'){
 c.fillStyle=col;c.textAlign=align;c.textBaseline='middle'
 c.font='bold '+h+'px '+font;c.fillText(s,x,y,w)
}
function aging(c,r,w,h,n){
 for(let j=0;j<n;j++)rect(c,j%2?'#1712102c':'#ffefd42d',w*r(),h*r(),.5+3*r(),.6+1.7*r())
 for(let j=0;j<n/54;j++){
  const x=w*r(),y=h*r(),u=r()
  stroke(c,u>.5?'#24140d1e':'#fff5dc19',.4+1.4*r(),x,y,x+1.8*r(),y+39*r())
 }
}
// Cobalt enamel type, the laundry's folded wave logo, and a former bus map.
// Sixteen plates, each 1024 x 256 with an outer gutter.
function titles(){
 const dark='#122d34',cream='#ffeec7',sky='#83ecf9',orange='#fdae54'
 return paint(2048,2048,(c,r)=>{
  const names=[
   ['SALT STEPS','SOUTH BANK     /     LOWER GALLERY'],
   ['NIGHT LAUNDRY','WASH   •   PRESS   •   MEND'],
   ['BUS STOP CLOSED','PLEASE USE THE PIER'],
   ['LAUNDRY SERVICE','REPAIRS     /     FINISHED WORK'],
   ['CHANGE DRUM','TURN ONE NOTCH AT A TIME'],
   ['SERVICE CHUTE','PULL ONCE FOR NIGHT STAFF'],
   ['STREET EXIT','LOW TIDE    /    WEST PIER'],
   ['LAST COLLECTION','LEAVE THE TICKET IN YOUR COAT'],
   ['COIN','01'],['HEM','02'],['EYE','03'],
   ['SUPPLY','MAIN SWITCH'],
   ['SOUTH BANK','SALT STEPS    /    FORMER STOP'],
   ['KEEP CLEAR','INSPECTION ACCESS'],
   ['RETURN','UNCLAIMED CHANGE'],
   ['MENDING','HEMS     /     CUFFS     /     LININGS']
  ]
  names.forEach(([a,b],i)=>{
   const light=[0,4,5,8,9,10,13].includes(i),reverse=i===2,small=i>=8&&i<=10
   const bg=reverse?'#833321':light?'#daccab':dark
   const fg=light?dark:cream,trim=light?'#863923':reverse?cream:i%2?sky:orange
   c.save();c.translate(i%2*1024,Math.floor(i/2)*256)
   c.beginPath();c.rect(0,0,1024,256);c.clip()
   rect(c,bg,0,0,1024,256)
   c.strokeStyle=trim;c.lineWidth=5;c.strokeRect(20,18,984,220)
   for(const x of [39,985])for(const y of [38,218]){
    spot(c,'#564839',x,y,6);stroke(c,'#dbc690',2,x-3,y-2,x+3,y+2)
   }
   if(i===12){
    print(c,a,50,73,70,389,cream,'sans-serif','left')
    print(c,b,54,126,23,396,orange,'monospace','left')
    stroke(c,sky,9,64,186,316,186,437,67,931,67)
    stroke(c,orange,9,437,68,522,174,960,174)
    for(const [x,y,t] of [[99,186,'PIER'],[311,186,''],[539,67,'TERRACE'],[798,67,'CINEMA'],[650,174,'SALT STEPS'],[907,174,'END']]){
     spot(c,cream,x,y,14);spot(c,dark,x,y,7)
     if(t)print(c,t,x,y+(y<150?36:33),22,146,cream,'monospace')
    }
    stroke(c,'#e95b3c',6,629,153,671,195);stroke(c,'#e95b3c',6,629,195,671,153)
   }else if(small){
    print(c,b,161,136,105,166,trim,'monospace')
    rect(c,trim,286,56,6,144)
    print(c,a,630,133,164,594,fg)
   }else{
    if(i%2){
     for(let j=-1;j<=1;j++)stroke(c,trim,13,65,130+j*34,124,108+j*34,184,131+j*34,233,107+j*34)
    }else{
     rect(c,trim,75,65,129,108)
     rect(c,bg,88,78,103,49)
     for(const x of [100,179]){spot(c,bg,x,150,11);spot(c,trim,x,181,12)}
    }
    print(c,a,594,99,i===0?130:100,716,fg)
    print(c,b,594,190,37,712,trim,'monospace')
   }
   aging(c,r,1024,256,2430)
   c.restore()
  })
 })
}
// Fired brick shares a paint map with a lower band of glazed tile.
// Randomized joints and edge salts stay in the same place on reload.
function cladding(){
 return paint(2048,2048,(c,r)=>{
  rect(c,'#534843',0,0,2048,1024)
  for(let y=0;y<16;y++)for(let x=-1;x<16;x++){
   const a=x*128+(y%2)*64,b=y*64,v=Math.floor(r()*35)
   rect(c,'rgb('+(111+v)+','+(53+v)+','+(38+v)+')',a+2,b+2,124,59)
   rect(c,'#ffc8a423',a+3,b+2,121,2)
   rect(c,'#180d0959',a+3,b+58,121,3)
   for(let j=0;j<10;j++)rect(c,j%2?'#2a100d1f':'#e4c0af19',a+5+r()*88,b+6+r()*44,23*r(),5*r())
   if(r()<.24)stroke(c,'#321e1b45',1.8,a+57,b+4,a+65,b+28,a+53,b+33,a+69,b+60)
  }
  rect(c,'#283638',0,1024,2048,1024)
  for(let y=0;y<12;y++)for(let x=0;x<24;x++){
   const w=2048/24,a=x*w,b=1024+y*w,v=Math.floor(r()*26)
   const green=y===2||y===9||y>=10
   const col=green?[22+v,80+v,80+v]:[155+v,152+v,130+v]
   rect(c,'rgb('+col.join(',')+')',a+1,b+1,w-2,w-2)
   rect(c,'#fff5d453',a+3,b+3,w-7,2)
   rect(c,'#efffff24',a+2,b+3,2,w-8)
   rect(c,'#130d0d33',a+5,b+w-5,w-9,3)
   if(r()<.19)stroke(c,'#17222259',1.4,a+4,b+8,a+35,b+26,a+30,b+37,a+62,b+73)
  }
  for(let i=0;i<99;i++){
   const x=2048*r(),y=2048*r()
   for(let k=0;k<10;k++)rect(c,'#42180011',x+r()*17,y,r()*7,163*r())
  }
  aging(c,r,2048,2048,68000)
 })
}
function pavement(){
 return paint(2048,1024,(c,r)=>{
  rect(c,'#1e2c2f',0,0,2048,1024)
  c.save();c.scale(2048/14,2048/14)
  for(let i=0;i<40;i++)for(let j=0;j<20;j++){
   const k=Math.floor(78+r()*17)
   rect(c,'rgb('+k+','+(k+9)+','+(k+11)+')',.35*i,.35*j,.341,.341)
   rect(c,'#e4ecea25',.35*i,.35*j,.338,.009)
  }
  for(const s of B){
   const x=7+s*4
   for(let j=0;j<2;j++){
    const y=5.45+j*.14
    stroke(c,j?'#dca66c':'#1c3b3b',j?.037:.105,7+.25*s,6.95,7+.25*s,y,x,y-2.7,x,1.77)
   }
   for(let i=-5;i<=5;i++){
    rect(c,'#1b393d',x+i*.248,2.18,.181,.178)
    spot(c,'#d3a15c',x+i*.248+.089,2.27,.048)
   }
   c.save();c.translate(x,1.077);c.scale(1,.631)
   const grad=c.createRadialGradient(0,0,.35,0,0,2.27)
   grad.addColorStop(0,'#061019f2');grad.addColorStop(.56,'#06161ab9');grad.addColorStop(1,'#03111a00')
   rect(c,grad,-2.4,-2.4,4.8,4.8);c.restore()
  }
  for(const [x,y,w,h,colour] of [[.54,2.84,.36,4.3,'#db854f2b'],[13.35,4.12,.4,4.3,'#2c98ae45'],[10.7,2.8,.9,2.6,'#87cdec46'],[3.21,3.12,.76,2.18,'#ffa55440'],[7,6.29,1.38,1.93,'#8bd1ee2f']]){
   for(let j=0;j<420;j++){
    const k=(r()-.5)*2
    rect(c,colour,x+k*w,y+(r()-.5)*h*(1-k*k),.28*r(),.023*r())
   }
  }
  for(const x of [1,13])for(let j=0;j<6;j++){
   const y=.74+j*.944
   rect(c,'#172326',x-.092,y,.184,.891)
   for(let k=0;k<15;k++)rect(c,'#626b66',x-.08,y+.032+k*.057,.16,.018)
  }
  c.restore()
  aging(c,r,2048,1024,44212)
 })
}

export function makeSalt79(){
 const root=new T.Group(),owned=new Set(),bins=new Map(),surfaces=new Map()
 root.position.set(...origin79);root.name='Salt Steps'
 const solids=[[-49,-43.5,-12.75,-12.5],[-40.5,-35,-12.75,-12.5],
  [-49,-48.72,-19.5,-12.75],[-35.28,-35,-19.5,-12.75],[-48.72,-35.28,-19.5,-19.25],
  [-47.7,-44.3,-19.25,-17.9],[-39.7,-36.3,-19.25,-17.9]]
 const own=x=>{if(x)owned.add(x);return x}
 const material=(name,opts,basic=false)=>own(Object.assign(basic?new T.MeshBasicMaterial(opts):new T.MeshStandardMaterial(opts),{name}))
 const atlas=own(titles()),mural=own(cladding()),floorMap=own(pavement())
 const wall=material('Glaze',{map:mural,color:mural?0xffffff:0x745344,roughness:.57,emissive:0x110b0a})
 const floor=material('Terrazzo',{map:floorMap,color:floorMap?0xffffff:slate,roughness:.29,metalness:.19})
 const paintwork=material('Cast iron',{roughness:.6,metalness:.21,emissive:0x0a0d0e})
 const metal=material('Burnished',{roughness:.33,metalness:.58,emissive:0x100d0b})
 const glass=material('Wire glass',{transparent:true,side:T.DoubleSide,depthWrite:false,opacity:.19,roughness:.31})
 const lamp=material('Opal',{},true),sign=material('Lettering',{map:atlas},true)
 const cube=own(new T.BoxGeometry()),plane=own(new T.PlaneGeometry()),cyl=own(new T.CylinderGeometry(.5,.5,1,24))
 const hoop=own(new T.TorusGeometry(.5,.036,7,34)),ball=own(new T.SphereGeometry(.5,10,6)),tmp=new T.Object3D()
 let group=root
 function part(name,x,y,z){
  const o=new T.Group();o.name=name;o.position.set(x,y,z);root.add(o);return o
 }
 function put(g,m,c,x,y,z,a,b,d,rx=0,ry=0,rz=0){
  const key=g.id+'/'+m.id+'/'+group.id
  if(!bins.has(key))bins.set(key,{g,m,group,items:[]})
  tmp.position.set(x,y,z);tmp.rotation.set(rx,ry,rz,'YXZ');tmp.scale.set(a,b,d);tmp.updateMatrix()
  bins.get(key).items.push([tmp.matrix.clone(),new T.Color(c)])
 }
 const box=(...a)=>put(cube,paintwork,...a),metalBox=(...a)=>put(cube,metal,...a),lit=(...a)=>put(cube,lamp,...a)
 const rod=(c,x,y,z,d,h,rx=0,rz=0)=>put(cyl,metal,c,x,y,z,d,h,d,rx,0,rz)
 const ring=(c,x,y,z,d,rx=0,ry=0)=>put(hoop,metal,c,x,y,z,d,d,d,rx,ry)
 const oval=(c,...a)=>put(ball,paintwork,c,...a)
 // Arbitrary tiled faces and brick arch stones share one buffer per material.
 function face(m,c,a,b,d,e,u=0,v=0,w=1,h=1){
  if(!surfaces.has(m))surfaces.set(m,{xyz:[],uv:[],color:[],index:[]})
  const row=surfaces.get(m),i=row.xyz.length/3,t=new T.Color(c)
  for(const p of [a,b,d,e]){row.xyz.push(...p);row.color.push(t.r,t.g,t.b)}
  row.uv.push(u,v,u+w,v,u+w,v+h,u,v+h)
  row.index.push(i,i+1,i+2,i,i+2,i+3)
 }
 function flat(m,x,y,z,w,h,angle,...uv){
  const a=w*.5*Math.cos(angle),b=-w*.5*Math.sin(angle)
  face(m,0xffffff,[x-a,y-h/2,z-b],[x+a,y-h/2,z+b],[x+a,y+h/2,z+b],[x-a,y+h/2,z-b],...uv)
 }
 const plate=(k,x,y,z,w,h,a=0)=>flat(sign,x,y,z,w,h,a,(k%2+.009)/2,1-((k>>1)+.946)/8,.491,.1115)
 const tiles=(x,y,z,w,h,a=0,brick=false)=>flat(wall,x,y,z,w,h,a,.003,brick?.503:.003,.994,.494)
 function arch(x,y,z,rx,ry,t,n,col){
  const pt=(a,r,d=0)=>[x+(rx+r)*Math.cos(a),y+(ry+r)*Math.sin(a),z+d]
  for(let j=0;j<n;j++){
   const a=(j+.019)*P/n,b=(j+.981)*P/n,c=col[j%col.length],k=j===Math.floor(n/2)
   const dz=k?.047:.008
   face(paintwork,c,pt(a,0,dz),pt(a,t,dz),pt(b,t,dz),pt(b,0,dz))
   face(paintwork,umber,pt(a,0,-.117),pt(a,0,dz),pt(b,0,dz),pt(b,0,-.117))
   face(paintwork,bronze,pt(b,0,dz),pt(b,t,dz),pt(b,t,-.117),pt(b,0,-.117))
  }
 }
 box(coal,0,-.102,-3.5,14,.197,7)
 put(plane,floor,0xffffff,0,0,-3.5,14,7,1,-H)
 box(coal,0,6.115,-3.5,14,.242,7)
 box(coal,0,3,-6.883,14,6,.234)
 const doors=[]
 for(const s of B){
  box(coal,s*6.874,3,-3.5,.252,6,7)
  box(deep,s*4.25,.392,-.133,5.50,.784,.224)
  for(const x of [1.638,4.105,6.732]){
   const width=x===1.638?.276:.377
   box(deep,s*x,1.935,-.122,width,3.87,.244)
   for(const j of [-1,0,1])metalBox(j?bronze:brass,s*x+.088*j,1.734,-.008,.032,3.373,.036)
   for(const y of [.221,.452,2.35,3.011])metalBox(copper,s*x,y,-.013,width,.065,.054)
  }
  for(let j=0;j<6;j++){
   const x=s*(1.833+j*.904)
   metalBox(soot,x,1.978,-.109,.071,2.388,.118)
   if(j===5)continue
   put(plane,glass,0xa6ccd3,x+s*.45,1.99,-.173,.903,2.425,1)
   for(const y of [1.302,2.671])metalBox(slate,x+s*.45,y,-.177,.893,.053,.079)
  }
  metalBox(bronze,s*4.25,.789,-.12,5.494,.049,.231)
  tiles(s*4.25,.391,-.016,5.484,.731)
  plate(s<0?12:7,s*4.261,2.091,-.022,2.12,.56)
  lit(milk,s*1.586,1.665,.014,.039,2.981,.027)
  group=part('Salt leaf '+s,0,0,0);doors.push(group)
  put(plane,glass,0x9cd6df,0,1.546,-.104,1.44,3.052,1)
  for(const k of B)metalBox(brass,.722*k,1.55,-.104,.052,3.082,.061)
  for(const y of [.089,1.159,3.011])box(deep,0,y,-.104,1.49,.132,.086)
  for(let i=-3;i<=3;i++)lit(amber,i*.192,1.16,-.104,.115,.029,.108)
  group=root
 }
 // The working laundry looks onto the road over the old canopy.
 box(soot,0,3.325,-.116,13.97,.45,.231)
 box(deep,0,3.582,.702,13.964,.173,1.686)
 metalBox(bronze,0,3.55,1.534,13.98,.192,.109)
 lit(amber,0,3.565,1.59,13.93,.029,.015)
 for(let j=-5;j<=5;j++){
  const x=j*1.306
  metalBox(deep,x,3.422,.666,.108,.15,1.611)
  if(j<5)lit(j===3?ice:milk,x+.653,3.471,1.013,1.115,.032,.072)
 }
 box(soot,0,3.331,.039,4.764,.438,.121)
 plate(0,0,3.336,.106,4.697,.407)
 for(const s of B)plate(s<0?4:5,4.586*s,3.339,.011,3.198,.321)
 plate(6,0,3.312,-.24,3.115,.372,P)
 box(deep,0,4.84,-.759,13.97,2.423,.125)
 box(soot,0,5.79,-.107,14,.687,.199)
 metalBox(steel,0,5.772,.017,10.746,.616,.069)
 plate(1,0,5.772,.056,10.62,.576)
 const washers=part('Laundry spin',0,0,0)
 for(let j=0;j<8;j++){
  const x=(j-3.5)*1.66
  box(j===3?lake:flour,x,4.473,-.381,1.534,1.61,.535)
  box(deep,x,5.072,-.104,1.412,.295,.044)
  lit(j===4?amber:green,x-.417,5.074,-.073,.351,.077,.039)
  for(let i=0;i<4;i++)rod(i===0?red:nickel,x+.171+i*.126,5.079,-.047,.068,.064,H)
  rod(soot,x,4.321,-.09,1.119,.097,H)
  ring(nickel,x,4.321,-.021,1.015)
  ring(brass,x,4.321,.008,.867)
  if(j===4)group=washers
  for(let k=0;k<3;k++){
   const a=k*PI2/3+j*.37
   oval([enamel,ivory,clay][k],(j===4?0:x)+.169*Math.cos(a),(j===4?0:4.321)+.157*Math.sin(a),-.037,.396,.265,.13,0,0,a)
  }
  group=root
  put(plane,glass,0x7bc8e0,x,4.498,.096,1.532,1.661,1)
  for(const s of B)metalBox(deep,x+s*.805,4.513,.044,.055,1.879,.156)
 }
 washers.position.set(.83,4.321,0)
 for(const s of B){
  for(let j=0;j<4;j++)metalBox(slate,s*6.186,5.553+j*.14,.031,1.44,.061,.118,.24)
  lit(ice,s*3.479,5.422,.039,6.802,.041,.066)
 }
 // A shallow elliptical brick vault. Four raised courses with staggered keys.
 for(let k=0;k<4;k++)for(let j=0;j<30;j++){
  const a=P*(1-j/30),b=P*(1-(j+1)/30),z=-6.74+k*1.515
  const p=(t,q)=>[6.72*Math.cos(t),3.17+2.613*Math.sin(t),q]
  face(wall,0xffffff,p(a,z),p(b,z),p(b,z+1.518),p(a,z+1.518),(j%10)*.097,.506,.097,.486)
 }
 for(const z of [-.829,-2.297,-3.855,-5.362,-6.492])
  arch(0,3.17,z,6.455,2.39,.249,53,[clay,umber,bronze,clay,oxblood])
 for(const s of B){
  for(let k=0;k<2;k++)tiles(6.739*s,1.153,-1.878-k*3.25,3.25,2.305,-s*H)
  tiles(6.739*s,2.759,-3.505,6.495,.914,-s*H,true)
  for(const y of [.156,.583,1.91,2.3])metalBox(y===1.91?brass:deep,s*6.728,y,-3.5,.025,.072,6.47)
  for(const z of [-1.739,-4.945]){
   metalBox(soot,s*6.72,1.324,z,.026,.641,2.13)
   plate(z< -3?(s<0?11:15):12,s*6.698,1.324,z,2.069,.594,-s*H)
  }
  for(let j=0;j<3;j++){
   const y=2.513+.19*j,x=s*(6.29+.139*j)
   rod([bronze,slate,copper][j],x,y,-3.53,.139,6.336,H)
   for(let k=0;k<4;k++)rod(soot,x,y,-1.031-1.703*k,.182,.066,H)
  }
  for(const z of [-1.55,-3.02,-4.617,-6.121]){
   metalBox(coal,s*6.427,2.355,z,.564,.053,.193)
   lit(amber,s*6.239,2.318,z,.176,.036,.132)
  }
 }
 // One in-filled station opening between the surviving service bays.
 for(let j=0;j<3;j++)tiles((j-1)*4.49,2.971,-6.751,4.49,5.936,0,true)
 arch(0,2.05,-6.748,1.881,1.635,.278,27,[bronze,clay,umber,copper])
 for(const s of B){
  box(umber,2.022*s,1.027,-6.747,.275,2.054,.021)
  for(let j=0;j<13;j++)box(j%3?clay:bronze,2.022*s,.084+j*.154,-6.725,.267,.144,.017)
 }
 for(let j=0;j<19;j++){
  const y=.109+j*.184,width=1.871*Math.sqrt(Math.max(0,1-Math.pow(Math.max(y-2.05,0)/1.635,2)))
  for(let i=-5;i<=5;i++){
   const x=i*.403+j%2*.201,a=Math.max(-width,x-.195),b=Math.min(width,x+.195)
   if(b>a+.02)box([0x76452e,0x8a4833,0x633729,0x723722,0x7e4733][(j*7+i*3+22)%5],(a+b)/2,y,-6.738,b-a,.174,.021)
  }
 }
 box(soot,0,2.11,-6.719,3.28,.838,.016)
 plate(2,0,2.11,-6.707,3.168,.746)
 for(const s of B){
  metalBox(deep,1.52*s,1.142,-6.718,.087,2.26,.015)
  for(let j=0;j<8;j++)metalBox(j%2?amber:soot,s*1.53,.207+.166*j,-6.706,.107,.09,.009,0,0,-.32)
 }
 // Suspended feed pipes and porcelain pendant shades clear the headroom.
 for(let j=0;j<3;j++){
  rod([bronze,copper,steel][j],0,3.239+j*.168,-5.943,.124,13.28,0,H)
  for(let k=-4;k<=4;k++)rod(soot,k*1.453,3.239+j*.168,-5.943,.151,.058,0,H)
 }
 for(const x of [-4,0,4])for(const z of [-2.049,-4.968]){
  const h=x===0?3.812:3.47
  rod(soot,x,h+.815,z,.019,1.45)
  rod(brass,x,h+.167,z,.119,.22)
  rod(deep,x,h+.078,z,.445,.143)
  rod(steel,x,h+.014,z,.585,.048)
  put(cyl,lamp,x===4?ice:milk,x,h-.019,z,.512,.024,.512)
 }
 // Tiled machinery cradles. The lip stops at the collision line, leaving
 // an unobstructed approach from the old coach door and between the bays.
 for(const x of [-4,4]){
  const left=x<0
  box(deep,x,.44,-6.105,3.376,.88,1.27)
  tiles(x,.462,-5.464,3.227,.771)
  metalBox(soot,x,.913,-6.086,3.4,.096,1.332)
  metalBox(brass,x,.901,-5.416,3.386,.033,.025)
  for(const s of B){
   metalBox(steel,x+s*1.581,1.836,-6.437,.168,1.931,.413)
   metalBox(copper,x+s*1.582,1.88,-6.198,.051,1.823,.083)
   metalBox(soot,x+s*1.58,.362,-5.456,.101,.519,.046)
  }
  tiles(x,1.898,-6.588,3.209,1.984)
  metalBox(soot,x,2.68,-6.137,3.303,.434,.175)
  metalBox(brass,x,2.682,-6.037,3.072,.384,.032)
  plate(left?4:5,x,2.682,-6.012,3.014,.345)
  for(let j=-6;j<=6;j++)box(j%2?lake:deep,x+j*.224,.192,-5.451,.21,.118,.015)
  for(const s of B){
   const X=x+1.285*s
   rod(copper,X,1.676,-6.294,.078,1.396)
   for(const y of [1.057,1.282,2.262])rod(bronze,X,y,-6.294,.126,.058)
   rod(steel,X,1.924,-6.19,.145,.222,H)
   ring(left?clay:lake,X,1.924,-6.063,.287)
   for(let j=0;j<3;j++)metalBox(bronze,X,1.924,-6.065,.276,.021,.026,0,0,j*P/3)
  }
 }
 // Salt-pitted bearings, cast iron stand and two stepped end plates.
 const drum=part('Change drum',-4,1.357,-5.93)
 rod(soot,-4,1.357,-5.93,.702,1.279,0,H)
 for(const s of B){
  const x=-4+s*.618
  box(deep,x,1.183,-5.93,.104,.437,.385)
  metalBox(brass,x,.992,-5.93,.202,.061,.518)
  rod(steel,x,1.357,-5.93,.39,.115,0,H)
  rod(bronze,x+s*.064,1.357,-5.93,.224,.067,0,H)
  rod(brass,x+s*.109,1.357,-5.93,.099,.091,0,H)
  ring(copper,x+s*.044,1.357,-5.93,.363,0,H)
  for(const d of [-1,1])rod(nickel,x,1.027,-5.93+.217*d,.046,.044)
 }
 for(let j=-1;j<=1;j++){
  rod(j===0?brass:copper,-4+j*.37,1.357,-5.93,.729,.351,0,H)
  for(const s of B)ring(brass,-4+j*.37+.155*s,1.357,-5.93,.718,0,H)
 }
 group=drum
 for(const s of B){
  rod(brass,.563*s,0,0,.732,.048,0,H)
  for(let k=0;k<19;k++){
   const a=PI2*k/19
   if(k===4&&s>0)continue
   metalBox(k%3?brass:bronze,.567*s,.389*Math.cos(a),.389*Math.sin(a),.061,.066,.045,a)
  }
 }
 for(let j=0;j<17;j++){
  const a=j*PI2/17
  for(const k of [-1,0,1]){
   metalBox(j%2?bronze:brass,.37*k,.362*Math.cos(a),.362*Math.sin(a),.283,.011,.047,a)
   metalBox(soot,.37*k,.371*Math.cos(a),.371*Math.sin(a),.082,.009,.038,a)
  }
 }
 group=root
 const crank=part('Hand crank',-3.285,1.357,-5.93)
 group=crank
 metalBox(brass,0,.137,0,.043,.288,.062)
 rod(bronze,0,.279,0,.071,.066,0,H)
 rod(nickel,.061,.279,0,.028,.118,0,H)
 rod(umber,.169,.279,0,.067,.154,0,H)
 for(const x of [.091,.242])rod(brass,x,.279,0,.071,.017,0,H)
 group=root
 // The three little inspection scenes are real objects behind the bezel.
 // A notch in each brass token, a stitched hem and a green glass eye.
 box(soot,-4,1.341,-5.566,1.175,.494,.042)
 for(const [i,x] of [-4.37,-4,-3.63].entries()){
  metalBox(brass,x,1.357,-5.535,.338,.293,.013)
  box(coal,x,1.357,-5.523,.309,.262,.011)
  for(const s of B){
   metalBox(bronze,x+s*.166,1.36,-5.512,.018,.309,.058)
   for(const k of B)rod(nickel,x+s*.143,1.357+k*.118,-5.506,.016,.015,H)
  }
  metalBox(steel,x,1.14,-5.542,.347,.11,.043)
  plate(8+i,x,1.14,-5.515,.334,.095)
 }
 for(const x of [-4.425,-4.318]){
  rod(brass,x,1.368,-5.504,.112,.025,H)
  ring(bronze,x,1.368,-5.488,.091)
  rod(copper,x,1.368,-5.483,.037,.012,H)
  box(coal,x+.013,1.417,-5.473,.019,.021,.012,0,0,-.18)
 }
 for(const dy of [-.037,.031])box(dy>0?ivory:flour,-4,1.357+dy,-5.492,.249,.096,.033,0,0,.077)
 for(let j=-5;j<=5;j++)box(oxblood,-4+j*.021,1.362+.0016*j,-5.469,.014,.006,.009,0,0,.22)
 oval(ivory,-3.63,1.36,-5.497,.209,.123,.047)
 rod(lake,-3.63,1.36,-5.468,.096,.02,H)
 rod(soot,-3.63,1.36,-5.454,.047,.018,H)
 lit(milk,-3.645,1.377,-5.441,.016,.012,.009)
 const selector=part('Aperture light',-4.37,1.357,-5.464)
 group=selector
 for(const s of B){
  lit(amber,.165*s,0,0,.014,.286,.019)
  lit(milk,0,.137*s,0,.333,.011,.019)
 }
 lit(amber,0,.173,0,.088,.042,.021)
 group=root
 // Slender inspection beam in a dusty brass reading hood.
 metalBox(soot,-4,1.629,-5.627,1.243,.092,.333)
 metalBox(brass,-4,1.634,-5.447,1.242,.039,.029)
 lit(amber,-4,1.588,-5.516,1.151,.023,.079)
 const beamMap=own(paint(96,128,c=>{
  const g=c.createLinearGradient(0,0,0,128)
  g.addColorStop(0,'#ffc867dd');g.addColorStop(.75,'#ffc86736');g.addColorStop(1,'#ffc86700')
  rect(c,g,0,0,96,128)
 }))
 const dust=material('Inspection ray',{transparent:true,depthWrite:false,side:T.DoubleSide,
  blending:T.AdditiveBlending,map:beamMap,opacity:.28,color:0xffc466},true)
 const ray=new T.Mesh(plane,dust)
 ray.name='Narrow ray';ray.position.set(0,-.057,.049);ray.rotation.x=-.066;ray.scale.set(.277,.568,1)
 selector.add(ray)
 // A pocket ledger, folded service cloths, a spool and the return tray.
 metalBox(bronze,-4,1.013,-5.605,.702,.061,.283)
 box(soot,-4,1.047,-5.608,.663,.015,.219)
 plate(14,-4,.578,-5.445,1.133,.233)
 for(let j=0;j<3;j++)box(j===1?flour:enamel,-5.22,.982+j*.039,-5.799,.447,.034,.341,0,-.11+j*.055)
 for(let j=0;j<3;j++)rod(j===1?copper:brass,-5.161+.074*j,1.114,-5.788,.073,.027)
 // A lit service chute with a bi-fold louvred grille. The two short links
 // fold inward, leaving the public aisle and the lamp cage clear throughout.
 box(deep,4,1.571,-6.442,1.95,1.434,.088)
 box(soot,4,1.534,-6.372,1.738,1.195,.049)
 for(const s of B){
  box(enamel,4+s*.789,1.526,-5.934,.142,1.149,.93)
  metalBox(steel,4+s*.762,1.521,-5.465,.073,1.096,.059)
  metalBox(brass,4+s*.762,1.521,-5.427,.03,1.073,.022)
  for(let j=0;j<5;j++)rod(nickel,4+s*.76,1.088+j*.212,-5.413,.029,.022,H)
 }
 for(const y of [1.022,2.034]){
  box(ivory,4,y,-5.958,1.782,.119,1.032)
  metalBox(enamel,4,y,-5.431,1.781,.079,.027)
 }
 plate(15,4,.588,-5.443,1.318,.25)
 const grilles=[]
 for(const s of B)for(const leaf of [0,1]){
  const pivot=part('Chute hinge '+s+' '+leaf,4+s*.714,1.52,-5.52)
  group=pivot;grilles.push({pivot,s,leaf})
  const a=-s*.178
  for(const k of B){
   metalBox(steel,a+k*.162,0,0,.029,.886,.027)
   metalBox(steel,a,.426*k,0,.347,.033,.035)
  }
  for(let j=-4;j<=4;j++){
   box(j%2?enamel:deep,a,j*.095,0,.316,.089,.027,.265)
   metalBox(j===0?brass:lake,a,.033+j*.095,.016,.317,.011,.019,.265)
  }
  rod(bronze,0,0,0,.045,.834)
  for(const z of [-.341,.341])rod(brass,0,z,0,.055,.066)
  group=root
 }
 const blueGlass=material('Lena lamp',{color:ice},true)
 const bulb=new T.Mesh(cyl,blueGlass)
 bulb.name='Work light';bulb.scale.set(.223,.503,.223);bulb.position.set(4.44,1.727,-6.10);root.add(bulb)
 for(const k of B){
  rod(bronze,4.44,1.727+k*.251,-6.10,.269,.067)
  ring(steel,4.44,1.727+k*.138,-6.10,.259,H)
 }
 for(let j=0;j<6;j++){
  const a=j*PI2/6
  rod(steel,4.44+.13*Math.cos(a),1.727,-6.10+.13*Math.sin(a),.009,.461)
 }
 // A repairer's sleeve seen through the grille. The glove turns inward
 // at the knuckles, with one finger resting on the cage-side brass rail.
 const hand=part('Mending glove',3.732,1.226,-6.063)
 group=hand
 oval(oxblood,-.131,-.047,-.122,.274,.311,.414,0,.51,-.32)
 oval(deep,-.041,.083,-.037,.168,.249,.177,0,0,.31)
 oval(lake,.009,.203,.007,.172,.207,.102,.043,-.176,.09)
 for(let j=0;j<4;j++){
  const x=.059-j*.035,y=.299-j*.008
  oval(enamel,x,y,.02,.036,.139,.047,.142,0,.115-.081*j)
  oval(lake,x-.005,y+.062,.041,.035,.059,.048,.43,0,.137)
 }
 oval(lake,.104,.22,.009,.062,.119,.071,-.173,0,-.554)
 for(let i=0;i<4;i++)box(ivory,-.048+i*.026,.116,.047,.009,.006,.009)
 group=root
 rod(bronze,4,1.118,-5.928,.03,1.456,0,H)
 box(soot,3.12,2.018,-5.575,.157,.144,.184)
 rod(copper,3.12,1.972,-5.471,.126,.066,H)
 const cord=part('Bell cord',3.12,1.945,-5.472)
 const thread=own(new T.MeshStandardMaterial({color:0xd7bf89,roughness:.71}))
 thread.name='Plaited cord'
 const segments=[]
 for(let j=0;j<10;j++){
  const segment=new T.Mesh(cube,thread)
  cord.add(segment);segments.push(segment)
 }
 const pull=part('Porcelain pull',3.12,1.197,-5.472)
 group=pull
 ring(brass,0,0,0,.147)
 oval(ivory,0,-.066,0,.141,.049,.048)
 rod(bronze,0,.072,0,.031,.059)
 group=root
 for(let i=0;i<4;i++)box(i%2?flour:ivory,5.194,1.002+i*.067,-5.776,.463,.062,.397,0,.072*(1-i))
 for(const s of B)rod(bronze,5.177,1.351+s*.095,-5.765,.136,.025)
 rod(clay,5.177,1.352,-5.765,.114,.169)

 // Batch by material and local transform so each moving component can
 // hinge independently without a separate draw call for every louvre.
 for(const [m,r] of surfaces){
  const g=own(new T.BufferGeometry())
  g.setAttribute('position',new T.Float32BufferAttribute(r.xyz,3))
  g.setAttribute('color',new T.Float32BufferAttribute(r.color,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(r.uv,2))
  g.setIndex(r.index);g.computeVertexNormals()
  const mat=m===paintwork?material('Lock stones',{roughness:.78}):m
  mat.vertexColors=true
  const mesh=new T.Mesh(g,mat)
  mesh.name='Salt Steps / '+mat.name;root.add(mesh)
 }
 for(const {g,m,group,items} of bins.values()){
  const mesh=own(new T.InstancedMesh(g,m,items.length))
  mesh.name=group.name+' / '+m.name
  items.forEach(([mat,c],i)=>{mesh.setMatrixAt(i,mat);mesh.setColorAt(i,c)})
  mesh.computeBoundingSphere?.();group.add(mesh)
 }
 surfaces.clear();bins.clear()
 const reader=own(new T.PointLight(0xffb76d,5.4,5,2)),work=own(new T.PointLight(ice,4,5.5,2))
 reader.name='Reader practical';reader.position.set(-3.87,2.19,-4.76)
 work.name='Chute spill';work.position.set(4.37,1.775,-5.269)
 root.add(reader,work)
 const drops=own(new T.InstancedMesh(cube,lamp,6))
 drops.name='Pipe condensation'
 for(let i=0;i<6;i++)drops.setColorAt(i,new T.Color(i%2?0x63858b:0x767269))
 drops.frustumCulled=false
 root.add(drops)
 function update(t,walk,page){
  const decision=Object.hasOwn(modes,page?.decision)?page.decision:null
  const [view,lift,cordKind]=modes[decision]??[Number.isInteger(page?.view)&&marks[page.view]?page.view:0,.63,0]
  const still=decision==='still',jammed=decision==='flood',signal=decision==='call'
  const delta=walk?Math.max(Math.abs(walk.x+42)-1.12,Math.abs(walk.z+12.604)):3
  const u=Math.min(1,Math.max(0,(2.61-delta)/1.81))
  const open=u*u*(3-2*u)
  for(let i=0;i<2;i++)doors[i].position.x=B[i]*(.75+1.511*open)
  washers.rotation.z=-t*1.751
  const fidget=still||jammed?0:Math.sin(t*1.93)*.029
  drum.rotation.x=view*PI2/3+fidget
  crank.rotation.x=jammed?1.14:(view-.5)*.576+fidget*2
  selector.position.x=-4.37+view*.37
  dust.opacity=still?.12:.25+.02*Math.sin(t*3.97)
  const angle=lift===1?1.487:lift*1.49+.304*Math.sin(lift*P)
  for(const {pivot,s,leaf} of grilles){
   pivot.rotation.y=(leaf?1:-1)*s*angle
   if(leaf){
    pivot.position.x=4+s*(.714-.356*Math.cos(angle))
    pivot.position.z=-5.52-.356*Math.sin(angle)
   }
  }
  // A two-beat call, a pause, then the single answering flash.
  const phase=(t%4.8+4.8)%4.8
  const blink=Math.max(0,1-Math.min(Math.abs(phase-.058),Math.abs(phase-.288),Math.abs(phase-1.21)*.52)/.087)
  const flash=signal?blink:0
  const tint=jammed?0xffebc7:ice
  blueGlass.color.setHex(still?0x213036:signal&&flash<.24?0x245262:tint)
  work.color.setHex(tint)
  work.intensity=still?0:jammed?18:signal?.55+flash*6.9:decision?4.4:3.7
  work.distance=jammed?11:5.5
  reader.intensity=jammed?8.5:5.4
  hand.visible=!still
  hand.rotation.z=-.093+Math.sin(t*1.175)*.028+flash*.061
  hand.position.y=1.226+Math.sin(t*1.29)*.01+flash*.028
  let x=0,y=0
  for(let j=0;j<segments.length;j++){
   const a=(j+1)/segments.length,b=segments[j]
   const px=cordKind===2?-.312*a:cordKind===1?0:.066*Math.sin(a*P)+.025*a*Math.sin(t*1.72)
   const py=-a*(cordKind===2?.709:cordKind===1?.802:.749)
   b.position.set((px+x)/2,(py+y)/2,0)
   b.rotation.z=Math.atan2(px-x,y-py)
   b.scale.set(.016,.004+Math.hypot(px-x,py-y),.016)
   x=px;y=py
  }
  pull.position.set(3.12+x,1.945+y,-5.472)
  for(let i=0;i<6;i++){
   const v=(t*(.47+.04*i)+i*.367)%1
   tmp.position.set((i%2?1:-1)*6.29,2.456-2.448*v*v,-1.221-.818*i)
   tmp.rotation.set(0,0,0);tmp.scale.set(.007,.012+.081*v,.007);tmp.updateMatrix()
   drops.setMatrixAt(i,tmp.matrix)
  }
  drops.instanceMatrix.needsUpdate=true
  Object.assign(root.userData,{view,aperture:marks[view],decision,jammed,open,grille:lift,cord:['slack','taut','tied'][cordKind]})
 }
 function dispose(){
  root.removeFromParent()
  for(const o of owned)o.dispose?.()
  owned.clear()
 }
 update(0,null,null)
 return {root,solids,update,dispose}
}
