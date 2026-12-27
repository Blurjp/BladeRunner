// g++ -std=c++17 -O2 Journey69_test.cpp -o /tmp/journey69 && /tmp/journey69
#include <cassert>
#include <iostream>
#include <map>
#include <set>
#include <string>
#include <tuple>
#define TEXT(x) x
using TCHAR=char;
#include "Source/Gannet/Journey69.h"

using namespace GannetService;

namespace
{
    using Car=Drive69::State;
    struct Visit
    {
        Car Vehicle;
        FStep68 Feet;
        bool Seated=false;
    };

    // Large subtrees are shared by three chapters. Count each suffix once,
    // then play every distinct sequence from the night preset below.
    long long Paths[Start+1]{};
    int Depth[Start+1]{};
    void Audit()
    {
        static_assert(Start+1==int(sizeof(Lines)/sizeof(*Lines)));
        for(int I=0;I<=Start;++I){
            const auto& L=Lines[I];
            assert(*L.Mark&&*L.Speaker&&*L.Words&&L.Count>=0&&L.Count<=5);
            assert(Pick(I,0)==I&&Pick(I,L.Count+1)==I);
            if(!L.Count){assert(L.Trip==13);Paths[I]=1;}
            for(int Key=1;Key<=L.Count;++Key){
                const int Next=Pick(I,Key);
                assert(*L.Replies[Key-1].Label&&Next>=0&&Next<I);
                Paths[I]+=Paths[Next];
                if(Depth[Next]>=Depth[I])Depth[I]=Depth[Next]+1;
            }
        }
        assert(Paths[Start]==TotalPaths&&Depth[Start]<=135);
        int Id=-1;
        assert(!Restore(std::string(136,'1'),136,Id)&&Id==-1);
        assert(!Restore(std::string("10"),2,Id)&&Id==-1);
        assert(Restore(std::string(PearlPreset),int(std::string(PearlPreset).size()),Id));
        assert(Lines[Id].bPearl&&Lines[Id].Trip<0);
    }

    // Cache only geometry and driving legs. The interaction checks still run
    // for every prefix of every history, including after a simulated reload.
    std::set<std::tuple<int,double,double,double,double>> Walks;
    std::map<std::pair<int,int>,Car> Legs;
    void Walk(Visit& V,FStep68 Goal)
    {
        assert(!V.Seated);
        const int Bay=Drive69::Parked(V.Vehicle);
        assert(Bay>=0);
        if(Walks.emplace(Bay,V.Feet.X,V.Feet.Y,Goal.X,Goal.Y).second){
            const auto Route=Guide68(V.Feet,Goal,V.Vehicle);
            assert(!Route.empty());
            auto P=V.Feet;
            for(auto Q:Route){
                assert(Segment68(P,Q,V.Vehicle)&&Walkable(Q.X,Q.Y,V.Vehicle));
                P=Q;
            }
            assert(P.X==Goal.X&&P.Y==Goal.Y);
        }
        V.Feet=Goal;
    }

    void Drive(Visit& V,int Id,int To)
    {
        auto& D=V.Vehicle;
        const int From=Drive69::Parked(D);
        assert(V.Seated&&From>=0&&From!=To&&To>=0&&To<=2);
        const auto Key=std::make_pair(From,To);
        if(!Legs.count(Key)){
            assert(Drive69::Go(D,To));
            int Event=0;
            for(int Frame=0;Frame<1800&&!Event;++Frame){
                assert(!CanSpeak(Id,D,true,V.Feet));
                double X=0,Y=0;
                assert(!Drive69::Exit(D,X,Y));
                Event=Drive69::Step(D,1./60.,0,0,false,true,0);
            }
            assert(Event==2&&Drive69::Parked(D)==To);
            Legs.emplace(Key,D);
        }
        D=Legs.at(Key);
    }

    // Mirror G / F in the pawn: approach the door, board, drive, step
    // onto the kerb and reach the prop. No direct jump to story positions.
    void Follow(int Id,Visit& V)
    {
        const auto& L=Lines[Id];
        auto& D=V.Vehicle;
        for(int Step=0;Step<7&&!CanSpeak(Id,D,V.Seated,V.Feet);++Step){
            const int Dest=Destination(L,D);
            const auto Goal=Waypoint(Id,D,V.Seated,V.Feet);
            if(!V.Seated){
                Walk(V,Goal);
                if(Dest>=0){
                    assert(Drive69::CanBoard(D,V.Feet.X,V.Feet.Y));
                    V.Seated=true;
                }
            }else if(Dest<0){
                assert(Drive69::Exit(D,V.Feet.X,V.Feet.Y));
                assert(Walkable(V.Feet.X,V.Feet.Y,D));
                V.Seated=false;
            }else{
                assert(Dest<3&&Goal.X==Drive69::Stops[Dest].X&&Goal.Y==Drive69::Stops[Dest].Y);
                Drive(V,Id,Dest);
            }
        }
        assert(CanSpeak(Id,D,V.Seated,V.Feet));
        if(!L.Count)return;
        assert(Aboard(L.Trip)==V.Seated);
        assert(!CanSpeak(Id,D,!V.Seated,V.Feet));
        if(L.Trip==11||L.Trip==12){
            assert(Drive69::Parked(D)==L.Trip-10);
            assert(Close(Id,V.Feet.X,V.Feet.Y));
        }
    }

