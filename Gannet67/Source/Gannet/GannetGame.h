#pragma once
#include "CoreMinimal.h"
#include "GameFramework/GameModeBase.h"
#include "GameFramework/HUD.h"
#include "GameFramework/Pawn.h"
#include "GannetGame.generated.h"

class UCameraComponent;
class UPointLightComponent;
class UStaticMeshComponent;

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
    UPROPERTY() TObjectPtr<UStaticMeshComponent> Shop;
    UPROPERTY() TObjectPtr<UStaticMeshComponent> Baker;
    UPROPERTY() TObjectPtr<UPointLightComponent> Fire;
    UPROPERTY() TObjectPtr<UPointLightComponent> Window;
    FVector Feet=FVector(0,-255,0);
    FString History;
    FString Message;
    int32 Index=0;
    float Heading=90,Pitch=1,Elapsed=0,Bob=0,Hold=0;
    bool bOpen=false,bReady=false,bMorning=false,bHide=false,bConfirm=false,bProtect=false;
    void ResumeCase();
    void WriteCase();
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
