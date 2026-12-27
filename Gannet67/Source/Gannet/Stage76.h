#pragma once
#include "CoreMinimal.h"
#include <cmath>
#include "Components/PointLightComponent.h"
#include "Components/SceneComponent.h"
#include "Components/StaticMeshComponent.h"
#include "Components/TextRenderComponent.h"
#include "Engine/StaticMesh.h"
#include "GameFramework/Pawn.h"
#include "Materials/MaterialInstanceDynamic.h"

// Street performance of The House Light for V75 streets. The three wheeled
// cases share one frame on the south pavement. +Y faces the audience.
// All moving parts stay inside the 35 cm equipment strip behind the player.
namespace Stage76
{
    inline constexpr double BoothX=-9700., BackY=-2430., FaceZ=150.;
    enum Print { Wide, Crop, Leader, Masked, Silent };

    inline Print Cut(int Track,int Decision)
    {
        if(Decision==1)return Wide;
        if(Decision==2)return Masked;
        if(Decision==3)return Silent;
        return Track==2?Crop:Track==3?Leader:Wide;
    }

    struct Scene
    {
        USceneComponent *Rig=nullptr,*Lift=nullptr,*Mask=nullptr,*Boots=nullptr,*Strip=nullptr;
        USceneComponent *Picture=nullptr,*Spokes[2]{};
        UTextRenderComponent *Ticket=nullptr,*ReelLabel=nullptr,*Caption=nullptr;
        UPointLightComponent *Beam=nullptr,*Booth=nullptr,*Pilot=nullptr;
        int LastPrior=-1,LastTrack=-1,LastDecision=-1;
        bool Nearby=false;

