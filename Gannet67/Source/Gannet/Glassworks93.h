#pragma once
#include "CoreMinimal.h"
#include "Components/InstancedStaticMeshComponent.h"
#include "Components/PointLightComponent.h"
#include "Components/SceneComponent.h"
#include "Components/TextRenderComponent.h"
#include "Engine/StaticMesh.h"
#include "GameFramework/Pawn.h"
#include "Materials/MaterialInterface.h"
#include "Materials/MaterialInstanceDynamic.h"
#include "Components/StaticMeshComponent.h"
#include "Engine/Texture2D.h"
#include <cmath>

// The First Bed. Bellwether and Keel share the East Quay datum.
// Lift heights arrive in metres. Their doors are independent fractions.
namespace Glassworks93
{
    inline FVector Origin(){return FVector(13860.,-183.,0.);}
    inline void Frame(int Site,bool Clean,FVector& Eye,FVector& Target,float& Fov)
    {
        const int I=FMath::Clamp(Site,0,7);
        const double X[]={54800.,55400.,57300.,61400.,59500.,58400.,61400.,55400.};
        const double H[]={128.,132.,139.,132.,137.,582.,516.,553.};
        const double Reach[]={235.,256.,253.,256.,259.,218.,268.,242.};
        const double Rise[]={17.,26.,19.,27.,19.,9.,54.,76.};
        const bool Staff=I==1||I==3;
        const double Depth=I==0?-168.5:I==5?-847.:-1379.;
        Target=Origin()+FVector(X[I]+(Clean?(Staff?22.:0.):.357*Reach[I]),Depth,H[I]);
        Eye=Target+FVector(0.,Reach[I],Rise[I]);
        Fov=Clean?(I==6?67.f:62.f):84.f;
    }

    class Scene
    {
        enum Group {
            Street, Glass, Laundry, Bridge, Rain, Wake,
            WestCar, WestG, West1, WestG0, WestG1, WestG2, WestG3,
            WestU0, WestU1, WestU2, WestU3, WestC0, WestC1, WestC2, WestC3,
            EastCar, EastG, East1, EastG0, EastG1, EastG2, EastG3,
            EastU0, EastU1, EastU2, EastU3, EastC0, EastC1, EastC2, EastC3,
            Hand, Prism, FrameRing, Detent, Winder, Flame, Drum, ClearGlass, Steam, Rinse, Haze,
            Private, KeptLamp, Blank, Extra, BrassDisc, Cover, Split,
            Arthur, ArthurHead, ArthurLid, ArthurHand, Rosa, RosaHead, RosaLid, RosaHand,
            GroupCount
        };
        static_assert(GroupCount<=64,"Each independent part needs a visibility bit");
        static_assert(EastCar-WestCar==15,"One car, two indicators and twelve leaves per shaft");
        enum Tone { Ink, Carbon, Lead, Zinc, Sea, Pine, Jade, Mist, Stone, Cream,
                    White, Oak, Cedar, Walnut, Tan, Copper, Brass, Gold, Rust, Red,
                    Indigo, Blue, Claret, Rose, Ice, Amber, Vermilion, Aqua, Orange,
                    Ebony, Umber, Mahogany, Porcelain, Ochre, Coral, Silver,
                    Chestnut, Heather, Slicker, Wax, Wool, Oilskin, Beacon, Water, Azure, Lilac, Lime, Iris, Honey, Buff, Celadon, Tile, Burgundy, Velvet, Pearl, Mint, Ginger, Navy, FinishCount };
        enum Shape { Brick, Cylinder, Ball, ShapeCount };
        USceneComponent* Nodes[GroupCount]{};
        UPointLightComponent *KilnLight=nullptr,*DrumLight=nullptr,*ReadingLight=nullptr;
        uint64 Shown=0;
        double Last=-1.,Look[2]{},Slider=0.,Turn=0.;
        static uint64 Bit(Group G){return uint64(1)<<int(G);}
        void Show(uint64 Mask)
        {
            const uint64 Changed=Mask^Shown;
            for(int I=0;I<GroupCount;++I)if(Changed&(uint64(1)<<I))
                Nodes[I]->SetVisibility((Mask&(uint64(1)<<I))!=0,true);
            Shown=Mask;
        }

