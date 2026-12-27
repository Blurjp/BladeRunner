#include <cassert>
#include <cmath>
#include <iostream>
#include <set>
#include <string>
#define TEXT(x) x
using TCHAR=char;
#include "Source/Gannet/Wake74.h"

namespace
{
    using namespace Quiet74;
    using Sunday73::Duty;
    using Sunday73::Pick;
    std::set<Outcome> Endings;
    int Scenes=0,Checks=0;
    void Check(const Duty& D,const Call& C,bool Away)
    {
        ++Checks;
        const auto R=C.Show(D,Away);
        Call Copy;
        assert(R.Name[0]&&R.Words[0]&&R.Count<=3);
        assert(Restore(D,C.Log,Copy)&&Copy.At==C.At&&Copy.Ended==C.Ended&&Copy.Identified==C.Identified);
        assert(!Copy.Choose(D,0)&&!Copy.Choose(D,R.Count+1)&&Copy.Log==C.Log);
        if(C.Done()){
            ++Scenes;
            Endings.insert(C.Ended);
            assert(!C.Open()&&!R.Count&&!Restore(D,C.Log+"1",Copy));
            assert(Copy.Log==C.Log&&C.Trace()[0]);
            if(C.Ended==Outcome::Meeting)assert(C.Identified);
            if(C.Ended==Outcome::Ring){
                assert(C.Asked&&C.CanRing(D)&&C.Pulse(.205)>.98&&C.Pulse(1.475)>.98);
            }else assert(C.Pulse(1.475)==0.);
            if(C.Ended==Outcome::Quieter)assert(!C.Identified&&C.Pulse(.205)==0.);
            return;
        }
        if(C.At==Beat::Answer){
            assert((R.Count==3)==(C.Asked&&(D.Proof==Pick::Tap||D.Kit==Pick::Pair||D.Ruth==Pick::No)));
        }
        for(int K=1;K<=R.Count;K++){
            Copy=C;
            assert(R.Replies[K-1]&&R.Replies[K-1][0]&&Copy.Choose(D,K));
            Check(D,Copy,Away);
        }
    }
    void Revisit()
    {
        Wake74::Record R;
        R.History=Towels74::Preset();
        const int N=int(R.History.size());
        Duty D;
        assert(GannetService::Restore(R.History,N,R.Index)&&Sunday73::Restore(R.History,N,D));
        assert(R.Story.Begin(D));
        R.Feet=Sunday73::Stops[2].Feet;
        R.Lift.Level=3;
        assert(R.Story.Late.Choose(D,1));
        assert(Wake74::Write(R).empty());
        R.Story.Late={};
        while(R.Story.Active())assert(R.Story.Answer(1));
        auto& C=R.Story.Late;
        for(char Key:std::string("11111122")){
            assert(C.Choose(D,Key-'0'));
            const auto Data=Wake74::Write(R);
            Wake74::Record After;
            assert(!Data.empty()&&Wake74::Read(Data,After,true));
            assert(After.Story.Late.Log==C.Log&&After.Story.Late.At==C.At&&After.Story.Path==R.Story.Path);
            assert(After.Feet.X==R.Feet.X&&After.Lift.Level==3&&After.Story.Late.Ended==C.Ended);
        }
        assert(C.Ended==Outcome::Meeting);
    }
}
int main()
{
    Duty D;
    Call C;
    assert(!C.Choose(D,1)&&!Restore(D,"1",C));
    D.Active=D.Filed=true;
    for(auto Action:{Pick::Cover,Pick::Private,Pick::Share,Pick::Back,Pick::Slot,Pick::Loan})
        for(auto Proof:{Pick::Tap,Pick::Copy,Pick::Speak})
            for(auto Kit:{Pick::Paper,Pick::Pair,Pick::Offer})
                for(auto Reply:{Pick::Yes,Pick::No}){
                    D.Decision=Action;D.Proof=Proof;D.Kit=Kit;D.Ruth=Reply;
                    Check(D,{},true);Check(D,{},false);
                }
    assert(Endings.size()==5);
    Revisit();
    std::cout<<"Quiet Hours: "<<Checks<<" state restores and "<<Scenes
             <<" combinations, five outcomes, mid-call and final S3 checkpoints verified.\n";
}
