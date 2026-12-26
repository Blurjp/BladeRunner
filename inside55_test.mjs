import * as m from './inside55.mjs'
function audit55(m){
 const check=(b,detail)=>{if(!b)throw Error('Coach 04 / '+detail)}
 const copy=x=>JSON.parse(JSON.stringify(x))
 let routes=0,steps=0,histories=0,lo=Infinity,hi=-1,refusals=0,messages=0,joined=0
 const tokens=new Set(),follows=new Set(),reasons=new Set()
 for(const shift of ['file','quiet','relay'])for(const help of ['waiting','sit','call'])for(const promise of ['own','carry'])for(const channel of ['shut','live'])for(const hearing of ['coSign','amend','seal']){
  const h=[shift,help,promise,channel,hearing]
  const world={pool54:{done:true,swim:help!=='waiting',outcome:shift,help,promise,channel},orchard53:{coda:true,outcome:hearing}}
  check(JSON.stringify(m.history55(world))===JSON.stringify(h),'read history')
  histories++
  for(let j=0;j<12;j++){
   const variant=j%6
   let r=m.new55(h)
   const plan=[
    ['seat','beth','turn','open','back','june','stay','face'],
    ['alone','vestibule','family','screen','date','leave','later'],
    ['what','graham','turn','job','stay','speak','wait'],
    ['seat','beth','turn','date','ride','hand'],
    ['alone','aisle','family','back','june','ride','face'],
    ['what','graham','job','stay','face','hand']
   ][variant]
   let canWalk=false,prep=0
   const yes=k=>check(m.advance55(r,k),'action '+k+' / '+variant)
   const no=k=>{const before=JSON.stringify(r);check(!m.advance55(r,k)&&before===JSON.stringify(r),'ignored '+k)}
   for(let i=0;i<100;i++){
    const s=m.inspect55(r)
    check(s,'read at '+i)
    r=copy(r)
    check(JSON.stringify(s)===JSON.stringify(m.inspect55(r)),'portable save')
    if(s.ending)break
    steps++
    check(s.result===null,'hidden outcome')
    const {row}=s
    if(row.who==='june'&&!s.place)check(h[0]==='relay'&&s.wire==='june','phone not connected')
    if(s.stage<2&&(variant===1||variant===4)){
     check(!/plimsolls|ice rink|school photograph|cheap seats|drove on twice/.test(JSON.stringify(s)),'private exchange leaked')
    }
    if(s.stage<3&&variant===2)check(!s.journal.some(line=>line.includes('Ada')),'early disclosure')
    if(row.prepare){
     prep++
     no('go')
     if(s.stage===0){
      no('june')
      for(const k of plan)if(['beth','graham','aisle','vestibule','screen','family','turn','open'].includes(k))yes(k)
     }else if(shift==='relay'&&plan.includes('june')){
      yes('june')
      yes('vestibule');no('ready')
      yes('beth')
      if(!m.inspect55(r).screen)yes('screen')
      no('ready');yes('screen')
      if(m.inspect55(r).turn)yes('turn')
      no('ready');yes('turn')
     }else if(shift!=='relay')no('june')
     check(m.validRide55(copy(r),world),'setup persisted')
     yes('ready')
    }else{
     no('ready')
     const opts=row.choices.map(o=>o[0])
     if(opts.includes('stay'))canWalk=opts.includes('ride')
     yes(s.place&&opts.length===2?opts[j>=6?1:0]:plan.find(k=>opts.includes(k))||opts[0])
    }
   }
   const end=m.inspect55(r),out=end.result
   check(end.ending&&prep===2&&out,'reached Bridge Street')
   check(out.price===(out.heard||out.joined),'unlocked testimony')
   if(variant===1)check(!out.heard&&!out.joined&&out.kept&&!canWalk&&out.reason==='private','private compartment')
   if(variant===2)check(!out.kept&&!canWalk&&out.reason==='proxy','not speaking over Beth')
   if(variant===3)check(out.reason==='door'&&out.follow==='shelter','walk')
   if(variant===0)check(out.kept&&out.reason==='direct','witness')
   if(shift==='relay'&&plan.includes('june')){
    check(out.joined===(help!=='waiting'),'consent')
    if(help==='waiting')check(out.witness==='declined'&&!end.heardLines.some(([a,b])=>a==='June Price'&&b.startsWith('Blue.')),'June declined')
   }
   if(shift!=='relay')check(!out.joined&&out.witness!=='june','no live connection')
   check(out.follow!=='alone'||out.reason==='proxy'||out.trust<=0,'ending')
   check(m.validRide55(r,world),'snapshot')
   if(help==='waiting')check(m.validRide55(r,{...world,pool54:{...world.pool54,help:'sit',swim:true}}),'side story after ride')
   check(!m.validRide55(r,{...world,orchard53:{...world.orchard53,outcome:hearing==='seal'?'amend':'seal'}}),'other history')
   no('go')
   for(const patch of [{log:[...r.log,'go']},{log:[['beth',false,'open',false]]},{setup:['beth',true,'open',false]},{log:Array(111).fill('go')},{reward:true},{log:[['go']]},{h:[]},{version:56}]){
    check(!m.inspect55({...r,...patch}),'reject malformed save '+Object.keys(patch))
   }
   const bad=copy(r);bad.log[bad.log.findIndex(Array.isArray)]=['beth',false,'june',true]
   check(!m.inspect55(bad),'false relay')
   lo=Math.min(lo,r.log.length);hi=Math.max(hi,r.log.length)
   tokens.add(out.token);follows.add(out.follow);reasons.add(out.reason)
   if(out.witness==='declined')refusals++
   if(out.joined)joined++
   if(out.witness==='message')messages++
   routes++
  }
 }
 check(tokens.size===10&&follows.size===5&&reasons.size===4&&joined&&messages&&refusals,'coverage')
 return {histories,routes,steps,lo,hi,refusals,joined,messages,leads:tokens.size,follow:[...follows],reasons:[...reasons]}
}
console.log('The Inside Seat',audit55(m))
