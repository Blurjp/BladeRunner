// From Gannet67, run g++ -std=c++17 -O1 Name99_test.cpp -o name99 && ./name99
// Plays A Name Aboard and Present through the shipping save format.
#ifdef NDEBUG
#error Build this standalone test with assertions enabled
#endif
#include <cassert>
#include <cmath>
#include <iostream>
#include <set>
#include <string>
#define TEXT(x) x
using TCHAR=char;
#include "Source/Gannet/Route87.h"
#include "Source/Gannet/Wake74.h"

namespace
{
    std::set<std::string> Notes;
    std::set<char> Verdicts;
    int Endings=0,Finales=0;
    std::set<std::string> Opened;
    std::set<char> Names;

    Wake74::Record Check(const Wake74::Record& R){
        const auto Text=Wake74::Write(R);
        Wake74::Record Out;
        assert(!Text.empty()&&Text.size()<=1024&&Wake74::Read(Text,Out,true));
        assert(Out.Story.Rill.Name==R.Story.Rill.Name&&Out.Story.Rill.Margin==R.Story.Rill.Margin);
        assert(Out.Story.Rill.Log==R.Story.Rill.Log&&Wake74::Write(Out)==Text);
        return Out;
    }
    void Finish(const Wake74::Record& R){
        const auto& Run=R.Story.Rill;
        const auto* Lead=Present100::Lead(Run);
        assert(Lead&&*Lead->Note&&*Lead->Hint&&Present100::Find(Run,Lead->Site)==Lead);
        auto Bad=Run;
        assert(!Present100::Choose(Bad,Lead->Site+1,1)&&!Present100::Choose(Bad,Lead->Site,5)&&Bad.Last==Run.Last);
        Check(R);
        if(Present100::Filed(Run)){
            ++Finales;Names.insert(Run.Last[7]);
            assert(!Lead->Options[0].Code&&std::string(Lead->Note).find("366")!=std::string::npos);
            for(int Site:{76,77,79,88})assert(Present100::Row(Run,Site)&&*Present100::Row(Run,Site)->Note);
            auto Forged=R;
            Forged.Story.Rill.Last+="1";assert(Wake74::Write(Forged).empty());
            Forged=R;Forged.Story.Rill.Name.pop_back();assert(Wake74::Write(Forged).empty());
            return;
        }
        for(int Pick=1;Pick<=4;++Pick)if(Lead->Options[Pick-1].Code){
            auto Next=R;
            assert(Present100::Choose(Next.Story.Rill,Lead->Site,Pick)&&Next.Story.Rill.Name==Run.Name);
            Finish(Next);
        }
    }
    void Explore(const Wake74::Record& R){
        const auto& Run=R.Story.Rill;
        const auto* Lead=Name99::Lead(Run);
        assert(Lead&&Lead->Note&&*Lead->Note&&Lead->Hint&&*Lead->Hint);
        assert(Name99::Find(Run,Lead->Site)==Lead);
        Notes.insert(Lead->Note);
        auto Bad=Run;
        assert(!Name99::Choose(Bad,Lead->Site+1,1)&&!Name99::Choose(Bad,Lead->Site,0)&&!Name99::Choose(Bad,Lead->Site,5));
        assert(Bad.Name==Run.Name);
        if(!Run.Name.empty()){
            assert(Name99::Shift(Run,Lead->Site)==0);
            auto Closed=Run;
            for(int Site=60;Site<92;++Site)for(int K:{1,2})assert(!Margin98::Choose(Closed,Site,K));
        }
        if(Name99::Filed(Run)){
            ++Endings;
            Verdicts.insert(Run.Name[8]);
            assert(!Lead->Options[0].Code&&std::string(Lead->Note).find("Not me. Try the baths.")!=std::string::npos);
            for(int Site:{77,88,91})assert(Name99::Find(Run,Site)&&*Name99::Find(Run,Site)->Note);
            Check(R);
            // One finale for each outcome, with and without the margin.
            if(Opened.insert(Run.Name.substr(8,1)+(Run.Margin.empty()?"N":"M")).second)Finish(R);
            return;
        }
        int Count=0;
        for(int Pick=1;Pick<=4;++Pick)if(Lead->Options[Pick-1].Code){
            assert(Lead->Options[Pick-1].Label&&++Count==Pick);
            auto Next=R;
            assert(Name99::Choose(Next.Story.Rill,Lead->Site,Pick));
            if(Next.Story.Rill.Name.size()<5)Next=Check(Next);
            Explore(Next);
        }
        assert(Count>=(Run.Name.size()==8?2:1));
    }
    void Complete(Blue98::Run& Run,char Own,char Register){
        while(Run.Margin.size()<29){
            const int Size=int(Run.Margin.size());
            const auto* Stage=Margin98::Read(Run);
            assert(Stage&&!Name99::Ready(Run)==(Size>0));
            const auto* Row=Margin98::Inspect(Run,Stage->Target);
            const char Want=Size==6?Own:Size==19?Register:0;
            assert(Margin98::Choose(Run,Stage->Target,Want&&Row->Options[1].Code==Want?2:1));
            assert(!Want||Run.Margin[Size]==Want);
        }
    }
}

