// From Gannet67, run g++ -std=c++17 -O2 Sole91_test.cpp -o sole91 && ./sole91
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
        return Out;
    }

    void Move(Route87::State& B,int Target){
        assert(B.guide(Target));
        for(int Steps=0;B.target>=0&&Steps<10000;++Steps)B.tick(.025);
        assert(B.target<0&&B.station()==Target);
    }

    void Visit(const Wake74::Record& R,const Sole91::Run& Run){
        Sole91::Run Copy;
        assert(Run.Ready()&&Sole91::Restore(R.Story.Reel,Run.Log,Copy)&&Copy.Id==Run.Id);
        const auto& P=Run.Current();
        const int N=int(Run.Log.size());
        assert(N>=0&&N<=9&&P.Rooms==(N==9?0:N==3?2:1));
        assert((P.Slot>=0)==(N>=6)&&(P.Decision>0)==(N>=8)&&(P.Promise>0)==(N==9));
        assert(P.Worked==(N>=1&&Run.Log[0]=='1'));
        assert(P.Kept==(N>=1&&P.Worked==(R.Story.Reel.Current().Promise==1)));
        assert(P.Slot==(N>=6?Run.Log[5]-'1':-1));
        assert(!Copy.Record(0)&&!Copy.Record(P.Count+1)&&Copy.Log==Run.Log);
        for(const auto* Words:P.Trace)assert(Words&&*Words);
        if(Pages.insert(Run.Id).second){
            auto Saved=R;
            Saved.Story.Sole=Run;
            Move(Saved.Bus,28+Run.NextSite());
            auto Back=Check(Saved);
            assert(Back.Bus.station()==28+Run.NextSite());
            assert(Back.Bus.marketLevel==int(Run.NextSite()>=3&&Run.NextSite()<=6));
        }
        if(Run.Done()){
            assert(P.Count==0&&P.Decision<=4&&P.Promise<=2);
            assert(!Sole91::Restore(R.Story.Reel,Run.Log+"1",Copy));
            assert(Copy.Log==Run.Log);
            for(int I=0;I<7;++I)assert(bool(Run.ReturnVisit(I))==(I==1||I==5));
            Results.insert(P.Decision);Promises.insert(P.Promise);++Paths;
            return;
        }
        assert(!Run.ReturnVisit(1)&&!Run.ReturnVisit(5));
        int Offset=0;
        const int Order[]={0,P.Worked?3:2,P.Worked?2:3,-1,-1,4,2,6,7};
        for(int I=0;I<P.Rooms;++I){
            const auto& Row=P.At[I];
            const auto Site=Row.Site;
            if(N==3||N==4)assert(Site==1||Site==5);
            else assert(Site==Order[N]);
            assert(Row.Dial==(N==5)&&Row.Offset==Offset&&Row.Count>=2&&Row.Count<=4);
            assert(!Copy.Choose(Site,0,true)&&!Copy.Choose(Site,Row.Count+1,true));
            if(Site==1)assert(!Copy.Choose(1,3,false)&&Copy.Log==Run.Log);
            Scenes.insert(Site);
            for(int J=1;J<=Row.Count;++J){
                auto Next=Run;
                assert(Next.Choose(Site,J,true)&&Next.Id==P.Choices[Offset+J-1].Next);
                assert(Next.Current().Dry==(Site==5?J==1:P.Dry));
                if(N==3)assert(!Next.ActiveAt(Site)&&Next.ActiveAt(6-Site));
                if(N==7&&Next.Current().Decision==4)assert(P.Kept);
                Visit(R,Next);
            }
            Offset+=Row.Count;
        }
        assert(Offset==P.Count);
    }
}

