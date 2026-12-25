"""Bake the twelve intercity passengers using the resident solver and offline 468-point portraits."""
from pathlib import Path
import json,random,base64,numpy as np
import bakeIdentity19 as bake
from math import sin,cos,pi
root=Path(__file__).resolve().parent
roster=[dict(name=a['crew'][0],role=a['crew'][1]) for a in json.loads((root/'people24.json').read_text())]
points=json.loads((root/'cast25_landmarks.json').read_text())
rows=[
# Body, skull width and length, jaw, cheek, chin, bridge, tip, complexion,
# hair, coat, contrasting fabric, vertical and horizontal body scaling.
(4,.948,1.028,-1,2,1,-1,1,'bb8865','b5aea0',0x36503e,0xb8b2a4,.946,.908),
(3,1.048,1.024,4,1,3,-2,1,'673c2c','1b100c',0x152f50,0x264e7c,1.056,1.126),
(4,1.012,.995,1,4,0,-2,0,'9d6244','441e18',0xd2ccad,0x0d9297,.998,.962),
(3,.989,1.012,-2,2,2,3,1,'a06240','2a1911',0x935517,0xe0c888,.974,.988),
(4,1.014,1.021,1,2,-1,2,0,'8f583e','938979',0x4c807a,0xf3e3bf,.926,1.033),
(0,.972,1.032,-1,2,3,1,1,'d89877','976332',0x1f3357,0x8faebf,1.026,.931),
(4,.973,.996,-4,2,-1,0,0,'b4774b','291f17',0xb47b29,0x841e22,1.017,.965),
(3,.996,.984,2,3,2,1,-1,'8c5136','211515',0xd3bc94,0xbf6d41,1.008,1.025),
(4,.985,.99,2,3,2,-1,1,'713b32','766966',0x613357,0xbe9b42,.974,1.06),
(0,1.033,1.038,0,3,1,1,-1,'c88862','834120',0x151c20,0x07603e,1.014,1.011),
(4,1.035,1.001,2,0,-2,-2,1,'82462c','221415',0xaaa99c,0xf0f0de,1.01,1.025),
(3,.99,1.034,2,0,2,0,-1,'bc8869','736862',0xad4920,0xef7539,1.027,.982)]
bake.rows.extend([row[:10] for row in rows]);bake.cast.extend(roster)
for i in range(12):bake.ref[str(i+24)]=points[str(i)]
def make(i):
 row=rows[i];p=bake.make(24+i);p['name']=roster[i]['name'];p['role']=roster[i]['role']
 p['coat'],p['trim'],p['height'],p['width']=row[-4:]
 # Address each key light's baked exposure in linear space during live shading.
 p['gamma']=[.97,.827,.94,.98,.885,.98,.94,.98,.91,.97,.93,.983][i]
 # Mouth geometry in each donor's bind space. Coordinates in millimetres.
 coords=bake.points(row[0]-6)[0][:,:2]
 xy=(coords-300)*[.6,-.6]+[0,1690]
 # The fine triangulation contracts at the donor's squinting eyelids. Anchor
 # each cornea to its own two canthi with an affine patch and feather just
 # outside the lid. This preserves pupil shape on the coarser topology.
 dtype=np.dtype([('index','<u2'),('delta','<i2',3),('uv','<u2',2),('mask','u1',3)])
 packed=np.frombuffer(base64.b64decode(p['records']),dtype=dtype).copy()
 mesh=bake.readmesh(row[0])[packed['index']]*1000
 photo=bake.points(24+i)[0][:,:2]*[1,-1]
 pixels=np.array(points[str(i)]['size'])
 uv=packed['uv'].astype(float)/65535
 for pair in [[33,133,159,145],[362,263,386,374]]:
  a,b,c,d=xy[pair]
  center=.25*(a+b+c+d)
  axis=(b-a)/np.linalg.norm(b-a)
  along=(mesh[:,:2]-center)@axis
  across=(mesh[:,:2]-center)@np.array([-axis[1],axis[0]])
  a,b,c,d=photo[pair]
  orient=(b-a)/np.linalg.norm(b-a)
  eye=.25*(a+b+c+d)+np.outer(along/31,b-a)+np.outer(across*.088,np.array([-orient[1],orient[0]])*np.linalg.norm(c-d))
  feather=bake.ramp((along/26)**2+(across/17)**2,1.03,.34)[:,None]
  uv+=(eye/pixels+[0,1]-uv)*feather
 packed['uv']=np.round(65535*np.clip(uv,0,1))
 if row[0]==3:
  # Remove the straight edge at the upper boundary of the facial hull.
  packed['mask'][:,0]=np.round(packed['mask'][:,0]*bake.ramp(mesh[:,1],1752,1711))
  # Preserve donor neck shading while matching a portrait's pigment.
  spread=bake.ramp(mesh[:,1],1535,1572)*bake.ramp(mesh[:,1],1675,1611)
  packed['mask'][:,1]=np.maximum(packed['mask'][:,1],np.round(spread*243))
 p['records']=base64.b64encode(packed.tobytes()).decode()
 a,b=xy[[61,291]];cx=(a[0]+b[0])/2;rx=(b[0]-a[0])/2
 curve=xy[[78,191,80,81,82,13,312,311,310,415,308]]
 lip=np.polyfit((curve[:,0]-cx)/rx,curve[:,1],2)
 p['mouth']=[round(v,4) for v in [cx,rx,*lip,{4:98,0:135,3:99}[row[0]]]]
 lines=[];rng=random.Random(19025+i)
 def add(a):lines.append([[round(x,1),round(y,1),round(z,1),max(.15,round(w,2))] for x,y,z,w in a])
 # Independent hair guide splines, local to the head joint in millimetres.
 # Use separate braided strands, curls, temple layers and partings.
 # Character-specific guide shapes. The scalp coordinates are relative to the head bone.
 def tuft(n,f):
  add([f(j/(n-1)) for j in range(n)])
 def braid(side,start,count,length,thickness,winding,back=False):
  for strand in range(count):
   j=rng.uniform(-2,2)
   for section in range(3):
    def path(t):
     phi=min(t*2.5,1)**.92*1.61;w=sin(phi)
     curl=t*winding+2*pi*section/3;h=max(0,(t-.4)/.6)
     x=side*(2+w*(80+j)+7*sin(6*t+start)+thickness*.8*cos(curl)+9*h)
     y=105+114*cos(phi)*cos(start*.79)-h*length+thickness*.8*sin(curl)
     z=19+109*sin(start)+9*t+thickness*.8*sin(curl-.5)+h*h*76
     if back:z-=45*h
     return (x,y,z,thickness*(1-.88*t**9))
    tuft(45,path)
 if i==0:
  # Side-swept silver bob, curved out at ear level.
  for side in [-1,1]:
   for k in range(120):
    a=-1.33+k/119*2.68;wave=rng.uniform(-5,7);sz=rng.uniform(-6,6);flair=rng.uniform(5,29)
    def path(t):
     arc=t*2.3
     x=side*(sin(arc)*(77+wave)+flair*t**4+sin(11*t+sz)*t*7)+13*(1-t)-6*sin(4*t)
     y=103+(123+wave)*cos(arc)*cos(a*.69)-6*t**2+sz+flair*.45
     z=19+109*sin(a)+sz+9*sin(k+5*t)-23*(abs(x)/93)**3
     return (x,y,z,3.6*(1-.96*t**5))
    tuft(25,path)
  for k in range(38):
   def twist(t):return(17-116*t,196-103*t*t+k*.47+3.3*sin(k+t*9),34+83*sin(t*2.3)+k*.38,3.04*(1-.91*t**6))
   tuft(18,twist)
 elif i==2:
  for side in [-1,1]:
   for k in range(16):braid(side,-1.06+2.38*k/16,1,rng.uniform(242,330),3.64,47)
 elif i in [4,6,10]:
  # Wound low bun or close combed top with a thick rope over the left shoulder.
  for k in range(151):
   u=k/150*2-1;e=rng.uniform(-3,3)
   def comb(t):
    theta=1.104-2.87*t
    x=sin(u*1.54)*(76+e)*(1-.66*t**4)+8*sin(4*t)*cos(u*1.45)
    y=88+(128+e)*cos(u*1.27)*cos(theta)+24*t+3*sin(19*u+8*t)
    z=31+112*sin(theta)*(1-.44*abs(u)**3)+e
    return (x,y,z,3.35*(1-.94*t**7))
   tuft(24,comb)
  if i==10:
   for start in [-.2,-.08,.04,.16]:braid(1,start,1,269,6.1,33,False)
  else:
   for k in range(80):
    az=k/80*pi;ex=rng.uniform(1,7)+(11 if i==6 else -3)
    def bun(t):
     a=2*pi*t
     return ((47+ex)*sin(a)*cos(az),121+41*(i==6)+48*sin(a)*sin(az),-79+40*cos(a),4.1)
    tuft(18,bun)
  # The hairline rolls back behind the forehead, with a few uneven baby hairs.
  for k in range(114 if i!=10 else 0):
   u=k/113*2-1;e=rng.uniform(-4,4);f=rng.uniform(-6,4)
   def wisps(t):
    x=67*u+14*sin(t*3)+e-6+3*sin(8*t+3*u)
    y=133+83*sin(t*1.8)-42*u*u+f
    z=128-71*t*t+9*sin(5*t)-.008*x*x+e
    if i==4:
     x+=-29*sin(t*3)+12*(1-t)-5*u*t
     y+=11*u+6+4*sin(7*u+t*5)
     z+=9*sin(t*3-2*u)
    else:
     x+=5*cos(t*9+u*13)
     y+=6*sin(t*8-u*11)+14*sin(t*3)
    return x,y,z,2.36*sin(t*3.12)**.33
   tuft(16,wisps)
 elif i==5:
  # Higher parting, swept back at the sides.
  for k in range(176):
   u=k/175*2-1;r=rng.uniform(-6,6)
   def crest(t):
    a=.97-2.52*t
    return (90*u+6*sin(t*7-.8)+11*(1-t)**3,110+(149-81*u*u)*cos(a)+11*sin(17*u+8*t)+r,55+(130-45*u*u)*sin(a)+15*cos(15*u+6*t),4.4*(1-.79*t**5))
   tuft(22,crest)
 elif i in [7,9]:
  # Short broken curls, softer and lower at the temples.

  for k in range(290 if i==7 else 244):
   phi=rng.uniform(-1.61,1.61);psi=rng.uniform(-1.17,1.06)
   phase=rng.uniform(0,2*pi);r=rng.uniform(5,10) if i==7 else rng.uniform(6,15)
   def cork(t):
    u=phi+.41*t-.21;v=psi-.163*t;spin=16*t+phase
    x=(100 if i==9 else 82)*sin(u)+r*cos(spin)
    y=(136 if i==9 else 104)+(141 if i==9 else 126)*cos(u)*cos(v)+r*sin(spin)
    z=(45 if i==9 else 14)+(127 if i==9 else 112)*sin(v)+r*sin(spin-.84)
    return x,y,z,3.75*(1-.7*t**6)
   tuft(21,cork)
 elif i==8:
  # Closely clipped silver hair no more than a few mm above the crown.
  for k in range(155):
   u=k/154*2-1
   def comb(t):
    a=.925-2.54*t
    return 77*sin(1.56*u),93+119*cos(a)*cos(u*1.48),30+111*sin(a)*(1-.32*abs(u)**5),2.8*(1-.7*t**6)
   tuft(16,comb)
 if i==11: # A broken salt-and-pepper beard. Keep whiskers off the lip line.
  for s in [-1,1]:
   for k in range(44):
    u=k/43;e=rng.uniform(-2,2)
    def moustache(t):
     return (s*(1.3+31*t+e),38-8*u-12*t*t+e,126-20*t*t+e,1.22*(1-.9*t**4))
    tuft(9,moustache)
 if i in [3,11]:
  for side in [-1,1]:
   for k in range(102):
    u=k/101;r=rng.uniform(-3,3);xs=71 if i==11 else 38
    def beard(t):
     x=side*(u*xs-6*t*u+r+1.1*sin(14*t+k))
     y=9+u*u*(52 if i==11 else 6)+r-((44+17*u) if i==11 else 47)*t
     return x,y,112-54*(u*xs/71)**3-13*t*t+9*sin(pi*t)+r,2.2*(1-.86*t**5)*min(1,.28+t*6)
    tuft(13,beard)
 p['hairGuides']=lines
 p['kit']=wardrobe(i,p)
 p['cut']=[
  [.89,.93,1.02,.966], [1.093,1.125,1.048,1.055], [.94,.854,1.03,.98], [1.08,.925,.96,.99],
  [.88,1.065,1.093,1.095], [.924,.90,.983,.925], [1.035,.897,1.04,.97], [1.015,1.155,1.05,1.084],
  [.937,1.047,1.145,1.12], [1.128,.89,.94,1.02], [.965,.88,1.023,.94], [1.12,1.102,.994,1.08]
 ][i]
 # In-plane iris coordinates are stable through blinking and brow movements.
 # Use a small transparent limbal ring to compensate for low contrast in shadow.
 mids=np.array([xy[[33,133,159,145]].mean(axis=0),xy[[362,263,386,374]].mean(axis=0)])
 p['eyes']=mids.ravel().round(3).tolist()
 p['iris']=iris(i)
 return p

