#pragma once
#include "Towels74.h"
#include "Crossing85.h"
#include "Ward86.h"
#include "Route87.h"
#include "CaseJournal73.h"
#include "Transit74.h"
#include "Lift72.h"

// The base investigation is always kept in its own field, so no new action
// can alias an older numbered reply. Position data belongs to the new shift.
namespace Wake74
{
    // Campaigns and samples use separate columns throughout migration.
    // Only the newest pair is writable. An interrupted save in a newer
    // edition wins over a complete file from an older one.
    inline constexpr const TCHAR* Slots[][2]={
        {TEXT("Blue98.case"),TEXT("Blue98.sample")},
        {TEXT("Call97.case"),TEXT("Call97.sample")},
        {TEXT("Answer96.case"),TEXT("Answer96.sample")},
        {TEXT("Place95.case"),TEXT("Place95.sample")},
        {TEXT("Reed94.case"),TEXT("Reed94.sample")},
        {TEXT("Bed93.case"),TEXT("Bed93.sample")},
        {TEXT("Key92.case"),TEXT("Key92.sample")},
        {TEXT("Sole91.case"),TEXT("Sole91.sample")},
        {TEXT("Reel90.case"),TEXT("Reel90.sample")},
        {TEXT("Towel89.case"),TEXT("Towel89.sample")},
        {TEXT("Signature88.case"),TEXT("Signature88.sample")},
        {TEXT("Window87.case"),TEXT("Window87.sample")},
        {TEXT("Relief86.case"),TEXT("Relief86.sample")},
        {TEXT("Manifest85.case"),TEXT("Manifest85.sample")},
        {TEXT("Passenger84.case"),TEXT("Passenger84.sample")},
        {TEXT("Visitor83.case"),TEXT("Visitor83.sample")},
        {TEXT("Forward82.case"),TEXT("Forward82.sample")},
        {TEXT("Sounding81.case"),TEXT("Sounding81.sample")},
        {TEXT("Fitting80.case"),TEXT("Fitting80.sample")},
        {TEXT("Undertow79.case"),TEXT("Undertow79.sample")},
        {TEXT("Chime78.case"),TEXT("Chime78.sample")},
        {TEXT("LowTide77.case"),TEXT("LowTide77.sample")},
        {TEXT("House76.case"),TEXT("House76.sample")}
    };
    inline const TCHAR* CurrentSlot(bool Sample){return Slots[0][int(Sample)];}
    template<class Store,class Resolve>
    inline auto SourceSlot(Store& Files,bool Sample,Resolve FullPath)
    {
        for(const auto& Pair:Slots){
            const auto Path=FullPath(Pair[int(Sample)]);
            const auto Source=CaseJournal73::ReadPath(Files,Path,Path+TEXT(".previous"));
            if(Files.Exists(Source))return Source;
        }
        return FullPath(CurrentSlot(Sample));
    }

    struct Record
    {
        std::string History;
        int Index=GannetService::Start;
        Towels74::Run Story;
        Drive69::State Car;
        bool Driving=false,Morning=false,Front=false;
        int Trim=0;
        Lift72::State Lift;
        Sunday73::Point Feet{};
        double Heading=90;
        bool Afloat=false;
        Crossing85::State Crossing;
        bool Indoors=false;
        Ward86::State Ward;
        bool OnRoute=false;
        Route87::State Bus;
    };

