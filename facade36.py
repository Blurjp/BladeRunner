from pathlib import Path

def apply_facade36(s):
    """Fit the curtain wall subsystem to the High Water city and flight solver."""
    def edit(old,new):
        nonlocal s
        assert s.count(old)==1,(s.count(old),old[:64])
        s=s.replace(old,new)
    edit(" r.city=scene28(r);", " r.facade36=facade36(r)\n r.city=scene28(r);")
    edit("   b.root.position.set(p.x,0,p.z);root.add(b.root);display.set(p.id,b)",
         "   b.root.traverse(r.facade36.fit)\n   b.root.position.set(p.x,0,p.z);root.add(b.root);display.set(p.id,b)")
    edit("    root.add(mesh);mats.set(old,mesh)",
         "    r.facade36.fit(mesh)\n    root.add(mesh);mats.set(old,mesh)")
    edit("  n.damage.impact(event)",
         "  n.wall36=r.facade36.hit(event)\n  n.damage.impact(event)")
    edit("  const force=hit.speed*p.m",
         """  const force=hit.speed*p.m
  if(!other.parent()&&force*hit.speed>560000)
   r.facade36?.hit({...hit,energy:.5*force*hit.speed},true)""")
    # Step the wall on precisely the same paused/slow clock as the ship.
    edit(" r.line31.step(dt)\n if(r.nj34)return tickCommand34(r,dt)",
         """ r.line31.step(dt)
 if(r.nj34?.mode!=='crash')r.facade36.step(dt)
 if(r.nj34)return tickCommand34(r,dt)""")
    edit("if(elapsed>0){n.clock+=elapsed;n.damage?.step(elapsed)}",
         "if(elapsed>0){n.clock+=elapsed;n.damage?.step(elapsed);r.facade36.step(elapsed)}")
    edit("function study35(r,kind){","function study35(r,kind){\n r.facade36.settle()")
    return s+'\n'+Path('facade36.js').read_text()+'\n'
