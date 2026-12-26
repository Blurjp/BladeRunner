export const timing56=(a,b)=>1.35+1.28*Math.abs(b-a)
const ease=x=>(x=Math.min(1,Math.max(0,x)),x*x*(3-2*x))
export function liftPose56(w){
 const motion=w.car56
 if(!motion)return {height:(w.p.level56??0),door:1,level:(w.p.level56??0),occupied:false}
 const {from,to,time}=motion,total=timing56(from,to)
 const height=from+(to-from)*ease((time-.58)/(total-1.16))
 const door=1-ease(Math.min(time,total-time)/.50)
 return {height,door,level:from,occupied:true}
}
