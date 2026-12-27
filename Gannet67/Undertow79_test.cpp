// From Gannet67: g++ -std=c++17 -O2 Undertow79_test.cpp -o undertow79
// Real checkpoint replay, full and partial street installations, timed
// lift/door walks and direct movement with the same native visitor radius.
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

    std::set<int> Pages,Decisions,Starts;
    std::size_t Endings=0;
    bool Preview=false;
    void Explore(const Chime78::Run& Before,Undertow79::Run Story)
    {
        assert(Story.Ready()&&Story.Id<int(std::size(Undertow79::Pages)));
        assert(Story.Log.size()<=14);
        Pages.insert(Story.Id);
        const auto& P=Story.Current();
        assert(P.Count>=0&&P.Count<=4&&(P.Site==0||P.Site==1));
        assert(P.View>=0&&P.View<3&&P.Text&&P.Text[0]);
        for(const auto* T:P.Trace)assert(T&&T[0]);
        Undertow79::Run Copy;
        assert(Undertow79::Restore(Before,Story.Log,Copy)&&Copy.Id==Story.Id);
        assert(!Copy.Choose(0)&&!Copy.Choose(P.Count+1));
        if(Story.Done()){
            assert(P.Decision>=1&&P.Decision<=4);
            Decisions.insert(P.Decision);
            ++Endings;
            assert(!Undertow79::Restore(Before,Story.Log+"1",Copy)&&Copy.Id==Story.Id);
            return;
        }
        if(P.Crank){
            Preview=true;
            assert(P.Site==0&&P.Count>=3);
            int View=P.View;
            std::set<int> Displays;
            for(int I=0;I<3;++I){
                Displays.insert(View);
                assert(Undertow79::Window(View)[0]);
                auto Trial=Story;
                assert(Trial.Choose(View+1)&&Trial.Id==P.Choices[View].Next);
                const int Next=Undertow79::Turn(View,1);
                assert(Undertow79::Turn(Next,-1)==View);
                View=Next;
            }
            assert(Displays.size()==3&&View==P.View&&Copy.Log==Story.Log);
        }
        for(int I=1;I<=P.Count;++I){
            Copy=Story;
            assert(Copy.Choose(I));
            Explore(Before,Copy);
        }
    }

    Wake74::Record Migrate(const std::string& ChimeLog,bool Cinema,bool Salt)
    {
        auto R=Campaign("11111111");
        R.Lift.CinemaOpen=Cinema;
        GannetService::Berth(R.Car,2);
        auto& S=R.Story;
        while(!S.Film.Done())assert(S.Film.Choose(1));
        assert(Echo77::Restore(S.Film,"11111",S.Echo)&&S.Echo.Done());
        assert(Chime78::Restore(S.Echo,ChimeLog,S.Chime)&&S.Chime.Done());
        assert(!S.Undertow.Ready());
        const auto Visit=Chime78::Stop(S.Chime.Current().Site,Cinema);
        R.Feet=Visit.Feet;
        assert(Lift72::Restore(R.Lift,Visit.Level,R.Feet,R.Car));
        const auto Old=Wake74::Write(R);
        assert(Old.substr(0,5)==(Cinema?"EL77/":"EL74/"));
        assert(Wake74::Read(Old,R,true,false,Cinema,Salt));
        assert(S.Undertow.Ready()&&S.Undertow.Log.empty()&&S.Chime.Log==ChimeLog);
        assert(R.Lift.SaltOpen==Salt&&R.Lift.CinemaOpen==Cinema);
        const auto New=Wake74::Write(R);
        assert(!New.empty()&&New.substr(5,New.size()-13)==Old.substr(5,Old.size()-13));
        if(!Salt)assert(New==Old);
        const auto Body=Old.substr(0,Old.size()-8);
        const auto End=Body.find('/',Body.find('/',5)+1);
        for(auto Bad:{".",".0",".9",".1.1","..1",".111111111111111"}){
            auto Broken=Body;
            Broken.insert(End,Bad);
            assert(!Wake74::Read(Broken+Wake74::Footer(Broken),R,true,false,Cinema,Salt));
            assert(Wake74::Write(R)==New);
        }
        auto Early=Body;
        Early.replace(End-1,1,".1");
        assert(!Wake74::Read(Early+Wake74::Footer(Early),R,true,false,Cinema,Salt));
        assert(Wake74::Write(R)==New);
        return R;
    }

    void Travel(Wake74::Record& R,int Site,double Dt)
    {
        const bool Salt=R.Lift.SaltOpen;
        const auto Stop=Undertow79::Stop(Site,Salt);
        Lift72::Route Route;
        assert(Lift72::Plan(Route,R.Lift,R.Feet,Stop.Feet,0,R.Car));
        for(int I=0;I<36000&&Route.Active;++I){
            Lift72::Tick(R.Lift,Dt);
            assert(Lift72::Follow(Route,R.Lift,R.Feet,Dt,R.Car)>=0);
            assert(Lift72::Valid(R.Lift,R.Feet,R.Car)&&R.Lift.SaltOpen==Salt);
        }
        assert(!Route.Active&&!R.Lift.Level&&!R.Lift.Riding);
        assert(Undertow79::Near(R.Feet,0,false,false,Salt)==Site);
        assert(Undertow79::Near(R.Feet,1,false,false,Salt)==-1);
        assert(Undertow79::Near(R.Feet,0,true,false,Salt)==-1);
        assert(Undertow79::Near(R.Feet,0,false,true,Salt)==-1);
        assert(Undertow79::Near(R.Feet,0,false,false,!Salt)==-1);
    }
    void Reload(Wake74::Record& R,int Site)
    {
        const auto Raw=Wake74::Write(R);
        assert(!Raw.empty());
        if(R.Lift.SaltOpen)assert(Raw.substr(0,5)=="EL79/");
        for(int Edition=0;Edition<3;++Edition){
            const bool Cinema=Edition>=1,Salt=Edition==2;
            Wake74::Record Out;
            assert(Wake74::Read(Raw,Out,true,false,Cinema,Salt));
            assert(Out.Story.Undertow.Id==R.Story.Undertow.Id&&
                   Out.Story.Undertow.Log==R.Story.Undertow.Log&&Out.Story.Chime.Log==R.Story.Chime.Log);
            assert(Out.Lift.SaltOpen==Salt&&Out.Lift.CinemaOpen==Cinema);
            assert(Lift72::Valid(Out.Lift,Out.Feet,Out.Car));
            if(R.Lift.SaltOpen&&!Salt)assert(Undertow79::Near(Out.Feet,0,false,false,false)==Site);
            const auto Rewritten=Wake74::Write(Out);
            assert(!Rewritten.empty());
            if(Cinema==R.Lift.CinemaOpen&&Salt==R.Lift.SaltOpen)assert(Rewritten==Raw);
        }
    }
    void Walk(int Edition,const char* Log,double Dt)
    {
        auto R=Migrate(Log,Edition>=1,Edition==2);
        auto& U=R.Story.Undertow;
        int Last=-1;
        while(!U.Done()){
            const int Site=U.Current().Site;
            if(Site!=Last)Travel(R,Site,Dt);
            Reload(R,Site);
            assert(U.Choose(1));
            Last=Site;
        }
        Reload(R,Last);
        Travel(R,1-Last,Dt);
        Travel(R,Last,Dt);
    }

    void Geometry()
    {
        using namespace GannetService;
        Drive69::State D;
        Berth(D,2);
        const auto Free=[&](double X,double Depth){return Walkable(-6900.+X,-2500.-Depth,D,true,true);};
        assert(!Walkable(-6900,-2500,D,true,false)&&Free(0,0));
        assert(Free(128,0)&&!Free(128.1,0)&&Free(-128,0)&&!Free(-128.1,0));
        assert(Free(650,210)&&!Free(650.1,210)&&Free(0,653)&&!Free(0,653.1));
        for(double Sign:{-1.,1.}){
            assert(Free(Sign*400.,518)&&!Free(Sign*400.,518.1));
            assert(Free(Sign*208.,560)&&!Free(Sign*208.1,560));
            assert(Free(Sign*592.,560)&&!Free(Sign*591.9,560));
            assert(!Segment68({-6900.+400.*Sign,-2330},{-6900.+400.*Sign,-2955},D,true,true));
            assert(!Segment68({-6900.+207.9*Sign,-3018.11},{-6900.+208.1*Sign,-3017.91},D,true,true));
        }
        assert(Segment68({-6900,-2330},{-6900,-3140},D,true,true));
        assert(Segment68({-7300,-2955},{-6500,-2955},D,true,true));
    }
}

