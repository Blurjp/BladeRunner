#pragma once
#include <unordered_map>
#include "Call97.h"

namespace Blue98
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
        const TCHAR* Trace[8];
        int Decision,Slot,Cycle;
        bool Kept,West,PrivateRun;
        int Side;
        bool Live;
        int Target,Promise;
    };
    #include "Blue98.inl"

    inline constexpr Sunday73::Point SampleStart{13520.,-183.};
    inline constexpr Sunday73::Point Berth{13758.,-183.};
    inline constexpr Sunday73::Place Stops[]={
        {Berth,0,TEXT("Night press / June Ford")},
        {Berth,0,TEXT("Rill Baths / Omar Bell")},
        {Berth,0,TEXT("Print works / Proof table")},
        {Berth,0,TEXT("Bath entrance / Rosa Ortiz")},
        {Berth,0,TEXT("Type loft / Agnes Clarke")},
        {Berth,0,TEXT("Type loft / Light table")},
        {Berth,0,TEXT("Rill Street / Notice case")},
        {Berth,0,TEXT("Rill Baths / Lane gate")}
    };
    inline const Sunday73::Place& Stop(int Site){return Stops[Site];}
    inline bool AtGate(double X,double Y){
        const double U=X-Berth.X,V=Y-Berth.Y;
        return U*U+V*V<=91.*91.;
    }
    inline int Turn(int Slot,int Direction){return (Slot+(Direction>0?1:2))%3;}
    inline const TCHAR* Tap(int Site,int Index){
        constexpr const TCHAR* All[3][3]={{TEXT("CLEAR"),TEXT("BLUE"),TEXT("BLACK")},
            {TEXT("FRONT"),TEXT("MIDDLE"),TEXT("BACK")},{TEXT("SHALLOW"),TEXT("CENTER"),TEXT("DEEP")}};
        return All[Site==2?0:Site==5?1:2][Index>=0&&Index<3?Index:1];
    }
    struct Run
    {
        int Id=-1;
        std::string Log,Margin,Name,Last;
        bool Ready()const{return Id>=0;}
        const Page& Current()const{return Pages[Id];}
        bool Done()const{return Ready()&&!Current().Rooms;}
        const TCHAR* ReturnVisit(int Site)const{
            if(!Done())return nullptr;
            if(Site!=0&&Site!=1)return nullptr;
            return BackAtSound[Current().Decision-1][(Current().Kept?1:0)+(Current().West?2:0)+4*Current().Side+12*(Current().Promise-1)][Site==0?0:1];
        }
        int NextSite()const{return !Ready()?0:Done()?(Current().West?1:0):Current().At[0].Site;}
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
            if(!Ready()||Log.size()>=12||Key<1||Key>Current().Count)return false;
            const int Next=Current().Choices[Key-1].Next;
            if(Next<0||Next>=int(sizeof Pages/sizeof Pages[0]))return false;
            Log+=char('0'+Key);
            Id=Next;
            return true;
        }
        int Alignment()const{return Ready()?Current().Target:-1;}
        bool Matches(int Position)const{return Position>=0&&Position==Alignment();}
        bool Choose(int Site,int Local,int Position){
            if(Site==7&&!Matches(Position))return false;
            const auto* Line=At(Site);
            return Line&&Local>=1&&Local<=Line->Count&&Record(Line->Offset+Local);
        }
    };
    inline bool Restore(const Call97::Run& Before,const std::string& Log,Run& Result)
    {
        if(Log.size()>12)return false;
        Run R;
        if(Before.Done()){
            const auto& Prev=Before.Current();
            if(Prev.Decision<1||Prev.Decision>4||Prev.Promise<1||Prev.Promise>2)return false;
            if(Prev.Side<0||Prev.Side>2)return false;
            R.Id=First[Prev.Decision-1][Prev.Promise-1][Prev.Live?1:0][(Prev.West||Prev.Side==2)?1:0];
            if(R.Id<0||R.Id>=int(sizeof Pages/sizeof Pages[0]))return false;
        }
        for(char Key:Log)if(!R.Record(Key-'0'))return false;
        Result=R;
        return true;
    }
}

