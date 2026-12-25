// A moving 420 m survey grid. Cell seeds depend on signed coordinates only.
// Scene X/Z are relative to the craft. Collision queries use absolute metres.
function skyline19(sc,seed=19){
 const G=420,TAU=2*Math.PI,PI=Math.PI,half=PI/2
 const strata=new T.Group(),assets=new Set(),own=v=>(assets.add(v),v)
 strata.name='Estuary / high blocks';sc.add(strata)
 const tiles=new Map(),clock={value:0},offset={value:new T.Vector2()}
 let east=0,south=0
 function rebase(x,z){if(east!==x||south!==z){east=x;south=z;anchorX=anchorZ=NaN;tiles.clear()}}
 let anchorX=NaN,anchorZ=NaN,closed=false,stamp=0
 const city={towers:0,clusters:0,tileCount:0,signs:0,bridges:0,masts:0,skyTraffic:0,instances:0,draws:0,capped:0}
 const boxes=own(new T.BoxGeometry()),plane=own(new T.PlaneGeometry())
 const keep=new Map()
 function texture(i){
  if(!keep.has(i)){
   const tx=own(wrap13(i))
   tx.anisotropy=2;keep.set(i,tx)
  }
  return keep.get(i)
 }
 // Repeating bays use the real South Port facade photographs in metre space.
 // Vary window occupancy independently of the photographs and pick a single
 // servicing roof sample per roof. No screen projection or camera-facing walls.
 const roof=texture(83)
 function facade(i){
  const mat=own(new T.MeshBasicMaterial({map:texture(i)}))
  mat.customProgramCacheKey=()=>'quay-facades-19'
  mat.onBeforeCompile=p=>{
   p.uniforms.roof19={value:roof}
   const vary='varying vec2 bay19; varying vec4 face19; varying vec3 wall19;\n'
   p.vertexShader=vary+p.vertexShader.replace('#include <uv_vertex>',String.raw`
    #include <uv_vertex>
    vec3 sz19=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
    vec3 n19=normalize(mat3(instanceMatrix)*normal);
    vec2 side19=vec2(abs(normal.x)>.5?sz19.z:sz19.x,sz19.y);
    vec2 repeats19=max(vec2(1.),floor(side19/vec2(37.,31.)+.5));
    vec4 loc19=instanceMatrix*vec4(position,1.);
    wall19=(modelMatrix*loc19).xyz;
    bay19=uv*repeats19;
    vMapUv=abs(n19.y)>.5?uv:bay19;
    face19=vec4(abs(n19.y),dot(n19,vec3(.31,.20,.47)),uv.y,instanceColor.r+.35*instanceColor.g);
   `)
   p.fragmentShader=vary+'uniform sampler2D roof19;\n'+p.fragmentShader.replace('#include <map_fragment>',`
    vec3 cl19=texture2D(map,vMapUv).rgb;
    vec3 incident19=normalize(cameraPosition-wall19);
    if(face19.x>.5){
     cl19=texture2D(roof19,vMapUv).rgb*vec3(.82,.91,1.13)+vec3(.005,.009,.013);
    }else{
     vec2 pane19=bay19*vec2(7.,8.);
     vec2 id19=floor(pane19);
     vec2 fract19=fract(pane19);
     vec3 seed19=fract(vec3(id19.xyx)*vec3(.1031,.1030,.0973)+face19.w*17.39);
     seed19+=dot(seed19,seed19.yzx+33.33);
     float rnd19=fract((seed19.x+seed19.y)*seed19.z);
     vec2 rect19=abs(fract19-.5);
     float linear19=1.-smoothstep(.32,.42,rect19.x);
     linear19*=1.-smoothstep(.25,.32,rect19.y);
     linear19*=1.-smoothstep(.45,1.25,fwidth(pane19.y));
     float floor19=smoothstep(0.,172.,wall19.y);
     float lum19=max(max(cl19.r,cl19.g),cl19.b);
     vec3 mullion19=vec3(.011,.026,.034)*(.76+face19.y);
     cl19*=.63+face19.y*.58+floor19*.14+lum19*1.33;
     cl19+=linear19*step(.905,rnd19)*(rnd19>.965?vec3(.35,.142,.045):vec3(.072,.145,.176));
     cl19+=mullion19*(.28+.72*floor19);
     cl19+=vec3(.025,.064,.079)*pow(1.-abs(incident19.z),5.)*(.29+.71*floor19);
     float under19=1.-smoothstep(0.,42.,wall19.y);
     cl19+=vec3(.069,.032,.015)*under19;
     cl19*=.72+.28*smoothstep(.0,.135,face19.z);
    }
    diffuseColor.rgb*=cl19;
   `)
  }
  return mat
 }
 const flat=own(new T.MeshBasicMaterial()),metal=own(new T.MeshStandardMaterial({roughness:.57,metalness:.39}))
 const tex=new Uint8Array(64*64*4)
 for(let j=0;j<64;j++)for(let i=0;i<64;i++){
  let d=Math.hypot(j-31.5,i-31.5)/31.5,k=4*(i+j*64)
  tex[k]=tex[k+1]=tex[k+2]=255
  tex[k+3]=Math.round(255*Math.max(0,1-d)**2.7)
 }
 const falloff=own(new T.DataTexture(tex,64,64))
 falloff.magFilter=falloff.minFilter=T.LinearFilter;falloff.needsUpdate=true
 const veil=own(new T.MeshBasicMaterial({map:falloff,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false}))
 const pools=[]
 function pool(g,m,cap,dynamic=false){
  const o=own(new T.InstancedMesh(g,m,cap))
  o.frustumCulled=false;o.count=0;o.renderOrder=m===veil?5:0
  o.instanceColor=new T.InstancedBufferAttribute(new Float32Array(cap*3),3)
  o.instanceMatrix.setUsage(T.DynamicDrawUsage);o.instanceColor.setUsage(T.DynamicDrawUsage)
  pools.push({o,dynamic});strata.add(o);return o
 }
 // The buffer sizes include the densest close-in district. A detail pool
 // exhausting its budget may drop detail, never a collider or core silhouette.
 const faces=[76,77,78].map(i=>pool(boxes,facade(i),11600))
 const frame=pool(boxes,metal,34500),night=pool(boxes,flat,29900)
 const lamps=pool(plane,veil,4700)
 const signs=[84,85,86,79,80,81,82].map(i=>pool(plane,own(new T.MeshBasicMaterial({map:texture(i)})),780))
 const wings=pool(boxes,metal,820,true),travel=pool(boxes,flat,2200,true),traces=pool(plane,veil,1480,true)
 const color=new T.Color(),obj=new T.Object3D()
 function put(o,x,y,z,w,h,d,c,l=1,turn=0,pitch=0,roll=0){
  const index=o.count
  if(index>=o.instanceMatrix.count){city.capped++;return}
  const values=o.instanceMatrix.array,k=index*16
  if(turn||pitch||roll){
   obj.rotation.set(pitch,turn,roll,'YXZ');obj.scale.set(w,h,d);obj.position.set(x,y,z);obj.updateMatrix()
   o.setMatrixAt(index,obj.matrix)
  }else{
   values[k]=w;values[k+1]=values[k+2]=values[k+3]=values[k+4]=0
   values[k+5]=h;values[k+6]=values[k+7]=values[k+8]=values[k+9]=0
   values[k+10]=d;values[k+11]=0;values[k+12]=x;values[k+13]=y;values[k+14]=z;values[k+15]=1
  }
  color.setHex(c).multiplyScalar(l)
  o.setColorAt(index,color)
  o.count++
 }
 function sync(dynamic){
  for(const {o,dynamic:motion} of pools)if(dynamic===motion){
   o.visible=!!o.count
   if(!o.count)continue
   for(const a of [o.instanceMatrix,o.instanceColor]){
    a.clearUpdateRanges();a.addUpdateRange(0,o.count*a.itemSize);a.needsUpdate=true
   }
   city.instances+=o.count
  }
 }
 // Wet grade, multilane boulevard markings and headlight traces. The origin
 // uniform wraps on the same interval as the traffic and pavement textures.
 const floorMat=own(new T.MeshBasicMaterial({map:texture(98)}))
 floorMat.customProgramCacheKey=()=>'quay-roads-19'
 floorMat.onBeforeCompile=p=>{
  p.uniforms.t19=clock;p.uniforms.anchor19=offset
  p.vertexShader='varying vec2 road19;uniform vec2 anchor19;\n'+p.vertexShader.replace('#include <uv_vertex>',`
    #include <uv_vertex>
    road19=vec2(position.x,-position.y)+anchor19;
    vMapUv=road19/42.;
  `)
  p.fragmentShader='varying vec2 road19;uniform float t19;\n'+p.fragmentShader.replace('#include <map_fragment>',`
    vec3 wet19=texture2D(map,vMapUv).rgb;
    vec2 lane19=mod(road19+210.,420.)-210.;
    bool north19=abs(lane19.x)<abs(lane19.y);
    float side19=north19?lane19.x:lane19.y;
    float along19=north19?road19.y:road19.x;
    float d19=abs(side19);
    float c19=1.-smoothstep(43.,48.,d19);
    float width19=clamp(fwidth(side19),.08,7.);
    float paint19=1.-smoothstep(.16,.22+width19,abs(mod(side19+3.5,7.)-3.5));
    float dash19=step(8.,mod(along19,14.));
    vec3 scene19=vec3(.012,.027,.037)+wet19*vec3(.36,.41,.53);
    scene19+=paint19*dash19*vec3(.17,.126,.065)*c19/(1.+width19);
    float sideGlow19=exp(-abs(d19-39.)*.131);
    scene19+=sideGlow19*vec3(.372,.124,.031)*(.32+.68*pow(.5+.5*cos(along19*.20944),2.));
    float laneNo19=floor(d19/7.);
    float f19=abs(mod(d19,7.)-3.5);
    float phase19=mod(along19*sign(side19)-t19*(19.+laneNo19*1.6)+laneNo19*153.73,84.);
    float stripe19=exp(-f19*.45)*exp(-phase19*.064);
    vec3 tone19=side19>0.?vec3(1.82,.21,.05):vec3(.39,.78,1.33);
    scene19+=c19*tone19*(stripe19*.84+exp(-abs(phase19-3.)*.25-f19*.72));
    scene19+=c19*vec3(.054,.121,.14)*exp(-d19*.137);
    diffuseColor.rgb=scene19;
  `)
 }
 const ground=own(new T.PlaneGeometry(13860,13860))
 const floor=new T.Mesh(ground,floorMat)
 floor.rotation.x=-half;sc.add(floor)
 const palette=[0x95efff,0xff9759,0xf7b970,0x87edda,0xf9664f,0x9fccff]
 const tint=[0xadc6ce,0xd4c3b3,0xb4ced9,0xf2e6d8,0xb5c1c9,0x9797ac]
 const bronze=0x5c4838,steel=0x405867,carbon=0x1b2936,beacon=0xff4233
 function code(i,j){
  i=addGrid19(east,i);j=addGrid19(south,j)
  if(typeof i==='string'||typeof j==='string')return dockSeed19(i,j,seed)
  let n=Math.imul(i,0x2f6e2b1)^Math.imul(j,0x45d9f3b)^Math.imul(seed|0,0x3d20adea)
  n=Math.imul(n^(n>>>16),0x7feb352d);n=Math.imul(n^(n>>>15),0x846ca68b)
  return (n^(n>>>16))>>>0
 }
 function cell(i,j){
  const index=i+','+j
  if(tiles.has(index))return tiles.get(index)
  let a=code(i,j)
  function random(){
   a=(Math.imul(a,1664525)+1013904223)>>>0
   return a/4294967296
  }
  const district=random(),mix=random(),tone=palette[Math.floor(random()*6)]
  const towers=[],obstacles=[],rows=[]
  function tower(x,z,w,d,secondary,signature){
   const key=random(),tall=signature||!secondary&&key<.049
   const h=Math.round(tall?528+random()*495:secondary?42+random()*188:55+random()**1.55*(194+district*274))
   const kind=Math.floor(random()*6),c=tint[Math.floor(random()*6)]
   const lamp=random()>.58?tone:palette[Math.floor(random()*6)]
   const face=random()<.61||tall?1:mix>.61?2:0
   const tier=tall||h>145&&kind!==0,levels=kind===1||kind===4||tall?3:2
   const parts=[]
   function section(px,pz,bottom,top,sx,sz,k){
    parts.push({x:px,z:pz,y:(bottom+top)/2,w:sx,d:sz,h:top-bottom,face:k})
    obstacles.push({x:i*G+px,z:j*G+pz,w:sx+2.28,d:sz+2.28,h:top+1.2})
   }
   if(tier){
    const y1=h*(kind===3?.29:.62),y2=levels===3?h*.854:h
    const sx=kind===5?.57:.79,sz=kind===4?.61:.8
    section(x,z,0,y1,w,d,face)
    section(x,z,y1,y2,w*sx,d*sz,face)
    if(levels===3)section(x,z,y2,h,w*sx*.74,d*sz*.74,face)
   }else section(x,z,0,h,w,d,face)
   const pole=tall?56+random()*107:random()<.39?10+random()*49:0
   const cap=parts.at(-1)
   obstacles.push({x:i*G+x,z:j*G+z,w:cap.w*.94,d:cap.d*.81,h:h+6.8})
   if(pole)obstacles.push({x:i*G+x,z:j*G+z,w:4.3,d:4.3,h:h+pole+2.2})
   if(tall)for(const s of [-1,1]){
    obstacles.push({x:i*G+x+s*cap.w*.34,z:j*G+z,w:cap.w*.12,d:cap.d*.48,h:h+10+pole*(s<0?.39:.21)})
   }
   const t={x,z,w,d,h,lamp,tall,parts,c,face,kind,pole,banner:random(),shift:random(),sign:Math.floor(random()*3)}
   towers.push(t)
   return t
  }
  for(let rz=0;rz<3;rz++)for(let rx=0;rx<3;rx++){
   const x=105+rx*105+random()*6-3,z=105+rz*105+random()*6-3
   const w=68+random()*23,d=65+random()*26,signature=rx===1&&rz===1&&district>.49
   let near
   if(!signature&&random()<.23){
    near=tower(x-w*.254,z,w*.424,d,true,false)
    tower(x+w*.254,z,w*.424,d*.88,true,false)
   }else near=tower(x,z,w,d,false,signature)
   rows.push(near)
  }
  // Offsets and corridors are all inside the square, including paired footprints.
  const spans=[]
  for(let q=0;q<3;q++){
   const k=(q+Math.round(mix))%2,a=rows[q*3+k],b=rows[q*3+k+1]
   const y=Math.min(a.h,b.h)*(.36+mix*.215),depth=9.42+mix*5.2
   const x=(a.x+b.x)*.5,z=(a.z+b.z)*.5,l=b.x-a.x
   spans.push({x,y,z,l,depth})
   obstacles.push({x:i*G+x,z:j*G+z,w:l,d:depth+1.2,h:y+5.1,base:Math.max(0,y-7.3)})
  }
  const tile={i,j,index,towers,obstacles,rows,tone,mix,spans,last:stamp}
  tiles.set(index,tile)
  return tile
 }

 function blocks(x,z,r=0){
  if(closed||![x,z,r].every(Number.isFinite)||r<0)return []
  const result=[]
  for(let i=Math.floor((x-r)/G);i<=Math.floor((x+r)/G);i++)
   for(let j=Math.floor((z-r)/G);j<=Math.floor((z+r)/G);j++){
    const tile=cell(i,j)
    for(const a of tile.obstacles){
     const u=Math.max(0,Math.abs(x-a.x)-.5*a.w),v=Math.max(0,Math.abs(z-a.z)-.5*a.d)
     if(u*u+v*v<=r*r)result.push({...a})
    }
    // Unrelated map probes may sample arbitrarily far ahead of the pilot.
    // Keep only cells belonging to the current moving window.
    if(tile.last!==stamp||!Number.isFinite(anchorX)||Math.abs(i-anchorX)>12||Math.abs(j-anchorZ)>12)tiles.delete(tile.index)
   }
  return result
 }
 function mast(x,y,z,h,t,close){
  if(!h)return
  city.masts++
  put(frame,x,y+h*.5,z,h>50?1.67:1.12,h,h>50?1.67:1.12,steel)
  put(night,x,y+h,z,2.1,2.4,2.1,beacon,3.2)
  if(close){
   put(frame,x,y+h*.13,z,4.41,h*.26,4.41,carbon)
   for(let k=1;k<=3;k++){
    put(frame,x,y+h*(.18*k+.086),z,5.21-k*.72,.72,5.21-k*.72,steel)
    put(night,x,y+h*(.18*k+.086)+.69,z,2.95,.62,2.95,k===2?t.lamp:beacon,1.65)
   }
   put(lamps,x,y+h,z,16,16,1,beacon,.97)
   put(lamps,x,y+h,z,16,16,1,beacon,.97,half)
  }
 }
 function billboard(t,x,z,sx,sz,extent,offset){
  const {sign,lamp}=t
  const turn=sx?half*sx:sz<0?PI:0
  const span=(sx?t.d:t.w)
  const aspect=sign===2?1.93:.62
  const mh=t.parts[0].h
  const w=Math.min(span*.71,(mh-16)*aspect*.9,sign===2?75:53),h=w/aspect
  if(w<8)return
  const px=x+sx*(extent+.75)-sz*span*.065,pz=z+sz*(extent+.75)+sx*span*.065
  const y=10+h*.5+Math.max(0,mh-h-18)*offset
  const post=sign===2?0xeabb80:0x86deef
  put(frame,px,y,pz,w+1.83,h+1.94,1.53,carbon,1,turn)
  put(signs[sign],px+sx*.9,y,pz+sz*.9,w,h,1,0xffffff,1.37,turn)
  put(night,px+sx*.84,y-h*.5-1.2,pz+sz*.84,w+2,.71,.63,post,1.81,turn)
  put(lamps,px+sx*1.28,y-h*.5-1.75,pz+sz*1.28,w*1.95,19,1,post,.64,turn)
  for(let a of [-1,1])put(frame,px+sz*a*(w*.5+1.7),y,pz-sx*a*(w*.5+1.7),.89,h+3.16,.91,steel)
  city.signs++
 }
 function buildTile(tile,dx,dz,range){
  const close=range<3.65,near=range<2.3,mid=range<6.4
  for(const t of tile.towers){
   const {w,d,h,kind,lamp,tall,parts}=t, x=dx+t.x,z=dz+t.z
   const rim=kind%2?steel:bronze
   city.towers++
   const u=t.x<140?-1:t.x>280?1:0,v=t.z<140?-1:t.z>280?1:0
   const ex=w*.5,ez=d*.5
   // Larger silhouettes continue to the horizon. Podium and service tiers
   // occupy the same footprint as the collision data, even at street height.
   for(const a of parts){
    const W=a.w,D=a.d,Y=a.y+a.h*.5
    put(faces[a.face],x,a.y,z,W,a.h,D,t.c,tall?1.18:1)
    if(mid||tall){
     put(frame,x,Y+.01,z,W+.73,2.1,D+.73,carbon)
     if(kind!==2||tall)put(night,x,Y-1.64,z,W+.86,tall?1.41:.83,D+.86,lamp,.84)
     if(close||tall){
      // Crown trim, gantries, ribs and service slots. Dark corners give the
      // photographs true parallax when skimming a wall.
      for(let s of [-1,1]){
       put(frame,x+s*(W*.5-.75),a.y,z+s*(D*.5-.75),3.9,a.h,3.9,rim)
       if(kind===2||kind===4||tall)put(frame,x+s*(W*.5-.88),a.y,z-s*(D*.5-.88),4.15,a.h,4.15,carbon)
      }
      if(tall||kind===3){
       put(night,x-W*.5-.4,a.y,z-D*.5+1.35,1.01,a.h*.95,1.13,lamp,1.67)
       put(night,x+W*.5+.39,a.y,z+D*.5-1.32,.98,a.h*.94,1.1,lamp,1.43)
      }
      if(close){
       // Alternating structural shadow bands do not touch the arterial lanes.
       const count=Math.min(10,Math.floor(a.h/(kind===4?17:34)))
       for(let k=0;k<count;k++){
        const y=Y-((k+1)/(count+1))*a.h
        put(frame,x,y,z,W+1.4,1.65,D+1.4,carbon)
        if(kind===4&&k%3===0)put(night,x,y-.93,z,W+1.59,.62,D+1.59,lamp,.49)
       }
       if(kind%3===0)for(let m of [-1,1])for(let k of [-1,1]){
        put(frame,x+m*W*.29,a.y,z+k*D*.5,2.03,a.h,1.28,steel)
        if(k>0&&near)put(night,x+m*W*.29,Y-a.h*.17,z+k*(D*.5+.69),.7,a.h*.29,.22,lamp,1.06)
       }
      }
     }
    }
   }
   const cap=parts.at(-1),W=cap.w,D=cap.d
   if(mid||tall){
    put(frame,x,h+2.75,z,W*.44,5.5,D*.38,rim)
    put(night,x,h+5.61,z,W*.45,.58,D*.39,lamp,tall?.91:.33)
    mast(x,h+1,z,t.pole,t,close)
    if(tall){
     // Blade crowns against the cloud layer.
     for(let s of [-1,1]){
      const height=9+t.pole*(s<0?.39:.21)
      put(frame,x+s*W*.34,h+height*.5,z,W*.12,height,D*.46,carbon)
      put(night,x+s*W*.34,h+height,z,W*.12,.92,D*.48,s<0?beacon:lamp,1.65)
     }
    }
   }
   if(!close)continue
   for(let s of [-1,1]){
    const H=3.91+kind*.67
    put(frame,x+s*W*.326,h+H*.5,z+D*.28,W*.22,H,D*.176,carbon)
    put(frame,x+s*W*.326,h+H+.12,z+D*.28,W*.23,.51,D*.18,steel)
    if(near)for(let j=-1;j<=1;j++){
     put(frame,x+s*W*.326,h+H+.43,z+D*(.28+j*.045),W*.135,.21,.4,carbon)
    }
    put(frame,x+s*W*.257,h+2.57,z-D*.28,W*.29,4.7,D*.106,rim)
    if(kind%3===1)put(night,x+s*W*.284,h+5.11,z-D*.28,W*.21,.55,.86,lamp,.71)
   }
   // Street-facing foyers, overhead signage, interrupted service ladders.
   const frontage=(sx,sz,extent,width)=>{
    const turn=sx?half*sx:sz<0?PI:0
    if(near){
     const A=x+sx*(extent+.33),B=z+sz*(extent+.33),span=width*.96
     put(frame,A,5.3,B,span+.76,10.4,.74,carbon,1,turn)
     put(signs[3+kind%4],A+sx*.6,4.92,B+sz*.6,Math.min(37,span*.93),8.76,1,0xffffff,1.61,turn)
     put(frame,A+sx*.9,10.12,B+sz*.9,span,1.12,3.61,steel,1,turn)
     put(night,A+sx*2.78,9.86,B+sz*2.78,span*.95,.56,.28,lamp,1.61,turn)
     put(lamps,A+sx*2.1,.32,B+sz*2.1,span*1.57,27,1,lamp,.76,turn,-half)
    }
    if(kind===1||kind===5){
     const H=t.parts[0].h
     put(frame,x+sx*extent+sz*width*.37,H*.5,z+sz*extent-sx*width*.37,5.6,H,3.6,carbon,1,turn)
     put(night,x+sx*(extent+1.94)+sz*width*.37,H*.56,z+sz*(extent+1.94)-sx*width*.37,1.46,H*.73,.54,lamp,1.51,turn)
    }
   }
   if(u)frontage(u,0,ex,d)
   if(v)frontage(0,v,ez,w)
   if(t.banner>.34&&(u||v)){
    if(u&&(!v||t.banner>.69))billboard(t,x,z,u,0,ex,t.shift)
    else billboard(t,x,z,0,v,ez,t.shift)
   }
  }
  if(!mid)return
  // An elevated gallery joins a pair of buildings within each city block.
  // The arterial grid stays entirely open, including above the landing pads.
  for(const bridge of tile.spans){
   const {y,l,depth}=bridge,x=bridge.x+dx,z=bridge.z+dz
   put(frame,x,y,z,l,10.1,depth,steel)
   put(night,x,y+.13,z,l,3.8,depth+.25,tile.tone,.48)
   put(frame,x,y-5.7,z,l,2.3,depth+1.18,carbon)
   put(night,x,y-6.94,z,l,.72,depth+.78,tile.tone,1.18)
   if(close)for(let q=-5;q<=5;q++)put(frame,x+q*6.83,y,z,1,10.04,depth+.45,carbon,1,0,0,q%2?.34:-.34)
   city.bridges++
  }
 }
 function populate(ix,iz){
  anchorX=ix;anchorZ=iz;stamp++
  city.towers=city.bridges=city.masts=city.signs=city.tileCount=city.instances=city.capped=0
  for(const {o,dynamic} of pools)if(!dynamic)o.count=0
  for(let i=-12;i<12;i++)for(let j=-12;j<12;j++){
   const range=Math.hypot(i+.5,j+.5)
   if(range>11.8)continue
   const tile=cell(ix+i,iz+j)
   tile.last=stamp;city.tileCount++
   buildTile(tile,i*G,j*G,range)
  }
  for(let [k,a] of tiles)if(a.last!==stamp)tiles.delete(k)
  city.clusters=tiles.size
  sync(false)
 }

 // Distinct commuter lanes curve around the landing axes. Ground traffic
 // is part of the asphalt shader. Moving vehicles stay within block airspace.
 const mod=(v,d)=>(v%d+d)%d
 function localTraffic(ix,iz,t){
  city.skyTraffic=0
  for(const {o,dynamic} of pools)if(dynamic)o.count=0
  for(let i=-4;i<4;i++)for(let j=-4;j<4;j++){
   const tile=tiles.get((ix+i)+','+(iz+j))
   if(!tile||Math.hypot(i+.5,j+.5)>3.75)continue
   const baseX=i*G,baseZ=j*G
   // Service flights hug the secondary streets at the two interior seams.
   for(let k=0;k<6;k++){
    const across=k%2===0,lane=(k%3===0?157.5:262.5),s=k<3?1:-1
    const rate=22+7*k+tile.mix*4.2
    const u=mod(t*rate+tile.mix*825+k*89,292)
    const speedScale=Math.min(1,u/26,(292-u)/24)
    const axis=s<0?356-u:64+u,x=baseX+(across?axis:lane),z=baseZ+(across?lane:axis)
    const y=57+Math.floor(tile.mix*3)*33+k*37+2.31*Math.sin(t*.53+i+k)
    const delta=Math.min(27,9+rate*.18)*speedScale
    const hue=s<0?0xff562a:0x92dffa
    put(wings,x,y,z,across?7.31:2.98,1.94,across?2.98:7.31,carbon)
    put(wings,x,y+1.11,z,across?3.8:2.16,.69,across?2.16:3.8,steel)
    put(travel,x+(across?3.68*s:0),y,z+(across?0:3.68*s),across?.18:2.41,.56,across?2.41:.18,0xb3f2ff,2.15)
    for(const v of [-1,1]){
     const length=delta*.5+3.74
     const ax=x-(across?s*length:v*1.12),az=z-(across?v*1.12:s*length)
     put(travel,ax,y,z-(across?v*1.12:s*length),across?delta:.36,.42,across?.36:delta,hue,1.65)
     put(traces,ax,y+.21,az,delta*2.4,5.41,1,hue,.62,across?0:half,-half)
    }
    put(traces,x,y,z,14,11,1,hue,.91,across?0:half)
    city.skyTraffic++
   }
   const tall=tile.rows[4]
   if(tall.pole){
    const bx=baseX+tall.x,bz=baseZ+tall.z,y=tall.h+tall.pole+1
    const power=.25+2.49*Math.pow(Math.max(0,Math.cos(t*4.1+tile.mix*6)),11)
    put(traces,bx,y,bz,27,27,1,beacon,power)
    put(traces,bx,y,bz,27,27,1,beacon,power,half)
   }
  }
  sync(true)
 }
 let staticCount=0
 function update(x,y,z,t){
  if(closed)return
  const ix=Math.round(x/G),iz=Math.round(z/G)
  if(ix!==anchorX||iz!==anchorZ){
   populate(ix,iz);staticCount=city.instances
  }
  strata.position.set(ix*G-x,0,iz*G-z)
  offset.value.set(mod(x,1680),mod(z,1680));clock.value=t
  city.instances=staticCount
  localTraffic(ix,iz,t)
  city.draws=pools.filter(a=>a.o.visible).length+1
 }
 function dispose(){
  if(closed)return
  closed=true
  sc.remove(strata,floor)
  for(const obj of assets)obj.dispose()
  assets.clear();tiles.clear();pools.length=0;keep.clear();strata.clear()
 }
 return {update,blocks,rebase,dispose,stats:city,root:strata}
}
