// From Gannet67, run g++ -std=c++17 -O2 Towel89_test.cpp -o towel89 && ./towel89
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
    std::size_t Paths=0,Histories=0;
    constexpr int Baths=15;
    std::set<int> Stamps,Handovers;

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
        assert(Out.Bus.level==R.Bus.level&&Out.Bus.rising()==R.Bus.rising());
        assert(std::abs(Out.Bus.y-R.Bus.y)<.0001&&std::abs(Out.Bus.height-R.Bus.height)<.0001);
        assert(std::abs(Out.Bus.gate-R.Bus.gate)<.0001);
        assert(Out.Story.Towel.Log==R.Story.Towel.Log);
        if(R.Story.Towel.Ready())assert(Out.Story.Towel.Id==R.Story.Towel.Id);
        assert(Out.Story.Signature.Log==R.Story.Signature.Log);
        if(R.Story.Signature.Ready())assert(Out.Story.Signature.Id==R.Story.Signature.Id);
        assert(Out.Story.Window.Id==R.Story.Window.Id&&Out.Story.Window.Log==R.Story.Window.Log);
        assert(Out.Story.Relief.Log==R.Story.Relief.Log);
        assert(Wake74::Write(Out)==Bytes);
        return Out;
    }

    void Explore(const Wake74::Record& R,const Towel89::Run& Run)
    {
        assert(Run.Ready()&&Run.Id<int(std::size(Towel89::Pages)));
        Towel89::Run Copy;
        assert(Towel89::Restore(R.Story.Signature,Run.Log,Copy));
        assert(Copy.Id==Run.Id&&Copy.Log==Run.Log);
        assert(Copy.Carried==Run.Carried&&Copy.Heated==Run.Heated);
        const auto& P=Run.Current();
        const auto N=Run.Log.size();
        assert(N<=8&&P.Rooms==(N==2?2:N==8?0:1));
        assert(P.Count>=0&&P.Count<=5&&P.Label&&*P.Label);
        assert(P.Slot>=-1&&P.Slot<=2&&Run.Slot()==(P.Slot<0?1:P.Slot));
        assert((P.Slot!=-1)==(N>=5));
        assert((P.Decision!=0)==(N>=7)&&(P.Promise!=0)==(N==8));
        for(const auto* Trace:P.Trace)assert(Trace&&*Trace);
        assert(!Copy.Record(0)&&!Copy.Record(P.Count+1)&&!Copy.Choose(-1,1));
        assert(Copy.Id==Run.Id&&Copy.Log==Run.Log);

        if(Pages.insert(Run.Id).second){
            auto Saved=R;
            Saved.Story.Towel=Run;
            Saved.Bus.reset();
            Saved.Bus.wet=!Saved.Morning;
            Saved.Bus.x=213.;
            const int StopId=Baths+Run.NextSite();
            Go(Saved.Bus,StopId);
            assert(!Saved.Bus.save().empty()&&Saved.Bus.save().front()=='p');
            auto Back=Checkpoint(Saved);
            assert(Back.Bus.station()==StopId);
            assert(Back.Bus.level==int(StopId==18||StopId==19));
            if(N>=5)assert(Back.Story.Towel.Slot()==Run.Log[4]-'1');
        }

        if(Run.Done()){
            ++Paths;
            assert(P.Count==0&&P.Decision>=1&&P.Decision<=4&&P.Promise>=1&&P.Promise<=2);
            Endings.insert(P.Decision);Promises.insert(P.Promise);
            for(int Site=0;Site<6;++Site){
                const auto* Echo=Towel89::AfterWash(P.Decision,Site);
                assert((Echo!=nullptr)==(Site==0||Site==2));
            }
            assert(!Towel89::Restore(R.Story.Signature,Run.Log+"1",Copy));
            assert(Copy.Id==Run.Id&&Copy.Log==Run.Log);
            return;
        }
        assert(P.Rooms>0&&Run.NextSite()==P.At[0].Site);
        if(N==2)assert(Run.ActiveAt(2)&&Run.ActiveAt(4));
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
            const int Expected[]={0,1,-1,-1,3,4,5,0};
            if(N==2||N==3)assert(Site==2||Site==4);
            else assert(Site==Expected[N]);
            Stations.insert(Site);
            for(int J=1;J<=A.Count;++J){
                auto Next=Run,Numeric=Run;
                assert(Next.Choose(Site,J)&&Numeric.Record(Count+J));
                assert(Next.Carried==(Site==2?J==2:Run.Carried));
                assert(Next.Heated==(Site==4&&N<4?J==1:Run.Heated));
                assert(Numeric.Carried==Next.Carried&&Numeric.Heated==Next.Heated);
                const auto& Option=P.Choices[Count+J-1];
                assert(Option.Text&&*Option.Text&&Next.Id==Option.Next);
                assert(Next.Id==Numeric.Id&&Next.Log==Numeric.Log&&Next.Log.back()=='0'+Count+J);
                const auto& Q=Next.Current();
                assert(Q.Kept==(N==0?J==1:P.Kept)&&Q.Hem==(Site==2?J==1:P.Hem));
                assert(Q.Slot==(A.Dial?J-1:P.Slot));
                if(A.Dial){
                    Stamps.insert(Q.Slot);
                    const int Delta=Q.Slot-Run.Slot();
                    assert(Delta==0||Towel89::Turn(Run.Slot(),Delta)==Q.Slot);
                }
                // A two-choice handover omits the second outcome. The
                // second key then records the third outcome.
                const int Outcome=A.Count==2&&J==2?3:J;
                assert(Q.Decision==(N==6?Outcome:P.Decision)&&Q.Promise==(N==7?J:0));
                if(N==6)Handovers.insert(A.Count);
                if(N==2)assert(!Next.ActiveAt(Site)&&Next.ActiveAt(6-Site));
                Explore(R,Next);
            }
            Count+=A.Count;
        }
        assert(Count==P.Count);
    }

    // Every prior letter must unlock the right starting page. Explore all
    // possible replies once for each distinct combination of earlier facts.
    void Prior(const Wake74::Record& R,const Signature88::Run& Letter)
    {
        Towel89::Run Start;
        assert(Towel89::Restore(Letter,"",Start));
        if(!Letter.Done()){
            assert(!Start.Ready()&&!Towel89::Restore(Letter,"1",Start));
            for(int I=1;I<=Letter.Current().Count;++I){
                auto Next=Letter;
                assert(Next.Record(I));
                Prior(R,Next);
            }
            return;
        }
        ++Histories;
        const auto& Page=Letter.Current();
        const int D=Page.Decision-1,P=Page.Promise-1,K=int(Page.Tag);
        assert(D>=0&&D<4&&P>=0&&P<2);
        assert(Start.ActiveAt(0)&&Start.Log.empty()&&Start.Id==Towel89::First[D][P][K]);
        if(!Starts.insert(Start.Id).second)return;

        // Old V88 journals have no bath suffix. Loading one must not add
        // the first answer or move the visitor away from the final call.
        auto Old=R;
        Old.Story.Signature=Letter;
        Old.OnRoute=true;Old.Feet=Window87::Berth;
        Old.Morning=P==1;Old.Bus.wet=!Old.Morning;
        const int At=Page.Tag?9:11;
        Go(Old.Bus,At);
        const auto Ride=Old.Bus.save();
        assert(!Old.Story.Towel.Ready()&&Ride.size()==25&&Ride.front()=='p');
        auto Loaded=Checkpoint(Old);
        assert(Loaded.Story.Towel.Id==Start.Id&&Loaded.Bus.station()==At);
        Go(Loaded.Bus,Baths);
        assert(Checkpoint(Loaded).Bus.station()==Baths);
        const auto Before=Paths;
        Explore(Loaded,Loaded.Story.Towel);
        assert(Paths-Before==(D==3?1040u:1036u));
    }

    void MidRide(Wake74::Record& R,int Dest)
    {
        auto& B=R.Bus;
        assert(B.guide(Dest));
        for(int I=0;I<1600&&!B.rising();++I)B.tick(.025);
        assert(B.inside()&&B.rising()&&!B.moving());
        B.tick(2.55);
        assert(B.gate==0.&&B.y>1.&&B.y<3.&&B.y==B.height);
        assert(B.save().size()==33&&B.station()==-1&&B.target==Dest);
        auto Back=Checkpoint(R);
        auto& Lift=Back.Bus;
        assert(Lift.inside()&&Lift.rising()&&!Lift.floor(1)&&!Lift.floor(0)&&!Lift.summon());
        Lift.tick(.25,0.,3.);
        assert(Lift.inside()&&Lift.rising()&&Lift.z<=-12.42);
        const auto During=Lift.save();
        auto Corrupt=During;
        Corrupt.back()=Corrupt.back()=='a'?'b':'a';
        assert(!Lift.load(Corrupt)&&Lift.save()==During);
        Go(Lift,Dest);
        assert(!Lift.rising()&&Lift.gate==1.&&Lift.level==int(Dest==18||Dest==19));
        assert(std::abs(Lift.y-4.4*Lift.level)<1.e-7);
        R=Checkpoint(Back);
    }

    void Press(const Wake74::Record& Start)
    {
        for(int Choice=1;Choice<=3;++Choice){
            auto R=Start;
            auto& Story=R.Story.Towel;
            for(int I=0;I<4;++I){
                Go(R.Bus,Baths+Story.NextSite());
                assert(Story.Choose(Story.NextSite(),1));
            }
            assert(Story.ActiveAt(3)&&Story.At(3)->Dial&&Story.Current().Slot==-1);
            Go(R.Bus,18);
            // Preview is local to the controller and must never be an answer.
            const int Preview=Towel89::Turn(Story.Slot(),-1);
            auto Before=Checkpoint(R);
            assert(Preview!=Before.Story.Towel.Slot()&&Before.Story.Towel.Log.size()==4);
            assert(Before.Story.Towel.Choose(3,Choice));
            auto After=Checkpoint(Before);
            assert(After.Story.Towel.Slot()==Choice-1&&After.Story.Towel.ActiveAt(4));
            assert(After.Story.Towel.Log.size()==5&&After.Story.Towel.Log.back()=='0'+Choice);
            assert(!After.Story.Towel.Choose(3,Choice));
        }
    }

    void SampleAndMigration(const Wake74::Record& Seed)
    {
        Directory Files;
        auto Find=[&](bool IsSample){
            return Wake74::SourceSlot(Files,IsSample,[](const char* Name){return std::string(Name);});
        };
        assert(Find(false)=="Answer96.case"&&Find(true)=="Answer96.sample");
        Files.Names={"Signature88.case","Signature88.sample.previous","Window87.sample"};
        assert(Find(false)=="Signature88.case"&&Find(true)=="Signature88.sample.previous");
        Files.Names.insert("Towel89.case.previous");
        Files.Names.insert("Towel89.sample");
        assert(Find(false)=="Towel89.case.previous"&&Find(true)=="Towel89.sample");
        Files.Names.insert("Towel89.case");
        assert(Find(false)=="Towel89.case");
        auto Early=Seed;
        assert(Towels74::SignatureSample(Early.Story)&&Early.Story.Signature.Choose(0,1));
        Early.OnRoute=true;Early.Feet=Window87::Berth;Early.Bus.wet=!Early.Morning;
        Go(Early.Bus,10);
        auto Before=Checkpoint(Early);
        assert(!Before.Story.Towel.Ready()&&Before.Story.Signature.ActiveAt(1));
        Go(Before.Bus,19);
        assert(!Checkpoint(Before).Story.Towel.Ready());

        auto R=Seed;
        assert(Towels74::TowelSample(R.Story));
        assert(R.Story.Signature.Done()&&R.Story.Signature.Log=="12221411");
        assert(R.Story.Towel.ActiveAt(0)&&R.Story.Towel.Log.empty());
        assert(!Towels74::TowelSample(R.Story));
        R.Feet=Window87::Berth;
        R.OnRoute=true;R.Bus.x=213.;R.Bus.wet=!R.Morning;
        const auto Sample=Checkpoint(R);
        assert(Sample.Bus.x==213.&&Sample.Bus.z==0.&&!Sample.Bus.moving());
        assert(Sample.Bus.progress==0.&&Sample.Bus.station()==-1);
        Press(Sample);
        // Keep the active clue, its order and the selected press
        // setting through both directions of an automatic transfer.
        for(int Site:{0,1,2}){
            Go(R.Bus,Baths+Site);
            assert(R.Story.Towel.Choose(Site,1));
        }
        assert(R.Story.Towel.ActiveAt(4));
        MidRide(R,19);
        assert(R.Story.Towel.Choose(4,1));
        Go(R.Bus,18);
        assert(R.Story.Towel.Choose(3,3)&&R.Story.Towel.Slot()==2);
        Go(R.Bus,19);
        assert(R.Story.Towel.Choose(4,1)&&R.Story.Towel.ActiveAt(5));
        MidRide(R,20);
        assert(R.Story.Towel.Slot()==2&&R.Story.Towel.ActiveAt(5));
        Go(R.Bus,6);
        assert(Wake74::Write(R).empty());

        // A correctly checksummed body with an impossible bath log must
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
        Invalid.Bus.x=232.;Invalid.Bus.z=-4.;
        assert(Wake74::Write(Invalid).empty());
        Invalid=Sample;Invalid.Bus.level=1;
        assert(Wake74::Write(Invalid).empty());
        Invalid=Sample;Invalid.Bus.clock89=.5;
        assert(Wake74::Write(Invalid).empty());
        Invalid=Sample;Invalid.Story.Towel.Log="0";
        assert(Wake74::Write(Invalid).empty());
        Invalid=Sample;Invalid.Feet.X+=1.;
        assert(Wake74::Write(Invalid).empty());
    }
}

