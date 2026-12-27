#pragma once
#include "Journey69.h"

// SundayChoice is generated from keyed script replies. Replaying the
// original history is sufficient, even when two paths share a terminal.
namespace Sunday73
{
    using Point=GannetService::FStep68;
    enum class Pick
    {
        None=0, Promise, Ask, Clock, Cot, Piano, Offer, Paper, Pair, Tap, Copy,
        Speak, Yes, No, Cover, Private, Share, Back, Slot, Loan, Tell, Sit
    };
    struct Duty
    {
        Pick Deal=Pick::None,Order=Pick::None,Kit=Pick::None,Proof=Pick::None;
        Pick Ruth=Pick::None,Decision=Pick::None,Last=Pick::None;
        bool Active=false,Filed=false;
        bool Closed() const {return Decision==Pick::Back;}
        bool Frozen() const {return Decision==Pick::None&&Deal==Pick::Clock;}
        bool ExtraPlace() const {return Last==Pick::Sit&&Ruth==Pick::Yes;}
        void Choose(Pick P)
        {
            if(P==Pick::None)return;
            if(P<=Pick::Clock)Deal=P;
            else if(P<=Pick::Piano)Order=P;
            else if(P<=Pick::Pair)Kit=P;
            else if(P<=Pick::Speak)Proof=P;
            else if(P<=Pick::No)Ruth=P;
            else if(P<=Pick::Loan)Decision=P;
            else Last=P;
        }
    };
    template<class String>
    bool Restore(const String& Log,int Count,Duty& Out)
    {
        if(Count<0||Count>240)return false;
        Duty Result;
        int Id=GannetService::Start;
        for(int I=0;I<Count;++I){
            const int Key=int(Log[I])-'0';
            const int To=GannetService::Pick(Id,Key);
            if(To==Id)return false;
            if(GannetService::Lines[Id].Trip>=36)
                Result.Choose(Pick(GannetService::SundayChoice(Id,Key)));
            Id=To;
        }
        const auto& L=GannetService::Lines[Id];
        Result.Active=L.Trip>=36&&L.Trip<=38;
        Result.Filed=Result.Active&&!L.Count;
        if(Result.Filed&&Result.Decision==Pick::None)return false;
        Out=Result;
        return true;
    }

    // The two southern pickups share exactly the same footprint.
    struct Place { Point Feet; int Level; const TCHAR* Name; };
    inline constexpr Place Stops[]={
        {{-3335,267},2,TEXT("The Exchange   /   Breakfast hatch   /   N2")},
        {{-3335,-2767},1,TEXT("Flat 09   /   Call switch   /   S1")},
        {{-3335,-2767},3,TEXT("Salt Terrace   /   Upright   /   S3")}
    };
    inline int Near(Point P,int Floor,bool Riding,bool Seated)
    {
        if(Riding||Seated)return -1;
        for(int I=0;I<3;++I){
            const auto& Site=Stops[I];
            if(Floor==Site.Level&&std::hypot(P.X-Site.Feet.X,P.Y-Site.Feet.Y)<81)return I;
        }
        return -1;
    }

