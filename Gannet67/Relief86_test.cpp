// From Gannet67: g++ -std=c++17 -O2 Relief86_test.cpp -o relief86
// Run against the production replay, journal selection and hospital checkpoints.
#ifdef NDEBUG
#error Build this standalone test with assertions enabled
#endif
#include <cassert>
#include <cmath>
#include <iostream>
#include <iterator>
#include <set>
#include <string>
#include <utility>
#define TEXT(x) x
using TCHAR=char;
#include "Source/Gannet/Ward86.h"
#include "Source/Gannet/Wake74.h"

namespace
{
    Wake74::Record Campaign(const char* Choices)
    {
        Wake74::Record R,Out;
        R.History=Towels74::Preset();
        const int N=int(R.History.size());
        Sunday73::Duty Duty;
        assert(GannetService::Restore(R.History,N,R.Index)&&Sunday73::Restore(R.History,N,Duty));
        assert(R.Story.Begin(Duty));
        while(R.Story.Active())assert(R.Story.Answer(1));
        assert(Quiet74::Restore(Duty,"11111122",R.Story.Late));
        assert(Register75::Restore(R.Story.Late,Choices,R.Story.Register));
        R.Feet=Register75::Places[0].Feet;
        const auto Old=Wake74::Write(R);
        assert(!Old.empty()&&Wake74::Read(Old,Out,true));
        assert(Out.Story.Film.Ready()&&Out.Story.Film.Log.empty());
        assert(Wake74::Write(Out)==Old);
        return Out;
    }

    struct Directory
    {
        std::set<std::string> Names;
        bool Exists(const std::string& Path)const{return Names.count(Path)!=0;}
    };

    std::set<int> Pages,Starts,Endings,Promises,Stations;
    std::size_t Paths=0;

    void Walk(Ward86::State& W,int Site)
    {
        assert(W.guide(Site));
        for(int I=0;I<1400&&W.target>=0;++I)W.tick(.025);
        assert(W.target<0&&!W.moving());
        if(Site==6)assert(W.exit&&W.level==0);
        else assert(W.station()==Site&&W.level==Site/2);
    }

    Wake74::Record Checkpoint(const Wake74::Record& R)
    {
        const auto S=Wake74::Write(R);
        Wake74::Record Back;
        assert(!S.empty()&&Wake74::Read(S,Back,true));
        assert(Back.Indoors&&!Back.Afloat&&!Back.Driving);
        assert(Back.Feet.X==Relief86::Berth.X&&Back.Feet.Y==Relief86::Berth.Y);
        assert(Back.Story.Relief.Id==R.Story.Relief.Id&&Back.Story.Relief.Log==R.Story.Relief.Log);
        assert(Back.Story.Manifest.Log==R.Story.Manifest.Log);
        assert(Back.Ward.target<0&&Back.Ward.access==R.Story.Relief.Current().Access);
        assert(!R.Ward.save().empty()&&Back.Ward.save()==R.Ward.save());
        assert(S.find("+"+R.Ward.save())!=std::string::npos);
        assert(Wake74::Write(Back)==S);
        return Back;
    }

