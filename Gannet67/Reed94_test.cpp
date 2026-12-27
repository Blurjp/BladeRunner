// From Gannet67, run g++ -std=c++17 -O2 Reed94_test.cpp -o reed94 && ./reed94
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
        return Out;
    }

    void Move(Route87::State& B,int Target){
        assert(B.guide(Target));
        for(int Steps=0;B.target>=0&&Steps<10000;++Steps)B.tick(.025);
        assert(B.target<0&&B.station()==Target);
    }

    void Visit(const Wake74::Record& R,const Reed94::Run& Run){
        Reed94::Run Copy;
        assert(Run.Ready()&&Reed94::Restore(R.Story.Cot,Run.Log,Copy));
        assert(Run.Id==Copy.Id&&Run.Log==Copy.Log);
        const auto& P=Run.Current();
        const int N=int(Run.Log.size());
        assert(N<=10&&P.Rooms==(N==10?0:N==1?2:1));
        const int Stencil=P.West?3:5,Pipe=P.West?5:3;
        assert(P.Slot==(N>=Stencil?Run.Log[Stencil-1]-'1':-1));
        assert(P.Cycle==(N>=Pipe?Run.Log[Pipe-1]-'1':-1));
        assert(P.Kept==(N>=2&&Run.Log[1]=='1'));
        assert(P.PrivateRun==(N>=6&&Run.Log[5]=='1'));
        assert((P.Decision>0)==(N>=9)&&(P.Promise>0)==(N==10));
        assert(!Copy.Record(0)&&!Copy.Record(P.Count+1)&&Copy.Log==Run.Log);
        for(const auto* Words:P.Trace)assert(Words&&*Words);
        if(Pages.insert(Run.Id).second){
            auto Saved=R;
            Saved.Story.Reed=Run;
            Move(Saved.Bus,52+Run.NextSite());
            const auto Back=Check(Saved);
            assert(Back.Bus.station()==52+Run.NextSite());
        }
        if(Run.Done()){
            assert(!P.Count&&P.Decision<=4&&P.Promise<=2);
            assert(!Reed94::Restore(R.Story.Cot,Run.Log+"1",Copy)&&Copy.Log==Run.Log);
            for(int I=0;I<8;++I)assert(bool(Run.ReturnVisit(I))==(I==1||I==3));
            Results.insert(P.Decision);Promises.insert(P.Promise);++Paths;
            return;
        }
        for(int I=0;I<P.Rooms;++I){
            const auto& Row=P.At[I];
            const int Site=Row.Site;
            Scenes.insert(Site);
            assert(Row.Dial==(Site==2||Site==4||Site==7));
            assert(!Copy.Choose(Site,0,705.,true,0)&&!Copy.Choose(Site,Row.Count+1,705.,true,0));
            const int Angle=Site==7?(P.Slot+P.Cycle+1)%3:0;
            if(Site==7)assert(!Copy.Choose(Site,1,705.,true,(Angle+1)%3));
            if(Site==4)assert(!Copy.Choose(Site,2,720.,true,0));
            for(int K=1;K<=Row.Count;++K){
                auto Next=Run;
                assert(Next.Choose(Site,K,705.,true,Angle));
                assert(Next.Id==P.Choices[Row.Offset+K-1].Next);
                Visit(R,Next);
            }
        }
    }
}

int main(){
    assert(std::string(Wake74::CurrentSlot(false))=="Answer96.case");
    assert(std::string(Wake74::CurrentSlot(true))=="Answer96.sample");
    Directory Files;
    Files.Names={"Bed93.case","Bed93.sample.previous","Key92.sample"};
    for(bool Sample:{false,true}){
        const auto File=Wake74::SourceSlot(Files,Sample,[](const char* Path){return std::string(Path);});
        assert(File==(Sample?"Bed93.sample.previous":"Bed93.case"));
    }
    assert(Reed94::InRange(720.,false)&&!Reed94::InRange(720.,true));
    auto Seed=Campaign("11111111");
    GannetService::Berth(Seed.Car,1);
    assert(Towels74::ReedSample(Seed.Story)&&!Towels74::ReedSample(Seed.Story));
    assert(Seed.Story.Cot.Done()&&Seed.Story.Cot.Current().Decision==1&&Seed.Story.Reed.ActiveAt(0));
    Seed.Feet=Window87::Berth;Seed.OnRoute=true;
    Seed.Bus.wet=!Seed.Morning;Seed.Bus.x=622.1;
    auto Sample=Check(Seed);
    const char* Prior[]={"1111211111","1111211121","1111211131","1111212141"};
    for(int Decision=1;Decision<=4;++Decision)for(int Promise=1;Promise<=2;++Promise){
        auto R=Seed;
        std::string Story=Prior[Decision-1];Story.back()=char('0'+Promise);
        assert(Bed93::Restore(R.Story.Spare,Story,R.Story.Cot));
        assert(R.Story.Cot.Done()&&R.Story.Cot.Current().Decision==Decision&&R.Story.Cot.Current().Promise==Promise);
        R.Story.Reed={};
        auto Old=Check(R);
        assert(Old.Story.Reed.ActiveAt(0));
        Visit(Old,Old.Story.Reed);
    }
    assert(Pages.size()==2468&&Pages.size()==std::size(Reed94::Pages)&&Paths==23232);
    assert(Scenes.size()==8&&Results.size()==4&&Promises.size()==2);
    Move(Sample.Bus,55);
    assert(Sample.Bus.reedAboard()&&Sample.Bus.reedUse());
    Sample.Bus.tick(10.9);
    auto Mid=Check(Sample);
    assert(Mid.Bus.save().size()==80&&Mid.Bus.reedMoving()&&Mid.Bus.reedDoor==0.);
    assert(Reed94::InRange(Mid.Bus.reed,true));
    Move(Mid.Bus,59);
    auto End=Check(Mid);
    assert(End.Bus.reed==750.);
    End.Story.Reed.Log+="9";
    assert(Wake74::Write(End).empty());
    std::cout<<Paths<<" histories, "<<Pages.size()<<" pages and the causeway\n";
}
