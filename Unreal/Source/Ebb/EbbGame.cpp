#include "EbbGame.h"
#include "EbbCases.inl"
#include "EbbApproach.inl"
#include "Camera/CameraComponent.h"
#include "Components/AudioComponent.h"
#include "Components/DirectionalLightComponent.h"
#include "Components/ExponentialHeightFogComponent.h"
#include "Components/InstancedStaticMeshComponent.h"
#include "Components/PointLightComponent.h"
#include "Components/StaticMeshComponent.h"
#include "Engine/Canvas.h"
#include "Engine/Engine.h"
#include "Engine/StaticMesh.h"
#include "Engine/World.h"
#include "GameFramework/PlayerController.h"
#include "GameFramework/PlayerStart.h"
#include "InputCoreTypes.h"
#include "Materials/MaterialInterface.h"
#include "Sound/SoundWave.h"

namespace Crossing
{
    constexpr double Eye = 164.0;
    constexpr int32 Range = 3;
    constexpr int32 Count = UE_ARRAY_COUNT(Stops);
    enum ESurface { Basalt, Glass, Road, Sand, Ice, Ruby, Window, Harbor, PaintCount };
    const TCHAR* const Palette[] = {TEXT("Basalt"),TEXT("Glass"),TEXT("Road"),TEXT("Sand"),TEXT("Ice"),TEXT("Ruby"),TEXT("Window"),TEXT("Harbor")};
    static_assert(Count==6 && UE_ARRAY_COUNT(Palette)==PaintCount);

    template<class T>
    T* LoadItem(const FString& Name)
    {
        return LoadObject<T>(nullptr,*FString::Printf(TEXT("/Game/Ebb/%s.%s"),*Name,*Name));
    }

    FVector Dock(int32 Index)
    {
        const FStop& S=Stops[Index];
        return FVector(Block*S.GX,Block*S.GY,Deck+680);
    }

    FIntPoint Grid(const FVector& V)
    {
        return FIntPoint(FMath::RoundToInt(V.X/Block),FMath::RoundToInt(V.Y/Block));
    }

    FVector Entrance(int32 I)
    {
        return FVector(Stops[I].SpawnX*100,Stops[I].SpawnY*100,Eye);
    }

    FVector Display(int32 I)
    {
        return FVector(Stops[I].PropX*100,Stops[I].PropY*100,125);
    }

    // All imported assets have baked, local metre origins. UE lengths are in centimetres.
    AActor* Host(UWorld* World,FVector Location)
    {
        AActor* A=World->SpawnActor<AActor>();
        auto* Root=NewObject<USceneComponent>(A);
        A->SetRootComponent(Root);
        Root->SetMobility(EComponentMobility::Movable);
        Root->RegisterComponent();
        A->SetActorLocation(Location);
        return A;
    }

    template<class T>
    T* Part(AActor* Actor,FVector Relative=FVector::ZeroVector)
    {
        T* C=NewObject<T>(Actor);
        C->SetMobility(EComponentMobility::Movable);
        C->SetupAttachment(Actor->GetRootComponent());
        C->SetRelativeLocation(Relative);
        return C;
    }

    template<class T>
    T* Shape(AActor* A,UStaticMesh* Mesh,UMaterialInterface* PaintOverride=nullptr)
    {
        T* C=Part<T>(A);
        C->SetStaticMesh(Mesh);
        C->SetCollisionEnabled(ECollisionEnabled::NoCollision);
        C->SetCanEverAffectNavigation(false);
        if(PaintOverride) C->SetMaterial(0,PaintOverride);
        C->RegisterComponent();
        return C;
    }

    FVector Forward(double Angle)
    {
        return FRotator(0.0,Angle,0.0).Vector();
    }

    FTransform BoxXform(const FVector& Center,const FVector& Size)
    {
        return FTransform(FQuat::Identity,Center,Size*.01);
    }
}
using namespace Crossing;

AEbbMode::AEbbMode()
{
    DefaultPawnClass=AEbbPilot::StaticClass();
    HUDClass=AEbbHUD::StaticClass();
}

AActor* AEbbMode::ChoosePlayerStart_Implementation(AController* Player)
{
    if(AActor* Existing=Super::ChoosePlayerStart_Implementation(Player)) return Existing;
    return GetWorld()->SpawnActor<APlayerStart>();
}

