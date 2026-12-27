#pragma once
#include "House76.h"

namespace Echo77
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
    };
    struct Entry { unsigned Path; int First; };
    #include "Echo77.inl"

    inline Sunday73::Place Stop(int Site,bool Indoor=false)
    {
        if(Site==1)return House76::Stop(0,Indoor);
        auto Mark=Sunday73::Stops[2];
        Mark.Name=TEXT("Salt Terrace   /   Gabriel Vega   /   S3");
        return Mark;
    }
    inline int Near(const Sunday73::Point& P,int Level,bool Riding,bool Driving,bool Indoor=false)
    {
        if(Riding||Driving)return -1;
        for(int I=0;I<2;I++){
            const auto Mark=Stop(I,Indoor);
            if(Mark.Level==Level&&std::hypot(P.X-Mark.Feet.X,P.Y-Mark.Feet.Y)<81.)return I;
        }
        return -1;
    }
    struct Run
    {
        int Id=-1;
        std::string Log;
        bool Ready()const{return Id>=0;}
        const Page& Current()const{return Pages[Id];}
        bool Done()const{return Ready()&&Current().Count==0;}
        bool ActiveAt(int Site)const{return Ready()&&!Done()&&Current().Site==Site;}
        bool Choose(int Key){
            if(!Ready()||Key<1||Key>Current().Count)return false;
            Log+=char('0'+Key);
            Id=Current().Choices[Key-1].Next;
            return true;
        }
    };
    inline bool Restore(const House76::Run& Before,const std::string& Log,Run& Result)
    {
        if(Log.size()>10)return false;
        Run R;
        if(Before.Done()){
            if(Before.Log.size()>10)return false;
            unsigned Code=static_cast<unsigned>(Before.Current().Prior);
            for(const char Key:Before.Log){
                if(Key<'1'||Key>'3')return false;
                Code=Code*5u+unsigned(Key-'0');
            }
            for(const auto& Item:Starts)if(Item.Path==Code){R.Id=Item.First;break;}
            if(!R.Ready())return false;
        }
        for(const char Key:Log)if(!R.Choose(int(Key)-'0'))return false;
        Result=R;
        return true;
    }
}
