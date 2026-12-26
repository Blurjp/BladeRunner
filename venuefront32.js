  // Inline before scene28.tower's stock facade. Unlike the street canopy,
  // the room behind the threshold can be unloaded while flying.
  {
   const j32=ward32(p)
   if(j32>=0){
    const j=j32,gate=count32.sites[j][0],bay=face([0,4,1,2,5,3][j])
    const [wall,trim,ink,sub]=[
     [0x46202b,0xb38a51,0xffbc5a,0xf05071],[0x2b3a49,0x697e8a,0x65efff,0xffab57],
     [0x393332,0xb89159,0xffd795,0x82ddd3],[0x293334,0xad543d,0xff5d38,0x80d6dd],
     [0x26374a,0xc35b36,0xff7d36,0x69d5ff],[0x315348,0x56897a,0xcaffdb,0xffae47]
    ][j]
    const A=(X,Y,Z,W,I,D,C=wall)=>gray(x+X,Y,z+Z,W,I,D,C)
    const L=(X,Y,Z,W,I,D,C=ink)=>lit(x+X,Y,z+Z,W,I,D,C)
    const F=(X,Y,Z,W,I,D,C=0x939fac)=>panel(bay,x+X,Y,z+Z,W,I,D,C)
    const sides=[-1,1],black=0x111b24,metal=0x425362,glass=0x19303c
    // Registered business signs use one backlit batch each. Their hand-drawn
    // symbols remain legible in silhouette from the aircraft and the pavement.
    const key='address32-'+j
    if(!mats.has(key)){
     const el=document.createElement('canvas')
     el.width=1024;el.height=192
     const c=el.getContext('2d')
     const html=k=>'#'+k.toString(16).padStart(6,'0')
     const color=html(ink),second=html(sub)
     c.fillStyle='#101b23';c.fillRect(0,0,1024,192)
     c.strokeStyle=color;c.lineWidth=3;c.strokeRect(8,8,1008,176)
     c.fillStyle=color;c.fillRect(177,27,2,138)
     c.save()
     c.translate(94,96)
     const disc=(r,col)=>{c.fillStyle=col;c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fill()}
     if(j===0){
      disc(61,color);disc(55,'#351329')
      for(let k=0;k<18;k++){
       c.rotate(Math.PI/9);c.fillStyle=k%2?color:second;c.fillRect(-5,-53,10,13)
      }
      c.fillStyle=second;c.rotate(Math.PI*.25);c.fillRect(-20,-20,40,40)
     }else if(j===1){
      c.beginPath()
      for(let k=0;k<12;k++){
       const a=k*Math.PI/6,r=k%2?36:64
       c.lineTo(Math.sin(a)*r,Math.cos(a)*r)
      }
      c.fill();disc(28,'#163a52');disc(18,color);disc(13,'#163a52')
     }else if(j===2){
      disc(24,color)
      for(let k=0;k<5;k++){
       c.beginPath();c.ellipse(0,0,52+k*3,29+k*4,0,0,Math.PI*2);c.stroke()
      }
      c.fillStyle=second;c.fillRect(-3,-65,6,23);c.fillRect(-3,42,6,23)
     }else if(j===3){
      c.fillRect(-51,-52,102,28);c.fillRect(-33,-24,66,58);c.fillRect(-47,34,94,14)
      c.fillStyle='#101b23'
      for(let k of sides)c.fillRect(k*18-7,-52,14,16)
      c.fillRect(-7,3,14,42);c.fillStyle=second;c.fillRect(-53,52,106,6)
     }else if(j===4){
      c.fillStyle=color;c.fillRect(-63,-7,126,14)
      for(let s of sides)for(let k=0;k<2;k++)c.fillRect(s*(34+18*k)-7,-41+14*k,14,82-k*28)
      c.fillStyle=second;c.fillRect(-20,39,40,5);c.fillRect(-20,-44,40,5)
     }else{
      c.fillStyle=second
      for(let s of sides){
       c.beginPath();c.ellipse(19*s,-38,26,11,-.43*s,0,Math.PI*2);c.fill()
      }
      c.fillStyle=color
      c.beginPath();c.ellipse(0,19,48,39,0,0,Math.PI*2);c.fill()
      c.fillStyle='#13554a';c.fillRect(-5,8,10,28);c.fillRect(-14,17,28,10)
     }
     c.restore();c.textAlign='center';c.textBaseline='middle'
     c.fillStyle=color;c.font='bold 92px '+([0,2].includes(j)?'serif':'sans-serif')
     c.fillText(gate.toUpperCase(),593,78,772)
     c.fillStyle=second;c.font='bold 28px sans-serif'
     const subline=['CASINO   /   TABLES OPEN LATE','SOUTH PORT   /   NIGHT WATCH','PRIVATE RESIDENCES','THE BLACK ROOK   /   LOCAL IX','BOXING   /   NIGHT TRAINING','GROCERIES   /   OPEN 24 HOURS'][j]
     c.fillText(subline,593,147,762)
     for(let k=0;k<192;k+=4){c.fillStyle='#131e2921';c.fillRect(0,k,1024,1)}
     const map=own(new T.CanvasTexture(el));map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
     const m=own(new T.MeshBasicMaterial({map}));m.name=gate+' / Facade'
     mats.set(key,m)
    }
    const sign=(X,Y,Z,W)=>panel(mats.get(key),x+X,Y,z+Z,W,W*3/16,.06)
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
    // The tower cores and their load-bearing rims have different rhythms
    // when seen from a window or flying up the central boulevard.
    const height=H-12
    F(0,H*.5+6,0,w*2,height,d*2)
    A(0,H+.24,0,w*2+1,.59,d*2+1,black)
    const cap=[.75,.87,.64,.71,.93,.85][j]
    A(0,H+2.67,0,w*2*cap,4.87,d*1.41,wall)
    L(0,H+4.77,0,w*2*cap+.4,.31,d*1.41+.37,sub)
    const crown=[5,3,1,5,2,6][j]
    for(let k=0;k<crown;k++){
     const u=(k-(crown-1)*.5)*1.65*w/crown,q=w*1.37/crown
     const rise=j===0?2.71-Math.abs(k-2)*.59:j===1&&k===1?1.21:2.51
     A(u,H+4.99+rise*.5,0,q,rise,d*1.05,j===2?glass:metal)
     A(u,H+5.13+rise,0,q+.25,.21,d*1.12,trim)
     L(u,H+4.88+rise,d*.52,q,.13,.19)
    }
    if(j<4){
     A(0,H+15,0,.82,18,.82,metal)
     L(0,H+23.96,0,.76,.55,.76,0xff4135)
    }
    if(!near){
     for(const s of sides)L(s*(w-.34),H*.55,d+.33,.57,height*.86,.53)
     return
    }
    for(const s of sides){
     // The public corridor extends from the interior's portals, z=16, to
     // the face at 20.3. The paired strips leave a central 4.08 m clear.
     for(let k=0;k<6;k++){
      A(2.13*s,2.43,16.38+k*.697,.158,4.86,.684,k%2?black:wall)
      L(2.063*s,2.37,16.19+k*.694,.035,4.47,.055,k===5?sub:ink)
     }
     A(s*2.61,2.45,20.086,.81,4.9,.24,wall)
     A(s*2.71,2.46,20.26,.13,4.71,.069,trim)
     L(s*2.291,2.43,20.22,.082,4.71,.11)
     A(s*11.51,2.5,20.023,16.95,4.78,.068,black)
     for(let k=0;k<6;k++){
      const X=s*(4.45+2.71*k)
      A(X,2.35,20.129,2.57,4.21,.14,j===3?wall:glass)
      A(X,1.23,20.225,2.32,1.42,.14,wall)
      L(X,4.37,20.225,2.36,.104,.14,k%2?sub:ink)
      A(X+s*1.23,2.43,20.2,.15,4.63,.19,trim)
      if(j===0||j===2||j===4)L(X,1.89,20.278,2.33,.13,.041)
     }
     A(s*13.97,8.46,20.099,11.91,6.83,.41,black)
     for(let k=0;k<7;k++){
      const X=s*(8.75+1.67*k)
      A(X,8.52,20.287,.68,6.78,.21,trim)
      L(X,8.52,20.42,.147,j===0?2.1+3*Math.abs(Math.cos(k*.57)):4.57,.061,k%4===0?sub:ink)
     }
    }
    for(let k=0;k<5;k++)L(0,4.871,16.5+k*.806,3.29,.047,.19)
    A(0,5.199,20.155,39.87,.599,.258,metal)
    L(0,4.974,20.281,39.77,.08,.035)
    A(0,8.24,20.113,16.42,4.36,.31,black)
    sign(0,8.28,20.311,15.96)
    A(0,12.01,0,40.66,.32,40.62,trim)
    L(0,11.52,0,40.42,.167,40.49)
    for(const s of sides){
     const X=s*(w-.66)
     A(X,H*.5+6,d-.37,2.21,height,1.87,wall)
     A(X,H*.5+6,-d+.37,2.18,height,1.85,wall)
     if(j!==5)L(X,H*.57,d+.61,.34,height*.78,.1,s===1?sub:ink)
    }
    const floors=Math.floor(height/[8.8,13,6.42,11.5,5.5,7.5][j])
    for(let k=0;k<floors;k++){
     const y=12.41+height*(k+.22)/floors
     A(0,y,0,w*2+.81,[.46,2,1.02,.82,.39,1.78][j],d*2+.93,wall)
     if(k%3===1||j===0||j===2){
      L(0,y-.68,0,2*w+1.01,.19,d*2+1.07,(k+j)%3?ink:sub)
     }
     if(j===2){
      const side=(k%2?1:-1),X=w*.46*side
      A(X,y+1.2,d+.31,w*.88,1.89,.51,glass)
      A(X,y+2.14,d+.31,w*.88,.16,.71,trim)
      A(X,y+.61,d+.42,w*.46,.65,.47,0x264736)
     }
    }
    if(j===0||j===3){
     for(const s of sides)for(let k=0;k<4;k++){
      const rise=height*(1-.14*k),X=s*w*(.74-.11*k)
      A(X,rise*.5+12,d+.21,1.23,rise,.63,trim)
      L(X,rise*.5+12,d+.61,.21,rise,.095,k%2?ink:sub)
     }
    }else if(j===1){
     A(0,height*.5+12,d+.32,12.61,height,.47,metal)
     for(const s of sides)L(s*5.21,height*.5+12,d+.6,.17,height,.09)
     for(let k=0;k<8;k++)A(0,H-12-14.2*k,d+.59,8.4,1.72,.07,black)
    }else if(j===4||j===5){
     for(let k=-5;k<=5;k++){
      A(k*.166*w,H*.5+6,d+.14,.79,height,.76,k%2?wall:metal)
      L(k*.166*w,H-3,d+.57,.49,3.6,.11,k%3?ink:sub)
     }
    }
    // High address repeated towards pilots on both approaches.
    for(const s of sides){
     A(0,H-5.71,s*(d+.29),w*1.52,6.69,.48,black)
     sign(0,H-5.71,s*(d+.657),w*1.44)
    }
    return
   }
  }
