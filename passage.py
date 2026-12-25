# Reuse the parametric vehicle primitives and generate the three enclosed cabin modules.
exec(open('coach.py').read().split('def car(')[0])
for i,name in enumerate(['Line09','OrbitalDeck','JetDeck']):
 init();part='Passage';accent=['amber','cyan','lamp'][i];C=['teal','orange','blue'][i]
 M['suede']=('74393a',.03,.8);M['foam']=('a79073',.16,.52);M['midnight']=('192334',.21,.41)
 box('deck',0,-.079,0,18,.155,4.6)
 box('midnight',0,2.963,0,18,.174,4.6)
 for j in range(18):
  x=j-8.5
  box('cloth' if i==2 else 'graphite',x,.006,0,.983,.015,2.41)
  if i==1:
   for l in range(5):box('seal',x-.329+l*.156,.017,0,.046,.008,1.616)
  if j%2:box('steel',x,2.829,0,.035,.076,4.34)
 for s in [-1,1]:
  box('steel',0,1.428,s*2.263,18,2.856,.155)
  box('graphite',0,.516,s*2.123,18,.98,.169)
  box('seal',0,1.595,s*2.121,18,1.188,.152)
  box('ivory' if i!=1 else 'graphite',0,2.467,s*1.884,18,.509,.681)
  box('midnight',0,2.681,s*1.824,18,.093,.835)
  for z in [.664,1.364]:
   box('seal',0,2.825,s*z,18,.116,.216)
   box(accent if z<1 else 'lamp',0,2.764,s*z,18,.024,.071)
  box('steel',0,.018,1.129*s,18,.022,.043)
  box(C,0,.027,1.069*s,18,.016,.049)
  for j in range(12):
   x=1.5*j-8.25
   box('graphite',x,2.448,s*1.541,.016,.41,.041)
   box('steel',x,2.375,s*1.516,.236,.043,.031)
   box('steel',x,1.584,s*2.031,1.415,1.116,.159)
   box('glass',x,1.584,s*1.955,1.299,.96,.069)
   box(C,x,2.206,s*1.836,1.47,.062,.362)
   box('lamp',x,2.159,s*1.817,.975,.032,.045)
   if i==0:
    for dx in [-.346,.346]:
     box('teal',x+dx,.486,s*1.543,.673,.179,.767)
     box('teal',x+dx,.873,s*1.861,.673,.685,.136)
     box('steel',x+dx,.232,s*1.617,.488,.342,.342)
     box('seal',x+dx,1.128,s*1.766,.567,.028,.058)
     pipe('bright',[(x+dx,2.61,s*1.18),(x+dx,2.274,s*1.18)],.013)
     pipe('amber',[(x+dx,2.276,s*1.18),(x+dx-.105,2.089,s*1.18),(x+dx+.105,2.089,s*1.18),(x+dx,2.276,s*1.18)],.017)
    if j%2==0:pipe('bright',[(x-.725,.065,s*1.135),(x-.725,2.64,s*1.135)],.032)
   if i==1:
    box('deck',x,.641,s*1.639,1.38,1.245,.978)
    box('seal',x,.658,s*1.13,1.26,1.148,.072)
    for q in range(4):
     y=.274+q*.257;box('graphite',x,y,s*1.062,1.155,.207,.09)
     box('orange',x-.386,y,s*1.007,.318,.073,.068)
     for u in range(4):box('cyan' if u==q else 'steel',x+.213+.071*u,y,s*1.003,.04,.065,.037)
    if j%3==1:
     pipe('orange',[(x-.62,1.341,s*1.372),(x-.62,2.709,s*1.372)],.043)
     box('seal',x,1.591,s*1.573,.983,.523,.158)
     for q in range(7):box('cyan',x-.3+.103*q,1.567,s*1.466,.042,.212+.112*sin(q),.049)
   if i==2:
    for y in [.341,.873]:
     box('graphite',x,y,s*1.547,.265,.486,.651)
    box('cloth',x,.546,s*1.521,.939,.238,.905)
    box('suede',x-.437,1.046,s*1.518,.217,1.144,.938,.115)
    box('foam',x-.523,1.524,s*1.52,.218,.282,.671,.115)
    for z in [1.112,1.913]:box('steel',x,.753,z*s,.849,.091,.078)
    box('seal',x-.589,1.223,s*1.519,.066,.352,.592,.11)
    box('glass',x-.635,1.223,s*1.519,.043,.288,.526,.11)
    box('cyan',x-.67,1.133,s*1.528,.027,.023,.378)
    box('graphite',x-.566,.858,s*1.517,.087,.29,.642,.116)
  if i==0:pipe('bright',[(-9,2.608,s*1.18),(9,2.608,s*1.18)],.033)
 for x in [-8.94,8.94]:
  for s in [-1,1]:
   box('steel',x,1.388,s*1.595,.108,2.77,1.338)
   box(C,x,1.351,s*.948,.149,2.68,.113)
  box('graphite',x,2.599,0,.12,.526,2.07)
  box(accent,x,2.332,0,.202,.042,1.926)
 save(name)
