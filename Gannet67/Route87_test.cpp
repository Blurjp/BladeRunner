// g++ -std=c++17 -O2 Route87_test.cpp -o route98 && ./route98
#ifdef NDEBUG
#error Enable assertions for the transport audit
#endif
#include "Source/Gannet/Route87.h"
#include <cassert>
#include <iostream>
#include <limits>

namespace
{
    using Route87::State;
    int Trips=0,Frames=0;
    constexpr double Eps=1.e-8;
    void Close(double A,double B,double Tol=1.e-7){assert(std::abs(A-B)<Tol);}
    void Inspect(const State& B){
        ++Frames;
        const double X=B.x,Z=B.z;
        assert(X>=0.&&X<=1236.78+Eps&&B.progress>=0.&&B.progress<=1.);
        assert(B.speed>=0.&&B.speed<=1.&&B.door>=0.&&B.door<=1.);
        if(B.speed>Eps)Close(B.door,0.);
        if(B.door>Eps)Close(B.progress,std::round(B.progress));
        if(!B.moving())Close(B.door,1.);
        assert(B.rail>=264.&&B.rail<=344.&&B.tramSpeed>=0.&&B.tramSpeed<=1.);
        assert(B.tramDoor>=0.&&B.tramDoor<=1.);
        if(B.tramSpeed>Eps)Close(B.tramDoor,0.);
        if(B.tramDoor>Eps)Close(B.rail,B.rail>304.?344.:264.);
        if(!B.tramMoving())Close(B.tramDoor,1.);
        assert(B.onTram()==(X>250.&&X<=421.78&&B.onboard()));
        assert(B.onFerry()==(X>421.78&&X<=622.78&&B.onboard()));
        assert(B.launchAboard()==(X>960.78&&Z>=2.41));
        assert(B.launch>=1006.&&B.launch<=1096.&&B.launchSpeed>=0.&&B.launchSpeed<=1.);
        assert(B.launchDoor>=0.&&B.launchDoor<=1.);
        if(B.launchSpeed>Eps)Close(B.launchDoor,0.);
        if(B.launchDoor>Eps)Close(B.launch,B.launch>1051.?1096.:1006.);
        if(!B.launchMoving())Close(B.launchDoor,1.);
        if(X>1009.78+Eps&&X<1092.22-Eps)assert(B.launchAboard());
        assert(B.reedAboard()==(X>622.78&&X<=960.78&&Z>=2.41));
        assert(B.reed>=660.&&B.reed<=750.&&B.reedSpeed>=0.&&B.reedSpeed<=1.);
        assert(B.reedDoor>=0.&&B.reedDoor<=1.);
        if(B.reedSpeed>Eps)Close(B.reedDoor,0.);
        if(B.reedDoor>Eps)Close(B.reed,B.reed>705.?750.:660.);
        if(!B.reedMoving())Close(B.reedDoor,1.);
        if(X>663.78+Eps&&X<746.22-Eps)assert(B.reedAboard());
        assert(B.ferry>=449.&&B.ferry<=513.&&B.ferrySpeed>=0.&&B.ferrySpeed<=1.);
        assert(B.ferryDoor>=0.&&B.ferryDoor<=1.);
        if(B.ferrySpeed>Eps)Close(B.ferryDoor,0.);
        if(B.ferryDoor>Eps)Close(B.ferry,B.ferry>481.?513.:449.);
        if(!B.ferryMoving())Close(B.ferryDoor,1.);
        if(X>452.+Eps&&X<510.-Eps)assert(B.onFerry());
        assert(B.marketGate>=-Eps&&B.marketGate<=1.+Eps);
        assert(B.marketHeight>=-4.4-Eps&&B.marketHeight<=Eps);
        if(B.marketGate>Eps)Close(B.marketHeight,B.marketHeight< -2.2?-4.4:0.);
        for(int k=0;k<2;++k){
            const double Gate=B.worksGate[k],Height=B.worksHeight[k];
            assert(Gate>=-Eps&&Gate<=1.+Eps&&Height>=-Eps&&Height<=4.4+Eps);
            if(Gate>Eps)Close(Height,Height>2.2?4.4:0.);
            if(!B.worksRising(k))Close(Gate,1.);
        }
        if(B.rillInside())Close(B.y,B.rillHeight);
        else if(B.towerInside())Close(B.y,B.towerHeight);
        else if(B.towerStair())Close(B.y,4.4*std::max(0.,std::min(1.,(X-904.)/14.)));
        else if(B.marketRamp())Close(B.y,std::max(-4.4,std::min(0.,(Z+1.45)/3.)));
        else if(B.marketInside())Close(B.y,B.marketHeight);
        else if(B.worksInside()>=0)Close(B.y,B.worksHeight[B.worksInside()]);
        else if(!B.inside())Close(B.y,4.4*(B.level-B.marketLevel+B.worksLevel+B.towerLevel+B.rillLevel));
        if(B.exit)assert(X==0.&&B.station()==-1&&B.target==-1);
        if(Z>1.23+Eps&&X>960.78){
            const double U=std::abs(X-B.launch);
            if(Z<2.41)assert(U<=.78+Eps&&!B.launchMoving());
            else assert(B.launchAboard()&&U<=6.28+Eps&&Z<=5.49+Eps);
        }else if(Z>1.23+Eps&&X>622.78){
            const double U=std::abs(X-B.reed);
            if(Z<2.41)assert(U<=.78+Eps&&!B.reedMoving());
            else assert(B.reedAboard()&&U<=6.28+Eps&&Z<=5.49+Eps);
        }else if(Z>1.23+Eps&&X>421.78){
            const double U=std::abs(X-B.ferry);
            if(Z<2.41-Eps)assert(U<=.78+Eps&&!B.ferryMoving());
            else assert(B.onFerry()&&U<=6.28+Eps&&Z<=5.49+Eps);
        }else if(Z>1.23+Eps){
            const bool IsTram=X>250.;
            const double U=std::abs(X-(IsTram?B.rail:9.+144.*B.progress));
            if(Z<2.41-Eps)assert(U<=.78+Eps&&!(IsTram?B.tramMoving():B.moving()));
            else assert(B.onboard()&&U<=(IsTram?5.28:4.78)+Eps&&Z<=3.49+Eps);
        }else if(X>1148.78&&Z< -1.23-Eps){
            assert(!B.level&&!B.marketLevel&&!B.worksLevel&&!B.towerLevel&&X>=1156.-Eps&&X<=1222.+Eps);
            if(Z> -2.1+Eps)assert(!B.rillLevel&&std::min(std::abs(X-1161.),std::abs(X-1217.))<=.78+Eps);
            if(Z< -10.12-Eps){
                assert(B.rillLevel==B.rillFrom);
                if(Z> -11.55+Eps)assert(!B.rillRising()&&std::abs(X-1186.)<=.78+Eps);
                else assert(Z>=-14.-Eps&&std::abs(X-1186.)<=1.15+Eps);
            }
            if(std::min(std::abs(X-1180.),std::abs(X-1192.))<.65-Eps)assert(std::abs(Z+6.)<=1.23+Eps);
        }else if(X>960.78&&Z< -1.23-Eps){
            assert(!B.level&&!B.marketLevel&&!B.worksLevel&&!B.towerLevel&&X>=1103.-Eps&&X<=1144.+Eps&&Z>=-12.5-Eps);
            if(Z> -2.1+Eps)assert(std::min(std::abs(X-1106.),std::abs(X-1140.))<=.78+Eps);
            if(Z< -10.12-Eps)assert(std::min({std::abs(X-1106.),std::abs(X-1123.),std::abs(X-1140.)})>=2.2-Eps);
        }else if(X>882.78&&Z< -1.23-Eps){
            assert(!B.level&&!B.marketLevel&&!B.worksLevel&&X>=888.-Eps&&X<=951.+Eps);
            if(Z> -2.1+Eps)assert(!B.towerLevel&&(std::abs(X-943.)<=.78+Eps||(!B.westShut&&std::abs(X-895.)<=.78+Eps)));
            if(Z< -10.12-Eps){
                assert(B.towerLevel==B.towerFrom);
                if(Z> -11.55+Eps)assert(!B.towerRising()&&std::abs(X-943.)<=.78+Eps);
                else assert(std::abs(X-943.)<=1.15+Eps&&Z>=-14.-Eps);
            }
            if(B.towerLevel<2&&X>903.78+Eps&&X<918.22-Eps&&Z> -8.72+Eps&&Z< -5.28-Eps)
                assert(B.towerStair()&&std::abs(Z+7.)<=1.23+Eps&&B.towerLevel==int(X>=911.));
        }else if(X>792.78&&Z< -1.23-Eps){
            assert(!B.level&&!B.marketLevel&&!B.worksLevel);
            const double Gap=std::min({std::abs(X-808.),std::abs(X-836.),std::abs(X-864.)});
            if(Z<=-13.8+Eps)assert(Z>=-16.2-Eps&&X>=797.65-Eps&&X<=874.35+Eps);
            else if(Z> -2.1+Eps||Z< -10.12-Eps)assert(Gap<=.78+Eps);
            else assert(Gap<=10.35+Eps);
        }else if(X>622.78&&Z< -1.23-Eps){
            assert(!B.level&&!B.marketLevel&&!B.worksLevel);
            if(Z> -2.1+Eps)assert(std::abs(X-(X>=746.22?774.:634.))<=.78+Eps);
            else assert(Z>=-10.12-Eps&&(X>=746.22?X>=761.35-Eps&&X<=786.65+Eps:X>=628.35-Eps&&X<=653.65+Eps));
        }else if(X>544.78&&Z< -1.23-Eps){
            const int k=X<584.?0:1;
            const double Lift=568.+32.*k;
            assert(X>=551.35-Eps&&X<=616.65+Eps&&!B.marketLevel&&!B.level);
            if(Z> -2.1+Eps)assert(!B.worksLevel&&std::abs(X-(k?610.:558.))<=.78+Eps);
            else if(X>575.65+Eps&&X<592.35-Eps)assert(B.worksLevel==1&&std::abs(Z+7.)<=1.23+Eps);
            else if(Z< -13.12-Eps){
                if(Z> -14.64+Eps)assert(std::abs(X-Lift)<=.78+Eps&&B.worksGate[k]==1.);
                else assert(std::abs(X-Lift)<=1.15+Eps&&Z>=-16.77-Eps);
            }
        }else if(X>421.78&&Z< -1.23-Eps){
            assert(!B.level&&!B.marketLevel);
            if(Z> -2.1+Eps)assert(std::abs(X-(X>=510.?530.:434.))<=.78+Eps);
            else assert(Z>=-10.12-Eps&&(X>=510.?X>=520.35-Eps&&X<=540.65+Eps:X>=425.35-Eps&&X<=442.65+Eps));
        }else if(X>=358.&&Z< -1.23-Eps){
            assert(!B.level);
            if(X<=367.25+Eps)assert(X>=364.75-Eps&&Z>=-16.39-Eps);
            else if(X<372.4-Eps||(X<=372.5+Eps&&Z< -16.35-Eps))assert(B.marketLevel==1&&std::abs(Z+15.55)<=.84+Eps);
            else if(Z> -2.1+Eps)assert(!B.marketLevel&&std::abs(X-380.)<=.78+Eps);
            else if(Z< -16.35-Eps){
                if(Z> -17.87+Eps)assert(std::abs(X-394.)<=.78+Eps&&B.marketGate==1.);
                else assert(std::abs(X-394.)<=1.15+Eps&&Z>=-20.-Eps);
            }else assert(X>=372.4-Eps&&X<=415.6+Eps);
        }else if(X>=258.&&Z< -1.23-Eps){
            if(Z> -2.1+Eps)assert(std::abs(X-343.)<=.78+Eps);
            else assert(X>=330.35-Eps&&X<=355.65+Eps&&Z>=-10.12-Eps);
        }else if(X>=212.&&Z< -1.23-Eps){
            if(Z> -2.1+Eps)assert(!B.level&&std::abs(X-225.)<=.78+Eps);
            else if(Z< -10.9-Eps){
                if(Z> -12.42+Eps)assert(std::abs(X-236.)<=.78+Eps&&B.gate==1.);
                else assert(std::abs(X-236.)<=1.15+Eps&&Z>=-14.55-Eps);
            }else{
                assert(X>=220.45-Eps&&X<=251.55+Eps);
                if(std::abs(X-232.)<.32-Eps||std::abs(X-244.)<.32-Eps)assert(std::abs(Z+6.5)<=1.17+Eps);
            }
            Close(B.y,B.inside()?B.height:4.4*B.level);
        }else if(X>=164.&&Z< -1.23-Eps){
            if(Z<=-9.22+Eps)assert(X>=172.22-Eps&&X<=206.78+Eps&&Z>=-15.24-Eps);
            else assert(std::min(std::abs(X-178.),std::abs(X-201.))<=.78+Eps);
        }else if(Z< -1.23-Eps){
            const double D=std::min({std::abs(X-9.),std::abs(X-135.),std::abs(X-153.)});
            assert(Z>=-9.18-Eps&&D<=(Z>-1.67+Eps?.78:5.78)+Eps);
        }else if(B.wet&&X>54.78+Eps&&X<100.22-Eps)assert(Z>=.22-Eps);
    }
    void Checkpoint(const State& B){
        State R;
        const auto S=B.save();
        R.wet=B.wet;R.setWestShut(B.westShut);
        assert((S.size()==25||S.size()==33||S.size()==41||S.size()==49||S.size()==57||S.size()==72||S.size()==80||S.size()==88||S.size()==96||S.size()==104)&&R.load(S)&&R.save()==S&&R.target==-1);
        assert(R.rillLevel==B.rillLevel&&R.rillFrom==B.rillFrom&&R.rillTo==B.rillTo);
        Close(R.rillClock,B.rillClock,.00002);Close(R.rillGate,B.rillGate,.00002);Close(R.rillHeight,B.rillHeight,.00002);
        assert(R.westShut==B.westShut&&R.towerFrom==B.towerFrom&&R.towerTo==B.towerTo);
        if(std::abs(B.x-911.)>.00006)assert(R.towerLevel==B.towerLevel);
        Close(R.towerClock,B.towerClock,.00002);Close(R.towerGate,B.towerGate,.00002);Close(R.towerHeight,B.towerHeight,.00002);
        assert(R.moving()==B.moving()&&R.exit==B.exit&&R.onboard()==B.onboard());
        assert(B.tramMoving()==R.tramMoving()&&B.onTram()==R.onTram());
        assert(R.marketRising()==B.marketRising());
        if(std::abs(B.z+14.65)>.00006)assert(R.marketLevel==B.marketLevel);
        Close(R.marketHeight,B.marketHeight,.00002);Close(R.marketGate,B.marketGate,.00002);
        assert(B.ferryPhase==R.ferryPhase&&B.ferryRider==R.ferryRider&&B.onFerry()==R.onFerry());
        assert(B.launchPhase==R.launchPhase&&B.launchRider==R.launchRider&&B.launchAboard()==R.launchAboard());
        Close(B.launch,R.launch,.00006);Close(B.launchSpeed,R.launchSpeed,.00002);
        Close(B.launchDoor,R.launchDoor,.00002);Close(B.launchClock,R.launchClock,.00002);
        assert(B.reedPhase==R.reedPhase&&B.reedRider==R.reedRider&&B.reedAboard()==R.reedAboard());
        Close(B.reed,R.reed,.00006);Close(B.reedSpeed,R.reedSpeed,.00002);
        Close(B.reedDoor,R.reedDoor,.00002);Close(B.reedClock,R.reedClock,.00002);
        Close(B.ferry,R.ferry,.00006);Close(B.ferryClock,R.ferryClock,.00002);
        Close(B.ferrySpeed,R.ferrySpeed,.00002);Close(B.ferryDoor,R.ferryDoor,.00002);
        assert(B.worksLevel==R.worksLevel);
        for(int k=0;k<2;++k){
            assert(B.worksRising(k)==R.worksRising(k));
            Close(B.worksHeight[k],R.worksHeight[k],.00002);
            Close(B.worksGate[k],R.worksGate[k],.00002);
        }
        Close(B.rail,R.rail,.00006);
        Close(B.tramSpeed,R.tramSpeed,.00002);Close(B.tramDoor,R.tramDoor,.00002);
        Close(R.x,B.x,.00014);Close(R.z,B.z,.00006);
        Close(R.progress,B.progress,.00002);
        assert(R.rising()==B.rising()&&R.level==B.level);
        Close(R.height,B.height,.00002);Close(R.gate,B.gate,.00002);Close(R.y,B.y,.00002);
        Close(R.speed,B.speed,.00002);Close(R.door,B.door,.00002);
        Inspect(R);
    }
    void Trip(State& B,int I,int Hz){
        assert(B.guide(I));
        for(int N=0;N<Hz*600&&B.target>=0;++N){
            const double X=B.x,Z=B.z,P=B.progress,Rail=B.rail,Y=B.y,Ferry=B.ferry,Reed=B.reed,Launch=B.launch;
            const bool Aboard=B.onboard(),Tram=B.onTram(),Boat=B.onFerry();
            B.tick(1./Hz);
            assert(std::abs(B.y-Y)<=2.36/Hz+Eps);
            const double Bus=144.*(B.progress-P);
            assert(std::abs(Bus)<=13.5/Hz+Eps&&std::abs(B.rail-Rail)<=150./14./Hz+Eps);
            assert(std::abs(B.ferry-Ferry)<=7.5/Hz+Eps);
            assert(std::abs(B.launch-Launch)<=8.4375/Hz+Eps);
            assert(std::abs(B.reed-Reed)<=8.4375/Hz+Eps);
            assert(std::hypot(B.x-X-(Aboard&&X>960.78?B.launch-Launch:Aboard&&X>622.78?B.reed-Reed:Boat?B.ferry-Ferry:Tram?B.rail-Rail:Aboard?Bus:0.),B.z-Z)<=2.8/Hz+Eps);
            Inspect(B);
            if(N%Hz==0)Checkpoint(B);
        }
        assert(B.target==-1);
        if(I<6||I>=9)assert(B.station()==I);
        else if(I==6)assert(B.exit);
        else{Close(B.x,I==7?9.:153.);Close(B.z,.65);}
        Checkpoint(B);++Trips;
    }
    void Manual(){
        State B;
        assert(B.save()=="r00000157c186a000000061b9");
        assert(!B.call()&&!B.depart()&&!B.guide(-1)&&!B.guide(92));
        B.tick(.3,-1.,0.);
        assert(B.exit&&B.save()=="r001000000186a0000000ca08"&&!B.guide(1));
        B.reset();
        assert(B.load("r000018a88186a00000000e3f"));
        B.tick(1.,0.,3.);Close(B.z,1.23,.026);
        B.tick(2.,0.,-4.);Close(B.z,-1.23,.026);
        assert(B.load("r000015f901a0040000007566")&&B.call());
        B.tick(1.,0.,-12.);Close(B.z,-9.18,.026);
        B.tick(1.,-8.,0.);Close(B.x,3.22,.026);
        B.tick(2.,0.,11.);Close(B.z,-1.67,.026);
        Trip(B,0,60);
        assert(B.save()=="r000015f90034bc000000cf94");
        B.tick(5.,0.,10.4);
        assert(B.onboard()&&!B.depart());
        B.tick(1.,0.,1.2);
        assert(B.depart()&&!B.depart()&&!B.call());
        B.tick(.45);Close(B.door,.5);Close(B.progress,0.);
        B.tick(10.45);
        Close(B.progress,.5);Close(B.speed,1.);Close(B.x,81.);
        assert(B.save()=="r11000c3501f9dc10a1d0e65e");
        assert(B.guide(5));B.tick(.2,8.,-10.);
        assert(B.target==-1&&B.moving());
        Close(B.z,2.41,.026);Close(B.x-9.-144.*B.progress,4.78,.026);
        Checkpoint(B);B.tick(15.);
        assert(B.load("r2001758901f9dc00000013ac")&&B.depart());
        B.tick(10.9);assert(B.save()=="r31000c3501f9dc10a1d0931c");
        B.tick(10.9);assert(B.save()=="r000015f901f9dc0000009045");
        B.tick(1.,0.,-2.3);
        // Walk the full viaduct and call the empty bus from the far dock.
        B.tick(35.,72.,0.);B.tick(35.,72.,0.);
        assert(B.save()=="r0001758901a0040000004c0f"&&B.call()&&B.moving()&&!B.onboard());
        B.tick(10.9);assert(B.save()=="r1001758901a00410a1d04b49");
        B.tick(1.,0.,6.);Close(B.z,1.23,.026);Close(B.x,153.);
        B.tick(12.);B.tick(1.,0.,1.7);
        assert(B.onboard()&&B.depart());
        Trip(B,4,60);
    }
    void Weather(){
        State B;
        assert(B.load("r0000b2390173180000005b75"));
        B.wet=true;
        assert(B.save()=="r0000b239018f380000004385");
        B.tick(0.);
        Close(B.z,.22);
        assert(B.load("r0000b2390173180000005b75"));Close(B.z,.22);
        B.tick(4.,0.,-3.);Close(B.z,.22);
        B.tick(1.,0.,.53);
        B.tick(40.,75.,0.);Close(B.x,148.);
        B.tick(2.,0.,-1.5);Close(B.z,-.75);
        B.tick(30.,-77.,0.);Close(B.x,100.22,.026);
        B.wet=false;
        B.tick(40.,-80.,0.);Close(B.x,20.22,.026);
    }
    void Malformed(){
        State B;
        assert(B.load("r11000c3501f9dc10a1d0e65e")&&B.guide(4));
        const auto Before=B.save();
        // Valid checksums on impossible locations, clocks and modes.
        for(const char* S:{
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
            "p00002ffff3807c00000000000000110c0df07c8f","","r","r11000c3501f9dc10a1d0e650",
            "r000000000186a0000000e7e9","r0001535b001fa400000081ef","r100000000034bc000000f2bc",
            "r20000ea601f9dc00000047b6","r0001499701f9dc00000032f2","r000013f8814f2800000093e0",
            "r0000186a01cafc00000063e9","r100015f901f9dc00000066a4","r11000c3501e460061a80fda8",
            "r110017f3420ef40dbba0b0f2","r21000c3501f7e8000000eed4","r000015f90186a00186a0720e",
            "r300015f90186a02143a0c9aa","r001015f90186a00000007d3f","r100155cc014d98000000802b",
            "r000190640186a0000000667f","r00002bf200c3500000004302","r31000c35021020061a80f35b"
        })assert(!B.load(S)&&B.save()==Before&&B.target==4);
        assert(B.load(Before)&&B.target==-1);
        B.tick(15.);
        assert(!B.moving()&&B.onboard()&&B.progress==1.);
        B.z=std::numeric_limits<double>::quiet_NaN();
        assert(B.save().empty());
    }
    void TramRide(){
        State b;
        // Preserve a V89 elevator save, including the half-way vertical offset.
        assert(b.load("p0002402c00fde80000000013f7a02a3b"));
        Close(b.y,2.2);assert(b.rising()&&!b.tramMoving()&&b.rail==264);
        Trip(b,21,60);
        b.tick(1,0,5);Close(b.z,1.23,.026);
        b.tick(1,3,.65-b.z);
        assert(b.call()&&!b.tramMoving());
        b.tick(1,0,1.1);
        assert(b.onTram()&&b.onboard()&&!b.depart());
        b.tick(1,0,2.95-b.z);
        assert(b.depart()&&b.tramMoving()&&!b.moving()&&!b.call()&&!b.depart());
        b.tick(.45);Close(b.tramDoor,.5);Close(b.rail,264);
        b.tick(7.45);Close(b.rail,304);Close(b.tramSpeed,1);
        assert(b.save()=="p00000ea603807c00000000000000110c0df0743b");
        Checkpoint(b);b.tick(7.9);
        assert(b.save()=="p000347d803807c0000000000000020000000f118"&&b.depart());
        b.tick(7.9);assert(b.save()=="p00000ea603807c00000000000000310c0df0cdf9");
        State r;
        assert(r.load(b.save()));Trip(r,22,60);assert(r.tramMoving());
        Trip(r,23,60);assert(r.tramMoving()&&r.guide(25));
        r.tick(.15,7,-7);
        assert(r.target==-1&&r.tramMoving());
        Close(r.z,2.41,.026);Close(r.x-r.rail,5.28,.026);
        Checkpoint(r);
        Trip(r,25,60);Close(r.rail,344);
        r.tick(1,0,-1);Close(r.z,-10.12,.026);
        r.tick(1,-10,0);Close(r.x,330.35,.026);
        r.tick(1,0,15);Close(r.z,-2.1,.026);
        r.tick(1,28,0);Close(r.x,355.65,.026);
        Trip(r,26,60);Trip(r,27,60);Trip(r,22,60);Trip(r,21,60);
        Close(r.rail,264);
        Trip(r,24,60);Trip(r,26,60);Close(r.rail,264);
        Trip(r,27,60);
        r.tick(1,120,0);Close(r.x,452,.026);
        r.tick(2,344-r.x,0);assert(r.call()&&r.tramMoving()&&!r.onTram());
        r.tick(7.9,0,3);Close(r.z,1.23,.026);
        Checkpoint(r);Trip(r,23,60);Close(r.rail,344);
        Trip(r,6,60);
    }
    void Independent(){
        // Stage simultaneous empty bus and tram calls with the player
        // embarking on the lift. Change the viewpoint without advancing time.
        State b;
        b.x=153;assert(b.call());
        b.x=344;assert(b.call());
        b.x=236;b.z=-13.5;assert(b.floor(1));
        b.tick(2.6);Checkpoint(b);
        State r;
        assert(r.load(b.save())&&r.rising()&&r.moving()&&r.tramMoving());
        r.tick(2.6);assert(r.level==1&&!r.rising()&&r.moving()&&r.tramMoving());
        r.tick(10.6);assert(!r.tramMoving()&&r.rail==344&&r.moving());
        Checkpoint(r);r.tick(6);Close(r.progress,1);
        // Round trip the rider's offset in either direction, including
        // both door ramps. The other vehicle may be returning empty.
        for(bool east:{false,true})for(double t:{.001,.45,.9,3.21,7.9,13.41,14.9,15.35,15.79999}){
            State car;
            car.x=153;assert(car.call());
            if(east){car.x=344;assert(car.call());car.tick(15.8);}
            car.x=car.rail-3;car.z=2.95;
            assert(car.depart());car.tick(t);Checkpoint(car);
            State copy;assert(copy.load(car.save()));
            copy.tick(15.8-t);
            assert(!copy.tramMoving()&&copy.station()==22);
            Close(copy.x,(east?264:344)-3);Close(copy.tramDoor,1);
        }
    }
    void Market(){
        // Stairs are never required. Approach the passage from either end.
        State b;
        b.x=366;b.wet=true;
        b.tick(3,0,-8.05);
        Close(b.y,-2.2);assert(b.marketRamp()&&!b.marketCall());
        Checkpoint(b);
        b.tick(1,6,0);Close(b.x,367.25,.026);
        b.tick(1,366-b.x,0);b.tick(3,0,-7.5);
        Close(b.y,-4.4);assert(b.marketLevel==1);
        b.tick(3,14,0);b.tick(.2,0,-.4);
        assert(b.station()==31&&b.marketHeight==0);
        b.tick(3,0,18);Close(b.z,-2.1,.026);
        Close(b.y,-4.4);
        b.tick(3,0,-15.55-b.z);
        b.tick(2,-14,0);assert(b.marketRamp());
        b.tick(5,0,15.55);Close(b.y,0);assert(!b.marketLevel);
        Trip(b,29,60);
        b.tick(2,-15,0);Close(b.x,372.4,.026);
        assert(!b.marketRamp()&&!b.marketLevel);
        // A parked car below cannot be walked into at street level.
        Trip(b,31,60);
        Close(b.marketHeight,-4.4);
        b.tick(1,0,.4);b.tick(3,-14,0);b.tick(5,0,15.55);
        Trip(b,29,60);Close(b.marketHeight,-4.4);
        b.tick(2,14,.05);
        assert(b.marketCall()&&!b.atLift()&&!b.summon());
        b.tick(1,0,-3);Close(b.z,-16.35,.026);
        assert(!b.marketInside()&&b.marketSummon()&&!b.marketSummon());
        b.tick(2.6,0,-4);Close(b.marketHeight,-2.2);Close(b.y,0);
        Checkpoint(b);
        b.tick(2.6);
        assert(!b.marketRising()&&b.marketHeight==0);
        b.tick(1,0,-17-b.z);
        assert(!b.marketInside()&&!b.marketFloor(1));
        b.tick(1,0,-2);
        assert(b.marketInside()&&!b.inside()&&!b.marketFloor(0)&&!b.marketFloor(2)&&!b.floor(1));
        assert(b.marketFloor(1)&&!b.marketFloor(1));
        b.tick(2.6);Close(b.y,-2.2);Checkpoint(b);
        assert(b.save()=="p0003c1ea00271000000000000000000000000013f7a0524c");
        State r;
        assert(r.load(b.save())&&!r.marketFloor(0));
        r.tick(.3,-4,5);assert(r.marketInside()&&r.marketGate==0);
        r.tick(2.3);Close(r.y,-4.4);assert(r.marketFloor(0));
        r.tick(2.6);Checkpoint(r);Trip(r,28,60);
        // Guide takeover on both halves of the slope and in the side passage.
        for(int dest:{28,29,31,33,35})for(double z:{-1.24,-8.05,-14.64999,-14.71,-15.55,-16.39}){
            State g;
            g.x=366;g.tick(4,0,z);
            if(z<=-14.71)g.tick(1,4,0);
            Checkpoint(g);
            Trip(g,dest,24);
            Close(g.marketHeight,0);
        }
        // Stage independent calls without advancing time. The bath lift
        // travels empty while the market visitor travels down.
        State q;
        q.x=153;assert(q.call());
        q.x=344;assert(q.call());
        q.x=236;q.z=-13.5;assert(q.floor(1));
        q.x=394;q.z=-19;assert(q.marketFloor(1));
        q.tick(2.6);Checkpoint(q);
        assert(r.load(q.save())&&r.moving()&&r.tramMoving()&&r.marketRising()&&r.rising());
        Close(r.y,-2.2);Close(r.height,2.2);
        r.tick(2.6);assert(r.marketLevel==1&&!r.level&&r.moving()&&r.tramMoving());
        Close(r.y,-4.4);Close(r.height,4.4);Checkpoint(r);
        Trip(r,18,60);Close(r.y,4.4);
        Trip(r,34,60);Close(r.y,-4.4);
        Trip(r,6,60);
    }
    void FerryRide(){
        // The radio booth has one street entrance and no route through the rear.
        State b;
        b.wet=true;b.x=424;
        assert(b.station()==36&&!b.onboard()&&!b.depart());
        b.tick(1,0,-6);Close(b.z,-1.23,.026);
        b.tick(1,10,-b.z);b.tick(2,0,-15);Close(b.z,-10.12,.026);
        b.tick(2,15,0);Close(b.x,442.65,.026);
        b.tick(1,0,12);Close(b.z,-2.1,.026);
        Trip(b,37,60);Trip(b,38,60);
        b.tick(2,-5,0);b.tick(3,0,-b.z);
        b.tick(1,130,0);Close(b.x,452,.026);
        assert(!b.call());
        b.tick(1,449-b.x,.65);assert(b.call()&&!b.ferryMoving());
        b.tick(.5,0,1.05);
        assert(b.onFerry()&&b.onboard()&&!b.onTram()&&!b.depart());
        b.tick(1,0,2.95-b.z);
        assert(b.depart()&&b.ferryMoving()&&!b.moving()&&!b.tramMoving());
        b.tick(.45);Close(b.ferryDoor,.5);Close(b.ferry,449);
        b.tick(8.45);Close(b.ferrySpeed,1);Close(b.ferry,481);
        assert(b.save()=="p0000111703807c000000000000000000000000000000110d949096cc");
        Checkpoint(b);
        b.tick(8.9);assert(b.save()=="p0004e47103807c00000000000000000000000000000020000000198b");
        assert(b.depart()&&!b.depart()&&!b.call());
        b.tick(8.9);assert(b.save()=="p0000111703807c000000000000000000000000000000310d9490f08a");
        State r;
        assert(r.load(b.save()));
        Trip(r,39,60);Trip(r,40,60);
        assert(r.ferryMoving()&&r.onFerry()&&!r.onTram()&&r.guide(42));
        r.tick(.2,15,5);
        assert(r.target==-1&&r.ferryMoving());
        Close(r.z,5.49,.026);Close(r.x-r.ferry,6.28,.026);
        r.tick(.2,0,-9);Close(r.z,2.41,.026);
        Checkpoint(r);
        // Finish the return and cross again. Getting off at the wrong
        // bank must not send a guide over open water.
        Trip(r,41,60);Close(r.ferry,513);
        r.tick(2,-100,0);Close(r.x,510,.026);
        r.tick(2,180,0);Close(r.x,663.78,.026);
        Trip(r,43,60);
        r.tick(1,8,0);Close(r.x,540.65,.026);
        r.tick(1,0,12);Close(r.z,-2.1,.026);
        Trip(r,42,60);Trip(r,36,60);Close(r.ferry,449);
        // Empty repositioning and a manual deck crossing in each direction.
        for(bool island:{true,false}){
            State a;
            if(!island){a.x=513;assert(a.call());a.tick(17.8);}
            a.x=island?513:449;a.z=.65;
            assert(a.call()&&a.ferryMoving()&&!a.ferryRider);
            a.tick(8.9,0,5);Close(a.z,1.23,.026);
            Checkpoint(a);
            a.tick(8.9);a.tick(1,0,4.95-a.z);a.tick(1,-4,0);
            assert(a.station()==39&&a.depart());
            a.tick(8.9,8,0);assert(a.station()==40);
            Checkpoint(a);
            a.tick(8.9);assert(a.station()==40);
            a.tick(1,-4,0);a.tick(1,0,-4.95);
            Close(a.x,island?449:513);assert(!a.onboard());
        }
        // All vehicles and lifts travel independently through save and reload.
        State mixed;
        mixed.x=153;assert(mixed.call());
        mixed.x=344;assert(mixed.call());
        mixed.x=236;mixed.z=-13.5;assert(mixed.floor(1));
        mixed.x=394;mixed.z=-19;assert(mixed.marketFloor(1));
        mixed.x=445;mixed.z=4.95;assert(mixed.depart());
        mixed.tick(2.6);Checkpoint(mixed);
        assert(r.load(mixed.save())&&r.station()==39&&r.moving()&&r.tramMoving()&&r.ferryMoving());
        assert(r.rising()&&r.marketRising()&&r.y==0);
        r.tick(2.6);Close(r.height,4.4);Close(r.marketHeight,-4.4);Close(r.y,0);
        r.tick(10.6);assert(!r.tramMoving()&&r.moving()&&r.ferryMoving());
        r.tick(2);assert(!r.ferryMoving()&&r.moving()&&r.station()==39);
        Checkpoint(r);
        Trip(r,31,60);Trip(r,0,60);Trip(r,43,60);Trip(r,6,60);
    }
    void Bridge(){
        // A ground visit cannot cross between buildings at bridge height.
        State b;
        b.x=548;b.wet=true;
        assert(b.station()==44&&b.worksInside()==-1&&b.worksCall()==-1);
        assert(!b.worksRising(-1)&&!b.worksRising(2)&&!b.worksSummon()&&!b.worksFloor(1));
        b.tick(1,0,-5);Close(b.z,-1.23,.026);
        b.tick(2,10,-b.z);b.tick(2,0,-7);b.tick(3,47,0);
        Close(b.x,575.65,.026);assert(!b.worksLevel);
        b.tick(2,568-b.x,0);b.tick(2,0,-12.67-b.z);
        assert(b.worksCall()==0&&b.worksSummon()&&!b.marketCall()&&!b.atLift());
        b.tick(1,0,-1);assert(b.worksInside()==-1&&b.worksCall()==-1&&!b.worksFloor(1));
        b.tick(1,0,-15.5-b.z);
        assert(b.worksInside()==0&&!b.worksFloor(0)&&!b.worksFloor(2)&&b.worksFloor(1));
        b.tick(2.6);
        Close(b.y,2.2);assert(b.worksRising(0)&&!b.worksRising(1));
        assert(b.save()=="p00056ab800afc8000000000000000000000000000000000000000013f7a000000008e95");
        State r;
        assert(r.load(b.save())&&!r.worksFloor(0));
        r.tick(.2,6,4);
        assert(r.worksInside()==0&&r.z<=-14.64);
        Close(r.x,569.15,.026);
        r.tick(2.4);Checkpoint(r);
        Trip(r,51,60);
        // Upstairs the street exit is a wall. Enter the bridge only
        // through its side openings, and stay at full height throughout.
        r.tick(1,4,0);r.tick(3,0,16);
        Close(r.z,-2.1,.026);Close(r.y,4.4);
        r.tick(3,0,-7-r.z);r.tick(5,584-r.x,0);
        Close(r.x,584);Close(r.y,4.4);
        r.tick(1,0,-5);Close(r.z,-8.23,.026);
        r.tick(1,0,7);Close(r.z,-5.77,.026);
        r.tick(1,0,-7.76-r.z);assert(r.station()==49);
        Checkpoint(r);
        r.tick(3,16,0);r.tick(2,0,-12.67-r.z);
        assert(r.worksCall()==1&&r.worksHeight[1]==0);
        r.tick(.8,0,-4);Close(r.z,-13.12,.026);
        assert(r.worksInside()==-1&&r.worksSummon()&&!r.worksSummon());
        r.tick(2.6,0,-4);Close(r.worksHeight[1],2.2);Close(r.y,4.4);
        Checkpoint(r);
        r.tick(2.6);r.tick(1,0,-15.5-r.z);
        assert(r.worksInside()==1&&r.worksFloor(0));
        r.tick(2.6);Checkpoint(r);Close(r.y,2.2);
        r.tick(2.6);Close(r.y,0);
        r.tick(2,0,-7-r.z);r.tick(3,-32,0);Close(r.x,592.35,.026);
        Trip(r,48,60);Trip(r,47,60);
        // Use the local lift to reach the opposite upper room. The other
        // lift stays parked until a visitor actually needs it.
        State cross;
        cross.x=548;
        Trip(cross,45,24);Trip(cross,50,24);
        Close(cross.worksHeight[0],4.4);Close(cross.worksHeight[1],0);
        Trip(cross,45,24);Close(cross.worksHeight[0],0);
        Trip(cross,48,144);Trip(cross,51,144);
        Close(cross.worksHeight[1],4.4);Close(cross.worksHeight[0],0);
        Trip(cross,49,60);Trip(cross,46,60);Trip(cross,44,60);
        // Stage staggered passenger starts. The first car must finish
        // without changing a visitor's level in the second car.
        State pair;
        pair.x=153;assert(pair.call());
        pair.x=344;assert(pair.call());
        pair.x=513;assert(pair.call());
        pair.x=568;pair.z=-15.5;assert(pair.worksFloor(1));
        pair.tick(.7);pair.x=600;assert(pair.worksFloor(1));pair.tick(1.9);
        assert(pair.worksRising(0)&&pair.worksRising(1));
        Close(pair.worksHeight[0],2.2);Close(pair.y,pair.worksHeight[1]);
        Checkpoint(pair);assert(r.load(pair.save())&&r.moving()&&r.tramMoving()&&r.ferryMoving());
        r.tick(2.6);assert(!r.worksRising(0)&&r.worksRising(1)&&r.worksLevel==0);
        Close(r.y,r.worksHeight[1]);Checkpoint(r);
        r.tick(.7);assert(r.worksLevel==1&&r.worksInside()==1);
        Trip(r,51,60);Trip(r,49,60);Trip(r,47,60);
        Trip(r,32,60);Trip(r,19,60);Trip(r,50,60);Trip(r,6,60);
    }
    void Causeway(){
        State b;
        b.x=625;b.wet=true;
        assert(b.station()==52&&!b.reedCall()&&!b.reedUse());
        b.tick(1,0,-4);Close(b.z,-1.23,.026);
        b.tick(1,9,-b.z);b.tick(2,0,-18);Close(b.z,-10.12,.026);
        b.tick(2,40,0);Close(b.x,653.65,.026);
        b.tick(1,0,15);Close(b.z,-2.1,.026);
        Trip(b,53,60);Trip(b,54,60);
        b.tick(2,634-b.x,0);b.tick(2,0,-b.z);
        b.tick(2,250,0);Close(b.x,663.78,.026);
        assert(!b.reedCall()&&!b.reedUse());
        b.tick(1,660-b.x,.65-b.z);
        assert(b.reedCall()&&b.reedUse()&&!b.reedMoving());
        b.tick(.3,0,1.1);
        assert(!b.reedCall()&&!b.reedAboard()&&!b.reedUse()&&!b.depart());
        b.tick(.4,0,2.95-b.z);
        assert(b.reedAboard()&&b.onboard()&&!b.onFerry()&&!b.onTram()&&!b.reedRider);
        assert(b.reedUse()&&b.reedMoving()&&b.reedRider&&!b.reedUse());
        b.tick(.45);Close(b.reed,660);Close(b.reedDoor,.5);
        b.tick(10.45);Close(b.reed,705);Close(b.reedDoor,0);Close(b.reedSpeed,1);
        assert(b.save()=="p0000111703807c000000000000000000000000000000000000000000000000000001110a1d00765");
        State r;
        assert(r.load(b.save())&&!r.reedUse()&&!r.ferryMoving());
        Trip(r,55,60);Trip(r,56,60);
        assert(r.reedMoving()&&r.guide(59));
        r.tick(.2,12,9);
        assert(r.target==-1&&r.reedRider);
        Close(r.x-r.reed,6.28,.026);Close(r.z,5.49,.026);
        r.tick(.2,0,-10);Close(r.z,2.41,.026);
        Checkpoint(r);
        Trip(r,57,60);Close(r.reed,750);
        r.tick(1,-100,0);Close(r.x,746.22,.026);
        r.tick(1,280,0);Close(r.x,1009.78,.026);
        Trip(r,59,60);r.tick(1,12,0);Close(r.x,786.65,.026);
        r.tick(1,0,10);Close(r.z,-2.1,.026);
        Trip(r,58,60);
        b.tick(10.9);
        assert(b.reedAboard()&&!b.reedMoving()&&!b.reedRider&&b.reedUse());
        b.tick(10.9);Close(b.reed,705);
        assert(b.save()=="p0000111703807c000000000000000000000000000000000000000000000000000003110a1d06123");
        Trip(b,59,60);Close(b.reed,750);
        // Call the other bank in either weather. Never let a pedestrian
        // enter the flooded road or step onto a moving deck.
        for(bool east:{true,false}){
            State a;
            a.wet=east;
            if(!east){a.x=750;assert(a.call());a.tick(21.8);}
            a.x=east?750:660;a.z=.65;
            assert(a.reedCall()&&a.reedUse()&&a.reedMoving()&&!a.reedRider);
            a.tick(10.9,0,4);Close(a.z,1.23,.026);
            Checkpoint(a);
            a.tick(10.9);a.tick(.7,0,4.95-a.z);a.tick(.7,-4,0);
            assert(a.station()==55&&a.depart()&&!a.depart());
            a.tick(10.9,8,0);
            assert(a.station()==56&&a.reedAboard()&&!a.onFerry());
            Checkpoint(a);a.tick(10.9);
            a.tick(.7,-4,0);a.tick(.7,0,-4.95);
            Close(a.x,east?660:750);assert(!a.onboard()&&a.reedCall());
        }
        // Transport entities may all be active in one checkpoint. Each
        // staged relocation here takes zero simulation time.
        State mix;
        mix.x=153;assert(mix.call());
        mix.x=344;assert(mix.call());
        mix.x=513;assert(mix.call());
        mix.x=236;mix.z=-13.5;assert(mix.floor(1));
        mix.x=394;mix.z=-19;assert(mix.marketFloor(1));
        mix.x=568;mix.z=-15.5;assert(mix.worksFloor(1));
        mix.x=600;assert(mix.worksFloor(1));
        mix.x=656;mix.z=4.95;assert(mix.reedUse());
        mix.tick(2.6);Checkpoint(mix);
        assert(r.load(mix.save())&&r.station()==55&&r.reedMoving());
        assert(r.moving()&&r.tramMoving()&&r.ferryMoving());
        assert(r.rising()&&r.marketRising()&&r.worksRising(0)&&r.worksRising(1));
        Close(r.y,0);r.tick(2.6);
        Close(r.worksHeight[1],4.4);Close(r.marketHeight,-4.4);Close(r.y,0);
        r.tick(12.6);assert(!r.ferryMoving()&&!r.tramMoving()&&r.moving()&&r.reedMoving());
        Checkpoint(r);
        Trip(r,59,60);Trip(r,49,60);Trip(r,31,60);Trip(r,59,60);Trip(r,6,60);
    }
    void Lane(){
        // The same checkpoints travel between browser and native route loaders.
        State b;
        assert(b.load("p00078f7f830d4000000060a8"));
        b.tick(1,802-b.x,0);b.tick(1,0,-8);Close(b.z,-1.23,.026);
        b.tick(1,6,0);b.tick(1,0,-9.65-b.z);b.tick(1,-6,0);
        assert(b.station()==60&&b.save()=="p0007a60201944c0000008f02");
        b.tick(1,0,-4);Close(b.z,-10.12,.026);
        b.tick(1,6,0);b.tick(1,0,-15-b.z);b.tick(1,30.5,0);
        assert(b.save()=="p0007ff1e80c350000000dd17");
        b.tick(1,0,7);Close(b.z,-13.8,.026);
        b.tick(1,-2.5,0);b.tick(1,0,-12.85-b.z);
        assert(b.save()=="p0007f90401174c000000f42d");
        b.tick(1,0,-15-b.z);b.tick(1,28,0);b.tick(1,0,15);
        Close(b.x,864);Close(b.z,0);
        b.tick(1,150,0);Close(b.x,1009.78,.026);
        assert(b.load("p00086b39830d400000008ebe"));
        Trip(b,65,60);
        b.wet=true;
        assert(b.guide(60));
        bool halfway=false;
        for(int n=0;n<900&&b.target>=0;++n){
            b.tick(.04);Inspect(b);assert(b.z<=-9.65+Eps);
            if(!halfway&&b.x<849){
                assert(b.z<=-13.8&&b.load(b.save())&&b.guide(60));
                halfway=true;
            }
        }
        assert(halfway&&b.target==-1&&b.station()==60);
        for(double x:{808.,836.,864.}){
            for(double z:{-1.6,-2.1,-10.12,-12.,-13.8,-15.}){
                for(int destination:{60,63,65,66,67,57}){
                    b.x=x+.78;b.z=z;Checkpoint(b);
                    Trip(b,destination,24);
                }
            }
        }
        for(double x:{797.65,822.,850.,874.35}){
            b.x=x;b.z=-16.2;Checkpoint(b);
            assert(b.guide(64));b.tick(.1,-.2,0);assert(b.target==-1);
            Trip(b,56,24);
        }
        Trip(b,62,60);Trip(b,49,60);Trip(b,31,60);Trip(b,64,60);Trip(b,6,60);
    }
    void Court(){
        State b;
        assert(b.load("p00086b39930d40000000341d"));
        b.tick(1.,895.-b.x,0.);
        b.setWestShut(true);b.tick(1.,0.,-8.);Close(b.z,-1.23,.026);
        b.setWestShut(false);b.tick(1.,0.,-1.55-b.z);
        assert(b.save()=="p0008890f02d0b40000009b58");
        State closed;
        closed.setWestShut(true);
        assert(closed.load(b.save())&&closed.westShut);Close(closed.z,-1.23);
        b.tick(.2,0.,-.3);b.setWestShut(true);Close(b.z,-2.1);
        b.tick(1.,0.,-7.-b.z);
        // Start up the stairs from the west. Both side rails and the
        // upper west end block a step into open space.
        b.tick(2.,16.,0.);Close(b.x,911.);Close(b.y,2.2);Checkpoint(b);
        assert(b.towerStair()&&!b.towerInside());
        b.tick(.6,0.,4.);Close(b.z,-5.77,.026);
        b.tick(.6,0.,-7.-b.z);
        assert(b.load("p0008b01f01fbd000000000000000000000000000000000000000000000000000000000000001000000057c2"));
        Close(b.y,2.2);
        b.tick(2.,9.,0.);Close(b.x,920.);Close(b.y,4.4);
        b.tick(1.,0.,3.);b.tick(3.,-20.,0.);b.tick(1.,0.,-3.);
        b.tick(1.,6.,0.);Close(b.x,903.78,.026);
        b.tick(1.,0.,-9.65-b.z);b.tick(3.,943.-b.x,0.);
        assert(b.towerCall()&&!b.towerInside()&&!b.towerFloor(2));
        b.tick(.4,0.,-5.);Close(b.z,-10.12,.026);
        assert(b.towerSummon()&&b.towerRising());
        b.tick(2.6);Close(b.y,4.4);Close(b.towerHeight,2.2);Checkpoint(b);
        b.tick(2.6);b.tick(1.,0.,-11.-b.z);
        assert(!b.towerInside()&&!b.towerCall()&&!b.towerFloor(0));
        b.tick(1.,0.,-12.8-b.z);
        assert(b.towerInside()&&!b.towerFloor(1)&&!b.towerFloor(-1)&&!b.towerFloor(3));
        assert(b.towerFloor(0)&&!b.towerFloor(2));
        b.tick(.425);Close(b.towerGate,.5);
        b.tick(2.175,0.,5.);Close(b.z,-11.55,.026);Close(b.y,2.2);
        Checkpoint(b);b.tick(2.6);Close(b.y,0.);
        b.tick(1.,0.,-12.8-b.z);
        assert(b.towerFloor(2));
        b.tick(4.35);Close(b.y,4.4);
        assert(b.save()=="p0008fe3f01194000000000000000000000000000000000000000000000000000000000000000026a338bfd3");
        State r;
        assert(r.load(b.save())&&r.towerInside()&&r.towerRising()&&r.towerGate==0.);
        r.tick(4.35);Close(r.y,8.8);
        assert(r.save()=="p0008fe3f011940000000000000000000000000000000000000000000000000000000000000022200000b136");
        r.tick(1.,0.,15.);Close(r.z,-2.1,.026);
        r.tick(1.,0.,-7.-r.z);r.tick(3.,-42.,0.);Close(r.x,901.);Close(r.y,8.8);
        assert(!r.towerStair());
        Trip(r,73,60);Trip(r,69,60);
        // Guide 71 must walk the public stair even with the west door
        // shut. Interrupt a stair climb, reload it and reverse on foot.
        r.setWestShut(true);
        assert(r.guide(71));
        for(int n=0;n<500&&!r.towerStair();++n)r.tick(.04);
        assert(r.towerStair()&&!r.towerRising());
        r.tick(1.8);assert(r.y>1.&&r.y<2.);Checkpoint(r);
        assert(r.load(r.save())&&r.towerStair()&&r.westShut);
        r.tick(2.,-6.,0.);Close(r.y,0.);
        Trip(r,71,60);Trip(r,74,60);Trip(r,75,60);
        assert(r.westShut);
        // Take over in each doorway, on either stair landing, or in the
        // cabin. Stay clear of the rails even on a sideways approach.
        for(int goal:{67,69,70,71,72,73,74,75}){
            for(double pos:{895.,943.}){
                State q;
                q.x=pos;q.z=-1.76;
                q.setWestShut(goal%2==1);
                Checkpoint(q);Trip(q,goal,24);
            }
            for(double pos:{903.78,904.,910.99999,911.,918.,918.22}){
                State q;
                q.x=pos;q.z=-7.;q.towerLevel=pos>=911.?1:0;
                q.tick(.04);Checkpoint(q);
                assert(q.load(q.save()));Trip(q,goal,24);
            }
            for(int floorIndex:{0,1,2}){
                State q;
                q.x=911.;q.z=-4.;q.towerLevel=floorIndex;
                q.tick(.04);Checkpoint(q);Trip(q,goal,24);
                State car;
                car.x=943.;car.z=-12.8;
                if(floorIndex){assert(car.towerFloor(floorIndex));car.tick(9.);}
                car.tick(.5,-.94,0.);
                Checkpoint(car);Trip(car,goal,24);
            }
        }
        // A summoned empty car can continue while the player boards the bus.
        State mixed;
        mixed.x=943.;mixed.z=-9.65;mixed.towerLevel=2;
        assert(mixed.towerSummon());
        mixed.x=656.;mixed.z=4.95;mixed.towerLevel=0;assert(mixed.reedUse());
        mixed.tick(4.35);Checkpoint(mixed);
        assert(mixed.save().size()==88&&mixed.towerRising()&&mixed.reedMoving());
        Trip(mixed,74,60);Trip(mixed,49,60);Trip(mixed,31,60);Trip(mixed,72,60);Trip(mixed,6,60);
    }
    void Kite(){
        State b;
        b.x=968.;assert(b.station()==76&&!b.launchCall()&&!b.launchUse());
        b.tick(1.,16.,0.);assert(b.station()==77);
        b.tick(1.,16.,0.);assert(b.station()==78);
        b.tick(1.,6.,.65);assert(b.launchCall()&&b.launchUse()&&!b.launchMoving());
        b.tick(.35,0.,1.1);assert(!b.launchCall()&&!b.launchAboard()&&!b.launchUse()&&!b.depart());
        Checkpoint(b);
        b.tick(1.,0.,4.95-b.z);b.tick(1.,-4.,0.);
        assert(b.station()==79&&b.launchAboard()&&b.onboard()&&!b.reedAboard());
        assert(b.depart()&&b.launchRider&&!b.launchUse());
        b.tick(.45);Close(b.launch,1006.);Close(b.launchDoor,.5);
        b.tick(10.45);Close(b.launch,1051.);Close(b.launchDoor,0.);Close(b.launchSpeed,1.);
        assert(b.save()=="p0000075303ce9c0000000000000000000000000000000000000000000000000000000000000000000001110a1d02c3e");
        Checkpoint(b);
        State r;assert(r.load(b.save())&&r.station()==79&&r.guide(83));
        r.tick(1.,8.,0.);assert(r.target==-1&&r.station()==80&&r.launchMoving());
        Checkpoint(r);
        r.tick(.7,-4.,0.);r.tick(.8,0.,-6.);
        Close(r.z,2.41,.026);assert(r.launchAboard());
        r.tick(8.4);Close(r.launchDoor,1.);Close(r.launch,1096.);
        assert(!r.launchMoving()&&!r.launchRider&&r.launchAboard());
        r.tick(1.,0.,-r.z);assert(!r.onboard()&&r.launchCall());
        r.tick(1.,10.,0.);r.tick(1.,0.,-9.65);assert(r.station()==81);
        r.tick(1.,0.,-4.);Close(r.z,-10.12,.026);
        r.tick(1.,6.,0.);r.tick(1.,0.,-4.);Close(r.z,-12.5,.026);
        Checkpoint(r);
        Trip(r,82,60);Trip(r,83,60);
        r.tick(1.,0.,9.65);r.tick(1.,120.,0.);Close(r.x,1236.78,.026);
        Trip(r,80,60);Trip(r,79,60);
        assert(r.launchUse()&&r.launchPhase==3);
        r.tick(10.9);Close(r.launch,1051.);Checkpoint(r);
        Trip(r,78,60);Close(r.launch,1006.);
        for(int goal:{6,31,55,73,76,79,80,81,82,83}){
            State a;
            a.x=1096.;assert(a.call()&&a.launchMoving()&&!a.launchRider);
            a.tick(2.,0.,4.);Close(a.z,1.23,.026);
            Checkpoint(a);Trip(a,goal,24);
            for(double pos:{1106.,1140.}){
                State q;
                q.x=pos;q.z=-1.58;Checkpoint(q);Trip(q,goal,24);
            }
        }
        State mixed;
        mixed.x=1096.;assert(mixed.launchUse());
        mixed.x=656.;mixed.z=4.95;assert(mixed.reedUse());
        mixed.tick(5.12);Checkpoint(mixed);
        assert(mixed.save().size()==96&&mixed.reedRider&&mixed.launchMoving());
        Trip(mixed,83,60);Trip(mixed,6,60);
    }
    void Rill(){
        State b;
        b.x=1149.;assert(!b.rillCall()&&!b.rillSummon()&&!b.rillFloor(1));
        b.tick(1.,12.,0.);b.tick(1.,0.,-9.65);
        assert(b.station()==84);Checkpoint(b);
        b.tick(1.,14.,0.);assert(b.station()==86);
        b.tick(1.,7.,0.);Close(b.x,1179.35,.026);
        b.tick(1.,0.,-6.-b.z);b.tick(1.,1186.-b.x,0.);
        b.tick(1.,0.,-9.65-b.z);assert(b.rillCall()&&b.rillSummon()&&!b.rillRising());
        b.tick(1.,0.,-1.55);assert(!b.rillCall()&&!b.rillInside()&&!b.rillFloor(1));
        b.tick(1.,0.,-12.8-b.z);assert(b.rillInside()&&!b.rillFloor(0)&&!b.rillFloor(-1)&&!b.rillFloor(2));
        assert(b.rillFloor(1)&&!b.rillFloor(1));
        b.tick(.425);Close(b.rillGate,.5);
        b.tick(2.175);Close(b.y,2.2);Close(b.rillGate,0.);
        assert(b.save()=="p000b4f82011940000000000000000000000000000000000000000000000000000000000000000000000000000000013f7a0dbd6");
        Checkpoint(b);
        State r;
        assert(r.load(b.save())&&r.rillInside()&&r.rillRising()&&!r.rillFloor(0));
        r.tick(.5,0.,4.);assert(r.rillInside());Close(r.z,-11.55,.026);
        r.tick(2.1);assert(r.rillLevel==1&&!r.rillRising());Close(r.y,4.4);
        r.tick(1.,0.,-6.-r.z);r.tick(1.,31.,0.);
        r.tick(1.,0.,9.);Close(r.z,-2.1,.026);Checkpoint(r);
        r.tick(1.,0.,-9.65-r.z);assert(r.station()==91);
        Trip(r,89,60);Trip(r,88,60);Trip(r,87,60);
        assert(!r.rillLevel&&r.rillGate==1.);
        Trip(r,85,60);r.tick(1.,0.,9.65);r.tick(1.,80.,0.);Close(r.x,1236.78,.026);
        Trip(r,90,60);Trip(r,81,60);Trip(r,91,60);
        // Walking on one floor while the empty car is arriving cannot
        // change the visitor's height. Preserve both the lift and the boat.
        State mixed;
        mixed.x=1186.;mixed.z=-9.65;mixed.rillLevel=1;
        assert(mixed.rillSummon()&&mixed.rillRising());
        mixed.tick(.9,0.,-3.);Close(mixed.z,-10.12,.026);Close(mixed.y,4.4);
        mixed.x=1002.;mixed.z=4.95;mixed.rillLevel=0;
        assert(mixed.launchUse());mixed.tick(1.7);Checkpoint(mixed);
        assert(mixed.save().size()==104&&mixed.launchRider&&mixed.rillRising());
        State q;assert(q.load(mixed.save())&&q.launchMoving()&&q.rillRising());
        Trip(q,89,60);Trip(q,78,60);Trip(q,90,60);
        for(int goal:{6,73,79,81,84,85,87,88,89,90,91}){
            for(double pos:{1161.,1217.}){
                State h;h.wet=pos>1186.;h.x=pos;h.z=-1.75;
                Checkpoint(h);Trip(h,goal,24);
            }
            for(double pos:{1180.,1192.}){
                State h;h.wet=goal%2==1;h.x=pos;h.z=pos>1186.?-4.77:-7.23;
                h.rillLevel=pos>1186.?1:0;h.tick(.01);
                Checkpoint(h);Trip(h,goal,24);
            }
        }
    }
}

