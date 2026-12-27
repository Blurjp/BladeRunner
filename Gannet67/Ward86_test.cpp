// g++ -std=c++17 -O2 Ward86_test.cpp -o ward86 && ./ward86
#ifdef NDEBUG
#error Keep assertions enabled for the ward audit
#endif
#include "Source/Gannet/Ward86.h"
#include <cassert>
#include <iostream>
#include <limits>

namespace
{
    using Ward86::State;
    int Trips=0,Frames=0;
    constexpr double Eps=1.e-8;
    void Close(double A,double B,double Tol=1.e-7){assert(std::abs(A-B)<Tol);}
    void Inspect(const State& W){
        ++Frames;
        const double X=W.x,Z=W.z;
        assert(W.level>=0&&W.level<=2&&W.door>=0.&&W.door<=1.);
        assert(W.height>=-Eps&&W.height<=8.8+Eps);
        if(W.door>Eps)Close(W.height/4.4,std::round(W.height/4.4));
        if(!W.moving())Close(W.door,1.);
        if(W.inside())Close(W.y,W.height);
        else Close(W.y,W.level*4.4);
        if(W.exit)assert(W.level==0&&Z==0.&&W.target==-1&&W.station()==-1);
        if(Z<3.67-Eps){
            assert(W.level==0&&Z>=0.&&std::abs(X)<=(Z>2.78+Eps?.88:1.08)+Eps);
            return;
        }
        assert(X>=-.93-Eps&&X<=8.93+Eps);
        if(Z>11.78+Eps&&X>2.78+Eps&&X<6.02-Eps){
            if(Z<12.22-Eps)assert(!W.moving()&&X>=3.62-Eps&&X<=5.18+Eps);
            else assert(X>=3.22-Eps&&X<=5.58+Eps&&Z<=15.28+Eps);
            Close(W.y,W.height);
        }else assert(Z<=14.58+Eps);
        if(Z>5.58+Eps&&Z<9.02-Eps)assert(X>=.42-Eps&&X<=7.58+Eps);
        if(X>6.08+Eps&&Z<10.22-Eps){
            assert(W.level!=2||W.access);
            assert(Z<=9.78+Eps);
            if(X<6.52-Eps)assert(Z>=6.32-Eps&&Z<=8.28+Eps);
        }
    }
    void Checkpoint(const State& W){
        State R;
        const auto S=W.save();
        R.access=W.access;
        assert(S.size()==24&&R.load(S)&&R.save()==S&&R.target==-1);
        assert(R.level==W.level&&R.moving()==W.moving()&&R.exit==W.exit);
        Close(W.x,R.x,.00006);Close(W.z,R.z,.00006);Close(W.y,R.y,.00006);
        Close(W.height,R.height,.00006);Close(W.door,R.door,.00006);
        Inspect(R);
    }
    void Trip(State& W,int I,int Hz){
        assert(W.guide(I));
        for(int N=0;N<Hz*35&&W.target!=-1;++N){
            const double X=W.x,Z=W.z,Y=W.y;
            W.tick(1./Hz);
            assert(std::hypot(W.x-X,W.z-Z)<=2.8/Hz+Eps);
            assert(std::abs(W.y-Y)<=3.44/Hz+Eps);
            Inspect(W);
            if(N%Hz==0)Checkpoint(W);
        }
        assert(W.target==-1&&(I==6?W.exit:W.station()==I));
        Checkpoint(W);
        ++Trips;
    }
    void Manual(){
        State W;
        assert(W.save()=="w000004e200157c00000896e");
        assert(!W.request(2)&&!W.call()&&!W.guide(-1)&&!W.guide(7)&&!W.guide(5));
        W.tick(1.,3.,0.);
        W.tick(2.,0.,6.);
        Close(W.x,1.08,.026);Close(W.z,2.78,.026);
        W.tick(.5,-W.x,0.);W.tick(2.,0.,-5.);
        assert(W.exit&&!W.guide(1)&&W.save()=="w000104e200000000000517d");
        W.reset();
        assert(W.load("w02200fa001b58000000c9de")&&W.call());
        W.tick(3.2);
        Close(W.height,4.4);Close(W.y,0.);Close(W.door,0.);
        W.tick(.2,0.,3.);
        Close(W.z,11.78,.026);
        assert(!W.inside()&&!W.request(1));
        Checkpoint(W);
        W.tick(4.);
        assert(!W.moving()&&W.call());
        W.tick(1.,0.,2.);
        assert(W.inside()&&!W.request(-1)&&!W.request(0)&&!W.request(3));
        assert(W.load("w00000fa0020f5800000b66f")&&W.request(2));
        W.tick(.4);Close(W.door,.5);Close(W.height,0.);
        assert(!W.call()&&!W.request(1));
        W.tick(2.8);
        Close(W.height,4.4);Close(W.y,4.4);
        assert(W.save()=="w00200fa0020f584e200efa2");
        assert(W.guide(3));
        W.tick(.1,6.,-7.);
        assert(W.target==-1&&W.inside()&&W.moving());
        Close(W.z,12.22,.026);Close(W.x,5.58,.026);
        W.tick(4.);
        assert(!W.moving()&&W.level==2&&W.door==1.);
        Trip(W,4,60);
        W.tick(2.,9.,0.);Close(W.x,6.08,.026);
        assert(!W.guide(5));
        W.access=true;
        W.tick(1.,4.,0.);Close(W.x,7.58,.026);
        W.tick(1.,0.,4.);Close(W.z,9.78,.026);
        W.tick(1.,-4.,0.);Close(W.x,6.52,.026);
        Trip(W,5,60);
        assert(W.save()=="w22201656c11d2800000e784");
        Trip(W,6,60);
        W.reset();
        assert(!W.access&&!W.load("w22201656c11d2800000e784"));
    }
    void Malformed(){
        State W;
        assert(W.load("w00200fa0020f584e200efa2")&&W.guide(0));
        const auto Before=W.save();
        // Recomputed checksums on impossible doors, feet and clocks.
        for(const char* S:{"","w","w00200fa0020f584e200efaf",
            "w000004e200000000000739e","w0000071480753000000fa32","w111004e200271000000e8db",
            "w2220148200f2300000072ab","w000013e5c1863c0000070a1","w00001770011d2800000fdb6",
            "w000005dc011d280000016d1","w10000fa001fbd00000079c2","w00100fa001d4c000000ccad",
            "w00100fa0020f58753008a15","w00000fa0020f5802710b993","w01200c35009c4009c405c9b",
            "w000106f5411d2800000df43","w00000fa00255a80000079f1","w00000d6741d4c0000009460",
            "w0000061a823ab400000623f","w00001abbc0bb8000000255a","w0000079180426800000e138",
            "w0000027d80bb8000000e390"
        })assert(!W.load(S)&&W.save()==Before&&W.target==0);
        assert(W.load(Before)&&W.target==-1);
        W.tick(4.);
        assert(W.level==2&&W.inside());
        W.z=std::numeric_limits<double>::quiet_NaN();
        assert(W.save().empty());
    }
}

int main(){
    Manual();
    Malformed();
    for(int Hz:{24,60,144}){
        for(int From=0;From<6;++From)for(int To=0;To<7;++To){
            State W;
            W.access=true;
            Trip(W,From,Hz);
            Trip(W,To,Hz);
        }
        // Rear alcoves, divider, bridge edges, occupied and empty rides.
        for(const char* S:{
            "w00000785006c9800000009f","w0000029cc0d9f8000006a8f","w1220029cc08f5c0000026db",
            "w211013ba011d280000019b6","w2220029cc2398800000abb0","w11101aaf423988000001b17",
            "w11101aaf417e08000004248","w00001aaf408f5c00000d622","w000014cd017e0800000a6b4",
            "w000013ba018f3800000341a","w22200db881db64000006ed2","w11100cbe8254e0000001356",
            "w00201281820f583a980c897","w21200bab8239880c3502a8a"
        })for(int I=0;I<7;++I){
            State W;
            assert(W.load(S));
            if(I==5)W.access=true;
            Trip(W,I,Hz);
        }
    }
    std::cout<<Trips<<" guided walks, "<<Frames<<" checked states\n";
}