    Visit Restored(int Bay)
    {
        Visit V{};
        Berth(V.Vehicle,Bay);
        assert(Drive69::Parked(V.Vehicle)==Bay);
        V.Feet={V.Vehicle.X,Bay==2?-2200.:-255.};
        assert(Walkable(V.Feet.X,V.Feet.Y,V.Vehicle));
        return V;
    }

    std::set<std::string> Filings;
    void CheckOptions(const FLine& L,const std::string& Decisions)
    {
        // The sixth decision depends on the meter, signal, photo and lift.
        assert(Decisions.size()==5);
        const bool Paid=Decisions[0]=='1',Waited=Decisions[1]=='1',Touched=Decisions[2]=='1';
        const bool Frame=Decisions[3]!='2',Copy=Decisions[3]=='3'&&(Paid||Waited);
        const bool Rider=Decisions[4]=='1'&&Frame;
        std::vector<std::string> Expected={"Walk across","Close the freight"};
        if(Touched&&Frame)Expected.emplace_back("Match the second");
        if(Rider&&(Waited||Copy))Expected.emplace_back("Give the lantern");
        if(!Paid&&Copy)Expected.emplace_back("Send the two-sided");
        assert(L.Count==int(Expected.size()));
        for(int I=0;I<L.Count;++I){
            assert(std::string(L.Replies[I].Label).find(Expected[I])==0);
            Filings.insert(Expected[I]);
        }
    }

    constexpr int Route[]={9,1,11,2,12,1,11,0,13};
    int Endings=0;
    void Play(int Id,const std::string& History,const std::string& Decisions,Visit V,int Stage,int Last)
    {
        const auto& L=Lines[Id];
        if(L.Trip!=Route[Stage])++Stage;
        assert(Stage<9&&L.Trip==Route[Stage]);
        int Saved=-1;
        const int Len=int(History.size());
        assert(Restore(History,Len,Saved)&&Saved==Id);
        assert(LastBay(History,Len)==Last);
        auto Reload=Restored(Last);
        Follow(Id,Reload);
        Follow(Id,V);
        if(!L.Count){
            assert(Stage==8&&Last==0&&Decisions.size()==7);
            assert(!Restore(History+"1",Len+1,Saved));
            ++Endings;
            return;
        }
        if(L.Count>1&&Decisions.size()==5)CheckOptions(L,Decisions);
        const int NextBay=Drive69::Parked(V.Vehicle);
        assert(NextBay>=0);
        for(int I=1;I<=L.Count;++I){
            const char Key=char('0'+I);
            Play(Pick(Id,I),History+Key,L.Count>1?Decisions+Key:Decisions,V,Stage,NextBay);
        }
    }

    void Doors()
    {
        int Socket=-1,Locker=-1,StartRide=-1;
        for(int I=0;I<=Start;++I){
            if(Lines[I].Trip==-2)Socket=I;
            if(Lines[I].Trip==12)Locker=I;
            if(Lines[I].Trip==9)StartRide=I;
        }
        assert(Socket>=0&&Locker>=0&&StartRide>=0);
        for(int Bay=0;Bay<3;++Bay)for(int Side:{-1,1}){
            auto V=Restored(Bay);
            auto& D=V.Vehicle;
            const auto Door=Drive69::Door(D,Side);
            const FStep68 P{Door.X,Door.Y};
            assert(CanSpeak(Socket,D,false,P)&&!CanSpeak(Socket,D,true,P));
            const auto Aim=Waypoint(Socket,D,false,P);
            assert(Aim.X==P.X&&Aim.Y==P.Y);
            assert(!CanSpeak(StartRide,D,false,P)&&CanSpeak(StartRide,D,true,P));
            D.Speed=31;
            assert(!CanSpeak(StartRide,D,true,P)&&!CanSpeak(Socket,D,false,P));
        }
        // Recovering the car at Gannet must not let a pedestrian open the
        // locker from West Pier until the car is brought back to that berth.
        auto V=Restored(0);
        V.Feet={double(Lines[Locker].X),double(Lines[Locker].Y)};
        assert(!CanSpeak(Locker,V.Vehicle,false,V.Feet));
        assert(Destination(Lines[Locker],V.Vehicle)==2);
        Follow(Locker,V);
    }
}

int main()
{
    Audit();
    const std::string History=NightPreset;
    int Id=-1;
    assert(Restore(History,int(History.size()),Id)&&Lines[Id].Trip==9);
    Play(Id,History,"",Restored(0),0,0);
    assert(Endings==Paths[Id]&&Endings==368&&Filings.size()==5);
    Doors();
    std::cout<<Paths[Start]<<" linked histories counted, "<<Endings<<" night trips replayed, "
             <<Filings.size()<<" filing options, "<<Walks.size()<<" foot routes and "
             <<Legs.size()<<" assisted drives verified.\n";
}
