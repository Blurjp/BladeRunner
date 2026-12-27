#pragma once
#include "Quiet74.h"

namespace Register75
{
    struct Option { const TCHAR* Text; int Next; };
    struct Page
    {
        int Site,Weight,Card,Decision;
        const TCHAR *Actor,*Text,*Label;
        int Count;
        Option Choices[4];
        const TCHAR* Trace[3];
    };
    #include "Register75.inl"
    inline int Near(const Sunday73::Point& P,int Level,bool Riding,bool Driving)
    {
        if(Level||Riding||Driving)return -1;
        for(int I=0;I<3;I++){
            const auto& Q=Places[I].Feet;
            if(std::hypot(P.X-Q.X,P.Y-Q.Y)<81.)return I;
        }
        return -1;
    }
    struct Run
    {
        int Id=-1;
        std::string Log;
        bool Ready()const{return Id>=0;}
        const Page& Current()const{return Pages[Id];}
        bool Done()const{return Ready()&&!Current().Count;}
        bool Choose(int Key)
        {
            if(!Ready()||Key<1||Key>Current().Count)return false;
            Log+=char('0'+Key);
            Id=Current().Choices[Key-1].Next;
            return true;
        }
        bool ActiveAt(int Site)const{return Ready()&&!Done()&&Current().Site==Site;}
    };
    inline bool Restore(const Quiet74::Call& Before,const std::string& Log,Run& Result)
    {
        if(Log.size()>8)return false;
        Run R;
        if(Before.Done()){
            const int I=int(Before.Ended)-1;
            if(I<0||I>=5)return false;
            R.Id=First[I];
        }
        for(char C:Log)if(!R.Choose(int(C)-'0'))return false;
        Result=R;return true;
    }
}
