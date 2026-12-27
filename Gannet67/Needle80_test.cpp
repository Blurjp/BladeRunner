// From Gannet67: g++ -std=c++17 -O2 Needle80_test.cpp -o needle80
// Run against the production replay, journal selection and lift navigation.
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
    void Slots()
    {
        Directory Files;
        auto Read=[&](bool Sample){
            return Wake74::SourceSlot(Files,Sample,[](const char* Name){return std::string(Name);});
        };
        assert(Read(false)==Wake74::CurrentSlot(false)&&Read(true)==Wake74::CurrentSlot(true));
        Files.Names={"Undertow79.case","Chime78.sample.previous"};
        assert(Read(false)=="Undertow79.case"&&Read(true)=="Chime78.sample.previous");
        Files.Names.insert("Undertow79.sample");
        Files.Names.insert("Fitting80.case.previous");
        assert(Read(false)=="Fitting80.case.previous"&&Read(true)=="Undertow79.sample");
        Files.Names.insert("Fitting80.sample");
        assert(Read(false)=="Fitting80.case.previous"&&Read(true)=="Fitting80.sample");
        Files.Names={"Undertow79.case"};
        assert(Read(true)==Wake74::CurrentSlot(true));
        Files.Names={"Undertow79.sample"};
        assert(Read(false)==Wake74::CurrentSlot(false));
    }

    std::set<int> Starts,Pages,Decisions;
    std::size_t Endings=0;
    void Explore(const Undertow79::Run& Before,Needle80::Run Story)
    {
        assert(Story.Ready()&&Story.Id<int(std::size(Needle80::Pages))&&Story.Log.size()<=12);
        Pages.insert(Story.Id);
        const auto& P=Story.Current();
        assert(P.Count>=0&&P.Count<=4&&P.Site>=0&&P.Site<3&&P.Text&&P.Text[0]);
        for(const auto* T:P.Trace)assert(T&&T[0]);
        const int Mark=Needle80::Pressed[Story.Id];
        assert(Mark==-1||Mark==0||Mark==2);
        Needle80::Run Copy;
        assert(Needle80::Restore(Before,Story.Log,Copy)&&Copy.Id==Story.Id);
        assert(!Copy.Choose(0)&&!Copy.Choose(P.Count+1));
        if(Story.Done()){
            assert(P.Site==1&&P.Decision>=1&&P.Decision<=4);
            Decisions.insert(P.Decision);
            ++Endings;
            assert(!Needle80::Restore(Before,Story.Log+"1",Copy)&&Copy.Id==Story.Id);
            return;
        }
        for(int K=1;K<=P.Count;++K){
            Copy=Story;
            assert(Copy.Choose(K));
            Explore(Before,Copy);
        }
    }

    Wake74::Record Migrate(const char* Log)
    {
        auto R=Campaign("11111111");
        auto& S=R.Story;
        assert(S.Film.Ready()&&!S.Undertow.Ready()&&!S.Needle.Ready());
        assert(Towels74::SaltSample(S)&&S.Undertow.ActiveAt(0)&&!S.Needle.Ready());
        assert(!Needle80::Restore(S.Undertow,"1",S.Needle));
        assert(Undertow79::Restore(S.Chime,Log,S.Undertow)&&S.Undertow.Done());
        R.Lift.CinemaOpen=R.Lift.SaltOpen=true;
        R.Feet=Needle80::SampleStart;
        const auto Old=Wake74::Write(R);
        assert(!Old.empty()&&Wake74::Read(Old,R,true,false,true,true));
        assert(S.Needle.ActiveAt(1)&&S.Needle.Log.empty()&&Wake74::Write(R)==Old);
        assert(!Towels74::FittingSample(S)&&!Towels74::SaltSample(S)&&Wake74::Write(R)==Old);
        const auto Body=Old.substr(0,Old.size()-8);
        const auto End=Body.find('/',Body.find('/',5)+1);
        for(auto Bad:{".",".0",".9",".1.1","..1",".1111111111111"}){
            auto Broken=Body;
            Broken.insert(End,Bad);
            assert(!Wake74::Read(Broken+Wake74::Footer(Broken),R,true,false,true,true));
            assert(Wake74::Write(R)==Old);
        }
        auto Early=Body;
        Early.replace(End-1,1,".1");
        assert(!Wake74::Read(Early+Wake74::Footer(Early),R,true,false,true,true));
        assert(Wake74::Write(R)==Old);
        return R;
    }

    void Checkpoint(Wake74::Record& R)
    {
        const auto Raw=Wake74::Write(R);
        assert(!Raw.empty());
        Wake74::Record Out;
        for(int Edition=0;Edition<3;++Edition){
            assert(Wake74::Read(Raw,Out,true,false,Edition>=1,Edition==2));
            assert(Out.Story.Needle.Id==R.Story.Needle.Id&&Out.Story.Needle.Log==R.Story.Needle.Log);
            assert(Out.Story.Undertow.Log==R.Story.Undertow.Log);
            assert(Out.Feet.X==R.Feet.X&&Out.Feet.Y==R.Feet.Y&&R.Lift.Level==Out.Lift.Level);
            assert(!Wake74::Write(Out).empty());
        }
        assert(Wake74::Read(Raw,R,true,false,R.Lift.CinemaOpen,R.Lift.SaltOpen));
        assert(Wake74::Write(R)==Raw);
    }
    void Travel(Wake74::Record& R,int Site,double Dt)
    {
        const auto& Stop=Needle80::Stop(Site);
        assert(&Stop==&Sunday73::Stops[Site]);
        Lift72::Route Route;
        assert(Lift72::Plan(Route,R.Lift,R.Feet,Stop.Feet,Stop.Level,R.Car));
        for(int I=0;I<36000&&Route.Active;++I){
            Lift72::Tick(R.Lift,Dt);
            assert(Lift72::Follow(Route,R.Lift,R.Feet,Dt,R.Car)>=0);
            assert(Lift72::Valid(R.Lift,R.Feet,R.Car));
        }
        assert(!Route.Active&&R.Lift.Level==Stop.Level&&!R.Lift.Riding);
        assert(Needle80::Near(R.Feet,Stop.Level,false,false)==Site);
        assert(Needle80::Near(R.Feet,Stop.Level,true,false)==-1);
        assert(Needle80::Near(R.Feet,Stop.Level,false,true)==-1);
        assert(Sunday73::Near(R.Feet,Stop.Level,false,false)==Site);
        if(Site==0)assert(Chime78::Near(R.Feet,Stop.Level,false,false,R.Lift.CinemaOpen)==0);
        if(Site==2)assert(Echo77::Near(R.Feet,Stop.Level,false,false,R.Lift.CinemaOpen)==0);
        Checkpoint(R);
    }

    void Walk(int Edition,double Dt)
    {
        auto R=Campaign("11111111");
        auto& S=R.Story;
        R.Lift.CinemaOpen=Edition>=1;R.Lift.SaltOpen=Edition==2;
        GannetService::Berth(R.Car,2);
        R.Feet=Needle80::SampleStart;
        assert(Towels74::FittingSample(S)&&S.Undertow.Log=="1111111"&&S.Needle.ActiveAt(1));
        Checkpoint(R);
        int Last=-1;
        while(!S.Needle.Done()){
            const int Site=S.Needle.Current().Site;
            if(Site!=Last)Travel(R,Site,Dt);
            assert(S.Needle.Choose(1));
            Checkpoint(R);
            Last=Site;
        }
        const auto Complete=S.Needle.Log;
        for(int Site:{0,2,1}){
            Travel(R,Site,Dt);
            assert(S.Needle.Done()&&S.Needle.Log==Complete&&S.Needle.Current().Trace[Site][0]);
        }
    }
}

int main()
{
    Slots();
    for(auto* Replies:{"1111111","1111112","1111113","1111121","1111122","1111123","1111213","1111223"}){
        auto R=Migrate(Replies);
        Starts.insert(R.Story.Needle.Id);
        Explore(R.Story.Undertow,R.Story.Needle);
    }
    assert(Decisions.size()==4&&Pages.size()==std::size(Needle80::Pages));
    for(int Edition=0;Edition<3;++Edition)for(double Hz:{24.,60.,144.})Walk(Edition,1./Hz);
    std::cout<<Starts.size()<<" openings, "<<Pages.size()<<" pages, "<<Endings
             <<" paths and nine guided playthroughs\n";
}
