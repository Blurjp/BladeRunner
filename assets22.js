async function readBytes22(raw){
 const zip=raw[0]==='!',data=zip?raw.slice(1):raw
 let bytes
 if(Uint8Array.fromBase64)bytes=Uint8Array.fromBase64(data)
 else{
  const b=atob(data);bytes=new Uint8Array(b.length)
  for(let i=0;i<b.length;i++)bytes[i]=b.charCodeAt(i)
 }
 if(!zip)return bytes.buffer
 return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
}
// Let the browser decode and evict idle city panels. Do not pin a second RGBA
// canvas for every district. Only the header must be available for scene setup.
async function preload13(){
 pictures13={}
 await Promise.all(Object.entries(panels13).map(([n,data])=>new Promise((ok,fail)=>{
  const im=pictures13[n]=new Image()
  im.onload=()=>{im.onload=im.onerror=null;ok()}
  im.onerror=()=>fail(Error('Missing district plate '+n))
  im.src='data:image/jpeg;base64,'+data
 })))
}
