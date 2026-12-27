#pragma once
#include "Window87.h"

namespace Signature88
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
        bool Trust,Tag;
        int Promise;
    };
    #include "Signature88.inl"

    inline constexpr Sunday73::Point SampleStart{13520.,-183.};
    inline constexpr Sunday73::Point Berth{13758.,-183.};
    inline constexpr Sunday73::Place Stops[]={
        {Berth,0,TEXT("Low Water Post   /   Diver’s bench")},
        {Berth,0,TEXT("West gate   /   Tide clock")},
        {Berth,0,TEXT("East gate   /   Red telephone")},
        {Berth,0,TEXT("Sorting hall   /   Impression press")},
        {Berth,0,TEXT("Sorting hall   /   Witness counter")},
        {Berth,0,TEXT("Low Water Post   /   Parcel chute")}
    };
    inline const TCHAR* HomeNote(int Decision,int StopId){
        constexpr const TCHAR* Notes[4][4]={
            {
                TEXT("Mara left the fare clock wound for two shifts. The hand has almost caught up with the minute she left."),
                TEXT("Edie is wrapping a book in waxed paper. “She reads out loud on the line. Thought we might give them a story that ends well.”"),
                TEXT("Leon leaves two lights on. “If she surfaces in the dark I want her to know which one is home.”"),
                TEXT("Under the dial a new number has been scratched in the paint. It connects to a breathing hose.")
            },
            {
                TEXT("The relief sheet has a hole where Mara crossed her name out. The carbon underneath still has it."),
                TEXT("Edie has set a third place. “They keep saying they have nothing to talk about. They’ve been saying it for an hour.”"),
                TEXT("Leon has taken his jacket off the hook beside the door. He asks if you know how to put a record on."),
                TEXT("For the first time the public telephone is free. Someone has left a dry pair of gloves on the shelf.")
            },
            {
                TEXT("A note by the clock reads BACK AFTER BREAKFAST. Three dates have been crossed out."),
                TEXT("Edie packs two breakfasts in one tin. “If I send it over empty tomorrow, one of them will have to come and see me.”"),
                TEXT("Leon is setting the alarm. He turns the clock round so he cannot see the time."),
                TEXT("A voice asks whether this is the post office. A second voice says, very quietly, “Please keep trying.”")
            },
            {
                TEXT("The spare driver’s badge has your name on it. Your shift starts before the first bus."),
                TEXT("Edie writes your name on a bread bag. “Your first morning is on me. Tomorrow I’m charging you double.”"),
                TEXT("Leon passes you his thermos. A label under the lid says DON’T BRING IT BACK EMPTY."),
                TEXT("Your relief worker has taped a list of callers to the wall. The first one has the same handwriting as the last.")
            }
        };
        const int J=StopId==0?0:StopId>=3&&StopId<=5?StopId-2:-1;
        return Decision>=1&&Decision<=4&&J>=0?Notes[Decision-1][J]:nullptr;
    }
    inline const TCHAR* Cue(int Slot){
        constexpr const TCHAR* Lines[]={
            TEXT("TIDE   /   A line of salt crosses the stamp. Under the gum the paper is still dry. The stamp went on after the water fell."),
            TEXT("CREASE   /   Unfolded, the slip fits the inside of a child’s paper boat. On the keel, in pencil, is your old bus number."),
            TEXT("INK   /   Two strokes, made hours apart. The signature on the back has the same tremor as the one on the front.")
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
        return Slot==0?TEXT("TIDE"):Slot==1?TEXT("CREASE"):TEXT("INK");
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
    inline bool Restore(const Window87::Run& Before,const std::string& Log,Run& Result)
    {
        if(Log.size()>8)return false;
        Run R;
        if(Before.Done()){
            const auto& Prev=Before.Current();
            if(Prev.Decision<1||Prev.Decision>4||Prev.Promise<1||Prev.Promise>2)return false;
            R.Id=First[Prev.Decision-1][Prev.Promise-1];
            if(R.Id<0||R.Id>=int(sizeof Pages/sizeof Pages[0]))return false;
        }
        for(char Key:Log)if(!R.Record(Key-'0'))return false;
        Result=R;
        return true;
    }
}
