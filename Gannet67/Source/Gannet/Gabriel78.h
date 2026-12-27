#pragma once
#include "CoreMinimal.h"
#include "GameFramework/Pawn.h"
#include "Components/StaticMeshComponent.h"
#include "Components/PointLightComponent.h"
#include "Engine/StaticMesh.h"
#include <cmath>

// The glass, face and hair share one moving head mesh. All three cooked
// parts are aligned to the same bench origin. Rotate about the measured
// local pivots before applying the 180 degree room placement.
namespace Gabriel78
{
    inline FVector Origin(){return FVector(-3316.,-2659.3,1878.7);}
    inline FVector HeadPivot(){return FVector(.2753,7.5315,76.7837);}
    inline FVector ArmPivot(){return FVector(19.8663,4.9751,51.0093);}

    struct Portrait
    {
        UStaticMeshComponent *Body=nullptr,*Head=nullptr,*Arm=nullptr;
        UPointLightComponent *Key=nullptr,*Edge=nullptr;
        bool Visible=false;
        int Line=-1;
        double Began=0.;
        bool Ready()const{return Body&&Head&&Arm;}
        static FQuat Facing(){return FQuat(FVector::UpVector,UE_PI);}
        static void Pose(UStaticMeshComponent* Part,const FVector& Pivot,const FQuat& Turn)
        {
            const FQuat Room=Facing();
            const FVector Offset=Room.RotateVector(Pivot-Turn.RotateVector(Pivot));
            Part->SetRelativeLocationAndRotation(Origin()+Offset,Room*Turn);
        }
        bool Build(APawn* Owner)
        {
            if(Ready())return true;
            if(!Owner||!Owner->GetRootComponent())return false;
            const auto Shape=[](const TCHAR* Name,int Count)->UStaticMesh*{
                const FString Path=FString::Printf(TEXT("/Game/Ebb/Gabriel78/%s.%s"),Name,Name);
                auto* Mesh=LoadObject<UStaticMesh>(nullptr,*Path,nullptr,LOAD_Quiet|LOAD_NoWarn);
                if(!Mesh||Mesh->GetStaticMaterials().Num()!=Count)return nullptr;
                for(int I=0;I<Count;++I)if(!Mesh->GetMaterial(I))return nullptr;
                return Mesh;
            };
            auto* Jacket=Shape(TEXT("SM_Gabriel_Body"),3);
            auto* Face=Shape(TEXT("SM_Gabriel_Head"),6);
            auto* Tool=Shape(TEXT("SM_Gabriel_Arm"),3);
            if(!Jacket||!Face||!Tool)return false;
            const auto Fit=[Owner](USceneComponent* Part){
                Owner->AddInstanceComponent(Part);
                Part->SetMobility(EComponentMobility::Movable);
                Part->SetupAttachment(Owner->GetRootComponent());
                Part->SetVisibility(false);
            };
            const auto Place=[&](UStaticMesh* Asset){
                auto* Part=NewObject<UStaticMeshComponent>(Owner);
                Fit(Part);
                Part->SetStaticMesh(Asset);
                Part->SetCollisionEnabled(ECollisionEnabled::NoCollision);
                Part->SetCanEverAffectNavigation(false);
                Part->SetRelativeLocationAndRotation(Origin(),Facing());
                Part->RegisterComponent();
                return Part;
            };
            Body=Place(Jacket);Head=Place(Face);Arm=Place(Tool);
            const auto Light=[&](FVector Local,FLinearColor Tint,float Power){
                auto* Lamp=NewObject<UPointLightComponent>(Owner);
                Fit(Lamp);
                Lamp->SetRelativeLocation(Origin()+Local);
                Lamp->SetLightColor(Tint);
                Lamp->SetIntensity(Power);
                Lamp->SetAttenuationRadius(148.f);
                Lamp->SetSourceRadius(13.f);
                Lamp->SetCastShadows(false);
                Lamp->RegisterComponent();
                return Lamp;
            };
            Key=Light(FVector(46,-64,112),FLinearColor(1.f,.62f,.36f),132.f);
            Edge=Light(FVector(-43,16,94),FLinearColor(.22f,.59f,1.f),80.f);
            return true;
        }

        void Update(double Time,double VisitorX,bool Present,int Page,int Length,bool Testing,bool Private)
        {
            if(!Ready())return;
            if(Present!=Visible){
                Visible=Present;
                Body->SetVisibility(Visible);Head->SetVisibility(Visible);Arm->SetVisibility(Visible);
                Key->SetVisibility(Visible);Edge->SetVisibility(Visible);
            }
            if(!Present){Line=-1;return;}
            if(Page!=Line){Began=Time;Line=Page;}
            const double Age=Time-Began;
            const bool Speaking=Page>=0&&Age<FMath::Clamp(Length*.052,1.35,9.);
            const double Voice=Speaking?std::sin(Age*6.9)*std::sin(Age*2.65):0.;
            const double Look=Page>=0? (Private?-3.2:-1.5):
                FMath::Clamp((VisitorX-Origin().X)*.063,-6.,6.);
            const double Beat=Age-1.14;
            const double Squeeze=Page>=0&&Testing?std::exp(-Beat*Beat*3.8):0.;
            const double Breath=std::sin(Time*1.68);
            const double Nod=-1.4-Voice*1.2+.42*Breath-3.*Squeeze;
            const FQuat Tilt(FVector::ForwardVector,FMath::DegreesToRadians(Nod));
            const FQuat Glance(FVector::UpVector,FMath::DegreesToRadians(Look+.6*Breath));
            Pose(Head,HeadPivot(),Glance*Tilt);
            const double Reach=FMath::Clamp(.54*Breath-4.35*Squeeze+.28*Voice,-5.,5.);
            Pose(Arm,ArmPivot(),FQuat(FVector::ForwardVector,FMath::DegreesToRadians(Reach)));
        }
    };
}
