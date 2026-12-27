#include "GannetGame.h"
#include "Service67.h"
#include "Track67.h"
#include "HAL/PlatformTime.h"
#include "HAL/FileManager.h"
#include "Misc/Guid.h"
#include "Camera/CameraComponent.h"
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
    FString CasePath() { return FPaths::Combine(FPaths::ProjectSavedDir(),TEXT("Gannet67.case")); }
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
    Shop=CreateDefaultSubobject<UStaticMeshComponent>(TEXT("GannetBakery"));
    Baker=CreateDefaultSubobject<UStaticMeshComponent>(TEXT("InezWard"));
    for(auto* Part:{Shop.Get(),Baker.Get()}){
        Part->SetupAttachment(GetRootComponent());
        Part->SetCollisionEnabled(ECollisionEnabled::NoCollision);
        Part->SetCanEverAffectNavigation(false);
    }
    Baker->SetRelativeLocation(FVector(254,430,0));
    Baker->SetRelativeRotation(FRotator(0,180,0));
}

void AGannetVisitor::BeginPlay()
{
    Super::BeginPlay();
    SetActorTransform(FTransform::Identity);
    Shop->SetStaticMesh(FindMesh(TEXT("SM_Gannet_Bakery")));
    Baker->SetStaticMesh(FindMesh(TEXT("SM_Inez_Ward")));
    bReady=Shop->GetStaticMesh()!=nullptr;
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
    ResumeCase();
    ChangeLight();
    Aim();
}

void AGannetVisitor::ResumeCase()
{
    FString File;
    if(!FFileHelper::LoadFileToString(File,*CasePath())){
        if(FPaths::FileExists(CasePath())){
            bProtect=true;Hold=8;
            Message=TEXT("Could not read your case. New choices stay in memory until reset.");
        }
        return;
    }
    int Recovered=0;
    if(!File.RemoveFromStart(TEXT("GNT67/")) || !GannetService::Restore(File,File.Len(),Recovered)){
        bProtect=true;
        Message=TEXT("Unknown save. Progress will remain in memory until you start over.");
        Hold=8;
        return;
    }
    Index=Recovered;
    History=File;
    Message=TEXT("Resumed your last decision");
    Hold=4;
}

void AGannetVisitor::WriteCase()
{
    if(bProtect)return;
    const FString Contents=FString(TEXT("GNT67/"))+History;
    if(!FFileHelper::SaveStringToFile(Contents,*CasePath(),FFileHelper::EEncodingOptions::ForceUTF8WithoutBOM)){
        Message=TEXT("Could not write to Saved. Progress is in memory.");
        Hold=6;
    }
}

void AGannetVisitor::ChangeLight()
{
    Window->SetLightColor(bMorning?FLinearColor(1,.66f,.35f):FLinearColor(.24f,.62f,1));
    Window->SetIntensity(bMorning?8100.f:3900.f);
}

