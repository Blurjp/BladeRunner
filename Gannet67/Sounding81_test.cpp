// From Gannet67: g++ -std=c++17 -O2 Sounding81_test.cpp -o sounding81
// Run against the production replay, journal selection and quay navigation.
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
        Files.Names={"Fitting80.case","Undertow79.sample.previous"};
        assert(Read(false)=="Fitting80.case"&&Read(true)=="Undertow79.sample.previous");
        Files.Names.insert("Fitting80.sample");
        Files.Names.insert("Sounding81.case.previous");
        assert(Read(false)=="Sounding81.case.previous"&&Read(true)=="Fitting80.sample");
        Files.Names.insert("Sounding81.sample");
        assert(Read(false)=="Sounding81.case.previous"&&Read(true)=="Sounding81.sample");
        Files.Names={"Fitting80.case"};
        assert(Read(true)==Wake74::CurrentSlot(true));
        Files.Names={"Fitting80.sample.previous"};
        assert(Read(false)==Wake74::CurrentSlot(false));
    }

    std::set<int> Starts,Pages,Decisions;
    std::size_t Endings=0;
    void Explore(const Needle80::Run& Before,Sounding81::Run Story)
    {
        constexpr int Route[]={0,0,1,2,2,2,1,0,2,2};
        const auto N=Story.Log.size();
        assert(Story.Ready()&&Story.Id<int(std::size(Sounding81::Pages))&&N<std::size(Route));
        Pages.insert(Story.Id);
        const auto& P=Story.Current();
        assert(P.Count>=0&&P.Count<=4&&P.Site==Route[N]&&P.Text&&P.Text[0]);
        for(const auto* T:P.Trace)assert(T&&T[0]);
        assert(P.Dial==(N==3||N==4));
        assert(P.Band==(N<4?0:N==4?Story.Log[3]-'1':Story.Log[4]-'1'));
        Sounding81::Run Copy;
        assert(Sounding81::Restore(Before,Story.Log,Copy)&&Copy.Id==Story.Id);
        assert(!Copy.Choose(0)&&!Copy.Choose(P.Count+1));
        if(P.Dial){
            assert(P.Site==2&&P.Count==3);
            int Preview=P.Band;
            for(int I=0;I<9;++I){
                const int Next=Sounding81::Turn(Preview,1);
                assert(Sounding81::Turn(Next,-1)==Preview);
                assert(std::string(P.Choices[Next].Text).find(Sounding81::BandName(Next))==0);
                Copy=Story;
                assert(Copy.Choose(Next+1)&&Copy.Current().Band==Next);
                Preview=Next;
            }
            assert(Preview==P.Band&&Story.Log.size()==N);
        }
        if(Story.Done()){
            assert(N==9&&P.Site==2&&P.Decision>=1&&P.Decision<=4);
            assert(Story.AnnaAway()==(P.Decision==1||P.Decision==2));
            Decisions.insert(P.Decision);
            ++Endings;
            assert(!Sounding81::Restore(Before,Story.Log+"1",Copy)&&Copy.Id==Story.Id);
            return;
        }
        for(int K=1;K<=P.Count;++K){
            Copy=Story;
            assert(Copy.Choose(K));
            Explore(Before,Copy);
        }
    }

    Wake74::Record Migrate(const char* Salt,const char* Fitting)
    {
        auto R=Campaign("11111111");
        auto& S=R.Story;
        assert(Towels74::SaltSample(S));
        assert(Undertow79::Restore(S.Chime,Salt,S.Undertow)&&S.Undertow.Done());
        assert(Needle80::Restore(S.Undertow,"1",S.Needle)&&!S.Needle.Done());
        assert(!Sounding81::Restore(S.Needle,"1",S.Sounding));
        assert(Needle80::Restore(S.Undertow,Fitting,S.Needle)&&S.Needle.Done());
        R.Lift.CinemaOpen=R.Lift.SaltOpen=true;
        R.Feet=Sounding81::SampleStart;
        // An actual V80 save carries neither an initial selection nor a
        // placeholder field. Reopening must be byte-preserving.
        const auto Old=Wake74::Write(R);
        assert(!Old.empty()&&Wake74::Read(Old,R,true,false,true,true));
        assert(S.Sounding.ActiveAt(0)&&S.Sounding.Log.empty()&&Wake74::Write(R)==Old);
        assert(!Towels74::SoundingSample(S)&&!Towels74::FittingSample(S)&&Wake74::Write(R)==Old);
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
            assert(Out.Story.Sounding.Id==R.Story.Sounding.Id&&Out.Story.Sounding.Log==R.Story.Sounding.Log);
            assert(Out.Story.Sounding.Current().Band==R.Story.Sounding.Current().Band);
            assert(Out.Story.Needle.Log==R.Story.Needle.Log);
            assert(Out.Feet.X==R.Feet.X&&Out.Feet.Y==R.Feet.Y&&R.Lift.Level==Out.Lift.Level);
            assert(!Wake74::Write(Out).empty());
        }
        assert(Wake74::Read(Raw,R,true,false,R.Lift.CinemaOpen,R.Lift.SaltOpen));
        assert(Wake74::Write(R)==Raw);
    }
    void Travel(Wake74::Record& R,int Site,double Dt)
    {
        const auto& Stop=Sounding81::Stop(Site);
        Lift72::Route Route;
        assert(Lift72::Plan(Route,R.Lift,R.Feet,Stop.Feet,Stop.Level,R.Car));
        for(int I=0;I<36000&&Route.Active;++I){
            Lift72::Tick(R.Lift,Dt);
            assert(Lift72::Follow(Route,R.Lift,R.Feet,Dt,R.Car)>=0);
            assert(Lift72::Valid(R.Lift,R.Feet,R.Car));
        }
        assert(!Route.Active&&R.Lift.Level==0&&!R.Lift.Riding);
        assert(Sounding81::Near(R.Feet,0,false,false)==Site);
        assert(Sounding81::Near(R.Feet,0,true,false)==-1);
        assert(Sounding81::Near(R.Feet,0,false,true)==-1);
        assert(Sounding81::Near(R.Feet,1,false,false)==-1);
        Checkpoint(R);
    }

    void Walk(int Edition,double Dt)
    {
        auto R=Campaign("11111111");
        auto& S=R.Story;
        R.Lift.CinemaOpen=Edition>=1;R.Lift.SaltOpen=Edition==2;
        GannetService::Berth(R.Car,1);
        R.Feet=Sounding81::SampleStart;
        assert(Towels74::SoundingSample(S)&&S.Needle.Log=="11111111"&&S.Sounding.ActiveAt(0));
        Checkpoint(R);
        if(Edition==2){
            // A regular campaign hands the case over at the S1 telephone.
            const auto& Cot=Needle80::Stop(1);
            R.Feet=Cot.Feet;
            assert(Lift72::Restore(R.Lift,Cot.Level,R.Feet,R.Car));
            Checkpoint(R);
        }
        int Last=-1;
        while(!S.Sounding.Done()){
            const auto& P=S.Sounding.Current();
            const int Site=P.Site;
            if(Site!=Last)Travel(R,Site,Dt);
            const int Answer=P.Dial?1+(Edition+int(S.Sounding.Log.size()))%3:1;
            assert(S.Sounding.Choose(Answer));
            Checkpoint(R);
            Last=Site;
        }
        const auto Complete=S.Sounding.Log;
        for(int Site:{0,1,2}){
            Travel(R,Site,Dt);
            assert(S.Sounding.Done()&&S.Sounding.Log==Complete&&S.Sounding.Current().Trace[Site][0]);
        }
    }
}

int main()
{
    Slots();
    struct Prior {const char* Salt;const char* Fitting;};
    constexpr Prior Cases[]={
        {"1111121","11111111"},
        {"1111121","11111112"},
        {"1111121","11111113"},
        {"1111121","12111111"},
        {"1111121","12111112"},
        {"1111121","12111113"},
        {"1111122","11111213"},
        {"1111122","12111213"}
    };
    for(const auto& C:Cases){
        auto R=Migrate(C.Salt,C.Fitting);
        Starts.insert(R.Story.Sounding.Id);
        Explore(R.Story.Needle,R.Story.Sounding);
    }
    assert(Starts.size()==8&&Decisions.size()==4&&Pages.size()==std::size(Sounding81::Pages));
    for(int Edition=0;Edition<3;++Edition)for(double Hz:{24.,60.,144.})Walk(Edition,1./Hz);
    std::cout<<Starts.size()<<" openings, "<<Pages.size()<<" pages, "<<Endings
             <<" paths and nine guided playthroughs\n";
}
