// From Gannet67, run g++ -std=c++17 -O2 Signature88_test.cpp -o signature88 && ./signature88
// Run without UE against the shipping journal, dialogue tables and movement.
#ifdef NDEBUG
#error Build this standalone test with assertions enabled
#endif
#include <cassert>
#include <cmath>
#include <iostream>
#include <iterator>
#include <set>
#include <string>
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

    std::set<int> Pages,Starts,Stations,Endings,Promises;
    std::size_t Paths=0,Histories=0,Routes=0;
    constexpr int Post=9;
    constexpr std::size_t Totals[4][2]={{1816,1904},{1816,1904},{1816,1904},{1904,1904}};

    void Go(Route87::State& B,int Goal)
    {
        assert(B.guide(Goal));
        for(int I=0;I<5000&&B.target>=0;++I)B.tick(.025);
        assert(B.target==-1);
        if(Goal==6)assert(B.exit);
        else if(Goal==7||Goal==8){
            assert(std::abs(B.x-(Goal==7?9.:153.))<1.e-6&&std::abs(B.z-.65)<1.e-6);
        }else assert(B.station()==Goal&&!B.exit);
    }

    Wake74::Record Checkpoint(const Wake74::Record& R)
    {
        const auto Bytes=Wake74::Write(R);
        Wake74::Record Out;
        assert(!Bytes.empty()&&Wake74::Read(Bytes,Out,true));
        assert(Out.OnRoute&&!Out.Afloat&&!Out.Indoors&&!Out.Driving);
        assert(Out.Bus.target==-1&&Out.Bus.wet==!R.Morning&&Out.Morning==R.Morning);
        assert(Out.Feet.X==Window87::Berth.X&&Out.Feet.Y==Window87::Berth.Y);
        assert(Out.Bus.save()==R.Bus.save()&&Bytes.find("#"+R.Bus.save())!=std::string::npos);
        assert(Out.Story.Signature.Log==R.Story.Signature.Log);
        if(R.Story.Signature.Ready())assert(Out.Story.Signature.Id==R.Story.Signature.Id);
        assert(Out.Story.Window.Id==R.Story.Window.Id&&Out.Story.Window.Log==R.Story.Window.Log);
        assert(Out.Story.Relief.Log==R.Story.Relief.Log);
        assert(Wake74::Write(Out)==Bytes);
        return Out;
    }

    void Explore(const Wake74::Record& R,const Signature88::Run& Run)
    {
        assert(Run.Ready()&&Run.Id<int(std::size(Signature88::Pages)));
        Signature88::Run Copy;
        assert(Signature88::Restore(R.Story.Window,Run.Log,Copy));
        assert(Copy.Id==Run.Id&&Copy.Log==Run.Log);
        const auto& P=Run.Current();
        const auto N=Run.Log.size();
        assert(N<=8&&P.Rooms==(N==1?2:N==8?0:1));
        assert(P.Count>=0&&P.Count<=5&&P.Label&&*P.Label);
        assert(P.Slot>=-1&&P.Slot<=2&&Run.Slot()==(P.Slot<0?1:P.Slot));
        assert((P.Slot!=-1)==(N>=4));
        assert((P.Decision!=0)==(N>=6)&&(P.Promise!=0)==(N==8));
        for(const auto* Trace:P.Trace)assert(Trace&&*Trace);
        assert(!Copy.Record(0)&&!Copy.Record(P.Count+1)&&!Copy.Choose(-1,1));
        assert(Copy.Id==Run.Id&&Copy.Log==Run.Log);

        if(Pages.insert(Run.Id).second){
            auto Saved=R;
            Saved.Story.Signature=Run;
            Saved.Bus.reset();
            Saved.Bus.wet=!Saved.Morning;
            Saved.Bus.x=165.;
            const int StopId=Post+(Run.Done()?(P.Tag?0:2):Run.NextSite());
            Go(Saved.Bus,StopId);
            assert(!Saved.Bus.save().empty()&&Saved.Bus.save().front()=='p');
            auto Back=Checkpoint(Saved);
            assert(Back.Bus.station()==StopId);
        }

        if(Run.Done()){
            ++Paths;
            assert(P.Count==0&&P.Decision>=1&&P.Decision<=4&&P.Promise>=1&&P.Promise<=2);
            Endings.insert(P.Decision);Promises.insert(P.Promise);
            assert(!Signature88::Restore(R.Story.Window,Run.Log+"1",Copy));
            assert(Copy.Id==Run.Id&&Copy.Log==Run.Log);
            return;
        }
        assert(P.Rooms>0&&Run.NextSite()==P.At[0].Site);
        if(N==1)assert(Run.ActiveAt(1)&&Run.ActiveAt(2));
        int Count=0;
        for(int I=0;I<P.Rooms;++I){
            const auto& A=P.At[I];
            const int Site=A.Site;
            assert(Site>=0&&Site<6&&A.Actor&&*A.Actor&&A.Text&&*A.Text);
            assert(&A==Run.At(Site)&&A.Offset==Count);
            assert(A.Count>=1&&A.Count<=4&&Count+A.Count<=P.Count);
            assert(A.Dial==(Site==3)&&(!A.Dial||A.Count==3));
            assert(!Copy.Choose(Site,0)&&!Copy.Choose(Site,A.Count+1));
            assert(Copy.Id==Run.Id&&Copy.Log==Run.Log);
            const int Expected[]={0,-1,-1,3,4,4,5,P.Tag?0:2};
            if(N==1||N==2)assert(Site==1||Site==2);
            else assert(Site==Expected[N]);
            Stations.insert(Site);
            for(int J=1;J<=A.Count;++J){
                auto Next=Run,Numeric=Run;
                assert(Next.Choose(Site,J)&&Numeric.Record(Count+J));
                const auto& Option=P.Choices[Count+J-1];
                assert(Option.Text&&*Option.Text&&Next.Id==Option.Next);
                assert(Next.Id==Numeric.Id&&Next.Log==Numeric.Log&&Next.Log.back()=='0'+Count+J);
                const auto& Q=Next.Current();
                assert(Q.Trust==(N==0?J==1:P.Trust)&&Q.Tag==(N==6?J==1:P.Tag));
                assert(Q.Slot==(A.Dial?J-1:P.Slot));
                assert(Q.Decision==(N==5?J:P.Decision)&&Q.Promise==(N==7?J:0));
                if(N==1)assert(!Next.ActiveAt(Site)&&Next.ActiveAt(3-Site));
                Explore(R,Next);
            }
            Count+=A.Count;
        }
        assert(Count==P.Count);
    }

    // Check every possible V87 history. Equivalent histories share the same
    // postal root, so exhaust the new choices exactly once per distinct root.
    void Prior(const Wake74::Record& R,const Window87::Run& Bus)
    {
        Signature88::Run Start;
        assert(Signature88::Restore(Bus,"",Start));
        if(!Bus.Done()){
            assert(!Start.Ready()&&!Signature88::Restore(Bus,"1",Start));
            for(int I=1;I<=Bus.Current().Count;++I){
                auto Next=Bus;
                assert(Next.Record(I));
                Prior(R,Next);
            }
            return;
        }
        ++Histories;
        const int D=Bus.Current().Decision-1,P=Bus.Current().Promise-1;
        assert(D>=0&&D<4&&P>=0&&P<2);
        assert(Start.ActiveAt(0)&&Start.Log.empty()&&Start.Id==Signature88::First[D][P]);
        if(!Starts.insert(Start.Id).second)return;

        // V87 has no signature suffix. Reading it must unlock the new
        // chapter while leaving all existing bytes and location unchanged.
        auto Old=R;
        Old.Story.Window=Bus;
        Old.OnRoute=true;Old.Feet=Window87::Berth;
        Old.Morning=P==1;Old.Bus.wet=!Old.Morning;
        Go(Old.Bus,5);
        assert(!Old.Story.Signature.Ready()&&!Old.Bus.save().empty()&&Old.Bus.save().front()=='r');
        const auto Loaded=Checkpoint(Old);
        assert(Loaded.Story.Signature.Id==Start.Id&&Loaded.Bus.station()==5);
        auto Across=Loaded;
        Go(Across.Bus,Post);
        assert(Checkpoint(Across).Bus.station()==Post);
        const auto Before=Paths;
        Explore(Across,Across.Story.Signature);
        assert(Paths-Before==Totals[D][P]);
    }

    void AllRoutes()
    {
        for(bool Wet:{false,true})for(int From=0;From<=14;++From){
            if(From==6)continue;
            Route87::State B;
            B.wet=Wet;
            Go(B,From);
            const auto Raw=B.save();
            assert(!Raw.empty());
            for(int To=0;To<=14;++To){
                Route87::State Trip;
                Trip.wet=Wet;
                assert(Trip.load(Raw));
                Go(Trip,To);
                ++Routes;
            }
        }
        assert(Routes==420);
    }

    void Flood(Wake74::Record R)
    {
        auto& B=R.Bus;
        B.wet=true;R.Morning=false;
        Go(B,10);
        B.tick(1.,0.,-4.);
        assert(B.z>=-1.23&&B.z< -1.19);
        B.wet=false;R.Morning=true;
        B.tick(1.,0.,-4.);
        assert(B.z< -5.&&B.z> -6.);
        // Rain arrives half way across. Restore on the span itself, with
        // the guide cleared, and allow retreat in either direction.
        B.wet=true;R.Morning=false;
        assert(B.guide(12));
        auto Back=Checkpoint(R),In=Back;
        assert(std::abs(Back.Bus.z-B.z)<.00006);
        Back.Bus.tick(2.,0.,6.);
        assert(Back.Bus.z> -1.23);
        Back.Bus.tick(2.,0.,-6.);
        assert(Back.Bus.z>=-1.23);
        In.Bus.tick(2.,0.,-6.);
        assert(In.Bus.z< -10.);
        In.Bus.tick(2.,0.,7.);
        assert(In.Bus.z<=-9.22&&In.Bus.z> -9.25);
        Go(In.Bus,9);
        assert(Checkpoint(In).Bus.station()==9);
        assert(In.Bus.guide(12));
        bool Covered=false;
        for(int I=0;I<2400&&In.Bus.target>=0;++I){
            In.Bus.tick(.025);
            if(In.Bus.z< -1.23&&In.Bus.z> -9.22){
                assert(std::abs(In.Bus.x-201.)<=.78001);
                Covered=true;
            }
        }
        assert(Covered&&In.Bus.station()==12);
        In=Checkpoint(In);
        // A journey home from the sample requires an empty bus to be
        // summoned first. Preserve both the empty trip and its passenger leg.
        assert(In.Bus.guide(6));
        for(int I=0;I<2400&&!In.Bus.moving();++I)In.Bus.tick(.025);
        assert(In.Bus.moving()&&!In.Bus.onboard());
        auto Call=Checkpoint(In);
        assert(Call.Bus.guide(6));
        for(int I=0;I<2400&&!(Call.Bus.onboard()&&Call.Bus.moving());++I)Call.Bus.tick(.025);
        assert(Call.Bus.onboard()&&Call.Bus.moving());
        Call.Bus.tick(10.);
        auto Return=Checkpoint(Call);
        assert(Return.Bus.onboard()&&Return.Bus.moving());
        Go(Return.Bus,6);
        assert(Wake74::Write(Return).empty());
    }

    void SampleAndMigration(const Wake74::Record& Seed)
    {
        Directory Files;
        auto Find=[&](bool IsSample){
            return Wake74::SourceSlot(Files,IsSample,[](const char* Name){return std::string(Name);});
        };
        assert(Find(false)=="Signature88.case"&&Find(true)=="Signature88.sample");
        Files.Names={"Window87.case","Window87.sample.previous","Relief86.sample"};
        assert(Find(false)=="Window87.case"&&Find(true)=="Window87.sample.previous");
        Files.Names.insert("Signature88.case.previous");
        Files.Names.insert("Signature88.sample");
        assert(Find(false)=="Signature88.case.previous"&&Find(true)=="Signature88.sample");
        Files.Names.insert("Signature88.case");
        assert(Find(false)=="Signature88.case");

        auto Early=Seed;
        assert(Towels74::WindowSample(Early.Story)&&Early.Story.Window.Choose(0,1));
        Early.OnRoute=true;Early.Feet=Window87::Berth;Early.Bus.wet=!Early.Morning;
        Go(Early.Bus,5);
        auto Before=Checkpoint(Early);
        assert(!Before.Story.Signature.Ready()&&Before.Story.Window.ActiveAt(1));
        // Visiting the post office before the case opens must not start it.
        Go(Before.Bus,12);
        assert(!Checkpoint(Before).Story.Signature.Ready());

        auto R=Seed;
        assert(Towels74::SignatureSample(R.Story));
        assert(R.Story.Window.Done()&&R.Story.Window.Log=="112111412");
        assert(R.Story.Signature.ActiveAt(0)&&R.Story.Signature.Log.empty());
        assert(!Towels74::SignatureSample(R.Story));
        R.Feet=Window87::Berth;
        R.OnRoute=true;R.Bus.x=165.;R.Bus.wet=!R.Morning;
        const auto Sample=Checkpoint(R);
        assert(Sample.Bus.x==165.&&Sample.Bus.z==0.&&!Sample.Bus.moving());
        assert(Sample.Bus.progress==0.&&Sample.Bus.station()==-1);
        Flood(Sample);

        // A correctly checksummed body with an impossible post log must
        // fail without changing the last usable record.
        const auto Raw=Wake74::Write(Sample);
        auto Safe=Sample;
        const auto Mark=Raw.find('/',Raw.find('/',5)+1);
        assert(Mark!=std::string::npos);
        for(const char* Tail:{".",".0",".x",".111111111",".1."}){
            auto Body=Raw.substr(0,Raw.size()-8);
            Body.insert(Mark,Tail);
            assert(!Wake74::Read(Body+Wake74::Footer(Body),Safe,true));
            assert(Wake74::Write(Safe)==Raw);
        }
        auto Invalid=Sample;
        Invalid.Bus.x=189.;Invalid.Bus.z=-4.;
        assert(Wake74::Write(Invalid).empty());
        Invalid=Sample;Invalid.Story.Signature.Log="0";
        assert(Wake74::Write(Invalid).empty());
        Invalid=Sample;Invalid.Feet.X+=1.;
        assert(Wake74::Write(Invalid).empty());
    }
}

