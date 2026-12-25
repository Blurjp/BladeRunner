// Exact street addresses. Small addresses keep their numeric save format.
// Beyond that window, canonical signed decimals survive JSON and browser storage.
// BigInt is only used to translate addresses, never in the vehicle integrator.
const canonical19=n=>n>=-1000000000n&&n<=1000000000n?Number(n):String(n)
const indexGrid19=n=>typeof n==='number'?Number.isInteger(n)&&Math.abs(n)<=1e9:
 typeof n==='string'&&/^-?[1-9]\d{9,}$/.test(n)&&canonical19(BigInt(n))===n
const addGrid19=(base,k)=>typeof base==='number'&&Math.abs(base+k)<=1e9?base+k:canonical19(BigInt(base)+BigInt(k))
const subGrid19=(a,b)=>typeof a==='number'&&typeof b==='number'?a-b:Number(BigInt(a)-BigInt(b))
const coarseGrid19=n=>canonical19(BigInt(n)/80n*80n)
const localGrid19=(r,n,i)=>clamp(subGrid19(n,r.base[i]),-3e9,3e9)*420
const resetGrid19=(r,i,j)=>{
 r.base=[coarseGrid19(i),coarseGrid19(j)]
 r.x=localGrid19(r,i,0);r.z=localGrid19(r,j,1)
 r.scenery?.rebase(...r.base)
}
// Rebase by multiples of 80 piers. Road UVs and cloud regions repeat on divisors of 80.
// No simulation distance is lost at the seam. Streamed blocks use the full street address.
function shiftGrid19(r){
 if(Math.max(Math.abs(r.x),Math.abs(r.z))<420*8000)return
 const dx=Math.trunc(r.x/(420*80))*80,dz=Math.trunc(r.z/(420*80))*80
 r.base=[addGrid19(r.base[0],dx),addGrid19(r.base[1],dz)]
 r.x-=dx*420;r.z-=dz*420
 r.scenery?.rebase(...r.base)
}
const shortGrid19=n=>typeof n==='string'&&n.length>16?n.slice(0,5)+'…'+n.slice(-7):String(n)
