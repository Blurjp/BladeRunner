#pragma once
#include "Manifest85.h"

namespace Relief86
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
        bool Access,Paid;
        int Promise;
    };
    #include "Relief86.inl"

    inline constexpr Sunday73::Point SampleStart{12835.,753.};
    inline constexpr Sunday73::Point Berth{12835.,1079.};
    inline constexpr Sunday73::Place Stops[]={
        {Berth,0,TEXT("Admissions   /   Night desk")},
        {Berth,0,TEXT("Admissions   /   Dispatch")},
        {Berth,0,TEXT("Ward Six   /   Porter’s chart")},
        {Berth,0,TEXT("Ward Six   /   Bedside set")},
        {Berth,0,TEXT("Night Service   /   Tea kitchen")},
        {Berth,0,TEXT("Night Service   /   Laundry")}
    };
    inline const Sunday73::Place& Stop(int Site){return Stops[Site];}
    inline bool AtGate(double X,double Y){
        const double U=X-Berth.X,V=Y-Berth.Y;
        return U*U+V*V<=91.*91.;
    }
    inline int Turn(int Slot,int Direction){return (Slot+(Direction>0?1:2))%3;}
    inline const TCHAR* Destination(int Slot)
    {
        return Slot==0?TEXT("CALL"):Slot==1?TEXT("ROOM"):TEXT("LINE");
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
            if(!Ready()||Log.size()>=9||Key<1||Key>Current().Count)return false;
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
    inline bool Restore(const Manifest85::Run& Before,const std::string& Log,Run& Result)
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
