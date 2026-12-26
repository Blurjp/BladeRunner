window.take38=async name=>{
 const [id,cue,percent,z,l]=name.replace('_','').split('.')
 if(id!=='seam')return take37(name)
 const r=run28
 s.mute15=true
 if(!r.stage38)launch38(r)
 const b=r.d.seam38
 b.cue=cue;b.zone=+(z??-1);b.light=+(l??0);b.auto=false;b.public=cue!=='private'
 line38(r)
 const goal=(r.voice33?.clip?.[2]??6)*(+(percent||40))*.01
 r.time=5.75-goal
 for(let i=0;i<Math.round(goal*30);i++)tick28(r,1/30)
 await new Promise(resolve=>setTimeout(resolve,380))
 r.lens()
 return true
}
window.suite38=async()=>{
 let r=run28
 const k=q=>keyAction28(r,String(q)),b=()=>r.d.seam38
 const tick=(n=1)=>{for(let j=0;j<n;j++)tick28(r,.05)}
 const ck=(x,t)=>{if(!x)throw Error(t+' / '+JSON.stringify(b()))}
 const go=id=>{
  const opts=replies38(b()),i=opts.findIndex(o=>o[1]===id)
  ck(i!==-1,'No option '+id)
  k(opts.length===1?'e':i+1);tick(3)
  ck(id==='exit'?!r.stage38:b().cue===id,'Move '+id)
  if(words38[id])ck(r.voice33?.clip?.[2]>0,'Missing voice '+id)
  valid38(s)
 }
 const path=v=>v.split(' ').forEach(go)
 const pause=ms=>new Promise(ok=>setTimeout(ok,ms))
 const load=async()=>{
  await pause(380);k('s');ck(!run28,'Exit failed');await pause(470);loadSave();start28();r=run28;tick(3);await pause(200)
 }
 s.mute15=false
 k('o');k(0);tick()
 ck(b().cue==='cold'&&r.stage38,'Enter from flight list')
 for(let i=0;i<100&&!(r.rx33.currentTime>0)&&!r.rx33.error;i++)await pause(55)
 ck(r.rx33.currentTime>0,'Real sound')
 k('m');k('a')
 tick(220)
 ck(b().cue==='ada','Auto reaches decision but does not make it')
 k('a');k('1');path('business cuff bench case')
 k(2);k('e');ck(b().wrong===1,'Light mismatch')
 k('f');k('j');ck(ui.querySelector('.book37'),'Journal');k('escape')
 await load()
 ck(b().active&&b().cue==='case'&&b().zone===1&&b().light===1&&r.stage38,'Resume under amber')
 k('e');path('askthread case')
 k(1);k('f');k('f');k('e');path('asklabel case')
 k(3);k('e');path('key askkey pair wrongdoor pair admit soft call open answered eve son law refuse pause pilot log warn adawarn speak offer yes decide ruth teeth decide witness witness2 echoopen needle which file return2 file exit')
 ck(b().returned&&b().choice===2&&!r.speech33,'Crew handback')
 for(let i=0;i<3;i++){
  const reply=r.d.post33.answers[i]
  interview33(r,i);k('3');tick(3)
  ck(r.speech33.extra38&&r.voice33.text===words38[bridge38(i,2)][1]&&r.voice33.clip[2]>0,'Deck reply')
  ck(r.d.post33.answers[i]===reply,'Return Address unchanged');k('escape')
 }
 k('o');k(0);tick(2);ck(b().cue==='file','No accidental reset');k('escape')
 r.d.seam38=undefined
 launch37(r)
 // Simulate a saved V37 outcome. Validate continuity at the ledger shortcut.
 Object.assign(r.d.shift37,{cue:'ledger',seen:7,kind:7,choice:2,asked:true,recalled:true})
 enterLine37(r);k(0);tick()
 ck(b().cue==='rota'&&!r.d.shift37.active,'Shared watch')
 path('mark ada business cuff bench case')
 k(3);k('e');path('key filekey case');k('escape')
 ck(!r.stage38&&!b().active,'Exit to deck');k('o');k(0)
 ck(b().found===4,'Progress survived return to deck')
 k('escape');k('b');tick(3);ck(r.nj34.mode==='fly','Flight handback')
 return {actors:2,crew:3,heard:'witness',state:r.nj34.mode}
}
