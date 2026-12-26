// Attachments stay in millimetres until fittings40 merges them per bone.
function uniform41(id,head,chest,add,plate,ribbon){
 const graphite=0x141b21,gunmetal=0x485464,linen=0xdfd6bf,bronze=0xc19556
 const hide=(bone,filter)=>{for(const m of bone.children)if(m.isMesh&&!m.name.startsWith('Groom /')&&filter(m))m.visible=false}
 if([3,6,21].includes(id))hide(head,()=>true)
 if([8,20,10].includes(id))hide(chest,()=>true)
 const pin=(parent,x,y,z,r,c,d=4)=>add(parent,new T.CylinderGeometry(r,r,d,20).rotateX(Math.PI/2).translate(x,y,z),c,true)
 const edge=(side,offset,col,width)=>ribbon(col,[[side*(118+offset),101,-4],[side*(120+offset),87,85],[side*(114+offset),37,143],[side*(77+offset),-62,166],[side*(65+offset),-134,161]],width)
 if(id===21){
  // Basil looks over the top rim when he talks. The sorting lens leaves his eyes clear.
  for(const n of [-1,1]){
   const ring=new T.TorusGeometry(29,1.64,7,40).scale(1.09,.84,1).rotateY(n*.087).translate(35*n,99,107)
   add(head,ring,bronze,true)
   ribbon(graphite,[[n*66,103,104],[n*78,101,77],[n*88,93,24],[n*90,76,5]],2.2,true,head)
   pin(head,n*67,103,104,2.8,bronze)
   edge(n,9,0x412817,4);edge(n,15,bronze,1.3)
  }
  ribbon(bronze,[[-7,106,108],[0,109,109],[7,106,108]],1.65,true,head)
 }else if(id===6){
  // Leila's braided rank cord and shortwave.
  for(const n of [-1,1]){
   edge(n,4,graphite,7);edge(n,6,0x806481,2)
   for(let j=0;j<3;j++)plate(j===0?linen:bronze,n*(160+j*8),50-j*2,106,5,8,45,-n*.19,true)
  }
  plate(graphite,-142,1,155,69,95,32,-.14)
  plate(0x467582,-138,24,174,46,14,3,-.14)
  for(let j=0;j<6;j++)plate(gunmetal,-142-j,-j*7+6,173,43,2,4,-.14)
  ribbon(graphite,[[-148,38,150],[-171,77,112],[-153,103,68],[-94,165,18]],3)
 }else if(id===8){
  // Vera's black mourning braid is fastened with a small brass bird.
  for(const n of [-1,1]){
   edge(n,3,graphite,7)
   for(let k=0;k<3;k++)edge(n,6+k*3,k===1?0x725165:graphite,1.7)
  }
  pin(chest,111,3,166,11,graphite,6)
  for(const n of [-1,1])ribbon(bronze,[[111,0,171],[111+n*6,7,172],[111+n*14,8,172],[111+n*21,15,171]],2.1,true)
 }else if(id===20){
  // One ear on the live mix.
  for(const [x,r,c] of [[97,40,graphite],[110,32,gunmetal],[117,26,graphite],[121,12,bronze]])
   add(head,new T.CylinderGeometry(r,r,12,32).rotateZ(Math.PI*.5).translate(-x,67,-2),c,true)
  ribbon(graphite,[[-115,53,12],[-118,31,77],[-91,24,115],[-56,19,139]],2.1,true,head)
  ribbon(graphite,[[-59,19,139],[-53,19,140],[-44,18,141]],6,false,head)
  for(const n of [-1,1]){edge(n,5,0x4f1d25,6);edge(n,11,bronze,1.6)}
 }else if(id===10){
  // Moonrise's seam gauge, two silver pins and woven tape.
  for(const n of [-1,1]){edge(n,5,0x344777,8);edge(n,13,linen,1.65)}
  for(let i=0;i<2;i++){
   ribbon(gunmetal,[[112+i*9,-41,176],[112+i*10,-6,164],[110+i*10,20,149]],1.45,true)
   pin(chest,110+i*10,20,149,3.8,i?linen:bronze)
  }
 }else if(id===3){
  for(const n of [-1,1]){
   edge(n,2,0x13484d,8);edge(n,10,0x84b2b0,2.4)
  }
  plate(0x153638,-128,-3,153,70,46,12,-.16)
  plate(linen,-127,5,161,55,9,3,-.16)
  for(let j=0;j<4;j++)plate(0x498e85,-148+j*9,-10+j*1.5,162,4,6,3,-.16)
 }
}
