"""Join the V40 hall to the two additional districts, metro and VTOL service."""
from pathlib import Path
import os,json
from dialogbank41 import audio41
if os.getenv("FAST41") and Path("base41.js").exists():
    s=Path('base41.js').read_text()
else:
    exec(Path("apply40.py").read_text().split("\nif not os.getenv('SOURCE40')")[0])
    Path('base41.js').write_text(s)
audio41()
def edit(a,b):
    global s
    assert s.count(a)==1,(a[:104],s.count(a))
    s=s.replace(a,b,1)
def bundle(x):
    return json.dumps(x,separators=(',',':'))
edit("slot='ebb09en40'","slot='ebb09en41'")
edit("getItem(slot)||localStorage.getItem('ebb09en39')","getItem(slot)||localStorage.getItem('ebb09en40')||localStorage.getItem('ebb09en39')")
edit("a.download='EbbLine-V40-","a.download='EbbLine-V41-")
edit("SOUTH PORT &nbsp; / &nbsp; V40","SOUTH PORT &nbsp; / &nbsp; V41")
edit("Lantern Court &nbsp; / &nbsp; Request Stop","River Line &nbsp; / &nbsp; Borrowed Names")
edit("“You can have the coffee. Leave the saucer where it is.”","“Hold this wrist. Feel that little double click?”")
edit('valid39(v);validate40(v);','valid39(v);validate40(v);validate41(v);')
edit("||!inside40(p.x,p.z)||","||!(shore41(p.x,p.z)||trainSpace41(p.x,p.z,d.cross41?.rail))||")
edit('const clip=audio40[text]','const clip=audio41[text]||audio40[text]')
# Open the canal, both transit piers and the skyline formerly painted behind them.
edit(' rail(0,49,11,true)','')
edit('  rail(s*32,32.5,33,false)','  rail(s*32,26.5,21,false)')
edit('   tower(x,56+j*5.446,-6,17+rand()*23,5.45,7.31,false)','')
for a,b in [(' for(let j=-6;j<=6;j++)tower(j*8.363',' // Hanging enamel'),(' box(0,-1.233,62.752',' // Low-slung parcel')]:
    i=s.index(a)
    s=s[:i]+s[s.index(b,i):]
edit('function inside40(x,z)','function core41(x,z)')
edit('if(!inside40(a[0]','if(!shore41(a[0]')
# Calibrate portrait masks and eye frames against the existing landmark data.
faces=json.loads(Path('landmarks19.json').read_text())
edge=[10,109,67,103,54,21,162,127,234,93,132,58,172,136,150,149,176,148,152,377,400,378,379,365,397,288,361,323,454,356,389,251,284,332,297,338]
newids=[3,6,8,9,10,20,21]
masks,eyes,heights={},{},{}
for n in newids:
    p=faces[str(n)];pts=p['landmarks']
    def compact(indices):
        return [[round(pts[i][0],1),round(pts[i][1],1)] for i in indices]
    masks[n]=dict(contour=compact(edge),corners=compact([33,133,362,263]),size=p['size'])
    centres=[]
    for a,b,c,e in [(33,133,159,145),(362,263,386,374)]:
        w=abs(pts[b][0]-pts[a][0])
        centres.append([round(v,2) for v in [(pts[a][0]+pts[b][0])*.5,(pts[c][1]+pts[e][1])*.5,w*.216,max(5,abs(pts[e][1]-pts[c][1])*.47)]])
    eyes[n]=centres
    heights[n]=[x[1] for x in centres]
# Ease the edge at the brow before the projected skin reaches the hairline.
edit('slope=id===17||id===18||id===4?1','slope=id===17||id===18||id===4||id===3?1')
edit('  const pad=id===17?T.MathUtils.smoothstep(y,435,523)*11:0','''  if([3,6,8,9,10,20,21].includes(id)){
   const feather=T.MathUtils.smoothstep(y,low,low+.55*(eyeY-low))
   uv.setZ(i,uv.getZ(i)*feather)
  }
  const pad=id===3?T.MathUtils.smoothstep(y,422,457)*(1-T.MathUtils.smoothstep(y,469,488))*9:id===17?T.MathUtils.smoothstep(y,435,523)*11:0''')
for prefix,info in [('const masks36=',masks),('const probes=',eyes),('iris:new T.Vector4(...(',eyes),('const y=(',heights)]:
    anchor=prefix+'{"1":'
    edit(anchor,prefix+bundle(info)[:-1]+',"1":')
edit('  1:[0xb74b21,0xc3c4bb]',"""  3:[0x21606c,0xffc183],6:[0x4f3037,0xbc9955],8:[0x513057,0xda9144],9:[0x76291d,0xce9656],
  10:[0x212f59,0x75c0cb],20:[0x413a19,0xeb8352],21:[0x193c39,0xe7c4a7],
  1:[0xb74b21,0xc3c4bb]""")
edit('const tone=[4,11,16,17,12,18,0,2,1,14,19,13]','const tone=[4,11,16,17,12,18,0,2,1,14,19,13,3,6,8,9,10,20,21]')
edit('[.91,1.05,1.14,1.07]\n ][tone]', '[.91,1.05,1.14,1.07],\n  '+','.join(['[.96,1.01,1.06,1.04]']*7)+'\n ][tone]')
edit('  for(const m of models)create(m)',"""  for(const m of models)create(m)
  for(const [,x,z,id] of venues41)if(id>=0){
   const focus=heads19[id].base===3?[0,.1,.093]:[-.004,.079,.106]
   create([id,x,z+5.55,focus,[id%2?-.144:.118,1.25+id%4*.1,.202],.033*(id%5-2)])
  }""")