namespace Margin98
{
    struct Reply { char Code; const TCHAR* Label; };
    struct Panel { int Site; const TCHAR* Note; Reply Options[2]; };
    struct State {
        int Promise;
        const char* Log;
        int Target;
        const TCHAR* Hint;
        Panel Panels[5];
        const Panel* At(int Site)const{
            for(const auto& Row:Panels)if(Site>0&&Row.Site==Site)return &Row;
            return nullptr;
        }
    };
    inline constexpr State Entries[]={
#include "Margin98.inl"
    };
    inline const State* Find(int Promise,const std::string& Log){
        if(Promise<0||Promise>2)return nullptr;
        struct Lookup {
            std::unordered_map<std::string,const State*> ByPromise[3];
            Lookup(){
                for(const auto& Entry:Entries)
                    ByPromise[Entry.Promise].emplace(Entry.Log,&Entry);
            }
        };
        static const Lookup Index;
        const auto& Bucket=Index.ByPromise[Promise];
        const auto It=Bucket.find(Log);
        return It==Bucket.end()?nullptr:It->second;
    }
    inline const State* Read(const Blue98::Run& Run,bool Wet=false){
        if(!Run.Done()||Run.Margin.size()>29||Run.Margin.find_first_of("#~@!%^")!=std::string::npos)return nullptr;
        const int Promise=Run.Current().Promise;
        const auto* Base=Find(Promise,Run.Margin.substr(0,8));
        if(!Base||Run.Margin.size()<8)return Base;
        const auto* Boat=Find(Promise,(Wet&&Run.Margin.size()==8?"~":"#")+Run.Margin.substr(7,4));
        if(!Boat||Run.Margin.size()<11)return Boat;
        const auto* Mill=Find(0,"@"+Run.Margin.substr(8,6));
        if(!Mill||Run.Margin.size()<14)return Mill;
        const auto* Hour=Find(0,"!"+Run.Margin.substr(11,6));
        if(!Hour||Run.Margin.size()<18)return Hour;
        const auto* Memory=Find(Promise,"%"+Run.Margin.substr(6,2)+Run.Margin.substr(17,7));
        if(!Memory||Run.Margin.size()<25)return Memory;
        return Find(0,"^"+Run.Margin.substr(20,1)+Run.Margin.substr(23));
    }
    inline const Panel* Inspect(const Blue98::Run& Run,int Site,bool Wet=false){
        // A Name Aboard closes an errand that was never started.
        if(!Run.Name.empty()&&Run.Margin.empty())return nullptr;
        const auto* StateNow=Read(Run,Wet);
        if(!StateNow)return nullptr;
        if(const auto* Row=StateNow->At(Site))return Row;
        if(Run.Margin.size()<8)return nullptr;
        if(Run.Margin.size()>=25){
            const auto* Memory=Find(Run.Current().Promise,"%"+Run.Margin.substr(6,2)+Run.Margin.substr(17,7));
            if(const auto* Row=Memory->At(Site))return Row;
        }
        if(Run.Margin.size()>=18){
            const auto* Hour=Find(0,"!"+Run.Margin.substr(11,6));
            if(const auto* Row=Hour->At(Site))return Row;
        }
        if(Run.Margin.size()>=14){
            const auto* Mill=Find(0,"@"+Run.Margin.substr(8,6));
            if(const auto* Row=Mill->At(Site))return Row;
        }
        if(Run.Margin.size()>=11){
            const auto* Boat=Find(Run.Current().Promise,"#"+Run.Margin.substr(7,4));
            if(const auto* Row=Boat->At(Site))return Row;
        }
        return Find(Run.Current().Promise,Run.Margin.substr(0,8))->At(Site);
    }
    inline bool Choose(Blue98::Run& Run,int Site,int Key,bool Wet=false){
        if(Key<1||Key>2)return false;
        const auto* Row=Inspect(Run,Site,Wet);
        if(!Row||!Row->Options[Key-1].Code)return false;
        Run.Margin+=Row->Options[Key-1].Code;
        return true;
    }
}
