#pragma once
#include "Reel90.h"

namespace Sole91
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
        int Decision,Slot;
        bool Kept,Worked,Dry;
        int Promise;
    };
    #include "Sole91.inl"

    inline constexpr Sunday73::Point SampleStart{13520.,-183.};
    inline constexpr Sunday73::Point Berth{13758.,-183.};
    inline constexpr Sunday73::Place Stops[]={
        {Berth,0,TEXT("The Soundings   /   Collection slips")},
        {Berth,0,TEXT("Fish hall   /   Herring scale")},
        {Berth,0,TEXT("Fish hall   /   Ruth Finch")},
        {Berth,0,TEXT("Repairs   /   Jonah Bell")},
        {Berth,0,TEXT("Repairs   /   Sole press")},
        {Berth,0,TEXT("Repairs   /   Drying cabinet")},
        {Berth,0,TEXT("Repairs   /   Collection window")},
        {Berth,0,TEXT("East landing   /   Shift bell")}
    };
    inline const TCHAR* Cue(int Slot){
        constexpr const TCHAR* Lines[]={
            TEXT("HEEL   /   Take the stamp on the oldest rubber. A route number would let May challenge the fare ruling."),
            TEXT("ARCH   /   Lift the old repair. The flattened stitches run across both shoes. You can keep the owners out of the picture."),
            TEXT("TOE   /   Bring up the scrape marks. One toe has been tapping a rhythm on the other. This part of the leather is thin.")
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
        return Slot==0?TEXT("HEEL"):Slot==1?TEXT("ARCH"):TEXT("TOE");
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
            if(Site!=1&&Site!=5)return nullptr;
            return BackAtCameo[Current().Decision-1][Site==1?0:1];
        }
        int NextSite()const{return !Ready()||Done()?7:Current().At[0].Site;}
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
            if(!Ready()||Log.size()>=9||Key<1||Key>Current().Count)return false;
            const int Next=Current().Choices[Key-1].Next;
            if(Next<0||Next>=int(sizeof Pages/sizeof Pages[0]))return false;
            Log+=char('0'+Key);
            Id=Next;
            return true;
        }
        // Only a live interaction needs rain. A saved wet print survives later weather.
        bool Choose(int Site,int Local,bool Wet){
            if(Site==1&&Local==3&&!Wet)return false;
            const auto* Line=At(Site);
            return Line&&Local>=1&&Local<=Line->Count&&Record(Line->Offset+Local);
        }
    };
    inline bool Restore(const Reel90::Run& Before,const std::string& Log,Run& Result)
    {
        if(Log.size()>9)return false;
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
