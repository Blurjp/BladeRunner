// Run with node crossing85_test.mjs. No engine or external packages required.
import {crossing85,stop85} from './crossing85.mjs'

const ok = (v,msg='crossing assertion') => { if (!v) throw new Error(msg) }
const close = (a,b,e=1e-7) => ok(Math.abs(a-b)<e, String(a)+' != '+String(b))
const eps=1e-8
let walks=0, frames=0
function inspect(c) {
  frames++
  for(const k of ['speed','progress','stern','bow']) ok(c[k]>=0 && c[k]<=1,k)
  ok(c.stern*c.bow===0)
  if(c.speed>eps) ok(c.bow<eps && c.stern<eps)
  if(c.stern>eps) close(c.progress,0)
  if(c.bow>eps) close(c.progress,1)
  const a=Math.abs(c.x), d=c.z-c.progress*22
  if(c.exit) {ok(!c.onboard() && !c.moving() && c.target===-1 && c.near()===-1);close(c.z,0);return}
  if(c.onboard()) {
    ok(a<=1.22+eps && d>=-eps && d<=8+eps)
    if(d<.36-eps) ok(a<=.72+eps && !c.moving() && c.stern===1)
    if(d>7.64+eps) ok(a<=.72+eps && c.atSchool())
  } else {
    ok(c.atSchool() && c.z>=30-eps && c.z<=40.56+eps && a<=5.55+eps)
    if(c.z<30.36-eps) ok(a<=.72+eps)
    if(c.z>32.06+eps && c.z<34.54-eps) ok(a<=2.81+eps)
    if(c.z>38.38+eps) ok(a>=2.69-eps)
  }
}
function checkpoint(c) {
  const encoded=c.save(), r=crossing85()
  ok(encoded.length===22 && r.load(encoded) && r.save()===encoded)
  ok(r.target===-1 && r.exit===c.exit && c.moving()===r.moving())
  close(c.x,r.x,.00006); close(c.z,r.z,.0001)
  inspect(r)
}
function journey(c,goal,hz) {
  ok(c.guide(goal))
  for(let n=0;c.target>=0 && n<50*hz;n++) {
    const x=c.x, p=c.progress, z=c.z-22*p
    c.tick(1/hz)
    const distance=Math.hypot(c.x-x,c.z-22*c.progress-z)
    ok(distance<=2.8/hz+eps && Math.abs(c.progress-p)*22<=3.75/hz+eps)
    inspect(c)
    if(n%hz===0) checkpoint(c)
  }
  ok(c.target===-1 && (goal===5?c.exit:c.near()===goal),'guide did not arrive')
  const m=stop85(goal)
  close(c.x,m.x);close(c.z,m.z+(goal<2?22*c.progress:0))
  checkpoint(c);walks++
}
function manual() {
  const c=crossing85()
  ok(c.save()==='c00ea60012c0000000b4ba')
  ok(!c.guide(-1) && !c.guide(6) && !c.guide(1.2))
  c.x=.6
  c.tick(.1,0,-.3)
  ok(!c.depart() && !c.exit)
  c.tick(.3,0,-.6)
  ok(c.exit && !c.depart() && !c.guide(0))
  c.reset()
  ok(c.depart() && !c.depart())
  c.tick(.55)
  close(c.stern,.5);close(c.progress,0)
  c.tick(6.05)
  close(c.speed,1);close(c.progress,.5)
  ok(c.save()==='c10ea60012c00a12208e8b')
  checkpoint(c)
  c.tick(6.6)
  ok(c.atSchool() && c.save()==='c20ea60012c000000070bc')
  ok(c.depart())
  c.tick(6.6)
  ok(c.save()==='c30ea60012c00a12204a8d')
  c.tick(6.6);c.tick(.25,0,-1)
  ok(c.exit && c.save()==='c40ea6000000000000ed30')
  c.reset()
  ok(c.depart() && c.guide(4))
  c.tick(2,8,11)
  ok(c.moving() && c.target===-1 && c.onboard())
  close(c.x,1.22,.026);close(c.z-c.progress*22,7.64,.026)
  c.tick(12)
  c.tick(.5,0,2)
  ok(c.onboard(),'closed jamb')
  c.tick(.5,-c.x,0)
  c.tick(1,0,3.7)
  ok(!c.onboard() && !c.depart(),'walk into school')
  c.tick(2,7,0);close(c.x,2.81,.026)
  c.tick(4,-10,0);close(c.x,-2.81,.026)
  c.tick(1,-c.x,0)
  c.tick(4,0,12);close(c.z,38.38,.026)
  c.tick(4,0,-14)
  ok(c.onboard() && c.depart())
  c.tick(14)
  ok(!c.exit)
  c.tick(3,0,-12);ok(c.exit)
}
function malformed() {
  const bad=['','c','c00ea60012c0000000b4bb',
    // Valid checksums on invalid positions, clock and door combinations.
    'c0106e4004b0000000bc9e','c111ad000fa00186a09ed9','c10ea6012ad40186a0089b',
    'c10ea60055f014244059b8','c20ea6013a74002710a0be','c2075301adb0000000081b',
    'c215f901adb0000000cfed','c20ea602981000000035ae','c2109a013a100000001899',
    'c30ea601adb0000000b8a1','c40ea60010680000004591','c00ea6000000000000752c']
  const c=crossing85()
  c.guide(2);c.tick(4)
  const before=c.save()
  for(const raw of bad) ok(!c.load(raw) && c.save()===before && c.target===2)
  ok(c.load(before) && c.target===-1)
  c.tick(17);ok(c.atSchool() && c.onboard())
  c.z=NaN;ok(c.save()==='')
}
manual();malformed()
for(const hz of [24,60,144]) {
  for(let from=0;from<5;from++) for(let to=0;to<6;to++) {
    const c=crossing85()
    journey(c,from,hz)
    journey(c,to,hz)
  }
  for(const raw of ['c21a1f82d5000000008634','c2032c816378000000768f',
    'c21a1f820b70000000492e','c2032c8188f8000000c0c3','c21a1f81e9d8000000f7ea',
    'c210680138800000002403','c20ea6027fd80000001013','c20ea6014690000000d648']) {
    for(let to=0;to<6;to++) {
      const c=crossing85();ok(c.load(raw));checkpoint(c)
      journey(c,to,hz)
    }
  }
  const c=crossing85()
  ok(c.depart());c.tick(3);journey(c,5,hz)
  c.reset();ok(c.depart());c.tick(14);ok(c.depart());c.tick(4);journey(c,3,hz)
}
console.log(walks+' crossings and walks, '+frames+' checked states')
