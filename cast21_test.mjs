// Run with node cast21_test.mjs. Exercises the six real source rigs and
// geometry, without a browser, generated HTML, or a network connection.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import * as T from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {clone} from 'three/examples/jsm/utils/SkeletonUtils.js'
const read=f=>fs.readFileSync(new URL(f,import.meta.url),'utf8')
const defs=JSON.parse(read('cast21.json')),actors=[]
for(const [i,name] of [[0,'Eli'],[3,'Lev'],[4,'Jett']]){
 const file=Buffer.from(fs.readFileSync(new URL(name+'.glb',import.meta.url)))
 const len=file.readUInt32LE(12),meta=JSON.parse(file.subarray(20,20+len))
 delete meta.textures;delete meta.images;delete meta.materials;delete meta.meshes[0].primitives[0].material
 file.fill(32,20,20+len);Buffer.from(JSON.stringify(meta)).copy(file,20)
 const raw=await new GLTFLoader().parseAsync(file.buffer.slice(file.byteOffset,file.byteOffset+file.length),'')
 actors[i]=raw.scene
 raw.scene.animations=raw.animations
 raw.scene.traverse(v=>{if(v.isSkinnedMesh)actors[i].userData.skin=v})
}
T.TextureLoader.prototype.load=function(url,ready){assert(fs.existsSync(new URL(url,import.meta.url)));ready();return new T.Texture()}
const old=read('v11base.js'),src=read('actor21.js').replace(/^import .*$/m,'')
const cloth=old.slice(old.indexOf('function tailor('),old.indexOf('// Depth-based',old.indexOf('function tailor('))>0?old.indexOf('// Depth-based',old.indexOf('function tailor(')):old.indexOf('\n}',old.indexOf('function tailor('))+2)
const entry=new Function('T','actors','speakers21','RoundedBoxGeometry','floorArt20','clamp','silent','V',cloth+'\n'+src+'\nreturn [castSlots21,castPerson21]')
const silent={open:0,wide:0,round:0,close:0}
const [slots,cast]=entry(T,actors,defs,RoundedBoxGeometry,i=>'visuals20/'+i+'.jpg',T.MathUtils.clamp,silent,T.Vector3)
for(const [i,spec] of defs.entries()){
 const base=actors[spec.base],{skin:srcSkin}=base.userData
 const sourcePos=srcSkin.geometry.attributes.position.array.slice()
 const sourceJaw=srcSkin.geometry.morphAttributes.position[srcSkin.morphTargetDictionary.JawOpen].array.slice()
 base.userData={};const o=clone(base);base.userData.skin=srcSkin
 let skin
 o.traverse(b=>{if(b.isSkinnedMesh)skin=b})
 skin.geometry=skin.geometry.clone();skin.material=skin.material.clone()
 skin.userData.identity19={id:slots[i]}
 skin.geometry.setAttribute('portraitCoords19',new T.BufferAttribute(new Float32Array(spec.vertices*3),3))
 skin.geometry.setAttribute('tint19',new T.BufferAttribute(new Float32Array(spec.vertices*2),2))
 const owned=new Set(),r={own:x=>{owned.add(x);return x}}
 const p={o,skin,id:0}
 cast(r,p,i);assert(await p.ready21);assert.equal(p.id,0);assert.equal(p.caller21,24+i)
 const {mapped,mouth}=skin.userData.identity21;assert(mapped>1400);assert(mouth>60)
 const shader={uniforms:{},fragmentShader:T.ShaderLib.standard.fragmentShader,vertexShader:T.ShaderLib.standard.vertexShader}
 skin.material.onBeforeCompile(shader)
 assert(shader.fragmentShader.includes('span21')&&shader.vertexShader.includes('mouth21'))
 const g=skin.geometry,a=g.attributes.position,b=srcSkin.geometry.attributes.position
 let changed=0,reverse=0
 for(let k=0;k<a.count;k++){
  const d=new T.Vector3().fromBufferAttribute(a,k).distanceTo(new T.Vector3().fromBufferAttribute(b,k))
  assert(Number.isFinite(d)&&d<.035);if(d>0)changed++
 }
 const norm=(a,k)=>{
  const get=j=>new T.Vector3().fromBufferAttribute(a,g.index.getX(j))
  return get(k+1).sub(get(k)).cross(get(k+2).sub(get(k)))
 }
 for(let k=0;k<g.index.count;k+=3)if(norm(a,k).dot(norm(b,k))<-1e-19)reverse++
 assert.equal(reverse,0)
 const mix=new T.AnimationMixer(o),clip=mix.clipAction(base.animations.find(x=>x.name==='Talk'))
 clip.play()
 let mx=0
 for(let f=0;f<72;f++){
  const vis={open:Math.sin(f/18*Math.PI)**2*.76,round:f<25?.68:0,wide:f>=25?.4:0,close:0}
  mix.update(1/24);p.garment(1/24,0,0,vis);o.updateMatrixWorld();skin.skeleton.update()
  mx=Math.max(mx,skin.morphTargetInfluences[skin.morphTargetDictionary.JawOpen])
  assert.equal(shader.uniforms.voice21.value.x,vis.open)
 }
 assert(mx>.7&&changed>7000)
 p.garment(0,0,0,silent);assert.equal(skin.morphTargetInfluences[skin.morphTargetDictionary.JawOpen],0)
 assert.deepEqual(srcSkin.geometry.attributes.position.array,sourcePos)
 assert.deepEqual(srcSkin.geometry.morphAttributes.position[srcSkin.morphTargetDictionary.JawOpen].array,sourceJaw)
 o.traverse(mesh=>{if(mesh.isMesh)assert(mesh.geometry.attributes.position.array.every(Number.isFinite))})
 console.log(spec.name,{changed,mapped,mouth,reverse,peak:mx})
 for(const o of owned)o.dispose()
}
