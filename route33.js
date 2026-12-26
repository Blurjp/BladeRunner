// A closed elevated route following street centrelines. Metres, Y up,
// local -Z forward. Stations on the curve are distances, not frame indices.
function line33(){
 const R=56,tau=2*Math.PI,parts=[]
 let x=56,z=112,yaw=0,L=0
 for(const distance of [336,448,336,448]){
  parts.push({s:L,distance,x,z,yaw})
  x-=distance*Math.sin(yaw);z-=distance*Math.cos(yaw);L+=distance
  const a=x-R*Math.cos(yaw),b=z+R*Math.sin(yaw)
  parts.push({s:L,distance:R*tau/4,x:a,z:b,yaw,bend:true})
  yaw+=tau/4;L+=R*tau/4;x=a+R*Math.cos(yaw);z=b-R*Math.sin(yaw)
 }
 function point(s){
  s=((s%L)+L)%L
  const p=parts.find(t=>s<t.s+t.distance)||parts[0]
  const u=s-p.s,a=p.yaw+(p.bend?u/R:0),c=Math.cos(a),h=Math.sin(a)
  const x=p.x+(p.bend?R*c:-u*h),z=p.z+(p.bend?-R*h:-u*c)
  const y=123-12*Math.cos(s/L*tau*2)+6*Math.sin(s/L*tau*3)
  return {x,y,z,yaw:a,c,h,curve:p.bend?1/R:0,s}
 }
 return {parts,length:L,point}
}
function place33(p,x,y,z){
 return {x:p.x+p.c*x+p.h*z,y:p.y+y,z:p.z+p.c*z-p.h*x}
}
function offset33(p,d){
 const x=d.x-p.x,z=d.z-p.z
 return {u:p.c*x-p.h*z,y:d.y-p.y,v:p.h*x+p.c*z}
}
function sweep33(p,d,w,l){
 const {u,y,v}=offset33(p,d)
 if(y>6.6||y< -7-d.height)return false
 const a=p.yaw-d.yaw,c=Math.abs(Math.cos(a)),h=Math.abs(Math.sin(a)),x=w*c+l*h,z=w*h+l*c
 const body=Math.abs(u)<6.24+x&&Math.abs(v)<24.1+z
 const pod=Math.abs(u)<15.52+x&&(Math.abs(v+11.91)<4.95+z||Math.abs(v-14.88)<4.95+z)&&y< -1.45&&y+d.height> -4.2
 const deck=Math.abs(u)<8.52+x&&Math.abs(v+1.16)<8.6+z&&y< -2.1&&y+d.height> -3.55
 const jets=Math.abs(u)<9+x&&Math.abs(v-19.4)<4.45+z
 return body||pod||deck||jets
}
