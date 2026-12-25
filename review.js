window.review=(i)=>{
 if(i<3)return testDeck(i+2,true)
 if(i===3||i===4||i===5){
  let id=i===3?0:i===4?4:3;start12(id)
  if(i===3){bay.body.setTranslation({x:-47,y:.01,z:-3.7},true);bay.body.setRotation(q12().setFromAxisAngle(Y12,.385),true);bay.front=true}
  if(i===4)bay.body.setRotation(q12().setFromAxisAngle(X12,.43),true)
  if(i===5){bay.body.setTranslation({x:-172,y:125,z:43},true);bay.front=true;bay.body.setRotation(q12().setFromAxisAngle(Y12,-.684),true)}
  bay.clock=1;roam12(bay,.016)
 }else if(i===6||i===7){
  let t=i===6?0:4;window.phys12(t,i===6?'wall':'fall')
  for(let j=0;j<(i===6?20:36);j++)step12(bay,1/90)
  bay.clock=.6;roam12(bay,.02)
 }
 return renderer.domElement.toDataURL('image/jpeg',.94)
}
window.exercise12=()=>{
 let results=[]
 for(let [i,k] of [[0,'turn'],[0,'low'],[0,'wall'],[1,'turn'],[3,'turn'],[4,'turn'],[4,'land'],[4,'fall']]){
  let row=phys12(i,k);results.push([i,...row])
  if(k==='turn'&&Math.abs(row[6].z-(i>=3?172:-3.7))<1)throw Error('no turn')
  if(k==='low'&&(!row[3]||row[1]<80||row[4]))throw Error('low impact')
  if(k==='land'&&row[1]!==100)throw Error('touchdown')
  if((k==='wall'||k==='fall')&&(row[1]!==0||row[4]<1))throw Error('breakup')
 }
 return results
}
window.studio13=i=>{
 show11(i);bay.az=[.75,-.68,.82,-.78,.84][i];bay.el=[.16,.185,.19,.44,.36][i];bay.range=[.95,.98,.93,.79,.765][i];update11(0,0)
 return renderer.domElement.toDataURL('image/jpeg',.97)
}

window.validate13=()=>{let a=[]; for(let i=0;i<5;i++){show11(i);for(let k=0;k<3;k++){detail13(bay);lens13(bay,bay.c);a.push(bay.focus13)}}return a}
window.verify14=()=>{
 let fn=grade12;grade12=()=>{}
 let checks=[]
 for(let i of [3,4]){
  start12(i);let f=bay,start=f.body.translation().x
  cabin14();keys.w=true
  for(let k=0;k<90;k++)sweep12(bay,1/60)
  if(bay.hero.x<-6||bay.flight14!==f||f.body.translation().x<=start)throw Error('flight interrupted')
  pilot14();if(bay!==f)throw Error('lost flight')
  checks.push([i,f.body.translation().x-start])
 }
 start12(0);let t=bay,other=t.cars[0]
 let p=other.rb.translation()
 t.body.setTranslation({x:p.x-9,y:.01,z:p.z},true);t.body.setLinvel({x:25,y:0,z:0},true)
 for(let k=0;k<60;k++)step12(t,1/90)
 if(!other.crashed||t.health>=100)throw Error('traffic impact')
 checks.push(['impact',t.health])
 let crash=phys12(3,'fall');if(!bay.split.size||!bay.shards.length)throw Error('S2 impact')
 checks.push(['S2',crash.slice(0,6)]);grade12=fn;return checks
}
