#define EBB_ARCHIVE70
// g++ -std=c++17 -O2 Tenant70_test.cpp -o /tmp/tenant70 && /tmp/tenant70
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
    Drive69::State East;
    const FStep68 Entry{6740,-245};
    std::set<std::tuple<double,double,double,double>> Walks;
    std::set<int> Trips;
    std::map<int,std::string> Clips;
    std::map<std::string,int> Filings;
    int Endings=0;

    // Check the actual route (including the point at which it crosses the
    // facade), not just the destination. Geometry is fixed at the east berth.
    void Walk(FStep68 P,FStep68 Q)
    {
        assert(Walkable(P.X,P.Y,East)&&Walkable(Q.X,Q.Y,East));
        if(!Walks.emplace(P.X,P.Y,Q.X,Q.Y).second)return;
        const auto Route=Guide68(P,Q,East);
        assert(!Route.empty());
        const bool ChangeSide=(P.Y<-45)!=(Q.Y<-45);
        int Crossings=0;
        for(auto Next:Route){
            assert(Segment68(P,Next,East)&&Walkable(Next.X,Next.Y,East));
            if((P.Y<-45)!=(Next.Y<-45)){
                const double T=(-45-P.Y)/(Next.Y-P.Y);
                const double X=P.X+(Next.X-P.X)*T;
                assert(X>6625&&X<6855);
                ++Crossings;
            }
            P=Next;
        }
        assert(Crossings%2==int(ChangeSide));
        assert(P.X==Q.X&&P.Y==Q.Y);
    }

    void Entrance()
    {
        Berth(East,1);
        assert(Drive69::Parked(East)==1);
        for(int X:{6600,6890,7100,7400})assert(!Walkable(X,-40,East));
        for(int X:{6660,6740,6820})assert(Segment68({double(X),-100},{double(X),132},East));
        // Glass storefront, display shelves, service counter and back wall.
        for(FStep68 P:std::vector<FStep68>{{6600,0},{6555,450},{6928,449},{7119,734}})
            assert(!Walkable(P.X,P.Y,East));
        assert(!Segment68(Entry,{7119,280},East));
        FStep68 Exit{};
        assert(Drive69::Exit(East,Exit.X,Exit.Y));
        Walk(Exit,Entry);
        Walk(Entry,Exit);
    }

    void Play(int Id,const std::string& History,FStep68 Feet,unsigned Seen,
              std::string Stops,std::string Filing)
    {
        const auto& L=Lines[Id];
        int Saved=-1;
        const int N=int(History.size());
        assert(Restore(History,N,Saved)&&Saved==Id);
        const bool First=N==int(std::string(StepsPreset).size());
        assert(LastBay(History,N)==(First?0:1));
        assert(*L.Mark&&*L.Speaker&&*L.Words);
        assert(L.Voice>=0&&L.Voice<=8);
        if(!L.Count){
            assert(Seen==255u&&L.Voice==0&&!Filing.empty());
            assert(Stops=="023101"||Stops=="032101");
            assert(!Restore(History+"1",N+1,Saved)&&Saved==Id);
            ++Endings;
            ++Filings[Filing];
            return;
        }
        assert(L.Trip>=20&&L.Trip<=23&&!Aboard(L.Trip));
        const char Stop=char('0'+L.Trip-20);
        if(Stops.empty()||Stops.back()!=Stop)Stops+=Stop;
        Trips.insert(L.Trip);
        if(L.Voice){
            const unsigned Bit=1u<<(L.Voice-1);
            assert(!(Seen&Bit));
            Seen|=Bit;
            auto It=Clips.emplace(L.Voice,L.Words).first;
            assert(It->second==L.Words);
            const std::string Actor=L.Speaker;
            assert((L.Trip==20&&Actor=="Grace Palmer")||(L.Trip==21&&Actor=="Anna Palmer"));
        }
        assert(Destination(L,East)<0);
        const auto Goal=Waypoint(Id,East,false,Feet);
        assert(Goal.X==L.X&&Goal.Y==L.Y);
        Walk(Feet,Goal);
        Walk(Entry,Goal);
        Walk(Goal,Entry);
        // Arrival after recovering a save starts on the pavement.
        Walk({7000,-255},Goal);
        assert(CanSpeak(Id,East,false,Goal));
        assert(!CanSpeak(Id,East,true,Goal));
        assert(!CanSpeak(Id,East,false,Entry));
        assert(!CanSpeak(Id,East,false,{Goal.X+110,Goal.Y}));
        assert(Pick(Id,0)==Id&&Pick(Id,L.Count+1)==Id);
        assert(!Restore(History+"0",N+1,Saved)&&Saved==Id);
        assert(L.Count>=1&&L.Count<=5);
        const bool Hearing=std::string(L.Replies[0].Label).find("Take Daniel")==0;
        for(int Key=1;Key<=L.Count;++Key){
            const auto& Reply=L.Replies[Key-1];
            assert(*Reply.Label&&Reply.To>=0&&Reply.To<Id&&Pick(Id,Key)==Reply.To);
            Play(Reply.To,History+char('0'+Key),Goal,Seen,Stops,Hearing?Reply.Label:Filing);
        }
    }

    // Independent totals from replaying tenant70.mjs with directStart70().
    void Expect(const std::string& Prefix,int Count)
    {
        int Actual=0;
        for(const auto& Pair:Filings)if(Pair.first.find(Prefix)==0)Actual+=Pair.second;
        assert(Actual==Count);
    }
}

int main()
{
    Entrance();
    const std::string History=StepsPreset;
    int Id=-1;
    assert(Restore(History,int(History.size()),Id)&&Lines[Id].Trip==20);
    Play(Id,History,Entry,0,"","");
    assert(Endings==456&&Trips.size()==4&&Clips.size()==8&&Filings.size()==6);
    Expect("Take Daniel",144);
    Expect("Certify",144);
    Expect("Let Anna",96);
    Expect("Submit",24);
    Expect("Bring",24);
    Expect("Hand over",24);
    std::cout<<Endings<<" repair histories, "<<Clips.size()<<" clips, "
             <<Filings.size()<<" filings and "<<Walks.size()<<" walking routes verified.\n";
}

