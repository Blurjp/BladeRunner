// Signed-joint-report fixture. Use the real street navigation and conversation
// controller from the title screen through the morning after the report.
window.take47=async name=>{
 if(!window.bayTest47){
  let r=run28
  const press=key=>keyAction28(r,String(key)),ticks=(n=1,dt=.0625)=>{while(n--)tick28(r,dt)}
  const d=()=>r.d.cross41,b=()=>d().standby47,q=()=>r.stage38.walk39,p=()=>r.d.half39.pos
  const must=(a,msg)=>{if(!a)throw Error(msg+' '+JSON.stringify([p(),b()?.at,q().panel44,q().target,d().sitting47])+' '+ui.innerText.slice(0,147))}
  const saveOk=()=>{valid39(s);validate40(s);validate41(s)}
  const check=node=>{
   saveOk()
   if(!node)return
   const line=line47(b())
   must(d().sitting47&&b()?.at===node,'Need '+node)
   must(q().nextLine47?.id===line.id||r.voice33?.text===line.text&&r.voice33?.clip&&r.voice33.id===line.actor,'Wrong stem '+node)
  }
  function go(key,node){
   ticks(13)
   press(key)
   ticks(2);check(node)
  }
  async function reload(){
   saveOk()
   const data=JSON.stringify(b()),pos={...p()}
   const wait=ms=>new Promise(ok=>setTimeout(ok,ms))
   press('l');await wait(420)
   loadSave();start28();r=run28;await wait(170);ticks(1)
   must(data===JSON.stringify(b())&&Math.hypot(pos.x-p().x,pos.z-p().z)<.001,'Resume')
   check(b().at)
  }
  s.mute15=true;press('o');press(0);ticks()
  must(r.d.half39.on&&!b(),'Need Station Six')
  press('k');press(7);must(q().panel44==='ledger','Locked file');press('escape')
  const c=d().channel46={...first46(d()),at:'jointLater',pilot:'foot',quote:true,
   heard:true,reason:true,listened:18,side:4,offset:-3,dial:0,weather:5,answer:2,ending:2}
  must(valid46(c),'Bad test fixture');d().returned46=true
  saveOk()
  press('k');press(7);must(q().panel44==='standby47'&&ui.querySelector('.invite45 main .stub45')&&ui.querySelector('.invite45 header nav button'),'Cannot open standby card')
  const route=async name=>{
   if(name==='card')return
   if(name==='walk'){
    press('g');ticks(2)
    let count=0
    const scene=r.stage38.sc
    while((q().target>=0||q().auto44||q().ground43)&&count++<700){
     const {x,z}=p()
     ticks(1)
     must(r.stage38.sc===scene&&Math.hypot(x-p().x,z-p().z)<.372,'Walk continuity')
    }
    must(usable47(d(),p()),'Unable to reach the bench')
    must(ui.innerText.includes('Sit with Lou'),'Missing prompt')
   }
   if(name==='bench')go('e','bench')
   if(name==='lou'){go('e','report');go(1,'ask');go('e','answer')}
   if(name==='wind'){go('e','memory');go('e','wind')}
   if(name==='hand'){
    go('e','second');go('e','hand')
    const v=r.voice33
    go('e','hand');must(b().hand===45,'First winding prompt')
    go('arrowright','hand');go('arrowright','hand')
    must(b().hand===55&&v===r.voice33,'Adjustment repeated a voice')
    await reload();go('arrowleft','hand');must(b().hand===50,'Lost the hand')
   }
   if(name==='felt'){go('e','felt');go('e','quiet')}
   if(name==='talk'){go('e','offer');go('e','seen');go(2,'shut');go('e','kind')}
   if(name==='tap'){
    go('e','choice');go(2,'requestWake');go('e','promise');go('e','wake')
    ticks(7,.058);return
   }
   if(name==='coach'){ticks(12);must(!q().nextLine47&&r.voice33?.id===68,'Delayed wake cue');ticks(98);go('e','morning');go('e','seat')}
   if(name==='next'){
    go('e','tryTaps');go('e','depart');go('e')
    must(!d().sitting47&&b().done,'Close first encounter')
    go('e','again');await reload();go('e','remember')
   }
   if(name==='end'){
    go('e','reply');go('e','request');go('e','instead');go(2,'terms');go('e','end')
    must(d().channel46.at==='jointLater'&&b().future==='bench','Report overwritten')
   }
   ticks(18)
  }
  window.bayTest47={route,draw:()=>r.lens()}
 }
 await window.bayTest47.route(name)
 await new Promise(resolve=>setTimeout(resolve,110))
 window.bayTest47.draw()
 return name
}
