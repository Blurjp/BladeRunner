// From Gannet67: g++ -std=c++17 -O2 Visitor83_test.cpp -o visitor83
// Run against the production replay, journal selection and cross-bank lift navigation.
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
    std::set<int> Starts,Pages,Decisions;
    std::size_t Paths=0;
    void Explore(const Wake74::Record& R,const Visitor83::Run& Run){
        assert(Run.Ready()&&Run.Id<int(std::size(Visitor83::Pages)));
        Pages.insert(Run.Id);
        Visitor83::Run Copy;
        assert(Visitor83::Restore(R.Story.Forward,Run.Log,Copy)&&Copy.Id==Run.Id);
        const auto& Page=Run.Current();
        const auto Step=Run.Log.size();
        assert(Page.Rooms==(Step==1?2:Step==7?0:1));
        assert(Run.ActiveAt(1)&&Run.ActiveAt(2)?Step==1:Step!=1);
        assert(!Copy.Choose(-1,1)&&!Copy.Record(0)&&!Copy.Record(Page.Count+1));
        assert(Copy.Log==Run.Log);
        for(int I=0;I<4;++I)assert(Page.Trace[I]&&*Page.Trace[I]);
        if(Run.Done()){
            ++Paths;Decisions.insert(Page.Decision);
            assert(Page.Slot>=0&&Page.Slot<=2&&Page.Soil>=1&&Page.Soil<=2);
            assert(!Visitor83::Restore(R.Story.Forward,Run.Log+"1",Copy));
            auto Saved=R;Saved.Story.Visitor=Run;
            Wake74::Record Out;
            const auto Encoded=Wake74::Write(Saved);
            assert(!Encoded.empty()&&Wake74::Read(Encoded,Out,true));
            assert(Out.Story.Visitor.Id==Run.Id&&Out.Story.Visitor.Log==Run.Log);
            return;
        }
        int Count=0;
        for(int I=0;I<Page.Rooms;++I){
            const auto& A=Page.At[I];
            assert(&A==Run.At(A.Site)&&A.Offset==Count&&A.Dial==(A.Site==1));
            for(int J=1;J<=A.Count;++J){
                auto Next=Run;
                assert(Next.Choose(A.Site,J));
                assert(Next.Log.back()=='0'+Count+J);
                if(A.Dial)assert(Next.Current().Slot==J-1);
                if(A.Site==2)assert(Next.Current().Soil==J);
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
    Files.Names={"Forward82.case","Forward82.sample","Visitor83.sample.previous"};
    assert(Read(false)=="Forward82.case"&&Read(true)=="Visitor83.sample.previous");
    Files.Names.insert("Visitor83.case");
    assert(Read(false)=="Visitor83.case");
    for(const auto* Signal:{"111111111","112111111"}){
        for(int Pocket=1;Pocket<=3;++Pocket)for(int End=1;End<=4;++End){
            auto R=Campaign("11111111");
            auto& S=R.Story;
            assert(Towels74::SoundingSample(S));
            assert(Sounding81::Restore(S.Needle,Signal,S.Sounding));
            std::string Address="1111111";
            Address[1]=char('0'+Pocket);Address[6]=char('0'+End);
            assert(Forward82::Restore(S.Sounding,Address,S.Forward)&&S.Forward.Done());
            R.Feet=Visitor83::SampleStart;
            GannetService::Berth(R.Car,1);
            const auto Old=Wake74::Write(R);
            Wake74::Record Out;
            assert(!Old.empty()&&Wake74::Read(Old,Out,true));
            assert(Out.Story.Visitor.ActiveAt(0)&&Wake74::Write(Out)==Old);
            assert(Out.Story.Forward.PrivateLine==(Signal[2]=='1'));
            Starts.insert(Out.Story.Visitor.Id);
            Explore(Out,Out.Story.Visitor);
        }
    }
    assert(Decisions.size()==4&&Starts.size()==24&&Pages.size()==std::size(Visitor83::Pages));
    auto Example=Campaign("11111111");
    assert(Towels74::VisitorSample(Example.Story)&&Example.Story.Visitor.ActiveAt(0));
    for(int K=0;K<4;++K){
        const auto P=Visitor83::Stop(K).Feet;
        assert(Visitor83::Near(P,0,false,false)==K);
        assert(Visitor83::Near(P,1,false,false)==-1);
        assert(Visitor83::Near(P,0,true,false)==-1);
        assert(Visitor83::Near(P,0,false,true)==-1);
    }
    std::cout<<Starts.size()<<" histories, "<<Pages.size()<<" apartment pages and "<<Paths<<" paths\n";
}
