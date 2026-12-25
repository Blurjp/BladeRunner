import math,json,numpy as np
from math import sin,cos,pi,sqrt
from scipy.interpolate import PchipInterpolator as curve
tau=2*pi
M={'paint':('235180',.79,.235),'wine':('621d31',.7,.21),'rubber':('15181d',.04,.78),'seal':('080d16',.35,.35),'bronze':('b59464',.86,.28),'steel':('83959e',.78,.3),'bright':('cad6df',.85,.19),'graphite':('303845',.69,.29),'glass':('0c1f30',.62,.114),'amber':('ff8a21',.2,.22,4),'red':('ff301b',.32,.25,3),'lamp':('fff1ce',.2,.2,4),'cyan':('53eaff',.2,.2,2),'ivory':('e1e1d5',.32,.3),'teal':('05736f',.43,.31),'orange':('d4481c',.31,.33),'blue':('263f64',.42,.29),'cloth':('25445b',0,.9),'deck':('303943',.12,.56)}
def init():
 global geo,part
 geo={};part='Frame'
def save(name):
 obj={k:[np.round(np.array(v),5).tolist(),f] for k,(v,f) in geo.items()}
 json.dump([M,obj],open(name+'.json','w'))
def mesh(c,v,f):
 V,F=geo.setdefault(part+'|'+c,([],[]));i=len(V);V.extend(v);F.extend([[i+j for j in a] for a in f])
def grid(c,a,rev=False,loop=False):
 n,m=len(a),len(a[0]);f=[]
 for i in range(n-1):
  for j in range(m if loop else m-1):
   u=i*m+j;z=i*m+(j+1)%m;face=[u,u+m,z+m,z];f.append(face[::-1] if rev else face)
 mesh(c,[x for row in a for x in row],f)
def box(c,x,y,z,l,h,w,rot=0):
 v=[(x+i*l*cos(rot)/2-j*h*sin(rot)/2,y+j*h*cos(rot)/2+i*l*sin(rot)/2,z+k*w/2) for k in [-1,1] for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]]
 mesh(c,v,[[3,2,1,0],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]])
def lathe(c,x,y,z,profile,n=40,axis=2):
 def pt(r,u,t):
  a,b=r*cos(t),r*sin(t);return [(x+u,y+a,z+b),(x+b,y+u,z+a),(x+a,y+b,z+u)][axis]
 grid(c,[[pt(r,u,i*tau/n) for i in range(n)] for r,u in profile],True,True)
def cyl(c,x,y,z,r,d,axis=2,n=24):
 lathe(c,x,y,z,[(.0001,-d/2),(r,-d/2),(r,d/2),(.0001,d/2)],n,axis)
def pipe(c,points,r=.01,n=6):
 a=np.array(points);rows=[];v=None
 for j,o in enumerate(a):
  d=a[min(j+1,len(a)-1)]-a[max(0,j-1)];d=d/np.linalg.norm(d)
  if v is None:v=np.eye(3)[np.argmin(abs(d))]
  u=np.cross(d,v);u/=np.linalg.norm(u);v=np.cross(u,d)
  rows.append([o+r*(v*cos(t*tau/n)+u*sin(t*tau/n)) for t in range(n)])
 grid(c,rows,True,True)
def loft(c,profile,z=0,e=.65,n=32):
 f=lambda u:math.copysign(abs(u)**e,u)
 grid(c,[[(x,y+h*f(cos(t*tau/n)),z+w*f(sin(t*tau/n))) for t in range(n)] for x,y,w,h in profile],True,True)
def wing(c,profile,s):
 grid(c,[[(x+w*cos(t*tau/16),y+h*sin(t*tau/16),s*z) for t in range(16)]for z,x,y,w,h in profile],s>0,True)
