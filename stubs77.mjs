import * as T from 'three'

// Cut paper geometry. Each perforation is an actual opening through the
// paper. Each hole has its own exposed cut edge.
export function strip77(count,blue=false,fold=false){
 if(!Number.isInteger(count)||count<0||count>3)throw Error('Ticket pattern')
 const half=fold||blue&&count===1,extent=half?.0775:.155
 const cuts=count===1?[[0,0]]:count===2?[[-.085,0],[.085,0]]:
   count===3?[[-.09,-.023],[0,.023],[.09,-.023]]:[]
 const p=[],rgb=[],faces=[]
 const stock=new T.Color(blue?0x6ab7da:0xf4d399)
 const cut=new T.Color(blue?0x235669:0xaf7041),ink=new T.Color(blue?0x1a3742:0x633928)
 function quad(a,b,c,d,color){
  const i=p.length/3
  for(const v of [a,b,c,d]){p.push(...v);rgb.push(color.r,color.g,color.b)}
  faces.push(i,i+1,i+2,i,i+2,i+3)
 }
 function flat(x,z,w,d,y,color){
  quad([x-w,y,z-d],[x-w,y,z+d],[x+w,y,z+d],[x+w,y,z-d],color)
 }
 const top=.0011
 if(!cuts.length)flat(0,0,extent,.065,top,stock)
 for(let i=0;i<cuts.length;i++){
  const [cx,cz]=cuts[i]
  const left=i?(cx+cuts[i-1][0])/2:-extent,right=i+1<cuts.length?(cx+cuts[i+1][0])/2:extent
  const corners=[[left,-.065],[left,.065],[right,.065],[right,-.065]]
  for(let k=0;k<4;k++){
   function edge(t){
    const [ax,az]=corners[k],[bx,bz]=corners[(k+1)%4]
    const x=ax+(bx-ax)*t,z=az+(bz-az)*t
    const r=.0128/Math.hypot(x-cx,z-cz)
    return [[x,top,z],[cx+(x-cx)*r,top,cz+(z-cz)*r]]
   }
   for(let n=0;n<12;n++){
    const [a,b]=edge(n/12),[c,d]=edge((n+1)/12)
    quad(a,c,d,b,stock)
    quad(b,d,[d[0],-.001,d[2]],[b[0],-.001,b[2]],cut)
   }
  }
 }
 for(const s of [-1,1]){
  flat(0,.055*s,extent-.005,.0014,.0015,ink)
  flat(s*(extent-.012),0,.003,.045,.0015,ink)
  for(let j=0;j<9;j++)flat((j-4)*.011,.046*s,j===4?.005:.003,.0016,.0016,cut)
 }
 if(fold)quad([-extent,.0017,-.065],[-extent,.0017,.065],[extent,.012,.065],[extent,.012,-.065],stock)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 g.setIndex(faces);g.computeVertexNormals()
 const mesh=new T.Mesh(g,new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.79,metalness:0}))
 mesh.name=blue?'Low Tide / blue strip':'Salt Terrace / cream ticket'
 mesh.userData.punches=count
 mesh.position.x=half?(blue?.0775:-.0775):0
 mesh.castShadow=mesh.receiveShadow=true
 return mesh
}

export function makeTickets77(){
 const root=new T.Group(),bench=new T.Group(),booth=new T.Group()
 root.add(bench,booth)
 // The wage advice is printed at y=18.953. Keep the punched strip just above it.
 bench.position.set(13.5,18.9542,-14.093)
 booth.position.set(-69.29,1.162,-16.67)
 bench.rotation.y=.07
 booth.rotation.y=-.036
 const paper=[strip77(0),strip77(0,false,true),strip77(1),strip77(2),strip77(3)]
 const blue=[strip77(0,true),strip77(1,true),strip77(2,true),strip77(3,true)]
 bench.add(...paper);booth.add(...blue)
 const states={pocket:1,counter:2,pair:3,rows:4}
 function update(page,level){
  const choice=states[page?.decision]||0
  bench.visible=level===3&&!!page?.open
  booth.visible=level===0&&!!page?.open
  for(let i=0;i<paper.length;i++)paper[i].visible=i===choice
  for(let i=0;i<blue.length;i++)blue[i].visible=i===Math.max(0,choice-1)
 }
 update(null,0)
 return {root,bench,booth,update,dispose(){
  root.removeFromParent()
  for(const m of [...paper,...blue]){m.geometry.dispose();m.material.dispose()}
 }}
}