AEbbPilot::AEbbPilot()
{
    PrimaryActorTick.bCanEverTick=true;
    RootComponent=CreateDefaultSubobject<USceneComponent>(TEXT("Origin"));
    Petrel=CreateDefaultSubobject<UStaticMeshComponent>(TEXT("Petrel"));
    Petrel->SetupAttachment(RootComponent);
    Petrel->SetCollisionEnabled(ECollisionEnabled::NoCollision);
    Lens=CreateDefaultSubobject<UCameraComponent>(TEXT("Lens"));
    Lens->SetupAttachment(RootComponent);
    Lens->SetFieldOfView(81.f);
    Lens->PostProcessSettings.bOverride_BloomIntensity=true;
    Lens->PostProcessSettings.BloomIntensity=.42f;
    Lens->PostProcessSettings.bOverride_VignetteIntensity=true;
    Lens->PostProcessSettings.VignetteIntensity=.38f;
    Lens->PostProcessSettings.bOverride_AutoExposureMinBrightness=true;
    Lens->PostProcessSettings.bOverride_AutoExposureMaxBrightness=true;
    Lens->PostProcessSettings.AutoExposureMinBrightness=-1.f;
    Lens->PostProcessSettings.AutoExposureMaxBrightness=3.6f;
    Radio=CreateDefaultSubobject<UAudioComponent>(TEXT("Witness"));
    Radio->SetupAttachment(RootComponent);
    Radio->bAutoActivate=false;
    Radio->bAllowSpatialization=false;
}

void AEbbPilot::BeginPlay()
{
    Super::BeginPlay();
    Cube=LoadObject<UStaticMesh>(nullptr,TEXT("/Engine/BasicShapes/Cube.Cube"));
    Sphere=LoadObject<UStaticMesh>(nullptr,TEXT("/Engine/BasicShapes/Sphere.Sphere"));
    Petrel->SetStaticMesh(LoadItem<UStaticMesh>(TEXT("SM_Petrel")));
    for(const TCHAR* Name:Palette)
        Paint.Add(LoadItem<UMaterialInterface>(FString(TEXT("M_City"))+Name));
    bool bMissingPaint=false;
    for(const auto& Item:Paint) if(!Item) bMissingPaint=true;
    if(!Cube || !Sphere || !Petrel->GetStaticMesh() || bMissingPaint)
    {
        Failure=TEXT("Missing content. Stop Play and run Tools/import_ebb.py in Unreal Editor, then retry.");
        return;
    }
    if(APlayerController* PC=Cast<APlayerController>(GetController()))
    {
        PC->SetInputMode(FInputModeGameOnly());
        PC->bShowMouseCursor=false;
    }
    At=Dock(0)+FVector(-86000,0,3600);
    BuildWeather();
    StreamCity();
    SetCourse(0);
    Speed=3400;
    RefreshView();
}

void AEbbPilot::EndPlay(const EEndPlayReason::Type Reason)
{
    for(auto& Pair:Sectors) if(IsValid(Pair.Value)) Pair.Value->Destroy();
    if(IsValid(Stage)) Stage->Destroy();
    if(IsValid(Atmosphere)) Atmosphere->Destroy();
    if(IsValid(Traffic)) Traffic->Destroy();
    Super::EndPlay(Reason);
}

void AEbbPilot::BuildWeather()
{
    Atmosphere=Host(GetWorld(),FVector::ZeroVector);
    auto* Vault=Shape<UStaticMeshComponent>(Atmosphere,Sphere,Paint[Harbor]);
    Vault->SetWorldScale3D(FVector(6900));
    Vault->SetCastShadow(false);
    auto* Sun=Part<UDirectionalLightComponent>(Atmosphere);
    Sun->SetRelativeRotation(FRotator(-19,27,0));
    Sun->SetLightColor(FLinearColor(.58f,.76f,1.f));
    Sun->SetIntensity(3.4f);
    Sun->RegisterComponent();
    Haze=Part<UExponentialHeightFogComponent>(Atmosphere);
    Haze->SetFogDensity(.029f);
    Haze->SetFogHeightFalloff(.066f);
    Haze->SetFogInscatteringColor(FLinearColor(.084f,.16f,.212f));
    Haze->SetStartDistance(1150.f);
    Haze->RegisterComponent();
    Traffic=Host(GetWorld(),FVector::ZeroVector);
    for(const int32 K:{int32(Glass),int32(Ice),int32(Ruby)})
    {
        auto* Strip=Shape<UInstancedStaticMeshComponent>(Traffic,Cube,Paint[K]);
        Strip->SetCastShadow(false);
        for(int32 I=0;I<72;++I) Strip->AddInstance(FTransform::Identity);
        Ribbons.Add(Strip);
    }
    MoveTraffic();
}

