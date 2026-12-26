"""The One Who Pays. Generate the existing world, preserving case and cabin saves."""
import os
from pathlib import Path

if os.getenv('FAST45') and Path('base45.js').exists():
    s=Path('base45.js').read_text()
else:
    exec(Path('apply44.py').read_text().split("\nif not os.getenv('SOURCE44')")[0])
    Path('base45.js').write_text(s)

if not os.getenv('DEV45'):
    from dialogbank45 import audio45
    audio45()
from weatherpatch45 import patch
s=patch(s)

def change45(a,b):
    global s
    assert s.count(a)==1,(a[:100],s.count(a))
    s=s.replace(a,b)

# Simon is off duty at the booth. Remove the donor's flight shell while
# retaining the original fitted hair and all skinned facial animation.
change45('function uniform44(role,head,chest,add,plate,ribbon){',
         '''function uniform44(role,head,chest,add,plate,ribbon){
 if(role===33)for(const m of head.children)if(m.isMesh&&!m.name.startsWith('Groom /')&&!m.name.startsWith('Hair /'))m.visible=false''')
change45("slot='ebb09en44'","slot='ebb09en45'")
change45("getItem(slot)||localStorage.getItem('ebb09en43')","getItem(slot)||localStorage.getItem('ebb09en44')||localStorage.getItem('ebb09en43')")
change45("a.download='EbbLine-V44-","a.download='EbbLine-V45-")
change45("SOUTH PORT &nbsp; / &nbsp; V44","SOUTH PORT &nbsp; / &nbsp; V45")
change45("Nightjar &nbsp; / &nbsp; The Night Register","Nightjar &nbsp; / &nbsp; The One Who Pays")
change45("“Mum always caught her sleeve in the ink.”","“Would you leave that chair tucked in for a minute?”")
change45("const clip=audio44[text]", "const clip=audio45[text]||audio44[text]")
change45("return {deck44:null,track44:", "return {...defaults45(),deck44:null,track44:")
change45("upgrade44(v);valid39(v)", "upgrade44(v);migrate45(v);valid39(v)")
change45("function validState44(d,p){","function validState44(d,p){\n if(!checkTable45(d,p))return false")
change45("if(r.d.cross41.phone44)play33", """if(r.d.cross41.line45)play33(r,negatives45[r.d.cross41.line45])
 else if(r.d.cross41.atTable45){
  q.ready45=false;q.drag45=false
  const line=kitchenLine45(r.d.cross41)
  if(line)play33(r,line)
 }else if(r.d.cross41.phone44)play33""")
change45('q.panel44||r.d.cross41.phone44','q.panel44||r.d.cross41.line45||r.d.cross41.atTable45||r.d.cross41.phone44')
change45('special=d.phone44||','special=d.line45||d.atTable45||d.phone44||')
change45('  if(done&&h.auto&&d.site>=0','  if(d.atTable45){waitTable45(r,q,d,dt,done);return}\n  if(done&&h.auto&&d.site>=0')
change45(' const testimony=d.hearing44',' const testimony=d.hearing44||expression45(d)')
change45('performance44(testimony):tone','(testimony.tone45||performance44(testimony)):tone')
change45('soundscape=noise44()', 'soundscape=noise44(),dinner=service45(T,sc)')
change45('  update44(r,q,d,p)','  update44(r,q,d,p)\n  dinner.step(r,q,d,p,dt)')
change45('  soundscape.dispose();','  dinner.dispose();soundscape.dispose();')
change45('   fit(island,n,s,a,b,c,rnd,spin)','   if(!(i===50&&f===0&&n===1))fit(island,n,s,a,b,c,rnd,spin)')
change45("const voice=!!call||!!d.hearing44","const voice=!!d.line45||!!d.atTable45||!!call||!!d.hearing44")
change45("if(d.site>=0||f.notes)return false\n if(d.phone44)", "if(d.site>=0||f.notes)return false\n if(d.line45)return keyLine45(r,k,d)\n if(d.atTable45)return keyTable45(r,k,d,q)\n if(d.phone44)")
change45("}else if(mode==='ledger'){","""}else if(mode==='invitation'){
   if(k==='z'||k==='5')return open('ledger')
   if(k==='n'&&d.supper45?.done){guide44(r,{place:4});return true}
   if(k==='f'){pinTable45(d);return close()}
   if(k==='g'||act)followTable45(r,d)
  }else if(mode==='ledger'){
   if(k==='5')return open('invitation')""")
