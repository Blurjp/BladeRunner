#pragma once
#include "CoreMinimal.h"
#include "Components/InstancedStaticMeshComponent.h"
#include "Components/PointLightComponent.h"
#include "Components/SceneComponent.h"
#include "Components/TextRenderComponent.h"
#include "Engine/StaticMesh.h"
#include "GameFramework/Pawn.h"
#include "Materials/MaterialInstanceDynamic.h"
#include <cmath>

// A travelling three-way address register. Coordinates are centimetres in
// the stationary Gannet root. Local +Y faces the reader, local +X is right.
namespace Sorter82
{
    inline FVector Bench(int Site)
    {
        return Site==0?FVector(-2670.,149.,1049.):Site==1?FVector(-2670.,-2619.,1516.):
            FVector(-2670.,119.,1939.);
    }

    inline void Frame(int Site,bool Clean,FVector& Eye,FVector& Target,float& Fov)
    {
        const double Side=Site==1?-1.:1.;
        const FVector Centre=Bench(Site)+FVector(Clean?0.:Side*52.,0.,23.);
        // Leave the right-hand part of the frame for the conversation.
        // In the clean shot the lens looks directly at the letter.
        Target=Centre;
        Eye=Centre+FVector(-Side*5.,Side*132.,25.);
        Fov=Clean?50.f:86.5f;
    }

    class Scene
    {
        enum Group { Body, Mail, Court, Studio, Shuttle, RackKey, Handwheel, Envelope,
                     ThroughCopy, PunchMark, Plunger, Meter, TapeLeft, TapeRight,
                     OutSeal, BackSeal, Escrow, GroupCount };
        enum Finish { Ink, Slate, Teal, Verdigris, Oak, Bronze, Brass, Gold, Steel,
                      Ivory, Buff, Coral, Navy, Carbon, Blue, Pulse, FinishCount };
        USceneComponent* Rig=nullptr;
        USceneComponent* Nodes[GroupCount]{};
        UPointLightComponent *Reading=nullptr,*Cursor=nullptr;
        UMaterialInstanceDynamic* Accent=nullptr;
        UTextRenderComponent* Notice=nullptr;
        FString Wording;
        unsigned Shown=0;
        int Previous=-1,Notch=-1,Mark=-1,Result=-1;
        bool WasGate=false;
        double Last=-1.,Start=0.,Travel=0.,Origin=0.,Strike=-1.;

        static double Ease(double A)
        {
            const double U=FMath::Clamp(A,0.,1.);
            return U*U*(3.-2.*U);
        }
        void Show(unsigned Next)
        {
            const unsigned Changed=Next^Shown;
            for(int I=0;I<GroupCount;++I)if(Changed&(1u<<I))
                Nodes[I]->SetVisibility((Next&(1u<<I))!=0,true);
            Shown=Next;
        }

