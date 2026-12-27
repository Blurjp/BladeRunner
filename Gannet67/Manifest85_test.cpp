// From Gannet67: g++ -std=c++17 -O2 Manifest85_test.cpp -o manifest85
// Run against the production replay, journal selection and crossing checkpoints.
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
    std::set<int> Pages,Endings,Promises;
    std::size_t Paths=0;
    void Explore(const Wake74::Record& R,const Manifest85::Run& Run)
    {
        assert(Run.Ready()&&Run.Id<int(std::size(Manifest85::Pages)));
        Manifest85::Run Copy;
        assert(Manifest85::Restore(R.Story.Passenger,Run.Log,Copy)&&Copy.Id==Run.Id);
        const auto& Page=Run.Current();
        const auto Step=Run.Log.size();
        assert(!Copy.Choose(-1,1)&&!Copy.Record(0)&&!Copy.Record(Page.Count+1));
        assert(Copy.Log==Run.Log&&Page.Rooms==(Step==2?2:Step==8?0:1));
        assert((Page.Decision!=0)==(Step>=7));
        assert((Page.Promise!=0)==(Step==8));
        assert(Page.Slot>=-1&&Page.Slot<3);
        for(int I=0;I<6;++I)assert(Page.Trace[I]&&*Page.Trace[I]);
        if(Pages.insert(Run.Id).second){
            auto Saved=R;
            Saved.Story.Manifest=Run;
            Saved.Feet=Manifest85::Berth;
            if(Step<7){
                Saved.Afloat=true;
                assert(Saved.Crossing.guide(Run.NextSite()));
                for(int I=0;I<1600&&Saved.Crossing.target>=0;++I)Saved.Crossing.tick(.025);
                assert(Saved.Crossing.station()==Run.NextSite());
            }
            const auto Encoded=Wake74::Write(Saved);
            Wake74::Record Back;
            assert(!Encoded.empty()&&Wake74::Read(Encoded,Back,true));
            assert(Back.Story.Manifest.Log==Run.Log&&Back.Story.Manifest.Id==Run.Id);
            assert(Wake74::Write(Back)==Encoded);
        }
        if(Run.Done()){
            ++Paths;Endings.insert(Page.Decision);Promises.insert(Page.Promise);
            assert(Step==8&&!Manifest85::Restore(R.Story.Passenger,Run.Log+"1",Copy));
            return;
        }
        int Count=0;
        for(int I=0;I<Page.Rooms;++I){
            const auto& A=Page.At[I];
            assert(&A==Run.At(A.Site)&&A.Offset==Count);
            assert(A.Dial==(A.Site==3));
            assert((A.Site==5)==(Step==7));
            for(int J=1;J<=A.Count;++J){
                auto Next=Run;
                assert(Next.Choose(A.Site,J)&&Next.Log.back()=='0'+Count+J);
                if(A.Dial)assert(Next.Current().Slot==J-1);
                if(A.Site==2)assert(Next.Current().Gloves==(J==1));
                if(A.Site==0)assert(Next.Current().Live==(J==1));
                Explore(R,Next);
            }
            Count+=A.Count;
        }
        assert(Count==Page.Count);
    }
}
int main()
{
    Directory Files;
    auto Read=[&](bool Sample){
        return Wake74::SourceSlot(Files,Sample,[](const char* Name){return std::string(Name);});
    };
    Files.Names={"Passenger84.case","Passenger84.sample","Manifest85.sample.previous"};
    assert(Read(false)=="Passenger84.case"&&Read(true)=="Manifest85.sample.previous");
    Files.Names.insert("Manifest85.case");
    assert(Read(false)=="Manifest85.case");
    auto Seed=Campaign("11111111");
    auto Example=Seed;
    assert(Towels74::ManifestSample(Example.Story)&&Example.Story.Manifest.ActiveAt(0));
    Example.Feet=Manifest85::Berth;
    GannetService::Berth(Example.Car,1);
    Example.Afloat=true;
    assert(Example.Crossing.guide(4));
    Example.Crossing.tick(6.);
    assert(Example.Crossing.moving()&&Example.Crossing.progress>0.);
    const auto Mid=Wake74::Write(Example);
    Wake74::Record Resumed;
    assert(!Mid.empty()&&Wake74::Read(Mid,Resumed,true));
    assert(Resumed.Afloat&&Resumed.Crossing.moving()&&Resumed.Crossing.target<0);
    assert(Resumed.Crossing.save()==Example.Crossing.save());
    assert(Resumed.Crossing.guide(4));
    Resumed.Crossing.tick(24.);
    assert(Resumed.Crossing.station()==4&&Resumed.Crossing.atSchool());
    assert(Resumed.Crossing.guide(5));
    Resumed.Crossing.tick(29.);
    assert(Resumed.Crossing.exit&&Wake74::Write(Resumed).empty());
    auto Bad=Example;Bad.Feet.X+=1.;
    assert(Wake74::Write(Bad).empty());
    Bad=Example;Bad.Driving=true;
    assert(Wake74::Write(Bad).empty());
    assert(Towels74::PassengerSample(Seed.Story));
    GannetService::Berth(Seed.Car,1);
    int Contexts=0;
    for(int End=1;End<=4;++End)for(int Slot=0;Slot<3;++Slot)for(int Watch=1;Watch<=3;++Watch){
        auto R=Seed;
        auto& S=R.Story;
        std::string Log="13111211";
        Log[3]=char('1'+Slot);
        // The staff cuff is available after taking both clues on a private line.
        Log[6]=char('0'+(End==3?4:End==4?3:End));
        Log[7]=char('0'+Watch);
        assert(Passenger84::Restore(S.Visitor,Log,S.Passenger)&&S.Passenger.Done());
        assert(S.Passenger.Current().Decision==End&&S.Passenger.Current().Slot==Slot&&S.Passenger.Current().Watch==Watch);
        R.Feet=Passenger84::Stop(4).Feet;
        const auto Earlier=Wake74::Write(R);
        Wake74::Record Out;
        assert(!Earlier.empty()&&Wake74::Read(Earlier,Out,true)&&Wake74::Write(Out)==Earlier);
        assert(Out.Story.Manifest.ActiveAt(0));
        assert(Out.Story.Manifest.Id==Manifest85::First[End-1][Watch-1][Slot]);
        Explore(Out,Out.Story.Manifest);++Contexts;
    }
    assert(Contexts==36&&Pages.size()==std::size(Manifest85::Pages)&&Paths==42912);
    assert(Endings.size()==4&&Promises.size()==2);
    std::cout<<Contexts<<" histories, "<<Pages.size()<<" pages and "<<Paths<<" paths\n";
}
