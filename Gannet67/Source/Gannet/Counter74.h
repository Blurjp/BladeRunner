#pragma once
#include "Towels74.h"
#include "Components/StaticMeshComponent.h"
#include "Components/PointLightComponent.h"
#include "Components/TextRenderComponent.h"
#include "Engine/StaticMesh.h"
#include "GameFramework/Pawn.h"
#include "Materials/MaterialInstanceDynamic.h"

// A bolt-on second shift for locker 07. Local +Y points out of the door,
// +X to the right on the face. All dimensions are UE centimetres.
namespace Counter74
{
    inline constexpr Sunday73::View View={-7983,-2211,156,-7951.5,-2325,154,58};
    inline constexpr double MountX=-7982.5, MountY=-2327.6, MountZ=154;
    inline constexpr double RailStart=-17, Pitch=6.75;
    inline constexpr const TCHAR* Receipts[]={
        TEXT("15     16     17     18     19"),TEXT("07   /   VALIDATED"),TEXT("07   /   UNPUNCHED"),TEXT("07   /   HELD")
    };
    inline constexpr const TCHAR* Results[]={
        TEXT("RETURN KEY HERE"),TEXT("TONIGHT   /   02"),TEXT("OPEN DATE"),TEXT("NEXT SUNDAY")
    };
    inline FVector At(double X,double Y,double Z){return FVector(MountX+X,MountY+Y,MountZ+Z);}

    struct Machine
    {
        // The pawn owns every component, including the pieces that never move.
        UStaticMeshComponent *Carriage=nullptr,*Punch=nullptr,*Arm=nullptr,*Grip=nullptr;
        UTextRenderComponent *Line=nullptr,*Footer=nullptr;
        UStaticMeshComponent *Stub=nullptr,*Perforation=nullptr;
        bool Printed=false;
        UPointLightComponent* Pilot=nullptr;
        int LastKey=-1,LastStamp=0;
        double Start=-1,From=0,Target=0,Position=0,Hit=-1,Travel=-1;
        bool Stroke=false;

        void Build(APawn* Pawn)
        {
            if(!Pawn||Line||!Pawn->GetRootComponent())return;
            UStaticMesh* Box=LoadObject<UStaticMesh>(nullptr,TEXT("/Engine/BasicShapes/Cube.Cube"));
            UStaticMesh* Drum=LoadObject<UStaticMesh>(nullptr,TEXT("/Engine/BasicShapes/Cylinder.Cylinder"));
            if(!Box||!Drum)return;
            enum Paint { Ink, Jade, Brass, Bone, Ruby, Oxide, PaintCount };
            const FLinearColor Colour[PaintCount]={
                {.007f,.018f,.023f},{.009f,.107f,.117f},{.78f,.376f,.084f},
                {.94f,.745f,.442f},{.59f,.042f,.012f},{.198f,.101f,.041f}
            };
            UMaterialInstanceDynamic* Finish[PaintCount]={};
            const auto Fit=[Pawn](USceneComponent* C){
                Pawn->AddInstanceComponent(C);
                C->SetMobility(EComponentMobility::Movable);
                C->SetupAttachment(Pawn->GetRootComponent());
            };
            const auto Part=[&](Paint Tone,double X,double Y,double Z,double W,double D,double H,bool Round=false){
                auto* C=NewObject<UStaticMeshComponent>(Pawn);
                Fit(C);
                C->SetCollisionEnabled(ECollisionEnabled::NoCollision);
                C->SetCanEverAffectNavigation(false);
                C->SetCastShadow(false);
                C->SetStaticMesh(Round?Drum:Box);
                auto*& Surface=Finish[Tone];
                if(Surface)C->SetMaterial(0,Surface);
                else if((Surface=C->CreateDynamicMaterialInstance(0))!=nullptr)
                    Surface->SetVectorParameterValue(TEXT("Color"),Colour[Tone]);
                const FVector Scale=Round?FVector(W,H,D):FVector(W,D,H);
                C->SetRelativeTransform(FTransform(FRotator(0.,0.,Round?90.:0.),At(X,Y,Z),Scale*.01));
                C->RegisterComponent();
                return C;
            };
            const auto Print=[&](double X,double Y,double Z,float Size,FColor Tint,const TCHAR* Copy){
                auto* C=NewObject<UTextRenderComponent>(Pawn);
                Fit(C);
                C->SetCollisionEnabled(ECollisionEnabled::NoCollision);
                C->SetCanEverAffectNavigation(false);
                C->SetCastShadow(false);
                C->SetRelativeLocationAndRotation(At(X,Y,Z),FRotator(0,90,0));
                C->SetHorizontalAlignment(EHorizTextAligment::EHTA_Center);
                C->SetVerticalAlignment(EVerticalTextAligment::EVRTA_TextCenter);
                C->SetWorldSize(Size);
                C->SetTextRenderColor(Tint);
                C->SetText(FText::FromString(Copy));
                C->RegisterComponent();
                return C;
            };
            // The rear feet interlock with two original slats. No drilling
            // through the family prints, handset or portable signal lamp.
            for(double X:{-18.,18.})Part(Oxide,X,-.25,0,3,1.65,19);
            Part(Oxide,0,1.5,0,46,3,28);
            Part(Brass,0,3,0,45.5,.65,27.2);
            Part(Jade,0,3.4,0,44.6,.56,26.3);
            for(int End:{-1,1}){
                for(int Edge:{-1,1})Part(Brass,20.5*End,3.8,11.4*Edge,1,.48,1,true);
                Part(Brass,0,3.8,9.57*End,38,.29,.21);
            }
            Print(0,3.92,11.46,2.31f,FColor(255,208,137),TEXT("WEST BATHS    /    07"));
            Part(Oxide,0,3.85,5.98,40.8,.64,6.03);
            Part(Ink,0,4.17,5.98,39.95,.51,5.3);
            Line=Print(0,4.58,6,2.81f,FColor(255,224,159),Results[0]);
            // A fixed punch on the paper and a second travelling one on the
            // carriage. They register at the fourth notch only.
            Part(Bone,-3.5,3.92,-2.28,34.65,.71,8.62);
            Part(Ink,-3.5,4.39,-4.33,32,.37,1.48);
            for(int I=0;I<5;++I){
                const double X=RailStart+I*Pitch;
                Part(Oxide,X,4.34,-1.97,.16,.23,2.05);
                if(I!=3)Part(Oxide,X,4.38,.36,.68,.22,.68,true);
                else{
                    Part(Brass,X,4.42,.36,2.25,.32,2.25,true);
                    Part(Ink,X,4.6,.36,1.15,.18,1.15,true);
                }
            }
            Carriage=Part(Brass,RailStart,4.86,-4.31,3.4,.79,2.98);
            Punch=Part(Ruby,RailStart,5.24,-2.39,1.36,.38,1.36,true);
            Part(Ink,-3.5,3.86,-7.94,28,.41,1.01);
            Part(Brass,-3.5,4.04,-8.58,29,.34,.29);
            Stub=Part(Bone,-3.5,4.21,-11.05,27,.32,4.34);
            Perforation=Part(Ink,-15.36,4.43,-11.05,1.5,.18,1.5,true);
            Stub->SetVisibility(false);
            Perforation->SetVisibility(false);
            Footer=Print(-3.5,4.65,-11.05,2.22f,FColor(241,212,154),Receipts[0]);
            Part(Oxide,17.4,4.39,-3,6.5,1.44,6.5,true);
            Part(Brass,17.4,5.15,-3,4.88,.52,4.88,true);
            Part(Ink,17.4,5.71,-3,2.32,.72,2.32,true);
            Arm=Part(Brass,17.4,6.47,-3,1.14,.94,6);
            Grip=Part(Ruby,17.4,7.26,-3,2.65,1.74,2.65,true);
            Pilot=NewObject<UPointLightComponent>(Pawn);
            Fit(Pilot);
            Pilot->SetCastShadows(false);
            Pilot->SetRelativeLocation(At(0,23,9));
            Pilot->SetAttenuationRadius(68.f);
            Pilot->SetLightColor(FLinearColor(1,.55f,.17f));
            Pilot->SetIntensity(7.f);
            Pilot->RegisterComponent();
            Update(false,0,0,0);
        }