def car(long):
 global part
 init();C='wine' if long else 'paint';trim='bronze' if long else 'bright';a=2.195 if long else 1.475;L=a+.962;H=1.51 if long else 1.315
 # Continuous body section and wheel-arch returns
 xs=[-L,-L+.22,-a,-a+.56,0,a-.54,a,L-.27,L]
 width=curve(xs,[.839,.951,1.026,.981,.937,.977,1.015,.951,.828])
 belt=curve(xs,[.88,.937,.978,.899,.882,.875,.901,.723,.603] if not long else [1,1.048,1.06,1,.997,1,1,.93,.84])
 def arch(x):
  d=abs(abs(x)-a)
  return .207 if d>.463 else .393+sqrt(max(0,.455**2-d*d))
 def edge(x):return float(width(x))
 def top(x):return float(belt(x))
 sample=sorted(set(list(np.linspace(-L,L,85))+[q*a+d for q in [-1,1] for d in [-.468,-.46,.46,.468]]+[q*a+.455*sin(t*pi/50) for t in range(-25,26) for q in [-1,1]]))
 for s in [-1,1]:
  skin=[];lip=[];hood=[]
  for x in sample:
   w=edge(x);h=top(x);b=arch(x);delta=h-b
   skin.append([(x,b+delta*u,s*(w-v*min(1,delta/.5))) for u,v in [(0,.038),(.06,.012),(.22,.002),(.5,.017),(.68,.004),(.79,-.004),(.91,.002),(1,.037)]])
   hood.append([(x,h+v,s*w*u) for u,v in [(0,.025),(.34,.018),(.64,.017),(.69,.029),(.735,.036),(.835,.038),(.913,.027),(1-.037/w,0)]])
   lip.append([(x,b,s*(w-.038)),(x,b-.004,s*(w-.113)),(x,b-.022,s*(w-.198))])
  grid(C,skin,s<0);grid(C,hood,s>0);grid('seal',lip,s<0)
  for X in [-a,a]:
   pos=[(X+.456*cos(t),.394+.456*sin(t),s*(edge(X+.456*cos(t))-.016)) for t in np.linspace(0,pi,48)]
   pipe(C,[(X+.456,.215,s*(edge(X+.456)-.016))]+pos+[(X-.456,.215,s*(edge(X-.456)-.016))],.021)
   pipe('seal',[(X+.437*cos(t),.39+.437*sin(t),s*(edge(X+.437*cos(t))-.06))for t in np.linspace(0,pi,32)],.037)
  # Belt trim, sills, flush handles, door reveals
  box('graphite',0,.203,.935*s,2*a-.935,.099,.086);box(trim,0,.244,.977*s,2*a-.948,.018,.016)
  pipe(trim if long else 'graphite',[(x,top(x)-.056,s*(edge(x)-.002)) for x in sample],.009)
  for X in ([-1.55,-.29,1.25] if long else [-.866,.779]):
   pipe('seal',[(X+.067*u,top(X)*u+.263*(1-u),s*(edge(X+.067*u)-.009)) for u in np.linspace(0,1,19)],.009)
  for X in ([-1.28,-.04] if long else [-.64]):
   box('seal',X,top(X)-.125,s*(edge(X)+.005),.239,.063,.028);box(trim,X,top(X)-.12,s*(edge(X)+.022),.19,.022,.012)
  for j in range(5):box('graphite',-a-.68+j*.057,top(-a-.6)-.163,s*(edge(-a-.68+j*.057)+.001),.029,.126,.019,-.31)
  pipe('graphite',[(a*.423,.918+.106*long,s*.83),(a*.443,1.007+.11*long,s*1.067)],.025)
  loft(C,[(a*.44-.109,1.036+.109*long,.08,.047),(a*.44,1.036+.109*long,.136,.065),(a*.44+.11,1.036+.109*long,.012,.01)],s*1.061)
  box('glass',a*.44-.112,1.036+.109*long,1.061*s,.01,.08,.156)
 # greenhouse with curved windshield and inset glass
 back=-a-.46;front=a-.278
 roof=curve([back,-a+.04,-a+.63,-.25,a-.988,front-.27,front],[top(back)+.02,H-.21,H-.035,H,H-.037,top(front)+.164,top(front)+.019])
 def cab(x,u,s):
  h=max(top(x)+.022,float(roof(x)));y=top(x)+.015
  return (x,y+(h-y)*(1-u**6),s*(.856-.121*(h-y)/.46)*u)
 lines=np.linspace(back,front,68)
 for s in [-1,1]:
  for j,(lo,hi) in enumerate([(0,.785),(.785,.886),(.886,1)]):
   grid('glass' if j==0 else C,[ [cab(x,u,s)for u in np.linspace(lo,hi,12)]for x in lines],s>0)
  x0=-a+.59;x1=a-.981
  # broad inset top skin above glass, roof drip channels
  grid(C,[[(X,Y+.009,Z) for X,Y,Z in [cab(x,u,s)for u in np.linspace(0,.825,11)]] for x in np.linspace(x0,x1,20)],s>0)
  def side(x,u):
   X,Y,Z=cab(x,.89+.104*u,s);return X,Y+.009,Z+s*.012
  def border(u):return -a+.29+.348*(1-u),a-.49-.513*(1-u)
  grid('glass',[[side(border(u)[0]*(1-f)+border(u)[1]*f,u) for u in np.linspace(0,1,10)]for f in np.linspace(0,1,45)],s>0)
  for u in [0,1]:pipe(trim if long else 'seal',[side(x,u) for x in np.linspace(*border(u),44)],.014)
  for j in [0,1]:pipe(trim,[side(border(u)[j],u)for u in np.linspace(0,1,14)],.015)
  for X in ([-1.18,-.28,.67] if long else [-.73]):
   pipe('graphite',[side(X-.076*u,u)for u in np.linspace(0,1,9)],.036)
  for X in [x0,x1]:pipe(C,[cab(X,u,s) for u in np.linspace(0,.885,13)],.019)
  pipe('seal',[(x,top(x)+.036,.687*s)for x in np.linspace(front,L-.077,29)],.007)
 for s in [-1,1]:
  X=L*s;h=top(X);w=edge(X)
  if s>0:
   def nose(u,y,f=0):return (X+.092*(1-u*u)-.218*max(0,(h-y-.093))-.032*u**6+f,y,w*u)
   grid(C,[[(X-.018,h+.023,w*u),nose(u,h+.017,.002)]for u in np.linspace(-1,1,37)])
   for c,y0,y1,f in [(C,.22,h+.016,0),('seal',h-.125,h-.026,.011),('graphite',.163,.226,.016),(C,.218,.291,.012)]:
    grid(c,[[nose(u,y,f) for u in np.linspace(-1,1,37)] for y in np.linspace(y0,y1,6)])
   for side in [-1,1]:
    pipe('lamp' if long else 'amber',[nose(side*u,h-.064,.026)for u in np.linspace(.26,.978,19)],.016)
    pipe('amber',[nose(side*.974,h-.064,.021),(X-.14,h+.017,side*.899)],.014)
    for u in [.341,.452,.56,.681,.782,.896]:
     xx,yy,zz=nose(side*u,h-.101,.023);box('lamp',xx,yy,zz,.021,.012,.052,.0)
   for lo,hi in [(-.899,-.619),(-.534,.534),(.619,.899)]:
    grid('seal',[[nose(u,y,.021)for u in np.linspace(lo,hi,17)]for y in [.279,h-.149]])
    for j in range(3):pipe('graphite',[nose(u,.313+j*.059,.033)for u in np.linspace(lo,hi,17)],.009)
   pipe('graphite',[nose(u,.194,.049)for u in np.linspace(-1,1,33)],.023)
   for side in [-1,1]:
    grid(C,[[(L-.2,y,side*.797),nose(side,y),nose(side*.943,y)]for y in np.linspace(.214,h,7)])
   pipe(trim,[nose(u,h-.073+.021*(abs(u)*14),.029) for u in [-.07,0,.07]],.011)
   continue
  box(C,X-s*.067,(h+.207)*.5,0,.134,h-.207,w*1.965)
  box('seal',X,.437 if s>0 else .586,0,.017,.206 if s>0 else .257,w*1.94)
  for j in range(5):box('graphite',X+s*.017,(.352 if s>0 else .494)+j*.036,0,.029,.014,w*1.86)
  for t in [-1,1]:
   y=h-.061;col=('amber' if not long else 'lamp') if s>0 else 'red'
   pipe(col,[(X+s*.018,y,t*.209),(X+s*.018,y,t*.795),(X-s*.131,y+.041,t*.926)],.021)
   if s<0:
    for j in range(8):box('red',X-.022,.596,t*(.421+.044*j),.03,.081,.019,.0)
    cyl('steel',X,.286,t*.637,.071,.16,0);cyl('seal',X-.083,.286,t*.637,.056,.008,0)
   if s>0:
    for j in range(4):box('lamp',X+.025,y-.063,t*(.59+j*.051),.016,.018,.034)
  box('graphite',X,.218,0,.156,.071,1.73);box(trim,X+s*.08,.247,0,.017,.012,1.63)
  if s<0:box('graphite',X-.033,.565,0,.051,.152,.463)
 box('seal',0,.243,0,2*a+.77,.144,1.53)
 for X in [-a,a]:
  for s in [-1,1]:
   part='Wheel'+('F' if X>0 else 'R')+('L' if s>0 else 'R')
   Z=s*.916;y=.389
   lathe('rubber',X,y,Z,[(.265,-.132),(.348,-.132),(.382,-.108),(.389,-.083),(.389,.083),(.382,.108),(.348,.132),(.265,.132),(.265,-.132)],64)
   for j in range(54):
    t=tau*j/54
    box('seal',X+.389*cos(t),y+.389*sin(t),Z,.004,.015,.204,t)
   for r in [.289,.336,.353]:lathe('seal',X,y,Z+s*.132,[(r-.003,-.001),(r,.003),(r+.003,-.001)],56)
   lathe('bright',X,y,Z,[(.268,-.125),(.279,-.129),(.279,.129),(.268,.135),(.254,.131),(.246,.094),(.247,-.123)],56)
   cyl('seal',X,y,Z,.256,.115,2,44);cyl('steel',X,y,Z+.074*s,.21,.026,2,44)
   for j in range(24):
    t=tau*j/24;cyl('seal',X+.178*cos(t),y+.178*sin(t),Z+s*.089,.007,.006,2,6)
   for j in range(10 if long else 7):
    t=tau*j/(10 if long else 7)
    for offset in [-.076,.076]:
     u=t+offset;box(trim if long else 'graphite',X+.152*cos(u),y+.152*sin(u),Z+s*.115,.211,.036,.036,u+offset*2)
   cyl('graphite',X,y,Z+s*.117,.099,.049);cyl(trim,X,y,Z+s*.142,.047,.015)
   for j in range(5):
    t=tau*j/5;cyl('bright',X+.073*cos(t),y+.073*sin(t),Z+s*.144,.011,.017,2,6)
 part='Frame'
 # Rear diffuser, quarter glass trim, dual exhaust fin sections and roof aerial
 for side in [-1,1]:
  for j in range(5):
   box('seal',-L+.034,.169,side*(.207+j*.087),.484,.098,.023,-.13)
  for x in [-a,a]:
   box('orange',x+.114,.394,side*.996,.119,.255,.068,.17)
  for j in range(3):
   pipe('graphite',[(-L+.06,.85+j*.022,side*.721),(-L+.241,.924+j*.023,side*.698)],.011)
  box('red',-L-.049,.761,side*.469,.041,.035,.681)
  for j in range(9):
   box('steel',-L-.038,.428,side*(.299+j*.044),.021,.076,.012,.19)
  box('seal',.56,.262,side*.918,.37,.091,.048)
  pipe('graphite',[(a*.44-.06,1.037+.109*long,side*1.164),(a*.44+.063,1.037+.109*long,side*1.123)],.013)
 box('seal',-.642,H+.026,0,.197,.062,.073,.165)
 box('steel',-L-.069,.564,0,.031,.115,.408)
 for j in range(7):box('seal',-L-.089,.564,-.136+.046*j,.023,.07,.021)
 save('Vesper' if long else 'Kestrel')
