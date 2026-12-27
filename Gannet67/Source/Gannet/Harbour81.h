#pragma once
#include "CoreMinimal.h"
#include "Components/AudioComponent.h"
#include "Components/InstancedStaticMeshComponent.h"
#include "Components/PointLightComponent.h"
#include "Components/TextRenderComponent.h"
#include "Engine/StaticMesh.h"
#include "GameFramework/Pawn.h"
#include "Materials/MaterialInstanceDynamic.h"
#include "Sound/SoundWave.h"
#include "UObject/StrongObjectPtr.h"
#include <cmath>

// One stationary wharf and a separately moving set of components.
// World coordinates are centimetres relative to the common Gannet origin.
// The pedestrian footprint and rail limits live in Service67 and Guide68.
namespace Harbour81
{
    inline double Blend(double X)
    {
        const double U=FMath::Clamp(X,0.,1.);
        return U*U*(3.-2.*U);
    }
    inline double Berth(int Decision){return Decision==1?1535.:Decision==2?2970.:1970.;}

    class Scene
    {
        enum Tone {Pitch,Slate,Concrete,Galvanized,Sea,Mist,Teal,Bronze,Orange,White,Rubber,
                   Glass,Blue,Red,Cork,Brass,Gold,Black,Total};
        enum Cluster {Wharf,Hull,Glints,MaxGroups};
        USceneComponent* ClusterRoot[MaxGroups]{};
        UPointLightComponent *Indicator[3]{},*Mast=nullptr,*Window=nullptr;
        UAudioComponent* Receiver=nullptr;
        TStrongObjectPtr<USoundWave> Cues[3];
        double Last=-1.,Changed=0.,From=1970.,Current=1970.;
        int Prev=-1,Selected=-1;
        bool Seen=true;
    public:
        double WaterlineY() const{return Current;}
        void ResetReceiver(){
            if(Receiver)Receiver->Stop();
            Selected=-1;
        }
        bool Build(APawn* Owner)
        {
            if(ClusterRoot[Wharf])return true;
            if(!Owner||!Owner->GetRootComponent())return false;
            auto* Box=LoadObject<UStaticMesh>(nullptr,TEXT("/Engine/BasicShapes/Cube.Cube"));
            auto* Disc=LoadObject<UStaticMesh>(nullptr,TEXT("/Engine/BasicShapes/Cylinder.Cylinder"));
            if(!Box||!Disc)return false;
            const auto Bind=[&](USceneComponent* Part,USceneComponent* Parent){
                Owner->AddInstanceComponent(Part);
                Part->SetMobility(EComponentMobility::Movable);
                Part->SetupAttachment(Parent);
            };
            for(int I=0;I<MaxGroups;++I){
                auto* Part=NewObject<USceneComponent>(Owner);
                Bind(Part,Owner->GetRootComponent());
                Part->RegisterComponent();
                ClusterRoot[I]=Part;
            }
            // Keep a single draw group per finish, primitive and moving frame.
            UInstancedStaticMeshComponent* Pools[MaxGroups][Total][2]{};
            UMaterialInstanceDynamic* Paint[Total]{};
            const FLinearColor Swatches[Total]={
                {.013f,.024f,.033f},{.08f,.136f,.153f},{.21f,.218f,.188f},
                {.39f,.47f,.48f},{.006f,.047f,.066f},{.113f,.251f,.28f},
                {.035f,.205f,.179f},{.37f,.141f,.036f},{.792f,.187f,.029f},
                {.795f,.692f,.481f},{.009f,.014f,.018f},{.021f,.082f,.11f},
                {.12f,.551f,.74f},{.65f,.044f,.017f},{.383f,.206f,.106f},
                {.669f,.381f,.117f},{1.f,.647f,.18f},{.007f,.011f,.014f}
            };
            const auto Add=[&](Cluster Frame,Tone Tint,FVector P,FVector Size,FRotator R=FRotator::ZeroRotator,bool Round=false){
                auto*& Batch=Pools[Frame][Tint][int(Round)];
                if(!Batch){
                    Batch=NewObject<UInstancedStaticMeshComponent>(Owner);
                    Bind(Batch,ClusterRoot[Frame]);
                    Batch->SetStaticMesh(Round?Disc:Box);
                    Batch->SetCollisionEnabled(ECollisionEnabled::NoCollision);
                    Batch->SetCanEverAffectNavigation(false);
                    Batch->SetCastShadow(Frame!=Glints&&Tint!=Sea);
                    if(!Paint[Tint]){
                        Paint[Tint]=Batch->CreateDynamicMaterialInstance(0);
                        if(Paint[Tint])Paint[Tint]->SetVectorParameterValue(TEXT("Color"),Swatches[Tint]);
                    }else Batch->SetMaterial(0,Paint[Tint]);
                    Batch->RegisterComponent();
                }
                Batch->AddInstance(FTransform(R,P,Size*.01));
            };
            const auto Post=[&](Cluster Frame,Tone Tint,FVector P,double D,double H){
                Add(Frame,Tint,P,FVector(D,D,H),FRotator::ZeroRotator,true);
            };
            const auto Beam=[&](Cluster Frame,Tone Tint,FVector A,FVector B,double D){
                const FVector AB=B-A;
                Add(Frame,Tint,(A+B)*.5,FVector(AB.Size(),D,D),AB.Rotation());
            };
            const auto Lamp=[&](Cluster Frame,FVector P,FLinearColor Tint,float Watts,float Reach){
                auto* Light=NewObject<UPointLightComponent>(Owner);
                Bind(Light,ClusterRoot[Frame]);
                Light->SetRelativeLocation(P);Light->SetLightColor(Tint);
                Light->SetCastShadows(false);Light->SetAttenuationRadius(Reach);
                Light->SetIntensity(Watts);Light->RegisterComponent();
                return Light;
            };
            const auto Tag=[&](Cluster Frame,FVector P,const TCHAR* Words,float Height){
                auto* Part=NewObject<UTextRenderComponent>(Owner);
                Bind(Part,ClusterRoot[Frame]);
                Part->SetRelativeLocationAndRotation(P,FRotator(0,-90,0));
                Part->SetCollisionEnabled(ECollisionEnabled::NoCollision);
                Part->SetCanEverAffectNavigation(false);
                Part->SetHorizontalAlignment(EHorizTextAligment::EHTA_Center);
                Part->SetVerticalAlignment(EVerticalTextAligment::EVRTA_TextCenter);
                Part->SetWorldSize(Height);Part->SetTextRenderColor(FColor(255,223,167));
                Part->SetText(FText::FromString(Words));Part->RegisterComponent();
            };
            const FLinearColor Warm(1.f,.45f,.133f),Cold(.25f,.75f,1.f);
            // The west end meets the last 105 m of the old street at Z=0.
            Add(Wharf,Slate,{11870,-182.5,-32},{2740,365,64});
            Add(Wharf,Slate,{12550,595,-32},{1380,1190,64});
            // Continue the flat quay beyond the gantry to No. 14. The
            // incoming street, old rail and pier share the same datum.
            Add(Wharf,Slate,{13550,-182.5,-32},{620,365,64});
            for(int I=0;I<8;++I){
                const double X=13278.75+I*77.5;
                Add(Wharf,I%3?Concrete:Slate,{X,-181,.13},{76.3,351,.26});
                if(I%2)Add(Wharf,White,{X,-321,.41},{54,5,.26});
            }
            for(int I=0;I<11;++I)
                Add(Wharf,I==0||I==10?Brass:Pitch,{13580.,-85.+I*7.5,.42},{156,4.6,.32});
            Lamp(Wharf,{13580.,-93.,246.},Warm,435,225);
            for(int I=0;I<34;I++){
                const double X=10540.+80.5*I;
                Add(Wharf,I%3?Concrete:Slate,{X,-181,.13},{79.3,351,.26});
                if(I%2)Add(Wharf,White,{X,-321,.41},{58,5,.26});
                if(I<17)for(int J=0;J<7;J++){
                    const double Y=86.+J*169.;
                    Add(Wharf,(I+J)%4?Slate:Concrete,{11901.+80.5*I,Y,.19},{79.,167.,.38});
                }
            }
            const auto Rail=[&](FVector A,FVector B,int N,bool ShareStart=false,bool ShareEnd=false){
                for(double Z:{53.,104.}){
                    const FVector H(0,0,Z);Beam(Wharf,Galvanized,A+H,B+H,6.);
                }
                // Joined spans share uprights at the corners.
                for(int I=ShareStart?1:0;I<=N-int(ShareEnd);++I){
                    const FVector P=A+(B-A)*(double(I)/N);
                    Post(Wharf,Pitch,P+FVector(0,0,54),8,108);
                    if(I%3==0)Post(Wharf,Orange,P+FVector(0,0,109),10.,5.);
                }
            };
            Rail({10506,-357,0},{13230,-357,0},16);
            // Keep the original end posts. Only the two central uprights
            // and the rail across the doorway of apartment 12 are removed.
            Rail({10506,-8,0},{10961,-8,0},3);
            Rail({11416,-8,0},{11871,-8,0},3);
            for(double Z:{53.,104.}){
                Beam(Wharf,Galvanized,{10961,-8,Z},{11064,-8,Z},6.);
                Beam(Wharf,Galvanized,{11336,-8,Z},{11416,-8,Z},6.);
            }
            Rail({11871,-8,0},{11871,1181,0},8,true,true);
            // The old eastern return now starts at the listening platform.
            // Leave a 250 cm gap between uprights at the sliding entrance.
            Rail({13230,-8,0},{13230,1181,0},7,false,true);
            Rail({13230,-357,0},{13860,-357,0},4,true);
            // A continuous three-metre footway now leads to the east depot.
            Rail({13860,-357,0},{13860,-328,0},1,true);
            Rail({13860,-38,0},{13860,-8,0},1,true);
            Rail({13230,-8,0},{13455,-8,0},2,true);
            Rail({13705,-8,0},{13860,-8,0},1,false,true);
            Add(Wharf,Pitch,{13321,-22,74},{123,9,43});
            Add(Wharf,Teal,{13321,-27,74},{115,2,35});
            Tag(Wharf,{13321,-29,74},TEXT("NO. 14"),13.f);
            // Cab 119 opens a two metre gap in the wharf railing.
            Rail({11871,1181,0},{12278,1181,0},3);
            Rail({12502,1181,0},{12704,1181,0},2);
            // Open the two rails to the hospital bridge. Keep the listening
            // post on solid rail and give its visitor room beside the bollard.
            Rail({12966,1181,0},{13230,1181,0},2);
            for(int X:{12100,13070}){
                Post(Wharf,Black,{double(X),1040,17},59,34);
                Post(Wharf,Orange,{double(X),1040,40},40,37);
                Post(Wharf,Galvanized,{double(X),1040,64},53,13);
            }
            for(int I=0;I<10;++I){
                const double X=11936.+I*136.;
                if(X>12120.&&X<12660.)continue;
                Add(Wharf,Rubber,{X,1195,-107},{36,28,205});
                Add(Wharf,Brass,{X,1208,-28},{37,4,11});
                if(I%2==0)Post(Wharf,Pitch,{X,1102,-210},51,330);
            }
            for(int I=0;I<7;I++){
                const double X=10565.+I*489.;
                Post(Wharf,Slate,{X,-353,237},11,475);
                Beam(Wharf,Galvanized,{X,-353,461},{X,-274,519},8.);
                Add(Wharf,White,{X,-248,517},{32,80,14});
                Lamp(Wharf,{X,-231,495},I%2?Warm:Cold,3980,718);
            }
            Add(Wharf,Pitch,{11842,329,209},{19,310,501});
            for(int I=0;I<9;I++)
                Add(Wharf,I%2?Teal:Bronze,{11853,329,57.+I*41.},{6,307,39});
            // East Quay gantry. Feet sit beyond the rails on driven piles.
            for(double X:{11838.,13270.}){
                for(double Y:{315.,983.}){
                    Post(Wharf,Pitch,{X,Y,-79},76,392);
                    Add(Wharf,Orange,{X,Y,588},{49,55,1110});
                    for(int K=0;K<6;K++)
                        Add(Wharf,Slate,{X,Y,145.+174.*K},{52,59,21});
                }
                Beam(Wharf,Orange,{X,315,315},{X,983,1061},25);
                Beam(Wharf,Bronze,{X,315,1061},{X,983,315},25);
                Add(Wharf,Orange,{X,648,1110},{113,788,92});
                Lamp(Wharf,{X,648,593},X<12000.?Cold:Warm,5880,1100);
            }
            for(double Y:{315.,983.}){
                for(double Z:{1124.,1275.})Beam(Wharf,Orange,{11820,Y,Z},{13300,Y,Z},37);
                for(int J=0;J<10;J++)
                    Beam(Wharf,Bronze,{11840.+143.*J,Y,J%2?1275.:1124.},{11983.+143.*J,Y,J%2?1124.:1275.},16);
            }
            Add(Wharf,Pitch,{12465,288,1195},{615,25,115});
            Tag(Wharf,{12465,270,1195},TEXT("EAST QUAY    /    06"),43);
            // Tide basin and glints. Keep this surface under both the wharf
            // and the hull. Reflections move independently of the tide.
            Add(Wharf,Sea,{15500,3200,-220},{10100,7500,19});
            for(int I=0;I<112;I++){
                const double X=11380.+std::fmod(321.7*I,4095.),Y=1210.+std::fmod(173.3*I,3123.);
                Add(Glints,I%7?Mist:Slate,{X,Y,-205},{18.+I%9*11.,2.+I%5,.72},FRotator(0,(I%11)*.99-5.,0));
            }
            for(int I=0;I<23;++I){
                const double X=11000.+I*398.;
                const double H=1211.+std::fmod(541.*I,2267.);
                Add(Wharf,I%3?Pitch:Slate,{X,6210,H*.5-315.},{377,1000,H});
                for(int J=0;J<8;++J)for(int K=0;K<5;++K)
                    if((I*31+J*137+K*5)%9<3)Add(Wharf,(I+J)%4?Mist:Gold,
                        {X-136.+K*62.,5700,98.+J*102.},{41,11,26});
            }
            // Listening box carried by the handrail. Three contacts are
            // distinct both in silhouette and in the HUD for silent play.
            Add(Wharf,Teal,{13147,1188,133},{115,29,66});
            Add(Wharf,Bronze,{13147,1173,133},{108,5,60});
            Add(Wharf,Black,{13147,1170,133},{103,3,56});
            Add(Wharf,Slate,{13147,1180,168},{126,52,5});
            Tag(Wharf,{13147,1167,155},TEXT("SHORE    /    06"),7);
            const TCHAR* Names[]={TEXT("KEEL"),TEXT("BELL"),TEXT("VOICE")};
            for(int I=0;I<3;++I){
                const double X=13115.+I*32.;
                for(int Ring=0;Ring<3;++Ring)Add(Wharf,Ring==1?Black:Brass,{X,1167.-Ring*1.6,134},
                    {22.-Ring*4.,22.-Ring*4.,3.1},FRotator(0,0,90),true);
                Add(Wharf,I==1?Orange:Teal,{X,1160,134},{4,9,14},FRotator(I*27.-34.,0,0));
                Tag(Wharf,{X,1167,115},Names[I],5.6f);
                Indicator[I]=Lamp(Wharf,{X,1158,144},I==1?Warm:Cold,0,28);
            }

            // Riveted pilot launch. Chine strips taper separately to an
            // angled stem. Hull, glass, fenders and lamps move as one.
            Add(Hull,Pitch,{-72,0,2},{935,297,104});
            for(int I=0;I<18;++I){
                const double X=-567.+I*66.;
                const double Half=I<13?166.-FMath::Max(0.,2.-I)*9.:166.-(I-12)*28.;
                Add(Hull,Teal,{X,0,46},{66.6,Half*2,72});
                Add(Hull,Bronze,{X,0,78},{66.5,Half*2+8,13});
                Add(Hull,Cork,{X,0,87},{66.5,Half*2,7});
                for(double D:{-1.,1.}){
                    Add(Hull,White,{X,D*(Half+1.5),59},{66.,4,9});
                    Add(Hull,Rubber,{X,D*(Half+6),76},{67,13,15});
                    if(I%2==0)Post(Hull,Galvanized,{X,D*(Half-8),128},3.8,81);
                    if(I>0){
                        const double Before=I<14?166.-FMath::Max(0.,3.-I)*9.:Half+28.;
                        Beam(Hull,Galvanized,{X-66.,D*(Before-8),167},{X,D*(Half-8),167},4.);
                    }
                    if(I%3==0&&I<14){
                        Post(Hull,Rubber,{X,D*(Half+16),27},34,81);
                        Post(Hull,Orange,{X,D*(Half+16),62},36,9);
                        Beam(Hull,Black,{X,D*(Half-8),167},{X,D*(Half+16),68},3.);
                    }
                }
            }
            Add(Hull,Teal,{-33,0,149},{551,242,119});
            Add(Hull,White,{-33,0,213},{570,258,17});
            Add(Hull,Pitch,{-33,0,247},{524,221,62});
            Add(Hull,White,{-33,0,288},{625,272,19});
            Add(Hull,Teal,{-33,0,300},{634,279,7});
            for(double D:{-1.,1.}){
                for(int I=0;I<6;++I){
                    const double X=-251.+87.*I;
                    Add(Hull,Glass,{X,111.5*D,248},{79,6,56});
                    Add(Hull,White,{X+43.,112.*D,249},{7,10,68});
                    Beam(Hull,Galvanized,{X-31.,116.*D,221},{X+23.,116.*D,226},2.);
                }
                for(int I=0;I<5;++I){
                    const double X=-220.+85.*I;
                    Add(Hull,Brass,{X,D*122.,159},{38,38,5},FRotator(0,0,90),true);
                    Add(Hull,Glass,{X,D*125.,159},{30,30,3},FRotator(0,0,90),true);
                }
                Add(Hull,Orange,{-427.,65.*D,112},{122,85,39});
                Add(Hull,Rubber,{-427.,65.*D,134},{124,88,7});
                for(double X:{-465.,-390.})Add(Hull,Galvanized,{X,65.*D,139},{6,89,4});
                for(int J=0;J<5;++J)Add(Hull,White,{319.,D*57.,95.+J*10.},{32,87,5});
                for(int J=0;J<4;++J)Post(Hull,Bronze,{-540.+J*41.,D*126.,98.},9,25);
            }
            Add(Hull,White,{-380,0,182},{55,50,174},FRotator(7,0,0));
            Add(Hull,Pitch,{-390,0,282},{64,59,32},FRotator(7,0,0));
            Post(Hull,Slate,{37,0,379},12,155);
            Beam(Hull,White,{-68,0,396},{131,0,396},9);
            Beam(Hull,Slate,{-277,90,300},{37,0,449},2.6);
            Beam(Hull,Slate,{235,96,300},{37,0,449},2.6);
            Post(Hull,Red,{37,0,467},19,23);
            Post(Hull,Gold,{99,-92,318},20,37);
            Add(Hull,Pitch,{194,-123,161},{67,5,77});
            Tag(Hull,{194,-127,160},TEXT("6"),63);
            Tag(Hull,{-78,-126,186},TEXT("HARBOUR   SERVICE"),14);
            Mast=Lamp(Hull,{37.,-6.,486.},Warm,510,205);
            Window=Lamp(Hull,{-41.,-139.,253.},Warm,917,289);
            Lamp(Hull,{149.,34.,337.},Cold,723,249);
            ClusterRoot[Hull]->SetRelativeLocation({14800,1970,-209.5});
            const TCHAR* FX[]={TEXT("FX_Keel"),TEXT("FX_Bell"),TEXT("FX_Tube")};
            for(int I=0;I<3;++I){
                const FString Path=FString::Printf(TEXT("/Game/Ebb/Sounding81/Sound/%s.%s"),FX[I],FX[I]);
                Cues[I].Reset(LoadObject<USoundWave>(nullptr,*Path,nullptr,LOAD_NoWarn|LOAD_Quiet));
            }
            Receiver=NewObject<UAudioComponent>(Owner);
            Owner->AddInstanceComponent(Receiver);
            Receiver->SetupAttachment(Owner->GetRootComponent());
            Receiver->SetAutoActivate(false);Receiver->SetVolumeMultiplier(.39f);
            Receiver->RegisterComponent();
            return true;
        }