int main()
{
    assert(Towel89::Turn(0,-1)==2&&Towel89::Turn(2,1)==0);
    const char* Names[]={"COLD","WARM","HOT"};
    for(int K=0;K<3;++K){
        assert(Towel89::Destination(K)==std::string(Names[K]));
        assert(std::string(Towel89::Cue(K)).find(Names[K])==0);
    }
    auto Seed=Campaign("11111111");
    GannetService::Berth(Seed.Car,1);
    SampleAndMigration(Seed);
    assert(Towels74::WindowSample(Seed.Story));
    for(int End=1;End<=4;++End)for(int Promise=1;Promise<=2;++Promise){
        auto R=Seed;
        std::string Log=End==4?"112111411":"111111111";
        Log[6]=char('0'+End);
        Log[8]=char('0'+Promise);
        assert(Window87::Restore(R.Story.Relief,Log,R.Story.Window));
        assert(R.Story.Window.Done()&&R.Story.Window.Current().Decision==End);
        assert(R.Story.Window.Current().Promise==Promise);
        Signature88::Run Start;
        assert(Signature88::Restore(R.Story.Window,"",Start)&&Start.ActiveAt(0));
        Prior(R,Start);
    }
    assert(Histories==14968&&Starts.size()==16&&Stations.size()==6);
    assert(Pages.size()==578&&Pages.size()==std::size(Towel89::Pages));
    assert(Paths==16592&&Endings.size()==4&&Promises.size()==2);
    assert(Stamps.size()==3&&Handovers.size()==3);
    std::cout<<Histories<<" postal histories, "<<Starts.size()<<" starting states, "
             <<Paths<<" paths, "<<Pages.size()<<" pages\n";
}
