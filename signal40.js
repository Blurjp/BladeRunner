// Enamel roadside request box. The glass and its small stamped legends are
// readable from the pavement as well as in the inspection camera.
function signal40(T,sc){
 const root=new T.Group(),owned=[],own=v=>(owned.push(v),v)
 root.name='Ferry Walk / request post';sc.add(root)
 root.position.set(4.69,0,37.6);root.rotation.y=-Math.PI*.5
 const box=own(new T.BoxGeometry()),round=own(new T.CylinderGeometry(.5,.5,1,32)),mat=new Map()
 function part(g,c,x,y,z,w,h,d,lit=false){
  if(!mat.has(c))mat.set(c,own(lit?new T.MeshBasicMaterial({color:c}):new T.MeshStandardMaterial({color:c,metalness:.54,roughness:.33})))
  const obj=new T.Mesh(g,mat.get(c))
  root.add(obj);obj.position.set(x,y,z);obj.scale.set(w,h,d)
  return obj
 }
 const ink=0x102332,brass=0xbf8848,red=0x972921,enamel=0x35525a
 const bar=(...a)=>part(box,...a)
 const disc=(x,y,z,w,d,c,lit=false)=>{const o=part(round,c,x,y,z,w,d,w,lit);o.rotation.x=Math.PI/2;return o}
 for(const [y,w,h,c] of [[.52,.206,1.04,ink],[.17,.343,.34,enamel],[.037,.502,.074,ink],[.34,.336,.022,brass],[1.3,.118,2.55,ink],[2.71,.108,.42,brass]])
  part(round,c,0,y,0,w,h,w)
 bar(red,0,1.35,.035,.834,.964,.273)
 bar(brass,0,1.35,.177,.78,.923,.036)
 bar(ink,0,1.35,.198,.75,.896,.025)
 bar(enamel,0,1.35,.214,.72,.865,.029)
 bar(ink,0,1.399,.228,.674,.23,.028)
 bar(ink,0,1.85,.111,.932,.067,.537)
 bar(0xffbb66,0,1.815,.258,.7,.02,.133,true)
 for(const x of [-.32,.32])for(const y of [.961,1.749]){
  disc(x,y,.236,.031,.014,brass)
  bar(ink,x,y,.243,.021,.006,.004).rotation.z=.59
 }
 for(let i=0;i<12;i++)bar(ink,.027*i-.147,1.1,.232,.011,.138,.009)
 const lamp=[]
 for(let j=0;j<3;j++){
  const x=(j-1)*.214
  disc(x,1.399,.25,.193,.041,brass)
  disc(x,1.399,.277,.172,.034,ink)
  const l=disc(x,1.399,.305,.136,.029,600+j,true)
  lamp.push(l)
  bar(0xfff1bd,x,1.435,.321,.062,.007,.003,true)
  for(let i=0;i<=j;i++)bar(brass,x+i*.026-j*.013,1.248,.24,.014,.032,.017)
 }
 disc(-.258,1.11,.232,.121,.061,brass)
 bar(ink,-.258,1.11,.273,.013,.069,.015)
 disc(.258,1.11,.232,.124,.058,ink)
 const pilot=disc(.258,1.11,.276,.087,.036,0x316858,true)
 function plate(txt,y,z,w,h,size){
  const b=document.createElement('canvas');b.width=896;b.height=Math.round(h/w*896)
  const ctx=b.getContext('2d')
  ctx.fillStyle='#141d1a';ctx.fillRect(0,0,896,b.height)
  ctx.strokeStyle='#fdbb60';ctx.lineWidth=6;ctx.strokeRect(6,6,884,b.height-12)
  ctx.font='bold '+Math.round(b.height*size)+'px monospace';ctx.textAlign='center';ctx.textBaseline='middle'
  ctx.fillStyle='#ffcf84';ctx.fillText(txt,448,b.height*.538,842)
  const m=own(new T.CanvasTexture(b));m.colorSpace=T.SRGBColorSpace;m.anisotropy=4
  const a=new T.Mesh(own(new T.PlaneGeometry(w,h)),own(new T.MeshBasicMaterial({map:m,side:T.DoubleSide})))
  a.position.set(0,y,z);root.add(a);return a
 }
 bar(ink,0,2.524,0,1.2,.537,.18)
 plate('REQUEST',2.522,.096,1.16,.479,.595)
 const readings=['LANTERN COURT','TIDE HOUSE 3B','LAST SERVICE','NIGHT RELIEF'].map(label=>plate(label,1.629,.232,.604,.156,.592))
 return {step(c,t){
  readings.forEach((a,i)=>{a.visible=i===c.choice+1})
  lamp.forEach((l,j)=>l.material.color.setHex(c.key?colors40[c.lamps[j]]:0x273642).multiplyScalar(c.heard?1.85:1.17))
  pilot.material.color.setHex(c.heard?0x76fff0:0xff5734).multiplyScalar(1+.4*Math.sin(t*4))
 },dispose(){root.removeFromParent();for(const v of owned)v.dispose()}}
}
