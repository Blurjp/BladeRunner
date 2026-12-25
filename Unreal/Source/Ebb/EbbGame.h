#pragma once

#include "CoreMinimal.h"
#include "GameFramework/GameModeBase.h"
#include "GameFramework/HUD.h"
#include "GameFramework/Pawn.h"
#include "InputCoreTypes.h"
#include "EbbGame.generated.h"

class UStaticMesh;
class UStaticMeshComponent;
class UCameraComponent;
class UAudioComponent;
class UMaterialInterface;
class UInstancedStaticMeshComponent;
class UExponentialHeightFogComponent;

UCLASS()
class EBB_API AEbbMode : public AGameModeBase
{
    GENERATED_BODY()
public:
    AEbbMode();
    virtual AActor* ChoosePlayerStart_Implementation(AController* Player) override;
};

UCLASS()
class EBB_API AEbbPilot : public APawn
{
    GENERATED_BODY()
public:
    AEbbPilot();
    virtual void BeginPlay() override;
    virtual void Tick(float DeltaSeconds) override;
    virtual void EndPlay(const EEndPlayReason::Type Reason) override;

private:
    friend class AEbbHUD;

    UPROPERTY() TObjectPtr<UCameraComponent> Lens;
    UPROPERTY() TObjectPtr<UStaticMeshComponent> Petrel;
    UPROPERTY() TObjectPtr<UAudioComponent> Radio;
    UPROPERTY() TObjectPtr<UStaticMesh> Cube;
    UPROPERTY() TObjectPtr<UStaticMesh> Sphere;
    UPROPERTY() TArray<TObjectPtr<UMaterialInterface>> Paint;
    UPROPERTY() TObjectPtr<AActor> Atmosphere;
    UPROPERTY() TObjectPtr<UExponentialHeightFogComponent> Haze;
    UPROPERTY() TObjectPtr<AActor> Stage;
    UPROPERTY() TObjectPtr<AActor> Traffic;
    UPROPERTY() TArray<TObjectPtr<UInstancedStaticMeshComponent>> Ribbons;
    UPROPERTY() TMap<FIntPoint,TObjectPtr<AActor>> Sectors;

    TMap<FIntPoint,TArray<FBox>> Towers;
    FIntPoint Anchor = FIntPoint(MAX_int32,MAX_int32);
    FVector At = FVector::ZeroVector;
    FVector SavedFlight = FVector::ZeroVector;
    double Heading = 0, SavedHeading = 0, Pitch = 0, Roll = 0, Speed = 0, Lift = 0;
    double Time = 0, Step = 0, Impact = 0, CaptionUntil = 0;
    FString Caption, Failure;
    int32 Goal = 0, Room = INDEX_NONE;
    int32 Verdict[6] = {-1,-1,-1,-1,-1,-1};
    bool bGuided = false, bNose = false, bExamining = false, bSolved = false, bWrong = false;

    bool Held(FKey Key) const;
    bool Pressed(FKey Key) const;
    void Speak(int32 Index,int32 Clip,const TCHAR* Text);
    void SetCourse(int32 Index);
    void Fly(double Dt);
    void Walk(double Dt);
    void ChangeStage(bool bEntering);
    void RefreshView();
    void StreamCity();
    void BuildWeather();
    void MoveTraffic();
    AActor* CreateSector(FIntPoint Cell);
    bool Obstructed(const FVector& Test) const;
    bool AtDock() const;
    bool AtClue() const;
    bool AtExit() const;
};

UCLASS()
class EBB_API AEbbHUD : public AHUD
{
    GENERATED_BODY()
public:
    virtual void DrawHUD() override;
};
