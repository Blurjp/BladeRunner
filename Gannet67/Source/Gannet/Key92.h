#pragma once
#include "Sole91.h"

namespace Key92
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
        bool Kept,Studio,Muted;
        int Promise;
    };
    #include "Key92.inl"

    inline constexpr Sunday73::Point SampleStart{13520.,-183.};
    inline constexpr Sunday73::Point Berth{13758.,-183.};
    inline constexpr Sunday73::Place Stops[]={
        {Berth,0,TEXT("Mariner Pier   /   Public phone")},
        {Berth,0,TEXT("Mariner Radio   /   Harriet Ellis")},
        {Berth,0,TEXT("Mariner Radio   /   Announcer switch")},
        {Berth,0,TEXT("The Linnet   /   Milo Finch")},
        {Berth,0,TEXT("The Linnet   /   Deck receiver")},
        {Berth,0,TEXT("Anchor House   /   Letter box")},
        {Berth,0,TEXT("Anchor House   /   Shared kitchen")},
        {Berth,0,TEXT("Anchor House   /   Key board")}
    };
    inline const TCHAR* Cue(int Slot){
        constexpr const TCHAR* Lines[]={
            TEXT("PILOT   /   The pilot keeps a written log. Get an independent time for the last reply from Flat 6."),
            TEXT("KITCHEN   /   The induction loop reaches the boat between the two channel buoys. Listen for the sound behind the voice."),
            TEXT("PUBLIC   /   The programme repeats every minute. Check which words Harriet left out of the printed notice.")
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
        return Slot==0?TEXT("PILOT"):Slot==1?TEXT("KITCHEN"):TEXT("PUBLIC");
    }
    inline bool InRange(double X){return X>=462.&&X<=500.;}
    struct Run
    {
        int Id=-1;
        std::string Log;
        bool Ready()const{return Id>=0;}
        const Page& Current()const{return Pages[Id];}
        bool Done()const{return Ready()&&!Current().Rooms;}
        const TCHAR* ReturnVisit(int Site)const{
            if(!Done())return nullptr;
            if(Site!=2&&Site!=3)return nullptr;
            return BackAtMarket[Current().Decision-1][Site==2?0:1];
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
        // A recording survives a return to the pier. Only tuning needs a signal.
        bool Choose(int Site,int Local,double Ferry){
            if(Site==4&&Local==2&&!InRange(Ferry))return false;
            const auto* Line=At(Site);
            return Line&&Local>=1&&Local<=Line->Count&&Record(Line->Offset+Local);
        }
    };
    inline bool Restore(const Sole91::Run& Before,const std::string& Log,Run& Result)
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
