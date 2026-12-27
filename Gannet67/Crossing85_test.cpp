// g++ -std=c++17 -O2 Crossing85_test.cpp -o crossing85 && ./crossing85
#ifdef NDEBUG
#error Keep assertions enabled for the crossing audit
#endif
#include "Source/Gannet/Crossing85.h"
#include <cassert>
#include <iostream>
#include <limits>

namespace
{
    using Crossing85::State;
    constexpr double Eps=1.e-8;
    int Walks=0,Frames=0;
    void Close(double A,double B,double Tolerance=1.e-7){
        assert(std::abs(A-B)<Tolerance);
    }
    void Inspect(const State& C){
        ++Frames;
        for(double K:{C.speed,C.progress,C.stern,C.bow})assert(K>=0.&&K<=1.);
        assert(C.stern*C.bow==0.);
        if(C.speed>Eps)assert(C.bow<Eps&&C.stern<Eps);
        if(C.stern>Eps)Close(C.progress,0.);
        if(C.bow>Eps)Close(C.progress,1.);
        const double A=std::abs(C.x),D=C.z-22.*C.progress;
        if(C.exit){
            assert(!C.onboard()&&!C.moving()&&C.target==-1&&C.station()==-1);
            Close(C.z,0.);
        }else if(C.onboard()){
            assert(A<=1.22+Eps&&D>=-Eps&&D<=8.+Eps);
            if(D<.36-Eps)assert(A<=.72+Eps&&!C.moving()&&C.stern==1.);
            if(D>7.64+Eps)assert(A<=.72+Eps&&C.atSchool());
        }else{
            assert(C.atSchool()&&C.z>=30.-Eps&&C.z<=40.56+Eps&&A<=5.55+Eps);
            if(C.z<30.36-Eps)assert(A<=.72+Eps);
            if(C.z>32.06+Eps&&C.z<34.54-Eps)assert(A<=2.81+Eps);
            if(C.z>38.38+Eps)assert(A>=2.69-Eps);
        }
    }
    void Checkpoint(const State& C){
        const auto Raw=C.save();
        State R;
        assert(Raw.size()==22&&R.load(Raw)&&R.save()==Raw);
        assert(R.target==-1&&R.exit==C.exit&&R.moving()==C.moving());
        Close(C.x,R.x,.00006);
        Close(C.z,R.z,.0001);
        Inspect(R);
    }
    void Journey(State& C,int Goal,int Hz){
        assert(C.guide(Goal));
        for(int N=0;C.target>=0&&N<50*Hz;++N){
            const double X=C.x,P=C.progress,Z=C.z-22.*P;
            C.tick(1./Hz);
            assert(std::hypot(C.x-X,C.z-22.*C.progress-Z)<=2.8/Hz+Eps);
            assert(std::abs(C.progress-P)*22.<=3.75/Hz+Eps);
            Inspect(C);
            if(N%Hz==0)Checkpoint(C);
        }
        assert(C.target==-1&&(Goal==5?C.exit:C.station()==Goal));
        const auto M=Crossing85::stop(Goal);
        Close(C.x,M.x);Close(C.z,M.z+(Goal<2?22.*C.progress:0.));
        Checkpoint(C);
        ++Walks;
    }
    void Manual(){
        State C;
        assert(C.save()=="c00ea60012c0000000b4ba");
        assert(!C.guide(-1)&&!C.guide(6));
        C.x=.6;
        C.tick(.1,0.,-.3);
        assert(!C.depart()&&!C.exit);
        C.tick(.3,0.,-.6);
        assert(C.exit&&!C.depart()&&!C.guide(0));
        C.reset();
        assert(C.depart()&&!C.depart());
        C.tick(.55);
        Close(C.stern,.5);Close(C.progress,0.);
        C.tick(6.05);
        Close(C.speed,1.);Close(C.progress,.5);
        assert(C.save()=="c10ea60012c00a12208e8b");
        Checkpoint(C);
        C.tick(6.6);
        assert(C.atSchool()&&C.save()=="c20ea60012c000000070bc");
        assert(C.depart());
        C.tick(6.6);
        assert(C.save()=="c30ea60012c00a12204a8d");
        C.tick(6.6);C.tick(.25,0.,-1.);
        assert(C.exit&&C.save()=="c40ea6000000000000ed30");
        C.reset();
        assert(C.depart()&&C.guide(4));
        C.tick(2.,8.,11.);
        assert(C.moving()&&C.target==-1&&C.onboard());
        Close(C.x,1.22,.026);Close(C.z-C.progress*22.,7.64,.026);
        C.tick(12.);
        C.tick(.5,0.,2.);
        assert(C.onboard());
        C.tick(.5,-C.x,0.);
        C.tick(1.,0.,3.7);
        assert(!C.onboard()&&!C.depart());
        C.tick(2.,7.,0.);Close(C.x,2.81,.026);
        C.tick(4.,-10.,0.);Close(C.x,-2.81,.026);
        C.tick(1.,-C.x,0.);
        C.tick(4.,0.,12.);Close(C.z,38.38,.026);
        C.tick(4.,0.,-14.);
        assert(C.onboard()&&C.depart());
        C.tick(14.);
        assert(!C.exit);
        C.tick(3.,0.,-12.);
        assert(C.exit);
    }
    void Malformed(){
        State C;
        assert(C.guide(2));
        C.tick(4.);
        const auto Before=C.save();
        for(const char* Raw:{"","c","c00ea60012c0000000b4bb",
             // Valid checksums on invalid positions, clocks and door combinations.
             "c0106e4004b0000000bc9e","c111ad000fa00186a09ed9","c10ea6012ad40186a0089b",
             "c10ea60055f014244059b8","c20ea6013a74002710a0be","c2075301adb0000000081b",
             "c215f901adb0000000cfed","c20ea602981000000035ae","c2109a013a100000001899",
             "c30ea601adb0000000b8a1","c40ea60010680000004591","c00ea6000000000000752c"}){
            assert(!C.load(Raw)&&C.save()==Before&&C.target==2);
        }
        assert(C.load(Before)&&C.target==-1);
        C.tick(17.);
        assert(C.atSchool()&&C.onboard());
        C.z=std::numeric_limits<double>::quiet_NaN();
        assert(C.save().empty());
    }
}

int main(){
    Manual();
    Malformed();
    for(int Hz:{24,60,144}){
        for(int From=0;From<5;++From)for(int To=0;To<6;++To){
            State C;
            Journey(C,From,Hz);
            Journey(C,To,Hz);
        }
        for(const char* Raw:{"c21a1f82d5000000008634","c2032c816378000000768f",
             "c21a1f820b70000000492e","c2032c8188f8000000c0c3","c21a1f81e9d8000000f7ea",
             "c210680138800000002403","c20ea6027fd80000001013","c20ea6014690000000d648"}){
            for(int To=0;To<6;++To){
                State C;
                assert(C.load(Raw));
                Checkpoint(C);
                Journey(C,To,Hz);
            }
        }
        State C;
        assert(C.depart());C.tick(3.);Journey(C,5,Hz);
        C.reset();assert(C.depart());C.tick(14.);assert(C.depart());C.tick(4.);Journey(C,3,Hz);
    }
    std::cout<<Walks<<" crossings and walks, "<<Frames<<" checked states\n";
}
