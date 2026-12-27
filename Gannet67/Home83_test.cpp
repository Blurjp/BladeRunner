// Run from Gannet67 with g++ -std=c++17 -O2 Home83_test.cpp -o home83
#ifdef NDEBUG
#error Use assertions when running the apartment tests
#endif
#include <cassert>
#include <cmath>
#include <iostream>
#include <limits>
#include <string>
#define TEXT(x) x
using TCHAR=char;
#include "Source/Gannet/Wake74.h"

namespace
{
    using namespace Lift72;
    struct Site {Point At;int Level;};
    constexpr Point InsideHome(double X,double D){return {11200.+X,-8.+D};}
    constexpr Site Stops[]={
        {InsideHome(0,120),0},{InsideHome(-300,475),0},
        {InsideHome(300,475),0},{InsideHome(0,786),0}
    };
    constexpr Point Blocked[]={
        {10600.,-69.9},{11760.,20.},{11200.,965.},
        InsideHome(98.01,0),InsideHome(-98.01,0),InsideHome(130.01,-45),
        InsideHome(470.01,730),InsideHome(-470.01,730),
        InsideHome(-135,170),InsideHome(135,180),
        InsideHome(-135,550),InsideHome(135,550),
        InsideHome(-390,62),InsideHome(390,62),
        InsideHome(-300,565),InsideHome(300,565),
        InsideHome(78,102),InsideHome(0,875)
    };

    void Edges()
    {
        State S;
        const Car D;
        for(const auto A:Stops){
            assert(Free(S,A.At,D)&&GannetService::HomeFloor83(A.At.X,A.At.Y));
            assert(GannetService::Floor(A.At.Y)==0.&&!Near(A.At));
            assert(!Drive69::CanBoard(D,A.At.X,A.At.Y));
            for(int I=1;I<=3;++I)assert(!Restore(S,I,A.At,D));
        }
        for(const auto P:Blocked){
            assert(!GannetService::Walkable(P.X,P.Y,D)&&!Free(S,P,D));
            assert(!Restore(S,0,P,D));
            Route R;
            assert(!Plan(R,S,Stops[0].At,P,0,D)&&!R.Active);
        }
        assert(!Restore(S,0,{11200.,std::numeric_limits<double>::quiet_NaN()},D));
        const auto Cut=[&](Point P,Point Q){
            assert(Free(S,P,D)&&Free(S,Q,D));
            assert(!Segment(S,P,Q,D)&&!Segment(S,Q,P,D));
            assert(!GannetService::Segment68(P,Q,D)&&!GannetService::Segment68(Q,P,D));
        };
        // Each diagonal enters a corner for less than one 2 cm sample.
        Cut(InsideHome(97.4,-29.2),InsideHome(98.8,-30.6));
        Cut(InsideHome(104.4,231.2),InsideHome(105.8,232.6));
        Cut(InsideHome(187.4,534.8),InsideHome(188.8,533.4));
        Cut({11899.2,-70.6},{11900.6,-69.2});
        Cut(Stops[1].At,Stops[2].At);
        Cut(Stops[3].At,{12900.,995.});
        Cut(InsideHome(0,56),InsideHome(190,106));
        for(double Sign:{-1.,1.}){
            assert(Free(S,InsideHome(Sign*130.,-45.),D));
            assert(Segment(S,InsideHome(Sign*98.,-70.),InsideHome(Sign*98.,48.),D));
            assert(Free(S,InsideHome(Sign*470.,730.),D));
            assert(Segment(S,InsideHome(Sign*459.,405.),InsideHome(Sign*459.,758.),D));
            assert(Segment(S,InsideHome(Sign*177.,345.),InsideHome(Sign*177.,711.),D));
            assert(Free(S,InsideHome(Sign*135.,232.),D));
            assert(!Free(S,InsideHome(Sign*135.,231.99),D));
            assert(Free(S,InsideHome(Sign*135.,413.),D));
            assert(!Free(S,InsideHome(Sign*135.,413.01),D));
        }
        assert(Segment(S,InsideHome(-340.,315.),InsideHome(340.,315.),D));
        assert(Segment(S,InsideHome(-450.,742.),InsideHome(450.,742.),D));
        assert(Segment(S,{11200.,-185.},Stops[3].At,D));
        assert(Free(S,InsideHome(207.,970.),D)&&!Free(S,InsideHome(207.,970.01),D));
        // A 60 Hz step that lands exactly on a legal edge remains valid.
        assert(Segment(S,{10860.220307520485,24.450921165405422},{10860.,22.},D));
    }

