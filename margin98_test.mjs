import test from 'node:test'
import assert from 'node:assert/strict'
import {margin98} from './blue98.mjs'

test('In the Margin allows either search order and preserves privacy and custody',()=>{
 let count=0
 for(const promise of ['locker','pilot']){
  const pilot=promise==='pilot',lead=pilot?'omar97':'june97',other=pilot?'june97':'omar97'
  const p={done:true,promise}
  for(const swap of [false,true])for(const image of ['turn','hold'])
   for(const voice of ['press','wait'])for(const give of ['lend','seal']){
    const log=[]
    const stops=['lane98','light98']
    if(swap)stops.reverse()
    for(const place of [lead,...stops,'proof98',lead,other]){
     const x=margin98(p,log,place)
     assert.ok(x.active&&!x.done&&x.actions.length)
     const action=[image,voice,give][log.length-3]||x.actions[0][0]
     assert.ok(x.actions.some(([id])=>id===action))
     assert.equal(margin98(p,[...log,'?']),null)
     log.push(action)
     assert.ok(margin98(p,log))
     assert.equal(margin98({...p,done:false},log),null)
    }
    const end=margin98(p,log,lead)
    assert.ok(!end.done&&end.actions.length===2&&end.note.includes(give==='lend'?'lining':'receipt'))
    assert.ok(end.note.includes(pilot?(voice==='press'?'cord':'good ear'):(voice==='press'?'Mr. Eli':'chairs')))
    assert.equal(margin98(p,[...log,'seal']),null)
    assert.equal(margin98(p,[log[0],log[1],log[1]]),null)
    assert.equal(margin98({...p,promise:pilot?'locker':'pilot'},log),null)
    for(const memory of ['own','borrow'])for(const access of ['share','private']){
     const written=[...log,memory],path=[...written,access]
     const hand=margin98(p,written,other)
     assert.equal(hand.actions.length,2)
     assert.equal(hand.target,other)
     assert.equal(margin98(p,written,lead).actions.length,0)
     assert.equal(margin98(p,[...log,access]),null)
     assert.equal(margin98(p,[...written,memory]),null)
     const after=margin98(p,path,lead)
     assert.ok(!after.done&&after.target==='kit97'&&!after.actions.length)
     assert.ok(after.note.includes(access==='share'?(pilot?'yellow seats':'green'):(pilot?'sleeve':'cup')))
     assert.equal(margin98(p,path,'proof98').note,margin98(p,log,'proof98').note)
     assert.ok(margin98(p,path,other).note)
     assert.equal(margin98(p,[...path,access]),null)
     for(const source of ['runoff','raking','askKit']){
      const kit=margin98(p,path,'kit97',source==='runoff')
      assert.ok(kit.actions.some(([key])=>key===source))
      assert.ok(!kit.actions.some(([key])=>key===(source==='runoff'?'raking':'runoff')))
      const first=[...path,source]
      assert.equal(margin98(p,first,'elsie97',true).note,margin98(p,first,'elsie97',false).note)
      for(const who of ['name','spare'])for(const fate of ['correct','leave']){
       const next=[...first,who]
       assert.equal(margin98(p,next).target,'wire97')
       const final=[...next,fate]
       assert.equal(margin98(p,final,'proof98').note,margin98(p,path,'proof98').note)
       assert.equal(margin98(p,final,lead).note,after.note)
       assert.ok(margin98(p,final,'kit97').note.includes(fate==='correct'?'paid hour':'oilskins'))
       assert.equal(margin98(p,final).target,'mae98')
       assert.equal(margin98(p,[...final,'correct']),null)
       for(const copy of ['carbon','initials'])for(const floor of ['invite','quiet'])for(const file of ['trial','hearing']){
        const record=[...final,copy],bell=[...record,floor],filed=[...bell,file]
        assert.equal(margin98(p,record).target,'rosa98')
        assert.equal(margin98(p,bell).target,'case98')
        assert.equal(margin98(p,[...record,file]),null)
        const resolved=margin98(p,filed,'mae98')
        assert.ok(!resolved.done&&resolved.note.includes(file==='hearing'?(copy==='carbon'?'summonses':'disputed shift'):(floor==='invite'?'queue':'shoes')))
        assert.ok(margin98(p,filed,'rosa98').note)
        assert.equal(margin98(p,filed,'kit97').note,margin98(p,final,'kit97').note)
        assert.equal(margin98(p,filed,'proof98').note,margin98(p,path,'proof98').note)
        assert.equal(margin98(p,[...filed,file]),null)
        for(const focus of ['child','pay'])for(const voice of ['read','listen'])for(const place of ['chair','outside']){
         const gate=[...filed,focus],talk=[...gate,voice],done=[...talk,place]
         assert.equal(margin98(p,gate).target,'lane98')
         assert.equal(margin98(p,talk).target,'rosa98')
         assert.equal(margin98(p,[...gate,place]),null)
         const pool=margin98(p,done,'lane98')
         assert.ok(!pool.done&&pool.actions[0][0]==='wind')
         assert.ok(pool.note.includes(place==='chair'?(voice==='read'?'write your bit':'catch'):(voice==='read'?'crossed out':'two voices')))
         assert.ok(margin98(p,done,'rosa98').note.includes(focus==='child'?'goggles':'ticket stub'))
         assert.equal(margin98(p,done,'mae98').note,resolved.note)
         assert.equal(margin98(p,done,'case98').note,margin98(p,filed,'case98').note)
         assert.equal(margin98(p,[...done,'chair']),null)
         const stub=[...done,'wind'],lead=p.promise==='pilot'?'omar98':'june98',other=lead==='omar98'?'june98':'omar98'
         assert.equal(margin98(p,stub).target,lead)
         assert.equal(margin98(p,[...stub,'post']),null)
         for(const prompt of ['tell','blind'])for(const dial of ['arrival','departure']){
          const testimony=[...stub,prompt],mark=[...testimony,dial]
          assert.equal(margin98(p,testimony).target,'clock97')
          assert.equal(margin98(p,mark).target,other)
          for(const sign of ['post','pocket']){
           const end=[...mark,sign],again=margin98(p,end,lead)
           assert.ok(!again.done&&again.target===lead&&again.actions.length===2)
           assert.ok(again.note.includes(prompt==='tell'?'badly':'shoes'))
           assert.ok(again.note.includes(sign==='post'?(end[7]==='share'?'reading room':'public board'):'saucer'))
           assert.ok(margin98(p,end,'clock97').note.includes(dial==='arrival'?'transfer mark':'staff mark'))
           assert.equal(margin98(p,[...end,sign]),null)
           assert.equal(margin98(p,[...end,'carry']),null)
           for(const question of ['hands','mittens']){
            const response=[...end,question],visit=[...response,'carry']
            assert.equal(margin98(p,response,lead).actions[0][0],'carry')
            assert.equal(margin98(p,visit).target,other)
            for(const plan of ['practice','breakfast']){
             const result=[...visit,plan],meal=margin98(p,result,'lane98')
             assert.ok(!meal.done&&meal.target==='lane98'&&meal.actions[0][0]==='receipt')
             assert.ok(meal.note.includes(dial==='arrival'?'inbound bell':'first boat'))
             assert.ok(meal.note.includes(plan==='breakfast'?(question==='hands'?'loaf':'butter'):(question==='hands'?'seven':'towel')))
             assert.equal(margin98(p,[...result,plan]),null)
            }
           }
          }
         }
         count++
        }
       }
      }
     }
    }
   }
 }
 assert.equal(count,98304)
})

