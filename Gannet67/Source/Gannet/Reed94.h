#pragma once
#include "Bed93.h"

namespace Reed94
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
        int Promise;
    };
    #include "Reed94.inl"

    inline constexpr Sunday73::Point SampleStart{13520.,-183.};
    inline constexpr Sunday73::Point Berth{13758.,-183.};
    inline constexpr Sunday73::Place Stops[]={
        {Berth,0,TEXT("Route Four   /   Transfer punch")},
        {Berth,0,TEXT("Turning shed   /   Arthur Pike")},
        {Berth,0,TEXT("Turning shed   /   Stencil press")},
        {Berth,0,TEXT("Route Four   /   Hugh Ward")},
        {Berth,0,TEXT("Route Four   /   Hydrophone")},
        {Berth,0,TEXT("Reed Island   /   Bird hide")},
        {Berth,0,TEXT("Tidal exchange   /   Grace Ford")},
        {Berth,0,TEXT("Tidal exchange   /   Signal box")}
    };
    inline const Sunday73::Place& Stop(int Site){return Stops[Site];}
    inline bool AtGate(double X,double Y){
        const double U=X-Berth.X,V=Y-Berth.Y;
        return U*U+V*V<=91.*91.;
    }
    inline int Turn(int Slot,int Direction){return (Slot+(Direction>0?1:2))%3;}
    inline const TCHAR* Tap(int Site,int Index){
        constexpr const TCHAR* All[3][3]={{TEXT("ORIGIN"),TEXT("COPIES"),TEXT("RETURN")},
            {TEXT("MOTOR"),TEXT("BELL"),TEXT("VOICE")},{TEXT("ONE"),TEXT("TWO"),TEXT("THREE")}};
        return All[Site==2?0:Site==4?1:2][Index>=0&&Index<3?Index:1];
    }
    inline bool InRange(double X,bool Wet){return X>=705.-(Wet?9.:24.)&&X<=705.+(Wet?9.:24.);}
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
            return BackAtMill[Current().Decision-1][(Current().Kept?1:0)+(Current().West?2:0)][Site==1?0:1];
        }
        int NextSite()const{return !Ready()||Done()?3:Current().At[0].Site;}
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
                   (Current().Slot+Current().Cycle+1)%3==Position;
        }
        bool Choose(int Site,int Local,double X,bool Wet,int Position){
            if(Site==4&&Local==2&&!InRange(X,Wet))return false;
            if(Site==7&&Local==1&&!Matches(Position))return false;
            const auto* Line=At(Site);
            return Line&&Local>=1&&Local<=Line->Count&&Record(Line->Offset+Local);
        }
    };
    inline bool Restore(const Bed93::Run& Before,const std::string& Log,Run& Result)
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
