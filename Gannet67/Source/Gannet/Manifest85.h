#pragma once
#include "Passenger84.h"

namespace Manifest85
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
        const TCHAR* Trace[6];
        int Decision,Slot;
        bool Gloves,Live;
        int Promise;
    };
    #include "Manifest85.inl"

    inline constexpr Sunday73::Point SampleStart{12390.,753.};
    inline constexpr Sunday73::Point Berth{12390.,1079.};
    inline constexpr Sunday73::Place Stops[]={
        {Berth,0,TEXT("Cab 119   /   Fare meter")},
        {Berth,0,TEXT("Cab 119   /   Jump seat")},
        {Berth,0,TEXT("East Tide   /   Lost property")},
        {Berth,0,TEXT("East Tide   /   Recording booth")},
        {Berth,0,TEXT("East Tide   /   Night register")},
        {Berth,0,TEXT("East Quay   /   Return landing")}
    };
    inline const Sunday73::Place& Stop(int Site){return Stops[Site];}
    inline bool AtGate(double X,double Y){
        const double U=X-Berth.X,V=Y-Berth.Y;
        return U*U+V*V<=91.*91.;
    }
    inline int Turn(int Slot,int Direction){return (Slot+(Direction>0?1:2))%3;}
    inline const TCHAR* Destination(int Slot)
    {
        return Slot==0?TEXT("BEFORE"):Slot==1?TEXT("NOW"):TEXT("AFTER");
    }
    struct Run
    {
        int Id=-1;
        std::string Log;
        bool Ready()const{return Id>=0;}
        const Page& Current()const{return Pages[Id];}
        bool Done()const{return Ready()&&!Current().Rooms;}
        int NextSite()const{return !Ready()||Done()?0:Current().At[0].Site;}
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
            if(!Ready()||Log.size()>=8||Key<1||Key>Current().Count)return false;
            const int Next=Current().Choices[Key-1].Next;
            if(Next<0||Next>=int(sizeof Pages/sizeof Pages[0]))return false;
            Log+=char('0'+Key);
            Id=Next;
            return true;
        }
        bool Choose(int Site,int Local){
            const auto* Line=At(Site);
            return Line&&Local>=1&&Local<=Line->Count&&Record(Line->Offset+Local);
        }
    };
    inline bool Restore(const Passenger84::Run& Before,const std::string& Log,Run& Result)
    {
        if(Log.size()>8)return false;
        Run R;
        if(Before.Done()){
            const auto& Prev=Before.Current();
            if(Prev.Decision<1||Prev.Decision>4||Prev.Slot<0||Prev.Slot>2||Prev.Watch<1||Prev.Watch>3)return false;
            R.Id=First[Prev.Decision-1][Prev.Watch-1][Prev.Slot];
            if(R.Id<0||R.Id>=int(sizeof Pages/sizeof Pages[0]))return false;
        }
        for(char Key:Log)if(!R.Record(Key-'0'))return false;
        Result=R;
        return true;
    }
}