test('The Quiet Key keeps both household decisions and every service choice',()=>{
 const p={promise:'locker',done:true}
 let count=0
 for(const signed of ['post','pocket'])for(const meal of ['breakfast','practice']){
  const start=['keys','wax','label','turn','wait','lend','own','share','runoff','spare','correct','carbon','invite','trial','child','read','chair','wind','blind','arrival',signed,'hands','carry',meal,'receipt']
  assert.equal(margin98(p,start).target,'grace95')
  assert.ok(margin98(p,start,'grace95').note.includes(meal==='breakfast'?'loaf':'rolls'))
  assert.equal(margin98(p,[...start,'sample']),null)
  for(const ask of ['paid','gift'])for(const tool of ['repair','sample'])for(const rota of ['initial','blank'])for(const line of ['link','local']){
   const path=[...start,ask,tool,rota,line]
   for(const [i,site] of ['grace95','ward95','june96','omar96','grace95'].entries()){
    const row=margin98(p,JSON.parse(JSON.stringify(path.slice(0,25+i))),site)
    assert.equal(row.target,site)
    assert.equal(row.actions.length,i===4?0:2)
    if(i<4)assert.ok(row.actions.some(([key])=>key===path[25+i]))
    if(i===2)assert.ok(row.note.includes(signed==='post'?'signed correction':'sealed'))
   }
   const last=margin98(p,path,'grace95')
   assert.ok(last.done&&last.note.includes(ask==='paid'?'paid minutes':'orange'))
   assert.ok(last.note.includes(line==='local'?'loose key':tool==='repair'?'goes down':'ticks'))
   assert.ok(margin98(p,path,'june96').note.includes(rota==='initial'?'Thursday':'spoon'))
   assert.ok(margin98(p,path,'ward95').note.includes(tool==='repair'?'wax':'felt'))
   assert.ok(margin98(p,path,'omar96').note.includes(line==='link'?'reach':'chair'))
   assert.equal(margin98(p,path,'lane98').actions.length,0)
   assert.equal(margin98(p,[...path,'receipt']),null)
   count++
  }
 }
 assert.equal(count,64)
})