        void Update(bool Active,int Tick,int Stamp,double Elapsed)
        {
            if(!Line)return;
            Tick=FMath::Clamp(Tick,0,4);
            Stamp=FMath::Clamp(Stamp,0,3);
            const int Key=Stamp?10+Stamp*5+Tick:Active?Tick:5;
            if(Key!=LastKey){
                const bool Match=Key==3||Stamp==3;
                const bool Booked=Stamp==1||Stamp==3;
                const bool Live=Active&&!Stamp;
                const auto& Band=Towels74::Bands[Tick];
                const auto Copy=Live?FString::Printf(TEXT("%s   %s"),Band.Time,Band.Label):FString(Results[Stamp]);
                Line->SetText(FText::FromString(Copy));
                Line->SetTextRenderColor(Match?FColor(98,255,214):FColor(255,227,161));
                Pilot->SetLightColor(Match?FLinearColor(.13f,.91f,.73f):FLinearColor(1,.55f,.17f));
                Pilot->SetIntensity(Match?21.f:Live?15.f:7.f);
                Start=Elapsed;
                Target=Stamp==3?3:(Live||Stamp)?Tick:0;
                From=LastKey<0||!Live?Target:Position;
                if(Stamp!=LastStamp){
                    Stroke=Booked&&LastStamp==0&&LastKey>=0&&LastKey<5;
                    Hit=Elapsed;
                    Travel=-1;
                }
                // Restore the physical receipt immediately on a saved visit.
                // During a live booking it appears as the lever bottoms out.
                Printed=false;
                Stub->SetVisibility(false);
                Perforation->SetVisibility(false);
                Footer->SetText(FText::FromString(Receipts[0]));
                Footer->SetTextRenderColor(FColor(241,212,154));
                LastKey=Key;
                LastStamp=Stamp;
            }
            const double F=FMath::Clamp((Elapsed-Start)/.115,0.,1.);
            const double Now=From+(Target-From)*(F*F*(3.-2.*F));
            if(Position!=Now){
                Position=Now;
                Carriage->SetRelativeLocation(At(RailStart+Now*Pitch,4.86,-4.31));
                Punch->SetRelativeLocation(At(RailStart+Now*Pitch,5.24,-2.39));
            }
            const double Phase=Stroke?FMath::Clamp((Elapsed-Hit)/.47,0.,1.):1.;
            if(Stamp&&!Printed&&Phase>=.5){
                Printed=true;
                Stub->SetVisibility(true);
                Perforation->SetVisibility(Stamp!=2);
                Footer->SetText(FText::FromString(Receipts[Stamp]));
                Footer->SetTextRenderColor(FColor(75,38,16));
            }
            const double Press=Phase<1.?std::sin(Phase*3.141592653589793):0.;
            if(Travel!=Press){
                Travel=Press;
                const double A=(.33+Press*2.42)*(Stamp==3?-1.:1.);
                const double DX=std::sin(A),DZ=std::cos(A);
                Arm->SetRelativeLocationAndRotation(At(17.4+3*DX,6.47,-3+3*DZ),
                    FRotator(-A*57.29577951308232,0,0));
                Grip->SetRelativeLocation(At(17.4+6*DX,7.26,-3+6*DZ));
            }
        }
    };
}
