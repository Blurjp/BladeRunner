// North Apron, after Salt Bend. Each place is optional, in any order.
// Locations are on the approach side of the real desk, binoculars and rack.
const locations48=Object.freeze([
 {id:'dispatch',x:-12.3,z:-12.16,name:'Dispatch · Radio desk'},
 {id:'lookout',x:6.76,z:-34.55,name:'Lookout · Binoculars'},
 {id:'hangar',x:11.65,z:-14.75,name:'Hangar · Parts rack'}
].map(x=>Object.freeze(x)))
function traceAt48(x,z){
 if(!Number.isFinite(x)||!Number.isFinite(z))return null
 return locations48.find(p=>(p.x-x)**2+(p.z-z)**2<=1.55**2)?.id??null
}
function initialTrace48(){
 return {dispatch:0,lookout:0,hangar:0,parcel:null,reply:null}
}
function validTrace48(t){
 if(!t||typeof t!=='object'||Array.isArray(t)||Object.keys(t).length!==5)return false
 if(!Object.keys(initialTrace48()).every(k=>Object.hasOwn(t,k)))return false
 if(![0,1,2,3].includes(t.dispatch)||![0,1,2].includes(t.lookout)||![0,1,2].includes(t.hangar))return false
 if(t.hangar===2?!['signed','plain'].includes(t.parcel):t.parcel!==null)return false
 if(t.dispatch===3)return t.lookout===2&&t.hangar===2&&['knock','wait'].includes(t.reply)
 return t.reply===null
}
function traceView48(b,t,id){
 const place=locations48.find(p=>p.id===id)
 if(!place||b?.at!=='end'||b.done!==true||!validTrace48(t))return null
 const seen=t.lookout===2,sent=t.hangar===2,live=t.dispatch>=2
 const named=t.parcel==='signed',knocked=t.reply==='knock',van=b.rescue==='axle'
 const view=(title,text,...actions)=>({title,caption:place.name,text,actions})
 if(id==='dispatch'){
  const title='The spare ear'
  if(!t.dispatch)return view(title,(van?
   'Mercy 31 is still blinking on the map. I know what that little girl will be wearing while she waits.':
   'Five lights waiting at the same stop. The sixth, for the coach lift, is black.')+
   ' Someone has sewn a second cord into the headset.','Turn the earpiece inside out')
  if(t.dispatch===1)return view(title,
   'A plug falls out of the lining. A spoon is stamped on the tip. Under the lip of the desk, the same little spoon marks a socket.',
   'Plug it in under the desk')
  if(!sent)return view(title,(seen?
   'I hear a pulley. Through the glasses I saw where the rope ended. ':
   'A pulley squeaks. Cutlery rattles a long way down. ')+
   'Following the cord with my finger, I find two words burnt into the wood. HANGAR WEST.')
  if(!seen)return view(title,
   'The pulley stops. Six quick scrapes, then a longer one. If I could see under the quay I might know what I’m hearing. There are field glasses at the lookout.')
  if(!t.reply)return view('A place left over',
   'Six knives against six plates. A chair scrapes out. I can see it in my mind now, the empty place at the end. My knuckle is resting on the mouthpiece.',
   'Knock against the wood','Stay quiet and listen')
  const echo=knocked?(b.shared?
   'A knock comes back with my little stumble in the middle. Mika used to hear my feet going down that hall. I wonder who else did.':
   'One knock comes back. Then another, much softer. I nearly give my name. I can still feel Mika’s hand gripping my collar.'):
   (b.warn==='van'?
   'There’s a long breath in the cup of my hand. I remember Tomas at the rail, how hard he had to work just to keep talking.':
   'Someone puts down a knife and waits. I can hear a watch ticking right beside the receiver. For a moment we keep each other company.')
  return view('A place left over',echo+' The pulley starts up towards the hangar.')
 }
 if(id==='lookout'){
  const title='Under the waterline'
  if(!t.lookout)return view(title,
   'The glasses are set much too low for aircraft. One eyepiece is blind with salt. There’s a clean crescent where somebody has pressed a thumb.',
   'Wipe the glass with your cuff')
  if(t.lookout===1)return view(title,(live?
   'A cord drops beneath the quay. I can almost hear the pulley through my sleeve.':
   'Below the rail a washing line runs into the dark.')+
   ' There’s a yellow square in the water. Even when a wave breaks over it, the corners stay sharp.',
   'Follow the reflection up to its source')
  if(!sent)return view(title,
   'A lit kitchen under the road. Six plates on a sill. A woman in an apron is waiting by a wire basket. The rope leads up through the floor of the hangar.')
  if(!t.reply)return view('The seventh piece',(named?
   'She smooths out the wrapper and holds my name up to the light.':
   'She checks both sides of the plain wrapper. Then she folds it into a little tray.')+
   ' Six pieces of my roll go on the plates. A seventh stays by the basket. '+(live?
   'She leans towards a receiver. I left its twin at Dispatch.':'The cord on her receiver runs towards Dispatch.'))
  return view('The seventh piece',(knocked?
   'The woman has her hand on the wall. Someone pulls a chair across for her.':
   'She has put her own chair by the empty end of the table.')+
   ' The seventh piece is gone. The rope is still swinging.'+(b.guide==='mika'?
   ' I’ll show Mika the iron door below the sill.':' I can see the top step where Tomas used to stand.'))
 }
 const title='The west rack'
 if(!t.hangar)return view(title,(b.view==='ramp'?
  'I recognise the yellow paint from the lift rail. A shallow bin of pins has worn a groove through it.':
  'There’s a draught behind the parts bins. A curl of brown paper flutters against a tin of pins.')+
  ' One tray moves when I lean on it.','Slide the parts tray aside')
 if(t.hangar===1)return view(title,(seen?
  'This must be the top of the line I saw from the lookout.':
  'A wire basket hangs in a little shaft. It smells of toast.')+
  ' I have a roll in my pocket from the coach. I can send it down with my name on the wrapper, or leave the paper clean.',
  'Sign Eli and lower the roll','Send it without a name')
 if(!t.reply)return view(title,(named?
  'My name was the last thing I saw before the basket slipped under the deck.':
  'The little parcel goes down without a name. The line slackens.')+
  (seen?' I could try the receiver at Dispatch.':' From the lookout I might see where it went.'))
 const companion=b.guide==='mika'?'Mika':'Tomas'
 const memory=b.meal==='kit'?'Kit would know what to do. He’d ask for the bill.':
  b.meal==='share'?'I break it in half. Kit would have asked me which half was mine.':
  b.meal==='eli'?'I paid my own way at Lamplight. It occurs to me I can let somebody feed me this once.':
  'I’ve eaten a lot of breakfasts standing up. I sit down for this one.'
 return view('The warm end',(named?
  'My wrapper comes back up with the end of the roll in it. Someone has gone over the letters of my name in salt.':
  'The basket comes back up. A warm crust wrapped in plain paper. They’ve left the outside blank too.')+
  ' '+memory+' I save a little for '+companion+'.')
}
function actTrace48(b,t,id,i){
 if(!Number.isInteger(i)||i<0)return false
 const current=traceView48(b,t,id)
 if(!current||i>=current.actions.length)return false
 if(id==='hangar'&&t.hangar===1)t.parcel=i===0?'signed':'plain'
 if(id==='dispatch'&&t.dispatch===2)t.reply=i===0?'knock':'wait'
 t[id]++
 return true
}
export {initialTrace48,validTrace48,locations48,traceAt48,traceView48,actTrace48}
