import outsideScript40 from './request40.json'
import audio40 from './audio40.json'

const lines40=outsideScript40.lines
const colors40=[0xffa134,0x42f1fa,0xff3938],colorNames40=['Amber','Blue','Red']
const cases40=['Register Tide House','Send the clinic van','Staff the night bus']
const cueSpot40=x=>x.startsWith('stamp')?5:x==='iDev'?2:({t:0,v:0,m:1,n:1,h:1,d:2,s:2,p:3,k:4,i:5,b:6,e:6})[x[0]]
function fresh40(){
 return {mode:'walk',cue:'',spot:-1,origin:-2,letter:-1,choice:-1,lamps:[0,0,0],tries:0,
  mika:false,salt:false,van:false,tender:false,asked:false,reply:-1,photo:false,
  dev:false,tape:false,permit:false,key:false,heard:false,sunday:false,consent:false,
  inspector:false,ready:false,call:false}
}
function pattern40(c){
 return [[1,2,0],[2,0,1],[0,2,1],[2,1,0]][Math.max(0,c.origin+1)]
}
function validate40(v){
 const d=v.sky28,h=d?.half39,c=d?.court40
 if(c===undefined)return
 const n=(k,a,b)=>Number.isInteger(k)&&k>=a&&k<=b
 if(!c||!h||Object.keys(fresh40()).some(k=>typeof c[k]!==typeof fresh40()[k])||
  !n(c.spot,-1,6)||!n(c.origin,-2,2)||!n(c.choice,-1,2)||!n(c.letter,-1,5)||!n(c.reply,-1,1)||
  !n(c.tries,0,99)||!Array.isArray(c.lamps)||c.lamps.length!==3||!c.lamps.every(v=>n(v,0,2))||
  !['walk','line','post'].includes(c.mode)||(c.mode==='walk')!==(c.spot===-1)||
  (c.mode!=='walk'&&(!h.on||h.mode!=='walk'||c.origin===-2))||
  (c.mode==='line'?(!Object.hasOwn(lines40,c.cue)||cueSpot40(c.cue)!==c.spot):c.cue!=='')||
  (c.mode==='post'&&(c.spot!==6||!c.key||!c.dev||c.heard))||
  (c.letter>=0&&Math.floor(c.letter/2)!==c.origin)||(c.reply>=0&&!c.asked)||
  (c.asked&&!(c.mika&&c.van))||(c.permit&&!(c.mika&&c.van))||
  (c.key&&!c.permit)||(c.tape&&!c.dev)||(c.dev&&!c.photo)||
  (c.heard&&!(c.key&&c.dev&&pattern40(c).every((a,i)=>c.lamps[i]===a)))||
  (c.sunday&&!(c.reply===1&&c.heard))||(c.consent&&!c.sunday)||
  (c.choice!==-1&&!(c.ready&&c.heard))||(c.choice===2&&!c.consent)||
  (c.cue==='iReady'&&(!c.ready||c.choice!==-1))||
  (c.cue==='iDev'&&(!c.consent||!c.sunday))||
  (['bRun','bBoy','bStay','bCall'].includes(c.cue)&&!c.heard)||
  (c.cue.startsWith('note')&&+c.cue.at(-1)!==c.letter)||
  (c.cue==='kTake'&&!c.key)||(c.cue==='pFlip'&&!c.photo)||
  (c.call&&c.choice<0)||(c.ready&&!c.heard)||
  (c.mode==='line'&&/^(stamp|home|van|son|box|ink|eve)/.test(c.cue)&&+c.cue.at(-1)!==c.choice))
   throw Error('Invalid Request Stop save')
}
function speak40(c,x){
 if(!Object.hasOwn(lines40,x)||cueSpot40(x)!==c.spot)throw Error('Bad line at '+c.spot+' / '+x)
 c.mode='line';c.cue=x
 const fact={mSalt:'salt',mStart:'mika',mLove:'tender',tProof:'van',pFlip:'photo',mWish:'asked',
  mNext:'permit',kTake:'key',dPrint:'dev',dAfter:'tape',bRun:'heard',iCost:'sunday',
  iDev:'consent',iWait:'inspector',iReady:'ready'}[x]
 if(fact)c[fact]=true
 if(x==='tYes'||x==='tNo')c.reply=+(x==='tNo')
 if(x.startsWith('stamp'))c.choice=+x.at(-1)
 if(x.startsWith('eve'))c.call=true
}
function meet40(c,h,i){
 if(c.mode!=='walk'||!sites40[i])return
 if(c.origin===-2){c.origin=h.choice;c.letter=h.delivered?h.post:-1}
 c.spot=i
 const f=c.choice
 if(f>=0)return speak40(c,['van'+f,'home'+f,'son'+f,'pBack','kBack','ink'+f,'box'+f][i])
 if(i===0)speak40(c,!c.van?(c.salt?'tSalt':'t0'):c.asked&&c.reply<0?'tAnswer':c.reply>=0?'tHold':c.photo?'tPhoto':'tAgain')
 if(i===1)speak40(c,!c.mika?(c.letter>=0?'note'+c.letter:'m'+(c.origin+1)):!c.van?'mAgain':
  !c.permit||!c.asked?'mDebt':'mSoon')
 if(i===2)speak40(c,c.sunday&&!c.consent?'iDev':c.dev?(c.tape?'dHold':'dListen'):c.photo?'dPrint':'d0')
 if(i===3)speak40(c,c.photo?'pBack':'p0')
 if(i===4)speak40(c,!c.permit?'kLock':c.key?'kBack':'k0')
 if(i===5)speak40(c,c.heard?'iOffer':c.inspector?'iBack':'i'+(c.origin+1))
 if(i===6)speak40(c,c.heard?'bCall':'bFirst')
}
function replies40(c){
 if(c.mode!=='line')return []
 const x=c.cue,one=(t,l='Continue')=>[[l,t]],back=['Step away','@walk']
 const go={mCoffee:'mSalt',mSalt:'mStart',mGlass:'mStart',tSalt:'t0',tPrivate:'tBed',tBed:'tLight',
  tLight:'tProof',tWork:'tProof',mLove:'mAsk',mAsk:'mWish',mWish:'mNext',mWork:'mNext',
  tPhoto:'tAgain',dName:'dLost',dMeter:'dLost',dPrint:'dKey',dTape:'dAfter',dAfter:'dHold',
  iWhy:'iLaw',iLaw:'iWait',iOffer:'iRide',iRide:c.reply===1?'iCrew':'iReady',
  iCrew:c.consent?'iReady':'iCost',iCost:'iReady',bRun:'bBoy',bStay:'bCall'}
 if(Object.hasOwn(go,x))return one(go[x])
 if(x.startsWith('note'))return one('m'+(c.origin+1))
 if(/^m[0-3]$/.test(x))return [['Who sat here?','mCoffee'],['Why the saucer?','mGlass']]
 if(/^i[0-3]$/.test(x))return [['How many stops have you closed?','iWhy'],['What will keep this one?','iLaw']]
 if(x.startsWith('box'))return [['Put Eve through.','eve'+c.choice],back]
 switch(x){
  case 't0':return [['Why did you leave?','tPrivate'],['How many people need the bus?','tWork']]
  case 'mDebt':return [['What did you both want?','mLove'],['I just need the key.','mWork']]
  case 'tAnswer':return [['Do you want to see her?','tYes'],['What can you give without giving up your home?','tNo']]
  case 'tHold':return [...(c.reply===0?[['What about a shift at the stop?','tNo']]:[]),back]
  case 'd0':return [['What was her name?','dName'],['Is it still connected?','dMeter']]
  case 'dKey':return [['Let me hear the tape.','dListen'],back]
  case 'dListen':return [['Hold still and listen.','dTape'],back]
  case 'p0':return [['Turn the print over','pFlip'],back]
  case 'k0':return [['Take the request key','kTake'],back]
  case 'bFirst':return c.key&&c.dev?[['Unlock the panel','@post'],back]:[back]
  case 'bBoy':return [['I waited for you.','bStay'],['Tell me where to file.','bCall']]
  case 'iReady':return [[cases40[0],'stamp0'],[cases40[1],'stamp1'],...(c.consent?[[cases40[2],'stamp2']]:[]),['Keep the book open','@walk']]
  default:return [back]
 }
}
function close40(c){
 c.mode='walk';c.cue='';c.spot=-1
}
function choose40(c,i){
 const to=replies40(c)[i]?.[1]
 if(!to)return false
 if(to==='@walk')close40(c)
 else if(to==='@post'){c.mode='post';c.cue=''}
 else speak40(c,to)
 return true
}
function press40(c,key){
 if(c.mode!=='post')return false
 if(['1','2','3'].includes(key)){
  c.lamps[+key-1]=(c.lamps[+key-1]+1)%3
  return true
 }
 if(key!=='e'&&key!=='enter')return false
 if(!pattern40(c).every((n,j)=>n===c.lamps[j])){c.tries=Math.min(99,c.tries+1);return 'miss'}
 speak40(c,'bRun');return true
}
function objective40(c){
 if(c.choice>=0)return c.call?[1,'Return to Mika or explore both streets.']:[6,'Check the request post for a call.']
 if(!c.mika)return [1,'Find Mika at the Last Cup.']
 if(!c.van)return [0,'Ask Tomas about the apartment.']
 if(!c.photo)return [3,'Turn over the print at Lightwell.']
 if(!c.dev)return [2,'Show the print to Dev.']
 if(!c.permit)return [1,'Ask Mika about the request key.']
 if(!c.key)return [4,'Collect the key at Tide House.']
 if(!c.heard)return [6,'Set the lamps on the post in Ferry Walk.']
 if(c.sunday&&!c.consent)return [2,'Ask Dev about Sunday mornings.']
 if(c.ready&&!c.asked)return [1,'Ask Mika what she wants, or return to Union Hall.']
 if(c.ready&&c.reply!==1)return [0,'Ask Tomas about a shift, or return to Union Hall.']
 return [5,'Meet Desmond at Union Hall.']
}
