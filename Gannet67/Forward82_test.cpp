// From Gannet67: g++ -std=c++17 -O2 Forward82_test.cpp -o forward82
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
    void Slots()
    {
        Directory Files;
        auto Read=[&](bool Sample){
            return Wake74::SourceSlot(Files,Sample,[](const char* Name){return std::string(Name);});
        };
        assert(Read(false)==Wake74::CurrentSlot(false)&&Read(true)==Wake74::CurrentSlot(true));
        Files.Names={"Sounding81.case","Fitting80.sample.previous"};
        assert(Read(false)=="Sounding81.case"&&Read(true)=="Fitting80.sample.previous");
        Files.Names.insert("Sounding81.sample");
        Files.Names.insert("Forward82.case.previous");
        assert(Read(false)=="Forward82.case.previous"&&Read(true)=="Sounding81.sample");
        Files.Names.insert("Forward82.sample");
        assert(Read(false)=="Forward82.case.previous"&&Read(true)=="Forward82.sample");
        Files.Names={"Sounding81.case"};
        assert(Read(true)==Wake74::CurrentSlot(true));
        Files.Names={"Sounding81.sample.previous"};
        assert(Read(false)==Wake74::CurrentSlot(false));
    }

    std::set<int> Starts,Pages,Decisions;
    std::size_t Endings=0;
    void Explore(const Wake74::Record& Context,Forward82::Run Story)
    {
        const auto& Before=Context.Story.Sounding;
        constexpr int Route[]={0,0,1,1,2,2,0,0};
        const auto N=Story.Log.size();
        assert(Story.Ready()&&Story.Id<int(std::size(Forward82::Pages))&&N<std::size(Route));
        Pages.insert(Story.Id);
        const auto& P=Story.Current();
        assert(P.Count>=0&&P.Count<=4&&P.Site==Route[N]&&P.Text&&P.Text[0]);
        for(const auto* T:P.Trace)assert(T&&T[0]);
        assert(P.Gate==(N==1)&&P.Slot>=0&&P.Slot<3&&P.Witness>=0&&P.Witness<=3);
        assert(P.Pocket==(N<2?0:Story.Log[1]-'0'));
        if(N>=2)assert(P.Slot+1==P.Pocket);
        Forward82::Run Copy;
        assert(Forward82::Restore(Before,Story.Log,Copy)&&Copy.Id==Story.Id);
        assert(!Copy.Choose(0)&&!Copy.Choose(P.Count+1));
        if(N==6){
            const bool Signed=Story.Log[3]=='1'&&Story.Log[5]=='1';
            const bool Shown=Before.Log[2]=='1'||Story.Log[4]=='1';
            assert(P.Count==(Signed&&Shown?4:3));
            assert(Forward82::Restore(Before,Story.Log+"4",Copy)==(Signed&&Shown));
        }
        if(P.Gate){
            assert(P.Site==0&&P.Count==3);
            int Preview=P.Slot;
            for(int I=0;I<9;++I){
                const int Next=Forward82::Turn(Preview,1);
                assert(Forward82::Turn(Next,-1)==Preview);
                assert(std::string(P.Choices[Next].Text).find(Forward82::SlotName(Next))==0);
                Copy=Story;
                assert(Copy.Choose(Next+1)&&Copy.Current().Slot==Next&&Copy.Current().Pocket==Next+1);
                Preview=Next;
            }
            assert(Preview==P.Slot&&Story.Log.size()==N);
        }
        if(Story.Done()){
            assert(N==7&&P.Site==0&&P.Decision>=1&&P.Decision<=4);
            Decisions.insert(P.Decision);
            ++Endings;
            auto Saved=Context;
            Saved.Story.Forward=Story;
            const auto Raw=Wake74::Write(Saved);
            assert(!Raw.empty()&&Wake74::Read(Raw,Saved,true,false,true,true));
            assert(Saved.Story.Forward.Id==Story.Id&&Saved.Story.Forward.Log==Story.Log);
            assert(!Forward82::Restore(Before,Story.Log+"1",Copy)&&Copy.Id==Story.Id);
            return;
        }
        for(int K=1;K<=P.Count;++K){
            Copy=Story;
            assert(Copy.Choose(K));
            Explore(Context,Copy);
        }
    }

    Wake74::Record Migrate(const char* Harbour)
    {
        auto R=Campaign("11111111");
        auto& S=R.Story;
        assert(Towels74::SoundingSample(S));
        assert(Sounding81::Restore(S.Needle,"1",S.Sounding)&&!S.Sounding.Done());
        assert(!Forward82::Restore(S.Sounding,"1",S.Forward));
        assert(Sounding81::Restore(S.Needle,Harbour,S.Sounding)&&S.Sounding.Done());
        R.Lift.CinemaOpen=R.Lift.SaltOpen=true;
        R.Feet=Sounding81::Stop(2).Feet;
        // No suffix means no choice yet. Reading a quay checkpoint must
        // preserve its exact position and bytes until the first reply.
        const auto Old=Wake74::Write(R);
        assert(!Old.empty()&&Wake74::Read(Old,R,true,false,true,true));
        assert(S.Forward.ActiveAt(0)&&S.Forward.Log.empty()&&Wake74::Write(R)==Old);
        assert(!Towels74::ForwardSample(S)&&!Towels74::SoundingSample(S)&&Wake74::Write(R)==Old);
        const auto Body=Old.substr(0,Old.size()-8);
        const auto End=Body.find('/',Body.find('/',5)+1);
        for(auto Bad:{".",".0",".9",".1.1","..1",".14",".11111111",".1111111111111"}){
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
            const auto& A=R.Story.Forward;
            const auto& B=Out.Story.Forward;
            assert(A.Id==B.Id&&A.Log==B.Log);
            assert(A.Current().Slot==B.Current().Slot&&A.Current().Pocket==B.Current().Pocket);
            assert(A.Current().Witness==B.Current().Witness&&A.Current().Decision==B.Current().Decision);
            assert(Out.Story.Sounding.Log==R.Story.Sounding.Log);
            assert(Out.Feet.X==R.Feet.X&&Out.Feet.Y==R.Feet.Y&&R.Lift.Level==Out.Lift.Level);
            assert(!Wake74::Write(Out).empty());
        }
        assert(Wake74::Read(Raw,R,true,false,R.Lift.CinemaOpen,R.Lift.SaltOpen));
        assert(Wake74::Write(R)==Raw);
    }
    void Travel(Wake74::Record& R,int Site,double Dt)
    {
        const auto& Stop=Forward82::Stop(Site);
        Lift72::Route Route;
        assert(Lift72::Plan(Route,R.Lift,R.Feet,Stop.Feet,Stop.Level,R.Car));
        for(int I=0;I<36000&&Route.Active;++I){
            Lift72::Tick(R.Lift,Dt);
            assert(Lift72::Follow(Route,R.Lift,R.Feet,Dt,R.Car)>=0);
            assert(Lift72::Valid(R.Lift,R.Feet,R.Car));
            if(R.Lift.Riding)assert(Forward82::Near(R.Feet,R.Lift.Level,true,false)==-1);
        }
        assert(!Route.Active&&R.Lift.Level==Stop.Level&&!R.Lift.Riding);
        assert(Forward82::Near(R.Feet,Stop.Level,false,false)==Site);
        assert(Forward82::Near(R.Feet,Stop.Level,true,false)==-1);
        assert(Forward82::Near(R.Feet,Stop.Level,false,true)==-1);
        assert(Forward82::Near(R.Feet,0,false,false)==-1);
        assert(Sunday73::Near(R.Feet,Stop.Level,false,false)==-1);
        Checkpoint(R);
    }
    void Walk(int Edition,double Dt)
    {
        auto R=Campaign("11111111");
        auto& S=R.Story;
        R.Lift.CinemaOpen=Edition>=1;R.Lift.SaltOpen=Edition==2;
        GannetService::Berth(R.Car,1);
        R.Feet=Edition==2?Sounding81::Stop(2).Feet:Forward82::SampleStart;
        assert(Towels74::ForwardSample(S)&&S.Sounding.Log=="111111111"&&S.Forward.ActiveAt(0));
        Checkpoint(R);
        int Last=-1;
        while(!S.Forward.Done()){
            const auto& P=S.Forward.Current();
            const int Site=P.Site;
            if(Site!=Last)Travel(R,Site,Dt);
            assert(S.Forward.Choose(P.Gate?Edition+1:1));
            Checkpoint(R);
            Last=Site;
        }
        const auto Complete=S.Forward.Log;
        for(int Site:{2,1,0}){
            Travel(R,Site,Dt);
            assert(S.Forward.Done()&&S.Forward.Log==Complete&&S.Forward.Current().Trace[Site][0]);
        }
    }
}

int main()
{
    Slots();
    const auto Shared=Forward82::Stop(0).Feet;
    assert(Forward82::Near(Shared,1,false,false)==0);
    assert(Forward82::Near(Shared,2,false,false)==-1);
    assert(Forward82::Near(Shared,3,false,false)==2);
    for(const auto* Replies:{"111111111","111111112","111111113","111111114","112111111","112111112","112111113","112111114"}){
        auto R=Migrate(Replies);
        Starts.insert(R.Story.Forward.Id);
        Explore(R,R.Story.Forward);
    }
    assert(Starts.size()==8&&Decisions.size()==4&&Pages.size()==std::size(Forward82::Pages));
    for(int Edition=0;Edition<3;++Edition)for(double Hz:{24.,60.,144.})Walk(Edition,1./Hz);
    std::cout<<Starts.size()<<" openings, "<<Pages.size()<<" pages, "<<Endings
             <<" paths and nine guided playthroughs\n";
}
