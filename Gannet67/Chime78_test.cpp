// From Gannet67: g++ -std=c++17 -O2 Chime78_test.cpp -o chime78
// Includes the real ticket and film graphs and the native street planner.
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

    std::set<int> Pages,Decisions;
    std::size_t Paths=0;
    std::string Trip;
    void Explore(const Echo77::Run& E,Chime78::Run C)
    {
        assert(C.Ready()&&C.Log.size()<=12&&C.Id<int(std::size(Chime78::Pages)));
        Pages.insert(C.Id);
        const auto& P=C.Current();
        assert(P.Count>=0&&P.Count<=4&&(P.Site==0||P.Site==1));
        assert(P.Text&&P.Text[0]);
        for(const auto* T:P.Trace)assert(T&&T[0]);
        Chime78::Run Copy;
        assert(Chime78::Restore(E,C.Log,Copy)&&Copy.Id==C.Id);
        assert(!Copy.Choose(0)&&!Copy.Choose(P.Count+1));
        if(C.Done()){
            assert(P.Decision>=1&&P.Decision<=4);
            Decisions.insert(P.Decision);
            ++Paths;
            if(P.Site==1&&Trip.empty())Trip=C.Log;
            assert(!Chime78::Restore(E,C.Log+"1",Copy)&&Copy.Id==C.Id);
            return;
        }
        if(P.Bell)assert(P.Count==3);
        assert(C.ActiveAt(P.Site)&&!C.ActiveAt(1-P.Site));
        for(int I=1;I<=P.Count;++I){
            Copy=C;
            assert(Copy.Choose(I));
            Explore(E,Copy);
        }
    }

    Wake74::Record Migrate(const std::string& EchoLog,bool Indoor)
    {
        auto R=Campaign("11111111");
        R.Lift.CinemaOpen=Indoor;
        GannetService::Berth(R.Car,2);
        auto& S=R.Story;
        while(!S.Film.Done())assert(S.Film.Choose(1));
        assert(Echo77::Restore(S.Film,EchoLog,S.Echo)&&S.Echo.Done());
        assert(!S.Chime.Ready());
        const auto Visit=Echo77::Stop(S.Echo.Current().Site,Indoor);
        R.Feet=Visit.Feet;
        assert(Lift72::Restore(R.Lift,Visit.Level,R.Feet,R.Car));
        const auto Old=Wake74::Write(R);
        assert(!Old.empty()&&Wake74::Read(Old,R,true,false,Indoor));
        assert(S.Chime.Ready()&&S.Chime.Log.empty()&&Wake74::Write(R)==Old);
        // Reject syntactically valid saves with damaged or premature
        // response tails, preserving the caller's last known-good state.
        const auto Body=Old.substr(0,Old.size()-8);
        const auto End=Body.find('/',Body.find('/',5)+1);
        for(auto Bad:{".",".0",".9",".1.1","..1",".1111111111111"}){
            auto Broken=Body;
            Broken.insert(End,Bad);
            assert(!Wake74::Read(Broken+Wake74::Footer(Broken),R,true,false,Indoor));
            assert(Wake74::Write(R)==Old);
        }
        auto Early=Body;
        Early.replace(End-1,1,".1");
        assert(!Wake74::Read(Early+Wake74::Footer(Early),R,true,false,Indoor));
        assert(Wake74::Write(R)==Old);
        return R;
    }

    void Walk(bool Indoor,double Dt)
    {
        auto R=Migrate("11111",Indoor);
        auto& C=R.Story.Chime;
        std::set<int> Sites;
        for(char K:Trip){
            const int Site=C.Current().Site;
            const auto Stop=Chime78::Stop(Site,Indoor);
            auto Here=[&](){return Chime78::Near(R.Feet,R.Lift.Level,R.Lift.Riding!=0,false,Indoor);};
            if(Here()!=Site){
                Lift72::Route Route;
                assert(Lift72::Plan(Route,R.Lift,R.Feet,Stop.Feet,Stop.Level,R.Car));
                for(int I=0;I<32000&&Route.Active;++I){
                    Lift72::Tick(R.Lift,Dt);
                    assert(Lift72::Follow(Route,R.Lift,R.Feet,Dt,R.Car)>=0);
                    assert(Lift72::Valid(R.Lift,R.Feet,R.Car));
                }
                assert(!Route.Active&&Here()==Site);
            }
            Sites.insert(Site);
            assert(!R.Lift.Riding&&R.Lift.Level==Stop.Level);
            assert(Chime78::Near(R.Feet,Stop.Level,true,false,Indoor)==-1);
            assert(Chime78::Near(R.Feet,Stop.Level,false,true,Indoor)==-1);
            if(Site){
                assert(Echo77::Near(R.Feet,0,false,false,Indoor)==1);
                assert(House76::Near(R.Feet,0,false,false,Indoor)==0);
            }else assert(Sunday73::Near(R.Feet,2,false,false)==0);
            assert(C.Choose(K-'0'));
            const auto Raw=Wake74::Write(R);
            Wake74::Record Out;
            assert(!Raw.empty()&&Wake74::Read(Raw,Out,true,false,Indoor));
            assert(Out.Story.Chime.Id==C.Id&&Out.Story.Chime.Log==C.Log&&Wake74::Write(Out)==Raw);
            assert(Wake74::Read(Raw,Out,true,false,!Indoor));
            assert(Out.Story.Chime.Id==C.Id&&Out.Story.Echo.Log==R.Story.Echo.Log);
            assert(!Wake74::Write(Out).empty());
        }
        assert(C.Done()&&Sites.size()==2);
    }
}

int main()
{
    for(int S:{1,2,3}){
        const double Start=Chime78::ReturnAt(S);
        assert(Chime78::Lamp(S,Start+.02,true)==1);
        assert(Chime78::Lamp(S,Start+.25,true)==2);
        assert(Chime78::Lamp(S,Start+1.13,true)==3);
        assert(Chime78::Lamp(S,Start+1.13,false)==0);
    }
    assert(Chime78::Lamp(3,.1,true)==0);
    Chime78::Run Locked;
    assert(Chime78::Restore({},"",Locked)&&!Locked.Ready());
    assert(!Chime78::Restore({},"1",Locked));
    for(auto* Log:{"11111","1111211","1111212","1111221","1111222","1112212","1112222"}){
        const auto R=Migrate(Log,true);
        Explore(R.Story.Echo,R.Story.Chime);
        assert(!Trip.empty());
    }
    assert(Decisions.size()==4&&Pages.size()==std::size(Chime78::Pages));
    for(double Hz:{12.5,24.,60.,144.}){
        for(int Sequence:{1,2}){
            std::set<int> Pulses;
            for(int I=0;I<2*Hz;++I)Pulses.insert(Chime78::Strike(Sequence,I/Hz));
            assert(Pulses.size()==(Sequence==1?4u:2u));
        }
        if(Hz>=24.)for(bool Indoor:{false,true})Walk(Indoor,1./Hz);
    }
    std::cout<<Pages.size()<<" pages, "<<Paths<<" reply paths and six guided trips\n";
}
