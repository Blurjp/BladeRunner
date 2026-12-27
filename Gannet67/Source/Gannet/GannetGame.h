#pragma once
#include "CoreMinimal.h"
#include "GameFramework/GameModeBase.h"
#include "GameFramework/HUD.h"
#include "GameFramework/Pawn.h"
#include "Drive69.h"
#include "GannetGame.generated.h"

struct FBeaconRuntime;
class UAudioComponent;
class USoundWave;
class UCameraComponent;
class UPointLightComponent;
class UStaticMesh;
class UStaticMeshComponent;
class UTextRenderComponent;

UCLASS()
class GANNET_API AGannetMode : public AGameModeBase
{
    GENERATED_BODY()
public:
    AGannetMode();
    virtual AActor* ChoosePlayerStart_Implementation(AController* Player) override;
};

UCLASS()
class GANNET_API AGannetVisitor : public APawn
{
    GENERATED_BODY()
public:
    AGannetVisitor();
    virtual void BeginPlay() override;
    virtual void Tick(float DeltaSeconds) override;
private:
    friend class AGannetOverlay;
    UPROPERTY() TObjectPtr<UCameraComponent> Eye;
    UPROPERTY() TObjectPtr<UAudioComponent> Tape;
    UPROPERTY() TObjectPtr<USoundWave> Coach;
    UPROPERTY() TObjectPtr<USoundWave> Pupil;
    void Speak(bool Replay=false);
    UPROPERTY() TObjectPtr<UStaticMeshComponent> Shop;
    UPROPERTY() TObjectPtr<UStaticMeshComponent> Baker;
    UPROPERTY() TObjectPtr<UStaticMeshComponent> Street;
    UPROPERTY() TObjectPtr<UStaticMeshComponent> Driver;
    UPROPERTY() TObjectPtr<UStaticMeshComponent> Car;
    UPROPERTY() TArray<TObjectPtr<UStaticMesh>> Fleet;
    UPROPERTY() TObjectPtr<UPointLightComponent> Fire;
    UPROPERTY() TObjectPtr<UPointLightComponent> Window;
    UPROPERTY() TObjectPtr<UStaticMeshComponent> Road;
    UPROPERTY() TObjectPtr<UStaticMeshComponent> Signals;
    UPROPERTY() TArray<TObjectPtr<UStaticMeshComponent>> Wheels;
    UPROPERTY() TObjectPtr<UPointLightComponent> Beam;
    UPROPERTY() TObjectPtr<UPointLightComponent> BrakeLight;
    UPROPERTY() TObjectPtr<UStaticMeshComponent> Repair;
    UPROPERTY() TObjectPtr<UStaticMeshComponent> Grace;
    UPROPERTY() TObjectPtr<UStaticMeshComponent> Anna;
    UPROPERTY() TArray<TObjectPtr<USoundWave>> Voices;
    bool bSteps=false;
    Drive69::State Hire;
    bool bDriving=false,bFront=false,bToDoor=false,bNight=false;
    void SelectCar();
    void PoseCar(bool Brake=false);
    void RestoreFooting();
    void Door();
    FVector Feet=FVector(0,-255,0);
    UPROPERTY() TArray<TObjectPtr<UStaticMeshComponent>> TowerParts;
    UPROPERTY() TArray<TObjectPtr<UPointLightComponent>> CabinLights;
    TSharedPtr<FBeaconRuntime> Tower;
    bool BuildTowers();
    void MoveTowers();
    UPROPERTY() TObjectPtr<UStaticMesh> PlateMesh;
    UPROPERTY() TObjectPtr<UStaticMesh> DishMesh;
    UPROPERTY() TArray<TObjectPtr<UTextRenderComponent>> RelayLabels;
    UPROPERTY() TArray<TObjectPtr<UPointLightComponent>> RelayLights;
    void BuildRelays();
    void RefreshRelays();
    void SignalRelays();
    void InspectSunday(int32 Room);
    void Monitor();
    bool bBeacon=false,bSunday=false;
    FString History;
    FString Message;
    int32 Index=0,Variant=0;
    bool bSkip=false;
    float Heading=90,Pitch=1,Elapsed=0,Bob=0,Hold=0;
    bool bOpen=false,bReady=false,bMorning=false,bHide=false,bConfirm=false,bProtect=false;
    void ResumeCase(bool LoadSample=false);
    bool WriteCase();
    void ChangeLight();
    void Aim();
    int32 Trial=-1;
    double PassStart=0,SampleTime=0;
    TArray<FString> Captures;
    void FramePass(double T);
    void Measure(bool Pressed);
};

UCLASS()
class GANNET_API AGannetOverlay : public AHUD
{
    GENERATED_BODY()
public:
    virtual void DrawHUD() override;
};
