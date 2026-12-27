// g++ -std=c++17 -O2 Quay81_test.cpp -o /tmp/quay81 && /tmp/quay81
#include <cassert>
#include <iostream>
#include <limits>
#define TEXT(x) x
using TCHAR=char;
#include "Source/Gannet/Lift72.h"

namespace
{
    using namespace Lift72;
    struct Site { Point At; int Level; };
    constexpr Site Post{{13147.,995.},0};
    constexpr Site Visits[]={
        {{7120.,280.},0},{{7315.,280.},0},{{-6900.,-2330.},0},
        {{-3335.,-2767.},1},{{-3335.,267.},2}
    };

    void Edges()
    {
        const Car D;
        State S;
        for(double X:{10360.,10380.,10380.01,10500.,11899.99,11900.,13200.}){
            for(double Y:{-328.,-236.,-70.})assert(Free(S,{X,Y},D));
            if(X>10380.)assert(!Free(S,{X,-328.01},D));
            if(X<11900.)assert(!Free(S,{X,-69.99},D));
        }
        for(double X:{11900.,12700.,13200.}){
            assert(Free(S,{X,-69.99},D)&&Free(S,{X,1150.},D));
            assert(!Free(S,{X,1150.01},D));
        }
        assert(!Free(S,{13200.01,0},D)&&!Free(S,{12900.,1188.},D));
        assert(!Free(S,{std::numeric_limits<double>::infinity(),0},D));
        assert(Free(S,{10380.,-2250.},D)&&!Free(S,{10380.01,-2250.},D));
        const auto Cut=[&](Point A,Point B){
            assert(Free(S,A,D)&&Free(S,B,D));
            assert(!Segment(S,A,B,D)&&!Segment(S,B,A,D));
            assert(!GannetService::Segment68(A,B,D)&&!GannetService::Segment68(B,A,D));
        };
        // Corner crossings shorter than one street sample in both directions.
        Cut({10379.4,-328.8},{10380.8,-327.4});
        Cut({11899.2,-70.6},{11900.6,-69.2});
        Cut({10500.,-70.},Post.At);
        for(double X:{12100.,13070.}){
            assert(!Free(S,{X,1040.},D)&&!Free(S,{X,1094.99},D));
            assert(Free(S,{X,1095.},D)&&Free(S,{X-55.,1040.},D));
            Cut({X-1.1,1094.99995},{X+.7,1094.99995});
            Cut({X-90.,1040.},{X+90.,1040.});
            assert(Segment(S,{X-90.,1095.},{X+90.,1095.},D));
            assert(!Restore(S,0,{X,1040.},D));
        }
        for(int Level=1;Level<=3;Level++)assert(!Restore(S,Level,Post.At,D));
        assert(Restore(S,0,Post.At,D)&&Valid(S,Post.At,D));
        assert(GannetService::Floor(Post.At.Y)==0.&&!Near(Post.At));
        assert(Segment(S,{10360.,-328.},{13200.,-328.},D));
        assert(Segment(S,{11900.,-328.},{11900.,1150.},D));
        assert(!Segment(S,Post.At,{10380.,-1000.},D));
    }

    void Walk(State& S,Point& P,Site Goal,const Car& D,double Dt,bool South,double Crossing)
    {
        Route R;
        assert(Plan(R,S,P,Goal.At,Goal.Level,D)&&R.Active);
        const bool NeedLift=S.Level!=Goal.Level;
        bool Rode=false,Crossed=false;
        for(int I=0;I<24000;++I){
            const auto Before=P;
            const double Z=Height(S);
            Tick(S,Dt);
            const int Code=Follow(R,S,P,Dt,D);
            assert(Code>=0&&Valid(S,P,D));
            assert(std::hypot(Before.X-P.X,Before.Y-P.Y)<=Speed*Dt+1.e-6);
            assert(std::abs(Height(S)-Z)<=360.*Dt+1.e-6);
            if(S.Riding)Rode=true;
            if(!S.Level&&!S.Riding){
                assert(!Drive69::Blocks(D,P.X,P.Y,30.));
                if(P.Y>Drive69::Low&&P.Y<Drive69::High){
                    assert(South&&std::abs(P.X-Crossing)<1.e-5);
                    Crossed=true;
                }
                if(P.X>10380.)assert(GannetService::QuayFloor81(P.X,P.Y)&&GannetService::Floor(P.Y)==0.);
            }
            if(Code==1){
                assert(!R.Active&&!S.Riding&&S.Level==Goal.Level);
                assert(P.X==Goal.At.X&&P.Y==Goal.At.Y&&Rode==NeedLift&&South==Crossed);
                return;
            }
        }
        assert(false&&"East Quay walk did not arrive");
    }

    void Returns()
    {
        for(int Variant=0;Variant<3;Variant++){
            Car D;
            if(Variant==1){D.X=6620.;D.Y=-665.;} // obstruct the first crossing
            if(Variant==2){D.X=10129.;D.Y=-474.;} // parked at the old eastern kerb
            assert(Drive69::Detail::Gap(D)>0.);
            for(const auto& A:Visits){
                State S;
                S.SaltOpen=Variant!=0;
                S.CinemaOpen=Variant==1;
                Point P=A.At;
                assert(Restore(S,A.Level,P,D));
                const bool South=A.At.Y< -1250.;
                const double Crossing=Variant==1?7380.:6620.;
                Walk(S,P,Post,D,.064,South,Crossing);
                State Resume;
                Resume.SaltOpen=S.SaltOpen;Resume.CinemaOpen=S.CinemaOpen;
                assert(Restore(Resume,0,P,D)&&Valid(Resume,P,D));
                Walk(Resume,P,A,D,.031,South,Crossing);
            }
        }
        State S;
        Point P=Post.At;
        const Car D;
        for(const auto& At:{Point{13200.,1150.},Point{13070.,985.},Point{13070.,1095.},
                            Point{13758.,-183.},Point{12835.,1079.},Point{12390.,1079.},Point{11900.,1040.},Point{12155.,1040.},Point{12045.,1040.},Post.At})
            Walk(S,P,{At,0},D,.053,false,0.);
        // A valid pier checkpoint cannot become a driving position or a lift stop.
        Car NearEnd;
        NearEnd.X=10129.;NearEnd.Y=-474.;
        assert(!Drive69::CanBoard(NearEnd,P.X,P.Y)&&!Drive69::SafeDoor({P.X,P.Y}));
        assert(!Request(S,P,2));
        const auto Locked=NearEnd;
        for(int I=0;I<500;++I)Drive69::Step(NearEnd,.016,1.,0.,false,false,0);
        assert(Drive69::Detail::Gap(NearEnd)>=0.&&NearEnd.X<=Drive69::End-Drive69::HalfLength);
        assert(NearEnd.Y==Locked.Y&&NearEnd.Y< -328.);
    }
}
int main()
{
    Edges();
    Returns();
    std::cout<<"East Quay / 30 directed journeys, 7 platform walks, crossing, guard and save checks passed.\n";
}
