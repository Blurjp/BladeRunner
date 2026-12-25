"""Wire the layered motion pass into all character mixers and the title scene."""
from pathlib import Path

def patch_motion(s):
    def sub(old,new):
        nonlocal s
        assert s.count(old)==1, (old,s.count(old))
        s=s.replace(old,new)
    sub('if(sheet16)return\n if(flat16)return animate16(dt)', 'if(rehearsal17)return renderStudio17(dt)\n if(sheet16)return\n if(flat16)return animate16(dt)')
    sub('if(key16(e))return;', 'if(rehearsal17)return keyMotion17(e);if(key16(e))return;')
    sub('hero.rotation.y=Math.atan2(dir.x,dir.z);p.addScaledVector', 'hero.rotation.y+=turn17(Math.atan2(dir.x,dir.z)-hero.rotation.y)*(1-Math.exp(-dt*16));p.addScaledVector')
    sub('o.position.y=.072+.006*Math.sin(now*.002+i)+(i?0:Math.abs(f)*.035)', 'o.position.y=.072')
    sub(' a.mixer.update(dt)\n let v=a.skin', ''' let shape=viseme(i,t)
 let look=i&&hero.position.distanceTo(o.position)<3.6?{x:hero.position.x,z:hero.position.z,y:1.6}:null
 advance17(o,a.mixer,dt,{clip,act:a.actions[clip],offset:i*.73,look,speech:shape.open,face:false})
 let v=a.skin''')
    sub(' let shape=viseme(i,t)\n if(exhibit', ' if(exhibit')
    sub(' a.mix.update(dt);a.o.position.set(a.x,.044,a.z);',' a.o.position.set(a.x,.044,a.z);')
    sub(' a.shadow.position.set(a.x,.042,a.z)', ''' if(a.hp<=0||dodge>.04){restore17(a.o);a.acts[name].timeScale=1;a.mix.update(dt)}
 else advance17(a.o,a.mix,dt,{clip:name,act:a.acts[name],combat:true})
 a.shadow.position.set(a.x,.042,a.z)''')
    sub('let mix=new T.AnimationMixer(o);mix.clipAction(data.actions.Walk.getClip()).play();mix.setTime(i*.271)','let mix=new T.AnimationMixer(o),step17=mix.clipAction(data.actions.Walk.getClip()).play();mix.setTime(i*.271)')
    sub('t.peds.push({o,mix,x:', 't.peds.push({o,mix,step17,x:')
    sub('a.o.rotation.y=Math.sign(a.v)*Math.PI/2;a.mix.update(dt*Math.abs(a.v)*.81)', '''a.o.rotation.y=Math.sign(a.v)*Math.PI/2
  advance17(a.o,a.mix,dt,{clip:'Walk',act:a.step17,offset:a.z*.62+12})''')
    sub("  anims.Idle.play();return {o,mix,anims,name:'Idle'}",'''  let fabric
  o.traverse(m=>{if(m.isSkinnedMesh){m.geometry=own(m.geometry.clone());fabric=tailor(m,id)}})
  anims.Idle.play();return {o,mix,anims,name:'Idle',fabric}''')
    sub(' let name=forward||strafe?', ' let name=Math.hypot(a.o.position.x-x17,a.o.position.z-z17)>.0001?')
    sub(' a.o.position.set(r.x,.042,r.z);',' const x17=a.o.position.x,z17=a.o.position.z\n a.o.position.set(r.x,.042,r.z);')
    sub('if(dx||dz){let delta=Math.atan2(dx,dz)-a.o.rotation.y;', 'if(dx||dz||keys.arrowright||keys.arrowleft){let delta=Math.PI-r.angle-a.o.rotation.y;')
    sub(' a.mix.update(dt);r.npc.mix.update(dt)\n r.npc.o.rotation.y=Math.atan2(r.x-r.npc.o.position.x,r.z-r.npc.o.position.z)', ''' let npc=r.npc
 npc.o.rotation.y+=turn17(Math.atan2(r.x-npc.o.position.x,r.z-npc.o.position.z)-npc.o.rotation.y)*(1-Math.exp(-dt*6))
 advance17(npc.o,npc.mix,dt,{look:{x:r.x,z:r.z,y:1.63}})''')
    sub('near=nearest15(r)\n r.arrows', '''near=nearest15(r)
 const point=r.places[near]
 const motionState=nearby17(r,a.o,a.mix,dt,name,a.anims[name],point&&{x:point.x,z:point.z,y:near===0?1.66:1.19},near===0)
 a.fabric(dt,a.o.rotation.y,motionState.speed,silent);npc.fabric(dt,npc.o.rotation.y,0,silent)
 r.arrows''')
    sub(' n.mix.update(dt)\n n.o.rotation.y=.17', ' let speech17=0\n n.o.rotation.y=.17')
    sub('  v[k.Smile]=.04\n }\n let t=r.clock,dx=', '''  v[k.Smile]=.04;speech17=v[k.JawOpen]
 }
 advance17(n.o,n.mix,dt,{speech:speech17,look:{x:p.x+.33+.12*Math.sin(r.clock*1.4),y:1.67,z:p.z+1.37}})
 n.fabric(dt,n.o.rotation.y,0,{...silent,open:speech17})
 let t=r.clock,dx=''')
    sub(' if(walking){\n  let dy=Math.atan2(dx,dz)-a.o.rotation.y',' if(walking||keys.arrowright||keys.arrowleft){\n  let dy=Math.PI-r.yaw-a.o.rotation.y')
    sub(' a.mix.update(dt);if(r.fabric)r.fabric(dt,a.o.rotation.y,walking?pace:0,silent)\n','')
    sub(' let k=target16(),near=nearest16(r)\n for(let [i,m]', ''' let k=target16(),near=nearest16(r)
 const point=r.points[near]
 nearby17(r,a.o,a.mix,dt,mode,a.clips[mode],point&&{x:point[0],z:point[1],y:1.21})
 if(r.fabric)r.fabric(dt,a.o.rotation.y,walking?pace:0,silent)
 for(let [i,m]''')
    return s+'\n'+Path(__file__).with_name('motion17.js').read_text()+'\n'