    public:
        bool Build(APawn* Owner)
        {
            if(Rig)return true;
            if(!Owner||!Owner->GetRootComponent())return false;
            auto* Box=LoadObject<UStaticMesh>(nullptr,TEXT("/Engine/BasicShapes/Cube.Cube"));
            auto* Round=LoadObject<UStaticMesh>(nullptr,TEXT("/Engine/BasicShapes/Cylinder.Cylinder"));
            if(!Box||!Round||!Box->GetMaterial(0)||!Round->GetMaterial(0))return false;
            const auto Bind=[&](USceneComponent* C,USceneComponent* Parent){
                Owner->AddInstanceComponent(C);
                C->SetMobility(EComponentMobility::Movable);
                C->SetupAttachment(Parent);
            };
            Rig=NewObject<USceneComponent>(Owner);
            Bind(Rig,Owner->GetRootComponent());
            Rig->RegisterComponent();
            for(auto*& N:Nodes){
                N=NewObject<USceneComponent>(Owner);
                Bind(N,Rig);
                N->RegisterComponent();
            }
            const FLinearColor Tint[FinishCount]={
                {.008f,.012f,.015f},{.039f,.065f,.069f},{.018f,.143f,.138f},
                {.104f,.278f,.227f},{.214f,.087f,.039f},{.344f,.161f,.051f},
                {.596f,.308f,.077f},{.951f,.661f,.246f},{.441f,.499f,.475f},
                {.924f,.791f,.54f},{.620f,.422f,.211f},{.738f,.064f,.023f},
                {.035f,.08f,.166f},{.106f,.321f,.405f},{.361f,.687f,.764f},
                {1.f,.578f,.125f}
            };
            // A single draw batch per shape, finish and independently
            // moving assembly. An inspected room owns no collision volume.
            UInstancedStaticMeshComponent* Pool[GroupCount][FinishCount][2]{};
            UMaterialInstanceDynamic* Paint[FinishCount]{};
            const auto Add=[&](Group G,Finish F,FVector At,FVector Size,
                               FRotator R=FRotator::ZeroRotator,bool Cylinder=false){
                auto*& Set=Pool[G][F][int(Cylinder)];
                if(!Set){
                    Set=NewObject<UInstancedStaticMeshComponent>(Owner);
                    Bind(Set,Nodes[G]);
                    Set->SetStaticMesh(Cylinder?Round:Box);
                    Set->SetCollisionEnabled(ECollisionEnabled::NoCollision);
                    Set->SetCanEverAffectNavigation(false);
                    Set->SetCastShadow(G==Body&&F==Slate);
                    if(!Paint[F]){
                        Paint[F]=Set->CreateDynamicMaterialInstance(0);
                        if(Paint[F])Paint[F]->SetVectorParameterValue(TEXT("Color"),Tint[F]);
                    }else Set->SetMaterial(0,Paint[F]);
                    Set->RegisterComponent();
                }
                Set->AddInstance(FTransform(R,At,Size*.01));
            };
            const auto Disc=[&](Group G,Finish F,FVector At,double Diameter,double Depth){
                Add(G,F,At,FVector(Diameter,Diameter,Depth),FRotator(0.,0.,90.),true);
            };
            const auto Bar=[&](Group G,Finish F,FVector A,FVector B,double D){
                const auto AB=B-A;
                Add(G,F,(A+B)*.5,FVector(AB.Size(),D,D),AB.Rotation());
            };
            const auto Radial=[](double U,double R,double Y){
                return FVector(R*std::cos(U),Y,R*std::sin(U));
            };
            const auto Caption=[&](Group G,FVector At,const TCHAR* Line,float H,FColor Colour){
                auto* Label=NewObject<UTextRenderComponent>(Owner);
                Bind(Label,Nodes[G]);
                Label->SetRelativeLocationAndRotation(At,FRotator(0.,90.,0.));
                Label->SetHorizontalAlignment(EHorizTextAligment::EHTA_Center);
                Label->SetVerticalAlignment(EVerticalTextAligment::EVRTA_TextCenter);
                Label->SetWorldSize(H);
                Label->SetTextRenderColor(Colour);
                Label->SetText(FText::FromString(Line));
                Label->SetCollisionEnabled(ECollisionEnabled::NoCollision);
                Label->SetCanEverAffectNavigation(false);
                Label->RegisterComponent();
                return Label;
            };
            const auto Lamp=[&](Group G,FVector At,FLinearColor Colour,float Watts,float Radius){
                auto* Light=NewObject<UPointLightComponent>(Owner);
                Bind(Light,Nodes[G]);Light->SetRelativeLocation(At);
                Light->SetCastShadows(false);Light->SetAttenuationRadius(Radius);
                Light->SetLightColor(Colour);Light->SetIntensity(Watts);
                Light->RegisterComponent();
                return Light;
            };
            const FColor Warm(255,225,169),Cool(145,219,233);
            constexpr double Turn=6.283185307179586;

            // Three different mounting shoes. N1 clamps on the trolley's
            // front lip, S2 rests above the glass. N3 bridges the inner gap
            // between the two turntables, clear of both moving tonearms.
            for(double S:{-1.,1.}){
                Add(Mail,Oak,{S*48.,17.,-8.125},{5.,4.,16.25});
                Add(Mail,Brass,{S*48.,17.,-15.6},{5.6,4.4,1.3});
                Bar(Mail,Bronze,{S*48.,17.,-5.},{S*39.,4.,-.55},2.);
                Add(Court,Ink,{S*35.,0.,-2.5},{10.,21.,5.});
                Add(Court,Brass,{S*35.,0.,-1.1},{10.5,21.5,1.3});
                Add(Studio,Slate,{S*8.,0.,-18.2},{7.,21.,36.4});
                for(double Z:{-34.,-20.,-6.})Add(Studio,Steel,{S*8.,0.,Z},{7.8,21.5,1.4});
                Bar(Studio,Bronze,{S*9.,7.,-18.},{S*27.,7.,-1.},2.4);
            }
            Add(Body,Slate,{0.,0.,1.7},{94.,28.,3.4});
            Add(Body,Brass,{0.,13.9,1.96},{92.,.42,.87});
            Add(Body,Oak,{0.,-.7,4.04},{92.,25.,1.32});
            Add(Body,Slate,{0.,-7.4,24.},{83.,9.,40.});
            Add(Body,Teal,{0.,-2.2,24.7},{82.,1.65,38.6});
            Add(Body,Ink,{0.,.15,24.},{66.,3.3,17.});
            Add(Body,Bronze,{0.,-4.,44.6},{86.,16.8,1.8});
            Add(Body,Gold,{0.,4.45,44.38},{85.,.44,.51});
            Add(Body,Ink,{0.,.43,41.1},{61.,3.8,5.41});
            Caption(Mail,{0.,2.49,41.12},TEXT("NIGHT MAIL    /    01"),3.95f,Warm);
            Caption(Court,{0.,2.49,41.12},TEXT("CIVIC RECORDS    /    02"),3.84f,Warm);
            Caption(Studio,{0.,2.49,41.12},TEXT("BEACON RADIO    /    03"),3.84f,Cool);
            for(double S:{-1.,1.}){
                Add(Body,Bronze,{S*40.87,-2.4,24.},{2.61,9.2,39.7});
                Add(Body,Brass,{S*40.87,2.3,24.},{.7,.42,39.4});
                Add(Body,Slate,{S*35.92,.64,24.},{6.91,5.55,37.8});
                for(int I=0;I<10;++I){
                    Add(Body,Ink,{S*35.92,3.5,7.8+I*.65},{4.82,.34,.33});
                    Add(Body,Steel,{S*35.92,3.68,7.93+I*.65},{4.77,.18,.08});
                }
                for(double Z:{6.2,14.8,31.4,42.1}){
                    Disc(Body,Brass,{S*40.87,2.66,Z},1.28,.72);
                    Bar(Body,Ink,{S*40.87-.37,3.08,Z-.19},{S*40.87+.37,3.08,Z+.19},.12);
                }
                for(double Z:{15.38,31.02}){
                    Disc(Body,Bronze,{S*32.94,4.12,Z},2.59,3.96);
                    Disc(Body,Gold,{S*32.94,6.12,Z},1.58,.32);
                }
            }
            const TCHAR* const Routes[]={TEXT("HOME"),TEXT("WORK"),TEXT("CARE OF")};
            for(int I=0;I<3;++I){
                const double X=22.*(I-1);
                Add(Body,Bronze,{X,.59,35.14},{21.32,3.98,5.86});
                Add(Body,Navy,{X,2.61,35.14},{20.69,.28,5.28});
                Caption(Body,{X,2.89,35.17},Routes[I],3.69f,Warm);
                for(double S:{-1.,1.}){
                    Disc(Body,Gold,{X+S*9.53,2.98,35.14},.51,.37);
                    Add(Body,Brass,{X+S*10.57,2.65,23.16},{.58,1.2,14.38});
                }
                Add(Body,Verdigris,{X,2.1,17.67},{20.67,.49,2.7});
                // Exposed edges of the stationery stacked in each throat.
                for(int J=0;J<6;++J){
                    const double W=17.4+1.04*std::sin(4.5*I+J*2.13);
                    Add(Body,J==2?Carbon:J%2?Buff:Ivory,
                        {X+.53*std::sin(J+I),2.26+.12*J,18.78+.36*J},{W,.29,.26});
                }
                Add(Body,Steel,{X,3.13,16.91},{19.87,2.64,.42});
                Add(Body,Ink,{X,3.18,28.39},{18.7,.38,1.82});
                Add(Body,Brass,{X,3.46,29.61},{19.06,.76,.55});
            }
            // Bright rack teeth pass through a four-bearing sliding cradle.
            for(double Z:{15.38,31.02})
                Add(Body,Steel,{0.,4.13,Z},{.82,.82,66.12},FRotator(90.,0.,0.),true);
            for(int I=-39;I<=39;++I)
                Add(Body,I%5?Bronze:Brass,{I*.785,4.21,14.29},{.48,.92,I%5?.98:1.63});
            for(double S:{-1.,1.}){
                Add(Shuttle,Brass,{10.12*S,5.27,23.21},{1.23,1.54,15.69});
                Add(Shuttle,Pulse,{10.12*S,6.16,23.21},{.37,.29,14.13});
                for(double Z:{15.38,31.02}){
                    Disc(Shuttle,Slate,{9.42*S,5.61,Z},2.91,2.93);
                    Disc(Shuttle,Steel,{9.42*S,7.18,Z},1.79,.53);
                    Disc(Shuttle,Ink,{9.42*S,7.5,Z},.76,.19);
                }
            }
            Add(Shuttle,Teal,{0.,5.23,16.79},{20.91,2.31,2.04});
            Add(Shuttle,Brass,{0.,5.41,30.01},{20.88,2.04,.87});
            Add(RackKey,Pulse,{0.,5.01,32.22},{15.,1.03,.59});
            for(int I=0;I<4;++I)
                Add(RackKey,Pulse,{0.,5.24,32.69+.37*I},{3.47-.81*I,.77,.43});

            // The hand-addressed packet and its separate carbon-blue
            // duplicate ride inside the brass cradle, behind the two jaws.
            Add(Envelope,Buff,{0.,4.38,23.66},{18.36,.59,11.03});
            Add(Envelope,Ivory,{0.,4.83,23.67},{18.13,.39,10.76});
            for(double S:{-1.,1.}){
                Bar(Envelope,Buff,{S*8.95,5.06,28.88},{0.,5.07,24.51},.15);
                Bar(Envelope,Buff,{S*8.95,5.06,18.42},{S*2.09,5.07,25.46},.15);
            }
            for(int K=0;K<5;++K){
                Add(Envelope,K%2?Navy:Coral,{-7.9+K*1.19,5.14,27.99},{.75,.16,.45},FRotator(22.,0.,0.));
                Add(Envelope,Navy,{-6.46+K*.43,5.12,20.73},{.21,.19,1.4-.14*(K%3)});
            }
            Disc(Envelope,Bronze,{0.,5.27,24.38},2.98,.43);
            Disc(Envelope,Coral,{0.,5.56,24.38},2.59,.39);
            Disc(Envelope,Gold,{0.,5.82,24.38},.89,.19);
            Add(OutSeal,Teal,{5.85,5.39,26.18},{3.57,.35,3.71});
            for(int I=0;I<3;++I)
                Bar(OutSeal,Ink,{3.21,5.66,25.83+.55*I},{8.41,5.66,25.21+.55*I},.16);
            Bar(BackSeal,Coral,{-7.21,5.86,25.14},{-2.2,5.86,22.6},.63);
            for(double S:{-1.,1.}){
                Bar(BackSeal,Coral,{-7.21,5.86,25.14},{-5.4+S*.72,5.86,24.1+S*1.42},.45);
                Add(Escrow,Steel,{S*2.3,5.59,28.14},{.76,1.3,3.01});
            }
            Add(Escrow,Ink,{0.,5.72,27.1},{6.88,1.31,1.52});
            Add(Escrow,Brass,{0.,6.48,27.05},{4.41,.34,.55});
            Add(ThroughCopy,Navy,{-.4,4.11,23.27},{17.73,.45,10.66},FRotator(-2.,0.,0.));
            Add(ThroughCopy,Blue,{.46,4.61,23.57},{17.53,.39,10.79},FRotator(2.,0.,0.));
            for(int K=0;K<4;++K)
                Add(ThroughCopy,Carbon,{-2.+.46*K,4.92,26.69-1.47*K},{10.-1.27*K,.23,.37});
            for(int K=0;K<8;++K)Disc(ThroughCopy,Navy,{-7.34+K*2.04,4.95,19.61},.39,.23);
            Disc(ThroughCopy,Carbon,{5.93,4.97,24.87},3.97,.3);
            Disc(ThroughCopy,Blue,{5.93,5.18,24.87},3.23,.21);
            Bar(ThroughCopy,Navy,{4.54,5.35,23.49},{7.24,5.35,26.22},.34);

            // The duplicate counterfoil is independent of the selector.
            // The lower punch follows the recorded impression, even when
            // the reader moves the carriage to inspect a different pocket.
            Add(Body,Slate,{0.,3.82,8.99},{65.38,10.48,8.46});
            Add(Body,Brass,{0.,9.17,9.11},{64.84,.42,8.02});
            Add(Body,Ink,{15.42,9.44,9.12},{32.12,.39,6.99});
            Notice=Caption(Body,{15.42,9.83,9.22},TEXT(""),3.31f,Warm);
            Add(Body,Buff,{-16.39,9.54,9.11},{29.36,.54,6.87});
            Add(Body,Ivory,{-16.39,9.87,9.12},{29.13,.34,6.61});
            for(int J=0;J<3;++J){
                const double X=-25.39+9.*J;
                Disc(Body,Buff,{X,10.12,9.16},3.28,.17);
                Disc(Body,Ivory,{X,10.22,9.16},2.73,.19);
                for(double S:{-1.,1.})
                    Add(Body,Bronze,{X+2.52*S,10.11,9.17},{1.,.19,.14});
            }
            for(int J=0;J<28;++J)for(double S:{-1.,1.})
                Add(Body,Bronze,{-30.+J,10.13,9.14+S*2.89},{.34,.19,.28});
            Disc(PunchMark,Bronze,{0.,10.39,9.16},3.55,.23);
            Disc(PunchMark,Ink,{0.,10.64,9.16},2.84,.35);
            Bar(PunchMark,Gold,{-1.1,10.87,8.14},{.05,10.87,7.84},.19);
            Add(Plunger,Bronze,{0.,9.94,14.46},{3.,3.93,1.41});
            Add(Plunger,Steel,{0.,11.48,13.63},{1.42,1.06,1.61});
            Add(Plunger,Ink,{0.,11.48,12.61},{2.24,1.67,.89});
            Add(Plunger,Pulse,{0.,11.48,12.02},{1.78,1.61,.34});

            // Vernier scale, brass handwheel and a return spring.
            Disc(Body,Ink,{-40.16,6.,22.28},13.69,4.5);
            Disc(Body,Bronze,{-40.16,8.32,22.28},12.8,.41);
            Disc(Body,Slate,{-40.16,8.66,22.28},11.31,.4);
            for(int J=0;J<32;++J){
                const double A=J*Turn/32.;
                Bar(Handwheel,Brass,Radial(A,5.29,0.),Radial(A+Turn/32.,5.29,0.),.84);
                if(J%8==0)Bar(Handwheel,Gold,{0.,0.,0.},Radial(A,5.29,0.),.73);
            }
            Disc(Handwheel,Steel,{0.,0.,0.},3.12,1.27);
            Disc(Handwheel,Ink,{0.,.99,0.},1.09,.87);
            Disc(Handwheel,Oak,{0.,2.07,4.91},1.84,4.12);
            Disc(Handwheel,Brass,{0.,4.25,4.91},1.9,.44);
            const FVector Hub(40.26,6.63,22.27);
            Disc(Body,Bronze,Hub-FVector(0.,2.4,0.),13.96,5.);
            Disc(Body,Gold,Hub,12.66,.49);
            Disc(Body,Ivory,Hub+FVector(0.,.43,0.),11.61,.51);
            for(int J=-10;J<=10;++J){
                const double A=Turn*.25+J*.131;
                Bar(Body,J< -6?Coral:Ink,Hub+Radial(A,J%5?4.52:3.95,.78),Hub+Radial(A,5.26,.78),.18);
            }
            Nodes[Meter]->SetRelativeLocation(Hub+FVector(0.,1.,0.));
            Bar(Meter,Coral,{0.,0.,-1.46},{0.,0.,4.28},.31);
            Disc(Meter,Ink,{0.,.1,0.},1.19,.44);

            // Each site retains its own evidence in the upper wing recesses.
            for(double S:{-1.,1.}){
                const double X=S*39.12;
                Disc(Body,Slate,{X,4.47,37.63},13.34,2.71);
                Disc(Body,Ink,{X,6.04,37.63},12.81,.71);
                for(int I=0;I<8;++I){
                    Add(Mail,I%2?Buff:Ivory,{X+S*.13*(I%3),6.79,34.64+.86*I},
                        {8.95+(I%4)*.33,.85,.66},FRotator(-1.4+.49*I,0.,0.));
                    Add(Mail,I%3?Teal:Coral,{X+S*3.,7.27,34.59+.89*I},{1.6,.22,.46});
                }
                Add(Mail,Oak,{X-S*2.,7.37,37.67},{.84,.69,8.72});
                Disc(Court,Brass,{X,6.81,37.63},10.47,.8);
                Disc(Court,Navy,{X,7.36,37.63},9.56,.45);
                for(int I=-2;I<=2;++I)
                    Add(Court,Gold,{X+1.28*I,7.77,37.63},{.67,.51,5.62-.74*I*I});
                const Group Reel=S<0?TapeLeft:TapeRight;
                Nodes[Reel]->SetRelativeLocation({X,7.,37.63});
                Disc(Reel,Carbon,{0.,0.,0.},11.42,1.21);
                Disc(Reel,Ink,{0.,.74,0.},10.18,.31);
                Disc(Reel,Steel,{0.,1.07,0.},9.37,.48);
                for(int J=0;J<5;++J)
                    Disc(Reel,Ink,Radial(J*Turn/5.,3.05,1.48),2.17,.35);
                Disc(Reel,Brass,{0.,1.77,0.},2.96,.62);
                Disc(Reel,Navy,{0.,2.1,0.},1.1,.29);
                Bar(Studio,Ink,{X,6.89,32.18},{S*28.4,6.89,38.41},.4);
                Disc(Studio,Steel,{S*28.4,6.89,38.41},1.69,1.48);
            }
            Bar(Studio,Ink,{-28.4,6.89,38.41},{28.4,6.89,38.41},.37);
            Accent=Paint[Pulse];
            Reading=Lamp(Body,{-24.,34.,51.},FLinearColor(1.f,.62f,.35f),105.f,121.f);
            Lamp(Body,{48.,19.,23.},FLinearColor(.26f,.67f,1.f),51.f,103.f);
            Cursor=Lamp(Shuttle,{0.,16.2,29.41},FLinearColor(1.f,.53f,.17f),8.f,30.f);
            for(auto* N:Nodes)N->SetVisibility(false,true);
            return true;
        }

