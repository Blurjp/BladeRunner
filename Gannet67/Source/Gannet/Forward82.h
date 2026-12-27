#pragma once
#include "Sounding81.h"

namespace Forward82
{
    struct Option { const TCHAR* Text; int Next; };
    struct Page
    {
        int Site;
        const TCHAR *Actor,*Text,*Label;
        int Count;
        Option Choices[4];
        const TCHAR* Trace[3];
        int Decision;
        bool Gate;
        int Slot;
        int Witness;
        int Pocket;
    };
    #include "Forward82.inl"

    inline constexpr Sunday73::Point SampleStart{-3000.,-225.};
    inline constexpr Sunday73::Place Stops[]={
        {{-2670.,267.},1,TEXT("Night Mail   /   Return bag   /   N1")},
        {{-2670.,-2767.},2,TEXT("Hearing Room   /   Docket   /   S2")},
        {{-2670.,267.},3,TEXT("Beacon Radio   /   Receiver   /   N3")}
    };
    inline const Sunday73::Place& Stop(int Site){return Stops[Site];}
    inline int Near(Sunday73::Point P,int Floor,bool Riding,bool Driving)
    {
        // The parcel desk and the radio share their horizontal position.
        // Require a settled floor even when the lift passes the right height.
        if(Floor<1||Floor>3||Riding||Driving)return -1;
        const auto Q=Stops[Floor-1].Feet;
        const double X=P.X-Q.X,Y=P.Y-Q.Y;
        return X*X+Y*Y<81.*81.?Floor-1:-1;
    }
    inline int Turn(int Slot,int Direction){return (Slot+(Direction>0?1:2))%3;}
    inline const TCHAR* SlotName(int Slot)
    {
        return Slot==0?TEXT("HOME"):Slot==1?TEXT("WORK"):TEXT("CARE OF");
    }
    struct Run
    {
        int Id=-1;
        std::string Log;
        bool PrivateLine=false;
        bool Ready()const{return Id>=0;}
        const Page& Current()const{return Pages[Id];}
        bool Done()const{return Ready()&&Current().Count==0;}
        bool ActiveAt(int Site)const{return Ready()&&!Done()&&Current().Site==Site;}
        bool Choose(int Key){
            if(!Ready()||Log.size()>=12||Key<1||Key>4||Key>Current().Count)return false;
            const int Next=Current().Choices[Key-1].Next;
            if(Next<0||Next>=int(sizeof Pages/sizeof Pages[0]))return false;
            Log+=char('0'+Key);
            Id=Next;
            return true;
        }
    };
    inline bool Restore(const Sounding81::Run& Before,const std::string& Log,Run& Result)
    {
        if(Log.size()>12)return false;
        Run R;
        if(Before.Done()){
            const int Ending=Before.Current().Decision-1;
            if(Ending<0||Ending>=4||Before.Log.size()<3||
               (Before.Log[2]!='1'&&Before.Log[2]!='2'))return false;
            R.PrivateLine=Before.Log[2]=='1';
            R.Id=First[Ending][Before.Log[2]=='1'?1:0];
            if(R.Id<0||R.Id>=int(sizeof Pages/sizeof Pages[0]))return false;
        }
        for(char Key:Log)if(!R.Choose(Key-'0'))return false;
        Result=R;
        return true;
    }
}