int main()
{
    Geometry();
    for(int Edition=0;Edition<3;++Edition){
        auto R=Campaign("11111111");
        R.Lift.CinemaOpen=Edition>0;
        R.Lift.SaltOpen=Edition==2;
        GannetService::Berth(R.Car,2);
        R.Feet={-6900.,-2330.};
        assert(Lift72::Restore(R.Lift,0,R.Feet,R.Car));
        assert(Towels74::SaltSample(R.Story));
        assert(R.Story.Undertow.Ready()&&R.Story.Undertow.Log.empty());
        const auto Stamp=Wake74::Write(R);
        assert(!Stamp.empty()&&!Towels74::SaltSample(R.Story)&&Wake74::Write(R)==Stamp);
        Wake74::Record Back;
        assert(Wake74::Read(Stamp,Back,true,false,Edition>0,Edition==2));
        assert(Back.Story.Undertow.Id==R.Story.Undertow.Id);
        Travel(Back,Back.Story.Undertow.Current().Site,1./60.);
    }
    Undertow79::Run Locked;
    assert(Undertow79::Restore({},"",Locked)&&!Locked.Ready());
    assert(!Undertow79::Restore({},"1",Locked));
    for(auto* Log:{"1111","1112111","1112112","1112113","1112121","1112122","1112123",
                   "1112211","1112212","1112213","1112221","1112222","1112223"}){
        const auto R=Migrate(Log,true,true);
        Starts.insert(R.Story.Undertow.Id);
        Explore(R.Story.Chime,R.Story.Undertow);
    }
    assert(Preview&&Decisions.size()==4&&Pages.size()==std::size(Undertow79::Pages));
    for(int Edition=0;Edition<3;++Edition)for(double Hz:{24.,60.,144.}){
        Walk(Edition,"1111",1./Hz);
        Walk(Edition,"1112111",1./Hz);
    }
    std::cout<<Starts.size()<<" openings, "<<Pages.size()<<" pages, "<<Endings
             <<" replies at the end of a path, 18 guided trips\n";
}
