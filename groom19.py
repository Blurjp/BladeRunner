"""Make sparse guide bundles shared by Blender and WebGL, in millimetres."""
import random,math,json
from pathlib import Path
grooms={}
for j in [5,10,12,18,20,22]:
 rng=random.Random(1234+j)
 lines=[]
 for side in [-1,1]:
  for i in range(56):
   q=i/55
   a=rng.random()*6.28
   k=rng.uniform(.9,1.09)
   line=[]
   for b in range(25):
    t=b/24
    s=math.sin(t*math.pi)
    radius=k*(1-.95*t**5)
    if j in (12,20,22):
     wave=math.sin(t*23+a)*(2 if j==22 else 5)
     x=side*(65+28*t+16*s+12*math.cos(a)+wave)
     y=172-((239 if j==22 else 291 if j==12 else 321)+23*math.sin(a))*t
     z=(59-121*q)+10*math.cos(a+t*29)+22*t
     if j==20:
      x*=1+.32*s
      x+=-19*s
      y+=12*s+35*t
      z+=15*s
     if j==22:
      y+=45*t
      x-=side*t*14
      z-=10
     if j==12:x-=side*5
     r=radius*(6 if j==22 else 9)
    elif j==5:
     x=side*(q*54+4*math.sin(t*9+a))
     y=2-((1-q)*67+91)*t+q*q*33
     z=109-47*q*q-47*t*t+7*math.sin(a)+4*math.sin(t*18+a)
     r=radius*4.5
    else:
     x=side*(11+11*math.cos(a+t*(12 if j==18 else 1))+5*q)+s*34
     y=120-314*t+q*23
     z=-52-67*t+7*math.sin(t*(12 if j==18 else 2)+a)+13*math.sin(q*6.28)
     r=radius*4.8
     if j==18:
      x+=83*math.sin(t*2.29)
      z+=192*t
      r*=1.15
    line.append([round(x),round(y),round(z),round(r,1)])
   lines.append(line)
 grooms[j]=lines
def add(j,points):
 grooms.setdefault(j,[]).append([[round(x),round(y),round(z),round(r,1)] for x,y,z,r in points])
sin,cos,pi=math.sin,math.cos,math.pi
for j in [0,4,8,10,12,16,18,20,22]:
 rng=random.Random(800+j)
 # A bank of separate guide curves traced from temple or fringe over the skull.
 # Local up is +Y, and +Z is forward, as on the source glTFs.
 for i in range(104):
  u=(i+.5)/104*2-1
  phase=rng.uniform(0,2*pi)
  pts=[]
  for n in range(21):
   t=n/20
   p=pi*.48*u
   turn=1.26-2.64*t
   lx=sin(p)
   q=cos(p)
   h=104+119*q*cos(turn)
   depth=18+111*q*sin(turn)
   x=87*lx
   r=4.8
   # Each crown has a different parting, direction and curvature.
   if j in (0,4):
    phase2=phase+t*34
    x=x*(1-.45*t)+3.2*sin(phase2)
    h+=3*cos(phase2)+(5 if j==4 else -3)
    depth+=6*(1-t)
    r=4
   if j==8:
    h+=11*sin(t*pi)**2+5*t+4*sin(phase+t*5)
    x+=12*sin(t*pi)
    depth-=9*sin(t*pi)
    r=5.7
   if j==16:
    h-=8
    x+=3*sin(phase+54*t)
    h+=4*cos(phase+54*t)
   if j==18:
    x+=27*sin(t*pi*.59)
   if j in (10,22,20,12):
    # Part on top then comb one half down toward each ear.
    sign=1 if i%2==0 else -1
    part={10:1,22:24,20:-28,12:12}[j]
    theta=.012+t*1.94
    u2=(i//2+.5)/52
    phi=(u2-.5)*2.35
    x=sign*(92*sin(theta)+9*sin(t*pi))+part*(1-t)
    h=103+116*cos(theta)*cos(phi)+3*sin(t*6+phase)
    depth=16+101*sin(phi)+6*sin(phase+t*9)
    r=4
    if j==22:
     h-=5*t
     x-=sign*5*sin(t*pi)
    if j in (20,12):
     amp=8 if j==20 else 4.7
     x+=amp*sin(phase+t*18)+sign*(20 if j==20 else 4)*sin(t*pi)
     depth+=amp*cos(phase+15*t)
     h+=amp*cos(phase+15*t)+(28 if j==20 else 10)
     r+=amp*.33
   if j in (0,4,8,16,18):
    depth+=3*sin(phase+4*t)-16*(1-t)**7
    h+=3*cos(phase+8*t)-4*(1-t)**4
    x*=.95+.04*sin(phase+t)
    if j==18:x-=6
   if j in (10,22,12,20):
    h-=(16 if j!=20 else 6)*(1-t)**3
    depth-=19*max(0,sin(phi))**6
    x+=sign*4*sin(phase+t*7)
    if j==20:h-=13
   r*=.13+.87*sin(pi*t)**.45
   pts.append((x,h,depth,r))
  add(j,pts)
 # Braided crown in silver, set on a diagonal.
 if j==4:
  for i in range(20):
   a=i*.314159
   pts=[]
   for n in range(36):
    t=n/35*pi*2
    radius=70+6*cos(a+14*t)
    pts.append((radius*cos(t),167-12*sin(t+.43)+6*sin(a+t*14),12+radius*sin(t),4))
   add(j,pts)
 # Coiled updo. The individual loops follow a tilted torus.
 if j==0:
  for i in range(44):
   a=i*2.39996
   pts=[]
   for n in range(28):
    t=n/27*pi*2
    r=28+14*cos(a+t*5)
    pts.append((-18+r*cos(t),215+13*sin(a+t*5)+7*cos(t),-11+r*sin(t),4.7))
   add(j,pts)
 # A soft, asymmetrical mass of loose curls, with the longer half toward camera left.
 if j==20:
  for i in range(86):
   a=rng.uniform(0,6.28)
   d=rng.uniform(15,109)
   pts=[]
   for n in range(24):
    t=n/23
    ang=a+19*t
    pts.append((-24+cos(a)*d-16*t+9*sin(ang),229-117*t+9*cos(ang),25+sin(a)*d+6*sin(ang),6.8*(1-.74*t**4)))
   add(j,pts)
Path(__file__).with_name('groom19.json').write_text(json.dumps(grooms,separators=(',',':')))
