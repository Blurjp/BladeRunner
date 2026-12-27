#pragma once
#include "Signature88.h"

namespace Towel89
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
        const TCHAR* Trace[6];
        int Decision,Slot;
        bool Kept,Hem;
        int Promise;
    };
    #include "Towel89.inl"

    inline constexpr Sunday73::Point SampleStart{13520.,-183.};
    inline constexpr Sunday73::Point Berth{13758.,-183.};
    inline constexpr Sunday73::Place Stops[]={
        {Berth,0,TEXT("Argent Baths   /   Party line")},
        {Berth,0,TEXT("Reception   /   Towel counter")},
        {Berth,0,TEXT("Changing rooms   /   Locker 14")},
        {Berth,0,TEXT("Washhouse   /   Steam press")},
        {Berth,0,TEXT("Service floor   /   Pump room")},
        {Berth,0,TEXT("Reception   /   Towel return")}
    };
    inline const TCHAR* AfterWash(int Decision,int Site){
        constexpr const TCHAR* Lines[4][2]={
            {TEXT("Nadine is selling tram tickets through the parcel window. On the till, in her small neat hand, a tally of what she owes Tomas."),TEXT("Mara says a man tried to pay his fare with a cake of soap. “I took it. He put it down as if it were the last thing he owned.”")},
            {TEXT("A woman in a clean shirt has come to collect her letters. Nadine lets her open them at the counter. Neither of them looks up."),TEXT("Mara holds the receiver out over the rail. The night shift is singing in the queue for the tram. One voice lets the others get a whole bar ahead.")},
            {TEXT("Fifteen forms are drying on the radiator. Nadine takes a sixteenth from the drawer. “Just in case she changes her mind.”"),TEXT("Mara asks if the name will show through the chalk. “She’s my lodger. They read the lists where she works.”")},
            {TEXT("Two men from the queue are wringing out the mail sacks. Nadine takes off her rings. For once she lets someone else hold them."),TEXT("Mara wants to know how to get a wet glove off a telephone. You tell her to turn it inside out. She laughs. “That’s how it got there.”")}
        };
        return Decision>=1&&Decision<=4&&(Site==0||Site==2)?Lines[Decision-1][Site==0?0:1]:nullptr;
    }
    inline const TCHAR* Cue(int Slot){
        constexpr const TCHAR* Lines[]={
            TEXT("COLD   /   A tracing of the hem. Keeps the chalk and leaves the boiler full. The waxed pocket stays shut."),
            TEXT("WARM   /   Soften the wax. The chalk survives. Enough steam left for a short wash if someone feeds the second boiler."),
            TEXT("HOT   /   The laundry ink will come up. The chalk will run. There will be no steam left until morning.")
        };
        return Lines[Slot>=0&&Slot<3?Slot:1];
    }
    inline const Sunday73::Place& Stop(int Site){return Stops[Site];}
    inline bool AtGate(double X,double Y){
        const double U=X-Berth.X,V=Y-Berth.Y;
        return U*U+V*V<=91.*91.;
    }
    inline int Turn(int Slot,int Direction){return (Slot+(Direction>0?1:2))%3;}
    inline const TCHAR* Destination(int Slot)
    {
        return Slot==0?TEXT("COLD"):Slot==1?TEXT("WARM"):TEXT("HOT");
    }
    struct Run
    {
        int Id=-1;
        // Rebuild the two visible actions even when later dialogue converges.
        bool Carried=false,Heated=false;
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
            if(Log.size()==2||Log.size()==3){
                for(int I=0;I<Current().Rooms;++I){
                    const auto& Row=Current().At[I];
                    const int Reply=Key-Row.Offset;
                    if(Reply<1||Reply>Row.Count)continue;
                    if(Row.Site==2)Carried=Reply==2;
                    if(Row.Site==4)Heated=Reply==1;
                }
            }
            Log+=char('0'+Key);
            Id=Next;
            return true;
        }
        bool Choose(int Site,int Local){
            const auto* Line=At(Site);
            return Line&&Local>=1&&Local<=Line->Count&&Record(Line->Offset+Local);
        }
    };
    inline bool Restore(const Signature88::Run& Before,const std::string& Log,Run& Result)
    {
        if(Log.size()>8)return false;
        Run R;
        if(Before.Done()){
            const auto& Prev=Before.Current();
            if(Prev.Decision<1||Prev.Decision>4||Prev.Promise<1||Prev.Promise>2)return false;
            R.Id=First[Prev.Decision-1][Prev.Promise-1][int(Prev.Tag)];
            if(R.Id<0||R.Id>=int(sizeof Pages/sizeof Pages[0]))return false;
        }
        for(char Key:Log)if(!R.Record(Key-'0'))return false;
        Result=R;
        return true;
    }
}
