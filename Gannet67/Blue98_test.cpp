// From Gannet67, run g++ -std=c++17 -O2 Blue98_test.cpp -o blue98 && ./blue98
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

    std::set<int> Seeds,Pages,Scenes,Results,Promises,Sides,Settings;
    std::set<std::string> Replies[2];
    int Paths=0,Orders[4]={},Invitations[2]={},Towels[3]={};

    Wake74::Record Check(const Wake74::Record& R){
        const auto Text=Wake74::Write(R);
        Wake74::Record Out;
        assert(!Text.empty()&&Wake74::Read(Text,Out,true));
        assert(Text==Wake74::Write(Out)&&Out.OnRoute&&R.OnRoute&&R.Bus.target==Out.Bus.target);
        assert(Out.Story.Meridian.Log==R.Story.Meridian.Log&&Out.Story.Spindle.Log==R.Story.Spindle.Log);
        assert(Out.Story.Spindle.Id==R.Story.Spindle.Id&&Out.Bus.westShut==Out.Story.Meridian.Closed());
        assert(Out.Story.Rill.Id==R.Story.Rill.Id&&Out.Story.Rill.Log==R.Story.Rill.Log);
        assert(Out.Bus.save()==R.Bus.save()&&R.Bus.station()==Out.Bus.station());
        assert(Out.Bus.rillLevel==R.Bus.rillLevel&&Out.Bus.rillFrom==R.Bus.rillFrom&&Out.Bus.rillTo==R.Bus.rillTo);
        assert(std::abs(Out.Bus.y-R.Bus.y)<.0002&&std::abs(Out.Bus.launch-R.Bus.launch)<.0002);
        assert(std::abs(Out.Bus.rillGate-R.Bus.rillGate)<.00002&&std::abs(Out.Bus.rillHeight-R.Bus.rillHeight)<.00002);
        return Out;
    }

    void Move(Route87::State& B,int Target){
        assert(B.guide(Target));
        for(int Steps=0;B.target>=0&&Steps<24000;++Steps)B.tick(.025);
        assert(B.target<0&&B.station()==Target);
    }

    void SharedRide98(const Wake74::Record& Source){
        const int Step=int(Source.Story.Rill.Margin.size());
        const int Origin=Step==16?91:87,Goal=Step==16?87:91;
        for(bool Away:{false,true})for(double Dt:{.0125,.03,.05}){
            auto R=Source;
            auto& B=R.Bus;
            Move(B,Origin);
            if(Away){
                B.rillFrom=B.rillTo=1-B.rillLevel;
                B.rillPose();
            }
            assert(B.startEscort98(Step));
            assert(B.save().size()==112);
            R=Check(R);
            auto Bad=R;
            Bad.Story.Rill.Margin.pop_back();
            assert(Wake74::Write(Bad).empty());
            assert(B.guide(Goal));
            bool Rode=false,Resumed=false;
            for(int Frame=1;B.target>=0&&Frame<6000;++Frame){
                const auto Last=B.escortPose98();
                B.tick(Dt);
                const auto P=B.escortPose98();
                if(!P.Visible)continue;
                assert(std::isfinite(P.Yaw)&&P.Distance>=Last.Distance);
                assert(std::hypot(P.X-Last.X,P.Y-Last.Y,P.Z-Last.Z)<Dt*3.5);
                if(P.Y< -10.12&&P.Y> -11.55&&std::abs(P.X-1186.)<1.)assert(B.rillGate>.99);
                const bool Riding=P.Z>.02&&P.Z<4.38;
                if(Riding){Rode=true;assert(std::abs(P.Z-B.rillHeight)<1.e-7);}
                if(Frame==41||(Riding&&!Resumed)){
                    R=Check(R);
                    assert(B.target==Goal);
                    auto Invalid=R;
                    Invalid.Bus.target=92;
                    assert(Wake74::Write(Invalid).empty());
                    const auto Back=B.escortPose98();
                    assert(Back.Visible&&std::abs(P.Distance-Back.Distance)<.00002);
                    assert(std::abs(P.Z-Back.Z)<.0002);
                    if(Riding)Resumed=true;
                }
            }
            assert(Rode&&Resumed&&!B.escortStep98&&B.station()==Goal);
            assert(Check(R).Bus.save().size()<=104);
        }
    }
    int MarginEnds=0;
    void ExploreMargin(const Wake74::Record& Input){
        const auto R=Check(Input);
        const auto& Run=R.Story.Rill;
        assert(Run.Margin==Input.Story.Rill.Margin);
        const auto* Stage=Margin98::Read(Run);
        assert(Stage&&Stage->Hint&&Stage->At(Stage->Target));
        if(Run.Margin.size()==25){
            static std::set<std::string> Tested;
            if(!Tested.insert(Run.Margin.substr(20,1)+Run.Margin.substr(23)).second)return;
        }
        auto Bad=Run;
        assert(!Margin98::Choose(Bad,-1,1)&&!Margin98::Choose(Bad,Stage->Target,3));
        assert(Bad.Margin==Run.Margin);
        auto Broken=R;
        Broken.Story.Rill.Margin+="!";
        assert(Wake74::Write(Broken).empty());
        int Count=0;
        for(const auto& Row:Stage->Panels)for(int K=1;K<=2;++K){
            auto Next=R;
            auto& N=Next.Story.Rill;
            const bool Accepted=Margin98::Choose(N,Row.Site,K);
            assert(Accepted==bool(Row.Options[K-1].Code));
            if(!Accepted)continue;
            ++Count;
            assert(Row.Options[K-1].Label&&N.Margin.size()==Run.Margin.size()+1);
            assert(N.Log==Run.Log&&N.Id==Run.Id);
            ExploreMargin(Next);
        }
        if(Run.Margin.size()==8){
            auto Wet=R;
            assert(Margin98::Choose(Wet.Story.Rill,79,1,true));
            assert(Wet.Story.Rill.Margin.back()=='U');
            ExploreMargin(Wet);
            auto Fake=R;
            Fake.Story.Rill.Margin="#A";
            assert(!Margin98::Read(Fake.Story.Rill));
        }
        if(!MarginEnds&&Run.Margin.size()>=15&&Run.Margin.size()<=17)SharedRide98(R);
        if(Run.Margin.size()==24)++MarginEnds;
        if(Run.Margin.size()==29){
            assert(!Count&&Stage->At(Stage->Target)->Note&&Margin98::Inspect(Run,86)->Note);
            assert(Margin98::Inspect(Run,91)->Note&&!Margin98::Choose(Bad,91,1));
        }else assert(Count>0&&Stage->At(Stage->Target)->Options[0].Code);
    }

    void Visit(const Wake74::Record& R,const Blue98::Run& Run){
        const auto& P=Run.Current();
        const auto N=Run.Log.size();
        assert(N<=12&&P.Label&&*P.Label&&P.Rooms>=0&&P.Rooms<=2);
        assert(P.Side>=0&&P.Side<=2&&P.Slot>=-1&&P.Slot<3&&P.Cycle>=-1&&P.Cycle<3);
        assert(P.Live==R.Story.Spindle.Current().Live);
        const bool Carried=N>=3&&Run.Log[2]=='1';
        const bool Private=N>=4&&Run.Log[3]=='1';
        const bool Returned=N>=5&&Carried&&Private;
        assert(P.PrivateRun==Private&&P.Side==(Returned?2:Carried?1:0));
        const std::size_t Light=Returned?5:4;
        assert(P.Slot==(N>=2?Run.Log[1]-'1':-1));
        assert(P.Cycle==(N>Light?Run.Log[Light]-'1':-1));
        assert(P.Decision==(N>Light+2?Run.Log[Light+2]-'0':0));
        assert((P.Promise>0)==Run.Done()&&Run.Done()==(N==Light+5));
        Blue98::Run Copy;
        assert(Blue98::Restore(R.Story.Spindle,Run.Log,Copy)&&Copy.Id==Run.Id&&Copy.Log==Run.Log);
        assert(!Copy.Record(0)&&!Copy.Record(P.Count+1)&&!Copy.Choose(-1,1,1)&&!Copy.Choose(8,1,1));
        assert(Copy.Log==Run.Log&&Copy.Id==Run.Id);
        if(Pages.insert(Run.Id).second){
            for(const auto* Words:P.Trace)assert(Words&&*Words);
            // Every distinct page must survive a real route checkpoint.
            auto Saved=R;
            Saved.Story.Rill=Run;
            const int Target=84+Run.NextSite();
            Move(Saved.Bus,Target);
            const auto Back=Check(Saved);
            assert(Back.Bus.station()==Target&&Back.Story.Rill.NextSite()==Run.NextSite());
        }
        if(Run.Done()){
            assert(P.Count==0&&P.Decision>=1&&P.Decision<=4&&P.Promise<=2);
            assert(!Blue98::Restore(R.Story.Spindle,Run.Log+"1",Copy));
            assert(Copy.Id==Run.Id&&Copy.Log==Run.Log);
            if(P.Decision==4)assert(P.Side==2);
            assert(Run.NextSite()==(P.West?1:0));
            const std::string Meeting=P.Promise==1?"Meet June at the night lockers.":"Join Omar at the pilot house.";
            assert(P.Trace[4]==Meeting&&P.Trace[Run.NextSite()]==Meeting);
            ++Orders[P.Decision-1];++Invitations[P.Promise-1];++Towels[P.Side];
            for(int I=-1;I<=8;++I){
                const auto* Line=Run.ReturnVisit(I);
                if(I==0||I==1){
                    assert(Line&&*Line);
                    Replies[I].insert(Line);
                    const std::string Reply=Line;
                    assert(Reply.find(P.Promise==1?"lock":I==0?"pilot house":"ferry token")!=std::string::npos);
                    assert(std::string(P.Trace[5]).find(P.Promise==1?"lockers":"bridge")!=std::string::npos);
                }else assert(!Line);
            }
            Results.insert(P.Decision);Promises.insert(P.Promise);Sides.insert(P.Side);
            ++Paths;
            return;
        }
        assert(!Run.ReturnVisit(0)&&!Run.ReturnVisit(1));
        int Count=0;
        for(int I=0;I<P.Rooms;++I){
            const auto& Row=P.At[I];
            const int Site=Row.Site;
            assert(Site>=0&&Site<8&&Row.Actor&&*Row.Actor&&Row.Text&&*Row.Text);
            assert(&Row==Run.At(Site)&&Row.Count>0&&Row.Offset==Count&&Count+Row.Count<=5);
            assert(Row.Dial==(Site==2||Site==5||Site==7));
            Scenes.insert(Site);
            Count+=Row.Count;
            assert(!Copy.Choose(Site,0,1)&&!Copy.Choose(Site,Row.Count+1,1));
            if(Site==6)assert(Row.Count==(P.Side==2?4:3));
            if(Site==7){
                const int Dial=Run.Alignment();
                assert(P.Slot>=0&&P.Cycle>=0&&Dial==(P.Slot+P.Cycle)%3&&Run.Matches(Dial));
                Settings.insert(P.Slot*3+P.Cycle);
                for(int J=-1;J<=3;++J)if(J!=Dial){
                    assert(!Copy.Matches(J)&&!Copy.Choose(Site,1,J));
                    assert(Copy.Id==Run.Id&&Copy.Log==Run.Log);
                }
            }
            for(int K=1;K<=Row.Count;++K){
                auto Next=Run;
                const int Dial=Site==7?Run.Alignment():Row.Dial?K-1:1;
                assert(Next.Choose(Site,K,Dial));
                assert(Next.Log==Run.Log+char('0'+Row.Offset+K));
                const auto& Choice=P.Choices[Row.Offset+K-1];
                assert(Choice.Text&&*Choice.Text&&Next.Id==Choice.Next);
                const auto& After=Next.Current();
                if(!N){
                    assert(After.West==(Site==0));
                    assert(After.Kept==(Site==R.Story.Spindle.Current().Promise-1));
                }
                if(Site==2)assert(After.Slot==K-1);
                if(Site==5)assert(After.Cycle==K-1);
                if(P.Slot>=0)assert(After.Slot==P.Slot);
                if(P.Cycle>=0)assert(After.Cycle==P.Cycle);
                if(P.Decision)assert(After.Decision==P.Decision);
                Visit(R,Next);
            }
        }
        assert(Count==P.Count);
    }

    void Begin(const Wake74::Record& R,const Call97::Run& Run){
        const auto& P=Run.Current();
        if(Run.Done()){
            const int D=P.Decision-1,A=P.Promise-1,L=P.Live?1:0,W=(P.West||P.Side==2)?1:0;
            const int Code=D*8+A*4+L*2+W;
            Blue98::Run First;
            assert(Blue98::Restore(Run,"",First)&&First.Ready()&&!First.Done());
            const int Expected=Blue98::First[D][A][L][W];
            assert(Expected>=0&&Expected<int(std::size(Blue98::Pages))&&First.Id==Expected);
            const auto& Opening=Blue98::Pages[Expected];
            assert(Opening.Rooms==2&&Opening.At[0].Site==A&&Opening.At[1].Site==1-A);
            if(!Seeds.insert(Code).second)return;
            auto Next=R;
            Next.Story.Spindle=Run;
            Next.Story.Rill=First;
            Visit(Next,First);
            return;
        }
        for(int K=1;K<=P.Count;++K){
            auto Next=Run;
            assert(Next.Record(K));
            Begin(R,Next);
        }
    }

    // Supply a correctly formed journal envelope around invalid chapter
    // histories, so the story parser must check the actual sequence of choices.
    void Reject(const std::string& File,const std::string& Suffix,Wake74::Record& Out){
        const auto Mark=File.find('/',File.find('/',5)+1);
        assert(Mark!=std::string::npos);
        auto Body=File.substr(0,Mark)+Suffix+File.substr(Mark,File.size()-Mark-8);
        const auto Before=Wake74::Write(Out);
        assert(!Wake74::Read(Body+Wake74::Footer(Body),Out,true));
        assert(Wake74::Write(Out)==Before);
    }

    void Migrate(const Wake74::Record& Seed,const Wake74::Record& Sample){
        const auto Current=Check(Sample);
        auto Old=Sample;
        Old.Story.Rill={};
        Old.Bus.x=984.;
        const auto File=Wake74::Write(Old);
        Wake74::Record Out;
        assert(!File.empty()&&Wake74::Read(File,Out,true)&&Wake74::Write(Out)==File);
        assert(Out.Story.Rill.Ready()&&Out.Story.Rill.Id==Current.Story.Rill.Id&&Out.Story.Rill.Log.empty());
        assert(Out.Bus.station()==77&&Out.Story.Spindle.Log==Sample.Story.Spindle.Log);
        for(const char* Suffix:{".",".0",".9",".1.",".1x",".1111111111111"})Reject(File,Suffix,Out);
        const auto Prior=Wake74::Write(Seed);
        assert(!Prior.empty()&&Wake74::Read(Prior,Out,true)&&!Out.Story.Rill.Ready());
        Reject(Prior,".1.1",Out);
        auto Incomplete=Current.Story.Rill;
        assert(!Blue98::Restore(Seed.Story.Spindle,"1",Incomplete));
        assert(Incomplete.Id==Current.Story.Rill.Id&&Incomplete.Log.empty());
        auto Bad=Sample;
        assert(Bad.Story.Rill.Record(1));
        Bad.Story.Spindle=Seed.Story.Spindle;
        assert(Wake74::Write(Bad).empty());
        Bad=Sample;Bad.Story.Rill.Log="9";assert(Wake74::Write(Bad).empty());
        Bad=Sample;Bad.Story.Rill.Log="1";assert(Wake74::Write(Bad).empty());
    }

    void Ride(Wake74::Record R){
        bool Resumed=false;
        while(!R.Story.Rill.Done()){
            const int Site=R.Story.Rill.NextSite(),Target=84+Site;
            auto& B=R.Bus;
            assert(B.guide(Target));
            for(int Steps=0;B.target>=0&&Steps<24000;++Steps){
                B.tick(.025);
                if(!Resumed&&B.rillInside()&&B.rillRising()&&B.rillClock>=2.6){
                    assert(B.save().size()==104&&B.rillGate==0.&&std::abs(B.y-2.2)<.07);
                    R=Check(R);
                    assert(B.rillInside()&&B.rillRising()&&!B.rillFloor(0));
                    assert(R.Story.Rill.NextSite()==Site&&B.guide(Target));
                    Resumed=true;
                }
            }
            assert(B.target<0&&B.station()==Target);
            auto& Run=R.Story.Rill;
            if(Site==7){
                const auto Before=Wake74::Write(R);
                assert(!Run.Choose(Site,1,(Run.Alignment()+1)%3));
                assert(Before==Wake74::Write(R));
            }
            const int Key=Site==2||Site==5?2:1;
            assert(Run.Choose(Site,Key,Site==7?Run.Alignment():Key-1));
            R=Check(R);
        }
        assert(Resumed);
        auto Branch=R;
        for(int Choice=1;Choice<=2;++Choice){
            auto History=R.Story.Rill.Log;
            History.back()=char('0'+Choice);
            assert(Blue98::Restore(R.Story.Spindle,History,Branch.Story.Rill));
            const int LastCount=MarginEnds;
            ExploreMargin(Branch);
            assert(MarginEnds-LastCount==1572864);
        }
        for(int I:{0,1}){
            Move(R.Bus,76+I);
            const auto Back=Check(R);
            const auto* Words=Back.Story.Rill.ReturnVisit(I);
            assert(Words&&*Words&&std::string(Words)==R.Story.Rill.ReturnVisit(I));
        }
        Reject(Wake74::Write(R),".1",R);
    }

    void Slots(){
        assert(std::string(Wake74::CurrentSlot(false))=="Blue98.case");
        assert(std::string(Wake74::CurrentSlot(true))=="Blue98.sample");
        Directory Files;
        const auto Source=[&](bool Sample){
            return Wake74::SourceSlot(Files,Sample,[](const char* Path){return std::string(Path);});
        };
        Files.Names={"Call97.case.previous","Call97.sample","Answer96.case","Place95.sample"};
        assert(Source(false)=="Call97.case.previous"&&Source(true)=="Call97.sample");
        Files.Names.insert("Blue98.sample.previous");
        assert(Source(false)=="Call97.case.previous"&&Source(true)=="Blue98.sample.previous");
        Files.Names.insert("Blue98.sample");Files.Names.insert("Blue98.case");
        assert(Source(false)=="Blue98.case"&&Source(true)=="Blue98.sample");
    }
}

