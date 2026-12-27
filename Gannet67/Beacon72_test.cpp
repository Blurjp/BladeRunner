// g++ -std=c++17 -O2 Beacon72_test.cpp -o /tmp/beacon72 && /tmp/beacon72
#include <algorithm>
#include <cassert>
#include <iostream>
#include <map>
#include <set>
#include <string>
#include <utility>
#define TEXT(x) x
using TCHAR=char;
#include "Source/Gannet/Journey69.h"
#include "Source/Gannet/Lift72.h"

namespace Archive70
{
    using GannetService::FLine;
    using GannetService::FWall;
    #include "Source/Gannet/Menu70.inl"
}

using namespace GannetService;

namespace
{
    Drive69::State East;
    struct Summary { long long Paths=0; int Min=241,Max=0; };
    Summary Stats[Start+1],ThroughBeacon[Start+1];
    bool CaseFiled(const FLine& L)
    {
        return L.Trip==30&&L.Count==2&&std::string(L.Speaker)=="Beacon Radio / Case filed";
    }
    void Extend(Summary& T,const Summary& Next)
    {
        T.Paths+=Next.Paths;
        T.Min=std::min(T.Min,Next.Min+1);
        T.Max=std::max(T.Max,Next.Max+1);
    }
    std::map<std::pair<int,int>,long long> PrefixPairs;
    std::set<int> OldVisited,BridgeStarts,Reached,DeckTrips;
    std::set<std::pair<int,int>> Walks;
    std::map<std::string,int> Filed;
    std::map<std::string,std::string> Shifts;
    std::map<int,std::string> Sites;
    int Endings=0;

    int Replay(const std::string& Keys)
    {
        int Id=-1;
        assert(Restore(Keys,int(Keys.size()),Id)&&Id>=0&&Id<=Start);
        return Id;
    }

    // One representative of each matched subtree pair is enough. A shared
    // old node may lead to several new nodes with distinct workshop memories.
    long long Match(int Old,int Now,const std::string& Log)
    {
        assert(Replay(Log)==Now);
        OldVisited.insert(Old);
        const auto Pair=std::make_pair(Old,Now);
        auto Prior=PrefixPairs.find(Pair);
        if(Prior!=PrefixPairs.end())return Prior->second;
        const auto& A=Archive70::Lines[Old];
        const auto& B=Lines[Now];
        long long Count=0;
        if(!A.Count){
            assert(A.Trip==21&&B.Trip==30&&B.Count==1&&Deck(B.Trip)==3);
            assert(std::string(B.Speaker)=="Beacon Radio / Off air");
            assert(LastBay(Log,int(Log.size()))==1);
            BridgeStarts.insert(Now);
            Count=1;
        }else{
            assert(A.X==B.X&&A.Y==B.Y&&A.bPearl==B.bPearl&&A.Trip==B.Trip&&A.Voice==B.Voice);
            assert(std::string(A.Mark)==B.Mark&&std::string(A.Speaker)==B.Speaker&&
                   std::string(A.Words)==B.Words&&A.Count==B.Count);
            for(int K=0;K<A.Count;++K){
                assert(std::string(A.Replies[K].Label)==B.Replies[K].Label);
                Count+=Match(A.Replies[K].To,B.Replies[K].To,Log+char('1'+K));
            }
        }
        PrefixPairs[Pair]=Count;
        return Count;
    }

