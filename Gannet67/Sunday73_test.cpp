// g++ -std=c++17 -O2 Sunday73_test.cpp -o sunday73 && ./sunday73
#include <cassert>
#include <iostream>
#include <map>
#include <set>
#include <string>
#include <tuple>
#define TEXT(x) x
using TCHAR=char;
#include "Source/Gannet/Sunday73.h"
#include "Source/Gannet/CaseJournal73.h"
#include "Source/Gannet/Lift72.h"

namespace
{
    using namespace Sunday73;
    using GannetService::Lines;
    std::set<int> Visited;
    std::set<std::string> Cues,Reports;
    std::map<Pick,int> Outcomes;
    int Count=0,Starts=0;

    void Play(int Id,const std::string& History)
    {
        const auto& L=Lines[Id];
        Duty D;
        assert(Restore(History,int(History.size()),D)&&D.Active);
        const int Room=L.Trip-36;
        assert(Room>=0&&Room<=2);
        const auto& Place=Stops[Room];
        assert(Place.Feet.X==L.X&&Place.Feet.Y==L.Y&&Place.Level==GannetService::Deck(L.Trip));
        assert(Near(Place.Feet,Place.Level,false,false)==Room);
        assert(Near(Place.Feet,Place.Level,true,false)==-1);
        assert(Near(Place.Feet,Place.Level,false,true)==-1);
        assert(Near(Place.Feet,0,false,false)==-1);
        assert(Near({Place.Feet.X+85,Place.Feet.Y},Place.Level,false,false)==-1);
        assert(D.Filed==(L.Count==0));
        for(int I=0;I<3;++I){
            const std::string Word=Label(D,I);
            assert(!Word.empty()&&Word.size()<=12);
            if(D.Filed){
                Cues.insert(Word);
                Reports.insert(Observation(D,I).Detail);
            }
        }
        assert(D.Frozen()==(D.Decision==Pick::None&&D.Deal==Pick::Clock));
        if(!L.Count){
            ++Count;
            ++Outcomes[D.Decision];
            assert(D.Deal!=Pick::None&&D.Order!=Pick::None&&D.Kit!=Pick::None);
            assert(D.Proof!=Pick::None&&D.Ruth!=Pick::None&&D.Last!=Pick::None);
            assert(D.Closed()==(D.Decision==Pick::Back));
            assert(D.ExtraPlace()==(D.Ruth==Pick::Yes&&D.Last==Pick::Sit));
            if(D.Decision==Pick::Share){
                assert(D.Deal!=Pick::Clock&&D.Proof!=Pick::Speak&&D.Ruth==Pick::Yes&&D.Kit!=Pick::Paper);
            }
            if(D.Deal==Pick::Promise)assert(D.Decision!=Pick::Cover&&D.Decision!=Pick::Back);
            if(D.Decision==Pick::Slot)assert(D.Kit==Pick::Pair&&D.Ruth==Pick::No);
            if(D.Decision==Pick::Loan)assert(D.Deal==Pick::Promise);
            Duty Remember=D;
            assert(!Restore(History+"2",int(History.size())+1,Remember));
            assert(Remember.Decision==D.Decision);
            return;
        }
        for(int Key=1;Key<=L.Count;Key++){
            const int Tag=GannetService::SundayChoice(Id,Key);
            assert((L.Count==1&&Tag==0)||(L.Count>1&&Tag>0&&Tag<=21));
            Play(GannetService::Pick(Id,Key),History+char('0'+Key));
        }
    }

    // The six distinct Sunday starts carry different prior decisions.
    void Search(int Id,const std::string& History)
    {
        if(!Visited.insert(Id).second)return;
        if(Lines[Id].Trip>=36){
            ++Starts;
            Play(Id,History);
            return;
        }
        Duty D;
        assert(Restore(History,int(History.size()),D));
        assert(!D.Active&&!D.Filed&&!D.ExtraPlace());
        for(int K=1;K<=Lines[Id].Count;++K)
            Search(GannetService::Pick(Id,K),History+char('0'+K));
    }

    void TourAndClearance(bool HasNell)
    {
        Drive69::State Car;
        Lift72::State Lift;
        Lift.NellPresent=HasNell;
        assert(Lift72::Restore(Lift,2,{-2665,513},Car)==!HasNell);
        assert(Lift72::Restore(Lift,2,{-2830,513},Car));
        assert(Lift.NellPresent==HasNell);
        assert(Lift72::Segment(Lift,{-2830,513},{-2495,513},Car)==!HasNell);
        assert(Lift72::Free(Lift,{-2665,327},Car));
        assert(Shot(0,true,HasNell)==(HasNell?3:0));
        assert(Shot(0,false,HasNell)==0&&Shot(1,true,HasNell)==1);
        Tour Review;
        Point P{-2830,513};
        for(int I=0;I<4;++I){
            const int Room=I%3;
            assert(Review.Next==Room&&Review.Reading==-1);
            const auto& Target=Stops[Room];
            Lift72::Route Route;
            assert(Lift72::Plan(Route,Lift,P,Target.Feet,Target.Level,Car));
            int Event=0;
            for(int K=0;K<2400&&!Event;++K){
                Lift72::Tick(Lift,.05);
                Event=Lift72::Follow(Route,Lift,P,.05,Car);
                assert(Event>=0&&Lift72::Valid(Lift,P,Car));
            }
            assert(Event==1);
            assert(Near(P,Lift.Level,Lift.Riding!=0,false)==Room);
            Review.Visit(Room);
            assert(Review.Reading==Room);
            Review.Leave();
        }
    }