void AEbbPilot::MoveTraffic()
{
    // Independent elevated transit lanes. Their lights are decorative and have no hit shapes.
    for(int32 I=0;I<72;++I)
    {
        const bool bAcross=I%2==0;
        const double Sign=(I%4)<2 ? 1.0 : -1.0;
        const double Along=bAcross ? At.X : At.Y;
        const double Across=bAcross ? At.Y : At.X;
        const double SpeedLane=2850.0+(I%7)*390.0;
        const double U=Time*SpeedLane*Sign+I*5339.0;
        const double Track=U+double(FMath::RoundToInt((Along-U)/168000.0))*168000.0;
        const double Offset=(double(FMath::RoundToInt(Across/Block))+(I/4)%5-2)*Block+Sign*980;
        const double Height=13600.0+(I%4)*2200.0+(I%3)*175;
        const FVector P=bAcross ? FVector(Track,Offset,Height) : FVector(Offset,Track,Height);
        const FVector Axis=bAcross ? FVector(Sign,0,0) : FVector(0,Sign,0);
        const FQuat Q=Axis.Rotation().Quaternion();
        for(int32 J=0;J<3;++J)
        {
            const FVector Pos=J==0 ? P : P+Axis*(J==1 ? 334.0 : -334.0);
            Ribbons[J]->UpdateInstanceTransform(I,FTransform(Q,Pos,J==0 ? FVector(6.6,2.7,1.6) : FVector(.21,2.3,.31)),false,I==71,true);
        }
    }
}

AActor* AEbbPilot::CreateSector(FIntPoint Cell)
{
    const FVector Base(Cell.X*Block,Cell.Y*Block,0.0);
    AActor* City=Host(GetWorld(),Base);
    TArray<FBox>& Solids=Towers.Add(Cell);
    FRandomStream R(int32(GetTypeHash(Cell)^0x5d7b103bu));
    TArray<FTransform> Batches[PaintCount];
    auto Box=[&](int32 Style,double X,double Y,double Z,double W,double D,double H)
    {
        Batches[Style].Add(BoxXform(FVector(X,Y,Z),FVector(W,D,H)));
    };
    Box(Road,0,0,-65,Block,Block,120);
    for(int32 I=0;I<4;++I) for(int32 J=0;J<4;++J)
    {
        const double X=(I-1.5)*10200.0+R.RandRange(-450,450);
        const double Y=(J-1.5)*10200.0+R.RandRange(-450,450);
        const double W=R.RandRange(3960,6760),D=R.RandRange(3880,6440);
        const double H=R.RandRange(2850,27400);
        const int32 Skin=R.RandRange(0,1);
        const int32 Dye=R.FRand()<.36f ? Sand : Ice;
        const int32 Side=R.RandRange(0,1)==1 ? 1 : -1;
        Box(Skin,X,Y,H*.5,W,D,H);
        Box(Basalt,X,Y,H+270,W*.73,D*.73,540);
        Box(Dye,X,Y,H-175,W+28,D+28,33);
        Box(Ruby,X+W*.28,Y+D*.28,H+618,72,72,170);
        if(R.FRand()<.47f)
            Box(Dye,X+Side*W*.32,Y+Side*(D*.5+14),H*.64,W*.047,36,H*.54);
        for(int32 K=0;K<10;++K)
        {
            const double L=H*R.FRandRange(.12f,.94f);
            const int32 Tint=K==0 ? Dye : Window;
            const double T=R.FRandRange(-.32f,.32f);
            Box(Tint,X+W*T,Y+Side*(D*.5+8),L,W*.23,20,93);
            Box(Tint,X-Side*(W*.5+8),Y+D*T,L,20,D*.29,76);
        }
        Solids.Emplace(Base+FVector(X-W*.5-360,Y-D*.5-360,0),Base+FVector(X+W*.5+360,Y+D*.5+360,H+890));
    }
    for(int32 I=0;I<Count;++I)
    {
        if(Grid(Dock(I))!=Cell) continue;
        Box(Basalt,0,0,Deck*.5-40,3570,3570,Deck-80);
        Box(Road,0,0,Deck-44,3940,3940,88);
        for(int32 J=-1;J<=1;J+=2)
        {
            Box(Sand,J*1830,0,Deck+7,55,3700,14);
            Box(Ice,0,J*1830,Deck+7,3700,55,14);
            Box(Window,J*470,0,Deck+9,75,1560,16);
        }
        Box(Window,0,0,Deck+9,910,75,16);
        Solids.Emplace(Base+FVector(-2200,-2200,0),Base+FVector(2200,2200,Deck+170));
    }
    for(int32 I=0;I<PaintCount;++I)
    {
        if(Batches[I].IsEmpty()) continue;
        auto* Cluster=Shape<UInstancedStaticMeshComponent>(City,Cube,Paint[I]);
        Cluster->SetCastShadow(I<=Road);
        Cluster->AddInstances(Batches[I],false,false,false);
    }
    return City;
}

