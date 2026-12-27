// g++ -std=c++17 -O2 Lift72_test.cpp -o /tmp/lift72 && /tmp/lift72
#include <cassert>
#include <iostream>
#include <limits>
#define TEXT(x) x
using TCHAR=char;
#include "Source/Gannet/Lift72.h"

using namespace Lift72;

namespace
{
    constexpr double Bad=std::numeric_limits<double>::quiet_NaN();
    struct Site { Point At; int Floor; };
    // Both conversation and prop positions on all six decks plus the
    // recorder. No interaction may rely on a post-arrival position snap.
    constexpr Site Rooms[]={
        {{-3330,327},1},{{-2670,267},1},{{-2665,327},2},{{-3335,267},2},
        {{-3330,327},3},{{-2670,267},3},{{-2665,-2827},1},{{-3335,-2767},1},
        {{-3330,-2827},2},{{-2670,-2767},2},{{-2665,-2827},3},{{-3335,-2767},3},
        {{-3000,-1105},2}
    };
    struct Log { int Rides=0,Banks=0; bool Crossed=false; };
    Log Travel(State& S,Point& P,Site Goal,const Car& D,double Dt=.05)
    {
        Route R;
        assert(Plan(R,S,P,Goal.At,Goal.Floor,D)&&R.Active);
        Log L;
        for(int I=0;I<20000;++I){
            const double Z=Height(S);
            const Point Before=P;
            Tick(S,Dt);
            const int Riding=S.Riding;
            const int Code=Follow(R,S,P,Dt,D);
            if(Code<0){
                std::cerr<<"Blocked at "<<P.X<<","<<P.Y<<" L"<<S.Level
                         <<" on the way to "<<Goal.At.X<<","<<Goal.At.Y<<" L"<<Goal.Floor
                         <<" step "<<R.Index<<", path "<<R.Next<<"\n";
            }
            assert(Code>=0&&Valid(S,P,D));
            const double Length=std::hypot(P.X-Before.X,P.Y-Before.Y);
            assert(Length<=Speed*Dt+1e-7&&std::abs(Z-Height(S))<=360*Dt+1e-7);
            if(Riding)assert(Length==0);
            if(!Riding&&S.Riding){++L.Rides;L.Banks|=S.Riding<0?1:2;}
            if(S.Level==2&&std::abs(P.Y+1250)<30)L.Crossed=true;
            if(Code==1){
                assert(!R.Active&&!S.Riding&&S.Level==Goal.Floor);
                assert(P.X==Goal.At.X&&P.Y==Goal.At.Y);
                return L;
            }
        }
        assert(false&&"route never arrived");
        return L;
    }

    void Links()
    {
        Car D;
        int Pairs=0;
        for(auto A:Rooms)for(auto B:Rooms){
            State S;
            Point P=A.At;
            assert(Restore(S,A.Floor,P,D));
            const auto L=Travel(S,P,B,D,++Pairs%2==0?.03125:.077);
            const bool Cross=Bank(A.At)!=Bank(B.At);
            if(Cross&&A.Floor!=2&&B.Floor!=2)assert(L.Banks==3&&L.Rides==2&&L.Crossed);
            if(A.Floor==2&&B.Floor==2)assert(!L.Rides);
            if(!Cross&&A.Floor==B.Floor)assert(!L.Rides);
        }
        std::cout<<Pairs<<" ordered room and bridge journeys passed.\n";
    }