        void Update(double Seconds,double X,double Y,bool OnFootAtStreet,int Decision,int Band,bool Listening,bool Dial)
        {
            if(!ClusterRoot[Wharf])return;
            const bool Close=OnFootAtStreet&&std::abs(X-13147.)<225.&&std::abs(Y-995.)<210.;
            const int Next=Listening&&Dial&&Close&&Band>=0&&Band<3?Band:-1;
            if(Selected!=Next){
                Selected=Next;
                Receiver->Stop();
                if(Next>=0&&Cues[Next].Get()){
                    Receiver->SetSound(Cues[Next].Get());
                    Receiver->Play();
                }
            }
            const bool Visible=X>1200.||Listening;
            if(Visible!=Seen){
                Seen=Visible;
                for(auto* Node:ClusterRoot)Node->SetVisibility(Visible,true);
            }
            if(!Visible){Last=-1.;return;}
            const bool Cut=Last<0.||Seconds<Last;
            if(Cut||Prev!=Decision){
                From=Cut?Berth(Decision):Current;
                Prev=Decision;Changed=Seconds;
            }
            Last=Seconds;
            const double U=Blend((Seconds-Changed)/(Decision==2?9.2:5.7));
            Current=From+(Berth(Decision)-From)*U;
            const double Bob=4.3*std::sin(1.61*Seconds)+1.8*std::sin(2.42*Seconds);
            const double Roll=1.35*std::sin(1.42*Seconds+.56);
            ClusterRoot[Hull]->SetRelativeLocationAndRotation(
                FVector(14800.+16.*std::sin(.32*Seconds),Current+7.*std::sin(.94*Seconds),-209.5+Bob),
                FRotator(.59*std::sin(1.17*Seconds),.82*std::sin(.31*Seconds),Roll));
            ClusterRoot[Glints]->SetRelativeLocation(FVector(11.*std::sin(.3*Seconds),22.*std::sin(.77*Seconds),.53*Bob));
            const double Phase=std::fmod(Seconds,3.6);
            const bool Pulse=Phase<.22||(Phase>.49&&Phase<.72)||(Phase>1.56&&Phase<1.77);
            Mast->SetIntensity(Decision==3?(Pulse?4820.f:10.f):Decision==4?0.f:510.f);
            Window->SetIntensity(Decision==4?0.f:Decision==2?120.f:Decision==1?2730.f:917.f);
            for(int I=0;I<3;++I)Indicator[I]->SetIntensity(I==Band&&Decision>=0?(Listening?37.f:12.f):0.f);
        }
    };
}
