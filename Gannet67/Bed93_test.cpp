// From Gannet67, run g++ -std=c++17 -O2 Bed93_test.cpp -o bed93 && ./bed93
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
        return Out;
    }

    void Move(Route87::State& B,int Target){
        assert(B.guide(Target));
        for(int Steps=0;B.target>=0&&Steps<10000;++Steps)B.tick(.025);
        assert(B.target<0&&B.station()==Target);
    }

    void Visit(const Wake74::Record& R,const Bed93::Run& Run){
        Bed93::Run Copy;
        assert(Run.Ready()&&Bed93::Restore(R.Story.Spare,Run.Log,Copy));
        assert(Copy.Id==Run.Id&&Copy.Log==Run.Log);
        const auto& P=Run.Current();
        const int N=int(Run.Log.size());
        assert(N<=10&&P.Rooms==(N==10?0:1));
        const int Pane=P.West?3:5,Film=P.West?5:3;
        assert(P.Slot==(N>=Pane?Run.Log[Pane-1]-'1':-1));
        assert(P.Cycle==(N>=Film?Run.Log[Film-1]-'1':-1));
        assert(P.West==(N>0&&Run.Log.front()=='1'));
        assert(P.Kept==(N>0&&P.West==(R.Story.Spare.Current().Promise==1)));
        assert(P.PrivateBed==(N>=7&&Run.Log[6]=='1'));
        assert((P.Decision>0)==(N>=9)&&(P.Promise>0)==(N==10));
        assert(!Copy.Record(0)&&!Copy.Record(P.Count+1)&&Copy.Log==Run.Log);
        for(const auto* Words:P.Trace)assert(Words&&*Words);
        if(Pages.insert(Run.Id).second){
            auto Saved=R;
            Saved.Story.Cot=Run;
            Move(Saved.Bus,44+Run.NextSite());
            const auto Back=Check(Saved);
            assert(Back.Bus.station()==44+Run.NextSite());
            assert(Back.Bus.worksLevel==int(Run.NextSite()>=5));
        }
        if(Run.Done()){
            assert(!P.Count&&P.Decision<=4&&P.Promise<=2);
            assert(!Bed93::Restore(R.Story.Spare,Run.Log+"1",Copy)&&Copy.Log==Run.Log);
            for(int I=0;I<8;++I)assert(bool(Run.ReturnVisit(I))==(I==1||I==3));
            Results.insert(P.Decision);Promises.insert(P.Promise);++Paths;
            return;
        }
        const int Order[]={0,P.West?1:3,P.West?2:4,P.West?3:1,P.West?4:2,5,6,3,7,6};
        const auto& Row=P.At[0];
        const int Site=Row.Site;
        assert(Site==Order[N]&&Row.Dial==(Site==2));
        assert(P.Count==Row.Count&&P.Count>=2&&P.Count<=4&&Row.Offset==0);
        assert(!Copy.Choose(Site,0,.1,0)&&!Copy.Choose(Site,P.Count+1,.1,0));
        const int Angle=Site==5?Bed93::Turns(P.Slot,P.Cycle):0;
        if(Site==5){
            for(int I=0;I<3;++I){
                assert(Run.Matches(I)==((P.Slot+I)%3==P.Cycle));
                if(I!=Angle)assert(!Copy.Choose(5,1,.1,I)&&Copy.Log==Run.Log);
            }
        }
        Scenes.insert(Site);
        for(int J=1;J<=Row.Count;++J){
            auto Next=Run;
            if(Site==4)assert(!Next.Choose(4,J,(J%3+.5)/3.,0)&&Next.Log==Run.Log);
            assert(Next.Choose(Site,J,(J-.5)/3.,Angle)&&Next.Id==P.Choices[J-1].Next);
            Visit(R,Next);
        }
    }
}
int main(){
    assert(std::string(Wake74::CurrentSlot(false))=="Answer96.case");
    assert(std::string(Wake74::CurrentSlot(true))=="Answer96.sample");
    Directory Files;
    Files.Names={"Key92.case","Key92.sample.previous","Sole91.sample"};
    for(bool Sample:{false,true}){
        const auto File=Wake74::SourceSlot(Files,Sample,[](const char* Path){return std::string(Path);});
        assert(File==(Sample?"Key92.sample.previous":"Key92.case"));
    }
    assert(Bed93::Step(0.)==0&&Bed93::Step(1./3.)==1&&Bed93::Step(2./3.)==2&&Bed93::Step(1.)==-1);
    auto Seed=Campaign("11111111");
    GannetService::Berth(Seed.Car,1);
    assert(Towels74::BedSample(Seed.Story)&&!Towels74::BedSample(Seed.Story));
    assert(Seed.Story.Spare.Done()&&Seed.Story.Spare.Log=="111121111");
    assert(Seed.Story.Cot.ActiveAt(0));
    Seed.Feet=Window87::Berth;Seed.OnRoute=true;
    Seed.Bus.wet=!Seed.Morning;Seed.Bus.x=544.1;
    auto Sample=Check(Seed);
    for(int Decision=1;Decision<=4;++Decision)for(int Promise=1;Promise<=2;++Promise){
        auto R=Seed;
        auto Prior=R.Story.Spare.Log;
        Prior[7]=char('0'+Decision);Prior[8]=char('0'+Promise);
        assert(Key92::Restore(R.Story.Sole,Prior,R.Story.Spare));
        assert(R.Story.Spare.Done()&&R.Story.Spare.Current().Decision==Decision&&R.Story.Spare.Current().Promise==Promise);
        R.Story.Cot={};
        auto Old=Check(R);
        assert(Old.Story.Cot.ActiveAt(0));
        Visit(Old,Old.Story.Cot);
    }
    assert(Pages.size()==3218&&Pages.size()==std::size(Bed93::Pages)&&Paths==19728);
    assert(Scenes.size()==8&&Results.size()==4&&Promises.size()==2);
    auto& B=Sample.Bus;
    B.x=568.;B.z=-12.67;
    B.tick(1.,0.,-1.2);
    assert(!B.worksFloor(1));
    B.tick(1.,0.,-1.7);
    assert(B.worksInside()==0&&B.worksFloor(1));
    B.tick(2.6);
    auto Mid=Check(Sample);
    assert(Mid.Bus.save().size()==72&&Mid.Bus.worksRising(0));
    assert(std::abs(Mid.Bus.y-2.2)<.001&&Mid.Bus.worksGate[0]==0.);
    Mid.Bus.tick(3.);
    Move(Mid.Bus,49);
    auto Top=Check(Mid);
    assert(Top.Bus.worksLevel&&Top.Bus.worksHeight[1]==0.);
    Move(Top.Bus,47);
    assert(!Check(Top).Bus.worksLevel);
    assert(Bed93::Restore(Top.Story.Spare,"1111211111",Top.Story.Cot));
    assert(Top.Story.Cot.Done()&&Top.Story.Cot.Current().Decision==1);
    Move(Top.Bus,37);
    auto End=Check(Top);
    assert(End.Story.Cot.ReturnVisit(1));
    auto Broken=End;
    Broken.Story.Cot.Log+="1";
    assert(Wake74::Write(Broken).empty());
    Broken=End;Broken.Story.Spare.Log.clear();
    assert(Wake74::Write(Broken).empty());
    std::cout<<Paths<<" histories, "<<Pages.size()<<" pages and a skybridge\n";
}
