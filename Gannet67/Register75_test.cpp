#include <cassert>
#include <cmath>
#include <iostream>
#include <set>
#define TEXT(x) x
using TCHAR=char;
#include "Source/Gannet/Wake74.h"

namespace
{
    int Ends=0,Checks=0;
    std::set<int> Seen;
    void Tree(Quiet74::Call C,Register75::Run R)
    {
        ++Checks;
        const auto& Page=R.Current();
        assert(Page.Site>=0&&Page.Site<=2&&Page.Count>=0&&Page.Count<=4);
        assert(Page.Text[0]&&Page.Label[0]&&Page.Actor[0]);
        for(auto* Memo:Page.Trace)assert(Memo[0]);
        Register75::Run Copy;
        assert(Register75::Restore(C,R.Log,Copy)&&Copy.Id==R.Id);
        assert(!Copy.Choose(0)&&!Copy.Choose(Page.Count+1)&&Copy.Log==R.Log);
        if(R.Done()){
            Seen.insert(Page.Decision);
            ++Ends;
            assert(Page.Weight&&Page.Card&&Page.Decision&&R.Log.size()==8);
            assert(!Register75::Restore(C,R.Log+"1",Copy)&&Copy.Id==R.Id);
            if(Page.Decision==2||Page.Decision==4)assert(Page.Weight==1||Page.Card==2);
            if(Page.Decision==4)assert(C.Ended!=Quiet74::Outcome::Letter&&C.Ended!=Quiet74::Outcome::Quieter);
            return;
        }
        for(int K=1;K<=Page.Count;K++){
            Copy=R;
            assert(Page.Choices[K-1].Text[0]&&Copy.Choose(K));
            Tree(C,Copy);
        }
    }
    void Checkpoint()
    {
        Wake74::Record R,Out;
        R.History=Towels74::Preset();
        const int N=int(R.History.size());
        Sunday73::Duty D;
        assert(GannetService::Restore(R.History,N,R.Index)&&Sunday73::Restore(R.History,N,D));
        assert(R.Story.Begin(D));
        while(R.Story.Active())assert(R.Story.Answer(1));
        R.Feet=Register75::Places[0].Feet;
        assert(Quiet74::Restore(D,"11111122",R.Story.Late));
        const auto Legacy=Wake74::Write(R);
        assert(Wake74::Read(Legacy,Out,true)&&Out.Story.Register.Ready());
        R=Out;
        assert(Wake74::Write(R)==Legacy);
        for(const auto K:std::string("11121214")){
            auto& W=R.Story.Register;
            R.Feet=Register75::Places[W.Current().Site].Feet;
            assert(W.Choose(K-'0'));
            const auto Raw=Wake74::Write(R);
            assert(!Raw.empty()&&Wake74::Read(Raw,Out,true));
            assert(Out.Story.Register.Id==W.Id&&Out.Story.Register.Log==W.Log);
            assert(Out.Feet.X==R.Feet.X&&Out.Feet.Y==R.Feet.Y);
            auto Invalid=Raw.substr(0,Raw.size()-8);
            Invalid.insert(Invalid.find(".11111122.")+10,"0");
            assert(!Wake74::Read(Invalid+Wake74::Footer(Invalid),Out,true));
            assert(Out.Story.Register.Log==W.Log);
            R=Out;
        }
        assert(R.Story.Register.Current().Decision==4);
        R.Story.Late={};
        assert(Wake74::Write(R).empty());
    }
    void Streets(int Bay,double Dt)
    {
        Drive69::State Car;
        GannetService::Berth(Car,Bay);
        Lift72::State L;
        Sunday73::Point P=Sunday73::Stops[2].Feet;
        assert(Lift72::Restore(L,3,P,Car));
        for(int Site:{0,1,2,0,2,1,0,3}){
            const auto Place=Site==3?Sunday73::Stops[0]:Register75::Places[Site];
            Lift72::Route Plan;
            assert(Lift72::Plan(Plan,L,P,Place.Feet,Place.Level,Car));
            for(int I=0;I<32000&&Plan.Active;++I){
                const auto Before=P;
                Lift72::Tick(L,Dt);
                const int Event=Lift72::Follow(Plan,L,P,Dt,Car);
                assert(Event>=0&&Lift72::Valid(L,P,Car));
                assert(std::hypot(Before.X-P.X,Before.Y-P.Y)<=Lift72::Speed*Dt+1e-6);
            }
            assert(!Plan.Active&&L.Level==Place.Level&&P.X==Place.Feet.X&&P.Y==Place.Feet.Y);
            assert(Register75::Near(P,L.Level,false,false)==(Site==3?-1:Site));
            assert(Register75::Near(P,L.Level,false,true)==-1);
        }
    }
}
int main()
{
    for(int I=1;I<=5;I++){
        Quiet74::Call C;
        C.At=Quiet74::Beat::End;C.Ended=Quiet74::Outcome(I);
        Register75::Run R;
        assert(Register75::Restore(C,"",R)&&R.Ready());
        Tree(C,R);
    }
    assert(Ends==238&&Seen.size()==4);
    assert(!GannetService::Walkable(-8700,12)&&!GannetService::Walkable(-8700,459));
    assert(!GannetService::Walkable(-8300,575)&&!GannetService::Walkable(-8300,656));
    for(int Bay=0;Bay<3;Bay++)for(double Hz:{24.,60.,144.})Streets(Bay,1./Hz);
    Checkpoint();
    std::cout<<Checks<<" West Pier replay prefixes, "<<Ends<<" resolutions, 72 routes and 8 checkpoints OK\n";
}