def iris(i):
 # A subtle corneal reflection, drawn in linear space. Transparent off the eye.
 tone=np.array(bake.shade(['547685','46271b','40281b','482b21','3f2417','557865',
                          '563c23','654426','452d20','74836e','4c3220','5d594b'][i]))
 u,v=np.meshgrid((np.arange(128)+.5)*.25-16,(np.arange(64)+.5)*.25-8)
 aperture=[4.45,4.13,4.89,4.12,3.8,4.91,4.52,4.48,4.28,4.74,4.62,4.28][i]
 eyelid=aperture*np.clip(1-(u/13.5)**2,0,1)**.6
 inside=bake.ramp(eyelid-np.abs(v),-.63,.77)
 r=np.hypot(u,v-.1);a=np.arctan2(v-.1,u)
 spoke=.83+.21*np.cos(37*a+r)+.09*np.sin(49*a-2*r)-.25*np.clip(v/4,-1,1)
 eye=tone*spoke[...,None]*bake.ramp(r,2.32,3.09)[...,None]*bake.ramp(r,5.6,4.61)[...,None]+np.array([.01,.008,.007])
 ring=bake.ramp(r,5.97,5.04)
 whites=(.42+.58*bake.ramp(np.abs(v)-eyelid,-.72,-3.6))*(1-.35*np.clip(v/4,-1,1))
 base=eye*ring[...,None]+(whites*(1-ring))[...,None]*np.array([.49,.423,.37])
 gloss=np.exp(-((u+1.85)**2/.88+(v-1.42)**2/.64))+.39*np.exp(-((u-2.8)**2/.52+(v+1.1)**2/.31))
 base+=gloss[...,None]*[.95,.92,.8]
 alpha=(.32+.51*ring)*inside
 image=np.dstack([base,alpha])
 return base64.b64encode(np.round(np.clip(image*255.,0,255)).astype('u1').tobytes()).decode()
