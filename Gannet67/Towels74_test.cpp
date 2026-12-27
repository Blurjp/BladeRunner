#include <cassert>
#include <iostream>
#include <set>
#include <string>
#define TEXT(x) x
using TCHAR=char;
#include "Source/Gannet/Wake74.h"

namespace
{
    using namespace Towels74;
    std::set<int> Base,Openings,Read;
    std::set<std::string> Favors,Notes;
    int Sundays=0,Filed=0,Permitted=0,Hidden=0;
    bool SawLane=false,SawConditional=false;
    void Walk(Run S,const Sunday73::Duty& Duty,bool Promise=false)
    {
        Run Check;
        assert(Replay(Duty,S.Path,S.Tick,Check));
        assert(Check.Id==S.Id&&Check.Path==S.Path&&Check.Stamp==S.Stamp);
        assert(!S.Answer(0)&&!S.Answer(5));
        Read.insert(S.Id);
        if(S.Closed()){
            Filed++;
            Favors.insert(S.Current().Favour);Notes.insert(S.Note(1));
            assert(!S.Answer(1));
            assert(std::string(S.Note(0)).size()>12&&std::string(S.Note(1)).size()>12);
            assert(!Replay(Duty,S.Path+"1",S.Tick,Check));
            if(S.Leaving()){
                SawLane=true;
                assert(Duty.Decision!=Sunday73::Pick::Private&&Duty.Decision!=Sunday73::Pick::Slot);
            }
            return;
        }
        const auto& L=S.Current();
        assert(L.Count>0&&L.Count<=4&&L.Words[0]);
        assert(Pier74::Stop(L.At).Level>=0);
        for(int K=1;K<=L.Count;++K){
            const std::string Key=L.Options[K-1].Id;
            Run Copy=S;
            if(Promise)assert(Key!="turn");
            if(Key=="wire"){
                SawConditional=true;
                assert(Duty.Kit==Sunday73::Pick::Pair||Duty.Decision==Sunday73::Pick::Loan||
                       (Duty.Proof==Sunday73::Pick::Tap&&Duty.Ruth==Sunday73::Pick::Yes));
            }
            if(Copy.OnStrip()){
                assert(!Promise&&!Copy.Slide(-1)&&!Copy.Slide(5));
                for(int Tick=0;Tick<5;Tick++){
                    Run Trial=Copy;
                    assert(Trial.Slide(Tick)&&Trial.Allows(3)==(Tick==3));
                    assert(Replay(Duty,Trial.Path,Tick,Check)&&Check.Tick==Tick);
                    if(Tick!=3){
                        assert(!Trial.Answer(3));
                        assert(!Replay(Duty,Trial.Path+char('a'+Tick)+"3",Tick,Check));
                        Hidden++;
                    }
                    assert(Trial.Answer(1)&&Trial.Stamp==1);
                }
                assert(!Replay(Duty,Copy.Path+"3",3,Check));
                assert(Copy.Slide(3));
                Permitted++;
            }
            assert(Copy.Answer(K)&&Copy.Id==L.Options[K-1].To);
            Walk(Copy,Duty,Promise||Key=="sealed");
        }
    }
    void Before(int Id,const std::string& History,bool AtSunday=false)
    {
        const auto& L=GannetService::Lines[Id];
        if(!AtSunday&&!Base.insert(Id).second)return;
        if(L.Trip>=36)AtSunday=true;
        Sunday73::Duty D;
        assert(Sunday73::Restore(History,int(History.size()),D));
        Run S;
        if(!L.Count&&D.Filed){
            ++Sundays;
            assert(S.Begin(D)&&!S.Begin(D));
            Openings.insert(S.Id);
            Walk(S,D);
        }else assert(!S.Begin(D));
        for(int K=1;K<=L.Count;K++)Before(GannetService::Pick(Id,K),History+char('0'+K),AtSunday);
    }
    void Trip()
    {
        using namespace Wake74;
        Record W,R;
        W.History=Preset();
        assert(!W.History.empty()&&GannetService::Restore(W.History,int(W.History.size()),W.Index));
        auto Saved=Write(W);
        assert(!Saved.empty()&&Wake74::Read(Saved,R,true)&&R.Index==W.Index&&!R.Story.Started());
        Sunday73::Duty D;
        assert(Sunday73::Restore(R.History,int(R.History.size()),D)&&D.Filed);
        assert(D.Decision==Sunday73::Pick::Share);
        assert(W.Story.Begin(D));
        W.Morning=true;W.Front=true;W.Trim=2;W.Heading=1128;
        GannetService::Berth(W.Car,1);
        bool TripOut=false,TripBack=false;
        for(int Step=0;Step<31&&!W.Story.Closed();Step++){
            const auto& L=W.Story.Current();
            const auto At=Pier74::Stop(L.At);
            const int Dest=Pier74::Destination(L.At,W.Car);
            if(Dest>=0){
                assert(Drive69::Go(W.Car,Dest));
                W.Driving=true;W.Lift={};
                bool Turn=false;
                for(int Frame=0;Frame<4000&&W.Car.Target>=0;Frame++){
                    Drive69::Step(W.Car,1./60,0,0,false,!W.Morning,W.Trim);
                    if((W.Car.Phase==1||W.Car.Phase==3)&&!Turn&&W.Car.Speed>140){
                        Saved=Write(W);
                        assert(!Saved.empty()&&Wake74::Read(Saved,R,true)&&R.Driving&&
                               R.Story.Id==W.Story.Id&&R.Morning&&R.Front&&R.Trim==2);
                        assert(R.Car.Remaining==W.Car.Remaining&&R.Car.Wheel==W.Car.Wheel);
                        W=R;Turn=true;
                    }
                }
                assert(Drive69::Parked(W.Car)==Dest);
                if(Dest==2)TripOut=true;
                if(Dest==0)TripBack=true;
                W.Driving=false;
            }
            W.Feet=At.Feet;W.Lift.Level=At.Level;
            if(W.Story.OnStrip())assert(W.Story.Slide(3));
            Saved=Write(W);
            assert(!Saved.empty()&&Wake74::Read(Saved,R,true)&&R.Story.Id==W.Story.Id&&R.Lift.Level==At.Level);
            assert(Pier74::Near(L.At,R.Feet,R.Lift.Level,false,false));
            int Key=1;
            for(int K=0;K<L.Count;K++){
                std::string Id=L.Options[K].Id;
                if(Id=="look"||Id=="turn"||Id=="holdTicket"||Id=="book")Key=K+1;
            }
            assert(W.Story.Answer(Key));
        }
        assert(W.Story.Closed()&&std::string(W.Story.Current().Favour)=="book"&&W.Story.Stamp==3&&TripOut&&TripBack);
        Saved=Write(W);
        assert(Wake74::Read(Saved,R,true)&&R.Story.Closed());
        for(std::size_t N=0;N<Saved.size();N++){
            auto Bad=Saved;Bad[N]^=1;
            assert(!Wake74::Read(Bad,R,true)&&!Wake74::Read(Saved.substr(0,N),R,true));
            assert(R.Story.Closed()&&R.Story.Path==W.Story.Path);
        }
        W.Lift.Riding=1;assert(Write(W).empty());
        W.Lift.Riding=0;W.Feet={90000,0};assert(Write(W).empty());
        std::cout<<"Dual journey and complete record recovered. "<<Saved.size()<<" truncations and single-byte edits rejected.\n";
    }
}
int main()
{
    Before(GannetService::Start,"");
    assert(Sundays==3072&&Filed==83328&&Openings.size()==30&&Favors.size()==5&&Read.size()==sizeof(Pages)/sizeof(Page));
    assert(Hidden>0&&Permitted>0&&SawLane&&SawConditional);
    std::cout<<Sundays<<" legacy files, "<<Openings.size()<<" openings, "<<Read.size()<<" pages, "
             <<Filed<<" continuations, "<<Favors.size()<<" favours and "<<Notes.size()<<" phone traces.\n"<<std::flush;
    Trip();
}