void AEbbPilot::StreamCity()
{
    const FIntPoint Here=Grid(At);
    if(Anchor==Here) return;
    Anchor=Here;
    Atmosphere->SetActorLocation(FVector(Here.X*Block,Here.Y*Block,0));
    for(auto It=Sectors.CreateIterator();It;++It)
    {
        const FIntPoint Delta=It.Key()-Here;
        if(FMath::Abs(Delta.X)>Range || FMath::Abs(Delta.Y)>Range)
        {
            Towers.Remove(It.Key());
            It.Value()->Destroy();
            It.RemoveCurrent();
        }
    }
    for(int32 I=-Range;I<=Range;++I) for(int32 J=-Range;J<=Range;++J)
    {
        const FIntPoint Cell=Here+FIntPoint(I,J);
        if(!Sectors.Contains(Cell)) Sectors.Add(Cell,CreateSector(Cell));
    }
}

bool AEbbPilot::Obstructed(const FVector& Test) const
{
    if(const auto* Boxes=Towers.Find(Grid(Test)))
        for(const FBox& B:*Boxes) if(B.IsInside(Test)) return true;
    return false;
}

bool AEbbPilot::Held(FKey Key) const
{
    const auto* PC=Cast<APlayerController>(GetController());
    return PC && PC->IsInputKeyDown(Key);
}

bool AEbbPilot::Pressed(FKey Key) const
{
    const auto* PC=Cast<APlayerController>(GetController());
    return PC && PC->WasInputKeyJustPressed(Key);
}

void AEbbPilot::Speak(int32 Index,int32 Clip,const TCHAR* Text)
{
    Radio->Stop();
    Caption=Text;
    CaptionUntil=Time+12.0;
    if(USoundWave* Line=LoadItem<USoundWave>(FString::Printf(TEXT("W_Ebb_%d_%d"),Index+1,Clip)))
    {
        CaptionUntil=Time+FMath::Max(5.0,double(Line->GetDuration())+1.2);
        Radio->SetSound(Line);
        Radio->Play();
    }
}

void AEbbPilot::SetCourse(int32 Index)
{
    Goal=Index;
    Speak(Goal,0,Stops[Goal].Lead);
}

bool AEbbPilot::AtDock() const
{
    const FVector Delta=At-Dock(Goal);
    return Delta.Size2D()<1740 && FMath::Abs(Delta.Z)<500 && FMath::Abs(Speed)<1450;
}

bool AEbbPilot::AtExit() const
{
    return Room!=INDEX_NONE && FVector::Dist2D(At,Entrance(Room))<165;
}

bool AEbbPilot::AtClue() const
{
    return Room!=INDEX_NONE && FVector::Dist2D(At,Display(Room))<180;
}

