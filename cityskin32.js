  // Inline in scene28.tower. All equipment stays inside the existing collision
  // prisms. Reuse the city instancers, six canvas plates live for one city.
  {
   const stone32=[0x354250,0x223640,0x3b2d30,0x19323c,0x464242,0x36333a][shape]
   const K=seed28(a,b,91),T32=seed28(a,b,97),az=K>.52?-1:1,bright=K>.29
   const reach=(a-cx)**2+(b-cz)**2
   if(reach<35){
    // Different roof silhouettes stay visible across the foreground skyline.
    if(!near){
     gray(x+az*.27*w,H+2.57,z-.11*d,1.16*w,4.1,d*1.22,stone32)
     gray(x+az*.53*w,H+5.28,z-.33*d,.41*w,3.77,d*.52,0x1c2831)
     if(bright)lit(x-az*(w+.11),H*.65,z,.31,H*.51,.71,tint)
    }else{
     // Cornice, wash strips, deep spandrels and shadow gaps. Partial elevation
     // runs break up repeats of the reference windows in close flybys.
     const floor=Math.max(1,Math.round((H-14)/(14+T32*11))),step=(H-14)/floor
     for(let j=0;j<floor;j++){
      const y=H-(j+.55)*step
      gray(x,y,z,2*w+1.28,j%3?.48:1.04,2*d+1.24,stone32)
      if((j+shape)%3===1)lit(x,y-.58,z,2*w+.73,.155,2*d+.74,tint)
     }
     for(const s of [-1,1]){
      const x1=x+s*(w-.46)
      gray(x1,H*.5+6,z+az*(d-.24),1.98,H-11.83,1.54,stone32)
      gray(x1,H*.5+6,z-az*(d-.28),1.94,H-11.5,1.6,0x13222b)
      gray(x+s*w*.55,H*.5+6,z+az*(d+.11),1.14,H-12,.89,0x1a232c)
      if(cap!==1)lit(x+s*w*.55,H*.53+6,z+az*(d+.63),.16,H*.73-10,.074,tint)
      if(s===az)lit(x1,H*.7,z-az*(d+.59),.31,H*.45,.15,tint)
      // Roof equipment, safety stripes, roof maintenance catwalks.
      gray(x+s*w*.72,H+4.16,z-.2*d,.26*w,6.4,1.19*d,stone32)
      gray(x+s*w*.71,H+7.4,z-.2*d,.28*w,.45,1.21*d,0x151c23)
      lit(x+s*w*.71,H+6.93,z+.402*d,w*.23,.2,.09,tint)
      gray(x+s*w*.93,H+1.33,z,.32,1.29,1.91*d,0x45505b)
      gray(x,H+1.37,z+s*d*.91,1.83*w,1.2,.29,0x404c55)
      if(high||reach<5)for(let j=0;j<4;j++)gray(x+s*w*.71,H+7.72,z+d*(-.62+j*.29),w*.21,.24,.184*d,0x465665)
     }
     // Backlit blades are attached to a solid spine. The near field shares six
     // designs, each with its own graphic, palette, vertical type and subline.
     if(bright){
      const key='blade32-'+shape
      if(!mats.has(key)){
       const el=document.createElement('canvas')
       el.width=192;el.height=768
       const c=el.getContext('2d')
       const name=['DELTA','SILK','ATLAS','RAIN','RIVER','PORT'][shape]
       const title=['TEMP ROOMS','NIGHT CLUB','PARCELS','WATER CO.','WINTER SPA','PAY RADIO'][shape]
       const ink='#'+tint.toString(16).padStart(6,'0'),dark='#0d1b23'
       c.fillStyle=dark;c.fillRect(0,0,192,768)
       c.strokeStyle=ink;c.lineWidth=3;c.strokeRect(11,11,170,746)
       c.save();c.translate(96,97);c.rotate(shape*.27)
       for(let j=0;j<5;j++){
        c.lineWidth=2+j;c.beginPath();c.arc(0,0,60-11*j,j*.29,j*.29+4.75);c.stroke()
       }
       c.restore()
       c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle'
       c.font=shape%2?'bold 109px serif':'bold 99px sans-serif'
       for(let j=0;j<name.length;j++)c.fillText(name[j],96,173+(j+.5)*490/name.length)
       c.fillRect(20,676,152,65)
       c.fillStyle=dark;c.font='bold 22px sans-serif';c.fillText(title,96,710,143)
       for(let k=0;k<768;k+=4){c.fillStyle='#07101233';c.fillRect(0,k,192,1)}
       const t=own(new T.CanvasTexture(el))
       t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
       const m=own(new T.MeshBasicMaterial({map:t}))
       m.name='South Port / '+name;mats.set(key,m)
      }
      const h=Math.min(H*.44,19+12*T32),y=15+h/2+(H-h-18)*seed28(a,b,96)
      const edge=x+az*w*.21
      for(const j of [-1,1]){
       gray(edge,y,z+j*(d+.26),h*.26,h+.51,.82,stone32)
       panel(mats.get(key),edge,y,z+j*(d+.683),h*.25,h,.023)
      }
     }
     // The maintenance decks are scoped to the immediate block.
     if(reach<=5){
      for(const s of [-1,1]){
       const X=x+s*27,Z=z-6,u=wingSize(p,s)[0]
       gray(X,u-.84,Z+22.61,17.8,1.21,.39,0x172432)
       gray(X,u-.9,Z-22.61,17.8,1.21,.39,0x172432)
       for(let k=-2;k<=2;k++){
        gray(X+3.55*k,u*.5+2.82,Z+22.62,.35,u-5.12,.42,stone32)
        gray(X+3.55*k,u*.5+2.82,Z-22.62,.35,u-5.12,.42,stone32)
        if(k%2===0)lit(X+k*3.55,u-1,Z+22.855,2.93,.14,.05,tint)
       }
       for(let j=0;j<3;j++){
        const Y=u+.78
        gray(X-6*s,Y,Z+9+j*4,1.2,1.74,2.77,0x212932)
        gray(X+6*s,Y,Z+9+j*4,1.2,1.74,2.77,0x212932)
       }
      }
     }
    }
   }
  }
