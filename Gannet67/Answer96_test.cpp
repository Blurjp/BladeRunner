// From Gannet67, run g++ -std=c++17 -O2 Answer96_test.cpp -o answer96 && ./answer96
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

    std::set<int> Pages,Scenes,Results,Promises;
    int Paths=0;

    Wake74::Record Check(const Wake74::Record& R){
        Wake74::Record Out;
        const auto Text=Wake74::Write(R);
        assert(!Text.empty()&&Wake74::Read(Text,Out,true));
        assert(Text==Wake74::Write(Out));
        assert(R.OnRoute&&Out.OnRoute&&Out.Bus.save()==R.Bus.save());
        assert(Out.Story.Towel.Log==R.Story.Towel.Log);
        assert(Out.Story.Reel.Log==R.Story.Reel.Log);
        if(R.Story.Reel.Ready())assert(Out.Story.Reel.Id==R.Story.Reel.Id);
        assert(std::abs(Out.Bus.rail-R.Bus.rail)<.0002);
        assert(Out.Story.Sole.Log==R.Story.Sole.Log);
        if(R.Story.Sole.Ready())assert(Out.Story.Sole.Id==R.Story.Sole.Id);
        assert(std::abs(Out.Bus.y-R.Bus.y)<.0002&&std::abs(Out.Bus.marketHeight-R.Bus.marketHeight)<.0002);
        assert(Out.Story.Spare.Log==R.Story.Spare.Log);
        if(R.Story.Spare.Ready())assert(Out.Story.Spare.Id==R.Story.Spare.Id);
        assert(std::abs(R.Bus.ferry-Out.Bus.ferry)<.0002);
        assert(Out.Story.Cot.Log==R.Story.Cot.Log);
        if(R.Story.Cot.Ready())assert(Out.Story.Cot.Id==R.Story.Cot.Id);
        for(int I=0;I<2;++I){
            assert(std::abs(R.Bus.worksHeight[I]-Out.Bus.worksHeight[I])<.0002);
            assert(std::abs(R.Bus.worksGate[I]-Out.Bus.worksGate[I])<.0002);
        }
        assert(R.Bus.worksLevel==Out.Bus.worksLevel);
        assert(Out.Story.Reed.Log==R.Story.Reed.Log);
        if(R.Story.Reed.Ready())assert(Out.Story.Reed.Id==R.Story.Reed.Id);
        assert(std::abs(Out.Bus.reed-R.Bus.reed)<.0002);
        assert(R.Story.Place.Log==Out.Story.Place.Log);
        if(R.Story.Place.Ready())assert(R.Story.Place.Id==Out.Story.Place.Id);
        assert(R.Story.Meridian.Log==Out.Story.Meridian.Log);
        if(R.Story.Meridian.Ready())assert(R.Story.Meridian.Id==Out.Story.Meridian.Id);
        assert(Out.Bus.westShut==Out.Story.Meridian.Closed());
        return Out;
    }

    void Move(Route87::State& B,int Target){
        assert(B.guide(Target));
        for(int Steps=0;B.target>=0&&Steps<10000;++Steps)B.tick(.025);
        assert(B.target<0&&B.station()==Target);
    }

    std::set<int> Seeds;
    void Visit(const Wake74::Record& R,const Answer96::Run& Run){
        Answer96::Run Copy;
        assert(Run.Ready()&&Answer96::Restore(R.Story.Place,Run.Log,Copy));
        assert(Run.Id==Copy.Id&&Run.Log==Copy.Log);
        const auto& P=Run.Current();
        const auto N=Run.Log.size();
        assert(N<=12&&P.Rooms>=0&&P.Rooms<=2);
        assert((P.Rooms==2)==(N==0||N==4));
        assert((P.Slot>=0)==(N>=2)&&(P.Cycle>=0)==(N>=4));
        if(N>=2)assert(P.Slot==Run.Log[1]-'1');
        if(N>=4)assert(P.Cycle==Run.Log[3]-'1');
        assert(P.Side==(N>=5&&Run.Log[4]=='1'?(N>=6&&Run.Log[5]=='1'?2:1):0));
        assert((P.Decision>0)==(N>=(P.Side==2?11u:10u)));
        assert((P.Promise>0)==Run.Done());
        assert(!Copy.Record(0)&&!Copy.Record(P.Count+1)&&Copy.Id==Run.Id);
        for(const auto* Words:P.Trace)assert(Words&&*Words);
        if(Pages.insert(Run.Id).second){
            auto Saved=R;
            Saved.Story.Meridian=Run;
            Saved.Bus.setWestShut(Run.Closed());
            Move(Saved.Bus,68+Run.NextSite());
            const auto Back=Check(Saved);
            assert(Back.Bus.station()==68+Run.NextSite());
        }
        if(Run.Done()){
            assert(N==(P.Side==2?12u:11u));
            assert(P.Unpicked==3&&!P.Count&&P.Decision<=4&&P.Promise<=2);
            assert(!Answer96::Restore(R.Story.Place,Run.Log+"1",Copy)&&Copy.Id==Run.Id);
            for(int I=0;I<8;++I)assert(bool(Run.ReturnVisit(I))==(I==0||I==4));
            if(P.Decision==1)assert(!P.PrivateRun||P.Side==1||R.Story.Place.Current().Side==2);
            if(P.Decision==4)assert(P.Kept&&P.Side==2&&P.PrivateRun);
            Results.insert(P.Decision);Promises.insert(P.Promise);++Paths;
            return;
        }
        for(int I=0;I<P.Rooms;++I){
            const auto& Row=P.At[I];
            const int Site=Row.Site;
            Scenes.insert(Site);
            assert(Row.Dial==(Site==2||Site==4||Site==6));
            assert(!Copy.Choose(Site,0,1)&&!Copy.Choose(Site,Row.Count+1,1));
            const int Dial=Site==6?Run.Alignment():1;
            if(Site==6){
                assert(P.Unpicked>=0&&P.Unpicked<3&&Dial>=0&&Dial<3);
                for(int J=0;J<3;++J)if(J!=Dial)
                    assert(!Copy.Choose(6,1,J)&&Run.Id==Copy.Id&&Run.Log==Copy.Log);
            }
            for(int K=1;K<=Row.Count;++K){
                auto Next=Run;
                assert(Next.Choose(Site,K,Dial));
                assert(Next.Id==P.Choices[Row.Offset+K-1].Next);
                Visit(R,Next);
            }
        }
    }

    void Begin(const Wake74::Record& R,const Place95::Run& Run){
        const auto& P=Run.Current();
        if(Run.Done()){
            const int Code=P.Decision*1000+P.Promise*100+P.Side*10+int(P.PrivateRun);
            if(!Seeds.insert(Code).second)return;
            auto Next=R;
            Next.Story.Place=Run;
            Next.Story.Meridian={};
            assert(Answer96::Restore(Run,"",Next.Story.Meridian));
            Next.Bus.setWestShut(Next.Story.Meridian.Closed());
            Visit(Next,Next.Story.Meridian);
        }
        for(int K=1;K<=P.Count;++K){
            auto N=Run;
            assert(N.Record(K));
            Begin(R,N);
        }
    }
}
int main(){
    assert(std::string(Wake74::CurrentSlot(false))=="Answer96.case");
    assert(std::string(Wake74::CurrentSlot(true))=="Answer96.sample");
    Directory Files;
    Files.Names={"Place95.case","Place95.sample.previous","Reed94.sample"};
    for(bool Sample:{false,true}){
        const auto File=Wake74::SourceSlot(Files,Sample,[](const char* Path){return std::string(Path);});
        assert(File==(Sample?"Place95.sample.previous":"Place95.case"));
    }
    auto Seed=Campaign("11111111");
    GannetService::Berth(Seed.Car,1);
    auto Sample=Seed;
    assert(Towels74::MorningSample(Sample.Story)&&!Towels74::MorningSample(Sample.Story));
    assert(Towels74::PlaceSample(Seed.Story));
    for(auto* R:{&Seed,&Sample}){
        R->Feet=Window87::Berth;R->OnRoute=true;
        R->Bus.wet=!R->Morning;R->Bus.x=885.;R->Bus.reedPhase=2;R->Bus.reed=750.;
    }
    Begin(Seed,Seed.Story.Place);
    assert(Scenes.size()==8&&Results.size()==4&&Promises.size()==2);
    assert(Sample.Story.Meridian.Choose(0,1,0));
    auto& B=Sample.Bus;
    B.x=943.;B.z=-12.8;
    assert(B.towerInside()&&B.towerFloor(2));
    for(int I=0;I<45;++I)B.tick(.025);
    assert(B.towerRising()&&B.save().size()==88);
    auto Mid=Check(Sample);
    assert(Mid.Story.Meridian.NextSite()==2);
    for(int I=0;I<400;++I)Mid.Bus.tick(.025);
    assert(Mid.Bus.towerLevel==2&&!Mid.Bus.towerRising());
    auto Bad=Check(Mid);
    Bad.Story.Meridian.Log+="9";
    assert(Wake74::Write(Bad).empty());
    std::cout<<Seeds.size()<<" prior states, "<<Paths<<" histories, "<<Pages.size()<<" pages and three floors\n";
}
