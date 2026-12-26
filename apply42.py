"""Extend the V41 scene in place. Keep legacy save schemas and prior chapter scripts."""
from pathlib import Path
import os,json
from dialogbank42 import audio42
if os.getenv('FAST42') and Path('base42.js').exists():
    s=Path('base42.js').read_text()
else:
    exec(Path('apply41.py').read_text().split("\nif not os.getenv('SOURCE41')")[0])
    Path('base42.js').write_text(s)
audio42()
def change(a,b):
    global s
    assert s.count(a)==1,(a[:108],s.count(a))
    s=s.replace(a,b,1)
for name in ['blocks','city','metro','trip','ui','pier']:
    change(Path(name+'41.js').read_text(),Path(name+'42.js').read_text())
for name in ['ward','rooms','clues','hull','deck']:
    if name=='ward':continue
    s+='\n'+Path(name+'42.js').read_text()+'\n'
change("slot='ebb09en41'","slot='ebb09en42'")
change("getItem(slot)||localStorage.getItem('ebb09en40')","getItem(slot)||localStorage.getItem('ebb09en41')||localStorage.getItem('ebb09en40')")
change("a.download='EbbLine-V41-","a.download='EbbLine-V42-")
change("SOUTH PORT &nbsp; / &nbsp; V41","SOUTH PORT &nbsp; / &nbsp; V42")
change("River Line &nbsp; / &nbsp; Borrowed Names","Nightjar &nbsp; / &nbsp; Above the Mark")
change("“Hold this wrist. Feel that little double click?”","“I can hear a telephone under the floor.”")
change("valid39(v);validate40(v);validate41(v);","upgrade42(v);valid39(v);validate40(v);validate41(v);")
change("shore41(p.x,p.z)||trainSpace41(p.x,p.z,d.cross41?.rail)","shore41(p.x,p.z)||cabinCheckpoint42(p.x,p.z,d.cross41?.ship)||trainSpace41(p.x,p.z,d.cross41?.rail)")
change("const clip=audio41[text]","const clip=audio42[text]||audio41[text]")
change("visible=true\n }\n return {step,hide,dispose}\n}","visible=true\n }\n return {step,hide,dispose,a,hero}\n}")
change("q.book||r.d.cross41.ship.pilot","q.book||r.d.cross41.board.phase!=='foot'")
change("grab=[e.clientX,e.clientY];q.target=-1","grab=[e.clientX,e.clientY];q.target=-1;q.way42=null")
change("special=d.site>=0||d.ship.pilot","special=d.site>=0||d.board.phase!=='foot'")
change("q.cross?doorway41(p,q,d.rail,dt)","q.way42?cabinInput42(q,p,dt):q.cross?doorway41(p,q,d.rail,dt)")
change("g('u','Crown Market','gold28')","g('f','Saltworks','gold28')+g('u','Crown Market')")
# Use the existing portrait landmarks to attach the additional residents.
faces=json.loads(Path('landmarks19.json').read_text())
edge=[10,109,67,103,54,21,162,127,234,93,132,58,172,136,150,149,176,148,152,377,400,378,379,365,397,288,361,323,454,356,389,251,284,332,297,338]
masks,eyes,ys={},{},{}
for n in [5,7,15,22,23]:
    person=faces[str(n)]
    pts=person['landmarks']
    compact=lambda ns:[[round(pts[i][0],1),round(pts[i][1],1)] for i in ns]
    masks[n]=dict(contour=compact(edge),corners=compact([33,133,362,263]),size=person['size'])
    values=[]
    for i,j,u,v in [(33,133,159,145),(362,263,386,374)]:
        values.append([round(a,2) for a in [(pts[i][0]+pts[j][0])*.5,(pts[u][1]+pts[v][1])*.5,abs(pts[j][0]-pts[i][0])*.216,max(5,abs(pts[u][1]-pts[v][1])*.47)]])
    eyes[n]=values
    ys[n]=[row[1] for row in values]
for prefix,info in [('const masks36=',masks),('const probes=',eyes),('iris:new T.Vector4(...(',eyes),('const y=(',ys)]:
    change(prefix+'{"3":',prefix+json.dumps(info,separators=(',',':'))[:-1]+',"3":')
change('9,10,20,21].indexOf(id)','9,10,20,21,5,7,15,22,23].indexOf(id)')
grades={n:'[.99,1.02,1.04,1.04]' for n in eyes}
grades[15]='[.76,.58,.46,.89]'
change('[.96,1.01,1.06,1.04]\n ][tone]','[.96,1.01,1.06,1.04],'+','.join(grades.values())+'\n ][tone]')
# Turned portraits leave one cheek occluded. Sample its other side in bind
# space below the eyelids, instead of dragging the edge of the mouth across it.
change('slope=id===17||id===18||id===4||id===3?1:id===16?-1:0',
       'oblique=id===2||id===22,slope=oblique||[17,18,4,3].includes(id)?1:id===16?-1:0')
change('smoothstep(slope*(x-axis),.022,.054)',
       'smoothstep(slope*(x-axis),oblique?.006:.022,oblique?.022:.054)')
change('const lower=Math.min((left+right)/2,left+slack+pad)',
       'const lower=id===15?Math.min(left+slack,303-27*Math.exp(-(((y-425)/28)**2))):Math.min((left+right)/2,left+slack+pad)')
change('if([3,6,8,9,10,20,21].includes(id))','if([3,6,8,9,10,20,21,5,7,15,22,23].includes(id))')
change('if([3,6,21].includes(id))','if([3,6,21,7,15].includes(id))')
change('if([8,20,10].includes(id))','if([8,20,10,5,22,23].includes(id))')
change('if(id===21){\n  // Basil', '''if([5,7,15,22,23].includes(id)){
  const color=({5:0xe78820,7:0x177286,15:0x9bb489,22:0x657b92,23:0xb2a99f})[id]
  for(const n of [-1,1]){
   edge(n,2,graphite,6);edge(n,7,color,2)
  }
  plate(graphite,121,-22,160,76,77,17,-.087)
  plate(color,121,-9,171,62,14,3,-.087)
  for(let j=0;j<3;j++)plate(linen,120+j,-25-j*6,171,42-j*4,2.4,3,-.087)
  if(id===22||id===5){
   ribbon(graphite,[[-135,-11,160],[-128,65,118],[-105,140,60],[-88,198,4]],3.1)
   pin(head,-89,61,13,17,gunmetal,20)
  }
 }else if(id===21){
  // Basil''')
# Keep the same crowd budget using a rotating cast on the distant promenades.
change('[17,178,1.33,50,0x165679]', '[17,178,1.33,50,0x165679],[13,212,1.25,13,0x914632],[9,233,1.489,99,0x285f79],[10,244,1.08,37,0x836948],[1,278,1.27,114,0x60436b],[16,299,1.41,60,0xa39141],[14,311,1.12,26,0x234f46]')
Path('game.js').write_text(s)
Path('stage42.html').write_text(Path('stage41.html').read_text().replace('</style>',Path('city42.css').read_text()+'</style>'))
if not os.getenv('SOURCE42'):
    from pack22 import pack
    pack('game.js','stage42.html','D09.html')
