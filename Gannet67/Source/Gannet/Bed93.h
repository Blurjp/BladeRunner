#pragma once
#include "Key92.h"

namespace Bed93
{
    struct Option { const TCHAR* Text; int Next; };
    struct Interview
    {
        int Site;
        const TCHAR *Actor,*Text;
        int Offset,Count;
        bool Dial;
    };
    struct Page
    {
        const TCHAR* Label;
        int Rooms;
        Interview At[2];
        int Count;
        Option Choices[5];
        const TCHAR* Trace[8];
        int Decision,Slot,Cycle;
        bool Kept,West,PrivateBed;
        int Promise;
    };
    #include "Bed93.inl"

    inline constexpr Sunday73::Point SampleStart{13520.,-183.};
    inline constexpr Sunday73::Point Berth{13758.,-183.};
    inline constexpr Sunday73::Place Stops[]={
        {Berth,0,TEXT("Kiln Walk   /   Night clock")},
        {Berth,0,TEXT("Bellwether Glass   /   Arthur Pike")},
        {Berth,0,TEXT("Bellwether Glass   /   Inspection bench")},
        {Berth,0,TEXT("Keel Washhouse   /   Rosa Ortiz")},
        {Berth,0,TEXT("Keel Washhouse   /   Drum six")},
        {Berth,0,TEXT("Glass bridge   /   Viewing frame")},
        {Berth,0,TEXT("Keel dormitory   /   Bed one")},
        {Berth,0,TEXT("Bellwether accounts   /   Pay ledger")}
    };
    inline const TCHAR* Cue(int Slot){
        constexpr const TCHAR* Lines[]={
            TEXT("CLOCK   /   A row of punch times under the silver. The first notch is above the pin."),
            TEXT("SEAM   /   An apron repair leaves a ridge like a railway line. The second notch is above the pin."),
            TEXT("THUMB   /   Someone held the glass from the other side. The third notch is above the pin.")
        };
        return Lines[Slot>=0&&Slot<3?Slot:1];
    }
    inline const Sunday73::Place& Stop(int Site){return Stops[Site];}
    inline bool AtGate(double X,double Y){
        const double U=X-Berth.X,V=Y-Berth.Y;
        return U*U+V*V<=91.*91.;
    }
    inline int Turn(int Slot,int Direction){return (Slot+(Direction>0?1:2))%3;}
    inline const TCHAR* Destination(int Slot)
    {
        return Slot==0?TEXT("CLOCK"):Slot==1?TEXT("SEAM"):TEXT("THUMB");
    }
    inline const TCHAR* PhaseName(int Step){
        return Step==0?TEXT("CLEAR"):Step==1?TEXT("STEAM"):TEXT("RINSE");
    }
    inline int Step(double Phase){
        return Phase>=0.&&Phase<1.?int(Phase*3.):-1;
    }
    inline int Turns(int Slot,int Cycle){return (Cycle-Slot+3)%3;}
    struct Run
    {
        int Id=-1;
        std::string Log;
        bool Ready()const{return Id>=0;}
        const Page& Current()const{return Pages[Id];}
        bool Done()const{return Ready()&&!Current().Rooms;}
        const TCHAR* ReturnVisit(int Site)const{
            if(!Done())return nullptr;
            if(Site!=1&&Site!=3)return nullptr;
            return BackAtPier[Current().Decision-1][Site==1?0:1];
        }
        int NextSite()const{return !Ready()||Done()?6:Current().At[0].Site;}
        const Interview* At(int Site)const{
            if(Ready())for(int I=0;I<Current().Rooms;++I){
                const auto& Line=Current().At[I];
                if(Line.Site==Site)return &Line;
            }
            return nullptr;
        }
        bool ActiveAt(int Site)const{return At(Site)!=nullptr;}
        int Slot()const{return Ready()&&Current().Slot>=0?Current().Slot:1;}
        bool Record(int Key){
            if(!Ready()||Log.size()>=10||Key<1||Key>Current().Count)return false;
            const int Next=Current().Choices[Key-1].Next;
            if(Next<0||Next>=int(sizeof Pages/sizeof Pages[0]))return false;
            Log+=char('0'+Key);
            Id=Next;
            return true;
        }
        // Preview state is transient. Journals keep only the chosen exposure.
        bool Matches(int Position)const{
            return Ready()&&Current().Slot>=0&&Current().Cycle>=0&&
                   Turns(Current().Slot,Current().Cycle)==Position;
        }
        bool Choose(int Site,int Local,double Phase,int Position){
            if(Site==4&&Step(Phase)!=Local-1)return false;
            if(Site==5&&Local==1&&!Matches(Position))return false;
            const auto* Line=At(Site);
            return Line&&Local>=1&&Local<=Line->Count&&Record(Line->Offset+Local);
        }
    };
    inline bool Restore(const Key92::Run& Before,const std::string& Log,Run& Result)
    {
        if(Log.size()>10)return false;
        Run R;
        if(Before.Done()){
            const auto& Prev=Before.Current();
            if(Prev.Decision<1||Prev.Decision>4||Prev.Promise<1||Prev.Promise>2)return false;
            R.Id=First[Prev.Decision-1][Prev.Promise-1];
            if(R.Id<0||R.Id>=int(sizeof Pages/sizeof Pages[0]))return false;
        }
        for(char Key:Log)if(!R.Record(Key-'0'))return false;
        Result=R;
        return true;
    }
}
