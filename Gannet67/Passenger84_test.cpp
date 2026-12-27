// From Gannet67: g++ -std=c++17 -O2 Passenger84_test.cpp -o passenger84
// Run against the production replay, journal selection and return to the lamp.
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
    std::set<int> Pages,Endings,Watches;
    std::size_t Paths=0;
    void Explore(const Wake74::Record& R,const Passenger84::Run& Run)
    {
        assert(Run.Ready()&&Run.Id<int(std::size(Passenger84::Pages)));
        Passenger84::Run Copy;
        assert(Passenger84::Restore(R.Story.Visitor,Run.Log,Copy)&&Copy.Id==Run.Id);
        const auto& Page=Run.Current();
        const auto Step=Run.Log.size();
        assert(!Copy.Choose(-1,1)&&!Copy.Record(0)&&!Copy.Record(Page.Count+1));
        assert(Copy.Log==Run.Log&&Page.Rooms==(Step==1?2:Step==8?0:1));
        assert((Run.ActiveAt(1)&&Run.ActiveAt(2))==(Step==1));
        assert((Page.Decision!=0)==(Step>=7));
        assert((Page.Watch!=0)==(Step==8));
        assert((Page.Slot>=0)==(Step>=4));
        for(int I=0;I<5;++I)assert(Page.Trace[I]&&*Page.Trace[I]);
        if(Pages.insert(Run.Id).second){
            auto Saved=R;
            Saved.Story.Passenger=Run;
            Saved.Feet=Passenger84::Stop(Step>=7?4:Run.NextSite()).Feet;
            const auto Encoded=Wake74::Write(Saved);
            Wake74::Record Back;
            assert(!Encoded.empty()&&Wake74::Read(Encoded,Back,true));
            assert(Back.Story.Passenger.Log==Run.Log&&Back.Story.Passenger.Id==Run.Id);
            assert(Wake74::Write(Back)==Encoded);
        }
        if(Run.Done()){
            ++Paths; Endings.insert(Page.Decision); Watches.insert(Page.Watch);
            assert(Step==8&&!Passenger84::Restore(R.Story.Visitor,Run.Log+"1",Copy));
            return;
        }
        int Count=0;
        for(int I=0;I<Page.Rooms;++I){
            const auto& A=Page.At[I];
            assert(&A==Run.At(A.Site)&&A.Offset==Count);
            assert(A.Dial==(Step==3)&&(!A.Dial||A.Site==3));
            assert((A.Site==4)==(Step==7));
            for(int J=1;J<=A.Count;++J){
                auto Next=Run;
                assert(Next.Choose(A.Site,J)&&Next.Log.back()=='0'+Count+J);
                if(A.Dial)assert(Next.Current().Slot==J-1);
                if(A.Site==2)assert(Next.Current().Thread==(J==1));
                if(A.Site==1&&Step<3)assert(Next.Current().Mirror==(J==1));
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
    Files.Names={"Visitor83.case","Visitor83.sample","Passenger84.sample.previous"};
    assert(Read(false)=="Visitor83.case"&&Read(true)=="Passenger84.sample.previous");
    Files.Names.insert("Passenger84.case");
    assert(Read(false)=="Passenger84.case");
    auto Seed=Campaign("11111111");
    auto Example=Seed;
    assert(Towels74::PassengerSample(Example.Story));
    assert(Example.Story.Passenger.ActiveAt(0));
    assert(Example.Story.Visitor.Current().Decision==3);
    assert(Towels74::VisitorSample(Seed.Story));
    GannetService::Berth(Seed.Car,1);
    for(int K=0;K<5;++K){
        const auto P=Passenger84::Stop(K).Feet;
        assert(Passenger84::Near(P,0,false,false)==K);
        assert(Passenger84::Near(P,1,false,false)==-1&&Passenger84::Near(P,0,true,false)==-1);
        assert(Passenger84::Near(P,0,false,true)==-1);
        assert(GannetService::Walkable(P.X,P.Y,Seed.Car));
    }
    int Contexts=0;
    for(int End=1;End<=4;++End)for(int Slot=0;Slot<3;++Slot)
    for(int Inside=0;Inside<2;++Inside)for(int Clock=0;Clock<2;++Clock){
        if(End==3&&!Inside)continue;
        auto R=Seed;
        // Knock first. The kitchen is row one. Invite Edith and give
        // both names only if the pair outcome is being requested.
        std::string Log="1111111";
        Log[1]=char(Clock?'3'+Slot:'2');
        Log[2]=char(Clock?'2':'1'+Slot);
        Log[4]=End==3?'1':'2';
        Log[5]=Inside?'1':'2';
        Log[6]=char('0'+(End==4?3:End));
        auto& S=R.Story;
        assert(Visitor83::Restore(S.Forward,Log,S.Visitor)&&S.Visitor.Done());
        assert(S.Visitor.Current().Decision==End&&S.Visitor.Current().Slot==Slot);
        R.Feet=Visitor83::SampleStart;
        const auto Earlier=Wake74::Write(R);
        Wake74::Record Out;
        assert(!Earlier.empty()&&Wake74::Read(Earlier,Out,true)&&Wake74::Write(Out)==Earlier);
        assert(Out.Story.Passenger.ActiveAt(0));
        assert(Out.Story.Passenger.Id==Passenger84::First[End-1][Slot][Inside][Clock]);
        Explore(Out,Out.Story.Passenger); ++Contexts;
    }
    assert(Contexts==42&&Pages.size()==std::size(Passenger84::Pages)&&Paths==51336);
    assert(Endings.size()==4&&Watches.size()==3);
    std::cout<<Contexts<<" histories, "<<Pages.size()<<" pages and "<<Paths<<" paths\n";
}
