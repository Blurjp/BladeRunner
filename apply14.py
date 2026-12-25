import struct
exec(open('apply13.py').read())
def compact(model):
 b=Path(model+'.glb').read_bytes()
 end=20+struct.unpack_from('<I',b,12)[0]
 d=json.loads(b[20:end]);data=b[end+8:];new=bytearray()
 images={q['bufferView']:q for q in d['images']}
 for i,v in enumerate(d['bufferViews']):
  off=v.get('byteOffset',0)
  block=data[off:off+v['byteLength']]
  if i in images:
   block=Path('maps/'+images[i]['name']+'.jpg').read_bytes();images[i]['mimeType']='image/jpeg'
  v.update(byteOffset=len(new),byteLength=len(block));new.extend(block);new.extend(bytes(-len(new)%4))
 d['buffers'][0]['byteLength']=len(new)
 j=json.dumps(d,separators=(',',':')).encode();j+=b' '*(-len(j)%4)
 return base64.b64encode(struct.pack('<4sIII4s',b'glTF',2,len(j)+len(new)+28,len(j),b'JSON')+j+struct.pack('<I4s',len(new),b'BIN\0')+new).decode()
json.dump([compact('Solstice_S2'),compact('Recorder')],open('equipment14.json','w'))
s=open('game.js').read()
def sub(a,b):
 global s
 if a not in s:raise RuntimeError(a)
 s=s.replace(a,b,1)
sub('V13 EN','V14 EN')
sub('await prepare11();hero','await prepare11();await load14();hero')
sub("m=ride11(i,[])","m=i===3&&['roam','display'].includes(mode)?s2.clone():ride11(i,[])")
sub('[-13.49,1.24,1.41,5.22]', '[-11.23,1.49,1.5,6.8]')
sub('[10.41,1.79,.62,5.6]', '[5.91,2.1,.65,6.3]')
sub("hull('body',0,1.12", """if(i===3){
   hull('body',-3.5,1.59,0,6.48,1.78,2.92,9500)
   hull('nose',6.78,1.24,0,4.18,1.08,1.38,1480)
   for(let side of [-1,1]){
    hull('wing'+side,-3.4,1.36,side*4.75,4.82,.46,1.85,569)
    hull('wing'+side,-5.98,1.37,side*8.51,2.61,.29,1.92,256)
    hull('engine',-10.63,1.5,side*1.58,.81,1.48,1.45,421)
    hull('fin',-8.71,4.63,side*2.82,1.41,1.67,.36,137)
   }
  }else{
  hull('body',0,1.12""")
sub('t.body.setLinvel({x:62','}\n  t.body.setLinvel({x:62')
sub('pos.z*Math.sign(point.z)>2.33','split14(t,m,pos,point)')
sub('style12(t);flightHud12()', 'style12(t);traffic14(t);flightHud12()')
sub('t.world.step(t.events)','flow14(t,dt);t.world.step(t.events)')
sub('hit=Math.abs(v.dot(n))','hit=Math.abs(v.clone().sub(ext.parent()?.linvel()||vec12()).dot(n))')
sub('if(!chosen||hit>chosen.hit)',"""if(hit>3){let driver=t.cars.find(k=>k.rb.handle===ext.parent()?.handle);if(driver){driver.crashed=true;driver.rb.setLinearDamping(.73);driver.rb.setAngularDamping(1.7)}}
   if(!chosen||hit>chosen.hit)""")
sub('extra12(t,p,f);','street14(t,dt);extra12(t,p,f);')
sub("if(!bay)return\n dispose12", "if(!bay)return\n if(bay.flight14){let tmp=bay;bay=tmp.flight14;close11();bay=tmp}\n dispose12")
sub("if(k==='r')return t.mode","if(k==='b')return t.mode==='roam'?cabin14():pilot14()\n if(k==='r')return t.mode")
sub("+btn('Restart R'", "+(t.air&&!t.demo?btn('Walk cabin B',cabin14):'')+btn('Restart R'")
sub("<div id=deck12>", "<small id=stat14></small><div id=deck12>")
sub("+btn('Turn C'", "+(t.flight14?btn('Pilot B',pilot14,'primary'):'')+btn('Turn C'")
sub("function sweep12(t,dt){\n if(t.idle)return","function sweep12(t,dt){\n if(t.idle||cruise14(t,dt))return")
sub("t.recorder=block11(t.goal,.321,0,.388,.491,.793,0x273140)\n block11(t.goal,.592,0,.411,.055,.794,0xffba39,true)", """t.recorder=box14.clone();t.recorder.position.set(t.goal,.061,0);t.recorder.rotation.y=-Math.PI/2;t.sc.add(t.recorder)
 let beacon=new T.PointLight(0xff8d42,2.8,2.6);beacon.position.set(t.goal-.4,.72,.25);t.sc.add(beacon)""")
sub('finish12(t,true)','t.recorder.visible=false;finish12(t,true)')
sub("t.active?btn('Pulse F'","t.flight14?'':t.active?btn('Pulse F'")
sub('a.o.rotation.y=angle;a.shadow',"""a.face14=(a.face14??angle)+Math.atan2(Math.sin(angle-(a.face14??angle)),Math.cos(angle-(a.face14??angle)))*(1-Math.exp(-dt*16))
 a.o.rotation.y=a.face14
 let dodge=a===t.hero?Math.sin(Math.PI*t.dodge/.32):0
 a.o.rotation.x=T.MathUtils.damp(a.o.rotation.x,(run&&moving?.1:0)+dodge*.36-a.hit*.4,12,dt)
 if(a.hp>0)a.o.rotation.z=T.MathUtils.damp(a.o.rotation.z,(a===t.hero?axis12('a','d')*.095:0)+a.knock*.45,11,dt)
 a.shadow""")
sub("if(t.dodge>0)a.o.position.y-=.23", "if(t.dodge>0)a.o.position.y-=.075")
sub('t.sc.environmentIntensity=.24','t.sc.environmentIntensity=.36')
sub('t.sc.environmentIntensity=.71','t.sc.environmentIntensity=.89')
sub("let [add,flush]=batches12(t)","let [add,flush]=batches12(t);t.signals=[]")
sub("for(let j=0;j<3;j++)add(j===2?'!f55322':'343d41',u,5.41+j*.375,z+side*5,.449,.237,.293)","for(let j=0;j<3;j++)add('343d41',u,5.41+j*.375,z+side*5,.449,.237,.293);if(Math.abs(x)<180&&Math.abs(z)<90)t.signals.push(block11(u,5.79,z+side*5,.46,.25,.304,0x22ffac,true))")
open('game.js','w').write(s+'\n'+open('night14.js').read())
exec(open('build.py').read())
