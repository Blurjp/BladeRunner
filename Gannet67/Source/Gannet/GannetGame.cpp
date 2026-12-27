#include "GannetGame.h"
#include "Journey69.h"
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

namespace
{
    FString CasePath() { return FPaths::Combine(FPaths::ProjectSavedDir(),TEXT("Tenant70.case")); }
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
    bReady=Repair->GetStaticMesh()&&Grace->GetStaticMesh()&&Anna->GetStaticMesh()&&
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
    if(bReady)SelectCar();
    ResumeCase();
    ChangeLight();
    Aim();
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
    const auto& Line=GannetService::Lines[Index];
    const int Last=Line.Trip>=20?1:GannetService::LastBay(History,History.Len());
    GannetService::Berth(Hire,Last);
    if(Line.Trip>=20){
        Feet=FVector(6740,-245,0);Heading=90;
    }else if(Line.Trip>=0){
        Feet=FVector(Hire.X,Last==2?-2200:-255,0);Heading=Last==2?90:-90;
    }else{
        Feet=Line.bPearl?FVector(0,-2235,0):FVector(0,-255,0);Heading=Line.bPearl?-90:90;
    }
    Pitch=1;
    PoseCar();
}

void AGannetVisitor::Door()
{
    Route.Reset();
    if(bDriving){
        double X=0,Y=0;
        if(Drive69::Exit(Hire,X,Y)&&GannetService::Walkable(X,Y,Hire)){
            Feet=FVector(X,Y,0);
            Heading=float(Hire.Yaw+90);Pitch=0;bDriving=false;
            Hire.Speed=0;PoseCar();
        }else{Message=TEXT("Stop the car before opening the door.");Hold=2;}
    }else if(Drive69::CanBoard(Hire,Feet.X,Feet.Y)){
        bDriving=true;bFront=false;
    }else{
        const auto P=Drive69::NearestDoor(Hire,Feet.X,Feet.Y);
        for(auto Q:GannetService::Guide68({Feet.X,Feet.Y},{P.X,P.Y},Hire))Route.Emplace(Q.X,Q.Y);
        bToDoor=true;Stop=0;
        if(!Route.Num()){Message=TEXT("Move clear and try again.");Hold=2;}
    }
    Aim();
}

void AGannetVisitor::ResumeCase()
{
    FString File;
    FString Path=CasePath(),Prefix=TEXT("EL70/");
    if(!FPaths::FileExists(Path)){
        Path=FPaths::Combine(FPaths::ProjectSavedDir(),TEXT("Night69.case"));Prefix=TEXT("EL69/");
        if(!FPaths::FileExists(Path)){
            Path=FPaths::Combine(FPaths::ProjectSavedDir(),TEXT("Crossing68.case"));Prefix=TEXT("EL68/");
        }
    }
    if(!FFileHelper::LoadFileToString(File,*Path)){
        if(FPaths::FileExists(Path)){
            bProtect=true;Hold=8;
            Message=TEXT("Could not read your case. New choices stay in memory until reset.");
        }
        return;
    }
    int Recovered=0;
    if(!File.RemoveFromStart(Prefix) || !GannetService::Restore(File,File.Len(),Recovered)){
        bProtect=true;
        Message=TEXT("Unknown save. Progress will remain in memory until you start over.");
        Hold=8;
        return;
    }
    Index=Recovered;
    History=File;
    RestoreFooting();
    Message=TEXT("Resumed your last decision");
    Hold=4;
}

void AGannetVisitor::WriteCase()
{
    if(bProtect)return;
    const FString Contents=FString(TEXT("EL70/"))+History;
    if(!FFileHelper::SaveStringToFile(Contents,*CasePath(),FFileHelper::EEncodingOptions::ForceUTF8WithoutBOM)){
        Message=TEXT("Could not write to Saved. Progress is in memory.");
        Hold=6;
    }
}

