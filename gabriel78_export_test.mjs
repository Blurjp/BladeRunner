// node --test gabriel78_export_test.mjs
// Set GABRIEL78_DIR to the built Gannet67 directory to test binary delivery.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {join} from 'node:path'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {captureGabriel78,verifyGabriel78,shoulder78,parts78} from './gabriel78_export.mjs'

const assembled=captureGabriel78()
const report=verifyGabriel78(assembled)
const {body,head,arm}=assembled
const row=(data,key)=>data.rows.find(r=>r.name.endsWith('_'+key))

test('The same bench anchor places all three parts and the feet land 58 cm below it',()=>{
 const labels=new Set(),slots=new Set(),textures=new Set()
 for(const [part,data] of Object.entries(assembled)){
  const {meta}=data
  assert.equal(meta.part,part)
  assert.deepEqual(data.origin,[0,0,0])
  assert.deepEqual(meta.forward_ue,[0,1,0])
  assert.deepEqual(meta.placement_ue_cm,[-3316,-2659.3,1878.7])
  assert.equal(meta.placement_yaw_deg,180)
  assert.equal(meta.eye_height_m,.761)
  assert.deepEqual(meta.eye_cm,head.meta.eye_cm)
  assert.deepEqual(meta.punch_cm,arm.meta.punch_cm)
  labels.add(data.label)
  for(const slot of Object.keys(data.mats))slots.add(slot)
  for(const texture of Object.keys(data.images))textures.add(texture)
 }
 assert.equal(labels.size,3);assert.equal(slots.size,12);assert.equal(textures.size,10)
 assert.equal(body.rows.length+head.rows.length+arm.rows.length,45)
 for(const side of ['Minus','Plus']){
  const sole=row(body,'Work_shoe_'+side+'_Twill').xyz
  assert.ok(Math.abs(Math.min(...sole.map(v=>v[2]))+.58)<1e-5)
 }
 assert.ok(report.head.ue_bounds_cm[1][2]>90)
 assert.equal(report.body.controls,2);assert.equal(report.arm.controls,4)
})

test('Eyes, fitted lenses, metal rims and moving lips remain together under the head transform',()=>{
 const names=['portrait','articulation','Eye_Plus','Eye_Minus','head_Polished_fittings','head_Glass']
 for(const key of names){
  assert.ok(row(head,key),key)
  assert.ok(!row(body,key)&&!row(arm,key),key)
 }
 const mouth=row(head,'articulation')
 assert.ok(mouth.shapes.Vowel.some((v,i)=>mouth.xyz[i][2]-v[2]>.006))
 const lens=row(head,'head_Glass')
 assert.equal(lens.mat,'GH_Glass');assert.equal(head.mats[lens.mat].opacity,.082)
 assert.ok(!lens.shapes.Blink&&!lens.shapes.Vowel)
 for(const side of ['Minus','Plus']){
  const eye=row(head,'Eye_'+side)
  assert.ok(eye.shapes.Blink.some((v,i)=>eye.xyz[i][2]-v[2]>.004))
  assert.ok(row(head,'Lid_'+side+'_Plus').shapes.Blink)
 }
 for(const key of ['Hand_Plus_Skin','Punch_lever_Plus_Polished_fittings','Punch_lever_Minus_Polished_fittings','Vega_ticket_punch_Polished_fittings']){
  assert.ok(row(arm,key)?.shapes.Reach,key)
  assert.ok(!row(body,key)&&!row(head,key))
 }
})

test('Shoulder pitch keeps cloth overlapping on 25 transverse slices through the joint',()=>{
 for(const pitch of [-5,-2.5,0,2.5,5]){
  const overlap=shoulder78(assembled,pitch)
  assert.ok(overlap>1&&overlap<6,'Minimum overlap at '+pitch+' degrees is '+overlap+' cm')
 }
 // Prove the seam test fails with a detached sleeve, even if other arm
 // geometry such as the punch is in its original position.
 const sleeve=row(arm,'Worn_shoulder_Plus_Twill')
 const detached={...sleeve,xyz:sleeve.xyz.map(([x,y,z])=>[x+.09,y,z])}
 const separated={body,arm:{...arm,rows:arm.rows.map(r=>r===sleeve?detached:r)}}
 assert.ok(shoulder78(separated,-5)<0)
})

test('Misplaced joints, opaque lenses, missing faces and corrupted maps are rejected',()=>{
 const rejected=(part,change)=>assert.throws(()=>verifyGabriel78({
  ...assembled,[part]:{...assembled[part],...change}
 }),/Gabriel Vega/)
 rejected('body',{origin:[0,-.58,0]})
 rejected('head',{meta:{...head.meta,rotation_pivot_cm:[0,0,0]}})
 rejected('head',{mats:{...head.mats,GH_Glass:{...head.mats.GH_Glass,opacity:1}}})
 rejected('body',{images:{}})
 rejected('arm',{rows:arm.rows.filter(r=>r!==row(arm,'Hand_Plus_Skin'))})
 rejected('head',{rows:head.rows.filter(r=>r!==row(head,'articulation'))})
})

if(process.env.GABRIEL78_DIR)test('The packed assembly, three FBXs, GLBs and detail maps agree with the rig',()=>{
 const hash=data=>createHash('sha256').update(data).digest('hex')
 for(const [part,{label,model}] of Object.entries(parts78)){
  const read=file=>readFileSync(join(process.env.GABRIEL78_DIR,label,file))
  const manifest=JSON.parse(read('manifest.json'))
  assert.deepEqual(Object.keys(manifest),[model])
  const info=manifest[model],fbx=read(model+'.fbx'),glb=read(model+'.glb')
  assert.equal(fbx.toString('ascii',0,18),'Kaydara FBX Binary')
  assert.equal(info.fbx_sha256,hash(fbx));assert.equal(glb.toString('ascii',0,4),'glTF')
  assert.ok(read(model+'.blend').length>10000)
  if(part==='body')assert.ok(read('Gabriel_Assembly.blend').length>100000)
  assert.deepEqual(info.three_origin_xyz,[0,0,0]);assert.equal(info.floor_z_m,0)
  assert.equal(info.axis,'Blender XYZ = game X, -Z, Y relative to origin')
  assert.equal(info.triangles,report[part].triangles)
  assert.deepEqual(info.rotation_pivot_cm,assembled[part].meta.rotation_pivot_cm)
  const doc=JSON.parse(glb.toString('utf8',20,20+glb.readUInt32LE(12)))
  assert.deepEqual(doc.materials.map(m=>m.name).sort(),Object.keys(info.materials).sort())
  const keys=new Set(doc.meshes.flatMap(m=>m.extras?.targetNames??[]))
  assert.deepEqual([...keys].sort(),[...info.shape_keys].sort())
  for(const name of Object.keys(assembled[part].images)){
   const png=read(name)
   assert.equal(info.map_sha256[name],hash(png));assert.equal(png.toString('ascii',1,4),'PNG')
   assert.equal(png.readUInt32BE(16),128);assert.equal(png.readUInt32BE(20),128)
  }
 }
})