    struct TestFiles
    {
        std::map<std::string,std::string> Data;
        int Fault=0;
        bool Exists(const std::string& Name)const{return Data.count(Name)!=0;}
        bool Read(const std::string& Name,std::string& Content)
        {
            if(Fault==2||!Exists(Name))return false;
            Content=Data.at(Name);
            return true;
        }
        bool Write(const std::string& Name,const std::string& Content)
        {
            Data[Name]=Fault==3?Content.substr(0,Content.size()-1):Content;
            return Fault!=1;
        }
        bool Rename(const std::string& From,const std::string& To,bool Replace)
        {
            if(!Exists(From)||(Exists(To)&&!Replace))return false;
            if(Fault==4&&Replace)return false;
            if((Fault==5||Fault==6)&&From=="stage")return false;
            if(Fault==6&&From=="backup")return false;
            Data[To]=Data.at(From);
            Data.erase(From);
            return true;
        }
        void Discard(const std::string& Name){Data.erase(Name);}
    };

    void TestCaseJournal()
    {
        const std::string Now="case",Backup="backup",Stage="stage";
        const std::string Before=std::string("EL72/")+GannetService::SundayPreset;
        const auto Next=Before+"1";
        TestFiles Initial;
        assert(CaseJournal73::Commit(Initial,Now,Backup,Stage,Before));
        assert(Initial.Data.at(Now)==Before&&!Initial.Exists(Backup));
        for(int Error=1;Error<=6;++Error){
            TestFiles Files=Initial;
            Files.Fault=Error;
            assert(!CaseJournal73::Commit(Files,Now,Backup,Stage,Next));
            assert(!Files.Exists(Stage));
            const auto Load=CaseJournal73::ReadPath(Files,Now,Backup);
            assert(Load==(Error==6?Backup:Now));
            assert(Files.Data.at(Load)==Before);
            Files.Fault=0;
            assert(CaseJournal73::Commit(Files,Now,Backup,Stage,Next));
            assert(Files.Data.at(Now)==Next&&Files.Data.at(Backup)==Before);
        }
        Initial.Data[Stage]="other session";
        assert(!CaseJournal73::Commit(Initial,Now,Backup,Stage,Next));
        assert(Initial.Data.at(Stage)=="other session");
        Initial.Data[Backup]=Before;
        Initial.Data[Now]="unknown save";
        assert(CaseJournal73::ReadPath(Initial,Now,Backup)==Now);
    }

    // Horizontal FOV is checked against the actual left-side area remaining
    // after the right dialogue panel and upper-left HUD are laid out.
    void Framing(int ShotId,double X,double Y,double Z)
    {
        const View& V=Shots[ShotId];
        const double AX=V.A-V.X,AY=V.B-V.Y,AZ=V.C-V.Z;
        const double H=std::hypot(AX,AY),Len=std::hypot(H,AZ);
        X-=V.X;Y-=V.Y;Z-=V.Z;
        const double Den=(AX*X+AY*Y+AZ*Z)/Len*std::tan(V.Fov*3.141592653589793/360.);
        assert(Den>0);
        const double Right=(AX*Y-AY*X)/H/Den;
        const double Up=(Z*H-(AX*X+AY*Y)/H*AZ)/Len/Den*16./9.;
        assert(Right>-.97&&Right<-.05&&Up>-.92&&Up<.70);
    }
}

int main()
{
    using namespace Sunday73;
    TestCaseJournal();
    Search(GannetService::Start,"");
    assert(Starts==6&&Count==3072&&Reports.size()==18&&Cues.size()==18&&Outcomes.size()==6);
    for(int I=int(Pick::Cover);I<=int(Pick::Loan);I++)assert(Outcomes[Pick(I)]>0);
    Duty D;
    D.Active=true;
    D.Proof=Pick::Tap;
    assert(Signal(D,2,.25)>.99&&Signal(D,1,.25)==0&&Signal(D,1,.59)>.99);
    D.Deal=Pick::Clock;
    assert(D.Frozen()&&Signal(D,2,.25)>.99&&Signal(D,1,.59)>.99&&Signal(D,0,.93)==0);
    D.Decision=Pick::Back;
    assert(Signal(D,1,.59)==0);
    TourAndClearance(false);
    TourAndClearance(true);
    Framing(3,-2665,502,1516);
    Framing(3,-2665,502,1531);
    Framing(0,-3335,146,1457);
    Framing(1,-3286,-2682,964);
    Framing(2,-3335,-2612,1906);
    for(int Side:{-1,1})for(int H:{-1,1}){
        Framing(0,-3335+20*Side,124,1541+7*H);
        Framing(1,-3244+20*Side,-2675,1003+7*H);
        Framing(2,-3273+20*Side,-2596,1928+7*H);
    }
    std::cout<<Count<<" histories, "<<Reports.size()<<" reports, both tours, save recovery, relay timing and camera framing verified.\n";
}
