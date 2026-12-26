// Small silhouettes attached directly to the same joints as the workwear.
function uniform43(id,head,chest,add,plate,ribbon){
 const [base,trim]=({11:[0x441c2a,0xffc574],17:[0x16313e,0xf69744],18:[0x204243,0x8be4d6],
  24:[0xbccfc4,0x185a52],25:[0x351523,0xd4904e],26:[0x13223c,0xffbf56],27:[0x484b32,0xaecc76],28:[0x183849,0x8becec]})[id]
 for(const sign of [-1,1]){
  const seam=[[sign*128,109,1],[sign*137,79,77],[sign*109,25,145],[sign*78,-52,172],[sign*55,-155,169]]
  ribbon(base,seam,11)
  ribbon(trim,seam.map(([x,y,z])=>[x+sign*6,y,z+7]),2.6,true)
 }
 plate(base,126,-23,171,63,51,13,-.09)
 if(id===24){
  for(const dir of [1,-1])plate(trim,127,-18,179,dir>0?38:11,dir>0?11:38,4)
 }else if(id===25||id===11){
  for(const s of [-1,1])ribbon(trim,[[s*7,105,125],[s*32,131,111],[s*29,91,132],[s*4,108,129]],6,true)
  add(chest,new T.TorusGeometry(16,3,7,24).translate(126,-23,180),trim,true)
 }else if(id===26||id===17){
  for(const x of [-1,1])for(let j=0;j<3;j++)plate(trim,x*(160+j*6),59-3*j,111,4,12,48,-x*.25,true)
  for(const x of [-1,1])ribbon(trim,[[125,-34,182],[125+x*21,-10,182],[125+x*6,-14,182]],3,true)
 }else{
  for(let j=0;j<3;j++)plate(trim,120+j*3,-11-j*10,180,41-j*6,4,4,-.085)
 }
 if(id===28||id===27||id===18){
  for(const side of [-1,1])add(head,new T.CylinderGeometry(16,14,12,24).rotateZ(Math.PI/2).translate(side*89,72,12),trim,true)
  ribbon(base,[[-118,8,169],[-109,80,95],[-103,108,41],[-95,64,17]],4)
 }
}