int main(){
    {
        State Door;
        assert(Door.load("p000347d803807c0000000000000020000000f118"));
        Door.z=1.4500000000000004;
        assert(!Door.onboard());Checkpoint(Door);
        Door.z=1.451;assert(Door.onTram());Checkpoint(Door);
    }
    Manual();Weather();Malformed();TramRide();Independent();Market();FerryRide();Bridge();Causeway();Lane();Court();Kite();Rill();
    for(double X:{231.67999,232.32001,243.67999,244.32001}){
        State Edge;Edge.x=X;Edge.z=-10.28;Checkpoint(Edge);
    }
    State Town; Town.x=178.;Town.wet=true;
    Town.tick(1.,0.,-5.);Close(Town.z,-1.23,.026);
    Town.wet=false;Town.tick(1.,0.,-4.);
    Town.wet=true;Checkpoint(Town);
    Town.tick(2.,0.,-7.);assert(Town.z< -10.);Checkpoint(Town);
    Town.tick(4.,0.,15.);Close(Town.z,-9.22,.026);
    Trip(Town,9,60);Trip(Town,12,60);Trip(Town,6,60);
    for(int Hz:{24,60,144}){
        // Reuse the two weather-dependent origins without repeating
        // every inbound walk. Preserve precise vehicle and lift positions.
        for(int I=0;I<92;++I){
            if(I==6)continue;
            State Starts[2];
            Starts[0].wet=true;Starts[0].setWestShut(true);
            for(State& B:Starts)Trip(B,I,Hz);
            for(int J=0;J<92;++J){
                const State& Origin=Starts[(I+J)%2];
                State B;B.wet=Origin.wet;B.setWestShut(Origin.westShut);
                assert(B.load(Origin.save()));
                Trip(B,J,Hz);
            }
        }
        // Both sides of the viaduct, doorway edges, desk corners and mid-ride saves.
        for(const char* S:{
            "r000007dc8020080000008a7f","r200024158145640000003e97","r00013b7a8020080000005d13",
            "r10017770814c6c0557301cad","r200183a5802008000000d327","r00018fda81b6ac000000d996",
            "r3000c5c101569406ddd07387","r000017e081b83c000000c16b","r200169dd81e4c40000001ed6",
            "r110017e0820ef403f7a019ac","r3100008981e4c411da50166b","r000085bd8156940000005f2f",
            "r2000f4ad815694000000b61f"
        })for(int I=0;I<92;++I){
            State B;B.wet=true;
            assert(B.load(S));
            Trip(B,I,Hz);
        }
    }
    std::cout<<Trips<<" journeys, "<<Frames<<" checked states\n";
}