int main(){
    Wake74::Record R;
    R.History=Towels74::Preset();
    const int N=int(R.History.size());
    Sunday73::Duty Duty;
    assert(GannetService::Restore(R.History,N,R.Index)&&Sunday73::Restore(R.History,N,Duty)&&R.Story.Begin(Duty));
    while(R.Story.Active())assert(R.Story.Answer(1));
    assert(Quiet74::Restore(Duty,"11111122",R.Story.Late));
    assert(Register75::Restore(R.Story.Late,"11111111",R.Story.Register));
    R.Feet=Register75::Places[0].Feet;
    Wake74::Record Start;
    assert(Wake74::Read(Wake74::Write(R),Start,true));
    GannetService::Berth(Start.Car,1);
    assert(Towels74::BlueSample(Start.Story));
    Start.Feet=Window87::Berth;Start.OnRoute=true;
    Start.Bus.wet=!Start.Morning;Start.Bus.x=1151.;Start.Bus.reedPhase=2;Start.Bus.reed=750.;
    Start.Bus.launchPhase=2;Start.Bus.launch=1096.;
    Start.Bus.setWestShut(Start.Story.Meridian.Closed());

    // Collect one filed case for each promise and outcome.
    std::set<int> Seen;
    std::set<std::string> Visited;
    auto Play=[&](auto&& Self,const Wake74::Record& At)->void{
        const auto& Run=At.Story.Rill;
        if(Run.Done()){
            const int Kind=10*Run.Current().Promise+Run.Current().Decision;
            if(!Seen.insert(Kind).second)return;
            const auto Plain=Wake74::Write(At);
            assert(!Plain.empty());
            Explore(At);
            for(const char Own:{'O','B'})for(const char Register:{'A','D'}){
                auto Full=At;
                Complete(Full.Story.Rill,Own,Register);
                Explore(Check(Full));
            }
            return;
        }
        if(Seen.size()==8||!Visited.insert(std::to_string(Run.Id)).second)return;
        for(int K=1;K<=Run.Current().Count;++K){
            auto Next=At;
            if(Next.Story.Rill.Record(K))Self(Self,Next);
        }
    };
    Play(Play,Start);
    assert(Seen.size()==8&&Verdicts.size()==4&&Names.size()==4&&Opened.size()==8);

    // A half-finished errand, an unknown code or a forged answer is refused.
    auto Filed=Start;
    while(!Filed.Story.Rill.Done())assert(Filed.Story.Rill.Record(1));
    auto Bad=Filed;
    Bad.Story.Rill.Name="9";assert(Wake74::Write(Bad).empty());
    Bad.Story.Rill.Name="11";assert(!Wake74::Write(Bad).empty());
    Bad.Story.Rill.Name="1112121114";assert(Wake74::Write(Bad).empty());
    Bad.Story.Rill.Name="11112121111";assert(Wake74::Write(Bad).empty());
    Bad=Filed;
    const auto* Stage=Margin98::Read(Bad.Story.Rill);
    assert(Name99::Shift(Bad.Story.Rill,Stage->Target)==1);
    assert(Margin98::Choose(Bad.Story.Rill,Stage->Target,1));
    assert(!Name99::Lead(Bad.Story.Rill));
    Bad.Story.Rill.Name="1";assert(Wake74::Write(Bad).empty());
    std::cout<<Endings<<" endings, "<<Finales<<" finales, "<<Notes.size()<<" pages\n";
}