        void Update(double Seconds,int Site,int Slot,int Pocket,int Decision,bool Gate)
        {
            if(!Rig)return;
            if(Site<0||Site>2||!std::isfinite(Seconds)){
                Show(0);
                Previous=-1;Last=-1.;Strike=-1.;
                return;
            }
            const int Index=FMath::Clamp(Slot,0,2);
            const int Recorded=Pocket>0&&Pocket<=3?Pocket:0;
            const int End=Decision>0&&Decision<=4?Decision:0;
            const bool Choosing=Gate&&!End;
            const bool Cut=Previous!=Site||Last<0.||Seconds<Last;
            const double To=22.*(Index-1);
            if(Cut){
                Rig->SetRelativeLocationAndRotation(Bench(Site),FRotator(0.,Site==1?180.:0.,0.));
                Origin=Travel=To;
                Start=Seconds-.5;
                Strike=-1.;
            }else{
                if(Index!=Notch){Origin=Travel;Start=Seconds;}
                if(Recorded!=Mark)Strike=Recorded?Seconds:-1.;
            }
            // Reopening a case displays the saved state immediately. A new
            // punch on the same visit completes a short downstroke and return.
            const double U=Ease((Seconds-Start)/.29);
            Travel=Origin+(To-Origin)*U;
            const double Hit=Strike<0.?0.:std::sin(3.141592653589793*Ease((Seconds-Strike)/.31));
            const double Offset=Choosing ? .21*std::sin(Seconds*4.2):0.;
            const FVector Carrier(Travel,0.,0.);
            for(Group G:{Shuttle,Envelope,ThroughCopy,OutSeal,BackSeal,Escrow})
                Nodes[G]->SetRelativeLocation(Carrier);
            Nodes[RackKey]->SetRelativeLocation(Carrier+FVector(0.,0.,Offset));
            Nodes[Handwheel]->SetRelativeLocationAndRotation({-40.16,9.36,22.28},FRotator(-6.4*Travel,0.,0.));
            Nodes[Meter]->SetRelativeRotation(FRotator(Travel*2.12-8.92*Hit+Offset*4.,0.,0.));
            const double Hole=-25.39+9.*(Recorded?Recorded-1:Index);
            Nodes[Plunger]->SetRelativeLocation({Recorded?Hole:-16.39+Travel*9./22.,0.,-2.98*Hit});
            Nodes[PunchMark]->SetRelativeLocation({Hole,0.,0.});
            if(Site==2){
                Nodes[TapeLeft]->SetRelativeRotation(FRotator(std::fmod(-Seconds*43.,360.),0.,0.));
                Nodes[TapeRight]->SetRelativeRotation(FRotator(std::fmod(-Seconds*61.,360.),0.,0.));
            }

            const bool Sent=Site==2&&End==1,Returned=Site==0&&End==2;
            const bool Held=Site==1&&End==3,CopyHere=Site!=0&&End==4;
            const auto Bit=[](Group G){return 1u<<int(G);};
            unsigned Active=Bit(Body)|Bit(Shuttle)|Bit(Plunger)|Bit(Handwheel)|Bit(Meter);
            Active|=Site==0?Bit(Mail):Site==1?Bit(Court):Bit(Studio)|Bit(TapeLeft)|Bit(TapeRight);
            if(Choosing)Active|=Bit(RackKey);
            if(Recorded&&(Strike<0.||Seconds-Strike>=.145))Active|=Bit(PunchMark);
            if(!End||Sent||Returned||Held)Active|=Bit(Envelope);
            if(Sent)Active|=Bit(OutSeal);
            if(Returned)Active|=Bit(BackSeal);
            if(Held)Active|=Bit(Escrow);
            if(CopyHere)Active|=Bit(ThroughCopy);
            Show(Active);

            if(Cut||Index!=Notch||Recorded!=Mark||End!=Result||Choosing!=WasGate){
                const TCHAR* Status=Sent?TEXT("DELIVERED"):Returned?TEXT("RETURNED"):
                    Held?TEXT("ON HOLD"):CopyHere?TEXT("COPY"):End?TEXT("EMPTY"):
                    Choosing?TEXT("SELECT"):Recorded?TEXT("PUNCHED"):TEXT("READY");
                if(Wording!=Status){Wording=Status;Notice->SetText(FText::FromString(Wording));}
                const FLinearColor Tone=Returned?FLinearColor(1.f,.13f,.04f):
                    Held?FLinearColor(1.f,.56f,.15f):CopyHere?FLinearColor(.31f,.75f,1.f):
                    Sent?FLinearColor(.29f,.91f,.64f):End?FLinearColor(.23f,.31f,.33f):
                    Index==0?FLinearColor(.97f,.52f,.13f):Index==1?FLinearColor(.21f,.83f,.64f):
                    FLinearColor(.33f,.69f,1.f);
                if(Accent)Accent->SetVectorParameterValue(TEXT("Color"),Tone);
                Cursor->SetLightColor(Tone);
                Reading->SetLightColor(Site==0?FLinearColor(1.f,.64f,.39f):
                    Site==1?FLinearColor(.84f,.89f,1.f):FLinearColor(.54f,.83f,1.f));
            }
            Cursor->SetIntensity(Choosing?float(9.+6.*Offset):End?3.f:6.f);
            Previous=Site;Notch=Index;Mark=Recorded;Result=End;WasGate=Choosing;Last=Seconds;
        }
    };
}
