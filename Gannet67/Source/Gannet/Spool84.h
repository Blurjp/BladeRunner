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

// The north-facing tailor's flat on the quay. Distances are centimetres
// in the Gannet root frame. +Y leads from the entry to the cutting light.
namespace Spool84
{
    inline FVector Door(){return FVector(13580.,-8.,0.);}

    inline void Frame(int Site,bool Clean,FVector& Eye,FVector& Target,float& Fov)
    {
        // A parallel displacement clears the right-hand dialogue panel.
        // The last camera stays beyond the near corner of the sewing table.
        const FVector Focus=Site==0?FVector(-139.,124.,129.):
            Site==1?FVector(164.,338.,153.):Site==2?FVector(-135.,565.,123.):
            FVector(0.,832.,136.);
        const FVector View=Site==0?FVector(104.,0.,11.):
            Site==1?FVector(-133.,0.,6.):Site==2?FVector(151.,0.,38.):
            FVector(0.,-177.,19.);
        const FVector Shift=Site==0?FVector(0.,-46.,0.):
            Site==1?FVector(0.,59.,0.):Site==2?FVector(0.,-59.,0.):
            FVector(-77.,0.,0.);
        Target=Door()+Focus+(Clean?FVector::ZeroVector:Shift);
        // Keep the eye centred on the cutout when the near blades move.
        Eye=(Site==3?Door()+Focus:Target)+View;
        Fov=Clean?(Site==0?65.f:Site==1?68.f:Site==2?65.f:70.f):(Site==3?94.f:84.f);
    }

    class Scene
    {
        enum Group { Room, LeafA, LeafB, Letter, SignalBulb, Palm, Beads, Needle,
                     Pulley, Filament, GoldBulb, CoatBulb, Carrier, Blind0, Blind1,
                     Blind2, Drips, GroupCount };
        enum Tone { Ink, Carbon, Lead, Zinc, Sea, Pine, Jade, Mist, Stone, Cream,
                    White, Oak, Cedar, Walnut, Tan, Copper, Brass, Gold, Rust, Red,
                    Indigo, Blue, Claret, Rose, Ice, Amber, Vermilion, Nacre, Print,
                    Cloth0, Cloth1, Cloth2, FinishCount };
        enum Shape { Brick, Cylinder, Ball, ShapeCount };
        USceneComponent* Nodes[GroupCount]{};
        UMaterialInstanceDynamic *Silver=nullptr,*Trace=nullptr,*Linen[3]{};
        UPointLightComponent *Ruby=nullptr,*Coat=nullptr,*Sewing=nullptr,*Scanner=nullptr;
        unsigned Visible=0;
        double Last=-1.,Started=0.,Original=0.,Carriage=0.,Fog=0.,Drive=0.;
        int Previous=-1,Destination=-1;

        static double Ease(double Value)
        {
            const double K=FMath::Clamp(Value,0.,1.);
            return K*K*(3.-2.*K);
        }
        static unsigned Bit(Group G){return 1u<<int(G);}
        void Show(unsigned Mask)
        {
            const unsigned Changed=Mask^Visible;
            for(int I=0;I<GroupCount;++I)if(Changed&(1u<<I))
                Nodes[I]->SetVisibility((Mask&(1u<<I))!=0,true);
            Visible=Mask;
        }

