"""Build a self-contained offline game with the new South Port route."""
from pathlib import Path
exec(Path('apply23.py').read_text().split("\nif not os.getenv('SOURCE23')")[0])
edit("slot='ebb09en23'","slot='ebb09en24'")
edit("localStorage.getItem(slot)||localStorage.getItem('ebb09en22')","localStorage.getItem(slot)||localStorage.getItem('ebb09en23')||localStorage.getItem('ebb09en22')")
edit('V23 EN &nbsp;','V24 EN &nbsp;')
edit("a.download='EbbLine-V23-'", "a.download='EbbLine-V24-'")
edit('normalize22(v);normalize23(v);','normalize22(v);normalize23(v);normalize24(v);')
edit("import spoken19 from './audio23.json'","import spoken19 from './audio24.json'")
edit("if(flat23)return frame23(dt)","if(port24)return frame24(dt)\n if(flat23)return frame23(dt)")
edit("if(flat23)return keys23(e);","if(port24)return keys24(e);if(flat23)return keys23(e);")
edit('door23()+rail22()', 'door24()+door23()+rail22()')
edit("btn('Visit Lantern Court',enter23,'visit23')","btn('Visit Lantern Court',enter23,'visit23')+btn('Low Bell market',()=>enter24(),'lowbell24')")
edit("pick23('exit','Return to South Port',leave23)","pick23('exit','Return to South Port',leave23)+btn('Night Freight',()=>{leave23();enter24()},'after24')")
edit("panel('The Borrowed Hour   /   '+count", "if(s.route24?.end>=0)notes+='<p><em>Night Freight · Thirty-six passengers</em></p><p>'+radio24[15+s.route24.end]+'</p>'\n panel('The Borrowed Hour   /   '+count")
from dialogbank24 import embed
if not os.getenv('QUICK24'):embed()
else:Path('audio24.json').write_bytes(Path('audio23.json').read_bytes())
def load24(n):
    return [a.split('|') for a in Path(n+'24.txt').read_text().splitlines() if a]
Path('data24.json').write_text(json.dumps(dict(watch=load24('watch'),calls=load24('calls')),ensure_ascii=False))
Path('plates24.json').write_text(json.dumps(['data:image/jpeg;base64,'+base64.b64encode(Path('visuals24',str(i)+'.jpg').read_bytes()).decode() for i in range(60)]))
# Reuse lip curves, cloth and skin shading with a separate cast, materials and head offsets.
actor=Path('actor21.js').read_text().replace('speakers21','crewModels24').replace('cast21.json','cast24.json').replace('castSlots21','slots24').replace('[0,1,4,5,15,22]', '[4,7,12,11,0,19,22,5,8,9,10,23]').replace('castPerson21','cast24').replace('dressActor21','wardrobe24').replace('floorArt20(22+i)','art24(i)').replace('24+i','30+i').replace('.092][i]+wide','.092][i%6]+wide').replace('if(i===0||i===2){','i=[3,3,1,4,2,5,1,3,0,4,2,3][i]\n if(i===0||i===2){')
actor=actor[:actor.index(' if(i===5){')]+'}\n' # Samir already wears his photographed glasses.
s+='\n'+actor+'\n'+'\n'.join(Path(x+'24.js').read_text() for x in ['fleet','stations','relics','tokens','voyage','port','case','play'])
Path('game.js').write_text(s)
Path('stage24.html').write_text(Path('stage23.html').read_text().replace('</style>',Path('watch24.css').read_text()+'\n\n</style>'))
if not os.getenv('SOURCE24'):
    from pack22 import pack
    pack('game.js','stage24.html','D09.html')
