// Positions on the approach chart are actual world metres. Clamp roof picks
// only to keep the entire landing gear and the egress path on that same deck.
function fieldPick43(x,z){
 const here=landing43(x,z)
 if(here)return here
 for(const [i,[u,v,w,l]] of surfaces43.entries()){
  if(Math.abs(x-u)<=w*.5&&Math.abs(z-v)<=l*.5){
   const aim=landing43(clamp(x,u-w*.5+5.38,u+w*.5-5.76),clamp(z,v-1.13,v+1.13))
   return aim&&aim.roof===i?aim:null
  }
 }
 if(z>460&&z<588&&Math.abs(x)<22)return landing43(clamp(x,-18,18),clamp(z,468,583))
 const off=z41[closest41(z)]
 if(z>100&&Math.abs(z-off-4.5)<6&&Math.abs(x)<=24)return landing43(clamp(x,-20.48,20.48),clamp(z,off+2.71,off+6.41))
 if(Math.abs(Math.abs(x)-71)<5)return landing43(Math.sign(x)*clamp(Math.abs(x),70.33,71.58),z)
 return null
}
function chart43(r,g,q,a){
 const i=q.pane43,z=chartZ44[i],t=q.mark43,route=chartLabels44[i]
 const x=u=>101-u,y=v=>38+z-v
 let art='<defs><pattern id="grid43" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M5 0H0V5" stroke="#254048" stroke-width=".2" fill="none"/></pattern></defs><rect width="202" height="76" fill="url(#grid43)"/>'
 const rect=(X,Z,w,l,fill,stroke='#264a54')=>'<rect x="'+(x(X)-w/2)+'" y="'+(y(Z)-l/2)+'" width="'+w+'" height="'+l+'" rx=".57" fill="'+fill+'" stroke="'+stroke+'" stroke-width=".24"/>'
 const label=(X,Z,v,size=2.5,color='#f7edd7')=>'<text x="'+x(X)+'" y="'+(y(Z)+size*.33)+'" font-size="'+size+'" text-anchor="middle" fill="'+color+'">'+v+'</text>'
 for(const X of [-40,40])art+=rect(X,z,16,80,'#061015')
 for(const X of [-71,71])art+=rect(X,321.5,6,533,'#91552f','#e9ae68')+rect(X,321.5,1.39,533,'#ffbd68')
 if(i>=7)art+=rect(0,525.5,36,115,'#8d4e2c','#dc8653')+label(0,z,'LANTERN MARKET')
 else if(i)art+=rect(0,z+4.5,47,9,'#653d27','#db9852')+rect(0,z+4.5,41,3.6,'#c87736')+label(0,z+4.5,'STREET')
 for(const [j,[X,Z,w,l,h]] of surfaces43.entries()){
  if(Math.abs(z-Z)>45)continue
  const ok=landing43(X,Z)?.roof===j
  art+=rect(X,Z,w-.41,l-.42,!ok?'#242d32':t?.roof===j?'#247270':'#17454b',ok?'#62cbbc':'#544d4b')
  if(ok)art+=label(X,Z+1.53,j<36?String(j%6+1).padStart(2,'0'):towerCode44(j),2.7,'#a5fcdf')+label(X,Z-1.65,Math.round(h)+'m',1.83)
 }
 art+=label(-40,z,'PAD',2.56,'#f5cb8e')+label(40,z,'RAIL',2.46,'#94dfed')
 if(Math.abs(a.z-z)<36)art+='<path transform="translate('+x(a.x)+' '+y(a.z)+') rotate('+(180-a.yaw*180/Math.PI)+')" d="M0 -3L2.1 2 0 1 -2.1 2Z" fill="#fff" stroke="#000" stroke-width=".29"/>'
 if(t&&Math.abs(t.z-z)<38)art+='<circle cx="'+x(t.x)+'" cy="'+y(t.z)+'" r="3.6" fill="none" stroke="#ffc566" stroke-width=".68"/><circle cx="'+x(t.x)+'" cy="'+y(t.z)+'" r=".8" fill="#fff"/>'
 const txt=t?fieldName43({...t,field:true})+' &nbsp; / &nbsp; '+elev43(t.roof).toFixed(1)+' m':'Select a teal roof or amber street'
 ui.innerHTML='<div class="sky28 concourse39 chart43"><header><div><label>Nightjar &nbsp; / &nbsp; Position hold</label><h2>'+route+'</h2></div><nav>'+g('z','Previous')+g('x','Next')+g('k','Close')+'</nav></header><section><div class="axis43">Glass Bank &nbsp; · &nbsp; +Z &nbsp; · &nbsp; Copper Bank</div><svg viewBox="0 0 202 76" role="img" aria-label="Choose a landing point">'+art+'</svg><div class="index43">'+(i>=7?'Foundry Row &nbsp; / &nbsp; Lantern Market &nbsp; / &nbsp; Prism Heights':i?venues41.slice((i-1)*6,i*6).map(([name],k)=>'<span>0'+(k+1)+' &nbsp; '+name+'</span>').join(''):'River Line · Use 1 outside the chart for Station Six')+'</div><div class="select43"><b>'+txt+'</b>'+ (t?g('j','Fly and land','gold28'):'<small>Touch down anywhere in a clear strip</small>')+'</div></section></div>'
 const svg=ui.querySelector('.chart43 svg')
 svg.addEventListener('click',e=>{
  const loc=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse())
  q.mark43=fieldPick43(101-loc.x,38+z-loc.y)
  hud28(r)
 })
}