        // Batch equal finishes under each moving frame. The capsule uses
        // the shared street guide's furniture footprints, never mesh hulls.
        struct Workshop
        {
            APawn* Owner;
            USceneComponent** Parts;
            UStaticMesh* Meshes[ShapeCount];
            UInstancedStaticMeshComponent* Pool[GroupCount][FinishCount][ShapeCount]{};
            UMaterialInstanceDynamic* Paint[FinishCount]{};
            const FLinearColor Palette[FinishCount]={
                {.008f,.011f,.014f},{.026f,.032f,.035f},{.082f,.119f,.134f},{.39f,.457f,.46f},
                {.014f,.074f,.096f},{.019f,.127f,.126f},{.059f,.238f,.204f},{.278f,.474f,.441f},
                {.385f,.324f,.246f},{.744f,.618f,.422f},{.95f,.832f,.72f},
                {.267f,.115f,.051f},{.198f,.064f,.027f},{.076f,.024f,.015f},{.508f,.291f,.141f},
                {.404f,.15f,.055f},{.561f,.257f,.067f},{.853f,.568f,.199f},
                {.253f,.041f,.014f},{.64f,.039f,.016f},{.012f,.046f,.107f},{.08f,.218f,.334f},
                {.121f,.013f,.023f},{.369f,.097f,.061f},
                {.371f,.818f,1.48f},{1.78f,.864f,.22f},{2.1f,.022f,.009f},
                {.196f,.398f,.462f},{.092f,.172f,.182f},
                {.65f,.501f,.316f},{.65f,.501f,.316f},{.65f,.501f,.316f}
            };
            void Bind(USceneComponent* Part,Group G)
            {
                Owner->AddInstanceComponent(Part);
                Part->SetMobility(EComponentMobility::Movable);
                Part->SetupAttachment(Parts[G]);
            }
            void Add(Group G,Tone T,FVector P,FVector Size,FRotator R=FRotator::ZeroRotator,Shape S=Brick)
            {
                auto*& Batch=Pool[G][T][S];
                if(!Batch){
                    Batch=NewObject<UInstancedStaticMeshComponent>(Owner);
                    Bind(Batch,G);
                    Batch->SetStaticMesh(Meshes[S]);
                    Batch->SetCollisionEnabled(ECollisionEnabled::NoCollision);
                    Batch->SetCanEverAffectNavigation(false);
                    Batch->SetCastShadow(G==Room&&(T==Carbon||T==Oak||T==Pine));
                    if(!Paint[T]){
                        Paint[T]=Batch->CreateDynamicMaterialInstance(0);
                        if(Paint[T])Paint[T]->SetVectorParameterValue(TEXT("Color"),Palette[T]);
                    }else Batch->SetMaterial(0,Paint[T]);
                    Batch->RegisterComponent();
                }
                Batch->AddInstance(FTransform(R,P,Size*.01));
            }
            void Box(Tone T,FVector P,FVector Size,FRotator R=FRotator::ZeroRotator)
            {Add(Room,T,P,Size,R);}
            void Orb(Tone T,FVector P,FVector Size,FRotator R=FRotator::ZeroRotator)
            {Add(Room,T,P,Size,R,Ball);}
            void Post(Tone T,FVector P,double D,double H)
            {Add(Room,T,P,{D,D,H},FRotator::ZeroRotator,Cylinder);}
            void Coin(Group G,Tone T,FVector P,double D,double Depth,bool Side=false)
            {Add(G,T,P,{D,D,Depth},Side?FRotator(90.,0.,0.):FRotator(0.,0.,90.),Cylinder);}
            void Rod(Tone T,FVector A,FVector B,double Size,Group G=Room)
            {
                const FVector V=B-A;
                Add(G,T,(A+B)*.5,{V.Size(),Size,Size},V.Rotation());
            }
            UPointLightComponent* Lamp(FVector P,FLinearColor Tint,float Power,float Range)
            {
                auto* L=NewObject<UPointLightComponent>(Owner);
                Bind(L,Room);L->SetRelativeLocation(P);
                L->SetLightColor(Tint);L->SetCastShadows(false);
                L->SetAttenuationRadius(Range);L->SetIntensity(Power);L->RegisterComponent();
                return L;
            }
            void Label(Group G,FVector P,const TCHAR* Words,float Size,double Yaw=-90.,
                       FColor Tint=FColor(255,220,168))
            {
                auto* C=NewObject<UTextRenderComponent>(Owner);
                Bind(C,G);C->SetRelativeLocationAndRotation(P,FRotator(0.,Yaw,0.));
                C->SetHorizontalAlignment(EHorizTextAligment::EHTA_Center);
                C->SetVerticalAlignment(EVerticalTextAligment::EVRTA_TextCenter);
                C->SetTextRenderColor(Tint);C->SetWorldSize(Size);
                C->SetText(FText::FromString(Words));
                C->SetCollisionEnabled(ECollisionEnabled::NoCollision);
                C->SetCanEverAffectNavigation(false);C->RegisterComponent();
            }
        };


        static void Shell(Workshop& W)
        {
            constexpr double Pi=3.141592653589793;
            W.Box(Carbon,{0.,454.,-18.},{456.,892.,35.});
            W.Box(Brass,{0.,0.,.03},{199.8,16.,.51});
            for(double S:{-1.,1.}){
                for(double D:{40.,453.,864.}){
                    W.Post(Carbon,{176.*S,D,-136.},39.,241.);
                    W.Post(Copper,{176.*S,D,-66.},43.,8.);
                }
                W.Box(Stone,{220.*S,450.,160.},{16.,916.,320.});
                W.Box(Sea,{212.*S,450.,53.},{1.,884.,106.});
                for(double Z:{8.,105.,283.})
                    W.Box(Z==105.?Brass:Walnut,{S*211.4,450.,Z},{1.,884.,Z==105.?2.:13.});
                for(int J=0;J<14;++J)
                    W.Box(Pine,{S*211.3,36.+62.*J,51.},{1.,56.,78.});
                W.Box(Pine,{160.*S,0.,160.},{120.,16.,320.});
                W.Box(Claret,{160.*S,-8.1,142.},{102.,2.,243.});
                for(int K=0;K<9;++K){
                    W.Box(K%2?Pine:Sea,{S*(115.+11.4*K),-10.,150.},{9.4,2.,222.});
                    W.Box(Brass,{S*(115.+11.4*K),-11.3,170.},{1.1,.84,117.});
                }
                W.Box(Carbon,{S*160.,-13.,178.},{71.,6.,92.});
                W.Box(Brass,{S*160.,-16.3,178.},{65.,1.5,86.});
                W.Box(Sea,{S*160.,-17.1,178.},{61.,1.5,82.});
                W.Label(Room,{S*160.,-18.2,180.},S<0.?TEXT("14"):TEXT("HEMS"),S<0.?39.f:15.f);
                W.Box(Amber,{S*160.,-20.,211.},{46.,2.3,2.8});
                const Group Leaf=S<0.?LeafA:LeafB;
                W.Add(Leaf,Sea,{0.,0.,118.},{99.8,5.,236.});
                W.Add(Leaf,Walnut,{0.,.1,119.},{84.,6.,210.});
                W.Add(Leaf,Blue,{0.,0.,165.},{76.,6.9,92.});
                for(int I=0;I<9;++I)
                    W.Add(Leaf,Pine,{(I-4)*8.85,0.,165.},{1.7,7.3,93.});
                for(double Z:{20.,103.,119.,212.})
                    W.Add(Leaf,Brass,{0.,0.,Z},{94.,7.7,2.15});
                W.Add(Leaf,Copper,{-S*42.,0.,104.},{4.,10.,42.});
                W.Add(Leaf,Gold,{-S*42.,0.,104.},{2.,11.,30.});
            }
            W.Box(Pine,{0.,0.,278.},{200.,16.,84.});
            W.Box(Carbon,{0.,-10.,264.},{265.,8.,48.});
            W.Box(Copper,{0.,-14.5,264.},{256.,1.5,42.});
            W.Box(Indigo,{0.,-15.6,264.},{249.,1.,38.});
            W.Label(Room,{0.,-16.42,264.},TEXT("ALTERATIONS"),23.5f);
            for(int I=-8;I<=8;++I){
                W.Box(I%2?Rust:Claret,{I*17.1,-31.,302.},{17.,72.,6.},FRotator(0.,0.,-9.));
                W.Coin(Room,I%2?Rust:Claret,{I*17.1,-66.,295.},17.,4.);
                W.Coin(Room,Brass,{I*17.1,-68.,295.},3.2,.88);
            }
            W.Lamp({0.,-72.,266.},{1.f,.541f,.219f},1340.f,289.f);

            W.Box(Carbon,{0.,450.,334.},{467.,931.,28.});
            // Repeated brass ribs key into the blue plaster barrel vault.
            for(int I=0;I<16;++I){
                const double A=(I+.5)*Pi/16.;
                const double X=212.*std::cos(A),Z=252.+64.*std::sin(A);
                const double DX=-212.*std::sin(A),DZ=64.*std::cos(A);
                const double Length=std::hypot(DX,DZ)*Pi/16.;
                const FRotator Tilt(std::atan2(DZ,DX)*180./Pi,0.,0.);
                W.Box(I%2?Indigo:Sea,{X,450.,Z},{Length+.82,891.,3.7},Tilt);
                for(double Y:{61.,267.,475.,714.,875.}){
                    W.Box(Walnut,{X,Y,Z-4.},{Length+1.6,8.,9.},Tilt);
                    W.Box(Brass,{X,Y-4.1,Z-5.},{Length+1.6,1.,2.1},Tilt);
                }
            }
            // Ragged joints run across the grain. Woven runner and edge
            // stitching sit flush with the same uninterrupted floor.
            for(int I=0;I<44;++I){
                const double D=18.05+I*20.09;
                const double Cut=-81.+54.*(I%4);
                for(double S:{-1.,1.}){
                    const double U=212.*S;
                    W.Box((I+int(S))%3?Oak:Cedar,{(U+Cut)*.5,D,-.24},{std::abs(U-Cut)-.36,19.87,.48});
                }
            }
            W.Box(Claret,{0.,439.,.136},{118.,723.,.28});
            for(double S:{-1.,1.}){
                W.Box(Tan,{53.*S,439.,.31},{2.,721.,.095});
                W.Box(Blue,{48.*S,439.,.31},{5.,721.,.095});
                for(int J=0;J<21;++J)
                    W.Rod(Rust,{0.,92.+J*34.,.37},{43.*S,111.+J*34.,.37},.36);
            }
            // Two lamps over the public aisle, both above capsule height.
            for(double D:{267.,714.}){
                W.Post(Copper,{0.,D,287.},2.6,48.);
                W.Post(Lead,{0.,D,268.},24.,10.);
                W.Orb(Cream,{0.,D,257.},{38.,38.,24.});
                W.Post(Brass,{0.,D,257.},39.,2.);
                W.Lamp({0.,D,239.},{1.f,.664f,.388f},920.f,270.f);
            }
        }

