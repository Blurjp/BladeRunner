// Wren-local metres for a person at the starboard gate, then a change of
// basis through the port hatch. Keep the transfer in the aircraft's frame
// beyond the lip. Once locked a passenger can walk either way at any time.
import {onStation61} from './tide53.mjs'
const clamp=(x,l=0,h=1)=>Math.min(h,Math.max(l,x))
const smooth=x=>(x=clamp(x),x*x*(3-2*x))
const pi=Math.PI,turn=a=>Math.atan2(Math.sin(a),Math.cos(a))
const roll=(x,y,z,a)=>[x,y*Math.cos(a)-z*Math.sin(a),y*Math.sin(a)+z*Math.cos(a)]
const pitch=(x,y,z,a)=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a),z]
function frame(p,a,x,y,z){
 const s=Math.sin(a),c=Math.cos(a)
 return {x:p.x+c*x+s*z,y:p.y+y,z:p.z-s*x+c*z}
}
export function gate61(b,x=-2.8,z=1.59){
 const [u,v,w]=roll(x,1.4,z,b.roll)
 return frame({x:b.x,y:b.heave,z:b.z},b.heading,...pitch(u,v,w,b.pitch))
}
export const approachTime61=14.4
export function airPose61(b,t){
 // The aircraft arrests along the stream. Lateral closure waits for
 // the skids to clear the traffic rail. Engines stay live over water.
 const drop=smooth(t/11),flare=smooth((t-3.5)/8.5),hatch=smooth((t-11.9)/2.5)
 const local=[-2.8+62*(1-drop),2.1+37*(1-drop)+.22*b.heave,7.95+5.33*(1-flare)]
 const position=frame({x:b.x,y:0,z:b.z},b.heading,...local)
 const heading=turn(b.heading-pi/2+pi*(1-smooth((t-.4)/7.65))),lip=frame(position,heading,-4.55,0,0)
 return {...position,heading,lip,hatch,available:t>=approachTime61&&onStation61(b)}
}
const mix=(a,b,t)=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,z:a.z+(b.z-a.z)*t})
export function passage61(b,a,x,z){
 if(!a.available||![x,z].every(Number.isFinite)||z<1.59||z>6.37||Math.abs(x+2.8)>.443)return null
 const v=-x-2.8
 if(z<=3.4)return mix(gate61(b,x),frame(a,a.heading,-4.55,0,v),(z-1.59)/1.81)
 return frame(a,a.heading,z-7.95,.62*(z-3.4)/2.97,v)
}
export function cabin61(a,u,v){
 if(![u,v].every(Number.isFinite))return null
 const threshold=a.available&&u>=-4.55&&u<=-1.03&&Math.abs(v)<=.44
 if(!threshold&&(Math.abs(u)>1.096||v>1.89||v< -2.42||v<=-1.59&&u<=.54))return null
 return frame(a,a.heading,u,.62*clamp((u+4.55)/2.97),v)
}

// The same coordinates drive click-to-walk, free movement and camera feet.
// Hull coordinates (u,v) are the Nightjar's port/starboard and length axes.
export const secured61=w=>w.link61?.t===approachTime61&&!w.link61.out&&onStation61(w.b)
export const stops61={
 graham:{x:-4.05,z:7.69,yaw:2.70},vivian:{x:-4.05,z:8.21,yaw:1.04},
 chair:{x:-.95,z:8.72,yaw:-1.38},gate:{x:-2.80,z:5.83,yaw:0}
}
export function tread61(w,x,z){
 if(!secured61(w)||!Number.isFinite(x)||!Number.isFinite(z)||z<1.12)return false
 if(z<=6.37)return Math.abs(x+2.8)<=.44
 return !!cabin61({x:0,y:0,z:0,heading:0,available:true},z-7.95,-x-2.8)
}
export function position61(w){
 const {b,p}=w
 if(p.area!=='boat'||p.z<=1.59||!secured61(w))return null
 const a=airPose61(b,w.link61.t)
 const point=p.z<=6.37?passage61(b,a,p.x,p.z):cabin61(a,p.z-7.95,-p.x-2.8)
 return point?{...point,yaw:turn(p.yaw+b.heading)}:null
}