        bool Build(APawn* Pawn)
        {
            if(Rig)return true;
            if(!Pawn||!Pawn->GetRootComponent())return false;
            auto* Box=LoadObject<UStaticMesh>(nullptr,TEXT("/Engine/BasicShapes/Cube.Cube"));
            auto* Drum=LoadObject<UStaticMesh>(nullptr,TEXT("/Engine/BasicShapes/Cylinder.Cylinder"));
            if(!Box||!Drum)return false;
            enum Paint { Ink, Enamel, Brass, Cream, Ruby, Sea, Film, Rubber, Count };
            const FLinearColor Colour[Count]={
                {.009f,.016f,.022f},{.032f,.095f,.103f},{.68f,.353f,.117f},
                {.94f,.717f,.426f},{.68f,.042f,.025f},{.08f,.61f,.54f},
                {.71f,.83f,.66f},{.022f,.021f,.027f}
            };
            const FColor Gold(255,208,132),Ice(137,255,234),White(255,241,210);
            UMaterialInstanceDynamic* Finish[Count]{};
            const auto Mount=[Pawn](USceneComponent* C,USceneComponent* Parent){
                Pawn->AddInstanceComponent(C);
                C->SetMobility(EComponentMobility::Movable);
                C->SetupAttachment(Parent);
            };
            const auto Group=[&](USceneComponent* Parent,double X,double Y,double Z){
                auto* C=NewObject<USceneComponent>(Pawn);
                Mount(C,Parent);
                C->SetRelativeLocation(FVector(X,Y,Z));
                C->RegisterComponent();
                return C;
            };
            Rig=Group(Pawn->GetRootComponent(),BoothX,BackY,0);
            const auto Part=[&](USceneComponent* Parent,Paint Tone,double X,double Y,double Z,
                                double W,double D,double H,bool Round=false,double Pitch=0.){
                auto* C=NewObject<UStaticMeshComponent>(Pawn);
                Mount(C,Parent);
                C->SetCollisionEnabled(ECollisionEnabled::NoCollision);
                C->SetCanEverAffectNavigation(false);
                C->SetCastShadow(false);
                C->SetStaticMesh(Round?Drum:Box);
                auto*& Surface=Finish[Tone];
                if(Surface)C->SetMaterial(0,Surface);
                else if((Surface=C->CreateDynamicMaterialInstance(0))!=nullptr)
                    Surface->SetVectorParameterValue(TEXT("Color"),Colour[Tone]);
                const FVector Scale=Round?FVector(W,H,D):FVector(W,D,H);
                C->SetRelativeTransform(FTransform(FRotator(Pitch,0.,Round?90.:0.),FVector(X,Y,Z),Scale*.01));
                C->RegisterComponent();
            };
            const auto Label=[&](double X,double Y,double Z,float Size,FColor Tint,const TCHAR* Copy){
                auto* C=NewObject<UTextRenderComponent>(Pawn);
                Mount(C,Rig);
                C->SetCollisionEnabled(ECollisionEnabled::NoCollision);
                C->SetCanEverAffectNavigation(false);
                C->SetCastShadow(false);
                C->SetRelativeLocationAndRotation(FVector(X,Y,Z),FRotator(0,90,0));
                C->SetHorizontalAlignment(EHorizTextAligment::EHTA_Center);
                C->SetVerticalAlignment(EVerticalTextAligment::EVRTA_TextCenter);
                C->SetWorldSize(Size);
                C->SetTextRenderColor(Tint);
                C->SetText(FText::FromString(Copy));
                C->RegisterComponent();
                return C;
            };
            const auto Light=[&](double X,double Z,FLinearColor Tint,float Radius,float Power){
                auto* L=NewObject<UPointLightComponent>(Pawn);
                Mount(L,Rig);
                L->SetRelativeLocation(FVector(X,34,Z));
                L->SetCastShadows(false);
                L->SetLightColor(Tint);
                L->SetAttenuationRadius(Radius);
                L->SetIntensity(Power);
                L->RegisterComponent();
                return L;
            };

            // Three separate cases leave a walkable gap between stations.
            for(int I=-1;I<=1;++I){
                const double X=400.*I,W=I<0?190.:I>0?226.:196.;
                Part(Rig,Enamel,X,12,FaceZ,W,18,140);
                Part(Rig,Ink,X,21.3,FaceZ,W-6,.8,132);
                for(int Side:{-1,1}){
                    const double U=X+Side*(W/2.-18.);
                    Part(Rig,Brass,X,21.7,FaceZ+68*Side,W-2,2,2.3);
                    Part(Rig,Enamel,U,11,45,8,13,76);
                    Part(Rig,Rubber,U,18,7,14,8,14,true);
                    Part(Rig,Brass,U,22.5,7,5,1.2,5,true);
                }
                Part(Rig,Brass,X,12,39,W-28,6,4);
            }

            // Miles answers at the intercom. The ticket strip retains the
            // preceding Lift Works decision after leaving the block.
            Label(0,22,208,10,Gold,TEXT("LOW TIDE   /   NIGHT BOX OFFICE"));
            Part(Rig,Brass,-45,23.2,153,71,2.6,71,true);
            Part(Rig,Rubber,-45,25,153,65,2,65,true);
            for(int J=-4;J<=4;++J)
                Part(Rig,Enamel,-45,27,153+J*6,55-1.8*J*J,1.4,3.1);
            Label(39,22,178,11,White,TEXT("MILES VEGA"));
            Label(39,22,161,7,Ice,TEXT("INTERCOM   /   06"));
            Part(Rig,Brass,39,23.5,137,22,3,22,true);
            Part(Rig,Ruby,39,27,137,17,5,17,true);
            Part(Rig,Enamel,0,23,98,171,2,21);
            Ticket=Label(0,24.5,98,10,Ice,TEXT("AWAITING TRANSFER"));
            Booth=Light(39,148,FLinearColor(.32f,.89f,.8f),132,21);

            // The spools turn independently about their hubs. Only their
            // child spokes rotate. The yoke and the lens stay on the chassis.
            Label(-400,22,208,9,Gold,TEXT("PROJECTION   /   CHANGEOVER"));
            for(int I=0;I<2;++I){
                const double U=I?-363.:-437.;
                Part(Rig,Brass,U,23,164,64,2.2,64,true);
                Part(Rig,Rubber,U,25,164,58,1.6,58,true);
                Spokes[I]=Group(Rig,U,26.3,164);
                for(int J=0;J<3;++J)Part(Spokes[I],Brass,0,.38*J,0,57,.32,4,false,60.*J);
                Part(Rig,Sea,U,28.4,164,12,1.6,12,true);
            }
            Part(Rig,Enamel,-400,24,120,136,4,21);
            Part(Rig,Brass,-400,27.4,120,24,3,24,true);
            Part(Rig,Sea,-400,30,120,17,2,17,true);
            for(int Side:{-1,1})Part(Rig,Brass,-400+Side*39,26.4,120,39,.6,2);
            ReelLabel=Label(-400,22,97,10,Ice,TEXT("01   /   FULL FRAME"));
            Pilot=Light(-400,120,FLinearColor(.24f,.77f,1.f),93,18);

            // A live diagram of the inspection print. Separate the brake
            // close-up from the wide shot so a crop never reveals a face.
            Label(400,22,208,9,Gold,TEXT("CAR SIX   /   PRACTICAL TEST   06:10"));
            Part(Rig,Brass,400,22.3,150,206,1,97);
            Part(Rig,Rubber,400,23.3,150,202,.8,94);
            Picture=Group(Rig,400,24,150);
            Part(Picture,Film,0,.4,0,200,.6,92);
            for(int Side:{-1,1}){
                Part(Picture,Enamel,Side*57,1.1,0,3,.5,91);
                Part(Picture,Ink,Side*76,1.1,33,16,.5,16,true);
                Part(Picture,Film,Side*76,1.6,33,11,.3,11,true);
            }
            Lift=Group(Picture,0,2,0);
            for(int Side:{-1,1}){
                Part(Lift,Ink,0,.2,Side*35,109,.4,4);
                Part(Lift,Ink,Side*52,.2,0,4,.4,69);
                const double U=Side*22.;
                Part(Lift,Ink,U,.8,18,14,.6,14,true);
                Part(Lift,Ink,U,1.3,22,21,.3,2.6);
                Part(Lift,Enamel,U,.8,1,16,.5,24);
                Part(Lift,Ink,U-Side*11,1.4,4,5,.5,20,false,-Side*29.);
                for(int Foot:{-1,1}){
                    Part(Lift,Ink,U+Foot*5,.9,-20,6,.5,21);
                    Part(Lift,Ink,U+Foot*5+Side*2,1.5,-30,10,.5,5);
                }
            }
            // A third hand presents a hinged slate at the edge of the frame.
            Part(Picture,Enamel,87,1.8,-11,25,.5,7);
            Part(Picture,Ink,72,2.4,-4,26,.5,17);
            Part(Picture,Ruby,72,3.1,7,28,.5,4,false,13);
            Part(Picture,Film,72,3.1,-4,17,.5,2);
            Mask=Group(Lift,0,2.3,0);
            for(int Side:{-1,1})Part(Mask,Ink,Side*22,0,19,27,.5,19);
            Boots=Group(Rig,400,24,150);
            Part(Boots,Film,0,.4,0,200,.6,92);
            Part(Boots,Ink,0,1,-13,196,.5,4);
            for(int I=0;I<4;++I){
                const double U=-70.+I*43.+(I>1?11.:0.);
                Part(Boots,Enamel,U,1.3,19,20,.4,49);
                Part(Boots,Rubber,U+5,2.1,-4,32,.7,13);
                Part(Boots,Brass,U,2.5,6,19,.5,3);
            }
            Part(Boots,Ink,-25,1.1,-28,128,.6,6);
            Part(Boots,Ruby,50,1.9,-26,66,.5,6,false,17);
            Part(Boots,Brass,28,2.4,-32,12,.6,12,true);
            Strip=Group(Rig,400,24,150);
            Part(Strip,Enamel,0,.5,0,200,.5,92);
            for(int I=-6;I<=6;++I)
                Part(Strip,Cream,I*14,1.3,0,1.5,.4,8+5*((I+6)*3%7));
            Caption=Label(400,22.5,92,8,White,TEXT("FULL FRAME"));
            Beam=Light(400,175,FLinearColor(.69f,.86f,1.f),176,31);
            Update(0.,0.,0.,false,0,0,0);
            return true;
        }

