// From Gannet67, run g++ -std=c++17 -O2 Key92_test.cpp -o key92 && ./key92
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
        return Out;
    }

    void Move(Route87::State& B,int Target){
        assert(B.guide(Target));
        for(int Steps=0;B.target>=0&&Steps<10000;++Steps)B.tick(.025);
        assert(B.target<0&&B.station()==Target);
    }

    void Visit(const Wake74::Record& R,const Key92::Run& Run){
        Key92::Run Copy;
        assert(Run.Ready()&&Key92::Restore(R.Story.Sole,Run.Log,Copy));
        assert(Copy.Id==Run.Id&&Copy.Log==Run.Log);
        const auto& P=Run.Current();
        const int N=int(Run.Log.size());
        assert(N<=9&&P.Rooms==(N==9?0:1));
        const int Tuned=P.Studio?5:3;
        assert(P.Slot==(N>=Tuned?Run.Log[Tuned-1]-'1':-1));
        assert(P.Studio==(N>0&&Run.Log[0]=='1'));
        assert(P.Kept==(N>0&&P.Studio==(R.Story.Sole.Current().Promise==1)));
        assert((P.Decision>0)==(N>=8)&&(P.Promise>0)==(N==9));
        assert(!Copy.Record(0)&&!Copy.Record(P.Count+1)&&Copy.Log==Run.Log);
        for(const auto* Words:P.Trace)assert(Words&&*Words);
        if(Pages.insert(Run.Id).second){
            auto Saved=R;
            Saved.Story.Spare=Run;
            Move(Saved.Bus,36+Run.NextSite());
            auto Back=Check(Saved);
            assert(Back.Bus.station()==36+Run.NextSite());
        }
        if(Run.Done()){
            assert(!P.Count&&P.Decision<=4&&P.Promise<=2);
            assert(!Key92::Restore(R.Story.Sole,Run.Log+"1",Copy)&&Copy.Log==Run.Log);
            for(int I=0;I<8;++I)assert(bool(Run.ReturnVisit(I))==(I==2||I==3));
            Results.insert(P.Decision);Promises.insert(P.Promise);++Paths;
            return;
        }
        const int Order[]={0,P.Studio?1:3,P.Studio?2:4,P.Studio?3:1,P.Studio?4:2,5,6,7,7};
        const auto& Row=P.At[0];
        const int Site=Row.Site;
        assert(Site==Order[N]&&Row.Dial==(Site==4));
        assert(P.Count==Row.Count&&P.Count>=2&&P.Count<=4&&Row.Offset==0);
        assert(!Copy.Choose(Site,0,480.)&&!Copy.Choose(Site,P.Count+1,480.));
        if(Site==4){
            for(double X:{449.,461.999,500.001,513.})assert(!Copy.Choose(4,2,X)&&Copy.Log==Run.Log);
        }
        Scenes.insert(Site);
        for(int J=1;J<=Row.Count;++J){
            auto Next=Run;
            assert(Next.Choose(Site,J,481.)&&Next.Id==P.Choices[J-1].Next);
            assert(Next.Current().Muted==(Site==2?J==1:P.Muted));
            Visit(R,Next);
        }
    }
}
int main(){
    assert(std::string(Wake74::CurrentSlot(false))=="Answer96.case");
    assert(std::string(Wake74::CurrentSlot(true))=="Answer96.sample");
    Directory Files;
    Files.Names={"Sole91.case","Sole91.sample.previous","Reel90.sample"};
    for(bool Sample:{false,true}){
        const auto File=Wake74::SourceSlot(Files,Sample,[](const char* Path){return std::string(Path);});
        assert(File==(Sample?"Sole91.sample.previous":"Sole91.case"));
    }
    auto Seed=Campaign("11111111");
    GannetService::Berth(Seed.Car,1);
    assert(Towels74::KeySample(Seed.Story)&&!Towels74::KeySample(Seed.Story));
    assert(Seed.Story.Sole.Done()&&Seed.Story.Sole.Log=="111513241");
    assert(Seed.Story.Spare.ActiveAt(0));
    Seed.Feet=Window87::Berth;Seed.OnRoute=true;
    Seed.Bus.wet=!Seed.Morning;Seed.Bus.x=421.05;
    auto Sample=Check(Seed);
    for(int Decision=1;Decision<=4;++Decision)for(int Promise=1;Promise<=2;++Promise){
        auto R=Seed;
        auto Prior=R.Story.Sole.Log;
        Prior[7]=char('0'+Decision);Prior[8]=char('0'+Promise);
        assert(Sole91::Restore(R.Story.Reel,Prior,R.Story.Sole));
        assert(R.Story.Sole.Done()&&R.Story.Sole.Current().Decision==Decision&&R.Story.Sole.Current().Promise==Promise);
        R.Story.Spare={};
        auto Old=Check(R);
        assert(Old.Story.Spare.ActiveAt(0));
        Visit(Old,Old.Story.Spare);
    }
    assert(Pages.size()==1567&&Pages.size()==std::size(Key92::Pages)&&Paths==7096);
    assert(Scenes.size()==8&&Results.size()==4&&Promises.size()==2);
    auto& Case=Sample.Story.Spare;
    for(int Site=0;Site<=3;++Site){
        Move(Sample.Bus,36+Site);
        assert(Case.Choose(Site,1,Sample.Bus.ferry));
    }
    Move(Sample.Bus,40);
    assert(!Case.Choose(4,2,Sample.Bus.ferry)&&Sample.Bus.depart());
    Sample.Bus.tick(8.9);
    auto Mid=Check(Sample);
    assert(Mid.Bus.save().size()==57&&Mid.Bus.onFerry()&&Mid.Bus.ferryMoving());
    assert(Mid.Bus.station()==40&&Mid.Story.Spare.Choose(4,2,Mid.Bus.ferry));
    Mid.Bus.tick(9.);
    auto Land=Check(Mid);
    assert(Land.Bus.ferry==513.&&Land.Story.Spare.Slot()==1);
    for(int Site=5;Site<=7;++Site){
        Move(Land.Bus,36+Site);
        assert(Land.Story.Spare.Choose(Site,1,Land.Bus.ferry));
    }
    assert(Land.Story.Spare.Choose(7,2,513.));
    auto Final=Check(Land);
    assert(Final.Story.Spare.Done()&&Final.Story.Spare.Current().Decision==1);
    auto Broken=Final;
    Broken.Story.Spare.Log+="1";
    assert(Wake74::Write(Broken).empty());
    Broken=Final;Broken.Story.Sole.Log.clear();
    assert(Wake74::Write(Broken).empty());
    Move(Final.Bus,30);
    assert(Check(Final).Story.Spare.ReturnVisit(2));
    std::cout<<Paths<<" histories, "<<Pages.size()<<" pages and a crossing\n";
}
