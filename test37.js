window.take37=async name=>{
 const [id,cue,progress]=name.replace('_','').split('.')
 if(id!=='relief')return take36(name)
 const r=run28
 s.mute15=true
 if(!r.d.shift37?.active)launch37(r)
 const b=r.d.shift37
 b.cue=cue;b.promise=1
 if(cue==='cross'){b.kind=7;b.seen=7}
 if(cue==='hub'){b.kind=3;b.seen=7;b.details=7}
 enterLine37(r)
 const amount=(r.voice33?.clip?.[2]??4)*(+(progress||50))*.01
 for(let j=0;j<Math.round(amount*20);j++)tick28(r,.05)
 if(cue==='cross'){keyAction28(r,'y');r.tape37.at-=4250;tickTape37(r)}
 await new Promise(resolve=>setTimeout(resolve,290))
 r.lens()
 if(name.startsWith('_'))return true
 return renderer.domElement.toDataURL('image/jpeg',.98)
}
window.suite37=async()=>{
 let r=run28
 const b=()=>r.d.shift37,k=x=>keyAction28(r,String(x)),tick=(n=1)=>{while(n-->0)tick28(r,.05)}
 const ck=(val,msg)=>{if(!val)throw Error(msg+' '+JSON.stringify([r.menu,b(),r.nj34?.mode,r.speech33?.i]))}
 const go=id=>{
  const choices=options37(b()),i=choices.findIndex(o=>o[1]===id)
  ck(i>=0,'missing '+id);k(choices.length===1?'e':i+1);tick(2)
  ck(id==='exit'?!b().active:b().cue===id,'bad link '+id)
  if(b().active&&voices37[id])ck(r.voice33?.clip?.[2]>0,'voicing '+id)
  valid37(s)
 }
 const path=ids=>ids.split(' ').forEach(go)
 s.mute15=false
 k('o');k(9);tick(3);ck(b().active&&b().cue==='idle'&&r.phone37,'cold open')
 for(let i=0;i<90&&!(r.rx33.currentTime>0)&&!r.rx33.error;i++)await new Promise(ok=>setTimeout(ok,42))
 ck(r.rx33.currentTime>0,'audio plays')
 k('m');tick();ck(s.mute15&&r.voice33.skip,'mute')
 path('punch ninacare visit hub fax ftoken')
 tick(18);ck(!r.phone37&&r.speech33.i===0,'actor')
 k('j');tick();ck(ui.querySelector('.book37'),'notes');k('escape');k('r')
 ck(!r.notes37&&b().cue==='ftoken','replay')
 path('fsoft fquiet hub lcrane ltie lhard lcut hub rsignal rpilot rsoft rsecret hub cross wrong')
 ck(b().mistakes===1&&b().kind===5,'consequences')
 path('lcrane ltap lsoft lclue hub cross')
 k('t');tick();ck(!r.tape37.original&&ui.querySelector('.wave37'),'city copy')
 k('y');tick();ck(r.tape37.original,'kitchen')
 k('r');ck(!r.tape37,'exit tape')
 path('proof mother')
 ck(r.voice33.id===64,'Ruth on radio');k('s');ck(!run28,'save and exit')
 await new Promise(ok=>setTimeout(ok,460));loadSave();start28();r=run28;tick(2)
 ck(b().active&&b().cue==='mother'&&r.phone37&&r.nj34.mode==='ride','restore radio')
 path('why name truth quiet breathe ask last pool pool2 ledger after2 tail ledger exit')
 ck(b().choice===2&&b().heard&&!r.speech33&&!r.phone37&&onboard33(r),'handback')
 k('o');k(9);tick();ck(b().cue==='ledger','reopen')
 k('escape');k('b');tick(2);ck(r.nj34.mode==='fly'&&!r.phone37,'fly again')
 k('t');tick();ck(!r.nj34,'leave')
 r.d.shift37=undefined
 k('o');k('8');tick();r.d.bell36.stage=3;r.d.bell36.choice=1;hud28(r)
 k('9');tick(2)
 ck(b().cue==='private'&&!r.d.bell36.active,'Orison carry')
 k('o');k(9);tick();ck(b().cue==='private','resume from list')
 return {line:b().cue,clips:Object.keys(audio37).length}
}
