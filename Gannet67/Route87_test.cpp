// g++ -std=c++17 -O2 Route87_test.cpp -o route90 && ./route90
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
        assert(X>=0.&&X<=357.78+Eps&&B.progress>=0.&&B.progress<=1.);
        assert(B.speed>=0.&&B.speed<=1.&&B.door>=0.&&B.door<=1.);
        if(B.speed>Eps)Close(B.door,0.);
        if(B.door>Eps)Close(B.progress,std::round(B.progress));
        if(!B.moving())Close(B.door,1.);
        assert(B.rail>=264.&&B.rail<=344.&&B.tramSpeed>=0.&&B.tramSpeed<=1.);
        assert(B.tramDoor>=0.&&B.tramDoor<=1.);
        if(B.tramSpeed>Eps)Close(B.tramDoor,0.);
        if(B.tramDoor>Eps)Close(B.rail,B.rail>304.?344.:264.);
        if(!B.tramMoving())Close(B.tramDoor,1.);
        assert(B.onTram()==(X>250.&&B.onboard()));
        if(B.exit)assert(X==0.&&B.station()==-1&&B.target==-1);
        if(Z>1.23+Eps){
            const bool IsTram=X>250.;
            const double U=std::abs(X-(IsTram?B.rail:9.+144.*B.progress));
            if(Z<2.41-Eps)assert(U<=.78+Eps&&!(IsTram?B.tramMoving():B.moving()));
            else assert(B.onboard()&&U<=(IsTram?5.28:4.78)+Eps&&Z<=3.49+Eps);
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
        R.wet=B.wet;
        assert((S.size()==25||S.size()==33||S.size()==41)&&R.load(S)&&R.save()==S&&R.target==-1);
        assert(R.moving()==B.moving()&&R.exit==B.exit&&R.onboard()==B.onboard());
        assert(B.tramMoving()==R.tramMoving()&&B.onTram()==R.onTram());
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
        for(int N=0;N<Hz*230&&B.target>=0;++N){
            const double X=B.x,Z=B.z,P=B.progress,Rail=B.rail;
            const bool Aboard=B.onboard(),Tram=B.onTram();
            B.tick(1./Hz);
            const double Bus=144.*(B.progress-P);
            assert(std::abs(Bus)<=13.5/Hz+Eps&&std::abs(B.rail-Rail)<=150./14./Hz+Eps);
            assert(std::hypot(B.x-X-(Tram?B.rail-Rail:Aboard?Bus:0.),B.z-Z)<=2.8/Hz+Eps);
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
        assert(!B.call()&&!B.depart()&&!B.guide(-1)&&!B.guide(28));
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
        r.tick(1,8,0);Close(r.x,357.78,.026);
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
}

int main(){
    Manual();Weather();Malformed();TramRide();Independent();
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
        for(int I:{0,1,2,3,4,5,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27})for(int J=0;J<28;++J){
            State B;
            B.wet=(I+J)%2==0;
            Trip(B,I,Hz);Trip(B,J,Hz);
        }
        // Both sides of the viaduct, doorway edges, desk corners and mid-ride saves.
        for(const char* S:{
            "r000007dc8020080000008a7f","r200024158145640000003e97","r00013b7a8020080000005d13",
            "r10017770814c6c0557301cad","r200183a5802008000000d327","r00018fda81b6ac000000d996",
            "r3000c5c101569406ddd07387","r000017e081b83c000000c16b","r200169dd81e4c40000001ed6",
            "r110017e0820ef403f7a019ac","r3100008981e4c411da50166b","r000085bd8156940000005f2f",
            "r2000f4ad815694000000b61f"
        })for(int I=0;I<28;++I){
            State B;B.wet=true;
            assert(B.load(S));
            Trip(B,I,Hz);
        }
    }
    std::cout<<Trips<<" journeys, "<<Frames<<" checked states\n";
}