    void Explore(const Wake74::Record& R,const Relief86::Run& Run)
    {
        assert(Run.Ready()&&Run.Id<int(std::size(Relief86::Pages)));
        Relief86::Run Copy;
        assert(Relief86::Restore(R.Story.Manifest,Run.Log,Copy));
        assert(Copy.Id==Run.Id&&Copy.Log==Run.Log);
        const auto& P=Run.Current();
        const auto Step=Run.Log.size();
        assert(Step<=9&&P.Rooms==(Step==1?2:Step==9?0:1));
        assert((P.Decision!=0)==(Step>=8)&&(P.Promise!=0)==(Step==9));
        assert(!Copy.Choose(-1,1)&&!Copy.Record(0)&&!Copy.Record(P.Count+1));
        assert(Copy.Id==Run.Id&&Copy.Log==Run.Log);
        assert(P.Slot>=-1&&P.Slot<3&&Run.Slot()==(P.Slot<0?1:P.Slot));
        assert(P.Label&&*P.Label&&P.Count<=5);
        for(auto* Text:P.Trace)assert(Text&&*Text);
        if(Pages.insert(Run.Id).second){
            auto Saved=R;
            Saved.Story.Relief=Run;
            Saved.Indoors=true;
            Saved.Feet=Relief86::Berth;
            Saved.Ward.access=P.Access;
            Walk(Saved.Ward,Run.NextSite());
            const auto Back=Checkpoint(Saved);
            assert(Back.Ward.station()==Run.NextSite());
        }
        if(Run.Done()){
            ++Paths;
            assert(Step==9&&P.Count==0&&P.Decision>=1&&P.Decision<=4);
            assert(P.Promise==1||P.Promise==2);
            Endings.insert(P.Decision);
            Promises.insert(P.Promise);
            assert(!Relief86::Restore(R.Story.Manifest,Run.Log+"1",Copy));
            return;
        }
        int Count=0;
        for(int I=0;I<P.Rooms;++I){
            const auto& A=P.At[I];
            assert(A.Site>=0&&A.Site<=5&&A.Actor&&*A.Actor&&A.Text&&*A.Text);
            assert(A.Offset==Count&&A.Count>0&&A.Offset+A.Count<=P.Count);
            assert(&A==Run.At(A.Site)&&A.Dial==(A.Site==3));
            assert(A.Site!=5||P.Access);
            assert(!Copy.Choose(A.Site,0)&&!Copy.Choose(A.Site,A.Count+1));
            Stations.insert(A.Site);
            for(int J=1;J<=A.Count;++J){
                auto Next=Run;
                assert(Next.Choose(A.Site,J));
                assert(Next.Log.back()=='0'+Count+J&&Next.Id==P.Choices[Count+J-1].Next);
                const auto& Q=Next.Current();
                assert(Q.Access==(P.Access||A.Site==4));
                assert(Q.Paid==(P.Paid||(A.Site==1&&J==1)));
                assert(Q.Slot==(A.Dial?J-1:P.Slot));
                Explore(R,Next);
            }
            Count+=A.Count;
        }
        assert(Count==P.Count);
    }

    void Ride(Wake74::Record Start)
    {
        assert(Start.Story.Relief.ActiveAt(0)&&!Start.Story.Relief.Current().Access);
        Start.Indoors=true;
        Start.Feet=Relief86::Berth;
        Start.Ward.access=false;
        auto& W=Start.Ward;
        assert(!W.guide(5)&&!W.request(2));
        assert(W.guide(4));
        for(int I=0;I<900&&W.height<3.;++I)W.tick(.025);
        assert(W.moving()&&W.inside()&&W.level==0&&W.target==4);
        assert(W.height>=3.&&W.height<4.4&&W.y==W.height&&W.door==0.);
        const auto Mid=Checkpoint(Start);
        auto Back=Mid;
        auto& Lift=Back.Ward;
        assert(Lift.inside()&&Lift.moving()&&!Lift.request(1)&&!Lift.call());
        assert(std::abs(Lift.height-W.height)<.001);
        Lift.tick(.1,0.,-4.);
        assert(Lift.inside()&&Lift.moving());
        Lift.tick(8.);
        assert(Lift.inside()&&!Lift.moving()&&Lift.level==2&&Lift.y==8.8&&Lift.door==1.);
        Walk(Lift,4);
        assert(!Lift.guide(5));
        Lift.tick(.5,6.3,0.);
        assert(Lift.x<=6.08&&Lift.station()!=5);

        // Open the service floor by replaying the preceding interviews.
        // The saved pose alone must not confer access on a second case.
        assert(Relief86::Restore(Back.Story.Manifest,"111111",Back.Story.Relief));
        assert(Back.Story.Relief.ActiveAt(5)&&Back.Story.Relief.Current().Access);
        Lift.access=Back.Story.Relief.Current().Access;
        Walk(Lift,5);
        const auto Unlocked=Checkpoint(Back);
        assert(Unlocked.Ward.station()==5&&Unlocked.Ward.access);
        Ward86::State Locked;
        assert(!Locked.load(Lift.save())&&!Locked.access&&Locked.station()<0);
        auto Bad=Back;
        Bad.Story.Relief=Start.Story.Relief;
        assert(Wake74::Write(Bad).empty());
        Bad=Mid;Bad.Feet.X+=1.;
        assert(Wake74::Write(Bad).empty());
        Bad=Mid;Bad.Driving=true;
        assert(Wake74::Write(Bad).empty());
        Bad=Mid;Bad.Afloat=true;
        assert(Wake74::Write(Bad).empty());
        Walk(Lift,6);
        assert(Wake74::Write(Back).empty());
    }
}

