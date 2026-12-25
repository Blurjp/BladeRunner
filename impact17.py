"""Install crash damage in the existing South Port fixed-step controller."""
from pathlib import Path

def patch_impact(s):
    def swap(a,b):
        nonlocal s
        if s.count(a)!=1:
            raise ValueError('Expected one impact anchor '+repr(a[:80]))
        s=s.replace(a,b)
    def region(a,b,c):
        nonlocal s
        i=s.index(a)
        j=s.index(b,i)
        s=s[:i]+c+'\n'+s[j:]
    # Replace the old single-fragment, permanent smoke implementation.
    region(" for(let sign of [-1,1]){\n  for(let q=-2;q<=2;q++){\n   let x=sign*211", "  solid12(t,sign*211", " barrier17(t,b)\n for(let sign of [-1,1]){")
    region('function fracture12(', 'function step12(', Path(__file__).with_name('impact17.js').read_text())
    swap(" if(t.rail16)return railKey16(t,k)", " if(t.lab17)return keyLab17(t,k)\n if(t.rail16)return railKey16(t,k)")
    swap(" if(!t.idle)t.clock+=dt\n if(t.mode==='roam')", " if(t.lab17)dt=clockLab17(t,dt)\n if(!t.idle)t.clock+=dt\n if(t.mode==='roam')")
    swap('.setActiveEvents(RP.ActiveEvents.COLLISION_EVENTS),t.body)', '.setCollisionGroups(0x00040001).setActiveEvents(RP.ActiveEvents.COLLISION_EVENTS),t.body)')
    swap('t.contact-=dt\n if(t.health>0&&!t.demo){','t.contact-=dt\n let impairment=t.wear17||0\n if(t.health>0&&!t.demo&&!t.lab17){')
    swap('let drive=clamp(f+dt*(accel-f*(.078+.0045*Math.abs(f))),-14,51)','''let thrust17=(f*throttle<0?1:1-impairment*.58)*accel
   let drive=clamp(f+dt*(thrust17-f*(.078+impairment*.2+.0045*Math.abs(f))),-14,51)''')
    swap("slip*Math.exp(-dt*(keys[' ']?1.82:11))", "slip*Math.exp(-dt*(keys[' ']?1.82:11-impairment*5))")
    swap('y:t.steer*clamp(drive*.129','y:(t.steer*(1-.39*impairment)+(t.pull17||0))*clamp(drive*.129')
    swap('bank*1.08,2.8,dt)', 'bank*(1.08-.32*impairment)+(t.pull17||0),2.8,dt)')
    swap('speed*(.02+.0019*speed+', 'speed*(.02+impairment*.055+.0019*speed+')
    swap('9.81*lift*(1-.19*Math.abs(t.bank))','9.81*lift*(1-.19*Math.abs(t.bank)-.22*impairment)')
    region(' flow14(t,dt);t.world.step(t.events)', 'function roam12(t,dt)', ''' collisionStep17(t,dt)
}''')
    region(' t.flash=Math.max(0,t.flash-dt*2.64)', ' t.shadow.position.set(p.x,.021', ' updateImpact17(t,dt)')
    swap(' street14(t,dt);extra12(t,p,f);', ' if(t.lab17)cameraLab17(t,p)\n street14(t,dt);extra12(t,p,f);')
    swap(" grade12(t);if(t.demo&&!t.health", " if(t.lab17)readout17(t,speed)\n grade12(t);if(t.demo&&!t.health")
    swap(' if(t.world){t.world.free();t.events.free()}', ' for(const f of t.bursts17||[])disposeBurst17(t,f)\n if(t.world){t.world.free();t.events.free()}')
    swap('t.mirror.visible=cinema&&t.health>0','t.mirror.visible=cinema')
    return s
