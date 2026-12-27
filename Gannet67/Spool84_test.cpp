// Run from Gannet67 with g++ -std=c++17 -O2 Spool84_test.cpp -o spool84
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
    constexpr Point Room(double X,double D){return {13580.+X,-8.+D};}
    constexpr Site Stops[]={
        {Room(-51,124),0},{Room(46,338),0},{Room(-16,565),0},{Room(0,722),0}
    };
    constexpr Point Blocked[]={
        {13200.01,0},{13321.,-69.9},{13769.,-69.9},
        {13830.01,-123.},{13580.,-328.01},
        Room(-78.01,0),Room(78.01,0),
        Room(190.01,467),Room(-190.01,467),Room(182,870.01),
        Room(-120,125),Room(114,334),Room(-93,610),Room(0,818)
    };

    void Edges()
    {
        State S;
        const Car D;
        for(const auto A:Stops){
            assert(Free(S,A.At,D)&&GannetService::SpoolFloor84(A.At.X,A.At.Y));
            assert(!GannetService::HomeFloor83(A.At.X,A.At.Y));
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
        assert(!Restore(S,0,{13580.,std::numeric_limits<double>::quiet_NaN()},D));
        const auto Cut=[&](Point P,Point Q){
            assert(Free(S,P,D)&&Free(S,Q,D));
            assert(!Segment(S,P,Q,D)&&!Segment(S,Q,P,D));
            assert(!GannetService::Segment68(P,Q,D)&&!GannetService::Segment68(Q,P,D));
        };
        // Thin diagonal cuts through the doorway, shelf, bench, sewing
        // table and lightbox. All points are valid and less than 2 cm apart.
        Cut(Room(77.4,29.2),Room(78.8,30.6));
        Cut(Room(-109.4,64.8),Room(-110.8,63.4));
        Cut(Room(103.4,246.8),Room(104.8,245.4));
        Cut(Room(-69.4,473.8),Room(-70.8,472.4));
        Cut(Room(177.6,775.8),Room(176.2,774.4));
        Cut({13199.4,-69.2},{13200.8,-70.6});
        Cut({11899.2,-70.6},{11900.6,-69.2});
        Cut({12900.,995.},Stops[1].At);
        Cut({11200.,112.},Stops[0].At);
        for(double Sign:{-1.,1.}){
            assert(Segment(S,Room(Sign*78.,-140.),Room(Sign*78.,58.),D));
            assert(Segment(S,Room(Sign*182.,685.),Room(Sign*182.,870.),D));
            assert(!Free(S,Room(Sign*176.99,820.),D));
        }
        // No. 12, the listening post and the earlier pavement stay open.
        assert(Free(S,{13200.,1150.},D)&&!Free(S,{13200.,1150.01},D));
        assert(Segment(S,{10360.,-328.},{13830.,-328.},D));
        assert(Segment(S,{10370.,-70.},{13830.,-70.},D));
        assert(Segment(S,{11200.,-185.},{11200.,778.},D));
        assert(Segment(S,Room(0,-177),Stops[3].At,D));
        assert(!GannetService::SpoolFloor84(11200.,112.));
        assert(!GannetService::SpoolFloor84(12900.,995.));
        assert(!GannetService::SpoolFloor84(13580.,-70.));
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
            if(P.X>13200.&&P.Y> -70.){
                assert(!S.Riding&&!S.Level&&GannetService::SpoolFloor84(P.X,P.Y));
            }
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

    void Rooms(double Dt)
    {
        const Car D;
        State S;
        constexpr Point Extra[]={
            Room(-182,843),Room(182,843),Room(-190,870),Room(190,870),
            Room(-190,209),Room(190,30),Room(-78,30),Room(78,30),
            Room(-70,657),Room(104,430),Room(-110,184),Room(0,-177),
            {13830.,-328.},{13830.,-70.},{13200.,0.},{12900.,995.},
            {11200.,112.},{10900.,467.},{11500.,467.},{11200.,778.}
        };
        for(const auto Start:Stops){
            Point P=Start.At;
            for(const auto Goal:Stops)if(Start.At.Y!=Goal.At.Y){
                Walk(S,P,Goal,D,Dt);
                Walk(S,P,Start,D,Dt);
            }
            for(const auto Q:Extra){
                Walk(S,P,{Q,0},D,Dt);
                Walk(S,P,Start,D,Dt);
            }
        }
    }
    void Districts(double Dt)
    {
        constexpr Site Origins[]={
            {{7120.,280.},0},{{-8300.,315.},0},{{-9700.,-2815.},0},
            {{-7300.,-2955.},0},{{-3000.,750.},0},{{-3000.,-3250.},0},
            {{-3335.,-2767.},1},{{-2670.,-2767.},2},{{-2670.,267.},3}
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
            assert(Restore(Resumed,0,P,D)&&Valid(Resumed,P,D));
            Walk(Resumed,P,A,D,Dt);
        }
    }
}

int main()
{
    Edges();
    Saves();
    for(double Hz:{24.,60.,144.}){
        Rooms(1./Hz);
        Districts(1./Hz);
    }
    std::cout<<"East Quay / No. 14 / "<<Journeys<<" walks with doorway, furniture, lift and save checks\n";
}
