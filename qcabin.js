window.testDeck=(i,combat)=>{
 board12(i,combat);if(combat)deckUI12()
 let t=bay;keys.w=true;keys.f=combat
 t.clock=1.3;sweep12(t,.05);return renderer.domElement.toDataURL('image/jpeg',.95)
}
window.verifyDeck=()=>{
 let out=[],fn=grade12;grade12=()=>{}
 for(let i of [2,3,4]){
  board12(i,false);let t=bay;keys.w=true;keys.shift=true
  for(let n=0;n<500;n++)sweep12(t,1/45)
  if(t.hero.x<t.span-.4)throw Error('blocked aisle '+i)
  keys={};t.angle=Math.PI;keys.w=true
  for(let n=0;n<30;n++)sweep12(t,1/45)
  if(t.hero.x>t.span-1)throw Error('return')
  board12(i,true);deckUI12();t=bay
  keys.w=keys.f=keys.shift=true
  for(let n=0;n<850&&!t.finished;n++){sweep12(t,1/45);if(t.drops===t.foes.length&&t.hero.x>t.goal-.6)take12()}
  out.push([t.drops,t.hero.hp,t.hero.x,t.finished])
  if(!t.finished||t.hero.hp<=0)throw Error('unresolved '+JSON.stringify(out))
 }
 let credit=state().credits;loadSave();if(!s.raids12.every(Boolean)||state().credits!==credit)throw Error('save')
 board12(4,true);deckUI12();let t=bay
 for(let n=0;n<1000&&!t.finished;n++)sweep12(t,.04)
 out.push(['no defense',t.hero.hp,t.finished])
 grade12=fn;return out
}
