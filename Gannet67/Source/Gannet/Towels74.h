#pragma once
#include "Pier74.h"
#include "House76.h"
#include "Echo77.h"
#include "Chime78.h"
#include "Undertow79.h"
#include "Needle80.h"
#include "Sounding81.h"
#include "Blue98.h"
#include "Present100.h"
#include <string>

namespace Towels74
{
    struct Option {const TCHAR* Label;const TCHAR* Id;int To;};
    struct Page
    {
        Pier74::Site At;
        const TCHAR* Speaker;
        const TCHAR* Words;
        bool Strip;
        int Count;
        Option Options[4];
        const TCHAR* Caption;
        const TCHAR* Memo;
        const TCHAR* Message;
        const TCHAR* Favour;
    };
    struct Band {const TCHAR* Time;const TCHAR* Label;const TCHAR* Hint;};
    #include "Towels74.inl"

    inline int Opening(const Sunday73::Duty& D)
    {
        using Pick=Sunday73::Pick;
        if(!D.Active||!D.Filed||D.Decision<Pick::Cover||D.Decision>Pick::Loan)return -1;
        const bool Pair=D.Kit==Pick::Pair;
        const bool Wire=Pair||D.Decision==Pick::Loan||(D.Proof==Pick::Tap&&D.Ruth==Pick::Yes);
        const int Group=8*(int(D.Decision)-int(Pick::Cover))+4*int(Pair)+2*int(Wire)+int(D.Last==Pick::Sit);
        return Entry[Group];
    }

    // A brief independent suffix keeps old case files intact. The third
    // strip action is stored as a distinct receipt with its required notch.
    struct Run
    {
        int Id=-1,Tick=0,Stamp=0;
        std::string Path;
        Quiet74::Call Late;
        Register75::Run Register;
        House76::Run Film;
        Echo77::Run Echo;
        Chime78::Run Chime;
        Undertow79::Run Undertow;
        Needle80::Run Needle;
        Sounding81::Run Sounding;
        Forward82::Run Forward;
        Visitor83::Run Visitor;
        Passenger84::Run Passenger;
        Manifest85::Run Manifest;
        Relief86::Run Relief;
        Window87::Run Window;
        Signature88::Run Signature;
        Towel89::Run Towel;
        Reel90::Run Reel;
        Sole91::Run Sole;
        Key92::Run Spare;
        Bed93::Run Cot;
        Reed94::Run Reed;
        Place95::Run Place;
        Answer96::Run Meridian;
        Call97::Run Spindle;
        Blue98::Run Rill;
        bool Started()const{return Id>=0;}
        bool Active()const{return Id>=0&&Pages[Id].Count>0;}
        bool Closed()const{return Id>=0&&Pages[Id].Count==0;}
        const Page& Current()const{return Pages[Id];}
        bool OnStrip()const{return Active()&&Current().Strip;}
        bool Leaving()const{return Closed()&&std::basic_string<TCHAR>(Current().Favour)==TEXT("lane");}
        bool Begin(const Sunday73::Duty& D)
        {
            if(Started())return false;
            const int First=Opening(D);
            if(First<0)return false;
            Id=First;Path="T";Tick=Stamp=0;
            return true;
        }
        bool Slide(int To)
        {
            if(!OnStrip()||To<0||To>4)return false;
            Tick=To;
            return true;
        }
        bool Allows(int Key)const
        {
            return Active()&&Key>0&&Key<=4&&Key<=Current().Count&&(!OnStrip()||Key!=3||Tick==3);
        }
        bool Answer(int Key)
        {
            if(!Allows(Key))return false;
            if(OnStrip()){
                Stamp=Key;
                Path+=char('a'+Tick);
            }
            Path+=char('0'+Key);
            Id=Current().Options[Key-1].To;
            return true;
        }
        const TCHAR* Note(int Room)const
        {
            if(!Closed())return TEXT("");
            if(Room==0)return Current().Memo;
            if(Room==1)return Current().Message;
            return TEXT("");
        }
    };

    inline bool Replay(const Sunday73::Duty& D,const std::string& Log,int Notch,Run& Out)
    {
        Run Next;
        if(Log.empty()){
            if(Notch!=0)return false;
            Out=Next;
            return true;
        }
        if(Log[0]!='T'||Log.size()>36||!Next.Begin(D))return false;
        for(std::size_t I=1;I<Log.size();I++){
            if(Next.OnStrip()){
                if(!Next.Slide(int(Log[I])-'a')||++I>=Log.size())return false;
            }
            if(!Next.Answer(int(Log[I])-'0'))return false;
        }
        if(Next.OnStrip()){
            if(!Next.Slide(Notch))return false;
        }else if(Next.Tick!=Notch)return false;
        Out=Next;
        return true;
    }