        static void Outlook(Workshop& W)
        {
            // The actual tide basin is visible through this grille.
            W.Box(Sea,{0.,900.,86.},{445.,16.,172.});
            W.Box(Pine,{0.,900.,296.},{445.,16.,48.});
            for(int J=-3;J<=3;++J){
                W.Box(Pine,{J*70.,900.,221.},{6.,16.,106.});
                W.Box(Brass,{J*70.,891.,221.},{1.74,2.6,106.});
            }
            for(double Z:{170.,234.,271.})
                W.Box(Copper,{0.,900.,Z},{431.,16.,4.});
            for(int J=0;J<39;++J)
                W.Add(Drips,J%4?Zinc:Ice,{-204.+std::fmod(71.13*J,408.),895.,194.+std::fmod(27.36*J,52.)},
                      {.37,.36,1.36+J%7},FRotator(.6,0.,0.),Ball);
            W.Lamp({0.,860.,236.},{.245f,.554f,1.f},1050.f,234.f);
        }

        static void Dispatch(Workshop& W)
        {
            // A shallow, lockable post shelf. The face normal is +X.
            W.Box(Walnut,{-175.,124.,46.},{68.,70.,90.});
            for(double Z:{29.,66.}){
                W.Box(Cedar,{-139.,124.,Z},{4.,65.,34.});
                W.Box(Brass,{-136.,124.,Z+7.},{2.,19.,3.});
            }
            W.Box(Oak,{-171.,124.,93.},{78.,76.,5.});
            W.Box(Sea,{-166.,124.,131.},{50.,68.,71.});
            W.Box(Brass,{-140.,124.,131.},{2.4,65.,68.});
            W.Box(Pine,{-138.43,124.,131.},{1.13,62.,65.});
            for(double S:{-1.,1.})for(double Z:{102.,160.}){
                W.Coin(Room,Gold,{-137.66,124.+S*27.,Z},1.84,.91,true);
                W.Box(Ink,{-137.11,124.+S*27.,Z},{.23,1.21,.29},FRotator(0.,0.,22.));
            }
            W.Box(Ink,{-137.63,124.,150.},{.65,49.,14.});
            W.Label(Room,{-137.21,124.,150.},TEXT("14    /    POST"),5.8f,0.);
            W.Box(Copper,{-137.21,124.,132.},{1.7,55.,9.87});
            W.Box(Ink,{-136.17,124.,132.},{.81,49.,6.6});
            W.Box(Brass,{-135.1,124.,135.42},{2.62,54.,1.75},FRotator(-7.,0.,0.));
            W.Box(Brass,{-135.78,124.,128.67},{2.9,51.,1.9});
            W.Coin(Room,Gold,{-137.2,124.,110.},9.,2.94,true);
            W.Coin(Room,Ink,{-135.5,124.,110.},4.1,.94,true);
            W.Box(Ink,{-135.,124.,108.4},{.48,1.75,3.1});
            // A return flap catches on the lip. Fold lines converge beneath
            // the same seal each time the player comes back to this address.
            W.Add(Letter,Tan,{-134.9,124.,131.8},{3.94,32.55,1.02});
            W.Add(Letter,Cream,{-133.01,124.,122.8},{.78,32.55,18.71});
            for(double S:{-1.,1.}){
                W.Rod(Tan,{-132.49,124.+15.64*S,131.7},{-132.49,124.,123.9},.23,Letter);
                W.Rod(Tan,{-132.49,124.+15.64*S,114.2},{-132.49,124.+3.72*S,125.77},.19,Letter);
            }
            W.Coin(Letter,Rust,{-132.39,124.,123.71},4.81,.35,true);
            W.Coin(Letter,Red,{-132.16,124.,123.71},3.87,.26,true);
            W.Box(Ink,{-172.,124.,168.},{21.,19.,4.});
            W.Post(Brass,{-172.,124.,172.},16.,5.7);
            W.Orb(Claret,{-172.,124.,180.},{14.6,14.6,19.});
            W.Add(SignalBulb,Vermilion,{-172.,124.,180.},{15.,15.,19.5},FRotator::ZeroRotator,Ball);
            W.Post(Copper,{-172.,124.,190.},12.,2.8);
            for(double S:{-1.,1.})W.Post(Brass,{-172.,124.+S*6.,181.},1.05,18.);
            W.Lamp({-98.,113.,167.},{1.f,.569f,.281f},121.f,151.f);
        }