void AEbbPilot::ChangeStage(bool bEntering)
{
    if(bEntering)
    {
        UStaticMesh* Interior=LoadItem<UStaticMesh>(FString::Printf(TEXT("SM_Stop%02d"),Goal+1));
        if(!Interior)
        {
            Failure=TEXT("The stop mesh is missing. Stop Play and run Tools/import_ebb.py.");
            return;
        }
        SavedFlight=Dock(Goal);
        SavedHeading=Heading;
        Room=Goal;
        bGuided=false;
        bWrong=false;
        bSolved=false;
        bExamining=false;
        At=Entrance(Room);
        Heading=-90;
        Pitch=-4;
        Speed=Lift=Roll=Step=0;
        const FStop& S=Stops[Room];
        Stage=Host(GetWorld(),FVector::ZeroVector);
        Shape<UStaticMeshComponent>(Stage,Interior);
        for(int32 K=0;K<S.LampCount;++K)
        {
            const FLamp& L=S.Lamps[K];
            auto* Bulb=Part<UPointLightComponent>(Stage,FVector(L.X,L.Y,L.Z)*100);
            Bulb->SetIntensity(float(L.Power*42.0));
            Bulb->SetLightColor(FLinearColor(float(L.R),float(L.G),float(L.B)));
            Bulb->SetAttenuationRadius(float(L.Radius*100.0));
            Bulb->SetCastShadows(K<3);
            Bulb->RegisterComponent();
        }
        Speak(Room,1,S.Line);
    }
    else
    {
        const int32 Previous=Room;
        Room=INDEX_NONE;
        At=SavedFlight;
        Heading=SavedHeading;
        Pitch=Step=0;
        Stage->Destroy();
        Stage=nullptr;
        if(Verdict[Previous]!=INDEX_NONE)
        {
            for(int32 I=1;I<Count;++I)
            {
                const int32 Next=(Previous+I)%Count;
                if(Verdict[Next]==INDEX_NONE) { SetCourse(Next); break; }
            }
        }
    }
    for(auto& Pair:Sectors) Pair.Value->SetActorHiddenInGame(bEntering);
    Traffic->SetActorHiddenInGame(bEntering);
    Atmosphere->SetActorHiddenInGame(bEntering);
    Haze->SetVisibility(!bEntering);
}

void AEbbPilot::Fly(double Dt)
{
    if(Pressed(EKeys::Tab)) SetCourse((Goal+1)%Count);
    if(Pressed(EKeys::C)) bNose=!bNose;
    if(Pressed(EKeys::X)) bGuided=!bGuided;
    if(Pressed(EKeys::V)) Speak(Goal,0,Stops[Goal].Lead);
    if(Pressed(EKeys::E) && AtDock()) { ChangeStage(true); return; }
    const double Throttle=double(Held(EKeys::W))-double(Held(EKeys::S));
    const double Yaw=double(Held(EKeys::D))-double(Held(EKeys::A));
    const double Vertical=double(Held(EKeys::R))-double(Held(EKeys::F));
    const bool Brake=Held(EKeys::SpaceBar);
    if(Brake || Throttle || Yaw || Vertical) bGuided=false;
    if(bGuided)
    {
        // Rise straight out of a canyon before crossing a roof. Descend only over a marked pad.
        const FVector Target=Dock(Goal);
        const FVector Delta=Target-At;
        const double Dist=Delta.Size2D();
        if(Dist>32.0)
            Heading=FMath::FixedTurn(Heading,Delta.Rotation().Yaw,88.0*Dt);
        const double Error=FMath::Abs(FRotator::NormalizeAxis(Heading-Delta.Rotation().Yaw));
        const FGuideStep G=Guide(At.Z,Dist,Error,Speed,Dt);
        Lift=(G.Altitude-At.Z)/Dt;
        At+=Delta.GetSafeNormal2D()*G.Travel;
        At.Z=G.Altitude;
        Speed=G.Speed;
        if(G.Arrived) { At=Target; bGuided=false; Lift=0; }
        Roll=FMath::FInterpTo(Roll,0.0,Dt,3.0);
    }
    else
    {
        const double Limit=Held(EKeys::LeftShift) ? 14800.0 : 7900.0;
        Speed=FMath::Clamp(Speed+Throttle*5280.0*Dt,-2550.0,Limit);
        Speed*=FMath::Exp(-(Brake ? 6.8 : .16)*Dt);
        Lift=FMath::FInterpTo(Lift,Vertical*4280.0,Dt,Brake ? 11.0 : 3.8);
        Heading=FRotator::NormalizeAxis(Heading+Yaw*68.0*Dt);
        Roll=FMath::FInterpTo(Roll,-Yaw*21.0,Dt,3.1);
        const FVector Motion=Forward(Heading)*Speed*Dt+FVector(0,0,Lift*Dt);
        // Sweep in 90 cm increments. Stops high speed tunnelling through tower corners.
        const int32 Pieces=FMath::Max(1,FMath::CeilToInt(Motion.Size()/90.0));
        for(int32 I=0;I<Pieces;++I)
        {
            FVector Next=At+Motion/double(Pieces);
            Next.Z=FMath::Clamp(Next.Z,380.0,53500.0);
            if(Obstructed(Next))
            {
                Impact=FMath::Min(1.0,(FMath::Abs(Speed)+FMath::Abs(Lift))/8700.0);
                Speed*=-.19;
                Lift*=-.12;
                break;
            }
            At=Next;
        }
    }
    StreamCity();
    MoveTraffic();
}

