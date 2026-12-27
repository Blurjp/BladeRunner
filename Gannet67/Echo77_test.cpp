// From Gannet67, compile with g++ -std=c++17 -O2 Echo77_test.cpp -o echo77
// Exercises real records, the guided route, both geometry editions and the
// shared piano/booth without engine or editor dependencies.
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

    std::set<int> Decisions;
    std::size_t Films=0,Ends=0;
    void Explore(const House76::Run& Before,Echo77::Run Run)
    {
        assert(Run.Ready()&&Run.Log.size()<=7);
        const auto& P=Run.Current();
        assert(P.Site>=0&&P.Site<2&&P.Count>=0&&P.Count<=4);
        for(const auto* Trace:P.Trace)assert(Trace&&Trace[0]);
        Echo77::Run Copy;
        assert(Echo77::Restore(Before,Run.Log,Copy)&&Copy.Id==Run.Id);
        assert(!Copy.Choose(0)&&!Copy.Choose(P.Count+1));
        if(Run.Done()){
            assert(P.Decision>=1&&P.Decision<=4);
            Decisions.insert(P.Decision);
            ++Ends;
            assert(!Echo77::Restore(Before,Run.Log+"1",Copy)&&Copy.Id==Run.Id);
            return;
        }
        assert(Run.ActiveAt(P.Site)&&!Run.ActiveAt(1-P.Site));
        for(int I=1;I<=P.Count;++I){
            Copy=Run;
            assert(Copy.Choose(I));
            Explore(Before,Copy);
        }
    }
    void FilmPaths(House76::Run F)
    {
        Echo77::Run E;
        assert(Echo77::Restore(F,"",E));
        if(F.Done()){
            ++Films;
            Explore(F,E);
            return;
        }
        assert(!E.Ready()&&!Echo77::Restore(F,"1",E));
        for(int K=1;K<=F.Current().Count;++K){
            auto Next=F;
            if(F.Editing())assert(Next.Turn(K-1));
            assert(Next.Choose(K));
            FilmPaths(Next);
        }
    }

    void Checkpoint(Wake74::Record& R,bool Indoor)
    {
        Wake74::Record Other;
        const auto Raw=Wake74::Write(R);
        assert(!Raw.empty()&&Wake74::Read(Raw,Other,true,false,Indoor));
        assert(Other.Story.Echo.Log==R.Story.Echo.Log&&Other.Story.Echo.Id==R.Story.Echo.Id);
        assert(Wake74::Write(Other)==Raw);
        assert(Wake74::Read(Raw,Other,true,false,!Indoor));
        assert(Other.Story.Echo.Id==R.Story.Echo.Id);
        assert(Other.Story.Film.Log==R.Story.Film.Log&&!Wake74::Write(Other).empty());
    }
    bool ReachesBooth(Echo77::Run E)
    {
        if(E.ActiveAt(1))return true;
        for(int Key=1;Key<=E.Current().Count;++Key){
            auto Next=E;
            if(Next.Choose(Key)&&ReachesBooth(Next))return true;
        }
        return false;
    }
    void Walk(bool Indoor,double Dt)
    {
        auto R=Campaign("11111111");
        R.Lift.CinemaOpen=Indoor;
        GannetService::Berth(R.Car,2);
        R.Feet=House76::Stop(0,Indoor).Feet;
        auto& F=R.Story.Film;
        while(!F.Done())assert(F.Choose(1));
        // A previous release saved this case without an Echo suffix.
        const auto Raw=Wake74::Write(R);
        assert(!Raw.empty()&&Wake74::Read(Raw,R,true,false,Indoor));
        auto& E=R.Story.Echo;
        assert(E.Ready()&&E.Log.empty()&&Wake74::Write(R)==Raw);
        auto Body=Raw.substr(0,Raw.size()-8);
        const auto End=Body.find('/',5);
        const auto Tail=Body.find('/',End+1);
        for(auto Bad:{".",".0",".9",".1.1","..1"}){
            auto Damaged=Body;
            Damaged.insert(Tail,Bad);
            assert(!Wake74::Read(Damaged+Wake74::Footer(Damaged),R,true,false,Indoor));
            assert(Wake74::Write(R)==Raw);
        }
        std::set<int> Visited;
        while(!E.Done()){
            const int Site=E.Current().Site;
            const auto Stop=Echo77::Stop(Site,Indoor);
            auto Near=[&](){return Echo77::Near(R.Feet,R.Lift.Level,R.Lift.Riding!=0,false,Indoor);};
            if(Near()!=Site){
                Lift72::Route Route;
                assert(Lift72::Plan(Route,R.Lift,R.Feet,Stop.Feet,Stop.Level,R.Car));
                for(int I=0;I<32000&&Route.Active;++I){
                    Lift72::Tick(R.Lift,Dt);
                    assert(Lift72::Follow(Route,R.Lift,R.Feet,Dt,R.Car)>=0);
                    assert(Lift72::Valid(R.Lift,R.Feet,R.Car));
                }
                assert(!Route.Active&&Near()==Site);
            }
            assert(!R.Lift.Riding&&R.Lift.Level==Stop.Level);
            assert(Echo77::Near(R.Feet,Stop.Level,true,false,Indoor)==-1);
            assert(Echo77::Near(R.Feet,Stop.Level,false,true,Indoor)==-1);
            if(Site)assert(House76::Near(R.Feet,0,false,false,Indoor)==0);
            else assert(Sunday73::Near(R.Feet,3,false,false)==2);
            Visited.insert(Site);
            int Reply=1;
            if(!Visited.count(1)){
                for(;Reply<=E.Current().Count;++Reply){
                    auto Next=E;
                    if(Next.Choose(Reply)&&ReachesBooth(Next))break;
                }
            }
            assert(E.Choose(Reply));
            Checkpoint(R,Indoor);
        }
        assert(Visited.size()==2);
    }
}

int main()
{
    for(auto* Replies:{"11111111","11111112","11111113","11111214"})
        FilmPaths(Campaign(Replies).Story.Film);
    assert(Films==352&&Ends==28160&&Decisions.size()==4);
    for(bool Indoor:{false,true})for(double Hz:{24.,60.,144.})Walk(Indoor,1./Hz);
    std::cout<<Films<<" screenings, "<<Ends<<" ticket paths, six guided routes\n";
}