int main()
{
    Directory Files;
    auto Read=[&](bool Sample){
        return Wake74::SourceSlot(Files,Sample,[](const char* Name){return std::string(Name);});
    };
    assert(Read(false)=="Signature88.case"&&Read(true)=="Signature88.sample");
    Files.Names={"Manifest85.case","Manifest85.sample","Relief86.sample.previous"};
    assert(Read(false)=="Manifest85.case"&&Read(true)=="Relief86.sample.previous");
    Files.Names.insert("Relief86.case.previous");
    assert(Read(false)=="Relief86.case.previous");
    Files.Names.insert("Relief86.case");
    assert(Read(false)=="Relief86.case"&&Read(true)=="Relief86.sample.previous");

    auto Seed=Campaign("11111111");
    auto Sample=Seed;
    assert(Towels74::ReliefSample(Sample.Story));
    assert(Sample.Story.Relief.ActiveAt(0)&&Sample.Story.Relief.Log.empty());
    assert(!Towels74::ReliefSample(Sample.Story));
    assert(Towels74::PassengerSample(Seed.Story));
    GannetService::Berth(Seed.Car,1);
    Seed.Feet=Manifest85::Berth;
    auto& S=Seed.Story;
    assert(Passenger84::Restore(S.Visitor,"13111211",S.Passenger));
    assert(S.Passenger.Done()&&S.Passenger.Current().Decision==1);
    assert(Manifest85::Restore(S.Passenger,"",S.Manifest));
    Relief86::Run Spare;
    assert(Relief86::Restore(S.Manifest,"",Spare)&&!Spare.Ready());
    assert(!Relief86::Restore(S.Manifest,"1",Spare)&&!Spare.Ready());

    // Migrate each completed V85 record without appending a first answer,
    // a sample, a new visit or even a different byte to its original save.
    for(int End=1;End<=4;++End)for(int Promise=1;Promise<=2;++Promise){
        auto Prior=Seed;
        std::string Log=End==4?"2113113":"1111111";
        if(End!=4)Log[6]=char('0'+End);
        Log+=char('0'+Promise);
        auto& M=Prior.Story.Manifest;
        assert(Manifest85::Restore(Prior.Story.Passenger,Log,M)&&M.Done());
        assert(M.Current().Decision==End&&M.Current().Promise==Promise);
        const auto Legacy=Wake74::Write(Prior);
        Wake74::Record Loaded;
        assert(!Legacy.empty()&&Wake74::Read(Legacy,Loaded,true));
        const auto& Start=Loaded.Story.Relief;
        assert(!Loaded.Indoors&&!Loaded.Afloat&&Start.ActiveAt(0)&&Start.Log.empty());
        assert(Start.Id==Relief86::First[End-1][Promise-1]);
        assert(Start.Current().Access==(End==4||Promise==2));
        assert(Wake74::Write(Loaded)==Legacy);
        assert(Starts.insert(Start.Id).second);
        const auto Before=Paths;
        Explore(Loaded,Start);
        assert(Paths-Before==(End==4?2400u:2352u));
        if(End==1&&Promise==1)Ride(Loaded);
    }
    assert(Starts.size()==8&&Pages.size()==456&&Pages.size()==std::size(Relief86::Pages));
    assert(Paths==18912&&Endings.size()==4&&Promises.size()==2&&Stations.size()==6);
    std::cout<<Starts.size()<<" histories, "<<Pages.size()<<" pages and "<<Paths<<" paths\n";
}
