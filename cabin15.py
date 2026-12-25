from pathlib import Path

def patch_cabin(s):
    def once(old,new):
        nonlocal s
        if old not in s:
            raise RuntimeError('Missing live cabin patch target '+old)
        s=s.replace(old,new,1)
    i=s.index('function cabin14(){')
    j=s.index('\n}',s.index('function cruise14(',i))+2
    s=s[:i]+'\n'+Path('cabin15.js').read_text()+'\n'+s[j:]
    once('if(bay.flight14){let tmp=bay;', 'if(bay.stowed15){let tmp=bay;bay=tmp.stowed15;tmp.stowed15=null;close11();bay=tmp}\n if(bay.flight14){let tmp=bay;')
    once("btn('Walk cabin B',cabin14)", "btn(t.stowed15?'Resume pursuit B':'Walk cabin B',cabin14)")
    once('The runway runs east to west','B engages automatic climb and a holding pattern. P starts a cabin pursuit. B returns to the pilot seat and suspends an unfinished encounter. The runway runs east to west')
    once('t.boost=clamp(t.boost+axis12', 'if(t.hold15)guide15(t,pos,v,dt)\n   else{\n   t.boost=clamp(t.boost+axis12')
    once('let target=q12().setFromEuler(new T.Euler(t.bank,t.yaw,t.pitch', '}\n   let target=q12().setFromEuler(new T.Euler(t.bank,t.yaw,t.pitch')
    once(".0019*speed+(keys[' ']?.48:0)",".0019*speed+((t.hold15?t.hold15.ground:keys[' '])?.48:0)")
    once("let t=bay,k=e.key.toLowerCase()\n if(k==='escape')", """let t=bay,k=e.key.toLowerCase()
 if(t.flight14&&(k==='b'||(t.finished&&k==='escape')))return pilot14()
 if(k==='escape')""")
    once("if(k==='r')return t.mode==='roam'","""if(k==='p'&&t.mode==='sweep'&&!t.active)return pursue15()
 if(k==='r'&&t.flight14)return deckPause12()
 if(k==='r')return t.mode==='roam'""")
    once("t.goal=t.span-.91;t.halo", "trimCabin15(t);t.goal=t.span-.91;t.halo")
    once("(t.flight14?'':t.active?btn('Pulse F'","(t.active?btn('Pulse F'")
    once("btn('Pursuit',()=>board12(t.i,true))","btn('Pursuit P',pursue15)")
    once("btn('Restart',()=>board12(t.i,t.active))","t.flight14?btn('Pilot B',pilot14):btn('Restart',()=>board12(t.i,t.active))")
    once("panel(fleet11[t.i]+'  /  '+(win?'Record secured'", """if(t.flight14){
  panel(fleet11[t.i]+'  /  '+(win?'Record secured':'Intercept failed')+(paid?'  +₵12':''),r[0],
   '<p>'+(win?r[3]:'The escorts sealed the forward hatch. Dodge when the warning strip turns amber.')+'</p><p class=quiet>Flight paused • '+Math.round(t.flight14.body.translation().y)+' m altitude • Hull '+Math.ceil(t.flight14.health)+'%</p>'+
   row4(btn('Return to pilot B',pilot14,'primary'),win?'':btn('Retry pursuit',pursue15),btn('End flight',()=>show11(t.i))),false)
  return
 }
 panel(fleet11[t.i]+'  /  '+(win?'Record secured'""")
    once("let name=moving?(run?'Run':'Walk'):'Idle'", "resetPose15(a)\n let name=moving?(run?'Run':'Walk'):'Idle'")
    once('a.mix.update(dt);a.o.position.set(a.x,.044,a.z);a.face14', """a.acts[name].timeScale=a===t.hero?(moving?(run?1.13:1.06):1):(run?(t.i===2?.96:.77):.92)
 a.mix.update(dt);a.o.position.set(a.x,.044,a.z);a.face14""")
    once("if(a.hp<=0){a.o.rotation.z=T.MathUtils.damp(a.o.rotation.z,1.545,7,dt);a.o.position.y=.281;a.gear.visible=false;return}", """if(a.hp<=0){
  a.o.rotation.x=T.MathUtils.damp(a.o.rotation.x,1.48,7,dt)
  a.o.rotation.z=T.MathUtils.damp(a.o.rotation.z,.14,7,dt)
  a.o.position.y=.044+.185*Math.sin(a.o.rotation.x)
  a.gear.visible=false;animate15(t,a,angle,dt,dodge);return
 }""")
    once("a.o.rotation.x=T.MathUtils.damp(a.o.rotation.x,(run", "if(a.hp>0)a.o.rotation.x=T.MathUtils.damp(a.o.rotation.x,(run")
    once("a.gear.quaternion.setFromUnitVectors(Z12,dir)\n }", """a.gear.quaternion.setFromUnitVectors(Z12,dir)
 }
 animate15(t,a,angle,dt,dodge)""")
    once('t.c.rotateZ(Math.sin(t.clock*63)*t.shake*.105+.009*Math.sin(t.clock*2.27))', """t.c.rotateZ(Math.sin(t.clock*63)*t.shake*.105+.009*Math.sin(t.clock*2.27)-(t.flight14?.bank||0)*.08)
 if(t.flight14)t.c.rotateX(t.flight14.pitch*.031)""")
    once("t.alert.intensity=warning?11:41*t.shake+.56","""t.alert.intensity=warning?(10+6*Math.sin(19*t.clock)):41*t.shake+.56
 t.alert.color.setHex(warning?0xff740e:0xff270e)
 t.halo.material.opacity=.64+.19*Math.sin(3*t.clock)""")
    return s