    // Review is a tour of the consequences, separate from the immutable
    // choices. Returning from a failed or interrupted walk does not move it.
    struct Tour
    {
        int Next=0,Reading=-1;
        void Visit(int Room){Reading=Room;Next=(Room+1)%3;}
        void Leave(){Reading=-1;}
    };
    struct Trace
    {
        const TCHAR* Readout;
        const TCHAR* Detail;
    };
    inline constexpr Trace Changes[6][3]={
        {
            {TEXT("ARCHER / 04H"),TEXT("The payslip is already folded to the width of Nell's locker door. She has underlined the first initial twice. N.")},
            {TEXT("KEY RETURN"),TEXT("A square of harbour light travels across the floor as the wind turns the box. The key is still on its string inside it.")},
            {TEXT("COVER / 04H"),TEXT("On Ruth's pad there are two drawings of a box. Beside the smaller one she has written which end to put the kettle in.")}
        },{
            {TEXT("CARD ACTIVE"),TEXT("A wet circle has appeared under Nell's cap. In its reflection the little green rectangle of Kit's card looks twice as bright.")},
            {TEXT("REGULAR"),TEXT("Someone has written NEXT SUNDAY in the margin of the swimming timetable, then rubbed it out. The paper is thin enough to see through.")},
            {TEXT("OLD ROTA"),TEXT("Ruth's afternoon marks are still here. They are the same length as the printed hours on either side of them.")}
        },{
            {TEXT("SHARED / 06H"),TEXT("The ticket printer has put two names on the same line. The cook has torn off the blank paper above it for a bookmark.")},
            {TEXT("TRIAL / 06W"),TEXT("Six weeks fit on the back of a food card. Kit has drawn the first morning as a row of little squares. None is ticked yet.")},
            {TEXT("RELAY PAID"),TEXT("A fresh claim slip is propped against the music rest. Ruth has made small raised dots under the word PAID.")}
        },{
            {TEXT("CLAIM / 02"),TEXT("The carbon has come out in two colours. You can separate the copies until you get to the signatures, where the pen went through both.")},
            {TEXT("POST ON HOLD"),TEXT("A red strip runs across the bed. It has been peeled back just far enough to get a hand underneath the pillow.")},
            {TEXT("REVIEW"),TEXT("A length of string lies across the piano stool. Knots mark the width of the door and the width of a single bed.")}
        },{
            {TEXT("RELIEF / 03"),TEXT("Three cups stand upside down by the sink. A fourth is still in Nell's hand. Her thumb has gone white against the handle.")},
            {TEXT("CALLS HELD"),TEXT("The receiver is face down. The address label has been scraped off with the serrated edge of a locker key.")},
            {TEXT("LINE PUBLIC"),TEXT("Ruth has slipped a second strip of felt under the first. The next time the bell rings, only the brass weight moves.")}
        },{
            {TEXT("GUEST SHIFT"),TEXT("The printer waits for a name beside your call sign. Nell's thumbprint is still drying on the empty square below it.")},
            {TEXT("GUEST TO 18"),TEXT("Your call sign is lit above the blanket. The lamp changes when you block it with your hand. Nobody has asked for a signature.")},
            {TEXT("GUEST RELAY"),TEXT("Under the music rest, someone has made room for one extra line. A pencil lies across it, sharpened at both ends.")}
        }
    };
    inline const Trace& Observation(const Duty& D,int Room)
    {
        return Changes[int(D.Decision)-int(Pick::Cover)][Room];
    }
    inline const TCHAR* Label(const Duty& D,int Room)
    {
        if(!D.Active)return TEXT("STANDBY");
        if(D.Decision!=Pick::None)return Observation(D,Room).Readout;
        if(Room==0)return D.Frozen()?TEXT("CARD HELD"):D.Deal==Pick::Promise?
            TEXT("OFF RECORD"):D.Deal==Pick::Ask?TEXT("INQUIRY"):TEXT("SUNDAY");
        if(Room==1)return D.Kit==Pick::Pair?TEXT("PATCHED"):D.Kit==Pick::Offer?
            TEXT("AM ONLY"):D.Kit==Pick::Paper?TEXT("COPY MADE"):TEXT("CALL 09");
        if(D.Ruth!=Pick::None)return D.Ruth==Pick::Yes?TEXT("SIGNED"):TEXT("PRIVATE");
        return D.Proof==Pick::Tap?TEXT("TEST RETURN"):D.Proof==Pick::Copy?
            TEXT("COPY MADE"):D.Proof==Pick::Speak?TEXT("LINE OPEN"):TEXT("BELL / 03");
    }
    // The same pulse travels from the keys to the answering unit. The
    // two lamps are a third of a second apart. No extra story clock is saved.
    inline double Signal(const Duty& D,int Room,double T)
    {
        if(!D.Active||D.Closed()||(Room==0&&D.Frozen())||D.Decision==Pick::Cover)return 0;
        const bool Tap=Room!=0&&D.Proof==Pick::Tap;
        if(!Tap&&D.Last!=Pick::Sit&&D.Kit!=Pick::Pair)return 0;
        const double Phase=std::fmod(T+(Room==1?2.06:Room==0?1.72:0.),2.4);
        if(Phase<0||Phase>.5)return 0;
        const double V=std::sin(6.283185307179586*Phase);
        return V*V;
    }

    // World-space camera marks look past the pickups to leave the
    // left half clear for the subject and the right half for the transcript.
    struct View { double X,Y,Z,A,B,C,Fov; };
    inline constexpr View Shots[]={
        {-3350,329,1518,-3268,126,1495,73},
        {-3254,-2831,1042,-3320,-2657,980,69},
        {-3326,-2791,1965,-3371,-2575,1922,69},
        {-2680,396,1513,-2687,505,1515,53}
    };
    inline int Shot(int Room,bool IsNell,bool Present)
    {
        return Room==0&&IsNell&&Present?3:Room;
    }
}