int main(){
    assert(std::string(Wake74::CurrentSlot(false))=="Answer96.case");
    assert(std::string(Wake74::CurrentSlot(true))=="Answer96.sample");
    Directory Files;
    Files.Names={"Reel90.case","Reel90.sample.previous","Towel89.sample"};
    for(bool Sample:{false,true}){
        const auto File=Wake74::SourceSlot(Files,Sample,[](const char* Path){return std::string(Path);});
        assert(File==(Sample?"Reel90.sample.previous":"Reel90.case"));
    }
    auto Seed=Campaign("11111111");
    GannetService::Berth(Seed.Car,1);
    assert(Towels74::SoleSample(Seed.Story));
    assert(!Towels74::SoleSample(Seed.Story));
    assert(Seed.Story.Reel.Done()&&Seed.Story.Reel.Log=="11113141");
    assert(Seed.Story.Sole.ActiveAt(0));
    Seed.Feet=Window87::Berth;Seed.OnRoute=true;
    Seed.Bus.wet=!Seed.Morning;Seed.Bus.x=358.65;
    auto Sample=Check(Seed);
    for(int Decision=1;Decision<=4;++Decision)for(int Promise=1;Promise<=2;++Promise){
        auto R=Seed;
        std::string Prior="11113111";
        Prior[6]=char('0'+Decision);
        Prior[7]=char('0'+Promise);
        assert(Reel90::Restore(R.Story.Towel,Prior,R.Story.Reel));
        assert(R.Story.Reel.Done()&&R.Story.Reel.Current().Decision==Decision&&R.Story.Reel.Current().Promise==Promise);
        R.Story.Sole={};
        auto Old=Check(R);
        assert(Old.Story.Sole.ActiveAt(0));
        Visit(Old,Old.Story.Sole);
    }
    assert(Pages.size()==1333&&Pages.size()==std::size(Sole91::Pages)&&Paths==23944);
    assert(Scenes.size()==8&&Results.size()==4&&Promises.size()==2);
    Sample.Bus.x=366.;
    Sample.Bus.tick(3.,0.,-8.05);
    assert(Sample.Bus.marketRamp()&&std::abs(Sample.Bus.y+2.2)<.0001);
    auto Ramp=Check(Sample);
    Ramp.Bus.tick(3.,0.,-7.5);
    Ramp.Bus.tick(10.,28.,0.);
    assert(Ramp.Bus.marketCall()&&Ramp.Bus.marketLevel==1);
    assert(Ramp.Bus.marketSummon());
    Ramp.Bus.tick(2.6);
    auto Lower=Check(Ramp);
    assert(Lower.Bus.marketRising()&&!Lower.Bus.marketInside()&&std::abs(Lower.Bus.y+4.4)<.0001);
    Lower.Bus.tick(2.7);
    Lower.Bus.tick(1.,0.,-3.45);
    assert(Lower.Bus.marketInside()&&Lower.Bus.marketFloor(0));
    Lower.Bus.tick(2.6);
    auto Mid=Check(Lower);
    assert(Mid.Bus.marketInside()&&Mid.Bus.marketGate==0&&std::abs(Mid.Bus.y+2.2)<.0001);
    assert(Mid.Bus.save().size()==49);
    Mid.Bus.tick(3.);
    assert(!Mid.Bus.marketRising()&&Mid.Bus.marketLevel==0&&Mid.Bus.marketGate==1);
    Move(Mid.Bus,28);
    auto& Claim=Mid.Story.Sole;
    assert(Claim.Choose(0,1,false)&&Claim.Choose(3,1,false)&&Claim.Choose(2,1,false));
    Move(Mid.Bus,29);
    assert(!Claim.Choose(1,3,false)&&Claim.Choose(1,3,true));
    Mid.Morning=true;Mid.Bus.wet=false;
    auto Dry=Check(Mid);
    auto& C=Dry.Story.Sole;
    assert(C.Log=="1115"&&C.Choose(5,1,false)&&C.Choose(4,3,false)&&C.Choose(2,2,false));
    assert(C.Choose(6,4,false)&&C.Choose(7,2,false));
    Move(Dry.Bus,35);
    assert(Check(Dry).Story.Sole.Done());
    auto Broken=Dry;Broken.Story.Sole.Log+="1";
    assert(Wake74::Write(Broken).empty());
    Broken=Dry;Broken.Story.Reel.Log.clear();
    assert(Wake74::Write(Broken).empty());
    std::cout<<Paths<<" histories, "<<Pages.size()<<" pages, ramp and lift saves\n";
}
