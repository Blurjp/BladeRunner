# Geometry changes in vehicle and cabin coordinates, metres
src=open('coach12.py').read().replace(" save('Vesper'", """ for s in (-1,1):
  # Diffuser, anodized housings, parking sensors
  for k in range(2):
   z=s*(.557+.152*k)
   for col,r,depth in [('bright',.072,.114),('graphite',.059,.13),('seal',.048,.144)]:
    cyl(col,-L-.031,.269,z,r,depth,0,24)
  for k in range(4):
   cyl('seal',-L-.058,.477,s*(.278+.143*k),.014,.031,0,12)
  for k in range(15):
   box('amber',-L-.075,.714,s*(.345+.026*k),.018,.012,.016)
  for k in range(8):
   box('steel',-L-.016,.167,s*(.206+.046*k),.254,.028,.007,-.15)
 save('Vesper'""").replace(" part='Interior'", """ for s in (-1,1):
  if i==0:
   # conduits, door rails, request buttons and status lights
   for k in range(2):
    pipe('steel',[(-9,2.91,s*(1.01+.104*k)),(9,2.91,s*(1.01+.104*k))],.042)
   for j in (1,7,13):
    x=j*1.036-8.288+.518
    box('seal',x,1.184,1.977*s,.035,2.35,.037)
    box('lamp',x,2.402,1.939*s,1.913,.046,.048)
    for u in (-1,1):
     box('steel',x+u*.281,.845,1.974*s,.182,.266,.034)
     cyl('amber',x+u*.281,.845,2*s,.057,.031,2,16)
  elif i==1:
   for z in [1.08*s,2.31*s]:
    for j in range(24):
     a=j*tau/24
     box('bright',-13.874,1.14+.69*cos(a),z+.69*sin(a),.122,.038,.038)
     pipe('steel',[(-13.96,1.14+.548*cos(a),z+.548*sin(a)),(-13.966,1.14+.619*cos(a+.082),z+.619*sin(a+.082))],.014)
  else:
   z=4.48*s
   for j in range(28):
    a=j*tau/28
    pipe('bright',[(-1.817,.025+.714*cos(a),z+.714*sin(a)),(-1.81,.025+.308*cos(a+.26),z+.308*sin(a+.26))],.014)
   wing('blue',[(12,-6.72,1.68,.89,.11),(12.35,-7.12,2.62,.53,.046),(12.41,-7.35,2.94,.35,.023)],s)
   wing('orange',[(12.41,-7.35,2.94,.35,.023),(12.43,-7.39,3.05,.31,.02)],s)
 part='Interior'""")
exec(src,{})
src=open('passage.py').read().replace(" save(name)", """ for s in (-1,1):
  for j in range(12):
   x=j*1.5-8.25
   for dx in (-.49,.49):
    box('seal',x+dx,2.74,s*.99,.239,.051,.332)
    cyl('steel',x+dx,2.713,s*.99,.081,.039,1,16)
    cyl('lamp' if j%3==0 else 'graphite',x+dx,2.69,s*.99,.052,.024,1,16)
   if i==0:
    for u in (-1,1):
     box('graphite',x+u*.342,.362,s*1.524,.631,.077,.661)
    if j%3==1:
     box('seal',x,2.464,s*1.498,1.27,.416,.06)
     box('teal',x,2.447,s*1.46,1.19,.086,.03)
     for k in range(7):cyl('amber' if k<3 else 'steel',x-.492+.164*k,2.449,1.425*s,.042,.047,2,12)
   if i==1:
    for k in (-1,1):
     pipe('steel',[(x+.45*k,.228,s*.989),(x+.45*k,.228,s*.938),(x+.45*k,1.174,s*.938),(x+.45*k,1.174,s*.989)],.021)
   if i==2:
    box('steel',x-.632,.853,s*1.52,.04,.247,.556,.112)
    box('seal',x-.665,.936,s*1.52,.026,.049,.123)
    box('suede',x-.465,1.45,s*1.52,.203,.35,.763,.13)
    for u in (-1,1):
     box('foam',x-.317,1.458,s*1.52+u*.329,.224,.302,.095,.1)
 save(name)""")
exec(src,{})
