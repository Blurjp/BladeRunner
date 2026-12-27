#pragma once
#include "Chime78.h"

namespace Undertow79
{
    struct Option { const TCHAR* Text; int Next; };
    struct Page
    {
        int Site;
        const TCHAR *Actor,*Text,*Label;
        int Count;
        Option Choices[4];
        const TCHAR* Trace[2];
        int Decision;
        bool Crank;
        int View;
    };
    #include "Undertow79.inl"

    inline Sunday73::Place Stop(int Site,bool Indoor=false)
    {
        return {{Site?-6500.:-7300.,Indoor?-2955.:-2330.},0,
            Site?TEXT("Salt Steps   /   Laundry chute"):TEXT("Salt Steps   /   Change drum")};
    }
    inline int Near(const Sunday73::Point& P,int Level,bool Riding,bool Driving,bool Indoor=false)
    {
        if(Level||Riding||Driving)return -1;
        for(int Site=0;Site<2;++Site){
            const auto Goal=Stop(Site,Indoor).Feet;
            if(std::hypot(P.X-Goal.X,P.Y-Goal.Y)<81.)return Site;
        }
        return -1;
    }
    inline const TCHAR* Inspection(int Site)
    {
        return Site?TEXT("A blue pilot light above a laundry chute. The cord runs through an eye worn smooth by wet hands."):
            TEXT("A change drum with three windows. The hand crank has a shallow groove where a thumb comes to rest.");
    }
    inline const TCHAR* Window(int View)
    {
        return View==0?TEXT("COIN"):View==1?TEXT("HEM"):TEXT("EYE");
    }
    inline int Turn(int View,int Direction){return (View+(Direction<0?2:1))%3;}
    struct Run
    {
        int Id=-1;
        std::string Log;
        bool Ready()const{return Id>=0;}
        const Page& Current()const{return Pages[Id];}
        bool Done()const{return Ready()&&Current().Count==0;}
        bool ActiveAt(int Site)const{return Ready()&&!Done()&&Current().Site==Site;}
        bool Choose(int Key){
            if(!Ready()||Log.size()>=14||Key<1||Key>4||Key>Current().Count)return false;
            const int Next=Current().Choices[Key-1].Next;
            if(Next<0||Next>=int(sizeof Pages/sizeof Pages[0]))return false;
            Log+=char('0'+Key);
            Id=Next;
            return true;
        }
    };
    // Preview position belongs to the instrument, never to the reply log.
    // Each previous ending uses two answers from the validated bell record.
    inline bool Restore(const Chime78::Run& Before,const std::string& Log,Run& Result)
    {
        if(Log.size()>14)return false;
        Run R;
        if(Before.Done()){
            const int Row=Before.Current().Decision-1;
            if(Row<0||Row>=4)return false;
            const int A=Before.Log.size()>5&&Before.Log[5]=='1';
            const int B=Before.Log.size()>4&&Before.Log[4]=='1';
            R.Id=First[Row][A][B];
            if(R.Id<0||R.Id>=int(sizeof Pages/sizeof Pages[0]))return false;
        }
        for(char Key:Log)if(!R.Choose(Key-'0'))return false;
        Result=R;
        return true;
    }
}
