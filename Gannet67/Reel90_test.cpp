// From Gannet67, run g++ -std=c++17 -O2 Reel90_test.cpp -o reel90 && ./reel90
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
        return Out;
    }

    void Move(Route87::State& B,int Target){
        assert(B.guide(Target));
        for(int Steps=0;B.target>=0&&Steps<10000;++Steps)B.tick(.025);
        assert(B.target<0&&B.station()==Target);
    }

    void Visit(const Wake74::Record& R,const Reel90::Run& Cut){
        Reel90::Run Copy;
        assert(Cut.Ready()&&Reel90::Restore(R.Story.Towel,Cut.Log,Copy)&&Cut.Id==Copy.Id);
        const auto& P=Cut.Current();
        const int N=int(Cut.Log.size());
        assert(N>=0&&N<=8&&P.Rooms==(N<8?1:0));
        assert((P.Slot>=0)==(N>=5)&&(P.Decision>0)==(N>=7)&&(P.Promise>0)==(N==8));
        assert(P.Boarded==(N>=1&&Cut.Log[0]=='1'));
        assert(P.Kept==(N>=1&&P.Boarded==(R.Story.Towel.Current().Promise==1)));
        assert(P.Lit==(N>=4&&Cut.Log[3]=='1'));
        assert(P.Slot==(N>=5?Cut.Log[4]-'1':-1));
        assert(!Copy.Record(0)&&!Copy.Record(P.Count+1)&&Copy.Log==Cut.Log);
        for(const auto* Words:P.Trace)assert(Words&&*Words);
        if(Pages.insert(Cut.Id).second){
            auto Example=R;
            Example.Story.Reel=Cut;
            Move(Example.Bus,21+Cut.NextSite());
            auto Back=Check(Example);
            assert(Back.Bus.station()==21+Cut.NextSite());
        }
        if(Cut.Done()){
            assert(P.Count==0&&P.Decision<=4&&P.Promise<=2);
            assert(!Reel90::Restore(R.Story.Towel,Cut.Log+"1",Copy));
            assert(Copy.Log==Cut.Log);
            for(int I=0;I<6;++I)assert(bool(Cut.ReturnVisit(I))==(I==0||I==1||I==4));
            Results.insert(P.Decision);Promises.insert(P.Promise);++Paths;
            return;
        }
        assert(!Cut.ReturnVisit(0)&&!Cut.ReturnVisit(4));
        const int Site=Cut.NextSite();
        const int Order[]={0,P.Boarded?1:3,P.Boarded?2:3,5,4,5,5,6};
        assert(Site==Order[N]);
        Scenes.insert(Site);
        const auto* Row=Cut.At(Site);
        assert(Row&&Row->Dial==(N==4)&&Row->Offset==0&&Row->Count==P.Count&&P.Count>=2&&P.Count<=4);
        assert(!Copy.Choose((Site+1)%7,1));
        for(int J=1;J<=P.Count;++J){
            auto Next=Cut;
            assert(Next.Choose(Site,J)&&Next.Id==P.Choices[J-1].Next);
            if(N==6&&Next.Current().Decision==1)assert(P.Lit);
            if(N==6&&Next.Current().Decision==4)assert(P.Kept);
            Visit(R,Next);
        }
    }
}

int main(){
    assert(std::string(Wake74::CurrentSlot(false))=="Answer96.case");
    assert(std::string(Wake74::CurrentSlot(true))=="Answer96.sample");
    Directory Files;
    Files.Names={"Towel89.case","Towel89.sample.previous","Signature88.sample"};
    for(bool Sample:{false,true}){
        const auto File=Wake74::SourceSlot(Files,Sample,[](const char* Path){return std::string(Path);});
        assert(File==(Sample?"Towel89.sample.previous":"Towel89.case"));
    }
    auto Seed=Campaign("11111111");
    GannetService::Berth(Seed.Car,1);
    assert(Towels74::ReelSample(Seed.Story));
    assert(!Towels74::ReelSample(Seed.Story));
    assert(Seed.Story.Towel.Done()&&Seed.Story.Towel.Log=="11112141");
    assert(Seed.Story.Reel.ActiveAt(0));
    Seed.Feet=Window87::Berth;Seed.OnRoute=true;
    Seed.Bus.wet=!Seed.Morning;Seed.Bus.x=258.75;
    auto Sample=Check(Seed);
    for(int Decision=1;Decision<=4;++Decision)for(int Promise=1;Promise<=2;++Promise){
        auto R=Seed;
        std::string Prior="11112111";
        Prior[6]=char('0'+Decision);
        Prior[7]=char('0'+Promise);
        assert(Towel89::Restore(R.Story.Signature,Prior,R.Story.Towel));
        assert(R.Story.Towel.Done()&&R.Story.Towel.Current().Decision==Decision);
        assert(R.Story.Towel.Current().Promise==Promise);
        R.Story.Reel={};
        auto Old=Check(R);
        assert(Old.Story.Reel.ActiveAt(0));
        Visit(Old,Old.Story.Reel);
    }
    assert(Pages.size()==620&&Pages.size()==std::size(Reel90::Pages)&&Paths==3852);
    assert(Scenes.size()==7&&Results.size()==4&&Promises.size()==2);
    assert(Sample.Story.Reel.Choose(0,1));
    Move(Sample.Bus,22);
    assert(Sample.Bus.depart());
    Sample.Bus.tick(7.9);
    assert(Sample.Bus.onTram()&&Sample.Bus.tramMoving()&&Sample.Bus.save().size()==41);
    auto Mid=Check(Sample);
    assert(Mid.Story.Reel.ActiveAt(1)&&std::abs(Mid.Bus.x-Mid.Bus.rail+3.)<1.e-6);
    assert(Mid.Story.Reel.Choose(1,1));
    Move(Mid.Bus,23);
    assert(Mid.Story.Reel.Choose(2,1));
    Move(Mid.Bus,26);
    assert(Mid.Bus.rail==344.&&!Mid.Bus.onTram());
    assert(Mid.Story.Reel.Choose(5,1));
    Move(Mid.Bus,25);
    auto Power=Check(Mid);
    assert(Power.Story.Reel.Current().Lit&&Power.Story.Reel.Slot()==1);
    assert(Power.Story.Reel.Choose(4,3));
    Move(Power.Bus,26);
    assert(Power.Story.Reel.Choose(5,1)&&Power.Story.Reel.Choose(5,4));
    Move(Power.Bus,27);
    assert(Power.Story.Reel.Choose(6,2)&&Check(Power).Story.Reel.Done());
    auto Broken=Power;
    Broken.Story.Reel.Log+="1";
    assert(Wake74::Write(Broken).empty());
    Broken=Power;Broken.Story.Towel.Log.clear();
    assert(Wake74::Write(Broken).empty());
    std::cout<<Paths<<" histories, "<<Pages.size()<<" pages, moving and parked saves\n";
}
