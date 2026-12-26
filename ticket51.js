// Only the 8 key at Bay 2 commits a preview. Use the previous episode's
// own actions to sign its statement and gather the optional evidence.
histories50.push(
 {...histories50[0],name:'Wren · The count',route:'Mika · File the tape at court.',verdict:'court',
  recap:'Six people left their homes. You and Ellis proved the ferry receipts used a recording. Iris agreed to play the whole tape in court. A crew is counting residents.'},
 {...histories50[1],name:'Wren · First watch',route:'Tomas · Withdraw the master.',verdict:'withdraw',
  recap:'The kitchen flooded. Six people are back home. Ellis gave up his royalties to stop the false ferry receipts. You kept watch until two.'},
 {...histories50[1],name:'Wren · The long way',route:'Tomas · Bring Nine around.',verdict:'boat',
  recap:'Six residents could stay. The rescue boat had never picked them up. You found an engine room number and Iris brought Nine in by hand. The west crossing is suspended.'})
function confirm51(g,h){
 const html='<p><b>'+h.name+'</b></p><p>'+h.recap+'</p><p>This records the journey from Salt Bend through Room Tone. Meet Iris at the last lock. Other cases stay as you left them.</p>'
 pane44(g,'Change of Watch','Chapter start &nbsp; / &nbsp; Bay 2',html,g('z','Change history')+g('8','Start Change of Watch','gold28'),'file44 jump50')
}
function ticket51(f,n){
 const u=f.under49,b=first50(u.story),h=histories50[n-1]
 for(let i=0;i<112&&!b.done;i++){
  if(b.at==='hunt'){
   const address=[3,1,5,6].find(x=>!b.visited.includes(x))
   if(!start50(b,address?'flat'+address:'ellis'))return false
  }else{
   if(b.at==='tune'&&!tune50(b,'align'))return false
   const pick=b.at==='stay'?actions50(b).findIndex(x=>x.to===h.verdict):
    b.at==='click'&&n!==5||b.at==='book'&&n===4?1:0
   if(!act50(b,pick))return false
  }
 }
 if(!b.done||b.verdict!==h.verdict)return false
 u.room50=b;u.talk50=false;f.wren51=firstReach51(b)
 return true
}
