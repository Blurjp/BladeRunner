"""Refit the V34 flight and render pipeline without replacing older investigations."""
from pathlib import Path
import os,json
if os.getenv('FAST35') and Path('base35.js').exists():
    s=Path('base35.js').read_text()
else:
    exec(Path('apply34.py').read_text().split("\nif not os.getenv('SOURCE34')")[0])
    Path('base35.js').write_text(s)

def sub(old,new):
    global s
    assert s.count(old)==1,(s.count(old),old[:75])
    s=s.replace(old,new,1)
def after(old,body):
    sub(old,old+'\n'+body)
def before(old,body):
    sub(old,body+'\n'+old)

preview=os.getenv('ONLY_CITY35')
if not preview:
    from people35 import apply_people35
    s=apply_people35(s)
    sub("step(0);return {root,step,dispose,moving}","step(0);return upgrade35({root,step,dispose,moving})")
    sub("return {root,moving,step,dispose}","return upgrade35({root,moving,step,dispose},escort?'escort':'leader')")
    s+='\n'+Path('air35.js').read_text()
    if not os.getenv('RIGID35'):
        sub(Path('break34.js').read_text(),Path('break35.js').read_text())
        before('    prism(0,0,20.5,20.5,12.45);prism(0,0,p.w+.7,p.d+.7,p.height+8);prism(0,0,.48,.48,p.height+28)',
               '    for(const deck of bays35(p))prism(...deck)')
sub("slot='ebb09en34'","slot='ebb09en35'")
sub("localStorage.getItem(slot)||localStorage.getItem('ebb09en33')","localStorage.getItem(slot)||localStorage.getItem('ebb09en34')||localStorage.getItem('ebb09en33')")
sub("a.download='EbbLine-V34-","a.download='EbbLine-V35-")
sub('SOUTH PORT &nbsp; / &nbsp; V34','SOUTH PORT &nbsp; / &nbsp; V35')
sub('Nightjar &nbsp; / &nbsp; Dead Letter','Nightjar &nbsp; / &nbsp; Aftershock')
s+='\n'+Path('district35.js').read_text()
sub("if(p.id>=0||atPier33(p))return []","if(p.id>=0||atPier33(p)||ward32(p)>=0)return []")
after(" const gray=(...p)=>panel(steel,...p),lit=(...p)=>panel(glow,...p)", """ const luminous35=own(new T.MeshBasicMaterial({color:0xffffff}))
 luminous35.color.multiplyScalar(2.16)
 const neon35=(...p)=>panel(luminous35,...p)
 const fly35=streamLights35(r,root,unit,steel,luminous35)
 const district35={panel,face,gray,lit,neon:neon35}""")
