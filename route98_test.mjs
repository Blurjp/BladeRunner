// Run with node route98_test.mjs. No engine or rendering dependencies.
import {route98} from './route98.mjs'

const ok=(v,msg='route assertion')=>{if(!v)throw Error(msg)}
const close=(a,b,t=1e-7)=>ok(Math.abs(a-b)<t,a+' != '+b)
const eps=1e-8
let trips=0,frames=0
function inspect(b){
    ++frames
    const {x,z,progress,door,speed}=b
    ok(x>=0&&x<=1236.78+eps&&progress>=0&&progress<=1)
    ok(speed>=0&&speed<=1&&door>=0&&door<=1)
    if(speed>eps)close(door,0)
    if(door>eps)close(progress,Math.round(progress))
    if(!b.moving())close(door,1)
    ok(b.rail>=264&&b.rail<=344&&b.tramSpeed>=0&&b.tramSpeed<=1)
    ok(b.tramDoor>=0&&b.tramDoor<=1)
    if(b.tramSpeed>eps)close(b.tramDoor,0)
    if(b.tramDoor>eps)close(b.rail,b.rail>304?344:264)
    if(!b.tramMoving())close(b.tramDoor,1)
    ok(b.onTram()===(x>250&&x<=421.78&&b.onboard()))
    ok(b.onFerry()===(x>421.78&&x<=622.78&&b.onboard()))
    ok(b.launchAboard()===(x>960.78&&z>=2.41))
    ok(b.launch>=1006&&b.launch<=1096&&b.launchSpeed>=0&&b.launchSpeed<=1)
    ok(b.launchDoor>=0&&b.launchDoor<=1)
    if(b.launchSpeed>eps)close(b.launchDoor,0)
    if(b.launchDoor>eps)close(b.launch,b.launch>1051?1096:1006)
    if(!b.launchMoving())close(b.launchDoor,1)
    if(x>1009.78+eps&&x<1092.22-eps)ok(b.launchAboard())
    ok(b.reedAboard()===(x>622.78&&x<=960.78&&z>=2.41))
    ok(b.reed>=660&&b.reed<=750&&b.reedSpeed>=0&&b.reedSpeed<=1)
    ok(b.reedDoor>=0&&b.reedDoor<=1)
    if(b.reedSpeed>eps)close(b.reedDoor,0)
    if(b.reedDoor>eps)close(b.reed,b.reed>705?750:660)
    if(!b.reedMoving())close(b.reedDoor,1)
    if(x>663.78+eps&&x<746.22-eps)ok(b.reedAboard())
    ok(b.ferry>=449&&b.ferry<=513&&b.ferrySpeed>=0&&b.ferrySpeed<=1)
    ok(b.ferryDoor>=0&&b.ferryDoor<=1)
    if(b.ferrySpeed>eps)close(b.ferryDoor,0)
    if(b.ferryDoor>eps)close(b.ferry,b.ferry>481?513:449)
    if(!b.ferryMoving())close(b.ferryDoor,1)
    if(x>452+eps&&x<510-eps)ok(b.onFerry())
    if(b.exit)ok(x===0&&b.station()===-1&&b.target===-1)
    ok(b.marketGate>=-eps&&b.marketGate<=1+eps)
    ok(b.marketHeight>=-4.4-eps&&b.marketHeight<=eps)
    if(b.marketGate>eps)close(b.marketHeight,b.marketHeight< -2.2?-4.4:0)
    ok(b.y>=-4.4-eps&&b.y<=8.8+eps&&b.gate>=-eps&&b.gate<=1+eps)
    for(let k=0;k<2;++k){
        const gate=b.worksGate[k],height=b.worksHeight[k]
        ok(gate>=-eps&&gate<=1+eps&&height>=-eps&&height<=4.4+eps)
        if(gate>eps)close(height,height>2.2?4.4:0)
        if(!b.worksRising(k))close(gate,1)
    }
    if(b.level)ok(x>=220&&x<=252&&z<=-2.1+eps)
    if(b.rillInside())close(b.y,b.rillHeight)
    else if(b.towerInside())close(b.y,b.towerHeight)
    else if(b.towerStair())close(b.y,4.4*Math.max(0,Math.min(1,(x-904)/14)))
    else if(b.inside())close(b.y,b.height)
    else if(b.marketRamp())close(b.y,Math.max(-4.4,Math.min(0,(z+1.45)/3)))
    else if(b.marketInside())close(b.y,b.marketHeight)
    else if(b.worksInside()>=0)close(b.y,b.worksHeight[b.worksInside()])
    else close(b.y,4.4*(b.level-b.marketLevel+b.worksLevel+b.towerLevel+b.rillLevel))
    if(x>1148.78&&z< -1.23-eps){
        ok(!b.level&&!b.marketLevel&&!b.worksLevel&&!b.towerLevel&&x>=1156-eps&&x<=1222+eps)
        if(z> -2.1+eps)ok(!b.rillLevel&&Math.min(Math.abs(x-1161),Math.abs(x-1217))<=.78+eps)
        if(z< -10.12-eps){
            ok(b.rillLevel===b.rillFrom)
            if(z> -11.55+eps)ok(!b.rillRising()&&Math.abs(x-1186)<=.78+eps)
            else ok(z>=-14-eps&&Math.abs(x-1186)<=1.15+eps)
        }
        if(Math.min(Math.abs(x-1180),Math.abs(x-1192))<.65-eps)ok(Math.abs(z+6)<=1.23+eps)
    }else if(x>960.78&&z< -1.23-eps){
        ok(!b.level&&!b.marketLevel&&!b.worksLevel&&!b.towerLevel&&x>=1103-eps&&x<=1144+eps&&z>=-12.5-eps)
        if(z> -2.1+eps)ok(Math.min(Math.abs(x-1106),Math.abs(x-1140))<=.78+eps)
        if(z< -10.12-eps)ok(Math.min(Math.abs(x-1106),Math.abs(x-1123),Math.abs(x-1140))>=2.2-eps)
    }else if(x>882.78&&z< -1.23-eps){
        ok(!b.level&&!b.marketLevel&&!b.worksLevel&&x>=888-eps&&x<=951+eps)
        if(z> -2.1+eps)ok(!b.towerLevel&&(Math.abs(x-943)<=.78+eps||(!b.westShut&&Math.abs(x-895)<=.78+eps)))
        if(z< -10.12-eps){
            ok(b.towerLevel===b.towerFrom)
            if(z> -11.55+eps)ok(!b.towerRising()&&Math.abs(x-943)<=.78+eps)
            else ok(Math.abs(x-943)<=1.15+eps&&z>=-14-eps)
        }
        if(b.towerLevel<2&&x>903.78+eps&&x<918.22-eps&&z> -8.72+eps&&z< -5.28-eps)
            ok(b.towerStair()&&Math.abs(z+7)<=1.23+eps&&b.towerLevel===Number(x>=911))
    }else if(x>792.78&&z< -1.23-eps){
        ok(!b.level&&!b.marketLevel&&!b.worksLevel)
        const gap=Math.min(Math.abs(x-808),Math.abs(x-836),Math.abs(x-864))
        if(z<=-13.8+eps)ok(z>=-16.2-eps&&x>=797.65-eps&&x<=874.35+eps)
        else if(z> -2.1+eps||z< -10.12-eps)ok(gap<=.78+eps)
        else ok(gap<=10.35+eps)
    }else if(x>622.78&&z< -1.23-eps){
        ok(!b.level&&!b.marketLevel&&!b.worksLevel)
        if(z> -2.1+eps)ok(Math.abs(x-(x>=746.22?774:634))<=.78+eps)
        else ok(z>=-10.12-eps&&(x>=746.22?x>=761.35-eps&&x<=786.65+eps:x>=628.35-eps&&x<=653.65+eps))
    }else if(x>544.78&&z< -1.23-eps){
        const k=x<584?0:1,lift=568+32*k
        ok(x>=551.35-eps&&x<=616.65+eps&&!b.marketLevel&&!b.level)
        if(z> -2.1+eps)ok(!b.worksLevel&&Math.abs(x-(k?610:558))<=.78+eps)
        else if(x>575.65+eps&&x<592.35-eps)ok(b.worksLevel===1&&Math.abs(z+7)<=1.23+eps)
        else if(z< -13.12-eps){
            if(z> -14.64+eps)ok(Math.abs(x-lift)<=.78+eps&&b.worksGate[k]===1)
            else ok(Math.abs(x-lift)<=1.15+eps&&z>=-16.77-eps)
        }
    }else if(x>421.78&&z< -1.23-eps){
        ok(!b.level&&!b.marketLevel)
        if(z> -2.1+eps)ok(Math.abs(x-(x>=510?530:434))<=.78+eps)
        else ok(z>=-10.12-eps&&(x>=510?x>=520.35-eps&&x<=540.65+eps:x>=425.35-eps&&x<=442.65+eps))
    }else if(x>=358&&z< -1.23-eps){
        ok(!b.level)
        if(x<=367.25+eps)ok(x>=364.75-eps&&z>=-16.39-eps)
        else if(x<372.4-eps||(x<=372.5+eps&&z< -16.35-eps))ok(b.marketLevel===1&&Math.abs(z+15.55)<=.84+eps)
        else if(z> -2.1+eps)ok(!b.marketLevel&&Math.abs(x-380)<=.78+eps)
        else if(z< -16.35-eps){
            if(z> -17.87+eps)ok(Math.abs(x-394)<=.78+eps&&b.marketGate===1)
            else ok(Math.abs(x-394)<=1.15+eps&&z>=-20-eps)
        }else ok(x>=372.4-eps&&x<=415.6+eps)
    }else if(x>=258&&z< -1.23-eps){
        if(z> -2.1+eps)ok(Math.abs(x-343)<=.78+eps)
        else ok(x>=330.35-eps&&x<=355.65+eps&&z>=-10.12-eps)
    }else if(x>=212&&z< -1.23-eps){
        if(z> -2.1+eps)ok(!b.level&&Math.abs(x-225)<=.78+eps)
        else if(z< -10.9-eps){
            if(z> -12.42+eps)ok(Math.abs(x-236)<=.78+eps&&b.gate===1)
            else ok(Math.abs(x-236)<=1.15+eps&&z>=-14.55-eps)
        }else{
            ok(x>=220.45-eps&&x<=251.55+eps)
            if(Math.abs(x-232)<.32-eps||Math.abs(x-244)<.32-eps)ok(Math.abs(z+6.5)<=1.17+eps)
        }
    }else if(z>1.23+eps&&x>960.78){
        const u=Math.abs(x-b.launch)
        if(z<2.41)ok(u<=.78+eps&&!b.launchMoving())
        else ok(b.launchAboard()&&u<=6.28+eps&&z<=5.49+eps)
    }else if(z>1.23+eps&&x>622.78){
        const u=Math.abs(x-b.reed)
        if(z<2.41)ok(u<=.78+eps&&!b.reedMoving())
        else ok(b.reedAboard()&&u<=6.28+eps&&z<=5.49+eps)
    }else if(z>1.23+eps&&x>421.78){
        const u=Math.abs(x-b.ferry)
        if(z<2.41-eps)ok(u<=.78+eps&&!b.ferryMoving())
        else ok(b.onFerry()&&u<=6.28+eps&&z<=5.49+eps)
    }else if(z>1.23+eps){
        const tram=x>250
        const u=Math.abs(x-(tram?b.rail:9+144*progress))
        if(z<2.41-eps)ok(u<=.78+eps&&!(tram?b.tramMoving():b.moving()))
        else ok(b.onboard()&&u<=(tram?5.28:4.78)+eps&&z<=3.49+eps)
    }else if(x>=164&&z< -1.23-eps){
        if(z<=-9.22+eps)ok(x>=172.22-eps&&x<=206.78+eps&&z>=-15.24-eps)
        else ok(Math.min(Math.abs(x-178),Math.abs(x-201))<=.78+eps)
    }else if(z< -1.23-eps){
        const d=Math.min(Math.abs(x-9),Math.abs(x-135),Math.abs(x-153))
        ok(z>=-9.18-eps&&d<=(z>-1.67+eps ? .78 : 5.78)+eps)
    }else if(b.wet&&x>54.78+eps&&x<100.22-eps)ok(z>=.22-eps)
}
function checkpoint(b){
    const s=b.save(),r=route98()
    r.wet=b.wet;r.setWestShut(b.westShut)
    ok([25,33,41,49,57,72,80,88,96,104].includes(s.length)&&r.load(s)&&r.save()===s&&r.target===-1,s)
    ok(r.rillLevel===b.rillLevel&&r.rillFrom===b.rillFrom&&r.rillTo===b.rillTo)
    close(r.rillClock,b.rillClock,.00002);close(r.rillGate,b.rillGate,.00002);close(r.rillHeight,b.rillHeight,.00002)
    ok(r.westShut===b.westShut&&r.towerFrom===b.towerFrom&&r.towerTo===b.towerTo)
    if(Math.abs(b.x-911)>.00006)ok(r.towerLevel===b.towerLevel)
    close(r.towerClock,b.towerClock,.00002);close(r.towerGate,b.towerGate,.00002);close(r.towerHeight,b.towerHeight,.00002)
    ok(r.moving()===b.moving()&&r.exit===b.exit&&r.onboard()===b.onboard())
    ok(b.tramMoving()===r.tramMoving()&&b.onTram()===r.onTram())
    ok(b.ferryPhase===r.ferryPhase&&b.ferryRider===r.ferryRider&&b.onFerry()===r.onFerry())
    ok(b.launchPhase===r.launchPhase&&b.launchRider===r.launchRider&&b.launchAboard()===r.launchAboard())
    close(b.launch,r.launch,.00006)
    ok(b.reedPhase===r.reedPhase&&b.reedRider===r.reedRider&&b.reedAboard()===r.reedAboard())
    close(b.reed,r.reed,.00006)
    close(b.ferry,r.ferry,.00006)
    ok(b.worksLevel===r.worksLevel)
    for(let k=0;k<2;++k){
        ok(b.worksRising(k)===r.worksRising(k))
        close(b.worksHeight[k],r.worksHeight[k],.00002)
        close(b.worksGate[k],r.worksGate[k],.00002)
    }
    close(b.rail,r.rail,.00006)
    close(r.x,b.x,.00014);close(r.z,b.z,.00006)
    ok(r.rising()===b.rising()&&b.level===r.level)
    ok(r.marketRising()===b.marketRising())
    if(Math.abs(b.z+14.65)>.00006)ok(r.marketLevel===b.marketLevel)
    for(const k of ['launchClock','launchSpeed','launchDoor','reedClock','reedSpeed','reedDoor','ferryDoor','ferrySpeed','ferryClock','marketHeight','marketGate','tramDoor','tramSpeed','progress','door','speed','height','gate','y'])close(r[k],b[k],.00002)
    inspect(r)
}
function trip(b,i,hz){
    ok(b.guide(i))
    for(let n=0;n<hz*600&&b.target>=0;++n){
        const {x,z,y,progress,rail,ferry,reed,launch}=b
        const aboard=b.onboard(),tram=b.onTram(),boat=b.onFerry()
        b.tick(1/hz)
        ok(Math.abs(b.y-y)<=2.36/hz+eps)
        const bus=144*(b.progress-progress)
        ok(Math.abs(bus)<=13.5/hz+eps&&Math.abs(b.rail-rail)<=150/14/hz+eps)
        ok(Math.abs(b.ferry-ferry)<=7.5/hz+eps)
        ok(Math.abs(b.launch-launch)<=8.4375/hz+eps)
        ok(Math.abs(b.reed-reed)<=8.4375/hz+eps)
        ok(Math.hypot(b.x-x-(aboard&&x>960.78?b.launch-launch:aboard&&x>622.78?b.reed-reed:boat?b.ferry-ferry:tram?b.rail-rail:aboard?bus:0),b.z-z)<=2.8/hz+eps)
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
    const b=route98()
    ok(b.save()==='r00000157c186a000000061b9')
    ok(!b.call()&&!b.depart()&&!b.guide(-1)&&!b.guide(92))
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
    const b=route98()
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
    const b=route98()
    ok(b.load('r11000c3501f9dc10a1d0e65e')&&b.guide(4))
    const before=b.save()
    // Include valid checksums on impossible locations, clocks and modes.
    for(const s of [
        "p0000111703807c0000000000000000000000000000000000000000000000000000000000000766a",
        "p0000111703807c00000000000000000000000000000000000000000000000000000210000000b69",
        "p0000111703807c0000000000000000000000000000000000000000000000000000020000001d029",
        "p0000111703807c0000000000000000000000000000000000000000000000000000010000000a349",
        "p0000111703807c0000000000000000000000000000000000000000000000000000011ffffffe2ca",
        "p000034fff3807c000000000000000000000000000000000000000000000000000001110a1d0b5a0",
        "p0000111703ff00000000000000000000000000000000000000000000000000000001110a1d08e29",
        "p1100111703807c000000000000000000000000000000000000000000000000000001110a1d02b45",
        "p0000111703807c000000000000000000000000000000110000000000000000000001110a1d07b45",
        "p0000111703807c000000000000000000000000000000000000001000000000000001110a1d0a0a6",
        "p000bcb7b930d40000000d19f",
        "p000af52d02dcd00000006eb8",
        "p000b146092cec0000000d7f0",
        "p000b9d1892cec0000000f705",
        "p000b40dc01f2d3000000e082",
        "p000b5e280252ed000000d53f",
        "p000b51699153d80000009d94",
        "p000b5250d111700000006ae9",
        "p000b4f8200ea5f0000003284",
        "p000b4f8201194000000000000000000000000000000000000000000000000000000000000000000000000000000011000002454",
        "p000b4f820153d80000000000000000000000000000000000000000000000000000000000000000000000000000000100000c505",
        "p000b4f820163780000000000000000000000000000000000000000000000000000000000000000000000000000001000000e43b",
        "p000b4f8201944c00000000000000000000000000000000000000000000000000000000000000000000000000000111000014c8e",
        "p000b4f8201944c0000000000000000000000000000000000000000000000000000000000000000000000000000011200000252c",
        "p000b4f8201944c000000000000000000000000000000000000000000000000000000000000000000000000000001017ef4098b0",
        "p000b4f8201944c00000000000000000000000000000000000000000000000000000000000000000000000000000000000000bce",
        "p000b4f8201944c0000000000000000000000000000000000000000000000000000000000000000000000000000012000000af2f",
        "p000b4f8201944c00000000000000000000000000000000000000000000000000000000000000000000000000000201000003e2b",
        "p000b4f8201944c00000000000000000000000000000000000000000000000000000000000000000000000000000010fffff99c5",
        "p000b127902c4fc000000000000000000000000000000000000000000000000000000000000000000000000000001000000016b1",
        "p000b5464030d400000000000000000000000000000000000000000000000000000000000000000000000000000011100000aad4",
        "p000a73c8030d400000000000000000000000000000000000000000000000000000000000000000000000000000011100000b001",
        "p000b40dc01d4c00000000000000000000000000000000000000000000000000000000000000000000000000000011100000bccb",
        "p0009f4d4030d400000003ad3",
        "p000999f59347d80000003d22",
        "p0009980e03e3b5000000929a",
        "p0009a763138270000000e9ea",
        "p000a8c32015f9000000078dd",
        "p000ab5b3013880000000d12c",
        "p000adf34015b44000000379b",
        "p000a95f602cc04000000963c",
        "p000a7ffd0138800000004855",
        "p000a93850124f7000000ee95",
        "p000a3e120382700000000000000000000000000000000000000000000000000000000000000000000001021432121b9",
        "p0000111703ce9c000000000000000000000000000000000000000000000000000000000000000000000210000007541",
        "p0000111703ce9c000000000000000000000000000000000000000000000000000000000000000000000010000001b83",
        "p0000111703ce9c0000000000000000000000000000000000000000000000000000000000000000000001100000g4899",
        "p0000111703ce9c00000000000000000000000000000000000000000000000000000000000000000000011ffffff4ca2",
        "p0000222e03ce9c000000000000000000000000000000000000000000000000000000000000000000000110002000657",
        "p00001117035584000000000000000000000000000000000000000000000000000000000000000000000110012345834",
        "p0000111703e47c00000000000000000000000000000000000000000000000000000000000000000000011000000b033",
        "p000aae60030d40000000000000000000000000000000000000000000000000000000000000000000000000000005e55",
        "p000a73c80349cc00000000000000000000000000000000000000000000000000000000000000000000010000000ee4c",
        "p000a73c8035b60000000000000000000000000000000000000000000000000000000000000000000000201234562e2c",
        "p000933f502e63000000000000000000000000000000000000000000000000000000000000000000000021000000d78e",
        "p0009254f0271000000009f93",
        "p0008fe3f0172500000000000000000000000000000000000000000000000000000000000000002000010c25",
        "p0008fb6a011170000000d3a2",
        "p0008b01f01fbd000000059ad",
        "p0008adae01bc88000000a68a",
        "p0008b01f01fbd0000000000000000000000000000000000000000000000000000000000000030000000b180",
        "p0008842d01c138000000000000000000000000000000000000000000000000000000000000000000000d84d",
        "p00091b8b030d4000000000000000000000000000000000000000000000000000000000000001000000025df",
        "p0008fe3f0138800000000000000000000000000000000000000000000000000000000000000002d4670762c",
        "p0008fe3f01388000000000000000000000000000000000000000000000000000000000000000017ef4075e2",
        "p0008fe3f013880000000000000000000000000000000000000000000000000000000000000022200001975e",
        "p0008890f02cec00000000000000000000000000000000000000000000000000000000000000200000007585",
        "p000850e80222e0000000000000000000000000000000000000000000000000000000000000010000000f3d3",
        "p0008fe3f013880000000000000000000000000000000000000000000000000000000000000021000000aade",
        "p0007fb75015f90000000ba83","p0007d94701adb00000006d8a",
        "p0007d6d601388000000031c2","p0007a1200094660000003e89","p0007f693035b600000002074",
        "p0006e041030d40000000389a",
        "p000591c801fbd0000000d714",
        "p000591c801c138000000000000000000000000000000000000001000000000000003ab2",
        "p000591c801fbd000000000000000000000000000000000000000011000000000000f4bc",
        "p00056ab800afc8000000000000000000000000000000000000001013f7a00000000f8d6",
        "p0005b8d800a604000000000000000000000000000000000000000000000011000003b8f",
        "p00056ab800ea60000000000000000000000000000000000000000013f7a0000000022d9",
        "p0005524e02d2a800000000000000000000000000000000000000100000000000000a5fe",
        "p0005524e02d2a8000000000000000000000000000000000000000000000000000003bbd",
        "p0005d14201d4c000000000000000000000000000000000000000001fffff00000002f54",
        "p0005b8d801d4c00000000000000000000000000000000000000011100000110000103cc",
        "p0004c4b4033450000000000000000000000000000000000000001000000000000009692",
        "p0000111703807c000000000000000000000000000000000000004106",
        "p0000111703807c00000000000000000000000000000021000000d605",
        "p0000111703807c000000000000000000000000000000200000019ac5",
        "p0000111703807c00000000000000000000000000000011ffffffad66",
        "p0000111703807c000000000000000000000000000000100d94905b8b",
        "p0000300003807c000000000000000000000000000000110d9490d523",
        "p0000111703ffff000000000000000000000000000000110d94905348",
        "p1100111703807c000000000000000000000000000000110d94904eec",
        "p00049651030d40000000000000000000000000000000200000007727",
        "p0004483103807c000000000000000000000000000000200000008064",
        "p0003c1ea00271000000000000000000000000000000086ea","p0003c1ea00271000000000000000000000001013f7a07f2b",
        "p0003c1ea0027100000000000000000000000001fffffb23f","p0003c1ea002710000000000000000000000021100000f488",
        "p0003c1ea002710000000000000000000000001001000368a","p0003c1ea0027100000000000000000000000011000019acb",
        "p00000ea603807c00000000000000100c0df038fa","p00000ea603807c0000000000000011ffffff000a",
        "p00000ea603807c000000000000002100000028a9","p00000ea603807c0000000000000020000001ed69",
        "p00000ea603807c000000000000000000000093aa","p11000ea603807c00000000000000110c0df06c5b",
        "p00002ffff3807c00000000000000110c0df07c8f",'','r','r11000c3501f9dc10a1d0e650',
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
const town=route98()
town.x=178;town.wet=true
town.tick(1,0,-5);close(town.z,-1.23,.026)
town.wet=false;town.tick(1,0,-4)
town.wet=true;checkpoint(town)
town.tick(2,0,-7);ok(town.z< -10);checkpoint(town)
town.tick(4,0,15);close(town.z,-9.22,.026)
trip(town,9,60);trip(town,12,60);trip(town,6,60)
for(const hz of [24,60,144]){
    // Reach each origin once per weather, then start every outbound
    // journey from a separate copy, preserving the exact dock positions.
    for(let i=0;i<92;++i){
        if(i===6)continue
        const starts=[route98(),route98()]
        starts[0].wet=true;starts[0].setWestShut(true)
        for(const b of starts)trip(b,i,hz)
        for(let j=0;j<92;++j){
            const b=route98(),start=starts[(i+j)%2]
            b.wet=start.wet;b.setWestShut(start.westShut)
            ok(b.load(start.save()))
            trip(b,j,hz)
        }
    }
    // Both sides of the viaduct, doorway edges, desk corners and mid-ride saves.
    for(const s of [
        "r000007dc8020080000008a7f","r200024158145640000003e97","r00013b7a8020080000005d13",
        "r10017770814c6c0557301cad","r200183a5802008000000d327","r00018fda81b6ac000000d996",
        "r3000c5c101569406ddd07387","r000017e081b83c000000c16b","r200169dd81e4c40000001ed6",
        "r110017e0820ef403f7a019ac","r3100008981e4c411da50166b","r000085bd8156940000005f2f",
        "r2000f4ad815694000000b61f"
    ])for(let i=0;i<92;++i){
        const b=route98();b.wet=true
        ok(b.load(s))
        trip(b,i,hz)
    }
}

function baths(){
 const b=route98()
 b.x=225;b.tick(2,0,-10);b.tick(1,10,0)
 close(b.x,231.68,.026)
 b.tick(1,0,3.5);b.tick(2,236-b.x,0);b.tick(2,0,-4)
 ok(b.atLift()&&b.summon()&&!b.floor(1))
 b.tick(1,0,-1.5)
 ok(!b.inside()&&!b.floor(1))
 b.tick(.7,0,-1.5)
 ok(b.inside()&&!b.floor(0)&&!b.floor(2)&&b.floor(1))
 b.tick(2.6);close(b.y,2.2);ok(b.rising()&&b.gate===0)
 b.tick(.1,1.88,3);ok(b.inside()&&b.z<=-12.42)
 checkpoint(b)
 const restored=route98(),s=b.save()
 ok(s.length===33&&restored.load(s)&&!restored.floor(0))
 restored.tick(3)
 ok(restored.inside()&&restored.level===1&&!restored.rising())
 restored.tick(.6,236-restored.x,0)
 restored.tick(1,0,8);trip(restored,18,60)
 restored.tick(3,0,12);close(restored.z,-2.1,.026)
 trip(restored,15,60);ok(!restored.level&&restored.x===216)
 for(const x of [231.67999,232.32001,243.67999,244.32001]){
  const edge=route98()
  edge.x=x;edge.z=-10.28;checkpoint(edge)
 }
 const empty=route98()
 empty.x=236;empty.z=-10.45;empty.from89=empty.to89=1;empty.liftPose89()
 ok(empty.atLift()&&empty.summon())
 empty.tick(2.6,0,-4)
 ok(!empty.inside()&&empty.rising()&&empty.y===0)
 checkpoint(empty);empty.tick(3)
 ok(empty.gate===1&&empty.height===0)
}
baths()

function tramRide(){
    const b=route98()
    // Preserve a V89 elevator save, including the half-way vertical offset.
    ok(b.load('p0002402c00fde80000000013f7a02a3b'))
    close(b.y,2.2);ok(b.rising()&&!b.tramMoving()&&b.rail===264)
    trip(b,21,60)
    b.tick(1,0,5);close(b.z,1.23,.026)
    b.tick(1,3,.65-b.z)
    ok(b.call()&&!b.tramMoving())
    b.tick(1,0,1.1)
    ok(b.onTram()&&b.onboard()&&!b.depart())
    b.tick(1,0,2.95-b.z)
    ok(b.depart()&&b.tramMoving()&&!b.moving()&&!b.call()&&!b.depart())
    b.tick(.45);close(b.tramDoor,.5);close(b.rail,264)
    b.tick(7.45);close(b.rail,304);close(b.tramSpeed,1)
    ok(b.save()==='p00000ea603807c00000000000000110c0df0743b')
    checkpoint(b);b.tick(7.9)
    ok(b.save()==='p000347d803807c0000000000000020000000f118'&&b.depart())
    b.tick(7.9);ok(b.save()==='p00000ea603807c00000000000000310c0df0cdf9')
    const r=route98()
    ok(r.load(b.save()));trip(r,22,60);ok(r.tramMoving())
    trip(r,23,60);ok(r.tramMoving()&&r.guide(25))
    r.tick(.15,7,-7)
    ok(r.target===-1&&r.tramMoving())
    close(r.z,2.41,.026);close(r.x-r.rail,5.28,.026)
    checkpoint(r)
    trip(r,25,60);close(r.rail,344)
    r.tick(1,0,-1);close(r.z,-10.12,.026)
    r.tick(1,-10,0);close(r.x,330.35,.026)
    r.tick(1,0,15);close(r.z,-2.1,.026)
    r.tick(1,28,0);close(r.x,355.65,.026)
    trip(r,26,60);trip(r,27,60);trip(r,22,60);trip(r,21,60)
    close(r.rail,264)
    trip(r,24,60);trip(r,26,60);close(r.rail,264)
    trip(r,27,60)
    r.tick(1,120,0);close(r.x,452,.026)
    r.tick(2,344-r.x,0);ok(r.call()&&r.tramMoving()&&!r.onTram())
    r.tick(7.9,0,3);close(r.z,1.23,.026)
    checkpoint(r);trip(r,23,60);close(r.rail,344)
    trip(r,6,60)
}
function independent(){
    // Stage simultaneous empty bus and tram calls with the player
    // embarking on the lift. Change the viewpoint without advancing time.
    const b=route98()
    b.x=153;ok(b.call())
    b.x=344;ok(b.call())
    b.x=236;b.z=-13.5;ok(b.floor(1))
    b.tick(2.6);checkpoint(b)
    const r=route98()
    ok(r.load(b.save())&&r.rising()&&r.moving()&&r.tramMoving())
    r.tick(2.6);ok(r.level===1&&!r.rising()&&r.moving()&&r.tramMoving())
    r.tick(10.6);ok(!r.tramMoving()&&r.rail===344&&r.moving())
    checkpoint(r);r.tick(6);close(r.progress,1)
    // Round trip the rider's offset in either direction, including
    // both door ramps. The other vehicle may be returning empty.
    for(const east of [false,true])for(const t of [.001,.45,.9,3.21,7.9,13.41,14.9,15.35,15.79999]){
        const car=route98()
        car.x=153;ok(car.call())
        if(east){car.x=344;ok(car.call());car.tick(15.8)}
        car.x=car.rail-3;car.z=2.95
        ok(car.depart());car.tick(t);checkpoint(car)
        const copy=route98();ok(copy.load(car.save()))
        copy.tick(15.8-t)
        ok(!copy.tramMoving()&&copy.station()===22)
        close(copy.x,(east?264:344)-3);close(copy.tramDoor,1)
    }
}
function market(){
    // Stairs are never required. Approach the passage from either end.
    const b=route98()
    b.x=366;b.wet=true
    b.tick(3,0,-8.05)
    close(b.y,-2.2);ok(b.marketRamp()&&!b.marketCall())
    checkpoint(b)
    b.tick(1,6,0);close(b.x,367.25,.026)
    b.tick(1,366-b.x,0);b.tick(3,0,-7.5)
    close(b.y,-4.4);ok(b.marketLevel===1)
    b.tick(3,14,0);b.tick(.2,0,-.4)
    ok(b.station()===31&&b.marketHeight===0)
    b.tick(3,0,18);close(b.z,-2.1,.026)
    close(b.y,-4.4)
    b.tick(3,0,-15.55-b.z)
    b.tick(2,-14,0);ok(b.marketRamp())
    b.tick(5,0,15.55);close(b.y,0);ok(!b.marketLevel)
    trip(b,29,60)
    b.tick(2,-15,0);close(b.x,372.4,.026)
    ok(!b.marketRamp()&&!b.marketLevel)
    // A parked car below cannot be walked into at street level.
    trip(b,31,60)
    close(b.marketHeight,-4.4)
    b.tick(1,0,.4);b.tick(3,-14,0);b.tick(5,0,15.55)
    trip(b,29,60);close(b.marketHeight,-4.4)
    b.tick(2,14,.05)
    ok(b.marketCall()&&!b.atLift()&&!b.summon())
    b.tick(1,0,-3);close(b.z,-16.35,.026)
    ok(!b.marketInside()&&b.marketSummon()&&!b.marketSummon())
    b.tick(2.6,0,-4);close(b.marketHeight,-2.2);close(b.y,0)
    checkpoint(b)
    b.tick(2.6)
    ok(!b.marketRising()&&b.marketHeight===0)
    b.tick(1,0,-17-b.z)
    ok(!b.marketInside()&&!b.marketFloor(1))
    b.tick(1,0,-2)
    ok(b.marketInside()&&!b.inside()&&!b.marketFloor(0)&&!b.marketFloor(2)&&!b.floor(1))
    ok(b.marketFloor(1)&&!b.marketFloor(1))
    b.tick(2.6);close(b.y,-2.2);checkpoint(b)
    ok(b.save()==='p0003c1ea00271000000000000000000000000013f7a0524c')
    const r=route98()
    ok(r.load(b.save())&&!r.marketFloor(0))
    r.tick(.3,-4,5);ok(r.marketInside()&&r.marketGate===0)
    r.tick(2.3);close(r.y,-4.4);ok(r.marketFloor(0))
    r.tick(2.6);checkpoint(r);trip(r,28,60)
    // Guide takeover on both halves of the slope and in the side passage.
    for(const dest of [28,29,31,33,35])for(const z of [-1.24,-8.05,-14.64999,-14.71,-15.55,-16.39]){
        const g=route98()
        g.x=366;g.tick(4,0,z)
        if(z<=-14.71)g.tick(1,4,0)
        checkpoint(g)
        trip(g,dest,24)
        close(g.marketHeight,0)
    }
    // Stage independent calls without advancing time. The bath lift
    // travels empty while the market visitor travels down.
    const q=route98()
    q.x=153;ok(q.call())
    q.x=344;ok(q.call())
    q.x=236;q.z=-13.5;ok(q.floor(1))
    q.x=394;q.z=-19;ok(q.marketFloor(1))
    q.tick(2.6);checkpoint(q)
    ok(r.load(q.save())&&r.moving()&&r.tramMoving()&&r.marketRising()&&r.rising())
    close(r.y,-2.2);close(r.height,2.2)
    r.tick(2.6);ok(r.marketLevel===1&&!r.level&&r.moving()&&r.tramMoving())
    close(r.y,-4.4);close(r.height,4.4);checkpoint(r)
    trip(r,18,60);close(r.y,4.4)
    trip(r,34,60);close(r.y,-4.4)
    trip(r,6,60)
}
function ferryRide(){
    // The radio booth has one street entrance and no route through the rear.
    const b=route98()
    b.wet=true;b.x=424
    ok(b.station()===36&&!b.onboard()&&!b.depart())
    b.tick(1,0,-6);close(b.z,-1.23,.026)
    b.tick(1,10,-b.z);b.tick(2,0,-15);close(b.z,-10.12,.026)
    b.tick(2,15,0);close(b.x,442.65,.026)
    b.tick(1,0,12);close(b.z,-2.1,.026)
    trip(b,37,60);trip(b,38,60)
    b.tick(2,-5,0);b.tick(3,0,-b.z)
    b.tick(1,130,0);close(b.x,452,.026)
    ok(!b.call())
    b.tick(1,449-b.x,.65);ok(b.call()&&!b.ferryMoving())
    b.tick(.5,0,1.05)
    ok(b.onFerry()&&b.onboard()&&!b.onTram()&&!b.depart())
    b.tick(1,0,2.95-b.z)
    ok(b.depart()&&b.ferryMoving()&&!b.moving()&&!b.tramMoving())
    b.tick(.45);close(b.ferryDoor,.5);close(b.ferry,449)
    b.tick(8.45);close(b.ferrySpeed,1);close(b.ferry,481)
    ok(b.save()==='p0000111703807c000000000000000000000000000000110d949096cc')
    checkpoint(b)
    b.tick(8.9);ok(b.save()==='p0004e47103807c00000000000000000000000000000020000000198b')
    ok(b.depart()&&!b.depart()&&!b.call())
    b.tick(8.9);ok(b.save()==='p0000111703807c000000000000000000000000000000310d9490f08a')
    const r=route98()
    ok(r.load(b.save()))
    trip(r,39,60);trip(r,40,60)
    ok(r.ferryMoving()&&r.onFerry()&&!r.onTram()&&r.guide(42))
    r.tick(.2,15,5)
    ok(r.target===-1&&r.ferryMoving())
    close(r.z,5.49,.026);close(r.x-r.ferry,6.28,.026)
    r.tick(.2,0,-9);close(r.z,2.41,.026)
    checkpoint(r)
    // Finish the return and cross again. Getting off at the wrong
    // bank must not send a guide over open water.
    trip(r,41,60);close(r.ferry,513)
    r.tick(2,-100,0);close(r.x,510,.026)
    r.tick(2,180,0);close(r.x,663.78,.026)
    trip(r,43,60)
    r.tick(1,8,0);close(r.x,540.65,.026)
    r.tick(1,0,12);close(r.z,-2.1,.026)
    trip(r,42,60);trip(r,36,60);close(r.ferry,449)
    // Empty repositioning and a manual deck crossing in each direction.
    for(const island of [true,false]){
        const a=route98()
        if(!island){a.x=513;ok(a.call());a.tick(17.8)}
        a.x=island?513:449;a.z=.65
        ok(a.call()&&a.ferryMoving()&&!a.ferryRider)
        a.tick(8.9,0,5);close(a.z,1.23,.026)
        checkpoint(a)
        a.tick(8.9);a.tick(1,0,4.95-a.z);a.tick(1,-4,0)
        ok(a.station()===39&&a.depart())
        a.tick(8.9,8,0);ok(a.station()===40)
        checkpoint(a)
        a.tick(8.9);ok(a.station()===40)
        a.tick(1,-4,0);a.tick(1,0,-4.95)
        close(a.x,island?449:513);ok(!a.onboard())
    }
    // All vehicles and lifts travel independently through save and reload.
    const mixed=route98()
    mixed.x=153;ok(mixed.call())
    mixed.x=344;ok(mixed.call())
    mixed.x=236;mixed.z=-13.5;ok(mixed.floor(1))
    mixed.x=394;mixed.z=-19;ok(mixed.marketFloor(1))
    mixed.x=445;mixed.z=4.95;ok(mixed.depart())
    mixed.tick(2.6);checkpoint(mixed)
    ok(r.load(mixed.save())&&r.station()===39&&r.moving()&&r.tramMoving()&&r.ferryMoving())
    ok(r.rising()&&r.marketRising()&&r.y===0)
    r.tick(2.6);close(r.height,4.4);close(r.marketHeight,-4.4);close(r.y,0)
    r.tick(10.6);ok(!r.tramMoving()&&r.moving()&&r.ferryMoving())
    r.tick(2);ok(!r.ferryMoving()&&r.moving()&&r.station()===39)
    checkpoint(r)
    trip(r,31,60);trip(r,0,60);trip(r,43,60);trip(r,6,60)
}
function bridge(){
    // A ground visit cannot cross between buildings at bridge height.
    const b=route98()
    b.x=548;b.wet=true
    ok(b.station()===44&&b.worksInside()===-1&&b.worksCall()===-1)
    ok(!b.worksRising(-1)&&!b.worksRising(2)&&!b.worksSummon()&&!b.worksFloor(1))
    b.tick(1,0,-5);close(b.z,-1.23,.026)
    b.tick(2,10,-b.z);b.tick(2,0,-7);b.tick(3,47,0)
    close(b.x,575.65,.026);ok(!b.worksLevel)
    b.tick(2,568-b.x,0);b.tick(2,0,-12.67-b.z)
    ok(b.worksCall()===0&&b.worksSummon()&&!b.marketCall()&&!b.atLift())
    b.tick(1,0,-1);ok(b.worksInside()===-1&&b.worksCall()===-1&&!b.worksFloor(1))
    b.tick(1,0,-15.5-b.z)
    ok(b.worksInside()===0&&!b.worksFloor(0)&&!b.worksFloor(2)&&b.worksFloor(1))
    b.tick(2.6)
    close(b.y,2.2);ok(b.worksRising(0)&&!b.worksRising(1))
    ok(b.save()==='p00056ab800afc8000000000000000000000000000000000000000013f7a000000008e95')
    const r=route98()
    ok(r.load(b.save())&&!r.worksFloor(0))
    r.tick(.2,6,4)
    ok(r.worksInside()===0&&r.z<=-14.64)
    close(r.x,569.15,.026)
    r.tick(2.4);checkpoint(r)
    trip(r,51,60)
    // Upstairs the street exit is a wall. Enter the bridge only
    // through its side openings, and stay at full height throughout.
    r.tick(1,4,0);r.tick(3,0,16)
    close(r.z,-2.1,.026);close(r.y,4.4)
    r.tick(3,0,-7-r.z);r.tick(5,584-r.x,0)
    close(r.x,584);close(r.y,4.4)
    r.tick(1,0,-5);close(r.z,-8.23,.026)
    r.tick(1,0,7);close(r.z,-5.77,.026)
    r.tick(1,0,-7.76-r.z);ok(r.station()===49)
    checkpoint(r)
    r.tick(3,16,0);r.tick(2,0,-12.67-r.z)
    ok(r.worksCall()===1&&r.worksHeight[1]===0)
    r.tick(.8,0,-4);close(r.z,-13.12,.026)
    ok(r.worksInside()===-1&&r.worksSummon()&&!r.worksSummon())
    r.tick(2.6,0,-4);close(r.worksHeight[1],2.2);close(r.y,4.4)
    checkpoint(r)
    r.tick(2.6);r.tick(1,0,-15.5-r.z)
    ok(r.worksInside()===1&&r.worksFloor(0))
    r.tick(2.6);checkpoint(r);close(r.y,2.2)
    r.tick(2.6);close(r.y,0)
    r.tick(2,0,-7-r.z);r.tick(3,-32,0);close(r.x,592.35,.026)
    trip(r,48,60);trip(r,47,60)
    // Use the local lift to reach the opposite upper room. The other
    // lift stays parked until a visitor actually needs it.
    const cross=route98()
    cross.x=548
    trip(cross,45,24);trip(cross,50,24)
    close(cross.worksHeight[0],4.4);close(cross.worksHeight[1],0)
    trip(cross,45,24);close(cross.worksHeight[0],0)
    trip(cross,48,144);trip(cross,51,144)
    close(cross.worksHeight[1],4.4);close(cross.worksHeight[0],0)
    trip(cross,49,60);trip(cross,46,60);trip(cross,44,60)
    // Stage staggered passenger starts. The first car must finish
    // without changing a visitor's level in the second car.
    const pair=route98()
    pair.x=153;ok(pair.call())
    pair.x=344;ok(pair.call())
    pair.x=513;ok(pair.call())
    pair.x=568;pair.z=-15.5;ok(pair.worksFloor(1))
    pair.tick(.7);pair.x=600;ok(pair.worksFloor(1));pair.tick(1.9)
    ok(pair.worksRising(0)&&pair.worksRising(1))
    close(pair.worksHeight[0],2.2);close(pair.y,pair.worksHeight[1])
    checkpoint(pair);ok(r.load(pair.save())&&r.moving()&&r.tramMoving()&&r.ferryMoving())
    r.tick(2.6);ok(!r.worksRising(0)&&r.worksRising(1)&&r.worksLevel===0)
    close(r.y,r.worksHeight[1]);checkpoint(r)
    r.tick(.7);ok(r.worksLevel===1&&r.worksInside()===1)
    trip(r,51,60);trip(r,49,60);trip(r,47,60)
    trip(r,32,60);trip(r,19,60);trip(r,50,60);trip(r,6,60)
}
function causeway(){
    const b=route98()
    b.x=625;b.wet=true
    ok(b.station()===52&&!b.reedCall()&&!b.reedUse())
    b.tick(1,0,-4);close(b.z,-1.23,.026)
    b.tick(1,9,-b.z);b.tick(2,0,-18);close(b.z,-10.12,.026)
    b.tick(2,40,0);close(b.x,653.65,.026)
    b.tick(1,0,15);close(b.z,-2.1,.026)
    trip(b,53,60);trip(b,54,60)
    b.tick(2,634-b.x,0);b.tick(2,0,-b.z)
    b.tick(2,250,0);close(b.x,663.78,.026)
    ok(!b.reedCall()&&!b.reedUse())
    b.tick(1,660-b.x,.65-b.z)
    ok(b.reedCall()&&b.reedUse()&&!b.reedMoving())
    b.tick(.3,0,1.1)
    ok(!b.reedCall()&&!b.reedAboard()&&!b.reedUse()&&!b.depart())
    b.tick(.4,0,2.95-b.z)
    ok(b.reedAboard()&&b.onboard()&&!b.onFerry()&&!b.onTram()&&!b.reedRider)
    ok(b.reedUse()&&b.reedMoving()&&b.reedRider&&!b.reedUse())
    b.tick(.45);close(b.reed,660);close(b.reedDoor,.5)
    b.tick(10.45);close(b.reed,705);close(b.reedDoor,0);close(b.reedSpeed,1)
    ok(b.save()==='p0000111703807c000000000000000000000000000000000000000000000000000001110a1d00765')
    const r=route98()
    ok(r.load(b.save())&&!r.reedUse()&&!r.ferryMoving())
    trip(r,55,60);trip(r,56,60)
    ok(r.reedMoving()&&r.guide(59))
    r.tick(.2,12,9)
    ok(r.target===-1&&r.reedRider)
    close(r.x-r.reed,6.28,.026);close(r.z,5.49,.026)
    r.tick(.2,0,-10);close(r.z,2.41,.026)
    checkpoint(r)
    trip(r,57,60);close(r.reed,750)
    r.tick(1,-100,0);close(r.x,746.22,.026)
    r.tick(1,280,0);close(r.x,1009.78,.026)
    trip(r,59,60);r.tick(1,12,0);close(r.x,786.65,.026)
    r.tick(1,0,10);close(r.z,-2.1,.026)
    trip(r,58,60)
    b.tick(10.9)
    ok(b.reedAboard()&&!b.reedMoving()&&!b.reedRider&&b.reedUse())
    b.tick(10.9);close(b.reed,705)
    ok(b.save()==='p0000111703807c000000000000000000000000000000000000000000000000000003110a1d06123')
    trip(b,59,60);close(b.reed,750)
    // Call the other bank in either weather. Never let a pedestrian
    // enter the flooded road or step onto a moving deck.
    for(const east of [true,false]){
        const a=route98()
        a.wet=east
        if(!east){a.x=750;ok(a.call());a.tick(21.8)}
        a.x=east?750:660;a.z=.65
        ok(a.reedCall()&&a.reedUse()&&a.reedMoving()&&!a.reedRider)
        a.tick(10.9,0,4);close(a.z,1.23,.026)
        checkpoint(a)
        a.tick(10.9);a.tick(.7,0,4.95-a.z);a.tick(.7,-4,0)
        ok(a.station()===55&&a.depart()&&!a.depart())
        a.tick(10.9,8,0)
        ok(a.station()===56&&a.reedAboard()&&!a.onFerry())
        checkpoint(a);a.tick(10.9)
        a.tick(.7,-4,0);a.tick(.7,0,-4.95)
        close(a.x,east?660:750);ok(!a.onboard()&&a.reedCall())
    }
    // Transport entities may all be active in one checkpoint. Each
    // staged relocation here takes zero simulation time.
    const mix=route98()
    mix.x=153;ok(mix.call())
    mix.x=344;ok(mix.call())
    mix.x=513;ok(mix.call())
    mix.x=236;mix.z=-13.5;ok(mix.floor(1))
    mix.x=394;mix.z=-19;ok(mix.marketFloor(1))
    mix.x=568;mix.z=-15.5;ok(mix.worksFloor(1))
    mix.x=600;ok(mix.worksFloor(1))
    mix.x=656;mix.z=4.95;ok(mix.reedUse())
    mix.tick(2.6);checkpoint(mix)
    ok(r.load(mix.save())&&r.station()===55&&r.reedMoving())
    ok(r.moving()&&r.tramMoving()&&r.ferryMoving())
    ok(r.rising()&&r.marketRising()&&r.worksRising(0)&&r.worksRising(1))
    close(r.y,0);r.tick(2.6)
    close(r.worksHeight[1],4.4);close(r.marketHeight,-4.4);close(r.y,0)
    r.tick(12.6);ok(!r.ferryMoving()&&!r.tramMoving()&&r.moving()&&r.reedMoving())
    checkpoint(r)
    trip(r,59,60);trip(r,49,60);trip(r,31,60);trip(r,59,60);trip(r,6,60)
}
function lane(){
    // Walk in off the old map edge, out a rear door, across two party
    // walls and back to the street without calling the guide.
    const b=route98()
    ok(b.load('p00078f7f830d4000000060a8'))
    b.tick(1,802-b.x,0);b.tick(1,0,-8);close(b.z,-1.23,.026)
    b.tick(1,6,0);b.tick(1,0,-9.65-b.z);b.tick(1,-6,0)
    ok(b.station()===60&&b.save()==='p0007a60201944c0000008f02')
    b.tick(1,0,-4);close(b.z,-10.12,.026)
    b.tick(1,6,0);b.tick(1,0,-15-b.z);b.tick(1,30.5,0)
    ok(b.save()==='p0007ff1e80c350000000dd17')
    b.tick(1,0,7);close(b.z,-13.8,.026)
    b.tick(1,-2.5,0);b.tick(1,0,-12.85-b.z)
    ok(b.save()==='p0007f90401174c000000f42d')
    b.tick(1,0,-15-b.z);b.tick(1,28,0);b.tick(1,0,15)
    close(b.x,864);close(b.z,0)
    b.tick(1,150,0);close(b.x,1009.78,.026)
    ok(b.load('p00086b39830d400000008ebe'))
    trip(b,65,60)
    // Shop-to-shop directions must stay under cover. Save and resume
    // halfway between buildings, then leave through the other facade.
    b.wet=true
    ok(b.guide(60))
    let halfway=false
    for(let n=0;n<900&&b.target>=0;n++){
        b.tick(.04);inspect(b);ok(b.z<=-9.65+eps)
        if(!halfway&&b.x<849){
            ok(b.z<=-13.8&&b.load(b.save())&&b.guide(60))
            halfway=true
        }
    }
    ok(halfway&&b.target===-1&&b.station()===60)
    for(const x of [808,836,864]){
        for(const z of [-1.6,-2.1,-10.12,-12,-13.8,-15]){
            for(const destination of [60,63,65,66,67,57]){
                b.x=x+.78;b.z=z;checkpoint(b)
                trip(b,destination,24)
            }
        }
    }
    for(const x of [797.65,822,850,874.35]){
        b.x=x;b.z=-16.2;checkpoint(b)
        ok(b.guide(64));b.tick(.1,-.2,0);ok(b.target===-1)
        trip(b,56,24)
    }
    trip(b,62,60);trip(b,49,60);trip(b,31,60);trip(b,64,60);trip(b,6,60)
}
// One ulp over the threshold must not switch the saved frame of reference.
{
 const door=route98()
 door.tramPhase=2;door.rail=344;door.x=344;door.z=1.4500000000000004
 ok(!door.onboard());checkpoint(door)
 door.z=1.451
 ok(door.onTram());checkpoint(door)
}
function court(){
    const b=route98();
    ok(b.load("p00086b39930d40000000341d"));
    b.tick(1,895-b.x,0);
    b.setWestShut(true);b.tick(1,0,-8);close(b.z,-1.23,.026);
    b.setWestShut(false);b.tick(1,0,-1.55-b.z);
    ok(b.save()=="p0008890f02d0b40000009b58");
    const closed=route98();
    closed.setWestShut(true);
    ok(closed.load(b.save())&&closed.westShut);close(closed.z,-1.23);
    b.tick(.2,0,-.3);b.setWestShut(true);close(b.z,-2.1);
    b.tick(1,0,-7-b.z);
    // Start up the stairs from the west. Both side rails and the
    // upper west end block a step into open space.
    b.tick(2,16,0);close(b.x,911);close(b.y,2.2);checkpoint(b);
    ok(b.towerStair()&&!b.towerInside());
    b.tick(.6,0,4);close(b.z,-5.77,.026);
    b.tick(.6,0,-7-b.z);
    ok(b.load("p0008b01f01fbd000000000000000000000000000000000000000000000000000000000000001000000057c2"));
    close(b.y,2.2);
    b.tick(2,9,0);close(b.x,920);close(b.y,4.4);
    b.tick(1,0,3);b.tick(3,-20,0);b.tick(1,0,-3);
    b.tick(1,6,0);close(b.x,903.78,.026);
    b.tick(1,0,-9.65-b.z);b.tick(3,943-b.x,0);
    ok(b.towerCall()&&!b.towerInside()&&!b.towerFloor(2));
    b.tick(.4,0,-5);close(b.z,-10.12,.026);
    ok(b.towerSummon()&&b.towerRising());
    b.tick(2.6);close(b.y,4.4);close(b.towerHeight,2.2);checkpoint(b);
    b.tick(2.6);b.tick(1,0,-11-b.z);
    ok(!b.towerInside()&&!b.towerCall()&&!b.towerFloor(0));
    b.tick(1,0,-12.8-b.z);
    ok(b.towerInside()&&!b.towerFloor(1)&&!b.towerFloor(-1)&&!b.towerFloor(3));
    ok(b.towerFloor(0)&&!b.towerFloor(2));
    b.tick(.425);close(b.towerGate,.5);
    b.tick(2.175,0,5);close(b.z,-11.55,.026);close(b.y,2.2);
    checkpoint(b);b.tick(2.6);close(b.y,0);
    b.tick(1,0,-12.8-b.z);
    ok(b.towerFloor(2));
    b.tick(4.35);close(b.y,4.4);
    ok(b.save()=="p0008fe3f01194000000000000000000000000000000000000000000000000000000000000000026a338bfd3");
    const r=route98();
    ok(r.load(b.save())&&r.towerInside()&&r.towerRising()&&r.towerGate==0);
    r.tick(4.35);close(r.y,8.8);
    ok(r.save()=="p0008fe3f011940000000000000000000000000000000000000000000000000000000000000022200000b136");
    r.tick(1,0,15);close(r.z,-2.1,.026);
    r.tick(1,0,-7-r.z);r.tick(3,-42,0);close(r.x,901);close(r.y,8.8);
    ok(!r.towerStair());
    trip(r,73,60);trip(r,69,60);
    // Guide 71 must walk the public stair even with the west door
    // shut. Interrupt a stair climb, reload it and reverse on foot.
    r.setWestShut(true);
    ok(r.guide(71));
    for(let n=0;n<500&&!r.towerStair();++n)r.tick(.04);
    ok(r.towerStair()&&!r.towerRising());
    r.tick(1.8);ok(r.y>1&&r.y<2);checkpoint(r);
    ok(r.load(r.save())&&r.towerStair()&&r.westShut);
    r.tick(2,-6,0);close(r.y,0);
    trip(r,71,60);trip(r,74,60);trip(r,75,60);
    ok(r.westShut);
    // Take over in each doorway, on either stair landing, or in the
    // cabin. Stay clear of the rails even on a sideways approach.
    for(const goal of [67,69,70,71,72,73,74,75]){
        for(const pos of [895,943]){
            const q=route98();
            q.x=pos;q.z=-1.76;
            q.setWestShut(goal%2==1);
            checkpoint(q);trip(q,goal,24);
        }
        for(const pos of [903.78,904,910.99999,911,918,918.22]){
            const q=route98();
            q.x=pos;q.z=-7;q.towerLevel=pos>=911?1:0;
            q.tick(.04);checkpoint(q);
            ok(q.load(q.save()));trip(q,goal,24);
        }
        for(const floorIndex of [0,1,2]){
            const q=route98();
            q.x=911;q.z=-4;q.towerLevel=floorIndex;
            q.tick(.04);checkpoint(q);trip(q,goal,24);
            const car=route98();
            car.x=943;car.z=-12.8;
            if(floorIndex){ok(car.towerFloor(floorIndex));car.tick(9);}
            car.tick(.5,-.94,0);
            checkpoint(car);trip(car,goal,24);
        }
    }
    // A summoned empty car can continue while the player boards the bus.
    const mixed=route98();
    mixed.x=943;mixed.z=-9.65;mixed.towerLevel=2;
    ok(mixed.towerSummon());
    mixed.x=656;mixed.z=4.95;mixed.towerLevel=0;ok(mixed.reedUse());
    mixed.tick(4.35);checkpoint(mixed);
    ok(mixed.save().length==88&&mixed.towerRising()&&mixed.reedMoving());
    trip(mixed,74,60);trip(mixed,49,60);trip(mixed,31,60);trip(mixed,72,60);trip(mixed,6,60);
}
function kite(){
    const b=route98();
    b.x=968;ok(b.station()==76&&!b.launchCall()&&!b.launchUse());
    b.tick(1,16,0);ok(b.station()==77);
    b.tick(1,16,0);ok(b.station()==78);
    b.tick(1,6,.65);ok(b.launchCall()&&b.launchUse()&&!b.launchMoving());
    b.tick(.35,0,1.1);ok(!b.launchCall()&&!b.launchAboard()&&!b.launchUse()&&!b.depart());
    checkpoint(b);
    b.tick(1,0,4.95-b.z);b.tick(1,-4,0);
    ok(b.station()==79&&b.launchAboard()&&b.onboard()&&!b.reedAboard());
    ok(b.depart()&&b.launchRider&&!b.launchUse());
    b.tick(.45);close(b.launch,1006);close(b.launchDoor,.5);
    b.tick(10.45);close(b.launch,1051);close(b.launchDoor,0);close(b.launchSpeed,1);
    ok(b.save()=="p0000075303ce9c0000000000000000000000000000000000000000000000000000000000000000000001110a1d02c3e");
    checkpoint(b);
    const r=route98();ok(r.load(b.save())&&r.station()==79&&r.guide(83));
    r.tick(1,8,0);ok(r.target==-1&&r.station()==80&&r.launchMoving());
    checkpoint(r);
    r.tick(.7,-4,0);r.tick(.8,0,-6);
    close(r.z,2.41,.026);ok(r.launchAboard());
    r.tick(8.4);close(r.launchDoor,1);close(r.launch,1096);
    ok(!r.launchMoving()&&!r.launchRider&&r.launchAboard());
    r.tick(1,0,-r.z);ok(!r.onboard()&&r.launchCall());
    r.tick(1,10,0);r.tick(1,0,-9.65);ok(r.station()==81);
    r.tick(1,0,-4);close(r.z,-10.12,.026);
    r.tick(1,6,0);r.tick(1,0,-4);close(r.z,-12.5,.026);
    checkpoint(r);
    trip(r,82,60);trip(r,83,60);
    r.tick(1,0,9.65);r.tick(1,120,0);close(r.x,1236.78,.026);
    trip(r,80,60);trip(r,79,60);
    ok(r.launchUse()&&r.launchPhase==3);
    r.tick(10.9);close(r.launch,1051);checkpoint(r);
    trip(r,78,60);close(r.launch,1006);
    for(const goal of [6,31,55,73,76,79,80,81,82,83]){
        const a=route98();
        a.x=1096;ok(a.call()&&a.launchMoving()&&!a.launchRider);
        a.tick(2,0,4);close(a.z,1.23,.026);
        checkpoint(a);trip(a,goal,24);
        for(const pos of [1106,1140]){
            const q=route98();
            q.x=pos;q.z=-1.58;checkpoint(q);trip(q,goal,24);
        }
    }
    const mixed=route98();
    mixed.x=1096;ok(mixed.launchUse());
    mixed.x=656;mixed.z=4.95;ok(mixed.reedUse());
    mixed.tick(5.12);checkpoint(mixed);
    ok(mixed.save().length==96&&mixed.reedRider&&mixed.launchMoving());
    trip(mixed,83,60);trip(mixed,6,60);
}
function rill(){
    const b=route98();
    b.x=1149;ok(!b.rillCall()&&!b.rillSummon()&&!b.rillFloor(1));
    b.tick(1,12,0);b.tick(1,0,-9.65);
    ok(b.station()==84);checkpoint(b);
    b.tick(1,14,0);ok(b.station()==86);
    b.tick(1,7,0);close(b.x,1179.35,.026);
    b.tick(1,0,-6-b.z);b.tick(1,1186-b.x,0);
    b.tick(1,0,-9.65-b.z);ok(b.rillCall()&&b.rillSummon()&&!b.rillRising());
    b.tick(1,0,-1.55);ok(!b.rillCall()&&!b.rillInside()&&!b.rillFloor(1));
    b.tick(1,0,-12.8-b.z);ok(b.rillInside()&&!b.rillFloor(0)&&!b.rillFloor(-1)&&!b.rillFloor(2));
    ok(b.rillFloor(1)&&!b.rillFloor(1));
    b.tick(.425);close(b.rillGate,.5);
    b.tick(2.175);close(b.y,2.2);close(b.rillGate,0);
    ok(b.save()=="p000b4f82011940000000000000000000000000000000000000000000000000000000000000000000000000000000013f7a0dbd6");
    checkpoint(b);
    const r=route98();
    ok(r.load(b.save())&&r.rillInside()&&r.rillRising()&&!r.rillFloor(0));
    r.tick(.5,0,4);ok(r.rillInside());close(r.z,-11.55,.026);
    r.tick(2.1);ok(r.rillLevel==1&&!r.rillRising());close(r.y,4.4);
    r.tick(1,0,-6-r.z);r.tick(1,31,0);
    r.tick(1,0,9);close(r.z,-2.1,.026);checkpoint(r);
    r.tick(1,0,-9.65-r.z);ok(r.station()==91);
    trip(r,89,60);trip(r,88,60);trip(r,87,60);
    ok(!r.rillLevel&&r.rillGate==1);
    trip(r,85,60);r.tick(1,0,9.65);r.tick(1,80,0);close(r.x,1236.78,.026);
    trip(r,90,60);trip(r,81,60);trip(r,91,60);
    // Walking on one floor while the empty car is arriving cannot
    // change the visitor's height. Preserve both the lift and the boat.
    const mixed=route98();
    mixed.x=1186;mixed.z=-9.65;mixed.rillLevel=1;
    ok(mixed.rillSummon()&&mixed.rillRising());
    mixed.tick(.9,0,-3);close(mixed.z,-10.12,.026);close(mixed.y,4.4);
    mixed.x=1002;mixed.z=4.95;mixed.rillLevel=0;
    ok(mixed.launchUse());mixed.tick(1.7);checkpoint(mixed);
    ok(mixed.save().length==104&&mixed.launchRider&&mixed.rillRising());
    const q=route98();ok(q.load(mixed.save())&&q.launchMoving()&&q.rillRising());
    trip(q,89,60);trip(q,78,60);trip(q,90,60);
    for(const goal of [6,73,79,81,84,85,87,88,89,90,91]){
        for(const pos of [1161,1217]){
            const h=route98();h.wet=pos>1186;h.x=pos;h.z=-1.75;
            checkpoint(h);trip(h,goal,24);
        }
        for(const pos of [1180,1192]){
            const h=route98();h.wet=goal%2==1;h.x=pos;h.z=pos>1186?-4.77:-7.23;
            h.rillLevel=pos>1186?1:0;h.tick(.01);
            checkpoint(h);trip(h,goal,24);
        }
    }
}
rill();kite();court();tramRide();independent();market();ferryRide();bridge();causeway();lane()
console.log(trips+' journeys, '+frames+' checked states')
