// Run with node ward86_test.mjs. No renderer required.
import {ward86} from './ward86.mjs'

const ok=(v,msg='ward assertion')=>{if(!v)throw Error(msg)}
const close=(a,b,t=1e-7)=>ok(Math.abs(a-b)<t,a+' != '+b)
let trips=0,frames=0
const eps=1e-8
function inspect(w){
    ++frames
    const {x,z,y,level,height,door}=w
    ok(level>=0&&level<=2&&door>=0&&door<=1)
    ok(height>=-eps&&height<=8.8+eps)
    if(door>eps)close(height/4.4,Math.round(height/4.4))
    if(!w.moving())close(door,1)
    if(w.inside())close(y,height)
    else close(y,level*4.4)
    if(w.exit)ok(level===0&&z===0&&w.target===-1&&w.station()===-1)
    if(z<3.67-eps){
        ok(level===0&&z>=0&&Math.abs(x)<=(z>2.78+eps ? .88 : 1.08)+eps)
        return
    }
    ok(x>=-.93-eps&&x<=8.93+eps)
    if(z>11.78+eps&&x>2.78+eps&&x<6.02-eps){
        if(z<12.22-eps)ok(!w.moving()&&x>=3.62-eps&&x<=5.18+eps)
        else ok(x>=3.22-eps&&x<=5.58+eps&&z<=15.28+eps)
        close(y,height)
    }else ok(z<=14.58+eps)
    if(z>5.58+eps&&z<9.02-eps)ok(x>=.42-eps&&x<=7.58+eps)
    if(x>6.08+eps&&z<10.22-eps){
        ok(level!==2||w.access)
        ok(z<=9.78+eps)
        if(x<6.52-eps)ok(z>=6.32-eps&&z<=8.28+eps)
    }
}
function checkpoint(w){
    const r=ward86(),s=w.save()
    r.access=w.access
    ok(s.length===24&&r.load(s)&&r.save()===s&&r.target===-1)
    ok(r.level===w.level&&r.moving()===w.moving()&&r.exit===w.exit)
    for(const k of ['x','z','y','height','door'])close(w[k],r[k],.00006)
    inspect(r)
}
function trip(w,i,hz){
    ok(w.guide(i))
    for(let n=0;n<hz*35&&w.target!==-1;++n){
        const {x,z,y}=w
        w.tick(1/hz)
        ok(Math.hypot(w.x-x,w.z-z)<=2.8/hz+eps)
        ok(Math.abs(w.y-y)<=3.44/hz+eps)
        inspect(w)
        if(n%hz===0)checkpoint(w)
    }
    ok(w.target===-1&&(i===6?w.exit:w.station()===i))
    checkpoint(w)
    ++trips
}
function manual(){
    const w=ward86()
    ok(w.save()==='w000004e200157c00000896e')
    ok(!w.request(2)&&!w.call()&&!w.guide(-1)&&!w.guide(7)&&!w.guide(5))
    w.tick(1,3,0)
    w.tick(2,0,6)
    close(w.x,1.08,.026);close(w.z,2.78,.026)
    w.tick(.5,-w.x,0);w.tick(2,0,-5)
    ok(w.exit&&!w.guide(1)&&w.save()==='w000104e200000000000517d')
    w.reset()
    ok(w.load('w02200fa001b58000000c9de')&&w.call())
    w.tick(3.2)
    close(w.height,4.4);close(w.y,0);close(w.door,0)
    w.tick(.2,0,3)
    close(w.z,11.78,.026)
    ok(!w.inside()&&!w.request(1))
    checkpoint(w)
    w.tick(4)
    ok(!w.moving()&&w.call())
    w.tick(1,0,2)
    ok(w.inside()&&!w.request(-1)&&!w.request(0)&&!w.request(3))
    ok(w.load('w00000fa0020f5800000b66f')&&w.request(2))
    w.tick(.4);close(w.door,.5);close(w.height,0)
    ok(!w.call()&&!w.request(1))
    w.tick(2.8)
    close(w.height,4.4);close(w.y,4.4)
    ok(w.save()==='w00200fa0020f584e200efa2')
    ok(w.guide(3))
    w.tick(.1,6,-7)
    ok(w.target===-1&&w.inside()&&w.moving())
    close(w.z,12.22,.026);close(w.x,5.58,.026)
    w.tick(4)
    ok(!w.moving()&&w.level===2&&w.door===1)
    trip(w,4,60)
    w.tick(2,9,0);close(w.x,6.08,.026)
    ok(!w.guide(5))
    w.access=true
    w.tick(1,4,0);close(w.x,7.58,.026)
    w.tick(1,0,4);close(w.z,9.78,.026)
    w.tick(1,-4,0);close(w.x,6.52,.026)
    trip(w,5,60)
    ok(w.save()==='w22201656c11d2800000e784')
    trip(w,6,60)
    w.reset()
    ok(!w.access&&!w.load('w22201656c11d2800000e784'))
}
function malformed(){
    const w=ward86()
    ok(w.load('w00200fa0020f584e200efa2')&&w.guide(0))
    const before=w.save()
    // Recomputed checksums on impossible stories, doors, feet and clocks.
    for(const s of ['','w','w00200fa0020f584e200efaf',
        "w000004e200000000000739e","w0000071480753000000fa32","w111004e200271000000e8db",
        "w2220148200f2300000072ab","w000013e5c1863c0000070a1","w00001770011d2800000fdb6",
        "w000005dc011d280000016d1","w10000fa001fbd00000079c2","w00100fa001d4c000000ccad",
        "w00100fa0020f58753008a15","w00000fa0020f5802710b993","w01200c35009c4009c405c9b",
        "w000106f5411d2800000df43","w00000fa00255a80000079f1","w00000d6741d4c0000009460",
        "w0000061a823ab400000623f","w00001abbc0bb8000000255a","w0000079180426800000e138",
        "w0000027d80bb8000000e390"
    ])ok(!w.load(s)&&w.save()===before&&w.target===0)
    ok(w.load(before)&&w.target===-1)
    w.tick(4)
    ok(w.level===2&&w.inside())
    w.z=NaN
    ok(w.save()==='')
}
manual();malformed()
for(const hz of [24,60,144]){
    for(let from=0;from<6;++from)for(let to=0;to<7;++to){
        const w=ward86()
        w.access=true
        trip(w,from,hz)
        trip(w,to,hz)
    }
    // Both rear alcoves, the central divider, doorway edges, bridge,
    // occupied and empty lift journeys, and an upper floor without a car.
    for(const s of [
        "w00000785006c9800000009f","w0000029cc0d9f8000006a8f","w1220029cc08f5c0000026db",
        "w211013ba011d280000019b6","w2220029cc2398800000abb0","w11101aaf423988000001b17",
        "w11101aaf417e08000004248","w00001aaf408f5c00000d622","w000014cd017e0800000a6b4",
        "w000013ba018f3800000341a","w22200db881db64000006ed2","w11100cbe8254e0000001356",
        "w00201281820f583a980c897","w21200bab8239880c3502a8a"
    ])for(let i=0;i<7;++i){
        const w=ward86()
        ok(w.load(s))
        if(i===5)w.access=true
        trip(w,i,hz)
    }
}
console.log(trips+' guided walks, '+frames+' checked states')
