// Standalone story and movement check. Compile from Gannet67.
// g++ -std=c++17 -O2 Stage76_test.cpp -o stage76 && ./stage76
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
    std::set<int> Pages;
    std::set<std::pair<int,int>> Outcomes;
    int Prefixes=0,Endings=0;
    void CheckPath(const Register75::Run& Before,House76::Run Film)
    {
        ++Prefixes;
        assert(Film.Id>=0&&Film.Id<int(std::size(House76::Pages)));
        Pages.insert(Film.Id);
        const auto& Page=Film.Current();
        assert(Page.Prior==Before.Current().Decision&&Page.Site>=0&&Page.Site<4);
        assert(Page.Count>=0&&Page.Count<=3&&Page.Actor[0]&&Page.Text[0]);
        for(const auto* Trace:Page.Trace)assert(Trace[0]);
        House76::Run Copy;
        assert(House76::Restore(Before,Film.Log,0,Copy)&&Copy.Id==Film.Id);
        assert(!Copy.Choose(0)&&!Copy.Choose(Page.Count+1));
        if(Film.Done()){
            assert(Page.Decision>=1&&Page.Decision<=3);
            assert(Film.Log.size()==8||Film.Log.size()==10);
            Outcomes.emplace(Page.Prior,Page.Decision);
            ++Endings;
            assert(!House76::Restore(Before,Film.Log+"1",0,Copy)&&Copy.Id==Film.Id);
            return;
        }
        if(Film.Editing()){
            assert(Page.Site==1&&Page.Count==3);
            assert(!Copy.Turn(-1)&&!Copy.Turn(3)&&!Copy.Choose(2));
        }else assert(!Copy.Turn(1));
        for(int K=1;K<=Page.Count;++K){
            Copy=Film;
            if(Copy.Editing()){
                assert(Copy.Turn(K-1)&&Copy.Preview()==K);
                House76::Run Reload;
                assert(House76::Restore(Before,Copy.Log,K-1,Reload)&&Reload.Wheel==K-1);
            }
            assert(Copy.Choose(K)&&Copy.Wheel==0);
            CheckPath(Before,Copy);
        }
    }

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

    void RoundTrip(Wake74::Record& R)
    {
        const auto Save=Wake74::Write(R);
        Wake74::Record Loaded;
        assert(!Save.empty()&&Wake74::Read(Save,Loaded,true));
        assert(Loaded.Story.Film.Id==R.Story.Film.Id&&Loaded.Story.Film.Log==R.Story.Film.Log);
        assert(Loaded.Story.Film.Wheel==R.Story.Film.Wheel);
        assert(Loaded.Feet.X==R.Feet.X&&Loaded.Feet.Y==R.Feet.Y);
        assert(Wake74::Write(Loaded)==Save);
        R=Loaded;
    }

    void Walk(int Wheel,double Dt)
    {
        auto R=Campaign("11111111");
        GannetService::Berth(R.Car,2);
        auto& F=R.Story.Film;
        std::set<int> Visited;
        while(!F.Done()){
            const int Site=F.Current().Site;
            const auto Stop=House76::Stop(Site);
            Visited.insert(Site);
            if(Site<3)assert(Stop.Feet.Y==-2270);
            if(House76::Near(R.Feet,0,false,false)!=Site){
                Lift72::Route Guide;
                assert(Lift72::Plan(Guide,R.Lift,R.Feet,Stop.Feet,Stop.Level,R.Car));
                for(int I=0;I<32000&&Guide.Active;++I){
                    Lift72::Tick(R.Lift,Dt);
                    assert(Lift72::Follow(Guide,R.Lift,R.Feet,Dt,R.Car)>=0);
                    assert(Lift72::Valid(R.Lift,R.Feet,R.Car));
                }
                assert(!Guide.Active&&House76::Near(R.Feet,0,false,false)==Site);
            }
            assert(House76::Near(R.Feet,1,false,false)==-1);
            assert(House76::Near(R.Feet,0,true,false)==-1);
            assert(House76::Near(R.Feet,0,false,true)==-1);
            if(F.Editing()){
                assert(F.Turn(Wheel));
                RoundTrip(R);
                assert(F.Wheel==Wheel);
            }
            assert(F.Choose(F.Editing()?Wheel+1:1));
            RoundTrip(R);
        }
        assert(F.Current().Decision==Wheel+1&&Visited.size()==4);
        const auto Raw=Wake74::Write(R);
        auto Body=Raw.substr(0,Raw.size()-8);
        const auto At=Body.find(".11111111.");
        assert(At!=std::string::npos);
        Body[At+10]='3';
        const auto Log=F.Log;
        assert(!Wake74::Read(Body+Wake74::Footer(Body),R,true)&&F.Log==Log);
    }
}

int main()
{
    for(auto* Choices:{"11111111","11111112","11111113","11111214"}){
        const auto R=Campaign(Choices);
        CheckPath(R.Story.Register,R.Story.Film);
    }
    assert(Pages.size()==std::size(House76::Pages)&&Outcomes.size()==12&&Endings==352);
    for(int X:{-10100,-9700,-9300}){
        assert(!GannetService::Walkable(X,-2400));
        assert(GannetService::Walkable(X,-2270));
    }
    for(int X:{-9900,-9500})assert(GannetService::Walkable(X,-2400));
    for(int Wheel=0;Wheel<3;++Wheel)
        for(double Hz:{24.,60.,144.})Walk(Wheel,1./Hz);
    std::cout<<Prefixes<<" prefixes, "<<Endings<<" endings, nine guided playthroughs\n";
}
