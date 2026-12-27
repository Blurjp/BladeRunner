#pragma once
#include "Needle80.h"

namespace Sounding81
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
        bool Dial;
        int Band;
    };
    #include "Sounding81.inl"

    inline constexpr Sunday73::Point SampleStart{6740.,-255.};
    inline constexpr Sunday73::Place Stops[]={
        {{7120.,280.},0,TEXT("East Steps   /   Grace Palmer")},
        {{7315.,280.},0,TEXT("East Steps   /   Anna Palmer")},
        {{12900.,995.},0,TEXT("East Quay   /   Listening post")}
    };
    inline const Sunday73::Place& Stop(int Site){return Stops[Site];}
    inline int Near(Sunday73::Point P,int Floor,bool Riding,bool Driving)
    {
        if(Floor||Riding||Driving)return -1;
        for(int I=0;I<3;++I){
            const auto Q=Stops[I].Feet;
            const double X=P.X-Q.X,Y=P.Y-Q.Y;
            if(X*X+Y*Y<81.*81.)return I;
        }
        return -1;
    }
    inline int Turn(int Band,int Direction){return (Band+(Direction>0?1:2))%3;}
    inline const TCHAR* BandName(int Band)
    {
        return Band==0?TEXT("KEEL"):Band==1?TEXT("BELL"):TEXT("VOICE");
    }
    struct Run
    {
        int Id=-1;
        std::string Log;
        bool Ready()const{return Id>=0;}
        const Page& Current()const{return Pages[Id];}
        bool Done()const{return Ready()&&Current().Count==0;}
        bool AnnaAway()const{return Done()&&(Current().Decision==1||Current().Decision==2);}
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
    inline bool Restore(const Needle80::Run& Before,const std::string& Log,Run& Result)
    {
        if(Log.size()>12)return false;
        Run R;
        if(Before.Done()){
            const int Ending=Before.Current().Decision-1;
            if(Ending<0||Ending>=4||Before.Log.size()<2||
               (Before.Log[1]!='1'&&Before.Log[1]!='2'))return false;
            R.Id=First[Ending][Before.Log[1]=='1'?1:0];
            if(R.Id<0||R.Id>=int(sizeof Pages/sizeof Pages[0]))return false;
        }
        for(char Key:Log)if(!R.Choose(Key-'0'))return false;
        Result=R;
        return true;
    }
}
