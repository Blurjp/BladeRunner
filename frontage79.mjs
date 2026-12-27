import * as T from 'three'
import {batched64} from './district64.mjs'
import {paint64,dice64} from './wet64.mjs'

// One atlas per trade shared by both banks. The cabinet faces have their
// own reflections, with real projecting lintels, conduits and blinds.
function atlas(code,name,fine,accent){
 const rand=dice64(6781+code*13)
 return paint64(1536,544,c=>{
  const rect=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h)}
  const text=(x,y,t,size,col,weight='bold')=>{c.fillStyle=col;c.font=weight+' '+size+'px sans-serif';c.fillText(t,x,y)}
  rect(0,0,1536,544,'#12191d')
  rect(0,0,1536,10,accent)
  text(61,98,name,77,accent)
  rect(1024,35,423,75,'#283336')
  text(1065,87,fine,38,'#f4e9cc')
  for(let j=0;j<3;j++){
   const x=j*500+16
   rect(x,145,488,380,'#29343b')
   rect(x+8,158,472,350,'#12191f')
   if(j==1){
    for(let k=0;k<24;k++){
     const a=161+k*14
     rect(x+7,a,474,11,k<13?'#455258':'#353e44')
     rect(x+7,a,474,2,'#697276')
    }
    rect(x+70,241,329,128,'#172529')
    text(x+97,313,'AFTER  HOURS',37,'#d2c1a2')
    text(x+101,349,'PRESS  BELL  FOR  SERVICE',19,accent)
    for(let i=0;i<26;i++)rect(x+9+i*18,485,9,9,i%2?'#b95723':'#1a1614')
   }else{
    const g=c.createLinearGradient(0,158,0,495)
    g.addColorStop(0,accent);g.addColorStop(.16,code%2?'#85533c':'#2e6060');g.addColorStop(1,'#182732')
    rect(x+10,162,465,338,g)
    for(let k=0;k<3;k++){
     const y=243+82*k
     for(let u=x+19;u<x+422;){
      const h=18+rand()*52,w=10+rand()*52
      rect(u,y-h,w,h,rand()<.38?'#27313a':'#3b4542')
      rect(u,y-h+1,w,3,'#bba88b')
      rect(u+3,y-h+11,w*.7,6,rand()>.5?accent:'#a6856b')
      u+=w+3+5*rand()
     }
     rect(x+10,y,463,12,'#0a1319')
     rect(x+10,y,463,2,'#bd8961')
    }
    for(let k=0;k<9;k++)rect(x+11,164+k*8,467,3,'#06142295')
    c.save();c.beginPath();c.rect(x+10,162,465,338);c.clip()
    c.transform(1,0,-.42,1,0,0)
    for(let n=0;n<10;n++)rect(x+140+rand()*415,135,rand()*63,400,'#b3faff0b')
    c.restore()
    for(let n=0;n<4;n++)rect(x+14+n*151,158,8,350,'#0c191e')
    rect(x+10,428,468,75,'#13242c')
    text(x+39,477,j?'RIVER  DISTRICT     /     '+(code+11):'NIGHT  COLLECTION',29,j?'#adb4af':accent)
   }
  }
  for(let i=0;i<3800;i++)rect(rand()*1536,rand()*544,rand()*1.95,1+rand()*8,rand()<.4?'#dfdfbf27':'#17181736')
 })
}
export function frontage70(root){
 const panel=new T.PlaneGeometry(),{box,beam,put,finish,lit}=batched64(root)
 const trades=[null,['TIDE TABLE','FISH  MARKET','#7ae8d2'],['WEST PIER','CARGO  DESK','#f5a36e'],['LAMPWORKS','LIGHT  CO.','#ffe9a7'],['SLOW RIVER','RADIO  SHOP','#ec8694'],['NIGHT GLASS','AUTO  CARE','#6fd9ee']]
 const paints=trades.map((row,i)=>row&&new T.MeshBasicMaterial({map:atlas(i,...row)}))
 for(const s of [-1,1]){
  for(const i of [-7,-6,-5,-4,-3,3,4,5,6,7]){
   if((i===7||i===-4)&&s===1||(i===-5||i===-3)&&s===-1)continue // Enterable workshops replace these shutters.
   const x=14*i,key=i===-4&&s===-1?2:1+Math.abs(i*7+s*3)%5
   const tint=new T.Color(trades[key][2]).getHex()
   const z=v=>s*v
   const steel=0x5b6564,rust=0x834729,rim=0x1a2429
   put(panel,paints[key],0xffffff,x,2.344,z(12.032),12.72,4.26,1,s>0?Math.PI:0)
   box(rim,x,4.55,z(11.78),13.41,.255,1.07)
   box(rim,x,.37,z(12.058),12.93,.462,.2)
   box(steel,x,3.403,z(12.05),12.99,.085,.32)
   for(const side of [-1,1]){
    box(steel,x+side*6.44,2.31,z(12.03),.32,4.61,.37)
    box(rim,x+side*2.07,1.88,z(12.014),.18,3.05,.264)
    lit(tint,x+side*3,4.402,z(11.34),5.72,.039,.112)
    beam(rust,[x+side*6.16,.23,z(11.91)],[x+side*6.16,4.25,z(11.91)],.123,true)
    beam(steel,[x+side*5.6,4.48,z(11.28)],[x+side*5.6,5.47,z(12.42)],.054,true)
    for(let k=0;k<4;k++)box(rim,x+side*6.16,.53+k*.98,z(11.939),.212,.062,.199)
    for(let k=0;k<4;k++)box(steel,x+side*4.17,3.16-k*.11,z(11.972),3.94,.034,.163)
   }
   for(let j=0;j<6;j++){
    box(steel,x-5.4+2.16*j,4.707,z(11.75),.09,.066,1.06)
    lit(j%3?tint:0xdd713e,x-5.4+2.16*j,.439,z(11.92),.45,.046,.067)
   }
   box(steel,x+1.76,1.37,z(11.96),.239,.47,.159)
   lit(tint,x+1.76,1.45,z(11.869),.17,.074,.036)
  }
 }
 finish()
}