    void Audit()
    {
        static_assert(Start+1==int(sizeof(Lines)/sizeof(*Lines)));
        for(int I=0;I<=Start;++I){
            const auto& L=Lines[I];
            assert(*L.Mark&&*L.Words&&*L.Speaker&&L.Count>=0&&L.Count<=5);
            assert(Pick(I,0)==I&&Pick(I,L.Count+1)==I);
            auto& T=Stats[I];
            auto& Main=ThroughBeacon[I];
            if(!L.Count){
                assert(L.Trip==30||L.Trip==36);
                T=Main={1,0,0};
            }
            for(int K=1;K<=L.Count;++K){
                const int To=Pick(I,K);
                assert(*L.Replies[K-1].Label&&To>=0&&To<I);
                Extend(T,Stats[To]);
                Extend(Main,ThroughBeacon[To]);
            }
            // Stop the original chapter audit at the filing. The full DAG
            // audit above continues through every optional case response.
            if(CaseFiled(L)){
                const auto& Leave=Lines[Pick(I,1)];
                assert(Leave.Trip==30&&!Leave.Count&&std::string(Leave.Words)==L.Words);
                assert(Lines[Pick(I,2)].Trip==36);
                Main={1,0,0};
            }
        }
        const auto& Root=Stats[Start];
        const auto& Main=ThroughBeacon[Start];
        assert(Main.Paths==1123720819200000LL&&Main.Min==159&&Main.Max==169);
        assert(Root.Paths==TotalPaths&&Root.Paths==583400278669824000LL&&Root.Min==160&&Root.Max==195);
        int Bad=Start;
        assert(!Restore(std::string(241,'1'),241,Bad)&&Bad==Start);
        assert(!Restore(std::string(),-1,Bad)&&Bad==Start);
        assert(Match(Archive70::Start,Start,"")==Archive70::TotalPaths);
        assert(int(OldVisited.size())==Archive70::Start+1);
        assert(std::string(PearlPreset)==Archive70::PearlPreset&&Lines[Replay(PearlPreset)].bPearl);
        assert(std::string(NightPreset)==Archive70::NightPreset&&Lines[Replay(NightPreset)].Trip==9);
        assert(std::string(StepsPreset)==Archive70::StepsPreset&&Lines[Replay(StepsPreset)].Trip==20);
        const int Jump=Replay(BeaconPreset);
        const std::string Sunday=SundayPreset;
        const int Shift=Replay(Sunday);
        assert(Sunday.find(BeaconPreset)==0&&Sunday.back()=='2'&&Lines[Shift].Trip==36);
        assert(CaseFiled(Lines[Replay(Sunday.substr(0,Sunday.size()-1))]));
        assert(std::string(BeaconPreset).find(StepsPreset)==0&&BridgeStarts.count(Jump));
        assert(ThroughBeacon[Jump].Paths==10692&&ThroughBeacon[Jump].Min==32&&ThroughBeacon[Jump].Max==39);
        // Play both extremal histories, including the final terminal key.
        for(bool Short:{true,false}){
            int Id=Start;
            std::string Log;
            while(Lines[Id].Count){
                const auto& T=Stats[Id];
                int K=1;
                for(;K<=Lines[Id].Count;++K){
                    const auto& Next=Stats[Pick(Id,K)];
                    if(Short?T.Min==Next.Min+1:T.Max==Next.Max+1)break;
                }
                assert(K<=Lines[Id].Count);
                Log+=char('0'+K);
                Id=Pick(Id,K);
                assert(Replay(Log)==Id);
            }
            assert(int(Log.size())==(Short?Root.Min:Root.Max));
        }
    }

    // A story edge may chain into a lift, cross the shared deck, board
    // another cabin, and enter the destination room in one continuous walk.
    // Run the route once for each directed pair of physical stops.
    void Guide(int Previous,int Id)
    {
        const auto& L=Lines[Id];
        const int Prior=Previous<0?Previous:Lines[Previous].Trip;
        if(!Walks.emplace(Prior,L.Trip).second)return;
        Lift72::State S;
        FStep68 P{7000,-255};
        if(Previous==-2)P={-3000,-225};
        if(Previous==-3){
            P=Lift72::Axis(L.Y<-1250?-1:1,1660);
            assert(Lift72::Restore(S,Deck(L.Trip),P,East));
        }
        if(Previous>=0){
            const auto& A=Lines[Previous];
            P={double(A.X),double(A.Y)};
            assert(Lift72::Restore(S,Deck(Prior),P,East));
        }
        const auto Q=Waypoint(Id,East,false,P);
        assert(Q.X==L.X&&Q.Y==L.Y);
        Lift72::Route R;
        assert(Lift72::Plan(R,S,P,Q,Deck(L.Trip),East));
        int Code=0;
        bool Bridge=false;
        for(int N=0;N<12000&&Code==0;++N){
            constexpr double Dt=1./60;
            const auto A=P;
            Lift72::Tick(S,Dt);
            const bool Riding=S.Riding!=0;
            Code=Lift72::Follow(R,S,P,Dt,East);
            assert(Code>=0&&Lift72::Valid(S,P,East));
            assert(std::hypot(P.X-A.X,P.Y-A.Y)<=(Riding?0:Lift72::Speed*Dt)+1e-6);
            if(S.Level==2&&std::abs(P.Y+1250)<15)Bridge=true;
        }
        assert(Code==1&&!R.Active&&!S.Riding&&CanSpeak(Id,East,false,P,S.Level));
        if(Prior>=30&&Lift72::Bank({double(Lines[Previous].X),double(Lines[Previous].Y)})!=Lift72::Bank(Q))
            assert(Bridge);
    }

