import story38 from './alterations38.json'
import audio38 from './audio38.json'

// Only facts and the current beat are stored. The render objects belong to the scene.
const words38=story38.lines
const results38=['Register opened','Return sealed','Pilot grounded']
const items38=['Collar','Left cuff','Pocket']
const lamps38=['White','Low amber','Blue UV']
const correct38=[2,1,0]
const speaker38={0:'Nina Cole',2:'Ada Finch',18:'Rosa Lane',64:'Ruth Cole',65:'Eve North'}
const proof38=['The bundle was stamped at Station Six. More than one coat bore Eli’s name.','Three old seams let the sleeve out. Fresh red thread shortens it for smaller hands.','The brass key is tagged 4B. Ada knows how to lift the door.']
function fresh38(d,w){
 const j=d.shift37,prev=j?.choice??-1
 return {active:true,cue:['cold','stairs','shoes','rota'][prev+1],prev,mark:!!j?.asked,
  window:w?.breach?-1:w?.end===2?1:w?.end===3?2:0,
  zone:-1,light:0,found:0,heard:0,wrong:0,public:false,pilot:false,called:false,choice:-1,returned:false,personal:false,auto:false}
}
function valid38(v){
 const d=v.sky28,b=d?.seam38
 if(b===undefined)return
 const integer=(key,min,max)=>Number.isInteger(b[key])&&b[key]>=min&&b[key]<=max
 if(!b||typeof b.cue!=='string'||(!Object.hasOwn(words38,b.cue)&&!['case','file'].includes(b.cue))||
  !['active','mark','public','pilot','called','returned','personal','auto'].every(key=>typeof b[key]==='boolean')||
  !integer('prev',-1,2)||!integer('window',-1,2)||!integer('zone',-1,2)||!integer('light',0,2)||
  !integer('found',0,7)||!integer('heard',0,7)||(b.heard&~b.found)||!integer('wrong',0,99)||!integer('choice',-1,2)||
  (b.pilot&&!b.called)||(b.choice===2&&!b.pilot)||(b.choice>=0&&b.found!==7)||
  ((b.cue==='file'||b.returned||/^(return|ink|seal|witness|echo|needle|which)/.test(b.cue))&&b.choice<0)||
  (b.active&&(!d.post33?.ride||d.command34?.phase!=='ride'||d.post33.time||d.shift37?.active)))
  throw Error('Invalid Station Six save')
}
// Keep every question as a distinct player action, even in auto-play mode.
function replies38(b){
 const x=b.cue
 const next=(cue,title='Continue')=>[[title,cue]]
 const after=b.found===7?'pair':'case',call=b.prev===2?'owed':b.window===2?'apart':'pilot'
 const follow=b.public?'echoopen':'echoprivate'
 const links={
  cold:'ada',stairs:b.mark?'mark':'plain',shoes:b.mark?'mark':'plain',rota:b.mark?'mark':'plain',
  plain:'ada',mark:'ada',remember:'business',business:b.window<0?'broken':b.window===1?'together':'cuff',
  together:'cuff',broken:'cuff',cuff:'bench',keyfirst:'key',lastkey:'key',
  wrongtag:'pair',wrongdoor:'pair',angry:'call',soft:'call',open:'answered',answered:'eve',private:'eve',
  money:'law',son:'law',law:'refuse',refuse:'pause',owed:'log',apart:'log',pilot:'log',log:'warn',
  adawarn:'speak',speak:'offer',offer:'yes',yes:'decide',roster:'decide',
  ruth:'teeth',teeth:'decide',ink:'ink2',seal:'seal2',witness:'witness2',
  ink2:follow,seal2:follow,witness2:follow,echoopen:'needle',echoprivate:'needle',
  needle:'which',which:'file',return0:'file',return1:'file',return2:'file'
 }
 if(Object.hasOwn(links,x))return next(links[x])
 switch(x){
  case 'ada':return [['Where did I sit?','remember'],['Who needs my coat?','business']]
  case 'bench':return next('case','Switch on the inspection lamp')
  case 'case':return b.found===7?next('pair','Compare the evidence'):[]
  case 'label':return [['Why my name?','asklabel'],['Read the stamp into the record.','filelabel']]
  case 'stitch':return [['Whose hands were smaller?','askthread'],['That’s your thread, Ada.','filethread']]
  case 'key':return [['What did the door open onto?','askkey'],['Check the housing plan.','filekey']]
  case 'asklabel':case 'filelabel':case 'askthread':case 'filethread':case 'askkey':case 'filekey':
   return next(after,after==='pair'?'Put the facts together':'Back to the lamp')
  case 'pair':return [['The name and the station','wrongtag'],['The key on its own','wrongdoor'],['The red seam and the key','admit'],['Recheck the coat','case']]
  case 'admit':return [['You let her hear that?','angry'],['How did she manage after that?','soft']]
  case 'call':return [['Let Eve speak in private.','private'],['Keep Ada here.','open']]
  case 'eve':return [['How do you know the rules?','money'],['What’s his name?','son']]
  case 'pause':return [['Call Rosa on the bridge.',call],['Hear Eve first.','roster']]
  case 'warn':return b.public?next('adawarn','Leave the channel open'):next('offer','Tell Rosa what the filing means')
  case 'decide':{
   const o=[['File the address','ink'],['Seal the record','seal']]
   if(b.pilot)o.push(['Use Rosa’s sworn landing','witness'])
   else if(!b.called)o.push(['Ask the pilot first',call])
   if(!b.personal&&(b.mark||b.heard===7))o.push(['Ask Ruth about my mother','ruth'])
   return o
  }
  case 'file':return b.returned?next('exit','Return to Nightjar'):[['Check the counter at dawn','return'+b.choice],['Return to Nightjar','exit']]
  default:throw Error('Unwritten reply '+x)
 }
}
function advance38(b,id){
 if(!replies38(b).some(a=>a[1]===id))return false
 if(id==='exit'){b.active=false;return true}
 if(id==='case'){b.zone=-1;b.light=0}
 if(id==='open')b.public=true
 if(['owed','pilot','apart'].includes(id))b.called=true
 if(id==='yes')b.pilot=true
 if(id==='ruth')b.personal=true
 if(id==='wrongtag'||id==='wrongdoor')b.wrong=Math.min(99,b.wrong+1)
 const kind=['asklabel','askthread','askkey'].indexOf(id)
 if(kind>=0)b.heard|=1<<kind
 const filing=['ink','seal','witness'].indexOf(id)
 if(filing>=0)b.choice=filing
 if(id==='file'&&b.cue.startsWith('return'))b.returned=true
 b.cue=id
 return true
}
function examine38(b){
 if(b.cue!=='case'||b.zone<0)return false
 const i=b.zone
 if(b.found&1<<i)return false
 if(b.light!==correct38[i]){b.wrong=Math.min(99,b.wrong+1);return false}
 b.cue=['label','stitch',b.found===0?'keyfirst':b.found===3?'lastkey':'key'][i]
 b.found|=1<<i
 return true
}
function bridge38(i,choice){return ['bay','desk','bridge'][i]+choice}
