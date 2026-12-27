#pragma once
#include "Towel89.h"

namespace Reel90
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
        const TCHAR* Trace[7];
        int Decision,Slot;
        bool Kept,Boarded,Lit;
        int Promise;
    };
    #include "Reel90.inl"

    inline constexpr Sunday73::Point SampleStart{13520.,-183.};
    inline constexpr Sunday73::Point Berth{13758.,-183.};
    inline constexpr Sunday73::Place Stops[]={
        {Berth,0,TEXT("Argent Steps   /   Tram clock")},
        {Berth,0,TEXT("Car 12   /   Evelyn Brooks")},
        {Berth,0,TEXT("Car 12   /   The back row")},
        {Berth,0,TEXT("Weather Walk   /   Tin birds")},
        {Berth,0,TEXT("The Cameo   /   Rewind bench")},
        {Berth,0,TEXT("The Cameo   /   Lionel Finch")},
        {Berth,0,TEXT("Farthing Market   /   Street screen")}
    };
    inline const TCHAR* Cue(int Slot){
        constexpr const TCHAR* Lines[]={
            TEXT("EMPTY AISLE   /   The floor is empty. There are twelve shadows underneath the seats. A strip of date code runs up the left edge."),
            TEXT("SILVER GLASS   /   A child holds up a mirror. You can make out a station clock in it, backwards. A thumb covers the minute hand."),
            TEXT("TURNED PALMS   /   The last frame before the splice. A man on the pier is signing to someone on the tram. His face is out of shot.")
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
        return Slot==0?TEXT("EMPTY AISLE"):Slot==1?TEXT("SILVER GLASS"):TEXT("TURNED PALMS");
    }
    struct Run
    {
        int Id=-1;
        std::string Log;
        bool Ready()const{return Id>=0;}
        const Page& Current()const{return Pages[Id];}
        bool Done()const{return Ready()&&!Current().Rooms;}
        const TCHAR* ReturnVisit(int Site)const{
            if(!Done())return nullptr;
            const auto& P=Current();
            if(Site==0)return AtClock[P.Boarded?(P.Kept?3:0):(P.Kept?1:2)];
            if(Site!=1&&Site!=4)return nullptr;
            return BackAtBaths[P.Decision-1][Site==1?0:1];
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
    inline bool Restore(const Towel89::Run& Before,const std::string& Log,Run& Result)
    {
        if(Log.size()>8)return false;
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