        static void LookingGlass(Workshop& W)
        {
            constexpr double Turn=6.283185307179586;
            W.Box(Walnut,{170.,338.,41.},{77.,133.,82.});
            W.Box(Stone,{168.,338.,83.},{84.,140.,4.});
            for(int J=-1;J<=1;++J){
                W.Box(Cedar,{130.,338.+43.*J,42.},{3.,41.,72.});
                W.Coin(Room,Brass,{127.79,338.+43.*J,64.},4.46,2.8,true);
            }
            W.Post(Copper,{182.,338.,99.},8.,30.);
            W.Box(Oak,{182.,338.,88.},{34.,54.,6.});
            const auto Oval=[&](Tone T,double X,double H,double Width,double Depth){
                W.Add(Room,T,{X,338.,153.},{H,Width,Depth},FRotator(90.,0.,0.),Cylinder);
            };
            Oval(Walnut,178.,111.,84.,9.);
            Oval(Brass,173.,110.,83.,2.);
            Oval(Pine,171.31,107.,80.,1.8);
            Oval(Gold,170.24,99.,72.,1.41);
            Oval(Nacre,169.17,96.,69.,1.09);
            for(int K=0;K<42;++K){
                const double A=Turn*K/42.;
                const FVector Point(169.46,338.+37.15*std::sin(A),153.+51.*std::cos(A));
                W.Orb(K%7?Cream:White,Point,{4.1,4.55,4.55});
                W.Orb(White,Point+FVector(-1.78,-.41,1.),{.63,1.1,1.1});
            }
            for(double S:{-1.,1.}){
                W.Rod(Copper,{183.,338.+S*46.,85.},{183.,338.+S*46.,151.},4.15);
                W.Rod(Brass,{183.,338.+S*37.,153.},{183.,338.+S*51.,153.},4.4);
                W.Orb(Gold,{183.,338.+S*50.,153.},{7.,7.,7.});
                // Capped atomisers and one small cup beneath the mirror.
                const double D=338.+S*54.;
                W.Post(S<0.?Blue:Sea,{154.,D,96.},14.,22.);
                W.Post(Brass,{154.,D,108.},8.,4.);
                W.Post(Indigo,{154.,D,113.},5.,6.);
                W.Box(Cream,{146.94,D,96.},{.6,7.72,8.66});
            }
            W.Post(Zinc,{143.,317.,90.},15.1,10.);
            W.Post(Ink,{143.,317.,95.12},13.38,.47);
            for(int I=0;I<5;++I)
                W.Rod(Oak,{143.+I*.48,316.,95.},{143.+(I-2)*3.,316.+I,111.+I%2*3.},.85);
            // The thumb is splayed, the fingertips staggered. Break each
            // pad at the joints so the impression reads as contact marks.
            const auto Pad=[&](double Y,double Z,double B,double H,double Roll){
                W.Add(Palm,Print,{168.38,338.+Y,153.+Z},{.54,B,H},FRotator(0.,0.,Roll),Ball);
            };
            Pad(-2.5,-5.2,9.4,13.5,-9.);Pad(3.6,-5.1,6.8,12.5,9.);
            Pad(-7.2,-4.4,4.9,10.5,-24.);Pad(-11.1,.87,3.91,6.33,-34.);
            Pad(-14.,5.24,3.4,4.85,-26.);
            for(int J=0;J<4;++J){
                const double Y=-5.89+4.06*J,Angle=J*6.95-8.;
                const double Reach=J==1?14.3:J==0?12.54:J==2?12.7:9.63;
                Pad(Y,1.38,3.83,4.66,Angle);
                Pad(Y+Angle*.066,5.65,3.49,4.58,Angle);
                Pad(Y+Angle*.124,Reach*.45+3.34,3.34,Reach*.33,Angle);
                Pad(Y+Angle*.178,Reach+1.,3.04,3.94,Angle);
            }
            W.Rod(Nacre,{168.04,331.,150.},{168.04,340.,144.},.41,Palm);
            W.Rod(Nacre,{168.04,337.,150.},{168.04,345.,152.},.39,Palm);
            for(int J=0;J<38;++J){
                const double A=J*2.4142,R=J%4*.105+.53;
                W.Add(Beads,J%5?Mist:White,{168.28,338.+32.*R*std::cos(A),153.+44.*R*std::sin(A)},
                      {.31,.36+J%4*.12,.62+J%6*.36},FRotator::ZeroRotator,Ball);
            }
            W.Lamp({116.,302.,184.},{.44f,.762f,1.f},126.f,151.f);
        }