void AEbbPilot::Walk(double Dt)
{
    const FStop& S=Stops[Room];
    if(Pressed(EKeys::V)) Speak(Room,1,S.Line);
    if(Pressed(EKeys::Q)) Speak(Room,2,S.Answers[0]);
    if(Pressed(EKeys::T)) Speak(Room,3,S.Answers[1]);
    if(bExamining)
    {
        if(Pressed(EKeys::E)) { bExamining=false; return; }
        const int32 Pick=Pressed(EKeys::One) ? 0 : Pressed(EKeys::Two) ? 1 : Pressed(EKeys::Three) ? 2 : INDEX_NONE;
        if(Pick==INDEX_NONE || Verdict[Room]!=INDEX_NONE) return;
        if(!bSolved)
        {
            bWrong=Pick!=S.Answer;
            bSolved=!bWrong;
            if(bSolved) Speak(Room,4,S.Result);
        }
        else if(Pick<2)
        {
            Verdict[Room]=Pick;
            bExamining=false;
            Speak(Room,5+Pick,S.Effects[Pick]);
        }
        return;
    }
    if(Pressed(EKeys::E))
    {
        if(AtExit()) { ChangeStage(false); return; }
        if(AtClue()) { bExamining=true; return; }
    }
    float DX=0.f,DY=0.f;
    if(APlayerController* PC=Cast<APlayerController>(GetController())) PC->GetInputMouseDelta(DX,DY);
    Heading=FRotator::NormalizeAxis(Heading+DX*.13+(double(Held(EKeys::Right))-double(Held(EKeys::Left)))*Dt*108.0);
    Pitch=FMath::Clamp(Pitch+DY*.13+(double(Held(EKeys::Up))-double(Held(EKeys::Down)))*Dt*69.0,-68.0,72.0);
    const double Front=double(Held(EKeys::W))-double(Held(EKeys::S));
    const double Strafe=double(Held(EKeys::D))-double(Held(EKeys::A));
    const FVector Dir=(Forward(Heading)*Front+Forward(Heading+90)*Strafe).GetSafeNormal();
    const FVector Motion=Dir*Dt*(Held(EKeys::LeftShift) ? 475.0 : 255.0);
    auto Clear=[&S](double X,double Y)
    {
        if(FMath::Abs(X)>=959.0 || FMath::Abs(Y)>=758.0) return false;
        for(int32 I=0;I<S.BlockCount;++I)
        {
            const FBarrier& B=S.Blocks[I];
            if(FMath::Abs(X-B.X*100)<B.W*100 && FMath::Abs(Y-B.Y*100)<B.H*100) return false;
        }
        return true;
    };
    if(Clear(At.X+Motion.X,At.Y)) At.X+=Motion.X;
    if(Clear(At.X,At.Y+Motion.Y)) At.Y+=Motion.Y;
    Step+=Motion.Size()*.041;
}

void AEbbPilot::RefreshView()
{
    SetActorLocation(At);
    Petrel->SetVisibility(Room==INDEX_NONE && !bNose);
    if(Room!=INDEX_NONE)
    {
        Lens->SetWorldLocationAndRotation(At+FVector(0,0,FMath::Sin(Step)*1.6),FRotator(Pitch,Heading,0));
        Lens->SetFieldOfView(84.f);
        return;
    }
    const FRotator Airframe(FMath::Clamp(Lift*.002,-9.0,9.0),Heading,Roll);
    Petrel->SetWorldRotation(Airframe.Quaternion()*FRotator(0,90,0).Quaternion());
    const FVector Aim=Forward(Heading);
    FVector View=At+FVector(0,0,73);
    if(!bNose)
    {
        const FVector Desired=At-Aim*1250+FVector(0,0,389);
        for(int32 I=1;I<=16;++I)
        {
            const FVector Probe=FMath::Lerp(At,Desired,double(I)/16.0);
            if(Obstructed(Probe)) break;
            View=Probe;
        }
        if(FVector::Dist2D(View,At)<540.0) Petrel->SetVisibility(false);
    }
    const double Jitter=FMath::Sin(Time*91.0)*Impact;
    const double Tilt=(bGuided && Lift < -600) ? -28.0 : (bNose ? -4.0 : -9.0);
    Lens->SetWorldLocationAndRotation(View+FVector(0,0,Jitter*16),FRotator(Tilt+Jitter,Heading,Roll*.17));
    Lens->SetFieldOfView(float(79.0+FMath::Abs(Speed)*.00067));
}

