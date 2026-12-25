// Ground consequences. The Night Desk opens a pair of floor-specific calls for each cleared signal.
import followups20 from './callers20.json'
function normalizeCalls20(v){
 const f=v.calls20
 if(f===undefined)return
 const triple=q=>Array.isArray(q)&&q.length===3
 if(!f||!triple(f.heard)||!triple(f.sides)||!f.heard.every((h,i)=>
  [0,1,2,3].includes(h)&&(!h||v.pursuit20?.wins?.[i]>0)&&
  (f.sides[i]===-1||h===3&&[0,1].includes(f.sides[i]))))throw Error('Invalid Night Desk interviews')
}
function toggleFloorAudio20(){
 s.mute15=!s.mute15;save()
 if(s.mute15)ambience16?.pause()
 else ambience16?.play().catch(()=>{})
}
const phone20=()=>s.calls20??={heard:[0,0,0],sides:[-1,-1,-1]}
const cleared20=i=>s.pursuit20?.wins?.[i]>0
const bonusDesk20=side=>2*(s.calls20?.sides.filter(x=>x===side).length||0)
const exchangeFee20=()=>12+bonusDesk20(1)
function phoneLink20(){
 const wins=followups20.filter((_,i)=>cleared20(i)).length
 if(!wins)return ''
 return btn('Night Desk · '+phone20().sides.filter(x=>x>=0).length+'/'+wins,journalDesk20,'deskLink20 gold20')
}
function contactLink20(r){
 for(const [i,g] of followups20.entries()){
  if(!cleared20(i))continue
  const j=g[2].findIndex(p=>p.level===r.floor20)
  if(j>=0)return btn((phone20().heard[i]&(1<<j)?'Replay':'Call')+' · '+g[2][j].name+' · O',()=>listenDesk20(i,j),'incoming20')
 }
 return ''
}
function journalDesk20(){
 if(!dockScene19||!followups20.some((_,i)=>cleared20(i)))return
 const r=startView20('notes20'),d=phone20()
 let body='<p>Take the lift to a private terminal. Ask both callers a question before deciding what to do.</p>'
 for(const [i,g] of followups20.entries()){
  if(!cleared20(i))continue
  body+='<h3>'+g[0]+'</h3><div class="callRow20">'+g[2].map((p,j)=>btn('<img alt="" src="'+floorArt20(22+i*2+j)+'"><span>'+p.name+((d.heard[i]&(1<<j))?' ✓':'')+'<small>'+towerRoster20[p.level].level+' · '+towerRoster20[p.level].name+'</small></span>',()=>travelCall20(i,j),'deskVoice20-'+i+'-'+j)).join('')+'</div>'
  if(d.heard[i]===3)body+=btn(d.sides[i]<0?'Decide · '+g[1]:'Filed · '+g[3+2*d.sides[i]],()=>ruling20(i),'rulingLink20')
 }
 body+='<p class="sub20">Standing bonuses &nbsp; / &nbsp; Air freight +₵'+bonusDesk20(0)+' &nbsp; · &nbsp; Lift exchange +₵'+bonusDesk20(1)+'</p>'
 paper20(r,'NIGHT DESK  /  GROUND CHANNELS','After landing',body,btn('Back to lift',()=>lift20()),13,'deskBook20')
}
function travelCall20(i,j){
 if(!cleared20(i)||!dockScene19||sky19?.mode!=='dock')return
 const level=followups20[i][2][j].level
 if(dockScene19.floor20!==level)openFloor20(level)
 listenDesk20(i,j)
}
function listenDesk20(i,j,follow=false){
 const p=followups20[i][2][j]
 if(!cleared20(i)||!dockScene19?.stepFloor20||dockScene19.floor20!==p.level)return
 const r=startView20('read20'),f=phone20(),a=i*2+j,txt=follow?p.answer:p.line
 if(follow){f.heard[i]|=1<<j;save()}
 const back=()=>listenDesk20(i,j,follow)
 let body='<small>'+p.role+' &nbsp; / &nbsp; '+towerRoster20[p.level].name+'</small>'+
  (follow?'<h3>'+p.ask+'</h3>':'')+'<p>“'+txt+'”</p>'
 if(!follow)body+=btn('<i>01</i>'+p.ask,()=>listenDesk20(i,j,true),'option20 askDesk20')
 else if(f.heard[i]===3)body+=btn(f.sides[i]<0?'Compare accounts':'Read decision',()=>ruling20(i),'gold20 compareDesk20')
 else body+=btn('Take lift · Call '+followups20[i][2][1-j].name,()=>travelCall20(i,1-j),'gold20 nextCall20')
 const actions=btn('Replay',back,'replayCall20')+btn(s.mute15?'Unmute':'Mute',()=>{toggleFloorAudio20();back()},'muteCall20')+btn('Night Desk',journalDesk20,'deskBack20')
 paper20(r,'PRIVATE CALL  /  '+followups20[i][0],p.name,body,actions,22+a,'portrait20')
 speakFloor20(r,24+a,txt)
}
function ruling20(i){
 if(!dockScene19||!cleared20(i)||phone20().heard[i]!==3)return
 const r=startView20('read20'),f=phone20(),g=followups20[i],side=f.sides[i]
 const route=['air freight','lift exchange']
 function award(n){
  if(r!==dockScene19||r.view!=='read20'||f!==s.calls20||f.sides[i]!==-1||!cleared20(i)||f.heard[i]!==3)return
  f.sides[i]=n;save();ruling20(i)
 }
 const body=side===-1?g[2].map(p=>'<p><small>'+p.name+'</small><br>“'+p.answer+'”</p>').join('')+
  [0,1].map(n=>btn('<i>0'+(n+1)+'</i><span>'+g[3+n*2]+'<br><small>+₵2 per '+route[n]+' job</small></span>',()=>award(n),'option20 ruleCall20')).join('')+
  '<p class="sub20">This filing is permanent in this save.</p>':
  '<h3>'+g[3+side*2]+'</h3><p class="hintCard20">'+g[4+side*2]+'</p><p>You now earn an extra ₵'+bonusDesk20(side)+' on each '+route[side]+' job.</p>'
 paper20(r,'NIGHT DESK  /  '+g[0],g[1],body,btn('Night Desk',journalDesk20,'deskBack20')+btn('Tower lift',()=>lift20(),'deskLift20'),[8,7,10][i])
}
