#pragma once
#include "CoreMinimal.h"
#include "GameFramework/Pawn.h"
#include "Components/StaticMeshComponent.h"
#include "Components/PointLightComponent.h"
#include "Components/TextRenderComponent.h"
#include "Engine/StaticMesh.h"
#include "Materials/MaterialInstanceDynamic.h"
#include <cmath>

// Static ribs, ceramics and cases are baked into the optional alternate
// road. Keep its root at the shared Gannet origin. All dimensions are cm.
namespace Salt79
{
    inline FVector At(double X,double Y,double Z){return FVector(-6900.+X,-2500.+Y,Z);}
    inline double Slide(double X,double Y,bool Standing)
    {
        if(!Standing)return 75.;
        const double D=FMath::Max(std::abs(X+6900.)-132.,std::abs(Y+2512.)-56.);
        const double F=FMath::Clamp((156.-D)/135.,0.,1.);
        return 75.+154.*F*F*(3.-2.*F);
    }
    struct Scene
    {
        UStaticMeshComponent *Road=nullptr,*Leaf[2]{},*Vane[8]{};
        USceneComponent *Shaft=nullptr,*Cord=nullptr,*Glove=nullptr,*Catch=nullptr;
        UPointLightComponent *Beam[3]{},*Work=nullptr,*Bounce=nullptr,*Fill=nullptr;
        UTextRenderComponent* Index=nullptr;
        double Last=-1.,Offset=-1.,Angle=0.,Louvre=0.;
        int Window=-1,LastEnd=-2;
        bool Ready()const{return Road!=nullptr;}

