  // Inline in tower(). The letter sorting annex survives between two cargo lifts.
  if(atPier33(p)){
    const bay=face(0),wall=0x533a31,trim=0xb07d51,ink=0xffc17a,sub=0x80eada
    const A=(X,Y,Z,W,I,D,C=wall)=>gray(x+X,Y,z+Z,W,I,D,C)
    const L=(X,Y,Z,W,I,D,C=ink)=>lit(x+X,Y,z+Z,W,I,D,C)
    const F=(X,Y,Z,W,I,D,C=0xa1aea5)=>panel(bay,x+X,Y,z+Z,W,I,D,C)
    const sides=[-1,1],black=0x101b21,metal=0x3d5255,glass=0x163438
    const key='westPier33'
    if(!mats.has(key)){
     const el=document.createElement('canvas')
     el.width=1280;el.height=256
     const c=el.getContext('2d')
     c.fillStyle='#142a2e';c.fillRect(0,0,1280,256)
     c.strokeStyle='#ffbd75';c.lineWidth=4
     c.strokeRect(10,10,1260,236);c.strokeRect(18,18,1244,220)
     c.textBaseline='middle';c.textAlign='center'
     c.font='bold 136px serif';c.fillStyle='#ffd29c';c.fillText('WEST PIER',750,107)
     c.fillStyle='#9edacc';c.font='bold 34px sans-serif';c.fillText('P I E R   S I X     /     R E S I D E N C E S',750,201)
     c.lineWidth=5;c.beginPath();c.arc(160,128,83,0,Math.PI*2);c.stroke()
     c.font='bold 92px serif';c.fillText('07',160,132)
     for(let i=0;i<4;i++)for(let s of sides){
      const w=43-i*9
      c.fillRect(160+88*s-(s<0?w:0),99+i*16,w,6)
     }
     // Salt and dead tubes are deterministic across district reloads.
     for(let k=1;k<750;k++){
      c.fillStyle=k%7?'#07101746':'#fcb98625';c.fillRect(k*143%1277,k*67%249,k%9+1,k%3+1)
     }
     for(let i=0;i<256;i+=3){c.fillStyle='#01091322';c.fillRect(0,i,1280,1)}
     const map=own(new T.CanvasTexture(el));map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
     const m=own(new T.MeshBasicMaterial({map}));m.name='West Pier / Facade';mats.set(key,m)
    }
    // Plinth around an 18 × 16 m chamber. These surfaces stop before the
    // local door, preserving every part of the live floor and ceiling.
    A(0,2.45,-10.11,40,4.9,19.78)
    A(0,8.55,0,40,7.3,40)
    for(const s of sides){
     A(s*14.61,2.45,7.98,10.78,4.9,16.42)
     A(s*11.07,2.45,18.09,17.86,4.9,3.82)
    }
    // Service wings use precisely the same lower and upper extents as hit().
    for(const s of sides){
     const X=s*27,[u,v]=wingSize(p,s)
     F(X,u*.5,-6,18,u,45)
     A(X,u+.33,-6,18.64,.72,45.6,black)
     F(X,v*.5,-12,14,v,20)
     A(X,v+.46,-12,14.54,.98,20.45,metal)
     L(X,v-.6,-12,14.26,.27,20.26,s>0?sub:ink)
     if(near){
      for(const side of sides){
       A(X+side*8.65,u*.5,16.44,.87,u,.7,trim)
       A(X+side*7.88,u*.5,16.54,.51,u,.47,wall)
       L(X+side*7.55,u*.63,16.71,.13,u*.61,.09)
      }
      A(X,2.92,16.51,15.01,5.84,.39,black)
      for(let k=-3;k<=3;k++){
       A(X+k*2.04,2.82,16.744,1.88,4.61,.11,glass)
       L(X+k*2.04,4.94,16.84,1.79,.17,.05,k%2?sub:ink)
      }
      A(X,6.1,16.56,15.24,.64,.66,trim)
      // Roof plant, recessed heat exchangers, lane-side pipe drops.
      for(let k=0;k<3;k++){
       A(X,v+1.84,-18+6*k,8.75,2.18,3.75,metal)
       A(X,v+2.95,-18+6*k,8.51,.2,3.54,black)
       A(X,u+1.27,2+k*5,10.81,1.18,3.3,metal)
       A(X+9.21*s,u*.5,k*8-17,.39,u,.65,trim)
       A(X+9.21*s,u*.5,k*8-16,.39,u,.43,black)
      }
     }
    }
    // Successive additions drift out of alignment with the original lift shaft.
    const h=(H-12.2)/7
    for(let i=0;i<7;i++){
     const X=(i%3-1)*.77-i*.17,Y=12.2+h*i,Z=.55*Math.cos(i*1.4)
     const W=2*w-4-i*.77,D=2*d-3-i*.42
     F(X,Y+h*.5,Z,W,h,D,i%3?0xbca79a:0x829b9a)
     A(X,Y+h-.48,Z,W+1.1,.97,D+1.4,black)
     L(X,Y+h-1.01,Z,W+.73,.14,D+.79,i%2?sub:ink)
     A(X,Y+h-.12,Z,W+1.45,.24,D+1.63,i%2?trim:metal)
     if(near)for(const s of sides){
      A(X+s*W*.46,Y+h*.5,Z,1.27,h,D+.94,metal)
      for(let k=0;k<4;k++){
       const xx=X+s*(2.73+k*2.03)
       A(xx,Y+h-.98,Z+D*.5+.29,.27,1.76,.88,wall)
       if(k!==i%5)A(xx,Y+h-2.31,Z+D*.5+.24,.13,1.36,.48,trim)
       if(k===1)L(xx,Y+h*.42,Z-D*.5-.09,.15,h*.67,.2)
      }
      A(X+s*(W*.5+.17),Y+h*.48,Z,.41,.53,D+.37,trim)
     }
    }
    // Exterior letter drops, suspended balconies and riveted pipe clamps.
    for(const s of sides){
     const X=s*(w-1.46),Y=(H+12.2)*.5
     A(X,Y,-3,3.38,H-12.2,14.11,metal)
     A(X,Y,5.23,2.06,H-12.2,3.19,black)
     L(X+s*1.06,Y,5.47,.21,H-12.2,.29,s>0?sub:ink)
     if(near)for(let k=0;k<18;k++){
      const y=13+k*6.1
      A(X,y,-3,3.85,.53,15.47,k%4?wall:trim)
      A(X,y,5,2.46,.36,4.21,trim)
     }
    }
    A(-2.17,H+1.51,0,19,3.02,17.27,metal)
    for(let k=0;k<5;k++){
     const rise=4.7-k*.62
     A(-9+k*3.45,H+3+rise*.5,0,3.3,rise,14.7,black)
     L(-9+k*3.45,H+2.88+rise,0,3.33,.21,14.75,k%2?ink:sub)
    }
    A(0,H+15,0,.6,19,.6,metal);L(0,H+24.66,0,.72,.6,.72,0xff5b41)
    // The illuminated '07' is legible in the flight lanes even at low detail.
    A(-5,H-14,d-1.13,18,25,2.4,glass)
    for(const [j,line] of ['1110111','1010001','1010001','1010010','1010010','1010100','1110100'].entries())
     for(let k=0;k<7;k++)if(line[k]==='1')L(-11+k*2,H-5-j*3,d+.18,1.77,2.82,.33,k<3?ink:sub)
    const sign=(Y,Z,W)=>panel(mats.get(key),x,Y,z+Z,W,W*.2,.064)
    A(0,8.46,20.14,16.38,3.9,.32,black)
    sign(8.46,20.36,15.68)
    if(!near)return
    // Covered threshold between the building frontage and the foyer.
    for(const s of sides){
     for(let k=0;k<6;k++){
      A(2.13*s,2.43,16.38+k*.697,.158,4.86,.684,k%2?black:wall)
      L(2.063*s,2.37,16.19+k*.694,.035,4.47,.055,k===5?sub:ink)
     }
     A(s*2.64,2.45,20.1,1.08,4.9,.28,metal)
     for(let k=0;k<3;k++)A(s*(2.4+k*.19),2.44,20.28,.076,4.82,.12,trim)
     L(s*2.18,2.45,20.3,.14,4.84,.12)
     // Empty boarded windows, milk glass fanlights and leaking drain stacks.
     for(let k=0;k<6;k++){
      const X=s*(4.62+k*2.51)
      A(X,2.49,20.11,2.38,4.44,.23,glass)
      A(X,.74,20.25,2.12,.97,.08,metal)
      A(X,2.95,20.28,.071,3.42,.09,trim)
      A(X,3.93,20.27,2.32,.41,.07,black)
      if((k+s+1)%4)L(X,4.29,20.28,2.07,.21,.08,k%2?sub:ink)
      for(let j=0;j<(k*3+(s+1))%7;j++)
       A(X,3.48-j*.36,20.33,2.35,.27,.099,j%2?wall:metal)
     }
     const X=s*14.3
     F(X,8.56,20.081,10.96,5.53,.27,0x77a2a1)
     for(let k=0;k<7;k++){
      const u=s*(9.14+k*1.68)
      A(u,8.39,20.29,.41,6.21,.19,k%2?metal:wall)
      if(k!==2)L(u,8.41,20.411,.12,4.86-.67*k,.048,k%3?ink:sub)
     }
     for(let k=0;k<3;k++){
      A(s*4.22,10.21+k*.37,20.22,8.31-k*.81,.11,.34,trim)
      A(s*4.35,6.57-k*.31,20.22,8.71+k*.61,.11,.34,trim)
     }
    }
    for(let k=0;k<5;k++)L(0,4.871,16.5+k*.806,3.32,.047,.165,k%2?ink:sub)
    A(0,5.09,20.16,40.23,.58,.59,black); L(0,4.89,20.47,39.94,.061,.044)
    A(0,12.01,0,40.66,.32,40.62,trim); L(0,11.66,0,40.39,.14,40.48,sub)
    return
  }