    void Saves()
    {
        Wake74::Record R,Read;
        R.History=Towels74::Preset();
        const int N=int(R.History.size());
        Sunday73::Duty Duty;
        assert(GannetService::Restore(R.History,N,R.Index)&&Sunday73::Restore(R.History,N,Duty));
        assert(R.Story.Begin(Duty));
        for(const auto Stop:Stops){
            R.Feet=Stop.At;
            const auto Raw=Wake74::Write(R);
            assert(!Raw.empty()&&Wake74::Read(Raw,Read,true));
            assert(Read.Feet.X==Stop.At.X&&Read.Feet.Y==Stop.At.Y&&Read.Lift.Level==0);
            assert(Wake74::Write(Read)==Raw);
        }
        const auto Good=Wake74::Write(R);
        const auto Body=Good.substr(0,Good.size()-8);
        const auto Mark=Body.find('/',Body.find('/',5)+1);
        assert(Mark!=std::string::npos);
        // Invalid positions must fail after checksum verification and
        // leave the last valid destination untouched.
        for(const auto P:Blocked){
            std::string XY;
            for(double V:{P.X,P.Y})Transit74::Detail::Append(XY,Transit74::Detail::Bits(V),16);
            auto Bad=Body;
            Bad.replace(Mark+6,32,XY);
            assert(!Wake74::Read(Bad+Wake74::Footer(Bad),Read,true));
            assert(Wake74::Write(Read)==Good);
            R.Feet=P;
            assert(Wake74::Write(R).empty());
        }
        auto Above=Body;
        Above[Mark+5]='1';
        assert(!Wake74::Read(Above+Wake74::Footer(Above),Read,true));
        assert(Wake74::Write(Read)==Good);
    }

    int Journeys=0;
    void Walk(State& S,Point& P,Site Goal,const Car& D,double Dt)
    {
        Route R;
        assert(Plan(R,S,P,Goal.At,Goal.Level,D)&&R.Active);
        const bool NeedsRide=Goal.Level!=S.Level;
        bool Rode=false;
        for(int I=0;I<48000;++I){
            const auto Before=P;
            Tick(S,Dt);
            const int Code=Follow(R,S,P,Dt,D);
            assert(Code>=0&&Valid(S,P,D));
            assert(std::hypot(P.X-Before.X,P.Y-Before.Y)<=Speed*Dt+1.e-6);
            if(S.Riding)Rode=true;
            if(P.X>10380.&&P.X<11900.&&P.Y> -70.){
                assert(!S.Riding&&!S.Level&&GannetService::HomeFloor83(P.X,P.Y));
            }
            if(Code==1){
                assert(!R.Active&&!S.Riding&&S.Level==Goal.Level);
                assert(P.X==Goal.At.X&&P.Y==Goal.At.Y);
                assert(!NeedsRide||Rode);
                ++Journeys;
                return;
            }
        }
        assert(false&&"Did not reach the requested room");
    }

    void Neighbours(double Dt)
    {
        const Car D;
        State S;
        for(const auto Start:Stops){
            Point P=Start.At;
            for(const auto Goal:Stops){
                Walk(S,P,Goal,D,Dt);
                Walk(S,P,Start,D,Dt);
            }
            for(double Sign:{-1.,1.}){
                for(const auto Q:{InsideHome(Sign*456.,607.),InsideHome(Sign*177.,541.),
                                  InsideHome(Sign*240.,98.),InsideHome(Sign*340.,30.)}){
                    Walk(S,P,{Q,0},D,Dt);
                    Walk(S,P,Start,D,Dt);
                }
            }
        }
    }
    void Districts(double Dt)
    {
        constexpr Site Origins[]={
            {{12900.,995.},0},{{13200.,1150.},0},{{7120.,280.},0},
            {{-8300.,315.},0},{{-9700.,-2815.},0},{{-7300.,-2955.},0},
            {{-3000.,750.},0},{{-3000.,-3250.},0},{{-3335.,-2767.},1},
            {{-2670.,267.},1},{{-2670.,-2767.},2},{{-2670.,267.},3}
        };
        for(const auto A:Origins){
            State S;
            S.CinemaOpen=S.SaltOpen=true;
            Car D;
            D.X=6620.;D.Y=-665.;
            Point P=A.At;
            assert(Restore(S,A.Level,P,D));
            Walk(S,P,Stops[0],D,Dt);
            State Resumed;
            Resumed.CinemaOpen=Resumed.SaltOpen=true;
            assert(Restore(Resumed,0,P,D));
            Walk(Resumed,P,A,D,Dt);
        }
    }
}

int main()
{
    Edges();
    Saves();
    for(double Hz:{24.,60.,144.}){
        Neighbours(1./Hz);
        Districts(1./Hz);
    }
    std::cout<<"The Night Visitor / "<<Journeys<<" walks with doorway, lift and save checks\n";
}