int main()
{
    AllRoutes();
    assert(Signature88::Turn(0,-1)==2&&Signature88::Turn(2,1)==0);
    const char* Names[]={"TIDE","CREASE","INK"};
    for(int K=0;K<3;++K){
        assert(Signature88::Destination(K)==std::string(Names[K]));
        assert(std::string(Signature88::Cue(K)).find(Names[K])==0);
    }
    auto Seed=Campaign("11111111");
    GannetService::Berth(Seed.Car,1);
    SampleAndMigration(Seed);
    assert(Towels74::ReliefSample(Seed.Story));
    for(int End=1;End<=4;++End)for(int Promise=1;Promise<=2;++Promise){
        auto R=Seed;
        std::string Log=End==4?"12111114":"11111111";
        Log[7]=char('0'+End);
        Log+=char('0'+Promise);
        assert(Relief86::Restore(R.Story.Manifest,Log,R.Story.Relief));
        assert(R.Story.Relief.Done());
        Window87::Run Start;
        assert(Window87::Restore(R.Story.Relief,"",Start)&&Start.ActiveAt(0));
        Prior(R,Start);
    }
    assert(Histories==18816&&Starts.size()==8&&Stations.size()==6);
    assert(Pages.size()==418&&Pages.size()==std::size(Signature88::Pages));
    assert(Paths==14968&&Endings.size()==4&&Promises.size()==2);
    std::cout<<Histories<<" bus histories, "<<Paths<<" paths, "<<Pages.size()
             <<" pages, "<<Routes<<" guided routes\n";
}