        bool Build(APawn* Pawn)
        {
            if(Ready())return true;
            if(!Pawn||!Pawn->GetRootComponent())return false;
            const auto Load=[](const TCHAR* Path){
                return LoadObject<UStaticMesh>(nullptr,Path,nullptr,LOAD_NoWarn|LOAD_Quiet);
            };
            auto* Street=Load(TEXT("/Game/Ebb/Salt79/SM_Bell_Road.SM_Bell_Road"));
            auto* Glass=Load(TEXT("/Game/Ebb/Works75/SM_Works_Gate.SM_Works_Gate"));
            auto* Cube=Load(TEXT("/Engine/BasicShapes/Cube.Cube"));
            auto* Tube=Load(TEXT("/Engine/BasicShapes/Cylinder.Cylinder"));
            if(!Street||!Glass||!Cube||!Tube||Street->GetStaticMaterials().Num()!=10)return false;
            for(int I=0;I<10;++I)if(!Street->GetMaterial(I))return false;
            auto* Root=Pawn->GetRootComponent();
            const auto Fit=[Pawn](USceneComponent* Piece,USceneComponent* Parent){
                Pawn->AddInstanceComponent(Piece);
                Piece->SetMobility(EComponentMobility::Movable);
                Piece->SetupAttachment(Parent);
            };
            const auto Group=[&](USceneComponent* Parent,FVector Local){
                auto* Piece=NewObject<USceneComponent>(Pawn);
                Fit(Piece,Parent);
                Piece->SetRelativeLocation(Local);
                Piece->RegisterComponent();
                return Piece;
            };
            const auto Fixed=[&](UStaticMesh* Shape,USceneComponent* Parent,FVector Pos,FVector Scale,FRotator Rot){
                auto* Piece=NewObject<UStaticMeshComponent>(Pawn);
                Fit(Piece,Parent);
                Piece->SetStaticMesh(Shape);
                Piece->SetCollisionEnabled(ECollisionEnabled::NoCollision);
                Piece->SetCanEverAffectNavigation(false);
                Piece->SetRelativeTransform(FTransform(Rot,Pos,Scale));
                Piece->RegisterComponent();
                return Piece;
            };
            Road=Fixed(Street,Root,FVector::ZeroVector,FVector(1.),FRotator::ZeroRotator);
            auto* Room=Group(Root,At(0,0,0));
            for(int I=0;I<2;++I)
                Leaf[I]=Fixed(Glass,Room,FVector(I?75.:-75.,-12.,0.),FVector(1.111,1.,1.),FRotator::ZeroRotator);

            enum Finish { Ink, Brass, Jade, Rust, Ivory, Chrome, Night, Tape, Count };
            const FLinearColor Colors[Count]={
                {.005f,.011f,.013f},{.512f,.244f,.043f},{.032f,.192f,.19f},{.218f,.042f,.025f},
                {.795f,.662f,.432f},{.372f,.409f,.39f},{.033f,.087f,.143f},{.026f,.013f,.011f}
            };
            UMaterialInstanceDynamic* Skin[Count]{};
            // Round parts are cylinders axial to local Z before rotation.
            const auto Part=[&](USceneComponent* Parent,Finish FinishId,FVector Pos,FVector Size,
                                 bool Round=false,FRotator Rot=FRotator::ZeroRotator){
                auto* Piece=Fixed(Round?Tube:Cube,Parent,Pos,Size*.01,Rot);
                Piece->SetCastShadow(false);
                auto*& Mat=Skin[FinishId];
                if(Mat)Piece->SetMaterial(0,Mat);
                else if((Mat=Piece->CreateDynamicMaterialInstance(0))!=nullptr)
                    Mat->SetVectorParameterValue(TEXT("Color"),Colors[FinishId]);
                return Piece;
            };
            const auto Type=[&](const TCHAR* Words,FVector Pos,float Height,FColor Tint){
                auto* Copy=NewObject<UTextRenderComponent>(Pawn);
                Fit(Copy,Room);
                Copy->SetRelativeLocationAndRotation(Pos,FRotator(0,90,0));
                Copy->SetCollisionEnabled(ECollisionEnabled::NoCollision);
                Copy->SetCanEverAffectNavigation(false);
                Copy->SetHorizontalAlignment(EHorizTextAligment::EHTA_Center);
                Copy->SetVerticalAlignment(EVerticalTextAligment::EVRTA_TextCenter);
                Copy->SetWorldSize(Height);
                Copy->SetTextRenderColor(Tint);
                Copy->SetText(FText::FromString(Words));
                Copy->RegisterComponent();
                return Copy;
            };
            const FColor OldGold(244,190,105),Porcelain(216,225,197);
            Type(TEXT("S A L T     S T E P S"),FVector(0,11,367),47.f,OldGold);
            Type(TEXT("PUBLIC WASHHOUSE"),FVector(-405,22,367),24.f,Porcelain);
            Type(TEXT("LATE SERVICE"),FVector(402,22,367),24.f,Porcelain);
            Type(TEXT("CHANGE"),FVector(-400,-552,246),19.f,OldGold);
            Type(TEXT("RETURN"),FVector(400,-552,246),19.f,Porcelain);
            Type(TEXT("LAST BUS"),FVector(0,-653,224),28.f,OldGold);
            // Horizontal change barrel, ratchet and the offset brass handle.
            Shaft=Group(Room,FVector(-400,-593,135.7));
            const FRotator Axle(90,0,0),Front(0,0,90);
            Part(Shaft,Rust,FVector::ZeroVector,FVector(73,73,135),true,Axle);
            for(int I=-1;I<=1;++I){
                Part(Shaft,Brass,FVector(37*I,0,0),FVector(77,77,33),true,Axle);
                Part(Room,Ink,FVector(-400+I*37,-552.5,135.7),FVector(25,25,4),true,Front);
                Part(Room,I==0?Jade:Night,FVector(-400+I*37,-549.9,135.7),FVector(19,19,1.8),true,Front);
                for(int K=0;K<12;++K){
                    const double A=K*UE_PI/6.;
                    Part(Shaft,K%4==0?Ivory:Ink,FVector(37*I,38.73*std::cos(A),38.73*std::sin(A)),
                        FVector(K%4==0?17.:8.,1.7,1.5),false,FRotator(0,0,-30.*K));
                }
            }
            for(int Side:{-1,1}){
                Part(Shaft,Chrome,FVector(63*Side,0,0),FVector(83,83,4),true,Axle);
                Part(Room,Jade,FVector(-400+Side*68,-593,110.7),FVector(5,34,50));
                Part(Room,Brass,FVector(-400+Side*68,-593,135.7),FVector(25,25,7),true,Axle);
            }
            Part(Shaft,Brass,FVector(75,0,11),FVector(6.2,5,32));
            Part(Shaft,Tape,FVector(88,0,25),FVector(5.2,5.2,23),true,Axle);
            Catch=Group(Room,FVector(-400,-548,107));
            Part(Catch,Chrome,FVector::ZeroVector,FVector(31,4,8));
            Part(Catch,Ink,FVector(0,2.1,0),FVector(22,.4,4));
            Index=Type(TEXT("01   COIN"),FVector(-400,-545,194),15.f,OldGold);

            // Frame, shutter blades, small signal glass and knotted cord.
            for(int Side:{-1,1}){
                Part(Room,Jade,FVector(400+Side*76,-559,152),FVector(9,14,133));
                Part(Room,Brass,FVector(400,-559,152+Side*62),FVector(154,14,8));
            }
            for(int I=0;I<8;++I)
                Vane[I]=Part(Room,I%2?Jade:Chrome,FVector(400,-552,101.25+14.5*I),FVector(143,1.5,15));
            Part(Room,Night,FVector(444,-613,172.7),FVector(41,41,11),true,Front);
            Part(Room,Ivory,FVector(444,-606,172.7),FVector(34,34,4),true,Front);
            for(int I=-2;I<=2;++I)Part(Room,Ink,FVector(444+I*6,-602,172.7),FVector(.9,1.1,33.5));
            Cord=Group(Room,FVector(312,-544,225));
            Part(Cord,Ivory,FVector(0,0,-53),FVector(1.6,1.6,106),true);
            Part(Cord,Rust,FVector(0,0,-108),FVector(5,5,13),true);
            Glove=Group(Room,FVector(369,-581,143));
            Part(Glove,Tape,FVector(0,0,-16),FVector(16,9,42));
            Part(Glove,Ink,FVector(0,0,6),FVector(13.5,5,13));
            for(int I=0;I<4;++I)Part(Glove,Tape,FVector(-4.5+3.*I,0,16),FVector(2.91,4,13.-1.75*std::abs(1-I)),true);
            Part(Glove,Tape,FVector(-7.7,0,9),FVector(4,4,11),true,FRotator(-33,0,0));

            const auto Light=[&](FVector Pos,FLinearColor Tint,float Power,float Radius,bool Shadows=false){
                auto* Lamp=NewObject<UPointLightComponent>(Pawn);
                Fit(Lamp,Room);
                Lamp->SetRelativeLocation(Pos);
                Lamp->SetCastShadows(Shadows);
                Lamp->SetAttenuationRadius(Radius);
                Lamp->SetLightColor(Tint);
                Lamp->SetIntensity(Power);
                Lamp->RegisterComponent();
                return Lamp;
            };
            const FLinearColor Gold(1.f,.48f,.18f),Blue(.19f,.69f,1.f);
            Light(FVector(0,97,308),Gold,1190,428);
            Light(FVector(-393,-405,248),Gold,1160,389);
            Light(FVector(448,-326,315),Blue,841,464);
            Light(FVector(0,-86,265),FLinearColor(.85f,.68f,.4f),1030,478);
            for(int I=0;I<3;++I)
                Beam[I]=Light(FVector(-437+37*I,-544,135.7),I==0?Gold:Blue,0,43);
            Work=Light(FVector(444,-597,173),Blue,0,182);
            Bounce=Light(FVector(410,-502,169),Blue,0,341);
            Fill=Light(FVector(0,-468,284),Gold,0,719,true);
            return true;
        }

