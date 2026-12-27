#pragma once
#include "Echo77.h"

namespace Chime78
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
        bool Bell;
    };
    #include "Chime78.inl"

    inline Sunday73::Place Stop(int Site,bool Indoor=false)
    {
        auto Mark=Site==1?House76::Stop(0,Indoor):Sunday73::Stops[0];
        Mark.Name=!Site?TEXT("The Exchange   /   Service hatch   /   N2"):
            Indoor?TEXT("Low Tide   /   Sweets counter"):TEXT("Low Tide   /   Street intercom");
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
    // Visual strikes have a finite attack even at the 80 ms frame cap.
    // Sequence 1 is the family signal, sequence 2 is one isolated tap.
    inline int Strike(int Sequence,double Age)
    {
        if(Age<0.||(Sequence!=1&&Sequence!=2))return 0;
        if(Age<.115)return 1;
        if(Sequence==2)return 0;
        if(Age>=.23&&Age<.345)return 2;
        return Age>=1.10&&Age<1.32?3:0;
    }
    // The second bell is on the other end of the wire. Choice three
    // leaves the player's hammer still until that answer arrives.
    inline double ReturnAt(int Sequence)
    {
        return Sequence==1?1.59:Sequence==2?.095:.53;
    }
    inline int Lamp(int Sequence,double Age,bool Answer)
    {
        return Answer&&Age>=ReturnAt(Sequence)?Strike(1,Age-ReturnAt(Sequence)):Strike(Sequence,Age);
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
            if(!Ready()||Log.size()>=12||Key<1||Key>4||Key>Current().Count)return false;
            const int Next=Current().Choices[Key-1].Next;
            if(Next<0||Next>=int(sizeof Pages/sizeof Pages[0]))return false;
            Log+=char('0'+Key);
            Id=Next;
            return true;
        }
    };
    // Replay from the previous case. The sixth answer only exists on the
    // route through the box office. The short piano route uses column zero.
    inline bool Restore(const Echo77::Run& Before,const std::string& Log,Run& Result)
    {
        if(Log.size()>12)return false;
        Run R;
        if(Before.Done()){
            const int Row=Before.Current().Decision-1;
            const int Column=Before.Log.size()>5?Before.Log[5]-'0':0;
            if(Row<0||Row>=4||Column<0||Column>=3||(Before.Log.size()>5&&!Column))return false;
            R.Id=First[Row][Column];
            if(R.Id<0||R.Id>=int(sizeof Pages/sizeof Pages[0]))return false;
        }
        for(char Key:Log)if(!R.Choose(Key-'0'))return false;
        Result=R;
        return true;
    }
}