change45(" if(act&&nearCall44(d,p)", """ if(k==='q'&&d.supper45?.done&&nearLine45(p)){beginLine45(r,d,q);return true}
 if(at===50&&h===0&&(k==='q'||act&&atTable45(p))){
  if(atTable45(p))beginTable45(r,d,q)
  else followTable45(r,d)
  return true
 }
 if(act&&nearCall44(d,p)""")
change45("g('n','Lantern Market')+g('b',ready44","g('5',d.supper45?.done?'Table Four':d.supper45?'Resume supper':'The One Who Pays','gold28')+g('n','Lantern Market')+g('b',ready44")
change45(" if(q.panel44){\n  if(q.panel44==='journal')", """ if(d.line45){lineHud45(g,d);return true}
 if(d.atTable45){hudTable45(r,g,q,d);return true}
 if(q.panel44){
  if(q.panel44==='invitation')invite45(g,d)
  if(q.panel44==='journal')""")
change45(" }else if(toRoof&&!q.ground43){","""  if(i===50&&h===0){
   const near=atTable45(p)
   if(near){
    title='The One Who Pays'
    body='<div class="task39">Table 4 · '+(d.supper45?.done?'A place by the window':d.supper45?'Your supper is still warm':'Someone left you a tin')+'</div>'
    buttons=g('e',d.supper45?.done?'Sit again':d.supper45?'Resume supper':'Take a look','gold28')+g('t','Lift')+g('k','Cases')
   }else buttons+=g('q','Table 4')
  }
 }else if(toRoof&&!q.ground43){""")
change45('zone41(p),nearCall44(d,p)','zone41(p),nearCall44(d,p),atTable45(p),nearLine45(p)')
change45('leg44(q,p,i,f,[x,z+2.05],Math.PI)',"""if(job.meal45)leg44(q,p,i,f,tablePoint45(),-2.13)
    else leg44(q,p,i,f,[x,z+2.05],Math.PI)""")
change45(" if(d.pin44)return {id:d.pin44[0],f:d.pin44[1]}"," if(d.pin44)return {id:d.pin44[0],f:d.pin44[1],meal45:d.mealPin45}")
s=s.replace('d.pin44=null','d.mealPin45=false;d.pin44=null').replace('d.pin44=[job.id','d.mealPin45=false;d.pin44=[job.id').replace('d.pin44=[i,0]','d.mealPin45=false;d.pin44=[i,0]')
change45("d.track44>=0&&a.phase!=='lift'?g('g','Fly to lead')", "goal44(d)&&a.phase!=='lift'?g('g',d.mealPin45?'Fly to Lamplight':'Fly to lead')")
change45(" const l=d.elevator\n l.s=Math.min(1,l.s+dt/(1.75", """ const l=d.elevator
 if(l.s>.3&&(q.auto44||l.to>0))p.yaw=turn17(p.yaw+clamp(turn17(Math.PI-p.yaw),-dt*3.25,dt*3.25))
 l.s=Math.min(1,l.s+dt/(1.75""")
change45(' if(district43?.elevator?.id>=36)return vz>.53?.53/vz:1',""" if(district43?.elevator?.id>=36)return vz>.53?.53/vz:1
 if(district43?.deck44&&vz<0){
  const [x,z]=surfaces43[district43.deck44[0]]
  if(p.z<z-5.84&&Math.abs(p.x-x)<.91&&Math.abs(p.x-x+vx)<.95)return 1
 }""")
change45("const menu=(walk&&!f.notes?g('k','Towers')","const menu=(walk&&!f.notes&&r.d.cross41.supper45?.done&&nearLine45(h.pos)?g('q',r.d.cross41.hold45?'Resume call':'Night line'):'')+(walk&&!f.notes?g('k','Towers')")
for name in ['supper','station','counter','foley','dining','service','display']:
    path=Path(name+'45.js')
    s+='\n'+path.read_text()+'\n'
Path('game.js').write_text(s)
css=Path('display45.css').read_text()
Path('stage45.html').write_text(Path('stage44.html').read_text().replace('</style>',css+'</style>'))
if not os.getenv('SOURCE45'):
    assert not os.getenv('DEV45')
    from pack22 import pack
    pack('game.js','stage45.html','D09.html')
