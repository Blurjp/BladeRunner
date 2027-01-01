#include "GannetGame.h"
#include "Journey69.h"
#include "Lift72.h"
#include "Recorder72.h"
#include "Sunday73.h"
#include "CaseJournal73.h"
#include "Wake74.h"
#include "Works75.h"
#include "Stage76.h"
#include "Cinema77.h"
#include "Gabriel78.h"
#include "Salt79.h"
#include "FittingProps80.h"
#include "Harbour81.h"
#include "Sorter82.h"
#include "Ferry85.h"
#include "Ward86.h"
#include "Infirmary86.h"
#include "Route87.h"
#include "LastBus87.h"
#include "Mailroom88.h"
#include "Baths89.h"
#include "Tram90.h"
#include "Glassworks93.h"
#include "Causeway94.h"
#include "Lane95.h"
#include "Stairs96.h"
#include "Waterline97.h"
#include "Print98.h"
#include "WaxAudio97.h"
#include "PipeAudio94.h"
#include "Airwaves92.h"
#include "DeckAudio92.h"
#include "Undercroft91.h"
#include "Spool84.h"
#include "Home83.h"
#include "Foley83.h"
#include "Counter74.h"
#include "Components/TextRenderComponent.h"
#include "Materials/MaterialInstanceDynamic.h"
#include "UObject/ConstructorHelpers.h"
#include "Track67.h"
#include "HAL/PlatformTime.h"
#include "HAL/FileManager.h"
#include "Misc/Guid.h"
#include "Camera/CameraComponent.h"
#include "Components/AudioComponent.h"
#include "Sound/SoundWave.h"
#include "Components/PointLightComponent.h"
#include "Components/StaticMeshComponent.h"
#include "Engine/Canvas.h"
#include "Engine/Texture2D.h"
#include "Engine/Engine.h"
#include "Engine/StaticMesh.h"
#include "Engine/World.h"
#include "GameFramework/PlayerController.h"
#include "GameFramework/PlayerStart.h"
#include "InputCoreTypes.h"
#include "Misc/FileHelper.h"
#include "Misc/Paths.h"
#include "Modules/ModuleManager.h"

IMPLEMENT_PRIMARY_GAME_MODULE(FDefaultGameModuleImpl, Gannet, "Gannet");

struct FBeaconRuntime
{
    Lift72::State Lift;
    Lift72::Route Guide;
    Recorder72::Clock TapeTime;
    Sunday73::Duty Duty;
    Sunday73::Tour Review;
    Towels74::Run Towels;
    Counter74::Machine Counter;
    UStaticMeshComponent* Marnie82=nullptr;
    UStaticMeshComponent* Nell=nullptr;
    Works75::Scene Depot;
    Stage76::Scene Stage;
    Cinema77::Scene Cinema;
    Gabriel78::Portrait Gabriel;
    Salt79::Scene Salt;
    FittingProps80::Scene Fitting;
    Ferry85::Scene Ferry;
    Crossing85::State Water;
    bool Afloat=false,Chase85=false,FerryBuilt=false;
    double Ramp85=0.;
    int Reading85=-1,Track85=1;
    LastBus87::Scene Lantern;
    Mailroom88::Scene Post88;
    bool PostBuilt88=false;
    int Reading88=-1,Imprint88=1;
    PipeAudio94::Receiver Speaker94;
    WaxAudio97::Receiver Player97;
    DeckAudio92::Receiver Speaker92;
    Print98::Scene RillScene;
    bool RillBuilt=false;
    int Reading98=-1,Angle98=1,NoticePage98=-1;
    Waterline97::Scene SoundScene;
    bool SoundBuilt=false;
    int Reading97=-1,Angle97=1;
    bool WageSlip98=false;
    int Register98=-1;
    Stairs96::Scene CourtScene;
    bool CourtBuilt=false;
    int Reading96=-1,Angle96=1;
    Lane95::Scene LightScene;
    bool LightBuilt=false;
    int Reading95=-1,Angle95=1;
    Causeway94::Scene ReedScene;
    bool ReedBuilt=false;
    int Reading94=-1,Angle94=1;
    Glassworks93::Scene Mill93;
    bool MillBuilt93=false,Brake93=false;
    int Reading93=-1,Angle93=0;
    double Drum93=0.;
    Airwaves92::Scene Radio92;
    bool RadioBuilt92=false;
    int Reading92=-1,Band92=1;
    Undercroft91::Scene Market91;
    bool MarketBuilt91=false;
    int Reading91=-1,Impression91=1;
    Tram90::Scene Tram;
    bool TramBuilt90=false;
    int Reading90=-1,Frame90=1;
    Baths89::Scene Baths;
    bool BathsBuilt89=false;
    int Reading89=-1,Heat89=1;
    Route87::State Bus;
    bool OnRoute=false,BusBuilt=false,Chase87=false,Connect87=false;
    int Reading87=-1,Cord87=1;
    double Ramp87=0.,Slip87=0.;
    Infirmary86::Scene Hospital;
    Ward86::State Ward;
    bool Indoors=false,WardBuilt=false;
    int Reading86=-1,Channel86=1;
    double Lateral86=0.;
    void SyncAccess86(){
        Ward.access=Towels.Relief.Ready()&&Towels.Relief.Current().Access;
    }
    Spool84::Scene Tailor;
    int Reading84=-1,Detour84=-1,Aperture84=1;
    Home83::Scene Home;
    Foley83::Bank Effects;
    int Reading83=-1,Detour83=-1,Minute83=1;
    Sorter82::Scene Postal;
    int Reading82=-1,Detour82=-1,Slot82=0;
    Harbour81::Scene Harbour;
    int Reading81=-1,Detour81=-1,Band81=0;
    void SyncFitting()
    {
        const auto& Story=Towels.Needle;
        Fitting.Update(Lift.Level,Lift.Riding!=0,Story.Ready()?Story.Current().Site:-1,
                       Story.Ready()?Story.Current().Decision:-1);
    }
    struct FStreetService
    {
        UStaticMeshComponent *Leaves[8]{},*Arm=nullptr,*Grip=nullptr,*IndexBar=nullptr;
        UPointLightComponent *Drum=nullptr,*Pilot=nullptr;
        UTextRenderComponent* Signal=nullptr;
        double Angle=0.,Blade=0.,Last=-1.;
        int Hue=-2,Light=-1;
        void Update(double Time,int Decision,int View)
        {
            if(!Pilot)return;
            const double Dt=Last<0.?1.:FMath::Clamp(Time-Last,0.,.1);
            const double Want=Decision==2?25.:Decision==3?49.:Decision==4?79.:0.;
            const double Delta=FMath::UnwindDegrees((View-1)*120.-Angle);
            if(Last<0.||FMath::Abs(Delta)>.0001){
                Angle+=FMath::Clamp(Delta,-650.*Dt,650.*Dt);
                const FRotator Turn(Angle,0,0);
                const FVector Hub(-7300,-2464,98);
                if(Arm)Arm->SetRelativeLocationAndRotation(Hub+Turn.RotateVector(FVector(8.5,0,0)),Turn);
                if(Grip)Grip->SetRelativeLocation(Hub+Turn.RotateVector(FVector(17,4,0)));
                if(IndexBar)IndexBar->SetRelativeLocation(FVector(-7300.+37.*(View-1),-2463.,119.));
                Drum->SetRelativeLocation(FVector(-7300.+37.*(View-1),-2456.,135.7));
            }
            if(Last<0.||Blade!=Want){
                Blade+=FMath::Clamp(Want-Blade,-105.*Dt,105.*Dt);
                for(auto* Slat:Leaves)if(Slat)Slat->SetRelativeRotation(FRotator(0,0,Blade));
            }
            if(Hue!=Decision){
                Hue=Decision;
                Pilot->SetLightColor(Decision==4?FLinearColor(1,.83f,.62f):FLinearColor(.12f,.52f,1.f));
                const auto* Line=Decision==1?TEXT("OFF"):Decision==2?TEXT("CALL"):
                    Decision==3?TEXT("OPEN"):Decision==4?TEXT("RINSE"):TEXT("LINE");
                Signal->SetText(FText::FromString(Line));
            }
            const double Beat=std::fmod(Time,3.2);
            const bool Pulse=Chime78::Strike(1,Beat)!=0;
            const int Level=Decision==1?0:Decision==2?(Pulse?280:8):Decision==4?430:Decision==3?234:65;
            if(Light!=Level){
                Light=Level;
                Pilot->SetIntensity(float(Level));
                Drum->SetIntensity(Decision==1?0.f:Decision==2?(Pulse?173.f:5.f):89.f);
            }
            Last=Time;
        }
    } Street79;
    int Reading79=-1,Detour79=-1,Window79=0;
    int Reading80=-1;
    // The print can be installed independently of the Salt Steps room.
    // Hold a loaded atlas across visits, without making it a city dependency.
    TStrongObjectPtr<UTexture2D> Glass79;
    bool TriedGlass=false;
    void LoadGlass()
    {
        if(TriedGlass)return;
        TriedGlass=true;
        auto* Atlas=LoadObject<UTexture2D>(nullptr,
            TEXT("/Game/Ebb/Salt79/Textures/T_Glass_79.T_Glass_79"),nullptr,LOAD_NoWarn|LOAD_Quiet);
        if(Atlas&&Atlas->GetSizeX()==3840&&Atlas->GetSizeY()==2400)Glass79.Reset(Atlas);
    }

    // The proof photographs are optional, independent of each other and
    // external to the case record. Only load them on a visit to the press.
    TStrongObjectPtr<UTexture2D> ProofPrints98[2];
    int Photo98=-1;
    void LoadProofPrints98()
    {
        constexpr const TCHAR* Paths[]={
            TEXT("/Game/Ebb/Rill98/Textures/T_StormQuay_98.T_StormQuay_98"),
            TEXT("/Game/Ebb/Rill98/Textures/T_HighBridge_98.T_HighBridge_98")
        };
        for(int I=0;I<2;++I){
            if(IsValid(ProofPrints98[I].Get()))continue;
            if(auto* Sheet=LoadObject<UTexture2D>(nullptr,Paths[I],nullptr,LOAD_NoWarn|LOAD_Quiet))
                ProofPrints98[I].Reset(Sheet);
        }
    }
    UTexture2D* ProofPrint98(int Sheet)const
    {
        if(Sheet<0||Sheet>=2)return nullptr;
        auto* Image=ProofPrints98[Sheet].Get();
        if(!IsValid(Image)||Image->GetSizeX()<=0||Image->GetSizeY()<=0)return nullptr;
        const float Aspect=float(Image->GetSizeX())/float(Image->GetSizeY());
        return std::abs(Aspect-16.f/9.f)<.01f?Image:nullptr;
    }
    bool InspectPrint98(APlayerController* PC,bool Visible)
    {
        const bool Toggle=PC->WasInputKeyJustPressed(EKeys::P);
        if(Photo98<0){
            if(!Toggle)return false;
            if(Visible)Photo98=ProofPrint98(0)?0:ProofPrint98(1)?1:-1;
            // P normally opens the Lift Works preset. Never send the
            // proof-table shortcut through to that menu, even on a miss.
            return true;
        }
        if(!Visible||Toggle||PC->WasInputKeyJustPressed(EKeys::Tab)||!ProofPrint98(Photo98))
            Photo98=-1;
        else if((PC->WasInputKeyJustPressed(EKeys::Left)||PC->WasInputKeyJustPressed(EKeys::Right))&&
                ProofPrint98(1-Photo98))
            Photo98=1-Photo98;
        return true;
    }

    int PrintRow()const
    {
        const auto& Case=Towels.Undertow;
        if(Reading79<0||!Case.Ready()||Case.Done())return -1;
        const bool Turning=Case.Current().Crank&&Case.ActiveAt(Reading79);
        const auto& Log=Case.Log;
        if(!Turning&&Log.size()<3)return -1;
        const int View=Turning?Window79:Case.Current().View;
        if(View<0||View>2)return -1;

        // Replies 3 and 5 commit exposures. Turning past an unexposed
        // window still gives its shuttered image until that click is saved.
        int Phase=0;
        if(Log.size()>=5)Phase=Log[2]==Log[4]?2:3;
        else if(Log.size()>=3&&Log[2]-'1'==View)Phase=1;
        return Phase*3+View;
    }
    double VoiceUntil=0.;
    int LastFilm=-1;
    int Reading75=-1,Reading76=-1,Reading77=-1,Reading78=-1;
    bool ReplaceFilm=false,Sample=false,FilmNotes=false;
    bool ReplaceShift=false,ReplaceWorks=false;
    double NextSave=0;
    double TapAt=0.;
    int Tap78=0,TapSite=-1;
    bool Answer78=false;
    UAudioComponent* ServiceBell=nullptr;
    TStrongObjectPtr<USoundWave> BellCues[5];
    void LoadBell(APawn* Owner){
        const TCHAR* Names[]={TEXT("FX_Here"),TEXT("FX_Go"),TEXT("FX_HereReturn"),TEXT("FX_GoReturn"),TEXT("FX_Listen")};
        for(int I=0;I<5;++I){
            const FString Path=FString::Printf(TEXT("/Game/Ebb/Gabriel78/Sound/%s.%s"),Names[I],Names[I]);
            BellCues[I].Reset(LoadObject<USoundWave>(nullptr,*Path,nullptr,LOAD_NoWarn|LOAD_Quiet));
        }
        ServiceBell=NewObject<UAudioComponent>(Owner);
        Owner->AddInstanceComponent(ServiceBell);
        ServiceBell->SetupAttachment(Owner->GetRootComponent());
        ServiceBell->SetAutoActivate(false);
        ServiceBell->RegisterComponent();
    }
    void CancelBell(){
        Tap78=0;TapSite=-1;Answer78=false;
        if(ServiceBell)ServiceBell->Stop();
    }
    void RingBell(int Which,int Site,double Now,bool Answer){
        CancelBell();
        if(Which<1||Which>3)return;
        Tap78=Which;TapSite=Site;TapAt=Now;Answer78=Answer;
        const int Clip=Which==3?4:Which-1+(Answer?2:0);
        if(ServiceBell&&BellCues[Clip].Get()){
            ServiceBell->SetSound(BellCues[Clip].Get());
            ServiceBell->Play();
        }
    }
    struct FTin
    {
        FVector Base{};
        USceneComponent *Root=nullptr,*Lid=nullptr,*Bell=nullptr,*Wafers=nullptr,*Coin=nullptr;
        UStaticMeshComponent* Striker=nullptr;
        UPointLightComponent* Lamp=nullptr;
        int State=-2,Flash=-1;
        void Apply(int Decision)
        {
            if(!Root||State==Decision)return;
            State=Decision;
            Root->SetVisibility(Decision>=0,true);
            if(Decision<0)return;
            Lid->SetRelativeRotation(FRotator(0,0,Decision==1||Decision==3?0.:-105.));
            Bell->SetRelativeRotation(FRotator(Decision==3?0.:-22.,0,0));
            Coin->SetVisibility(Decision<=1,true);
            Wafers->SetVisibility(Decision==4,true);
            Flash=-1;
        }
        void Signal(int Beat)
        {
            if(State<0||Flash==Beat)return;
            Flash=Beat;
            if(Striker)Striker->SetRelativeRotation(FRotator(0,Beat?32.:-9.,0));
            Lamp->SetIntensity(Beat?113.f:4.f);
        }
    } Tins[2];
    bool Touring()const{return Duty.Filed&&!Towels.Active();}
    // Pointer lifetimes are retained by the pawn's TowerParts array.
    UStaticMeshComponent* Flag[3]{};
    UStaticMeshComponent* Seal[2]{};
    UStaticMeshComponent* Place[2]{};
    // Punches are dark inlays. The two leaves can be separated or folded
    // without touching the old ticket on the till or baking save variants.
    struct FSlip
    {
        FVector Centre{};
        UStaticMeshComponent* Leaf[2]{};
        UStaticMeshComponent* Fold=nullptr;
        UStaticMeshComponent* Punch[5]{};
        UStaticMeshComponent* Stripe[2]{};
        void Apply(bool Blue,int Decision)
        {
            const bool Folded=!Blue&&Decision==1,Split=Blue&&Decision==2;
            for(int I=0;I<2;++I){
                const bool Show=Decision>=0&&!(I?Folded:Split);
                if(Leaf[I])Leaf[I]->SetVisibility(Show);
                if(Stripe[I])Stripe[I]->SetVisibility(Show);
            }
            if(Fold)Fold->SetVisibility(Folded);
            for(int I=0;I<5;++I)if(Punch[I])
                Punch[I]->SetVisibility((!Blue&&Decision==2&&I==0)||(I<2?Decision==3:Decision==4));
        }
    } Slips[2];
    bool HasNell=false;
    struct FPanel
    {
        UStaticMeshComponent* Part;
        int Bank,Deck,Leaf;
    };
    // Components are retained by AGannetVisitor::TowerParts.
    TArray<FPanel> Moving;
};

namespace
{
    // Device centres are in UE centimetres at the hatch, cot and upright.
    const FVector Plates[]={{-3335,121,1541},{-3244,-2672,1003},{-3273,-2593,1928}};
    constexpr const TCHAR* Channels87[]={
        TEXT("BRIDGE   /   The bridge weighs the bus. The dial reads one adult on the way out, six on the way back."),
        TEXT("BAKEHOUSE   /   A loaf of bread appears on the fare roll. Under it, in pencil, the time it must come out of the oven."),
        TEXT("HOME   /   A bell rings inside the driver’s flat. The man on the intercom asks how tall you are now.")
    };
    // The case journal retains a legal point on the quay. Render the
    // passenger in local route metres from the viaduct expansion joint.
    constexpr double Joint87=13860.;
    // Route targets 6..8 are the quay and the two bus platforms. They
    // never go into story tables, which use local station IDs.
    constexpr int PostBase88=9;
    constexpr int BathBase89=15;
    constexpr int RillBase98=84;
    constexpr bool RillStop98(int Id){return Id>=RillBase98&&Id<RillBase98+8;}
    constexpr int SoundBase97=76;
    constexpr bool SoundStop97(int Id){return Id>=SoundBase97&&Id<SoundBase97+8;}
    constexpr int CourtBase96=68;
    constexpr bool CourtStop96(int Id){return Id>=CourtBase96&&Id<CourtBase96+8;}
    constexpr int LaneBase95=60;
    constexpr bool LaneStop95(int Id){return Id>=LaneBase95&&Id<LaneBase95+8;}
    constexpr int ReedBase94=52;
    constexpr bool ReedStop94(int Id){return Id>=ReedBase94&&Id<ReedBase94+8;}
    constexpr int MillBase93=44;
    constexpr bool MillStop93(int Id){return Id>=MillBase93&&Id<MillBase93+8;}
    constexpr int RadioBase92=36;
    constexpr bool RadioStop92(int Id){return Id>=RadioBase92&&Id<RadioBase92+8;}
    constexpr int MarketBase91=28;
    constexpr bool MarketStop91(int Id){return Id>=MarketBase91&&Id<MarketBase91+8;}
    constexpr int TramBase90=21;
    constexpr bool TramStop90(int Id){return Id>=TramBase90&&Id<TramBase90+7;}
    constexpr bool FareStop87(int FareId){return FareId>=0&&FareId<6;}
    constexpr bool MailStop88(int MailId){return MailId>=PostBase88&&MailId<PostBase88+6;}
    constexpr bool BathStop89(int BathId){return BathId>=BathBase89&&BathId<BathBase89+6;}
    const TCHAR* RouteName88(int Stop){
        if(FareStop87(Stop))return Window87::Stop(Stop).Name;
        if(MailStop88(Stop))return Signature88::Stop(Stop-PostBase88).Name;
        if(RillStop98(Stop))return Blue98::Stop(Stop-RillBase98).Name;
        if(SoundStop97(Stop))return Call97::Stop(Stop-SoundBase97).Name;
        if(CourtStop96(Stop))return Answer96::Stop(Stop-CourtBase96).Name;
        if(LaneStop95(Stop))return Place95::Stop(Stop-LaneBase95).Name;
        if(ReedStop94(Stop))return Reed94::Stop(Stop-ReedBase94).Name;
        if(MillStop93(Stop))return Bed93::Stop(Stop-MillBase93).Name;
        if(RadioStop92(Stop))return Key92::Stop(Stop-RadioBase92).Name;
        if(MarketStop91(Stop))return Sole91::Stop(Stop-MarketBase91).Name;
        if(TramStop90(Stop))return Reel90::Stop(Stop-TramBase90).Name;
        if(BathStop89(Stop))return Towel89::Stop(Stop-BathBase89).Name;
        if(Stop==7)return TEXT("East Quay    /    West platform");
        if(Stop==8)return TEXT("Lantern Hill    /    East platform");
        return TEXT("East Quay    /    Return to city");
    }
    int RouteLead89(const Towels74::Run& Story,int Here,double East){
        const auto& BusCase=Story.Window;
        const auto& PostCase=Story.Signature;
        const auto& BathCase=Story.Towel;
        if(Story.Rill.Ready()&&!Story.Rill.Done())return RillBase98+Story.Rill.NextSite();
        if(Name99::Started(Story.Rill)){
            const auto* Steps=Present100::Lead(Story.Rill);
            if(Steps&&(!Present100::Filed(Story.Rill)||Steps->Site!=Here))return Steps->Site;
        }else if(const auto* Trail=Margin98::Read(Story.Rill)){
            if(Story.Rill.Margin.size()<29||Trail->Target!=Here)return Trail->Target;
            if(const auto* Steps=Present100::Lead(Story.Rill))return Steps->Site;
        }
        if(Here==RillBase98+4&&Story.Rill.Done())
            return SoundBase97+(Story.Rill.Current().Promise==2?1:0);
        if(RillStop98(Here))return Here==RillBase98+7?0:Here+1;
        if(Story.Spindle.Ready()&&!Story.Spindle.Done())return SoundBase97+Story.Spindle.NextSite();
        if(SoundStop97(Here))return Here==SoundBase97+7?RillBase98:Here+1;
        if(Story.Meridian.Ready()&&!Story.Meridian.Done())return CourtBase96+Story.Meridian.NextSite();
        if(CourtStop96(Here))return Here==CourtBase96+7?SoundBase97:Here+1;
        if(Story.Place.Ready()&&!Story.Place.Done())return LaneBase95+Story.Place.NextSite();
        if(LaneStop95(Here))return Here==LaneBase95+7?CourtBase96:Here+1;
        if(Story.Reed.Ready()&&!Story.Reed.Done())return ReedBase94+Story.Reed.NextSite();
        if(ReedStop94(Here))return Here==ReedBase94+7?LaneBase95:Here+1;
        if(Story.Cot.Ready()&&!Story.Cot.Done())return MillBase93+Story.Cot.NextSite();
        if(MillStop93(Here))return Here==MillBase93+7?ReedBase94:Here+1;
        if(Story.Spare.Ready()&&!Story.Spare.Done())return RadioBase92+Story.Spare.NextSite();
        if(RadioStop92(Here))return Here==RadioBase92+7?MillBase93:Here+1;
        if(Story.Sole.Ready()&&!Story.Sole.Done()){
            if(MarketStop91(Here)&&Story.Sole.ActiveAt(Here-MarketBase91))return Here;
            return MarketBase91+Story.Sole.NextSite();
        }
        if(Story.Reel.Ready()&&!Story.Reel.Done())return TramBase90+Story.Reel.NextSite();
        if(MarketStop91(Here))return Here==MarketBase91+7?RadioBase92:Here+1;
        if(TramStop90(Here))return Here==TramBase90+6?MarketBase91:Here+1;
        if(BathCase.Ready()&&!BathCase.Done())return BathBase89+BathCase.NextSite();
        if(PostCase.Ready()&&!PostCase.Done())return PostBase88+PostCase.NextSite();
        if(BusCase.Ready()&&!BusCase.Done())return BusCase.NextSite();
        if(FareStop87(Here))return Here==5?PostBase88:Here+1;
        if(MailStop88(Here))return Here==PostBase88+5?BathBase89:Here+1;
        if(BathStop89(Here))return Here==BathBase89+5?TramBase90:Here+1;
        return East>1148.78?RillBase98:East>960.78?SoundBase97:East>=883.?CourtBase96:East>=793.?LaneBase95:East>=623.?ReedBase94:East>=545.?MillBase93:East>=422.?RadioBase92:East>=358.?MarketBase91:East>=258.?TramBase90:East>=212.?BathBase89:East>=164.?PostBase88:0;
    }
    bool AtStop87(const Route87::State& B){
        if(B.x>960.78)return B.launchCall();
        if(B.x>=623.)return B.reedCall();
        const double X=B.x-(B.x>=422.?(B.x<481.?449.:513.):B.x>=258.?(B.x>304.?344.:264.):B.x>81.?153.:9.),Z=B.z-.65;
        return B.z<=1.23&&X*X+Z*Z<=1.69;
    }
    constexpr const TCHAR* Channels86[]={
        TEXT("CALL   /   A man counts the windows on the last bus. “Six lit tonight, May. Tell me when you see it turn.”"),
        TEXT("ROOM   /   Wheels rattle. A child on the ward says, “Mr Finch, can we be upstairs on the bus this time?”"),
        TEXT("LINE   /   A woman practising the same sentence. “Leon, I took the flat.” A spoon taps a cup. The line goes quiet.")
    };
    constexpr const TCHAR* Levels86[]={TEXT("Admissions"),TEXT("Ward Six"),TEXT("Night Service")};
    bool AtLift86(const Ward86::State& W){
        const double X=W.x-4.4,Z=W.z-11.2;
        return X*X+Z*Z<=1.44;
    }
    bool AtLock86(const Ward86::State& W){
        return W.level==2&&!W.access&&W.x>4.4&&W.x<=6.08&&W.z>5.9&&W.z<8.7;
    }
    FString CasePath(bool Sample=false)
    {
        return FPaths::Combine(FPaths::ProjectSavedDir(),Wake74::CurrentSlot(Sample));
    }
    FString LastCasePath(bool Sample=false) { return CasePath(Sample)+TEXT(".previous"); }

    struct FCaseFiles
    {
        bool Exists(const FString& Name) const {return FPaths::FileExists(Name);}
        bool Read(const FString& Name,FString& Content) const
        {
            return FFileHelper::LoadFileToString(Content,*Name);
        }
        bool Write(const FString& Name,const FString& Content) const
        {
            return FFileHelper::SaveStringToFile(Content,*Name,FFileHelper::EEncodingOptions::ForceUTF8WithoutBOM);
        }
        bool Rename(const FString& From,const FString& To,bool Replace) const
        {
            return IFileManager::Get().Move(*To,*From,Replace,false,false,true);
        }
        void Discard(const FString& Pending) const
        {
            IFileManager::Get().Delete(*Pending,false,false,true);
        }
    };

    UStaticMesh* FindMesh(const TCHAR* Name)
    {
        const FString Ref=FString::Printf(TEXT("/Game/Ebb/Gannet67/%s.%s"),Name,Name);
        return LoadObject<UStaticMesh>(nullptr,*Ref,nullptr,LOAD_NoWarn|LOAD_Quiet);
    }
}

AGannetMode::AGannetMode()
{
    DefaultPawnClass=AGannetVisitor::StaticClass();
    HUDClass=AGannetOverlay::StaticClass();
}

AActor* AGannetMode::ChoosePlayerStart_Implementation(AController* Player)
{
    if(auto* Spawn=Super::ChoosePlayerStart_Implementation(Player))return Spawn;
    return GetWorld()->SpawnActor<APlayerStart>();
}

AGannetVisitor::AGannetVisitor()
{
    PrimaryActorTick.bCanEverTick=true;
    static ConstructorHelpers::FObjectFinder<UStaticMesh> Plate(TEXT("/Engine/BasicShapes/Cube.Cube"));
    static ConstructorHelpers::FObjectFinder<UStaticMesh> Dish(TEXT("/Engine/BasicShapes/Cylinder.Cylinder"));
    PlateMesh=Plate.Object;
    DishMesh=Dish.Object;
    RootComponent=CreateDefaultSubobject<USceneComponent>(TEXT("Threshold"));
    Eye=CreateDefaultSubobject<UCameraComponent>(TEXT("Walk"));
    Eye->SetupAttachment(GetRootComponent());
    Eye->bUsePawnControlRotation=false;
    Eye->SetFieldOfView(78);
    Tape=CreateDefaultSubobject<UAudioComponent>(TEXT("Lesson47"));
    Tape->SetupAttachment(GetRootComponent());
    Tape->bAutoActivate=false;
    Shop=CreateDefaultSubobject<UStaticMeshComponent>(TEXT("GannetBakery"));
    Baker=CreateDefaultSubobject<UStaticMeshComponent>(TEXT("InezWard"));
    Street=CreateDefaultSubobject<UStaticMeshComponent>(TEXT("PearlCrossing"));
    Driver=CreateDefaultSubobject<UStaticMeshComponent>(TEXT("JuneBlake"));
    Car=CreateDefaultSubobject<UStaticMeshComponent>(TEXT("Vale"));
    Road=CreateDefaultSubobject<UStaticMeshComponent>(TEXT("Boulevard"));
    Signals=CreateDefaultSubobject<UStaticMeshComponent>(TEXT("CrossingEquipment"));
    for(const TCHAR* Name:{TEXT("WheelFL"),TEXT("WheelFR"),TEXT("WheelRL"),TEXT("WheelRR")}){
        auto* W=CreateDefaultSubobject<UStaticMeshComponent>(FName(Name));
        W->SetupAttachment(GetRootComponent());
        W->SetCollisionEnabled(ECollisionEnabled::NoCollision);
        W->SetCanEverAffectNavigation(false);
        Wheels.Add(W);
    }
    Repair=CreateDefaultSubobject<UStaticMeshComponent>(TEXT("EastSteps"));
    Grace=CreateDefaultSubobject<UStaticMeshComponent>(TEXT("GracePalmer"));
    Anna=CreateDefaultSubobject<UStaticMeshComponent>(TEXT("AnnaPalmer"));
    for(auto* Part:{Repair.Get(),Grace.Get(),Anna.Get(),Road.Get(),Signals.Get(),Shop.Get(),Baker.Get(),Street.Get(),Driver.Get(),Car.Get()}){
        Part->SetupAttachment(GetRootComponent());
        Part->SetCollisionEnabled(ECollisionEnabled::NoCollision);
        Part->SetCanEverAffectNavigation(false);
    }
    Grace->SetRelativeLocationAndRotation(FVector(7120,513,0),FRotator(0,189,0));
    Anna->SetRelativeLocationAndRotation(FVector(7315,502,0),FRotator(0,167,0));
    Driver->SetRelativeLocation(FVector(243,-2925,0));
    Car->SetRelativeLocation(FVector(130,-665,-14));
    Baker->SetRelativeLocation(FVector(254,430,0));
    Baker->SetRelativeRotation(FRotator(0,180,0));
}

void AGannetVisitor::BeginPlay()
{
    Super::BeginPlay();
    SetActorTransform(FTransform::Identity);
    Coach=LoadObject<USoundWave>(nullptr,TEXT("/Game/Ebb/Gannet67/SC_Perry.SC_Perry"),nullptr,LOAD_NoWarn|LOAD_Quiet);
    Pupil=LoadObject<USoundWave>(nullptr,TEXT("/Game/Ebb/Gannet67/SC_June.SC_June"),nullptr,LOAD_NoWarn|LOAD_Quiet);
    Shop->SetStaticMesh(FindMesh(TEXT("SM_Gannet_Bakery")));
    Baker->SetStaticMesh(FindMesh(TEXT("SM_Inez_Ward")));
    Street->SetStaticMesh(FindMesh(TEXT("SM_Pearl_Crossing")));
    Driver->SetStaticMesh(FindMesh(TEXT("SM_June_Blake")));
    auto East=[](const TCHAR* Name){
        const FString Path=FString::Printf(TEXT("/Game/Ebb/Steps70/%s.%s"),Name,Name);
        return LoadObject<UStaticMesh>(nullptr,*Path,nullptr,LOAD_NoWarn|LOAD_Quiet);
    };
    Repair->SetStaticMesh(East(TEXT("SM_East_Steps")));
    Grace->SetStaticMesh(East(TEXT("SM_Grace_Palmer")));
    Anna->SetStaticMesh(East(TEXT("SM_Anna_Palmer")));
    for(const TCHAR* Speaker:{TEXT("Grace"),TEXT("Anna")}){
        for(int I=1;I<=4;++I){
            const auto Path=FString::Printf(TEXT("/Game/Ebb/Steps70/SC_%s%d.SC_%s%d"),Speaker,I,Speaker,I);
            Voices.Add(LoadObject<USoundWave>(nullptr,*Path,nullptr,LOAD_NoWarn|LOAD_Quiet));
        }
    }
    Road->SetStaticMesh(FindMesh(TEXT("SM_Bell_Road")));
    Signals->SetStaticMesh(FindMesh(TEXT("SM_Bell_Signals")));
    for(const TCHAR* Trim:{TEXT("Cinder"),TEXT("Meridian"),TEXT("Patrol")}){
        for(const TCHAR* Part:{TEXT("Body"),TEXT("FL"),TEXT("FR"),TEXT("RL"),TEXT("RR")}){
            const auto Ref=FString::Printf(TEXT("/Game/Ebb/Vale69/SM_Vale_%s_%s.SM_Vale_%s_%s"),Trim,Part,Trim,Part);
            if(auto* Asset=LoadObject<UStaticMesh>(nullptr,*Ref,nullptr,LOAD_NoWarn|LOAD_Quiet))Fleet.Add(Asset);
        }
    }
    Tower=MakeShared<FBeaconRuntime>();
    bReady=BuildTowers()&&Repair->GetStaticMesh()&&Grace->GetStaticMesh()&&Anna->GetStaticMesh()&&
        Shop->GetStaticMesh()&&Baker->GetStaticMesh()&&Driver->GetStaticMesh()&&
        Street->GetStaticMesh()&&Road->GetStaticMesh()&&Signals->GetStaticMesh()&&Fleet.Num()==15;
    Index=GannetService::Start;
    auto Light=[this](FVector Where,FLinearColor Colour,float Power,float Radius,bool Shadows)
    {
        UPointLightComponent* L=NewObject<UPointLightComponent>(this);
        L->SetMobility(EComponentMobility::Movable);
        L->SetupAttachment(GetRootComponent());
        L->SetRelativeLocation(Where);
        L->SetCastShadows(Shadows);
        L->SetLightColor(Colour);
        L->SetIntensity(Power);
        L->SetAttenuationRadius(Radius);
        L->RegisterComponent();
        return L;
    };
    Fire=Light(FVector(311,401,153),FLinearColor(1,.24f,.045f),1300,245,false);
    Window=Light(FVector(-190,-245,311),FLinearColor(.24f,.62f,1),3900,710,true);
    Light(FVector(-248,352,231),FLinearColor(1,.6f,.25f),2450,373,true);
    Light(FVector(161,289,231),FLinearColor(1,.78f,.52f),2200,362,true);
    Light(FVector(301,-97,269),FLinearColor(1,.48f,.19f),2520,427,false);
    Light(FVector(-22,148,248),FLinearColor(.53f,.89f,1),1420,438,false);
    Light(FVector(-203,-2775,243),FLinearColor(.45f,.95f,1),2200,406,true);
    Light(FVector(-390,-2901,201),FLinearColor(1,.38f,.08f),1150,244,false);
    Light(FVector(148,-2711,229),FLinearColor(1,.63f,.32f),1700,331,true);
    Light(FVector(367,-3038,216),FLinearColor(.19f,.68f,1),1100,272,false);
    Light(FVector(144,-2371,245),FLinearColor(.72f,.36f,1),4600,662,false);
    Light(FVector(-371,-2083,455),FLinearColor(.29f,.75f,1),7200,893,true);
    Light(FVector(163,-1304,620),FLinearColor(.24f,.43f,.57f),10800,1450,false);
    Light(FVector(324,-573,271),FLinearColor(1,.47f,.24f),3200,596,false);
    Light(FVector(32,-817,198),FLinearColor(.17f,.77f,.91f),2000,514,false);
    Beam=Light(FVector::ZeroVector,FLinearColor(.69f,.83f,1),2100,565,false);
    BrakeLight=Light(FVector::ZeroVector,FLinearColor(1,.026f,.012f),450,304,false);
    for(int K=-6;K<=6;++K){
        if(K!=0)Light(FVector(1560*K,K%2?-415:-2030,391),
            K%2?FLinearColor(1,.55f,.27f):FLinearColor(.23f,.68f,1),8200,1330,false);
    }
    Light(FVector(6920,-245,215),FLinearColor(.8f,.94f,.78f),1500,361,false);
    Light(FVector(-8090,-2228,208),FLinearColor(1,.51f,.17f),1600,350,false);
    Light(FVector(7151,365,233),FLinearColor(1,.72f,.42f),1650,343,true);
    Light(FVector(7354,393,224),FLinearColor(1,.73f,.49f),1480,336,true);
    Light(FVector(7190,604,242),FLinearColor(.2f,.74f,.87f),1520,384,false);
    Light(FVector(6890,387,178),FLinearColor(1,.76f,.44f),560,158,false);
    Light(FVector(6641,399,187),FLinearColor(1,.58f,.33f),690,187,false);
    Light(FVector(6755,115,226),FLinearColor(.38f,.81f,.75f),1720,355,false);
    for(int Side:{-1,1}){
        const FLinearColor Warm(1,.51f,.23f),Cool(.22f,.66f,.84f);
        auto* CabLight=Light(FVector(-3000,-1250+Side*1990,248),Side>0?Warm:Cool,1490,315,false);
        CabinLights.Add(CabLight);
        Light(FVector(-3000,-1250+Side*1512,293),Side>0?Cool:Warm,2650,487,true);
        for(int Level=1;Level<=3;++Level){
            const double H=Lift72::Floors[Level];
            const int Sign=(Level==2?-1:1)*Side;
            Light(FVector(-3000-342*Sign,-1250+Side*1479,H+233),Warm,2180,391,true);
            Light(FVector(-3000+343*Sign,-1250+Side*1507,H+221),Cool,1750,336,false);
            Light(FVector(-3000,-1250+Side*1700,H+241),Side<0?Warm:Cool,1380,336,false);
        }
    }
    Light(FVector(-3201,422,1971),FLinearColor(.99f,.69f,.46f),460,201,false);
    for(int I=-2;I<=2;++I)
        Light(FVector(-3000,-1250+I*470,1630),I%2?FLinearColor(.28f,.87f,1):FLinearColor(1,.58f,.24f),1640,392,false);
    if(bReady){
        SelectCar();
        Tower->Counter.Build(this);
        if(Tower->Depot.Build(this)){
            if(Tower->Cinema.Build(this)){
                Tower->Depot.Road->SetVisibility(false);
                Tower->Lift.CinemaOpen=true;
                if(Tower->Salt.Build(this)){
                    Tower->Cinema.Road->SetVisibility(false);
                    Tower->Lift.SaltOpen=true;
                    UE_LOG(LogTemp,Display,TEXT("Salt Steps | Gallery and laundry chute ready"));
                }else UE_LOG(LogTemp,Display,TEXT("Salt Steps | Street service open"));
                UE_LOG(LogTemp,Display,TEXT("Low Tide Cinema | Interior and projection ready"));
            }else{
                UE_LOG(LogTemp,Display,TEXT("Low Tide Cinema | Outside performance. Import import_cinema77.py for the full room."));
                bReady=Tower->Stage.Build(this);
            }
            if(bReady)Road->SetVisibility(false);
        }else bReady=false;
        if(bReady){
            Tower->LoadBell(this);
            Tower->Speaker94.Attach(this);
    Tower->Player97.Attach(this);
            Tower->Speaker92.Attach(this);
            if(Tower->Gabriel.Build(this)){
                UE_LOG(LogTemp,Display,TEXT("Salt Terrace | Gabriel seated portrait ready"));
            }else{
                UE_LOG(LogTemp,Display,TEXT("Salt Terrace | Ticket view available. Use import_gabriel78.py to add Gabriel."));
            }
        }
        if(bReady)Tower->Effects.Build(this);
        if(bReady){
            Tower->BusBuilt=Tower->Lantern.Build(this);
            if(!Tower->BusBuilt)UE_LOG(LogTemp,Warning,TEXT("Lantern Hill | Check engine meshes."));
            Tower->PostBuilt88=Tower->Post88.Build(this);
            if(!Tower->PostBuilt88)UE_LOG(LogTemp,Warning,TEXT("Low Water Post | Check engine meshes."));
            Tower->RillBuilt=Tower->RillScene.Build(this);
            if(!Tower->RillBuilt)UE_LOG(LogTemp,Warning,TEXT("Rill Baths | Check engine meshes."));
            Tower->SoundBuilt=Tower->SoundScene.Build(this);
            if(!Tower->SoundBuilt)UE_LOG(LogTemp,Warning,TEXT("Spindle Sound | Check engine meshes."));
            Tower->CourtBuilt=Tower->CourtScene.Build(this);
            if(!Tower->CourtBuilt)UE_LOG(LogTemp,Warning,TEXT("Meridian Court | Check engine meshes."));
            Tower->LightBuilt=Tower->LightScene.Build(this);
            if(!Tower->LightBuilt)UE_LOG(LogTemp,Warning,TEXT("First Light | Check engine meshes."));
            Tower->ReedBuilt=Tower->ReedScene.Build(this);
            if(!Tower->ReedBuilt)UE_LOG(LogTemp,Warning,TEXT("Reed Island | Check engine meshes."));
            Tower->MillBuilt93=Tower->Mill93.Build(this);
            if(!Tower->MillBuilt93)UE_LOG(LogTemp,Warning,TEXT("Kiln Walk | Check engine meshes."));
            Tower->RadioBuilt92=Tower->Radio92.Build(this);
            if(!Tower->RadioBuilt92)UE_LOG(LogTemp,Warning,TEXT("Mariner Radio | Check engine meshes."));
            Tower->MarketBuilt91=Tower->Market91.Build(this);
            if(!Tower->MarketBuilt91)UE_LOG(LogTemp,Warning,TEXT("The Soundings | Check engine meshes."));
            Tower->TramBuilt90=Tower->Tram.Build(this);
            if(!Tower->TramBuilt90)UE_LOG(LogTemp,Warning,TEXT("Farthing Market | Check engine meshes."));
            Tower->BathsBuilt89=Tower->Baths.Build(this);
            if(!Tower->BathsBuilt89)UE_LOG(LogTemp,Warning,TEXT("Argent Baths | Check engine meshes."));
            Tower->WardBuilt=Tower->Hospital.Build(this);
            if(!Tower->WardBuilt)UE_LOG(LogTemp,Warning,TEXT("East Quay Hospital | Check engine meshes."));
        }
        if(bReady)Tower->FerryBuilt=Tower->Ferry.Build(this);
        if(bReady&&!Tower->FerryBuilt){
            UE_LOG(LogTemp,Warning,TEXT("Cab 119 | Verify engine mesh installation."));
        }
        if(bReady&&!Tower->Tailor.Build(this)){
            UE_LOG(LogTemp,Warning,TEXT("East Quay | No. 14 unavailable. Check engine meshes."));
        }
        if(bReady&&!Tower->Home.Build(this)){
            UE_LOG(LogTemp,Warning,TEXT("East Quay | No. 12 unavailable. Verify engine meshes before playing."));
        }
        if(bReady&&!Tower->Postal.Build(this)){
            UE_LOG(LogTemp,Warning,TEXT("Night Mail | Postal model unavailable. Address controls remain enabled."));
        }
        if(bReady&&!Tower->Harbour.Build(this)){
            UE_LOG(LogTemp,Warning,TEXT("East Quay | Harbour scenery unavailable. Listening post transcript enabled."));
        }
        BuildRelays();
        if(bReady)Tower->Fitting.Build(this,PlateMesh.Get(),DishMesh.Get());
        if(Tower->HasNell){
            Light(FVector(-2728,436,1547),FLinearColor(1,.68f,.38f),525,185,false);
            Light(FVector(-2588,526,1560),FLinearColor(.27f,.74f,1),340,132,false);
        }
        for(int I=0;I<3;++I){
            const FVector P=Plates[I]+FVector(0,I?-24:24,10);
            RelayLights.Add(Light(P,FLinearColor(.85f,.56f,.3f),18,93,false));
        }
        RefreshRelays();
    }
    if(bReady){ResumeCase();MoveTowers();}
    ChangeLight();
    Aim();
}

bool AGannetVisitor::BuildTowers()
{
    auto Load=[](const TCHAR* Name){
        const auto Ref=FString::Printf(TEXT("/Game/Ebb/Beacon72/%s.%s"),Name,Name);
        return LoadObject<UStaticMesh>(nullptr,*Ref,nullptr,LOAD_NoWarn|LOAD_Quiet);
    };
    auto Make=[this](UStaticMesh* Mesh,FVector At,double Angle){
        auto* Item=NewObject<UStaticMeshComponent>(this);
        Item->SetMobility(EComponentMobility::Movable);
        Item->SetupAttachment(GetRootComponent());
        Item->SetCollisionEnabled(ECollisionEnabled::NoCollision);
        Item->SetCanEverAffectNavigation(false);
        Item->SetStaticMesh(Mesh);
        Item->SetRelativeLocationAndRotation(At,FRotator(0,Angle,0));
        TowerParts.Add(Item);
        Item->RegisterComponent();
        return Item;
    };
    UStaticMesh *Rooms=Load(TEXT("SM_Tower_Rooms")),*Span=Load(TEXT("SM_East_Span")),
        *Marnie=Load(TEXT("SM_Marnie_Cole")),*Cabin=Load(TEXT("SM_Cabin72")),*Gate=Load(TEXT("SM_Gate72"));
    if(!Rooms||!Span||!Marnie||!Cabin||!Gate)return false;
    Make(Rooms,FVector(-3000,-1250,0),0);
    Make(Span,FVector(-3000,-1250,1365),0);
    Tower->Marnie82=Make(Marnie,FVector(-3330,513,1820),180);
    if(auto* Nell=LoadObject<UStaticMesh>(nullptr,TEXT("/Game/Ebb/Sunday73/SM_Nell_Archer.SM_Nell_Archer"),
                                         nullptr,LOAD_NoWarn|LOAD_Quiet)){
        Tower->Nell=Make(Nell,FVector(-2665,513,1365),180);
        Tower->HasNell=true;
    }else{
        UE_LOG(LogTemp,Warning,TEXT("Nell Archer missing. Using intercom staging. Run import_works75.py and restart Play."));
    }
    Tower->Lift.NellPresent=Tower->HasNell;
    Tower->Lift.CinemaOpen=Tower->Cinema.Ready();
    Tower->Lift.SaltOpen=Tower->Salt.Ready();
    for(int Bank:{-1,1}){
        const double Angle=Bank>0?0.:180.;
        Tower->Moving.Add(FBeaconRuntime::FPanel{Make(Cabin,FVector::ZeroVector,Angle),Bank,-1,0});
        for(int Floor=-1;Floor<=3;++Floor){
            for(int Leaf:{-1,1})
                Tower->Moving.Add(FBeaconRuntime::FPanel{Make(Gate,FVector::ZeroVector,Angle),Bank,Floor,Leaf});
        }
    }
    for(const TCHAR* Label:{TEXT("Both"),TEXT("Launch"),TEXT("Marnie3"),TEXT("Marnie4"),
                            TEXT("Hall"),TEXT("Hall"),TEXT("Daniel3"),TEXT("Daniel4")}){
        const auto Path=FString::Printf(TEXT("/Game/Ebb/Beacon72/SC_%s.SC_%s"),Label,Label);
        Voices.Add(LoadObject<USoundWave>(nullptr,*Path,nullptr,LOAD_NoWarn|LOAD_Quiet));
    }
    return true;
}

void AGannetVisitor::BuildRelays()
{
    // Use simple engine shapes for the enamel trim and moving mechanical
    // flags. The original FBX remains editable and untouched.
    const FLinearColor Ink(.014f,.036f,.047f),Copper(.36f,.16f,.04f),Gold(.98f,.53f,.11f);
    auto Part=[this](UStaticMesh* Shape,FVector At,FVector Size,FLinearColor Colour,double Angle=0.){
        if(!Shape)return static_cast<UStaticMeshComponent*>(nullptr);
        auto* Item=NewObject<UStaticMeshComponent>(this);
        Item->SetMobility(EComponentMobility::Movable);
        Item->SetupAttachment(GetRootComponent());
        Item->SetCollisionEnabled(ECollisionEnabled::NoCollision);
        Item->SetCanEverAffectNavigation(false);
        Item->SetCastShadow(false);
        Item->SetStaticMesh(Shape);
        if(auto* Material=Item->CreateDynamicMaterialInstance(0))
            Material->SetVectorParameterValue(TEXT("Color"),Colour);
        Item->SetRelativeTransform(FTransform(FRotator(Angle,0,0),At,Size/100.));
        TowerParts.Add(Item);
        Item->RegisterComponent();
        return Item;
    };
    for(int I=0;I<3;++I){
        const FVector P=Plates[I];
        const double Front=I?-1.:1.;
        const double Mount=I==0?10.:I==1?38.:15.;
        Part(PlateMesh,P-FVector(0,0,Mount/2+3),FVector(6,3,Mount),Copper);
        Part(PlateMesh,P,FVector(42,4.6,15),Copper);
        Part(PlateMesh,P+FVector(0,Front*2.3,0),FVector(40,1,13),Ink);
        Part(PlateMesh,P+FVector(0,Front*2.94,-4),FVector(33,.43,.47),Copper);
        for(int End:{-1,1})
            Part(PlateMesh,P+FVector(18*End,Front*2.96,1),FVector(.68,.5,5),Copper);
        Tower->Flag[I]=Part(PlateMesh,P+FVector(0,Front*3.2,-4),FVector(4,.8,1.4),Gold);
        auto* Label=NewObject<UTextRenderComponent>(this);
        Label->SetMobility(EComponentMobility::Movable);
        Label->SetupAttachment(GetRootComponent());
        Label->SetCollisionEnabled(ECollisionEnabled::NoCollision);
        Label->SetCanEverAffectNavigation(false);
        Label->SetCastShadow(false);
        Label->SetRelativeLocationAndRotation(P+FVector(0,Front*3.1,1.3),FRotator(0,Front*90,0));
        Label->SetHorizontalAlignment(EHorizTextAligment::EHTA_Center);
        Label->SetVerticalAlignment(EVerticalTextAligment::EVRTA_TextCenter);
        Label->SetWorldSize(3.6f);
        RelayLabels.Add(Label);
        Label->RegisterComponent();
    }
    // Outside installation for a V75 or V77 boulevard. The service boxes
    // sit in the shutter recess, preserving all older pavement positions.
    if(!Tower->Salt.Ready()){
        auto& Frame=Tower->Street79;
        const FLinearColor Sea(.041f,.17f,.21f),Brass(.61f,.31f,.072f),Bone(.93f,.74f,.41f);
        auto Letter=[this](FVector P,const TCHAR* Text,float Size){
            auto* Node=NewObject<UTextRenderComponent>(this);
            AddInstanceComponent(Node);
            Node->SetMobility(EComponentMobility::Movable);
            Node->SetupAttachment(GetRootComponent());
            Node->SetCollisionEnabled(ECollisionEnabled::NoCollision);
            Node->SetCanEverAffectNavigation(false);
            Node->SetCastShadow(false);
            Node->SetRelativeLocationAndRotation(P,FRotator(0,90,0));
            Node->SetHorizontalAlignment(EHorizTextAligment::EHTA_Center);
            Node->SetVerticalAlignment(EVerticalTextAligment::EVRTA_TextCenter);
            Node->SetTextRenderColor(FColor(255,222,142));
            Node->SetWorldSize(Size);Node->SetText(FText::FromString(Text));
            Node->RegisterComponent();
            return Node;
        };
        auto Glow=[this](FVector P,FLinearColor Tint){
            auto* Node=NewObject<UPointLightComponent>(this);
            AddInstanceComponent(Node);
            Node->SetMobility(EComponentMobility::Movable);
            Node->SetupAttachment(GetRootComponent());
            Node->SetRelativeLocation(P);Node->SetCastShadows(false);
            Node->SetAttenuationRadius(85.f);Node->SetLightColor(Tint);Node->SetIntensity(89.f);
            Node->RegisterComponent();
            return Node;
        };
        auto Disc=[&](FVector P,double Diameter,double Depth,FLinearColor Tint){
            auto* Node=Part(DishMesh,P,FVector(Diameter,Diameter,Depth),Tint);
            if(Node)Node->SetRelativeRotation(FRotator(0,0,90));
            return Node;
        };
        for(int Site=0;Site<2;++Site){
            const double X=Undertow79::Stop(Site).Feet.X;
            Part(PlateMesh,FVector(X,-2483,141),FVector(155,28,149),Sea);
            Part(PlateMesh,FVector(X,-2468,141),FVector(146,2.1,139),Ink);
            for(int S:{-1,1}){
                Part(PlateMesh,FVector(X,-2466,141+S*68),FVector(151,2,2.3),Brass);
                Part(PlateMesh,FVector(X+S*71.,-2466,141),FVector(2,2,134),Brass);
                for(int J:{-1,1})Disc(FVector(X+S*65.,-2465,141+J*62),3.4,2,Gold);
            }
            Letter(FVector(X,-2465,194),Site?TEXT("SALT STEPS   /   CHUTE"):TEXT("SALT STEPS   /   CHANGE"),9.f);
        }
        for(int I=0;I<3;++I){
            const double X=-7300.+37.*(I-1);
            Part(PlateMesh,FVector(X,-2465,136),FVector(33,2,27),Brass);
            Part(PlateMesh,FVector(X,-2463,136),FVector(29,2.1,23),Sea);
            Letter(FVector(X,-2461,136),Undertow79::Window(I),7.3f);
            for(int S:{-1,1})Disc(FVector(X+12.*S,-2464,159),2.2,2,Copper);
        }
        Frame.IndexBar=Part(PlateMesh,FVector(-7300,-2463,119),FVector(26,3,2.4),Gold);
        Disc(FVector(-7300,-2466,98),24,2.9,Copper);
        Disc(FVector(-7300,-2464,98),11,2.4,Brass);
        Frame.Arm=Part(PlateMesh,FVector(-7291.5,-2464,98),FVector(19,3.8,4.7),Bone);
        Frame.Grip=Disc(FVector(-7283,-2460,98),8.6,7,Gold);
        Frame.Drum=Glow(FVector(-7300,-2456,135.7),Bone);
        for(int I=0;I<8;++I)
            Frame.Leaves[I]=Part(PlateMesh,FVector(-6514,-2463,109+I*9),FVector(85,2,8.7),Sea);
        Part(PlateMesh,FVector(-6453,-2463,132),FVector(1.55,1.8,76),Bone);
        Disc(FVector(-6453,-2461,95),9.5,4.1,Brass);
        Disc(FVector(-6453,-2461,171),17.2,4.1,Copper);
        Disc(FVector(-6453,-2458,171),11,2.7,Bone);
        Frame.Pilot=Glow(FVector(-6453,-2454,171),Sea);
        Frame.Signal=Letter(FVector(-6514,-2465,87),TEXT("LINE"),8.f);
        Frame.Update(0.,-1,0);
    }
    // The second ticket lives on the bench and below the booth grille.
    // At the shutter the same blue strip fits between the speaker and sign.
    for(int I=0;I<2;++I){
        auto& Slip=Tower->Slips[I];
        const bool Wall=I&&!Tower->Cinema.Ready();
        const FLinearColor Stock=I?FLinearColor(.19f,.65f,.94f):FLinearColor(1.f,.84f,.54f);
        Slip.Centre=!I?FVector(-3350,-2659.3,1879.):Wall?
            FVector(-9661,-2407.8,117.):FVector(-9629,-2917,100.45);
        const FRotator Tilt(0,0,Wall?90.:0.);
        auto Paper=[&](UStaticMesh* Shape,FVector Local,FVector Size,FLinearColor Dye,double Cant=0.){
            auto* Piece=Part(Shape,Slip.Centre+Tilt.RotateVector(Local),Size,Dye);
            if(Piece){
                Piece->SetRelativeRotation(Tilt.Quaternion()*FRotator(Cant,0,0).Quaternion());
                Piece->SetVisibility(false);
            }
            return Piece;
        };
        for(int Half=0;Half<2;++Half){
            const double S=Half?1.:-1.;
            Slip.Leaf[Half]=Paper(PlateMesh,FVector(S*7.75,0,0),FVector(15.38,13,.6),Stock);
            Slip.Stripe[Half]=Paper(PlateMesh,FVector(S*13.3,0,.38),FVector(1.1,12.6,.08),Ink);
        }
        if(!I)Slip.Fold=Paper(PlateMesh,FVector(-7.6,0,1.48),FVector(15.21,13,.5),
                               FLinearColor(.82f,.62f,.31f),-6.);
        const FVector Marks[]={{-8.5,0,.41},{8.5,0,.41},{-9,-2.3,.41},{0,2.3,.41},{9,-2.3,.41}};
        for(int K=0;K<5;++K)Slip.Punch[K]=Paper(DishMesh,Marks[K],FVector(2.46,2.46,.12),Ink);
    }
    // The Exchange and Low Tide have matching tins with working hinges.
    // Build child groups in centimetres to keep the shutter version clear
    // of its original intercom and the cream ticket out of the blue one.
    for(int I=0;I<2;++I){
        auto& Tin=Tower->Tins[I];
        const bool Shutter=I&&!Tower->Cinema.Ready();
        Tin.Base=!I?FVector(-3227,166,1450.3):Shutter?FVector(-9745,-2407,48):FVector(-9813,-2919,100.1);
        auto Group=[this](USceneComponent* Parent,FVector P){
            auto* Node=NewObject<USceneComponent>(this);
            AddInstanceComponent(Node);
            Node->SetMobility(EComponentMobility::Movable);
            Node->SetupAttachment(Parent);
            Node->SetRelativeLocation(P);
            Node->RegisterComponent();
            return Node;
        };
        auto Piece=[&](USceneComponent* Parent,FVector P,FVector Size,FLinearColor Tint,bool Round=false){
            auto* Node=Part(Round?DishMesh.Get():PlateMesh.Get(),P,Size,Tint);
            if(Node)Node->AttachToComponent(Parent,FAttachmentTransformRules::KeepRelativeTransform);
            return Node;
        };
        const FLinearColor Cream(.95f,.78f,.46f),Blue(.09f,.39f,.65f),Cherry(.59f,.049f,.032f);
        const auto Enamel=I?Blue:Cream;
        Tin.Root=Group(GetRootComponent(),Tin.Base);
        Tin.Lid=Group(Tin.Root,FVector(0,-10,8.55));
        Tin.Coin=Group(Tin.Lid,FVector(0,15,-.84));
        Tin.Wafers=Group(Tin.Root,FVector(0,0,5.8));
        Tin.Bell=Group(Tin.Root,FVector(17.2,3,8.5));
        if(Shutter){
            Piece(Tin.Root,FVector(0,0,-1),FVector(79,28,2),Ink);
            Piece(Tin.Root,FVector(0,-9,-5),FVector(8,8,8),Copper);
        }
        Piece(Tin.Root,FVector(0,0,.47),FVector(29,20,.94),Enamel);
        Piece(Tin.Root,FVector(0,0,1),FVector(27.6,18.7,.15),Ink);
        for(int S:{-1,1}){
            Piece(Tin.Root,FVector(S*14.2,0,4.4),FVector(.6,20,7.7),Enamel);
            Piece(Tin.Root,FVector(0,S*9.7,4.4),FVector(28,.6,7.7),Enamel);
            Piece(Tin.Root,FVector(0,S*9.7,8.1),FVector(29,.75,.44),Copper);
            Piece(Tin.Root,FVector(S*9,-10,8.35),FVector(4,1.6,1.2),Gold);
        }
        Piece(Tin.Lid,FVector(0,10,0),FVector(29.5,20.5,.69),Enamel);
        Piece(Tin.Lid,FVector(0,10,-.36),FVector(26.1,17.2,.15),Ink);
        Piece(Tin.Lid,FVector(0,10,.41),FVector(24.6,15.6,.16),I?Cream:Blue);
        for(int K=-3;K<=3;++K)
            Piece(Tin.Lid,FVector(K*2.1,7,-.48),FVector(.84,4.7,.24),Copper);
        Piece(Tin.Coin,FVector::ZeroVector,FVector(5.8,5.8,.69),Gold,true);
        Piece(Tin.Coin,FVector(0,0,-.4),FVector(4.7,4.7,.14),Copper,true);
        Piece(Tin.Coin,FVector(0,0,-.53),FVector(1.4,1.4,.15),Gold,true);
        Piece(Tin.Lid,FVector(0,16.8,-1.54),FVector(8,.84,.46),Cream);
        Piece(Tin.Root,FVector(0,10,5.3),FVector(21,.53,2.5),Ink);
        for(int K=-4;K<=4;++K)
            Piece(Tin.Root,FVector(2.2*K,10.35,5.3),FVector(.54,.3,1.67),Copper);
        for(int K=-1;K<=1;++K){
            Piece(Tin.Wafers,FVector(K*8.5,0,0),FVector(7.73,15,5.1),Cream);
            for(int Stripe=-1;Stripe<=1;++Stripe)
                Piece(Tin.Wafers,FVector(K*8.5,Stripe*3.2,2.6),FVector(7.7,1.23,.19),K==0?Blue:Cherry);
        }
        Piece(Tin.Root,FVector(16,3,6.6),FVector(6,2,2.1),Copper);
        Piece(Tin.Bell,FVector(0,0,.4),FVector(7.9,7.9,1.35),Ink,true);
        for(int Ring=0;Ring<4;++Ring){
            const double D=8.3-.34*Ring*Ring;
            Piece(Tin.Bell,FVector(0,0,1.8+.81*Ring),FVector(D,D,.91),Gold,true);
        }
        Piece(Tin.Bell,FVector(0,0,4.88),FVector(1.4,1.4,.67),Copper,true);
        Tin.Striker=Piece(Tin.Bell,FVector(0,4.7,2.12),FVector(5,1.1,1.19),Cherry);
        Tin.Lamp=NewObject<UPointLightComponent>(this);
        AddInstanceComponent(Tin.Lamp);
        Tin.Lamp->SetMobility(EComponentMobility::Movable);
        Tin.Lamp->SetupAttachment(Tin.Root);
        Tin.Lamp->SetRelativeLocation(FVector(10,11,16));
        Tin.Lamp->SetCastShadows(false);
        Tin.Lamp->SetLightColor(FLinearColor(.43f,.94f,.87f));
        Tin.Lamp->SetAttenuationRadius(46.f);
        Tin.Lamp->SetIntensity(4.f);
        Tin.Lamp->RegisterComponent();
        Tin.Apply(-1);
    }
    // Cordon on the cot and a third setting on the lunch shelf are
    // independent changes. Visibility follows the saved choices.
    for(int I=0;I<2;++I)
        Tower->Seal[I]=Part(PlateMesh,FVector(-3335,-2673-I,996),FVector(218,.48,5.3),
            FLinearColor(.83f,.047f,.02f),I?-8.:8.);
    Tower->Place[0]=Part(DishMesh,FVector(-3430,121,1451.3),FVector(27,27,1.5),FLinearColor(.76f,.65f,.48f));
    Tower->Place[1]=Part(DishMesh,FVector(-3430,121,1452.1),FVector(22,22,.44),FLinearColor(.37f,.51f,.49f));
}

void AGannetVisitor::RefreshRelays()
{
    auto& D=Tower->Duty;
    if(!Sunday73::Restore(History,History.Len(),D))D={};
    const auto& Errand=Tower->Towels;
    for(auto& Tin:Tower->Tins)Tin.Apply(Errand.Chime.Ready()?Errand.Chime.Current().Decision:-1);
    const int ReturnSlip=Errand.Echo.Ready()?Errand.Echo.Current().Decision:-1;
    Tower->Slips[0].Apply(false,ReturnSlip);
    Tower->Slips[1].Apply(true,ReturnSlip);
    const bool Away=Errand.Leaving();
    if(Tower->Nell)Tower->Nell->SetVisibility(!Away);
    Tower->Lift.NellPresent=Tower->HasNell&&!Away;
    for(int I=0;I<3;++I){
        const bool Off=(I==0&&D.Frozen())||D.Closed()||(I==1&&D.Decision==Sunday73::Pick::Cover);
        const bool Paid=D.Decision==Sunday73::Pick::Share||(I==0&&D.Decision==Sunday73::Pick::Private);
        const auto Tint=Off?FColor(255,99,61):Paid?FColor(102,255,168):
            D.Active?FColor(255,211,116):FColor(95,160,170);
        const auto& Late=Errand.Late;
        const auto* Label=I==2&&Errand.Closed()?Late.Label():
            I==0&&Late.Ended==Quiet74::Outcome::Meeting?Late.Label():
            I==0&&Errand.Closed()?Errand.Current().Caption:Sunday73::Label(D,I);
        RelayLabels[I]->SetText(FText::FromString(Label));
        RelayLabels[I]->SetTextRenderColor(Tint);
        RelayLights[I]->SetLightColor(FLinearColor::FromSRGBColor(Tint));
    }
    for(auto* Item:Tower->Seal)if(Item)Item->SetVisibility(D.Closed());
    for(auto* Item:Tower->Place)if(Item)Item->SetVisibility(D.ExtraPlace()||
        Errand.Late.Ended==Quiet74::Outcome::Meeting);
    SignalRelays();
}

void AGannetVisitor::SignalRelays()
{
    const auto& D=Tower->Duty;
    for(int I=0;I<3;++I){
        const auto& Late=Tower->Towels.Late;
        const bool Reply=I==1&&Late.Ended==Quiet74::Outcome::Ring;
        const double Pulse=I==2&&Tower->Towels.Closed()?Late.Pulse(Elapsed):
            Reply?Late.Pulse(Elapsed+.4):Sunday73::Signal(D,I,Elapsed);
        const float Power=D.Active?float(82+168*Pulse):8.f;
        RelayLights[I]->SetIntensity(Power);
        if(auto* Flag=Tower->Flag[I]){
            const double Rest=D.Closed()||(I==0&&D.Frozen())?-14.:D.Filed?5.:-5.;
            const FVector Here=Plates[I]+FVector((I?1.:-1.)*(Rest+9*Pulse),I?-3.2:3.2,-4);
            if(!Flag->GetRelativeLocation().Equals(Here,.005))Flag->SetRelativeLocation(Here);
        }
    }
}

void AGannetVisitor::InspectSunday(int32 Room)
{
    Tower->Guide={};
    Tower->Review.Visit(Room);
    bOpen=true;bHide=false;
    Aim();
}

void AGannetVisitor::MoveTowers()
{
    Feet.Z=Lift72::Height(Tower->Lift);
    Tower->SyncFitting();
    for(const auto& Item:Tower->Moving){
        const auto& C=Lift72::Cab(Tower->Lift,Item.Bank);
        const bool RidingPart=Item.Deck<0;
        const double Up=RidingPart?C.Z:Lift72::Floors[Item.Deck];
        const double Slide=RidingPart||C.Floor==Item.Deck?C.Door:0.;
        const double Depth=!Item.Leaf?2000.:RidingPart?1854.:1839.;
        const FVector Here(-3000+Item.Leaf*(47+94*Slide),-1250+Depth*Item.Bank,Up);
        if(!Item.Part->GetRelativeLocation().Equals(Here,.005))Item.Part->SetRelativeLocation(Here);
        if(!Item.Leaf)CabinLights[Item.Bank>0?1:0]->SetRelativeLocation(Here+FVector(0,-10*Item.Bank,248));
    }
}

void AGannetVisitor::Monitor()
{
    Tape->Stop();
    const auto& Clock=Tower->TapeTime;
    if(!Clock.Playing)return;
    auto* Clip=Voices[Clock.Clip()-1].Get();
    if(Clip){Tape->SetSound(Clip);Tape->Play(float(Clock.Position));}
    else{Message=TEXT("No signal. The transcript is still available.");Hold=3;}
}

void AGannetVisitor::SelectCar()
{
    Car->SetStaticMesh(Fleet[5*Variant].Get());
    for(int I=0;I<4;++I)Wheels[I]->SetStaticMesh(Fleet[5*Variant+1+I].Get());
    PoseCar();
}

void AGannetVisitor::PoseCar(bool Brake)
{
    const FRotator HeadingOnly(0,Hire.Yaw,0);
    const FVector Centre(Hire.X,Hire.Y,-14);
    Car->SetRelativeLocationAndRotation(Centre,FRotator(Hire.Pitch,Hire.Yaw,Hire.Roll));
    for(int I=0;I<4;++I){
        const int Side=(I%2)?1:-1;
        const FVector Hub(I<2?163.787595:-163.787595,83.598475*Side,40.3);
        const double Turn=I<2?Drive69::FrontSteer(Hire,Side):0.;
        Wheels[I]->SetRelativeLocationAndRotation(Centre+HeadingOnly.RotateVector(Hub),
            FRotator(-Hire.Wheel,Hire.Yaw+Turn,0));
    }
    Beam->SetRelativeLocation(Centre+HeadingOnly.RotateVector(FVector(350,0,62)));
    BrakeLight->SetRelativeLocation(Centre+HeadingOnly.RotateVector(FVector(-295,0,65)));
    BrakeLight->SetIntensity(Brake?1950.f:306.f);
}

void AGannetVisitor::RestoreFooting()
{
    bDriving=bFront=bToDoor=false;
    Tower->Guide={};
    Tower->Reading75=Tower->Reading76=Tower->Reading77=Tower->Reading78=-1;
    Tower->Effects.Stop();
    Tower->Water.reset();Tower->Afloat=Tower->Chase85=false;
    Tower->Reading85=-1;Tower->Track85=1;Tower->Ramp85=0.;
    Tower->Bus.reset();Tower->Bus.wet=!bMorning;
    Tower->OnRoute=Tower->Connect87=Tower->Chase87=false;
    Tower->Reading87=-1;Tower->Cord87=1;Tower->Ramp87=Tower->Slip87=0.;
    Tower->Reading88=-1;Tower->Imprint88=1;
    Tower->Reading98=Tower->Reading97=Tower->Reading96=Tower->Reading95=Tower->Reading94=-1;Tower->Angle94=1;
    Tower->Angle98=1;Tower->Photo98=-1;
    Tower->Reading93=-1;Tower->Angle93=0;Tower->Drum93=0.;Tower->Brake93=false;
    Tower->Reading92=-1;Tower->Band92=1;
    Tower->Reading91=-1;Tower->Impression91=1;
    Tower->Reading90=-1;Tower->Frame90=1;
    Tower->Reading89=-1;Tower->Heat89=1;
    Tower->Ward.reset();Tower->SyncAccess86();
    Tower->Indoors=false;Tower->Reading86=-1;Tower->Channel86=1;Tower->Lateral86=0.;
    Tower->Reading84=Tower->Detour84=-1;Tower->Aperture84=1;
    Tower->Reading83=Tower->Detour83=-1;Tower->Minute83=1;
    Tower->Reading82=Tower->Detour82=-1;Tower->Slot82=0;
    Tower->Reading81=Tower->Detour81=-1;Tower->Band81=0;
    Tower->Reading80=Tower->Reading79=Tower->Detour79=-1;Tower->Window79=0;
    Tower->CancelBell();
    Tower->Speaker94.Silence();
    Tower->Player97.Silence();
    Tower->Speaker92.Silence();
    Tower->FilmNotes=false;
    Tower->Lift={};
    Tower->Lift.NellPresent=Tower->HasNell;
    Tower->Lift.CinemaOpen=Tower->Cinema.Ready();
    Tower->Lift.SaltOpen=Tower->Salt.Ready();
    Tower->Review={};
    RefreshRelays();
    Tower->TapeTime={};
    const auto& Line=GannetService::Lines[Index];
    const int Last=Line.Trip>=20?1:GannetService::LastBay(History,History.Len());
    GannetService::Berth(Hire,Last);
    if(Line.Trip>=30){
        // A preset starts at the foot of the north tower. After a real
        // tower decision, resume beside the relevant open landing.
        const bool Entered=History.Len()>0 && [&]{
            int Previous=-1;
            return GannetService::Restore(History,History.Len()-1,Previous)&&
                GannetService::Lines[Previous].Trip>=30;
        }();
        const int Bank=Line.Y<-1250?-1:1;
        const auto P=Lift72::Axis(Bank,1660);
        if(Entered&&Lift72::Restore(Tower->Lift,GannetService::Deck(Line.Trip),P,Hire)){
            Feet=FVector(P.X,P.Y,Lift72::Height(Tower->Lift));
            Heading=Bank>0?-90:90;
        }else{Feet=FVector(-3000,-225,0);Heading=90;}
    }else if(Line.Trip>=20){
        Feet=FVector(6740,-245,0);Heading=90;
    }else if(Line.Trip>=0){
        Feet=FVector(Hire.X,Last==2?-2200:-255,0);Heading=Last==2?90:-90;
    }else{
        Feet=Line.bPearl?FVector(0,-2235,0):FVector(0,-255,0);Heading=Line.bPearl?-90:90;
    }
    Pitch=1;
    MoveTowers();PoseCar();
}

void AGannetVisitor::Door()
{
    const bool WasDriving=bDriving;
    Tower->Guide={};
    if(bDriving){
        double X=0,Y=0;
        if(Drive69::Exit(Hire,X,Y)&&GannetService::Walkable(X,Y,Hire,Tower->Lift.CinemaOpen,Tower->Lift.SaltOpen)){
            Feet=FVector(X,Y,0);
            Heading=float(Hire.Yaw+90);Pitch=0;bDriving=false;
            Hire.Speed=0;PoseCar();
        }else{Message=TEXT("Stop the car before opening the door.");Hold=2;}
    }else if(!Tower->Lift.Level&&!Tower->Lift.Riding&&Drive69::CanBoard(Hire,Feet.X,Feet.Y)){
        bDriving=true;bFront=false;
    }else{
        const auto P=Drive69::NearestDoor(Hire,Feet.X,Feet.Y);
        bToDoor=Lift72::Plan(Tower->Guide,Tower->Lift,{Feet.X,Feet.Y},{P.X,P.Y},0,Hire);
        if(!bToDoor){Message=TEXT("Move clear and try again.");Hold=2;}
    }
    if(WasDriving!=bDriving&&Tower->Towels.Started())WriteCase();
    Aim();
}

void AGannetVisitor::ResumeCase(bool LoadSample)
{
    FString File;
    FCaseFiles Files;
    FString Path=Wake74::SourceSlot(Files,LoadSample,[](const TCHAR* Name){
        return FPaths::Combine(FPaths::ProjectSavedDir(),Name);
    });
    FString Prefix=TEXT("EL72/");
    const bool EarlierStreet=!Files.Exists(Path);
    if(LoadSample&&EarlierStreet){
        Message=TEXT("No saved sample. Press Y to start one or N to cancel.");Hold=5;
        return;
    }
    if(EarlierStreet){
        const FString Parent=FPaths::Combine(FPaths::ProjectSavedDir(),TEXT("WestPier75.case"));
        const FString Previous=Parent+TEXT(".previous");
        Path=CaseJournal73::ReadPath(Files,Parent,Previous);
    }
    if(!Files.Exists(Path)){
        const FString Prior=FPaths::Combine(FPaths::ProjectSavedDir(),TEXT("WestPier74.case"));
        const FString Previous=Prior+TEXT(".previous");
        Path=CaseJournal73::ReadPath(Files,Prior,Previous);
    }
    const bool Current=Files.Exists(Path);
    if(!Current){
        const FString Beacon=FPaths::Combine(FPaths::ProjectSavedDir(),TEXT("Beacon72.case"));
        const FString Backup=Beacon+TEXT(".previous");
        Path=CaseJournal73::ReadPath(Files,Beacon,Backup);
    }
    if(!FPaths::FileExists(Path)){
        Path=FPaths::Combine(FPaths::ProjectSavedDir(),TEXT("Tenant70.case"));Prefix=TEXT("EL70/");
    }
    if(!FPaths::FileExists(Path)){
        Path=FPaths::Combine(FPaths::ProjectSavedDir(),TEXT("Night69.case"));Prefix=TEXT("EL69/");
        if(!FPaths::FileExists(Path)){
            Path=FPaths::Combine(FPaths::ProjectSavedDir(),TEXT("Crossing68.case"));Prefix=TEXT("EL68/");
        }
    }
    if(!FFileHelper::LoadFileToString(File,*Path)){
        if(LoadSample){Message=TEXT("Could not read sample. Your case is unchanged.");Hold=5;return;}
        if(FPaths::FileExists(Path)){
            bProtect=true;Hold=8;
            Message=TEXT("Could not read your case. New choices stay in memory until reset.");
        }
        return;
    }
    int Recovered=0;
    Wake74::Record Record;
    if(Current){
        const std::string Raw(TCHAR_TO_UTF8(*File));
        if(Raw.size()!=std::size_t(File.Len())||!Wake74::Read(Raw,Record,Tower->HasNell,EarlierStreet,Tower->Cinema.Ready(),Tower->Salt.Ready())){
            if(LoadSample){Message=TEXT("Damaged sample. Press Y to restart it or N to cancel.");Hold=5;return;}
            bProtect=true;Hold=8;
            Message=TEXT("Damaged West Pier save. Kept on disk. New choices stay in memory.");
            return;
        }
        File=FString(UTF8_TO_TCHAR(Record.History.c_str()));
        Recovered=Record.Index;
        Tower->Towels=Record.Story;
    }else if(!File.RemoveFromStart(Prefix)||!GannetService::Restore(File,File.Len(),Recovered)){
        bProtect=true;
        Message=TEXT("Unknown save. Progress will remain in memory until you start over.");
        Hold=8;
        return;
    }
    Tower->Sample=LoadSample;
    bProtect=bOpen=bConfirm=false;
    Index=Recovered;
    History=File;
    RestoreFooting();
    if(Record.Story.Started()){
        Tower->Afloat=Tower->FerryBuilt&&Record.Afloat;
        if(Tower->Afloat)Tower->Water=Record.Crossing;
        else Tower->Water.reset();
        Tower->Indoors=Tower->WardBuilt&&Record.Indoors;
        if(Tower->Indoors)Tower->Ward=Record.Ward;
        Tower->SyncAccess86();
        Tower->Lift=Record.Lift;
        Hire=Record.Car;bDriving=Record.Driving;Variant=Record.Trim;
        bMorning=Record.Morning;bFront=Record.Front;Heading=float(Record.Heading);
        Tower->OnRoute=Tower->BusBuilt&&Record.OnRoute;
        if(Tower->OnRoute)Tower->Bus=Record.Bus;
        Tower->Bus.wet=!bMorning;
        Tower->Bus.tick(0.);
        Feet=FVector(Record.Feet.X,Record.Feet.Y,Lift72::Height(Tower->Lift));
        SelectCar();MoveTowers();RefreshRelays();
    }
    Message=LoadSample?TEXT("Resumed your sample."):
        Path==LastCasePath()?TEXT("Recovered the previous decision from backup."):TEXT("Resumed your last decision");
    if(Tower->Towels.Rill.Ready()&&!Tower->Towels.Rill.Done()&&Tower->OnRoute)
        Message+=TEXT("    /    G   Follow the Rill lead");
    Hold=4;
}

bool AGannetVisitor::WriteCase()
{
    if(bProtect){
        Message=TEXT("Existing save protected. Progress is in memory.");Hold=5;return false;
    }
    Wake74::Record R;
    R.History=TCHAR_TO_UTF8(*History);R.Index=Index;R.Story=Tower->Towels;
    R.Car=Hire;R.Driving=bDriving;R.Trim=Variant;R.Front=bFront;R.Morning=bMorning;
    R.Lift=Tower->Lift;R.Feet={Feet.X,Feet.Y};R.Heading=Heading;
    R.Afloat=Tower->Afloat;R.Crossing=Tower->Water;
    Tower->SyncAccess86();
    R.Indoors=Tower->Indoors;R.Ward=Tower->Ward;
    Tower->Bus.wet=!bMorning;
    R.OnRoute=Tower->OnRoute;R.Bus=Tower->Bus;
    const auto Raw=Wake74::Write(R);
    if(Raw.empty()){
        Message=TEXT("Checkpoint unavailable. Previous save retained. Try F5 at a landing.");Hold=4;
        return false;
    }
    const FString Contents(UTF8_TO_TCHAR(Raw.c_str()));
    FCaseFiles Files;
    const FString Current=CasePath(Tower->Sample);
    const FString Pending=Current+TEXT(".")+FGuid::NewGuid().ToString(EGuidFormats::Digits)+TEXT(".stage");
    if(!CaseJournal73::Commit(Files,Current,LastCasePath(Tower->Sample),Pending,Contents)){
        Message=TEXT("Could not write to Saved. Progress is in memory.");
        Hold=6;
        return false;
    }
    Tower->NextSave=Elapsed+3.0;
    return true;
}

void AGannetVisitor::Speak(bool Replay)
{
    Tape->Stop();
    const auto& L=GannetService::Lines[Index];
    if(!bOpen)return;
    if(L.Voice<0){
        if(Replay){Tower->TapeTime.Playing=true;Tower->TapeTime.Seek(0);}
        else Tower->TapeTime.Start(L.Voice);
        Monitor();return;
    }
    if(L.Voice>0){
        auto* Clip=Voices.IsValidIndex(L.Voice-1)?Voices[L.Voice-1].Get():nullptr;
        if(Clip){Tape->SetSound(Clip);Tape->Play();}
        else{Message=TEXT("Voice missing. The complete transcript is on screen.");Hold=3;}
        return;
    }
    if(!L.bPearl||L.Y!=-464)return;
    const FString Who(L.Speaker);
    USoundWave* Take=Who==TEXT("Perry / On board")?Coach.Get():
        Who==TEXT("Pupil channel")?Pupil.Get():nullptr;
    if(Take){
        Tape->SetSound(Take);
        Tape->Play();
    }else if(Replay){
        Message=TEXT("No recording on this line.");
        Hold=2;
    }
}

void AGannetVisitor::ChangeLight()
{
    Window->SetLightColor(bMorning?FLinearColor(1,.66f,.35f):FLinearColor(.24f,.62f,1));
    Window->SetIntensity(bMorning?8100.f:3900.f);
}

void AGannetVisitor::Aim()
{
    FVector At=Feet+FVector(0,0,161+(Tower->Lift.Level||Tower->Lift.Riding?0.:GannetService::Floor(Feet.Y))+FMath::Sin(Bob)*1.26);
    FRotator Look(Pitch,Heading,0);
    const auto& Line=GannetService::Lines[Index];
    const FVector Centre(Hire.X,Hire.Y,-14);
    const FRotator Orientation(0,Hire.Yaw,0);
    if(bDriving){
        const bool Front=bFront||bOpen;
        At=Centre+Orientation.RotateVector(Front?FVector(582,-274,160):FVector(-721,75,279));
        At.X=FMath::Clamp(At.X,-10350.,10350.);
        At.Y=FMath::Clamp(At.Y,-2330.,-100.);
        const FVector AimPoint=Centre+Orientation.RotateVector(Front?FVector(0,-75,80):FVector(220,0,61));
        if(FVector::Dist2D(At,Centre)<356)At.Z+=490;
        Eye->SetFieldOfView(bOpen?54.f:73.f);
        Eye->SetWorldLocationAndRotation(At,(AimPoint-At).Rotation());
        return;
    }
    if(Tower->OnRoute){
        const auto& Transit87=Tower->Bus;
        if(bOpen&&Tower->Reading98>=0){
            FVector Target;
            float Fov=76.f;
            if(Tower->Reading98==6&&Tower->NoticePage98>=0){
                Target=Print98::Origin()+FVector(Print98::Xs[6]+(Tower->NoticePage98?94.:-94.)+(bHide?0.:24.),-139.,75.);
                At=Target+FVector(0.,98.,3.);
                Fov=bHide?54.f:68.f;
            }else if(Tower->Reading98==7&&Tower->Towels.Rill.Done()&&
                    (Tower->Towels.Rill.Margin.size()==15||Tower->Towels.Rill.Margin.size()>=17)){
                Target=Print98::Origin()+FVector(Print98::Xs[7]-(bHide?101.:36.),-1080.,Print98::Rise+143.);
                At=Target+FVector(0.,236.,12.);
                Fov=bHide?62.f:82.f;
            }else Print98::Frame(Tower->Reading98,bHide,At,Target,Fov);
            Eye->SetFieldOfView(Fov);
            Eye->SetWorldLocationAndRotation(At,(Target-At).Rotation());
        }else if(bOpen&&Tower->Reading97>=0){
            FVector Target;
            float Fov=76.f;
            if(Tower->Reading97==2&&Tower->Register98>=0){
                Target=Waterline97::Origin()+FVector(Waterline97::Positions[2]+(Tower->Register98?25.:-25.)+(bHide?0.:48.),-151.,150.);
                At=Target+FVector(0.,205.,9.);
                Fov=bHide?62.f:85.f;
            }else if(Tower->Reading97==3&&Tower->WageSlip98){
                Target=Waterline97::Origin()+FVector(Waterline97::Boat(Transit87.launch)-453.-(bHide?0.:23.),576.,149.);
                At=Target+FVector(0.,-87.,3.);
                Fov=bHide?58.f:69.f;
            }else Waterline97::Frame(Tower->Reading97,bHide,Transit87.launch,At,Target,Fov);
            Eye->SetFieldOfView(Fov);
            Eye->SetWorldLocationAndRotation(At,(Target-At).Rotation());
        }else if(bOpen&&Tower->Reading96>=0){
            FVector Target;
            float Fov=76.f;
            Stairs96::Frame(Tower->Reading96,bHide,At,Target,Fov);
            Eye->SetFieldOfView(Fov);
            Eye->SetWorldLocationAndRotation(At,(Target-At).Rotation());
        }else if(bOpen&&Tower->Reading95>=0){
            FVector Target;
            float Fov=76.f;
            Lane95::Frame(Tower->Reading95,bHide,At,Target,Fov);
            Eye->SetFieldOfView(Fov);
            Eye->SetWorldLocationAndRotation(At,(Target-At).Rotation());
        }else if(bOpen&&Tower->Reading94>=0){
            FVector Target;
            float Fov=76.f;
            Causeway94::Frame(Tower->Reading94,bHide,Transit87.reed,At,Target,Fov);
            Eye->SetFieldOfView(Fov);
            Eye->SetWorldLocationAndRotation(At,(Target-At).Rotation());
        }else if(bOpen&&Tower->Reading93>=0){
            FVector Target;
            float Fov=76.f;
            Glassworks93::Frame(Tower->Reading93,bHide,At,Target,Fov);
            Eye->SetFieldOfView(Fov);
            Eye->SetWorldLocationAndRotation(At,(Target-At).Rotation());
        }else if(bOpen&&Tower->Reading92>=0){
            FVector Target;
            float Fov=76.f;
            Airwaves92::Frame(Tower->Reading92,bHide,Transit87.ferry,At,Target,Fov);
            Eye->SetFieldOfView(Fov);
            Eye->SetWorldLocationAndRotation(At,(Target-At).Rotation());
        }else if(bOpen&&Tower->Reading91>=0){
            FVector Target;
            float Fov=76.f;
            Undercroft91::Frame(Tower->Reading91,bHide,At,Target,Fov);
            Eye->SetFieldOfView(Fov);
            Eye->SetWorldLocationAndRotation(At,(Target-At).Rotation());
        }else if(bOpen&&Tower->Reading90>=0){
            FVector Target;
            float Fov=76.f;
            Tram90::Frame(Tower->Reading90,Transit87.rail,bHide,At,Target,Fov);
            Eye->SetFieldOfView(Fov);
            Eye->SetWorldLocationAndRotation(At,(Target-At).Rotation());
        }else if(bOpen&&Tower->Reading89>=0){
            FVector Target;
            float Fov=76.f;
            Baths89::Frame(Tower->Reading89,bHide,At,Target,Fov);
            Eye->SetFieldOfView(Fov);
            Eye->SetWorldLocationAndRotation(At,(Target-At).Rotation());
        }else if(bOpen&&Tower->Reading88>=0){
            FVector Target;
            float Fov=76.f;
            Mailroom88::Frame(Tower->Reading88,bHide,At,Target,Fov);
            Eye->SetFieldOfView(Fov);
            Eye->SetWorldLocationAndRotation(At,(Target-At).Rotation());
        }else if(bOpen&&Tower->Reading87>=0){
            FVector Target;
            float Fov=76.f;
            LastBus87::Frame(Tower->Reading87,Transit87.progress,bHide,At,Target,Fov);
            Eye->SetFieldOfView(Fov);
            Eye->SetWorldLocationAndRotation(At,(Target-At).Rotation());
        }else if(Tower->Chase87&&Transit87.onboard()){
            FVector Target;
            if(Transit87.launchAboard()){
                At=FVector(Joint87+100.*Transit87.launch-1100.,Window87::Berth.Y+1536.,590.);
                Target=FVector(Joint87+100.*Transit87.launch+80.,Window87::Berth.Y+421.,145.5);
            }else if(Transit87.reedAboard()){
                At=FVector(Joint87+100.*Transit87.reed-1100.,Window87::Berth.Y+1536.,590.);
                Target=FVector(Joint87+100.*Transit87.reed+80.,Window87::Berth.Y+421.,145.5);
            }else if(Transit87.onFerry()){
                At=FVector(Joint87+100.*Transit87.ferry-1083.,Window87::Berth.Y+1523.,562.);
                Target=FVector(Joint87+100.*Transit87.ferry+65.,Window87::Berth.Y+406.,140.5);
            }else if(Transit87.onTram())Tram90::Exterior(Transit87.rail,At,Target);
            else LastBus87::Exterior(Transit87.progress,At,Target);
            Eye->SetFieldOfView(67.f);
            Eye->SetWorldLocationAndRotation(At,(Target-At).Rotation());
        }else{
            At=FVector(Joint87+100.*Transit87.x+Tower->Ramp87,
                       Window87::Berth.Y+100.*Transit87.z+Tower->Slip87,161.+100.*Transit87.y+std::sin(Bob)*1.26);
            Eye->SetFieldOfView(78.f);
            Eye->SetWorldLocationAndRotation(At,Look);
        }
        return;
    }
    if(Tower->Indoors){
        if(bOpen&&Tower->Reading86>=0){
            FVector Target;
            float Fov=76.f;
            Infirmary86::Frame(Tower->Reading86,bHide,At,Target,Fov);
            Eye->SetFieldOfView(Fov);
            Eye->SetWorldLocationAndRotation(At,(Target-At).Rotation());
        }else{
            const auto& Ward=Tower->Ward;
            At=FVector(Relief86::Berth.X+100.*Ward.x+Tower->Lateral86,
                       1181.+100.*Ward.z+Tower->Ramp85,161.+100.*Ward.y+std::sin(Bob)*1.26);
            Eye->SetFieldOfView(78.f);
            Eye->SetWorldLocationAndRotation(At,Look);
        }
        return;
    }
    if(bOpen&&Tower->Reading85>=0&&Tower->Reading85<5){
        FVector Target;
        float Fov=76.f;
        Ferry85::Frame(Tower->Reading85,Tower->Water.progress,bHide,At,Target,Fov);
        Eye->SetFieldOfView(Fov);
        Eye->SetWorldLocationAndRotation(At,(Target-At).Rotation());
        return;
    }
    if((bOpen&&Tower->Reading85==5)||(Tower->Afloat&&Tower->Chase85&&Tower->Water.onboard())){
        const double Along=1581.+2200.*Tower->Water.progress;
        // Look across the channel from open water, clear of the gantry.
        At=FVector(13335.+44.*std::sin(.29*Elapsed),Along+191.*std::sin(.25*Elapsed),473.+32.*std::sin(.24*Elapsed));
        const FVector Target(12390.,Along+(bOpen&&!bHide?388.:0.),127.);
        Eye->SetFieldOfView(bOpen?81.f:67.f);
        Eye->SetWorldLocationAndRotation(At,(Target-At).Rotation());
        return;
    }
    if(Tower->Afloat){
        At=FVector(12390.+100.*Tower->Water.x,1181.+100.*Tower->Water.z+Tower->Ramp85,161.+std::sin(Bob)*1.26);
        Eye->SetFieldOfView(79.f);
        Eye->SetWorldLocationAndRotation(At,Look);
        return;
    }
    At.X+=Tower->Ramp87;
    At.Y+=Tower->Slip87;
    At.Y+=Tower->Ramp85;
    if(bOpen&&Tower->Reading84>=0){
        FVector Target;
        float Fov=72.f;
        if(Tower->Reading84==4){
            const FVector Offset=bHide?FVector::ZeroVector:FVector(-74.,0.,0.);
            At=Home83::Door()+FVector(-123.,714.,146.)+Offset;
            Target=Home83::Door()+FVector(-44.,918.,114.)+Offset;
            Fov=bHide?66.f:85.f;
        }else Spool84::Frame(Tower->Reading84,bHide,At,Target,Fov);
        Eye->SetFieldOfView(Fov);
        Eye->SetWorldLocationAndRotation(At,(Target-At).Rotation());
        return;
    }
    if(bOpen&&Tower->Reading83>=0){
        FVector Target;
        float Fov=72.f;
        Home83::Frame(Tower->Reading83,bHide,At,Target,Fov);
        Eye->SetFieldOfView(Fov);
        Eye->SetWorldLocationAndRotation(At,(Target-At).Rotation());
        return;
    }
    if(bOpen&&Tower->Reading82>=0){
        FVector Target;
        float Fov=78.f;
        const auto& Letter=Tower->Towels.Forward;
        if(Tower->Reading82==2&&Letter.ActiveAt(2)&&Letter.Log.size()==5&&Tower->Marnie82){
            // Return from the turntable to the pilot for her answer.
            At=FVector(-3343,354,1975);
            Target=FVector(bHide?-3330.:-3363.,510,1968);
            Fov=bHide?37.f:51.f;
        }else Sorter82::Frame(Tower->Reading82,bHide,At,Target,Fov);
        Eye->SetFieldOfView(Fov);
        Eye->SetWorldLocationAndRotation(At,(Target-At).Rotation());
        return;
    }
    if(bOpen&&Tower->Reading81>=0){
        const int Site=Tower->Reading81;
        if(Site==1&&Tower->Towels.Sounding.AnnaAway()){
            // Keep Grace in frame beside the space Anna has left.
            At=FVector(7190,227,165);
            Look=(FVector(bHide?7202.:7088.,496,113)-At).Rotation();
            Eye->SetFieldOfView(78.f);
        }else if(Site<2){
            // Same eyelines, distance and lens as the original East Steps interviews.
            const bool Daughter=Site==1;
            const double X=Sounding81::Stop(Site).Feet.X;
            const double Y=Daughter?502.:513., EyeLevel=Daughter?158.5:149.7;
            At=FVector(X+(Daughter?-28:22),Y-147,EyeLevel+2);
            Look=(FVector(X-(bHide?0.:35.),Y,EyeLevel-10)-At).Rotation();
            Eye->SetFieldOfView(52.f);
        }else{
            const auto& Story=Tower->Towels.Sounding;
            const bool Wide=Story.Done()||!Story.Current().Dial;
            const double WaterY=Tower->Harbour.WaterlineY();
            const double EyeY=FMath::Max(416.,WaterY-1210.);
            const FVector Shift(bHide?0.:Wide?-(WaterY-EyeY)*.54:-74.,0,0);
            const double ReceiverX=Sounding81::Stop(2).Feet.X;
            At=Shift+(Wide?FVector(14715,EyeY,440):FVector(ReceiverX-11.,1040,166));
            const FVector Target=Shift+(Wide?FVector(14800,WaterY,30):FVector(ReceiverX,1188,133));
            Look=(Target-At).Rotation();
            Eye->SetFieldOfView(Wide?(bHide?66.f:96.f):(bHide?58.f:89.f));
        }
        Eye->SetWorldLocationAndRotation(At,Look);
        return;
    }
    if(bOpen&&Tower->Reading80>=0){
        // Leave both the paper inset below and the dialogue on the right
        // clear of the station. All older records retain their own shots.
        static constexpr Sunday73::View FittingShots[]={
            {-3370,407,1598,-3277,152,1423,82},
            {-3254,-2831,1042,-3360,-2657,990,69},
            {-3326,-2791,1965,-3371,-2575,1863,69}
        };
        const auto& View=FittingShots[Tower->Reading80];
        At=FVector(View.X,View.Y,View.Z);
        Eye->SetFieldOfView(float(View.Fov));
        Eye->SetWorldLocationAndRotation(At,(FVector(View.A,View.B,View.C)-At).Rotation());
        return;
    }
    if(bOpen&&Tower->Reading79>=0){
        const bool Chute=Tower->Reading79==1,Room=Tower->Salt.Ready();
        const double X=Chute?-6500.:-7300.;
        const FVector Target(X,Room?-3052.:-2461.,Chute?152.:135.7);
        const FVector Shift(bHide?0.:(Room?88.:85.),0.,0.);
        At=FVector(X,Room?-2866.:-2292.,169)+Shift;
        Eye->SetFieldOfView(bHide?75.f:94.f);
        Eye->SetWorldLocationAndRotation(At,(Target+Shift-At).Rotation());
        return;
    }
    if(bOpen&&Tower->Reading78>=0){
        const auto& Tin=Tower->Tins[Tower->Reading78];
        const bool Shut=Tin.State==1||Tin.State==3;
        const FVector Target=Tin.Base+(Shut?FVector(2,0,6):FVector(2,-2,14));
        const FVector Shift(bHide?0.:29.,0.,0.);
        At=Target+Shift+(bHide?FVector(0,46,38):FVector(0,58,44));
        Eye->SetFieldOfView(bHide?(Shut?56.f:72.f):82.f);
        Eye->SetWorldLocationAndRotation(At,(Target+Shift-At).Rotation());
        return;
    }
    if(bOpen&&!bHide&&Tower->Reading77==0&&Tower->Gabriel.Ready()&&Tower->Towels.Echo.ActiveAt(0)){
        // Face on the left, with space for the transcript and the three-quarter eyeline.
        At=Gabriel78::Origin()+FVector(-35.+2.8*std::sin(Elapsed*.48),-126.,78.7);
        const FVector Target=Gabriel78::Origin()+FVector(-34.,-5.,55.9);
        Eye->SetFieldOfView(69.f);
        Eye->SetWorldLocationAndRotation(At,(Target-At).Rotation());
        return;
    }
    if(bOpen&&Tower->Reading77>=0&&(bHide||Tower->Reading77==0)){
        const bool Bench=Tower->Reading77==0;
        const auto Card=Tower->Slips[Bench?0:1].Centre;
        const bool Wall=!Bench&&!Tower->Cinema.Ready();
        const FVector Shift(bHide?0.:-35.,0.,0.);
        At=Card+Shift+(Wall?FVector(0,47,2):FVector(0,Bench?-25.:25.,bHide?39.:59.));
        Eye->SetFieldOfView(bHide?49.f:91.f);
        Eye->SetWorldLocationAndRotation(At,(Card+Shift-At).Rotation());
        return;
    }
    const int HouseView=Tower->Reading77==1?0:Tower->Reading76;
    if(bOpen&&HouseView>=0&&HouseView<3){
        if(Tower->Cinema.Ready()){
            // Keep the face or screen on the left of the dialogue panel.
            // A clean view recentres the same subject without changing feet.
            const int Mark=HouseView;
            const FVector Eyes[]={{-9685.,-2942.,163.5},{-10070.,-2767.,176.5},{-9294.,-2724.,182.2}};
            const FVector Targets[]={{-9700.,-3069.,155.},{-10100.,-2944.,138.5},{-9300.,-2964.,183.}};
            const double Shifts[]={54.,141.,157.};
            const float Panels[]={78.f,111.f,104.f},ClearViews[]={55.f,76.f,69.f};
            const FVector Shift(bHide?0.:Shifts[Mark],0.,0.);
            At=Eyes[Mark]+Shift;
            Eye->SetFieldOfView(bHide?ClearViews[Mark]:Panels[Mark]);
            Eye->SetWorldLocationAndRotation(At,(Targets[Mark]+Shift-At).Rotation());
            return;
        }
        const auto Visit=House76::Stop(HouseView);
        // Offset the street equipment into the left half of the view.
        // H hides the panel and centres the print for a closer inspection.
        At=FVector(Visit.Feet.X+(bHide?0.:128.),bHide?-2175.:-2130.,Stage76::FaceZ);
        Eye->SetFieldOfView(bHide?65.f:86.f);
        Eye->SetWorldLocationAndRotation(At,FRotator(0,-90,0));
        return;
    }
    if(bOpen&&(Tower->Reading75>=0||Tower->Reading76==3)){
        const int Site=Tower->Reading76==3?0:Tower->Reading75;
        const double X=Register75::Places[Site].Feet.X;
        At=Site==0?FVector(X-19,439,155):FVector(X+(Site==1?-32:24),302,182);
        const FVector Target=Site==0?FVector(X+44,573,147):FVector(X+55,452,137);
        Eye->SetFieldOfView(Site==0?64.f:84.f);
        Eye->SetWorldLocationAndRotation(At,(Target-At).Rotation());
        return;
    }
    if(bOpen&&Tower->Towels.Active()){
        const auto Site=Tower->Towels.Current().At;
        const auto& View=Site==Pier74::Site::Pier?Counter74::View:
            Sunday73::Shots[Site==Pier74::Site::Phone?1:Site==Pier74::Site::Nell&&Tower->HasNell?3:0];
        At=FVector(View.X,View.Y,View.Z);
        Eye->SetFieldOfView(float(View.Fov));
        Eye->SetWorldLocationAndRotation(At,(FVector(View.A,View.B,View.C)-At).Rotation());
        return;
    }
    if(bOpen&&(Tower->Review.Reading>=0||(Line.Count&&Line.Trip>=36&&Line.Trip<=38))){
        const int Room=Tower->Review.Reading>=0?Tower->Review.Reading:Line.Trip-36;
        const bool Speaker=Line.Count&&FString(Line.Speaker).StartsWith(TEXT("Nell"));
        const auto& View=Sunday73::Shots[Sunday73::Shot(Room,Speaker,Tower->HasNell)];
        At=FVector(View.X,View.Y,View.Z);
        Eye->SetFieldOfView(float(View.Fov));
        Eye->SetWorldLocationAndRotation(At,(FVector(View.A,View.B,View.C)-At).Rotation());
        return;
    }
    if(bOpen && Line.Count){
        // The local version receives off-site interviews over the shop line.
        if(Line.Trip>=30){
            const double Base=Lift72::Floors[GannetService::Deck(Line.Trip)];
            const int Sign=Line.Y<-1250?-1:1;
            At=FVector(Line.X,Line.Y,Base+155);
            FVector Subject(Line.X-33*Sign,Line.Y-143*Sign,Base+98);
            if(Line.Trip==30){
                At=FVector(-3343,354,Base+155);
                Subject=FVector(-3363,510,Base+148);
            }else if(Line.Trip==31){
                At=FVector(-3000,-1105,Base+153);
                Subject=FVector(-2881,-1087,Base+137);
            }
            Eye->SetFieldOfView(Line.Trip==30?51.f:65.f);
            Eye->SetWorldLocationAndRotation(At,(Subject-At).Rotation());
            return;
        }else if(Line.Trip>=20){
            if(Line.Trip==22){
                At=FVector(6932,359,148);
                Look=(FVector(6906,440,111)-At).Rotation();
            }else if(Line.Trip==23){
                At=FVector(6632,437,143);
                Look=(FVector(6555,430,131)-At).Rotation();
            }else{
                const bool Daughter=Line.Trip==21;
                const double Y=Daughter?502.:513., EyeLevel=Daughter?158.5:149.7;
                At=FVector(Line.X+(Daughter?-28:22),Y-147,EyeLevel+2);
                Look=(FVector(Line.X-35,Y,EyeLevel-10)-At).Rotation();
            }
            Eye->SetFieldOfView(Line.Trip==23?67:52);
            Eye->SetWorldLocationAndRotation(At,Look);
            return;
        }else if(Line.Y==-2780 || Line.Y==-2790){
            At=Line.Y==-2780?FVector(-221,-2750,177):FVector(-207,-2843,178);
            Look=(FVector(-192,-2990,183)-At).Rotation();
        }else if(Line.Y==-2800){
            At=FVector(215,-2751,150);
            Look=(FVector(288,-2925,140)-At).Rotation();
        }else if(Line.Y==-464){
            At=Centre+Orientation.RotateVector(FVector(242,373,173));
            Look=(Centre+Orientation.RotateVector(FVector(-90,0,81))-At).Rotation();
        }else if(Line.Trip==11||Line.Trip==12){
            const double Side=Line.Trip==11?1.:-1.;
            At=FVector(Line.X-48*Side,Line.Y-76*Side,152);
            Look=(FVector(Line.X-38*Side,Line.Y+73*Side,135)-At).Rotation();
        }else if(Line.X==245){
            At=FVector(259,249,156);
            Look=(FVector(209,430,142)-At).Rotation();
        }else if(Line.X==-260||Line.X==-188){
            At=FVector(-254,319,151);
            Look=(FVector(-303,491,144)-At).Rotation();
        }else if(Line.Y==352){
            At=FVector(-1,307,156);
            Look=(FVector(-32,526,107)-At).Rotation();
        }
    }
    Eye->SetFieldOfView(bOpen&&Line.Count&&(Line.Y>100 || Line.Y<-2500) ? 57.f:78.f);
    Eye->SetWorldLocationAndRotation(At,Look);
}

void AGannetVisitor::FramePass(double T)
{
    const auto View=GannetTrack::At(T);
    const FVector From(View.X,View.Y,View.Z);
    const FVector Target(View.AimX,View.AimY,View.AimZ);
    Eye->SetFieldOfView(float(View.Fov));
    Eye->SetWorldLocationAndRotation(From,(Target-From).Rotation());
    Fire->SetIntensity(float(1300+127*FMath::Sin(17.*T)+77*FMath::Sin(27.*T)));
}

void AGannetVisitor::Measure(bool Pressed)
{
    if(Trial<0){
        Captures.Init(FString(TEXT("FrameTime,Station,Elapsed\n")),3);
        for(auto& Table:Captures)Table.Reserve(400000);
        Trial=0;
        FramePass(0);
        PassStart=SampleTime=FPlatformTime::Seconds();
        return;
    }
    const double Now=FPlatformTime::Seconds();
    if(Pressed){
        Message=TEXT("Cancelled. No measurements saved.");
    }else{
        if(Now<=SampleTime)return;
        const double T=Now-PassStart;
        const auto Prev=GannetTrack::At(SampleTime-PassStart);
        Captures[Trial]+=FString::Printf(TEXT("%.6f,%s,%.6f\n"),(Now-SampleTime)*1000.,Prev.Station,T);
        SampleTime=Now;
        if(T<GannetTrack::Duration){
            FramePass(T);
            return;
        }
        if(++Trial<3){
            FramePass(0);
            PassStart=SampleTime=FPlatformTime::Seconds();
            return;
        }
        const FString Folder=FPaths::Combine(FPaths::ProjectSavedDir(),TEXT("GannetPass"),
            FGuid::NewGuid().ToString(EGuidFormats::Digits));
        const TCHAR* Files[]={TEXT("first.csv"),TEXT("repeat1.csv"),TEXT("repeat2.csv")};
        bool Ok=IFileManager::Get().MakeDirectory(*Folder,true);
        for(int32 I=0;Ok&&I<3;++I){
            Ok=FFileHelper::SaveStringToFile(Captures[I],*FPaths::Combine(Folder,Files[I]),
                FFileHelper::EEncodingOptions::ForceUTF8WithoutBOM);
        }
        Message=Ok?TEXT("Three passes saved in Saved/GannetPass. Run report67.py."):
            TEXT("Capture incomplete. Check write access to Saved/GannetPass.");
    }
    Captures.Reset();
    Trial=-1;
    bHide=false;
    Hold=9;
    Aim();
}

void AGannetVisitor::Tick(float DeltaSeconds)
{
    Super::Tick(DeltaSeconds);
    APlayerController* PC=Cast<APlayerController>(GetController());
    if(!PC||!bReady)return;
    // Pause before timers, vehicle arrival autosaves and global shortcuts.
    // The opening and closing frames are both consumed by the photo view.
    if(bOpen&&!bConfirm&&Tower->OnRoute&&Tower->Reading98==2){
        if(Tower->InspectPrint98(PC,!bHide&&!Tower->FilmNotes))return;
    }else Tower->Photo98=-1;
    const float Dt=FMath::Clamp(DeltaSeconds,0.f,.08f);
    Elapsed+=Dt;
    auto& Lift=Tower->Lift;
    auto& Route=Tower->Guide;
    auto& Clock=Tower->TapeTime;
    auto& Errand=Tower->Towels;
    auto& Work=Errand.Register;
    auto& Film=Errand.Film;
    auto& Echo=Errand.Echo;
    auto& Chime=Errand.Chime;
    auto& Undertow=Errand.Undertow;
    auto& Needle=Errand.Needle;
    auto& Roll=Errand.Manifest;
    auto& Relief=Errand.Relief;
    auto& Fare87=Errand.Window;
    auto& Letter88=Errand.Signature;
    auto& Claim89=Errand.Towel;
    auto& Cut90=Errand.Reel;
    auto& Beds93=Errand.Cot;
    auto& Island94=Errand.Reed;
    auto& Dawn95=Errand.Place;
    auto& Morning96=Errand.Meridian;
    auto& Proof98=Errand.Rill;
    auto& CallSheet97=Errand.Spindle;
    auto& Keys92=Errand.Spare;
    auto& Shoes91=Errand.Sole;
    auto& Transit87=Tower->Bus;
    Transit87.wet=!bMorning;
    Tower->Ramp87=FMath::FInterpConstantTo(Tower->Ramp87,0.,double(Dt),415.);
    Tower->Slip87=FMath::FInterpConstantTo(Tower->Slip87,0.,double(Dt),350.);
    auto& Ward=Tower->Ward;
    if(!Tower->Indoors||Ward.target!=6)Tower->Connect87=false;
    Tower->Lateral86=FMath::FInterpConstantTo(Tower->Lateral86,0.,double(Dt),350.);
    auto& Crossing=Tower->Water;
    Tower->Ramp85=FMath::FInterpConstantTo(Tower->Ramp85,0.,double(Dt),415.);
    auto& PassengerCase=Errand.Passenger;
    auto& Night=Errand.Visitor;
    auto& Forward=Errand.Forward;
    auto& Sounding=Errand.Sounding;
    if(!Route.Active)Tower->Detour84=Tower->Detour83=Tower->Detour82=Tower->Detour81=Tower->Detour79=-1;
    const auto WaterScene=[&](){
        const int Station=bOpen&&!bConfirm?Tower->Reading85:-1;
        const auto* State85=Roll.Ready()?&Roll.Current():nullptr;
        const int Which=Station==3?Tower->Track85:Roll.Slot();
        Tower->Ferry.Update(Elapsed,Tower->Afloat?12390.+100.*Crossing.x:bDriving?Hire.X:Feet.X,
            Tower->Afloat?1181.+100.*Crossing.z:bDriving?Hire.Y:Feet.Y,Crossing.progress,
            Crossing.stern,Crossing.bow,Crossing.speed,Station,Which,
            State85?State85->Decision:0,State85&&State85->Decision&&State85->Gloves,!bMorning);
    };
    const auto WardScene=[&](){
        Tower->SyncAccess86();
        if(!Tower->WardBuilt)return;
        const int Room86=bOpen&&!bConfirm?Tower->Reading86:-1;
        const bool Visible=Tower->Indoors||(bDriving?Hire.X:Feet.X)>3500.;
        Tower->Hospital.Update(Elapsed,Visible,Ward.height,int(std::round(Ward.height/4.4)),Ward.door,
            Ward.access,Room86,Room86==3?Tower->Channel86:Relief.Slot(),
            Relief.Ready()?Relief.Current().Decision:0,!bMorning,!Fare87.Ready());
    };
    const auto BusScene=[&](){
        if(!Tower->BusBuilt)return;
        const bool Visible87=Tower->OnRoute||Tower->Indoors||Tower->Afloat||(bDriving?Hire.X:Feet.X)>3500.;
        const int Room87=bOpen&&!bConfirm?Tower->Reading87:-1;
        const bool PostDuty88=Letter88.Ready()&&(!Letter88.Log.empty()||(Tower->OnRoute&&Transit87.x>=81.));
        Tower->Lantern.Update(Elapsed,Visible87,Transit87.progress,Transit87.door,Transit87.speed,
            !bMorning,Room87,Room87==2?Tower->Cord87:Fare87.Slot(),
            Fare87.Ready()?Fare87.Current().Decision:0,Fare87.Ready()&&!PostDuty88);
        if(Tower->PostBuilt88){
            const int Room88=bOpen&&!bConfirm?Tower->Reading88:-1;
            Tower->Post88.Update(Elapsed,Visible87,!bMorning,Room88,
                Room88==3?Tower->Imprint88:Letter88.Slot(),Letter88.Ready()?Letter88.Current().Decision:0,PostDuty88);
        }
        if(Tower->RillBuilt){
            if(Tower->OnRoute&&Transit87.x>1037.){
                const int Reading=bOpen&&!bConfirm?Tower->Reading98:-1;
                const auto* P98=Proof98.Ready()?&Proof98.Current():nullptr;
                // Restore visible marks on approach, even before opening a machine.
                int Site98=Reading;
                if(Reading<0&&P98&&Transit87.z< -2.1&&Transit87.x>=1156.){
                    if(!Transit87.rillLevel&&P98->Slot>=0)Site98=2;
                    else if(Transit87.rillLevel&&Transit87.x<1205.&&P98->Cycle>=0)Site98=5;
                    else if(Transit87.rillLevel&&P98->Target>=0&&!Proof98.ActiveAt(7))Site98=7;
                }
                int Dial98=1;
                if(Reading>=0&&Proof98.ActiveAt(Reading)&&Proof98.At(Reading)->Dial)Dial98=Tower->Angle98;
                else if(P98&&Site98==2&&P98->Slot>=0)Dial98=P98->Slot;
                else if(P98&&Site98==5&&P98->Cycle>=0)Dial98=P98->Cycle;
                else if(P98&&Site98==7&&P98->Target>=0&&!Proof98.ActiveAt(7))Dial98=P98->Target;
                Tower->RillScene.Update(Elapsed,Site98,Dial98,!bMorning,Transit87.rillLevel,
                    Transit87.rillHeight,Transit87.rillGate,P98?P98->Decision:0,P98?P98->Side:0,
                    CallSheet97.Ready()?CallSheet97.Current().Decision:0,
                    Proof98.Done()&&Proof98.Margin.size()>=6?(Proof98.Margin[5]=='S'?2:1):0,
                    Proof98.Done()&&Proof98.Margin.size()>=14?(Proof98.Margin[13]=='T'?3:Proof98.Margin[11]=='E'?1:2):0,
                    Proof98.Done()&&Proof98.Margin.size()>=14?(Proof98.Margin[12]=='M'?1:2):0,
                    Proof98.Done()&&Proof98.Margin.size()>=15?(Proof98.Margin[14]=='B'?1:2):0,
                    Proof98.Done()&&Proof98.Margin.size()>=14?FMath::Min(4,int(Proof98.Margin.size())-13):0,
                    Proof98.Margin.size()>=16&&Proof98.Margin[15]=='R',
                    Proof98.Margin.size()>=17&&Proof98.Margin[16]=='C',Transit87.escortPose98(),
                    Proof98.Margin.size()>=24?(Proof98.Margin[23]=='B'?1:2):0);
            }else Tower->RillScene.Hide();
        }
        if(Tower->SoundBuilt){
            if(Tower->OnRoute&&Transit87.x>862.){
                const int Site97=bOpen&&!bConfirm?Tower->Reading97:-1;
                const auto* P97=CallSheet97.Ready()?&CallSheet97.Current():nullptr;
                int Dial97=CallSheet97.Slot();
                const int RegisterSide=Site97==2&&Proof98.Done()&&Proof98.Margin.size()>=19?
                    (Tower->Register98>=0?Tower->Register98:Proof98.Margin.size()>=20?(Proof98.Margin[19]=='D'?1:0):-1):-1;
                if(RegisterSide>=0)Dial97=2*RegisterSide;
                else if(CallSheet97.ActiveAt(Site97))Dial97=Tower->Angle97;
                else if(P97&&Site97==4&&P97->Cycle>=0)Dial97=P97->Cycle;
                else if(P97&&Site97==6&&P97->Target>=0)Dial97=P97->Target;
                Tower->SoundScene.Update(Elapsed,Site97,Dial97,!bMorning,Transit87.launch,
                    Transit87.launchDoor,Transit87.launchSpeed,P97?P97->Decision:0,P97?P97->Side:0,
                    Morning96.Ready()?Morning96.Current().Decision:0,
                    Proof98.Done()&&Proof98.Margin.size()>=8?
                    (Proof98.Current().Promise==2?2:0)+(Proof98.Margin[7]=='A'?1:2):0,
                    Proof98.Done()&&Proof98.Margin.size()>=11?(Proof98.Margin[10]=='C'?1:2):0,RegisterSide);
            }else Tower->SoundScene.Hide();
        }
        if(Tower->CourtBuilt){
            if(Tower->OnRoute&&Transit87.x>782.&&Transit87.x<1066.){
                const int Site96=bOpen&&!bConfirm?Tower->Reading96:-1;
                const auto* P96=Morning96.Ready()?&Morning96.Current():nullptr;
                int Dial96=Morning96.Slot();
                if(Morning96.ActiveAt(Site96))Dial96=Tower->Angle96;
                else if(P96&&Site96==4&&P96->Cycle>=0)Dial96=P96->Cycle;
                else if(P96&&Site96==6&&P96->Target>=0)Dial96=P96->Target;
                Tower->CourtScene.Update(Elapsed,Site96,Dial96,!bMorning,Morning96.Closed(),
                    Transit87.towerLevel,Transit87.towerHeight,Transit87.towerGate,
                    P96?P96->Decision:0,P96?P96->Side:0,Dawn95.Ready()?Dawn95.Current().Decision:0);
            }else Tower->CourtScene.Hide();
        }
        if(Tower->LightBuilt){
            if(Tower->OnRoute&&Transit87.x>701.&&Transit87.x<962.){
                const int Site95=bOpen&&!bConfirm?Tower->Reading95:-1;
                const auto* P95=Dawn95.Ready()?&Dawn95.Current():nullptr;
                int Dial95=Dawn95.Slot();
                if(Dawn95.ActiveAt(Site95))Dial95=Tower->Angle95;
                else if(P95&&Site95==3&&P95->Cycle>=0)Dial95=P95->Cycle;
                else if(P95&&Site95==5&&P95->Decision)Dial95=Dawn95.Alignment();
                Tower->LightScene.Update(Elapsed,Site95,Dial95,Island94.Ready()?Island94.Current().Decision:0,
                    P95?P95->Decision:0,!bMorning,P95&&P95->Slot>=0,P95?P95->Side:0);
            }else Tower->LightScene.Hide();
        }
        if(Tower->ReedBuilt){
            const int Site94=bOpen&&!bConfirm?Tower->Reading94:-1;
            const auto* Data94=Island94.Ready()?&Island94.Current():nullptr;
            int Display94=Island94.Slot();
            if(Island94.ActiveAt(Site94))Display94=Tower->Angle94;
            else if(Data94&&Site94==4&&Data94->Cycle>=0)Display94=Data94->Cycle;
            else if(Data94&&Site94==7&&Data94->Cycle>=0&&Data94->Slot>=0)Display94=(Data94->Cycle+Data94->Slot+1)%3;
            Tower->ReedScene.Update(Elapsed,Tower->OnRoute&&Transit87.x>521.,!bMorning,Site94,Display94,
                Data94?Data94->Decision:0,Transit87.reed,Transit87.reedDoor,Transit87.reedSpeed);
        }
        if(Tower->MillBuilt93){
            const int Room93=bOpen&&!bConfirm?Tower->Reading93:-1;
            const auto* Copy93=Beds93.Ready()?&Beds93.Current():nullptr;
            const int Lens93=(Room93==5||Room93==2)?Tower->Angle93:Beds93.Slot();
            Tower->Mill93.Update(Elapsed,Tower->OnRoute&&Transit87.x>452.,!bMorning,Room93,
                Lens93,Copy93?Copy93->Decision:0,Transit87.worksHeight[0],Transit87.worksHeight[1],
                Transit87.worksGate[0],Transit87.worksGate[1],Transit87.worksLevel,
                Tower->Drum93,Copy93&&Copy93->Kept,Copy93&&Copy93->PrivateBed);
        }
        if(Tower->RadioBuilt92){
            const int Room92=bOpen&&!bConfirm?Tower->Reading92:-1;
            const auto* Copy92=Keys92.Ready()?&Keys92.Current():nullptr;
            Tower->Radio92.Update(Elapsed,Tower->OnRoute&&Transit87.x>330.,!bMorning,Room92,
                Room92==4?Tower->Band92:Keys92.Slot(),Copy92?Copy92->Decision:0,
                Transit87.ferry,Transit87.ferryDoor,Transit87.ferryMoving(),
                Copy92&&Copy92->Muted,Copy92&&Copy92->Kept);
        }
        if(Tower->MarketBuilt91){
            const int Room91=bOpen&&!bConfirm?Tower->Reading91:-1;
            const auto* Print91=Shoes91.Ready()?&Shoes91.Current():nullptr;
            Tower->Market91.Update(Elapsed,Visible87,!bMorning,Room91,
                Room91==4?Tower->Impression91:Shoes91.Slot(),Print91?Print91->Decision:0,
                Transit87.marketHeight,Transit87.marketGate,Transit87.marketLevel,
                Print91&&Print91->Dry,Print91&&Print91->Decision==2);
        }
        if(Tower->TramBuilt90){
            const int Room90=bOpen&&!bConfirm?Tower->Reading90:-1;
            const auto* Projection=Cut90.Ready()?&Cut90.Current():nullptr;
            Tower->Tram.Update(Elapsed,Visible87,!bMorning,Room90,
                Room90==4?Tower->Frame90:Cut90.Slot(),Projection?Projection->Decision:0,
                Transit87.rail,Transit87.tramDoor,Transit87.tramSpeed,
                Projection&&Projection->Boarded,Projection&&Projection->Lit&&Projection->Decision<=1);
        }
        if(Tower->BathsBuilt89){
            const int Room89=bOpen&&!bConfirm?Tower->Reading89:-1;
            Tower->Baths.Update(Elapsed,Visible87,!bMorning,Room89,
                Room89==3?Tower->Heat89:Claim89.Slot(),Claim89.Ready()?Claim89.Current().Decision:0,
                Transit87.height,Transit87.gate,Transit87.level,Claim89.Carried,Claim89.Heated);
        }
    };
    const auto UpdateStage=[&](){
        BusScene();
        WardScene();
        WaterScene();
        const auto X=bDriving?Hire.X:Feet.X,Y=bDriving?Hire.Y:Feet.Y;
        const int Room84=bOpen&&!bConfirm&&PassengerCase.Ready()?Tower->Reading84:-1;
        Tower->Tailor.Update(Elapsed,X,Y,Room84,Room84==3?Tower->Aperture84:PassengerCase.Slot(),
            PassengerCase.Ready()?PassengerCase.Current().Decision:0,
            PassengerCase.Ready()&&PassengerCase.Current().Mirror,PassengerCase.Ready()&&PassengerCase.Current().Thread,!bMorning);
        const int Room83=bOpen&&!bConfirm&&Night.Ready()?Tower->Reading83:-1;
        Tower->Home.Update(Elapsed,X,Y,Room83,Room83==1?Tower->Minute83:Night.Slot(),
            Night.Ready()?Night.Current().Decision:0,Night.Ready()&&Night.Current().Soil==1,!bMorning,
            PassengerCase.Done()?PassengerCase.Current().Watch:0);
        const bool Present=!Forward.Done()||Forward.Current().Decision==3;
        if(Tower->Marnie82&&Tower->Marnie82->IsVisible()!=Present)Tower->Marnie82->SetVisibility(Present);
        const int Desk=bOpen&&!bConfirm&&Forward.Ready()?Tower->Reading82:-1;
        const auto* Mail=Desk>=0?&Forward.Current():nullptr;
        Tower->Postal.Update(Elapsed,Desk,Tower->Slot82,Mail?Mail->Pocket:0,
            Mail?Mail->Decision:0,Mail&&Mail->Gate&&Forward.ActiveAt(Desk));
        const bool ShowAnna=!Sounding.AnnaAway();
        if(Anna->IsVisible()!=ShowAnna)Anna->SetVisibility(ShowAnna);
        const bool Listening=bOpen&&!bConfirm&&Tower->Reading81==2;
        const bool Dial=Listening&&Sounding.ActiveAt(2)&&Sounding.Current().Dial;
        const int Band=Dial?Tower->Band81:Sounding.Ready()?Sounding.Current().Band:0;
        Tower->Harbour.Update(Elapsed,X,Y,!bDriving&&!Lift.Level&&!Lift.Riding,
            Sounding.Ready()?Sounding.Current().Decision:-1,Band,Listening,Dial);
        const bool Upstairs=!bDriving&&Lift.Level==3&&!Lift.Riding&&Y< -2050.&&Echo.ActiveAt(0);
        const bool SpeakingUpstairs=Upstairs&&bOpen&&Tower->Reading77==0;
        Tower->Gabriel.Update(Elapsed,X,Upstairs&&(!bOpen||SpeakingUpstairs),
            SpeakingUpstairs?Echo.Id:-1,SpeakingUpstairs?FCString::Strlen(Echo.Current().Text):0,
            Echo.Log.size()==2||Echo.Log.size()==3,Echo.Log.size()>=4&&Echo.Log[3]=='1');
        const int Prior=Film.Ready()?Film.Current().Prior:0,Decision=Film.Ready()?Film.Current().Decision:0;
        const int Mark=Undertow.Ready()?Undertow.Current().Decision:-1;
        const int View=bOpen&&Tower->Reading79>=0&&Undertow.ActiveAt(Tower->Reading79)&&Undertow.Current().Crank?
            Tower->Window79:Undertow.Ready()?Undertow.Current().View:0;
        Tower->Salt.Update(Elapsed,X,Y,!bDriving&&!Lift.Level&&!Lift.Riding,Mark,View);
        if(!Tower->Salt.Ready())Tower->Street79.Update(Elapsed,Mark,View);
        if(!Tower->Cinema.Ready()){
            Tower->Stage.Update(Elapsed,X,Y,!Lift.Level&&!Lift.Riding,Prior,Film.Preview(),Decision);
            return;
        }
        const bool ReturnCall=bOpen&&Tower->Reading77==1&&Echo.ActiveAt(1);
        const bool Speaking=ReturnCall||(bOpen&&Tower->Reading76==0&&Film.ActiveAt(0));
        const int Speech=ReturnCall?-2-Echo.Id:Film.Id;
        if(Speaking&&Tower->LastFilm!=Speech){
            Tower->LastFilm=Speech;
            const auto* Words=ReturnCall?Echo.Current().Text:Film.Current().Text;
            Tower->VoiceUntil=Elapsed+FMath::Clamp(FCString::Strlen(Words)*.052,1.4,8.);
        }else if(!Speaking)Tower->LastFilm=-1;
        Tower->Cinema.Update(Elapsed,X,Y,!bDriving&&!Lift.Level&&!Lift.Riding,Prior,Film.Preview(),Decision,
                             Speaking&&Elapsed<Tower->VoiceUntil,Film.Stayed(),Film.HasTicket(),Film.Credited());
    };
    const auto MillLifts93=[&](){return int(Transit87.worksRising(0))+2*int(Transit87.worksRising(1))+4*int(Transit87.towerRising())+8*int(Transit87.rillRising());};
    if(Tower->OnRoute&&!bConfirm&&Transit87.x>465.&&!(bOpen&&Tower->Reading93==4&&Tower->Brake93))
        Tower->Drum93=std::fmod(Tower->Drum93+double(Dt)/12.,1.);
    if(bOpen&&!bConfirm&&Tower->OnRoute&&(Transit87.launchMoving()||Transit87.reedMoving()||MillLifts93()||Transit87.moving()||Transit87.rising()||Transit87.ferryMoving()||Transit87.tramMoving()||Transit87.marketRising())){
        const int Lifts93=MillLifts93();
        const bool SoundCross97=Transit87.launchMoving(),Crossing94=Transit87.reedMoving(),BoatMoving92=Transit87.ferryMoving(),FreightMoving91=Transit87.marketRising(),TramMoving90=Transit87.tramMoving(),BusMoving87=Transit87.moving(),LiftMoving89=Transit87.rising();
        Transit87.tick(Dt);
        if((SoundCross97!=Transit87.launchMoving()||Crossing94!=Transit87.reedMoving()||Lifts93!=MillLifts93()||BoatMoving92!=Transit87.ferryMoving()||FreightMoving91!=Transit87.marketRising()||TramMoving90!=Transit87.tramMoving()||BusMoving87!=Transit87.moving()||LiftMoving89!=Transit87.rising())&&Errand.Started())WriteCase();
    }
    if(bOpen&&!bConfirm&&Tower->Indoors&&Ward.moving()){
        Ward.tick(Dt);
        if(!Ward.moving()&&Errand.Started())WriteCase();
    }
    if(bOpen&&!bConfirm&&Tower->Afloat&&Crossing.moving()){
        Crossing.tick(Dt);
        if(!Crossing.moving()&&Errand.Started())WriteCase();
    }
    UpdateStage();
    const bool Listening92=bOpen&&!bConfirm&&Tower->OnRoute&&!Tower->FilmNotes&&Tower->Reading92==4;
    const bool Tuning92=Listening92&&Keys92.ActiveAt(4);
    const auto* Groove97=CallSheet97.At(4);
    const bool Cutting97=Groove97&&!Groove97->Dial;
    const int Heard97=bOpen&&!bConfirm&&Tower->OnRoute&&!Tower->FilmNotes&&Tower->Reading97==4&&CallSheet97.Ready()?
        (Groove97?(Cutting97?2:Tower->Angle97):CallSheet97.Current().Cycle):-1;
    Tower->Player97.Listen(Heard97,Call97::InRange(Transit87.launch,Transit87.wet),!Cutting97);
    const bool Tuning94=Island94.ActiveAt(4);
    const int Heard94=bOpen&&!bConfirm&&Tower->OnRoute&&!Tower->FilmNotes&&Tower->Reading94==4&&Island94.Ready()?
        (Tuning94?Tower->Angle94:Island94.Current().Cycle):-1;
    Tower->Speaker94.Listen(Heard94,Reed94::InRange(Transit87.reed,!bMorning),!Tuning94);
    const int Heard92=Listening92&&Keys92.Ready()?(Tuning92?Tower->Band92:Keys92.Current().Slot):-1;
    Tower->Speaker92.Listen(Heard92,Key92::InRange(Transit87.ferry),!Tuning92);
    const auto* Record75=Work.Ready()?&Work.Current():nullptr;
    Tower->Depot.Update(Elapsed,bDriving?Hire.X:Feet.X,bDriving?Hire.Y:Feet.Y,!Lift.Level&&!Lift.Riding,
        Record75?Record75->Weight:0,Record75?Record75->Card:0,Record75?Record75->Decision:0);
    Tower->Counter.Update(bOpen&&Errand.OnStrip(),Errand.Tick,Errand.Stamp,Elapsed);
    Lift72::Tick(Lift,Dt);
    MoveTowers();
    if(Tower->Duty.Active)SignalRelays();
    if(Lift.Riding||bConfirm||(bOpen&&(Tower->Reading81==2||Tower->OnRoute||Tower->Indoors||Tower->Afloat)))Aim();
    if(bOpen&&GannetService::Lines[Index].Voice<0&&Clock.Playing){
        Clock.Tick(DeltaSeconds);
        if(!Clock.Playing)Tape->Stop();
    }
    Hold=FMath::Max(0.f,Hold-Dt);
    Fire->SetIntensity(1300+127*FMath::Sin(17*Elapsed)+77*FMath::Sin(27*Elapsed));
    auto Press=[PC](FKey K){return PC->WasInputKeyJustPressed(K);};
    auto Down=[PC](FKey K){return PC->IsInputKeyDown(K)?1.f:0.f;};
    const bool RunPass=Press(EKeys::B);
    if(Trial>=0 || (RunPass&&!bConfirm&&!bOpen)){
        if(Trial<0&&(Tower->OnRoute||Tower->Indoors||Tower->Afloat||bDriving||Lift.Level||Lift.Riding||Drive69::Parked(Hire)!=0)){
            bHide=false;Hold=7;
            Message=TEXT("Park at Gannet and step out before the camera test.");
            return;
        }
        Tower->Guide={};Measure(RunPass);
        return;
    }
    const bool PracticeHere=!bConfirm&&bOpen&&!bHide&&Tower->Reading78>=0&&
        Chime.ActiveAt(Tower->Reading78)&&Chime.Current().Bell;
    const bool TryBell=PracticeHere&&(Press(EKeys::Z)||Press(EKeys::V));
    if(TryBell){
        Tower->RingBell(Press(EKeys::Z)?2:1,Tower->Reading78,Elapsed,false);
    }
    for(int I=0;I<2;++I)
        Tower->Tins[I].Signal(Tower->TapSite==I?Chime78::Lamp(Tower->Tap78,Elapsed-Tower->TapAt,Tower->Answer78):0);
    if(TryBell)return;
    if(Press(EKeys::Z)){
        bMorning=!bMorning;ChangeLight();
        Transit87.wet=!bMorning;
        if(Tower->OnRoute){
            Transit87.tick(0.);BusScene();Aim();
            if(Errand.Started()&&!bConfirm)WriteCase();
        }
    }
    if(Errand.Started()&&!bConfirm&&Press(EKeys::F5)){
        if(Lift.Riding){Message=TEXT("Wait until the doors open to save.");Hold=2;}
        else if(WriteCase()){Message=Tower->Sample?TEXT("Sample saved."):TEXT("Checkpoint saved.");Hold=2;}
        return;
    }
    if(!bConfirm&&Press(EKeys::H)){bHide=!bHide;Aim();return;}
    if(bConfirm){
        if(Tower->ReplaceFilm&&Press(EKeys::E)){
            ResumeCase(true);
            if(!bConfirm){ChangeLight();UpdateStage();Aim();}
            return;
        }
        if(Tower->ReplaceFilm&&Tower->Sample&&Press(EKeys::Tab)){
            // Discard sample state only in memory. Reopen the campaign, or
            // return to the usual starting point if no campaign exists.
            Tower->Sample=false;
            bConfirm=bOpen=bProtect=bMorning=false;
            Errand={};History=FString();Index=GannetService::Start;
            Variant=0;SelectCar();Hold=0;
            RestoreFooting();ResumeCase();ChangeLight();UpdateStage();Aim();
            return;
        }
        const bool RillStart98=Tower->ReplaceFilm&&Press(EKeys::I);
        const bool SoundStart97=Tower->ReplaceFilm&&Press(EKeys::Q);
        const bool CourtStart96=Tower->ReplaceFilm&&Press(EKeys::K);
        const bool LightStart95=Tower->ReplaceFilm&&Press(EKeys::J);
        const bool ReedStart94=Tower->ReplaceFilm&&Press(EKeys::B);
        const bool BedStart93=Tower->ReplaceFilm&&Press(EKeys::G);
    const bool KeyStart92=Tower->ReplaceFilm&&Press(EKeys::H);
    const bool SoleStart91=Tower->ReplaceFilm&&Press(EKeys::O);
        const bool ReelStart90=Tower->ReplaceFilm&&Press(EKeys::W);
        const bool BathStart89=Tower->ReplaceFilm&&Press(EKeys::U);
        const bool PostStart88=Tower->ReplaceFilm&&Press(EKeys::M);
        const bool BusStart=Tower->ReplaceFilm&&Press(EKeys::L);
        const bool WardStart=Tower->ReplaceFilm&&Press(EKeys::S);
        const bool SchoolStart=Tower->ReplaceFilm&&Press(EKeys::T);
        const bool PassengerStart=Tower->ReplaceFilm&&Press(EKeys::P);
        const bool NightStart=Tower->ReplaceFilm&&Press(EKeys::V);
        const bool ForwardStart=Tower->ReplaceFilm&&Press(EKeys::A);
        const bool SoundingStart=Tower->ReplaceFilm&&Press(EKeys::D);
        const bool FittingStart=Tower->ReplaceFilm&&Press(EKeys::F);
        const bool SaltStart=Tower->ReplaceFilm&&Press(EKeys::C);
        if(RillStart98||SoundStart97||CourtStart96||LightStart95||ReedStart94||BedStart93||KeyStart92||SoleStart91||ReelStart90||BathStart89||PostStart88||BusStart||WardStart||SchoolStart||PassengerStart||NightStart||ForwardStart||SoundingStart||FittingStart||SaltStart||Press(EKeys::Y)){
            if(Tower->ReplaceFilm)Tower->Sample=true;
            Errand={};
            History=Tower->ReplaceShift?FString(UTF8_TO_TCHAR(Towels74::Preset().c_str())):bSunday?FString(GannetService::SundayPreset):bBeacon?FString(GannetService::BeaconPreset):bSteps?FString(GannetService::StepsPreset):bNight?FString(GannetService::NightPreset):bSkip?FString(GannetService::PearlPreset):FString();
            Index=GannetService::Start;
            GannetService::Restore(History,History.Len(),Index);
            bConfirm=bOpen=bProtect=false;
            RestoreFooting();Hold=0;
            if(Tower->ReplaceShift)Errand.Begin(Tower->Duty);
            if(Tower->ReplaceWorks){
                for(int I=0;I<30&&Errand.Active();I++)if(!Errand.Answer(1))break;
                if(Errand.Closed()&&Quiet74::Restore(Tower->Duty,"11111122",Errand.Late))
                    Register75::Restore(Errand.Late,"",Work);
                Lift={};Lift.CinemaOpen=Tower->Cinema.Ready();Lift.SaltOpen=Tower->Salt.Ready();RefreshRelays();
                Feet=FVector(-8300,-255,0);Heading=90;Pitch=0;
                if(Tower->ReplaceFilm){
                    for(int I=0;I<8&&!Work.Done();++I)if(!Work.Choose(1))break;
                    House76::Restore(Work,"",0,Film);
                    Feet=FVector(Stage76::BoothX,-2190,0);Heading=-90;
                    if(RillStart98||SoundStart97||CourtStart96||LightStart95||ReedStart94||BedStart93||KeyStart92||SoleStart91||ReelStart90||BathStart89||PostStart88||BusStart||WardStart||SchoolStart||PassengerStart||NightStart||ForwardStart||SoundingStart||FittingStart||SaltStart){
                        if(RillStart98?Towels74::BlueSample(Errand):
                           SoundStart97?Towels74::SoundSample(Errand):
                           CourtStart96?Towels74::MorningSample(Errand):
                           LightStart95?Towels74::PlaceSample(Errand):
                           ReedStart94?Towels74::ReedSample(Errand):
                           BedStart93?Towels74::BedSample(Errand):
                           KeyStart92?Towels74::KeySample(Errand):
                           SoleStart91?Towels74::SoleSample(Errand):
                           ReelStart90?Towels74::ReelSample(Errand):
                           BathStart89?Towels74::TowelSample(Errand):
                           PostStart88?Towels74::SignatureSample(Errand):
                           BusStart?Towels74::WindowSample(Errand):
                           WardStart?Towels74::ReliefSample(Errand):
                           SchoolStart?Towels74::ManifestSample(Errand):
                           PassengerStart?Towels74::PassengerSample(Errand):
                           NightStart?Towels74::VisitorSample(Errand):
                           ForwardStart?Towels74::ForwardSample(Errand):
                           SoundingStart?Towels74::SoundingSample(Errand):
                           FittingStart?Towels74::FittingSample(Errand):Towels74::SaltSample(Errand)){
                            const auto Start=RillStart98?Blue98::SampleStart:SoundStart97?Call97::SampleStart:CourtStart96?Answer96::SampleStart:LightStart95?Place95::SampleStart:ReedStart94?Reed94::SampleStart:BedStart93?Bed93::SampleStart:KeyStart92?Key92::SampleStart:SoleStart91?Sole91::SampleStart:ReelStart90?Reel90::SampleStart:BathStart89?Towel89::SampleStart:PostStart88?Signature88::SampleStart:BusStart?Window87::SampleStart:WardStart?Relief86::SampleStart:SchoolStart?Manifest85::SampleStart:PassengerStart?Passenger84::SampleStart:NightStart?Visitor83::SampleStart:ForwardStart?Forward82::SampleStart:SoundingStart?Sounding81::SampleStart:Needle80::SampleStart;
                            if(RillStart98||SoundStart97||CourtStart96||LightStart95||ReedStart94||BedStart93||KeyStart92||SoleStart91||ReelStart90||BathStart89||PostStart88||BusStart)Heading=0;
                            else if(WardStart||SchoolStart||PassengerStart||NightStart||ForwardStart||SoundingStart)Heading=90;
                            Feet=FVector(Start.X,Start.Y,0);
                            if((RillStart98||SoundStart97||CourtStart96||LightStart95||ReedStart94||BedStart93||KeyStart92||SoleStart91||ReelStart90||BathStart89||PostStart88)&&Tower->BusBuilt){
                                // Start on the boardwalk beside the destination.
                                // The empty bus can be called from the hill.
                                Tower->OnRoute=true;
                                Transit87.reset();Transit87.wet=!bMorning;
                                Transit87.setWestShut(Morning96.Closed());
                                if(RillStart98||SoundStart97||CourtStart96||LightStart95){Transit87.reedPhase=2;Transit87.reed=750.;}
                                if(RillStart98){Transit87.launchPhase=2;Transit87.launch=1096.;}
                                Transit87.x=RillStart98?1151.:SoundStart97?963.:CourtStart96?885.:LightStart95?795.:ReedStart94?622.1:BedStart93?544.1:KeyStart92?421.05:SoleStart91?358.65:ReelStart90?258.75:BathStart89?213.:165.;Transit87.z=0.;
                                Feet=FVector(Window87::Berth.X,Window87::Berth.Y,0.);
                            }
                            RefreshRelays();
                            Message=RillStart98?TEXT("The Blue Hour    /    G to Rill Baths"):
                                SoundStart97?TEXT("The Wake-Up Call    /    G to Spindle Sound"):
                                CourtStart96?TEXT("The Morning Answer    /    G to Meridian Court"):
                                LightStart95?TEXT("A Place Laid Twice    /    G to First Light"):
                                ReedStart94?TEXT("A Rest Between Stops    /    G to the transfer punch"):
                                    BedStart93?TEXT("The First Bed    /    G to the night clock"):
                                KeyStart92?TEXT("The Spare Key    /    G to the public phone"):
                                SoleStart91?TEXT("The Other Foot    /    G to the collection slips"):
                                ReelStart90?TEXT("The Back Row    /    G to reach the tram clock"):
                                BathStart89?TEXT("The Last Towel    /    G to reach the party line"):
                                PostStart88?TEXT("The Second Signature    /    G to reach the diver"):
                                BusStart?TEXT("The Sixth Window    /    G to reach dispatch"):
                                WardStart?TEXT("The Second Cup    /    G to reach Admissions"):
                                SchoolStart?TEXT("The Roll Call    /    G to board Cab 119"):
                                PassengerStart?TEXT("A Passenger in Winter    /    G to the letter slot"):
                                NightStart?TEXT("The Night Visitor    /    G to the entry bell"):
                                ForwardStart?TEXT("The Forwarding Address    /    G to reach Night Mail"):
                                SoundingStart?TEXT("The Sounding Line    /    G to reach East Steps"):
                                FittingStart?TEXT("The First Fitting    /    G to follow the lead"):
                                TEXT("Salt Steps    /    G to follow the lead");
                        }else Message=TEXT("Unable to prepare this chapter. Cinema sample loaded.");
                        Hold=4.;
                    }
                }
                GannetService::Berth(Hire,(RillStart98||SoundStart97||CourtStart96||LightStart95||ReedStart94||BedStart93||KeyStart92||SoleStart91||ReelStart90||BathStart89||PostStart88||BusStart||WardStart||SchoolStart||PassengerStart||NightStart||SoundingStart)?1:2);PoseCar();MoveTowers();
            }
            UpdateStage();WriteCase();Aim();
        }else if(Press(EKeys::N)||Press(EKeys::R))bConfirm=false;
        return;
    }
    if(Press(EKeys::R)||Press(EKeys::J)||Press(EKeys::K)||Press(EKeys::L)||Press(EKeys::O)||Press(EKeys::I)||Press(EKeys::U)||Press(EKeys::P)||Press(EKeys::X)){
        Tower->ReplaceFilm=Press(EKeys::X);
        Tower->ReplaceWorks=Press(EKeys::P)||Tower->ReplaceFilm;
        Tower->ReplaceShift=Press(EKeys::U)||Tower->ReplaceWorks;
        Tape->Stop();Clock.Playing=false;Tower->Guide={};bBeacon=Press(EKeys::O);bSunday=Press(EKeys::I);bSkip=Press(EKeys::J);bNight=Press(EKeys::K);bSteps=Press(EKeys::L);bHide=false;bConfirm=true;return;
    }
    if(!bOpen&&!Tower->OnRoute&&!Tower->Indoors&&Press(EKeys::V)&&Hire.Target<0&&FMath::Abs(Hire.Speed)<1){
        Variant=(Variant+1)%3;
        SelectCar();
        Message=FString(TEXT("Night hire   /   "))+Fleet[5*Variant]->GetName();
        Hold=3;
    }
    const auto& Line=GannetService::Lines[Index];
    const bool Pending87=Fare87.Ready()&&!Fare87.Done();
    const bool Pending88=Letter88.Ready()&&!Letter88.Done();
    const bool Pending89=Claim89.Ready()&&!Claim89.Done();
    const bool Pending90=Cut90.Ready()&&!Cut90.Done();
    const bool Pending98=Proof98.Ready()&&!Proof98.Done();
    const bool Pending97=CallSheet97.Ready()&&!CallSheet97.Done();
    const bool Pending96=Morning96.Ready()&&!Morning96.Done();
    const bool Pending95=Dawn95.Ready()&&!Dawn95.Done();
    const bool Pending94=Island94.Ready()&&!Island94.Done();
    const bool Pending93=Beds93.Ready()&&!Beds93.Done();
    const bool Pending92=Keys92.Ready()&&!Keys92.Done();
    const bool Pending91=Shoes91.Ready()&&!Shoes91.Done();
    const bool PendingRide88=Pending87||Pending88||Pending89||Pending90||Pending91||Pending92||Pending93||Pending94||Pending95||Pending96||Pending97||Pending98;
    const auto Inspect87=[&](int Stop87){
        if(Tower->OnRoute&&Transit87.escortStep98&&Stop87==(Transit87.escortStep98==16?87:91)){
            Transit87.guide(Stop87);
            return;
        }
        if(!Tower->OnRoute||(!FareStop87(Stop87)&&!MailStop88(Stop87)&&!BathStop89(Stop87)&&!TramStop90(Stop87)&&!RillStop98(Stop87)&&!SoundStop97(Stop87)&&!CourtStop96(Stop87)&&!LaneStop95(Stop87)&&!ReedStop94(Stop87)&&!MillStop93(Stop87)&&!RadioStop92(Stop87)&&!MarketStop91(Stop87)))return;
        Tower->Guide={};Transit87.cancel();Tower->Review.Leave();Tower->FilmNotes=false;
        Tower->Chase87=false;Tower->Reading87=Tower->Reading88=Tower->Reading89=Tower->Reading90=Tower->Reading91=Tower->Reading92=Tower->Reading93=Tower->Reading98=Tower->Reading97=Tower->Reading96=Tower->Reading95=Tower->Reading94=-1;
        if(RillStop98(Stop87)){
            Tower->NoticePage98=-1;
            Tower->Reading98=Stop87-RillBase98;
            if(Tower->Reading98==2)Tower->LoadProofPrints98();
            Tower->Angle98=1;
            Heading=-90.f;
        }else if(SoundStop97(Stop87)){
            Tower->WageSlip98=false;
            Tower->Register98=-1;
            Tower->Reading97=Stop87-SoundBase97;
            Tower->Angle97=1;
            Heading=Tower->Reading97==3||Tower->Reading97==4?90.f:-90.f;
        }else if(CourtStop96(Stop87)){
            Tower->Reading96=Stop87-CourtBase96;
            Tower->Angle96=1;
            Heading=-90.f;
        }else if(LaneStop95(Stop87)){
            Tower->Reading95=Stop87-LaneBase95;
            Tower->Angle95=1;
            Heading=-90.f;
        }else if(ReedStop94(Stop87)){
            Tower->Reading94=Stop87-ReedBase94;
            Tower->Angle94=Tower->Reading94==7?0:1;
            Heading=Tower->Reading94==3||Tower->Reading94==4?90.f:-90.f;
        }else if(MillStop93(Stop87)){
            Tower->Reading93=Stop87-MillBase93;Tower->Brake93=false;
            Tower->Angle93=Tower->Reading93==5?0:Beds93.Slot();
            Heading=-90.f;
        }else if(RadioStop92(Stop87)){
            Tower->Reading92=Stop87-RadioBase92;Tower->Band92=Keys92.Slot();
            Heading=Tower->Reading92==3||Tower->Reading92==4?90.f:-90.f;
        }else if(MarketStop91(Stop87)){
            Tower->Reading91=Stop87-MarketBase91;Tower->Impression91=Shoes91.Slot();
            Heading=-90.f;
        }else if(TramStop90(Stop87)){
            Tower->Reading90=Stop87-TramBase90;Tower->Frame90=Cut90.Slot();
            Heading=Tower->Reading90==1||Tower->Reading90==2?90.f:-90.f;
        }else if(BathStop89(Stop87)){
            Tower->Reading89=Stop87-BathBase89;Tower->Heat89=Claim89.Slot();
            Heading=Tower->Reading89==0?90.f:-90.f;
        }else if(MailStop88(Stop87)){
            Tower->Reading88=Stop87-PostBase88;Tower->Imprint88=Letter88.Slot();
            Heading=Tower->Reading88==3||Tower->Reading88==4?-90.f:90.f;
        }else{
            Tower->Reading87=Stop87;Tower->Cord87=Fare87.Slot();
            Heading=Stop87==1||Stop87==2?90.f:-90.f;
        }
        bOpen=true;bHide=false;Pitch=0;
        BusScene();Aim();
    };
    const auto Enter87=[&](int Goal87,bool OnFoot87=false){
        if(!Tower->BusBuilt){
            Message=TEXT("Lantern Hill is unavailable. Check the engine basic meshes.");Hold=4.;
            return;
        }
        Tower->Guide={};Tower->Review.Leave();Tower->FilmNotes=false;
        Tower->Reading87=Tower->Reading88=Tower->Reading89=Tower->Reading90=Tower->Reading91=Tower->Reading92=Tower->Reading93=Tower->Reading98=Tower->Reading97=Tower->Reading96=Tower->Reading95=Tower->Reading94=-1;Tower->Chase87=Tower->Connect87=false;
        Tower->OnRoute=true;Transit87.reset();Transit87.wet=!bMorning;Transit87.setWestShut(Morning96.Closed());
        bToDoor=bOpen=false;
        if(OnFoot87){
            Transit87.z=FMath::Clamp((double(Feet.Y)-Window87::Berth.Y)*.01,-.70,.70);
            Transit87.x=.012;
        }else{Heading=0;Pitch=0;bHide=false;}
        Tower->Ramp87=Feet.X-(Joint87+100.*Transit87.x);
        Tower->Slip87=Feet.Y-(Window87::Berth.Y+100.*Transit87.z);
        Feet=FVector(Window87::Berth.X,Window87::Berth.Y,0.);
        if(Goal87>=0)Transit87.guide(Goal87);
        if(Errand.Started())WriteCase();
        BusScene();Aim();
    };
    const auto Guide87=[&](int Target87){
        if(!Transit87.guide(Target87))return;
        Tower->Reading87=Tower->Reading88=Tower->Reading89=Tower->Reading90=Tower->Reading91=Tower->Reading92=Tower->Reading93=Tower->Reading98=Tower->Reading97=Tower->Reading96=Tower->Reading95=Tower->Reading94=-1;Tower->FilmNotes=false;bOpen=bHide=false;
        BusScene();Aim();
    };
    const auto ToDepot87=[&](){
        if(!Lift72::Plan(Route,Lift,{Feet.X,Feet.Y},Window87::Berth,0,Hire)){
            Message=TEXT("Step out onto the quay and try again.");Hold=3.;
            return;
        }
        Tower->Reading85=Tower->Reading86=-1;Tower->FilmNotes=false;
        bToDoor=bOpen=bHide=false;UpdateStage();Aim();
    };
    const bool Pending86=Relief.Ready()&&!Relief.Done();
    const auto Inspect86=[&](int Site86){
        if(!Tower->Indoors||Site86<0||Site86>=6||(Site86==5&&!Ward.access))return;
        Tower->Guide={};Ward.cancel();Tower->Review.Leave();Tower->FilmNotes=false;
        Tower->Reading86=Site86;Tower->Channel86=Relief.Slot();
        bOpen=true;bHide=false;Heading=Site86%2?0.f:180.f;Pitch=0;
        WardScene();Aim();
    };
    const auto Enter86=[&](int Goal86,bool Walking=false){
        if(!Tower->WardBuilt){
            Message=TEXT("East Quay Hospital is unavailable. Check the engine basic meshes.");Hold=4.;
            return;
        }
        Tower->Guide={};Tower->Review.Leave();Tower->FilmNotes=false;
        Tower->Reading86=-1;Tower->Indoors=true;Tower->Reading85=-1;
        Ward.reset();Tower->SyncAccess86();
        bToDoor=bOpen=false;
        if(Walking){
            Ward.x=FMath::Clamp((double(Feet.X)-Relief86::Berth.X)*.01,-.70,.70);
            Ward.z=.012;
        }else{Heading=90;Pitch=0;bHide=false;}
        Tower->Lateral86=Feet.X-(Relief86::Berth.X+100.*Ward.x);
        Tower->Ramp85=Feet.Y-(1181.+100.*Ward.z);
        Feet=FVector(Relief86::Berth.X,Relief86::Berth.Y,0.);
        if(Goal86>=0)Ward.guide(Goal86);
        if(Errand.Started())WriteCase();
        WardScene();Aim();
    };
    const auto Guide86=[&](int Goal86){
        if(!Ward.guide(Goal86)){
            Message=TEXT("The laundry door needs a key.");Hold=2.;
            return;
        }
        Tower->Reading86=-1;Tower->FilmNotes=false;bOpen=bHide=false;
        WardScene();Aim();
    };
    // The return landing and Admissions are separate walks along the quay.
    const auto ToHospital=[&](){
        if(!Lift72::Plan(Route,Lift,{Feet.X,Feet.Y},Relief86::Berth,0,Hire)){
            Message=TEXT("Step out onto the quay and try again.");Hold=3.;
            return;
        }
        Tower->Reading85=-1;Tower->FilmNotes=false;
        bToDoor=bOpen=bHide=false;UpdateStage();Aim();
    };
    const auto Inspect85=[&](int Site85){
        if(!Roll.Ready()||Site85<0||Site85>=6)return;
        Tower->Guide={};Crossing.cancel();Tower->Chase85=false;
        Tower->Reading85=Site85;Tower->Track85=Roll.Slot();
        Tower->Review.Leave();bOpen=true;bHide=false;
        Heading=Site85==1||Site85==3?0.f:Site85==0||Site85==2?180.f:90.f;
        Pitch=0;WaterScene();Aim();
    };
    const auto Board85=[&](int Goal85,bool Walking=false){
        if(Goal85==5){Inspect85(5);return;}
        if(!Tower->FerryBuilt){
            Message=TEXT("Cab 119 is unavailable. Check the engine basic meshes.");Hold=4.;
            return;
        }
        Tower->Guide={};Crossing.reset();Tower->Afloat=true;Tower->Chase85=false;
        if(Walking){
            Crossing.x=FMath::Clamp((double(Feet.X)-12390.)*.01,-.6,.6);
            Crossing.z=.012;
        }else{Heading=90;Pitch=0;}
        Tower->Ramp85=Feet.Y-(1181.+100.*Crossing.z);
        Feet=FVector(Manifest85::Berth.X,Manifest85::Berth.Y,0);
        bToDoor=false;
        if(Goal85>=0)Crossing.guide(Goal85);
        if(Errand.Started())WriteCase();
        WaterScene();Aim();
    };
    const auto Guide85=[&](int Target85){
        Tower->Reading85=-1;bOpen=bHide=false;
        if(Tower->Afloat){
            if(Crossing.station()==Target85){Inspect85(Target85);return;}
            Crossing.guide(Target85);
        }else Board85(Target85);
        WaterScene();Aim();
    };
    if(Tower->OnRoute&&Press(EKeys::T)){Guide87(6);return;}
    if(Tower->OnRoute&&!Tower->FilmNotes&&Press(EKeys::N)){
        Transit87.cancel();Tower->FilmNotes=true;bOpen=true;bHide=false;Aim();return;
    }
    if(Tower->Indoors&&Press(EKeys::T)){Tower->Connect87=false;Guide86(6);return;}
    if(Tower->Indoors&&!Tower->FilmNotes&&Press(EKeys::N)){
        Ward.cancel();Tower->FilmNotes=true;bOpen=true;bHide=false;Aim();return;
    }
    // One answer in A Name Aboard. Consecutive beats keep the page open.
    auto Answer99=[&](int Stop,int& Reading){
        int Pick=Press(EKeys::One)?1:Press(EKeys::Two)?2:Press(EKeys::Three)?3:Press(EKeys::Four)?4:0;
        if(!Pick)return false;
        Pick-=Name99::Shift(Proof98,Stop,!bMorning);
        if(!Present100::Choose(Proof98,Stop,Pick))return false;
        const auto* Lead=Present100::Lead(Proof98);
        if(Lead&&Lead->Site!=Stop){
            Reading=-1;bOpen=false;Message=Lead->Hint;Hold=4.;
        }
        BusScene();WriteCase();Aim();
        return true;
    };
    if(bOpen){
        if(Tower->FilmNotes){
            if(Press(EKeys::N)||Press(EKeys::Tab)||Press(EKeys::E)){
                Tower->FilmNotes=false;bOpen=Tower->Reading86>=0||Tower->Reading87>=0||Tower->Reading88>=0||Tower->Reading89>=0||Tower->Reading90>=0||Tower->Reading91>=0||Tower->Reading92>=0||Tower->Reading93>=0||Tower->Reading94>=0||Tower->Reading95>=0||Tower->Reading96>=0||Tower->Reading97>=0||Tower->Reading98>=0;Aim();
            }
            return;
        }
        if(Tower->Reading98>=0){
            const int Site=Tower->Reading98;
            const auto* Local=Proof98.At(Site);
            if(Site==6&&!Local&&Proof98.Done()&&Proof98.Margin.size()>=14){
                int& Page=Tower->NoticePage98;
                if(Press(EKeys::P)||(Page>=0&&Press(EKeys::Tab))){
                    Page=Page<0?0:-1;bHide=false;Aim();return;
                }
                if(Page>=0){
                    if(Press(EKeys::Left)||Press(EKeys::Right)||Press(EKeys::One)){
                        Page=1-Page;Aim();
                    }
                    return;
                }
            }
            if(Press(EKeys::Tab)||(!Local&&Press(EKeys::E))){
                Tower->Reading98=-1;bOpen=bHide=false;BusScene();Aim();return;
            }
            if(bHide)return;
            if(!Local){
                if(Proof98.Done()){
                    if(Answer99(RillBase98+Site,Tower->Reading98))return;
                    const int Pick=Press(EKeys::One)?1:Press(EKeys::Two)?2:0;
                    if(Pick&&Margin98::Choose(Proof98,RillBase98+Site,Pick)){
                        if(Proof98.Margin.size()>=15&&Proof98.Margin.size()<=17)Transit87.startEscort98(int(Proof98.Margin.size()));
                        Tower->Reading98=-1;bOpen=false;
                        if(const auto* Trail=Margin98::Read(Proof98)){Message=Trail->Hint;Hold=4.;}
                        BusScene();WriteCase();Aim();return;
                    }
                }
                if(Press(EKeys::G))Guide87(RouteLead89(Errand,RillBase98+Site,Transit87.x));
                return;
            }
            if(Press(EKeys::G)&&Proof98.Current().Rooms==2){
                const auto& Stops98=Proof98.Current();
                Guide87(RillBase98+Stops98.At[Stops98.At[0].Site==Site?1:0].Site);return;
            }
            if(Local->Dial&&(Press(EKeys::Left)||Press(EKeys::Right))){
                Tower->Angle98=Blue98::Turn(Tower->Angle98,Press(EKeys::Right)?1:-1);
                BusScene();return;
            }
            int Key=Press(EKeys::One)?1:Press(EKeys::Two)?2:Press(EKeys::Three)?3:Press(EKeys::Four)?4:0;
            if(!Key&&Press(EKeys::E)){
                if(Local->Dial)Key=Site==7?1:Tower->Angle98+1;
                else if(Local->Count==1)Key=1;
            }
            if(Key<1||Key>Local->Count)return;
            if(Proof98.Choose(Site,Key,Tower->Angle98)){
                if(Local->Dial&&Site!=7)Tower->Angle98=Key-1;
                if(!Proof98.Done()&&!Proof98.ActiveAt(Site)){Tower->Reading98=-1;bOpen=false;}
                BusScene();WriteCase();Aim();
            }else if(Site==7){
                Message=TEXT("The latch is caught. Turn until the torn edges meet.");Hold=2.;
            }
            return;
        }
        if(Tower->Reading97>=0){
            const int Site=Tower->Reading97;
            const auto* Local=CallSheet97.At(Site);
            if(Site==2&&!Local&&Proof98.Done()&&Proof98.Margin.size()>=19){
                auto& Side=Tower->Register98;
                if(Press(EKeys::P)||(Side>=0&&Press(EKeys::Tab))){
                    Side=Side>=0?-1:(Proof98.Margin.size()>=20&&Proof98.Margin[19]=='D'?1:0);
                    bHide=false;Aim();return;
                }
                if(Side>=0){
                    if(Press(EKeys::Left)||Press(EKeys::Right)){Side=1-Side;Aim();}
                    return;
                }
            }
            if(Site==3&&!Local&&Proof98.Done()&&Proof98.Margin.size()>=11&&!Present100::Find(Proof98,SoundBase97+Site)){
                if(Press(EKeys::P)||(Tower->WageSlip98&&Press(EKeys::Tab))){
                    Tower->WageSlip98=!Tower->WageSlip98;bHide=false;Aim();return;
                }
                if(Tower->WageSlip98)return;
            }
            if(!bHide&&Heard97>=0&&Press(EKeys::M)){
                Tower->Player97.Audible=!Tower->Player97.Audible;
                Tower->Player97.Listen(Heard97,Call97::InRange(Transit87.launch,Transit87.wet),!Cutting97);
                return;
            }
            if(Press(EKeys::Tab)||(!Local&&Press(EKeys::E))){
                Tower->Reading97=-1;bOpen=bHide=false;BusScene();Aim();return;
            }
            if(bHide)return;
            if(!Local){
                if(Proof98.Done()){
                    if(Answer99(SoundBase97+Site,Tower->Reading97))return;
                    const int Pick=Press(EKeys::One)?1:Press(EKeys::Two)?2:0;
                    if(Pick&&Margin98::Choose(Proof98,SoundBase97+Site,Pick,!bMorning)){
                        Tower->Reading97=-1;bOpen=false;
                        if(const auto* Trail=Margin98::Read(Proof98)){Message=Trail->Hint;Hold=4.;}
                        BusScene();WriteCase();Aim();return;
                    }
                }
                if(Press(EKeys::G))Guide87(RouteLead89(Errand,SoundBase97+Site,Transit87.x));
                return;
            }
            if(Press(EKeys::G)&&CallSheet97.Current().Rooms==2){
                const auto& Stops97=CallSheet97.Current();
                Guide87(SoundBase97+Stops97.At[Stops97.At[0].Site==Site?1:0].Site);return;
            }
            if(Site==4&&Press(EKeys::F)){
                if(!Transit87.launchMoving()&&Transit87.launchUse()){BusScene();WriteCase();Aim();}
                return;
            }
            if(Local->Dial&&(Press(EKeys::Left)||Press(EKeys::Right))){
                Tower->Angle97=Call97::Turn(Tower->Angle97,Press(EKeys::Right)?1:-1);BusScene();return;
            }
            int Key=Press(EKeys::One)?1:Press(EKeys::Two)?2:Press(EKeys::Three)?3:Press(EKeys::Four)?4:0;
            if(!Key&&Local->Dial&&Press(EKeys::E))Key=Site==6?1:Tower->Angle97+1;
            if(!Key)return;
            if(CallSheet97.Choose(Site,Key,Tower->Angle97,Transit87.launch,Transit87.wet)){
                if(CallSheet97.ActiveAt(6)||CallSheet97.ActiveAt(4))Tower->Angle97=1;
                if(CallSheet97.Done())Blue98::Restore(CallSheet97,"",Proof98);
                if(!CallSheet97.Done()&&!CallSheet97.ActiveAt(Site)){Tower->Reading97=-1;bOpen=false;}
                BusScene();WriteCase();Aim();
            }else if(Site==4){
                Message=TEXT("Cut between the two buoys or use the quay copy.");Hold=2.;
            }else if(Site==6){
                Message=TEXT("Turn the selector until both needles move.");Hold=2.;
            }
            return;
        }
        if(Tower->Reading96>=0){
            const int Site=Tower->Reading96;
            const auto* Local=Morning96.At(Site);
            if(Press(EKeys::Tab)||(!Local&&Press(EKeys::E))){
                Tower->Reading96=-1;bOpen=bHide=false;BusScene();Aim();return;
            }
            if(bHide)return;
            if(!Local){
                if(Proof98.Done()&&Proof98.Margin.size()>=25){
                    const int Pick=Press(EKeys::One)?1:Press(EKeys::Two)?2:0;
                    if(Pick&&Margin98::Choose(Proof98,CourtBase96+Site,Pick)){
                        Tower->Reading96=-1;bOpen=false;
                        if(const auto* Trail=Margin98::Read(Proof98)){Message=Trail->Hint;Hold=4.;}
                        BusScene();WriteCase();Aim();return;
                    }
                }
                if(Press(EKeys::G))Guide87(RouteLead89(Errand,CourtBase96+Site,Transit87.x));
                return;
            }
            if(Press(EKeys::G)&&Morning96.Current().Rooms==2){
                const auto& Stops96=Morning96.Current();
                Guide87(CourtBase96+Stops96.At[Stops96.At[0].Site==Site?1:0].Site);return;
            }
            if(Local->Dial&&(Press(EKeys::Left)||Press(EKeys::Right))){
                Tower->Angle96=Answer96::Turn(Tower->Angle96,Press(EKeys::Right)?1:-1);BusScene();return;
            }
            int Key=Press(EKeys::One)?1:Press(EKeys::Two)?2:Press(EKeys::Three)?3:Press(EKeys::Four)?4:0;
            if(!Key&&Local->Dial&&Press(EKeys::E))Key=Site==6?1:Tower->Angle96+1;
            if(!Key)return;
            if(Morning96.Choose(Site,Key,Tower->Angle96)){
                Transit87.setWestShut(Morning96.Closed());
                if(Morning96.ActiveAt(6))Tower->Angle96=1;
                if(Morning96.Done())Call97::Restore(Morning96,"",CallSheet97);
                if(!Morning96.Done()&&!Morning96.ActiveAt(Site)){Tower->Reading96=-1;bOpen=false;}
                BusScene();WriteCase();Aim();
            }else if(Site==6){
                Message=TEXT("Find the loose end before you lift the thread.");Hold=2.;
            }
            return;
        }
        if(Tower->Reading95>=0){
            const int Site=Tower->Reading95;
            const auto* Local=Dawn95.At(Site);
            if(Press(EKeys::Tab)||(!Local&&Press(EKeys::E))){
                Tower->Reading95=-1;bOpen=bHide=false;BusScene();Aim();return;
            }
            if(bHide)return;
            if(!Local){
                if(Proof98.Done()&&Proof98.Margin.size()>=25){
                    const int Pick=Press(EKeys::One)?1:Press(EKeys::Two)?2:0;
                    if(Pick&&Margin98::Choose(Proof98,LaneBase95+Site,Pick)){
                        Tower->Reading95=-1;bOpen=false;
                        if(const auto* Trail=Margin98::Read(Proof98)){Message=Trail->Hint;Hold=4.;}
                        BusScene();WriteCase();Aim();return;
                    }
                }
                if(Press(EKeys::G))Guide87(RouteLead89(Errand,LaneBase95+Site,Transit87.x));
                return;
            }
            if(Press(EKeys::G)&&Dawn95.Current().Rooms==2){
                const auto& Stops95=Dawn95.Current();
                Guide87(LaneBase95+Stops95.At[Stops95.At[0].Site==Site?1:0].Site);return;
            }
            if(Local->Dial&&(Press(EKeys::Left)||Press(EKeys::Right))){
                Tower->Angle95=Place95::Turn(Tower->Angle95,Press(EKeys::Right)?1:-1);BusScene();return;
            }
            int Key=Press(EKeys::One)?1:Press(EKeys::Two)?2:Press(EKeys::Three)?3:Press(EKeys::Four)?4:0;
            if(!Key&&Local->Dial&&Press(EKeys::E))Key=Site==5?1:Tower->Angle95+1;
            if(!Key)return;
            if(Dawn95.Choose(Site,Key,Tower->Angle95)){
                if(Dawn95.Done()){Answer96::Restore(Dawn95,"",Morning96);Transit87.setWestShut(Morning96.Closed());}
                if(!Dawn95.Done()&&!Dawn95.ActiveAt(Site)){Tower->Reading95=-1;bOpen=false;}
                BusScene();WriteCase();Aim();
            }else if(Site==5){
                Message=TEXT("Slide the tracing until the handrail is continuous.");Hold=2.;
            }
            return;
        }
        if(Tower->Reading94>=0){
            const int Site=Tower->Reading94;
            const auto* Local=Island94.At(Site);
            if(!bHide&&Heard94>=0&&Press(EKeys::M)){
                Tower->Speaker94.Audible=!Tower->Speaker94.Audible;
                Tower->Speaker94.Listen(Heard94,Reed94::InRange(Transit87.reed,!bMorning),!Tuning94);
                return;
            }
            if(Press(EKeys::Tab)||(!Local&&Press(EKeys::E))){
                Tower->Reading98=Tower->Reading97=Tower->Reading96=Tower->Reading95=Tower->Reading94=-1;bOpen=bHide=false;BusScene();Aim();return;
            }
            if(bHide)return;
            if(!Local){
                if(Press(EKeys::G))Guide87(RouteLead89(Errand,ReedBase94+Site,Transit87.x));
                return;
            }
            if(Press(EKeys::G)&&Island94.Current().Rooms==2){
                Guide87(ReedBase94+(Site==1?3:1));return;
            }
            if(Site==4&&Press(EKeys::F)){
                if(!Transit87.reedMoving()&&Transit87.reedUse()){BusScene();WriteCase();Aim();}
                return;
            }
            if(Local->Dial&&(Press(EKeys::Left)||Press(EKeys::Right))){
                Tower->Angle94=Reed94::Turn(Tower->Angle94,Press(EKeys::Right)?1:-1);BusScene();return;
            }
            int Key=Press(EKeys::One)?1:Press(EKeys::Two)?2:Press(EKeys::Three)?3:Press(EKeys::Four)?4:0;
            if(!Key&&Local->Dial&&Press(EKeys::E))Key=Site==7?1:Tower->Angle94+1;
            if(!Key)return;
            if(Island94.Choose(Site,Key,Transit87.reed,!bMorning,Tower->Angle94)){
                if(Island94.Done())Place95::Restore(Island94,"",Dawn95);
                if(!Island94.Done()&&!Island94.ActiveAt(Site)){Tower->Reading98=Tower->Reading97=Tower->Reading96=Tower->Reading95=Tower->Reading94=-1;bOpen=false;}
                BusScene();WriteCase();Aim();
            }else if(Site==4||Site==7){
                if(Site==4&&Key==2)Tower->Angle94=1;
                Message=Site==4?TEXT("Listen closer to the centre of the drowned road."):
                    TEXT("Add the cuts and beats. After three, count from one.");Hold=2.;
            }
            return;
        }
        if(Tower->Reading93>=0){
            const int Site=Tower->Reading93;
            const auto* Local=Beds93.At(Site);
            if(Press(EKeys::Tab)||(!Local&&Press(EKeys::E))){
                Tower->Reading93=-1;Tower->Brake93=false;bOpen=bHide=false;BusScene();Aim();return;
            }
            if(bHide)return;
            if(!Local){
                if(Press(EKeys::G))Guide87(RouteLead89(Errand,MillBase93+Site,Transit87.x));
                return;
            }
            if(Site==4&&Press(EKeys::F)){Tower->Brake93=false;return;}
            if((Site==2||Site==4||Site==5)&&(Press(EKeys::Left)||Press(EKeys::Right))){
                const int Dir93=Press(EKeys::Right)?1:-1;
                if(Site==4){
                    Tower->Brake93=true;
                    Tower->Drum93=(Bed93::Turn(Bed93::Step(Tower->Drum93),Dir93)+.5)/3.;
                }else Tower->Angle93=Bed93::Turn(Tower->Angle93,Dir93);
                BusScene();return;
            }
            int Key=Press(EKeys::One)?1:Press(EKeys::Two)?2:Press(EKeys::Three)?3:Press(EKeys::Four)?4:0;
            if(!Key&&Press(EKeys::E)){
                if(Site==2)Key=Tower->Angle93+1;
                if(Site==4)Key=Bed93::Step(Tower->Drum93)+1;
                if(Site==5)Key=1;
            }
            if(!Key)return;
            if(Beds93.Choose(Site,Key,Tower->Drum93,Tower->Angle93)){
                if(Beds93.Done())Reed94::Restore(Beds93,"",Island94);
                Tower->Brake93=false;
                if(!Beds93.Done()&&!Beds93.ActiveAt(Site)){Tower->Reading93=-1;bOpen=false;}
                BusScene();WriteCase();Aim();
            }else if(Site==4||Site==5){
                Message=Site==4?TEXT("Use the arrows to stop on a phase. E takes a print."):
                    TEXT("Turn the first mark to the second with the arrows.");Hold=2.;
            }
            return;
        }
        if(Tower->Reading92>=0){
            const int Site=Tower->Reading92;
            const auto* Local=Keys92.At(Site);
            if(!bHide&&Heard92>=0&&Press(EKeys::M)){
                Tower->Speaker92.Audible=!Tower->Speaker92.Audible;
                Tower->Speaker92.Listen(Heard92,Key92::InRange(Transit87.ferry),!Tuning92);
                return;
            }
            if(Press(EKeys::Tab)||(!Local&&Press(EKeys::E))){
                Tower->Reading92=-1;bOpen=bHide=false;BusScene();Aim();return;
            }
            if(bHide)return;
            if(!Local){
                if(Press(EKeys::G))Guide87(RouteLead89(Errand,RadioBase92+Site,Transit87.x));
                return;
            }
            if(Local->Dial&&Press(EKeys::F)){
                if(Transit87.depart())WriteCase();
                BusScene();Aim();return;
            }
            if(Local->Dial&&(Press(EKeys::Left)||Press(EKeys::Right))){
                Tower->Band92=Key92::Turn(Tower->Band92,Press(EKeys::Right)?1:-1);
                BusScene();return;
            }
            int Key=Press(EKeys::One)?1:Press(EKeys::Two)?2:Press(EKeys::Three)?3:Press(EKeys::Four)?4:0;
            if(!Key&&Local->Dial&&Press(EKeys::E))Key=Tower->Band92+1;
            if(!Key)return;
            if(Keys92.Choose(Site,Key,Transit87.ferry)){
                if(Keys92.Done())Bed93::Restore(Keys92,"",Beds93);
                Tower->Band92=Keys92.Slot();
                if(!Keys92.Done()&&!Keys92.ActiveAt(Site)){Tower->Reading92=-1;bOpen=false;}
                BusScene();WriteCase();Aim();
            }else if(Local->Dial&&Key==2){
                Message=TEXT("Kitchen out of range. Sail between the orange buoys.");Hold=2.;
            }
            return;
        }
        if(Tower->Reading91>=0){
            const int Site=Tower->Reading91;
            const auto* Local=Shoes91.At(Site);
            if(Press(EKeys::Tab)||(!Local&&Press(EKeys::E))){
                Tower->Reading91=-1;bOpen=bHide=false;BusScene();Aim();return;
            }
            if(bHide)return;
            int Key=Press(EKeys::One)?1:Press(EKeys::Two)?2:Press(EKeys::Three)?3:Press(EKeys::Four)?4:0;
            if(!Local){
                if(Press(EKeys::G))Guide87(RouteLead89(Errand,MarketBase91+Site,Transit87.x));
                return;
            }
            if(Shoes91.Current().Rooms==2&&(Press(EKeys::G)||Key==Local->Count+1)){
                Guide87(MarketBase91+(Site==1?5:1));return;
            }
            if(Site==1&&Key==3&&bMorning){
                Message=TEXT("The gutter is dry. Z changes weather. You can also take another reading.");Hold=3.;return;
            }
            if(Local->Dial&&(Press(EKeys::Left)||Press(EKeys::Right))){
                Tower->Impression91=Sole91::Turn(Tower->Impression91,Press(EKeys::Right)?1:-1);
                BusScene();return;
            }
            if(!Key&&Local->Dial&&Press(EKeys::E))Key=Tower->Impression91+1;
            if(Shoes91.Choose(Site,Key,!bMorning)){
                if(Shoes91.Done())Key92::Restore(Shoes91,"",Keys92);
                Tower->Impression91=Shoes91.Slot();
                if(!Shoes91.Done()&&!Shoes91.ActiveAt(Site)){Tower->Reading91=-1;bOpen=false;}
                BusScene();WriteCase();Aim();
            }
            return;
        }
        if(Tower->Reading90>=0){
            const int Site=Tower->Reading90;
            const auto* Local=Cut90.At(Site);
            if(Press(EKeys::Tab)||(!Local&&Press(EKeys::E))){
                Tower->Reading90=-1;bOpen=bHide=false;BusScene();Aim();return;
            }
            if(bHide)return;
            int Key=Press(EKeys::One)?1:Press(EKeys::Two)?2:Press(EKeys::Three)?3:Press(EKeys::Four)?4:0;
            if(!Local){
                if(Press(EKeys::G))Guide87(RouteLead89(Errand,TramBase90+Site,Transit87.x));
                return;
            }
            if(Local->Dial&&(Press(EKeys::Left)||Press(EKeys::Right))){
                Tower->Frame90=Reel90::Turn(Tower->Frame90,Press(EKeys::Right)?1:-1);
                BusScene();return;
            }
            if(!Key&&Local->Dial&&Press(EKeys::E))Key=Tower->Frame90+1;
            if(Cut90.Choose(Site,Key)){
                if(Cut90.Done())Sole91::Restore(Cut90,"",Shoes91);
                Tower->Frame90=Cut90.Slot();
                if(!Cut90.Done()&&!Cut90.ActiveAt(Site)){Tower->Reading90=-1;bOpen=false;}
                BusScene();WriteCase();Aim();
            }
            return;
        }
        if(Tower->Reading89>=0){
            const int Site=Tower->Reading89;
            const auto* Local=Claim89.At(Site);
            if(Press(EKeys::Tab)||(!Local&&Press(EKeys::E))){
                Tower->Reading89=-1;bOpen=bHide=false;BusScene();Aim();return;
            }
            if(bHide)return;
            int Key=Press(EKeys::One)?1:Press(EKeys::Two)?2:Press(EKeys::Three)?3:Press(EKeys::Four)?4:0;
            if(!Local){
                if(Press(EKeys::G))Guide87(RouteLead89(Errand,BathBase89+Site,Transit87.x));
                return;
            }
            if(Claim89.Current().Rooms==2&&(Key==Local->Count+1||Press(EKeys::G))){
                Guide87(BathBase89+(Site==2?4:2));return;
            }
            if(Local->Dial&&(Press(EKeys::Left)||Press(EKeys::Right))){
                Tower->Heat89=Towel89::Turn(Tower->Heat89,Press(EKeys::Right)?1:-1);
                BusScene();return;
            }
            if(!Key&&Local->Dial&&Press(EKeys::E))Key=Tower->Heat89+1;
            if(Claim89.Choose(Site,Key)){
                if(Claim89.Done())Reel90::Restore(Claim89,"",Cut90);
                Tower->Heat89=Claim89.Slot();
                if(!Claim89.Done()&&!Claim89.ActiveAt(Site)){Tower->Reading89=-1;bOpen=false;}
                BusScene();WriteCase();Aim();
            }
            return;
        }
        if(Tower->Reading88>=0){
            const int Site=Tower->Reading88;
            const auto* Local=Letter88.At(Site);
            if(Press(EKeys::Tab)||(!Local&&Press(EKeys::E))){
                Tower->Reading88=-1;bOpen=bHide=false;BusScene();Aim();return;
            }
            if(bHide)return;
            int Key=Press(EKeys::One)?1:Press(EKeys::Two)?2:Press(EKeys::Three)?3:Press(EKeys::Four)?4:0;
            if(!Local){
                if(Press(EKeys::G))Guide87(RouteLead89(Errand,PostBase88+Site,Transit87.x));
                return;
            }
            if(Letter88.Current().Rooms==2&&(Key==Local->Count+1||Press(EKeys::G))){
                Guide87(PostBase88+(Site==1?2:1));return;
            }
            if(Local->Dial&&(Press(EKeys::Left)||Press(EKeys::Right))){
                Tower->Imprint88=Signature88::Turn(Tower->Imprint88,Press(EKeys::Right)?1:-1);
                BusScene();return;
            }
            if(!Key&&Local->Dial&&Press(EKeys::E))Key=Tower->Imprint88+1;
            if(Letter88.Choose(Site,Key)){
                Tower->Imprint88=Letter88.Slot();
                if(Letter88.Done())Towel89::Restore(Letter88,"",Claim89);
                if(!Letter88.Done()&&!Letter88.ActiveAt(Site)){Tower->Reading88=-1;bOpen=false;}
                BusScene();WriteCase();Aim();
            }
            return;
        }
        if(Tower->Reading87>=0){
            const int Site=Tower->Reading87;
            const auto* Local=Fare87.At(Site);
            if(Press(EKeys::Tab)||(!Local&&Press(EKeys::E))){
                Tower->Reading87=-1;bOpen=bHide=false;BusScene();Aim();return;
            }
            if(bHide)return;
            int Key=Press(EKeys::One)?1:Press(EKeys::Two)?2:Press(EKeys::Three)?3:Press(EKeys::Four)?4:0;
            if(!Local){
                if(Press(EKeys::G))Guide87(RouteLead89(Errand,Site,Transit87.x));
                return;
            }
            if(Fare87.Current().Rooms==2&&(Key==Local->Count+1||Press(EKeys::G))){
                Guide87(Site==3?4:3);return;
            }
            if(Local->Dial&&(Press(EKeys::Left)||Press(EKeys::Right))){
                Tower->Cord87=Window87::Turn(Tower->Cord87,Press(EKeys::Right)?1:-1);
                BusScene();return;
            }
            if(!Key&&Local->Dial&&Press(EKeys::E))Key=Tower->Cord87+1;
            if(Fare87.Choose(Site,Key)){
                Tower->Cord87=Fare87.Slot();
                if(Fare87.Done())Signature88::Restore(Fare87,"",Letter88);
                if(!Fare87.Done()&&!Fare87.ActiveAt(Site)){Tower->Reading87=-1;bOpen=false;}
                BusScene();WriteCase();Aim();
            }
            return;
        }
        if(Tower->Reading86>=0){
            const int Site=Tower->Reading86;
            const auto* Local=Relief.At(Site);
            if(Press(EKeys::Tab)||(!Local&&Press(EKeys::E))){
                Tower->Reading86=-1;bOpen=bHide=false;WardScene();Aim();return;
            }
            if(bHide)return;
            int Key=Press(EKeys::One)?1:Press(EKeys::Two)?2:Press(EKeys::Three)?3:Press(EKeys::Four)?4:0;
            if(!Local){
                if(Press(EKeys::G)&&PendingRide88){Guide86(6);Tower->Connect87=true;return;}
                if(Press(EKeys::G))Guide86(Pending86?Relief.NextSite():(Site+1)%(Ward.access?6:5));
                return;
            }
            if(Relief.Current().Rooms==2&&(Key==Local->Count+1||Press(EKeys::G))){
                Guide86(Site==1?3:1);return;
            }
            if(Local->Dial&&(Press(EKeys::Left)||Press(EKeys::Right))){
                Tower->Channel86=Relief86::Turn(Tower->Channel86,Press(EKeys::Right)?1:-1);
                WardScene();return;
            }
            if(!Key&&Local->Dial&&Press(EKeys::E))Key=Tower->Channel86+1;
            if(Relief.Choose(Site,Key)){
                if(Relief.Done())Window87::Restore(Relief,"",Fare87);
                Tower->Channel86=Relief.Slot();
                if(!Relief.Done()&&!Relief.ActiveAt(Site)){Tower->Reading86=-1;bOpen=false;}
                WardScene();WriteCase();Aim();
            }
            return;
        }
        if(Tower->Reading85>=0){
            const int Site=Tower->Reading85;
            const auto* Local=Roll.At(Site);
            const auto& Page=Roll.Current();
            if(Press(EKeys::Tab)||(!Local&&Press(EKeys::E))){
                Tower->Reading85=-1;bOpen=bHide=false;UpdateStage();Aim();return;
            }
            if(bHide)return;
            int Key=Press(EKeys::One)?1:Press(EKeys::Two)?2:Press(EKeys::Three)?3:Press(EKeys::Four)?4:0;
            if(!Local&&Press(EKeys::G)){
                if(Site==5&&PendingRide88&&!Tower->Afloat){ToDepot87();return;}
                if(Site==5&&Pending86&&!Tower->Afloat){ToHospital();return;}
                Guide85(Roll.Done()?(Site+1)%6:Roll.NextSite());return;
            }
            if(!Local)return;
            if(Page.Rooms==2&&(Key==Local->Count+1||Press(EKeys::G))){
                Guide85(Site==2?3:2);return;
            }
            if(Local->Dial&&(Press(EKeys::Left)||Press(EKeys::Right))){
                Tower->Track85=Manifest85::Turn(Tower->Track85,Press(EKeys::Right)?1:-1);
                WaterScene();return;
            }
            if(!Key&&Local->Dial&&Press(EKeys::E))Key=Tower->Track85+1;
            if(Roll.Choose(Site,Key)){
                if(Roll.Done())Relief86::Restore(Roll,"",Relief);
                Tower->Track85=Roll.Slot();
                if(!Roll.Done()&&!Roll.ActiveAt(Site)){Tower->Reading85=-1;bOpen=false;}
                UpdateStage();WriteCase();Aim();
            }
            return;
        }
        if(Tower->Reading84>=0){
            const int Site=Tower->Reading84;
            const auto* Local=PassengerCase.At(Site);
            const auto& Page=PassengerCase.Current();
            if(Press(EKeys::Tab)||(!Local&&Press(EKeys::E))){
                Tower->Reading84=-1;bOpen=bHide=false;UpdateStage();Aim();return;
            }
            if(bHide)return;
            int Key=Press(EKeys::One)?1:Press(EKeys::Two)?2:Press(EKeys::Three)?3:Press(EKeys::Four)?4:0;
            const bool Other=Local&&Page.Rooms==2;
            if((!Local&&Press(EKeys::G))||(Other&&(Key==Local->Count+1||Press(EKeys::G)))){
                const int Next=Other?(Site==1?2:1):PassengerCase.Done()?(Site+1)%5:PassengerCase.NextSite();
                const auto& To=Passenger84::Stop(Next);
                if(Lift72::Plan(Route,Lift,{Feet.X,Feet.Y},To.Feet,To.Level,Hire)){
                    bToDoor=false;Tower->Detour84=Next;Tower->Reading84=-1;
                    bOpen=false;UpdateStage();Aim();
                }else{Message=TEXT("Step away from the cabinet and try again.");Hold=3;}
                return;
            }
            if(!Local)return;
            if(Local->Dial&&(Press(EKeys::Left)||Press(EKeys::Right))){
                Tower->Aperture84=Passenger84::Turn(Tower->Aperture84,Press(EKeys::Right)?1:-1);
                UpdateStage();return;
            }
            if(!Key&&Local->Dial&&Press(EKeys::E))Key=Tower->Aperture84+1;
            if(PassengerCase.Choose(Site,Key)){
                if(PassengerCase.Done())Manifest85::Restore(PassengerCase,"",Roll);
                Tower->Aperture84=PassengerCase.Slot();
                if(!PassengerCase.Done()&&!PassengerCase.ActiveAt(Site)){Tower->Reading84=-1;bOpen=false;}
                UpdateStage();WriteCase();Aim();
            }
            return;
        }
        if(Tower->Reading83>=0){
            const int Site=Tower->Reading83;
            const auto* Local=Night.At(Site);
            const auto& Page=Night.Current();
            if(Press(EKeys::Tab)||(!Local&&Press(EKeys::E))){
                Tower->Reading83=-1;bOpen=bHide=false;UpdateStage();Aim();return;
            }
            if(bHide)return;
            int Key=Press(EKeys::One)?1:Press(EKeys::Two)?2:Press(EKeys::Three)?3:Press(EKeys::Four)?4:0;
            const bool Other=Local&&Page.Rooms==2;
            if((!Local&&Press(EKeys::G))||(Other&&(Key==Local->Count+1||Press(EKeys::G)))){
                const int Next=Other?(Site==1?2:1):Night.Done()?(Site+1)%4:Night.NextSite();
                const auto& To=Visitor83::Stop(Next);
                if(Lift72::Plan(Route,Lift,{Feet.X,Feet.Y},To.Feet,To.Level,Hire)){
                    bToDoor=false;Tower->Detour83=Next;Tower->Reading83=-1;
                    bOpen=false;UpdateStage();Aim();
                }else{Message=TEXT("Step away from the cabinet and try again.");Hold=3;}
                return;
            }
            if(!Local)return;
            if(Local->Dial&&Press(EKeys::SpaceBar)){
                Tower->Effects.Play(Tower->Minute83);return;
            }
            if(Local->Dial&&(Press(EKeys::Left)||Press(EKeys::Right))){
                Tower->Minute83=Visitor83::Turn(Tower->Minute83,Press(EKeys::Right)?1:-1);
                Tower->Effects.Play(Tower->Minute83);
                UpdateStage();return;
            }
            if(!Key&&Local->Dial&&Press(EKeys::E))Key=Tower->Minute83+1;
            if(Night.Choose(Site,Key)){
                if(Local->Dial)Tower->Effects.Play(Key-1);
                if(Site==2)Tower->Effects.Play(Key==1?3:4);
                if(Site==0&&Night.Log.size()==1)Tower->Effects.Play(5);
                Tower->Minute83=Night.Slot();
                if(Night.Done())Passenger84::Restore(Night,"",PassengerCase);
                if(!Night.Done()&&!Night.ActiveAt(Site)){Tower->Reading83=-1;bOpen=false;}
                UpdateStage();WriteCase();Aim();
            }
            return;
        }
        if(Tower->Reading82>=0){
            const int Site=Tower->Reading82;
            const bool Action=Forward.ActiveAt(Site);
            if(Press(EKeys::Tab)||(!Action&&Press(EKeys::E))){
                Tower->Reading82=-1;bOpen=bHide=false;UpdateStage();Aim();return;
            }
            if(bHide)return;
            const auto& Page=Forward.Current();
            if(!Action){
                if(Press(EKeys::G)){
                    const int Next=Forward.Done()?(Site+1)%3:Page.Site;
                    const auto& To=Forward82::Stop(Next);
                    if(Lift72::Plan(Route,Lift,{Feet.X,Feet.Y},To.Feet,To.Level,Hire)){
                        bToDoor=false;Tower->Detour82=Next;Tower->Reading82=-1;
                        bOpen=false;UpdateStage();Aim();
                    }else{Message=TEXT("Step into the aisle and try again.");Hold=3;}
                }
                return;
            }
            if(Page.Gate&&(Press(EKeys::Left)||Press(EKeys::Right))){
                Tower->Slot82=Forward82::Turn(Tower->Slot82,Press(EKeys::Right)?1:-1);
                UpdateStage();return;
            }
            int Key=Press(EKeys::One)?1:Press(EKeys::Two)?2:Press(EKeys::Three)?3:Press(EKeys::Four)?4:0;
            if(!Key&&Page.Gate&&Press(EKeys::E))Key=Tower->Slot82+1;
            const bool Punch=Page.Gate;
            if(Forward.Choose(Key)){
                if(Forward.Done())Visitor83::Restore(Forward,"",Night);
                Tower->Slot82=Forward.Current().Slot;
                if(!Punch&&Forward.Current().Site!=Site){Tower->Reading82=-1;bOpen=false;}
                UpdateStage();WriteCase();Aim();
            }
            return;
        }
        if(Tower->Reading81>=0){
            const int Site=Tower->Reading81;
            const bool Action=Sounding.ActiveAt(Site);
            if(Press(EKeys::Tab)||(!Action&&Press(EKeys::E))){
                Tower->Reading81=-1;bOpen=bHide=false;UpdateStage();Aim();return;
            }
            if(bHide)return;
            const auto& Page=Sounding.Current();
            if(!Action){
                // After the last answer G here revisits all three traces.
                // G in the street still starts the existing room tour.
                if(Press(EKeys::G)){
                    const int Next=Sounding.Done()?(Site+1)%3:Page.Site;
                    const auto& To=Sounding81::Stop(Next);
                    if(Lift72::Plan(Route,Lift,{Feet.X,Feet.Y},To.Feet,To.Level,Hire)){
                        bToDoor=false;Tower->Detour81=Next;Tower->Reading81=-1;
                        bOpen=false;UpdateStage();Aim();
                    }else{Message=TEXT("Step out into the open and try again.");Hold=3;}
                }
                return;
            }
            if(Page.Dial&&Press(EKeys::SpaceBar)){
                Tower->Harbour.ResetReceiver();UpdateStage();return;
            }
            if(Page.Dial&&(Press(EKeys::Left)||Press(EKeys::Right))){
                Tower->Band81=Sounding81::Turn(Tower->Band81,Press(EKeys::Right)?1:-1);
                UpdateStage();return;
            }
            int Key=Press(EKeys::One)?1:Press(EKeys::Two)?2:Press(EKeys::Three)?3:Press(EKeys::Four)?4:0;
            if(!Key&&Press(EKeys::E))Key=Page.Dial?Tower->Band81+1:Page.Count==1?1:0;
            if(Sounding.Choose(Key)){
                if(Sounding.Done())Forward82::Restore(Sounding,"",Forward);
                Tower->Harbour.ResetReceiver();
                Tower->Band81=Sounding.Current().Band;
                if(Sounding.Current().Site!=Site){Tower->Reading81=-1;bOpen=false;}
                UpdateStage();WriteCase();Aim();
            }
            return;
        }
        if(Tower->Reading80>=0){
            const int Site=Tower->Reading80;
            const bool Action=Needle.ActiveAt(Site);
            if(Press(EKeys::Tab)||(!Action&&Press(EKeys::E))){
                Tower->Reading80=-1;bOpen=bHide=false;Aim();return;
            }
            if(!bHide&&Press(EKeys::N)){
                // The Exchange and the upright each have two older records.
                // At the cot only Sunday's bedside record comes between.
                Tower->Reading80=-1;
                if(Site==1)InspectSunday(1);
                else{
                    if(Site==0)Tower->Reading78=0;
                    else Tower->Reading77=0;
                    Aim();
                }
                return;
            }
            if(Action&&!bHide){
                const int Key=Press(EKeys::One)?1:Press(EKeys::Two)?2:Press(EKeys::Three)?3:
                    Press(EKeys::Four)?4:Press(EKeys::E)&&Needle.Current().Count==1?1:0;
                if(Needle.Choose(Key)){
                    if(Needle.Done())Sounding81::Restore(Needle,"",Sounding);
                    Tower->SyncFitting();
                    if(!Needle.Done()&&Needle.Current().Site!=Site){Tower->Reading80=-1;bOpen=false;}
                    WriteCase();Aim();
                }
            }
            return;
        }
        if(Tower->Reading79>=0){
            const int Site=Tower->Reading79;
            const bool Action=Undertow.ActiveAt(Site);
            if(Press(EKeys::Tab)||(!Action&&Press(EKeys::E))){
                Tower->Reading79=-1;bOpen=bHide=false;UpdateStage();Aim();return;
            }
            if(!Action&&!bHide&&Press(EKeys::G)){
                const auto Other=Undertow79::Stop(1-Site,Lift.SaltOpen);
                if(Lift72::Plan(Route,Lift,{Feet.X,Feet.Y},Other.Feet,0,Hire)){
                    bToDoor=false;Tower->Detour79=1-Site;Tower->Reading79=-1;
                    bOpen=false;UpdateStage();Aim();
                }else{Message=TEXT("Step into the aisle and try again.");Hold=3;}
                return;
            }
            if(!Action||bHide)return;
            const auto& Page=Undertow.Current();
            if(Page.Crank&&(Press(EKeys::Left)||Press(EKeys::Right))){
                Tower->Window79=Undertow79::Turn(Tower->Window79,Press(EKeys::Right)?1:-1);
                UpdateStage();return;
            }
            int Key=Press(EKeys::One)?1:Press(EKeys::Two)?2:Press(EKeys::Three)?3:Press(EKeys::Four)?4:0;
            if(!Key&&Press(EKeys::E))Key=Page.Crank?Tower->Window79+1:Page.Count==1?1:0;
            if(Undertow.Choose(Key)){
                if(Undertow.Done())Needle80::Restore(Undertow,"",Needle);
                Tower->Window79=Undertow.Current().View;
                if(!Undertow.Done()&&Undertow.Current().Site!=Site){Tower->Reading79=-1;bOpen=false;}
                UpdateStage();WriteCase();Aim();
            }
            return;
        }
        if(Tower->Reading78>=0){
            const int Site=Tower->Reading78;
            if(Press(EKeys::Tab)||(!Chime.ActiveAt(Site)&&Press(EKeys::E))){
                Tower->CancelBell();
                Tower->Reading78=-1;bOpen=bHide=false;Aim();return;
            }
            if(!bHide&&Press(EKeys::N)){
                Tower->CancelBell();Tower->Reading78=-1;
                if(Site==0)InspectSunday(0);
                else{Tower->Reading77=1;Aim();}
                return;
            }
            if(!bHide&&Chime.ActiveAt(Site)){
                const int Key=Press(EKeys::One)?1:Press(EKeys::Two)?2:Press(EKeys::Three)?3:
                    Press(EKeys::Four)?4:Press(EKeys::E)&&Chime.Current().Count==1?1:0;
                const bool Practice=Chime.Current().Bell;
                if(Chime.Choose(Key)){
                    if(Chime.Done()){
                        Undertow79::Restore(Chime,"",Undertow);
                        UpdateStage();
                    }
                    if(Practice){
                        const bool Answer=Key!=2||(!Chime.Log.empty()&&Chime.Log[0]=='2');
                        Tower->RingBell(Key,Site,Elapsed,Answer);
                    }else Tower->CancelBell();
                    if(!Chime.Done()&&Chime.Current().Site!=Site){Tower->Reading78=-1;bOpen=false;}
                    RefreshRelays();WriteCase();Aim();
                }
            }
            return;
        }
        if(Tower->Reading77>=0){
            const int Site=Tower->Reading77;
            if(Press(EKeys::Tab)||(!Echo.ActiveAt(Site)&&Press(EKeys::E))){
                Tower->Reading77=-1;bOpen=false;Aim();return;
            }
            if(!bHide&&Press(EKeys::N)){
                Tower->Reading77=-1;
                if(Site==0)InspectSunday(2);
                else{Tower->Reading76=0;Aim();}
                return;
            }
            if(!bHide&&Echo.ActiveAt(Site)){
                const int Key=Press(EKeys::One)?1:Press(EKeys::Two)?2:Press(EKeys::Three)?3:
                    Press(EKeys::Four)?4:Press(EKeys::E)&&Echo.Current().Count==1?1:0;
                if(Echo.Choose(Key)){
                    if(Echo.Done())Chime78::Restore(Echo,"",Chime);
                    if(!Echo.Done()&&Echo.Current().Site!=Site){Tower->Reading77=-1;bOpen=false;}
                    RefreshRelays();UpdateStage();WriteCase();Aim();
                }
            }
            return;
        }
        if(Tower->Reading76>=0){
            const int Site=Tower->Reading76;
            if(Press(EKeys::Tab)||(!Film.ActiveAt(Site)&&Press(EKeys::E))){
                Tower->Reading76=-1;bOpen=false;Aim();return;
            }
            if(!bHide&&Site==0&&Echo.Ready()&&Press(EKeys::N)){
                Tower->Reading76=-1;
                if(Chime.Ready())Tower->Reading78=1;
                else Tower->Reading77=1;
                Aim();return;
            }
            if(!bHide&&Site==3&&Work.Done()&&Press(EKeys::N)){
                Tower->Reading76=-1;Tower->Reading75=0;Aim();return;
            }
            if(!bHide&&Film.ActiveAt(Site)){
                if(Film.Editing()&&(Press(EKeys::Left)||Press(EKeys::Right))){
                    if(Film.Turn(Film.Wheel+(Press(EKeys::Right)?1:-1))){
                        UpdateStage();WriteCase();
                    }
                    return;
                }
                const int Key=Film.Editing()?((Press(EKeys::One)||Press(EKeys::E))?1+Film.Wheel:0):
                    Press(EKeys::One)?1:Press(EKeys::Two)?2:Press(EKeys::Three)?3:
                    Press(EKeys::E)&&Film.Current().Count==1?1:0;
                if(Film.Choose(Key)){
                    if(Film.Done()){
                        Echo77::Restore(Film,"",Echo);
                        RefreshRelays();
                    }
                    if(Film.Current().Site!=Site){Tower->Reading76=-1;bOpen=false;}
                    UpdateStage();WriteCase();Aim();
                }
            }
            return;
        }
        if(Tower->Reading75>=0){
            const int Site=Tower->Reading75;
            if(Press(EKeys::Tab)||(!Work.ActiveAt(Site)&&Press(EKeys::E))){
                Tower->Reading75=-1;bOpen=false;Aim();return;
            }
            if(!bHide&&Site==0&&(Film.ActiveAt(3)||Film.Done())&&Press(EKeys::N)){
                Tower->Reading75=-1;Tower->Reading76=3;Aim();return;
            }
            if(!bHide&&Work.ActiveAt(Site)){
                const int Key=Press(EKeys::One)?1:Press(EKeys::Two)?2:Press(EKeys::Three)?3:
                    Press(EKeys::Four)?4:Press(EKeys::E)&&Work.Current().Count==1?1:0;
                if(Work.Choose(Key)){
                    if(Work.Done()){House76::Restore(Work,"",0,Film);UpdateStage();}
                    if(Work.Current().Site!=Site){Tower->Reading75=-1;bOpen=false;}
                    WriteCase();Aim();
                }
            }
            return;
        }
        if(!bHide&&Tower->Review.Reading>=0&&Needle.Ready()&&Press(EKeys::N)){
            Tower->Reading80=Tower->Review.Reading;
            Tower->Review.Leave();Aim();return;
        }
        if(!bHide&&Tower->Review.Reading==0&&Chime.Ready()&&Press(EKeys::N)){
            Tower->Review.Leave();Tower->Reading78=0;Aim();return;
        }
        const bool MusicRoom=Tower->Review.Reading==2&&Errand.Closed();
        if(!bHide&&MusicRoom&&Echo.Ready()&&Press(EKeys::N)){
            Tower->Review.Leave();Tower->Reading77=0;Aim();return;
        }
        auto& Call=Errand.Late;
        if(!bHide&&MusicRoom&&!Call.Done()&&!Press(EKeys::Tab)){
            const int Button=Press(EKeys::One)?1:Press(EKeys::Two)?2:Press(EKeys::Three)?3:
                Call.Open()&&Press(EKeys::E)&&Call.Show(Tower->Duty,Errand.Leaving()).Count==1?1:0;
            if(Button&&Call.Choose(Tower->Duty,Button)){
                if(Call.Done())Register75::Restore(Call,"",Work);
                RefreshRelays();WriteCase();Aim();return;
            }
            if(Call.Open())return;
        }
        if(Press(EKeys::Tab)||(Tower->Review.Reading>=0&&Press(EKeys::E))){
            Tower->Review.Leave();
            bOpen=false;Tape->Stop();Aim();return;
        }
        if(Tower->Review.Reading>=0)return;
        if(!bHide&&Tower->Duty.Filed&&!Errand.Started()&&Press(EKeys::One)){
            if(Errand.Begin(Tower->Duty)){
                Tower->Guide={};bOpen=false;Tower->Review={};
                WriteCase();Aim();
            }
            return;
        }
        if(!bHide&&Errand.Active()){
            if(Errand.OnStrip()&&(Press(EKeys::Left)||Press(EKeys::Right))){
                if(Errand.Slide(Errand.Tick+(Press(EKeys::Left)?-1:1)))Hold=0;
                Tower->Counter.Update(true,Errand.Tick,Errand.Stamp,Elapsed);
                return;
            }
            const int Reply=Press(EKeys::One)?1:Press(EKeys::Two)?2:Press(EKeys::Three)?3:
                Press(EKeys::Four)?4:Errand.Current().Count==1&&Press(EKeys::E)?1:0;
            const auto From=Errand.Current().At;
            if(Errand.Answer(Reply)){
                bOpen=Errand.Closed()||From==Errand.Current().At;
                Tower->Counter.Update(bOpen&&Errand.OnStrip(),Errand.Tick,Errand.Stamp,Elapsed);
                RefreshRelays();WriteCase();Aim();
            }else if(Errand.OnStrip()&&Reply==3){
                Message=TEXT("Slide the strip until the brass holes line up.");Hold=3;
            }
            return;
        }
        if(Press(EKeys::M)){Speak(true);return;}
        if(bHide)return;
        if(Line.Voice<0){
            if(Press(EKeys::Q)){Clock.Next();Monitor();return;}
            if(Press(EKeys::SpaceBar)){Clock.Toggle();Monitor();return;}
            if(Press(EKeys::Left)||Press(EKeys::Right)){
                Clock.Seek(Clock.Position+(Press(EKeys::Left)?-1.:1.));
                Monitor();return;
            }
        }
        int Key=Press(EKeys::One)?1:Press(EKeys::Two)?2:Press(EKeys::Three)?3:
            Press(EKeys::Four)?4:Press(EKeys::Five)?5:0;
        if(Line.Count==1&&Press(EKeys::E))Key=1;
        const int To=GannetService::Pick(Index,Key);
        if(To!=Index){
            History.AppendChar(TCHAR(48+Key));Index=To;
            const auto& Next=GannetService::Lines[To];
            bOpen=Next.Count==0 || (Line.X==Next.X&&Line.Y==Next.Y&&Line.Trip==Next.Trip);
            if(Next.Trip>=36)RefreshRelays();
            WriteCase();Aim();Speak();
        }
        return;
    }
    if(Tower->OnRoute){
        const bool Go=Press(EKeys::G);
        if(Press(EKeys::C)&&Transit87.onboard())Tower->Chase87=!Tower->Chase87;
        if(Go&&Transit87.target>=0){Transit87.cancel();if(Errand.Started())WriteCase();Aim();return;}
        const int Here87=Transit87.station();
        const auto* InquiryHere98=Margin98::Inspect(Proof98,Here87);
        const auto* StepsHere99=Present100::Find(Proof98,Here87);
        const bool LeadHere88=StepsHere99&&StepsHere99->Options[0].Code?true:InquiryHere98&&InquiryHere98->Options[0].Code?true:RillStop98(Here87)?Proof98.ActiveAt(Here87-RillBase98):
            SoundStop97(Here87)?CallSheet97.ActiveAt(Here87-SoundBase97):
            CourtStop96(Here87)?Morning96.ActiveAt(Here87-CourtBase96):
            LaneStop95(Here87)?Dawn95.ActiveAt(Here87-LaneBase95):
            ReedStop94(Here87)?Island94.ActiveAt(Here87-ReedBase94):
            MillStop93(Here87)?Beds93.ActiveAt(Here87-MillBase93):
            RadioStop92(Here87)?Keys92.ActiveAt(Here87-RadioBase92):
            MarketStop91(Here87)?Shoes91.ActiveAt(Here87-MarketBase91):
            TramStop90(Here87)?Cut90.ActiveAt(Here87-TramBase90):
            BathStop89(Here87)?Claim89.ActiveAt(Here87-BathBase89):
            MailStop88(Here87)?Letter88.ActiveAt(Here87-PostBase88):
            FareStop87(Here87)&&Fare87.ActiveAt(Here87);
        if((FareStop87(Here87)||MailStop88(Here87)||BathStop89(Here87)||TramStop90(Here87)||RillStop98(Here87)||SoundStop97(Here87)||CourtStop96(Here87)||LaneStop95(Here87)||ReedStop94(Here87)||MillStop93(Here87)||RadioStop92(Here87)||MarketStop91(Here87))&&(Press(EKeys::E)||(Go&&LeadHere88))){
            Inspect87(Here87);return;
        }
        const bool WasMoving=Transit87.moving(),WasOnLine90=Transit87.tramMoving();
        const int WasLifts93=MillLifts93();
        const bool WasLaunch97=Transit87.launchMoving(),WasReed94=Transit87.reedMoving(),WasSailing92=Transit87.ferryMoving(),WasRising89=Transit87.rising(),WasFreight91=Transit87.marketRising();
        const int Floor89=Press(EKeys::Zero)?0:Press(EKeys::One)?1:-1;
        const int Floor96=Press(EKeys::Two)?2:Floor89;
        if(Go)Transit87.guide(RouteLead89(Errand,Here87,Transit87.x));
        else if(Floor89>=0&&Transit87.rillInside()){
            if(!Transit87.rillFloor(Floor89)){
                Message=Transit87.rillRising()?TEXT("Lift in motion."):TEXT("Already here.");Hold=2.;
            }
        }else if(Press(EKeys::E)&&Transit87.rillInside()){
            Message=Transit87.rillRising()?TEXT("Wait for the gate."):TEXT("0    Night press     1    Type loft and pool");Hold=2.;
        }else if(Press(EKeys::E)&&Transit87.rillCall()){
            Transit87.rillSummon();
            Message=Transit87.rillRising()?TEXT("Lift called. Stand clear."):TEXT("Walk in and select 0 or 1.");Hold=2.;
        }else if(Floor96>=0&&Transit87.towerInside()){
            if(!Transit87.towerFloor(Floor96)){
                Message=Transit87.towerRising()?TEXT("Lift in motion."):TEXT("Already here.");Hold=2.;
            }
        }else if(Press(EKeys::E)&&Transit87.towerInside()){
            Message=Transit87.towerRising()?TEXT("Wait for the gate."):TEXT("0    Lobby     1    Alterations     2    Flat 2B");Hold=2.;
        }else if(Press(EKeys::E)&&Transit87.towerCall()){
            Transit87.towerSummon();
            Message=Transit87.towerRising()?TEXT("Lift called. Wait for the gate."):TEXT("Walk in and select 0, 1 or 2.");Hold=2.;
        }
        else if(Floor89>=0&&Transit87.worksInside()>=0){
            if(!Transit87.worksFloor(Floor89)){
                Message=Transit87.worksRising(Transit87.worksInside())?TEXT("Lift in motion."):TEXT("Already here.");
                Hold=2.;
            }
        }else if(Press(EKeys::E)&&Transit87.worksInside()>=0){
            Message=Transit87.worksRising(Transit87.worksInside())?TEXT("Wait for the gate."):TEXT("0    Street     1    Glass bridge");Hold=2.;
        }else if(Press(EKeys::E)&&Transit87.worksCall()>=0){
            const int Side93=Transit87.worksCall();
            Transit87.worksSummon();
            Message=Transit87.worksRising(Side93)?TEXT("Lift called. Wait for the gate."):TEXT("Step inside. 0 for street, 1 for the bridge.");Hold=2.;
        }else if(Floor89>=0&&Transit87.marketInside()){
            if(!Transit87.marketFloor(Floor89)){
                Message=Transit87.marketRising()?TEXT("Freight lift in motion."):TEXT("Already on this floor.");
                Hold=2.;
            }
        }else if(Press(EKeys::E)&&Transit87.marketInside()){
            Message=Transit87.marketRising()?TEXT("Doors open on arrival."):TEXT("0    Fish hall      1    Repairs below");
            Hold=2.;
        }else if(Press(EKeys::E)&&Transit87.marketCall()){
            Transit87.marketSummon();
            Message=Transit87.marketRising()?TEXT("Freight lift called. Stand back."):TEXT("Step inside. 0 for fish, 1 for repairs.");
            Hold=2.;
        }else if(Floor89>=0&&Transit87.inside()){
            if(!Transit87.floor(Floor89)){
                Message=Transit87.rising()?TEXT("The lift is moving."):TEXT("Already on this floor.");
                Hold=2.;
            }
        }else if(Press(EKeys::E)&&Transit87.inside()){
            Message=Transit87.rising()?TEXT("Doors open on arrival."):TEXT("0   Reception     1   Service rooms");
            Hold=2.;
        }else if(Press(EKeys::E)&&Transit87.atLift()){
            if(!Transit87.summon()){
                Message=Transit87.rising()?TEXT("The lift is moving."):TEXT("Step up to the lift doors.");
            }else Message=Transit87.rising()?TEXT("Lift called."):TEXT("The lift is here. Step inside.");
            Hold=2.;
        }
        else if(Press(EKeys::F)){
            if(Transit87.x>1148.78){
                Message=TEXT("The Kite docks west at 1096 m. E calls the service lift at 1186 m.");Hold=3.;
            }else if(Transit87.x>960.78){
                if(Transit87.launchUse())Message=Transit87.launchMoving()?TEXT("Kite under way."):TEXT("Board through the centre gate.");
                else Message=TEXT("Wait at either landing or move clear of the doors.");
                Hold=2.;
            }else if(Transit87.x>=623.){
                if(Transit87.reedUse())Message=Transit87.reedMoving()?TEXT("Route Four is under way."):TEXT("Board through the centre doors.");
                else Message=TEXT("Wait at the stop or step clear of the doors.");
                Hold=2.;
            }else if(Transit87.onboard()){
                if(!Transit87.depart()){
                    Message=TEXT("Step clear of the doors and wait for the vehicle to stop.");Hold=2.;
                }
            }else{
                if(Transit87.x>=545.){
                    Message=TEXT("E calls either lift. The upper bridge connects the two buildings.");
                }else if(Transit87.x>=422.){
                    if(Transit87.call())Message=Transit87.ferryMoving()?TEXT("The Linnet is on her way."):
                        TEXT("Walk aboard through the gate. F to sail.");
                    else Message=AtStop87(Transit87)?TEXT("Wait for the launch to berth."):
                        TEXT("Call the Linnet at Mariner Pier or Anchor House.");
                }else if(Transit87.x>=358.){
                    Message=TEXT("Tram west of the market. E calls the freight lift.");
                }else if(Transit87.x>=258.){
                    if(Transit87.call())Message=Transit87.tramMoving()?TEXT("Car 12 requested. Wait on the platform."):
                        TEXT("Walk through the centre doors. F to depart.");
                    else Message=AtStop87(Transit87)?TEXT("Car 12 is on its way."):
                        TEXT("Call the tram beside the clock or opposite the Cameo.");
                }else if(Transit87.call())Message=Transit87.moving()?TEXT("Bus requested. Wait on the platform."):
                    TEXT("The bus is here. Walk through the open doors.");
                else if(AtStop87(Transit87))Message=TEXT("The bus is in transit.");
                else if(Transit87.x>=212.)Message=TEXT("E calls the lift at the back of the hall. T returns to the quay.");
                else if(Transit87.x>=164.)Message=TEXT("The bus stop is west of the post office. T guides you back to the quay.");
                else Message=TEXT("Call the bus beside the platform sign.");
                Hold=2.;
            }
        }
        float MouseX87=0.f,MouseY87=0.f;
        PC->GetInputMouseDelta(MouseX87,MouseY87);
        Heading+=.14f*MouseX87+(Down(EKeys::Right)-Down(EKeys::Left))*111.f*Dt;
        Pitch=FMath::Clamp(Pitch-.14f*MouseY87+(Down(EKeys::Up)-Down(EKeys::Down))*81.f*Dt,-74.f,68.f);
        const auto Walk87=FRotator(0,Heading,0).RotateVector(
            FVector(Down(EKeys::W)-Down(EKeys::S),Down(EKeys::D)-Down(EKeys::A),0)
        ).GetSafeNormal()*(Dt*(Down(EKeys::LeftShift)>0?4.2f:2.24f));
        const bool Manual=!Walk87.IsNearlyZero();
        const int Request=Transit87.target;
        const double PriorLaunch97=Transit87.launch,PriorReed94=Transit87.reed;
        const bool Aboard97=Transit87.launchAboard(),Aboard94=Transit87.reedAboard(),OnBoat92=Transit87.onFerry(),OnBus87=Transit87.onboard(),OnTram90=Transit87.onTram();
        const double PriorX=Transit87.x,PriorZ=Transit87.z,PriorProgress=Transit87.progress,PriorRail90=Transit87.rail,PriorBoat92=Transit87.ferry;
        Transit87.tick(Dt,Walk87.X,Walk87.Y);
        // Subtract the carriage movement. Only the passenger's own steps drive the camera.
        const double Across=Transit87.x-PriorX-(Aboard97?Transit87.launch-PriorLaunch97:Aboard94?Transit87.reed-PriorReed94:OnBoat92?Transit87.ferry-PriorBoat92:OnTram90?Transit87.rail-PriorRail90:OnBus87?144.*(Transit87.progress-PriorProgress):0.);
        const double Along=Transit87.z-PriorZ;
        const double Moved=std::sqrt(Across*Across+Along*Along);
        Bob+=float(Moved*3.7);
        if(Manual||!Transit87.onboard())Tower->Chase87=false;
        const bool FaceDoors89=(Transit87.rillInside()&&Transit87.rillRising())||(Transit87.towerInside()&&Transit87.towerRising())||(Transit87.worksInside()>=0&&Transit87.worksRising(Transit87.worksInside()))||(Transit87.inside()&&Transit87.rising())||(Transit87.marketInside()&&Transit87.marketRising());
        if(!Manual&&Request>=0&&(Moved>.0001||FaceDoors89)){
            const double GoalAngle=FaceDoors89?90.:FMath::RadiansToDegrees(FMath::Atan2(Along,Across));
            Heading+=float(FMath::Clamp(FMath::UnwindDegrees(GoalAngle-double(Heading)),-191.*Dt,191.*Dt));
            Pitch*=1-FMath::Min(1.f,6*Dt);
        }
        if(Transit87.exit){
            Feet=FVector(Window87::Berth.X,Window87::Berth.Y+100.*FMath::Clamp(Transit87.z,-.70,.70),0.);
            Tower->Ramp87=Joint87-Feet.X;
            Tower->Slip87=Window87::Berth.Y+100.*Transit87.z-Feet.Y;
            Tower->OnRoute=Tower->Chase87=false;
            Transit87.reset();Transit87.wet=!bMorning;Heading=180;Pitch=0;
            if(Errand.Started())WriteCase();
            BusScene();Aim();return;
        }
        if(!Manual&&Request>=0&&Transit87.target<0&&Transit87.station()==Request){
            Inspect87(Request);
            if(Errand.Started())WriteCase();
            return;
        }
        if((Go||(Manual&&Request>=0&&Transit87.target<0)||WasLaunch97!=Transit87.launchMoving()||WasReed94!=Transit87.reedMoving()||WasLifts93!=MillLifts93()||WasSailing92!=Transit87.ferryMoving()||WasFreight91!=Transit87.marketRising()||WasOnLine90!=Transit87.tramMoving()||WasMoving!=Transit87.moving()||WasRising89!=Transit87.rising())&&Errand.Started())WriteCase();
        BusScene();Aim();return;
    }
    if(Tower->Indoors){
        const bool Go=Press(EKeys::G);
        if(Go&&Ward.target>=0){Ward.cancel();Aim();return;}
        const int Here86=Ward.station();
        if(Here86>=0&&(Press(EKeys::E)||(Go&&Relief.ActiveAt(Here86)))){
            Inspect86(Here86);return;
        }
        if(Go){
            if(PendingRide88){Ward.guide(6);Tower->Connect87=true;}
            else if(Pending86)Ward.guide(Relief.NextSite());
            else Ward.guide((Here86+1)%(Ward.access?6:5));
        }
        const int Floor86=Press(EKeys::Zero)?0:Press(EKeys::One)?1:Press(EKeys::Two)?2:-1;
        const bool Riding86=Ward.moving();
        if(Floor86>=0&&Ward.inside()){
            if(!Ward.request(Floor86)){
                Message=Ward.moving()?TEXT("The service lift is moving."):TEXT("Already on this floor.");
                Hold=2.;
            }
        }else if(Press(EKeys::F)||Press(EKeys::E)){
            if(Ward.call()){
                Message=Ward.moving()?TEXT("Service lift called."):Ward.inside()?
                    TEXT("Choose a floor with 0, 1 or 2."):TEXT("The lift is here. Step inside.");
            }else if(AtLock86(Ward)){
                Message=Relief.Ready()?TEXT("The laundry is locked. Follow the lead with G."):
                    TEXT("Night Service    /    Staff key required");
            }else Message=Ward.moving()?TEXT("Service lift in transit."):
                TEXT("The service lift is at the back of the main corridor.");
            Hold=2.;
        }
        float MouseX86=0.f,MouseY86=0.f;
        PC->GetInputMouseDelta(MouseX86,MouseY86);
        Heading+=.14f*MouseX86+(Down(EKeys::Right)-Down(EKeys::Left))*111.f*Dt;
        Pitch=FMath::Clamp(Pitch-.14f*MouseY86+(Down(EKeys::Up)-Down(EKeys::Down))*81.f*Dt,-74.f,68.f);
        const auto Walk86=FRotator(0,Heading,0).RotateVector(
            FVector(Down(EKeys::W)-Down(EKeys::S),Down(EKeys::D)-Down(EKeys::A),0)
        ).GetSafeNormal()*(Dt*(Down(EKeys::LeftShift)>0?4.2f:2.24f));
        const bool Manual=!Walk86.IsNearlyZero();
        const int Request=Ward.target;
        const double PriorX=Ward.x,PriorZ=Ward.z;
        Ward.tick(Dt,Walk86.X,Walk86.Y);
        const double Across=Ward.x-PriorX,Along=Ward.z-PriorZ;
        const double Moved=std::sqrt(Across*Across+Along*Along);
        Bob+=float(Moved*3.7);
        if(!Manual&&Request>=0&&(Moved>.0001||Ward.inside())){
            // Face the doors before stepping out of a guided ride.
            const double GoalAngle=Ward.moving()&&Ward.inside()?-90.:
                FMath::RadiansToDegrees(FMath::Atan2(Along,Across));
            Heading+=float(FMath::Clamp(FMath::UnwindDegrees(GoalAngle-double(Heading)),-191.*Dt,191.*Dt));
            Pitch*=1-FMath::Min(1.f,6*Dt);
        }
        if(Ward.exit){
            Feet=FVector(Relief86::Berth.X+100.*Ward.x,Relief86::Berth.Y,0.);
            Tower->Ramp85=1181.-Feet.Y;
            Tower->Lateral86=0.;Tower->Indoors=false;
            Ward.reset();Tower->SyncAccess86();Heading=-90;Pitch=0;
            if(Errand.Started())WriteCase();
            if(Tower->Connect87&&PendingRide88&&!Manual){Tower->Connect87=false;ToDepot87();return;}
            WardScene();Aim();return;
        }
        if(!Manual&&Request>=0&&Ward.target<0&&Ward.station()==Request){
            Inspect86(Request);
            if(Errand.Started())WriteCase();
            return;
        }
        if(Riding86!=Ward.moving()&&Errand.Started())WriteCase();
        WardScene();Aim();return;
    }
    const bool Pending85=Roll.Ready()&&!Roll.Done();
    if(Tower->Afloat){
        if(Press(EKeys::N)&&Roll.Ready()){
            Crossing.cancel();Tower->FilmNotes=true;bOpen=true;bHide=false;Aim();return;
        }
        const bool Go=Press(EKeys::G);
        if(Press(EKeys::C)&&Crossing.onboard())Tower->Chase85=!Tower->Chase85;
        if(Go&&Crossing.target>=0){Crossing.cancel();Aim();return;}
        const int Current85=Crossing.station();
        if(Current85>=0&&Roll.Ready()&&(Press(EKeys::E)||(Go&&Roll.ActiveAt(Current85)))){
            Inspect85(Current85);return;
        }
        if(Press(EKeys::T)||Go){
            Crossing.guide(!Go||!Pending85?5:Roll.NextSite());
        }else if(Press(EKeys::F)){
            if(!Crossing.onboard())Crossing.guide(5);
            else if(!Crossing.depart()){
                Message=TEXT("Step inside the cabin and wait for the doors to open.");Hold=2.;
            }else if(Errand.Started())WriteCase();
        }
        float MouseX85=0,MouseY85=0;
        PC->GetInputMouseDelta(MouseX85,MouseY85);
        Heading+=.14f*MouseX85+(Down(EKeys::Right)-Down(EKeys::Left))*111.f*Dt;
        Pitch=FMath::Clamp(Pitch-.14f*MouseY85+(Down(EKeys::Up)-Down(EKeys::Down))*81.f*Dt,-74.f,68.f);
        const auto Walk85=FRotator(0,Heading,0).RotateVector(
            FVector(Down(EKeys::W)-Down(EKeys::S),Down(EKeys::D)-Down(EKeys::A),0)
        ).GetSafeNormal()*(Dt*(Down(EKeys::LeftShift)>0?4.2f:2.24f));
        const bool Manual=!Walk85.IsNearlyZero();
        const bool WasMoving=Crossing.moving();
        const double PriorX=Crossing.x,PriorD=Crossing.z-22.*Crossing.progress;
        const int Request=Crossing.target;
        Crossing.tick(Dt,Walk85.X,Walk85.Y);
        const double Across=Crossing.x-PriorX,Along=Crossing.z-22.*Crossing.progress-PriorD;
        const double Moved=std::sqrt(Across*Across+Along*Along);
        Bob+=float(Moved*3.7);
        if(Manual||!Crossing.onboard())Tower->Chase85=false;
        if(!Manual&&Request>=0&&Moved>.0001){
            const double GoalAngle=FMath::RadiansToDegrees(FMath::Atan2(Along,Across));
            Heading+=float(FMath::Clamp(FMath::UnwindDegrees(GoalAngle-double(Heading)),-191.*Dt,191.*Dt));
            Pitch*=1-FMath::Min(1.f,6*Dt);
        }
        if(Crossing.exit){
            Feet=FVector(12390.+100.*Crossing.x,Manifest85::Berth.Y,0.);
            Tower->Ramp85=1181.-Feet.Y;
            Tower->Afloat=Tower->Chase85=false;
            Crossing.reset();Heading=-90;Pitch=0;
            if(Errand.Started())WriteCase();
            WaterScene();
            if(Request==5&&Roll.Ready())Inspect85(5);
            else Aim();
            return;
        }
        if(WasMoving!=Crossing.moving()&&Errand.Started())WriteCase();
        if(!Manual&&Request>=0&&Crossing.target<0&&Crossing.station()==Request&&Roll.Ready()){
            Inspect85(Request);
            if(Errand.Started())WriteCase();
            return;
        }
        WaterScene();Aim();return;
    }
    const bool Gate87=!bDriving&&!Lift.Riding&&!Lift.Level&&Window87::AtGate(Feet.X,Feet.Y);
    if(Gate87&&(Press(EKeys::E)||Press(EKeys::F)||(Press(EKeys::G)&&!Route.Active&&Fare87.Ready()))){
        Enter87(Press(EKeys::G)?RouteLead89(Errand,-1,Transit87.x):-1);
        return;
    }
    const bool Gate86=!bDriving&&!Lift.Riding&&!Lift.Level&&Relief86::AtGate(Feet.X,Feet.Y);
    if(Gate86&&(Press(EKeys::E)||Press(EKeys::F)||(Press(EKeys::G)&&!Route.Active&&Relief.Ready()))){
        if(Press(EKeys::G)&&PendingRide88){ToDepot87();return;}
        Enter86(Press(EKeys::G)?Relief.NextSite():-1);
        return;
    }
    const bool Gate85=!bDriving&&!Lift.Riding&&!Lift.Level&&Manifest85::AtGate(Feet.X,Feet.Y);
    if(Gate85&&(Press(EKeys::E)||Press(EKeys::F)||(Press(EKeys::G)&&!Route.Active&&Roll.Ready()))){
        if(Press(EKeys::G)&&PendingRide88){ToDepot87();return;}
        if(Press(EKeys::G)&&Pending86)ToHospital();
        else if(Press(EKeys::G))Board85(Roll.NextSite());
        else if(Press(EKeys::E)&&Roll.Ready()&&Roll.Current().Decision)Inspect85(5);
        else Board85(-1);
        return;
    }
    if(Press(EKeys::T)){
        Tower->Guide={};GannetService::Berth(Hire,0);PoseCar();
        if(!bDriving&&!Lift.Level&&!Lift.Riding&&Drive69::Blocks(Hire,Feet.X,Feet.Y))Feet=FVector(130,-255,0);
        Message=TEXT("Car returned to Gannet. Case retained.");Hold=3;
        if(Errand.Started())WriteCase();
        Aim();return;
    }
    const GannetService::FStep68 P{Feet.X,Feet.Y};
    const bool Follow=Errand.Active();
    const auto Here74=Follow?Errand.Current().At:Pier74::Site::Nell;
    const bool Ready=Follow?Pier74::Near(Here74,P,Lift.Level,Lift.Riding!=0,bDriving):
        !Lift.Riding&&GannetService::CanSpeak(Index,Hire,bDriving,P,Lift.Level);
    const int Dest=Follow?Pier74::Destination(Here74,Hire):GannetService::Destination(Line,Hire);
    const bool Guide=Press(EKeys::G);
    if(Press(EKeys::F)){Door();return;}
    if(Guide&&Route.Active){Tower->Guide={};return;}
    if(!bDriving&&!Lift.Riding&&Lift72::Near(P)){
        const int Requested=Press(EKeys::Zero)?0:Press(EKeys::One)?1:Press(EKeys::Two)?2:Press(EKeys::Three)?3:-1;
        if(Requested>=0&&Lift72::Inside(P)){
            Route={};
            if(!Lift72::Request(Lift,P,Requested)){Message=TEXT("Already here.");Hold=1;}
            return;
        }
        if(Press(EKeys::E)&&(!Ready||(!Line.Count&&!Follow))&&!Lift72::Inside(P)&&!Lift72::Open(Lift,Lift72::Near(P))){
            Route={};
            if(Lift72::Request(Lift,P,Lift.Level)){Message=TEXT("Lift called.");Hold=2;}
            return;
        }
    }
    const bool Review=Tower->Touring();
    const bool Pending84=PassengerCase.Ready()&&!PassengerCase.Done();
    const int Site84=Passenger84::Near(P,Lift.Level,Lift.Riding!=0,bDriving);
    const auto Inspect84=[&](int Site){
        Tower->Guide={};Tower->Reading83=Tower->Reading82=Tower->Reading81=Tower->Reading80=Tower->Reading79=Tower->Reading78=-1;
        Tower->Reading77=Tower->Reading76=Tower->Reading75=-1;
        Tower->Reading84=Site;Tower->Aperture84=PassengerCase.Slot();
        Tower->Review.Leave();bOpen=true;bHide=false;Heading=Site==1?0:Site>=3?90:180;Pitch=0;UpdateStage();Aim();
    };
    if(Site84>=0&&PassengerCase.Ready()&&(Site84!=4||PassengerCase.Current().Decision)&&(Press(EKeys::E)||(Guide&&PassengerCase.ActiveAt(Site84)))){
        Inspect84(Site84);return;
    }
    const bool Pending83=Night.Ready()&&!Night.Done();
    const int Site83=Visitor83::Near(P,Lift.Level,Lift.Riding!=0,bDriving);
    const auto Inspect83=[&](int Site){
        Tower->Guide={};Tower->Reading82=Tower->Reading81=Tower->Reading80=Tower->Reading79=Tower->Reading78=-1;
        Tower->Reading77=Tower->Reading76=Tower->Reading75=-1;
        Tower->Reading83=Site;Tower->Minute83=Night.Slot();
        Tower->Review.Leave();bOpen=true;bHide=false;Heading=Site==0?0:90;Pitch=0;UpdateStage();Aim();
    };
    if(Site83>=0&&Night.Ready()&&(Press(EKeys::E)||(Guide&&Night.ActiveAt(Site83)))){
        Inspect83(Site83);return;
    }
    const bool Pending82=Forward.Ready()&&!Forward.Done();
    const int Site82=Forward82::Near(P,Lift.Level,Lift.Riding!=0,bDriving);
    const auto Inspect82=[&](int Site){
        Tower->Guide={};Tower->Reading81=Tower->Reading80=Tower->Reading79=Tower->Reading78=-1;
        Tower->Reading77=Tower->Reading76=Tower->Reading75=-1;
        Tower->Reading82=Site;Tower->Slot82=Forward.Current().Slot;
        Tower->Review.Leave();bOpen=true;bHide=false;Heading=Site==1?90:-90;Pitch=0;UpdateStage();Aim();
    };
    if(Site82>=0&&Forward.Ready()&&(Press(EKeys::E)||(Guide&&Forward.ActiveAt(Site82)))){
        Inspect82(Site82);return;
    }
    const bool Pending81=Sounding.Ready()&&!Sounding.Done();
    const int Site81=Sounding81::Near(P,Lift.Level,Lift.Riding!=0,bDriving);
    const auto Inspect81=[&](int Site){
        Tower->Guide={};Tower->Reading80=Tower->Reading79=Tower->Reading78=-1;
        Tower->Reading77=Tower->Reading76=Tower->Reading75=-1;
        Tower->Reading81=Site;Tower->Band81=Sounding.Current().Band;
        Tower->Review.Leave();bOpen=true;bHide=false;Heading=90;Pitch=0;UpdateStage();Aim();
    };
    if(Site81>=0&&Sounding.Ready()&&(Press(EKeys::E)||(Guide&&Sounding.ActiveAt(Site81)))){
        Inspect81(Site81);return;
    }
    const bool Pending80=Needle.Ready()&&!Needle.Done();
    const int Site80=Needle80::Near(P,Lift.Level,Lift.Riding!=0,bDriving);
    const auto Inspect80=[&](int Site){
        Tower->Guide={};Tower->Reading79=Tower->Reading78=Tower->Reading77=Tower->Reading76=Tower->Reading75=-1;
        Tower->Review.Visit(Site);Tower->Review.Leave();
        Tower->Reading80=Site;
        bOpen=true;bHide=false;Heading=Site==0?-90:90;Pitch=0;Aim();
    };
    if(Site80>=0&&Needle.Ready()&&(Press(EKeys::E)||(Guide&&Needle.ActiveAt(Site80)))){
        Inspect80(Site80);return;
    }
    const bool Pending79=Undertow.Ready()&&!Undertow.Done();
    const int Site79=Undertow79::Near(P,Lift.Level,Lift.Riding!=0,bDriving,Lift.SaltOpen);
    const auto Inspect79=[&](int Site){
        Tower->Guide={};Tower->Reading78=Tower->Reading77=Tower->Reading76=Tower->Reading75=-1;
        Tower->Reading79=Site;Tower->Window79=Undertow.Ready()?Undertow.Current().View:0;
        if(Undertow.Ready()&&!Undertow.Done())Tower->LoadGlass();
        Tower->Review.Leave();bOpen=true;bHide=false;Heading=-90;Pitch=0;UpdateStage();Aim();
    };
    if(Site79>=0&&(Press(EKeys::E)||(Guide&&Undertow.ActiveAt(Site79)))){
        Inspect79(Site79);return;
    }
    const bool Pending78=Chime.Ready()&&!Chime.Done();
    const int Site78=Chime78::Near(P,Lift.Level,Lift.Riding!=0,bDriving,Lift.CinemaOpen);
    const auto Inspect78=[&](int Site){
        Tower->Guide={};Tower->Reading77=Tower->Reading76=Tower->Reading75=-1;Tower->Reading78=Site;
        Tower->Review.Leave();bOpen=true;bHide=false;Heading=-90;Pitch=0;Aim();
    };
    if(Site78>=0&&Chime.Ready()&&(Press(EKeys::E)||(Guide&&Chime.ActiveAt(Site78)))){
        Inspect78(Site78);return;
    }
    const bool Pending77=Echo.Ready()&&!Echo.Done();
    const int Site77=Echo77::Near(P,Lift.Level,Lift.Riding!=0,bDriving,Lift.CinemaOpen);
    const auto Inspect77=[&](int Site){
        Tower->Guide={};Tower->Reading76=Tower->Reading75=-1;Tower->Reading77=Site;
        Tower->Review.Leave();bOpen=true;bHide=false;Heading=Site? -90:90;Pitch=0;Aim();
    };
    if(Site77>=0&&Echo.Ready()&&(Press(EKeys::E)||(Guide&&Echo.ActiveAt(Site77)))){
        Inspect77(Site77);return;
    }
    const bool Pending76=Film.Ready()&&!Film.Done();
    const int Site76=House76::Near(P,Lift.Level,Lift.Riding!=0,bDriving,Lift.CinemaOpen);
    const auto Inspect76=[&](int Site){
        Tower->Guide={};Tower->Reading76=Site;Tower->Reading75=-1;
        Tower->Review.Leave();bOpen=true;bHide=false;Heading=Site==3?90:-90;Pitch=0;Aim();
    };
    if(Film.Ready()&&!bDriving&&!Lift.Riding&&Press(EKeys::N)){
        Tower->Guide={};Tower->Review.Leave();
        Tower->FilmNotes=true;bOpen=true;bHide=false;Aim();return;
    }
    if(Site76>=0&&Film.Ready()&&(Site76!=3||Film.ActiveAt(3)||Film.Done())&&
       (Press(EKeys::E)||(Guide&&Film.ActiveAt(Site76)))){
        Inspect76(Site76);return;
    }
    const bool Pending75=Work.Ready()&&!Work.Done();
    const int Site75=Register75::Near(P,Lift.Level,Lift.Riding!=0,bDriving);
    const auto Inspect75=[&](int Site){
        Tower->Guide={};Tower->Reading75=Site;Tower->Reading76=-1;
        Tower->Review.Leave();bOpen=true;bHide=false;Heading=90;Pitch=0;Aim();
    };
    if(Site75>=0&&Work.Ready()&&(Press(EKeys::E)||(Guide&&Work.ActiveAt(Site75)))){
        Inspect75(Site75);return;
    }
    const int Local=Review?Sunday73::Near(P,Lift.Level,Lift.Riding!=0,bDriving):-1;
    if(Local>=0&&Press(EKeys::E)){InspectSunday(Local);return;}
    if(((Press(EKeys::E)||Guide)&&!Review&&Ready)||
       (Review&&!bDriving&&(Press(EKeys::N)||Press(EKeys::E))&&!Lift.Riding)){
        Tower->Guide={};bOpen=true;bHide=false;Aim();Speak();return;
    }
    if(bDriving){
        if(Press(EKeys::C))bFront=!bFront;
        const int Requested=Press(EKeys::One)?0:Press(EKeys::Two)?1:Press(EKeys::Three)?2:Guide?Dest:-1;
        bool Brake=Down(EKeys::SpaceBar)>0;
        if(Guide&&Hire.Target>=0)Brake=true;
        else if(Guide&&Dest<0){Door();return;}
        else if(Requested>=0&&Requested<3&&!Drive69::Go(Hire,Requested)){
            Message=TEXT("Line up in a bay or press T for recovery.");Hold=3;
        }
        const double Throttle=Down(EKeys::W)-Down(EKeys::S);
        const double Turn=Down(EKeys::D)-Down(EKeys::A);
        const double Before=Hire.Speed;
        const int Event=Drive69::Step(Hire,Dt,Throttle,Turn,Brake,!bMorning,Variant);
        if(Event){
            Hold=2;
            Message=Event==1?TEXT("Kerb contact"):Event==2?TEXT("Parked"):TEXT("Manual control");
        }
        if(Errand.Started()&&!bProtect&&(Event==2||Event==3||
           (Elapsed>=Tower->NextSave&&(Hire.Target>=0||FMath::Abs(Hire.Speed)>1)))){
            Tower->NextSave=Elapsed+3.;
            WriteCase();
        }
        PoseCar(Brake||FMath::Abs(Hire.Speed)<FMath::Abs(Before));
        Aim();return;
    }
    if(Down(EKeys::W)||Down(EKeys::S)||Down(EKeys::A)||Down(EKeys::D))Tower->Guide={};
    if(Guide&&(Follow||Line.Count||Review)){
        if(Dest>=0){Door();return;}
        const auto Visit=Pending98?Blue98::Stop(Proof98.NextSite()):Pending97?Call97::Stop(CallSheet97.NextSite()):Pending96?Answer96::Stop(Morning96.NextSite()):Pending95?Place95::Stop(Dawn95.NextSite()):Pending94?Reed94::Stop(Island94.NextSite()):Pending93?Bed93::Stop(Beds93.NextSite()):Pending92?Key92::Stop(Keys92.NextSite()):Pending91?Sole91::Stop(Shoes91.NextSite()):Pending90?Reel90::Stop(Cut90.NextSite()):Pending89?Towel89::Stop(Claim89.NextSite()):
            Pending88?Signature88::Stop(Letter88.NextSite()):
            Pending87?Window87::Stop(Fare87.NextSite()):
            Pending86?Relief86::Stop(Relief.NextSite()):
            Pending85?Manifest85::Stop(Roll.NextSite()):
            Pending84?Passenger84::Stop(PassengerCase.NextSite()):
            Pending83?Visitor83::Stop(Night.NextSite()):
            Pending82?Forward82::Stop(Forward.Current().Site):
            Pending81?Sounding81::Stop(Sounding.Current().Site):
            Pending80?Needle80::Stop(Needle.Current().Site):
            Pending79?Undertow79::Stop(Undertow.Current().Site,Lift.SaltOpen):
            Pending78?Chime78::Stop(Chime.Current().Site,Lift.CinemaOpen):
            Pending77?Echo77::Stop(Echo.Current().Site,Lift.CinemaOpen):
            Pending76?House76::Stop(Film.Current().Site,Lift.CinemaOpen):
            Pending75?Register75::Places[Work.Current().Site]:Sunday73::Stops[Tower->Review.Next];
        const auto Goal=Review?Visit.Feet:Follow?Pier74::Stop(Here74).Feet:GannetService::Waypoint(Index,Hire,false,P);
        const int Floor=Review?Visit.Level:Follow?Pier74::Stop(Here74).Level:GannetService::Deck(Line.Trip);
        bToDoor=false;
        if(!Lift72::Plan(Route,Lift,P,Goal,Floor,Hire)){
            Message=TEXT("Step into the aisle and try again.");Hold=3;
        }
    }
    if(Route.Active){
        auto Here=P;
        const int Result=Lift72::Follow(Route,Lift,Here,Dt,Hire);
        const double X=Here.X-Feet.X,Y=Here.Y-Feet.Y;
        const double Distance=FMath::Sqrt(X*X+Y*Y);
        if(Distance>.01||Lift.Riding){
            const double Want=Lift.Riding?(Lift.Riding>0?-90.:90.):FMath::RadiansToDegrees(FMath::Atan2(Y,X));
            Heading+=float(FMath::Clamp(FMath::UnwindDegrees(Want-double(Heading)),-191.*Dt,191.*Dt));
            Pitch*=1-FMath::Min(1.f,6*Dt);
        }
        Bob+=float(Distance)*.037f;
        Feet=FVector(Here.X,Here.Y,Lift72::Height(Lift));
        if(Result<0){Message=TEXT("Route interrupted. Press G to try again.");Hold=3;}
        else if(Result>0){
            if(bToDoor){bToDoor=false;Door();return;}
            if(Tower->Detour79>=0||Pending79){
                const int Place=Undertow79::Near(Here,Lift.Level,Lift.Riding!=0,false,Lift.SaltOpen);
                if(Place>=0&&(Place==Tower->Detour79||Undertow.ActiveAt(Place)))Inspect79(Place);
                Tower->Detour79=-1;
            }else if(Tower->Detour81>=0||Pending81){
                const int Place=Sounding81::Near(Here,Lift.Level,Lift.Riding!=0,false);
                if(Place>=0&&(Place==Tower->Detour81||Sounding.ActiveAt(Place)))Inspect81(Place);
                Tower->Detour81=-1;
            }else if(Tower->Detour82>=0||Pending82){
                const int Place=Forward82::Near(Here,Lift.Level,Lift.Riding!=0,false);
                if(Place>=0&&(Place==Tower->Detour82||Forward.ActiveAt(Place)))Inspect82(Place);
                Tower->Detour82=-1;
            }else if(Tower->Detour83>=0||Pending83){
                const int Place=Visitor83::Near(Here,Lift.Level,Lift.Riding!=0,false);
                if(Place>=0&&(Place==Tower->Detour83||Night.ActiveAt(Place)))Inspect83(Place);
                Tower->Detour83=-1;
            }else if(Tower->Detour84>=0||Pending84){
                const int Place=Passenger84::Near(Here,Lift.Level,Lift.Riding!=0,false);
                if(Place>=0&&(Place==Tower->Detour84||PassengerCase.ActiveAt(Place)))Inspect84(Place);
                Tower->Detour84=-1;
            }else if(PendingRide88&&Window87::AtGate(Here.X,Here.Y)){
                Enter87(RouteLead89(Errand,-1,Transit87.x));return;
            }else if(Pending86&&Relief86::AtGate(Here.X,Here.Y)){
                Enter86(Relief.NextSite());return;
            }else if(Pending85&&Manifest85::AtGate(Here.X,Here.Y)){
                Board85(Roll.NextSite());return;
            }else if(Pending80){
                const int Place=Needle80::Near(Here,Lift.Level,Lift.Riding!=0,false);
                if(Needle.ActiveAt(Place))Inspect80(Place);
            }else if(Pending78){
                const int Place=Chime78::Near(Here,Lift.Level,Lift.Riding!=0,false,Lift.CinemaOpen);
                if(Chime.ActiveAt(Place))Inspect78(Place);
            }else if(Pending77){
                const int Place=Echo77::Near(Here,Lift.Level,Lift.Riding!=0,false,Lift.CinemaOpen);
                if(Echo.ActiveAt(Place))Inspect77(Place);
            }else if(Pending76){
                const int Place=House76::Near(Here,Lift.Level,Lift.Riding!=0,false,Lift.CinemaOpen);
                if(Film.ActiveAt(Place))Inspect76(Place);
            }else if(Pending75){
                const int Place=Register75::Near(Here,Lift.Level,Lift.Riding!=0,false);
                if(Work.ActiveAt(Place))Inspect75(Place);
            }else if(Review){
                const int Visit=Sunday73::Near(Here,Lift.Level,Lift.Riding!=0,false);
                if(Visit==Tower->Review.Next){
                    if(Needle.Done())Inspect80(Visit);
                    else InspectSunday(Visit);
                }
            }else if(Follow?Pier74::Near(Here74,Here,Lift.Level,Lift.Riding!=0,false):
                           GannetService::CanSpeak(Index,Hire,false,Here,Lift.Level)){
                bOpen=true;bHide=false;Speak();
            }
        }
        Aim();return;
    }
    float DX=0,DY=0;
    PC->GetInputMouseDelta(DX,DY);
    Heading+=.14f*DX+(Down(EKeys::Right)-Down(EKeys::Left))*111.f*Dt;
    Pitch=FMath::Clamp(Pitch-.14f*DY+(Down(EKeys::Up)-Down(EKeys::Down))*81.f*Dt,-74.f,68.f);
    if(Lift.Riding){Aim();return;}
    const FRotator Yaw(0,Heading,0);
    FVector Travel=Yaw.RotateVector(FVector(Down(EKeys::W)-Down(EKeys::S),Down(EKeys::D)-Down(EKeys::A),0));
    Travel=Travel.GetSafeNormal()*(Dt*(Down(EKeys::LeftShift)>0?371.f:213.f));
    const int N=FMath::Max(1,int32(FMath::CeilToInt(Travel.Size()/4.0)));
    const FVector Step=Travel/N;
    const FVector Was=Feet;
    for(int i=0;i<N;++i){
        if(Lift72::Segment(Lift,{Feet.X,Feet.Y},{Feet.X+Step.X,Feet.Y},Hire))Feet.X+=Step.X;
        if(Lift72::Segment(Lift,{Feet.X,Feet.Y},{Feet.X,Feet.Y+Step.Y},Hire))Feet.Y+=Step.Y;
    }
    if(!Lift.Level&&Travel.Y>0.&&Feet.Y>=1144.&&std::abs(Feet.X-12390.)<60.){
        Board85(-1,true);return;
    }
    if(!Lift.Level&&Travel.X>0.&&Feet.X>=13824.&&std::abs(Feet.Y-Window87::Berth.Y)<70.){
        Enter87(-1,true);return;
    }
    if(!Lift.Level&&Travel.Y>0.&&Feet.Y>=1144.&&std::abs(Feet.X-Relief86::Berth.X)<70.){
        Enter86(-1,true);return;
    }
    Bob+=float((Feet-Was).Size())*.037f;
    Aim();
}

void AGannetOverlay::DrawHUD()
{
    Super::DrawHUD();
    auto* PC=GetOwningPlayerController();
    const auto* V=PC?Cast<AGannetVisitor>(PC->GetPawn()):nullptr;
    if(!V||!Canvas||!GEngine||V->bHide||V->Trial>=0)return;
    const float U=FMath::Min(Canvas->SizeX/1280.f,Canvas->SizeY/720.f);
    if(U<=0)return;
    const float W=Canvas->SizeX/U,H=Canvas->SizeY/U;
    const FLinearColor Shade(.006f,.017f,.018f,.94f),Gold(1,.61f,.24f),Ice(.44f,.9f,.85f),Ink(.96f,.93f,.84f);
    UFont* Face=GEngine->GetMediumFont();
    auto Panel=[&](float X,float Y,float B,float D){
        DrawRect(Shade,X*U,Y*U,B*U,D*U);
        DrawRect(Gold,X*U,Y*U,B*U,2*U);
    };
    auto Put=[&](float X,float Y,const FString& S,FLinearColor Tint,float Size=1.f){
        DrawText(S,Tint,X*U,Y*U,Face,U*Size,false);
    };
    auto Flow=[&](float X,float Y,float Width,const FString& S,FLinearColor Tint){
        TArray<FString> Words;
        S.ParseIntoArrayWS(Words);
        FString Row;
        for(const FString& Word:Words){
            FString Next=Row.IsEmpty()?Word:Row+TEXT(" ")+Word;
            float A=0,B=0;
            GetTextSize(Next,A,B,Face,1.f);
            if(A>Width&&!Row.IsEmpty()){
                Put(X,Y,Row,Tint);Y+=24;Row=Word;
            }else Row=Next;
        }
        Put(X,Y,Row,Tint);
        return Y+24;
    };
    if(V->Tower&&V->bOpen&&!V->bConfirm&&V->Tower->OnRoute&&V->Tower->Reading98==2&&
       !V->Tower->FilmNotes&&V->Tower->Photo98>=0){
        const int Sheet=V->Tower->Photo98;
        if(auto* Image=V->Tower->ProofPrint98(Sheet)){
            const bool Pair=V->Tower->ProofPrint98(1-Sheet)!=nullptr;
            const float Aspect=float(Image->GetSizeX())/float(Image->GetSizeY());
            const float PrintW=FMath::Min(W-64.f,(H-116.f)*Aspect),PrintH=PrintW/Aspect;
            const float Left=.5f*(W-PrintW),Top=.5f*(H-PrintH)-5.f;
            DrawRect(Shade,0.f,0.f,W*U,H*U);
            DrawTexture(Image,Left*U,Top*U,PrintW*U,PrintH*U,0.f,0.f,1.f,1.f,FLinearColor::White,BLEND_Opaque);
            Put(Left,Top-34.f,TEXT("RILL BATHS     /     PROOF TABLE"),Gold,.92f);
            Put(Left+PrintW-174.f,Top-34.f,Sheet?TEXT("HIGH BRIDGE"):TEXT("STORM QUAY"),Ice);
            Put(Left,Top+PrintH+18.f,TEXT("P   or   Tab     Back to the proof table"),Ink,.96f);
            if(Pair){
                Put(Left+PrintW-329.f,Top+PrintH+18.f,TEXT("Left   /   Right     Switch print"),Ice,.96f);
                for(int I=0;I<2;++I)DrawRect(I==Sheet?Gold:Ink,(W*.5f-34.f+I*38.f)*U,
                    (Top+PrintH+27.f)*U,30.f*U,(I==Sheet?5.f:2.f)*U);
            }
            return;
        }
    }
    Panel(32,26,398,78);
    Put(50,38,TEXT("THE EBB LINE     /     RAIN MARKET"),Gold);
    if(!V->Tower)return;
    const auto& Errand=V->Tower->Towels;
    const auto& Film=Errand.Film;
    const auto& Echo=Errand.Echo;
    const auto& Chime=Errand.Chime;
    const auto& Undertow=Errand.Undertow;
    const auto& Needle=Errand.Needle;
    const auto& Roll=Errand.Manifest;
    const auto& Relief=Errand.Relief;
    const auto& Fare87=Errand.Window;
    const auto& Letter88=Errand.Signature;
    const auto& Claim89=Errand.Towel;
    auto& Cut90=Errand.Reel;
    auto& Beds93=Errand.Cot;
    auto& Island94=Errand.Reed;
    auto& Dawn95=Errand.Place;
    auto& Morning96=Errand.Meridian;
    auto& Proof98=Errand.Rill;
    auto& CallSheet97=Errand.Spindle;
    auto& Keys92=Errand.Spare;
    auto& Shoes91=Errand.Sole;
    const auto& Transit87=V->Tower->Bus;
    const bool Pending87=Fare87.Ready()&&!Fare87.Done();
    const bool Pending88=Letter88.Ready()&&!Letter88.Done();
    const bool Pending89=Claim89.Ready()&&!Claim89.Done();
    const bool Pending90=Cut90.Ready()&&!Cut90.Done();
    const bool Pending98=Proof98.Ready()&&!Proof98.Done();
    const bool Pending97=CallSheet97.Ready()&&!CallSheet97.Done();
    const bool Pending96=Morning96.Ready()&&!Morning96.Done();
    const bool Pending95=Dawn95.Ready()&&!Dawn95.Done();
    const bool Pending94=Island94.Ready()&&!Island94.Done();
    const bool Pending93=Beds93.Ready()&&!Beds93.Done();
    const bool Pending92=Keys92.Ready()&&!Keys92.Done();
    const bool Pending91=Shoes91.Ready()&&!Shoes91.Done();
    const bool PendingRide88=Pending87||Pending88||Pending89||Pending90||Pending91||Pending92||Pending93||Pending94||Pending95||Pending96||Pending97||Pending98;
    const bool ByRill98=V->Tower->OnRoute&&Transit87.x>1148.78;
    const bool BySound97=V->Tower->OnRoute&&Transit87.x>960.78;
    const bool ByCourt96=V->Tower->OnRoute&&Transit87.x>=883.;
    const bool ByLane95=V->Tower->OnRoute&&Transit87.x>=793.;
    const bool ByReed94=V->Tower->OnRoute&&Transit87.x>=623.;
    const bool ByMill93=V->Tower->OnRoute&&Transit87.x>=545.;
    const bool ByRadio92=V->Tower->OnRoute&&Transit87.x>=422.;
    const bool ByMarket91=V->Tower->OnRoute&&Transit87.x>=358.;
    const bool ByLine90=V->Tower->OnRoute&&Transit87.x>=258.&&!ByMarket91;
    const bool ByBath89=V->Tower->OnRoute&&Transit87.x>=212.&&!ByLine90&&!ByMarket91;
    const bool InBath89=ByBath89&&Transit87.z< -1.23;
    const bool ByPost88=V->Tower->OnRoute&&Transit87.x>=164.&&!ByBath89&&!ByLine90&&!ByMarket91;
    const auto& Ward=V->Tower->Ward;
    const bool Pending86=Relief.Ready()&&!Relief.Done();
    const auto& PassengerCase=Errand.Passenger;
    const auto& Night=Errand.Visitor;
    const auto& Forward=Errand.Forward;
    const auto& Sounding=Errand.Sounding;
    const bool ViewingSalt=V->Tower->Reading79>=0;
    const bool CurrentSalt=Undertow.Ready()&&V->Tower->Reading78<0&&V->Tower->Reading77<0&&
        V->Tower->Reading76<0&&V->Tower->Reading75<0&&V->Tower->Review.Reading<0;
    const bool StreetCase=CurrentSalt&&!ViewingSalt&&V->Tower->Reading80<0&&V->Tower->Reading81<0&&
        V->Tower->Reading82<0&&V->Tower->Reading83<0&&V->Tower->Reading84<0;
    const bool ViewReed94=V->Tower->Reading94>=0||
        (V->Tower->Reading93<0&&V->Tower->Reading92<0&&V->Tower->Reading91<0&&V->Tower->Reading90<0&&V->Tower->Reading89<0&&
         V->Tower->Reading88<0&&V->Tower->Reading87<0&&V->Tower->Reading85<0&&!V->Tower->Afloat&&!V->Tower->Indoors&&
         (ByReed94||((StreetCase||V->Tower->OnRoute)&&Island94.Ready())));
    const bool ViewLight95=V->Tower->Reading95>=0||
        (V->Tower->Reading94<0&&ViewReed94&&(ByLane95||Dawn95.Ready()));
    const bool ViewCourt96=V->Tower->Reading96>=0||
        (V->Tower->Reading95<0&&ViewLight95&&(ByCourt96||Morning96.Ready()));
    const bool ViewSound97=V->Tower->Reading97>=0||
        (V->Tower->Reading96<0&&ViewCourt96&&(BySound97||CallSheet97.Ready()));
    const bool ViewRill98=V->Tower->Reading98>=0||
        (V->Tower->Reading97<0&&ViewSound97&&(ByRill98||Proof98.Ready()));
    const bool ViewMill93=V->Tower->Reading93>=0||
        (V->Tower->Reading92<0&&V->Tower->Reading91<0&&V->Tower->Reading90<0&&V->Tower->Reading89<0&&V->Tower->Reading88<0&&
         V->Tower->Reading87<0&&V->Tower->Reading85<0&&!V->Tower->Afloat&&!V->Tower->Indoors&&
         (ByMill93||((StreetCase||V->Tower->OnRoute)&&Beds93.Ready())));
    const bool ViewRadio92=V->Tower->Reading92>=0||
        (V->Tower->Reading91<0&&V->Tower->Reading90<0&&V->Tower->Reading89<0&&V->Tower->Reading88<0&&
         V->Tower->Reading87<0&&V->Tower->Reading85<0&&!V->Tower->Afloat&&!V->Tower->Indoors&&
         (ByRadio92||((StreetCase||V->Tower->OnRoute)&&Keys92.Ready())));
    const bool ViewMarket91=V->Tower->Reading91>=0||
        (V->Tower->Reading90<0&&V->Tower->Reading89<0&&V->Tower->Reading88<0&&V->Tower->Reading87<0&&V->Tower->Reading85<0&&
         !V->Tower->Afloat&&!V->Tower->Indoors&&(ByMarket91||((StreetCase||V->Tower->OnRoute)&&Shoes91.Ready())));
    const bool ViewLine90=V->Tower->Reading90>=0||
        (V->Tower->Reading89<0&&V->Tower->Reading88<0&&V->Tower->Reading87<0&&V->Tower->Reading85<0&&
         !V->Tower->Afloat&&!V->Tower->Indoors&&(ByLine90||((StreetCase||V->Tower->OnRoute)&&Cut90.Ready())));
    const bool ViewBath89=V->Tower->Reading89>=0||
        (V->Tower->Reading88<0&&V->Tower->Reading87<0&&V->Tower->Reading85<0&&!V->Tower->Afloat&&!V->Tower->Indoors&&
         (ByBath89||((StreetCase||V->Tower->OnRoute)&&Claim89.Ready())));
    const bool ViewPost88=V->Tower->Reading88>=0||
        (V->Tower->Reading87<0&&V->Tower->Reading85<0&&!V->Tower->Afloat&&!V->Tower->Indoors&&
         (ByPost88||((StreetCase||V->Tower->OnRoute)&&Letter88.Ready())));
    Put(50,66,ViewRill98?(!Proof98.Last.empty()?TEXT("Present"):Name99::Started(Proof98)?TEXT("A Name Aboard"):Proof98.Ready()?TEXT("The Blue Hour"):TEXT("Rill Baths")):
        ViewSound97?(!Proof98.Last.empty()?TEXT("Present"):Name99::Started(Proof98)?TEXT("A Name Aboard"):CallSheet97.Ready()?TEXT("The Wake-Up Call"):TEXT("Spindle Sound")):
        ViewCourt96?(Morning96.Ready()?TEXT("The Morning Answer"):TEXT("Meridian Court")):
        ViewLight95?(Dawn95.Ready()?TEXT("A Place Laid Twice"):TEXT("First Light")):
        ViewReed94?(Island94.Ready()?TEXT("A Rest Between Stops"):TEXT("Route Four")):
        ViewMill93?(Beds93.Ready()?TEXT("The First Bed"):TEXT("Kiln Walk")):
        ViewRadio92?(Keys92.Ready()?TEXT("The Spare Key"):TEXT("Mariner Pier")):
        ViewMarket91?(Shoes91.Ready()?TEXT("The Other Foot"):TEXT("The Soundings")):
        ViewLine90?(Cut90.Ready()?TEXT("The Back Row"):TEXT("Farthing Market")):
        ViewBath89?(Claim89.Ready()?TEXT("The Last Towel"):TEXT("Argent Baths")):
        ViewPost88?(Letter88.Ready()?TEXT("The Second Signature"):TEXT("Low Water Post")):
        V->Tower->OnRoute&&!Fare87.Ready()?TEXT("Lantern Hill"):
        V->Tower->OnRoute||(StreetCase&&!V->Tower->Afloat&&!V->Tower->Indoors&&V->Tower->Reading85<0&&Fare87.Ready())?
            TEXT("The Sixth Window"):
        V->Tower->Indoors&&!Relief.Ready()?TEXT("East Quay Hospital"):
        V->Tower->Afloat||V->Tower->Reading85>=0?TEXT("The Roll Call"):
        V->Tower->Indoors||(StreetCase&&Relief.Ready())?TEXT("The Second Cup"):
        StreetCase&&Roll.Ready()?TEXT("The Roll Call"):
        CurrentSalt&&PassengerCase.Ready()&&!ViewingSalt&&V->Tower->Reading80<0&&V->Tower->Reading81<0&&V->Tower->Reading82<0&&V->Tower->Reading83<0?TEXT("A Passenger in Winter"):
        CurrentSalt&&Night.Ready()&&!ViewingSalt&&V->Tower->Reading80<0&&V->Tower->Reading81<0&&V->Tower->Reading82<0?TEXT("The Night Visitor"):
        CurrentSalt&&Forward.Ready()&&!ViewingSalt&&V->Tower->Reading80<0&&V->Tower->Reading81<0?TEXT("The Forwarding Address"):
        CurrentSalt&&Sounding.Ready()&&!ViewingSalt&&V->Tower->Reading80<0?TEXT("The Sounding Line"):
        CurrentSalt&&Needle.Ready()&&!ViewingSalt?TEXT("The First Fitting"):
        ViewingSalt&&!Undertow.Ready()?TEXT("Salt Steps"):CurrentSalt?TEXT("The Tooth That Slips"):
        Chime.Ready()&&V->Tower->Reading77<0&&V->Tower->Reading76<0?TEXT("The Fare in the Lid"):
        Echo.Ready()&&V->Tower->Reading76<0?TEXT("The Return Half"):Film.Ready()?TEXT("The House Light"):Errand.Register.Ready()?TEXT("The Third Weight"):Errand.Started()?TEXT("Two Towels"):GannetService::Lines[V->Index].Trip>=36?TEXT("Half a Sunday"):GannetService::Lines[V->Index].Trip>=30?TEXT("The Window Seat"):GannetService::Lines[V->Index].Trip>=20?TEXT("The Quiet Tenant"):GannetService::Lines[V->Index].Trip>=0?TEXT("One More Green"):GannetService::Lines[V->Index].bPearl?TEXT("Borrowed Sleeves"):TEXT("The Thirteenth Place"),Ink,1.33f);
    if(!V->bReady){
        Panel(32,137,760,102);
        Put(48,154,TEXT("Missing assets. Run import_works75.py in Unreal Editor."),Gold);
        Put(48,190,TEXT("Check the mesh imports and start Play again."),Ink);
        return;
    }
    const auto& L=GannetService::Lines[V->Index];
    const auto& Lift=V->Tower->Lift;
    const double SinceTap=V->Elapsed-V->Tower->TapAt;
    if(V->Tower->Tap78&&SinceTap>=0.&&SinceTap<(V->Tower->Answer78?Chime78::ReturnAt(V->Tower->Tap78)+1.51:1.65)){
        const bool Remote=V->Tower->Answer78&&SinceTap>=Chime78::ReturnAt(V->Tower->Tap78);
        const int Sequence=Remote?1:V->Tower->Tap78;
        const int Beat=Chime78::Lamp(V->Tower->Tap78,SinceTap,V->Tower->Answer78);
        Panel(32,182,421,81);
        Put(50,194,Remote?TEXT("Return line     /     Still here"):
            Sequence==3?TEXT("Listening to the line"):
            Sequence==1?TEXT("Still here     /     Two quick taps, then one"):
            TEXT("Go on     /     One tap"),Ice);
        for(int I=1;I<=(Sequence==1?3:Sequence==2?1:0);++I){
            const float X=50.f+(I==1?0.f:I==2?38.f:153.f);
            DrawRect(Beat==I?Gold:Shade,X*U,232*U,(I==3?68:24)*U,14*U);
            DrawRect(Ice,X*U,249*U,(I==3?68:24)*U,2*U);
        }
    }
    if(V->Tower->Sample){
        Panel(445,26,305,45);
        Put(458,38,TEXT("SAMPLE    X then Tab   Main"),Gold,.95f);
    }
    if(V->bConfirm&&V->Tower->ReplaceFilm){
        Panel(W/2-325,H/2-131,650,426);
        Put(W/2-300,H/2-107,TEXT("SAMPLES    /    RAIN MARKET"),Gold,1.1f);
        Put(W/2-300,H/2-71,TEXT("Starting over replaces only the sample save."),Ink);
        Put(W/2-300,H/2-35,TEXT("Y    Start at Low Tide        C    Start at Salt Steps"),Gold,.97f);
        Put(W/2-300,H/2-5,TEXT("F    The First Fitting            D    The Sounding Line"),Gold,.97f);
        Put(W/2-300,H/2+23,TEXT("A    The Forwarding Address     V    The Night Visitor"),Gold,.97f);
        Put(W/2-300,H/2+52,TEXT("P    A Passenger in Winter       T    The Roll Call"),Gold,.97f);
        Put(W/2-300,H/2+81,TEXT("S    The Second Cup                L    The Sixth Window"),Gold,.97f);
        Put(W/2-300,H/2+110,TEXT("M    The Second Signature         U    The Last Towel"),Gold,.97f);
        Put(W/2-300,H/2+139,TEXT("W    The Back Row                   O    The Other Foot"),Gold,.97f);
        Put(W/2-300,H/2+168,TEXT("H   The Spare Key    G   The First Bed    B   A Rest Between Stops"),Gold,.97f);
        Put(W/2-300,H/2+197,TEXT("J   A Place Laid Twice   K   The Morning Answer   Q   The Wake-Up Call"),Gold,.90f);
        Put(W/2-300,H/2+226,TEXT("I    The Blue Hour"),Gold,.97f);
        Put(W/2-300,H/2+255,TEXT("E    Resume sample    N    Cancel"),Ice,.95f);
        if(V->Tower->Sample)Put(W/2+65,H/2+255,TEXT("Tab    Main case"),Gold,.94f);
    }else if(V->bConfirm){
        Panel(W/2-310,H/2-60,620,120);
        Put(W/2-283,H/2-34,V->Tower->ReplaceWorks?TEXT("Replace your case with the Lift Works preset?"):V->Tower->ReplaceShift?TEXT("Replace your case with the Two Towels preset?"):V->bSunday?TEXT("Replace case with the lunch hall preset?"):V->bBeacon?TEXT("Replace case with the Beacon Radio preset?"):V->bSteps?TEXT("Replace case with the repair shop preset?"):V->bNight?TEXT("Replace case with the night hire preset?"):V->bSkip?TEXT("Replace case with the Pearl preset?"):TEXT("Replace your case and begin again?"),Gold,1.2f);
        Put(W/2-283,H/2+8,TEXT("Y    Confirm           N    Keep my case"),Ink);
    }else if(V->bOpen&&V->Tower->FilmNotes&&ViewRill98){
        const float A=W-682,B=H-607;
        Panel(A,B,650,579);
        Put(A+25,B+19,TEXT("RILL BATHS    /    THE BLUE HOUR"),Gold);
        Put(A+25,B+58,Proof98.Ready()?Proof98.Current().Label:TEXT("Public directory"),Ice,1.05f);
        Put(A+25,B+105,TEXT("Street    West door 1161    Notice case 1188    East door 1217"),Ink);
        Put(A+25,B+136,TEXT("Floor 0    Night press, bath entrance and towel window"),Ink);
        Put(A+25,B+167,TEXT("Floor 1    Type loft, light table and pool gallery"),Ink);
        if(Proof98.Ready()){
            const auto& P=Proof98.Current();
            if(P.Rooms){
                for(int I=0;I<P.Rooms;++I){
                    const int Stop=P.At[I].Site;
                    Put(A+25,B+219+31*I,Blue98::Stop(Stop).Name,Ice);
                    Put(A+480,B+219+31*I,Stop==6?TEXT("STREET"):Print98::Floors[Stop]?TEXT("FLOOR 1"):TEXT("FLOOR 0"),Gold,.94f);
                }
            }else{
                Flow(A+25,B+213,600,P.Trace[Proof98.NextSite()],Ice);
                const auto* Steps99=Name99::Started(Proof98)||Proof98.Margin.size()==29?Present100::Lead(Proof98):nullptr;
                if(Steps99)Flow(A+25,B+267,600,Steps99->Hint,Ice);
                else if(const auto* Inquiry=Margin98::Read(Proof98))
                    Flow(A+25,B+267,600,Inquiry->Hint,Ice);
            }
            if(P.Slot>=0)Put(A+25,B+332,FString::Printf(TEXT("Ink     %s"),Blue98::Tap(2,P.Slot)),Gold);
            if(P.Cycle>=0)Put(A+284,B+332,FString::Printf(TEXT("Layer     %s"),Blue98::Tap(5,P.Cycle)),Gold);
            if(P.Side)Put(A+25,B+370,P.Side==2?TEXT("Blue towel    Returned warm"):
                P.PrivateRun?TEXT("Blue towel    Take it back to Rosa"):TEXT("Blue towel    Still damp"),Ice);
        }
        Flow(A+25,B+414,594,TEXT("Both doors open onto the same corridor. Find the lift at 1186 m, between the two halls. Press E to call it. Step inside and choose 0 or 1."),Ink);
        Put(A+25,B+527,TEXT("N   Close      F5   Save      T   Return to quay"),Gold);
    }else if(const auto* Page99=V->bOpen&&!V->Tower->FilmNotes&&(Name99::Started(Proof98)||Proof98.Margin.size()==29)?
            V->Tower->Reading98>=0?Present100::Find(Proof98,RillBase98+V->Tower->Reading98):
            V->Tower->Reading97>=0?Present100::Find(Proof98,SoundBase97+V->Tower->Reading97):nullptr:nullptr){
        const float A=W-730,B=H-638;
        Panel(A,B,698,610);
        Put(A+25,B+19,Proof98.Last.empty()?TEXT("A NAME ABOARD"):Present100::Filed(Proof98)?TEXT("PRESENT    /    FILED"):TEXT("PRESENT"),Gold);
        Put(A+25,B+54,V->Tower->Reading98>=0?Blue98::Stop(V->Tower->Reading98).Name:Call97::Stop(V->Tower->Reading97).Name,Ice,1.12f);
        float Cursor=B+92;
        // Each paragraph is one speaker or one pause.
        TArray<FString> Beats;
        FString(Page99->Note).ParseIntoArray(Beats,TEXT("\n\n"));
        for(const FString& Beat:Beats)Cursor=Flow(A+25,Cursor,642,Beat,Ink)+9;
        Cursor+=5;
        for(int K=0;K<4;++K)if(Page99->Options[K].Code)
            Cursor=Flow(A+25,Cursor,642,FString::Printf(TEXT("%d    %s"),K+1,Page99->Options[K].Label),Ice)+5;
        Put(A+25,B+570,Page99->Options[0].Code?TEXT("Number   Reply      G   Guide      Tab   Leave"):TEXT("G   Guide      Tab   Leave"),Gold);
    }else if(V->bOpen&&V->Tower->Reading98>=0){
        const int Site=V->Tower->Reading98;
        const int Dial98=V->Tower->Angle98;
        const auto* Local=Proof98.At(Site);
        const auto* Page98=Proof98.Ready()?&Proof98.Current():nullptr;
        constexpr const TCHAR* Ambient[]={
            TEXT("A brass key rests in a dish of pins."),TEXT("A paper crown on the high hook."),
            TEXT("Two photographs hang beside the press."),TEXT("A school pump with a bicycle grip."),
            TEXT("Wet type on a square of felt."),TEXT("A tiny square cut out of a negative."),
            TEXT("The last assisted boat has six seats."),TEXT("The pool is dry. Six stools stand on the tiles.")};
        const float A=W-730,B=H-622;
        Panel(A,B,698,594);
        Put(A+25,B+19,Proof98.Done()?Page98->Label:TEXT("RILL BATHS    /    THE BLUE HOUR"),Gold);
        if(Site==2){
            const bool Storm=V->Tower->ProofPrint98(0)!=nullptr;
            const bool Bridge=V->Tower->ProofPrint98(1)!=nullptr;
            if(Storm||Bridge)Put(A+493,B+19,Storm&&Bridge?TEXT("P   Compare prints"):TEXT("P   View print"),Ice,.91f);
        }
        Put(A+25,B+57,Local?Local->Actor:Blue98::Stop(Site).Name,Ice,1.12f);
        const auto* Clue=Margin98::Inspect(Proof98,RillBase98+Site);
        const bool FiledNotice=Site==6&&!Local&&Proof98.Done()&&Proof98.Margin.size()>=14;
        const int NoticeIndex=FiledNotice?V->Tower->NoticePage98:-1;
        const TCHAR* PaperText=nullptr;
        if(NoticeIndex>=0){
            const TCHAR* Official[]={TEXT("Eleven claims for Sunday work. Attendance required. The clerk has rubbed out the date twice."),
                TEXT("One disputed shift. No other names appear. The date box has worn through to the cork."),
                TEXT("Pump test, Bay 2, 06:00. Bring work shoes. The bottom stub says the wages claim has been withdrawn.")};
            const TCHAR* Replies[]={TEXT("Rosa read the names out slowly. By the third one we were correcting the clerk together. I wish you’d heard her say hers."),
                TEXT("You gave them our names before we could say them. Rosa asked me to find out whether she can bring her son."),
                TEXT("They called just my name. Ten women stood up. We had to borrow chairs from the baths."),
                TEXT("Mum ironed a collar for me. I put it on and spent the whole walk rehearsing a sentence you’d already said for me."),
                TEXT("We drew lots for the first turn on the pump. Rosa won. She made me go second so I could watch where she put her hands."),
                TEXT("Rosa returned the register wrapped in a towel. We sat on the floor and pulled wet paper out of the seams."),
                TEXT("I asked them to wait outside the bay. I could hear ten pairs of shoes moving every time I moved."),
                TEXT("Agnes lent me her shoes. They’re a size too big. I put the ticket in the toe of the left one and my application in the right.")};
            const bool TestSlot=Proof98.Margin[13]=='T',Alone=Proof98.Margin[11]=='J',Closed=Proof98.Margin[12]=='Q';
            PaperText=NoticeIndex?Replies[4*int(TestSlot)+2*int(Alone)+int(Closed)]:Official[TestSlot?2:int(Alone)];
        }
        float Cursor=Flow(A+25,B+99,642,PaperText?PaperText:Local?Local->Text:Clue&&Clue->Note?Clue->Note:Page98?Page98->Trace[Site]:Ambient[Site],Ink)+15;
        if(Local&&Page98){
            for(int K=0;K<Local->Count;++K){
                const auto* Caption=Page98->Choices[Local->Offset+K].Text;
                const bool Selected=Local->Dial&&(Site==7?Proof98.Matches(Dial98):K==Dial98);
                Cursor=Flow(A+25,Cursor,642,FString::Printf(TEXT("%d    %s"),K+1,Caption),Selected?Gold:Ice)+7;
            }
            if(Page98->Rooms==2){
                const int Other=Page98->At[Page98->At[0].Site==Site?1:0].Site;
                Flow(A+25,Cursor,642,FString::Printf(TEXT("G   Try %s instead"),Blue98::Stop(Other).Name),Gold);
            }
            if(Local->Dial){
                for(int I=0;I<3;++I){
                    const float X=A+25+216*I;
                    Put(X,B+417,Blue98::Tap(Site,I),I==Dial98?Gold:Ink);
                    DrawRect(I==Dial98?Gold:Shade,X*U,(B+444)*U,160*U,4*U);
                    if(Site==7&&I==Dial98&&Proof98.Matches(I))DrawRect(Ice,X*U,(B+450)*U,160*U,4*U);
                }
                if(Site==7)Put(A+25,B+479,Proof98.Matches(Dial98)?
                    TEXT("Both torn edges meet. E to lift the latch."):
                    TEXT("A strip of white shows between the torn edges."),Ice,.94f);
                else if(Dial98<Local->Count){
                    // The selected print can be read without consuming the choice.
                    const int Preview=Page98->Choices[Local->Offset+Dial98].Next;
                    Flow(A+25,B+462,642,Blue98::Pages[Preview].Trace[Site],Ice);
                }
                Put(A+25,B+546,TEXT("Arrows   Turn      E   Confirm      Tab   Leave"),Gold);
            }else Put(A+25,B+546,Local->Count==1?TEXT("E   Continue      Tab   Leave"):
                TEXT("Number   Reply      Tab   Leave"),Ice);
        }else{
            if(Clue&&Clue->Options[0].Code){
                Put(A+25,B+322,Proof98.Margin.size()>=24?TEXT("THE QUIET KEY"):Proof98.Margin.size()>=21?TEXT("THE OTHER HANDLE"):Proof98.Margin.size()>=17?TEXT("ELEVEN MINUTES"):Proof98.Margin.size()>=14?TEXT("THE FIRST HOUR"):Proof98.Margin.size()>=11?TEXT("ELEVEN SUNDAYS"):Proof98.Margin.size()>=8?TEXT("A SEAT KEPT WARM"):TEXT("IN THE MARGIN"),Gold,.90f);
                for(int J=0;J<2;++J)if(Clue->Options[J].Code){
                    Put(A+25,B+357+47*J,J?TEXT("2"):TEXT("1"),Gold);
                    Flow(A+58,B+357+47*J,599,Clue->Options[J].Label,Ice);
                }
            }
            if(Proof98.Done()&&Site==4&&!(Clue&&Clue->Note))
                Flow(A+25,Cursor,642,Page98->Trace[Proof98.NextSite()],Ice);
            Put(A+25,B+460,Proof98.Done()?TEXT("REVISIT"):TEXT("NEXT STOP"),Gold);
            Put(A+25,B+492,RouteName88(RouteLead89(Errand,RillBase98+Site,Transit87.x)),Ice);
            if(NoticeIndex>=0)Put(A+25,B+364,NoticeIndex?TEXT("NELL SHAW   /   HANDWRITTEN"):TEXT("YARD OFFICE   /   FILED"),Ice);
            Put(A+25,B+546,NoticeIndex>=0?TEXT("Left / Right   Compare      P or Tab   Return"):FiledNotice?TEXT("P   Compare notices      G   Guide      Tab   Leave"):TEXT("G   Guide      N   Notes      Tab   Leave"),Gold);
        }
    }else if(V->bOpen&&V->Tower->FilmNotes&&ViewSound97){
        const float A=W-653,B=H-580;
        Panel(A,B,621,552);
        Put(A+25,B+19,TEXT("SPINDLE SOUND    /    THE WAKE-UP CALL"),Gold);
        Put(A+25,B+56,CallSheet97.Ready()?CallSheet97.Current().Label:TEXT("Public directory"),Ice,1.05f);
        Put(A+25,B+101,TEXT("West     June, Omar and the shift clock"),Ink);
        Put(A+25,B+132,TEXT("Kite      Kit West and the recorder"),Ink);
        Put(A+25,B+163,TEXT("East     Exchange and sail loft"),Ink);
        if(CallSheet97.Ready()){
            const auto& P=CallSheet97.Current();
            Put(A+25,B+217,Call97::Stop(CallSheet97.NextSite()).Name,Ice);
            if(P.Rooms==2)Put(A+25,B+248,Call97::Stop(P.At[1].Site).Name,Ice);
            if(!P.Rooms)Flow(A+25,B+248,562,P.Trace[CallSheet97.NextSite()],Ice);
            if(P.Slot>=0)Put(A+25,B+357,FString::Printf(TEXT("Carbon   %s"),Call97::Tap(2,P.Slot)),Gold);
            if(P.Cycle>=0)Put(A+314,B+357,FString::Printf(TEXT("Speed   %s"),Call97::Tap(4,P.Cycle)),Gold);
        }
        Flow(A+25,B+399,565,TEXT("F calls the Kite. Walk in through the middle gate and press F to sail. The record cutter works between the white buoys. The quay copy is always available."),Ink);
        Put(A+25,B+503,TEXT("N   Close      G   Guide      F5   Save"),Gold);
    }else if(V->bOpen&&V->Tower->Reading97>=0){
        const int Site=V->Tower->Reading97;
        const int Dial97=V->Tower->Angle97;
        const auto* Local=CallSheet97.At(Site);
        const auto* Page97=CallSheet97.Ready()?&CallSheet97.Current():nullptr;
        constexpr const TCHAR* Ambient[]={TEXT("A strand of wet silk."),TEXT("A pair of single tickets."),TEXT("A spool of red thread."),
            TEXT("A little door in the glass."),TEXT("A wax cylinder in its case."),TEXT("The telephone is warm."),
            TEXT("One needle twitches."),TEXT("A loose fuse.")};
        const float A=W-730,B=H-631;
        Panel(A,B,698,603);
        Put(A+25,B+19,CallSheet97.Done()?Page97->Label:TEXT("SPINDLE SOUND    /    THE WAKE-UP CALL"),Gold);
        Put(A+25,B+57,Local?Local->Actor:Call97::Stop(Site).Name,Ice,1.12f);
        const auto* Return98=Proof98.ReturnVisit(Site);
        const auto* Clue=Margin98::Inspect(Proof98,SoundBase97+Site,!bMorning);
        const bool HasStub=Site==2&&!Local&&Proof98.Done()&&Proof98.Margin.size()>=19;
        const int Side98=HasStub?V->Tower->Register98:-1;
        if(Side98>=0){
            Put(A+25,B+105,Side98?TEXT("06:00    /    FIRST DEPARTURE"):TEXT("05:49    /    LAST ARRIVAL"),Gold);
            Flow(A+25,B+158,637,Side98?
                TEXT("The first outbound sheet lists one extra breakfast. In the margin, a child has drawn a cup with two handles."):
                TEXT("The last inbound sheet has a wet ring where a cup stood. Someone traced the ring in pencil and added two handles."),Ink);
            const bool Cut98=Proof98.Margin.size()>=20;
            Flow(A+25,B+310,637,!Cut98?TEXT("Eli remembers trying to lift a cup in mittens. He can’t remember who held the other handle."):
                (Proof98.Margin[19]=='D')==(Side98==1)?TEXT("The teeth fit the holes in your stub."):TEXT("Flat paper. The old impression is gone."),Ice);
            Put(A+25,B+477,TEXT("Left / Right   Compare registers"),Ice);
            Put(A+25,B+552,TEXT("P   Return to the clock      Tab   Return"),Gold);
            return;
        }
        const bool HasSlip=Site==3&&!Local&&Proof98.Done()&&Proof98.Margin.size()>=11;
        const bool OnSlip=HasSlip&&V->Tower->WageSlip98;
        const bool Paid=OnSlip&&Proof98.Margin[10]=='C';
        const bool Named=OnSlip&&Proof98.Margin[9]=='Y';
        const TCHAR* Pencil=Paid?(Named?TEXT("Mum says I owe her a new pass. I thought she was joking until she gave me the photograph."):TEXT("Kit, I put your half in the tea tin. You can tell me it was a gift when you can afford one.")):(Named?TEXT("I’ve saved Mum a seat. She can see the whole crossing from the steps, but she waves until we turn."):TEXT("When the inspector asks what I’ve learnt today I say the names of the islands. Today I learnt to bleed a fuel line."));
        float Cursor=Flow(A+25,B+99,637,OnSlip?Pencil:Local?Local->Text:Clue&&Clue->Note?Clue->Note:Return98?Return98:Page97?Page97->Trace[Site]:Ambient[Site],Ink)+15;
        if(Local&&Page97){
            for(int K=0;K<Local->Count;++K){
                const auto* Caption=Page97->Choices[Local->Offset+K].Text;
                const bool Selected=Local->Dial&&(Site==6?CallSheet97.Matches(Dial97):K==Dial97);
                Cursor=Flow(A+25,Cursor,637,FString::Printf(TEXT("%d    %s"),K+1,Caption),Selected?Gold:Ice)+7;
            }
            if(Page97->Rooms==2){
                const int Other=Page97->At[Page97->At[0].Site==Site?1:0].Site;
                Flow(A+25,Cursor,637,FString::Printf(TEXT("G   Try %s instead"),Call97::Stop(Other).Name),Gold);
            }
            if(Site==4)Put(A+25,B+494,V->Tower->Player97.Audible?TEXT("M   Mute"):TEXT("M   Listen"),Ice);
            if(Local->Dial){
                if(Site==6){
                    const bool Paired=CallSheet97.Matches(Dial97);
                    Flow(A+25,Cursor,637,FString::Printf(TEXT("%s    /    %s"),Call97::Tap(Site,Dial97),
                        Paired?TEXT("Both needles move. E to patch."):TEXT("Only one needle moves.")),Gold);
                    DrawRect(Gold,(A+256)*U,(B+451)*U,79*U,6*U);
                    DrawRect(Paired?Gold:Ice,(A+366)*U,(B+451)*U,(Paired?79:15)*U,6*U);
                }else Flow(A+25,Cursor,637,Call97::Tap(Site,Dial97),Gold);
                Put(A+25,B+547,TEXT("Arrows   Turn      E   Confirm      Tab   Leave"),Ice);
            }else if(Site==4){
                Flow(A+25,Cursor,637,FString::Printf(TEXT("%.0f m   /   %s   /   %s"),Transit87.launch,
                    Transit87.wet?TEXT("Rain 1039-1063 m"):TEXT("Clear 1027-1075 m"),
                    Call97::InRange(Transit87.launch,Transit87.wet)?TEXT("1   Cut now"):TEXT("F   Cross")),Gold);
                Put(A+25,B+547,TEXT("1   Live     2   Quay copy     F   Sail     Tab   Leave"),Ice);
            }else Put(A+25,B+547,TEXT("Number   Reply      Tab   Leave"),Ice);
        }else{
            if(Clue&&Clue->Options[0].Code){
                Put(A+25,B+322,Proof98.Margin.size()>=24?TEXT("THE QUIET KEY"):Proof98.Margin.size()>=21?TEXT("THE OTHER HANDLE"):Proof98.Margin.size()>=17?TEXT("ELEVEN MINUTES"):Proof98.Margin.size()>=14?TEXT("THE FIRST HOUR"):Proof98.Margin.size()>=11?TEXT("ELEVEN SUNDAYS"):Proof98.Margin.size()>=8?TEXT("A SEAT KEPT WARM"):TEXT("IN THE MARGIN"),Gold,.90f);
                for(int J=0;J<2;++J)if(Clue->Options[J].Code){
                    Put(A+25,B+357+47*J,J?TEXT("2"):TEXT("1"),Gold);
                    Flow(A+58,B+357+47*J,599,Clue->Options[J].Label,Ice);
                }
            }
            // Offered early, before any errand in the margin has begun.
            if(const auto* Early99=Present100::Find(Proof98,SoundBase97+Site);Early99&&Early99->Options[0].Code&&!Name99::Started(Proof98)){
                const int Skip=Name99::Shift(Proof98,SoundBase97+Site,!bMorning);
                Put(A+25,B+357+47*Skip,FString::FromInt(Skip+1),Gold);
                Flow(A+58,B+357+47*Skip,599,FString::Printf(TEXT("A Name Aboard. %s. Any errand you haven’t begun here will close"),Early99->Options[0].Label),Ice);
            }
            if(HasStub)Put(A+25,B+446,TEXT("P   Inspect the stub under the clock"),Ice,.85f);
            if(HasSlip)Put(A+25,B+418,OnSlip?TEXT("NELL SHAW    /    PENCIL ON REVERSE"):TEXT("P   Read the slip above the throttle"),Ice);
            if(Site==4&&Page97&&Page97->Cycle>=0)Put(A+25,B+418,V->Tower->Player97.Audible?TEXT("M   Mute"):TEXT("M   Replay"),Ice);
            Put(A+25,B+477,Pending98?TEXT("THE BLUE HOUR"):CallSheet97.Done()?TEXT("REVISIT"):TEXT("NEXT STOP"),Gold);
            Put(A+25,B+509,RouteName88(RouteLead89(Errand,SoundBase97+Site,Transit87.x)),Ice);
            Put(A+25,B+552,OnSlip?TEXT("P   Return to Kit      Tab   Return"):TEXT("G   Guide      Tab   Leave"),Gold);
        }
    }else if(V->bOpen&&V->Tower->FilmNotes&&ViewCourt96){
        const float A=W-653,B=H-580;
        Panel(A,B,621,552);
        Put(A+25,B+19,TEXT("MERIDIAN COURT    /    THE MORNING ANSWER"),Gold);
        Put(A+25,B+56,Morning96.Ready()?Morning96.Current().Label:TEXT("Public directory"),Ice,1.05f);
        Put(A+25,B+101,TEXT("Street     Grace, Enid and the parcel carousel"),Ink);
        Put(A+25,B+132,TEXT("Floor 1    June Ford and the sewing machine"),Ink);
        Put(A+25,B+163,TEXT("Floor 2    Omar Bell and the cloth viewer"),Ink);
        if(Morning96.Ready()){
            const auto& P=Morning96.Current();
            Put(A+25,B+217,Answer96::Stop(Morning96.NextSite()).Name,Ice);
            if(P.Rooms==2)Put(A+25,B+248,Answer96::Stop(P.At[1].Site).Name,Ice);
            if(!P.Rooms)Flow(A+25,B+248,562,P.Trace[3],Ice);
            if(P.Slot>=0)Put(A+25,B+357,FString::Printf(TEXT("Ticket   %s"),Answer96::Tap(2,P.Slot)),Gold);
            if(P.Cycle>=0)Put(A+314,B+357,FString::Printf(TEXT("Tension   %s"),Answer96::Tap(4,P.Cycle)),Gold);
        }
        Flow(A+25,B+399,565,Morning96.Closed()?TEXT("West door locked. Enter from the east. E calls the lift. Step inside and choose 0, 1 or 2."):TEXT("Both doors open. The stair reaches floor 1. The east lift serves all three floors."),Ink);
        Put(A+25,B+503,TEXT("N   Close      G   Guide      F5   Save"),Gold);
    }else if(V->bOpen&&V->Tower->Reading96>=0){
        const int Site=V->Tower->Reading96;
        const int Dial96=V->Tower->Angle96;
        const auto* Local=Morning96.At(Site);
        const auto* Page96=Morning96.Ready()?&Morning96.Current():nullptr;
        constexpr const TCHAR* Ambient[]={TEXT("Shoes on the step."),TEXT("Twine around a parcel."),TEXT("A capsule turns in a tube."),
            TEXT("A flour bag hangs above the chair."),TEXT("Two colors of thread."),TEXT("A saucer, a pillow and a wire."),
            TEXT("The glass is warm."),TEXT("A horn with a rain hood.")};
        const float A=W-730,B=H-631;
        Panel(A,B,698,603);
        Put(A+25,B+19,Morning96.Done()?Page96->Label:TEXT("MERIDIAN COURT    /    THE MORNING ANSWER"),Gold);
        Put(A+25,B+57,Local?Local->Actor:Answer96::Stop(Site).Name,Ice,1.12f);
        const auto* Key98=Margin98::Inspect(Proof98,CourtBase96+Site);
        float Cursor=Flow(A+25,B+99,637,Local?Local->Text:Key98&&Key98->Note?Key98->Note:CallSheet97.ReturnVisit(Site)?CallSheet97.ReturnVisit(Site):Page96?Page96->Trace[Site]:Ambient[Site],Ink)+15;
        if(Local&&Page96){
            for(int K=0;K<Local->Count;++K){
                const auto* Caption=Page96->Choices[Local->Offset+K].Text;
                const bool Selected=Local->Dial&&(Site==6?Morning96.Matches(Dial96):K==Dial96);
                Cursor=Flow(A+25,Cursor,637,FString::Printf(TEXT("%d    %s"),K+1,Caption),Selected?Gold:Ice)+7;
            }
            if(Page96->Rooms==2){
                const int Other=Page96->At[Page96->At[0].Site==Site?1:0].Site;
                Flow(A+25,Cursor,637,FString::Printf(TEXT("G   Try %s instead"),Answer96::Stop(Other).Name),Gold);
            }
            if(Local->Dial){
                if(Site==6){
                    Flow(A+25,Cursor,637,FString::Printf(TEXT("%d / 3   %s    /    %s"),
                        Page96->Unpicked+1,Answer96::Tap(Site,Dial96),Morning96.Matches(Dial96)?TEXT("Loose end. E to lift."):TEXT("Try another end.")),Gold);
                    const FLinearColor Threads96[]={Gold,Ice,Ink};
                    for(int J=0;J<3;++J){
                        const float X96=A+242+J*107;
                        const bool Loose96=Morning96.Matches(J);
                        DrawRect(Threads96[J],X96*U,(B+(Loose96?443:425))*U,6*U,(Loose96?31:49)*U);
                        if(J==Dial96)DrawRect(Ink,(X96-17)*U,(B+481)*U,40*U,3*U);
                    }
                }else Flow(A+25,Cursor,637,Answer96::Tap(Site,Dial96),Gold);
                Put(A+25,B+547,TEXT("Arrows   Turn      E   Confirm      Tab   Leave"),Ice);
            }else Put(A+25,B+547,TEXT("Number   Reply      Tab   Leave"),Ice);
        }else{
            if(Key98&&Key98->Options[0].Code){
                Put(A+25,B+316,TEXT("THE QUIET KEY"),Gold,.9f);
                for(int J=0;J<2;++J)if(Key98->Options[J].Code){
                    Put(A+25,B+350+54*J,J?TEXT("2"):TEXT("1"),Gold);
                    Flow(A+58,B+350+54*J,599,Key98->Options[J].Label,Ice);
                }
            }
            Put(A+25,B+477,Morning96.Done()?TEXT("REVISIT"):TEXT("NEXT STOP"),Gold);
            Put(A+25,B+509,RouteName88(RouteLead89(Errand,CourtBase96+Site,Transit87.x)),Ice);
        }
    }else if(V->bOpen&&V->Tower->FilmNotes&&ViewLight95){
        const float A=W-653,B=H-580;
        Panel(A,B,621,552);
        Put(A+25,B+19,TEXT("FIRST LIGHT    /    HARBOUR WALK"),Gold);
        Put(A+25,B+56,Dawn95.Ready()?Dawn95.Current().Label:TEXT("Public directory"),Ice,1.05f);
        Put(A+25,B+101,TEXT("West     First Light and the courier stand"),Ink);
        Put(A+25,B+132,TEXT("Center   Ward Pianos"),Ink);
        Put(A+25,B+163,TEXT("East     Field Office and the night gate"),Ink);
        if(Dawn95.Ready()){
            const auto& P=Dawn95.Current();
            Put(A+25,B+217,Place95::Stop(Dawn95.NextSite()).Name,Ice);
            if(P.Rooms==2)Put(A+25,B+248,Place95::Stop(P.At[1].Site).Name,Ice);
            if(!P.Rooms)Flow(A+25,B+248,562,P.Trace[0],Ice);
            if(P.Slot>=0)Put(A+25,B+357,FString::Printf(TEXT("Drawer   %s"),Place95::Tap(1,P.Slot)),Gold);
            if(P.Cycle>=0)Put(A+314,B+357,FString::Printf(TEXT("Hammer   %s"),Place95::Tap(3,P.Cycle)),Gold);
        }
        Flow(A+25,B+399,565,TEXT("Each shop has a second exit to the covered walk. G switches between leads when two appointments are open."),Ink);
        Put(A+25,B+503,TEXT("N   Close      G   Guide      F5   Save"),Gold);
    }else if(V->bOpen&&V->Tower->Reading95>=0){
        const int Site=V->Tower->Reading95;
        const int Dial95=V->Tower->Angle95;
        const auto* Local=Dawn95.At(Site);
        const auto* Page95=Dawn95.Ready()?&Dawn95.Current():nullptr;
        constexpr const TCHAR* Ambient[]={TEXT("A chair faces the wall."),TEXT("Three handles in a row."),
            TEXT("A folded towel."),TEXT("Three keys have no strings."),TEXT("A roll of tracing paper."),
            TEXT("A crack in the glass."),TEXT("A bicycle waits at the stand."),TEXT("The night hatch is shut.")};
        const float A=W-730,B=H-631;
        Panel(A,B,698,603);
        Put(A+25,B+19,Dawn95.Done()?Page95->Label:TEXT("FIRST LIGHT    /    HARBOUR WALK"),Gold);
        Put(A+25,B+57,Local?Local->Actor:Place95::Stop(Site).Name,Ice,1.12f);
        const auto* Key98=Margin98::Inspect(Proof98,LaneBase95+Site);
        float Cursor=Flow(A+25,B+99,637,Local?Local->Text:Key98&&Key98->Note?Key98->Note:Morning96.ReturnVisit(Site)?Morning96.ReturnVisit(Site):Page95?Page95->Trace[Site]:Ambient[Site],Ink)+15;
        if(Local&&Page95){
            for(int K=0;K<Local->Count;++K){
                const auto* Caption=Page95->Choices[Local->Offset+K].Text;
                const bool Selected=Local->Dial&&(Site==5?Dawn95.Matches(Dial95):K==Dial95);
                Cursor=Flow(A+25,Cursor,637,FString::Printf(TEXT("%d    %s"),K+1,Caption),Selected?Gold:Ice)+7;
            }
            if(Page95->Rooms==2){
                const int Other=Page95->At[Page95->At[0].Site==Site?1:0].Site;
                Flow(A+25,Cursor,637,FString::Printf(TEXT("G   Try %s instead"),Place95::Stop(Other).Name),Gold);
            }
            if(Local->Dial){
                if(Site==5){
                    Flow(A+25,Cursor,637,FString::Printf(TEXT("Drawer %d   /   Hammer %d   /   %s   /   %s"),
                        Page95->Slot+1,Page95->Cycle+1,Place95::Tap(Site,Dial95),
                        Dawn95.Matches(Dial95)?TEXT("Continuous handrail"):TEXT("Broken ends")),Gold);
                    const float X=A+256+90*Dawn95.Alignment(),Y=A+256+90*Dial95;
                    DrawRect(Gold,(X-144)*U,(B+442)*U,148*U,4*U);
                    DrawRect(Gold,X*U,(B+442)*U,4*U,23*U);
                    DrawRect(Ice,Y*U,(B+465)*U,4*U,23*U);
                    DrawRect(Ice,Y*U,(B+484)*U,148*U,4*U);
                }else Flow(A+25,Cursor,637,Place95::Tap(Site,Dial95),Gold);
                Put(A+25,B+547,TEXT("Arrows   Turn      E   Confirm      Tab   Leave"),Ice);
            }else Put(A+25,B+547,TEXT("Number   Reply      Tab   Leave"),Ice);
        }else{
            if(Key98&&Key98->Options[0].Code){
                Put(A+25,B+316,TEXT("THE QUIET KEY"),Gold,.9f);
                for(int J=0;J<2;++J)if(Key98->Options[J].Code){
                    Put(A+25,B+350+54*J,J?TEXT("2"):TEXT("1"),Gold);
                    Flow(A+58,B+350+54*J,599,Key98->Options[J].Label,Ice);
                }
            }
            Put(A+25,B+477,Dawn95.Done()?TEXT("REVISIT"):TEXT("NEXT STOP"),Gold);
            Put(A+25,B+509,RouteName88(RouteLead89(Errand,LaneBase95+Site,Transit87.x)),Ice);
        }
    }else if(V->bOpen&&V->Tower->FilmNotes&&ViewReed94){
        const float A=W-653,B=H-580;
        Panel(A,B,621,552);
        Put(A+25,B+19,TEXT("ROUTE FOUR    /    THE DROWNED ROAD"),Gold);
        Put(A+25,B+56,Island94.Ready()?Island94.Current().Label:TEXT("Public directory"),Ice,1.05f);
        Put(A+25,B+101,TEXT("West    Arthur Pike and the turning shed"),Ink);
        Put(A+25,B+132,TEXT("Bus      Hugh Ward and the listening pipe"),Ink);
        Put(A+25,B+163,TEXT("East     Bird hide and tidal exchange"),Ink);
        if(Island94.Ready()){
            const auto& P=Island94.Current();
            Put(A+25,B+217,Reed94::Stop(Island94.NextSite()).Name,Ice);
            if(P.Rooms==2)Put(A+25,B+248,Reed94::Stop(P.At[1].Site).Name,Ice);
            if(!P.Rooms)Flow(A+25,B+248,562,P.Trace[3],Ice);
            if(P.Slot>=0)Put(A+25,B+356,FString::Printf(TEXT("Cuts   %d   %s"),P.Slot+1,Reed94::Tap(2,P.Slot)),Gold);
            if(P.Cycle>=0)Put(A+314,B+356,FString::Printf(TEXT("Beats   %d   %s"),P.Cycle+1,Reed94::Tap(4,P.Cycle)),Gold);
        }
        Flow(A+25,B+397,565,TEXT("Call or ride the bus with F. The road bell carries across a shorter stretch in rain. You can try again on the way back."),Ink);
        Put(A+25,B+503,TEXT("N   Close      G   Guide      F5   Save"),Gold);
    }else if(V->bOpen&&V->Tower->Reading94>=0){
        const int Site=V->Tower->Reading94;
        const int Index94=V->Tower->Angle94;
        const auto* Local=Island94.At(Site);
        const auto* P=Island94.Ready()?&Island94.Current():nullptr;
        constexpr const TCHAR* Ambient[]={TEXT("A card in the teeth of the punch."),TEXT("A cup left to cool."),
            TEXT("A damp sheet of paper."),TEXT("A fork against the rail."),TEXT("A pipe runs down through the floor."),
            TEXT("A green heron takes flight."),TEXT("An old piano stands on bricks."),TEXT("Three contacts in a porcelain ring.")};
        const float A=W-730,B=H-631;
        Panel(A,B,698,603);
        Put(A+25,B+19,Island94.Done()?P->Label:TEXT("ROUTE FOUR    /    REED ISLAND"),Gold);
        Put(A+25,B+57,Local?Local->Actor:Reed94::Stop(Site).Name,Ice,1.12f);
        float Cursor=Flow(A+25,B+99,637,Local?Local->Text:P?P->Trace[Site]:Ambient[Site],Ink)+15;
        if(const auto* Home95=Dawn95.ReturnVisit(Site))Cursor=Flow(A+25,Cursor,637,Home95,Ice)+14;
        if(Site==4&&(Local||(P&&P->Cycle>=0)))Put(A+25,B+451,V->Tower->Speaker94.Audible?TEXT("M    Mute"):Local?TEXT("M    Listen"):TEXT("M    Replay"),Ice);
        if(Local&&P){
            for(int K=0;K<Local->Count;++K){
                const auto* Caption=P->Choices[Local->Offset+K].Text;
                const bool Selected=Local->Dial&&(Site==7?(K==0&&Island94.Matches(Index94)):K==Index94);
                Cursor=Flow(A+25,Cursor,637,FString::Printf(TEXT("%d    %s"),K+1,Caption),Selected?Gold:Ice)+7;
            }
            if(P->Rooms==2)Flow(A+25,Cursor,637,Site==1?TEXT("G    Walk to Hugh on Route Four instead"):TEXT("G    Meet Arthur at the shed instead"),Gold);
            if(Local->Dial){
                if(Site==7)Flow(A+25,Cursor,637,FString::Printf(TEXT("%d cuts + %d beats    /    %s    /    %s"),
                    P->Slot+1,P->Cycle+1,Reed94::Tap(Site,Index94),Island94.Matches(Index94)?TEXT("E to send"):TEXT("After three, count from one")),Gold);
                else if(Site==4&&Index94==1)Flow(A+25,Cursor,637,FString::Printf(TEXT("%.0f m   /   %s   /   %s"),Transit87.reed,
                    Transit87.wet?TEXT("Rain 696-714 m"):TEXT("Clear 681-729 m"),Reed94::InRange(Transit87.reed,Transit87.wet)?
                        TEXT("BELL    E to record"):Transit87.reedMoving()?TEXT("Listen for the bell"):TEXT("F to cross")),Gold);
                else Flow(A+25,Cursor,637,FString::Printf(TEXT("%s    /    Count %d"),Reed94::Tap(Site,Index94),Index94+1),Gold);
                Put(A+25,B+547,TEXT("Arrows   Turn      E   Confirm      Tab   Leave"),Ice);
            }else Put(A+25,B+547,TEXT("Number   Reply      Tab   Leave"),Ice);
        }else{
            Put(A+25,B+477,Island94.Done()?TEXT("REVISIT"):TEXT("NEXT STOP"),Gold);
            Put(A+25,B+509,RouteName88(RouteLead89(Errand,ReedBase94+Site,Transit87.x)),Ice);
        }
    }else if(V->bOpen&&V->Tower->FilmNotes&&ViewMill93){
        const float A=W-653,B=H-580;
        Panel(A,B,621,552);
        Put(A+25,B+19,TEXT("KILN WALK    /    EAST OF ANCHOR HOUSE"),Gold);
        Put(A+25,B+56,Beds93.Ready()?Beds93.Current().Label:TEXT("Public directory"),Ice,1.05f);
        Put(A+25,B+101,TEXT("West     Bellwether Glass and pay office"),Ink);
        Put(A+25,B+132,TEXT("East     Keel Washhouse and dormitory"),Ink);
        Put(A+25,B+163,TEXT("Bridge    Viewing frame above the canal"),Ink);
        Put(A+25,B+206,TEXT("E    Call lift     /     0    Street     /     1    Bridge"),Gold,.94f);
        if(Beds93.Ready()){
            const auto& Report93=Beds93.Current();
            const int Next=Beds93.NextSite();
            Put(A+25,B+253,Bed93::Stop(Next).Name,Ice);
            const float Bottom93=Flow(A+25,B+290,552,Report93.Trace[Next],Ink);
            if(Next==4)Flow(A+25,Bottom93+10,552,TEXT("Stop the drum with either arrow or let it run with F. E takes the print in front of you."),Ice);
            else if(Next==5)Flow(A+25,Bottom93+10,552,TEXT("Each turn moves the first mark one place clockwise. Three wraps to one. E locks a match. Press 2 to shield the figures."),Ice);
            if(Report93.Slot>=0)Put(A+25,B+415,FString::Printf(TEXT("Pane  %d   %s"),Report93.Slot+1,Bed93::Destination(Report93.Slot)),Ice,.95f);
            if(Report93.Cycle>=0)Put(A+299,B+415,FString::Printf(TEXT("Film  %d   %s"),Report93.Cycle+1,Bed93::PhaseName(Report93.Cycle)),Ice,.95f);
        }
        Put(A+25,B+470,TEXT("N / Tab    Close notes"),Gold);
        Put(A+25,B+505,TEXT("G    Follow the lead after closing"),Ice,.97f);
    }else if(V->bOpen&&V->Tower->Reading93>=0){
        const int Site=V->Tower->Reading93;
        const auto* Local=Beds93.At(Site);
        const auto* Page=Beds93.Ready()?&Beds93.Current():nullptr;
        const bool Dial=Local&&Local->Dial;
        const bool Washer=Local&&Site==4;
        const bool BridgeDial93=Local&&Site==5;
        const int Index93=Washer?Bed93::Step(V->Tower->Drum93):V->Tower->Angle93;
        const TCHAR* Ambient[]={
            TEXT("The clock bites a V out of every card."),
            TEXT("A wedding ring hangs on a chain."),
            TEXT("A triangle of silvered glass lies on black felt."),
            TEXT("A small green bird sewn in running stitch."),
            TEXT("Six sheets tumble behind the glass."),
            TEXT("The dial has three detents."),
            TEXT("Someone is sleeping with their shoes on."),
            TEXT("A pay book is open at the night rate.")};
        const float A=W-730,B=H-631;
        Panel(A,B,698,603);
        Put(A+25,B+19,Beds93.Done()?Page->Label:Site==5?TEXT("GLASS BRIDGE"):Site==0?TEXT("KILN WALK"):
            Site<3||Site==7?TEXT("BELLWETHER GLASS"):TEXT("KEEL WASHHOUSE"),Gold);
        Put(A+25,B+57,Local?Local->Actor:Bed93::Stop(Site).Name,Ice,1.12f);
        float Cursor=Flow(A+25,B+99,637,Local?Local->Text:Page?Page->Trace[Site]:Ambient[Site],Ink)+16;
        if(const auto* Memory94=Island94.ReturnVisit(Site))Cursor=Flow(A+25,Cursor,637,Memory94,Ice)+14;
        if(Local&&Page){
            for(int K=0;K<Local->Count;++K){
                const auto* Option93=Page->Choices[Local->Offset+K].Text;
                const bool Focus93=((Dial||Washer)&&Index93==K)||(BridgeDial93&&K==0&&Beds93.Matches(Index93));
                Cursor=Flow(A+25,Cursor,637,FString::Printf(TEXT("%d    %s"),K+1,Option93),Focus93?Gold:Ice)+7;
            }
            if(Washer){
                const int Left93=int(std::ceil(4.*(1.+Index93-3.*V->Tower->Drum93)));
                const FString Mode93=V->Tower->Brake93?FString(TEXT("Held by hand")):FString::Printf(TEXT("Next in %d s"),Left93);
                Flow(A+25,Cursor,637,FString::Printf(TEXT("%s    /    Mark %d    /    %s"),Bed93::PhaseName(Index93),Index93+1,*Mode93),Gold);
            }
            if(BridgeDial93){
                Flow(A+25,Cursor,637,FString::Printf(TEXT("Pane %d    + %d turns    = %d     /     Film %d"),
                     Page->Slot+1,Index93,(Page->Slot+Index93)%3+1,Page->Cycle+1),Ice);
                Put(A+25,B+482,Beds93.Matches(Index93)?TEXT("The marks meet. E to lock."):TEXT("Turn the pane to the film mark. Three wraps to one."),Gold);
            }
        }else{
            Put(A+25,B+477,Beds93.Done()?TEXT("REVISIT"):TEXT("NEXT STOP"),Gold);
            Put(A+25,B+509,RouteName88(RouteLead89(Errand,MillBase93+Site,Transit87.x)),Ice);
        }
        if(Dial){
            Panel(32,H-226,504,197);
            Flow(50,H-210,466,Bed93::Cue(Index93),Ice);
            Put(50,H-77,Bed93::Destination(Index93),Gold,1.1f);
        }
        Put(A+25,B+558,Dial?TEXT("Arrows   Choose     E   Expose     Tab   Leave"):
            Washer?TEXT("Arrows   Hold     F   Run     E   Print     Tab   Leave"):
            BridgeDial93?TEXT("Arrows   Rotate     E   Lock     2   Mask     Tab   Leave"):
            Local?TEXT("Number   Reply     Tab   Leave     H   View"):
            TEXT("G   Next stop     Tab   Leave     H   View"),Gold,.96f);
    }else if(V->bOpen&&V->Tower->FilmNotes&&ViewRadio92){
        const float A=W-653,B=H-580;
        Panel(A,B,621,552);
        Put(A+25,B+19,TEXT("MARINER PIER    /    EAST OF THE FISH HALL"),Gold);
        Put(A+25,B+56,Keys92.Ready()?Keys92.Current().Label:TEXT("Public directory"),Ice,1.05f);
        Put(A+25,B+101,TEXT("West     Public phone and Mariner Radio"),Ink);
        Put(A+25,B+132,TEXT("Aboard   Mechanic and deck receiver"),Ink);
        Put(A+25,B+163,TEXT("East     Anchor House, kitchen and keys"),Ink);
        Put(A+25,B+206,TEXT("F    Call or sail     /     C    Exterior view"),Gold,.94f);
        if(Keys92.Ready()){
            const auto& File92=Keys92.Current();
            const int Next=Keys92.NextSite();
            Put(A+25,B+253,Key92::Stop(Next).Name,Ice);
            float Bottom92=Flow(A+25,B+290,552,File92.Trace[Next],Ink);
            if(Next==4)Flow(A+25,Bottom92+10,552,TEXT("The kitchen loop carries between the orange buoys. F starts a crossing even while tuning. You can try again on the way back."),Ice);
            else if(File92.Slot>=0)Flow(A+25,Bottom92+10,552,File92.Trace[4],Ink);
        }else{
            Flow(A+25,B+257,550,TEXT("Walk east to the open gangway. F brings the launch back empty. Step clear of the doors and use F again to sail."),Ink);
        }
        Put(A+25,B+470,TEXT("N / Tab    Close notes"),Gold);
        Put(A+25,B+505,TEXT("G    Follow the lead after closing"),Ice,.97f);
    }else if(V->bOpen&&V->Tower->Reading92>=0){
        const int Site=V->Tower->Reading92;
        const auto* Local=Keys92.At(Site);
        const auto* Page=Keys92.Ready()?&Keys92.Current():nullptr;
        const bool Dial=Local&&Local->Dial;
        const TCHAR* Ambient[]={
            TEXT("There is salt in the coin return."),
            TEXT("A saucer of small change on the desk."),
            TEXT("A red switch worn down to the brass."),
            TEXT("A reel of sticking plaster."),
            TEXT("The panel has three illuminated bands."),
            TEXT("A letter protrudes from the sixth slot."),
            TEXT("Someone has folded a photograph under the short leg."),
            TEXT("One of the keys still has its paper tag.")};
        const float A=W-730,B=H-631;
        Panel(A,B,698,603);
        Put(A+25,B+19,Keys92.Done()?Page->Label:Site<3?TEXT("MARINER RADIO"):Site<5?TEXT("THE LINNET"):TEXT("ANCHOR HOUSE    /    FLAT SIX"),Gold);
        Put(A+25,B+57,Local?Local->Actor:Key92::Stop(Site).Name,Ice,1.12f);
        FString Past92=Page?Page->Trace[Site]:Ambient[Site];
        if(const auto* Back93=Beds93.ReturnVisit(Site)){
            Past92+=TEXT("\n\n");
            Past92+=Back93;
        }
        float Cursor=Flow(A+25,B+99,637,Local?Local->Text:*Past92,Ink)+16;
        if(Local&&Page){
            for(int K=0;K<Local->Count;++K){
                const auto* Line92=Page->Choices[Local->Offset+K].Text;
                Cursor=Flow(A+25,Cursor,637,FString::Printf(TEXT("%d    %s"),K+1,Line92),
                            Dial&&V->Tower->Band92==K?Gold:Ice)+7;
            }
            if(Dial)Flow(A+25,Cursor,637,Key92::InRange(Transit87.ferry)?TEXT("KITCHEN LIVE   /   E records the selected band"):
                Transit87.ferryMoving()?TEXT("Kitchen out of range   /   Watch the buoys"):TEXT("F to sail   /   Kitchen offline at the pier"),Gold);
        }else{
            Put(A+25,B+477,Pending98?TEXT("THE BLUE HOUR"):Pending97?TEXT("THE WAKE-UP CALL"):Pending96?TEXT("THE MORNING ANSWER"):Pending95?TEXT("A PLACE LAID TWICE"):Pending94?TEXT("A REST BETWEEN STOPS"):Pending93?TEXT("THE FIRST BED"):Keys92.Done()?TEXT("REVISIT"):TEXT("NEXT STOP"),Gold);
            Put(A+25,B+509,RouteName88(RouteLead89(Errand,RadioBase92+Site,Transit87.x)),Ice);
        }
        if(Dial){
            Panel(32,H-226,504,197);
            Flow(50,H-210,466,Key92::Cue(V->Tower->Band92),Ice);
            Put(50,H-77,Key92::Destination(V->Tower->Band92),Gold,1.1f);
        }
        if(Site==4&&Page&&(Dial||Page->Slot>=0))
            Put(A+25,B+446,V->Tower->Speaker92.Audible?TEXT("M    Mute receiver"):Dial?TEXT("M    Listen"):TEXT("M    Replay recording"),Ice);
        Put(A+25,B+558,Dial?TEXT("Arrows   Tune     E   Record     F   Sail     Tab   Leave"):
            Local?TEXT("Number   Reply     Tab   Leave     H   View"):
            TEXT("G   Next stop     Tab   Leave     H   View"),Gold,.96f);
    }else if(V->bOpen&&V->Tower->FilmNotes&&ViewMarket91){
        const float A=W-653,B=H-580;
        Panel(A,B,621,552);
        Put(A+25,B+19,TEXT("THE SOUNDINGS    /    EAST OF THE CAMEO"),Gold);
        Put(A+25,B+56,Shoes91.Ready()?Shoes91.Current().Label:TEXT("Public directory"),Ice,1.05f);
        Put(A+25,B+101,TEXT("0    Fish hall        Scales, Ruth and freight lift"),Ink);
        Put(A+25,B+132,TEXT("1    Below             Repairs and collection window"),Ink);
        Put(A+25,B+163,TEXT("West ramp          Down the slope and turn right"),Ink);
        Put(A+25,B+206,TEXT("E    Call lift     /     0 or 1 inside     /     Z    Weather"),Gold,.94f);
        if(Shoes91.Ready()){
            const auto& Record91=Shoes91.Current();
            const int Next=Shoes91.NextSite();
            Put(A+25,B+253,Record91.Rooms==2?TEXT("TWO COUNTERS    /    CHOOSE THE ORDER"):Sole91::Stop(Next).Name,Ice);
            Flow(A+25,B+290,552,Record91.Rooms==2?
                TEXT("At the scales or the cabinet, G switches to the other lead before you commit. Rain can lift the old ink. Drying the ticket first changes the result."):
                Record91.Trace[Next],Ink);
        }else{
            Flow(A+25,B+257,550,TEXT("Take the west ramp to go below. The freight lift at the back of the fish hall serves both floors. The shift bell is on the east landing."),Ink);
        }
        Put(A+25,B+470,TEXT("N / Tab    Close notes"),Gold);
        Put(A+25,B+505,TEXT("G    Follow the lead after closing"),Ice,.97f);
    }else if(V->bOpen&&V->Tower->Reading91>=0){
        const int Site=V->Tower->Reading91;
        const auto* Local=Shoes91.At(Site);
        const auto* Page=Shoes91.Ready()?&Shoes91.Current():nullptr;
        const bool Dial=Local&&Local->Dial;
        const bool Both=Local&&Page&&Page->Rooms==2;
        const TCHAR* Ambient[]={
            TEXT("Two brass rollers. Today’s first ticket."),
            TEXT("The scale pan is stippled with rust."),
            TEXT("A row of numbers written on waxed paper."),
            TEXT("A strip of leather and a tin of yellow polish."),
            TEXT("A lever at rest."),
            TEXT("A pair of gloves on an old wooden peg."),
            TEXT("A green curtain behind the glass."),
            TEXT("The bell has a salt stain running down its side.")};
        const float A=W-730,B=H-631;
        Panel(A,B,698,603);
        Put(A+25,B+19,Shoes91.Done()?Page->Label:Site==0||Site==7?TEXT("EAST LANDING"):
            Site<3?TEXT("THE SOUNDINGS   /   FISH HALL"):TEXT("SHOE REPAIRS   /   LOWER FLOOR"),Gold);
        Put(A+25,B+57,Local?Local->Actor:Sole91::Stop(Site).Name,Ice,1.12f);
        FString Past91=Page?Page->Trace[Site]:Ambient[Site];
        if(const auto* Back92=Keys92.ReturnVisit(Site)){
            Past91+=TEXT("\n\n");
            Past91+=Back92;
        }
        float Cursor=Flow(A+25,B+99,637,Local?Local->Text:*Past91,Ink)+16;
        if(Local&&Page){
            for(int K=0;K<Local->Count;++K){
                const auto* Line91=Page->Choices[Local->Offset+K].Text;
                Cursor=Flow(A+25,Cursor,637,FString::Printf(TEXT("%d    %s"),K+1,Line91),
                            Dial&&V->Tower->Impression91==K?Gold:Ice)+7;
            }
            if(Both)Cursor=Flow(A+25,Cursor,637,FString::Printf(TEXT("%d    Visit %s first"),Local->Count+1,
                Site==1?TEXT("the drying cabinet"):TEXT("the fish scales")),Ink)+7;
            if(Site==1)Flow(A+25,Cursor,637,Transit87.wet?TEXT("Rain is falling into the pan."):
                TEXT("The gutter is dry. Z changes weather."),Gold);
        }else{
            Put(A+25,B+477,Pending98?TEXT("THE BLUE HOUR"):Pending97?TEXT("THE WAKE-UP CALL"):Pending96?TEXT("THE MORNING ANSWER"):Pending95?TEXT("A PLACE LAID TWICE"):Pending94?TEXT("A REST BETWEEN STOPS"):Pending93?TEXT("THE FIRST BED"):Pending92?TEXT("THE SPARE KEY"):Shoes91.Done()?TEXT("REVISIT"):TEXT("NEXT STOP"),Gold);
            Put(A+25,B+509,RouteName88(RouteLead89(Errand,MarketBase91+Site,Transit87.x)),Ice);
        }
        if(Dial){
            Panel(32,H-226,504,197);
            Flow(50,H-210,466,Sole91::Cue(V->Tower->Impression91),Ice);
            Put(50,H-77,Sole91::Destination(V->Tower->Impression91),Gold,1.1f);
        }
        Put(A+25,B+558,Dial?TEXT("Arrows   Preview     E   Press wax     Tab   Leave"):
            Both?TEXT("Number   Reply     G   Other counter     Tab   Leave"):
            Local?TEXT("Number   Reply     Tab   Leave     H   View"):
            TEXT("G   Next stop     T   Quay     Tab   Leave     H   View"),Gold,.96f);
    }else if(V->bOpen&&V->Tower->FilmNotes&&ViewLine90){
        const float A=W-653,B=H-580;
        Panel(A,B,621,552);
        Put(A+25,B+19,TEXT("FARTHING MARKET    /    CAR 12"),Gold);
        Put(A+25,B+56,Cut90.Ready()?Cut90.Current().Label:TEXT("Public directory"),Ice,1.05f);
        Put(A+25,B+101,TEXT("Argent Steps       Tram clock and west platform"),Ink);
        Put(A+25,B+132,TEXT("Weather Walk     Follow the tin birds along the rail"),Ink);
        Put(A+25,B+163,TEXT("The Cameo          East platform and street screen"),Ink);
        Put(A+25,B+206,TEXT("F    Call or depart     /     C    Change camera"),Gold,.94f);
        if(Cut90.Ready()){
            const int Next=Cut90.NextSite();
            Put(A+25,B+253,Reel90::Stop(Next).Name,Ice);
            Flow(A+25,B+290,552,Cut90.Current().Trace[Next],Ink);
        }else{
            Flow(A+25,B+257,550,TEXT("Walk east past the baths. Step inside the tram before pressing F. You can walk along the aisle while it moves. The cinema entrance faces the far platform."),Ink);
        }
        Put(A+25,B+470,TEXT("N / Tab    Close notes"),Gold);
        Put(A+25,B+505,TEXT("G    Follow the lead after closing"),Ice,.97f);
    }else if(V->bOpen&&V->Tower->Reading90>=0){
        const int Site=V->Tower->Reading90;
        const auto* Local=Cut90.At(Site);
        const auto* Page=Cut90.Ready()?&Cut90.Current():nullptr;
        const bool Dial=Local&&Local->Dial;
        const TCHAR* Ambient[]={
            TEXT("A folded timetable. Inside is the price of a second ticket."),
            TEXT("A roll of blue paper turns on a spindle."),
            TEXT("Seat twelve faces the baths."),
            TEXT("A tin bird with a tail made of paper."),
            TEXT("A reel waits on the bench."),
            TEXT("A ring of dust on the ticket counter."),
            TEXT("The screen is still dark.")};
        const float A=W-730,B=H-631;
        Panel(A,B,698,603);
        Put(A+25,B+19,Cut90.Done()?Page->Label:Site==1||Site==2?TEXT("CAR 12"):
            Site==4||Site==5?TEXT("THE CAMEO"):TEXT("FARTHING MARKET"),Gold);
        Put(A+25,B+57,Local?Local->Actor:Reel90::Stop(Site).Name,Ice,1.12f);
        FString Past90(Local?Local->Text:Page?Page->Trace[Site]:Ambient[Site]);
        if(Site==6&&!Shoes91.Log.empty()){
            Past90.RemoveFromEnd(TEXT(" You took the early shift."));
            Past90.RemoveFromEnd(TEXT(" You promised to find Ruth."));
        }
        if(const auto* Visit91=Shoes91.ReturnVisit(Site)){
            Past90+=TEXT("\n\n");
            Past90+=Visit91;
        }
        float Cursor=Flow(A+25,B+99,637,Past90,Ink)+16;
        if(Local&&Page){
            for(int K=0;K<Local->Count;++K){
                const auto* Line90=Page->Choices[Local->Offset+K].Text;
                Cursor=Flow(A+25,Cursor,637,FString::Printf(TEXT("%d    %s"),K+1,Line90),
                            Dial&&V->Tower->Frame90==K?Gold:Ice)+7;
            }
        }else{
            Put(A+25,B+477,Pending98?TEXT("THE BLUE HOUR"):Pending97?TEXT("THE WAKE-UP CALL"):Pending96?TEXT("THE MORNING ANSWER"):Pending95?TEXT("A PLACE LAID TWICE"):Pending94?TEXT("A REST BETWEEN STOPS"):Pending93?TEXT("THE FIRST BED"):Pending92?TEXT("THE SPARE KEY"):Pending91?TEXT("THE OTHER FOOT"):Cut90.Done()?TEXT("REVISIT"):TEXT("NEXT STOP"),Gold);
            Put(A+25,B+509,RouteName88(RouteLead89(Errand,TramBase90+Site,Transit87.x)),Ice);
        }
        if(Dial){
            Panel(32,H-226,504,197);
            Flow(50,H-210,466,Reel90::Cue(V->Tower->Frame90),Ice);
            Put(50,H-77,Reel90::Destination(V->Tower->Frame90),Gold,1.1f);
        }
        Put(A+25,B+558,Dial?TEXT("Arrows   Preview     E   Enlarge     Tab   Leave"):
            Local?TEXT("Number   Reply     Tab   Leave     H   View"):
            TEXT("G   Next stop     T   Quay     Tab   Leave     H   View"),Gold,.96f);
    }else if(V->bOpen&&V->Tower->FilmNotes&&ViewBath89){
        const float A=W-653,B=H-580;
        Panel(A,B,621,552);
        Put(A+25,B+19,TEXT("ARGENT BATHS    /    EAST OF LOW WATER POST"),Gold);
        Put(A+25,B+56,Claim89.Ready()?Claim89.Current().Label:TEXT("Public directory"),Ice,1.08f);
        Put(A+25,B+101,TEXT("Boardwalk       Party line"),Ink);
        Put(A+25,B+132,TEXT("0    Reception     Counter, locker 14 and towel return"),Ink);
        Put(A+25,B+163,TEXT("1    Service         Steam press and pumps"),Ink);
        Put(A+25,B+206,TEXT("E    Call lift     /     Step inside and press 0 or 1"),Gold,.94f);
        if(Claim89.Ready()){
            const auto& Page=Claim89.Current();
            Put(A+25,B+253,Page.Rooms==2?TEXT("TWO LEADS    /    VISIT IN EITHER ORDER"):
                Claim89.Done()?TEXT("PARTY LINE"):Towel89::Stop(Claim89.NextSite()).Name,Ice);
            Flow(A+25,B+290,552,Page.Rooms==2?
                TEXT("Locker 14 is downstairs. Tomas is at the pumps above it. Press G before answering to visit the other floor first."):
                Page.Trace[Claim89.Done()?0:Claim89.NextSite()],Ink);
        }else{
            Flow(A+25,B+257,550,TEXT("Enter from the boardwalk near the party line. The lift at the back of reception goes up to the service rooms. To get back outside, take it down to 0 and walk past the towel counter."),Ink);
        }
        Put(A+25,B+470,TEXT("N / Tab    Close notes"),Gold);
        Put(A+25,B+505,V->Tower->OnRoute?TEXT("T    Return to quay      G    Guide after closing"):
            TEXT("G    Follow the lead after closing"),Ice,.97f);
    }else if(V->bOpen&&V->Tower->Reading89>=0){
        const int Site=V->Tower->Reading89;
        const auto* Local=Claim89.At(Site);
        const auto* Page=Claim89.Ready()?&Claim89.Current():nullptr;
        const bool Dial=Local&&Local->Dial;
        const bool Other=Local&&Page&&Page->Rooms==2;
        const TCHAR* Ambient[]={
            TEXT("You hear somebody breathing on the line. A second receiver goes down, very gently."),
            TEXT("A piece of green thread is caught in the wood. You can still smell soap on it."),
            TEXT("The enamel around the keyhole has worn away in the shape of a thumb."),
            TEXT("There’s a little crescent of rust on the underside of the press. It would leave a mark on white cloth."),
            TEXT("Every few seconds one pump misses a beat. In the gap you can hear the taps downstairs."),
            TEXT("You can hear the wheels of a laundry cart moving away on the other side.")};
        const float Extra89=Local&&!Dial&&Local->Count>=3?78.f:0.f;
        const float A=W-653-Extra89,B=H-631;
        Panel(A,B,621+Extra89,603);
        Put(A+25,B+19,Claim89.Done()?Page->Label:Site==0?TEXT("ARGENT BATHS    /    BOARDWALK"):
            Site==3||Site==4?TEXT("1    SERVICE ROOMS"):TEXT("0    RECEPTION"),Gold);
        Put(A+25,B+57,Local?Local->Actor:Towel89::Stop(Site).Name,Ice,1.14f);
        const auto* Words89=Local?Local->Text:Page?Page->Trace[Site]:Ambient[Site];
        FString Past89(Words89);
        if(Site==0&&!Cut90.Log.empty()){
            Past89.RemoveFromEnd(TEXT(" You kept a seat for Tomas."));
            Past89.RemoveFromEnd(TEXT(" You promised to walk Dora home."));
        }
        if(const auto* Visit90=Cut90.ReturnVisit(Site)){
            Past89+=TEXT("\n\n");
            Past89+=Visit90;
        }
        float Cursor=Flow(A+25,B+99,555+Extra89,Past89,Ink)+16;
        if(Local&&Page){
            for(int K=0;K<Local->Count;++K){
                const auto* Label89=Page->Choices[Local->Offset+K].Text;
                Cursor=Flow(A+25,Cursor,555+Extra89,FString::Printf(TEXT("%d    %s"),K+1,Label89),
                            Dial&&V->Tower->Heat89==K?Gold:Ice)+8;
            }
            if(Other)Flow(A+25,Cursor,555+Extra89,FString::Printf(TEXT("%d    Visit %s first"),Local->Count+1,
                Site==2?TEXT("the pumps upstairs"):TEXT("locker 14 downstairs")),Ink);
        }else{
            const int Next=RouteLead89(Errand,BathBase89+Site,Transit87.x);
            Put(A+25,B+477,Pending98?TEXT("THE BLUE HOUR"):Pending97?TEXT("THE WAKE-UP CALL"):Pending96?TEXT("THE MORNING ANSWER"):Pending95?TEXT("A PLACE LAID TWICE"):Pending94?TEXT("A REST BETWEEN STOPS"):Pending93?TEXT("THE FIRST BED"):Pending92?TEXT("THE SPARE KEY"):Pending91?TEXT("THE OTHER FOOT"):Pending90?TEXT("THE BACK ROW"):Claim89.Done()?TEXT("REVISIT"):TEXT("NEXT STOP"),Gold);
            Put(A+25,B+509,RouteName88(Next),Ice);
        }
        if(Dial){
            Panel(32,H-226,548,197);
            Flow(50,H-210,502,Towel89::Cue(V->Tower->Heat89),Ice);
            for(int K=0;K<3;++K)Put(50+165.f*K,H-81,Towel89::Destination(K),K==V->Tower->Heat89?Gold:Ink,1.13f);
        }
        Put(A+25,B+558,Dial?TEXT("Arrows   Preview     E   Set heat     Tab   Leave"):Other?
            TEXT("Number   Reply     G   Switch     Tab   Leave"):
            Local?TEXT("Number   Reply     Tab   Leave     H   View"):
            TEXT("G   Next stop     T   Quay     Tab   Leave     H   View"),Gold,.96f);
    }else if(V->bOpen&&V->Tower->FilmNotes&&ViewPost88){
        const float A=W-653,B=H-580;
        Panel(A,B,621,552);
        Put(A+25,B+19,TEXT("LOW WATER POST    /    EAST OF LANTERN HILL"),Gold);
        Put(A+25,B+56,Letter88.Ready()?Letter88.Current().Label:TEXT("Public directory"),Ice,1.08f);
        Put(A+25,B+101,TEXT("Boardwalk      Diver’s bench and parcel chute"),Ink);
        Put(A+25,B+132,TEXT("West    Tide clock      /      East    Red telephone"),Ink);
        Put(A+25,B+163,TEXT("Sorting hall    Impression press and witness counter"),Ink);
        Put(A+25,B+206,Transit87.wet?TEXT("West crossing flooded    /    Use the east gate"):
            TEXT("Low water    /    Both crossings open"),Gold,.94f);
        if(Letter88.Ready()){
            const auto& Page=Letter88.Current();
            Put(A+25,B+253,Page.Rooms==2?TEXT("TWO LEADS    /    VISIT IN EITHER ORDER"):
                Letter88.Done()?TEXT("DELIVERY RECORD"):Signature88::Stop(Letter88.NextSite()).Name,Ice);
            Flow(A+25,B+290,552,Page.Rooms==2?
                TEXT("Walk between the tide clock and the red telephone. Press G before answering to visit the other gate first."):
                Page.Trace[Letter88.Done()?5:Letter88.NextSite()],Ink);
        }else{
            Flow(A+25,B+257,550,TEXT("Both gates lead to the sorting hall. The covered east crossing stays dry. Walk west past the diver’s bench to reach Lantern Hill and its bus platform."),Ink);
        }
        Put(A+25,B+470,TEXT("N / Tab    Close notes"),Gold);
        Put(A+25,B+505,V->Tower->OnRoute?TEXT("T    Return to quay      G    Guide after closing"):
            TEXT("G    Follow the lead after closing"),Ice,.97f);
    }else if(V->bOpen&&V->Tower->Reading88>=0){
        const int Site=V->Tower->Reading88;
        const auto* Local=Letter88.At(Site);
        const auto* Page=Letter88.Ready()?&Letter88.Current():nullptr;
        const bool Dial=Local&&Local->Dial;
        const bool Other=Local&&Page&&Page->Rooms==2;
        const TCHAR* Ambient[]={
            TEXT("A line of pale salt runs halfway up the bench legs. There’s another line just under the seat."),
            TEXT("Someone has scratched a second set of hours on the glass, just below the printed ones."),
            TEXT("The earpiece is dry. When you lift it, you hear rain on a roof at the other end."),
            TEXT("The rollers have left a blue seam along the edge of the blotting paper."),
            TEXT("The pen is on a chain. It reaches the first line easily. You have to turn the book to write on the second."),
            TEXT("From inside the chute comes the sound of something small rolling back and forth with the swell.")};
        const float Extra88=Local&&!Dial&&Local->Count>=3?78.f:0.f;
        const float A=W-653-Extra88,B=H-631;
        Panel(A,B,621+Extra88,603);
        Put(A+25,B+19,Letter88.Done()?Page->Label:Site==3||Site==4?TEXT("SORTING HALL"):TEXT("LOW WATER POST"),Gold);
        Put(A+25,B+57,Local?Local->Actor:Signature88::Stop(Site).Name,Ice,1.14f);
        const auto* Words88=Local?Local->Text:Page?Page->Trace[Site]:Ambient[Site];
        FString Visit89(Words88);
        if(Site==5&&!Claim89.Log.empty()){
            Visit89.RemoveFromEnd(TEXT(" You promised to wait on the steps."));
            Visit89.RemoveFromEnd(TEXT(" You offered to answer the first call."));
        }
        if(Claim89.Done()){
            if(const auto* Reminder89=Towel89::AfterWash(Claim89.Current().Decision,Site)){
                Visit89+=TEXT("\n\n");
                Visit89+=Reminder89;
            }
        }
        float Cursor=Flow(A+25,B+99,555+Extra88,Visit89,Ink)+16;
        if(Local&&Page){
            for(int K=0;K<Local->Count;++K){
                const auto* Label88=Page->Choices[Local->Offset+K].Text;
                Cursor=Flow(A+25,Cursor,555+Extra88,FString::Printf(TEXT("%d    %s"),K+1,Label88),
                            Dial&&V->Tower->Imprint88==K?Gold:Ice)+8;
            }
            if(Other)Flow(A+25,Cursor,555+Extra88,FString::Printf(TEXT("%d    Visit %s first"),Local->Count+1,
                Site==1?TEXT("the red telephone"):TEXT("the tide clock")),Ink);
        }else{
            const int Next=RouteLead89(Errand,PostBase88+Site,Transit87.x);
            Put(A+25,B+477,Pending98?TEXT("THE BLUE HOUR"):Pending97?TEXT("THE WAKE-UP CALL"):Pending96?TEXT("THE MORNING ANSWER"):Pending95?TEXT("A PLACE LAID TWICE"):Pending94?TEXT("A REST BETWEEN STOPS"):Pending93?TEXT("THE FIRST BED"):Pending92?TEXT("THE SPARE KEY"):Pending91?TEXT("THE OTHER FOOT"):Pending90?TEXT("THE BACK ROW"):Pending89?TEXT("THE LAST TOWEL"):Letter88.Done()?TEXT("REVISIT"):TEXT("NEXT STOP"),Gold);
            Put(A+25,B+509,RouteName88(Next),Ice);
        }
        if(Dial){
            Panel(32,H-226,548,197);
            Flow(50,H-210,502,Signature88::Cue(V->Tower->Imprint88),Ice);
            for(int K=0;K<3;++K)Put(50+165.f*K,H-81,Signature88::Destination(K),K==V->Tower->Imprint88?Gold:Ink,1.13f);
        }
        Put(A+25,B+558,Dial?TEXT("Arrows   Preview     E   Press     Tab   Leave"):Other?
            TEXT("Number   Reply     G   Switch     Tab   Leave"):
            Local?TEXT("Number   Reply     Tab   Leave     H   View"):
            TEXT("G   Next stop     T   Quay     Tab   Leave     H   View"),Gold,.96f);
    }else if(V->bOpen&&V->Tower->FilmNotes&&!V->Tower->Afloat&&!V->Tower->Indoors&&(V->Tower->OnRoute||Fare87.Ready())){
        const float A=W-653,B=H-580;
        Panel(A,B,621,552);
        Put(A+25,B+19,TEXT("NIGHT BUS     /     EAST QUAY TO LANTERN HILL"),Gold);
        Put(A+25,B+56,Fare87.Ready()?Fare87.Current().Label:TEXT("Route directory"),Ice,1.08f);
        Put(A+25,B+101,TEXT("East Quay         Dispatch and west platform"),Ink);
        Put(A+25,B+132,TEXT("On board           Fare punch and stop request"),Ink);
        Put(A+25,B+163,TEXT("Lantern Hill     Bakery, driver’s flat and telephone"),Ink);
        Put(A+25,B+206,Transit87.wet?TEXT("Flooding    /    Use the covered half of the bridge"):
            TEXT("Bridge open    /    Both sides clear"),Gold,.94f);
        if(Fare87.Ready()){
            const auto& Page=Fare87.Current();
            Put(A+25,B+253,Page.Rooms==2?TEXT("TWO LEADS    /    VISIT IN EITHER ORDER"):
                Fare87.Done()?TEXT("RETURN SERVICE"):Window87::Stop(Fare87.NextSite()).Name,Ice);
            Flow(A+25,B+290,552,Page.Rooms==2?
                TEXT("Visit the bakery and the driver’s flat. Press G before answering to walk to the other door."):
                Page.Trace[Fare87.Done()?5:Fare87.NextSite()],Ink);
        }else{
            Flow(A+25,B+257,550,TEXT("Call the bus with F by either platform sign. Step clear of the doors and press F again to leave. Low Water Post is just east of Lantern Hill. You can walk the whole way."),Ink);
        }
        Put(A+25,B+470,TEXT("N / Tab    Close notes"),Gold);
        Put(A+25,B+505,V->Tower->OnRoute?TEXT("T    Return to quay      G    Guide after closing"):
            TEXT("G    Follow the lead after closing"),Ice,.97f);
    }else if(V->bOpen&&V->Tower->Reading87>=0){
        const int Site=V->Tower->Reading87;
        const auto* Local=Fare87.At(Site);
        const auto* Page=Fare87.Ready()?&Fare87.Current():nullptr;
        const bool Dial=Local&&Local->Dial;
        const bool Other=Local&&Page&&Page->Rooms==2;
        const TCHAR* Ambient[]={
            TEXT("There is a notch in the counter where drivers sharpened the same pencil for years."),
            TEXT("The jaws are warm. The conductor has stuck a plaster over the sharp end of the lever."),
            TEXT("The cord still has a knot in it, just low enough for someone sitting down."),
            TEXT("Somebody has cut a window in the paper bag to let the steam out."),
            TEXT("A pair of slippers is lined up against the skirting board, toes facing the hall."),
            TEXT("Someone has wound the receiver cable around a pencil to put the spring back in it.")};
        const float Extra87=Site==5&&Local&&Local->Count>=3?78.f:0.f;
        const float A=W-653-Extra87,B=H-631;
        Panel(A,B,621+Extra87,603);
        Put(A+25,B+19,Fare87.Done()?Page->Label:Site==0?TEXT("EAST QUAY"):Site<=2?TEXT("NIGHT BUS"):TEXT("LANTERN HILL"),Gold);
        Put(A+25,B+57,Local?Local->Actor:Window87::Stop(Site).Name,Ice,1.14f);
        const auto* Words87=Local?Local->Text:Page?Page->Trace[Site]:Ambient[Site];
        FString ReturnVisit88(Words87);
        if(Site==0&&!Letter88.Log.empty()){
            ReturnVisit88.RemoveFromEnd(TEXT(" The diver is waiting for Mara."));
            ReturnVisit88.RemoveFromEnd(TEXT(" You signed for the dry sack."));
        }
        if(Letter88.Done()){
            if(const auto* Note88=Signature88::HomeNote(Letter88.Current().Decision,Site)){
                ReturnVisit88+=TEXT("\n\n");
                ReturnVisit88+=Note88;
            }
        }
        float Cursor=Flow(A+25,B+99,555+Extra87,ReturnVisit88,Ink)+16;
        if(Local&&Page){
            for(int K=0;K<Local->Count;++K){
                const auto* Label87=Page->Choices[Local->Offset+K].Text;
                Cursor=Flow(A+25,Cursor,555+Extra87,FString::Printf(TEXT("%d    %s"),K+1,Label87),
                            Dial&&V->Tower->Cord87==K?Gold:Ice)+8;
            }
            if(Other)Flow(A+25,Cursor,555+Extra87,FString::Printf(TEXT("%d    Visit %s first"),Local->Count+1,
                Site==3?TEXT("the driver’s flat"):TEXT("Sunroom Bakery")),Ink);
        }else{
            const int Next=RouteLead89(Errand,Site,Transit87.x);
            Put(A+25,B+477,Pending98?TEXT("THE BLUE HOUR"):Pending97?TEXT("THE WAKE-UP CALL"):Pending96?TEXT("THE MORNING ANSWER"):Pending95?TEXT("A PLACE LAID TWICE"):Pending94?TEXT("A REST BETWEEN STOPS"):Pending93?TEXT("THE FIRST BED"):Pending92?TEXT("THE SPARE KEY"):Pending91?TEXT("THE OTHER FOOT"):Pending90?TEXT("THE BACK ROW"):Pending89?TEXT("THE LAST TOWEL"):Pending88?TEXT("THE SECOND SIGNATURE"):Fare87.Done()?TEXT("REVISIT"):TEXT("NEXT STOP"),Gold);
            Put(A+25,B+509,RouteName88(Next),Ice);
        }
        if(Dial){
            Panel(32,H-226,548,197);
            Flow(50,H-210,502,Channels87[V->Tower->Cord87],Ice);
            for(int K=0;K<3;++K)Put(50+165.f*K,H-81,Window87::Destination(K),K==V->Tower->Cord87?Gold:Ink,1.13f);
        }
        Put(A+25,B+558,Dial?(Other?TEXT("Arrows   Read     E   Ring     G   Switch     Tab   Leave"):
            TEXT("Arrows   Read     E   Ring     Tab   Leave")):Other?
            TEXT("Number   Reply     G   Switch     Tab   Leave"):
            Local?TEXT("Number   Reply     Tab   Leave     H   View"):
            TEXT("G   Next stop     T   Quay     Tab   Leave     H   View"),Gold,.96f);
    }else if(V->bOpen&&V->Tower->FilmNotes&&!V->Tower->Afloat&&(V->Tower->Indoors||Relief.Ready())){
        const float A=W-653,B=H-580;
        Panel(A,B,621,552);
        Put(A+25,B+19,TEXT("EAST QUAY HOSPITAL    /    NIGHT SHIFT"),Gold);
        Put(A+25,B+56,Relief.Ready()?Relief.Current().Label:TEXT("Service directory"),Ice,1.08f);
        Put(A+25,B+101,TEXT("0    Admissions        Night desk and dispatch"),Ink);
        Put(A+25,B+132,TEXT("1    Ward Six             Porter’s chart and bedside set"),Ink);
        Put(A+25,B+163,TEXT("2    Night Service     Tea kitchen and laundry"),Ink);
        Put(A+25,B+206,Ward.access?TEXT("Laundry key    /    Issued"):TEXT("Laundry key    /    Staff access only"),Gold,.94f);
        if(Relief.Ready()){
            const auto& Page=Relief.Current();
            Put(A+25,B+253,Page.Rooms==2?TEXT("TWO LEADS    /    INVESTIGATE IN EITHER ORDER"):
                Relief.Done()?TEXT("MORNING POST"):Relief86::Stop(Relief.NextSite()).Name,Ice);
            Flow(A+25,B+290,552,Page.Rooms==2?
                TEXT("Check dispatch downstairs and the bedside set on Ward Six. Press G before answering to change rooms."):
                Page.Trace[Relief.NextSite()],Ink);
        }else{
            Flow(A+25,B+257,550,TEXT("Take the service lift at the back of the main corridor. Press E to call it, step in and choose a floor with 0, 1 or 2."),Ink);
        }
        Put(A+25,B+470,TEXT("N / Tab    Close notes"),Gold);
        Put(A+25,B+505,V->Tower->Indoors?TEXT("T    Return to quay     G    Guide after closing"):
            TEXT("G    Follow the lead after closing"),Ice,.97f);
    }else if(V->bOpen&&V->Tower->Reading86>=0){
        const int Site=V->Tower->Reading86;
        const auto* Local=Relief.At(Site);
        const auto* Page=Relief.Ready()?&Relief.Current():nullptr;
        const bool Dial=Local&&Local->Dial;
        const bool Other=Local&&Page&&Page->Rooms==2;
        const TCHAR* Ambient[]={
            TEXT("The desk bell has been wrapped in a strip of gauze. Behind the glass, every other chair faces the wall."),
            TEXT("The minute hand twitches. Another one stays still. The clock keeps two sets of hours."),
            TEXT("Someone has worn a groove in the clip at the top of the chart. The paper smells of orange peel."),
            TEXT("The cord runs through a ring screwed into the bed frame. It reaches the chair beside the bed."),
            TEXT("Two rings have dried on the counter. A strip of sticking plaster holds the handle on the smaller cup."),
            TEXT("The blue jackets have numbers stitched inside the cuffs.")};
        const float A=W-653,B=H-631;
        Panel(A,B,621,603);
        Put(A+25,B+19,Relief.Done()?Page->Label:Levels86[Site/2],Gold);
        Put(A+25,B+57,Local?Local->Actor:Relief86::Stop(Site).Name,Ice,1.14f);
        const auto* Words86=Local?Local->Text:Page?Page->Trace[Site]:Ambient[Site];
        float Cursor=Flow(A+25,B+99,555,Words86,Ink)+16;
        if(Local&&Page){
            for(int K=0;K<Local->Count;++K){
                const auto* Label86=Page->Choices[Local->Offset+K].Text;
                Cursor=Flow(A+25,Cursor,555,FString::Printf(TEXT("%d    %s"),K+1,Label86),
                            Dial&&V->Tower->Channel86==K?Gold:Ice)+8;
            }
            if(Other)Flow(A+25,Cursor,555,FString::Printf(TEXT("%d    Visit %s first"),Local->Count+1,
                Site==1?TEXT("the bedside set"):TEXT("dispatch")),Ink);
        }else{
            const int Next=Pending86?Relief.NextSite():(Site+1)%(Ward.access?6:5);
            Put(A+25,B+477,PendingRide88?TEXT("NEXT STOP"):Relief.Done()?TEXT("REVISIT"):TEXT("NEXT ROOM"),Gold);
            Put(A+25,B+509,PendingRide88?RouteName88(RouteLead89(Errand,-1,Transit87.x)):Relief86::Stop(Next).Name,Ice);
        }
        if(Dial){
            Panel(32,H-226,548,197);
            Flow(50,H-210,502,Channels86[V->Tower->Channel86],Ice);
            for(int K=0;K<3;++K)Put(50+165.f*K,H-81,Relief86::Destination(K),K==V->Tower->Channel86?Gold:Ink,1.13f);
        }
        Put(A+25,B+558,Dial?(Other?TEXT("Arrows   Read     E   Hold     G   Switch     Tab   Leave"):
            TEXT("Arrows   Read     E   Hold     Tab   Leave")):Other?
            TEXT("Number   Reply     G   Switch     Tab   Leave"):
            Local?TEXT("Number   Reply     Tab   Leave     H   View"):
            PendingRide88?TEXT("G   Guide to bus     T   Quay     Tab   Leave     H   View"):
            TEXT("G   Next room     T   Quay     Tab   Leave     H   View"),Gold,.96f);
    }else if(V->bOpen&&V->Tower->FilmNotes&&Roll.Ready()){
        const auto& Page=Roll.Current();
        const float A=W-653,B=H-580;
        Panel(A,B,621,552);
        Put(A+25,B+20,TEXT("CASE NOTES    /    THE ROLL CALL"),Gold);
        Put(A+25,B+61,Page.Label,Ice,1.1f);
        const float Cursor=Flow(A+25,B+105,556,Roll.Done()?Page.Trace[5]:Page.Rooms==2?
            TEXT("Search lost property and the recording booth in either order. Hold one line. G walks you through either door and takes the boat if needed."):
            Page.Trace[Roll.NextSite()],Ink);
        Put(A+25,Cursor+20,TEXT("A PASSENGER IN WINTER"),Gold);
        Flow(A+25,Cursor+53,556,PassengerCase.Current().Label,Ice);
        Put(A+25,B+509,TEXT("N   Close notes     E   Inspect     F5   Save"),Gold);
    }else if(V->bOpen&&V->Tower->Reading85>=0){
        const int Site=V->Tower->Reading85;
        const auto& Page=Roll.Current();
        const auto* Local=Roll.At(Site);
        const bool Dial=Local&&Local->Dial;
        const float A=W-653,B=H-631;
        Panel(A,B,621,603);
        Put(A+25,B+19,Roll.Done()?Page.Label:Site==5?TEXT("EAST QUAY     /     119"):Site<2?TEXT("THE ROLL CALL     /     CAB 119"):TEXT("EAST TIDE     /     NIGHT SCHOOL"),Gold);
        Put(A+25,B+57,Local?Local->Actor:Manifest85::Stop(Site).Name,Ice,1.16f);
        float Cursor=Flow(A+25,B+99,558,Local?Local->Text:Page.Trace[Site],Ink)+16;
        if(Local){
            for(int K=0;K<Local->Count;++K){
                const bool Aligned=Dial&&K==V->Tower->Track85;
                Cursor=Flow(A+25,Cursor,555,FString::Printf(TEXT("%d    %s"),K+1,Page.Choices[Local->Offset+K].Text),Aligned?Gold:Ice)+8;
            }
            if(Page.Rooms==2)Flow(A+25,Cursor,555,FString::Printf(TEXT("%d    Leave it untouched. Try the other clue"),Local->Count+1),Ink);
        }else{
            const bool ToBus87=Site==5&&PendingRide88&&!V->Tower->Afloat;
            const bool ToWard=Site==5&&Pending86&&!V->Tower->Afloat;
            Put(A+25,B+477,ToBus87?TEXT("NIGHT BUS"):ToWard?TEXT("EAST QUAY HOSPITAL"):Roll.Done()?TEXT("REVISIT"):TEXT("NEXT STOP"),Gold);
            Put(A+25,B+509,ToBus87?RouteName88(RouteLead89(Errand,-1,Transit87.x)):ToWard?Relief86::Stop(Relief.NextSite()).Name:
                Manifest85::Stop(Roll.Done()?(Site+1)%6:Roll.NextSite()).Name,Ice);
        }
        if(Dial){
            const TCHAR* Hint[]={TEXT("BEFORE   Mum? Is it Thursday at your end? A sheet tears."),
                TEXT("NOW   Present. The catch on the chair misses twice."),TEXT("AFTER   All right, love. I'll do your voice tonight.")};
            Panel(32,H-166,505,137);
            Flow(50,H-150,449,Hint[V->Tower->Track85],Ice);
            for(int K=0;K<3;++K)Put(50+150.f*K,H-81,Manifest85::Destination(K),K==V->Tower->Track85?Gold:Ink,1.13f);
        }
        Put(A+25,B+560,Dial?TEXT("Arrows   Read    E   Hold line     Tab   Leave"):
            !Local?TEXT("G   Next stop     Tab   Leave     H   View     F5   Save"):
            TEXT("Number   Reply     Tab   Leave     H   View     F5   Save"),Gold);
    }else if(V->bOpen&&V->Tower->FilmNotes&&PassengerCase.Ready()){
        const auto& Page=PassengerCase.Current();
        const float A=W-653,B=H-580;
        Panel(A,B,621,552);
        Put(A+25,B+20,TEXT("CASE NOTES    /    A PASSENGER IN WINTER"),Gold);
        Put(A+25,B+61,Page.Label,Ice,1.1f);
        const float Cursor=Flow(A+25,B+105,556,PassengerCase.Done()?Page.Trace[4]:Page.Rooms==2?
            TEXT("Try the mirror or the machine in either order. Slide the cloth at the pattern light before committing to one impression."):
            Page.Trace[PassengerCase.NextSite()],Ink);
        Put(A+25,Cursor+20,TEXT("THE NIGHT VISITOR"),Gold);
        Flow(A+25,Cursor+53,556,Night.Current().Label,Ice);
        Put(A+25,B+509,TEXT("N   Close notes     E   Inspect     F5   Save"),Gold);
    }else if(V->bOpen&&V->Tower->Reading84>=0){
        const int Site=V->Tower->Reading84;
        const auto& Page=PassengerCase.Current();
        const auto* Local=PassengerCase.At(Site);
        const bool Dial=Local&&Local->Dial;
        const float A=W-653,B=H-631;
        Panel(A,B,621,603);
        Put(A+25,B+19,PassengerCase.Done()?Page.Label:Site==4?TEXT("THE NIGHT BOOK     /     NO. 12"):TEXT("A PASSENGER IN WINTER     /     NO. 14"),Gold);
        Put(A+25,B+57,Local?Local->Actor:Passenger84::Stop(Site).Name,Ice,1.16f);
        float Cursor=Flow(A+25,B+99,558,Local?Local->Text:Page.Trace[Site],Ink)+16;
        if(Local){
            for(int K=0;K<Local->Count;++K){
                const bool Aligned=Dial&&K==V->Tower->Aperture84;
                Cursor=Flow(A+25,Cursor,555,FString::Printf(TEXT("%d    %s"),K+1,Page.Choices[Local->Offset+K].Text),Aligned?Gold:Ice)+8;
            }
            if(Page.Rooms==2)Flow(A+25,Cursor,555,FString::Printf(TEXT("%d    Leave it untouched. Try the other clue"),Local->Count+1),Ink);
        }else{
            Put(A+25,B+477,PassengerCase.Done()?TEXT("REVISIT"):TEXT("NEXT STOP"),Gold);
            Put(A+25,B+509,Passenger84::Stop(PassengerCase.Done()?(Site+1)%5:PassengerCase.NextSite()).Name,Ice);
        }
        if(Dial){
            const TCHAR* Hint[]={TEXT("A hospital cot. A second date in the seam."),
                TEXT("One of the belt holes is stopped with wax."),TEXT("The last needle hole sits out in the river.")};
            Panel(32,H-146,500,117);
            Put(50,H-130,Hint[V->Tower->Aperture84],Ice,.92f);
            for(int K=0;K<3;++K)Put(50+150.f*K,H-81,Passenger84::Destination(K),K==V->Tower->Aperture84?Gold:Ink,1.13f);
        }
        Put(A+25,B+560,Dial?TEXT("Arrows   Slide    E   Take impression     Tab   Leave"):
            !Local?TEXT("G   Next stop     Tab   Leave     H   View     F5   Save"):
            TEXT("Number   Reply     Tab   Leave     H   View     F5   Save"),Gold);
    }else if(V->bOpen&&V->Tower->FilmNotes&&Night.Ready()){
        const auto& Page=Night.Current();
        const float A=W-653,B=H-580;
        Panel(A,B,621,552);
        Put(A+25,B+20,TEXT("CASE NOTES    /    THE NIGHT VISITOR"),Gold);
        Put(A+25,B+61,Page.Label,Ice,1.1f);
        const float Cursor=Flow(A+25,B+105,556,Night.Done()?Page.Trace[0]:Page.Rooms==2?
            TEXT("The brass alarm and the kitchen window are both accessible. Try either one first. Previewing the alarm leaves the spring wound."):
            Page.Trace[Night.NextSite()],Ink);
        Put(A+25,Cursor+20,TEXT("THE FORWARDING ADDRESS"),Gold);
        Flow(A+25,Cursor+53,556,Forward.Current().Label,Ice);
        Put(A+25,B+509,TEXT("N   Close notes     E   Inspect     F5   Save"),Gold);
    }else if(V->bOpen&&V->Tower->Reading83>=0){
        const int Site=V->Tower->Reading83;
        const auto& Page=Night.Current();
        const auto* Local=Night.At(Site);
        const bool Dial=Local&&Local->Dial;
        const float A=W-653,B=H-631;
        Panel(A,B,621,603);
        Put(A+25,B+19,Night.Done()?Page.Label:TEXT("THE NIGHT VISITOR     /     NO. 12"),Gold);
        Put(A+25,B+57,Local?Local->Actor:Visitor83::Stop(Site).Name,Ice,1.16f);
        float Cursor=Flow(A+25,B+99,558,Local?Local->Text:Page.Trace[Site],Ink)+16;
        if(Local){
            for(int K=0;K<Local->Count;++K){
                const bool Aligned=Dial&&K==V->Tower->Minute83;
                Cursor=Flow(A+25,Cursor,555,FString::Printf(TEXT("%d    %s"),K+1,Page.Choices[Local->Offset+K].Text),Aligned?Gold:Ice)+8;
            }
            if(Page.Rooms==2)Flow(A+25,Cursor,555,FString::Printf(TEXT("%d    Leave it untouched. Try the other room"),Local->Count+1),Ink);
        }else{
            Put(A+25,B+477,Night.Done()?TEXT("REVISIT"):TEXT("NEXT STOP"),Gold);
            Put(A+25,B+509,Visitor83::Stop(Night.Done()?(Site+1)%4:Night.NextSite()).Name,Ice);
        }
        if(Dial){
            const TCHAR* Hint[]={TEXT("A faint tick in the wall before the hammer lifts."),
                TEXT("The hammer catches a dent in the bell."),TEXT("The hammer misses. A button clicks.")};
            Panel(32,H-146,500,117);
            Put(50,H-130,Hint[V->Tower->Minute83],Ice,.92f);
            for(int K=0;K<3;++K)Put(50+150.f*K,H-81,Visitor83::TimeName(K),K==V->Tower->Minute83?Gold:Ink,1.13f);
        }
        Put(A+25,B+560,Dial?TEXT("Arrows   Wind    Space   Hear    E   Ring    Tab   Leave"):
            !Local?TEXT("G   Next stop     Tab   Leave     H   View     F5   Save"):
            TEXT("Number   Reply     Tab   Leave     H   View     F5   Save"),Gold);
    }else if(V->bOpen&&V->Tower->FilmNotes&&Forward.Ready()){
        const auto& Page=Forward.Current();
        const float A=W-653,B=H-580;
        Panel(A,B,621,552);
        Put(A+25,B+20,TEXT("CASE NOTES     /     THE FORWARDING ADDRESS"),Gold);
        Put(A+25,B+61,Forward.Done()?Page.Label:Forward82::Stop(Page.Site).Name,Ice,1.1f);
        const float Cursor=Flow(A+25,B+105,556,Forward.Done()?Page.Text:Page.Trace[Page.Site],Ink);
        Put(A+25,Cursor+20,TEXT("THE SOUNDING LINE"),Gold);
        Flow(A+25,Cursor+53,556,Sounding.Current().Label,Ice);
        Put(A+25,B+509,Forward.Done()?TEXT("N   Close notes     E   Inspect a stop     F5   Save"):
            TEXT("N   Close notes     G   Guide after leaving     F5   Save"),Gold);
    }else if(V->bOpen&&V->Tower->Reading82>=0){
        const int Site=V->Tower->Reading82;
        const auto& Page=Forward.Current();
        const bool Action=Forward.ActiveAt(Site);
        const bool Gate=Action&&Page.Gate;
        const float A=W-653,B=H-631;
        Panel(A,B,621,603);
        Put(A+25,B+19,Forward.Done()?Page.Label:TEXT("THE FORWARDING ADDRESS     /     TOWERS"),Gold);
        Put(A+25,B+57,Action?Page.Actor:Forward82::Stop(Site).Name,Ice,1.16f);
        float Cursor=Flow(A+25,B+99,558,Action?Page.Text:Page.Trace[Site],Ink)+16;
        if(Action)for(int K=0;K<Page.Count;++K){
            const bool Aligned=Gate&&K==V->Tower->Slot82;
            Cursor=Flow(A+25,Cursor,555,FString::Printf(TEXT("%d    %s"),K+1,Page.Choices[K].Text),Aligned?Gold:Ice)+8;
        }
        if(Forward.Done()&&FString(Page.Text)!=Page.Trace[Site])
            Flow(A+25,Cursor,555,Page.Text,Ice);
        if(!Action){
            const int Next=Forward.Done()?(Site+1)%3:Page.Site;
            Put(A+25,B+477,Forward.Done()?TEXT("REVISIT"):TEXT("NEXT STOP"),Gold);
            Put(A+25,B+509,Forward82::Stop(Next).Name,Ice);
        }
        if(Gate){
            // The same address drives the light, the caption and the reply.
            Panel(32,H-146,491,117);
            for(int I=0;I<3;++I){
                const bool Aligned=I==V->Tower->Slot82;
                const float X=50+153.f*I;
                DrawRect(Aligned?Gold:Ice,X*U,(H-94)*U,130*U,(Aligned?6.f:1.f)*U);
                Put(X,H-82,FString::Printf(TEXT("%d   %s"),I+1,Forward82::SlotName(I)),Aligned?Gold:Ink);
            }
        }
        if(Gate){
            const TCHAR* Hints[]={TEXT("A house key presses through the lining."),
                TEXT("A round stamp under a square one."),
                TEXT("Two sets of initials share one box.")};
            Put(50,H-135,Hints[V->Tower->Slot82],Ink,.94f);
        }
        Put(A+25,B+560,Gate?TEXT("Arrows   Slide    E   Punch    H   View    Tab   Leave"):
            !Action?TEXT("G   Visit stop     Tab   Leave     H   View     F5   Save"):
            Page.Count==1?TEXT("E   Continue     Tab   Leave     F5   Save"):
            TEXT("Number   Answer     Tab   Leave     H   View     F5   Save"),Gold);
    }else if(V->bOpen&&V->Tower->FilmNotes&&Sounding.Ready()){
        const auto& Page=Sounding.Current();
        const float A=W-653,B=H-580;
        Panel(A,B,621,552);
        Put(A+25,B+20,TEXT("CASE NOTES     /     THE SOUNDING LINE"),Gold);
        Put(A+25,B+61,Sounding.Done()?Page.Label:Sounding81::Stop(Page.Site).Name,Ice,1.1f);
        const float Cursor=Flow(A+25,B+105,556,Sounding.Done()?Page.Text:Page.Trace[Page.Site],Ink);
        Put(A+25,Cursor+20,TEXT("THE FIRST FITTING"),Gold);
        Flow(A+25,Cursor+53,556,Needle.Current().Label,Ice);
        Put(A+25,B+509,Sounding.Done()?TEXT("N   Close notes     E   Inspect a stop     F5   Save"):
            TEXT("N   Close notes     G   Guide after leaving     F5   Save"),Gold);
    }else if(V->bOpen&&V->Tower->Reading81>=0){
        const int Site=V->Tower->Reading81;
        const auto& Page=Sounding.Current();
        const bool Action=Sounding.ActiveAt(Site);
        const bool Dial=Action&&Page.Dial;
        const float A=W-653,B=H-631;
        Panel(A,B,621,603);
        Put(A+25,B+19,Sounding.Done()?Page.Label:TEXT("THE SOUNDING LINE     /     EAST QUAY"),Gold);
        Put(A+25,B+57,Action?Page.Actor:Sounding81::Stop(Site).Name,Ice,1.16f);
        float Cursor=Flow(A+25,B+99,558,Action?Page.Text:Page.Trace[Site],Ink)+16;
        if(Action)for(int K=0;K<Page.Count;++K){
            const bool Aligned=Dial&&K==V->Tower->Band81;
            Cursor=Flow(A+25,Cursor,555,FString::Printf(TEXT("%d    %s"),K+1,Page.Choices[K].Text),Aligned?Gold:Ice)+8;
        }
        if(Sounding.Done()&&FString(Page.Text)!=Page.Trace[Site])
            Flow(A+25,Cursor,555,Page.Text,Ice);
        if(!Action){
            const int Next=Sounding.Done()?(Site+1)%3:Page.Site;
            Put(A+25,B+477,Sounding.Done()?TEXT("REVISIT"):TEXT("NEXT STOP"),Gold);
            Put(A+25,B+509,Sounding81::Stop(Next).Name,Ice);
        }
        if(Dial){
            // The instrument remains readable with audio or the 3D layer off.
            // The same index drives the lamp, the caption and the aligned reply.
            Panel(32,H-146,491,117);
            Put(50,H-130,TEXT("LISTENING POST     /     PREVIEW"),Ice,.95f);
            for(int I=0;I<3;++I){
                const bool Aligned=I==V->Tower->Band81;
                const float X=50+153.f*I;
                DrawRect(Aligned?Gold:Ice,X*U,(H-94)*U,130*U,(Aligned?6.f:1.f)*U);
                Put(X,H-81,FString::Printf(TEXT("%d   %s"),I+1,Sounding81::BandName(I)),Aligned?Gold:Ink);
            }
        }
        if(Dial){
            const TCHAR* Hints[]={TEXT("Three dull knocks. A low pump catches."),
                TEXT("Two steel strikes. A thinner clink inside them."),
                TEXT("Air through cloth. Something drops and spins.")};
            Put(50,H-135,Hints[V->Tower->Band81],Ink,.94f);
        }
        Put(A+25,B+560,Dial?TEXT("Arrows   Tune    Space   Replay    E   Use    Tab   Leave"):
            !Action?TEXT("G   Visit stop     Tab   Leave     H   View     F5   Save"):
            Page.Count==1?TEXT("E   Continue     Tab   Leave     F5   Save"):
            TEXT("Number   Answer     Tab   Leave     H   View     F5   Save"),Gold);
    }else if(V->bOpen&&V->Tower->FilmNotes&&Needle.Ready()){
        const auto& Page=Needle.Current();
        const float A=W-653,B=H-530;
        Panel(A,B,621,502);
        Put(A+25,B+20,TEXT("CASE NOTES     /     THE FIRST FITTING"),Gold);
        Put(A+25,B+61,Needle.Done()?Page.Label:Needle80::Stop(Page.Site).Name,Ice,1.15f);
        const float Cursor=Flow(A+25,B+105,556,Needle.Done()?Page.Text:Page.Trace[Page.Site],Ink);
        Put(A+25,Cursor+20,TEXT("THE TOOTH THAT SLIPS"),Gold);
        Flow(A+25,Cursor+53,556,Undertow.Current().Label,Ice);
        Put(A+25,B+455,Needle.Done()?TEXT("N   Close notes       G   Visit rooms after leaving"):
            TEXT("N   Close notes       G   Guide after leaving       F5   Save"),Gold);
    }else if(V->bOpen&&V->Tower->Reading80>=0){
        const int Site=V->Tower->Reading80;
        const auto& Page=Needle.Current();
        const bool Action=Needle.ActiveAt(Site);
        // The drawing reads only the currently replayed page. Turning the
        // sheet, taking an impression and finding the mark are separate.
        if(492.f*U>=156.f){
            const int Print=Needle80::Pressed[Needle.Id];
            const bool Reverse=Needle80::Back[Needle.Id];
            const bool Signed=Reverse&&Needle80::Initials[Needle.Id];
            const int Finish=Page.Decision;
            const float Left=32.f,Top=H-258.f;
            const FLinearColor Paper(.84f,.68f,.44f),Worn(.53f,.35f,.18f),Carbon(.019f,.031f,.079f);
            const FLinearColor Yarn(.04f,.16f,.29f),Weave(.10f,.28f,.42f),Red(.66f,.045f,.025f);
            auto Block=[&](float X,float Y,float Width,float Height,FLinearColor Tint){
                DrawRect(Tint,(Left+X)*U,(Top+Y)*U,Width*U,Height*U);
            };
            auto Stroke=[&](float X,float Y,float ToX,float ToY,FLinearColor Tint,float Weight=1.f){
                DrawLine((Left+X)*U,(Top+Y)*U,(Left+ToX)*U,(Top+ToY)*U,Tint,Weight*U);
            };
            Panel(Left,Top,492,230);
            Put(Left+18,Top+11,Finish==1?TEXT("UNDER SEAL"):Finish==2?TEXT("RUNNING STITCH"):
                Finish==3?TEXT("PINNED"):Finish==4?TEXT("FOLDED"):
                Reverse?TEXT("PATTERN     /     BACK"):TEXT("PATTERN     /     FRONT"),Ice,.86f);
            Block(18,43,456,170,Yarn);
            for(int K=0;K<23;++K)Stroke(18,48+7*K,474,52+7*K,Weave);
            Block(52,52,383,155,Carbon);
            Block(69,47,387,150,Worn);
            Block(73,47,383,146,Paper);
            for(int K=0;K<16;++K){
                const float X=92.f+float(K*103%332),Y=59.f+float(K*67%124);
                Stroke(X,Y,X+8,Y-1,Worn,.65f);
            }
            for(int K=0;K<6;++K)Stroke(82,64+20*K,97,60+20*K,Red,2.6f);
            if(Finish==1){
                Stroke(73,47,259,133,Worn,2);
                Stroke(259,133,456,47,Worn,2);
                Stroke(73,193,202,111,Worn);
                Stroke(456,193,317,111,Worn);
                Block(242,110,34,31,Red);
                Block(247,115,24,21,Worn);
                Put(Left+277,Top+155,TEXT("OPEN TOGETHER"),Carbon,.83f);
            }else if(Finish==4){
                Block(52,47,130,149,Carbon);Block(338,47,118,149,Carbon);
                Block(178,53,163,129,Worn);Block(184,49,149,126,Paper);
                Stroke(190,56,329,107,Worn,2);
                Block(106,129,305,76,Yarn);Block(106,129,305,5,Weave);
                for(int K=0;K<17;++K)Stroke(115+17*K,141,124+17*K,141,Paper,1.2f);
                for(int K=0;K<6;++K)Stroke(192,65+10*K,202,63+10*K,Red,2);
            }else{
                if(Print==0){
                    constexpr int Lengths[]={89,125,112,169,158,192};
                    for(int K=0;K<6;++K){
                        const float Tip=218.f+Lengths[K],Y=72.f+19*K;
                        Stroke(218,Y,Tip,Y-3,Carbon,3.f);
                        Stroke(Tip,Y-9,Tip,Y+3,Carbon,2.f);
                    }
                    Stroke(410,164,420,156,Carbon,2);Stroke(420,156,427,163,Carbon,2);
                    Stroke(427,163,420,170,Carbon,2);Stroke(420,170,410,164,Carbon,2);
                }else if(Print==2){
                    Block(223,56,233,128,Carbon);
                    // End both wrist lines at the cut edge of the carbon.
                    constexpr float Hand[][2]={{456,166},{364,166},{329,154},{264,136},{256,126},{261,120},
                        {320,133},{285,88},{291,82},{338,116},{319,68},{327,64},{358,111},
                        {350,68},{358,66},{380,113},{387,82},{394,81},{407,132},{456,139}};
                    for(int K=1;K<int(sizeof Hand/sizeof Hand[0]);++K)
                        Stroke(Hand[K-1][0],Hand[K-1][1],Hand[K][0],Hand[K][1],Paper,2.2f);
                }
                if(Signed)Put(Left+114,Top+110,TEXT("R W"),Carbon,1.18f);
                if(Finish==2){
                    for(int K=0;K<10;++K){
                        const float X=174.f+9*(K%2),Y=48.f+14.4f*K;
                        Stroke(X,Y,357-X,Y+14.4f,Carbon,2.1f);
                        Stroke(165,Y+4,192,Y+10,Red,2.7f);
                    }
                }
                if(Finish==3)for(int X:{95,430}){
                    Block(X,51,13,10,Carbon);
                    Block(X-2,48,12,10,Gold);
                    Block(X,49,6,2,Ink);
                }
            }
        }
        const float A=W-653,B=H-617;
        Panel(A,B,621,589);
        Put(A+25,B+20,Needle.Done()?Page.Label:TEXT("THE FIRST FITTING     /     RAIN MARKET"),Gold);
        Put(A+25,B+61,Action?Page.Actor:Needle80::Stop(Site).Name,Ice,1.16f);
        float Cursor=Flow(A+25,B+105,558,Action?Page.Text:Page.Trace[Site],Ink)+17;
        if(Action)for(int K=0;K<Page.Count;++K)
            Cursor=Flow(A+25,Cursor,555,FString::Printf(TEXT("%d    %s"),K+1,Page.Choices[K].Text),Ice)+8;
        if(Needle.Done()&&FString(Page.Text)!=Page.Trace[Site])
            Flow(A+25,Cursor,555,Page.Text,Ice);
        if(!Needle.Done()&&!Action){
            Put(A+25,B+451,TEXT("NEXT STOP"),Gold);
            Put(A+25,B+482,Needle80::Stop(Page.Site).Name,Ice);
        }
        Put(A+25,B+548,Site==0?TEXT("Tab   Leave     N   The Fare in the Lid     F5   Save"):
            Site==1?TEXT("Tab   Leave     N   Bedside record     F5   Save"):
            TEXT("Tab   Leave     N   The Return Half     F5   Save"),Gold);
    }else if(V->bOpen&&V->Tower->FilmNotes&&Undertow.Ready()){
        const auto& Page=Undertow.Current();
        const float A=W-653,B=H-530;
        Panel(A,B,621,502);
        Put(A+25,B+20,TEXT("CASE NOTES     /     THE TOOTH THAT SLIPS"),Gold);
        Put(A+25,B+61,Undertow.Done()?Page.Label:Undertow79::Stop(Page.Site,Lift.SaltOpen).Name,Ice,1.15f);
        const float Cursor=Flow(A+25,B+105,556,Undertow.Done()?Page.Text:Page.Trace[Page.Site],Ink);
        Put(A+25,Cursor+20,TEXT("THE FARE IN THE LID"),Gold);
        Flow(A+25,Cursor+53,556,Chime.Current().Label,Ice);
        Put(A+25,B+455,Undertow.Done()?TEXT("N   Close notes      F5   Save"):TEXT("N   Close notes      G   Guide after leaving      F5   Save"),Gold);
    }else if(V->bOpen&&ViewingSalt){
        const int Site=V->Tower->Reading79;
        const bool Action=Undertow.ActiveAt(Site);
        const auto* Page=Undertow.Ready()?&Undertow.Current():nullptr;
        const float A=W-653,B=H-(Action?617:451);
        const int Row=V->Tower->PrintRow();
        auto* Atlas=V->Tower->Glass79.Get();
        // Fit the original strip against the lower left edge. The clear
        // view (H), the journal and completed cases never draw this inset.
        const float FrameWidth=FMath::Min(656.f,A-64.f);
        if(Atlas&&Row>=0&&FrameWidth*U>=160.f){
            const auto& Log=Undertow.Log;
            const bool Reverse=Log.size()>=4&&Log[3]=='2';
            const int TickIndex=FMath::Clamp(int(std::fmod(V->Elapsed*5./3.,6.)),0,5);
            const int Column=Reverse?5-TickIndex:TickIndex;
            const float PrintWidth=FrameWidth-16.f,PrintHeight=PrintWidth*200.f/640.f;
            const float Top=H-28.f-44.f-PrintHeight;
            Panel(32,Top,FrameWidth,44.f+PrintHeight);
            Put(45,Top+9,FString::Printf(TEXT("GLASS     /     %s"),Undertow79::Window(Row%3)),Ice,.88f);
            for(int I=0;I<6;++I)
                DrawRect(I==Column?Gold:Ink,(FrameWidth-78.f+17.f*I)*U,(Top+18.f)*U,12.f*U,(I==Column?6.f:2.f)*U);
            // Sample from first to last texel centre, avoiding bleed from
            // the row below (which may carry a later piece of evidence).
            DrawTexture(Atlas,40.f*U,(Top+36.f)*U,PrintWidth*U,PrintHeight*U,
                (640.f*Column+.5f)/3840.f,(200.f*Row+.5f)/2400.f,
                639.f/3840.f,199.f/2400.f,FLinearColor::White,BLEND_Opaque);
        }
        Panel(A,B,621,Action?589:423);
        Put(A+25,B+20,Undertow.Done()?Page->Label:Page?TEXT("THE TOOTH THAT SLIPS     /     SALT STEPS"):
            TEXT("SALT STEPS     /     SELF SERVICE"),Gold);
        Put(A+25,B+61,Action?Page->Actor:Undertow79::Stop(Site,Lift.SaltOpen).Name,Ice,1.16f);
        float Cursor=Flow(A+25,B+105,558,Action?Page->Text:Page?Page->Trace[Site]:
            Undertow79::Inspection(Site),Ink)+16;
        if(Action){
            const int View=V->Tower->Window79;
            for(int K=0;K<Page->Count;++K){
                const bool Aligned=Page->Crank&&View==K;
                const FString Reply=Page->Crank&&K<3?FString(Page->Choices[K].Text):
                    FString::Printf(TEXT("%d    %s"),K+1,Page->Choices[K].Text);
                Cursor=Flow(A+25,Cursor,555,Reply,Aligned?Gold:Ice)+8;
            }
            if(Page->Crank)Put(A+25,B+501,FString::Printf(TEXT("Left / Right    Turn      E    Choose %s"),
                Undertow79::Window(View)),Gold);
            Put(A+25,B+548,TEXT("Tab   Leave     H   Inspect     F5   Save"),Gold);
        }else{
            if(Undertow.Done()&&Page->Site!=Site)Flow(A+25,Cursor,555,Page->Text,Ice);
            Put(A+25,B+382,Site?TEXT("Tab   Leave     H   Inspect     G   Visit drum"):
                TEXT("Tab   Leave     H   Inspect     G   Visit chute"),Gold);
        }
    }else if(V->bOpen&&V->Tower->FilmNotes&&Chime.Ready()){
        const auto& Page=Chime.Current();
        const float A=W-653,B=H-530;
        Panel(A,B,621,502);
        Put(A+25,B+20,TEXT("CASE NOTES     /     THE FARE IN THE LID"),Gold);
        Put(A+25,B+61,Chime.Done()?Page.Label:Chime78::Stop(Page.Site,Lift.CinemaOpen).Name,Ice,1.15f);
        const float Cursor=Flow(A+25,B+105,556,Chime.Done()?Page.Text:Page.Trace[Page.Site],Ink);
        Put(A+25,Cursor+20,TEXT("THE RETURN HALF"),Gold);
        Flow(A+25,Cursor+53,556,Echo.Current().Label,Ice);
        Put(A+25,B+455,Chime.Done()?TEXT("N   Close notes      F5   Save"):TEXT("N   Close notes      G   Guide after leaving      F5   Save"),Gold);
    }else if(V->bOpen&&V->Tower->Reading78>=0){
        const int Site=V->Tower->Reading78;
        const auto& Page=Chime.Current();
        const bool Action=Chime.ActiveAt(Site);
        const float A=W-653,B=H-596;
        Panel(A,B,621,568);
        Put(A+25,B+20,Chime.Done()?Page.Label:Site?TEXT("THE FARE IN THE LID     /     LOW TIDE"):
            TEXT("THE FARE IN THE LID     /     SERVICE INTERCOM"),Gold);
        Put(A+25,B+61,Action?Page.Actor:Chime78::Stop(Site,Lift.CinemaOpen).Name,Ice,1.16f);
        float Cursor=Flow(A+25,B+105,558,Action?Page.Text:Page.Trace[Site],Ink)+16;
        if(Action)for(int K=0;K<Page.Count;++K)
            Cursor=Flow(A+25,Cursor,555,FString::Printf(TEXT("%d    %s"),K+1,Page.Choices[K].Text),Ice)+8;
        if(Chime.Done()&&Page.Site!=Site)Flow(A+25,Cursor,555,Page.Text,Ice);
        if(Action&&Page.Bell)
            Put(A+25,B+480,TEXT("Rehearse     V   Two then one     Z   One tap"),Ice);
        Put(A+25,B+525,Site?TEXT("Tab   Leave     H   Inspect tin     N   The Return Half"):
            TEXT("Tab   Leave     H   Inspect tin     N   Breakfast record"),Gold);
    }else if(V->bOpen&&V->Tower->FilmNotes&&Echo.Ready()){
        const auto& Page=Echo.Current();
        const float A=W-653,B=H-526;
        Panel(A,B,621,498);
        Put(A+25,B+20,TEXT("CASE NOTES     /     THE RETURN HALF"),Gold);
        Put(A+25,B+61,Echo.Done()?Page.Label:Echo77::Stop(Page.Site,Lift.CinemaOpen).Name,Ice,1.15f);
        const float Cursor=Flow(A+25,B+105,556,Echo.Done()?Page.Text:Page.Trace[Page.Site],Ink);
        Put(A+25,Cursor+22,TEXT("THE HOUSE LIGHT"),Gold);
        Flow(A+25,Cursor+55,556,Film.Current().Label,Ice);
        Put(A+25,B+451,Echo.Done()?TEXT("N   Close notes      F5   Save"):TEXT("N   Close notes      G   Guide after leaving      F5   Save"),Gold);
    }else if(V->bOpen&&V->Tower->Reading77>=0){
        const int Site=V->Tower->Reading77;
        const auto& Page=Echo.Current();
        const bool Action=Echo.ActiveAt(Site);
        const float A=W-653,B=H-592;
        Panel(A,B,621,564);
        Put(A+25,B+20,Echo.Done()?Page.Label:TEXT("THE RETURN HALF     /     LOW TIDE"),Gold);
        Put(A+25,B+61,Action?Page.Actor:Echo77::Stop(Site,Lift.CinemaOpen).Name,Ice,1.16f);
        float Cursor=Flow(A+25,B+105,558,Action?Page.Text:Page.Trace[Site],Ink)+18;
        if(Action)for(int K=0;K<Page.Count;++K)
            Cursor=Flow(A+25,Cursor,555,FString::Printf(TEXT("%d    %s"),K+1,Page.Choices[K].Text),Ice)+8;
        if(Echo.Done()&&Page.Site!=Site)Flow(A+25,Cursor,555,Page.Text,Ice);
        Put(A+25,B+522,Site?TEXT("Tab   Leave     H   Ticket     N   The House Light"):
            TEXT("Tab   Leave     H   Ticket     N   Quiet Hours"),Gold);
    }else if(V->bOpen&&V->Tower->FilmNotes){
        const auto& Page=Film.Current();
        const float A=W-653,B=H-493;
        Panel(A,B,621,465);
        Put(A+25,B+20,TEXT("CASE NOTES     /     THE HOUSE LIGHT"),Gold);
        Put(A+25,B+61,Film.Done()?Page.Label:House76::Stop(Page.Site,Lift.CinemaOpen).Name,Ice,1.18f);
        const float Cursor=Flow(A+25,B+103,560,Film.Done()?Page.Text:Page.Trace[Page.Site],Ink);
        if(!Film.Done()){
            Put(A+25,Cursor+22,Page.Site==3?TEXT("North bank   /   Lift Works desk"):
                Lift.CinemaOpen?TEXT("South bank   /   Low Tide Cinema"):TEXT("South bank   /   Street screening"),Gold);
            Flow(A+25,Cursor+56,560,TEXT("Close these notes and press G to follow the lead."),Ice);
        }
        Put(A+25,B+421,TEXT("N   Close notes     /     F5   Save"),Gold);
    }else if(V->bOpen&&V->Tower->Reading76>=0){
        const int Site=V->Tower->Reading76;
        const auto& Page=Film.Current();
        const bool Action=Film.ActiveAt(Site);
        const float A=W-653,B=H-563;
        Panel(A,B,621,535);
        Put(A+25,B+20,Film.Done()?Page.Label:TEXT("THE HOUSE LIGHT     /     WEST PIER"),Gold);
        Put(A+25,B+61,Action?Page.Actor:House76::Stop(Site,Lift.CinemaOpen).Name,Ice,1.18f);
        float Cursor=Flow(A+25,B+105,561,Action?Page.Text:Page.Trace[Site],Ink)+15;
        if(Action&&Film.Editing()){
            Cursor=Flow(A+25,Cursor,555,Page.Choices[Film.Wheel].Text,Gold)+10;
            Cursor=Flow(A+25,Cursor,550,House76::Details[Film.Wheel],Ice)+20;
            Put(A+25,Cursor,TEXT("Left / Right   Turn wheel       1   Thread this cut"),Gold);
        }else if(Action)for(int K=0;K<Page.Count;++K)
            Cursor=Flow(A+25,Cursor,555,FString::Printf(TEXT("%d    %s"),K+1,Page.Choices[K].Text),Ice)+8;
        Put(A+25,B+494,Site==0&&Chime.Ready()?TEXT("Tab   Leave     N   The Fare in the Lid     F5   Save"):
            Site==0&&Echo.Ready()?TEXT("Tab   Leave    N   The Return Half    G   Guide after leaving"):
            Site==3?TEXT("Tab   Leave      N   Lift Works record      F5   Save"):
            TEXT("Tab   Step away     H   Look closer     F5   Save"),Gold);
    }else if(V->bOpen&&V->Tower->Reading75>=0){
        const int Site=V->Tower->Reading75;
        const auto& Page=Errand.Register.Current();
        const bool Action=Errand.Register.ActiveAt(Site);
        const float A=W-653,B=H-563;
        Panel(A,B,621,535);
        Put(A+25,B+20,Errand.Register.Done()?Page.Label:TEXT("WEST PIER     /     LIFT WORKS"),Gold);
        Put(A+25,B+61,Action?Page.Actor:Register75::Places[Site].Name,Ice,1.2f);
        float Cursor=Flow(A+25,B+105,561,Action?Page.Text:Page.Trace[Site],Ink)+15;
        if(Action)for(int K=0;K<Page.Count;K++)
            Cursor=Flow(A+25,Cursor,555,FString::Printf(TEXT("%d    %s"),K+1,Page.Choices[K].Text),Ice)+8;
        Put(A+25,B+494,Site==0&&(Film.ActiveAt(3)||Film.Done())?
            TEXT("Tab   Leave     N   The House Light     F5   Save"):
            Film.Ready()?TEXT("Tab   Leave     G   Guide after leaving     F5   Save"):
            TEXT("Tab   Step away     /     F5   Save"),Gold);
    }else if(V->bOpen&&V->Tower->Review.Reading>=0){
        const int Room=V->Tower->Review.Reading;
        const auto& Duty=V->Tower->Duty;
        const auto& Trace=Sunday73::Observation(Duty,Room);
        const auto& Call=Errand.Late;
        if(Room==2&&Errand.Closed()&&Call.Open()){
            const auto Page=Call.Show(Duty,Errand.Leaving());
            const float A=W-620,B=H-484;
            Panel(A,B,588,456);
            Put(A+23,B+20,TEXT("QUIET HOURS    /    SALT TERRACE    /    S3"),Gold);
            Put(A+23,B+60,Page.Name,Ice,1.23f);
            float Cursor=Flow(A+23,B+100,532,Page.Words,Ink)+15;
            for(int K=0;K<Page.Count;K++){
                Cursor=Flow(A+23,Cursor,527,FString::Printf(TEXT("%d    %s"),K+1,Page.Replies[K]),Ice)+9;
            }
            Put(A+23,B+415,TEXT("Tab   Put down the receiver     /     F5   Save"),Gold);
            return;
        }
        const float X=W-600,Y=H-389;
        Panel(X,Y,568,361);
        Put(X+25,Y+21,Sunday73::Stops[Room].Name,Gold);
        Put(X+25,Y+58,Trace.Readout,Ice,1.25f);
        const float End=Flow(X+25,Y+108,507,Trace.Detail,Ink);
        if(Room==2&&Errand.Closed()){
            if(Call.Done())Flow(X+25,End+14,507,Call.Trace(),Ice);
            else Flow(X+25,End+14,507,TEXT("1    Quiet Hours   /   Take the call on the far left key"),Ice);
        }else if(Room==0&&Call.Ended==Quiet74::Outcome::Meeting)
            Flow(X+25,End+14,507,TEXT("Two place settings at table four. Both cups have been moved to the same side of the table."),Ice);
        else if(Errand.Closed()&&Room!=2)Flow(X+25,End+14,507,Errand.Note(Room),Ice);
        else if(Room==0&&Duty.ExtraPlace())Flow(X+25,End+14,507,
            TEXT("An extra saucer has appeared by the two plates. Nobody has asked you to move it."),Ice);
        Put(X+25,Y+315,Needle.Ready()?TEXT("E   Step away     /     N   The First Fitting"):
            Room==0&&Chime.Ready()?TEXT("E   Step away     /     N   The Fare in the Lid"):
            Room==2&&Echo.Ready()?TEXT("E   Step away     /     N   The Return Half"):
            TEXT("E   Step away     /     G   Guide after leaving"),Gold);
    }else if(V->bOpen&&Errand.Started()){
        const auto& Page=Errand.Current();
        const float X=W-651,Y=H-552;
        Panel(X,Y,619,520);
        Put(X+25,Y+22,Page.Speaker,Gold,1.22f);
        float Cursor=Flow(X+25,Y+64,565,Page.Words,Ink)+16;
        if(Errand.Closed()){
            Put(X+25,Cursor,Page.Caption,Gold);
            Flow(X+25,Cursor+34,565,Page.Memo,Ice);
        }else if(Page.Strip){
            const auto& Band=Towels74::Bands[Errand.Tick];
            const bool Match=Errand.Tick==3;
            Put(X+25,Cursor,FString::Printf(TEXT("%s     /     %s"),Band.Time,Band.Label),Match?Ice:Gold,1.12f);
            Cursor+=40;
            DrawRect(Gold,(X+35)*U,Cursor*U,525*U,2*U);
            for(int J=0;J<5;J++){
                const float DX=X+35+131.25f*J;
                DrawRect(J==3?Ice:Gold,(DX-3)*U,(Cursor-4)*U,6*U,10*U);
                if(J==Errand.Tick)DrawRect(Match?Ice:Ink,(DX-9)*U,(Cursor-8)*U,18*U,18*U);
            }
            Cursor=Flow(X+25,Cursor+22,562,Band.Hint,Match?Ice:Ink)+12;
        }
        for(int I=1;I<=Page.Count;I++)if(Errand.Allows(I)){
            Cursor=Flow(X+25,Cursor,564,FString::Printf(TEXT("%d    %s"),I,Page.Options[I-1].Label),Ice)+9;
        }
        Put(X+25,Y+479,Errand.Closed()?TEXT("Tab   Return to the city     /     G   Revisit rooms"):
            Page.Strip?TEXT("Left / Right   Slide ticket     /     Tab   Step away"):
            Page.Count==1?TEXT("E   Continue     /     Tab   Step away"):TEXT("Number   Reply     /     Tab   Step away"),Gold);
    }else if(V->bOpen){
        if(L.Voice<0){
            const auto& Clock=V->Tower->TapeTime;
            const bool Hall=Clock.Channel!=Recorder72::Bus::Launch;
            const bool Launch=Clock.Channel!=Recorder72::Bus::Hall;
            const float Row=H-295;
            Panel(32,Row,548,264);
            Put(52,Row+16,FString::Printf(TEXT("06:04:%02d   /   %s   /   %s"),12+int(Clock.Position),
                Hall&&Launch?TEXT("Both pickups"):Hall?TEXT("Hall"):TEXT("Launch"),
                Clock.Playing?TEXT("Playing"):TEXT("Stopped")),Gold,1.18f);
            DrawRect(Ice,52*U,(Row+54)*U,508*U,2*U);
            DrawRect(Gold,(52+float(Clock.Position/Recorder72::Length)*502)*U,(Row+48)*U,6*U,14*U);
            const int Half=Clock.Late()?1:0;
            if(Hall)Flow(52,Row+78,504,FString(TEXT("Hall    "))+GannetService::Broadcast[Half],Ice);
            if(Launch)Flow(52,Row+143,504,FString(Half?TEXT("Pilot    "):TEXT("Gate    "))+GannetService::Broadcast[2+Half],Ink);
            Put(52,Row+224,TEXT("Q  Channel     Space  Play / Pause     Left / Right  Seek"),Gold,.94f);
        }
        const float X=W-665,Y=H-532;
        Panel(X,Y,633,504);
        Put(X+24,Y+18,L.Speaker,Gold,1.18f);
        float Cursor=Flow(X+24,Y+60,579,L.Words,Ink)+15;
        for(int32 I=0;I<L.Count;I++){
            Cursor=Flow(X+24,Cursor,588,FString::Printf(TEXT("%d    %s"),I+1,L.Replies[I].Label),Ice)+8;
        }
        if(V->Tower->Duty.Filed)Put(X+24,Y+424,TEXT("1    Answer Nell's call   /   Two Towels"),Ice,1.14f);
        Put(X+24,Y+465,L.Count?(L.Y==-464||L.Voice?TEXT("TAB   Step away     /     M   Replay recording"):TEXT("TAB   Step away")):TEXT("TAB   Explore     /     R   New case"),Gold);
    }else if(V->Tower->OnRoute){
        const int Here87=Transit87.station(),Goal87=Transit87.target;
        const bool Riding87=Transit87.onboard();
        const bool Platform87=AtStop87(Transit87);
        const int InCar93=Transit87.worksInside(),Call93=Transit87.worksCall();
        const int Elevator93=InCar93>=0?InCar93:Call93;
        const bool OnBridge93=Transit87.worksLevel&&Transit87.x>575.65&&Transit87.x<592.35;
        const bool OnWest88=ByPost88&&Transit87.wet&&std::abs(Transit87.x-178.)<.79&&
            Transit87.z< -1.23&&Transit87.z> -9.22;
        const auto* Place87=Goal87>=0?RouteName88(Goal87):
            Here87>=0?RouteName88(Here87):
            InCar93>=0?(InCar93?TEXT("Keel    /    East lift"):TEXT("Bellwether    /    West lift")):
            Call93>=0?TEXT("Kiln Walk    /    Lift landing"):
            OnBridge93?TEXT("Glass bridge    /    Pay office west, dormitory east"):
            Transit87.rillInside()?TEXT("Rill Baths    /    Service lift"):
            Transit87.rillCall()?TEXT("Rill Baths    /    Lift landing"):
            ByRill98?(Pending98?Blue98::Stop(Proof98.NextSite()).Name:TEXT("Rill Baths")):
            BySound97?(Pending97?Call97::Stop(CallSheet97.NextSite()).Name:TEXT("Spindle Sound")):
            ByCourt96?(Pending96?Answer96::Stop(Morning96.NextSite()).Name:TEXT("Meridian Court")):
            ByLane95?(Pending95?Place95::Stop(Dawn95.NextSite()).Name:TEXT("Harbour walk")):
            ByReed94?(Pending94?Reed94::Stop(Island94.NextSite()).Name:Transit87.reedAboard()?TEXT("Route Four"):
                Transit87.x<705.?TEXT("Turning shed"):TEXT("Reed Island")):
            ByMill93?(Pending93?Bed93::Stop(Beds93.NextSite()).Name:Transit87.worksLevel?
                (Transit87.x<584.?TEXT("Accounts"):TEXT("Bed gallery")):Transit87.z>=-1.23?TEXT("Kiln Walk"):
                Transit87.x<584.?TEXT("Bellwether Glass"):TEXT("Keel Washhouse")):
            Transit87.marketInside()?TEXT("The Soundings    /    Freight lift"):
            Transit87.marketCall()?TEXT("The Soundings    /    Lift landing"):
            Transit87.marketRamp()?TEXT("The Soundings    /    West ramp"):
            ByRadio92?(Riding87?TEXT("The Linnet    /    Passenger deck"):Pending92?Key92::Stop(Keys92.NextSite()).Name:
                Transit87.x>500.?TEXT("Anchor House"):Transit87.z< -1.23?TEXT("Mariner Radio"):TEXT("Mariner Pier")):
            ByMarket91?(Pending91?Sole91::Stop(Shoes91.NextSite()).Name:Transit87.marketLevel?
                TEXT("Shoe repairs    /    Lower floor"):Transit87.z< -1.23?TEXT("The Soundings    /    Fish hall"):TEXT("East landing")):
            Transit87.onTram()?TEXT("Car 12    /    Passenger deck"):
            ByLine90?(Transit87.z< -1.23?TEXT("The Cameo    /    Ticket hall"):
                Platform87?TEXT("Car 12    /    Tram platform"):
                Pending90?Reel90::Stop(Cut90.NextSite()).Name:TEXT("Farthing Market    /    Seawall")):
            Transit87.inside()?TEXT("Argent Baths    /    Service lift"):
            Transit87.atLift()?TEXT("Argent Baths    /    Lift landing"):
            Pending89&&ByBath89?Towel89::Stop(Claim89.NextSite()).Name:
            ByBath89?(InBath89?(Transit87.level?TEXT("Argent Baths    /    Service rooms"):
                TEXT("Argent Baths    /    Reception")):TEXT("Argent Baths    /    Boardwalk")):
            Pending88&&ByPost88?Signature88::Stop(Letter88.NextSite()).Name:
            Riding87?TEXT("Night bus    /    Passenger deck"):
            Platform87?(Transit87.x<81.?TEXT("East Quay    /    West platform"):TEXT("Lantern Hill    /    East platform")):
            PendingRide88?RouteName88(RouteLead89(Errand,-1,Transit87.x)):
            ByPost88?(Transit87.z< -9.?TEXT("Low Water Post    /    Sorting hall"):TEXT("Low Water Post    /    Boardwalk")):
            Transit87.x<21.?TEXT("East Quay    /    Dispatch"):Transit87.x>125.?TEXT("Lantern Hill"):TEXT("Viaduct");
        Panel(32,H-172,878,143);
        Put(52,H-154,Place87,Gold,1.1f);
        const auto* Prompt87=Goal87>=0?(Riding87?TEXT("G   Stop guide     WASD   Take over     C   View"):
                TEXT("G   Stop guide     WASD   Take over")):
            Transit87.rillInside()?(Transit87.rillRising()?TEXT("Lift in motion    /    Wait for the gate"):
                TEXT("0   Night press     1   Type loft and pool     WASD   Walk out")):
            Transit87.rillCall()?(Transit87.rillRising()?TEXT("Stand clear of the gate"):TEXT("E   Call service lift    /    Step inside and choose 0 or 1")):
            ByRill98&&Transit87.z< -10.12?TEXT("Step fully inside and select 0 or 1"):
            Transit87.towerInside()?(Transit87.towerRising()?TEXT("Lift in motion    /    Wait for the gate"):
                TEXT("0   Street     1   Alterations     2   Flat 2B     WASD   Exit")):
            Transit87.towerCall()?(Transit87.towerRising()?TEXT("Stand clear of the gate"):TEXT("E    Call lift and walk in")):
            ByCourt96&&Morning96.Closed()&&std::abs(Transit87.x-895.)<2.&&Transit87.z>=-1.23?TEXT("West door locked    /    East entrance at 943 m"):
            InCar93>=0?(Transit87.worksRising(InCar93)?TEXT("Lift in motion. Wait for the gate."):
                TEXT("0   Street    1   Bridge    WASD   Walk out")):
            Call93>=0?(Transit87.worksRising(Call93)?TEXT("Lift called. Stand clear."):
                TEXT("E   Call lift    /    Step inside and choose 0 or 1")):
            Transit87.marketInside()?(Transit87.marketRising()?TEXT("Freight lift moving    /    Doors open on arrival"):
                TEXT("0    Fish hall     1    Repairs below     WASD    Step out")):
            Transit87.marketCall()?(Transit87.marketRising()?TEXT("Stand clear of the gate"):
                TEXT("E    Call freight lift     Step inside and select 0 or 1")):
            Transit87.marketRamp()?TEXT("Turn east at the foot of the ramp     G    Guide"):
            Transit87.inside()?(Transit87.rising()?TEXT("Lift moving    /    Doors open on arrival"):
                TEXT("0   Reception     1   Service rooms     WASD   Step out")):
            Transit87.atLift()?(Transit87.rising()?TEXT("Lift moving    /    Wait for the doors"):
                TEXT("E   Call lift     Step inside and select 0 or 1")):
            InBath89&&Transit87.z< -11.1?TEXT("Step fully into the lift and press 0 or 1"):
            Riding87?((Transit87.launchAboard()?Transit87.launchMoving():Transit87.reedAboard()?Transit87.reedMoving():Transit87.onFerry()?Transit87.ferryMoving():Transit87.onTram()?Transit87.tramMoving():Transit87.moving())?TEXT("WASD   Walk     E   Inspect     G   Guide     C   View"):
                TEXT("F   Depart     E   Inspect     G   Guide     C   View")):
            OnWest88?TEXT("Flood tide    /    Finish crossing or retrace your steps"):
            Platform87?TEXT("F   Call     WASD   Board     G   Guide"):
            PendingRide88?TEXT("G   Follow lead     E   Inspect     WASD   Walk"):
            TEXT("G   Tour route     E   Inspect     WASD   Walk");
        Put(52,H-113,Prompt87,Ice,.97f);
        Put(52,H-75,Errand.Started()?TEXT("T   Quay     N   Notes     F5   Save     H   View     Z   Weather"):
            TEXT("T   Quay     N   Directory     H   View     Z   Weather"),Ink,.95f);
        Panel(W-400,26,368,143);
        if(ByRill98){
            const bool OnStreet98=Transit87.z>=-1.23;
            const bool West=Transit87.x<1180.,East=Transit87.x>1192.;
            Put(W-382,44,Transit87.rillInside()?TEXT("SERVICE LIFT"):OnStreet98?TEXT("RILL STREET"):
                West?(Transit87.rillLevel?TEXT("TYPE LOFT"):TEXT("NIGHT PRESS")):
                East?(Transit87.rillLevel?TEXT("POOL GALLERY"):TEXT("RILL BATHS")):TEXT("LIFT HALL"),Gold);
            Put(W-382,85,FString::Printf(TEXT("Floor %d   /   %.0f m"),Transit87.rillLevel,Transit87.x),Ice);
            Put(W-382,123,Transit87.rillRising()?TEXT("Lift in motion"):
                OnStreet98?TEXT("Doors at 1161 and 1217 m"):TEXT("Service lift at 1186 m"),Ink,.95f);
            if(Transit87.rillInside()||Transit87.rillCall()){
                const float Marker=139.f-84.f*float(Transit87.rillHeight/4.4);
                DrawRect(Ice,(W-59)*U,55*U,2*U,84*U);
                DrawRect(Gold,(W-66)*U,(Marker-3)*U,16*U,6*U);
            }
        }else if(BySound97){
            Put(W-382,44,Transit87.launchAboard()?TEXT("KITE"):Transit87.x<1051.?TEXT("WEST QUAY"):
                Transit87.z>=-1.23?TEXT("EAST FLOAT"):Transit87.x>1131.?TEXT("SAIL LOFT"):TEXT("FLOATING EXCHANGE"),Gold);
            Put(W-382,85,FString::Printf(TEXT("Kite    %.0f m"),Transit87.launch),Ice);
            Put(W-382,123,Transit87.launchMoving()?TEXT("Crossing Spindle Sound"):Riding87?TEXT("F   Cross    C   View"):TEXT("G   Guide    E   Inspect"),Ink,.95f);
        }else if(ByCourt96){
            Put(W-382,44,Transit87.towerInside()?TEXT("EAST LIFT"):Transit87.towerStair()?TEXT("WEST STAIR"):
                Transit87.z>=-1.23?TEXT("MERIDIAN COURT"):Transit87.towerLevel==0?TEXT("PARCEL HALL"):
                Transit87.towerLevel==1?TEXT("ALTERATIONS"):TEXT("FLAT 2B"),Gold);
            Put(W-382,85,FString::Printf(TEXT("Floor %d   /   %.1f m"),Transit87.towerLevel,Transit87.y),Ice);
            Put(W-382,123,Transit87.towerRising()?TEXT("Lift in motion"):TEXT("G    Follow lead    /    E    Inspect"),Ink,.95f);
        }else if(ByLane95){
            Put(W-382,44,Transit87.z< -12.?TEXT("COVERED WALK"):Transit87.z>=-1.23?TEXT("HARBOUR WALK"):
                Transit87.x<822.?TEXT("FIRST LIGHT"):Transit87.x<850.?TEXT("WARD PIANOS"):TEXT("FIELD OFFICE"),Gold);
            Put(W-382,85,FString::Printf(TEXT("%.0f m   /   On foot"),Transit87.x),Ice);
            Put(W-382,123,TEXT("G    Follow lead    /    E    Inspect"),Ink,.95f);
        }else if(ByReed94){
            Put(W-382,44,Riding87?TEXT("ROUTE FOUR"):Transit87.x<705.?TEXT("TURNING SHED"):TEXT("REED ISLAND"),Gold);
            Put(W-382,85,FString::Printf(TEXT("Bus    %.0f m"),Transit87.reed),Ice);
            Put(W-382,123,Transit87.reedMoving()?TEXT("Crossing the causeway"):Riding87?TEXT("F    Cross    /    C    View"):
                Platform87?TEXT("F    Call Route Four"):TEXT("G    Follow lead"),Ink,.95f);
        }else if(ByMill93){
            Put(W-382,44,Elevator93>=0?(Elevator93?TEXT("EAST LIFT"):TEXT("WEST LIFT")):
                OnBridge93?TEXT("GLASS BRIDGE"):Transit87.z>=-1.23?TEXT("KILN WALK"):
                Transit87.x<584.?TEXT("BELLWETHER GLASS"):TEXT("KEEL WASHHOUSE"),Gold,1.05f);
            Put(W-382,85,FString::Printf(TEXT("West %.1f m    East %.1f m"),Transit87.worksHeight[0],Transit87.worksHeight[1]),Ice);
            Put(W-382,123,Elevator93>=0&&Transit87.worksRising(Elevator93)?TEXT("Lift in motion"):
                Transit87.worksLevel?TEXT("1    Accounts and beds"):TEXT("0    Glass floor and laundry"),Ink,.95f);
        }else if(ByRadio92){
            Put(W-382,44,Riding87?TEXT("THE LINNET"):Transit87.x>500.?TEXT("ANCHOR HOUSE"):
                Transit87.z< -1.23?TEXT("MARINER RADIO"):TEXT("MARINER PIER"),Gold,1.05f);
            Put(W-382,85,FString::Printf(TEXT("Launch    %.0f m from west pier"),Transit87.ferry-449.),Ice);
            Put(W-382,123,Key92::InRange(Transit87.ferry)?TEXT("Kitchen relay live"):
                Transit87.ferryMoving()?TEXT("Under way"):Riding87?TEXT("F    Sail    /    C    Exterior"):
                Platform87?TEXT("F    Call the Linnet"):TEXT("G    Walking guide"),Ink,.95f);
        }else if(ByMarket91){
            Put(W-382,44,Transit87.marketInside()?TEXT("FREIGHT LIFT"):
                Transit87.marketRamp()?TEXT("WEST RAMP"):Transit87.marketLevel?TEXT("1    REPAIRS"):
                Transit87.z< -1.23?TEXT("0    FISH HALL"):TEXT("THE SOUNDINGS"),Gold,1.05f);
            Put(W-382,85,FString::Printf(TEXT("Height     %.1f m"),Transit87.y),Ice);
            Put(W-382,123,Transit87.marketRising()?TEXT("Lift in motion"):
                Transit87.marketInside()?TEXT("0    Market     1    Repairs"):
                Transit87.marketCall()?TEXT("E    Call freight lift"):
                Transit87.wet?TEXT("Rain at the scale"):TEXT("Dry weather"),Ink,.95f);
        }else if(ByLine90){
            Put(W-382,44,Transit87.onTram()?TEXT("CAR 12   /   MARKET LINE"):
                Transit87.z< -1.23?TEXT("THE CAMEO"):Transit87.x<280.?TEXT("ARGENT STEPS"):
                Transit87.x<322.?TEXT("WEATHER WALK"):TEXT("FARTHING MARKET"),Gold,1.05f);
            Put(W-382,85,FString::Printf(TEXT("Car 12     %.0f m     %.1f km/h"),
                Transit87.rail-264.,38.57*Transit87.tramSpeed),Ice);
            Put(W-382,123,Transit87.tramMoving()?TEXT("Doors open on arrival"):
                Transit87.onTram()?TEXT("F    Depart     C    Exterior"):
                Platform87?TEXT("F    Call tram"):TEXT("Seawall open to pedestrians"),Ink,.95f);
        }else if(ByBath89){
            Put(W-382,44,!InBath89?TEXT("ARGENT BATHS"):
                Transit87.inside()&&Transit87.rising()?TEXT("LIFT    /    IN TRANSIT"):
                Transit87.level?TEXT("1    SERVICE ROOMS"):TEXT("0    RECEPTION"),Gold,1.05f);
            if(InBath89){
                Put(W-382,85,Transit87.rising()?FString::Printf(TEXT("Car height    %.1f m"),Transit87.height):
                    Transit87.height>2.2?FString(TEXT("Lift    /    Floor 1")):FString(TEXT("Lift    /    Floor 0")),Ice);
                Put(W-382,123,Transit87.rising()?TEXT("Doors open on arrival"):
                    Transit87.inside()?TEXT("0   Reception    1   Service"):
                    Transit87.atLift()?TEXT("E    Call lift"):TEXT("Lift at back of hall"),Ink,.95f);
                // Track the actual car, including an empty trip to the landing.
                const float Marker89=139.f-84.f*float(Transit87.height/4.4);
                DrawRect(Ice,(W-59)*U,55*U,2*U,84*U);
                DrawRect(Transit87.rising()?Gold:Ice,(W-65)*U,(Marker89-4)*U,14*U,8*U);
            }else{
                Put(W-382,85,TEXT("Entrance by reception"),Ice);
                Put(W-382,123,TEXT("Party line on boardwalk"),Ink,.95f);
            }
        }else if(ByPost88){
            Put(W-382,44,TEXT("LOW WATER POST"),Gold,1.05f);
            Put(W-382,85,Transit87.wet?TEXT("West crossing flooded"):TEXT("West crossing open"),Ice);
            Put(W-382,123,TEXT("East gate    /    Covered"),Ink,.95f);
        }else{
            Put(W-382,44,Transit87.moving()?TEXT("NIGHT BUS    /    IN TRANSIT"):
                Transit87.progress>.5?TEXT("BUS    /    LANTERN HILL"):TEXT("BUS    /    EAST QUAY"),Gold,1.05f);
            Put(W-382,85,FString::Printf(TEXT("%.0f m     /     %.1f km/h"),144.*Transit87.progress,48.6*Transit87.speed),Ice);
            Put(W-382,123,Transit87.wet?TEXT("Flood    /    Keep under cover"):TEXT("Viaduct clear"),Ink,.95f);
        }
    }else if(V->Tower->Indoors){
        const int Here86=Ward.station();
        const bool Locked=AtLock86(Ward);
        const auto* Place86=V->Tower->Connect87?TEXT("East Quay    /    Bus transfer"):Ward.target==6?TEXT("East Quay    /    Footbridge"):
            Ward.target>=0?Relief86::Stop(Ward.target).Name:Here86>=0?Relief86::Stop(Here86).Name:
            Ward.inside()?TEXT("Service lift"):Locked?TEXT("Laundry   /   Staff key required"):
            AtLift86(Ward)?TEXT("Service lift   /   Landing"):Ward.z<3.67?TEXT("East Quay Hospital   /   Footbridge"):
            Pending86?Relief86::Stop(Relief.NextSite()).Name:Levels86[Ward.level];
        Panel(32,H-172,875,143);
        Put(52,H-154,Place86,Gold,1.1f);
        const auto* Prompt86=Ward.target>=0?TEXT("G   Stop guide     WASD   Take over"):
            Ward.inside()?(Ward.moving()?TEXT("In transit    /    Doors open on arrival"):
                TEXT("0   Admissions     1   Ward Six     2   Night Service")):
            AtLift86(Ward)?TEXT("E / F   Call lift     Walk inside and select 0, 1 or 2"):
            Here86>=0?TEXT("E   Inspect     G   Guide     WASD   Walk"):
            PendingRide88?TEXT("G   Guide to bus     WASD   Walk     E   Inspect"):
            Pending86?TEXT("G   Follow lead     WASD   Walk     E   Inspect"):
            TEXT("G   Tour rooms     WASD   Walk     E   Inspect");
        Put(52,H-113,Prompt86,Ice,.97f);
        Put(52,H-75,Errand.Started()?TEXT("T   Quay     N   Notes     F5   Save     H   View"):
            TEXT("T   Quay     N   Directory     H   View"),Ink,.95f);
        Panel(W-400,26,368,143);
        Put(W-382,44,Ward.moving()&&Ward.inside()?TEXT("SERVICE LIFT    /    IN TRANSIT"):
            FString::Printf(TEXT("%d    %s"),Ward.level,Levels86[Ward.level]),Gold,1.05f);
        Put(W-382,85,Ward.moving()?FString::Printf(TEXT("Car height     %.1f m"),Ward.height):
            FString::Printf(TEXT("Lift    /    Floor %d"),int(std::round(Ward.height/4.4))),Ice);
        Put(W-382,123,Ward.level==2?(Ward.access?TEXT("Laundry key issued"):TEXT("Laundry locked")):
            TEXT("Lift at rear of hall"),Ink,.95f);
    }else if(V->Tower->Afloat){
        const auto& Water85=V->Tower->Water;
        const int K85=Water85.station();
        Panel(32,H-168,860,139);
        const auto* Name85=Water85.target>=0?Manifest85::Stop(Water85.target).Name:K85>=0?
            Manifest85::Stop(K85).Name:Water85.moving()?TEXT("Cab 119   /   Crossing"):
            Water85.onboard()?TEXT("Cab 119   /   Moored"):TEXT("East Tide Night School");
        Put(52,H-151,Name85,Gold,1.1f);
        Put(52,H-111,Water85.target>=0?TEXT("G   Stop guide       WASD   Take over         C   View"):
            Roll.Ready()?TEXT("WASD   Walk     E   Inspect     G   Follow lead     F   Sail     C   View"):
            TEXT("WASD   Walk     F   Sail     C   View     T   Return to the quay"),Ice,.96f);
        const auto* Extra85=Roll.Ready()?TEXT("F5   Save     N   Notes"):Errand.Started()?TEXT("F5   Save"):TEXT("Free crossing");
        Put(52,H-73,FString::Printf(TEXT("%2.0f m    %2.1f km/h      T   Back to quay     %s"),
            22.*Water85.progress,13.5*Water85.speed,Extra85),Ink,.93f);
    }else{
        const auto& D=V->Hire;
        const GannetService::FStep68 P{V->Feet.X,V->Feet.Y};
        const bool Follow=Errand.Active(),Review=V->Tower->Touring();
        const auto Site=Follow?Errand.Current().At:Pier74::Site::Nell;
        const bool Pending80=Needle.Ready()&&!Needle.Done();
        const bool AtGate87=!V->bDriving&&!Lift.Riding&&!Lift.Level&&Window87::AtGate(P.X,P.Y);
        const bool AtGate86=!V->bDriving&&!Lift.Riding&&!Lift.Level&&Relief86::AtGate(P.X,P.Y);
        const bool Pending85=Roll.Ready()&&!Roll.Done();
        const bool AtGate85=!V->bDriving&&!Lift.Riding&&!Lift.Level&&Manifest85::AtGate(P.X,P.Y);
        const bool Pending84=PassengerCase.Ready()&&!PassengerCase.Done();
        const int Site84=Passenger84::Near(P,Lift.Level,Lift.Riding!=0,V->bDriving);
        const bool Here84=Site84>=0&&PassengerCase.Ready()&&(Site84!=4||PassengerCase.Current().Decision);
        const bool Pending83=Night.Ready()&&!Night.Done();
        const int Site83=Visitor83::Near(P,Lift.Level,Lift.Riding!=0,V->bDriving);
        const bool Here83=Site83>=0&&Night.Ready();
        const bool Pending82=Forward.Ready()&&!Forward.Done();
        const int Site82=Forward82::Near(P,Lift.Level,Lift.Riding!=0,V->bDriving);
        const bool Here82=Site82>=0&&Forward.Ready();
        const bool Pending81=Sounding.Ready()&&!Sounding.Done();
        const int Site81=Sounding81::Near(P,Lift.Level,Lift.Riding!=0,V->bDriving);
        const bool Here81=Site81>=0&&Sounding.Ready();
        const int Site80=Needle80::Near(P,Lift.Level,Lift.Riding!=0,V->bDriving);
        const bool Here80=Site80>=0&&Needle.Ready();
        const bool Pending79=Undertow.Ready()&&!Undertow.Done();
        const int Site79=Undertow79::Near(P,Lift.Level,Lift.Riding!=0,V->bDriving,Lift.SaltOpen);
        const bool Here79=Site79>=0;
        const bool Pending78=Chime.Ready()&&!Chime.Done();
        const int Site78=Chime78::Near(P,Lift.Level,Lift.Riding!=0,V->bDriving,Lift.CinemaOpen);
        const bool Here78=Site78>=0&&Chime.Ready();
        const bool Pending77=Echo.Ready()&&!Echo.Done();
        const int Site77=Echo77::Near(P,Lift.Level,Lift.Riding!=0,V->bDriving,Lift.CinemaOpen);
        const bool Here77=Site77>=0&&Echo.Ready();
        const bool Pending76=Film.Ready()&&!Film.Done();
        const int Site76=House76::Near(P,Lift.Level,Lift.Riding!=0,V->bDriving,Lift.CinemaOpen);
        const bool Here76=Site76>=0&&Film.Ready()&&(Site76!=3||Film.ActiveAt(3)||Film.Done());
        const bool Pending75=Errand.Register.Ready()&&!Errand.Register.Done();
        const int Site75=Register75::Near(P,Lift.Level,Lift.Riding!=0,V->bDriving);
        const auto Visit=Pending98?Blue98::Stop(Proof98.NextSite()):Pending97?Call97::Stop(CallSheet97.NextSite()):Pending96?Answer96::Stop(Morning96.NextSite()):Pending95?Place95::Stop(Dawn95.NextSite()):Pending94?Reed94::Stop(Island94.NextSite()):Pending93?Bed93::Stop(Beds93.NextSite()):Pending92?Key92::Stop(Keys92.NextSite()):Pending91?Sole91::Stop(Shoes91.NextSite()):Pending90?Reel90::Stop(Cut90.NextSite()):Pending89?Towel89::Stop(Claim89.NextSite()):
            Pending88?Signature88::Stop(Letter88.NextSite()):
            Pending87?Window87::Stop(Fare87.NextSite()):
            Pending86?Relief86::Stop(Relief.NextSite()):
            Pending85?Manifest85::Stop(Roll.NextSite()):
            Pending84?Passenger84::Stop(PassengerCase.NextSite()):
            Pending83?Visitor83::Stop(Night.NextSite()):
            Pending82?Forward82::Stop(Forward.Current().Site):
            Pending81?Sounding81::Stop(Sounding.Current().Site):
            Pending80?Needle80::Stop(Needle.Current().Site):
            Pending79?Undertow79::Stop(Undertow.Current().Site,Lift.SaltOpen):
            Pending78?Chime78::Stop(Chime.Current().Site,Lift.CinemaOpen):
            Pending77?Echo77::Stop(Echo.Current().Site,Lift.CinemaOpen):
            Pending76?House76::Stop(Film.Current().Site,Lift.CinemaOpen):
            Pending75?Register75::Places[Errand.Register.Current().Site]:Review?Sunday73::Stops[V->Tower->Review.Next]:Pier74::Stop(Site);
        const auto Point=Review?Visit.Feet:Follow?Pier74::Waypoint(Site,D,V->bDriving,P):
            GannetService::Waypoint(V->Index,D,V->bDriving,P);
        const double X=Point.X-(V->bDriving?D.X:P.X),Y=Point.Y-(V->bDriving?D.Y:P.Y);
        const double Z=Lift72::Floors[Follow||Review?Visit.Level:GannetService::Deck(L.Trip)]-Lift72::Height(Lift);
        const float Distance=float(FMath::Sqrt(X*X+Y*Y+Z*Z)*.01);
        const double Turn=FMath::UnwindDegrees(FMath::RadiansToDegrees(FMath::Atan2(Y,X))-(V->bDriving?D.Yaw:double(V->Heading)));
        const TCHAR* Dir=FMath::Abs(Turn)<16?TEXT("Ahead"):Turn>0?TEXT("Right"):TEXT("Left");
        const int Dest=Follow?Pier74::Destination(Site,D):GannetService::Destination(L,D);
        Panel(32,H-134,826,104);
        const int Local=Review?Sunday73::Near(P,Lift.Level,Lift.Riding!=0,V->bDriving):-1;
        Put(52,H-120,V->Tower->Guide.Active&&V->Tower->Detour84>=0?Passenger84::Stop(V->Tower->Detour84).Name:
            V->Tower->Guide.Active&&V->Tower->Detour83>=0?Visitor83::Stop(V->Tower->Detour83).Name:
            V->Tower->Guide.Active&&V->Tower->Detour82>=0?Forward82::Stop(V->Tower->Detour82).Name:
            V->Tower->Guide.Active&&V->Tower->Detour81>=0?Sounding81::Stop(V->Tower->Detour81).Name:
            AtGate87?TEXT("East Quay   /   Night bus"):
            AtGate86?TEXT("East Quay Hospital"):AtGate85?TEXT("East Quay   /   Cab 119"):
            Pending98?Proof98.Current().Label:Pending97?CallSheet97.Current().Label:Pending96?Morning96.Current().Label:Pending95?Dawn95.Current().Label:Pending94?Island94.Current().Label:Pending93?Beds93.Current().Label:
            Pending92?Keys92.Current().Label:
            Pending91?Shoes91.Current().Label:
            Pending90?Cut90.Current().Label:
            Pending89?Claim89.Current().Label:
            Pending88?Letter88.Current().Label:
            Pending87?Fare87.Current().Label:
            Pending86?Relief.Current().Label:Pending85?Roll.Current().Label:
            Pending84?PassengerCase.Current().Label:Here84?Passenger84::Stop(Site84).Name:
            Pending83?Night.Current().Label:Here83?Visitor83::Stop(Site83).Name:
            Pending82?Visit.Name:Here82?Forward82::Stop(Site82).Name:
            Pending81?Visit.Name:Here81?Sounding81::Stop(Site81).Name:
            Pending80?Visit.Name:Here80?Needle80::Stop(Site80).Name:
            Pending79?Visit.Name:Here79?Undertow79::Stop(Site79,Lift.SaltOpen).Name:
            Pending78?Visit.Name:Here78?Chime78::Stop(Site78,Lift.CinemaOpen).Name:
            Pending77?Visit.Name:Here77?Echo77::Stop(Site77,Lift.CinemaOpen).Name:
            Pending76?Visit.Name:Here76?House76::Stop(Site76,Lift.CinemaOpen).Name:
            Site75>=0&&Errand.Register.Done()?Register75::Places[Site75].Name:
            Review||Follow?Visit.Name:L.Mark,Ink,1.12f);
        if(!V->bDriving&&(Lift.Level||Lift.Riding||FMath::Abs(P.X+3000)<780)){
            const int Bank=Lift72::Near(P);
            const int Side=Lift.Riding?Lift.Riding:Bank?Bank:Lift72::Bank(P);
            const auto& Cab=Lift72::Cab(Lift,Side);
            const bool Bridge=Lift.Level==2&&FMath::Abs(P.Y+1250)<1230&&!Lift.Riding;
            Panel(W-449,26,417,141);
            Put(W-430,42,Bridge?FString(TEXT("EAST SPAN     /     LEVEL 2")):FString::Printf(TEXT("%s    /    %s %d"),
                Side>0?TEXT("NORTH POST"):TEXT("SALT MARKET"),Lift.Riding?TEXT("To"):TEXT("Floor"),
                Lift.Riding?Cab.Target:Lift.Level),Gold);
            Put(W-430,75,Side>0?TEXT("1 Mail    2 Exchange    3 Beacon"):TEXT("1 Flat 09    2 Hearing    3 Winter Rooms"),Ink);
            const TCHAR* Tip=Lift.Riding?TEXT("In transit   /   Wait for the doors"):
                Lift72::Inside(P)?TEXT("0 Street     1 / 2 / 3   Choose floor"):
                Bank&&Lift72::Open(Lift,Bank)?TEXT("Doors open   /   Walk inside"):
                Bank&&Cab.Mode!=Lift72::Phase::Open?TEXT("Lift in motion"):
                Bank?TEXT("E   Call lift"):Bridge?TEXT("Level 2 connects both banks"):TEXT("Lift at the back of the lobby");
            Put(W-430,113,Tip,Ice);
        }
        const FString Prompt=V->Tower->Guide.Active?TEXT("Walking   /   G or WASD to stop"):
            AtGate87?(!V->Tower->BusBuilt?TEXT("Night bus unavailable   /   Check engine meshes"):
                !Fare87.Ready()?TEXT("E   Enter dispatch yard     WASD   Walk"):
                Pending98?TEXT("G   Rill Baths    N   Notes"):Pending97?TEXT("G   Spindle Sound    N   Notes"):Pending96?TEXT("G   Meridian Court    N   Notes"):Pending95?TEXT("G   First Light    N   Notes"):Pending94?TEXT("E   Enter yard     G   Route Four     N   Notes"):Pending93?TEXT("E   Enter yard     G   Kiln Walk     N   Notes"):
                Pending92?TEXT("E   Enter yard     G   Mariner Pier     N   Notes"):
                Pending91?TEXT("E   Enter yard     G   The Soundings     N   Notes"):
                Pending90?TEXT("E   Enter yard     G   The Back Row     N   Notes"):
                Pending89?TEXT("E   Enter yard     G   Argent Baths     N   Notes"):
                Pending88?TEXT("E   Enter yard     G   Low Water Post     N   Notes"):
                Fare87.Done()?TEXT("E   Enter yard     G   Visit dispatch"):
                TEXT("E   Enter yard     G   Follow lead     N   Notes")):
            AtGate86?(!V->Tower->WardBuilt?TEXT("Hospital unavailable   /   Check engine meshes"):
                !Relief.Ready()?TEXT("E   Enter hospital     WASD   Walk"):
                PendingRide88?TEXT("E   Enter hospital     G   Night bus"):
                Relief.Done()?TEXT("E   Enter hospital     G   Visit Admissions"):
                TEXT("E   Enter hospital     G   Follow lead     N   Notes")):
            AtGate85?(!V->Tower->FerryBuilt?TEXT("Cab 119 unavailable   /   Check engine meshes"):
                      !Roll.Ready()?TEXT("E   Board Cab 119     WASD   Walk"):
                       PendingRide88?TEXT("E   Landing     F   Board     G   Night bus"):
                      Pending86?TEXT("E   Landing     F   Board     G   Hospital"):
                      Roll.Done()?TEXT("E   Landing     F   Board     G   Fare meter"):
                      Roll.Current().Decision?TEXT("E   Landing     F   Board     G   Guide"):
                      TEXT("E   Board Cab 119     G   Follow lead")):
            Pending98&&!V->bDriving?TEXT("G   Rill Baths    N   Notes"):Pending97&&!V->bDriving?TEXT("G   Spindle Sound    N   Notes"):Pending96&&!V->bDriving?TEXT("G   Meridian Court    N   Notes"):Pending95&&!V->bDriving?TEXT("G   First Light    N   Notes"):Pending94&&!V->bDriving?TEXT("G   Guide to Route Four     E   Inspect here     N   Notes"):Pending93&&!V->bDriving?TEXT("G   Guide to Kiln Walk     E   Inspect here     N   Notes"):
            Pending92&&!V->bDriving?TEXT("G   Guide to Mariner Pier     E   Inspect here     N   Notes"):
            Pending91&&!V->bDriving?TEXT("G   Guide to The Soundings     E   Inspect here     N   Notes"):
            Pending90&&!V->bDriving?TEXT("G   Guide to Car 12     E   Inspect here     N   Notes"):
            Pending89&&!V->bDriving?TEXT("G   Guide to Argent Baths     E   Inspect here     N   Notes"):
            Pending88&&!V->bDriving?TEXT("G   Guide to Low Water Post     E   Inspect here     N   Notes"):
            Pending87&&!V->bDriving?TEXT("G   Follow lead to night bus     E   Inspect here     N   Notes"):
            Pending86&&!V->bDriving?TEXT("G   Follow lead to hospital     E   Inspect here     N   Notes"):
            Pending85&&!V->bDriving?TEXT("G   Follow lead    E   Inspect here    N   Notes"):
            Here84&&PassengerCase.ActiveAt(Site84)?TEXT("E   Continue here     N   Notes"):
            Pending84&&!V->bDriving?(Here84||Here83||Here82||Here81||Here80||Here79||Here78||Here77||Here76||Site75>=0?
                TEXT("E   Inspect here     G   Follow lead     N   Notes"):TEXT("G   Follow the lead     N   Notes")):
            Here84?TEXT("E   Inspect here     N   Notes     G   Visit rooms"):
            Here83&&Night.ActiveAt(Site83)?TEXT("E   Continue here     N   Notes"):
            Pending83&&!V->bDriving?(Here83||Here82||Here81||Here80||Here79||Here78||Here77||Here76||Site75>=0?
                TEXT("E   Inspect here     G   Follow lead     N   Notes"):TEXT("G   Follow the lead     N   Notes")):
            Here83?TEXT("E   Inspect here     N   Notes     G   Visit rooms"):
            Here82&&Forward.ActiveAt(Site82)?TEXT("E   Continue here     N   Notes"):
            Pending82&&!V->bDriving?(Here82||Here81||Here80||Here79||Here78||Here77||Here76||Site75>=0?
                TEXT("E   Inspect here     G   Follow lead     N   Notes"):TEXT("G   Follow the lead     N   Notes")):
            Here82?TEXT("E   Inspect here     N   Notes     G   Visit rooms"):
            Here81&&Sounding.ActiveAt(Site81)?TEXT("E   Continue here     N   Notes"):
            Pending81&&!V->bDriving?(Here81||Here80||Here79||Here78||Here77||Here76||Site75>=0?
                TEXT("E   Inspect here     G   Follow lead     N   Notes"):TEXT("G   Follow the lead     N   Notes")):
            Here81?TEXT("E   Inspect here     N   Notes     G   Visit rooms"):
            Here80&&Needle.ActiveAt(Site80)?TEXT("E   Continue here     N   Notes"):
            Pending80&&!V->bDriving?(Here80||Here79||Here78||Here77||Here76||Site75>=0?
                TEXT("E   Inspect here     G   Follow lead     N   Notes"):TEXT("G   Follow the lead     N   Notes")):
            Here80?TEXT("E   Inspect here     N   Notes     G   Visit rooms"):
            Here79&&Undertow.ActiveAt(Site79)?TEXT("E   Continue here     N   Notes"):
            Pending79&&!V->bDriving?(Here79||Here78||Here77||Here76||Local>=0||Site75>=0?
                TEXT("E   Inspect here     G   Follow lead     N   Notes"):TEXT("G   Follow the lead     N   Notes")):
            Here79?TEXT("E   Inspect Salt Steps     H   HUD"):
            Here78&&Chime.ActiveAt(Site78)?TEXT("E   Continue here     N   Notes"):
            Pending78&&!V->bDriving?(Here78||Here77||Here76||Local>=0||Site75>=0?
                TEXT("E   Inspect here     G   Follow lead     N   Notes"):TEXT("G   Follow the lead     N   Notes")):
            Here78?TEXT("E   Inspect tin     N   Notes     G   Visit rooms"):
            Here77&&Echo.ActiveAt(Site77)?TEXT("E   Continue here     N   Notes"):
            Pending77&&!V->bDriving?(Here77||Here76||Local>=0||Site75>=0?
                TEXT("E   Inspect here     G   Follow lead     N   Notes"):TEXT("G   Follow the lead     N   Notes")):
            Here77?TEXT("E   Inspect ticket     N   Notes     G   Visit rooms"):
            Here76&&Film.ActiveAt(Site76)?TEXT("E   Continue here     N   Notes"):
            Pending76&&!V->bDriving?(Here76||Site75>=0?
                TEXT("E   Inspect this station    G   Follow lead    N   Notes"):
                TEXT("G   Follow the lead     N   Notes")):
            Here76?TEXT("E   Inspect here     N   Notes     G   Visit rooms"):
            Site75>=0&&Errand.Register.Ready()?TEXT("E   Inspect here     G   Follow lead     N   Notes"):
            Pending75&&!V->bDriving?TEXT("G   Follow the lead to West Pier     N   Notes"):
            Local>=0?TEXT("E   Inspect here      G   Next room      N   Notes"):
            Review&&!V->bDriving&&Errand.Closed()&&!Errand.Late.Done()?TEXT("G   Visit rooms     /     Quiet Hours at the S3 upright"):
            Review&&!V->bDriving?TEXT("G   Visit this room      N   Notes"):
            !L.Count&&!Follow&&!V->bDriving?TEXT("E   Read your notes"):
            (Follow?Pier74::Near(Site,P,Lift.Level,Lift.Riding!=0,V->bDriving):
                !Lift.Riding&&GannetService::CanSpeak(V->Index,D,V->bDriving,P,Lift.Level))?TEXT("E   Interact"):
            D.Target>=0?TEXT("Following the lane   /   G to take over"):
            V->bDriving&&Dest<0?TEXT("F   Step out"):
            !V->bDriving&&Dest>=0?TEXT("F   Return to the car"):
            FString::Printf(TEXT("%s   /   %.1f m"),Dir,Distance);
        Put(52,H-92,Prompt,Gold);
        if(V->bDriving){
            if(Errand.Started())Put(690,H-89,TEXT("F5   Save"),Ice,.91f);
            Put(52,H-64,TEXT("WASD Drive   Space Brake   F Door   C View   G Assist   1 Gannet   2 East   3 Pier   T Recover"),Ice,.89f);
            Put(670,H-113,FString::Printf(TEXT("%.0f km/h"),FMath::Abs(D.Speed)*.036),Gold,1.15f);
        }else if(AtGate87||AtGate86||AtGate85)Put(52,H-64,TEXT("WASD Walk    Z Light    H HUD    X Sample"),Ice,.89f);
        else Put(52,H-64,Errand.Started()?TEXT("G Guide   E Use   F Car   V Trim   Z Light   H HUD   F5 Save   R Reset   X Sample"):
            TEXT("G Guide   E Use   F Car   H HUD   B Test   R Reset   J K L O I U P Cases   X Sample"),Ice,.89f);
    }
    if(V->Hold>0)Put(51,117,V->Message,Ice);
}