    inline std::string Footer(const std::string& S)
    {
        std::uint32_t V=0xffffffffu;
        for(unsigned char C:S){
            V^=C;
            for(int I=0;I<8;I++)V=(V>>1)^((V&1)?0xedb88320u:0u);
        }
        std::string Result;
        Transit74::Detail::Append(Result,~V,8);
        return Result;
    }
    inline bool ReadNumber(const std::string& S,std::size_t At,double& Value)
    {
        if(At+16>S.size())return false;
        std::uint64_t K=0;
        for(std::size_t I=At;I<At+16;I++){
            const char C=S[I];
            if(C>='0'&&C<='9')K=16*K+std::uint64_t(C-'0');
            else if(C>='a'&&C<='f')K=16*K+std::uint64_t(10+C-'a');
            else return false;
        }
        if(!Transit74::Detail::Finite(K))return false;
        std::memcpy(&Value,&K,sizeof Value);
        return true;
    }
    inline bool Read(const std::string& S,Record& Result,bool NellPresent,bool EarlierStreet=false,bool CinemaOpen=false,bool SaltOpen=false)
    {
        const bool SaltEdition=S.compare(0,5,"EL79/")==0;
        const bool InsideEdition=SaltEdition||S.compare(0,5,"EL77/")==0;
        // The campaign prefix, later case logs and a moving Route Four
        // checkpoint can exceed the old 650-byte limit before the footer.
        if(S.size()>1024||S.size()<16||(!InsideEdition&&S.compare(0,5,"EL74/")!=0))return false;
        const auto Last=S.size()-8;
        if(S[Last-1]!='/'||S.substr(Last)!=Footer(S.substr(0,Last)))return false;
        const auto Cut=S.find('/',5);
        if(Cut==std::string::npos||Cut>=Last)return false;
        Record R;
        R.Lift.CinemaOpen=CinemaOpen;R.Lift.SaltOpen=SaltOpen;
        R.History=S.substr(5,Cut-5);
        if(!GannetService::Restore(R.History,int(R.History.size()),R.Index))return false;
        if(Cut+1==Last){Result=R;return true;}
        const auto Mark=S.find('/',Cut+1);
        if(Mark==std::string::npos||Mark+56>=Last)return false;
        Sunday73::Duty D;
        if(!Sunday73::Restore(R.History,int(R.History.size()),D))return false;
        const auto Dot=S.find('.',Cut+1);
        if(Dot==std::string::npos||Dot>=Mark)return false;
        const auto Extra=S.find('.',Dot+1);
        const bool New=Extra<Mark;
        // An optional third dot stores a single reel position followed by
        // numbered replies. Never accept a position without prior choices.
        const auto Edit=New?S.find('.',Extra+1):std::string::npos;
        const bool Projecting=Edit<Mark;
        if(New&&Extra+1>=(Projecting?Edit:Mark))return false;
        // A fourth dot requires a nonempty return slip and a finished film.
        // Earlier saves unlock the opening without inferring any replies.
        const auto Slip=Projecting?S.find('.',Edit+1):std::string::npos;
        const bool Returned=Slip<Mark;
        const auto Tin=Returned?S.find('.',Slip+1):std::string::npos;
        const bool Packed=Tin<Mark;
        const auto Drum=Packed?S.find('.',Tin+1):std::string::npos;
        const bool Threaded=Drum<Mark;
        const auto Pattern=Threaded?S.find('.',Drum+1):std::string::npos;
        const bool Fitted=Pattern<Mark;
        const auto Signal=Fitted?S.find('.',Pattern+1):std::string::npos;
        const bool Tuned=Signal<Mark;
        const auto Address=Tuned?S.find('.',Signal+1):std::string::npos;
        const bool Posted=Address<Mark;
        const auto Door=Posted?S.find('.',Address+1):std::string::npos;
        const bool Visiting=Door<Mark;
        const auto Cuff=Visiting?S.find('.',Door+1):std::string::npos;
        const bool Tailoring=Cuff<Mark;
        const auto List=Tailoring?S.find('.',Cuff+1):std::string::npos;
        const bool Calling=List<Mark;
        const auto Rounds=Calling?S.find('.',List+1):std::string::npos;
        const bool OnDuty=Rounds<Mark;
        const auto Fare=OnDuty?S.find('.',Rounds+1):std::string::npos;
        const bool RidingBus=Fare<Mark;
        const auto Receipt=RidingBus?S.find('.',Fare+1):std::string::npos;
        const bool Witnessed=Receipt<Mark;
        const auto Wash=Witnessed?S.find('.',Receipt+1):std::string::npos;
        const bool Entered=Wash<Mark;
        const auto Screen=Entered?S.find('.',Wash+1):std::string::npos;
        const bool Watching=Screen<Mark;
        const auto Shoe=Watching?S.find('.',Screen+1):std::string::npos;
        const bool Repairing=Shoe<Mark;
        const auto Pier=Repairing?S.find('.',Shoe+1):std::string::npos;
        const bool Listening=Pier<Mark;
        const auto Kiln=Listening?S.find('.',Pier+1):std::string::npos;
        const bool Working=Kiln<Mark;
        const auto Ford=Working?S.find('.',Kiln+1):std::string::npos;
        const bool Riding=Ford<Mark;
        const auto Lane=Riding?S.find('.',Ford+1):std::string::npos;
        const bool Serving=Lane<Mark;
        const auto Court=Serving?S.find('.',Lane+1):std::string::npos;
        const bool VisitingCourt=Court<Mark;
        const auto Sound=VisitingCourt?S.find('.',Court+1):std::string::npos;
        const bool VisitingSound=Sound<Mark;
        const auto Baths=VisitingSound?S.find('.',Sound+1):std::string::npos;
        const bool VisitingRill=Baths<Mark;
        const auto Edge=VisitingRill?S.find('.',Baths+1):std::string::npos;
        const bool InMargin=Edge<Mark;
        const auto Steps=InMargin?S.find('.',Edge+1):std::string::npos;
        const bool OnSteps=Steps<Mark;
        const auto Finale=OnSteps?S.find('.',Steps+1):std::string::npos;
        const bool OnFinale=Finale<Mark;
        if(OnFinale&&Finale+1>=Mark)return false;
        // The steps can follow a margin that was never started.
        if(OnSteps?Steps+1>=(OnFinale?Finale:Mark):InMargin&&Edge+1>=Mark)return false;
        if(VisitingRill&&Baths+1>=(InMargin?Edge:Mark))return false;
        if(VisitingSound&&Sound+1>=(VisitingRill?Baths:Mark))return false;
        if(VisitingCourt&&Court+1>=(VisitingSound?Sound:Mark))return false;
        if(Serving&&Lane+1>=(VisitingCourt?Court:Mark))return false;
        if(Riding&&Ford+1>=(Serving?Lane:Mark))return false;
        if(Working&&Kiln+1>=(Riding?Ford:Mark))return false;
        if(Listening&&Pier+1>=(Working?Kiln:Mark))return false;
        if(Repairing&&Shoe+1>=(Listening?Pier:Mark))return false;
        if(Watching&&Screen+1>=(Repairing?Shoe:Mark))return false;
        if(Entered&&Wash+1>=(Watching?Screen:Mark))return false;
        if(Witnessed&&Receipt+1>=(Entered?Wash:Mark))return false;
        if(RidingBus&&Fare+1>=(Witnessed?Receipt:Mark))return false;
        if(OnDuty&&Rounds+1>=(RidingBus?Fare:Mark))return false;
        if(Calling&&List+1>=(OnDuty?Rounds:Mark))return false;
        if(Tailoring&&Cuff+1>=(Calling?List:Mark))return false;
        if(Visiting&&Door+1>=(Tailoring?Cuff:Mark))return false;
        if(Posted&&Address+1>=(Visiting?Door:Mark))return false;
        if(Tuned&&Signal+1>=(Posted?Address:Mark))return false;
        if(Fitted&&Pattern+1>=(Tuned?Signal:Mark))return false;
        if(Threaded&&Drum+1>=(Fitted?Pattern:Mark))return false;
        if(Packed&&Tin+1>=(Threaded?Drum:Mark))return false;
        if(Returned&&Slip+1>=(Packed?Tin:Mark))return false;
        if(Projecting&&(Edit+2>=(Returned?Slip:Mark)||S[Edit+1]<'0'||S[Edit+1]>'2'))return false;
        const auto Path=S.substr(Cut+1,Dot-Cut-1),After=S.substr(Dot+1,(New?Extra:Mark)-Dot-1);
        if(Path.empty()||!Towels74::Replay(D,Path,S[Mark+1]-'0',R.Story))return false;
        if((!After.empty()&&!R.Story.Closed())||!Quiet74::Restore(D,After,R.Story.Late))return false;
        const auto RegisterLog=New?S.substr(Extra+1,(Projecting?Edit:Mark)-Extra-1):std::string{};
        if(!Register75::Restore(R.Story.Late,RegisterLog,R.Story.Register))return false;
        const auto FilmLog=Projecting?S.substr(Edit+2,(Returned?Slip:Mark)-Edit-2):std::string{};
        const int Wheel=Projecting?S[Edit+1]-'0':0;
        if(!House76::Restore(R.Story.Register,FilmLog,Wheel,R.Story.Film))return false;
        const auto EchoLog=Returned?S.substr(Slip+1,(Packed?Tin:Mark)-Slip-1):std::string{};
        if(Returned&&!R.Story.Film.Done())return false;
        if(!Echo77::Restore(R.Story.Film,EchoLog,R.Story.Echo))return false;
        // Read historical cases without inserting a reply. A fifth suffix
        // can only follow a complete, successfully replayed return ticket.
        if(Packed&&!R.Story.Echo.Done())return false;
        const auto ChimeLog=Packed?S.substr(Tin+1,(Threaded?Drum:Mark)-Tin-1):std::string{};
        if(!Chime78::Restore(R.Story.Echo,ChimeLog,R.Story.Chime))return false;
        if(Threaded&&!R.Story.Chime.Done())return false;
        const auto UndertowLog=Threaded?S.substr(Drum+1,(Fitted?Pattern:Mark)-Drum-1):std::string{};
        if(!Undertow79::Restore(R.Story.Chime,UndertowLog,R.Story.Undertow))return false;
        // The fitting is unlocked by a complete Salt Steps replay. A V79
        // case with no suffix lands at the first prompt, never an answer.
        if(Fitted&&!R.Story.Undertow.Done())return false;
        const auto NeedleLog=Fitted?S.substr(Pattern+1,(Tuned?Signal:Mark)-Pattern-1):std::string{};
        if(!Needle80::Restore(R.Story.Undertow,NeedleLog,R.Story.Needle))return false;
        // Only committed replies reach the journal. Browsing the dial
        // never changes the encoded record, including migrated V80 saves.
        if(Tuned&&!R.Story.Needle.Done())return false;
        const auto SoundingLog=Tuned?S.substr(Signal+1,(Posted?Address:Mark)-Signal-1):std::string{};
        if(!Sounding81::Restore(R.Story.Needle,SoundingLog,R.Story.Sounding))return false;
        // Slot preview is transient. Pocket and witness are reconstructed
        // from the committed replies and the preceding harbour case.
        if(Posted&&!R.Story.Sounding.Done())return false;
        const auto ForwardLog=Posted?S.substr(Address+1,(Visiting?Door:Mark)-Address-1):std::string{};
        if(!Forward82::Restore(R.Story.Sounding,ForwardLog,R.Story.Forward))return false;
        if(Visiting&&!R.Story.Forward.Done())return false;
        const auto VisitorLog=Visiting?S.substr(Door+1,(Tailoring?Cuff:Mark)-Door-1):std::string{};
        if(!Visitor83::Restore(R.Story.Forward,VisitorLog,R.Story.Visitor))return false;
        if(Tailoring&&!R.Story.Visitor.Done())return false;
        const auto PassengerLog=Tailoring?S.substr(Cuff+1,(Calling?List:Mark)-Cuff-1):std::string{};
        if(!Passenger84::Restore(R.Story.Visitor,PassengerLog,R.Story.Passenger))return false;
        if(Calling&&!R.Story.Passenger.Done())return false;
        const auto ManifestLog=Calling?S.substr(List+1,(OnDuty?Rounds:Mark)-List-1):std::string{};
        if(!Manifest85::Restore(R.Story.Passenger,ManifestLog,R.Story.Manifest))return false;
        if(OnDuty&&!R.Story.Manifest.Done())return false;
        const auto ReliefLog=OnDuty?S.substr(Rounds+1,(RidingBus?Fare:Mark)-Rounds-1):std::string{};
        if(!Relief86::Restore(R.Story.Manifest,ReliefLog,R.Story.Relief))return false;
        R.Ward.access=R.Story.Relief.Ready()&&R.Story.Relief.Current().Access;
        if(RidingBus&&!R.Story.Relief.Done())return false;
        const auto WindowLog=RidingBus?S.substr(Fare+1,(Witnessed?Receipt:Mark)-Fare-1):std::string{};
        if(!Window87::Restore(R.Story.Relief,WindowLog,R.Story.Window))return false;
        if(Witnessed&&!R.Story.Window.Done())return false;
        const auto SignatureLog=Witnessed?S.substr(Receipt+1,(Entered?Wash:Mark)-Receipt-1):std::string{};
        if(!Signature88::Restore(R.Story.Window,SignatureLog,R.Story.Signature))return false;
        if(Entered&&!R.Story.Signature.Done())return false;
        const auto TowelLog=Entered?S.substr(Wash+1,(Watching?Screen:Mark)-Wash-1):std::string{};
        if(!Towel89::Restore(R.Story.Signature,TowelLog,R.Story.Towel))return false;
        if(Watching&&!R.Story.Towel.Done())return false;
        const auto ReelLog=Watching?S.substr(Screen+1,(Repairing?Shoe:Mark)-Screen-1):std::string{};
        if(!Reel90::Restore(R.Story.Towel,ReelLog,R.Story.Reel))return false;
        if(Repairing&&!R.Story.Reel.Done())return false;
        const auto SoleLog=Repairing?S.substr(Shoe+1,(Listening?Pier:Mark)-Shoe-1):std::string{};
        if(!Sole91::Restore(R.Story.Reel,SoleLog,R.Story.Sole))return false;
        if(Listening&&!R.Story.Sole.Done())return false;
        const auto KeyLog=Listening?S.substr(Pier+1,(Working?Kiln:Mark)-Pier-1):std::string{};
        if(!Key92::Restore(R.Story.Sole,KeyLog,R.Story.Spare))return false;
        if(Working&&!R.Story.Spare.Done())return false;
        const auto BedLog=Working?S.substr(Kiln+1,(Riding?Ford:Mark)-Kiln-1):std::string{};
        if(!Bed93::Restore(R.Story.Spare,BedLog,R.Story.Cot))return false;
        if(Riding&&!R.Story.Cot.Done())return false;
        const auto ReedLog=Riding?S.substr(Ford+1,(Serving?Lane:Mark)-Ford-1):std::string{};
        if(!Reed94::Restore(R.Story.Cot,ReedLog,R.Story.Reed))return false;
        if(Serving&&!R.Story.Reed.Done())return false;
        const auto PlaceLog=Serving?S.substr(Lane+1,(VisitingCourt?Court:Mark)-Lane-1):std::string{};
        if(!Place95::Restore(R.Story.Reed,PlaceLog,R.Story.Place))return false;
        if(VisitingCourt&&!R.Story.Place.Done())return false;
        const auto AnswerLog=VisitingCourt?S.substr(Court+1,(VisitingSound?Sound:Mark)-Court-1):std::string{};
        if(!Answer96::Restore(R.Story.Place,AnswerLog,R.Story.Meridian))return false;
        if(VisitingSound&&!R.Story.Meridian.Done())return false;
        const auto CallLog=VisitingSound?S.substr(Sound+1,(VisitingRill?Baths:Mark)-Sound-1):std::string{};
        if(!Call97::Restore(R.Story.Meridian,CallLog,R.Story.Spindle))return false;
        if(VisitingRill&&!R.Story.Spindle.Done())return false;
        const auto BlueLog=VisitingRill?S.substr(Baths+1,(InMargin?Edge:Mark)-Baths-1):std::string{};
        if(!Blue98::Restore(R.Story.Spindle,BlueLog,R.Story.Rill))return false;
        if(InMargin){
            R.Story.Rill.Margin=S.substr(Edge+1,(OnSteps?Steps:Mark)-Edge-1);
            if(!Margin98::Read(R.Story.Rill))return false;
            if(OnSteps&&!Name99::Restore(R.Story.Rill,S.substr(Steps+1,(OnFinale?Finale:Mark)-Steps-1)))return false;
            if(OnFinale&&!Present100::Restore(R.Story.Rill,S.substr(Finale+1,Mark-Finale-1)))return false;
        }
        R.Trim=S[Mark+2]-'0';
        if(R.Trim<0||R.Trim>2||(S[Mark+3]!='0'&&S[Mark+3]!='1')||
           (S[Mark+4]!='0'&&S[Mark+4]!='1'))return false;
        R.Morning=S[Mark+3]=='1';R.Front=S[Mark+4]=='1';
        const auto Water=S.find('~',Mark+55);
        const auto Hospital=S.find('+',Mark+55);
        R.Afloat=Water!=std::string::npos;
        R.Indoors=Hospital!=std::string::npos;
        const auto Road=S.find('#',Mark+55);
        R.OnRoute=Road!=std::string::npos;
        R.Bus.wet=!R.Morning;
        if(R.OnRoute){
            if(R.Afloat||R.Indoors||Road>=Last-1)return false;
            auto Ride=S.substr(Road+1,Last-Road-2);
            const auto Dest=Ride.find('>');
            if(Dest==std::string::npos){
                if(!R.Bus.load(Ride))return false;
            }else{
                if(Dest+3!=Ride.size()||Ride[Dest+1]<'0'||Ride[Dest+1]>'9'||
                   Ride[Dest+2]<'0'||Ride[Dest+2]>'9')return false;
                const int Goal=10*(Ride[Dest+1]-'0')+(Ride[Dest+2]-'0');
                if(!R.Bus.load(Ride.substr(0,Dest))||!R.Bus.guide(Goal))return false;
            }
        }
        if(R.OnRoute&&R.Bus.escortStep98&&int(R.Story.Rill.Margin.size())!=R.Bus.escortStep98)return false;
        R.Bus.setWestShut(R.Story.Meridian.Closed());
        if(R.Indoors&&(R.Afloat||Hospital>=Last-1||!R.Ward.load(S.substr(Hospital+1,Last-Hospital-2))))return false;
        if(R.Afloat&&(Water>=Last-1||!R.Crossing.load(S.substr(Water+1,Last-Water-2))))return false;
        const int Floor=S[Mark+5]-'0';
        if(!ReadNumber(S,Mark+6,R.Feet.X)||!ReadNumber(S,Mark+22,R.Feet.Y)||
           !ReadNumber(S,Mark+38,R.Heading)||std::abs(R.Heading)>361||
           S[Mark+54]!='/'||!Transit74::Decode(S.substr(Mark+55,(R.Afloat?Water:R.Indoors?Hospital:R.OnRoute?Road:Last-1)-Mark-55),R.Car,R.Driving))return false;
        if(R.Afloat&&(R.Driving||Floor||R.Feet.X!=Manifest85::Berth.X||
           R.Feet.Y!=Manifest85::Berth.Y||R.Crossing.exit))return false;
        if(R.Indoors&&(R.Driving||Floor||R.Feet.X!=Relief86::Berth.X||
           R.Feet.Y!=Relief86::Berth.Y||R.Ward.exit))return false;
        if(R.OnRoute&&(R.Driving||Floor||R.Feet.X!=Window87::Berth.X||
           R.Feet.Y!=Window87::Berth.Y||R.Bus.exit))return false;
        R.Lift.NellPresent=NellPresent&&!R.Story.Leaving();
        if(R.Driving){
            if(Floor||R.Feet.X!=0||R.Feet.Y!=0)return false;
        }else{
            // A valid inside checkpoint can move to a machine without
            // the cinema exports. Only relocate a point that the indoor
            // collision map accepts. Keep choices and projection intact.
            if(Floor==0&&R.Feet.Y< -2430.&&GannetService::SaltFloor(R.Feet.X,R.Feet.Y)){
                if(!SaltEdition)return false;
                if(!SaltOpen)R.Feet=Undertow79::Stop(R.Feet.X> -6900.?1:0,false).Feet;
            }
            if(!CinemaOpen&&Floor==0){
                if(InsideEdition&&R.Feet.Y< -2430.&&GannetService::CinemaFloor(R.Feet.X,R.Feet.Y))
                    R.Feet={-9700.,-2270.};
                else if((EarlierStreet||InsideEdition)&&GannetService::ScreeningCase(R.Feet.X,R.Feet.Y))
                    R.Feet.Y=-2369.;
            }
            if(!Lift72::Restore(R.Lift,Floor,R.Feet,R.Car))return false;
        }
        Result=R;
        return true;
    }
    inline std::string Write(const Record& R)
    {
        std::string S=(R.Lift.SaltOpen?"EL79/":R.Lift.CinemaOpen?"EL77/":"EL74/")+R.History+"/";
        if(R.Story.Started()){
            if(R.Lift.Riding||R.Trim<0||R.Trim>2)return {};
            const auto Car=Transit74::Encode(R.Car,R.Driving);
            if(Car.empty())return {};
            S+=R.Story.Path+"."+R.Story.Late.Log;
            if(!R.Story.Register.Log.empty())S+="."+R.Story.Register.Log;
            if(!R.Story.Film.Log.empty()){
                if(!R.Story.Register.Done()||R.Story.Film.Wheel<0||R.Story.Film.Wheel>2)return {};
                S+='.';S+=char('0'+R.Story.Film.Wheel);S+=R.Story.Film.Log;
            }
            if(!R.Story.Echo.Log.empty()){
                if(!R.Story.Film.Done()||!R.Story.Echo.Ready())return {};
                S+="."+R.Story.Echo.Log;
            }
            if(!R.Story.Chime.Log.empty()){
                if(!R.Story.Echo.Done()||!R.Story.Chime.Ready()||R.Story.Echo.Log.empty())return {};
                S+="."+R.Story.Chime.Log;
            }
            if(!R.Story.Undertow.Log.empty()){
                if(!R.Story.Chime.Done()||!R.Story.Undertow.Ready()||R.Story.Chime.Log.empty())return {};
                S+="."+R.Story.Undertow.Log;
            }
            if(!R.Story.Needle.Log.empty()){
                if(!R.Story.Undertow.Done()||!R.Story.Needle.Ready()||R.Story.Undertow.Log.empty())return {};
                S+="."+R.Story.Needle.Log;
            }
            if(!R.Story.Sounding.Log.empty()){
                if(!R.Story.Needle.Done()||!R.Story.Sounding.Ready()||R.Story.Needle.Log.empty())return {};
                S+="."+R.Story.Sounding.Log;
            }
            if(!R.Story.Forward.Log.empty()){
                if(!R.Story.Sounding.Done()||!R.Story.Forward.Ready()||R.Story.Sounding.Log.empty())return {};
                S+="."+R.Story.Forward.Log;
            }
            if(!R.Story.Visitor.Log.empty()){
                if(!R.Story.Forward.Done()||!R.Story.Visitor.Ready()||R.Story.Forward.Log.empty())return {};
                S+="."+R.Story.Visitor.Log;
            }
            if(!R.Story.Passenger.Log.empty()){
                if(!R.Story.Visitor.Done()||!R.Story.Passenger.Ready()||R.Story.Visitor.Log.empty())return {};
                S+="."+R.Story.Passenger.Log;
            }
            if(!R.Story.Manifest.Log.empty()){
                if(!R.Story.Passenger.Done()||!R.Story.Manifest.Ready()||R.Story.Passenger.Log.empty())return {};
                S+="."+R.Story.Manifest.Log;
            }
            if(!R.Story.Relief.Log.empty()){
                if(!R.Story.Manifest.Done()||!R.Story.Relief.Ready()||R.Story.Manifest.Log.empty())return {};
                S+="."+R.Story.Relief.Log;
            }
            if(!R.Story.Window.Log.empty()){
                if(!R.Story.Relief.Done()||!R.Story.Window.Ready()||R.Story.Relief.Log.empty())return {};
                S+="."+R.Story.Window.Log;
            }
            if(!R.Story.Signature.Log.empty()){
                if(!R.Story.Window.Done()||!R.Story.Signature.Ready()||R.Story.Window.Log.empty())return {};
                S+="."+R.Story.Signature.Log;
            }
            if(!R.Story.Towel.Log.empty()){
                if(!R.Story.Signature.Done()||!R.Story.Towel.Ready()||R.Story.Signature.Log.empty())return {};
                S+="."+R.Story.Towel.Log;
            }
            if(!R.Story.Reel.Log.empty()){
                if(!R.Story.Towel.Done()||!R.Story.Reel.Ready()||R.Story.Towel.Log.empty())return {};
                S+="."+R.Story.Reel.Log;
            }
            if(!R.Story.Sole.Log.empty()){
                if(!R.Story.Reel.Done()||!R.Story.Sole.Ready()||R.Story.Reel.Log.empty())return {};
                S+="."+R.Story.Sole.Log;
            }
            if(!R.Story.Spare.Log.empty()){
                if(!R.Story.Sole.Done()||!R.Story.Spare.Ready()||R.Story.Sole.Log.empty())return {};
                S+="."+R.Story.Spare.Log;
            }
            if(!R.Story.Rill.Log.empty()&&(!R.Story.Spindle.Done()||!R.Story.Rill.Ready()||R.Story.Spindle.Log.empty()))return {};
            if(!R.Story.Spindle.Log.empty()&&(!R.Story.Meridian.Done()||!R.Story.Spindle.Ready()||R.Story.Meridian.Log.empty()))return {};
            if(!R.Story.Meridian.Log.empty()&&(!R.Story.Place.Done()||!R.Story.Meridian.Ready()||R.Story.Place.Log.empty()))return {};
            if(!R.Story.Place.Log.empty()&&(!R.Story.Reed.Done()||!R.Story.Place.Ready()||R.Story.Reed.Log.empty()))return {};
            if(!R.Story.Reed.Log.empty()&&(!R.Story.Cot.Done()||!R.Story.Reed.Ready()||R.Story.Cot.Log.empty()))return {};
            if(!R.Story.Cot.Log.empty()){
                if(!R.Story.Spare.Done()||!R.Story.Cot.Ready()||R.Story.Spare.Log.empty())return {};
                S+="."+R.Story.Cot.Log;
                if(!R.Story.Reed.Log.empty())S+="."+R.Story.Reed.Log;
                if(!R.Story.Place.Log.empty())S+="."+R.Story.Place.Log;
                if(!R.Story.Meridian.Log.empty())S+="."+R.Story.Meridian.Log;
                if(!R.Story.Spindle.Log.empty())S+="."+R.Story.Spindle.Log;
                if(!R.Story.Rill.Log.empty())S+="."+R.Story.Rill.Log;
                if(!R.Story.Rill.Margin.empty()||!R.Story.Rill.Name.empty())S+="."+R.Story.Rill.Margin;
                if(!R.Story.Rill.Name.empty())S+="."+R.Story.Rill.Name;
                if(!R.Story.Rill.Last.empty())S+="."+R.Story.Rill.Last;
            }
            S+="/";
            S+=char('0'+R.Story.Tick);S+=char('0'+R.Trim);
            S+=char('0'+int(R.Morning));S+=char('0'+int(R.Front));S+=char('0'+R.Lift.Level);
            for(double V:{R.Driving?0.:R.Feet.X,R.Driving?0.:R.Feet.Y,std::remainder(R.Heading,360.)})
                Transit74::Detail::Append(S,Transit74::Detail::Bits(V),16);
            S+="/"+Car;
            if(R.OnRoute){
                const auto Ride=R.Bus.save();
                if(R.Afloat||R.Indoors||Ride.empty()||R.Bus.exit)return {};
                S+="#"+Ride;
                if(R.Bus.target< -1||R.Bus.target>91)return {};
                if(R.Bus.target>=0){
                    S+='>';
                    S+=char('0'+R.Bus.target/10);
                    S+=char('0'+R.Bus.target%10);
                }
            }
            if(R.Indoors){
                const auto WardState=R.Ward.save();
                if(R.Afloat||WardState.empty()||R.Ward.exit)return {};
                S+="+"+WardState;
            }
            if(R.Afloat){
                const auto Crossing=R.Crossing.save();
                if(Crossing.empty()||R.Crossing.exit)return {};
                S+="~"+Crossing;
            }
            S+="/";
        }
        S+=Footer(S);
        Record Back;
        if(!Read(S,Back,R.Lift.NellPresent,false,R.Lift.CinemaOpen,R.Lift.SaltOpen)||Back.Index!=R.Index||Back.Story.Id!=R.Story.Id||Back.Story.Late.Log!=R.Story.Late.Log||
           Back.Story.Register.Log!=R.Story.Register.Log||
           (R.Story.Register.Ready()&&Back.Story.Register.Id!=R.Story.Register.Id)||
           Back.Story.Film.Log!=R.Story.Film.Log||Back.Story.Film.Wheel!=R.Story.Film.Wheel||
           (R.Story.Film.Ready()&&Back.Story.Film.Id!=R.Story.Film.Id)||
           Back.Story.Echo.Log!=R.Story.Echo.Log||
           (R.Story.Echo.Ready()&&Back.Story.Echo.Id!=R.Story.Echo.Id)||
           Back.Story.Chime.Log!=R.Story.Chime.Log||
           (R.Story.Chime.Ready()&&Back.Story.Chime.Id!=R.Story.Chime.Id)||
           Back.Story.Undertow.Log!=R.Story.Undertow.Log||
           (R.Story.Undertow.Ready()&&Back.Story.Undertow.Id!=R.Story.Undertow.Id)||
           Back.Story.Needle.Log!=R.Story.Needle.Log||
           (R.Story.Needle.Ready()&&Back.Story.Needle.Id!=R.Story.Needle.Id)||
           Back.Story.Sounding.Log!=R.Story.Sounding.Log||
           (R.Story.Sounding.Ready()&&Back.Story.Sounding.Id!=R.Story.Sounding.Id)||
           Back.Story.Forward.Log!=R.Story.Forward.Log||
           (R.Story.Forward.Ready()&&Back.Story.Forward.Id!=R.Story.Forward.Id)||
           Back.Story.Visitor.Log!=R.Story.Visitor.Log||
           (R.Story.Visitor.Ready()&&Back.Story.Visitor.Id!=R.Story.Visitor.Id)||
           Back.Story.Passenger.Log!=R.Story.Passenger.Log||
           (R.Story.Passenger.Ready()&&Back.Story.Passenger.Id!=R.Story.Passenger.Id)||
           Back.Story.Manifest.Log!=R.Story.Manifest.Log||
           (R.Story.Manifest.Ready()&&Back.Story.Manifest.Id!=R.Story.Manifest.Id)||
           Back.Story.Relief.Log!=R.Story.Relief.Log||
           (R.Story.Relief.Ready()&&Back.Story.Relief.Id!=R.Story.Relief.Id)||
           Back.Story.Rill.Margin!=R.Story.Rill.Margin||Back.Story.Rill.Name!=R.Story.Rill.Name||Back.Story.Rill.Last!=R.Story.Rill.Last||Back.Story.Rill.Log!=R.Story.Rill.Log||
           (R.Story.Rill.Ready()&&Back.Story.Rill.Id!=R.Story.Rill.Id)||
           Back.Story.Spindle.Log!=R.Story.Spindle.Log||
           (R.Story.Spindle.Ready()&&Back.Story.Spindle.Id!=R.Story.Spindle.Id)||
           Back.Story.Meridian.Log!=R.Story.Meridian.Log||
           (R.Story.Meridian.Ready()&&Back.Story.Meridian.Id!=R.Story.Meridian.Id)||
           Back.Story.Place.Log!=R.Story.Place.Log||
           (R.Story.Place.Ready()&&Back.Story.Place.Id!=R.Story.Place.Id)||
           Back.Story.Reed.Log!=R.Story.Reed.Log||
           (R.Story.Reed.Ready()&&Back.Story.Reed.Id!=R.Story.Reed.Id)||
           Back.Story.Cot.Log!=R.Story.Cot.Log||
           (R.Story.Cot.Ready()&&Back.Story.Cot.Id!=R.Story.Cot.Id)||
           Back.Story.Spare.Log!=R.Story.Spare.Log||
           (R.Story.Spare.Ready()&&Back.Story.Spare.Id!=R.Story.Spare.Id)||
           Back.Story.Sole.Log!=R.Story.Sole.Log||
           (R.Story.Sole.Ready()&&Back.Story.Sole.Id!=R.Story.Sole.Id)||
           Back.Story.Reel.Log!=R.Story.Reel.Log||
           (R.Story.Reel.Ready()&&Back.Story.Reel.Id!=R.Story.Reel.Id)||
           Back.Story.Towel.Log!=R.Story.Towel.Log||
           (R.Story.Towel.Ready()&&Back.Story.Towel.Id!=R.Story.Towel.Id)||
           Back.Story.Signature.Log!=R.Story.Signature.Log||
           (R.Story.Signature.Ready()&&Back.Story.Signature.Id!=R.Story.Signature.Id)||
           Back.Story.Window.Log!=R.Story.Window.Log||
           (R.Story.Window.Ready()&&Back.Story.Window.Id!=R.Story.Window.Id)||
           Back.OnRoute!=R.OnRoute||(R.OnRoute&&(Back.Bus.save()!=R.Bus.save()||Back.Bus.target!=R.Bus.target))||
           Back.Indoors!=R.Indoors||(R.Indoors&&Back.Ward.save()!=R.Ward.save())||
           Back.Afloat!=R.Afloat||(R.Afloat&&Back.Crossing.save()!=R.Crossing.save()))return {};
        return S;
    }
}
