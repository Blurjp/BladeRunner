"""Bake the twelve night crew using the resident solver and offline 468-point portraits."""
from pathlib import Path
import json,random,base64,numpy as np
import bakeIdentity19 as bake
from math import sin,cos,pi
root=Path(__file__).resolve().parent
roster=json.loads((root/'people24.json').read_text())
points=json.loads((root/'cast24_landmarks.json').read_text())
rows=[
(4,.998,1.02,3,1,2,-1,0,'793e27','333337',0x21354a,0xad3422,.973,1.018),
(0,.973,.98,1,-2,2,2,1,'935a38','181010',0x24528c,0xec660f,1.02,.99),
(4,1.04,1.02,-1,2,2,-2,1,'b6724f','53271c',0x88242b,0xd99c4d,1,.95),
(3,.983,1.032,-1,3,2,2,0,'ce8f67','bcaa96',0x244968,0x529bb2,1.001,1.03),
(4,1.02,.961,3,1,-1,0,1,'734333','231919',0x17676d,0x78e5c8,.969,1.032),
(0,.992,1.019,0,-1,1,1,0,'96543a','271c17',0xe0cbb7,0xfe7831,1.038,.96),
(4,.95,1,-2,4,2,-1,-1,'bd8561','150e10',0x303245,0xfbbf23,.938,.93),
(3,.99,1.05,1,1,-2,3,0,'c07657','9a573a',0xa26117,0xe69422,1.06,1.076),
(4,1.036,1.028,-4,3,2,2,1,'d5a27b','753922',0x69274e,0xffd492,.994,.987),
(3,1.005,1,2,3,-1,-2,-1,'683621','201617',0x1a1727,0x985a9b,1.04,1.056),
(4,.996,.97,-2,3,2,1,-2,'a16040','1e1514',0xe9e5cf,0x456175,.977,.955),
(0,1.04,1.015,5,1,1,1,0,'ac704a','302223',0x192634,0xff6c1c,1.055,1.104)]
bake.rows.extend([row[:10] for row in rows]);bake.cast.extend(roster)
for i in range(12):bake.ref[str(i+24)]=points[str(i)]
def make(i):
 row=rows[i];p=bake.make(24+i);p['name']=roster[i]['name'];p['role']=roster[i]['role']
 p['coat'],p['trim'],p['height'],p['width']=row[-4:]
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
 p['records']=base64.b64encode(packed.tobytes()).decode()
 a,b=xy[[61,291]];cx=(a[0]+b[0])/2;rx=(b[0]-a[0])/2
 curve=xy[[78,191,80,81,82,13,312,311,310,415,308]]
 lip=np.polyfit((curve[:,0]-cx)/rx,curve[:,1],2)
 p['mouth']=[round(v,4) for v in [cx,rx,*lip,{4:98,0:135,3:99}[row[0]]]]
 lines=[];rng=random.Random(19023+i)
 def add(a):lines.append([[round(x,1),round(y,1),round(z,1),max(.15,round(w,2))] for x,y,z,w in a])
 # Independent hair guide splines, local to the head joint in millimetres.
 # Use separate braided strands, curls, temple layers and partings.
 style=[0,1,2,3,0,4,5,3,2,3,5,4][i]
 if i!=9:i=style
 if i==0:
  for side in [-1,1]:
   for k in range(20):
    az=(k+.5)/20*2.58-1.19
    length=rng.uniform(283,366)+(15 if side<0 else 0);j=rng.uniform(0,9)
    for section in range(3):
     line=[]
     for n in range(43):
      t=n/42;q=min(1,t*2.24)
      phi=q*1.56;taper=1-.85*t**10
      curl=35*t+section*2*pi/3
      x=side*(8+sin(phi)*(86+j-9*abs(sin(az)))+6*sin(7*t+j)+2.9*cos(curl))
      y=110+(119+3*sin(k))*cos(phi)*cos(.89*az)-max(t-.446,0)*length+2.6*sin(curl)
      z=18+105*sin(az)+19*t+3*cos(t*8)+2.9*sin(curl)
      if az>.63:z+=6+32*t*t
      line.append((x,y,z,taper*3.35))
     add(line)
 elif i==1:
  # Tight curls over the swept crown, with a short lock over the brow.
  for k in range(213):
   phi=rng.uniform(-1.58,1.58);psi=rng.uniform(-1.1,1.09)
   phase=rng.uniform(0,2*pi);r=rng.uniform(4,9)
   line=[]
   for j in range(24):
    t=j/23;u=phi+.35*t-.175;v=psi-.18*t;spin=18*t+phase
    x=(95-7*abs(sin(u))**5)*sin(u)+r*cos(spin)
    y=130+133*cos(u)*cos(v)+r*sin(spin)
    z=39+108*sin(v)+r*sin(spin-.74)
    if abs(x)>78:z-=35*max(0,sin(v))
    line.append((x,y,z,4.2*(1-.83*t**6)))
   add(line)
 elif i in (2,5):
  # Bias part vs long blunt fringe. Side tips turn in under the jaw.
  for side in [-1,1]:
   for k in range(102):
    a=-1.3+2.56*k/101;phase=rng.uniform(0,2*pi);part=26 if i==2 else 3
    j=rng.uniform(-5,5);line=[]
    for n in range(31):
     t=n/30;theta=t*2.14
     x=side*(sin(theta)*(91+j)+6*sin(t*pi))+part*(1-t)
     y=107+(121+j)*cos(theta)*cos(.85*a)-66*t**3
     z=13+106*sin(a)+j+8*cos(phase+t*6)
     if i==2:
      x+=14*sin(t*6+phase)*t*t-16*t
      y-=19*t*t+7*sin(a)*t
      if side<0:z+=7+7*t*t
     else:
      x-=side*(9*t**4+6*sin(t*4.8)**2)
      y-=16*t*t-7*cos(a)
     z-=max(0,sin(a))**6*12
     line.append((x,y,z,4.61*(1-.935*t**8)))
    add(line)
  if i==5:
   for k in range(96):
    u=k/95*2-1;line=[];j=rng.random()*7
    for n in range(20):
     t=n/19
     x=u*(26+52*t)+10*sin(3*t+.33)+4*sin(k)
     y=227-126*t*t-j-24*u**4
     z=38+104*sin(t*1.48)-39*u*u+3*sin(k*.68)
     line.append((x,y,z,3.17*(1-.9*t**6)))
    add(line)
  else:
   for k in range(46):
    u=k/45;j=rng.random()*5;line=[]
    for n in range(22):
     t=n/21
     x=24-116*(1-(1-t)**1.39)-j+13*u
     y=209-122*t**2-6*u+j
     z=48+83*sin(t*2.27)+10*u+j
     line.append((x,y,z,4*(1-.85*t**6)))
    add(line)
 elif i==3:
  for k in range(146):
   u=k/145*2-1;j=rng.uniform(-3,3)
   line=[]
   for n in range(23):
    t=n/22;phi=1.04-t*2.77
    x=87*sin(u*1.48)+j+15*sin(2*t*pi)*cos(u*1.48)
    y=100+121*cos(u*1.48)*cos(phi)+j+10*sin(t*pi)-7*cos(7*u)*(1-t)**4
    z=3+124*cos(u*1.48)*sin(phi)+j-16*(1-t)**21
    line.append((x,y,z,3.5*(1-.8*t**5)*min(1,.22+t*12)))
   add(line)
  # Silver whiskers frame the cheeks and leave both lips clear.
  for side in [-1,1]:
   for k in range(132 if row[10]==0xa26117 else 0):
    u=k/131;r=rng.uniform(-5,5);line=[]
    for n in range(13):
     t=n/12;sy=10+u**2*52+r
     x=side*(u*73-8*t*u+r*.62+1.1*sin(14*t+k))
     y=sy-((57+26*u)+r)*t+6*u
     z=109-69*u**3-14*t*t+7*sin(t*pi)+r
     line.append((x,y,z,3.07*(1-.92*t**4)*min(1,.23+t*5)))
    add(line)
 elif i==4:
  # Narrow crest with a rolled front wave and closely cropped temples.
  for k in range(126):
   u=k/125*2-1;r=rng.uniform(-6,6);line=[]
   for n in range(25):
    t=n/24;phi=1.01-2.5*t
    x=83*u+9*sin(t*7-.8)-14*(1-t)**3
    y=128+(135-47*u*u)*cos(phi)+6*sin(17*u+7*t)+r
    z=38+(122-30*u*u)*sin(phi)+8*cos(15*u+6*t)
    line.append((x,y,z,5.26*(1-.78*t**5)))
   add(line)
 # Sweep short layers from the hairline to the temples. Tuck ends into
 # the longer sections so movement cannot open up holes along the part.
 if i in (0,2,5):
  for side in (-1,1):
   for k in range(13):
    u=k/12;line=[];part=23 if i==2 else 1
    j=rng.uniform(-3,3)
    for n in range(24):
     t=n/23;phi=t*1.77
     x=side*(78+9*u+j)*sin(phi)+part*(1-t)
     y=93+(48+42*u)*cos(phi)-39*t*t+j
     z=125-64*t*t-32*u*u+j
     line.append((x,y,z,5.1*(1-.88*t**7)))
    add(line)
 p['hairGuides']=lines
 return p
(root/'cast24.json').write_text(json.dumps([make(i) for i in range(12)],separators=(',',':')))
