// Run with node route88_test.mjs. No engine or rendering dependencies.
import {route88} from './route88.mjs'

const ok=(v,msg='route assertion')=>{if(!v)throw Error(msg)}
const close=(a,b,t=1e-7)=>ok(Math.abs(a-b)<t,a+' != '+b)
const eps=1e-8
let trips=0,frames=0
function inspect(b){
    ++frames
    const {x,z,progress,door,speed}=b
    ok(x>=0&&x<=211.78+eps&&progress>=0&&progress<=1)
    ok(speed>=0&&speed<=1&&door>=0&&door<=1)
    if(speed>eps)close(door,0)
    if(door>eps)close(progress,Math.round(progress))
    if(!b.moving())close(door,1)
    if(b.exit)ok(x===0&&b.station()===-1&&b.target===-1)
    if(z>1.23+eps){
        const u=Math.abs(x-9-144*progress)
        if(z<2.41-eps)ok(u<=.78+eps&&!b.moving())
        else ok(b.onboard()&&u<=4.78+eps&&z<=3.49+eps)
    }else if(x>=164&&z< -1.23-eps){
        if(z<=-9.22+eps)ok(x>=172.22-eps&&x<=206.78+eps&&z>=-15.24-eps)
        else ok(Math.min(Math.abs(x-178),Math.abs(x-201))<=.78+eps)
    }else if(z< -1.23-eps){
        const d=Math.min(Math.abs(x-9),Math.abs(x-135),Math.abs(x-153))
        ok(z>=-9.18-eps&&d<=(z>-1.67+eps ? .78 : 5.78)+eps)
    }else if(b.wet&&x>54.78+eps&&x<100.22-eps)ok(z>=.22-eps)
}
function checkpoint(b){
    const s=b.save(),r=route88()
    r.wet=b.wet
    ok(s.length===25&&r.load(s)&&r.save()===s&&r.target===-1,s)
    ok(r.moving()===b.moving()&&r.exit===b.exit&&r.onboard()===b.onboard())
    close(r.x,b.x,.00014);close(r.z,b.z,.00006)
    for(const k of ['progress','door','speed'])close(r[k],b[k],.00002)
    inspect(r)
}
function trip(b,i,hz){
    ok(b.guide(i))
    for(let n=0;n<hz*147&&b.target>=0;++n){
        const {x,z,progress}=b
        const aboard=b.onboard()
        b.tick(1/hz)
        const bus=144*(b.progress-progress)
        ok(Math.abs(bus)<=13.5/hz+eps)
        ok(Math.hypot(b.x-x-(aboard?bus:0),b.z-z)<=2.8/hz+eps)
        inspect(b)
        if(n%hz===0)checkpoint(b)
    }
    ok(b.target===-1)
    if(i<6||i>=9)ok(b.station()===i)
    else if(i===6)ok(b.exit)
    else{close(b.x,i===7?9:153);close(b.z,.65)}
    checkpoint(b);++trips
}
function manual(){
    const b=route88()
    ok(b.save()==='r00000157c186a000000061b9')
    ok(!b.call()&&!b.depart()&&!b.guide(-1)&&!b.guide(15))
    b.tick(.3,-1,0)
    ok(b.exit&&b.save()==='r001000000186a0000000ca08'&&!b.guide(1))
    b.reset()
    ok(b.load('r000018a88186a00000000e3f'))
    b.tick(1,0,3);close(b.z,1.23,.026)
    b.tick(2,0,-4);close(b.z,-1.23,.026)
    ok(b.load('r000015f901a0040000007566')&&b.call())
    b.tick(1,0,-12);close(b.z,-9.18,.026)
    b.tick(1,-8,0);close(b.x,3.22,.026)
    b.tick(2,0,11);close(b.z,-1.67,.026)
    trip(b,0,60)
    ok(b.save()==='r000015f90034bc000000cf94')
    b.tick(5,0,10.4)
    ok(b.onboard()&&!b.depart())
    b.tick(1,0,1.2)
    ok(b.depart()&&!b.depart()&&!b.call())
    b.tick(.45);close(b.door,.5);close(b.progress,0)
    b.tick(10.45)
    close(b.progress,.5);close(b.speed,1);close(b.x,81)
    ok(b.save()==='r11000c3501f9dc10a1d0e65e')
    ok(b.guide(5));b.tick(.2,8,-10)
    ok(b.target===-1&&b.moving())
    close(b.z,2.41,.026);close(b.x-9-144*b.progress,4.78,.026)
    checkpoint(b);b.tick(15)
    ok(b.load('r2001758901f9dc00000013ac')&&b.depart())
    b.tick(10.9);ok(b.save()==='r31000c3501f9dc10a1d0931c')
    b.tick(10.9);ok(b.save()==='r000015f901f9dc0000009045')
    b.tick(1,0,-2.3)
    // Walk all 144 metres. The vehicle stays behind until called.
    b.tick(35,72,0);b.tick(35,72,0)
    ok(b.save()==='r0001758901a0040000004c0f'&&b.call()&&b.moving()&&!b.onboard())
    b.tick(10.9)
    ok(b.save()==='r1001758901a00410a1d04b49')
    b.tick(1,0,6);close(b.z,1.23,.026);close(b.x,153)
    b.tick(12);b.tick(1,0,1.7)
    ok(b.onboard()&&b.depart())
    trip(b,4,60)
}
function weather(){
    const b=route88()
    ok(b.load('r0000b2390173180000005b75'))
    b.wet=true
    ok(b.save()==='r0000b239018f380000004385')
    b.tick(0)
    close(b.z,.22)
    ok(b.load('r0000b2390173180000005b75'));close(b.z,.22)
    b.tick(4,0,-3);close(b.z,.22)
    b.tick(1,0,.53)
    b.tick(40,75,0);close(b.x,148)
    b.tick(2,0,-1.5);close(b.z,-.75)
    b.tick(30,-77,0);close(b.x,100.22,.026)
    b.wet=false
    b.tick(40,-80,0);close(b.x,20.22,.026)
}
function malformed(){
    const b=route88()
    ok(b.load('r11000c3501f9dc10a1d0e65e')&&b.guide(4))
    const before=b.save()
    // Include valid checksums on impossible locations, clocks and modes.
    for(const s of ['','r','r11000c3501f9dc10a1d0e650',
        "r000000000186a0000000e7e9","r0001535b001fa400000081ef","r100000000034bc000000f2bc",
        "r20000ea601f9dc00000047b6","r0001499701f9dc00000032f2","r000013f8814f2800000093e0",
        "r0000186a01cafc00000063e9","r100015f901f9dc00000066a4","r11000c3501e460061a80fda8",
        "r110017f3420ef40dbba0b0f2","r21000c3501f7e8000000eed4","r000015f90186a00186a0720e",
        "r300015f90186a02143a0c9aa","r001015f90186a00000007d3f","r100155cc014d98000000802b",
        "r000190640186a0000000667f","r00002bf200c3500000004302","r31000c35021020061a80f35b"
    ])ok(!b.load(s)&&b.save()===before&&b.target===4)
    ok(b.load(before)&&b.target===-1)
    b.tick(15)
    ok(!b.moving()&&b.onboard()&&b.progress===1)
    b.z=NaN;ok(b.save()==='')
}
manual();weather();malformed()
const town=route88()
town.x=178;town.wet=true
town.tick(1,0,-5);close(town.z,-1.23,.026)
town.wet=false;town.tick(1,0,-4)
town.wet=true;checkpoint(town)
town.tick(2,0,-7);ok(town.z< -10);checkpoint(town)
town.tick(4,0,15);close(town.z,-9.22,.026)
trip(town,9,60);trip(town,12,60);trip(town,6,60)
for(const hz of [24,60,144]){
    for(const i of [0,1,2,3,4,5,7,8,9,10,11,12,13,14])for(let j=0;j<15;j++){
        const b=route88()
        b.wet=(i+j)%2===0
        trip(b,i,hz);trip(b,j,hz)
    }
    // Both sides of the viaduct, doorway edges, desk corners and mid-ride saves.
    for(const s of [
        "r000007dc8020080000008a7f","r200024158145640000003e97","r00013b7a8020080000005d13",
        "r10017770814c6c0557301cad","r200183a5802008000000d327","r00018fda81b6ac000000d996",
        "r3000c5c101569406ddd07387","r000017e081b83c000000c16b","r200169dd81e4c40000001ed6",
        "r110017e0820ef403f7a019ac","r3100008981e4c411da50166b","r000085bd8156940000005f2f",
        "r2000f4ad815694000000b61f"
    ])for(let i=0;i<15;++i){
        const b=route88();b.wet=true
        ok(b.load(s))
        trip(b,i,hz)
    }
}
console.log(trips+' journeys, '+frames+' checked states')
