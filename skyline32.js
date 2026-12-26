 // Inline in landmark28 before geometry compilation so every street fitting
 // can share the structural batches and the existing lifecycle of the model.
 {
  const hotel=i===1,studio=i===11,clinic=i===14,hero=hotel||studio||clinic
  const words=['Bay control','Bridal suite','Air ambulance','Bakehouse','Timetables','Sky survey','Residents','Night admissions','Dining room','Stall directory','Season tickets','Live room','Auction floor','Interchange','Voice rehabilitation','Receiving','Check in','Operations']
  const ink=hotel?'#ffca7c':studio?'#ff703b':clinic?'#96f9ff':'#'+accent[0].getHexString()
  const letters=hotel?'ORISON':studio?'STUDIO NINE':clinic?'ST. ALDEN':signs[i]
  const tint=hotel?amber:studio?light(0xff562b):clinic?aqua:accent
  const strong=[tint[0].clone().multiplyScalar(2.2),L]
  const matte=hotel?brass:studio?copper:clinic?cream:iron
  const nearBlack=rgb(0x101d21,M)
  // One material batch per address, including the views through the shopfront.
  // The opaque window vignette sits behind real mullions and outside reflections.
  const leaf=paint(1024,512,c=>{
   const paper='#182730',hit='#e9f2ef'
   c.fillStyle='#0c1820';c.fillRect(0,0,1024,512)
   c.fillStyle=ink;c.strokeStyle=ink;c.lineWidth=2
   c.textAlign='center';c.textBaseline='middle'
   c.font='bold 18px sans-serif';c.fillText('S O U T H    P O R T',128,40,188)
   c.fillRect(24,70,208,3)
   c.save();c.beginPath();c.rect(14,93,228,257);c.clip()
   c.translate(128,224)
   if(hotel){
    // Twin orbits, echoed by the halo at the stepped roof.
    for(let n=-1;n<=1;n+=2)for(let j=0;j<9;j++){
     c.beginPath();c.arc(n*33,0,43+j*5,0,U);c.stroke()
    }
    for(let k=0;k<48;k++){
     c.rotate(U/48);c.fillRect(-.8,91,1.6,k%3?11:25)
    }
   }else{
    for(let k=-25;k<=25;k++){
     const y=(studio?1:clinic?.74:.55)*Math.abs(Math.sin(k*.22+i))*Math.max(0,1-k*k/640)
     c.fillRect(k*4.6,-y*102-3,2.8,y*204+6)
    }
    for(const s of S)for(let j=0;j<7;j++)c.fillRect(-107,s*(102+3*j),214,1)
   }
   c.restore()
   c.fillStyle=hit;c.font='bold 38px sans-serif';c.fillText(letters,128,390,210)
   c.fillStyle=ink;c.fillRect(24,426,208,54)
   c.fillStyle=paper;c.font='bold 23px sans-serif';c.fillText(words[i].toUpperCase(),128,454,193)
   c.fillStyle=ink;c.fillRect(269,12,114,104)
   c.font='bold 61px monospace';c.fillStyle=paper;c.fillText(hotel?'14':studio?'07':clinic?'17':String(i+1).padStart(2,'0'),326,58)
   c.font='bold 17px sans-serif';c.fillText(hero?'FLOOR':'SITE',326,99)
   c.textAlign='left';c.fillStyle=hit;c.font='bold 56px sans-serif';c.fillText(words[i].toUpperCase(),407,67,592)
   // Behind the foyer glass, desks, practicals, staff and blinded back walls.
   const g=c.createLinearGradient(0,130,0,316)
   g.addColorStop(0,paper);g.addColorStop(.29,ink);g.addColorStop(.7,studio?'#73332c':'#66544a');g.addColorStop(1,'#10171f')
   c.fillStyle=g;c.fillRect(258,130,764,186)
   for(let j=0;j<7;j++){
    const x=268+109*j
    c.fillStyle='#142734aa';c.fillRect(x,153,98,120)
    c.fillStyle='#f0ddb955'
    for(let k=0;k<12;k++)c.fillRect(x,154+k*8,98,3)
    if(j%3){
     c.fillStyle=paper;c.fillRect(x+48,130,2,42);c.fillRect(x+34,167,31,10)
     c.fillStyle='#ffefbd';c.fillRect(x+32,176,35,4)
    }
   }
   for(let j=0;j<10;j++){
    const x=260+j*72
    c.fillStyle='#091419';c.fillRect(x,273,69,46);c.fillRect(x+4,257,28,19)
    c.fillStyle='#527888';c.fillRect(x+6,259,24,11)
   }
   for(let j=0;j<3;j++){
    const x=319+238*j
    c.fillStyle='#16212a'
    c.beginPath();c.ellipse(x,226,10,13,.2,0,U);c.fill()
    c.beginPath();c.ellipse(x+2,267,20,34,-.12,0,U);c.fill()
   }
   c.fillStyle='#07141a88';c.fillRect(258,130,764,186)
   c.fillStyle='#bddfff24'
   for(let j=0;j<8;j++){
    c.beginPath();c.moveTo(280+j*91,130);c.lineTo(288+j*91,130)
    c.lineTo(390+j*91,316);c.lineTo(373+j*91,316);c.fill()
   }
   c.fillStyle=ink;c.font=hotel?'bold 118px serif':'bold 110px sans-serif';c.textAlign='center'
   c.fillText(letters.split('').join(' '),640,422,700)
   c.fillRect(277,336,726,4);c.fillRect(277,490,726,4)
   c.fillStyle='#040d191c'
   for(let k=0;k<512;k+=3)c.fillRect(0,k,1024,1)
  })
  const plate=mat('Window light and enamel',0,1,leaf,true)
  function graphic(rect,x,y,z,w,h,brightness=1){
   const [a,b,u,v]=rect
   const g=cached('print'+rect,()=>{
    const geo=new T.PlaneGeometry(),uv=geo.attributes.uv
    for(let j=0;j<4;j++)uv.setXY(j,(a+uv.getX(j)*u)/1024,1-(b+(1-uv.getY(j))*v)/512)
    return geo
   })
   put(g,[new T.Color().setScalar(brightness),plate],mx(x,y,z,0,0,0,w,h,1))
  }
  function blade(x,y,z,w,h){
   box(nearBlack,x,y,z,w+.29,h+.4,.38)
   for(const s of S){
    box(matte,x+s*(w*.5+.11),y,z+.03,.17,h+.54,.56)
    box(tint,x,y+s*(h*.5+.125),z+.19,w+.26,.095,.08)
   }
   graphic([263,324,750,182],x,y,z+.201,w,h,1.8)
  }
  for(const s of S){
   // Window slices align with the cast-metal bay dividers and bronze ledges.
   const x=s*11.73
   for(let j=0;j<8;j++){
    const u=x+(j-3.5)*1.99
    graphic([264+93*j,134,93,177],u,2.946,20.123,1.91,3.44,j%5===i%5?.42:.78)
    box(nearBlack,u,1.243,20.29,1.76,.14,.31)
   }
   const a=s*6.755
   box(nearBlack,a,2.966,20.31,1.8,3.46,.23)
   graphic([5,5,245,502],a,2.966,20.434,1.62,3.26,1.18)
   for(const t of S)box(matte,a+t*.858,2.966,20.456,.052,3.4,.08)
   for(const y of [1.36,4.58])box(tint,a,y,20.445,1.68,.055,.065)
   graphic([263,6,750,116],s*12.71,5.533,20.56,9.41,1.42,.8)
   box(steel,s*12.71,5.533,20.464,9.62,1.55,.18)
   for(let k=0;k<6;k++){
    box(steel,s*(3.7+k*2.91),6.49,20.92,.18,.42,1.79)
    box(strong,s*(3.7+k*2.91),6.27,21.398,.135,.041,.35)
   }
   box(iron,s*11,6.77,20.91,15.47,.29,1.94)
   box(tint,s*11,6.819,21.894,15.2,.057,.055)
   bound(s*11,21.03,7.78,.942,6.95,6.19)
  }
  // Cross-braced illuminated service boxes above the front entrance.
  if(!hero){
   for(let k=-4;k<=4;k++)box(steel,k*1.12,6.658,21.66,.19,.24,.34)
  }

  if(hotel){
   // The Orison. An open brass sunburst between the original twin spires,
   // visible through the rain from either side of the hotel.
   bound(0,0,9.5,7.1,101.1,85)
   for(const s of S){
    local(0,0,0,s===1?0:P,()=>{
     for(const j of S){
      box(coal,5.8*j,91,4.04,1.96,12,1.55)
      box(brass,5.8*j,91,4.88,.94,11.92,.26)
      box(amber,5.8*j,91,5.06,.13,11,.18)
      beam(brass,[0,90,5],[j*6.46,98,5],.34)
      beam(gold,[0,90,5],[j*8.21,95.65,5],.38)
     }
     const hub=91.54
     for(const [r,t,m] of [[3.4,.5,brass],[3.76,.17,strong],[2.87,.083,pearl]])ring(m,0,hub,5.4,r,t,0,0,32)
     for(let n=-8;n<=8;n++){
      const a=n*.179,r=n%2?7.84:8.82
      const p=(d,z)=>[Math.sin(a)*d,hub+Math.cos(a)*d,z]
      beam(brass,p(3.76,5.3),p(r,5.3),.28)
      beam(n%2?amber:pearl,p(4.25,5.55),p(r-.18,5.55),.108)
     }
     for(let n=0;n<12;n++){
      const a=n*U/12
      box(gold,2.45*Math.sin(a),hub+2.45*Math.cos(a),5.61,.13,.53,.18,0,0,-a)
     }
     beam(pearl,[0,hub,5.71],[1.52,hub+1.12,5.71],.21)
     beam(strong,[0,hub,5.71],[-.87,hub+2,5.71],.17)
     blade(0,79.8,11.28,12.47,3)
     bound(0,s*10.55,6.53,1.11,81.65,77.84)
     for(const j of S)box(brass,j*5.63,79.82,10.56,.48,3.5,1.48)
    })
   }
   // Staggered planter boxes, glass balustrades, gilded downpipes,
   // roof canopies and the private suites' rear balconies.
   radial(4,k=>{
    for(const s of S){
     const x=10.15*s
     const z=17.74
     for(const a of S){
      box(brass,x+a*2.82,24.5,z,.25,34,.42)
      box(pearl,x+a*2.82,24.5,z+.28,.08,33.2,.11)
     }
     for(let j=0;j<4;j++){
      const y=10.87+7.8*j
      box(steel,x,y,z,5.6,.28,2.5)
      box(brass,x,y+.14,z+1.28,5.7,.18,.21)
      box(glass,x,y+.72,z+1.2,5.44,.92,.08)
      box(brass,x,y+1.25,z+1.26,5.65,.14,.15)
      for(const a of S)box(steel,x+2.72*a,y+.71,z+1.23,.16,1.33,.17)
     }
     box(iron,x,42.43,16.29,5.73,.82,1.31)
     loop(5,j=>{
      const u=x+j-2
      box(rgb(j%2?0x264337:0x426745),u,43,16.29,1.11,.78+random()*.56,1.27)
     })
     box(strong,x,42.66,16.99,5.51,.074,.16)
    }
    for(const y of [39.12,40.16,41.12])box(brass,0,y,18.46,32,.125,.16)
    box(steel,0,39.77,18.04,32.7,2.96,.65)
    box(pearl,0,41.83,18.49,32.47,.16,.18)
    for(const s of S)for(let j=0;j<7;j++)box(gold,s*(3.43+1.46*j),40.16,18.55,.38,2.52,.28)
   })
   bound(0,0,19.21,19.21,42.01,7)
   blade(0,13.16,18.42,10.67,2.69)
   for(const s of S){
    box(steel,4*s,13.16,17.86,.49,2.18,1.39)
    box(amber,4.95*s,9.48,18.53,.12,3.88,.13)
    box(brass,4.95*s,9.48,18.39,.31,4.44,.25)
   }
  }else if(studio){
   // Studio Nine. Two triangular broadcast pylons flank the dish's swept
   // envelope. Each bay has a ladder, outriggers and ceramic insulators.
   for(const s of S){
    const x=s*19.94,z=-15.88,h=s<0?69:53
    const base=7,n=s<0?12:9
    bound(x,z,2.93,2.88,base+h+1.64,6.8)
    local(x,base,z,0,()=>{
     box(steel,0,3,0,5.48,6,5.64)
     for(const y of [1.1,4.6])box(ruby,0,y,0,5.56,.17,5.69)
     function mastPt(j,k){
      const v=k/n,w=2.53-1.78*v
      return [Math.sin(j*U/3)*w,5+(h-5)*v,Math.cos(j*U/3)*w]
     }
     for(let j=0;j<3;j++){
      beam(j?steel:cream,mastPt(j,0),mastPt(j,n),.37)
      loop(n,k=>{
       const col=k%4<2?orange:cream
       beam(col,mastPt(j,k),mastPt(j+1,k),.23)
       beam(col,mastPt(j,k),mastPt(j+1,k+1),.16)
       beam(steel,mastPt(j,k+1),mastPt(j+1,k),.12)
       if(k%4===1)box(ruby,...mastPt(j,k),.63,.48,.63)
      })
     }
     loop(4,k=>{
      const y=h-1.34-k*2.2
      box(ruby,0,y,0,1.44,.28,1.44)
      box(steel,0,y+.35,0,1.55,.28,1.55)
     })
     mast(0,h,0,1.21,.48)
     beam(beacon,[-.43,h+.88,0],[.43,h+.88,0],.41)
    })
    for(const y of [13,21.44]){
     box(steel,s*17.65,y,-15.82,4.42,1.38,3.57)
     bound(s*17.65,-15.82,2.34,1.85,y+.81,y-.77)
    }
   }
   // Roof control pod and the facade's lit audio spectrum, read from above.
   bound(0,10.75,7.95,2.8,35.97,22.51)
   box(iron,0,28.6,10.18,14,12,4.29)
   for(const y of [23.76,29.51,34.19]){
    box(steel,0,y,10.61,15.26,.57,5.55)
    box(strong,0,y+.21,13.37,14.72,.117,.126)
   }
   blade(0,31.99,12.99,13.68,3.25)
   box(glass,0,26.78,12.45,13.56,4.12,.17)
   for(let j=-8;j<=8;j++)box(silver,.77*j,26.78,12.71,.18,4.56,.32)
   for(let j=-3;j<=3;j++)box(j%2?ice:tint,1.55*j+.37,27.57,12.55,.57,.35,.09)
   bound(0,17.51,16.23,.92,21,8.2)
   box(nearBlack,0,15.45,17.48,31.92,8.31,1.11)
   for(let j=-24;j<=24;j++){
    const x=j*.631,h=.48+(.63+.31*Math.sin(j*.91))*Math.abs(Math.cos(j*1.943))*6.83
    box(steel,x,15.48,18.12,.47,7.48,.156)
    box(j%5?tint:pearl,x,15.48,18.23,.32,h,.13)
    box(ruby,x,15.94+h*.5,18.23,.32,.17,.15)
   }
   for(const s of S){
    for(let j=0;j<3;j++)box(steel,s*14.65,20.71+j*.47,0,4.97,.21,33.9)
    box(strong,0,20.43,s*17,32.8,.26,.8)
    box(silver,0,22.46,s*17,32.8,.63,.76)
   }
  }else if(clinic){
   // St. Alden. A pair of coloured observation lifts outside the wards,
   // fixed service catwalks and insulated lines between the lift pylons.
   for(const s of S){
    const x=21.72*s,z=s*5.1,top=s>0?90:79.47
    bound(x,z,2.61,3.15,top+5.75,6.79)
    bound(s*19,z,2.6,3,top,8)
    local(x,0,z,s*H,()=>{
     const h=top-7
     box(carbon,0,7+h*.5,0,5.19,h,3.07)
     box(glass,0,7+h*.5,1.6,4.87,h,.25)
     for(const j of S){
      box(cream,2.45*j,7+h*.5,1.45,.43,h,1.37)
      box(aqua,2.45*j,7+h*.5,2.16,.11,h,.16)
      box(cream,2.45*j,7+h*.5,-1.38,.59,h,1.04)
     }
     box(cream,0,top+.12,0,5.89,2.66,4.94)
     box(steel,0,top+1.68,0,5.6,.45,4.33)
     loop(7,j=>box(steel,0,top+1.42+j*.52,0,5.23,.28,3.23))
     box(ice,0,top+4.83,0,5.28,.17,3.26)
     box(beacon,0,top+5.17,0,.41,.43,.42)
     loop(7,j=>{
      const y=9.57+10.53*j
      box(cream,0,y,-2.66,5.5,.62,4.84)
      box(tint,0,y,1.91,4.47,.124,.29)
      box(steel,0,y+1.04,1.99,4.47,.31,.44)
     })
     const car=s>0?52.4:32.1
     box(cream,0,car,2,4.11,5.07,.96)
     box(glass,0,car+.26,2.51,3.87,3.85,.11)
     for(const j of S)box(ice,0,car+j*2.07,2.58,4.04,.16,.05)
     box(amber,0,car+.84,2.59,3.37,.41,.08)
    })
    for(let j=0;j<7;j++){
     const y=7+10.53*j,x=(j%2-.5)*4+s*10
     for(let k=0;k<3;k++)box(steel,x,y+6.87+k*.34,13.935,8.83,.13,.3)
     for(const t of S){
      box(cream,x+4.44*t,y+6.98,13.81,.43,3.22,.53)
      box(ice,x+4.44*t,y+7.64,14.14,.173,1.13,.17)
     }
    }
   }
   // The rehabilitation floor projects towards the waterfront.
   bound(0,15.03,18.81,2.28,59.43,49.1)
   box(iron,0,54.31,14.88,37.49,9.67,3.77)
   for(const y of [49.47,51.16,57.13,58.79]){
    box(cream,0,y,14.98,37.51,.65,4.43)
    box(tint,0,y+.38,17.11,37.45,.14,.27)
   }
   for(const s of S){
    box(glass,11*s,54.11,16.94,13.88,5.18,.15)
    for(let j=0;j<9;j++){
     const u=s*(4.23+j*1.71)
     box(cream,u,54.11,17.084,.234,5.82,.31)
     if(j%3)box(j%2?ice:amber,u+s*.81,55.7,17.11,1.08,.39,.11)
    }
   }
   bound(0,17.28,10.61,.83,56.83,51.42)
   blade(0,54.21,17.49,19.71,4.51)
   bound(0,17.82,10.41,.38,51.92,48.39)
   box(steel,0,50.21,17.83,20.57,3.36,.29)
   graphic([263,6,750,116],0,50.21,18.01,20.41,3.14,1.5)
  }
 }
