// From Gannet67: g++ -std=c++17 -O2 Window87_test.cpp -o window87
// Run against the production replay, journal selection and bus checkpoints.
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
#include "Source/Gannet/Route87.h"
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

    std::set<int> Pages,Starts,Endings,Promises,Stations;
    std::size_t Paths=0;

    void Go(Route87::State& B,int Site)
    {
        assert(B.guide(Site));
        for(int I=0;I<4000&&B.target>=0;++I)B.tick(.025);
        assert(B.target<0&&!B.moving());
        if(Site==6)assert(B.exit);
        else assert(!B.exit&&B.station()==Site);
    }

    Wake74::Record Checkpoint(const Wake74::Record& R)
    {
        const auto S=Wake74::Write(R);
        Wake74::Record Back;
        assert(!S.empty()&&Wake74::Read(S,Back,true));
        assert(Back.OnRoute&&!Back.Afloat&&!Back.Indoors&&!Back.Driving);
        assert(Back.Feet.X==Window87::Berth.X&&Back.Feet.Y==Window87::Berth.Y);
        assert(Back.Story.Window.Id==R.Story.Window.Id&&Back.Story.Window.Log==R.Story.Window.Log);
        assert(Back.Story.Relief.Log==R.Story.Relief.Log);
        assert(Back.Bus.target<0&&Back.Morning==R.Morning&&Back.Bus.wet==!R.Morning);
        assert(!R.Bus.save().empty()&&Back.Bus.save()==R.Bus.save());
        assert(S.find("#"+R.Bus.save())!=std::string::npos);
        assert(Wake74::Write(Back)==S);
        return Back;
    }

    void Explore(const Wake74::Record& R,const Window87::Run& Run)
    {
        assert(Run.Ready()&&Run.Id<int(std::size(Window87::Pages)));
        Window87::Run Copy;
        assert(Window87::Restore(R.Story.Relief,Run.Log,Copy));
        assert(Copy.Id==Run.Id&&Copy.Log==Run.Log);
        const auto& P=Run.Current();
        const auto Step=Run.Log.size();
        assert(Step<=9&&P.Rooms==(Step==3?2:Step==9?0:1));
        assert((P.Decision!=0)==(Step>=7)&&(P.Promise!=0)==(Step==9));
        assert(!Copy.Choose(-1,1)&&!Copy.Record(0)&&!Copy.Record(P.Count+1));
        assert(Copy.Id==Run.Id&&Copy.Log==Run.Log);
        assert(P.Slot>=-1&&P.Slot<3&&Run.Slot()==(P.Slot<0?1:P.Slot));
        assert(P.Label&&*P.Label&&P.Count<=5);
        for(auto* Text:P.Trace)assert(Text&&*Text);
        if(Pages.insert(Run.Id).second){
            auto Saved=R;
            Saved.Story.Window=Run;
            Saved.Indoors=false;
            Saved.OnRoute=true;
            Saved.Feet=Window87::Berth;
            Saved.Bus.wet=!Saved.Morning;
            Go(Saved.Bus,Run.NextSite());
            const auto Back=Checkpoint(Saved);
            assert(Back.Bus.station()==Run.NextSite());
        }
        if(Run.Done()){
            ++Paths;
            assert(Step==9&&P.Count==0&&P.Decision>=1&&P.Decision<=4);
            assert(P.Promise==1||P.Promise==2);
            Endings.insert(P.Decision);
            Promises.insert(P.Promise);
            assert(!Window87::Restore(R.Story.Relief,Run.Log+"1",Copy));
            return;
        }
        int Count=0;
        for(int I=0;I<P.Rooms;++I){
            const auto& A=P.At[I];
            assert(A.Site>=0&&A.Site<=5&&A.Actor&&*A.Actor&&A.Text&&*A.Text);
            assert(A.Offset==Count&&A.Count>0&&A.Offset+A.Count<=P.Count);
            assert(&A==Run.At(A.Site)&&A.Dial==(A.Site==2));
            assert(!A.Dial||A.Count==3);
            assert(!Copy.Choose(A.Site,0)&&!Copy.Choose(A.Site,A.Count+1));
            Stations.insert(A.Site);
            for(int J=1;J<=A.Count;++J){
                auto Next=Run;
                assert(Next.Choose(A.Site,J));
                assert(Next.Log.back()=='0'+Count+J&&Next.Id==P.Choices[Count+J-1].Next);
                const auto& Q=Next.Current();
                auto Numeric=Run;
                assert(P.Choices[Count+J-1].Text&&*P.Choices[Count+J-1].Text);
                assert(Numeric.Record(Count+J)&&Numeric.Log==Next.Log&&Numeric.Id==Next.Id);
                assert(Q.Parcel==(P.Parcel||(!P.Decision&&A.Site==3&&J==1)));
                assert(Q.Knock==(P.Knock||(!P.Decision&&A.Site==4&&J==1)));
                assert(Q.Slot==(A.Dial?J-1:P.Slot));
                Explore(R,Next);
            }
            Count+=A.Count;
        }
        assert(Count==P.Count);
    }

    Wake74::Record Arrive(Wake74::Record R,bool Morning)
    {
        R.Indoors=false;
        R.OnRoute=true;
        R.Feet=Window87::Berth;
        R.Morning=Morning;
        R.Bus.reset();
        R.Bus.wet=!Morning;
        return R;
    }

    void Ride(const Wake74::Record& Seed)
    {
        auto Trip=Arrive(Seed,false);
        auto& B=Trip.Bus;
        assert(!B.onboard()&&!B.depart()&&!B.call());
        assert(!B.guide(-1)&&!B.guide(52));
        Go(B,1);
        assert(B.onboard()&&B.depart());
        B.tick(8.);
        assert(B.moving()&&B.progress>0.&&B.progress<.5&&B.speed>0.);
        assert(B.door==0.&&B.station()==1&&!B.depart()&&!B.call());
        assert(B.guide(2));
        auto Resumed=Checkpoint(Trip);
        auto& R=Resumed.Bus;
        assert(R.moving()&&R.station()==1&&std::abs(R.progress-B.progress)<.000002);
        // The saved guide is gone. The rider can walk the moving deck.
        R.tick(.2,0.,-3.);
        assert(R.onboard()&&R.z>=2.41);
        assert(R.guide(2));
        R.tick(3.);
        assert(R.moving()&&R.station()==2);
        R.tick(16.);
        assert(!R.moving()&&R.station()==2&&R.progress==1.&&R.door==1.);
        Go(R,3);
        Go(R,4);
        Go(R,5);
        assert(R.guide(0));
        R.tick(8.);
        assert(R.moving()&&R.onboard()&&R.progress<1.);
        auto Returning=Checkpoint(Resumed);
        assert(Returning.Bus.moving()&&Returning.Bus.onboard());
        Returning.Bus.tick(30.);
        assert(Returning.Bus.progress==0.&&!Returning.Bus.moving());
        Go(Returning.Bus,6);
        assert(Wake74::Write(Returning).empty());

        auto Bad=Trip;
        Bad.Feet.X+=1.;
        assert(Wake74::Write(Bad).empty());
        Bad=Trip;Bad.Afloat=true;
        assert(Wake74::Write(Bad).empty());
        Bad=Trip;Bad.Indoors=true;
        assert(Wake74::Write(Bad).empty());
        Bad=Trip;Bad.Driving=true;
        assert(Wake74::Write(Bad).empty());
        Bad=Trip;Bad.Story.Window.Log="0";
        assert(Wake74::Write(Bad).empty());
        Bad=Trip;Bad.Bus.x+=12.;
        assert(Wake74::Write(Bad).empty());
        auto Broken=B.save();
        Broken.back()=Broken.back()=='a'?'b':'a';
        const auto Previous=R.save();
        assert(!R.load(Broken)&&R.save()==Previous);
    }

    void Routes()
    {
        // Every location can lead to every next station or the street.
        for(bool Wet:{false,true})for(int From=0;From<6;++From)for(int To=0;To<=6;++To){
            Route87::State B;
            B.wet=Wet;
            Go(B,From);
            auto Restored=Route87::State{};
            Restored.wet=Wet;
            assert(Restored.load(B.save())&&Restored.station()==From);
            Go(Restored,To);
        }
    }

    void Weather(const Wake74::Record& Seed)
    {
        auto Foot=Arrive(Seed,true);
        auto& B=Foot.Bus;
        B.tick(.1,0.,-.73);
        B.tick(25.,71.,0.);
        assert(!B.wet&&!B.onboard()&&B.x>70.&&B.z<0.);
        auto Dry=Checkpoint(Foot);
        // A shift to rain must place this visitor under the canopy
        // without moving them along the viaduct or putting them aboard.
        Dry.Morning=false;
        Dry.Bus.wet=true;
        auto Rain=Checkpoint(Dry);
        auto& Walk=Rain.Bus;
        assert(Walk.x==Dry.Bus.x&&Walk.z>=.22&&!Walk.onboard());
        Walk.tick(.2,0.,-1.);
        assert(Walk.z>=.22);

        auto Covered=Arrive(Seed,false);
        auto& C=Covered.Bus;
        C.tick(.1,0.,-.7);
        C.tick(30.,76.,0.);
        assert(C.x<=54.78&&!C.onboard());
        C.tick(.5,0.,1.35);
        C.tick(40.,153.-C.x,0.);
        assert(std::abs(C.x-153.)<.001&&!C.onboard()&&C.progress==0.);
        // Call the empty vehicle from Lantern Hill after walking there.
        assert(C.call()&&C.moving());
        C.tick(9.);
        auto Wait=Checkpoint(Covered);
        assert(!Wait.Bus.onboard()&&Wait.Bus.moving());
        Wait.Bus.tick(16.);
        assert(!Wait.Bus.moving()&&Wait.Bus.progress==1.);
        assert(std::abs(Wait.Bus.x-153.)<.001);
        Go(Wait.Bus,1);
        assert(Wait.Bus.onboard()&&Wait.Bus.progress==1.);
    }
}