    void Visit(int Id,const std::string& Log)
    {
        assert(Replay(Log)==Id);
        if(!Reached.insert(Id).second)return;
        const auto& L=Lines[Id];
        if(L.Trip>=30){
            assert(LastBay(Log,int(Log.size()))==1);
            assert(L.Trip<=38&&L.bPearl&&L.Voice>=-3&&L.Voice<=16);
            const int Expected[]={3,2,1,2,1,2,2,1,3};
            assert(Deck(L.Trip)==Expected[L.Trip-30]);
            if(L.Count){
                assert(Destination(L,East)<0&&!Aboard(L.Trip));
                DeckTrips.insert(L.Trip);
                const FStep68 P{double(L.X),double(L.Y)};
                for(int F=0;F<=3;++F){
                    assert(CanSpeak(Id,East,false,P,F)==(Deck(L.Trip)==F));
                    assert(!CanSpeak(Id,East,true,P,F));
                }
                assert(!CanSpeak(Id,East,false,P)&&!CanSpeak(Id,East,false,{P.X+82,P.Y},Deck(L.Trip)));
                const auto Site=std::string(L.Mark)+"/"+std::to_string(L.X)+"/"+std::to_string(L.Y);
                assert(Sites.emplace(L.Trip,Site).first->second==Site);
                Guide(-1,Id); // direct route from the east pavement
                if(BridgeStarts.count(Id))Guide(-2,Id); // chapter preset
                Guide(-3,Id); // partial-history recovery at an open landing
            }
            int Unchanged=Id;
            assert(!Restore(Log+"0",int(Log.size()+1),Unchanged)&&Unchanged==Id);
            if(!L.Count)assert(!Restore(Log+"1",int(Log.size()+1),Unchanged)&&Unchanged==Id);
        }else assert(Deck(L.Trip)==0);
        for(int K=1;K<=L.Count;++K){
            const int To=Pick(Id,K);
            if(Lines[To].Trip>=30&&Lines[To].Count)Guide(Id,To);
            Visit(To,Log+char('0'+K));
        }
    }

    // Replay every Beacon preset continuation including each personal coda.
    void Finish(int Id,const std::string& Log,std::string Filing="",int Last=0)
    {
        assert(Replay(Log)==Id);
        const auto& L=Lines[Id];
        if(CaseFiled(L)){
            assert(!Filing.empty()&&Last>=1&&Last<=3);
            ++Filed[Filing+char('0'+Last)];
            // The final gesture is personal. Only the official filing
            // determines the start and options of the follow-up case.
            const auto& Shift=Shifts.emplace(Filing,Log+"2").first->second;
            assert(Replay(Shift)==Pick(Id,2));
            ++Endings;
            return;
        }
        assert(L.Trip<=35&&L.Count);
        const bool Forms=L.Trip==35&&L.Count>1;
        const bool Coda=!Filing.empty()&&L.Trip==30&&L.Count==3;
        for(int K=1;K<=L.Count;++K){
            const std::string Label=L.Replies[K-1].Label;
            Finish(Pick(Id,K),Log+char('0'+K),Forms?Label.substr(0,Label.find(' ')):Filing,Coda?K:Last);
        }
    }

    // Enumerate the continuations under each of the six entry histories.
    // These counts come from running sunday72.mjs separately for each filing.
    void Sunday(int Id,const std::string& Log,std::string Order,bool Slot,int& Count,int& Uses)
    {
        assert(Replay(Log)==Id);
        const auto& L=Lines[Id];
        assert(L.Trip>=36&&L.Trip<=38);
        const char Stop=char('0'+L.Trip-36);
        if(Order.empty()||Order.back()!=Stop)Order+=Stop;
        if(!L.Count){
            assert(Order=="0120"||Order=="0210");
            ++Count;
            if(Slot)++Uses;
            return;
        }
        for(int K=1;K<=L.Count;++K){
            const std::string Choice=L.Replies[K-1].Label;
            Sunday(Pick(Id,K),Log+char('0'+K),Order,Slot||Choice.find("Use the spare weather slot")==0,Count,Uses);
        }
    }

    void AuditShifts()
    {
        std::set<int> Entries;
        for(const auto& Pair:Shifts){
            const int Id=Replay(Pair.second);
            assert(Entries.insert(Id).second);
            const bool SlotUnavailable=Pair.first=="Send"||Pair.first=="Attach";
            int Count=0,Uses=0;
            Sunday(Id,Pair.second,"",false,Count,Uses);
            assert(Stats[Id].Min==22&&Stats[Id].Max==25);
            assert(Count==(SlotUnavailable?496:520)&&Uses==(SlotUnavailable?0:36));
        }
        assert(Entries.size()==6&&Entries.count(Replay(SundayPreset)));
    }

}

int main()
{
    Berth(East,1);
    Audit();
    Visit(Start,"");
    assert(int(Reached.size())==Start+1&&DeckTrips.size()==9&&Walks.count({21,30})&&Walks.count({30,36}));
    Finish(Replay(BeaconPreset),BeaconPreset);
    assert(Endings==10692&&Filed.size()==18);
    AuditShifts();
    const std::map<std::string,int> Expected={{"Correct",1440},{"Hold",1440},{"Attach",315},
        {"Call",216},{"Submit",81},{"Send",72}};
    for(const auto& Item:Expected)for(int Last=1;Last<=3;++Last)
        assert(Filed.at(Item.first+char('0'+Last))==Item.second);
    std::cout<<Archive70::TotalPaths<<" pre-Beacon histories preserved, "<<Reached.size()
             <<" reachable nodes, "<<Walks.size()<<" directed walks, "<<Endings
             <<" Beacon preset continuations and "<<Filed.size()<<" filing/coda pairs passed.\n"
             <<Stats[Start].Paths<<" linked histories, "<<Stats[Start].Min<<" to "<<Stats[Start].Max
             <<" choices with optional cases enabled.\n";
}