    // Extend only a new cinema sample. Commit the rehearsal after replaying
    // every choice through the same dialogue transitions as a regular save.
    inline bool SaltSample(Run& Story)
    {
        if(!Story.Film.Ready()||Story.Echo.Ready()||Story.Chime.Ready()||Story.Undertow.Ready()||Story.Needle.Ready()||Story.Sounding.Ready()||Story.Forward.Ready()||Story.Visitor.Ready()||Story.Passenger.Ready()||Story.Manifest.Ready()||Story.Relief.Ready()||Story.Window.Ready()||Story.Signature.Ready()||Story.Towel.Ready()||Story.Reel.Ready()||Story.Sole.Ready()||Story.Spare.Ready()||Story.Cot.Ready())return false;
        Run Next=Story;
        for(int I=0;I<32&&!Next.Film.Done();++I)if(!Next.Film.Choose(1))return false;
        if(!Next.Film.Done()||!Echo77::Restore(Next.Film,"11111",Next.Echo)||!Next.Echo.Done()||
           !Chime78::Restore(Next.Echo,"1112112",Next.Chime)||!Next.Chime.Done()||
           Next.Chime.Current().Decision!=3||
           !Undertow79::Restore(Next.Chime,"",Next.Undertow)||!Next.Undertow.Ready())return false;
        Story=Next;
        return true;
    }

    // F starts at the same pavement as C. Resolve every prior reply in a
    // temporary record so a failed rehearsal cannot leave a partial path.
    inline bool FittingSample(Run& Story)
    {
        Run Next=Story;
        if(!SaltSample(Next)||
           !Undertow79::Restore(Next.Chime,"1111111",Next.Undertow)||!Next.Undertow.Done()||
           !Needle80::Restore(Next.Undertow,"",Next.Needle)||!Next.Needle.ActiveAt(1))return false;
        Story=Next;
        return true;
    }

    // Rehearse the fitting on a copy. Only a complete validated handoff
    // can put a sample at East Steps with an unanswered first question.
    inline bool SoundingSample(Run& Story)
    {
        Run Next=Story;
        if(!FittingSample(Next)||
           !Needle80::Restore(Next.Undertow,"11111111",Next.Needle)||!Next.Needle.Done()||
           !Sounding81::Restore(Next.Needle,"",Next.Sounding)||!Next.Sounding.ActiveAt(0))return false;
        Story=Next;
        return true;
    }

    // Reconstruct every prior receipt on a copy before changing a sample.
    // An interrupted or stale route never replaces the player's record.
    inline bool ForwardSample(Run& Story)
    {
        Run Next=Story;
        if(!SoundingSample(Next)||
           !Sounding81::Restore(Next.Needle,"111111111",Next.Sounding)||!Next.Sounding.Done()||
           !Forward82::Restore(Next.Sounding,"",Next.Forward)||!Next.Forward.ActiveAt(0))return false;
        Story=Next;
        return true;
    }

    inline bool VisitorSample(Run& Story)
    {
        Run Next=Story;
        if(!ForwardSample(Next)||
           !Forward82::Restore(Next.Sounding,"1111111",Next.Forward)||!Next.Forward.Done()||
           !Visitor83::Restore(Next.Forward,"",Next.Visitor)||!Next.Visitor.ActiveAt(0))return false;
        Story=Next;
        return true;
    }

    inline bool PassengerSample(Run& Story)
    {
        Run Next=Story;
        if(!VisitorSample(Next)||
           !Visitor83::Restore(Next.Forward,"1521113",Next.Visitor)||!Next.Visitor.Done()||
           !Passenger84::Restore(Next.Visitor,"",Next.Passenger)||!Next.Passenger.ActiveAt(0))return false;
        Story=Next;
        return true;
    }

    inline bool ManifestSample(Run& Story)
    {
        Run Next=Story;
        if(!PassengerSample(Next)||
           !Passenger84::Restore(Next.Visitor,"13121123",Next.Passenger)||!Next.Passenger.Done()||
           !Manifest85::Restore(Next.Passenger,"",Next.Manifest)||!Next.Manifest.ActiveAt(0))return false;
        Story=Next;
        return true;
    }

    inline bool ReliefSample(Run& Story)
    {
        Run Next=Story;
        if(!ManifestSample(Next)||
           !Manifest85::Restore(Next.Passenger,"11121121",Next.Manifest)||!Next.Manifest.Done()||
           !Relief86::Restore(Next.Manifest,"",Next.Relief)||!Next.Relief.ActiveAt(0))return false;
        Story=Next;
        return true;
    }

    inline bool WindowSample(Run& Story)
    {
        Run Next=Story;
        if(!ReliefSample(Next)||
           !Relief86::Restore(Next.Manifest,"131111121",Next.Relief)||!Next.Relief.Done()||
           !Window87::Restore(Next.Relief,"",Next.Window)||!Next.Window.ActiveAt(0))return false;
        Story=Next;
        return true;
    }

    inline bool SignatureSample(Run& Story)
    {
        Run Next=Story;
        if(!WindowSample(Next)||
           !Window87::Restore(Next.Relief,"112111412",Next.Window)||!Next.Window.Done()||
           !Signature88::Restore(Next.Window,"",Next.Signature)||!Next.Signature.ActiveAt(0))return false;
        Story=Next;
        return true;
    }

