"""Build the complete English desktop edition including Two Red Windows."""
from pathlib import Path
exec(Path('apply22.py').read_text().split("\nif not os.getenv('SOURCE22')")[0])
edit("slot='ebb09en22'","slot='ebb09en23'")
edit("localStorage.getItem(slot)||localStorage.getItem('ebb09en21')","localStorage.getItem(slot)||localStorage.getItem('ebb09en22')||localStorage.getItem('ebb09en21')")
edit('V22 EN &nbsp;','V23 EN &nbsp;')
edit("a.download='EbbLine-V22-'", "a.download='EbbLine-V23-'")
edit('normalize22(v);','normalize22(v);normalize23(v);')
edit("import spoken19 from './audio22.json'","import spoken19 from './audio23.json'")
edit("if(sky19)return frameAir19(dt)","if(flat23)return frame23(dt)\n if(sky19)return frameAir19(dt)")
edit("if(keyAir19(e))return;","if(flat23)return keys23(e);if(keyAir19(e))return;")
edit("rail22()+'<div class=\"feature20\">'","door23()+rail22()+'<div class=\"feature20\">'")
edit("residents18[id].name,text,actions,[id,text],-1,true","residents18[id].name,text,actions+recall23(k),[id,text],-1,true")
edit("statements let you open a joint line.',lead+list","statements let you open a joint line.',lead+list+btn('Visit Lantern Court',enter23,'visit23')")
from dialogbank23 import embed
embed()
Path('plates23.json').write_text(json.dumps(['data:image/jpeg;base64,'+base64.b64encode(Path('visuals23',str(i)+'.jpg').read_bytes()).decode() for i in range(12)]))
s+='\n'+'\n'.join(Path(x+'23.js').read_text() for x in ('lantern','harbor','props','wardrobe','flat','performance','windows','hearing','hud'))
Path('game.js').write_text(s)
Path('stage23.html').write_text(Path('stage22.html').read_text().replace('</style>',Path('windows23.css').read_text()+'\n</style>'))
if not os.getenv('SOURCE23'):
    from pack22 import pack
    pack('game.js','stage23.html','D09.html')