edit('  fittings40(g.look35,own)','  fittings40(g.look35,own,z>=70)')
edit('function fittings40(look,own){','function fittings40(look,own,district=false){')
edit(' if(id===1){\n  // Replace the block harness',' if(district){uniform41(id,head,chest,add,plate,ribbon)}else if(id===1){\n  // Replace the block harness')
edit('[[7,19.35,1.31,24,0x196c79],[20,25.45,1.06,84,0xad3c1d],[6,42.2,1.17,37,0x74304d]]',
     '[[7,19.35,1.31,24,0x196c79],[23,25.45,1.06,84,0xad3c1d],[5,42.2,1.17,37,0x74304d],[11,81,1.41,22,0x845323],[22,102,1.22,41,0x513694],[4,111.8,1.29,116,0x46383c],[15,146,1.27,18,0x18523e],[18,167,1.13,84,0x9d4321],[17,178,1.33,50,0x165679]]')
edit('  people.step(dt,t,p,playing?-1:actor,mood)',"""  const d=r.d.cross41,other=d.site>=0,active=other?venues41[d.site][3]:playing?-1:actor
  const tone=other?/^(o2|f2|ride)/.test(d.cue)?'relief':/^(Aa|Bc|f0)/.test(d.cue)?'tender':
   /^(ready|o0|B2|o1)/.test(d.cue)?'hurt':'work':mood
  people.step(dt,t,p,active,tone)""")
edit('  if(playing){\n   fill.position',"""  if(other){
   const [,x,z,id]=venues41[d.site]
   fill.position.set(x+.45,1.954,z+(id<0?4.36:4.65));fill.color.setHex(d.site%2?0xffdeb7:0xd5eaff);fill.intensity=id<0?.905:1.67
  }else if(playing){
   fill.position""")
edit(' const q=f.walk39={street,map:false',' const trip=trip41(r,f.sc)\n const q=f.walk39={trip,book:false,waitFor:-1,page:0,cross:0,street,map:false')
edit('street.dispose();actor.dispose();','trip.dispose();street.dispose();actor.dispose();')
edit("q.map||court.mode!=='walk'","q.map||q.book||r.d.cross41.ship.pilot||r.d.cross41.site>=0||court.mode!=='walk'")
edit(" if(r.d.court40.mode==='line')play33(r,lines40", """ if(r.d.cross41.site>=0)play33(r,text41(r.d.cross41))
 else if(r.d.court40.mode==='line')play33(r,lines40""")
edit(" const c=r.d.court40,local=c.mode!=='walk',walking=h.mode==='walk'&&!local,p=h.pos,ring=h.mode==='bell',count=bells39(h)", """ const d=r.d.cross41,p=h.pos
 q.trip.before(q,dt,p)
 const c=r.d.court40,local=c.mode!=='walk',special=d.site>=0||d.ship.pilot,walking=h.mode==='walk'&&!local&&!special,ring=h.mode==='bell',count=bells39(h)""")
edit('const input=f.notes||q.map?{}:guide40(h,q,keys,dt)', 'const input=f.notes||q.map||q.book?{}:q.cross?doorway41(p,q,d.rail,dt):guide40(h,q,keys,dt)')
edit(' else if(!walking)view39(r,h,q,id)',""" else if(!walking&&!special)view39(r,h,q,id)
 q.trip.step(q,dt,p)
 if(special){
  if(done&&h.auto&&d.site>=0&&!document.hidden){
   const list=answers41(d)
   if(list.length===1&&list[0][0]==='Continue'&&(q.hold+=dt)>.52){answer41(d,0);enter39(r)}
  }
  return
 }""")
edit(' if(walking&&!f.notes&&!q.hidden&&!q.map){',' if(walking&&!f.notes&&!q.hidden&&!q.map&&!q.book){')
edit('const target=q.target<0?(district?objective40(c)[0]+6:nextStop39(h)):q.target','const target=q.target<0?(extended41(q,p)?hint41(d,p)[0]:district?objective40(c)[0]+6:nextStop39(h)):q.target')
edit(' if(key40(r,k))return',' if(key41(r,k)||key40(r,k))return')
edit(' if(hud40(r,g))return',' if(hud41(r,g)||hud40(r,g))return')
edit('function place40(p){','''function place40(p){
 if(across41(p)||Math.abs(p.x)>31.48){const n=room41(p);return n<0?zone41(p):venues41[n][0]}''')
edit("g('n','Close map')","banner41(g,0)")
edit("top=g('x','Lantern Court','gold28')","top=g('n','Map')+g('x','Lantern Court')")
edit("buttons=(near>=0?g('e',spots39[near][0],'gold28'):'')", "buttons=g('u','Crown Market','gold28')+g('y','Metro')+g('b','Nightjar')+g('i','Cases')+(near>=0?g('e',spots39[near][0],'gold28'):'')")
edit("tools=(q.near>=6?g('e'", "tools=g('y','Metro')+g('b','Nightjar')+g('i','Cases')+(q.near>=6?g('e'")
for stem in ['ward','blocks','rooms','metro','clues','city','pier','trip','ui']:
    s+='\n'+Path(stem+'41.js').read_text()+'\n'
Path('game.js').write_text(s)
Path('stage41.html').write_text(Path('stage40.html').read_text().replace('</style>',Path('city41.css').read_text()+'\n</style>'))
if not os.getenv('SOURCE41'):
    from pack22 import pack
    pack('game.js','stage41.html','D09.html')
