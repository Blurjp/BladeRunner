#pragma once
#include "Register75.h"

namespace House76
{
    struct Option { const TCHAR* Text; int Next; };
    struct Page
    {
        int Site,Prior,Track,Decision;
        bool Editor;
        const TCHAR *Actor,*Text,*Label;
        int Count;
        Option Choices[3];
        const TCHAR* Trace[4];
    };
    #include "House76.inl"
    // The V75 native street hosts an outdoor screening beside the shutter.
    // Keep the story's indoor coordinates intact for the full cinema build.
    inline Sunday73::Place Stop(int Site)
    {
        auto Visit=Places[Site];
        if(Site<3){
            Visit.Feet.Y=-2270.;
            static const TCHAR* const Labels[]={
                TEXT("Low Tide   /   Miles on the intercom"),
                TEXT("Low Tide   /   Projection cart"),
                TEXT("Low Tide   /   Street screen")
            };
            Visit.Name=Labels[Site];
        }
        return Visit;
    }
    inline int Near(const Sunday73::Point& P,int Level,bool Riding,bool Driving)
    {
        if(Level||Riding||Driving)return -1;
        for(int I=0;I<4;I++){
            const auto Q=Stop(I).Feet;
            if(std::hypot(P.X-Q.X,P.Y-Q.Y)<81.)return I;
        }
        return -1;
    }
    struct Run
    {
        int Id=-1,Wheel=0;
        std::string Log;
        bool Ready()const{return Id>=0;}
        const Page& Current()const{return Pages[Id];}
        bool Done()const{return Ready()&&Current().Count==0;}
        bool Editing()const{return Ready()&&Current().Editor;}
        bool Turn(int Value){
            if(!Editing()||Value<0||Value>2)return false;
            Wheel=Value;return true;
        }
        int Preview()const{
            if(!Ready())return 0;
            if(Editing())return Wheel+1;
            return Current().Decision?Current().Decision:Current().Track;
        }
        bool Choose(int Key)
        {
            if(!Ready()||Key<1||Key>Current().Count)return false;
            if(Editing()&&Key!=Wheel+1)return false;
            Log+=char('0'+Key);
            Id=Current().Choices[Key-1].Next;
            Wheel=0;
            return true;
        }
        bool ActiveAt(int Site)const{return Ready()&&!Done()&&Current().Site==Site;}
    };
    inline bool Restore(const Register75::Run& Before,const std::string& Log,int Wheel,Run& Result)
    {
        if(Log.size()>10||Wheel<0||Wheel>2)return false;
        Run R;
        if(Before.Done()){
            const int I=Before.Current().Decision-1;
            if(I<0||I>=4)return false;
            R.Id=First[I];
        }
        for(char C:Log){
            const int Key=int(C)-'0';
            if(R.Editing()&&!R.Turn(Key-1))return false;
            if(!R.Choose(Key))return false;
        }
        if(Wheel&&!R.Turn(Wheel))return false;
        Result=R;return true;
    }
}