        void Update(double T,double X,double Y,bool Standing,int Decision,int View)
        {
            if(!Ready())return;
            const bool Near=Standing&&std::abs(X+6900.)<1130.&&Y< -1690.;
            const int Target=FMath::Clamp(View,0,2);
            const double Dt=Last<0.?1.:FMath::Clamp(T-Last,0.,.1);
            Last=T;
            const double Gap=Slide(X,Y,Standing);
            if(std::abs(Gap-Offset)>.01){
                for(int I=0;I<2;++I)Leaf[I]->SetRelativeLocation(FVector(I?Gap:-Gap,-12,0));
                Offset=Gap;
            }
            if(Target!=Window||Decision!=LastEnd){
                Window=Target;LastEnd=Decision;
                const TCHAR* Word=Decision==4?TEXT("LAMP   /   OPEN"):Target==0?TEXT("01   COIN"):Target==1?TEXT("02   HEM"):TEXT("03   EYE");
                Index->SetText(FText::FromString(Word));
                Catch->SetRelativeLocation(FVector(-437+37*Target,-548,107));
                for(int I=0;I<3;++I)Beam[I]->SetIntensity(I==Target&&Decision!=1?89.f:0.f);
                const bool Flare=Decision==4;
                const FLinearColor Tint=Flare?FLinearColor(1.f,.78f,.43f):FLinearColor(.19f,.69f,1.f);
                Work->SetLightColor(Tint);Bounce->SetLightColor(Tint);
                Fill->SetIntensity(Flare?4350.f:0.f);
            }
            const double Open=Decision==1?0.:Decision==2?32.:Decision==4?88.:Decision==3?68.:49.;
            const double Damp=Near?1.-std::exp(-10.*Dt):1.;
            Angle+=(120.*Target-Angle)*Damp;
            Louvre+=(Open-Louvre)*Damp;
            Shaft->SetRelativeRotation(FRotator(0,0,-Angle));
            for(auto* Blade:Vane)Blade->SetRelativeRotation(FRotator(0,0,-Louvre));
            const double Phase=std::fmod(T,4.8);
            const bool Signal=Phase<.115||(Phase>=.23&&Phase<.345)||(Phase>=1.1&&Phase<1.32);
            const float Bright=Decision==1?0.f:Decision==4?1.44f:
                Decision==2?(Signal?1.f:.07f):Decision==3?.82f:.52f;
            Work->SetIntensity(541.f*Bright);
            Bounce->SetIntensity(409.f*Bright);
            Cord->SetRelativeRotation(FRotator(Decision==3?-28.:Decision==2?0.:4.,0,0));
            Cord->SetRelativeLocation(FVector(312,-544,225-(Decision==2&&Signal?6.:0.)));
            Glove->SetRelativeLocation(FVector(369,-581,Decision>0?48.:143.+3.*std::sin(T*1.46)));
        }
    };
}
