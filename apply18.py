"""Rebuild The Ebb Line V18, South Port's night directory."""
from pathlib import Path
exec(Path('apply17.py').read_text().split("\nexec(open('build.py')")[0])
def read18(name):
    return json.loads(Path(name+'18.json').read_text())
people=read18('peopleNorth')+read18('peopleSouth')
quests=read18('casesNorth')+read18('casesSouth')+[read18('signal')]
assert [g['id'] for g in people]==list(range(24))
assert len(set(x['name'] for x in read18('residents')))==24
assert len({p['title'] for p in quests})==25
for i,p in enumerate(quests):
    assert p['id']==i and len(p['choices'])==2
    assert 2<=len(p['steps'])<=3
    assert all(0<=a['npc']<24 and a['npc']!=i for a in p['steps'])
    assert len(p['follow'])==(2 if i%4>=2 else 0)
    a=p['puzzle']
    if a['kind']=='dial':
        assert len(a['options'])==len(a['answer'])==3 and all(0<=x<=9 for x in a['answer'])
    if a['kind']=='order':
        assert sorted(a['answer'])==list(range(len(a['options'])))
    if a['kind']=='pair':
        assert len(set(a['answer']))==2 and all(0<=n<len(a['options']) for n in a['answer'])
    if a['kind']=='infer':
        assert a['answer'] in range(len(a['options']))
photos=['data:image/jpeg;base64,'+base64.b64encode(Path('portraits18',str(i)+'.jpg').read_bytes()).decode() for i in range(24)]
assert len(set(photos))==24
Path('portraits18.json').write_text(json.dumps(photos))
parcels=read18('returns')
assert sorted(k for a in parcels for k in [a['giver'],a['owner']])==list(range(24))
for i,a in enumerate(parcels):
    assert a['id']==i and i//2==a['giver']//4 and a['owner'] in a['choices'] and len(set(a['choices']))==3
objects=['data:image/jpeg;base64,'+base64.b64encode(Path('found18',str(i)+'.jpg').read_bytes()).decode() for i in range(12)]
assert len(set(objects))==12
Path('found18.json').write_text(json.dumps(objects))
edit("d.visited||d.read||e.started)", "d.visited||d.read||e.started||s.network18?.met.some(Boolean)||s.network18?.lost.some(Boolean))")
edit("slot='ebb09en17'", "slot='ebb09en18'")
edit("localStorage.getItem(slot)||localStorage.getItem('ebb09en16')", "localStorage.getItem(slot)||localStorage.getItem('ebb09en17')||localStorage.getItem('ebb09en16')")
edit("V17 EN &nbsp;", "V18 EN &nbsp;")
edit("a.download='EbbLine-V17-'", "a.download='EbbLine-V18-'")
edit("function normalize5(v){init9(v);check7(v);","function normalize5(v){init9(v);check7(v);normalize18(v);")
edit("if(rehearsal17)return keyMotion17(e);","if(key18(e))return;if(rehearsal17)return keyMotion17(e);")
edit("if(rehearsal17)return renderStudio17(dt)","if(port18)return frame18(dt)\n if(rehearsal17)return renderStudio17(dt)")
edit("openTenant16,'call16')+'</div>'+", """openTenant16,'call16')+btn('<small>24 RESIDENTS &nbsp; / &nbsp; '+(s.network18?filed18()+' FILED':'25 CASES')+'</small><b>Night Directory</b><span>↗</span>',open18,'dial18')+'</div>'+""")
edit("btn('Fieldwork F',board4)+btn('Contacts',connections)", "btn('Fieldwork F',board4)+btn('Night Directory N',open18)+btn('Contacts',connections)")
edit("return [low===3||signed(1)||", "const radio=s.network18?.step?.[24]\n return [radio===6||low===3||signed(1)||")
edit("p[15]===1,signed(2)||", "p[15]===1,radio===5||signed(2)||")
edit("if(memory16().stage===4)notes+=", """if(s.network18?.step?.[24]>=5)notes+='<p><em>The Blind Platform</em></p><p>'+verdict18(24).effect+'</p>'
 if(memory16().stage===4)notes+=""")
edit("function checkpointName16(v){", """function checkpointName16(v){
 if(Array.isArray(v.network18?.step))return 'Night Directory · '+v.network18.step.filter(n=>n>=5).length+' of 25 · Chapter '+String(v.ch+1).padStart(2,'0')""")
s+='\n'+'\n'.join(Path(f).read_text() for f in ['network18.js','exchange18.js','desk18.js','ward18.js','lost18.js'])
Path('game.js').write_text(s)
exec(open('build.py').read())