    void Cars()
    {
        for(int I:{0,1,2}){
            Car D;
            D.X=Drive69::Stops[I].X;
            D.Y=Drive69::Stops[I].Y;
            D.Yaw=I==2?180:0;
            State S;
            Point P;
            assert(Drive69::Exit(D,P.X,P.Y)&&Free(S,P,D));
            const Site Parked{P,0};
            const auto Out=Travel(S,P,Rooms[4],D);
            assert(Out.Rides==1&&Out.Banks==2);
            Travel(S,P,Rooms[12],D);
            Travel(S,P,Rooms[1],D);
            Travel(S,P,Rooms[9],D);
            const auto Back=Travel(S,P,Parked,D);
            assert(Back.Rides==1&&Drive69::CanBoard(D,P.X,P.Y));
            // A request for a bridge stop on the opposite bank uses the
            // deck, leaving both on-foot road crossings on the near side.
            const int Side=Bank(P);
            const auto ToBridge=Travel(S,P,Rooms[12],D);
            assert(ToBridge.Banks==(Side<0?1:2));
            Travel(S,P,{Axis(-Side,1704),0},D);
            assert(S.Level==0&&Open(S,-Side));
            Travel(S,P,Parked,D);
            assert(Drive69::CanBoard(D,P.X,P.Y));
        }
    }

    void Gates()
    {
        const Car D;
        for(int Side:{-1,1})for(int Floor:{1,2,3}){
            State S;
            Point Seat=Axis(Side,2000),Hall=Axis(Side,1704),Gate=Axis(Side,1840);
            assert(!Request(S,Hall,Floor)&&!Request(S,Gate,Floor));
            assert(Segment(S,Hall,Seat,D)&&Segment(S,Seat,Hall,D));
            assert(!Free(S,{-2930,Gate.Y},D)&&!Free(S,{-2919,Seat.Y},D)&&!Free(S,Axis(Side,2081),D));
            assert(!Request(S,Seat,-1)&&!Request(S,Seat,0)&&!Request(S,Seat,4));
            assert(Request(S,Seat,Floor)&&Valid(S,Seat,D));
            assert(!Free(S,Seat,D)&&!Request(S,Seat,Floor)&&!Open(S,Side));
            Tick(S,Bad);Tick(S,-5);
            assert(Cab(S,Side).Clock==0);
            bool SawOpening=false;
            double Last=0;
            for(int I=0;I<900&&S.Riding;++I){
                Tick(S,.01);
                const auto& C=Cab(S,Side);
                assert(Valid(S,Seat,D)&&C.Z>=Last-1e-7&&C.Z-Last<=3.6000001);
                Last=C.Z;
                if(C.Mode==Phase::Moving)assert(C.Door==0);
                if(C.Mode==Phase::Opening){
                    assert(C.Floor==Floor&&S.Level==0&&!Open(S,Side)&&!Free(S,Gate,D));
                    SawOpening=true;
                }
                if(S.Riding)assert(!Open(S,Side));
            }
            assert(SawOpening&&S.Level==Floor&&!S.Riding&&Height(S)==Floors[Floor]);
            assert(Segment(S,Seat,Hall,D)&&Segment(S,Hall,Seat,D));
            assert(Free(S,{-2920,Seat.Y},D)&&Free(S,Axis(Side,2080),D));
            assert(!Free(S,{-2919,Seat.Y},D)&&!Free(S,Axis(Side,2081),D));
            const Point Remote=Axis(-Side,1704),Away=Axis(-Side,2000);
            assert(!Free(S,Away,D)&&!Request(S,Away,0));
            assert(Request(S,Remote,Floor)&&!Request(S,Remote,Floor));
            assert(Request(S,Seat,0)); // two cars run independently
            Tick(S,100);
            assert(S.Level==0&&Open(S,Side)&&!Open(S,-Side));
            assert(!Free(S,Away,D)&&!Free(S,Axis(-Side,1840),D));
            assert(Free(S,Remote,D)&&!Segment(S,Remote,Away,D));
            assert(Request(S,Remote,0));
            while(!Open(S,-Side)){
                assert(!Free(S,Away,D)&&!Free(S,Axis(-Side,1840),D));
                Tick(S,.031);
            }
            assert(Segment(S,Remote,Away,D));
        }
    }