int main(){
    Slots();
    auto Seed=Campaign("11111111");
    GannetService::Berth(Seed.Car,1);
    auto Sample=Seed;
    assert(Towels74::BlueSample(Sample.Story)&&!Towels74::BlueSample(Sample.Story));
    assert(Towels74::SoundSample(Seed.Story));
    for(auto* R:{&Seed,&Sample}){
        R->Feet=Window87::Berth;R->OnRoute=true;
        R->Bus.wet=!R->Morning;R->Bus.x=1151.;R->Bus.reedPhase=2;R->Bus.reed=750.;
        R->Bus.launchPhase=2;R->Bus.launch=1096.;
        R->Bus.setWestShut(R->Story.Meridian.Closed());
    }
    Migrate(Seed,Sample);
    Ride(Sample);
    Begin(Seed,Seed.Story.Spindle);
    assert(Scenes.size()==8&&Settings.size()==9&&Results.size()==4&&Promises.size()==2);
    assert(Sides.size()==3&&Replies[0].size()>=4&&Replies[1].size()>=4);
    // Paired line in the previous case always includes the bell repair.
    // The four combinations without it cannot arise in a saved game.
    std::set<int> Synthetic;
    for(int Invite=0;Invite<2;++Invite)for(int Live=0;Live<2;++Live)
        Synthetic.insert(Blue98::First[3][Invite][Live][0]);
    std::cout<<Seeds.size()<<" prior states, "<<Paths<<" histories, "<<Pages.size()
             <<" pages, "<<Synthetic.size()<<" synthetic starts, "<<std::size(Blue98::Pages)<<" total pages and mid-lift resume\n";
    // Each previous state has two meetings and two three-position dials.
    // Three towel choices permit three orders. A returned towel permits four.
    assert(Seeds.size()==28&&Paths==28*2*3*3*(3*3+4)*2);
    assert(Orders[0]==4032&&Orders[1]==4032&&Orders[2]==4032&&Orders[3]==1008);
    assert(Invitations[0]==6552&&Invitations[1]==6552);
    assert(Towels[0]==6048&&Towels[1]==3024&&Towels[2]==4032);
    for(int Id:Synthetic)assert(!Pages.count(Id));
    assert(Pages.size()+Synthetic.size()==std::size(Blue98::Pages));
}