        // One batch per material and primitive in each independent frame.
        // The route and lift controllers own the pedestrian footprint.
        struct Workshop
        {
            APawn* Owner;
            USceneComponent** Parts;
            UStaticMesh* Meshes[ShapeCount];
            Group Base=Street;
            FVector Offset=FVector::ZeroVector;
            UMaterialInstanceDynamic* Glazing=nullptr;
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
                {.024f,1.1f,.88f},{.985f,.245f,.041f},
                {.013f,.008f,.01f},{.252f,.118f,.079f},{.134f,.056f,.036f},
                {.612f,.328f,.195f},{.492f,.237f,.168f},{.398f,.102f,.084f},
                {.59f,.608f,.649f},{.076f,.028f,.016f},{.274f,.089f,.144f},
                {.013f,.137f,.091f},{.046f,.261f,.186f},{.044f,.039f,.059f},
                {.918f,.521f,.041f},{1.33f,.75f,.104f},{.011f,.061f,.079f},
                {.058f,.343f,1.68f},{.347f,.225f,.453f},{.124f,1.31f,.373f},
                {.143f,.095f,.216f},{.445f,.236f,.133f},{.311f,.134f,.066f},
                {.211f,.382f,.351f},{.129f,.237f,.251f},
                {.178f,.019f,.029f},{.36f,.016f,.023f},{1.17f,1.f,.77f},
                {.297f,1.33f,.841f},{.311f,.072f,.022f},{.016f,.056f,.124f}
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
                    Batch->SetCastShadow((G==Glass||G==Laundry||G==Street)&&(T==Carbon||T==Oak||T==Pine));
                    if(!Paint[T]){
                        Paint[T]=Batch->CreateDynamicMaterialInstance(0);
                        if(Paint[T])Paint[T]->SetVectorParameterValue(TEXT("Color"),Palette[T]);
                    }else Batch->SetMaterial(0,Paint[T]);
                    Batch->RegisterComponent();
                }
                Batch->AddInstance(FTransform(R,P+Offset,Size*.01));
            }
            void Box(Tone T,FVector P,FVector Size,FRotator R=FRotator::ZeroRotator)
            {Add(Base,T,P,Size,R);}
            void Orb(Tone T,FVector P,FVector Size,FRotator R=FRotator::ZeroRotator)
            {Add(Base,T,P,Size,R,Ball);}
            // The long axis of the ellipsoid follows an anatomical segment.
            // Extra length gives the rounded ends room to overlap at joints.
            void Limb(Tone T,FVector A,FVector B,double Width,double Depth,double Overlap)
            {
                const FVector V=B-A;
                Orb(T,(A+B)*.5,{V.Size()+Overlap,Width,Depth},V.Rotation());
            }
            void Post(Tone T,FVector P,double D,double H)
            {Add(Base,T,P,{D,D,H},FRotator::ZeroRotator,Cylinder);}
            void Coin(Group G,Tone T,FVector P,double D,double Depth,bool Side=false)
            {Add(G,T,P,{D,D,Depth},Side?FRotator(90.,0.,0.):FRotator(0.,0.,90.),Cylinder);}
            void Rod(Tone T,FVector A,FVector B,double Size,Group G=GroupCount)
            {
                const FVector V=B-A;
                Add(G==GroupCount?Base:G,T,(A+B)*.5,{V.Size(),Size,Size},V.Rotation());
            }
            UPointLightComponent* Lamp(FVector P,FLinearColor Tint,float Power,float Range)
            {
                auto* L=NewObject<UPointLightComponent>(Owner);
                Bind(L,Base);L->SetRelativeLocation(P+Offset);
                L->SetLightColor(Tint);L->SetCastShadows(false);
                L->SetAttenuationRadius(Range);L->SetIntensity(Power);L->RegisterComponent();
                return L;
            }
            void Label(Group G,FVector P,const TCHAR* Words,float Size,double Yaw=-90.,
                       FColor Tint=FColor(255,220,168),double Pitch=0.)
            {
                auto* C=NewObject<UTextRenderComponent>(Owner);
                Bind(C,G);C->SetRelativeLocationAndRotation(P+Offset,FRotator(Pitch,Yaw,0.));
                C->SetHorizontalAlignment(EHorizTextAligment::EHTA_Center);
                C->SetVerticalAlignment(EVerticalTextAligment::EVRTA_TextCenter);
                C->SetTextRenderColor(Tint);C->SetWorldSize(Size);
                C->SetText(FText::FromString(Words));
                C->SetCollisionEnabled(ECollisionEnabled::NoCollision);
                C->SetCanEverAffectNavigation(false);C->RegisterComponent();
            }
            // The engine's translucent pass-through can tint a white texture.
            // Use individual panes so this material needs no instancing shader.
            // When uncooked, leave the sight line open behind seals and glints.
            void ChooseGlass()
            {
                auto* WhiteTex=LoadObject<UTexture2D>(nullptr,
                    TEXT("/Engine/EngineResources/WhiteSquareTexture.WhiteSquareTexture"),
                    nullptr,LOAD_NoWarn|LOAD_Quiet);
                if(!WhiteTex)return;
                const TCHAR* Paths[]={
                    TEXT("/Engine/EngineMaterials/Widget3DPassThrough.Widget3DPassThrough"),
                    TEXT("/Engine/EngineMaterials/Widget3DPassThrough_Translucent.Widget3DPassThrough_Translucent")};
                for(const TCHAR* Path:Paths){
                    auto* Material=LoadObject<UMaterialInterface>(nullptr,Path,nullptr,LOAD_NoWarn|LOAD_Quiet);
                    if(!Material||Material->GetBlendMode()!=BLEND_Translucent)continue;
                    Glazing=UMaterialInstanceDynamic::Create(Material,Owner);
                    if(!Glazing)continue;
                    Glazing->SetTextureParameterValue(TEXT("SlateUI"),WhiteTex);
                    Glazing->SetVectorParameterValue(TEXT("TintColorAndOpacity"),
                                                     FLinearColor(.149f,.45f,.56f,.066f));
                    return;
                }
            }
            void Pane(Group G,FVector P,FVector Size,bool Cloud=false)
            {
                if(!Glazing)return;
                auto* SheetMesh=NewObject<UStaticMeshComponent>(Owner);
                Bind(SheetMesh,G);
                SheetMesh->SetStaticMesh(Meshes[Cloud?Ball:Brick]);
                SheetMesh->SetMaterial(0,Glazing);
                SheetMesh->SetCastShadow(false);
                SheetMesh->SetCollisionEnabled(ECollisionEnabled::NoCollision);
                SheetMesh->SetCanEverAffectNavigation(false);
                SheetMesh->SetRelativeScale3D(Size*.01);
                SheetMesh->SetRelativeLocation(P+Offset);
                SheetMesh->RegisterComponent();
            }
        };

        static void Pier(Workshop& W)
        {
            W.Base=Street;
            W.Box(Lead,{58400.,0.,-72.},{7800.,290.,141.});
            W.Box(Indigo,{58400.,-.61,-154.},{7789.,237.,61.});
            W.Box(Water,{59350.,-45.,-216.},{7500.,6330.,142.});
            for(int J=0;J<130;++J){
                const double X=54530.+60.*J;
                W.Box(J%9?Tile:Sea,{X,0.,-1.},{59.58,289.,2.});
                if(J%2==0)W.Box(Stone,{X,103.,.21},{31.,3.,.42});
                if(J%5==0){
                    W.Post(Carbon,{X,161.,-112.},31.,288.);
                    W.Post(Brass,{X,161.,31.},31.,11.);
                    W.Box(Lead,{X,151.,55.},{16.,11.,109.});
                }
            }
            for(double Z:{19.,57.,106.})
                W.Box(Z==106.?Brass:Indigo,{58400.,149.,Z},{7799.,7.,7.});
            W.Box(Brass,{58400.,121.,.28},{7794.,3.,.56});
            W.Box(Mist,{58400.,-124.,.27},{7794.,6.,.52});
            for(double X:{54553.,55054.,61734.,61959.,62185.}){
                W.Post(Lead,{X,-158.,12.},14.,210.);
                W.Post(Brass,{X,-158.,114.},16.,13.);
            }
            W.Box(Sea,{62011.,-161.,31.},{621.,21.,116.});
            W.Box(Copper,{62011.,-159.,104.},{622.,9.,8.});
            W.Box(Brass,{62011.,-153.,64.},{622.,5.,3.});
            W.Box(Tile,{62311.5,0.,-1.},{23.,289.,2.});
            W.Box(Sea,{62327.,0.,56.},{8.,293.,111.});
            W.Box(Copper,{62329.,0.,109.},{12.,293.,9.});
            for(int J=0;J<14;++J){
                const double X=54614.+578.*J;
                W.Post(Lead,{X,152.,154.},12.,343.);
                W.Post(Copper,{X,155.,211.},19.,47.);
                W.Rod(Lead,{X,152.,319.},{X,6.,384.},9.);
                W.Post(Indigo,{X,6.,375.},43.,19.);
                W.Post(Pearl,{X,6.,334.},31.,63.);
                W.Post(Brass,{X,6.,299.},39.,7.);
                W.Lamp({X,6.,273.},J<7?FLinearColor(.93f,.613f,.344f):
                       FLinearColor(.363f,.681f,1.f),1756.f,435.f);
            }

            for(int I=0;I<31;++I){
                const double X=55744.+216.*I;
                for(int J=0;J<5;++J){
                    const double Q=std::cos(I*3.51+J*6.73);
                    W.Add(Wake,J%2?Pine:X<58400.?Copper:Mist,
                          {X+Q*37.,231.+J*86.,-143.51},{154.+36.*Q,25.+J*5.,2.63},
                          FRotator(0.,Q*7.,0.),Ball);
                }
            }
            // A row of vertical lehrs and brick chimneys gives way to
            // tall white linen silos on the laundry side of the inlet.
            for(int I=0;I<12;++I){
                const double X=54825.+652.*I;
                const double Z=801.+std::fmod(I*1217.,1432.);
                const Tone Band=I<6?Rust:Mist;
                W.Box(Indigo,{X,1782.,Z*.5-87.},{643.,916.,Z+174.});
                W.Box(Sea,{X-83.,2507.,Z},{827.,804.,2.24*Z});
                W.Box(Band,{X-253.,1325.,Z*.44},{47.,114.,Z});
                W.Box(Carbon,{X,1217.,26.},{661.,264.,87.});
                W.Post(Lead,{X-153.,1188.,-123.},83.,316.);
                W.Post(Lead,{X+153.,1188.,-123.},83.,316.);
                W.Box(Brass,{X,1097.,118.},{655.,19.,7.});
                for(int K=0;K<4;++K){
                    W.Box(Tile,{X+46.,1301.,257.+147.*K},{467.,61.,108.});
                    W.Box((I+K)%3?Lead:I<6?Amber:Ice,{X+46.,1267.,265.+147.*K},{417.,12.,22.});
                }
                W.Post(I<6?Rose:Stone,{X,1536.,Z+162.},I<6?117.:211.,408.);
                W.Post(Band,{X,1536.,Z+306.},I<6?126.:219.,33.);
                W.Post(Carbon,{X,1536.,Z+366.},I<6?131.:227.,17.);
                W.Post(Vermilion,{X,1536.,Z+389.},27.,32.);
                W.Box(Sea,{X,-2468.,Z*.47},{648.,1052.,Z*1.23});
                W.Box(Lead,{X+67.,-3171.,Z*.79},{651.,336.,Z*1.86});
                W.Box(Band,{X,-1931.,Z*.62},{61.,37.,Z*.66});
            }
        }

        static void Clock(Workshop& W)
        {
            W.Offset={54800.,-186.,0.};
            W.Box(Carbon,{0.,-95.,304.},{583.,269.,785.});
            W.Box(Sea,{0.,-48.,142.},{483.,114.,281.});
            W.Box(Lead,{0.,-41.,297.},{532.,198.,31.});
            W.Box(Brass,{0.,63.,296.},{529.,12.,11.});
            W.Box(Copper,{0.,14.,195.},{243.,21.,49.});
            W.Label(Street,{0.,26.,196.},TEXT("PUNCH CLOCK"),19.68f,90.);
            W.Box(Indigo,{0.,13.,102.},{209.,29.,129.});
            W.Box(Brass,{0.,25.,107.},{187.,9.,111.});
            W.Box(Sea,{0.,31.,104.},{177.,5.,99.});
            W.Coin(Street,Ink,{-36.,32.,110.},87.,7.);
            W.Coin(Street,Brass,{-36.,36.,110.},81.,3.);
            W.Coin(Street,Cream,{-36.,38.,110.},74.,1.5);
            for(int I=0;I<24;++I){
                const double A=.2617993878*I;
                const double R=I%2?30.3:27.4;
                W.Rod(Indigo,{-36.+R*std::sin(A),39.,110.+R*std::cos(A)},
                      {-36.+35.*std::sin(A),39.,110.+35.*std::cos(A)},1.37);
            }
            W.Rod(Indigo,{-36.,39.,110.},{-54.,39.,128.},2.63);
            W.Rod(Indigo,{-36.,39.,110.},{-21.,39.,105.},3.34);
            W.Box(Lead,{47.,30.,113.},{54.,11.,57.});
            W.Box(Brass,{47.,36.,109.},{47.,4.,11.});
            W.Box(Ebony,{47.,38.,109.},{39.,2.,6.});
            W.Box(Cream,{47.,39.,96.},{33.,2.,26.});
            for(int J=0;J<6;++J)
                W.Box(Carbon,{36.+J*4.,40.34,89.},{2.,.29,7.});
            W.Box(Amber,{47.,36.,128.},{32.,5.,4.});
            W.Lamp({-31.,106.,186.},{1.f,.727f,.462f},333.f,178.f);
            W.Offset=FVector::ZeroVector;
            W.Parts[Hand]->SetRelativeLocation({54764.,-145.7,110.});
            W.Add(Hand,Red,{0.,0.,10.},{1.,.38,37.});
        }

        static void Building(Workshop& W,bool East)
        {
            W.Base=East?Laundry:Glass;
            const double X=East?60450.:56350.;
            const double Door=East?61000.:55800.;
            const double Shaft=East?60000.:56800.;
            const Tone Trim=East?Navy:Claret;
            const Tone Eave=East?Stone:Rose;
            W.Box(Lead,{X,-782.,-98.},{2499.,1275.,134.});
            W.Box(Indigo,{X,-781.,893.},{2521.,1301.,44.});
            W.Box(Copper,{X,-137.,881.},{2531.,41.,17.});
            W.Box(Trim,{X,-183.,924.},{2479.,137.,25.});
            for(int J=0;J<7;++J){
                const double U=X-1017.+339.*J;
                W.Box(Tile,{U,-773.,974.},{368.,1147.,23.},FRotator(14.,0.,0.));
                W.Box(Celadon,{U+163.,-778.,972.},{17.,1101.,83.});
                W.Box(Eave,{U,-249.,927.},{336.,77.,99.});
                W.Box(East?Ice:Amber,{U,-208.,933.},{258.,13.,23.});
                W.Post(Lead,{U,-917.,1073.},141.,158.);
                W.Post(Stone,{U,-917.,1144.},151.,23.);
            }
            for(double S:{-1.,1.}){
                const double U=X+S*1041.;
                W.Post(Eave,{U,-681.,1391.},179.,941.);
                for(int K=0;K<6;++K)
                    W.Post(Lead,{U,-681.,1034.+146.*K},187.,19.);
                W.Post(Carbon,{U,-681.,1857.},223.,31.);
                W.Post(Vermilion,{U,-681.,1888.},29.,33.);
            }

            for(int J=0;J<2;++J){
                const bool Upper=J==1;
                const Tone Floor=Upper?Walnut:East?Tile:Lead;
                W.Offset={0.,0.,440.*J};
                W.Box(Floor,{X,-782.5,-16.},{2500.,1275.,32.});
                W.Box(Indigo,{X,-158.,344.},{2500.,21.,192.});
                W.Box(Eave,{X,-155.,359.},{2496.,28.,131.});
                W.Box(Brass,{X,-148.,286.},{2496.,28.,17.});
                W.Box(Trim,{X,-146.,406.},{2496.,27.,41.});
                for(double S:{-1.,1.}){
                    const double Edge=X+1250.*S;
                    const double Span=std::abs(Edge-Door)-100.;
                    const double U=Door+S*(100.+Span*.5);
                    W.Box(Trim,{U,-157.,46.},{Span,22.,92.});
                    W.Box(Stone,{U,-161.,93.},{Span,29.,11.});
                    W.Box(Brass,{U,-154.,209.},{Span,17.,7.});
                    W.Pane(W.Base,{U,-154.,169.},{Span-6.,1.2,151.});
                    const int Bays=Span>999.?11:4;
                    for(int K=0;K<Bays;++K){
                        const double V=Door+S*(100.+(K+.5)*Span/Bays);
                        W.Box(Lead,{V,-157.,169.},{8.,17.,156.});
                        W.Box(Brass,{V,-148.,174.},{4.,4.,149.});
                        W.Box(Indigo,{V,-149.,353.},{87.,13.,64.});
                        W.Box(East?Celadon:Copper,{V,-141.,353.},{69.,11.,37.});
                        for(int I=0;I<3;++I)
                            W.Add(Rain,I==0?Stone:Mist,
                                  {V-37.+I*37.,-152.31,142.+std::fmod(K*51.+I*44.,67.)},
                                  {.81,.81,15.+I*2.7},FRotator(5.,0.,0.),Ball);
                    }
                    W.Box(Lead,{Door+S*114.,-156.,127.},{28.,22.,254.});
                    W.Box(Brass,{Door+S*104.,-169.,124.},{8.,11.,248.});

                    // The two inside walls stop short of the upper passage.
                    // There is no raised threshold at either end of the span.
                    const double Skin=Edge-S*6.;
                    if(Upper&&(S<0.)==East){
                        W.Box(Indigo,{Skin,-349.5,204.},{12.,409.,408.});
                        W.Box(Indigo,{Skin,-1133.,204.},{12.,574.,408.});
                        W.Box(Trim,{Skin,-700.,366.},{12.,292.,84.});
                        W.Box(Brass,{Skin,-700.,321.},{24.,294.,13.});
                        W.Box(East?Ice:Amber,{Skin,-700.,312.},{27.,292.,4.});
                    }else{
                        W.Box(Trim,{Skin,-783.,208.},{12.,1273.,416.});
                    }
                    for(int K=0;K<7;++K){
                        const double Depth=-248.-154.*K;
                        if(Upper&&(S<0.)==East&&std::abs(Depth+700.)<218.)continue;
                        W.Box(Stone,{Skin-S*5.,Depth,163.},{3.,135.,259.});
                        W.Box(East?Tile:Walnut,{Skin-S*6.,Depth,191.},{2.,123.,161.});
                    }
                    // The service lift has 165 cm of shaft each side.
                    const double Width=std::abs(Edge-Shaft)-165.;
                    const double Rear=Shaft+S*(165.+Width*.5);
                    W.Box(Indigo,{Rear,-1418.,203.},{Width,14.,411.});
                    W.Box(Copper,{Rear,-1404.,278.},{Width,16.,13.});
                    W.Box(Eave,{Rear,-1403.,47.},{Width,18.,79.});
                }
                if(Upper){
                    W.Box(Lead,{Door,-155.,58.},{199.,18.,116.});
                    W.Box(Copper,{Door,-160.,114.},{199.,25.,11.});
                    W.Pane(W.Base,{Door,-154.,180.},{199.,1.19,134.});
                }
                // Brass wayfinding lines in old end-grain floors.
                for(int I=0;I<42;++I)
                    W.Box(Upper?Oak:Celadon,{X-1200.+I*58.44,-783.,.09},{1.19,1221.,.16});
                for(double U:{Door,Shaft}){
                    W.Box(Trim,{U,-776.,.23},{181.,1229.,.24});
                    for(double S:{-1.,1.})
                        W.Box(Brass,{U+S*79.,-776.,.41},{5.1,1221.,.29});
                }
                W.Box(Trim,{X,-700.,.45},{2498.,191.,.21});
                for(double S:{-1.,1.})
                    W.Box(East?Stone:Gold,{X,-700.+S*82.,.63},{2498.,4.,.23});
                for(int K=0;K<19;++K)
                    W.Box(K%2?Gold:Stone,{X-1141.+126.*K,-700.,.77},{15.,15.,.22},
                          FRotator(0.,45.,0.));
                for(int K=0;K<6;++K){
                    const double U=X-1034.+K*413.;
                    W.Box(Carbon,{U,-784.,389.},{33.,1237.,33.});
                    W.Box(Copper,{U,-784.,371.},{21.,1236.,6.});
                    W.Post(Lead,{U,-718.,349.},6.,55.);
                    W.Post(Trim,{U,-718.,318.},107.,16.);
                    W.Post(East?Ice:Pearl,{U,-718.,303.},91.,14.);
                    W.Post(Brass,{U,-718.,296.},99.,5.);
                    if(K%2==0)
                        W.Lamp({U,-718.,256.},East?FLinearColor(.516f,.796f,1.f):
                               FLinearColor(1.f,.641f,.421f),3494.f,582.f);
                }
                for(double D:{-391.,-1007.}){
                    W.Box(Lead,{X,D,371.},{2432.,41.,37.});
                    W.Box(Brass,{X,D,353.},{2428.,29.,8.});
                    W.Box(Cream,{X,D,346.},{2417.,11.,7.});
                }
                W.Box(Trim,{Shaft,-555.,316.},{306.,21.,58.});
                W.Label(W.Base,{Shaft,-543.,316.},TEXT("LIFT"),24.51f,90.);
                W.Label(W.Base,{Shaft,-567.,316.},Upper?TEXT("GLASS BRIDGE"):TEXT("EXIT"),21.8f);
            }
            W.Offset=FVector::ZeroVector;
            // A ribbed canopy and enamel lettering carry the two street
            // identities. The entry line stays two metres wide.
            W.Box(Lead,{Door,-74.,299.},{936.,181.,36.});
            W.Box(Brass,{Door,19.,296.},{943.,11.,11.});
            W.Box(Pearl,{Door,-37.,278.},{878.,91.,9.});
            W.Box(Trim,{Door,-122.,389.},{963.,111.,158.});
            W.Box(Copper,{Door,-44.,389.},{940.,16.,138.});
            W.Box(East?Navy:Cream,{Door,-34.,389.},{923.,8.,121.});
            W.Label(W.Base,{Door,-28.,391.},East?TEXT("KEEL WASHHOUSE"):TEXT("BELLWETHER GLASS"),
                    63.7f,90.,East?FColor(241,219,174):FColor(111,32,19));
            W.Label(W.Base,{Door,-175.,269.},TEXT("EXIT"),19.2f);
            W.Lamp({Door,-41.,232.},East?FLinearColor(.331f,.777f,1.f):
                   FLinearColor(.941f,.484f,.224f),2257.f,414.f);
        }

        static void Walkway(Workshop& W)
        {
            W.Base=Bridge;
            W.Box(Sea,{58400.,-700.,421.},{1600.,322.,33.});
            W.Box(Lead,{58400.,-700.,438.},{1600.,292.,4.});
            W.Box(Navy,{58400.,-700.,440.24},{1600.,191.,.47});
            W.Box(Indigo,{58400.,-700.,821.},{1600.,321.,28.});
            W.Box(Copper,{58400.,-700.,807.},{1598.,247.,7.});
            for(double S:{-1.,1.}){
                const double Y=-700.+S*157.;
                W.Box(Carbon,{58400.,S<0.?Y-21.:Y,474.},{1607.,21.,119.});
                W.Box(Brass,{58400.,S<0.?Y-21.:Y,531.},{1605.,21.,12.});
                W.Box(Lead,{58400.,Y,739.},{1603.,15.,14.});
                W.Box(Sea,{58400.,Y,795.},{1605.,29.,48.});
                W.Box(S>0.?Ice:Amber,{58400.,Y,766.},{1600.,19.,7.});
                W.Box(Brass,{58400.,-700.+82.*S,440.63},{1600.,4.,.21});
                W.Pane(Bridge,{58400.,Y,653.},{1597.,1.1,235.});
                for(int I=0;I<8;++I){
                    const double X=57600.+200.*I;
                    if(I!=4||S>0.)W.Box(Lead,{X,Y,623.},{15.,19.,384.});
                    W.Rod(Sea,{X,Y+S*21.,485.},{X+200.,Y+S*21.,754.},14.);
                    W.Rod(Copper,{X,Y+S*29.,484.},{X+200.,Y+S*29.,751.},5.);
                }
            }
            for(int I=0;I<9;++I){
                const double X=57600.+I*200.;
                W.Box(Lead,{X,-700.,389.},{37.,357.,41.});
                W.Box(Carbon,{X,-700.,790.},{29.,306.,21.});
                W.Box(Stone,{X,-700.,774.},{19.,286.,13.});
                if(I%3==1)
                    W.Lamp({X,-700.,706.},I<4?FLinearColor(.982f,.541f,.253f):
                           FLinearColor(.217f,.651f,1.f),1451.f,329.f);
            }
            // A view through to the cooling beds. The sight below the
            // gantry from the pavement is open to the estuary.
            W.Box(Lead,{58400.,-1501.,133.},{1423.,403.,609.});
            W.Box(Sea,{58400.,-1441.,428.},{1523.,321.,37.});
            W.Box(Copper,{58400.,-1269.,430.},{1489.,17.,19.});
            for(int I=0;I<6;++I){
                const double X=57780.+244.*I;
                W.Post(I<3?Rose:Stone,{X,-1431.,654.},164.,441.);
                W.Post(Lead,{X,-1431.,854.},197.,44.);
                W.Post(I<3?Amber:Ice,{X,-1431.,881.},188.,11.);
                W.Post(Copper,{X,-1431.,597.},177.,28.);
                W.Box(Lead,{X,-1294.,53.},{74.,19.,321.});
            }
            // Structural skirting closes off the drop below the bridge.
            W.Box(Sea,{58400.,-168.,29.},{1600.,37.,113.});
            W.Box(Lead,{58400.,-156.,94.},{1600.,19.,11.});
            for(int J=0;J<12;++J)
                W.Post(Brass,{57657.+135.*J,-166.,109.},13.,81.);
            W.Box(Amber,{58400.,-158.,143.},{1597.,14.,8.});
        }

        static void Lift(Workshop& W,bool East)
        {
            const Group Car=East?EastCar:WestCar;
            const Group Room=East?Laundry:Glass;
            const Tone Trim=East?Navy:Claret;
            const double X=East?60000.:56800.;
            W.Base=Room;
            W.Offset={X,0.,0.};
            W.Box(Lead,{0.,-1719.,417.},{330.,12.,909.});
            W.Box(Indigo,{0.,-1568.,881.},{330.,337.,33.});
            W.Box(Carbon,{0.,-1568.,-69.},{330.,337.,37.});
            for(double S:{-1.,1.}){
                W.Box(Lead,{S*161.,-1564.,402.},{8.,321.,942.});
                W.Box(Brass,{S*154.,-1536.,391.},{6.,33.,801.});
            }
            // Each lift has two landing pairs and an independent travelling
            // pair. Two 50 cm panels per side telescope behind each jamb.
            for(int I=0;I<3;++I){
                const bool Cabin=I==2;
                W.Offset={X,0.,I==1?440.:0.};
                for(double S:{-1.,1.}){
                    for(int K=0;K<2;++K){
                        const Group Leaf=Group(Car+3+4*I+2*K+(S>0.?1:0));
                        const double Y=(Cabin?-1428.:-1411.)-5.*K;
                        const double Face=Cabin?-1.:1.;
                        W.Add(Leaf,Cabin?Tile:Zinc,{0.,Y,120.},{50.01,3.,240.});
                        W.Add(Leaf,Trim,{0.,Y+1.69*Face,134.},{42.,.62,166.});
                        W.Add(Leaf,Brass,{0.,Y+2.*Face,134.},{5.,.51,127.});
                        W.Add(Leaf,Lead,{0.,Y+1.84*Face,31.},{42.,.82,9.});
                        if(K==0)W.Add(Leaf,Pearl,{-S*21.,Y+2.41*Face,120.},{2.,.61,199.});
                    }
                }
                if(Cabin)continue;
                const Group Indicator=Group(Car+1+I);
                W.Box(Indigo,{0.,-1404.,321.},{330.,23.,164.});
                W.Box(Copper,{0.,-1386.,317.},{312.,14.,129.});
                W.Box(Trim,{0.,-1377.,317.},{303.,7.,119.});
                W.Label(Room,{0.,-1372.,337.},East?TEXT("KEEL   /   LIFT"):TEXT("BELLWETHER   /   LIFT"),
                        19.6f,90.);
                W.Label(Room,{0.,-1372.,297.},I?TEXT("1    BRIDGE"):TEXT("G    STREET"),21.f,90.);
                W.Add(Indicator,Mint,{0.,-1370.,268.},{201.,8.,6.});
                W.Box(Brass,{0.,-1421.,-.59},{217.,31.,1.91});
                W.Box(Amber,{0.,-1411.,.47},{195.,3.,.27});
                for(double S:{-1.,1.}){
                    W.Box(Lead,{132.5*S,-1394.,123.},{65.,24.,246.});
                    W.Box(Copper,{132.5*S,-1381.,126.},{58.,7.,224.});
                    W.Box(Trim,{132.5*S,-1376.,129.},{49.,5.,199.});
                    W.Box(Brass,{132.5*S,-1372.,128.},{7.,5.,117.});
                }
                W.Box(Indigo,{132.,-1369.,121.},{29.,13.,65.});
                W.Coin(Room,Brass,{132.,-1360.,117.},19.,7.);
                W.Coin(Room,Carbon,{132.,-1355.,117.},14.,5.);
                W.Coin(Indicator,Mint,{132.,-1352.,117.},12.,2.5);
                W.Label(Room,{132.,-1361.,138.},TEXT("CALL"),6.f,90.);
                W.Lamp({0.,-1301.,237.},East?FLinearColor(.193f,.743f,1.f):
                       FLinearColor(.94f,.58f,.25f),1047.f,254.f);
            }

            W.Base=Car;
            W.Box(Carbon,{0.,-1570.,-11.},{306.,280.,22.});
            W.Box(Trim,{0.,-1570.,.16},{287.,263.,.32});
            W.Box(Pine,{0.,-1570.,293.},{304.,279.,23.});
            W.Box(Pearl,{0.,-1570.,279.},{237.,221.,9.});
            W.Box(Sea,{0.,-1707.,143.},{301.,5.,286.});
            W.Box(Brass,{0.,-1703.,157.},{232.,2.,157.});
            W.Box(Trim,{0.,-1701.,157.},{226.,2.,151.});
            W.Label(Car,{0.,-1699.,179.},TEXT("1    /    GLASS BRIDGE"),14.5f,90.);
            W.Label(Car,{0.,-1699.,139.},East?TEXT("G    /    KEEL"):TEXT("G    /    BELLWETHER"),14.5f,90.);
            W.Box(Lead,{0.,-1443.,261.},{295.,16.,43.});
            W.Label(Car,{0.,-1452.,263.},TEXT("STAND CLEAR"),14.89f);
            for(double S:{-1.,1.}){
                W.Box(Sea,{S*148.,-1572.,139.},{6.,272.,278.});
                W.Box(Copper,{S*141.,-1572.,97.},{6.,252.,5.});
                W.Box(Gold,{S*142.,-1572.,230.},{7.,252.,7.});
                W.Box(Carbon,{S*126.,-1439.,126.},{52.,5.,253.});
                for(int K=0;K<6;++K)
                    W.Box(East?Celadon:Walnut,{S*144.,-1468.-K*41.,161.},{5.,33.,107.});
                for(int K=0;K<2;++K)
                    W.Coin(Car,Brass,{S*143.,-1503.,124.+K*26.},16.,9.,true);
            }
            W.Lamp({0.,-1558.,234.},{1.f,.858f,.64f},1197.f,288.f);
            W.Offset=FVector::ZeroVector;
            W.Base=Room;
        }

        static void InspectionWindow(Workshop& W)
        {
            W.Base=Bridge;
            W.Offset={58400.,-862.,440.};
            for(double S:{-1.,1.}){
                W.Box(Carbon,{S*89.,-5.,145.},{64.,17.,171.});
                W.Box(Brass,{S*89.,4.,145.},{58.,4.,165.});
                W.Box(Sea,{S*89.,6.,145.},{53.,3.,161.});
                W.Box(Lead,{0.,-4.,145.+S*71.},{179.,21.,34.});
                W.Box(Brass,{0.,5.,145.+S*81.},{181.,7.,4.});
            }
            W.Pane(Bridge,{0.,2.,142.},{123.,.89,127.});
            for(int K=0;K<24;++K){
                const double A=K*.2617993878,B=A+.2617993878;
                W.Rod(Sea,{59.*std::sin(A),3.,142.+59.*std::cos(A)},
                      {59.*std::sin(B),3.,142.+59.*std::cos(B)},11.);
            }
            for(int I=0;I<36;++I){
                const double A=I*.1745329252,R=I%3?60.1:56.4;
                W.Rod(I%3?Mist:Cream,{R*std::sin(A),11.,142.+R*std::cos(A)},
                      {64.*std::sin(A),11.,142.+64.*std::cos(A)},1.44);
            }
            // Static scratches and two registration marks are visible
            // through the movable triangular glass.
            W.Rod(Mist,{-41.,11.,117.},{-3.,11.,186.},1.21);
            W.Rod(Mist,{-3.,11.,186.},{39.,11.,118.},1.21);
            W.Coin(Bridge,Amber,{-18.,11.,148.},5.41,1.53);
            W.Coin(Bridge,Ice,{19.,11.,147.},5.41,1.53);
            W.Label(Bridge,{0.,12.,213.},TEXT("I"),12.4f,90.);
            W.Label(Bridge,{68.,12.,105.},TEXT("II"),13.4f,90.);
            W.Label(Bridge,{-68.,12.,105.},TEXT("III"),13.4f,90.);
            for(double S:{-1.,1.}){
                W.Box(Copper,{S*96.,9.,147.},{28.,4.,112.});
                W.Box(Indigo,{S*96.,11.,149.},{21.,4.,104.});
                W.Box(S<0.?Amber:Ice,{S*96.,13.,149.},{7.,2.,77.});
            }
            W.Lamp({0.,133.,188.},{.756f,.833f,1.f},294.f,241.f);
            W.Offset=FVector::ZeroVector;
            W.Parts[Prism]->SetRelativeLocation({58400.,-848.,582.});
            for(int J=0;J<3;++J){
                const double A=J*2.0943951024,B=A+2.0943951024;
                W.Rod(Brass,{53.*std::sin(A),0.,53.*std::cos(A)},
                      {53.*std::sin(B),0.,53.*std::cos(B)},3.,Prism);
            }
            W.Pane(Prism,{0.,-.81,0.},{50.,.8,48.});
            W.Add(Prism,Gold,{0.,.43,34.},{3.14,1.43,59.});
            W.Add(Prism,Amber,{0.,.53,58.},{9.,1.41,9.},FRotator(45.,0.,0.));
            W.Coin(Prism,Gold,{0.,.61,0.},12.,2.);
        }

        static void Counter(Workshop& W,int Site)
        {
            const bool East=Site==3||Site==4;
            const bool Staff=Site==1||Site==3;
            const double X=Site==1?55400.:Site==2?57300.:Site==3?61400.:59500.;
            const Tone Accent=East?Navy:Claret;
            const TCHAR* Words=Site==1?TEXT("GLAZIER"):Site==2?TEXT("INSPECTION"):
                Site==3?TEXT("NIGHT CREW"):TEXT("WASH CYCLE");
            W.Base=East?Laundry:Glass;
            W.Offset={X,-1379.,0.};
            W.Box(Lead,{0.,23.,43.},{422.,35.,86.});
            W.Box(Brass,{0.,23.,88.},{434.,38.,6.});
            W.Box(East?Cream:Oak,{0.,23.,94.},{438.,41.,6.});
            W.Box(Copper,{0.,39.,46.},{351.,6.,63.});
            W.Box(Accent,{0.,42.,46.},{336.,4.,57.});
            W.Label(W.Base,{0.,44.66,46.},Words,23.35f,90.);
            W.Box(Carbon,{0.,-12.,271.},{424.,37.,51.});
            W.Box(Brass,{0.,8.,270.},{402.,5.,47.});
            W.Box(Accent,{0.,12.,270.},{394.,4.,41.});
            W.Label(W.Base,{0.,14.77,270.},Words,21.33f,90.);
            W.Box(Pearl,{0.,8.,238.},{381.,36.,6.});
            for(double S:{-1.,1.}){
                W.Post(Lead,{S*204.,-2.,173.},24.,199.);
                W.Post(Copper,{S*204.,-2.,176.},29.,28.);
                W.Rod(Brass,{S*204.,-2.,242.},{S*204.,33.,285.},6.);
                if(Staff){
                    const double U=S*151.;
                    for(int J=0;J<4;++J){
                        W.Box(Walnut,{U,-9.,127.+J*31.},{73.,37.,6.});
                        W.Box(Ice,{U,10.,127.+J*31.},{46.,1.,1.91});
                        if(J<3){
                            W.Box(J%2?Accent:Tile,{U,-7.,142.+J*31.},{64.,31.,22.});
                            W.Box(Cream,{U,9.,142.+J*31.},{32.,4.,11.});
                            W.Box(Lead,{U,12.,142.+J*31.},{24.,3.,3.});
                        }
                    }
                }
            }
            W.Lamp({74.,116.,187.},East?FLinearColor(.678f,.861f,1.f):
                   FLinearColor(1.f,.699f,.478f),389.f,232.f);
            W.Lamp({-113.,124.,177.},East?FLinearColor(.44f,.73f,1.f):
                   FLinearColor(.977f,.445f,.238f),208.f,213.f);
            W.Offset=FVector::ZeroVector;
        }

        static void Glazier(Workshop& W)
        {
            W.Base=Glass;
            W.Offset={55400.,-1379.,0.};
            W.Box(Sea,{-31.,21.,101.},{178.,39.,6.});
            W.Box(Walnut,{-28.,2.,126.},{119.,11.,43.});
            // A cutting jig holds three samples of varying thickness.
            for(int I=0;I<3;++I){
                const double X=-68.+41.*I;
                W.Box(Copper,{X,12.,129.},{34.,7.,51.});
                W.Box(I==1?Jade:Tile,{X,16.,129.},{28.,3.,44.});
                W.Rod(I==1?Gold:Ice,{X-11.,18.,112.},{X+9.,18.,147.},1.21);
                W.Pane(Glass,{X,19.,129.},{31.,.81,47.});
                W.Box(Brass,{X,21.,105.},{36.,28.,4.});
            }
            W.Box(Cream,{61.,24.,98.12},{57.,32.,1.91});
            W.Box(Brass,{52.,18.,99.86},{38.,3.,1.27});
            W.Rod(Lead,{29.,39.,99.24},{56.,26.,99.24},2.13);
            W.Post(Lead,{-151.,23.,110.},21.,26.);
            W.Post(Brass,{-151.,23.,124.},23.,6.);
            for(int J=0;J<5;++J)
                W.Rod(J%2?Copper:Oak,{-151.+J,23.,113.},{-162.+5.*J,21.,139.+J},3.);
            W.Offset=FVector::ZeroVector;
        }

        static void Kiln(Workshop& W)
        {
            W.Base=Glass;
            W.Offset={57300.,-1379.,0.};
            W.Box(Indigo,{0.,-19.,160.},{351.,17.,162.});
            W.Box(Rust,{0.,-10.,160.},{323.,11.,139.});
            W.Box(Orange,{0.,-3.,158.},{307.,5.,127.});
            for(int J=-7;J<=7;++J){
                W.Box(J%2?Rose:Walnut,{22.*J,1.,226.},{21.,13.,13.});
                W.Orb(Amber,{J*19.,1.,154.},{29.,9.,102.+std::sin(1.77*J)*19.});
                W.Add(Flame,Pearl,{J*19.,4.,134.+13.*std::sin(J*4.19)},
                      {24.,8.,67.+14.*std::cos(4.13*J)},FRotator(11.*J,0.,0.),Ball);
            }
            for(double S:{-1.,1.}){
                W.Post(Carbon,{S*157.,14.,173.},18.,217.);
                W.Post(Brass,{S*157.,14.,147.},25.,11.);
                W.Post(Lead,{S*157.,14.,212.},29.,19.);
                W.Coin(Glass,Carbon,{S*109.,21.,144.},49.,18.);
                W.Coin(Glass,Copper,{S*109.,29.,144.},42.,7.);
                W.Coin(Glass,Ebony,{S*109.,34.,144.},33.,6.);
                for(int J=0;J<5;++J){
                    const double A=J*1.256637061;
                    W.Rod(Brass,{S*109.,38.,144.},
                          {S*109.+17.*std::sin(A),38.,144.+17.*std::cos(A)},3.71);
                }
            }
            W.Box(Carbon,{0.,19.,138.},{178.,17.,77.});
            W.Box(Brass,{0.,27.,161.},{159.,6.,4.47});
            W.Box(Sea,{0.,24.,121.},{148.,8.,36.});
            for(int J=0;J<3;++J){
                const double X=(J-1)*48.;
                W.Coin(Glass,Copper,{X,29.,141.},39.,5.);
                W.Coin(Glass,Tile,{X,32.,141.},32.,3.);
                W.Pane(Glass,{X,34.,141.},{24.,.91,24.});
                W.Label(Glass,{X,30.,114.},J==0?TEXT("CLOCK"):J==1?TEXT("SEAM"):TEXT("THUMB"),
                        8.64f,90.);
            }
            for(int J=0;J<12;++J){
                const double A=.5235987756*J;
                W.Coin(Glass,Pearl,{-48.+12.*std::sin(A),35.,141.+12.*std::cos(A)},1.68,1.);
            }
            W.Rod(Brass,{-48.,35.,141.},{-55.,35.,146.},1.53);
            W.Rod(Brass,{-48.,35.,141.},{-46.,35.,133.},1.29);
            W.Rod(Gold,{-11.,35.,131.},{10.,35.,151.},1.69);
            for(int J=-2;J<=2;++J)
                W.Rod(Cream,{-4.+J*3.41,35.,144.+J*3.32},{3.+J*3.41,35.,138.+J*3.32},.94);
            W.Orb(Stone,{48.,35.,141.},{16.,1.42,24.},FRotator(-16.,0.,0.));
            for(int J=-3;J<=3;++J)
                W.Rod(Copper,{43.,36.,140.+2.31*J},{53.,36.,142.+2.31*J},.91);
            for(int J=0;J<24;++J){
                const double A=J*.2617993878,B=A+.2617993878;
                W.Rod(Gold,{21.*std::sin(A),39.,141.+21.*std::cos(A)},
                      {21.*std::sin(B),39.,141.+21.*std::cos(B)},3.37,FrameRing);
            }
            W.Add(Detent,Amber,{0.,38.,105.},{39.,4.,4.});
            W.Offset=FVector::ZeroVector;
            W.Parts[Winder]->SetRelativeLocation({57409.,-1338.,144.});
            W.Add(Winder,Gold,{9.,0.,0.},{18.,2.,3.3});
            W.Coin(Winder,Walnut,{18.,.68,0.},6.,4.);
        }

        static void Bird(Workshop& W,double X,double Y,double H,double R)
        {
            // Rosa's embroidered bird. The eye and six wing stitches are
            // raised above the fabric, echoed on the pillow in the dorm.
            W.Orb(Slicker,{X,Y,H},{22.*R,2.52*R,13.74*R},FRotator(16.,0.,0.));
            W.Orb(Jade,{X+8.*R,Y,H+6.44*R},{12.*R,3.12*R,11.4*R});
            W.Coin(W.Base,Ebony,{X+10.*R,Y+1.66*R,H+8.36*R},2.46*R,.72*R);
            W.Coin(W.Base,White,{X+10.37*R,Y+2.14*R,H+8.82*R},.67*R,.32*R);
            W.Rod(Brass,{X+13.*R,Y,H+6.88*R},{X+20.*R,Y,H+6.51*R},1.71*R);
            for(int J=0;J<6;++J)
                W.Rod(J%2?Celadon:Wax,{X-(J+5.)*R,Y+1.76*R,H+R*(J-6.)},
                      {X+(4.-J)*R,Y+1.77*R,H+(J-2.)*R},1.17*R);
            W.Rod(Pine,{X-8.*R,Y,H-1.89*R},{X-18.*R,Y,H-3.41*R},3.51*R);
            W.Rod(Slicker,{X-8.*R,Y,H-3.31*R},{X-14.*R,Y,H-6.71*R},2.53*R);
            for(double S:{-1.,1.})
                W.Rod(Chestnut,{X+S*2.61*R,Y,H-4.1*R},{X+S*4.7*R,Y,H-9.1*R},.79*R);
        }

        static void Sewing(Workshop& W)
        {
            W.Base=Laundry;
            W.Offset={61400.,-1379.,0.};
            W.Box(Navy,{-23.,18.,100.},{137.,43.,6.});
            W.Orb(Cream,{-21.,11.,123.},{91.,21.,44.},FRotator(4.,0.,0.));
            W.Coin(Laundry,Oak,{-19.,24.,130.},51.,7.);
            W.Coin(Laundry,White,{-19.,29.,130.},46.,4.);
            W.Box(Brass,{-19.,24.,156.},{11.,5.,6.});
            Bird(W,-19.,32.,129.,.82);
            for(int J=0;J<3;++J){
                const double X=-91.+13.*J;
                W.Post(Walnut,{X,23.,108.},7.,22.);
                W.Post(J==0?Jade:J==1?Cream:Wax,{X,23.,109.},11.,15.);
            }
            W.Rod(Slicker,{-92.,25.,115.},{-57.,32.,108.},.61);
            W.Rod(Slicker,{-57.,32.,108.},{-29.,33.,123.},.61);
            W.Box(Cream,{62.,24.,98.31},{57.,28.,2.34});
            W.Box(Navy,{71.,27.,100.},{31.,6.,1.38});
            W.Post(Lead,{114.,12.,141.},8.,92.);
            W.Rod(Lead,{114.,12.,183.},{85.,12.,209.},6.);
            W.Post(Navy,{85.,12.,201.},33.,19.);
            W.Post(Amber,{85.,12.,189.},26.,6.);
            W.Offset=FVector::ZeroVector;
        }

        static void Washer(Workshop& W)
        {
            W.Base=Laundry;
            W.Offset={59500.,-1379.,0.};
            W.Box(Indigo,{0.,-3.,145.},{369.,49.,121.});
            W.Box(Stone,{0.,18.,149.},{342.,11.,107.});
            W.Box(Navy,{0.,23.,148.},{324.,7.,96.});
            W.Box(Brass,{0.,21.,211.},{256.,11.,27.});
            W.Box(Carbon,{0.,29.,211.},{246.,7.,21.});
            W.Coin(Laundry,Lead,{0.,23.,150.},101.,12.);
            W.Coin(Laundry,Brass,{0.,29.,150.},94.,6.);
            W.Coin(Laundry,Indigo,{0.,33.,150.},87.,4.);
            W.Box(Zinc,{51.,35.,151.},{13.,11.,39.});
            W.Box(Copper,{58.,37.,151.},{7.,6.,23.});
            W.Box(Brass,{-42.,34.,152.},{14.,7.,11.});
            W.Box(Stone,{-42.,38.,152.},{8.,4.,6.});
            for(double S:{-1.,1.}){
                W.Post(Copper,{S*154.,3.,179.},18.,181.);
                W.Post(Brass,{S*154.,3.,196.},22.,9.);
                W.Post(Lead,{S*154.,3.,221.},24.,14.);
                W.Rod(Copper,{S*154.,3.,222.},{S*231.,3.,222.},16.);
                W.Box(Lead,{S*103.,28.,147.},{67.,14.,79.});
                W.Box(Indigo,{S*103.,35.,147.},{58.,6.,73.});
                for(int J=0;J<6;++J)
                    W.Box(Zinc,{S*103.,38.,119.+10.*J},{39.,5.,4.});
            }
            W.Pane(Laundry,{0.,41.,150.},{71.,.83,71.});
            W.Rod(Mist,{-23.,41.71,171.},{-5.,41.71,182.},1.34);
            for(int I=0;I<3;++I){
                const Group Cycle=Group(ClearGlass+I);
                const Tone Colour=I==0?White:I==1?Amber:Aqua;
                W.Label(Cycle,{0.,34.,211.},I==0?TEXT("CLEAR"):I==1?TEXT("STEAM"):TEXT("RINSE"),
                        13.46f,90.,I==0?FColor(238,238,230):I==1?FColor(255,172,51):FColor(95,239,231));
                for(double S:{-1.,1.}){
                    W.Add(Cycle,Colour,{74.*S,34.,211.},{63.,3.,6.});
                    W.Coin(Cycle,Colour,{103.*S,39.,176.},8.,4.);
                }
            }
            // Physical steam remains localized to the inspection port.
            // Small drops and edge beads stay readable without the glass
            // material on a minimal cook.
            for(int J=0;J<7;++J){
                const double A=J*.8975979;
                W.Pane(Haze,{14.*std::sin(A),38.,150.+15.*std::cos(A)},{37.,3.,29.},true);
                W.Orb(Stone,{32.*std::sin(A),39.,150.+32.*std::cos(A)},{1.5,1.31,2.83});
                W.Add(Steam,Amber,{24.*std::cos(A),40.,150.+28.*std::sin(A)},
                      {2.81,1.43,5.1},FRotator(11.,0.,0.),Ball);
                W.Add(Rinse,Aqua,{(J-3)*9.,40.,132.+4.61*std::sin(J*1.83)},
                      {8.,1.71,3.81},FRotator(8.,0.,0.),Ball);
            }
            W.Offset=FVector::ZeroVector;
            W.Parts[Drum]->SetRelativeLocation({59500.,-1342.,150.});
            W.Coin(Drum,Tile,{0.,-1.,0.},77.,1.34);
            for(int J=0;J<18;++J){
                const double A=J*.34906585;
                W.Coin(Drum,Ebony,{34.*std::cos(A),0.,34.*std::sin(A)},3.56,1.14);
                if(J%6==0)
                    W.Add(Drum,J==0?Blue:J==6?Cream:Stone,{14.*std::cos(A),.93,14.*std::sin(A)},
                          {32.,2.,23.},FRotator(20.*J,0.,0.),Ball);
            }
        }

        static void Cots(Workshop& W)
        {
            // Six single cots are aligned along the upper east wall.
            // The privacy rail follows the two short edges of the first
            // cot. Its open side faces the player and keeps the bird visible.
            W.Base=Laundry;
            const TCHAR* Tags[]={TEXT("01"),TEXT("02"),TEXT("03"),TEXT("04"),TEXT("05"),TEXT("06")};
            for(int I=0;I<6;++I){
                const double X=61400.-223.*I;
                W.Offset={X,-1379.,440.};
                W.Box(Lead,{0.,2.,37.},{204.,77.,9.});
                W.Box(Cream,{0.,2.,47.},{199.,74.,15.});
                W.Box(I%2?Tile:Navy,{-28.,3.,56.},{139.,76.,7.});
                W.Box(I%2?Celadon:Blue,{-31.,38.,49.},{139.,7.,18.});
                W.Box(White,{29.,3.,60.},{13.,73.,3.41});
                W.Box(White,{29.,38.,49.},{13.,7.,24.});
                W.Box(Stone,{65.,-21.,71.},{61.,26.,39.},FRotator(0.,0.,-14.));
                W.Orb(White,{64.,1.,77.},{66.,43.,47.},FRotator(0.,0.,11.));
                for(double S:{-1.,1.}){
                    for(double D:{-1.,1.})
                        W.Post(Lead,{S*98.,D*32.,43.},5.5,84.);
                    W.Rod(Lead,{S*98.,-32.,82.},{S*98.,32.,82.},5.);
                    W.Rod(Brass,{S*98.,-30.,65.},{S*98.,30.,65.},4.);
                    W.Box(Stone,{S*99.,1.,15.},{8.,67.,6.});
                }
                W.Box(Lead,{0.,-19.,151.},{171.,19.,49.});
                W.Box(Brass,{0.,-7.,152.},{164.,7.,41.});
                W.Box(Navy,{0.,-2.,152.},{157.,5.,34.});
                W.Label(Laundry,{0.,1.,152.},Tags[I],24.f,90.);
                W.Post(Indigo,{-74.,2.,164.},19.,41.);
                W.Post(Cream,{-74.,2.,141.},16.,21.);
                W.Post(Brass,{-74.,2.,128.},18.,6.);
                if(I%2==0)
                    W.Lamp({-74.,23.,116.},{.857f,.718f,.438f},181.f,147.f);
                if(I)continue;
                Bird(W,63.,23.,77.,1.04);
                W.Post(Brass,{-34.,6.,60.},41.,2.41);
                W.Post(White,{-34.,6.,61.},36.,1.63);
                W.Rod(Slicker,{-49.,6.,62.},{-24.,3.,62.},1.4);
                W.Rod(Silver,{-37.,-8.,62.7},{-29.,17.,62.91},1.14);
                W.Add(KeptLamp,Amber,{-74.,2.,142.},{22.,22.,28.},FRotator::ZeroRotator,Cylinder);
                for(double S:{-1.,1.}){
                    W.Rod(Brass,{S*106.,-14.,212.},{S*106.,37.,212.},4.);
                    W.Rod(Lead,{S*106.,-14.,212.},{S*106.,-14.,393.},4.);
                    for(int J=0;J<5;++J){
                        const double Y=-9.+9.71*J;
                        W.Add(Private,J%2?Tile:Celadon,{S*106.,Y,124.},{10.61,11.,171.},
                              FRotator::ZeroRotator,Cylinder);
                        W.Add(Private,Cream,{S*106.,Y,59.},{10.91,11.24,6.},
                              FRotator::ZeroRotator,Cylinder);
                        W.Add(Private,Gold,{S*106.,Y,209.},{4.,4.,14.},
                              FRotator::ZeroRotator,Cylinder);
                    }
                }
            }
            W.Offset=FVector::ZeroVector;
        }


        static void Ledger(Workshop& W)
        {
            W.Base=Glass;
            W.Offset={55400.,-1379.,440.};
            W.Box(Walnut,{0.,3.,43.},{299.,49.,86.});
            W.Box(Oak,{0.,6.,89.},{317.,69.,6.});
            W.Box(Brass,{0.,41.,88.},{311.,1.7,2.11});
            W.Box(Carbon,{0.,-14.,142.},{181.,19.,103.});
            W.Box(Claret,{0.,-1.,142.},{174.,9.,94.});
            W.Label(Glass,{0.,5.,176.},TEXT("DOCK   /   NIGHT HOURS"),11.2f,90.);
            W.Box(Oak,{0.,6.,125.},{109.,8.,68.});
            for(double S:{-1.,1.}){
                W.Box(Cream,{26.*S,10.,125.},{50.,1.,62.});
                W.Box(Tan,{41.*S,10.83,125.},{.82,.48,59.});
                for(int J=0;J<8;++J){
                    W.Box(Stone,{26.*S,11.,101.+J*7.},{45.,.5,.58});
                    if(J<6)W.Box(Lead,{24.*S,11.21,104.+J*7.},{12.+(J*3)%13,.56,1.11},
                                    FRotator(-3.*S,0.,0.));
                }
                W.Post(Copper,{S*117.,-7.,144.},6.,106.);
                W.Post(Brass,{S*117.,-7.,129.},9.,8.);
                W.Box(Brass,{S*117.,4.,193.},{33.,42.,13.});
                W.Box(Pearl,{S*117.,7.,186.},{29.,31.,6.});
                W.Box(Lead,{S*113.,23.,59.},{32.,12.,8.});
                W.Box(Brass,{S*113.,30.,59.},{21.,8.,4.});
                W.Lamp({S*112.,77.,156.},{.988f,.717f,.481f},383.f,208.f);
            }
            W.Box(Pine,{0.,27.,92.5},{114.,26.,1.});
            W.Post(Indigo,{-86.,11.,97.},16.,10.);
            W.Post(Brass,{-86.,11.,103.},12.,4.);
            W.Rod(Lead,{-86.,11.,101.},{-94.,16.,141.},2.45);
            W.Rod(Copper,{-94.,16.,141.},{-95.,16.,144.},2.55);
            W.Add(Blank,Stone,{0.,27.,93.52},{41.,18.,.75});
            for(int I=0;I<6;++I){
                const double X=(I-2.5)*17.;
                W.Add(Extra,Red,{X,26.,94.8},{14.,14.,3.6},FRotator::ZeroRotator,Cylinder);
                W.Add(Extra,Gold,{X,26.,96.74},{6.7,6.7,.34},FRotator::ZeroRotator,Cylinder);
                W.Add(Split,Brass,{I<3?-22.:22.,27.,95.+(I%3)*4.},{17.,17.,3.84},
                      FRotator::ZeroRotator,Cylinder);
            }
            W.Add(BrassDisc,Gold,{0.,27.,95.},{19.,19.,4.},FRotator::ZeroRotator,Cylinder);
            W.Add(BrassDisc,Oak,{0.,27.,97.15},{9.,9.,.5},FRotator::ZeroRotator,Cylinder);
            W.Add(Cover,Ebony,{0.,14.,125.},{109.,4.,68.});
            W.Add(Cover,Lead,{0.,25.,95.},{51.,23.,4.});
            W.Add(Cover,Blue,{0.,25.,97.5},{48.,20.,1.3});
            for(double S:{-1.,1.}){
                W.Pane(Split,{S*26.,17.,125.},{48.,2.,64.});
                W.Add(Split,Ice,{S*2.,17.,125.},{1.4,3.,64.});
                W.Add(Split,Mist,{S*26.,17.,157.},{49.,3.,1.33});
                W.Add(Split,Gold,{S*50.,17.,125.},{1.4,3.,64.});
                W.Rod(Mist,{S*4.,19.,113.},{S*27.,19.,144.},.81,Split);
            }
            W.Offset=FVector::ZeroVector;
        }

        static void Supplies(Workshop& W)
        {
            for(int I=0;I<3;++I){
                const bool East=I>=2;
                W.Base=East?Laundry:Glass;
                W.Offset={East?60627.:56111.,-1378.,(I%2)*440.};
                W.Box(Lead,{0.,-21.,107.},{703.,15.,214.});
                for(int K=-2;K<=2;++K)
                    W.Box(Copper,{166.*K,1.,105.},{7.,43.,210.});
                for(int L=0;L<3;++L){
                    const double H=49.+64.*L;
                    W.Box(Carbon,{0.,1.,H},{681.,52.,9.});
                    for(int J=-5;J<=5;++J){
                        const double X=59.*J;
                        if(East){
                            W.Orb(J%3?Tile:Celadon,{X,3.,H+27.},{56.,43.,44.});
                            W.Box(Ice,{X,17.,H+26.},{14.,7.,21.});
                        }else{
                            W.Post(J%3?Sea:Walnut,{X,4.,H+24.},33.,41.);
                            W.Post(J%3?Jade:Brass,{X,4.,H+46.},29.,6.);
                            W.Post(Brass,{X,4.,H+50.},13.,8.);
                            W.Box(Cream,{X,20.,H+22.},{17.,4.,14.});
                        }
                    }
                }
                W.Offset=FVector::ZeroVector;
            }
            W.Offset=FVector::ZeroVector;
        }

        static void Portrait(Workshop& W,bool Clerk)
        {
            const Tone Skin=Clerk?Honey:Porcelain;
            const Tone Shade=Clerk?Buff:Ochre;
            const Tone Hair=Clerk?Ebony:Ginger;
            const Group Lids=Clerk?RosaLid:ArthurLid;
            const double Width=Clerk?15.85:17.21;
            W.Orb(Skin,{0.,1.42,13.28},{Width,19.17,21.47},FRotator(0.,0.,-6.));
            W.Orb(Skin,{0.,5.12,7.22},{Width-(Clerk?2.12:1.03),10.94,11.91},FRotator(0.,0.,-14.));
            W.Orb(Skin,{0.,8.3,3.57},{Clerk?5.73:7.63,4.63,4.11});
            W.Orb(Skin,{0.,8.66,6.23},{8.4,4.55,5.81});
            // Nasal bridge, the rounded tip and columella.
            W.Limb(Skin,{0.,10.4,13.36},{0.,12.08,9.25},2.37,2.13,1.13);
            W.Orb(Skin,{0.,12.15,9.02},{Clerk?2.75:3.32,2.96,2.58});
            W.Orb(Shade,{0.,11.79,8.31},{1.05,1.79,1.28});
            for(double S:{-1.,1.}){
                W.Orb(Skin,{3.51*S,8.16,9.61},{6.35,4.98,6.66},FRotator(S*17.,0.,0.));
                W.Orb(Skin,{1.58*S,11.32,8.72},{Clerk?1.74:2.42,2.27,1.74});
                W.Orb(Shade,{1.26*S,12.38,8.38},{1.25,.46,.57},FRotator(16.*S,0.,0.));
                W.Orb(Skin,{7.39*S,1.7,10.42},{2.25,3.86,5.82},FRotator(0.,0.,-14.));
                W.Orb(Shade,{8.42*S,1.95,10.78},{.51,2.23,3.74});
                if(Clerk)W.Orb(Cream,{7.83*S,2.96,8.18},{1.27,1.24,1.38});
                // Sculpted orbital planes and a recessed iris under the brow.
                const double E=3.31*S;
                W.Orb(Shade,{E,9.96,12.54},{4.61,1.51,2.38},FRotator(4.*S,0.,0.));
                W.Orb(Cream,{E,10.6,12.55},{3.42,.91,Clerk?1.16:1.08},FRotator((Clerk?8.:3.)*S,0.,0.));
                W.Orb(Clerk?Mahogany:Ebony,{E,10.96,12.59},{1.13,.43,1.11});
                W.Orb(Ebony,{E,11.14,12.61},{.72,.24,.89});
                W.Orb(Cream,{E-.21,11.27,12.84},{.21,.11,.19});
                W.Orb(Skin,{E,10.48,11.54},{4.14,1.24,1.14},FRotator(-6.*S,0.,0.));
                W.Orb(Skin,{E,10.55,13.48},{4.25,1.35,1.35},FRotator(4.*S,0.,0.));
                W.Orb(Shade,{E,11.03,13.03},{3.25,.44,.29},FRotator(4.*S,0.,0.));
                W.Limb(Clerk?Ebony:Ginger,{1.24*S,10.69,14.05},{4.18*S,10.31,14.47+S*.37},.76,.74,.66);
                W.Limb(Clerk?Ebony:Ginger,{4.18*S,10.31,14.58},{5.93*S,9.08,13.9},.61,.47,.56);
                W.Add(Lids,Skin,{E,11.21,12.53},{3.95,.98,1.88},FRotator(4.*S,0.,0.),Ball);
                W.Add(Lids,Shade,{E,11.68,12.37},{3.1,.27,.29},FRotator(4.*S,0.,0.),Ball);
                // Lip corners, cupid's bow and the small hollows of the cheeks.
                const double Corner=Clerk?5.91+.12*S:5.71-.11*S;
                W.Limb(Clerk?Coral:Mahogany,{.41*S,11.,6.19},{2.91*S,10.04,Corner},.94,.69,.68);
                W.Limb(Shade,{2.51*S,10.38,8.16},{3.48*S,9.57,6.13},.25,.21,.37);
                if(!Clerk){
                    W.Orb(Shade,{5.18*S,9.49,11.7},{1.95,.35,.23},FRotator(-27.*S,0.,0.));
                    W.Orb(Shade,{5.24*S,9.43,12.33},{2.07,.33,.19},FRotator(-9.*S,0.,0.));
                }
            }
            W.Orb(Clerk?Coral:Mahogany,{0.,10.79,5.37},{4.67,1.13,.88});
            W.Orb(Ebony,{0.,11.24,5.83},{4.96,.51,.29});
            W.Orb(Clerk?Ochre:Umber,{0.,11.36,5.43},{1.78,.17,.24});
            W.Orb(Hair,{0.,-2.44,14.63},{Width+1.46,15.,20.27});
            if(Clerk){

                W.Orb(Ebony,{-1.63,.33,21.02},{18.93,18.49,9.84},FRotator(9.,0.,0.));
                W.Orb(Ebony,{0.,-5.38,12.41},{19.17,11.37,19.43});
                for(int J=0;J<7;++J){
                    const double X=-6.65+J*2.06;
                    W.Limb(J%3?Ebony:Mahogany,{X,8.33,18.71+std::sin(J*1.19)},
                           {X+4.23,-.91,24.81},3.26,5.11,3.56);
                }
                for(double S:{-1.,1.}){
                    for(int J=0;J<5;++J)
                        W.Orb(J%3?Ebony:Mahogany,{S*(7.57+.7*std::cos(J*2.)),6.03-J*2.27,17.86-J*1.42},
                            {5.21,6.91,8.43},FRotator(27.*S,0.,0.));
                    W.Limb(Ebony,{S*7.06,6.78,19.25},{S*7.41,4.13,13.28},2.52,2.34,1.73);
                    W.Limb(Shade,{S*1.37,11.,10.77},{S*5.38,9.27,10.3},.22,.24,.34);
                }
            }else{
                // Lifted safety goggles and a copper beard with grey whiskers.
                W.Orb(Ginger,{0.,-2.6,19.41},{18.47,16.82,12.13});
                W.Orb(Ginger,{0.,6.38,1.51},{13.67,10.51,8.42});
                W.Orb(Chestnut,{0.,8.53,1.63},{11.07,6.38,7.13});
                for(double S:{-1.,1.}){
                    W.Limb(Ginger,{7.91*S,4.17,16.74},{S*7.21,5.63,7.14},3.13,3.26,2.91);
                    W.Limb(Ginger,{6.38*S,6.66,8.74},{S*4.19,8.34,1.37},4.44,4.28,4.);
                    W.Limb(Ginger,{.32*S,11.39,7.28},{S*3.26,10.64,6.47},1.69,1.26,1.14);
                    for(int J=0;J<4;++J){
                        const double X=S*(J+.56);
                        W.Limb(J==3?Zinc:Ginger,{X,10.67,4.04},{X*1.06,11.18,-1.76+J*.31},
                               .88,1.11,.81);
                    }
                    W.Coin(W.Base,Carbon,{S*4.,9.11,19.34},8.14,3.72);
                    W.Coin(W.Base,Copper,{S*4.,11.16,19.34},7.47,1.11);
                    W.Coin(W.Base,Sea,{S*4.,11.87,19.34},6.48,.71);
                    W.Rod(Aqua,{S*4.-1.64,12.32,20.04},{S*4.+1.12,12.32,21.25},.41);
                    W.Rod(Carbon,{S*7.22,9.39,19.18},{S*9.34,-3.1,17.31},2.91);
                }
                W.Box(Oak,{0.,9.4,19.11},{4.,2.,2.});
            }
        }

        static void Garments(Workshop& W,bool Clerk)
        {
            // Weight on one heel, the other foot advanced. Both soles rest
            // on their own deck and the hips sit slightly behind the toes.
            const Tone Cloth=Clerk?Navy:Pine;
            const Tone Edge=Clerk?Orange:Lead;
            const double Shoulder=Clerk?133.:140.;
            const double Hip=Clerk?85.:90.;
            const double Chest=Shoulder-11.;
            const double Elbow=Clerk?108.:111.;
            W.Orb(Clerk?Wool:Cloth,{0.,-.86,Hip},{37.,26.,26.});
            for(double S:{-1.,1.}){
                const double X=Clerk?8.84*S:11.33*S;
                const double Y=Clerk?-2.12*S:4.65*S;
                const FVector Knee(X,2.91+Y*.77,Clerk?47.:49.);
                W.Limb(Clerk?Wool:Cloth,{S*8.,-1.67,Hip},Knee,16.,18.,12.);
                W.Limb(Clerk?Wool:Cloth,Knee,{X,Y,12.2},12.14,15.27,10.);
                W.Orb(Clerk?Wool:Cloth,Knee,{13.45,14.39,13.68});
                W.Orb(Carbon,{X,Y,14.},{14.14,16.51,Clerk?18.:25.});
                W.Orb(Ebony,{X,Y+5.31,7.67},{13.98,25.69,12.8},FRotator(0.,-4.*S,4.));
                W.Orb(Ebony,{X,Y+5.21,2.6},{14.32,27.53,5.2},FRotator(0.,-4.*S,0.));
                W.Orb(Clerk?Indigo:Lead,{X,Y,Clerk?21.:23.},{14.64,16.63,5.11});
                W.Limb(Cloth,{S*17.23,2.33,Shoulder},{S*23.,4.,Elbow},14.71,15.64,13.8);
                W.Orb(Cloth,{S*18.,2.35,Shoulder-2.29},{15.57,16.47,18.8});
                W.Orb(Cloth,{S*23.,4.,Elbow},{12.14,13.88,14.68});
                W.Orb(Edge,{S*22.63,3.88,Elbow+7.},{13.01,14.83,6.83},FRotator(11.*S,0.,6.));
                if(!Clerk){
                    W.Orb(Stone,{21.2*S,3.41,128.72},{15.77,16.37,5.5},FRotator(S*10.,0.,0.));

                }
            }
            W.Orb(Cloth,{0.,-.7,Hip+3.15},{Clerk?42.:45.,30.6,38.47});
            W.Orb(Cloth,{0.,.81,Hip+23.},{37.91,27.48,48.22},FRotator(0.,0.,5.));
            W.Orb(Cloth,{0.,2.27,Chest},{41.2,28.87,35.9},FRotator(0.,0.,4.));
            W.Orb(Cloth,{0.,2.59,Shoulder-.91},{48.,24.28,17.67});
            W.Orb(Clerk?Honey:Porcelain,{0.,3.49,Shoulder+8.18},{12.34,13.11,19.61});
            if(Clerk){
                W.Orb(Navy,{0.,-1.,79.25},{43.,31.4,18.82});
                W.Orb(Indigo,{0.,10.68,127.55},{16.,13.86,32.41});
                for(double S:{-1.,1.}){
                    W.Limb(Blue,{S*11.13,11.,136.92},{S*1.32,16.17,111.25},5.87,6.52,2.4);
                    W.Limb(Cream,{S*9.31,10.28,138.22},{S*6.11,16.,129.89},5.6,5.47,1.99);
                }
                for(int J=0;J<5;++J)
                    W.Orb(Brass,{1.63,15.23,80.47+J*7.57},{2.32,2.64,2.34});
            }else{
                W.Orb(Oak,{0.,10.89,99.51},{39.42,19.78,68.94});
                W.Box(Oak,{0.,15.92,107.73},{29.71,7.27,47.13});
                W.Box(Cedar,{0.,18.1,97.21},{29.61,7.6,14.43});
                W.Box(Chestnut,{0.,21.56,104.17},{29.57,1.01,1.68});
                for(double S:{-1.,1.}){
                    W.Limb(Tan,{12.1*S,4.32,145.13},{10.63*S,18.97,128.61},4.41,3.11,4.42);
                    W.Rod(Tan,{14.26*S,19.61,130.1},{14.49*S,19.42,92.21},.64);
                    W.Coin(W.Base,Brass,{10.67*S,20.1,128.64},2.62,1.31);
                }
                for(double S:{-1.,1.})
                    W.Rod(Brass,{8.*S,12.,140.},{0.,20.87,124.},.36);
                W.Coin(W.Base,Gold,{0.,21.,122.},5.,1.01);
                W.Coin(W.Base,Oak,{0.,21.68,122.},3.7,.54);
                W.Box(Copper,{-7.,21.1,110.23},{4.1,2.82,11.84});
                W.Box(Lead,{-2.63,20.73,107.83},{2.36,2.21,7.86});
            }
            const double Y=Clerk?15.6:19.94;
            W.Box(Indigo,{10.76,Y,Chest},{8.51,2.48,10.35},FRotator(0.,0.,5.));
            W.Box(White,{10.76,Y+1.51,Chest-.77},{7.66,.69,7.18});
            W.Orb(Copper,{10.76,Y+1.43,Chest+4.72},{2.,1.76,1.75});
            W.Label(W.Base,{10.76,Y+1.99,Chest+.61},Clerk?TEXT("ORTIZ"):TEXT("PIKE"),
                    2.02f,90.,FColor(26,42,55));
            W.Box(Lead,{10.76,Y+1.94,Chest-2.13},{5.,.24,.63});
        }

        static void Hands(Workshop& W,bool Clerk)
        {
            const Tone Fabric=Clerk?Navy:Pine;
            const Tone Skin=Clerk?Honey:Porcelain;
            for(double S:{-1.,1.}){
                const double H=S<0.?-2.:3.;
                W.Limb(Fabric,{23.*S,0.,0.},{S*19.76,16.78,H},11.85,12.32,10.3);
                W.Orb(Clerk?Orange:Lead,{S*20.,16.3,H},{11.7,9.43,11.64});
                W.Limb(Skin,{19.*S,18.,H},{15.31*S,26.,H+1.9},8.26,6.46,4.17);
                for(int J=0;J<4;++J){
                    const double X=15.7*S+1.81*(J-1.5);
                    W.Limb(Skin,{X,26.,H+1.38},{X-2.12*S,31.-J*.55,H-.61},1.81,1.9,1.79);
                }
                W.Limb(Skin,{14.*S,22.,H+1.41},{10.87*S,26.37,H+4.31},2.67,2.58,1.71);
            }
            if(Clerk){
                W.Box(Cream,{13.24,26.74,8.76},{9.52,.81,11.81},FRotator(9.,0.,1.3));
                W.Box(Jade,{12.76,27.2,10.12},{8.1,.47,1.31},FRotator(9.,0.,1.3));
                W.Rod(Indigo,{-16.02,26.81,-4.64},{-13.14,27.32,11.97},1.24);
                W.Rod(Copper,{-13.14,27.32,11.97},{-12.81,27.39,13.6},1.31);
            }else{
                W.Limb(Walnut,{-15.,26.,-4.},{-18.,26.61,3.7},3.58,3.47,1.42);
                W.Rod(Zinc,{-18.,26.6,3.4},{-21.,26.69,10.62},.76);
                W.Orb(Brass,{15.21,26.71,4.46},{2.46,2.74,2.12});
            }
        }

        static void Personnel(Workshop& W)
        {
            W.Offset=FVector::ZeroVector;
            for(int I=0;I<2;++I){
                const bool Clerk=I==0;
                const Group Body=Clerk?Rosa:Arthur;
                const Group Head=Clerk?RosaHead:ArthurHead;
                const Group Lids=Clerk?RosaLid:ArthurLid;
                const Group Wrist=Clerk?RosaHand:ArthurHand;
                const double X=Clerk?61465.:55465.;
                const double H=0.;
                const FVector Neck(X,-1384.11,H+(Clerk?139.5:149.));
                W.Parts[Body]->SetRelativeLocation({X,-1387.6,H});
                W.Parts[Head]->SetRelativeLocation(Neck);
                W.Parts[Lids]->SetRelativeLocation(Neck);
                W.Parts[Wrist]->SetRelativeLocation({X,-1383.6,H+(Clerk?108.:111.)});
                W.Base=Body;Garments(W,Clerk);
                W.Base=Head;Portrait(W,Clerk);
                W.Base=Wrist;Hands(W,Clerk);
            }
            W.Base=Glass;
        }

        void Perform(double Time,double Dt,bool Cut,int Site,bool Kept,uint64& Mask)
        {
            for(int I=0;I<2;++I){
                const bool Clerk=I==0;
                const Group Head=Clerk?RosaHead:ArthurHead;
                const Group Lids=Clerk?RosaLid:ArthurLid;
                const Group Wrist=Clerk?RosaHand:ArthurHand;
                const double Meet=Site==(Clerk?3:1)?1.:(Kept?.37:0.);
                Look[I]+=(Meet-Look[I])*(Cut?1.:1.-std::exp(-Dt*4.12));
                const double A=Look[I];
                const double Phase=Time*(Clerk?1.74:1.31)+2.34*I;
                const double B=std::sin(Phase),K=std::cos(Phase*.72);
                const double Tilt=(Clerk?22.:29.)*(1.-A)+3.37*A+B+1.62*K*A;
                const double YawAngle=(Clerk?31.:38.)*(1.-A)+A*14.;
                const FRotator Gaze(1.62*K,YawAngle+1.82*B,Tilt);
                Nodes[Head]->SetRelativeRotation(Gaze);
                Nodes[Wrist]->SetRelativeRotation(Clerk?
                    FRotator(B*1.47,1.14*K,5.21-17.73*A+1.52*B):
                    FRotator(.82*B,1.22*K,7.68-13.32*A+1.48*K));
                Mask|=Bit(Clerk?Rosa:Arthur)|Bit(Head)|Bit(Wrist);
                if(std::fmod(Time+2.63*I+.61,5.21+.49*I)<.126){
                    Nodes[Lids]->SetRelativeRotation(Gaze);
                    Mask|=Bit(Lids);
                }
            }
        }


        void MoveCar(bool East,double Z,double Door,uint64& Mask)
        {
            const Group Car=East?EastCar:WestCar;
            Nodes[Car]->SetRelativeLocation({0.,0.,Z});
            Mask|=Bit(Car);
            const int Landing=Z>220.?1:0;
            const bool Docked=std::abs(Z-440.*Landing)<.51;
            if(Docked)Mask|=Bit(Group(Car+1+Landing));
            for(int I=0;I<3;++I){
                const double Travel=I==2?Z:0.;
                const double Open=Docked&&(I==2||I==Landing)?Door:0.;
                for(int K=0;K<2;++K){
                    const double Closed=25.+50.*K,Gap=Closed+(126.-Closed)*Open;
                    const Group A=Group(Car+3+I*4+2*K),B=Group(A+1);
                    Nodes[A]->SetRelativeLocation({-Gap,0.,Travel});
                    Nodes[B]->SetRelativeLocation({Gap,0.,Travel});
                    Mask|=Bit(A)|Bit(B);
                }
            }
        }

    public:
        bool Build(APawn* Owner)
        {
            if(Nodes[Street])return true;
            if(!Owner||!Owner->GetRootComponent())return false;
            auto* Cube=LoadObject<UStaticMesh>(nullptr,TEXT("/Engine/BasicShapes/Cube.Cube"));
            auto* Column=LoadObject<UStaticMesh>(nullptr,TEXT("/Engine/BasicShapes/Cylinder.Cylinder"));
            auto* Globe=LoadObject<UStaticMesh>(nullptr,TEXT("/Engine/BasicShapes/Sphere.Sphere"));
            if(!Cube||!Column||!Globe)return false;
            auto NewFrame=[&](USceneComponent* Parent,FVector P){
                auto* Node=NewObject<USceneComponent>(Owner);
                Owner->AddInstanceComponent(Node);
                Node->SetMobility(EComponentMobility::Movable);
                Node->SetupAttachment(Parent);
                Node->SetRelativeLocation(P);
                Node->RegisterComponent();
                return Node;
            };
            auto* Anchor=NewFrame(Owner->GetRootComponent(),Origin());
            for(auto*& Node:Nodes)Node=NewFrame(Anchor,FVector::ZeroVector);
            Workshop W{Owner,Nodes,{Cube,Column,Globe}};
            W.ChooseGlass();
            Pier(W);Clock(W);Building(W,false);Building(W,true);Walkway(W);
            Lift(W,false);Lift(W,true);InspectionWindow(W);
            for(int I=1;I<=4;++I)Counter(W,I);
            Glazier(W);Kiln(W);Sewing(W);Washer(W);Cots(W);Ledger(W);Supplies(W);Personnel(W);
            W.Base=Glass;KilnLight=W.Lamp({57300.,-1268.,189.},{1.f,.22f,.036f},413.f,284.f);
            W.Base=Laundry;
            DrumLight=W.Lamp({59500.,-1267.,164.},{.78f,.84f,.964f},144.f,169.f);
            ReadingLight=W.Lamp({61326.,-1356.,556.},{1.f,.67f,.351f},0.f,162.f);
            for(auto* Node:Nodes)Node->SetVisibility(false,true);
            return true;
        }

        void Update(double Time,bool Visible,bool Wet,int Site,int Index,int Decision,
                    double WestHeight,double EastHeight,double WestGate,double EastGate,
                    int Level,double Phase,bool Kept,bool PrivateBed)
        {
            if(!Nodes[Street])return;
            if(!Visible||!std::isfinite(Time)||!std::isfinite(Phase)||
               !std::isfinite(WestHeight)||!std::isfinite(EastHeight)||
               !std::isfinite(WestGate)||!std::isfinite(EastGate)){
                Show(0);Last=-1.;return;
            }
            const bool Cut=Last<0.||Time<Last||Time-Last>1.;
            const double Dt=FMath::Clamp(Time-Last,0.,.15);
            const double Ease=Cut?1.:1.-std::exp(-Dt*12.2);
            const int End=Decision>=1&&Decision<=4?Decision:0;
            const int Key=FMath::Clamp(Index,0,2);
            uint64 Mask=Bit(Street)|Bit(Glass)|Bit(Laundry)|Bit(Bridge)|Bit(Wake)|
                Bit(Hand)|Bit(Prism)|Bit(FrameRing)|Bit(Detent)|Bit(Winder)|
                Bit(Flame)|Bit(Drum)|Bit(Group(Blank+End));
            MoveCar(false,FMath::Clamp(WestHeight*100.,0.,440.),FMath::Clamp(WestGate,0.,1.),Mask);
            MoveCar(true,FMath::Clamp(EastHeight*100.,0.,440.),FMath::Clamp(EastGate,0.,1.),Mask);

            if(Wet){
                Mask|=Bit(Rain);
                Nodes[Rain]->SetRelativeLocation({0.,0.,14.-std::fmod(77.*Time,29.)});
            }
            Nodes[Wake]->SetRelativeLocation({7.*std::sin(Time),0.,.88*std::cos(Time*1.36)});
            Nodes[Hand]->SetRelativeRotation(FRotator(-6.*std::fmod(Time,60.),0.,0.));
            if(Site==5)Turn+=(Key-Turn)*Ease;
            if(Site==2||(Cut&&Site!=5&&Level==0))Slider+=(Key-1.-Slider)*Ease;
            Nodes[Prism]->SetRelativeRotation(FRotator(-120.*Turn,0.,0.));
            Nodes[FrameRing]->SetRelativeLocation({48.*Slider,0.,0.});
            Nodes[Detent]->SetRelativeLocation({48.*Slider,0.,0.});
            Nodes[Winder]->SetRelativeRotation(FRotator(91.*Slider,0.,0.));
            const double Glow=std::sin(Time*8.72)+.37*std::sin(Time*16.72);
            Nodes[Flame]->SetRelativeLocation({0.,0.,4.2*Glow});
            KilnLight->SetIntensity(float(446.+39.*Glow));

            const double Cycle=FMath::Clamp(Phase,0.,1.);
            const Group Fog=Cycle<1./3.?ClearGlass:Cycle<2./3.?Steam:Rinse;
            Mask|=Bit(Fog);
            Nodes[Drum]->SetRelativeRotation(FRotator(720.*Cycle,0.,0.));
            if(Fog==Steam){
                Mask|=Bit(Haze);
                Nodes[Haze]->SetRelativeLocation({0.,0.,2.83*std::sin(Time*2.94)});
            }
            if(Cut||!(Shown&Bit(Fog))){
                DrumLight->SetLightColor(Fog==Steam?FLinearColor(1.f,.426f,.115f):
                    Fog==Rinse?FLinearColor(.111f,.868f,.838f):FLinearColor(.78f,.84f,.964f));
                DrumLight->SetIntensity(Fog==ClearGlass?168.f:411.f);
            }
            if(PrivateBed)Mask|=Bit(Private);
            if(Kept)Mask|=Bit(KeptLamp);
            if(Cut||Kept!=bool(Shown&Bit(KeptLamp)))
                ReadingLight->SetIntensity(Kept?221.f:0.f);
            Perform(Time,Dt,Cut,Level==0?Site:-1,Kept,Mask);
            Last=Time;
            Show(Mask);
        }
    };
}
