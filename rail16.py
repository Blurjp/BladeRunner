"""Add story-only switch points to the existing Line 09 simulation."""
from pathlib import Path


def patch_rail(s):
    def once(old,new):
        nonlocal s
        if s.count(old)!=1:
            raise RuntimeError("V16 rail patch target "+old[:60])
        s=s.replace(old,new,1)
    once("function board12(i,active){", "function board12(i,active,railRide=false){")
    once("let t=new11(i,'sweep'),j=i-2","let t=new11(i,'sweep'),j=i-2\n if(railRide)t.rail16={travel:0,speed:0,seconds:0,stamps:0,secured:false,open:0,departed:false}")
    once("for(let s of [-1,1]){\n  let x=s*(t.span+.536)", "for(let s of [-1,1]){\n  if(railRide&&s>0)continue\n  let x=s*(t.span+.536)")
    once("const x=side*(t.span+.536)","if(t.rail16&&side>0)continue\n  const x=side*(t.span+.536)")
    once("deckUI12()\n if(active){", "if(railRide){fitRail16(t,beacon);return railHUD16(t)}\n deckUI12()\n if(active){")
    once("let t=bay,k=e.key.toLowerCase()\n if(t.flight14", "let t=bay,k=e.key.toLowerCase()\n if(t.rail16)return railKey16(t,k)\n if(t.flight14")
    once("function finish12(t,win){", "function finish12(t,win){\n if(t.rail16)return resolveRail16(t,win)")
    once("if(t.active&&keys.f)pulse12(t)", "if(t.active&&!t.rail16?.secured&&keys.f)pulse12(t)")
    once("if(t.active){t.time-=dt;if(a.hp<=0||t.time<=0)return finish12(t,false)}", "if(t.active&&!t.rail16?.secured){t.time-=dt;if(a.hp<=0||t.time<=0)return finish12(t,false)}")
    once("t.windows.forEach((o,j)=>{\n  o.material.map.offset.x=t.clock", "if(!t.rail16)t.windows.forEach((o,j)=>{\n  o.material.map.offset.x=t.clock")
    once(" grade12(t)\n}\n\nfunction style12", " if(t.rail16)advanceRail16(t,dt,warning)\n grade12(t)\n}\n\nfunction style12")
    return s+'\n'+Path(__file__).with_name('rail16.js').read_text()+'\n'