        static void SewingTable(Workshop& W)
        {
            constexpr double Turn=6.283185307179586;
            // Iron trestles, wooden pitman and ribbed treadle all fit inside
            // the table. The wheel turns about X, toward the seated operator.
            for(double S:{-1.,1.}){
                const double D=565.+59.*S;
                for(double U:{-195.,-106.}){
                    W.Rod(Carbon,{U,D,3.},{-151.+(U+151.)*.54,D,80.},5.1);
                    W.Post(Brass,{U,D,2.5},9.,5.);
                }
                W.Box(Pine,{-151.,D,32.},{70.,4.,6.});
                W.Rod(Lead,{-192.,D,74.},{-109.,D,74.},3.1);
            }
            W.Box(Oak,{-151.,565.,83.},{118.,140.,6.});
            W.Box(Brass,{-92.68,565.,83.},{1.,136.,1.41});
            W.Box(Walnut,{-150.,565.,56.},{16.,121.,4.});
            W.Box(Carbon,{-136.,571.,17.},{37.,54.,3.},FRotator(-8.,0.,0.));
            for(int I=0;I<12;++I)
                W.Box(Lead,{-136.,547.+I*4.3,18.9},{36.,1.31,1.},FRotator(-8.,0.,0.));
            W.Rod(Oak,{-145.,543.,17.},{-128.,521.,81.},2.4);
            // Curved enamel casting, brass trim, thread guides and foot.
            W.Box(Carbon,{-150.,564.,88.},{39.,102.,4.});
            W.Box(Brass,{-150.,564.,90.3},{34.,98.,.8});
            W.Box(Ink,{-150.,564.,91.2},{31.,96.,1.2});
            W.Post(Pine,{-150.,538.,107.},22.,33.);
            W.Orb(Pine,{-150.,539.,121.},{23.,24.,24.});
            W.Box(Pine,{-150.,565.,123.},{18.,55.,17.});
            W.Orb(Pine,{-150.,592.,123.},{22.,26.,23.});
            W.Post(Carbon,{-150.,594.,113.},15.,19.);
            W.Post(Zinc,{-150.,594.,104.},10.,3.);
            for(double Z:{117.,129.})W.Box(Brass,{-140.6,566.,Z},{1.,42.,.84});
            for(int K=0;K<5;++K){
                const double D=553.+K*6.2;
                W.Orb(Gold,{-140.28,D,123.},{1.,5.16,1.7},FRotator(0.,0.,30.));
                W.Orb(Copper,{-140.18,D+1.,122.},{.85,5.12,1.64},FRotator(0.,0.,-31.));
            }
            W.Coin(Room,Brass,{-138.1,592.,123.},8.91,3.7,true);
            W.Coin(Room,Ink,{-135.7,592.,123.},5.13,2.1,true);
            W.Parts[Needle]->SetRelativeLocation({-150.,594.,100.});
            W.Add(Needle,Zinc,{0.,0.,0.},{.65,.65,12.},FRotator::ZeroRotator,Cylinder);
            W.Rod(Zinc,{-146.,598.,103.},{-146.,598.,94.},1.35);
            W.Box(Zinc,{-148.,598.,93.42},{7.,6.,1.63});
            W.Coin(Room,Carbon,{-134.,531.,121.},34.,5.,true);
            W.Parts[Pulley]->SetRelativeLocation({-130.,531.,121.});
            for(int J=0;J<32;++J){
                const auto V=[&](int K){return FVector(0.,15.2*std::cos(K*Turn/32.),15.2*std::sin(K*Turn/32.));};
                W.Rod(Brass,V(J),V(J+1),1.86,Pulley);
                if(J%4==0)W.Rod(Lead,{0.,0.,0.},V(J),1.55,Pulley);
            }
            W.Coin(Pulley,Brass,{1.,0.,0.},8.22,3.1,true);
            W.Coin(Pulley,Ink,{2.73,0.,0.},3.81,1.72,true);
            W.Coin(Pulley,Oak,{3.89,12.,0.},3.2,9.5,true);
            W.Box(Cream,{-149.,594.,92.33},{78.,23.,.92},FRotator(0.,4.,0.));
            W.Box(Indigo,{-115.,596.,89.21},{40.,31.,6.});
            W.Box(Cream,{-115.,596.,92.44},{39.,30.,.57});
            for(int J=0;J<9;++J)
                W.Box(J%3?Blue:Indigo,{-119.+J*2.4,597.,92.81},{.73,27.,.14});
            W.Post(Brass,{-150.,544.,142.},1.53,21.);
            W.Post(Oak,{-150.,544.,142.},9.14,16.);
            for(double Z:{134.,150.})W.Post(Copper,{-150.,544.,Z},12.,1.67);
            for(int K=0;K<15;++K)W.Add(Filament,K%3?Amber:Gold,
                {-150.,544.,135.57+K*.91},{10.51,10.51,.93},FRotator::ZeroRotator,Cylinder);
            W.Post(Zinc,{-150.,577.,138.},1.17,14.);
            W.Coin(Room,Brass,{-150.,577.,145.41},3.28,1.42,true);
            const FVector Line[]={{-145.,544.,144.},{-149.,577.,145.},{-135.,591.,125.},
                                  {-135.,592.,121.},{-147.,593.,105.},{-150.,594.,93.}};
            for(int K=0;K<5;++K)W.Rod(Amber,Line[K],Line[K+1],.41,Filament);
            for(int K=0;K<16;++K)
                W.Rod(Gold,{-149.+K*3.,594.+(K%2)*.91,93.07},
                           {-146.8+K*3.,594.+((K+1)%2)*.91,93.07},.67,Filament);
            W.Rod(Copper,{-201.,617.,86.},{-201.,617.,176.},3.2);
            W.Rod(Brass,{-201.,617.,176.},{-167.,600.,164.},3.1);
            W.Post(Indigo,{-167.,600.,158.},24.,14.);
            W.Post(Brass,{-167.,600.,151.},25.,1.5);
            W.Add(GoldBulb,Amber,{-167.,600.,149.},{22.,22.,3.},FRotator::ZeroRotator,Cylinder);
            W.Lamp({-101.,548.,173.},{.53f,.752f,1.f},141.f,157.f);
        }