void AGannetVisitor::Aim()
{
    FVector At=Feet+FVector(0,0,161+FMath::Sin(Bob)*1.26);
    FRotator Look(Pitch,Heading,0);
    const auto& Line=GannetService::Lines[Index];
    if(bOpen && Line.Count){
        // The local version receives off-site interviews over the shop line.
        // Only the two physical stations use fixed inspection framing.
        if(Line.X==245){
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
    Eye->SetFieldOfView(bOpen&&Line.Count&&Line.Y>100 ? 57.f:78.f);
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
        if(Trial<0&&!Baker->GetStaticMesh()){
            bHide=false;Hold=7;
            Message=TEXT("Import Inez Ward before running the camera test.");
            return;
        }
        Measure(RunPass);
        return;
    }
    if(Press(EKeys::Z)){bMorning=!bMorning;ChangeLight();}
    if(!bConfirm&&Press(EKeys::H)){bHide=!bHide;return;}
    if(bConfirm){
        if(Press(EKeys::Y)){
            History.Empty();Index=GannetService::Start;
            bConfirm=bOpen=bProtect=false;
            Feet=FVector(0,-255,0);Heading=90;Pitch=1;Hold=0;
            WriteCase();Aim();
        }else if(Press(EKeys::N)||Press(EKeys::R))bConfirm=false;
        return;
    }
    if(Press(EKeys::R)){bHide=false;bConfirm=true;return;}
    const auto& Line=GannetService::Lines[Index];
    if(bOpen){
        if(Press(EKeys::Tab)){bOpen=false;Aim();return;}
        if(bHide)return;
        int Key=Press(EKeys::One)?1:Press(EKeys::Two)?2:Press(EKeys::Three)?3:
            Press(EKeys::Four)?4:Press(EKeys::Five)?5:0;
        if(Line.Count==1&&Press(EKeys::E))Key=1;
        const int To=GannetService::Pick(Index,Key);
        if(To!=Index){
            History.AppendChar(TCHAR(48+Key));Index=To;
            const auto& Next=GannetService::Lines[To];
            bOpen=Next.Count==0 || (Line.X==Next.X&&Line.Y==Next.Y);
            WriteCase();Aim();
        }
        return;
    }
    if(Press(EKeys::E)&&(Line.Count==0||GannetService::Close(Index,Feet.X,Feet.Y))){
        bOpen=true;bHide=false;Aim();return;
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
        if(GannetService::Walkable(Feet.X+Step.X,Feet.Y))Feet.X+=Step.X;
        if(GannetService::Walkable(Feet.X,Feet.Y+Step.Y))Feet.Y+=Step.Y;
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
    Put(50,38,TEXT("THE EBB LINE     /     GANNET"),Gold);
    Put(50,66,TEXT("The Thirteenth Place"),Ink,1.33f);
    if(!V->bReady){
        Panel(32,137,760,102);
        Put(48,154,TEXT("Stage missing. Run import_gannet67.py in Unreal Editor."),Gold);
        Put(48,190,TEXT("Wait for the READY message and start Play again."),Ink);
        return;
    }
    const auto& L=GannetService::Lines[V->Index];
    if(V->bConfirm){
        Panel(W/2-310,H/2-60,620,120);
        Put(W/2-283,H/2-34,TEXT("Replace your case and begin again?"),Gold,1.2f);
        Put(W/2-283,H/2+8,TEXT("Y    Start over           N    Keep my case"),Ink);
    }else if(V->bOpen){
        const float X=W-665,Y=H-532;
        Panel(X,Y,633,504);
        Put(X+24,Y+18,L.Speaker,Gold,1.18f);
        float Cursor=Flow(X+24,Y+60,579,L.Words,Ink)+15;
        for(int32 I=0;I<L.Count;I++){
            Cursor=Flow(X+24,Cursor,588,FString::Printf(TEXT("%d    %s"),I+1,L.Replies[I].Label),Ice)+8;
        }
        Put(X+24,Y+465,L.Count?TEXT("TAB   Step away"):TEXT("TAB   Explore     /     R   New case"),Gold);
    }else{
        const double X=L.X-V->Feet.X,Y=L.Y-V->Feet.Y;
        const float Distance=float(FMath::Sqrt(X*X+Y*Y)*.01);
        const double Turn=FMath::UnwindDegrees(FMath::RadiansToDegrees(FMath::Atan2(Y,X))-double(V->Heading));
        const TCHAR* Dir=FMath::Abs(Turn)<16?TEXT("Ahead"):Turn>0?TEXT("Right"):TEXT("Left");
        Panel(32,H-134,711,104);
        Put(52,H-120,L.Mark,Ink,1.12f);
        const FString Prompt=!L.Count?TEXT("E   Read your notes"):
            GannetService::Close(V->Index,V->Feet.X,V->Feet.Y)?TEXT("E   Interact"):
            FString::Printf(TEXT("%s   /   %.1f m"),Dir,Distance);
        Put(52,H-92,Prompt,Gold);
        Put(52,H-64,TEXT("WASD   Walk    Z   Light    H   HUD    B   Test (90s)    R   Restart"),Ice,.89f);
    }
    if(V->Hold>0)Put(51,117,V->Message,Ice);
}