void AEbbPilot::Tick(float DeltaSeconds)
{
    Super::Tick(DeltaSeconds);
    if(!Failure.IsEmpty() || DeltaSeconds<=0.f || !IsLocallyControlled()) return;
    const double Dt=FMath::Min(double(DeltaSeconds),.055);
    Time+=Dt;
    Impact=FMath::Max(0.0,Impact-Dt*2.5);
    if(Room==INDEX_NONE) Fly(Dt); else Walk(Dt);
    RefreshView();
}

void AEbbHUD::DrawHUD()
{
    Super::DrawHUD();
    APlayerController* PC=GetOwningPlayerController();
    const AEbbPilot* P=PC ? Cast<AEbbPilot>(PC->GetPawn()) : nullptr;
    if(!Canvas || !P) return;

    const FLinearColor Ink(.86f,.91f,.91f),Amber(1.f,.58f,.24f),Mint(.41f,.91f,.93f),Red(1.f,.28f,.17f);
    const FLinearColor Shade(.002f,.009f,.015f,.84f);
    const float U=FMath::Min(float(Canvas->SizeX)/1280.f,float(Canvas->SizeY)/720.f);
    if(U<=0.f) return;
    const float W=Canvas->SizeX/U,H=Canvas->SizeY/U;
    UFont* Face=GEngine->GetMediumFont();
    auto Panel=[&](float X,float Y,float A,float B,FLinearColor Color)
    {
        DrawRect(Color,X*U,Y*U,A*U,B*U);
    };
    auto Line=[&](float X,float Y,const FString& Text,FLinearColor Color,float Scale=1.0f)
    {
        DrawText(Text,Color,X*U,Y*U,Face,U*Scale,false);
    };
    auto Paragraph=[&](float X,float Y,float Limit,const FString& Text,FLinearColor Color)
    {
        TArray<FString> Words;
        Text.ParseIntoArrayWS(Words);
        FString Row;
        for(const FString& Word:Words)
        {
            const FString Next=Row.IsEmpty() ? Word : Row+TEXT(" ")+Word;
            float Width=0,Height=0;
            GetTextSize(Next,Width,Height,Face,1.f);
            if(Width>Limit && !Row.IsEmpty())
            {
                Line(X,Y,Row,Color);
                Y+=22;
                Row=Word;
            }
            else Row=Next;
        }
        if(!Row.IsEmpty()) Line(X,Y,Row,Color);
        return Y+22;
    };
    if(!P->Failure.IsEmpty())
    {
        Panel(24,24,W-48,100,Shade);
        Paragraph(50,48,W-100,P->Failure,Red);
        return;
    }

    const bool Air=P->Room==INDEX_NONE;
    const int32 Site=Air ? P->Goal : P->Room;
    const FStop& S=Stops[Site];
    const bool Recorded=P->Verdict[Site]!=INDEX_NONE;
    int32 Total=0;
    for(int32 Outcome:P->Verdict) if(Outcome!=INDEX_NONE) ++Total;

    Panel(24,24,446,98,Shade);
    Panel(24,24,3,98,Amber);
    Line(42,37,FString::Printf(TEXT("THE EBB LINE     /     CROSSING %02d     /     %d OF %d FILED"),Site+1,Total,Count),Amber,.91f);
    Line(42,62,S.Name,Ink,1.36f);
    Line(42,95,S.Title,Mint);

    if(P->bExamining)
    {
        const float Left=(W-938)*.5f;
        Panel(Left,135,938,439,FLinearColor(.004f,.014f,.019f,.97f));
        Panel(Left,135,938,3,Mint);
        const float X=Left+30;
        Line(X,160,S.Object,Mint,1.28f);
        float Y=Paragraph(X,201,874,S.Detail,Ink)+12;
        if(Recorded)
        {
            Line(X,Y,TEXT("FILED    /    ")+FString(S.Choices[P->Verdict[Site]]),Amber);
            Paragraph(X,Y+34,874,S.Effects[P->Verdict[Site]],Ink);
        }
        else if(P->bSolved)
        {
            Line(X,Y,TEXT("CORROBORATED    /    Choose how to file the evidence"),Amber);
            Line(X,Y+37,TEXT("[1]   ")+FString(S.Choices[0]),Ink);
            Line(X,Y+66,TEXT("[2]   ")+FString(S.Choices[1]),Ink);
        }
        else
        {
            Y=Paragraph(X,Y,874,S.Puzzle,Amber)+9;
            for(int32 I=0;I<3;++I)
            {
                Line(X,Y,FString::Printf(TEXT("[%d]   %s"),I+1,S.Options[I]),Ink);
                Y+=28;
            }
            if(P->bWrong) Line(X,Y+6,TEXT("That conflicts with the record. Check the evidence again."),Red);
        }
        Line(X,538,TEXT("[E]   Close file"),Mint);
    }
    else
    {
        const FVector Target=Air ? Dock(Site) : Recorded ? Entrance(Site) : Display(Site);
        const FVector Offset=Target-P->At;
        const double Bearing=FRotator::NormalizeAxis(Offset.Rotation().Yaw-P->Heading);
        const FString Guide=Air ? TEXT("ROOFTOP") : Recorded ? TEXT("PETREL") : S.Object;
        Panel(W-352,24,328,98,Shade);
        Line(W-334,37,Guide,Amber,1.05f);
        Line(W-334,64,FString::Printf(TEXT("%.1f m     /     %s %.0f deg"),Offset.Size2D()*.01,
            Bearing<0 ? TEXT("LEFT") : TEXT("RIGHT"),FMath::Abs(Bearing)),Ink);
        if(Air)
        {
            Line(W-334,93,FString::Printf(TEXT("%3.0f km/h    ALT %.0f m    %s"),P->Speed*.036,P->At.Z*.01,
                P->bGuided ? TEXT("GUIDED") : TEXT("MANUAL")),Mint,.9f);
        }
        else
        {
            Line(W-334,93,TEXT("WASD  Walk     /     Mouse  Look"),Mint,.9f);
        }

        FVector2D Screen;
        if(PC->ProjectWorldLocationToScreen(Target,Screen,true))
        {
            const float X=Screen.X/U,Y=Screen.Y/U;
            if(X>40 && X<W-40 && Y>130 && Y<H-158)
            {
                Panel(X-12,Y-12,24,2,Amber); Panel(X-12,Y+10,24,2,Amber);
                Panel(X-12,Y-11,2,22,Amber); Panel(X+10,Y-11,2,22,Amber);
            }
        }

        FString Prompt;
        if(Air)
        {
            if(P->AtDock()) Prompt=TEXT("[E]   Touch down and leave the Petrel");
            else if(P->Impact>.05) Prompt=TEXT("IMPACT    /    Rise above the obstruction");
            else if(P->bGuided) Prompt=TEXT("Route assist engaged    /    [X]  Take control");
            else if(Offset.Size2D()<2200) Prompt=TEXT("Brake and descend to 103 m over the landing pad");
            else Prompt=TEXT("[X]   Fly the approach    /    [TAB]   Change destination");
        }
        else if(P->AtExit()) Prompt=TEXT("[E]   Board Petrel     /     Walk away from the landing point to explore");
        else if(P->AtClue()) Prompt=TEXT("[E]   Examine the ")+FString(S.Object);
        else Prompt=Recorded ? TEXT("Walk back to the Petrel") : TEXT("Approach the marked exhibit");
        Panel(24,H-97,W-48,73,Shade);
        Line(42,H-84,Prompt,Amber,1.03f);
        if(Air)
            Line(42,H-51,TEXT("W/S  Thrust     A/D  Turn     R/F  Lift     Shift  Boost     Space  Brake     C  View     V  Radio     X  Route     Tab  Destination"),Ink,.95f);
        else
            Line(42,H-51,FString::Printf(TEXT("V  Replay     Q  %s     T  %s"),S.Ask[0],S.Ask[1]),Ink,.95f);
    }
    if(P->Time<P->CaptionUntil)
    {
        const float Left=(W-1060)*.5f;
        Panel(Left,H-140-(P->bExamining ? -5 : 48),1060,80,Shade);
        Paragraph(Left+17,H-128-(P->bExamining ? -5 : 48),1020,P->Caption,Ink);
    }
}