        static void Hanging(Workshop& W,double Sign)
        {
            // No torso or actor mesh. A creased overcoat hangs on a wooden
            // hanger, with one sleeve turned in and a pale repair on the cuff.
            const double X=108.*Sign;
            const Tone Wool=Sign>0.?Indigo:Claret;
            const Tone Stitch=Sign>0.?Blue:Rose;
            W.Rod(Brass,{X,866.,245.},{X,863.,227.},1.82);
            W.Rod(Oak,{X,863.,227.},{X-22.,861.,213.},2.8);
            W.Rod(Oak,{X,863.,227.},{X+22.,861.,213.},2.8);
            W.Orb(Wool,{X,861.,210.},{52.,18.,23.});
            W.Box(Wool,{X,861.,155.},{39.,16.,114.});
            for(int J=0;J<7;++J){
                const double U=X+(J-3)*5.8;
                W.Orb(J%2?Stitch:Wool,{U,854.,134.+J%3},{8.91,8.,78.+3.*std::sin(J)});
            }
            for(double S:{-1.,1.}){
                W.Orb(Wool,{X+S*23.7,858.,181.},{13.81,15.,70.},FRotator(S*2.9,0.,0.));
                W.Orb(Stitch,{X+S*9.16,851.,202.},{11.,6.,36.},FRotator(S*22.,0.,0.));
                W.Box(Wool,{X+S*24.4,858.,148.},{12.,13.,8.},FRotator(S*2.9,0.,0.));
                W.Rod(Brass,{X+S*2.,848.,161.},{X+S*16.,848.,166.},.86);
            }
            for(int J=0;J<4;++J)W.Coin(Room,Brass,{X,848.,182.-J*11.},2.81,1.1);
            for(int J=0;J<6;++J)
                W.Box(Cream,{X+Sign*(20.+J*1.51),851.,145.92},{.67,.64,3.5},FRotator(13.,0.,0.));
        }

        // Needle paths on the linen. Pairs are points on a 4 by 6 stitch
        // grid. A space picks up the needle for the next run. These are
        // raised cotton strands rather than a floating text decal.
        static const char* PathFor(char Code)
        {
            switch(Code){
                case 'B':return "00063645443303 333242413000";
                case 'E':return "46060040 0333";
                case 'D':return "00062645412000";
                case 'C':return "4536160501103041";
                case 'A':return "00031526354340 0343";
                case 'P':return "00063645443303";
                case 'I':return "0646 2620 0040";
                case 'R':return "00063645443303 2340";
                default:return "";
            }
        }

        static void Embroidery(Workshop& W,int Index,double Centre)
        {
            const char* Word=Index==0?"BED":Index==1?"CAB":"PIER";
            const int Count=Index==2?4:3;
            const Tone Yarn=Index==0?Indigo:Index==1?Rust:Pine;
            const double Cell=Index==2?1.53:1.94;
            for(int N=0;N<Count;++N){
                const double Middle=Centre-(N-(Count-1)*.5)*Cell*5.33;
                bool Pen=false;
                FVector A=FVector::ZeroVector;
                for(const char* K=PathFor(Word[N]);*K;){
                    if(*K==' '){++K;Pen=false;continue;}
                    const FVector B(Middle-(K[0]-'2')*Cell,833.81,136.+(K[1]-'3')*2.16);
                    K+=2;
                    if(Pen){
                        const FVector Line=B-A;
                        const int Steps=FMath::Max(1,int(std::ceil(Line.Size()/1.55)));
                        W.Rod(Yarn,A,B,.85);
                        for(int J=0;J<Steps;++J){
                            const FVector P=A+Line*((J+.5)/Steps);
                            W.Rod(Yarn,P+FVector(-.33,-.46,.57),P+FVector(.33,-.46,-.57),.67);
                        }
                    }
                    A=B;Pen=true;
                }
            }
        }