    void Interruptions()
    {
        State S;
        Car D;
        Route R;
        Point P=Axis(1,2000);
        assert(Plan(R,S,P,Rooms[4].At,3,D));
        assert(Follow(R,S,P,1./60,D)==0&&S.Riding==1);
        R={};
        // Cancelling guidance releases control at the intended floor. The
        // remaining motion is independent of frame pacing and input.
        State Other=S;
        Tick(S,2.75);
        for(int I=0;I<275;++I)Tick(Other,.01);
        assert(std::abs(Height(S)-Height(Other))<1e-7&&S.Riding&&!R.Active);
        Tick(S,8);
        assert(S.Level==3&&Segment(S,P,Axis(1,1704),D));
        P=Axis(1,1704);
        Travel(S,P,{Axis(-1,1704),2},D);
        assert(!Open(S,-1));
        // Calling a cab on the same floor without boarding for a ride.
        Point FarCorner{-2921,-3329};
        const auto Called=Travel(S,P,{FarCorner,2},D);
        assert(!Called.Rides&&Open(S,-1)&&Inside(P));
        Travel(S,P,{Axis(1,1704),0},D);
        Travel(S,P,{FarCorner,0},D);
        assert(Inside(P)&&S.Level==0);
        Travel(S,P,{Axis(-1,1704),0},D);
        // A second car position invalidates a planned walking segment.
        P={-1000,-1250};
        assert(Plan(R,S,P,{1000,-1250},0,D));
        assert(Follow(R,S,P,.02,D)==0);
        D.X=0;D.Y=-1250;
        assert(Follow(R,S,P,6,D)==-1&&!R.Active&&P.X<-900&&Free(S,P,D));
    }

    void Sweep()
    {
        const Car D;
        int Checked=0;
        for(int Level:{1,2,3})for(int X=-580;X<590;X+=73)for(int Y=-2100;Y<=2100;Y+=71){
            State S;
            Point P{X-3000.,Y-1250.};
            if(!Restore(S,Level,P,D))continue;
            const Point Q=Axis(Bank(P),1704);
            const auto Path=Detail::Walk(S,P,Q,D);
            assert(!Path.empty());
            for(Point Next:Path){
                assert(Segment(S,P,Next,D)&&Segment(S,Next,P,D));
                P=Next;
            }
            assert(P.X==Q.X&&P.Y==Q.Y);
            ++Checked;
        }
        assert(Checked>600);
        std::cout<<Checked<<" sampled deck positions linked to their landings.\n";
    }

    void Rejects()
    {
        State S;
        Car D;
        Route R;
        Point Seat=Axis(1,2000);
        assert(!Restore(S,1,Axis(1,0),D)&&!Restore(S,-1,Seat,D));
        assert(!Restore(S,4,Seat,D)&&!Restore(S,0,{Bad,0},D));
        assert(!Plan(R,S,Seat,{-2890,-1105},2,D)&&!R.Active);
        assert(!Plan(R,S,Seat,{D.X,D.Y},0,D));
        assert(!Plan(R,S,Seat,Seat,4,D));
        assert(Request(S,Seat,3));
        Tick(S,1.7);
        State Broken=S;
        Broken.Riding=2;
        assert(!Valid(Broken,Seat,D));
        Broken=S;Broken.Cabs[1].Door=Bad;
        assert(!Valid(Broken,Seat,D));
        Broken=S;Broken.Cabs[1].Clock=-1;
        assert(!Valid(Broken,Seat,D));
        Broken=S;Broken.Cabs[1].Floor=4;
        assert(!Valid(Broken,Seat,D));
        Broken=S;Broken.Cabs[1].Z+=.25;
        assert(!Valid(Broken,Seat,D));
        assert(!Valid(S,Axis(-1,2000),D)&&!Valid(S,Axis(1,1704),D));
        assert(!Restore(S,2,{-2890,-1105},D)&&S.Riding);
        // Replacing assistance midway through a ride preserves the lift
        // clock and plans the new route from the actual destination floor.
        const auto L=Travel(S,Seat,Rooms[6],D);
        assert(L.Rides==2&&L.Crossed);
    }
}

int main()
{
    Gates();
    Lift72::State Studio;
    assert(!Lift72::Restore(Studio,3,{-3330,513},Drive69::State{}));
    Rejects();
    Interruptions();
    Sweep();
    Links();
    Cars();
    std::cout<<"Lift72 passed gate, timing, recovery and car return checks.\n";
}
