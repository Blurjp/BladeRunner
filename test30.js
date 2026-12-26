window.beginTest30=()=>{
 let r=run28
 if(!r.rail){keyAction28(r,'u');keyAction28(r,'1')}
 return [r.rail?.q,ui.textContent.slice(0,210)]
}
window.shot30=async key=>{
 let r=run28
 if(!r.rail)beginTest30()
 let a=r.rail,q=a.q
 r.menu='';r.hidden=false;keys={};r.tilt=.0;r.zoom=1;r.view=0
 r.sound29?.pause();a.path=a.dialog=a.chase=null;a.info=-1
 let [mode,k,leg,w,clock]=key.replace('_','').split('.')
 let i=+k||0
 q.leg=+leg||0;r.d.light=+(w??1);q.t=+(clock??3)
 q.x=0;q.z=i*14+4;q.yaw=0
 if(mode==='door'){q.x=4.56;q.z=14;q.yaw=.27}
 if(mode==='platform'){q.x=4.24;q.z=14;q.yaw=1.57}
 if(mode==='window'){q.x=.7;q.z=i*14+4;q.yaw=-1.22;r.view=1}
 if(mode==='taxi'){q.x=-.66;q.z=18;q.yaw=1.004;r.view=1;r.tilt=-.052;q.t=49.1611;a.corr.step(15.93,2,533,0,r.d.light)}
 if(mode==='passenger'){q.x=.48;q.z=25.53;q.yaw=.81;r.view=1;r.tilt=.195}
 if(mode==='front'){q.x=0;q.z=-5;r.view=1}
 if(mode==='cab')r.view=1
 if(mode==='interview'||mode==='prop'){q.z=14*i+(mode==='prop'?.7:-.65);q.x=.18;q.yaw=1.57
  if(mode==='interview')talk30(r,i)
  else a.info=i
 }
 if(mode==='pursuit')startRush30(r)
 if(mode==='notes')toggle28(r,'railNotes')
 r.eli.o.rotation.y=q.yaw+Math.PI
 for(let n=0;n<9;n++)tick28(r,.05)
 hud28(r)
 await new Promise(ok=>setTimeout(ok,120))
 r.lens()
 if(key.startsWith('_'))return true
 return renderer.domElement.toDataURL('image/jpeg',.98)
}
window.suite30=async()=>{
 let r=run28
 const press=k=>keyAction28(r,k)
 const tick=(n=1)=>{while(n-->0)tick28(r,.06)}
 function check(yes,msg){if(!yes)throw Error(msg+' '+JSON.stringify([r.rail?.q,r.rail?.path,r.rail?.profile,r.menu,r.rail?.book]))}
 function until(test,msg,limit=1300){while(!test()&&limit-->0)tick();check(test(),msg)}
 function walk(k){press(k);until(()=>!r.rail?.path,'path '+k)}
 const resume=()=>{
  save();normalize30(JSON.parse(JSON.stringify(s)))
  leave28();loadSave();start28();r=run28;tick()
 }
 press('u');check(r.menu==='route30','ticket office')
 press('1');tick()
 check(feed30(r.rail.book)==='commercial'&&r.rail.paLine===paScript30.commercial[0],'original PA')
 for(let n of [0,1,2]){
  let old=r.rail.book.answers[3];r.rail.book.answers[3]=n
  announcement30(r.rail,1);tick()
  check(r.rail.paLine===paScript30[n===2?'heritage':'local'][1],'consequence '+n)
  r.rail.book.answers[3]=old
 }
 check(r.rail.q.leg===0&&r.rail.q.x>2,'platform')
 const a=r.rail,q=a.q
 q.z=14;q.yaw=Math.PI/2
 keys={w:true};tick(17);keys={}
 check(q.x>1.5&&q.x<2.17,'manually step into door')
 tick(270);check(q.leg===0&&a.profile.open===1,'hold door')
 keys={w:true};tick(12);keys={}
 check(q.x<.4,'boarding')
 q.yaw=0;keys={w:true,shift:true};tick(70);keys={}
 check(q.z< -6,'front glass')
 keys={s:true,shift:true};tick(182);keys={}
 check(q.z>48,'three gangways')
 q.z=42;keys={d:true};tick(16);keys={}
 check(q.x<1.4&&q.t>=16,'closed threshold')
 q.x=0;resume()
 check(r.rail&&r.rail.q.z===42&&r.rail.profile.speed>0,'save in motion')
 press('j');let paused=r.rail.q.t;tick(5)
 check(paused===r.rail.q.t&&ui.textContent.includes(radio30.title),'notebook pauses')
 ui.querySelector('.book29 article button').click()
 until(()=>!r.rail.path,'new lead')
 check(r.rail.info===1&&r.rail.book.found===2,'recording')
 press('e')
 for(let j of [1,2,0,3]){
  if(j!==1){walk(''+(j+1));check(r.rail.info===j,'inspect');press('e')}
  walk('t')
  check(r.rail.dialog.choices.length===(j===3?3:2),'choices '+j)
  if(j===1){
   await new Promise(ok=>setTimeout(ok,370))
   check(r.sound29.currentTime>0&&!r.sound29.error,'voice playback')
   press('r');tick()
  }
  press(j===3?'3':'2');press('e')
  check(r.rail.book.answers[j]>=0,'answer')
  normalize30(s)
 }
 walk('1');check(r.rail.book.returned&&r.rail.dialog,'last message')
 press('e');resume()
 check(r.rail.book.returned,'log persists')
 const backup=JSON.parse(JSON.stringify(s))
 backup.sky28.log30.answers[2]=0
 let rejected=false;try{normalize30(backup)}catch{rejected=true}
 check(rejected,'invalid gated response')
 press('k');check(r.rail.chase,'launch')
 let guard=130
 while(r.rail.chase&&guard-->0){
  const a=r.rail,u=a.chase
  keys={shift:true,w:Math.abs(u.z-a.q.z)>3.5}
  if(Math.abs(u.z-a.q.z)<5.6)press('q')
  tick()
 }
 keys={};check(r.rail.book.cleared,'pulse interception')
 for(let n=0;n<3;n++){
  if(!r.rail){press('u');check(r.rail,'re-enter via station')}
  if(r.rail.q.x>2)walk('f')
  until(()=>r.rail.q.t>19,'depart')
  const next=(r.rail.q.leg+1)%3
  press(' ');walk('f')
  check(r.rail.q.x>2.17&&r.rail.q.leg===next,'stop request')
  check(r.rail.paLine===paScript30.heritage[next],'changed broadcast')
  walk('t')
  check(!r.rail&&r.foot&&r.d.target===railStops30[next]&&stationHere30(r)===next,'lift exit')
 }
 press('f');until(()=>!r.foot,'aircraft recall')
 check(!r.room&&!r.d.trip30&&r.rail==null,'city restored')
 normalize28(s);normalize29(s);normalize30(s)
 leave28()
 return 'Manual walk, all 3 gangways, door hold, moving save, audio, four contacts, gate, pursuit, 3 stops and lifts, aircraft OK'
}