        static void Transilluminator(Workshop& W)
        {
            // Deep storage underneath. The lightbox is suspended between
            // two wool coats with no projecting foot or freestanding rail.
            W.Box(Walnut,{0.,844.,41.},{304.,86.,80.});
            W.Box(Oak,{0.,843.,83.},{310.,92.,6.});
            W.Box(Brass,{0.,797.7,83.},{307.,1.35,1.57});
            for(int I=-2;I<=2;++I){
                const double X=I*60.;
                for(double Z:{24.,61.}){
                    W.Box(I%2?Sea:Pine,{X,801.,Z},{58.,5.,34.});
                    W.Box(Brass,{X,798.23,Z+6.},{19.,1.76,5.8});
                    W.Box(Cream,{X,797.28,Z+6.},{15.,.31,3.3});
                    W.Box(Walnut,{X,797.64,Z-2.},{17.,1.19,2.6});
                }
            }
            for(double S:{-1.,1.}){
                W.Post(Copper,{S*148.,862.,171.},4.,171.);
                W.Post(Brass,{S*148.,862.,248.},7.,8.);
                Hanging(W,S);
            }
            W.Rod(Copper,{-148.,862.,245.},{148.,862.,245.},4.);
            W.Rod(Brass,{148.,862.,243.},{112.,842.,243.},2.1);
            W.Post(Sea,{110.,842.,237.},29.,10.);
            W.Add(CoatBulb,Amber,{110.,842.,231.},{27.,27.,3.},FRotator::ZeroRotator,Cylinder);
            W.Box(Carbon,{0.,861.,128.},{138.,39.,84.});
            W.Box(Copper,{0.,840.,134.},{138.,5.,71.});
            W.Box(Sea,{0.,837.,134.},{135.,4.,69.});
            W.Box(Pine,{0.,827.,106.},{137.,20.,16.});
            W.Box(Brass,{0.,816.,106.},{112.,2.,10.});
            W.Box(Carbon,{0.,814.6,106.},{108.,1.8,8.41});
            W.Label(Room,{0.,813.42,106.},TEXT("14    /    PATTERN REGISTER"),5.2f);
            for(double S:{-1.,1.}){
                W.Box(Pine,{S*66.,825.,138.},{6.,25.,61.});
                W.Box(Brass,{S*66.,812.,138.},{4.,1.33,56.1});
                for(double Z:{119.,154.})W.Rod(Brass,{S*65.,832.,Z},{S*65.,802.,Z},2.2);
                for(double H:{110.,134.,164.})W.Coin(Room,Gold,{S*66.,811.,H},1.86,1.23);
            }
            for(double Z:{119.,154.})
                W.Rod(Zinc,{-66.,802.,Z},{66.,802.,Z},1.47);
            W.Box(Cedar,{0.,852.,172.},{143.,54.,6.});
            W.Box(Brass,{0.,825.,171.},{138.,1.64,1.43});
            for(int I=0;I<3;++I){
                // Looking along +Y means the left-hand destination is +X.
                const double X=43.*(1-I);
                W.Box(Tone(Cloth0+I),{X,834.79,136.},{39.18,1.02,26.});
                W.Box(Indigo,{X,833.,161.},{36.,4.8,9.48});
                W.Label(Room,{X,830.27,161.},I==0?TEXT("01"):I==1?TEXT("02"):TEXT("03"),5.53f);
                for(int J=0;J<17;++J){
                    W.Box(Tan,{X-18.+2.25*J,834.11,146.4},{1.3,.29,.46});
                    W.Box(Tan,{X-18.+2.25*J,834.11,125.33},{1.3,.29,.46});
                }
                Embroidery(W,I,X);
                const Group Blind=Group(Blind0+I);
                W.Parts[Blind]->SetRelativeLocation({X,830.,149.});
                W.Add(Blind,Sea,{0.,0.,-13.},{39.64,1.32,26.});
                for(int J=0;J<6;++J){
                    W.Add(Blind,Lead,{0.,-.94,-3.08-3.87*J},{37.,1.,2.9},FRotator(0.,0.,-13.));
                    W.Add(Blind,Copper,{0.,-1.4,-3.96-3.87*J},{36.9,.39,.43});
                }
                W.Rod(Brass,{-19.,0.,0.},{19.,0.,0.},1.6,Blind);
            }
            // A real aperture slides over a pair of rails, then the selected
            // shutter tips up toward the glass. The two neighbours stay dark.
            for(double S:{-1.,1.}){
                W.Add(Carrier,Brass,{S*20.45,801.,136.52},{2.1,3.2,37.4});
                W.Add(Carrier,Gold,{S*20.45,799.18,136.52},{.51,.72,35.71});
                W.Add(Carrier,Pine,{0.,801.,136.52+S*17.11},{41.,3.21,2.75});
                for(double Z:{119.,154.}){
                    W.Coin(Carrier,Copper,{S*18.98,801.,Z},5.33,5.5);
                    W.Coin(Carrier,Gold,{S*18.98,798.07,Z},2.34,.55);
                }
            }
            W.Add(Carrier,Amber,{0.,799.16,119.},{22.,.61,.99});
            W.Post(Lead,{-56.,847.,178.},17.,6.);
            W.Orb(Claret,{-56.,847.,188.},{12.,12.,19.});
            W.Add(SignalBulb,Vermilion,{-56.,847.,188.},{12.4,12.4,19.4},FRotator::ZeroRotator,Ball);
            W.Post(Brass,{-56.,847.,198.},11.,2.);
            W.Lamp({-70.,756.,174.},{1.f,.654f,.382f},405.f,204.f);
        }
    public:
        bool Build(APawn* Owner)
        {
            if(Nodes[Room])return true;
            if(!Owner||!Owner->GetRootComponent())return false;
            auto* Cube=LoadObject<UStaticMesh>(nullptr,TEXT("/Engine/BasicShapes/Cube.Cube"));
            auto* Column=LoadObject<UStaticMesh>(nullptr,TEXT("/Engine/BasicShapes/Cylinder.Cylinder"));
            auto* Globe=LoadObject<UStaticMesh>(nullptr,TEXT("/Engine/BasicShapes/Sphere.Sphere"));
            if(!Cube||!Column||!Globe)return false;
            auto* Anchor=NewObject<USceneComponent>(Owner);
            Owner->AddInstanceComponent(Anchor);
            Anchor->SetMobility(EComponentMobility::Movable);
            Anchor->SetupAttachment(Owner->GetRootComponent());
            Anchor->SetRelativeLocation(Door());
            Anchor->RegisterComponent();
            for(auto*& Node:Nodes){
                Node=NewObject<USceneComponent>(Owner);
                Owner->AddInstanceComponent(Node);
                Node->SetMobility(EComponentMobility::Movable);
                Node->SetupAttachment(Anchor);
                Node->RegisterComponent();
            }
            Workshop W{Owner,Nodes,{Cube,Column,Globe}};
            Shell(W);Outlook(W);Dispatch(W);LookingGlass(W);SewingTable(W);Transilluminator(W);
            Silver=W.Paint[Nacre];Trace=W.Paint[Print];
            for(int I=0;I<3;++I)Linen[I]=W.Paint[int(Cloth0)+I];
            Ruby=W.Lamp({-139.,124.,173.},{1.f,.037f,.013f},0.f,123.f);
            Coat=W.Lamp({110.,817.,214.},{1.f,.63f,.302f},0.f,167.f);
            Sewing=W.Lamp({-155.,596.,140.},{1.f,.512f,.18f},0.f,120.f);
            Scanner=W.Lamp({0.,817.,136.},{1.f,.7f,.33f},14.f,33.f);
            for(auto* Node:Nodes)Node->SetVisibility(false,true);
            return true;
        }