int main()
{
    Routes();
    Directory Files;
    auto Read=[&](bool Sample){
        return Wake74::SourceSlot(Files,Sample,[](const char* Name){return std::string(Name);});
    };
    Files.Names={"Relief86.case","Relief86.sample","Window87.sample.previous"};
    assert(Read(false)=="Relief86.case"&&Read(true)=="Window87.sample.previous");
    Files.Names.insert("Window87.case.previous");
    assert(Read(false)=="Window87.case.previous");
    Files.Names.insert("Window87.case");
    assert(Read(false)=="Window87.case");
    assert(Window87::Turn(0,-1)==2&&Window87::Turn(2,1)==0);
    assert(std::string(Window87::Destination(1))=="BAKEHOUSE");

    auto Seed=Campaign("11111111");
    GannetService::Berth(Seed.Car,1);
    auto Sample=Seed;
    assert(Towels74::WindowSample(Sample.Story));
    assert(Sample.Story.Window.ActiveAt(0)&&Sample.Story.Window.Log.empty());
    assert(!Towels74::WindowSample(Sample.Story));
    Sample.Feet=Window87::SampleStart;
    Wake74::Record SampleBack;
    const auto Rehearsal=Wake74::Write(Sample);
    assert(!Rehearsal.empty()&&Wake74::Read(Rehearsal,SampleBack,true));
    assert(!SampleBack.OnRoute&&SampleBack.Story.Window.ActiveAt(0));

    assert(Towels74::ReliefSample(Seed.Story));
    Window87::Run Spare;
    assert(Window87::Restore(Seed.Story.Relief,"",Spare)&&!Spare.Ready());
    assert(!Window87::Restore(Seed.Story.Relief,"1",Spare)&&!Spare.Ready());
    const std::size_t Totals[4][2]={{2352,2328},{2352,2352},{2352,2328},{2400,2352}};
    for(int End=1;End<=4;++End)for(int Promise=1;Promise<=2;++Promise){
        auto Prior=Seed;
        auto& R=Prior.Story.Relief;
        std::string Log=End==4?"12111114":"11111111";
        Log[7]=char('0'+End);
        Log+=char('0'+Promise);
        assert(Relief86::Restore(Prior.Story.Manifest,Log,R)&&R.Done());
        assert(R.Current().Decision==End&&R.Current().Promise==Promise);
        // A completed hospital save, still physically at admissions.
        // Loading must preserve both pose and bytes and invent no reply.
        Prior.Feet=Relief86::Berth;
        Prior.Indoors=true;
        Prior.Ward.access=R.Current().Access;
        assert(Prior.Ward.guide(0));
        Prior.Ward.tick(8.);
        assert(Prior.Ward.station()==0);
        const auto Legacy=Wake74::Write(Prior);
        Wake74::Record Out;
        assert(!Legacy.empty()&&Wake74::Read(Legacy,Out,true));
        assert(Out.Indoors&&Out.Ward.station()==0&&!Out.OnRoute);
        const auto& Start=Out.Story.Window;
        assert(Start.ActiveAt(0)&&Start.Log.empty());
        assert(Start.Id==Window87::First[End-1][Promise-1]);
        assert(Wake74::Write(Out)==Legacy&&Starts.insert(Start.Id).second);
        const auto Before=Paths;
        Explore(Out,Start);
        assert(Paths-Before==Totals[End-1][Promise-1]);
        if(End==1&&Promise==1){
            Ride(Out);
            Weather(Out);
        }
    }
    assert(Starts.size()==8&&Pages.size()==1098&&Pages.size()==std::size(Window87::Pages));
    assert(Paths==18816&&Endings.size()==4&&Promises.size()==2&&Stations.size()==6);
    std::cout<<Starts.size()<<" histories, "<<Pages.size()<<" pages and "<<Paths<<" paths\n";
}
