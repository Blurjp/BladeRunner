#pragma once
#include "Forward82.h"

namespace Visitor83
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
        const TCHAR* Trace[4];
        int Decision,Slot,Soil;
    };
    #include "Visitor83.inl"

    inline constexpr Sunday73::Point SampleStart{11195.,-240.};
    inline constexpr Sunday73::Place Stops[]={
        {{11200.,112.},0,TEXT("East Quay   /   No. 12   /   Entry bell")},
        {{10900.,467.},0,TEXT("No. 12   /   Bedside alarm")},
        {{11500.,467.},0,TEXT("No. 12   /   Kitchen window")},
        {{11200.,778.},0,TEXT("No. 12   /   Reading chair")}
    };
    inline const Sunday73::Place& Stop(int Site){return Stops[Site];}
    inline int Near(Sunday73::Point P,int Floor,bool Riding,bool Driving)
    {
        if(Floor||Riding||Driving)return -1;
        for(int I=0;I<4;++I){
            const auto Q=Stops[I].Feet;
            const double X=P.X-Q.X,Y=P.Y-Q.Y;
            if(X*X+Y*Y<79.*79.)return I;
        }
        return -1;
    }
    inline int Turn(int Slot,int Direction){return (Slot+(Direction>0?1:2))%3;}
    inline const TCHAR* TimeName(int Slot)
    {
        return Slot==0?TEXT("01:54"):Slot==1?TEXT("02:00"):TEXT("02:06");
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
            if(!Ready()||Log.size()>=7||Key<1||Key>Current().Count)return false;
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
    inline bool Restore(const Forward82::Run& Before,const std::string& Log,Run& Result)
    {
        if(Log.size()>7)return false;
        Run R;
        if(Before.Done()){
            const auto& Prev=Before.Current();
            if(Prev.Decision<1||Prev.Decision>4||Prev.Pocket<1||Prev.Pocket>3)return false;
            // Privacy comes from the quay and survives all address outcomes.
            R.Id=First[Prev.Decision-1][Prev.Pocket-1][Before.PrivateLine?1:0];
        }
        for(char Key:Log)if(!R.Record(Key-'0'))return false;
        Result=R;
        return true;
    }
}