        void Update(double Seconds,double X,double Y,int Site,int Position,int Decision,
                    bool Mirror,bool Thread,bool Raining)
        {
            if(!Nodes[Room])return;
            if(!std::isfinite(Seconds)||!std::isfinite(X)||!std::isfinite(Y)||(X<=1200.&&Site<0)){
                Show(0);Last=-1.;return;
            }
            const int End=Decision>=1&&Decision<=4?Decision:0;
            const bool Cut=Last<0.||Seconds<Last;
            const double Dt=Cut?0.:Seconds-Last;
            const double Distance=FMath::Max(std::abs(X-Door().X)-62.,std::abs(Y-Door().Y));
            const double Gap=50.+102.*Ease((215.-Distance)/138.);
            Nodes[LeafA]->SetRelativeLocation({-Gap,0.,0.});
            Nodes[LeafB]->SetRelativeLocation({Gap,0.,0.});

            // Interrupting a travel starts from the current carriage position.
            // A shutter opens only when the aperture is at that destination.
            const int Index=FMath::Clamp(Position,0,2);
            const double Desired=43.*(1-Index);
            const double Before=Carriage;
            if(Cut){Original=Carriage=Desired;Started=Seconds-.5;}
            else if(Index!=Destination){Original=Carriage;Started=Seconds;}
            Carriage=Original+(Desired-Original)*Ease((Seconds-Started)/.38);
            if(Cut||Before!=Carriage||Index!=Destination){
                Nodes[Carrier]->SetRelativeLocation({Carriage,0.,0.});
                Scanner->SetRelativeLocation({Carriage,817.,136.});
                for(int I=0;I<3;++I){
                    const double Open=Ease(1.-std::abs(Carriage-43.*(1-I))/19.);
                    Nodes[Blind0+I]->SetRelativeRotation(FRotator(0.,0.,89.*Open));
                    if(Linen[I])Linen[I]->SetVectorParameterValue(TEXT("Color"),
                        FLinearColor(float(.35+.66*Open),float(.28+.52*Open),float(.2+.32*Open)));
                }
            }

            // The grease left by a palm resists the steam as the silver pales.
            const double Prior=Fog;
            Fog=Cut?(Mirror?1.:0.):FMath::Clamp(Fog+(Mirror?1.:-1.)*Dt*1.55,0.,1.);
            if(Cut||Fog!=Prior){
                const float K=float(Ease(Fog));
                if(Silver)Silver->SetVectorParameterValue(TEXT("Color"),
                    FLinearColor(.196f+K*.478f,.398f+K*.419f,.462f+K*.381f));
                if(Trace)Trace->SetVectorParameterValue(TEXT("Color"),
                    FLinearColor(.196f-K*.104f,.398f-K*.226f,.462f-K*.28f));
            }
            if(Fog>0.)Nodes[Beads]->SetRelativeLocation({0.,0.,-2.*std::fmod(Seconds*.26,1.)});
            if(Raining)Nodes[Drips]->SetRelativeLocation({0.,0.,17.-std::fmod(Seconds*17.,34.)});
            if(Site==2&&Thread)Drive=std::fmod(Drive+Dt*12.4,6.283185307179586);
            else Drive=0.;
            Nodes[Needle]->SetRelativeLocation({-150.,594.,100.+.86*std::sin(Drive)});
            Nodes[Pulley]->SetRelativeRotation(FRotator(0.,0.,Drive*57.29577951));

            unsigned Mask=Bit(Room)|Bit(LeafA)|Bit(LeafB)|Bit(Needle)|Bit(Pulley)|
                Bit(Carrier)|Bit(Blind0)|Bit(Blind1)|Bit(Blind2);
            if(Fog>0.)Mask|=Bit(Palm)|Bit(Beads);
            if(Raining)Mask|=Bit(Drips);
            if(Thread)Mask|=Bit(Filament);
            if(End==1)Mask|=Bit(Letter);
            if(End==2)Mask|=Bit(CoatBulb);
            if(End==3)Mask|=Bit(SignalBulb);
            if(End==4)Mask|=Bit(GoldBulb);
            Show(Mask);
            if(Cut||Previous!=End){
                Ruby->SetIntensity(End==3?175.f:0.f);
                Coat->SetIntensity(End==2?335.f:0.f);
                Sewing->SetIntensity(End==4?171.f:0.f);
            }
            Previous=End;Destination=Index;Last=Seconds;
        }
    };
}