after('  signs34(p,near,panel,tex,mats,own)','  insert35(p,Math.hypot(cx-a,cz-b),district35)')
after('   if(p.id<0&&Math.abs(dx)>16-rx){','    if(y+h>11)for(const [X,Z,w,d,top,low] of bays35(p))if(hitBox(dx-X,dz-Z,w,d,top,low))return true')
after('shuttles(t,x,z);trafficLanes(t,x,z)','  fly35(t,x,z)')
sub('mesh.receiveShadow=old!==glow;mesh.castShadow=old!==glow','mesh.receiveShadow=old!==glow&&old!==luminous35;mesh.castShadow=mesh.receiveShadow')
after("    'vMapUv=uv*tiling;vEmissiveMapUv=vMapUv;vBumpMapUv=vMapUv;vRoughnessMapUv=uv*tiling*2.;'].join('\\n'))","    glazing35(sh,skyU)")
after("   '#include <opaque_fragment>'].join('\\n'))\n }\n const ground=new T.Mesh(plane,roadMat);ground.rotation.x=-Math.PI/2;ground.scale.set(2700,2700,1);ground.position.y=-.012;ground.receiveShadow=true;root.add(ground)"," const old35=roadMat.onBeforeCompile;roadMat.onBeforeCompile=sh=>{old35(sh);asphalt35(sh)}")
sub("if(r.c.position.y>38||r.cover29>.98)return","if(r.c.position.y>88||r.cover29>.98)return")
sub('mirror.setSize(Math.ceil(w*.46),Math.ceil(h*.46))','const mr35=c.position.y<20?.48:.27;mirror.setSize(Math.ceil(w*mr35),Math.ceil(h*mr35))')
sub('wetU.ref.value=clamp((38-c.position.y)/21,0,1)','wetU.ref.value=clamp((88-c.position.y)/72,0,1)')
sub('new T.FogExp2(w.haze,w.mist)','new T.FogExp2(w.haze,w.mist*(i===1?.77:.79))')
sub('const uniforms={axis28:', 'const uniforms={orient35:{value:new T.Matrix3()},grade35:{value:1},axis28:')
before(" 'void main(){vec2 p=uv28;vec3 src=texture2D(img,p).rgb;',"," mist35(),")
after(" 'if(air>.0)c=scatter28(c,p);c=optics32(c,p,halo,soft);',"," 'c=harbour35(c,p,halo,soft);',")
after('u.altitude28.value=c.position.y;u.warm.value=+(r.d.light===0)','  u.orient35.value.setFromMatrix4(c.matrixWorld)')
sub('const sc=r.sc,scale=Math.min(1,2048/size.x,1250/size.y)','const sc=r.sc,scale=Math.min(1,2560/size.x,1440/size.y)')
sub('if(storm>0.)c+=.18*vec3(.71,.84,1.)','if(storm>0.)c+=.126*vec3(.71,.84,1.)')
sub("grain*(.007+.021*luma)","grain*(.005+.015*luma)")
sub('1.045-.69*dot(p-.5,p-.5)','1.045-.53*dot(p-.5,p-.5)')
sub("1.065);',\n 'c+=vec3(.0015", "1.014);',\n 'c+=vec3(.0015")
sub("haze:0x405b6b,high:0x0c1a2c","haze:0x334759,high:0x0a1525")
sub('haze:0x885948,high:0x343c50','haze:0x985537,high:0x363949')
# Private canvas backing stores can otherwise outlive their world until GC.
before(' }\n function street(p){\n  let {x,z}=p','  batches.clear()')
sub('for(const o of owned)o.dispose();owned.clear();updates.length=0}\n step(0)\n return {root,step,dispose,height,bounds}', 'for(const o of owned)release35(o);owned.clear();updates.length=0}\n step(0)\n return {root,step,dispose,height,bounds}')
s=s.replace('for(const obj of owned)obj.dispose();owned.length=updates.length=0','for(const obj of owned)release35(obj);owned.length=updates.length=0')
if not preview and not os.getenv('RIGID35'):
    s+='\n'+Path('recorder35.js').read_text()
    sub("function launch34(r,id,load=false){","function launch34(r,id,load=false,trial=0){")
    sub(" const preserve=old&&(old.mode==='ride'", " const preserve=!trial&&old&&!old.study&&(old.mode==='ride'")
    sub("  }else if(!load)call34(r,7)","  }else if(trial)study35(r,trial)\n  else if(!load)call34(r,7)")
    sub("r.menu==='post33'&&['4','5','6'].includes(k)","r.menu==='post33'&&['4','5','6','7'].includes(k)")
    sub("launch34(r,['fly','chase','drill'][+k-4]);return true","launch34(r,['fly','chase','drill','fly'][+k-4],false,k==='7'?1:0);return true")
    sub("launch34(r,['fly','chase','drill'][j.k-4]);return","launch34(r,['fly','chase','drill','fly'][j.k-4],false,j.k===7?1:0);return")
    sub("West Pier   /   Night post</label><nav>'+g('k','Cases')","West Pier   /   Night post</label><nav>'+g('7','Impact study','gold28')+g('k','Cases')")
    before(" if(k==='t'){returnLine34(r,true);return true}"," if(wreckKey35(r,n,k)||practice35(r,n,k))return true")
    after("function restart34(r){"," if(r.nj34.study)return launch34(r,'fly',false,r.nj34.study)")
    sub("r.d.command34.losses++","if(!n.study)r.d.command34.losses++")
    sub("n.clock+=dt;n.damage?.step(dt)\n   wreckCamera34(r,dt)", """const elapsed=n.advance?1/90:n.still?0:dt*(n.recSpeed||1)
   n.advance=false
   if(elapsed>0){n.clock+=elapsed;n.damage?.step(elapsed)}
   wreckCamera34(r,elapsed)""")
    sub("const n=r.nj34,k=keys\n const input=", """const n=r.nj34,k=n.study?(n.live35&&n.study!==4?(n.study===3?{q:true,shift:true}:{w:true,shift:true}):{}):keys
 const input=""")
    after("  fx34(r,'hit',Math.min(1,hitSpeed/14));r.hit=.68", '  if(n.study===4)hud28(r)')
    after(" dir.applyAxisAngle(new V(0,1,0),.112*Math.min(8,t))"," recCamera35(n,f,dir)")
    sub("crash?'Emergency recorder':chase?", "crash?'Emergency recorder':n.study?'Impact study':chase?")
    sub("const tools=crash?g('r','Retry','gold28')+g('t','Rescue to Petrel'):chase?", "const tools=crash||n.study?recorder35(n,g):chase?")
    sub("const controls=crash?'':chase?", "const controls=crash?'Space pauses   ·   Step advances 1/90 s   ·   H hides display':n.study===4&&n.damage?'The airframe is still flyable. B to take control.':n.study?'Select a test and press F. Keep the controls clear during the approach.':chase?")
    sub("fields='Recorder     +'+n.clock.toFixed(1)+' s'", """fields=(n.still?'PAUSED':n.recSpeed===.2?'0.2×':'1×')+'   /   +'+n.clock.toFixed(3)+' s    /    '+o.yielded+' yielded    /    '+o.torn+' torn    /    Peak '+(o.peakDent*100).toFixed(1)+' cm'""")
    before(" put('.task34 strong',goal);put('.task34 span',detail);put('.gauges34',fields)",""" if(n.study&&n.mode==='fly'){
  goal=studies35[n.study-1]+'   /   '+(n.live35?'Test in progress':'Ready')
  detail='Nightjar   ·   28 t     /     F to launch'
  if(n.study===4&&n.damage){
   const q=n.damage.stats
   goal='Lift sustained   /   '+Math.ceil(n.hp)+'% hull'
   detail='Peak '+(q.peakDent*100).toFixed(1)+' cm   /   Now '+(q.deformation*100).toFixed(1)+' cm'
  }
 }
 read35(n,base)""")


Path('game.js').write_text(s)
Path('stage35.html').write_text(Path('stage34.html').read_text().replace('</style>',Path('recorder35.css').read_text()+'</style>'))
if not os.getenv('SOURCE35'):
    from pack22 import pack
    pack('game.js','stage35.html','D09.html')