void AGannetVisitor::Speak(bool Replay)
{
    Tape->Stop();
    const auto& L=GannetService::Lines[Index];
    if(!bOpen)return;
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
    FVector At=Feet+FVector(0,0,161+GannetService::Floor(Feet.Y)+FMath::Sin(Bob)*1.26);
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
    if(bOpen && Line.Count){
        // The local version receives off-site interviews over the shop line.
        if(Line.Trip>=20){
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
    const float Dt=FMath::Clamp(DeltaSeconds,0.f,.08f);
    Elapsed+=Dt;
    Hold=FMath::Max(0.f,Hold-Dt);
    Fire->SetIntensity(1300+127*FMath::Sin(17*Elapsed)+77*FMath::Sin(27*Elapsed));
    auto Press=[PC](FKey K){return PC->WasInputKeyJustPressed(K);};
    auto Down=[PC](FKey K){return PC->IsInputKeyDown(K)?1.f:0.f;};
    const bool RunPass=Press(EKeys::B);
    if(Trial>=0 || (RunPass&&!bConfirm&&!bOpen)){
        if(Trial<0&&(bDriving||Drive69::Parked(Hire)!=0)){
            bHide=false;Hold=7;
            Message=TEXT("Park at Gannet and step out before the camera test.");
            return;
        }
        Route.Reset();Measure(RunPass);
        return;
    }
    if(Press(EKeys::Z)){bMorning=!bMorning;ChangeLight();}
    if(!bConfirm&&Press(EKeys::H)){bHide=!bHide;return;}
    if(bConfirm){
        if(Press(EKeys::Y)){
            History=bSteps?FString(GannetService::StepsPreset):bNight?FString(GannetService::NightPreset):bSkip?FString(GannetService::PearlPreset):FString();
            Index=GannetService::Start;
            GannetService::Restore(History,History.Len(),Index);
            bConfirm=bOpen=bProtect=false;
            RestoreFooting();Hold=0;
            WriteCase();Aim();
        }else if(Press(EKeys::N)||Press(EKeys::R))bConfirm=false;
        return;
    }
    if(Press(EKeys::R)||Press(EKeys::J)||Press(EKeys::K)||Press(EKeys::L)){
        Tape->Stop();Route.Reset();bSkip=Press(EKeys::J);bNight=Press(EKeys::K);bSteps=Press(EKeys::L);bHide=false;bConfirm=true;return;
    }
    if(!bOpen&&Press(EKeys::V)&&Hire.Target<0&&FMath::Abs(Hire.Speed)<1){
        Variant=(Variant+1)%3;
        SelectCar();
        Message=FString(TEXT("Night hire   /   "))+Fleet[5*Variant]->GetName();
        Hold=3;
    }
    const auto& Line=GannetService::Lines[Index];
    if(bOpen){
        if(Press(EKeys::Tab)){bOpen=false;Tape->Stop();Aim();return;}
        if(Press(EKeys::M)){Speak(true);return;}
        if(bHide)return;
        int Key=Press(EKeys::One)?1:Press(EKeys::Two)?2:Press(EKeys::Three)?3:
            Press(EKeys::Four)?4:Press(EKeys::Five)?5:0;
        if(Line.Count==1&&Press(EKeys::E))Key=1;
        const int To=GannetService::Pick(Index,Key);
        if(To!=Index){
            History.AppendChar(TCHAR(48+Key));Index=To;
            const auto& Next=GannetService::Lines[To];
            bOpen=Next.Count==0 || (Line.X==Next.X&&Line.Y==Next.Y&&Line.Trip==Next.Trip);
            WriteCase();Aim();Speak();
        }
        return;
    }
    if(Press(EKeys::T)){
        Route.Reset();GannetService::Berth(Hire,0);PoseCar();
        if(!bDriving&&Drive69::Blocks(Hire,Feet.X,Feet.Y))Feet=FVector(130,-255,0);
        Message=TEXT("Car returned to Gannet. Case retained.");Hold=3;Aim();return;
    }
    const GannetService::FStep68 P{Feet.X,Feet.Y};
    const bool Ready=GannetService::CanSpeak(Index,Hire,bDriving,P);
    const int Dest=GannetService::Destination(Line,Hire);
    const bool Guide=Press(EKeys::G);
    if(Press(EKeys::F)){Door();return;}
    if(Guide&&Route.Num()){Route.Reset();return;}
    if((Press(EKeys::E)||Guide)&&Ready){
        Route.Reset();bOpen=true;bHide=false;Aim();Speak();return;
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
        PoseCar(Brake||FMath::Abs(Hire.Speed)<FMath::Abs(Before));
        Aim();return;
    }
    if(Down(EKeys::W)||Down(EKeys::S)||Down(EKeys::A)||Down(EKeys::D))Route.Reset();
    if(Guide&&Line.Count){
        if(Dest>=0){Door();return;}
        const auto Goal=GannetService::Waypoint(Index,Hire,false,P);
        for(const auto& Q:GannetService::Guide68(P,Goal,Hire))Route.Emplace(Q.X,Q.Y);
        bToDoor=false;Stop=0;
        if(Route.IsEmpty()){Message=TEXT("Step into the aisle and try again.");Hold=3;}
    }
    if(Route.Num()){
        double Left=Dt*305.;
        while(Stop<Route.Num()&&Left>0.){
            FVector2D Here(Feet.X,Feet.Y);
            const FVector2D Offset=Route[Stop]-Here;
            const double Length=Offset.Size();
            if(Length>.01){
                const double Want=FMath::RadiansToDegrees(FMath::Atan2(Offset.Y,Offset.X));
                Heading+=float(FMath::Clamp(FMath::UnwindDegrees(Want-double(Heading)),-191.*Dt,191.*Dt));
                Pitch*=1-FMath::Min(1.f,6*Dt);
            }
            const double Used=FMath::Min(Length,Left);
            if(Length<=Left)Here=Route[Stop++];
            else Here+=Offset*(Used/Length);
            Feet.X=Here.X;Feet.Y=Here.Y;
            Bob+=float(Used)*.037f;
            Left-=Used;
        }
        if(Stop>=Route.Num()){
            Route.Reset();
            if(bToDoor){bToDoor=false;Door();return;}
            if(GannetService::CanSpeak(Index,Hire,false,{Feet.X,Feet.Y})){
                bOpen=true;bHide=false;Speak();
            }
        }
        Aim();return;
    }
    float DX=0,DY=0;
    PC->GetInputMouseDelta(DX,DY);
    Heading+=.14f*DX+(Down(EKeys::Right)-Down(EKeys::Left))*111.f*Dt;
    Pitch=FMath::Clamp(Pitch-.14f*DY+(Down(EKeys::Up)-Down(EKeys::Down))*81.f*Dt,-74.f,68.f);
    const FRotator Yaw(0,Heading,0);
    FVector Travel=Yaw.RotateVector(FVector(Down(EKeys::W)-Down(EKeys::S),Down(EKeys::D)-Down(EKeys::A),0));
    Travel=Travel.GetSafeNormal()*(Dt*(Down(EKeys::LeftShift)>0?371.f:213.f));
    const int N=FMath::Max(1,int32(FMath::CeilToInt(Travel.Size()/4.0)));
    const FVector Step=Travel/N;
    const FVector Was=Feet;
    for(int i=0;i<N;++i){
        if(GannetService::Walkable(Feet.X+Step.X,Feet.Y,Hire))Feet.X+=Step.X;
        if(GannetService::Walkable(Feet.X,Feet.Y+Step.Y,Hire))Feet.Y+=Step.Y;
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
    Panel(32,26,398,78);
    Put(50,38,TEXT("THE EBB LINE     /     RAIN MARKET"),Gold);
    Put(50,66,GannetService::Lines[V->Index].Trip>=20?TEXT("The Quiet Tenant"):GannetService::Lines[V->Index].Trip>=0?TEXT("One More Green"):GannetService::Lines[V->Index].bPearl?TEXT("Borrowed Sleeves"):TEXT("The Thirteenth Place"),Ink,1.33f);
    if(!V->bReady){
        Panel(32,137,760,102);
        Put(48,154,TEXT("Missing assets. Run import_tenant70.py in Unreal Editor."),Gold);
        Put(48,190,TEXT("Check the mesh imports and start Play again."),Ink);
        return;
    }
    const auto& L=GannetService::Lines[V->Index];
    if(V->bConfirm){
        Panel(W/2-310,H/2-60,620,120);
        Put(W/2-283,H/2-34,V->bSteps?TEXT("Replace case with the repair shop preset?"):V->bNight?TEXT("Replace case with the night hire preset?"):V->bSkip?TEXT("Replace case with the Pearl preset?"):TEXT("Replace your case and begin again?"),Gold,1.2f);
        Put(W/2-283,H/2+8,TEXT("Y    Confirm           N    Keep my case"),Ink);
    }else if(V->bOpen){
        const float X=W-665,Y=H-532;
        Panel(X,Y,633,504);
        Put(X+24,Y+18,L.Speaker,Gold,1.18f);
        float Cursor=Flow(X+24,Y+60,579,L.Words,Ink)+15;
        for(int32 I=0;I<L.Count;I++){
            Cursor=Flow(X+24,Cursor,588,FString::Printf(TEXT("%d    %s"),I+1,L.Replies[I].Label),Ice)+8;
        }
        Put(X+24,Y+465,L.Count?(L.Y==-464||L.Voice?TEXT("TAB   Step away     /     M   Replay recording"):TEXT("TAB   Step away")):TEXT("TAB   Explore     /     R   New case"),Gold);
    }else{
        const auto& D=V->Hire;
        const GannetService::FStep68 P{V->Feet.X,V->Feet.Y};
        const auto Point=GannetService::Waypoint(V->Index,D,V->bDriving,P);
        const double X=Point.X-(V->bDriving?D.X:P.X),Y=Point.Y-(V->bDriving?D.Y:P.Y);
        const float Distance=float(FMath::Sqrt(X*X+Y*Y)*.01);
        const double Turn=FMath::UnwindDegrees(FMath::RadiansToDegrees(FMath::Atan2(Y,X))-(V->bDriving?D.Yaw:double(V->Heading)));
        const TCHAR* Dir=FMath::Abs(Turn)<16?TEXT("Ahead"):Turn>0?TEXT("Right"):TEXT("Left");
        const int Dest=GannetService::Destination(L,D);
        Panel(32,H-134,826,104);
        Put(52,H-120,L.Mark,Ink,1.12f);
        const FString Prompt=V->Route.Num()?TEXT("Walking   /   G or WASD to stop"):
            !L.Count?TEXT("E   Read your notes"):
            GannetService::CanSpeak(V->Index,D,V->bDriving,P)?TEXT("E   Interact"):
            D.Target>=0?TEXT("Following the lane   /   G to take over"):
            V->bDriving&&Dest<0?TEXT("F   Step out"):
            !V->bDriving&&Dest>=0?TEXT("F   Return to the car"):
            FString::Printf(TEXT("%s   /   %.1f m"),Dir,Distance);
        Put(52,H-92,Prompt,Gold);
        if(V->bDriving){
            Put(52,H-64,TEXT("WASD Drive   Space Brake   F Door   C View   G Assist   1 Gannet   2 East   3 Pier   T Recover"),Ice,.89f);
            Put(670,H-113,FString::Printf(TEXT("%.0f km/h"),FMath::Abs(D.Speed)*.036),Gold,1.15f);
        }else Put(52,H-64,TEXT("G Guide   E Use   F Car   V Trim   Z Light   H HUD   B Test   R Reset   J Pearl   K Hire   L Shop"),Ice,.89f);
    }
    if(V->Hold>0)Put(51,117,V->Message,Ice);
}
