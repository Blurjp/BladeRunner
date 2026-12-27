#pragma once
#include "Visitor83.h"

namespace Passenger84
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
        const TCHAR* Trace[5];
        int Decision,Slot;
        bool Mirror,Thread;
        int Watch;
    };
    #include "Passenger84.inl"

    inline constexpr Sunday73::Point SampleStart{13580.,-185.};
    inline constexpr Sunday73::Place Stops[]={
        {{13529.,116.},0,TEXT("East Quay   /   No. 14   /   Letter slot")},
        {{13626.,330.},0,TEXT("No. 14   /   Fitting glass")},
        {{13564.,557.},0,TEXT("No. 14   /   Treadle machine")},
        {{13580.,714.},0,TEXT("No. 14   /   Pattern light")},
        {{11034.,843.},0,TEXT("No. 12   /   The reading lamp")}
    };
    inline const Sunday73::Place& Stop(int Site){return Stops[Site];}
    inline int Near(Sunday73::Point P,int Floor,bool Riding,bool Driving)
    {
        if(Floor||Riding||Driving)return -1;
        for(int I=0;I<5;++I){
            const auto Q=Stops[I].Feet;
            const double X=P.X-Q.X,Y=P.Y-Q.Y;
            if(X*X+Y*Y<79.*79.)return I;
        }
        return -1;
    }
    inline int Turn(int Slot,int Direction){return (Slot+(Direction>0?1:2))%3;}
    inline const TCHAR* Destination(int Slot)
    {
        return Slot==0?TEXT("BED"):Slot==1?TEXT("CAB"):TEXT("PIER");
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
    inline bool Restore(const Visitor83::Run& Before,const std::string& Log,Run& Result)
    {
        if(Log.size()>8)return false;
        Run R;
        if(Before.Done()){
            const auto& Prev=Before.Current();
            if(Prev.Decision<1||Prev.Decision>4||Prev.Slot<0||Prev.Slot>2||Before.Log.size()!=7)return false;
            // In No. 12 ringing first puts the kitchen on the first row.
            // The combined reply index encodes the actual room visited.
            const bool ClockFirst=Before.Log[0]=='1'?Before.Log[1]>='3':Before.Log[1]<='3';
            const bool Inside=Before.Log[5]=='1';
            R.Id=First[Prev.Decision-1][Prev.Slot][int(Inside)][int(ClockFirst)];
            if(R.Id<0)return false;
        }
        for(char Key:Log)if(!R.Record(Key-'0'))return false;
        Result=R;
        return true;
    }
}
