#pragma once
#include "Answer96.h"

namespace Call97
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
        bool Kept,West,PrivateRun;
        int Side;
        bool Live;
        int Target,Promise;
    };
    #include "Call97.inl"

    inline constexpr Sunday73::Point SampleStart{13520.,-183.};
    inline constexpr Sunday73::Point Berth{13758.,-183.};
    inline constexpr Sunday73::Place Stops[]={
        {Berth,0,TEXT("Spindle Sound / June Ford")},
        {Berth,0,TEXT("West quay / Omar Bell")},
        {Berth,0,TEXT("West quay / Shift clock")},
        {Berth,0,TEXT("Kite / Kit West")},
        {Berth,0,TEXT("Kite / Wax recorder")},
        {Berth,0,TEXT("Floating exchange / Elsie Shaw")},
        {Berth,0,TEXT("Floating exchange / Patch panel")},
        {Berth,0,TEXT("Spindle sail loft")}
    };
    inline const Sunday73::Place& Stop(int Site){return Stops[Site];}
    inline bool AtGate(double X,double Y){
        const double U=X-Berth.X,V=Y-Berth.Y;
        return U*U+V*V<=91.*91.;
    }
    inline int Turn(int Slot,int Direction){return (Slot+(Direction>0?1:2))%3;}
    inline const TCHAR* Tap(int Site,int Index){
        constexpr const TCHAR* All[3][3]={{TEXT("I   DAWN"),TEXT("II   NOON"),TEXT("III   DUSK")},
            {TEXT("I   SLOW"),TEXT("II   NORMAL"),TEXT("III   FAST")},{TEXT("BELL"),TEXT("VOICE"),TEXT("RETURN")}};
        return All[Site==2?0:Site==4?1:2][Index>=0&&Index<3?Index:1];
    }
    inline bool InRange(double X,bool Wet){return Wet?X>=1039.&&X<=1063.:X>=1027.&&X<=1075.;}
    struct Run
    {
        int Id=-1;
        std::string Log;
        bool Ready()const{return Id>=0;}
        const Page& Current()const{return Pages[Id];}
        bool Done()const{return Ready()&&!Current().Rooms;}
        const TCHAR* ReturnVisit(int Site)const{
            if(!Done())return nullptr;
            if(Site!=3&&Site!=5)return nullptr;
            return BackAtCourt[Current().Decision-1][(Current().Kept?1:0)+(Current().West?2:0)+4*Current().Side][Site==3?0:1];
        }
        int NextSite()const{return !Ready()?0:Done()?(Current().West?1:0):Current().At[0].Site;}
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
            if(!Ready()||Log.size()>=11||Key<1||Key>Current().Count)return false;
            const int Next=Current().Choices[Key-1].Next;
            if(Next<0||Next>=int(sizeof Pages/sizeof Pages[0]))return false;
            Log+=char('0'+Key);
            Id=Next;
            return true;
        }
        int Alignment()const{return Ready()?Current().Target:-1;}
        bool Matches(int Position)const{return Position>=0&&Position==Alignment();}
        bool Choose(int Site,int Local,int Position,double Launch,bool Wet){
            if(Site==4&&ActiveAt(4)&&!At(4)->Dial&&Local==1&&!InRange(Launch,Wet))return false;
            if(Site==6&&!Matches(Position))return false;
            const auto* Line=At(Site);
            return Line&&Local>=1&&Local<=Line->Count&&Record(Line->Offset+Local);
        }
    };
    inline bool Restore(const Answer96::Run& Before,const std::string& Log,Run& Result)
    {
        if(Log.size()>11)return false;
        Run R;
        if(Before.Done()){
            const auto& Prev=Before.Current();
            if(Prev.Decision<1||Prev.Decision>4||Prev.Promise<1||Prev.Promise>2)return false;
            if(Prev.Side<0||Prev.Side>2)return false;
            R.Id=First[Prev.Decision-1][Prev.Promise-1][Prev.Side];
            if(R.Id<0||R.Id>=int(sizeof Pages/sizeof Pages[0]))return false;
        }
        for(char Key:Log)if(!R.Record(Key-'0'))return false;
        Result=R;
        return true;
    }
}
