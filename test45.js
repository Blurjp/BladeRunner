// Exercise the real walk, lifts, voices and save/load flow from High Water.
// The review runner supplies run28 and drives the simulation with tick28.
window.supperTest45=async()=>{
 let r=run28,steps=0,loads=0
 const d=()=>r.d.cross41,b=()=>d().supper45,q=()=>r.stage38.walk39,p=()=>r.d.half39.pos
 const k=key=>keyAction28(r,String(key))
 const wait=n=>new Promise(ok=>setTimeout(ok,n))
 const tick=(n=1)=>{for(let j=0;j<n;j++){tick28(r,.082);steps++}}
 const log=msg=>console.log('Check45',msg,steps)
 const check=()=>{valid39(s);validate40(s);validate41(s)}
 const ck=(ok,msg)=>{
  if(ok)return
  const state=r?.stage38?.walk39?[p(),q().target,q().auto44,q().ground43,d().elevator,d().deck44,
    d().level,d().atTable45,b()?.node,d().line45,d().hold45,d().photo45]:[]
  throw Error(msg+' '+JSON.stringify(state)+' '+ui.innerText.slice(0,180))
 }
 const until=(test,label,n=5500)=>{
  const scene=r.stage38.sc,cam=r.c,actor=q().actor.a.o
  for(let i=0;i<n&&!test();i++){
   const {x,z}=p()
   tick()
   ck(Math.hypot(p().x-x,p().z-z)<.37,'Walking discontinuity on '+label)
   ck(r.stage38.sc===scene&&r.c===cam&&q().actor.a.o===actor,'Scene changed on '+label)
   if(!(i%41))check()
  }
  ck(test(),label);check()
 }
 const free=()=>q().target<0&&!q().ground43&&!q().way42&&!q().auto44&&!d().elevator
 const reach=label=>until(free,label)
 const record=()=>JSON.stringify(Object.keys(defaults45()).map(key=>d()[key]))
 async function reload(label){
  check()
  const saved=record(),where={...p()},y=height43(d())
  await wait(350)
  k('l')
  await wait(510)
  const raw=JSON.parse(localStorage.getItem(slot))
  normalize18(raw)
  loadSave();start28();r=run28
  await wait(290);tick()
  ck(saved===record(),'Changed checkpoint '+label)
  ck(Math.hypot(where.x-p().x,where.z-p().z)<.001&&Math.abs(height43(d())-y)<.025,'Moved on Resume '+label)
  check();loads++;log('Resumed '+label)
 }
 const voice=([id,text])=>{
  const v=r.voice33
  ck(v?.id===id&&v.text===text&&v.clip?.[2]>0&&v.clip[1].length>=4,'Missing voice '+id+' '+text.slice(0,35))
 }
 const meal=node=>{
  ck(d().atTable45&&b()?.node===node,'Expected table cue '+node)
  const line=kitchenLine45(d())
  if(line)voice(line)
  check()
 }
 const next=(node,key='e')=>{k(key);tick();meal(node)}
 const call=(cue,key='e')=>{
  k(key);tick()
  ck(d().line45===cue&&!d().hold45,'Expected call '+cue)
  voice(negatives45[cue]);check()
 }
 function route(key){
  k('k');ck(q().panel44==='ledger','Open the register')
  k(5);ck(q().panel44==='invitation','Find the invitation')
  k(key);ck(!q().panel44,'Walk from the invitation')
 }
 function booth(node){
  route('g');reach('Walk to Lamplight')
  ck(atDoor44(d(),p())===50&&floor44(d())===0&&atTable45(p()),'Table 4 in C15')
  next(node)
 }

 s.mute15=true
 k('o');k(0);tick()
 ck(r.d.half39.on&&!b()&&!d().atTable45,'New game at Station Six')
 check()
 const legacy=JSON.parse(JSON.stringify(s))
 for(const key of Object.keys(defaults45()))delete legacy.sky28.cross41[key]
 migrate45(legacy);validate41(legacy)
 for(const [key,value] of Object.entries(defaults45()))ck(legacy.sky28.cross41[key]===value,'Legacy save '+key)
 const ledger=JSON.stringify(d().ledgers44)
 booth('chair')
 if(r.d.half39.auto)k('t')
 ck(r.voice33.id===33&&expression45(d())?.who===33,'Simon at the booth')
 next('saved',1)
 for(const node of ['tin','lid','receiver','eve','new','askEve'])next(node)
 next('earned',1)
 for(const node of ['paper','printer','edge','tab'])next(node)
 k('e');k('e');tick()
 const torn=b().tear
 ck(torn>0&&torn<1,'Partial tear')
 await reload('torn bill')
 meal('tab');ck(b().tear===torn,'Saved tear')
 keys={e:true}
 try{until(()=>b().node==='normal','Finish tearing the bill',24)}finally{keys={}}
 meal('normal')
 next('pencil');next('answer');next('drawn',2);next('price');next('rail')
 k('arrowright');ck(b().detent===2&&!b().pay,'Move all six pennies')
 k('arrowleft');ck(b().detent===1&&!b().pay,'Select halves')
 next('shared')
 for(const node of ['push','sharedBack','turn','pencilTime'])next(node)
 k('e');meal('pencilTime')
 tick(22);next('ask');next('chairNote');next('yes',2);next('mug',1)
 next('aside');next('scrape')
 k('e');meal('scrape')
 tick(19);next('centre');next('end')
 const paid=supperBalance45(b())
 ck(b().done&&b().note&&b().mark==='sketch'&&b().place==='together'&&b().pay==='share'&&
    paid.fromKit===3&&paid.fromEli===3&&paid.settled,'Shared supper')
 k('e');tick()
 ck(!d().atTable45&&!d().mealPin45&&!d().pin44&&JSON.stringify(d().ledgers44)===ledger,'Stand without filing a case')
 const history=JSON.stringify(b().history)
 log('Shared supper complete')

 // Simon serves both the private booth and the older public investigation.
 k('k');k(2);k('g');reach('Walk to Simon at the counter')
 ck(atConsole44(50,p())&&!atTable45(p()),'Find Simon outside booth')
 k('e');tick()
 ck(d().hearing44?.who===33&&!d().atTable45,'Simon in The Long Table')
 voice(line44(d()));k('escape')
 k('t');ck(q().panel44==='lift','C15 lift')
 k(1);until(()=>!!d().elevator,'Enter lift');reach('Ride to first floor')
 ck(d().deck44?.[0]===50&&floor44(d())===1,'C15 upper floor')
 route('n');reach('Ride down and walk to Station Six')
 ck(nearLine45(p())&&floor44(d())===0,'Night line phone')
 call('voice','q')
 for(const cue of ['share','draw','near','offer'])call(cue)
 call('why',1)
 k('escape');tick()
 ck(!d().line45&&d().hold45==='why'&&d().photo45===-1,'Hold before committing')
 check();call('why','q')
 await reload('night line question')
 ck(d().line45==='why'&&d().photo45===-1,'Question remains on the line')
 voice(negatives45.why)
 call('terms');call('empty',3)
 ck(d().photo45===2,'Two empty chairs')
 k('e');tick();ck(!d().line45&&!d().hold45,'Hang up')
 call('later2','q');k('e');tick();check()
 ck(!d().line45&&d().photo45===2&&receipt45(d()).includes('The two empty chairs'),'Photo persisted after callback')
 log('Night line complete')

 booth('visitThree')
 next('againShare');next('exit');voice(negatives45.reply2)
 k('e');tick();check()
 ck(!d().atTable45&&b().visit&&JSON.stringify(b().history)===history&&
    JSON.stringify(supperBalance45(b()))===JSON.stringify(paid),'Visit changed the original dinner')
 ck(JSON.stringify(d().ledgers44)===ledger,'Private conversation altered public testimony')
 log('Revisited Simon')
 return {steps,loads,photo:d().photo45,pay:b().pay,mark:b().mark,place:b().place,return:b().node}
}