        void Update(double T,double X,double Y,bool AtStreet,int Prior,int Track,int Decision)
        {
            if(!Rig)return;
            const int Status=Prior>=1&&Prior<=4?Prior:0;
            if(Status!=LastPrior){
                static const TCHAR* const Tickets[]={
                    TEXT("AWAITING TRANSFER"),TEXT("IN REVIEW"),TEXT("COVER"),TEXT("ON DUTY"),TEXT("HELD")
                };
                Ticket->SetText(FText::FromString(Tickets[Status]));
                LastPrior=Status;
            }
            const Print Mode=Cut(Track,Decision);
            const bool Rolling=Mode==Wide||Mode==Crop||Mode==Masked;
            const bool Close=AtStreet&&FMath::Abs(X-BoothX)<1230.&&FMath::Abs(Y-BackY)<960.;
            if(Track!=LastTrack||Decision!=LastDecision){
                static const TCHAR* const Captions[]={
                    TEXT("FULL FRAME"),TEXT("CENTRE CROP"),TEXT("CLEAR LEADER"),
                    TEXT("IDENTITIES MASKED"),TEXT("HOUSE LIGHTS")
                };
                Picture->SetVisibility(Mode==Wide||Mode==Masked,true);
                Mask->SetVisibility(Mode==Masked,true);
                Boots->SetVisibility(Mode==Crop,true);
                Strip->SetVisibility(Mode==Leader,true);
                Caption->SetText(FText::FromString(Captions[Mode]));
                ReelLabel->SetText(FText::FromString(Decision?TEXT("PRINT FILED"):
                    Track==3?TEXT("03   /   CLEAR LEADER"):
                    Track==2?TEXT("02   /   CENTRE CROP"):TEXT("01   /   FULL FRAME")));
                Booth->SetIntensity(Decision==3?52.f:Decision==1?14.f:26.f);
                LastTrack=Track;
                LastDecision=Decision;
            }else if(Close==Nearby&&(!Close||!Rolling))return;
            Nearby=Close;
            if(Close&&Rolling){
                const double A=std::fmod(T,360.);
                Spokes[0]->SetRelativeRotation(FRotator(A*37.,0,0));
                Spokes[1]->SetRelativeRotation(FRotator(A*43.,0,0));
                if(Mode!=Crop)Lift->SetRelativeLocation(FVector(0,2,5.*FMath::Sin(T*1.04)));
                const double Drift=FMath::Sin(T*2.13);
                Beam->SetRelativeLocation(FVector(400+9.*Drift,34,175+2.*FMath::Sin(T*3.1)));
                Beam->SetIntensity(static_cast<float>(31.+.86*FMath::Sin(T*9.7)));
                Pilot->SetIntensity(static_cast<float>(12.+1.4*Drift));
            }else{
                Lift->SetRelativeLocation(FVector(0,2,0));
                Beam->SetRelativeLocation(FVector(400,34,175));
                Beam->SetIntensity(Mode==Silent?0.f:Mode==Leader?13.f:31.f);
                Pilot->SetIntensity(Rolling?12.f:0.f);
            }
        }
    };
}
