// Bundle just the route study so opening the saved HTML needs no server.
// Modules retain their own scopes. Unsupported imports fail at pack time.
export function assemble63(read){
 const seen=new Set(),modules=[]
 function add(path){
  if(!/^[a-z]+(?:5[5-9]|6[013])\.mjs$/.test(path))throw Error('Unknown file '+path)
  const id=path.slice(0,-4)
  if(seen.has(path))return id
  seen.add(path)
  const src=read(path)
  const names=Array.from(src.matchAll(/^export (?:function\*?|const) (\w+)/gm),m=>m[1])
  const body=src.replace(/^import (\{[^}]+\}) from '\.\/(.+?)'$/gm,
   (_,group,path)=>'const '+group+'=$'+add(path)).replace(/^export /gm,'')
  if(/^(?:import|export)\b/m.test(body)||/<\/script/i.test(body))throw Error('Unsafe module '+path)
  modules.push('const $'+id+'=(()=>{\n'+body+'\nreturn {'+names.join(',')+'}\n})()')
  return id
 }
 add('ride63.mjs')
 const template=read('coach63.html')
 const marker='/* ROUTE FOUR */'
 if(template.split(marker).length!==2)throw Error('Invalid window')
 const packed=template.replace(marker,()=>"'use strict'\n"+modules.join('\n')+'\n$ride63.ride63(document,window)')
 const atlas=read('glass63.b64').trim()
 if(!/^\/9j\/[A-Za-z0-9+/=]+$/.test(atlas))throw Error('Missing coach artwork')
 return packed.replace('__FOUR_ART_63__',()=> 'data:image/jpeg;base64,'+atlas)
}
