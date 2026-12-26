"""Build Dead Letter on top of the V33 world."""
from pathlib import Path
import os
import json
if os.getenv("FAST34") and Path("base34.js").exists():
    s=Path("base34.js").read_text()
else:
    exec(Path("apply33.py").read_text().split("\nif not os.getenv('SOURCE33')")[0])
    Path("base34.js").write_text(s)
def ch(old,new):
    global s
    if s.count(old)!=1:raise ValueError((s.count(old),old[:105]))
    s=s.replace(old,new,1)
def after(old,body):
    ch(old,old+'\n'+body)
def before(old,body):
    ch(old,body+'\n'+old)
ch("slot='ebb09en33'","slot='ebb09en34'")
ch("localStorage.getItem(slot)||localStorage.getItem('ebb09en32')","localStorage.getItem(slot)||localStorage.getItem('ebb09en33')||localStorage.getItem('ebb09en32')")
ch("a.download='EbbLine-V33-'","a.download='EbbLine-V34-'")
ch("normalize32(v);normalize33(v);","normalize32(v);normalize33(v);normalize34(v);")
ch("SOUTH PORT &nbsp; / &nbsp; V33","SOUTH PORT &nbsp; / &nbsp; V34")
ch("The letter is addressed to a dead woman. The handwriting is yours.","Somebody on that aircraft has a list of everyone we hid.")
ch("Nightjar &nbsp; / &nbsp; Return Address","Nightjar &nbsp; / &nbsp; Dead Letter")
ch("if(specialKey33(r,k)||handle32(r,k))","if(keyCommand34(r,k)||specialKey33(r,k)||handle32(r,k))")
after("\n initialize33(r)"," begin34(r)")
before(" quiet33(r);r.ferry33.ship.dispose()", " leaveSim34(r)")
before(" cruise33(r,dt);if(onboard33(r))return tickSalon33(r,dt)"," if(r.nj34)return tickCommand34(r,dt)")
before(" if(r.menu==='post33')return menu33(r,g)", """ if(r.menu==='command34')return guide34(r,g)
 if(!r.menu&&r.nj34&&r.nj34.mode!=='ride')return hudCommand34(r,g)""")
ch("if(r.room?.post33)cast33(r,dt)","if(r.room?.post33&&!r.nj34?.fight)cast33(r,dt)")
ch("const clip=audio33[text],a=r.rx33", "const clip=radio34[text]||audio33[text],a=r.rx33")
ch("  el.dataset.line=v.text;el.innerHTML='<b>'+(v.id===63?", """  el.dataset.line=v.text;el.classList.toggle('relay34',!!radio34[v.text])
  if(radio34[v.text])el.style.setProperty('--speaker34','url('+photo18(v.id)+')')
  el.innerHTML='<b>'+(v.id===63?""")
before(" if(j.k===3){\n  const p=parcel28(...term33)", " if(j.k>=4){launch34(r,['fly','chase','drill'][j.k-4]);return}")
ch("g('o','Routes','key32')+g('k','Cases')", "(cabin?g('b','Take helm','gold28'):'')+g('o','Routes','key32')+g('k','Cases')")
ch("g('o','Nightjar','gold28')","g('o','Fly Nightjar','gold28')")
ch("g('Esc','Back')+'</nav></header><section>'+\n '<label>Case 03", """g('Esc','Back')+'</nav></header><section>'+
 deckOptions34(r,g)+'<label>Case 03""")
ch("btn('Take controls →',()=>{equip28(r,selected);toggle28(r);save()},'gold28')", "btn('Take controls →',()=>{equip28(r,selected);toggle28(r);save()},'gold28')+g('j','Take Nightjar')")
ch("const ship=courier33()\n r.sc.add(ship.root)", "const ship=courier33()\n finishShip34(ship)\n r.sc.add(ship.root)")
ch("O for Return Address. K for Night enquiries.","O then 4 for Nightjar, 5 for Dead Letter. K for Night enquiries.")
# Integrate the finish into the same high-rise shader that uses the existing city plates.
after("   const m=own(new T.MeshStandardMaterial({map,emissiveMap:map,color:0x828e96,emissive:0xb5b0a8,emissiveIntensity:.55,metalness:.37,roughness:.36}))",
      "   m.roughnessMap=map34('alloy');m.roughness=.83;m.bumpMap=map;m.bumpScale=.21")
ch("    'vMapUv=uv*tiling;vEmissiveMapUv=vMapUv;'].join", """    'vMapUv=uv*tiling;vEmissiveMapUv=vMapUv;vBumpMapUv=vMapUv;vRoughnessMapUv=uv*tiling*2.;'].join""")
after("  wings(p,near)","  signs34(p,near,panel,tex,mats,own)")
after("\n fitKit19(id,bones,own)", " crewKit34(id,bones,own)")
after(" if(!room?.post33||!q)return", " cabinKey34(room,r.speech33)")
after("  const speech=index<0?performer(actor,donor19(id)):null","  portrait34(actor)")
ch('h.z+.057*Math.sin(angle))\n  r.c.position.copy(o);r.c.lookAt(target);r.c.fov=41','h.z+.057*Math.sin(angle))\n  r.c.position.copy(o);r.c.lookAt(target);r.c.fov=33')
ch('h.x-.057*Math.cos(angle),1.53,h.z','h.x-.057*Math.cos(angle),1.591,h.z')
for name in ['helm34','flight34','command34','finish34','break34','fight34','pursuit34']:
    s+='\n'+Path(name+'.js').read_text()+'\n'
from dialogbank34 import audio34
import base64
audio34()
Path('assets34.json').write_text(json.dumps({'alloy':'data:image/jpeg;base64,'+base64.b64encode(Path('visuals34/alloy.jpg').read_bytes()).decode('ascii')}))
Path('game.js').write_text(s)
template=Path('stage33.html').read_text()
css='\n'.join(Path(k+'34.css').read_text() for k in ['helm','chase','fight'])
Path('stage34.html').write_text(template.replace('</style>',css+'\n</style>'))
if not os.getenv('SOURCE34'):
    from pack22 import pack
    pack('game.js','stage34.html','D09.html')
