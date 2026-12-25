from pathlib import Path
exec(open('apply12.py').read())
def pic(n):return base64.b64encode(Path('maps/'+str(n)+'.jpg').read_bytes()).decode()
json.dump({i:pic(i) for i in (8,9,10,12,13,14,15,16,17,18,19)},open('panels13.json','w'))
s=open('game.js').read().replace('V12 EN','V13 EN').replace('async function init(){','async function init(){\n await preload13()').replace('m.frustumCulled=false;obj.userData.skin=m','garment13(m);m.frustumCulled=false;obj.userData.skin=m')
s=s.replace("asphalt.wrapS=", "asphalt.image=pictures13[8];asphalt.needsUpdate=true;asphalt.wrapS=")
s=s.replace("facades.push(new", """if(a!==1&&a!==4){
   tex.image=pictures13[9];tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(1,[3,2,1,4,2,2][a]);tex.offset.set(a*.17,a*.32);tex.needsUpdate=true
  }
  facades.push(new""")
s=s.replace('let sky=texture12','let stores13=[12,13,14,15].map(n=>new T.MeshBasicMaterial({map:own12(t,wrap13(n)),color:0xcacaca}))\n let sky=texture12')
s=s.replace("b('264252',xx+q*4.42,2.52,zz+Math.sign(dz)*(d/2+.46),3.41,3.22,.1)", """let shop=stores13[Math.abs(j*17+k*7+(dx>0?1:0)+(dz>0?2:0))%4]
     b(shop,xx+q*4.42,2.42,zz+Math.sign(dz)*(d/2+.46),4.32,4.2,.1)
     b(shop,xx+Math.sign(dx)*(w/2+.46),2.42,zz+q*4.42,.1,4.2,4.32)
     b('15222d',xx+q*4.42,4.76,zz+Math.sign(dz)*(d/2+.87),4.42,.18,1.09)
     b('15222d',xx+Math.sign(dx)*(w/2+.87),4.76,zz+q*4.42,1.09,.18,4.42)""")
a=s.index('    let mat=new T.MeshBasicMaterial({map:own12(t,texture12',s.index('function board12'))
s=s[:a]+'    let mat=windows13(t,j,z,n)\n'+s[s.index('    let window=',a):]
s=s.replace('t.windows.forEach((o,j)=>o.material.color.setScalar(.84+.47*Math.sin(j+t.clock*7)))',"""t.windows.forEach((o,j)=>{
  o.material.map.offset.x=(j%12)*.213+t.clock*(t.i===2?.137:t.i===3?.003:.011)*(o.position.z<0?1:-1)
  o.material.color.setScalar(t.i===2?1.18+.18*Math.sin(j+t.clock*6):1.07)
 })""")
s=s.replace('let dome=local11',"""let horizon=sky.image.getContext('2d')
 horizon.globalAlpha=.76;horizon.drawImage(pictures13[19],0,430,1024,144);horizon.globalAlpha=1
 let dome=local11""")
open('game.js','w').write(s+'\n'+open('finish13.js').read())
s=open('game.js').read()
s=s.replace('hangar[i]=g','relief13(g);hangar[i]=g').replace('await loadRooms12();await prepare11()', 'await loadRooms12();rooms12.forEach(relief13);await prepare11()')
s=s.replace("g.computeVertexNormals();chunks.add", """if(geo.attributes.uv){let src=geo.attributes.uv,uv=[];for(let j of cut)uv.push(src.getX(j),src.getY(j));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))}g.computeVertexNormals();chunks.add""")
s=s.replace("c.lookAt(0,y,0)\n }else if(t.mode==='landing')","c.lookAt(0,y,0);lens13(t,c)\n }else if(t.mode==='landing')")
s=s.replace("+btn('Rotate',()=>{t.az", "+btn(['Inspect','Next detail','Full view'][t.focus13||0],()=>detail13(t))+btn('Rotate',()=>{t.az")
s=s.replace('let sign=lightbox(xx,8.67', 'let sign=lightbox(xx,8.67').replace('names[Math.floor(rand()*names.length)]', "['SALT & STEAM','MERCY','BAY 09','TIDE COURT'][Math.abs(j*17+k*7+(dx>0?1:0)+(dz>0?2:0))%4]")
open('game.js','w').write(s)
s=s.replace("t.windows.push(window)","window.geometry.attributes.uv.array.forEach((v,k,a)=>{if(k%2===0)a[k]+=n*1.1833});t.windows.push(window)").replace('(j%12)*.213+t.clock*','t.clock*')
s=s.replace("asphalt.image=pictures13[8]","asphalt.anisotropy=1;asphalt.image=pictures13[8]")
s=s.replace("0.2 /* nominal */","0.2 /* nominal */")
open('game.js','w').write(s)
