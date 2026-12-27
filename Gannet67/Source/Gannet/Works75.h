#pragma once
#include "CoreMinimal.h"
#include "Components/StaticMeshComponent.h"
#include "Components/PointLightComponent.h"
#include "Engine/StaticMesh.h"
#include "GameFramework/Pawn.h"

// West Pier Lift Works. Centimetres relative to Gannet. The leaves respond
// to distance, including the very first frame after a save in the doorway.
namespace Works75
{
    inline constexpr double Centre = -8300., Track = 12.;
    inline double LeafOffset(double X,double Y,bool AtStreet)
    {
        if(!AtStreet)return 67.5;
        const double D=FMath::Max(FMath::Abs(X-Centre)-100.,FMath::Abs(Y-Track));
        const double U=FMath::Clamp((D-72.)/176.,0.,1.);
        return 67.5+135.6*(1.-U*U*(3.-2.*U));
    }

    struct Scene
    {
        UStaticMeshComponent *Road=nullptr,*Depot=nullptr,*Alma=nullptr;
        UStaticMeshComponent* Leaf[2]{};
        UPointLightComponent *LoadLamp=nullptr,*CardLamp=nullptr,*Relay=nullptr;
        double Offset=-1.;
        int LastWeight=-1,LastCard=-1,LastDecision=-1;
        bool Near=false;

        bool Build(APawn* Pawn)
        {
            if(Alma)return true;
            if(!Pawn||!Pawn->GetRootComponent())return false;
            const auto Asset=[](const TCHAR* Name){
                const auto Path=FString::Printf(TEXT("/Game/Ebb/Works75/%s.%s"),Name,Name);
                return LoadObject<UStaticMesh>(nullptr,*Path,nullptr,LOAD_NoWarn|LOAD_Quiet);
            };
            auto* Street=Asset(TEXT("SM_Bell_Road"));
            auto* Shop=Asset(TEXT("SM_Lift_Works"));
            auto* Gate=Asset(TEXT("SM_Works_Gate"));
            auto* Actor=Asset(TEXT("SM_Alma_Price"));
            // Do not leave a duplicate road, light or panel in a V73-only install.
            if(!Street||!Shop||!Gate||!Actor)return false;
            const auto Mount=[Pawn](USceneComponent* Part){
                Pawn->AddInstanceComponent(Part);
                Part->SetMobility(EComponentMobility::Movable);
                Part->SetupAttachment(Pawn->GetRootComponent());
            };
            const auto Model=[&](UStaticMesh* Mesh,FVector At,double Yaw){
                auto* Part=NewObject<UStaticMeshComponent>(Pawn);
                Mount(Part);
                Part->SetStaticMesh(Mesh);
                Part->SetCollisionEnabled(ECollisionEnabled::NoCollision);
                Part->SetCanEverAffectNavigation(false);
                Part->SetRelativeLocationAndRotation(At,FRotator(0,Yaw,0));
                Part->RegisterComponent();
                return Part;
            };
            const auto Light=[&](double X,double Y,double Z,FLinearColor Tint,float Power,float Radius,bool Shadow=false){
                auto* Part=NewObject<UPointLightComponent>(Pawn);
                Mount(Part);
                Part->SetRelativeLocation(FVector(Centre+X,Y,Z));
                Part->SetCastShadows(Shadow);
                Part->SetAttenuationRadius(Radius);
                Part->SetLightColor(Tint);
                Part->SetIntensity(Power);
                Part->RegisterComponent();
                return Part;
            };
            Road=Model(Street,FVector::ZeroVector,0);
            Depot=Model(Shop,FVector(Centre,0,0),0);
            Alma=Model(Actor,FVector(Centre,575,0),180);
            for(int I=0;I<2;++I)
                Leaf[I]=Model(Gate,FVector(Centre+(I?67.5:-67.5),Track,0),0);
            // Overhead practicals, the dispatcher's key and a cool rim above
            // the locker wall. The warm canopy also lights the pavement.
            const FLinearColor Warm(1,.62f,.32f),Cool(.22f,.64f,1);
            Light(0,-83,319,Warm,2100,462);
            for(int Side:{-1,1})
                Light(400*Side,385,282,Warm,1930,410);
            Light(-66,392,269,Warm,2210,485,true);
            Light(124,627,222,Cool,1070,302);
            Light(0,149,248,Cool,1490,452);
            LoadLamp=Light(-365,418,167,Warm,0,83);
            CardLamp=Light(350,394,159,Warm,0,71);
            Relay=Light(-91.6,413,113.2,Warm,0,32);
            return true;
        }

        void Update(double T,double X,double Y,bool AtStreet,int Weight,int Card,int Decision)
        {
            if(!Alma)return;
            const double Slide=LeafOffset(X,Y,AtStreet);
            if(Slide!=Offset){
                for(int I=0;I<2;++I)
                    Leaf[I]->SetRelativeLocation(FVector(Centre+(I?Slide:-Slide),Track,0));
                Offset=Slide;
            }
            const FLinearColor Amber(1,.43f,.086f),Mint(.071f,1,.717f);
            if(LastWeight!=Weight){
                LoadLamp->SetLightColor(Weight==2?Mint:Amber);
                LoadLamp->SetIntensity(Weight?49.f:0.f);
                LastWeight=Weight;
            }
            if(LastCard!=Card){
                CardLamp->SetLightColor(Card==2?Mint:Amber);
                CardLamp->SetIntensity(Card?32.f:0.f);
                LastCard=Card;
            }
            // Idle amber relay, then a latched dispatch lamp. Stop touching
            // the render state once out of range or after a decision.
            const bool Close=AtStreet&&FMath::Abs(X-Centre)<1420&&FMath::Abs(Y-418.)<1270;
            if(LastDecision!=Decision||Near!=Close){
                Relay->SetLightColor(Decision?Mint:Amber);
                Relay->SetIntensity(Decision?8.f:4.f);
                LastDecision=Decision;
                Near=Close;
            }
            if(Close&&!Decision)
                Relay->SetIntensity(static_cast<float>(8.*(.64+.36*FMath::Sin(T*5.+1.5707963268))));
        }
    };
}
