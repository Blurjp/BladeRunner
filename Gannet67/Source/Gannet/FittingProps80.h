#pragma once
#include "Components/SceneComponent.h"
#include "Components/StaticMeshComponent.h"
#include "Engine/StaticMesh.h"
#include "GameFramework/Pawn.h"
#include "Materials/MaterialInstanceDynamic.h"

// Small set dressing for the Sunday rooms. Dimensions are centimetres in
// the stationary visitor root frame, including each room's deck elevation.
namespace FittingProps80
{
    class Scene
    {
        enum Group { Hatch, Bed, Keys, PaperN, PaperS, PaperP, Packet, Thread, Sign, Count };
        enum Tone { Ivory, Blue, Brass, Steel, Ink, Russet, Kraft, Cherry, Wood, Colours };
        USceneComponent* Sets[Count]{};
        int Shown=-1;

    public:
        void Build(APawn* Host,UStaticMesh* Box,UStaticMesh* Disc)
        {
            if(!Host||!Host->GetRootComponent()||!Box||!Disc||Sets[0])return;
            for(auto& Node:Sets){
                Node=NewObject<USceneComponent>(Host);
                Host->AddInstanceComponent(Node);
                Node->SetMobility(EComponentMobility::Movable);
                Node->SetupAttachment(Host->GetRootComponent());
                Node->RegisterComponent();
            }
            const FLinearColor Paint[Colours]={
                {.93f,.78f,.52f},{.047f,.18f,.31f},{.67f,.34f,.069f},
                {.42f,.55f,.57f},{.013f,.025f,.033f},{.34f,.086f,.031f},
                {.60f,.37f,.16f},{.72f,.026f,.018f},{.18f,.083f,.027f}
            };
            UMaterialInstanceDynamic* Palette[Colours]{};
            auto Piece=[&](Group G,Tone T,FVector P,FVector Size,double Yaw=0.,bool Round=false){
                auto* Part=NewObject<UStaticMeshComponent>(Host);
                Host->AddInstanceComponent(Part);
                Part->SetMobility(EComponentMobility::Movable);
                Part->SetupAttachment(Sets[G]);
                Part->SetStaticMesh(Round?Disc:Box);
                Part->SetCollisionEnabled(ECollisionEnabled::NoCollision);
                Part->SetCanEverAffectNavigation(false);
                Part->SetCastShadow(false);
                if(!Palette[T]){
                    Palette[T]=Part->CreateDynamicMaterialInstance(0);
                    if(Palette[T])Palette[T]->SetVectorParameterValue(TEXT("Color"),Paint[T]);
                }else Part->SetMaterial(0,Palette[T]);
                Part->SetRelativeTransform(FTransform(FRotator(0,Yaw,0),P,Size*.01));
                Part->RegisterComponent();
            };
            auto Roundel=[&](Group G,Tone T,FVector P,double D,double H){
                Piece(G,T,P,FVector(D,D,H),0,true);
            };
            auto Card=[&](Group G,FVector P,double W,double D){
                Piece(G,Ivory,P+FVector(0,0,.22),FVector(W,D,.44));
                Piece(G,Blue,P+FVector(-W*.32,0,.48),FVector(1,D*.9,.12));
                for(int K=0;K<3;++K)
                    Piece(G,Ink,P+FVector(W*.1,(K-1)*D*.2,.48),FVector(W*(.42-.07*K),.31,.11));
            };

            // S1: a handled winding tray on the cot, above the ribbing and
            // behind the old brass switch, cordon and moving relay flag.
            const FVector Tray(-3303,-2634,1000);
            for(int A:{-1,1})for(int B:{-1,1})
                Piece(Bed,Wood,Tray+FVector(29*A,10*B,-7),FVector(3,3,13.6));
            Piece(Bed,Wood,Tray+FVector(0,0,-.73),FVector(68,28,1.46));
            Piece(Bed,Blue,Tray+FVector(0,0,.09),FVector(66,26,.18));
            const FVector Coil=Tray+FVector(16,3,.18);
            Roundel(Bed,Brass,Coil+FVector(0,0,.46),17.4,.92);
            Roundel(Bed,Ivory,Coil+FVector(0,0,2.26),16,2.74);
            Roundel(Bed,Ink,Coil+FVector(0,0,4),13.8,.8);
            Roundel(Bed,Brass,Coil+FVector(0,0,4.67),6.8,.59);
            Roundel(Bed,Russet,Coil+FVector(4,0,5.62),2.1,2.52);
            Piece(Bed,Ivory,Tray+FVector(-7,-10,.40),FVector(47,3.6,.39));
            for(int J=0;J<19;++J)
                Piece(Bed,Ink,Tray+FVector(-29+J*2.45,-10.52,.66),FVector(.20,J%5?.84:1.95,.13));
            const FVector Letter=Tray+FVector(-14,2,.19);
            Card(PaperS,Letter,26,15);
            Piece(Packet,Kraft,Letter+FVector(0,0,.53),FVector(29,16,1.06));
            for(int S:{-1,1})Piece(Packet,Wood,Letter+FVector(S*7,3,1.11),FVector(15.23,.23,.14),S*22.);
            Roundel(Packet,Cherry,Letter+FVector(0,.4,1.39),3.7,.58);

            // N2: spare left and front edges, away from the relay, tin,
            // two existing teacups and extra setting. The card lies in
            // the 24 cm gap between the plates on the raised steel tray.
            const FVector Mug(-3453,146,1450.2);
            Roundel(Hatch,Blue,Mug+FVector(0,0,6),11.1,12);
            Roundel(Hatch,Ivory,Mug+FVector(0,0,12),11.6,.72);
            Roundel(Hatch,Wood,Mug+FVector(0,0,12.36),10.3,.18);
            for(int S:{-1,1})Piece(Hatch,Blue,Mug+FVector(7,0,6+3*S),FVector(5,1.55,1.3));
            Piece(Hatch,Blue,Mug+FVector(9,0,6),FVector(1.3,1.55,6));
            const FVector Bobbin(-3347,162.5,1453.93);
            for(int S:{0,1})Roundel(Hatch,Wood,Bobbin+FVector(0,0,.55+9*S),8.6,1.1);
            Roundel(Hatch,Cherry,Bobbin+FVector(0,0,5),7.4,8);
            Roundel(Hatch,Ink,Bobbin+FVector(0,0,10.1),2.5,.21);
            for(int S:{-1,1}){
                Piece(Hatch,Steel,FVector(-3328,183.55,1450.77+.15*S),FVector(17,1.27,.34),S*7.);
                Roundel(Hatch,Brass,FVector(-3338,183.55+S*2,1450.68),3.72,.88);
                Roundel(Hatch,Ink,FVector(-3338,183.55+S*2,1451.11),2.4,.25);
            }
            Roundel(Hatch,Brass,FVector(-3328,183.55,1451.28),1.67,.59);
            const FVector Stand(-3335,143,1453.92);
            Card(PaperN,Stand,18,21);
            for(int S:{-1,1}){
                const FVector Half=Stand+FVector(4.6*S,0,0);
                Piece(Thread,Ivory,Half+FVector(0,0,.25),FVector(8.42,18,.5));
                Piece(Thread,Blue,Half+FVector(2.7*S,0,.55),FVector(.63,15,.12));
            }
            for(int J=0;J<6;++J)
                Piece(Thread,Cherry,Stand+FVector(0,-7.5+J*3,.65),FVector(5,.71,.36),J%2?22.:-22.);
            Piece(Sign,Brass,Stand+FVector(0,0,.8),FVector(14,10,1.6));
            Piece(Sign,Brass,Stand+FVector(0,0,15),FVector(1.9,1.9,28));
            Piece(Sign,Ivory,Stand+FVector(0,1.4,22),FVector(18,.82,23));
            Piece(Sign,Cherry,Stand+FVector(0,2,32),FVector(2.8,.5,1.23));
            for(int J=0;J<4;++J)
                Piece(Sign,Ink,Stand+FVector(0,1.9,26-J*3),FVector(13-J,.25,.42));

            // S3: front ends of the white keys, beyond the black keys and
            // clear of Gabriel's bench, the old ticket and the relay post.
            Card(PaperP,FVector(-3312,-2619.6,1905.84),17,10);
            Piece(Keys,Ivory,FVector(-3296,-2619,1906.63),FVector(6.8,1.6,1.6),8.);
            Piece(Keys,Blue,FVector(-3281,-2619,1906.33),FVector(15,.95,.98),-6.);
            Piece(Keys,Brass,FVector(-3275,-2619.63,1906.37),FVector(1.4,1.08,1.06),-6.);
            Piece(Keys,Ink,FVector(-3289,-2618.16,1906.31),FVector(1.6,.62,.65),-6.);
            for(auto* Node:Sets)Node->SetVisibility(false,true);
            Shown=0;
        }

        void Update(int Floor,bool Riding,int Site,int Decision)
        {
            if(!Sets[0])return;
            int Mask=0;
            if(!Riding&&Decision>=0){
                if(Floor==1)Mask=(1<<Bed)|(Decision==1?1<<Packet:!Decision&&Site==1?1<<PaperS:0);
                if(Floor==2)Mask=(1<<Hatch)|(Decision==2?1<<Thread:Decision==3?1<<Sign:
                    !Decision&&Site==0?1<<PaperN:0);
                if(Floor==3)Mask=(1<<Keys)|(!Decision&&Site==2?1<<PaperP:0);
            }
            if(Mask==Shown)return;
            for(int I=0;I<Count;++I)
                if((Mask^Shown)&(1<<I))Sets[I]->SetVisibility((Mask&(1<<I))!=0,true);
            Shown=Mask;
        }
    };
}