def wardrobe(i,p):
 # Coordinates in millimetres from the bone pivot, in engine Y-up frame.
 # Store the same small fittings for Blender and the real-time renderer.
 parts=[]
 trim=p['trim'];coat=p['coat'];gold=0xbc8d42;dark=0x1d2930;leather=0x512e24;silver=0xa6b1b0;amber=0xf5b968
 def tab(tag,x,y,z,w,h,d,col,angle=0,b='chest',form='box'):
  parts.append([b,tag,form,x,y,z,w,h,d,col,round(angle,5)])
 def gem(tag,x,y,z,w,h,d,col,b='chest'):
  tab(tag,x,y,z,w,h,d,col,0,b,'round')
 def plate(x,y,accent):
  tab('Enamel badge',x,y,168,76,41,8,dark)
  tab('Crew stripe',x,y+6,173,64,7,3,accent)
  for m in range(3):tab('Serial',x-24+8*m,y-6,173,6,7,3,silver)
 def apron(c):
  for q in [-1,1]:
   tab('Webbing',q*123,-68,147,43,276,18,c,-q*.15)
   tab('Clasp',q*123,-32,158,52,34,11,gold)
   tab('Clasp inset',q*123,-32,165,45,22,9,c)
  tab('Apron',0,-193,184,286,247,19,c)
  tab('Chest pocket',0,-194,196,181,104,6,c)
  tab('Rolled hem',0,-133,199,182,11,6,silver)
  for q in (-1,1):gem('Rivet',77*q,-147,201,10,10,6,gold)
 if i==0:
  for q in [-1,1]:
   tab('Hem',q*74,2,148,22,212,12,trim,-.459*q)
  for j in range(3):
   tab('Mending pick',-113+10*j,-41,162,5,105-8*j,6,gold,.16)
  tab('Pick sleeve',-121,-76,170,62,70,15,leather,.16)
  gem('Clasp',-122,-59,178,12,12,10,gold)
 elif i==1:apron(trim)
 elif i==2:
  for q in [-1,1]:
   gem('Gold stud',q*80,42,39,12,13,15,gold,'head')
   tab('Braid bead',q*102,-44,134,15,23,19,trim,.18*q,'head')
  for y,z in [(57,122),(9,148),(-48,165),(-104,172)]:
   gem('Pearl snap',0,y,z,18,18,10,gold)
  for j in range(4):tab('Bow rosin',100+j*9,-73,178,9,25,11,trim)
 elif i==3:
  tab('Head strap',0,143,20,179,26,138,dark,0,'head')
  tab('Forehead brace',0,141,98,76,40,27,dark,0,'head')
  for scale,z,col in [(55,118,leather),(42,126,silver),(34,132,0x9bfbff)]:gem('Pit lamp',0,142,z,scale,scale,14,col,'head')
  for q in [-1,1]:
   tab('Reflective harness',q*142,-57,153,46,316,22,trim,-q*.156)
   tab('Webbing',q*142,-36,165,78,12,15,leather)
   gem('Pin',q*143,-36,173,8,8,5,gold)
 elif i==4:
  tab('Ward pass',99,-79,170,76,98,12,trim,-.12)
  tab('Ward stripe',96,-55,178,65,15,5,coat,-.12)
  for j in range(4):tab('Staff code',101,-72-j*9,177,50 if j<3 else 24,3,3,dark,-.12)
  for q in [-1,1]:gem('Pearl stud',q*82,43,43,17,17,14,trim,'head')
 elif i==5:
  tab('Insulated tester',113,-87,179,72,125,34,dark)
  tab('Meter glass',113,-51,198,60,44,9,trim)
  tab('Needle',104,-54,207,3,34,6,amber,-.47)
  for x in [96,130]:gem('Plug',x,-112,197,18,18,21,0xc44832 if x<110 else silver)
 elif i==6:
  tab('Labor union',-101,-31,153,64,65,10,trim,.1)
  for j in range(3):tab('Seniority',-101,-17-13*j,161,34+6*j,6,6,gold,.1)
  for q in [-1,1]:
   gem('Earring',84*q,39,51,9,28,10,gold,'head')
   gem('Earring stone',84*q,21,51,16,18,15,0x28575d,'head')
 elif i==7:
  for q in [-1,1]:
   for n,z in enumerate([118,152,169,179]):
    gem('Chef button',q*57,60-55*n,z,19,19,10,leather)
  tab('Pencil',112,-43,170,7,84,7,trim,-.07)
  tab('Pocket',124,-103,176,65,94,11,coat)
 elif i==8:
  # Luminous warm brooch in a radial petal setting.
  for a in range(7):
   phi=a*pi*2/7
   gem('Saffron petal',98+17*sin(phi),-26+17*cos(phi),168,21,21,14,0xdaa442 if a%2 else 0xf09463)
  gem('Pistil',98,-26,181,19,19,16,0x713628)
  for q in [-1,1]:gem('Gold stud',q*79,45,45,13,13,9,gold,'head')
 elif i==9:
  plate(-111,-19,gold)
  for q in [-1,1]:
   tab('Livery strap',q*201,78,51,115,23,185,trim,q*.074)
   for j in [-1,1]:tab('Livery braid',q*(199+21*j),80,146,11,25,19,gold,q*.074)
 elif i==10:
  tab('Ceramic closure',0,94,123,114,43,19,trim,-.05)
  tab('Throat seal',0,94,135,88,28,9,dark,-.05)
  for x in (-31,27):tab('Filter',x,94,141,8,19,7,silver)
  plate(-115,-16,0xdf744f)
 else:
  for q in [-1,1]:
   tab('Flotation pad',q*131,-46,141,71,277,54,trim,-.16*q)
   tab('Tether',q*131,-52,173,74,26,15,dark)
   tab('Tether cinch',q*103,-52,180,28,35,10,silver)
  for j in range(3):tab('Air service',128,-95-j*18,177,41,9,5,0xffdf93,.06)
 # Keep the front of the badge near its wearer through the chest joint.
 # A short backing block at the shoulder seam secures the wide straps.
 for part in parts:
  bone,tag,kind,x,y,z,w,h,d,*_=part
  if bone=='chest':
   if i in [1,3,11] and abs(x)>80:
    part[5]=z-12
    if h>200:
     part[5]-=18;part[8]+=41
   if i==0 and tag=='Hem':
    part[4]-=13;part[5]-=18;part[7]-=35;part[8]+=28
   if i in [2,4,6,7,8] and abs(x)>76:part[5]-=12
   if i==5 or i==9 and abs(x)<154:part[4]+=14;part[5]+=8
   if i==10 and y>75:part[4]+=20
  elif tag in ['Earring','Earring stone','Pearl stud','Gold stud']:
   part[3]=.88*x;part[5]=26
 return parts

(root/'cast25.json').write_text(json.dumps([make(i) for i in range(12)],separators=(',',':')))