    inline bool TowelSample(Run& Story)
    {
        Run Next=Story;
        if(!SignatureSample(Next)||
           !Signature88::Restore(Next.Window,"12221411",Next.Signature)||!Next.Signature.Done()||
           !Towel89::Restore(Next.Signature,"",Next.Towel)||!Next.Towel.ActiveAt(0))return false;
        Story=Next;
        return true;
    }

    inline bool ReelSample(Run& Story)
    {
        Run Next=Story;
        if(!TowelSample(Next)||
           !Towel89::Restore(Next.Signature,"11112141",Next.Towel)||!Next.Towel.Done()||
           !Reel90::Restore(Next.Towel,"",Next.Reel)||!Next.Reel.ActiveAt(0))return false;
        Story=Next;
        return true;
    }

    inline bool SoleSample(Run& Story)
    {
        Run Next=Story;
        if(!ReelSample(Next)||
           !Reel90::Restore(Next.Towel,"11113141",Next.Reel)||!Next.Reel.Done()||
           !Sole91::Restore(Next.Reel,"",Next.Sole)||!Next.Sole.ActiveAt(0))return false;
        Story=Next;
        return true;
    }

    inline bool KeySample(Run& Story)
    {
        Run Next=Story;
        if(!SoleSample(Next)||
           !Sole91::Restore(Next.Reel,"111513241",Next.Sole)||!Next.Sole.Done()||
           !Key92::Restore(Next.Sole,"",Next.Spare)||!Next.Spare.ActiveAt(0))return false;
        Story=Next;
        return true;
    }

    inline bool BedSample(Run& Story)
    {
        Run Next=Story;
        if(!KeySample(Next)||
           !Key92::Restore(Next.Sole,"111121111",Next.Spare)||!Next.Spare.Done()||
           !Bed93::Restore(Next.Spare,"",Next.Cot)||!Next.Cot.ActiveAt(0))return false;
        Story=Next;
        return true;
    }

    inline bool ReedSample(Run& Story)
    {
        Run Next=Story;
        if(!BedSample(Next)||
           !Bed93::Restore(Next.Spare,"1111211111",Next.Cot)||!Next.Cot.Done()||
           !Reed94::Restore(Next.Cot,"",Next.Reed)||!Next.Reed.ActiveAt(0))return false;
        Story=Next;
        return true;
    }

    inline bool PlaceSample(Run& Story)
    {
        Run Next=Story;
        if(!ReedSample(Next)||
           !Reed94::Restore(Next.Cot,"1121311142",Next.Reed)||!Next.Reed.Done()||
           !Place95::Restore(Next.Reed,"",Next.Place)||!Next.Place.ActiveAt(0))return false;
        Story=Next;
        return true;
    }

    inline bool MorningSample(Run& Story)
    {
        Run Next=Story;
        if(!PlaceSample(Next)||
           !Place95::Restore(Next.Reed,"123111141",Next.Place)||!Next.Place.Done()||
           !Answer96::Restore(Next.Place,"",Next.Meridian)||!Next.Meridian.ActiveAt(0))return false;
        Story=Next;
        return true;
    }

    inline bool SoundSample(Run& Story)
    {
        Run Next=Story;
        if(!MorningSample(Next)||
           !Answer96::Restore(Next.Place,"111111111141",Next.Meridian)||!Next.Meridian.Done()||
           !Call97::Restore(Next.Meridian,"",Next.Spindle)||!Next.Spindle.ActiveAt(0))return false;
        Story=Next;
        return true;
    }

    inline bool BlueSample(Run& Story)
    {
        Run Next=Story;
        if(!SoundSample(Next)||
           !Call97::Restore(Next.Meridian,"11111111411",Next.Spindle)||!Next.Spindle.Done()||
           !Blue98::Restore(Next.Spindle,"",Next.Rill)||!Next.Rill.ActiveAt(0))return false;
        Story=Next;
        return true;
    }

    inline std::string Preset()
    {
        using Pick=Sunday73::Pick;
        const std::basic_string<TCHAR> Start(GannetService::SundayPreset);
        std::string H;
        for(const auto C:Start)H+=char(C);
        int Id=0;
        if(!GannetService::Restore(H,int(H.size()),Id))return {};
        for(int Step=0;Step<40;Step++){
            const auto& L=GannetService::Lines[Id];
            if(L.Count==0)return H;
            int Key=1;
            for(int N=1;N<=L.Count;N++){
                const auto Tag=Pick(GannetService::SundayChoice(Id,N));
                if(Tag==Pick::Ask||Tag==Pick::Piano||Tag==Pick::Pair||Tag==Pick::Tap||
                   Tag==Pick::Yes||Tag==Pick::Share||Tag==Pick::Sit)Key=N;
            }
            H+=char('0'+Key);
            Id=GannetService::Pick(Id,Key);
        }
        return {};
    }
}