car(False);car(True)
def transit(i):
 global part
 init();C=['teal','orange','blue'][i];accent=['amber','cyan','lamp'][i];name=['Undertow','Solstice','Albatross'][i]
 part='Shell'
 if i:
  profile=[(-15,2.99,.014,.021),(-13,2.02,.687,.674),(-11,1.59,1.39,1.387),(-9,1.19,1.86,1.895),(8.69,1.19,1.86,1.895),(9.97,1.06,1.73,1.623),(10.76,.947,1.44,1.334),(11.78,.777,.974,.776),(12.496,.733,.444,.372),(12.72,.751,.015,.013)]
  loft('ivory',profile,0,.95,48)
  loft('glass',[(9.65,1.654,1.504,.431),(10.52,1.699,1.325,.533),(11.83,1.222,.756,.205)],0,.88)
  for s in [-1,1]:
   for a in [.38,.86]:
    pipe('ivory',[(10.06,2.244,a*s),(11.65,1.404,a*s*.701)],.055)
   wing(C if i==1 else 'ivory',[(1.05,-2.11,1,6 if i==1 else 3.6,.44),(3.83,-3.96,.984,4.6 if i==1 else 2.52,.299),(8.72 if i==1 else 12,-6.72,1.684,1.23 if i==1 else .89,.11)],s)
   wing('graphite',[(1.06,-2.11,.934,6.1 if i==1 else 3.71,.227),(3.83,-3.96,.982,4.696 if i==1 else 2.65,.213),(8.74 if i==1 else 12.02,-6.72,1.662,1.294 if i==1 else .952,.094)],s)
   wing('red' if s==1 else 'cyan',[(8.72 if i==1 else 12,-6.72,1.684,1.23 if i==1 else .89,.11),(8.8 if i==1 else 12.08,-6.72,1.734,1.02 if i==1 else .82,.093)],s)
   if i==2:
    Z=s*4.48
    wing(C,[(.52,-12.58,2.497,2,.21),(4.97,-14.369,2.963,.696,.062)],s)
    loft(C,[(-5.72,.025,.47,.47),(-4.7,.025,.673,.673),(-3,.025,.96,.96),(-1.979,.025,.869,.869)],Z,1)
    for x,r,c in [(-1.971,.872,'steel'),(-1.889,.756,'seal'),(-1.842,.236,'steel')]:cyl(c,x,.025,Z,r,.097,0,40)
    for j in range(19):
     t=j*tau/19;pipe('graphite',[(-1.819,.025+.168*cos(t),Z+.168*sin(t)),(-1.859,.025+.71*cos(t+.26),Z+.71*sin(t+.26))],.03)
   else:
    for z in [s*1.08,s*2.31]:
     loft('graphite',[(-13.77,1.14,.77,.77),(-12.47,1.14,.511,.511),(-10.57,1.14,.791,.791),(-6.261,1.14,.681,.681)],z,1)
     for x,r,c in [(-13.79,.761,'steel'),(-13.867,.64,'seal'),(-13.918,.47,'cyan')]:cyl(c,x,1.14,z,r,.089,0,36)
  for col,profile in [(C,[(2,-11.4,3.4,.18),(3.5,-12.37,2.56,.146),(5.67,-14.32,1.062,.076)]),('orange',[(5.67,-14.32,1.064,.077),(6.1,-14.64,.74,.031)])]:
   grid(col,[[(x+w*cos(t*tau/18),y,d*sin(t*tau/18))for t in range(18)]for y,x,w,d in profile],False,True)
  loft('glass',[(9.717,2.143,1.07,.21),(10.421,2.027,1.215,.491),(11.628,1.347,.775,.237)],0,.76)
 else:
  loft('ivory',[(-10,1.26,.012,.01),(-9.944,1.26,1.68,1.44),(-9.58,1.26,1.866,1.61),(9.579,1.26,1.866,1.61),(9.944,1.26,1.68,1.44),(10,1.26,.012,.01)],0,.206)
  for side in [-1,1]:
   box('glass',9.976*side,1.616,0,.093,1.53,3.088);box('graphite',10.054*side,1.616,0,.114,1.53,.091)
   box(C,10.008*side,.542,0,.12,.652,3.27)
   for t in [-1,1]:cyl('lamp' if side>0 else 'red',10.096*side,.554,t*1.239,.166,.103,0)
  for x in [-7.67,-6.12,6.12,7.67]:
   box('graphite',x,-.446,0,1.76,.51,2.25)
   for s in [-1,1]:cyl('steel',x,-.667,s*.955,.472,.206,2,32)
  for j in range(3):box('steel',j*5-5,2.933,0,2.35,.245,1.511)
 for s in [-1,1]:
  box(C,0,.73,1.831*s,17.93,.341 if not i else .172,.079)
  for j in range(17):
   x=j*1.036-8.288;Z=1.853*s
   if not i and j%6 in [1,2]:
    box('graphite',x,1.18,Z,.999,2.349,.123);box('teal',x,1.18,Z+s*.073,.93,2.299,.071)
   if i==2:
    for c,w,h,d in [('steel',.219,.342,.032),('glass',.177,.291,.04)]:
     loop=[(x+w*cos(q*tau/20),1.475+h*sin(q*tau/20),s*(1.862+d)) for q in range(20)]
     mesh(c,loop,[list(range(20))])
    continue
   box('steel',x,1.49,Z+s*.079,.827 if not i else .542,.87,.07)
   box('glass',x,1.49,Z+s*.125,.74 if not i else .463,.792,.045)
   box(accent,x,1.812,Z+s*.155,.622 if not i else .328,.022,.021)
  if i:
   for X in [-7.37,7.38]:
    pipe('steel',[(X-.365,.522,s*1.825),(X-.365,1.969,s*1.777),(X+.365,1.969,s*1.777),(X+.365,.522,s*1.825),(X-.365,.522,s*1.825)],.027)
   pipe('orange',[(-8.84,.641,s*1.858),(-2,.641,s*1.858),(8.76,.641,s*1.858)],.026)
   for j in range(4):
    X=-2.646-j*1.336
    box('steel',X,2.816-j*.017,s*.68,1.212,.071,.81)
   if i==1:
    for j in range(14):box('graphite',-8+j*1.215,2.355,s*1.483,.064,.181,.083)

 if not i:
  for s in [-1,1]:
   box('graphite',0,-.296,s*1.393,17.468,.334,.219)
   box('steel',0,.116,s*1.898,18.445,.114,.133)
   for x in [-7.67,-6.12,6.12,7.67]:
    for r,z,c in [(.367,1.092,'graphite'),(.21,1.178,'bright'),(.106,1.22,'seal')]:cyl(c,x,-.667,s*z,r,.102,2,32)
    for j in range(4):box('steel',x-.551+j*.112,-.527,1.305*s,.054,.287,.163)
   for x in [-4.95,.042,5.043]:
    for j in range(13):box('graphite',x-.931+j*.153,3.079,s*.433,.059,.035,.663)
   for j in range(18):box('steel',-8.5+j,.316,s*1.838,.058,.35,.074)
   box('graphite',10.014*s,-.106,0,.309,.232,2.585)
   box('seal',10.234*s,-.115,0,.241,.25,.562)
   for yy in [.712,2.432]:box('steel',10.036*s,yy,0,.032,.048,2.967)
   for z in [-.851,.851]:
    pipe('seal',[(10.064*s,.911,z-.478),(10.064*s,1.774,z+.173)],.032)
 else:
  for side in [-1,1]:
   for j in range(6):
    x=-7.53+j*2.81
    box('steel',x,2.971,side*.671,2.746,.042,.732)
    for k in range(5):box('graphite',x-.666+k*.268,3.009,side*.693,.057,.042,.568)
   for j in range(4):
    box('steel',-9.271-j*.529,2.28+j*.084,side*1.317,.127,.18,.107)
   for j in range(5):
    z=(2.915+j*(1.012 if i==1 else 1.767))*side
    x=-3.325-j*.691
    box('graphite',x-.27,1.201+.12*j,z,.152,.045,.526)
   box('red' if side>0 else 'cyan',-5.943,1.779,side*(8.727 if i==1 else 12.005),.382,.146,.092)
   if i==2:
    cyl('seal',-5.787,.025,side*4.48,.416,.071,0,36)
    cyl('steel',-5.822,.025,side*4.48,.236,.142,0,32)
    for j in range(3):cyl('steel',-4.278+j*.21,.025,side*4.48,.754+.04*j,.036,0,40)
    box('steel',-3.579,.818,side*4.48,1.754,.586,.19,-.12)
   else:
    for z in [1.08,2.31]:
     for j in range(5):
      cyl('steel',-13.751+.223*j,1.14,side*z,.793-.047*j,.078,0,32)
     for j in range(8):
      a=j*tau/8
      pipe('graphite',[(-13.82,1.14+.762*cos(a),side*z+.762*sin(a)),(-12.34,1.14+.552*cos(a),side*z+.552*sin(a))],.056)
 part='Interior'
 box('deck',0,-.098,0,18.4,.184,3.46);box('blue' if i else 'graphite',0,.009,0,18,.017,1.5)
 for z in [-.74,.74]:box(accent,0,.026,z,17.99,.016,.034)
 box('steel',0,1.285,-1.707,18,2.58,.138);box('graphite',0,1.31,-1.598,18,1.474,.136)
 box('graphite',0,2.626,0,18.08,.137,3.49)
 for z in [-1.31,-.66,.66,1.31]:box(accent if abs(z)<1 else 'steel',0,2.52,z,17.83,.047,.131)
 for j in range(15):
  x=(j-7)*1.192;box('steel',x,1.46,-1.529,1.028,1.15,.124);box('glass',x,1.46,-1.448,.929,1.044,.088)
  if j%3==0:
   box('graphite',x,2.37,0,.074,.261,3.17);box('steel',x,1.34,-1.291,.085,2.36,.093)
  if i==0:
   box('teal',x,.459,-1.099,1.147,.154,.714);box('teal',x,.788,-1.438,1.149,.695,.117)
   if j%2:pipe('bright',[(x,.044,-.826),(x,2.469,-.826)],.029)
   for xx in [x-.327,x+.327]:pipe('amber',[(xx,2.42,-.86),(xx-.095,2.06,-.86),(xx+.095,2.06,-.86),(xx,2.42,-.86)],.018)
  elif i==1:
   box('steel',x,.537,-1.075,1.127,1.018,.8);box('seal',x,.573,-.666,1.006,.825,.045)
   for l in range(3):box('orange' if l else 'cyan',x,.783-.195*l,-.63,.775,.067,.047)
  else:
   box('graphite',x,.286,-1.096,.385,.506,.401);box('cloth',x,.535,-1.095,.809,.231,.732);box('cloth',x-.348,.917,-1.095,.216,1.027,.748,.115);box('ivory',x-.415,1.324,-1.095,.236,.257,.655,.115)
   for z in [-.81,-1.38]:box('steel',x,.703,z,.634,.069,.064)
  if j%2:box('graphite',x,.012,1.228,.021,.013,.763)
 for s in [-1,1]:
  box('graphite',s*9.04,1.241,0,.15,2.47,3.4);box('steel',s*8.939,1.137,0,.092,2.254,1.703)
  box(C,s*8.878,1.387,0,.046,.718,1.373)
  box('lamp',s*8.847,2.117,0,.027,.048,1.493)
 for x in [-7,0,7]:
  box('seal',x,1.515,-1.076,1.106,.927,.241);box(accent,x,1.872,-.932,.901,.052,.028)
  for j in range(5):box('lamp',x-.368+j*.183,1.472,-.931,.093,.082+.146*(j%3),.032)
 part='NearWall'
 box('steel',0,1.249,1.699,18,2.486,.11)
 save(name)
for i in range(3):transit(i)
