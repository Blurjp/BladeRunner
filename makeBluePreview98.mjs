import {readPlates98} from './readPlates98.mjs'
// Reproduce the portable preview when Node packages are unavailable.
// Only the archived V75 dependency block is reused. All V98 scenes,
// story, controller and shell come from editable modules.
// For normal development use npm run build and packBlue98.mjs instead.
import {readFileSync,writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
const read=name=>readFileSync(name,'utf8').replaceAll('\r\n','\n')
const bindings="works75:xl,stops75:dp,sites75:rd,imprint75:cf,quiet74:Qa,revisit73:DV,deck71:LV,directStart71:Pp,stops71:md,read73:so,meet73:jf,choose73:I2,available73:Gf,addresses73:b2,destination73:gd,directStart73:Wf,stops73:Kp,ticket73:T2,mountLesson71:k2,makeStreetSound64:_E,traffic64:CA,flow64:ju,reset64:rh,safeCar64:sh,drive64:Xw,walk64:vA,exit64:Zw,bound64:Vs,clear64:dr,begin64:xh,sites64:Mh,fleet64:Kr,profile65:gp,rooms65:Vp,directStart65:wp,directStart67:Dp,directStart68:Gp,directStart69:Qp,driving69:Ih,curb69:Ad,bay69:jp,bays69:Er,directStart70:Yp,stops70:fd,hire69:xV,stamp69:iq,loadHire69:nq,taxi69:oq,reservation69:XA,directStart66:Bp,actors66:Cp,freshFlight66:bh,validFlight66:Rp,fly66:h2,setCourse66:l2,pads66:qi,clearance66:Ip,stepAt66:NA,atPort:fn,floors65:Wi,migrateWalk73:aV,elevation:hh,freshTransit:ws,cab:Bo,here:Ar,inCab:ch,validTransit:Zu,stepTransit:Lc,travelPlan:GA,advance:Ku,coach:aq,makeAlma75:W3,makeDepot75:J3,shots75:cA,makeHatch73:Y3,makeNell73:z3,makeDressing73:tw,shots73:bu,makeBridge71:sw,makeMariner71:lw,makePalmer70:hw,makeRepair70:pw,signals69:Ew,rainFinish68:Mw,makePearl68:Iw,makeSocket68:Tw,makeWindow67:kw,makeBakehouse67:Uw,cue66:Bw,sample66:Nw,mountWake66:Dw,makeHorizon66:Ww,boom66:c2,makeCockpit66:Jw,makeSkyports66:Pw,roofMaps66:nE,makeGate65:hE,makeKit65:fE,makeMist65:mE,makeLifts65:ew,makeTowers65:kE,makeQuay65:RE,makeActors65:CE,craft19:vE,makeCrowd64:NE,pavement64:Vw,cityEnv64:yw,dice64:ca,makeFreight64:QE,makeInterceptor64:YE,makeShops64:KE,older:SE,makeCurb64:vg,paint64:Yo,batched64:yA,T:{RingGeometry:ru,DataTexture:fi,RGBAFormat:1023,LinearMipmapLinearFilter:1008,Ray:Jd,Group:Jt,Mesh:Pt,Color:Nt,BufferGeometry:_t,MeshStandardMaterial:Yt,PointLight:Yn,PlaneGeometry:ai,Vector3:He,MeshBasicMaterial:Gt,BoxGeometry:ei,CylinderGeometry:oi,SphereGeometry:An,TorusGeometry:vi,CanvasTexture:Vi,Texture:bo,Float32BufferAttribute:It,Object3D:Xt,InstancedMesh:Mi,InstancedBufferGeometry:Qs,InstancedBufferAttribute:ra,LineSegments:Yd,LineBasicMaterial:ic,HemisphereLight:lu,DirectionalLight:sc,SpotLight:cu,Quaternion:Pi,Euler:aa,ShaderMaterial:$i,WebGLRenderTarget:Xn,Vector2:Wt,OrthographicCamera:jl,HalfFloatType:ko,UnsignedByteType:uo,WebGLRenderer:oA,PCFShadowMap:Wl,Scene:Wd,PerspectiveCamera:Zn,FogExp2:jd,Sprite:Nl,SpriteMaterial:Ls,AdditiveBlending:_n,DoubleSide:2,RepeatWrapping:Si,SRGBColorSpace:'srgb',LinearFilter:1006},endings75:['name','delay','erase','share']"
function link98(read,bind,hook=''){
 const parent=read('play/Third_Weight.html'),start=parent.indexOf('/*! The MIT License'),end=parent.lastIndexOf('var Jn={...b2,...dp}')
 if(start<0||end<start||!parent.slice(start,end).includes('var dp={desk75:'))throw Error('V75 runtime not found')
 const prefix=parent.slice(start,end)
 const code=[]
 for(const file of ['house76','echo77','chime78','undertow79','needle80','sounding81','pickups81','launch81','forward82','sorter82','visitor83','springs83','home84','passenger84','spool84','wharf84','crossing85','manifest85','wharf85','ferry85','crew85','ward86','relief86','wharf86','infirmary86','route98','window87','signature88','towel89','reel90','sole91','key92','carrier92','bed93','reed94','hydro94','place95','answer96','wax97','call97','blue98','name99','present100','horizon98','line88','postwalk89','promenade90','breakwater91','soundings92','linnet93','glassbridge94','causeway95','lane96','stairs97','waterline98','plates98','print98','swatch80','fittings80','saltglass79','tin78','salt79','stubs77','gabriel77','vega76','tide76','passage84','district79','frontage79','lens98','rill98']){
  const raw=file==='plates98'?'export const plates98='+JSON.stringify(readPlates98()):read(file+'.mjs')
  let names=[...raw.matchAll(/^export (?:const|function) (\w+)/gm)].map(m=>m[1])
  if(file==='district79') names=names.filter(k=>k!=='batched64')
  const params=[...raw.matchAll(/^import \{([^}]+)\}/gm)].flatMap(m=>m[1].split(',').map(k=>k.split(' as ').at(-1).trim()))
  if(raw.includes("import * as T"))params.push('T')
  if(raw.includes('import coach from'))params.push('coach')
  const body=raw.replace(/^import .*$/gm,'').replace(/^export \{.*$/gm,'').replace(/^export /gm,'')
  code.push('Object.assign(base, (({'+params.join(',')+'})=>{\n'+body+'\n;'+(file==='rill98'?hook:'')+'\nreturn {'+names.join(',')+'}\n})(base));\n')
 }
 const main=';((base)=>{\n"use strict";\n'+code.join('')+'})({'+bind+"});\n})();"
 const script=prefix+main.replace(/<\/script/gi,'<\\/script')
 return read('blue98.html').replace('/* RAIN BUNDLE */',()=>script).replace(/[ \t]+$/gm,'')
}
export {read,bindings,link98}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
const page=link98(read,bindings)
const file='play/The_Blue_Hour.html'
if(process.argv.includes('--check')){
 if(read(file)!==page)throw Error('Stale preview')
}else writeFileSync(file,page)
}
