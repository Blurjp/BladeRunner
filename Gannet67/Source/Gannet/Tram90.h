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

// The Back Row. Everything except Rail is modelled in centimetres from
// East Quay. Rail is the absolute tram centre in metres, not a percentage.
namespace Tram90
{
    inline FVector Origin(){return FVector(13860.,-183.,0.);}
    inline double Centre(double Rail)
    {return std::isfinite(Rail)?100.*FMath::Clamp(Rail,264.,344.):26400.;}

    inline void Frame(int Site,double Rail,bool Clean,FVector& Eye,FVector& Target,float& Fov)
    {
        const int I=FMath::Clamp(Site,0,6);
        const bool InCar=I==1||I==2;
        const double X[]={26100.,Centre(Rail)-300.,Centre(Rail)+300.,30300.,33600.,35000.,35600.};
        const double Y[]={-179.4,397.2,408.,-179.5,-1076.6,-1079.1,-186.9};
        const double H[]={126.,126.,85.,127.,157.,129.,148.};
        const double Distance[]={211.,183.,164.,227.,288.,243.,261.};
        const double Rise[]={12.,21.,36.,9.,15.,22.,0.};
        const double Shift[]={78.,-63.,-54.,89.,111.,89.,96.};
        const FVector Point(X[I],Y[I],H[I]);
        Target=Origin()+Point+FVector(Clean?(I==1?-16.:I==5?21.:0.):Shift[I],0.,0.);
        Eye=Target+FVector(I==2?-32.:0.,(InCar?-1.:1.)*Distance[I],Rise[I]);
        Fov=Clean?(I==4?66.f:InCar?63.f:61.f):InCar?88.f:84.f;
    }
    inline void Exterior(double Rail,FVector& Eye,FVector& Target)
    {
        const FVector CentreLine=Origin()+FVector(Centre(Rail),305.,0.);
        Eye=CentreLine+FVector(961.,849.,493.);
        Target=CentreLine+FVector(77.,0.,121.);
    }

    class Scene
    {
        // Everything before Street is attached to the moving chassis.
        enum Group { Coach, WheelA, WheelB, WheelC, WheelD, LeftDoor, RightDoor,
                     CoachRain, Punched, Unused, Evelyn, EvelynHead, EvelynLid, EvelynHand,
                     Street, Lights, Downpour, Ripples, Hand, VaneL, VaneR, VaneTop,
                     Cameo, Power, Feed, Takeup, Selector, Aisle, Mirror, Palms, Screen0, Screen1, Screen2,
                     FirstShow, FullReel, Cancelled, StillOnly, Tonight,
                     Lionel, LionelHead, LionelLid, LionelHand, GroupCount };
        static_assert(GroupCount<=64,"Visibility mask must hold all groups");
        enum Tone { Ink, Carbon, Lead, Zinc, Sea, Pine, Jade, Mist, Stone, Cream,
                    White, Oak, Cedar, Walnut, Tan, Copper, Brass, Gold, Rust, Red,
                    Indigo, Blue, Claret, Rose, Ice, Amber, Vermilion, Aqua, Orange,
                    Ebony, Umber, Mahogany, Porcelain, Ochre, Coral, Silver,
                    Chestnut, Heather, Slicker, Wax, Wool, Oilskin, Beacon, Water, Azure, Lilac, Lime, Iris, Honey, Buff, Celadon, Tile, Burgundy, Velvet, Pearl, Mint, Ginger, Navy, FinishCount };
        enum Shape { Brick, Cylinder, Ball, ShapeCount };
        USceneComponent* Nodes[GroupCount]{};
        USceneComponent* Tram=nullptr;
        UPointLightComponent *Reader=nullptr,*Marquee=nullptr,*Projector=nullptr,*Bill=nullptr;
        uint64 Shown=0;
        double Last=-1.,Look[2]{},Setting=0.;
        int Previous=-1,Choice=-1;
        static uint64 Bit(Group G){return uint64(1)<<int(G);}
        void Show(uint64 Mask)
        {
            const uint64 Changed=Mask^Shown;
            for(int I=0;I<GroupCount;++I)if(Changed&(uint64(1)<<I))
                Nodes[I]->SetVisibility((Mask&(uint64(1)<<I))!=0,true);
            Shown=Mask;
        }

        // One batch per material and primitive in each independent frame.
        // The traffic and walking controllers own the pedestrian footprint.
        struct Workshop
        {
            APawn* Owner;
            USceneComponent** Parts;
            UStaticMesh* Meshes[ShapeCount];
            Group Base=Coach;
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
                    Batch->SetCastShadow((G==Street||G==Cameo)&&(T==Carbon||T==Oak||T==Pine));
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
            void Limb(Tone T,FVector A,FVector B,double Width,double Depth,double Extra)
            {
                const FVector V=B-A;
                Orb(T,(A+B)*.5,{V.Size()+Extra,Width,Depth},V.Rotation());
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
                auto* Glass=NewObject<UStaticMeshComponent>(Owner);
                Bind(Glass,G);
                Glass->SetStaticMesh(Meshes[Cloud?Ball:Brick]);
                Glass->SetMaterial(0,Glazing);
                Glass->SetCastShadow(false);
                Glass->SetCollisionEnabled(ECollisionEnabled::NoCollision);
                Glass->SetCanEverAffectNavigation(false);
                Glass->SetRelativeScale3D(Size*.01);
                Glass->SetRelativeLocation(P+Offset);
                Glass->RegisterComponent();
            }
        };

        static void Bogies(Workshop& W)
        {
            W.Base=Coach;
            W.Box(Carbon,{0.,305.,-18.},{1136.,277.,31.});
            W.Box(Lead,{0.,305.,-5.},{1165.,317.,8.});
            W.Box(Indigo,{0.,305.,-42.},{549.,260.,47.});
            for(double S:{-1.,1.}){
                W.Box(Sea,{0.,305.+S*143.,-37.},{530.,17.,51.});
                W.Box(Brass,{0.,305.+S*151.,-17.},{531.,5.,5.});
                for(int I=-8;I<=8;++I)
                    W.Box(Lead,{I*28.,305.+S*152.,-41.},{17.,6.,21.},FRotator(12.,0.,0.));
                W.Box(Carbon,{392.*S,305.,-30.},{231.,215.,39.});
                W.Box(Sea,{552.*S,305.,-33.},{48.,253.,49.});
            }
            // The rolling radius is 39 cm. Each axle rotates by travelled
            // distance so that reversals and restored saves remain in phase.
            for(int J=0;J<4;++J){
                const double X=J==0?-459.:J==1?-326.:J==2?326.:459.;
                const Group Axle=Group(WheelA+J);
                W.Parts[Axle]->SetRelativeLocation({X,305.,-41.});
                W.Coin(Axle,Lead,{0.,0.,0.},14.,249.);
                for(double S:{-1.,1.}){
                    W.Coin(Axle,Carbon,{0.,S*119.,0.},78.,21.);
                    W.Coin(Axle,Zinc,{0.,S*113.,0.},84.,4.);
                    W.Coin(Axle,Lead,{0.,S*131.,0.},67.,6.);
                    W.Coin(Axle,Brass,{0.,S*135.,0.},34.,6.);
                    W.Coin(Axle,Sea,{0.,S*139.,0.},21.,6.);
                    for(int I=0;I<8;++I){
                        const double A=.7853981634*I;
                        W.Coin(Axle,Carbon,{25.*std::cos(A),S*135.,25.*std::sin(A)},8.,5.);
                    }
                    W.Box(Lead,{X,305.+S*103.,-51.},{78.,13.,19.});
                }
            }
            W.Box(Oak,{0.,305.,-.61},{1161.,318.,1.22});
            for(int I=-7;I<=7;++I)
                W.Box(I%3?Walnut:Cedar,{0.,305.+I*19.,.11},{1121.,1.29,.22});
            for(double S:{-1.,1.}){
                W.Box(Brass,{0.,295.+S*67.,.29},{1094.,2.5,.22});
                W.Box(Sea,{0.,295.+S*61.,.26},{1095.,6.,.27});
            }
            W.Box(Zinc,{0.,157.,.22},{202.,24.,.44});
            for(int I=-6;I<=6;++I)
                W.Box(I%2?Carbon:Gold,{I*15.,156.,.49},{14.4,13.,.47});
        }

        static void EndCaps(Workshop& W)
        {
            for(double S:{-1.,1.}){
                W.Box(Sea,{S*571.,305.,56.},{41.,274.,113.});
                W.Box(Burgundy,{S*579.,305.,55.},{31.,223.,112.});
                W.Box(Brass,{S*595.,305.,97.},{4.,222.,7.});
                W.Box(Lead,{S*590.,305.,17.},{15.,262.,21.});
                W.Box(Carbon,{S*594.,305.,-6.},{17.,214.,17.});
                W.Box(Cream,{S*568.,305.,256.},{33.,269.,48.});
                W.Box(Indigo,{S*585.,305.,249.},{8.,248.,42.});
                W.Label(Coach,{S*590.,305.,249.},S>0.?TEXT("CAMEO"):TEXT("ARGENT"),29.f,S>0.?0.:180.);
                W.Pane(Coach,{S*575.,305.,171.},{.76,259.,123.});
                W.Box(Brass,{S*576.,305.,169.},{8.,6.,129.});
                W.Coin(Coach,Brass,{S*599.,305.,57.},55.,9.,true);
                W.Coin(Coach,Indigo,{S*605.,305.,57.},46.,7.,true);
                W.Label(Coach,{S*609.,305.,58.},TEXT("90"),24.2f,S>0.?0.:180.);
                // A chamfered brow, round lamps and split windscreens.
                for(double D:{-1.,1.}){
                    W.Box(Burgundy,{S*569.,305.+D*128.,49.},{27.,56.,98.},FRotator(0.,D*S*39.,0.));
                    W.Box(Cream,{S*568.,305.+D*129.,251.},{24.,65.,45.},FRotator(0.,D*S*39.,0.));
                    W.Rod(Sea,{S*580.,305.+D*124.,91.},{S*567.,305.+D*124.,235.},17.);
                    W.Rod(Brass,{S*584.,305.+D*116.,118.},{S*584.,305.+D*24.,151.},3.77);
                    W.Rod(Carbon,{S*584.,305.+D*32.,154.},{S*584.,305.+D*18.,112.},4.82);
                    W.Coin(Coach,Lead,{S*595.,305.+D*87.,57.},41.,8.,true);
                    W.Coin(Coach,Gold,{S*600.,305.+D*87.,57.},34.,5.,true);
                    W.Coin(Coach,Pearl,{S*604.,305.+D*87.,57.},27.,5.,true);
                    W.Box(Amber,{S*599.,305.+D*87.,28.},{5.,61.,6.});
                }
                W.Box(Sea,{S*558.,305.,105.},{15.,220.,14.});
                W.Box(Carbon,{S*556.,305.,38.},{11.,202.,45.});
                for(int I=-5;I<=5;++I)
                    W.Box(Lead,{S*552.,305.+I*16.,39.},{3.,7.,29.});
            }
            W.Box(Stone,{0.,305.,276.},{1144.,301.,17.});
            W.Box(Cream,{0.,305.,286.},{1095.,241.,12.});
            W.Box(Sea,{0.,305.,300.},{893.,144.,21.});
            for(double S:{-1.,1.}){
                W.Box(Copper,{0.,305.+104.*S,296.},{986.,11.,12.});
                for(int I=0;I<11;++I)
                    W.Box(Lead,{S*(201.+I*21.),305.,314.},{11.,126.,9.},FRotator(16.*S,0.,0.));
                W.Post(Carbon,{0.,305.+S*49.,328.},19.,39.);
                W.Rod(Lead,{0.,305.+S*49.,348.},{129.,305.+S*49.,397.},7.);
                W.Rod(Brass,{129.,305.+S*49.,397.},{-3.,305.+S*49.,456.},5.);
                W.Coin(Coach,Zinc,{129.,305.+S*49.,397.},16.,8.);
            }
            W.Box(Lead,{-3.,305.,457.},{17.,169.,7.});
        }

        static void Gallery(Workshop& W)
        {
            for(double D:{-1.,1.}){
                const double Y=305.+D*152.;
                W.Box(Burgundy,{0.,Y,241.},{1113.,15.,53.});
                W.Box(Copper,{0.,Y,267.},{1117.,16.,7.});
                W.Box(Cream,{0.,Y,219.},{1109.,17.,6.});
                if(D>0.){
                    W.Box(Sea,{0.,Y,47.},{210.,14.,95.});
                    W.Box(Gold,{0.,Y,94.},{210.,16.,7.});
                    W.Pane(Coach,{0.,Y,156.},{208.,1.,121.});
                }
                for(double S:{-1.,1.}){
                    W.Box(Sea,{S*327.,Y,49.},{453.,12.,99.});
                    W.Box(Brass,{S*327.,Y,92.},{452.,16.,7.});
                    W.Box(Burgundy,{S*327.,Y+D*6.,67.},{452.,4.,34.});
                    W.Box(Brass,{S*327.,Y+D*6.,43.},{452.,4.,4.});
                    W.Box(Copper,{S*327.,Y+D*6.,12.},{452.,5.,8.});
                    W.Pane(Coach,{S*327.,Y,155.},{443.,.81,121.});
                    W.Label(Coach,{S*327.,Y+D*8.59,67.},TEXT("ARGENT    /    CAMEO"),18.4f,D>0.?90.:-90.);
                    for(int J=0;J<5;++J){
                        const double X=S*(105.+111.*J);
                        W.Box(Indigo,{X,Y,157.},{9.,15.,124.});
                        W.Box(Copper,{X,Y+D*7.2,157.},{5.,2.,117.});
                        if(J==4)continue;
                        W.Box(Cream,{X+55.5*S,Y,207.},{104.,7.,14.});
                        for(int K=0;K<3;++K)
                            W.Add(CoachRain,Mist,{X+S*(17.+28.*K),Y+D*2.,128.+std::fmod(34.*K+27.53*J,48.)},
                                  {.76,.77,12.+3.*K},FRotator(-8.,0.,0.),Ball);
                    }
                }
                W.Box(Oak,{0.,305.+D*94.,260.},{1089.,64.,17.});
                W.Box(Pearl,{0.,305.+D*94.,249.},{1083.,36.,5.});
                W.Rod(Brass,{-541.,305.+D*83.,228.},{541.,305.+D*83.,228.},4.);
                for(int I=-6;I<=6;++I){
                    const double X=I*79.;
                    W.Rod(Lead,{X,305.+D*83.,228.},{X,305.+D*83.,251.},3.41);
                    W.Rod(Chestnut,{X,305.+D*83.,228.},{X-7.,305.+D*83.,207.},2.);
                    W.Rod(Chestnut,{X,305.+D*83.,228.},{X+7.,305.+D*83.,207.},2.);
                    W.Rod(Brass,{X-8.,305.+D*83.,207.},{X+8.,305.+D*83.,207.},3.61);
                }
                W.Box(Lead,{D*104.,175.,107.},{8.,11.,214.});
                const Group Leaf=D<0.?LeftDoor:RightDoor;
                W.Add(Leaf,Burgundy,{0.,168.,45.},{100.,6.,90.});
                W.Add(Leaf,Gold,{0.,168.,90.},{100.,7.,8.});
                W.Add(Leaf,Sea,{0.,168.,208.},{100.,7.,19.});
                W.Pane(Leaf,{0.,168.,149.},{99.,1.,115.});
                W.Add(Leaf,Brass,{-D*47.,168.,108.},{6.,11.,216.});
                W.Add(Leaf,Carbon,{D*47.,168.,145.},{6.,9.,112.});
                W.Add(Leaf,Amber,{0.,168.,209.},{87.,8.,5.});
                W.Add(Leaf,Copper,{-D*36.,174.,111.},{6.,8.,49.});
            }
            W.Box(Ink,{0.,146.,241.},{327.,8.,33.});
            W.Label(Coach,{0.,141.,241.},TEXT("90    CAMEO"),24.f);
            W.Box(Brass,{0.,464.,241.},{196.,6.,34.});
            W.Label(Coach,{0.,468.,241.},TEXT("LINE    90"),23.f,90.,FColor(23,38,45));
            for(double X:{-382.,0.,382.})
                W.Lamp({X,297.,205.},{1.f,.735f,.481f},936.f,271.f);
        }

        static void BackRow(Workshop& W)
        {
            // The guard has a standing bay between seats 02 and 03.
            const double Places[]={-508.,-430.,-236.,-177.,-118.,-59.,0.,59.,118.,177.,236.,300.,382.,472.};
            const TCHAR* Labels[]={TEXT("01"),TEXT("02"),TEXT("03"),TEXT("04"),TEXT("05"),TEXT("06"),
                TEXT("07"),TEXT("08"),TEXT("09"),TEXT("10"),TEXT("11"),TEXT("12"),TEXT("13"),TEXT("14")};
            for(int I=0;I<14;++I){
                const double X=Places[I];
                W.Box(Indigo,{X,410.,19.},{34.,43.,37.});
                W.Box(Copper,{X,410.,37.},{56.,71.,6.});
                W.Box(Navy,{X-2.,410.,45.},{49.,68.,11.});
                W.Box(Burgundy,{X-1.,376.,43.},{49.,3.,2.});
                W.Box(Oak,{X+21.,410.,76.},{9.,68.,87.},FRotator(5.,0.,0.));
                W.Box(Navy,{X+15.,410.,81.},{11.,69.,76.},FRotator(5.,0.,0.));
                W.Box(Velvet,{X+15.,375.,81.},{6.,2.,74.},FRotator(5.,0.,0.));
                W.Box(Brass,{X+18.,375.,110.},{16.,4.,15.});
                W.Label(Coach,{X+18.,372.74,110.},Labels[I],9.f,-90.,FColor(30,37,42));
                W.Box(Lead,{X+19.,410.,122.},{18.,69.,5.});
                W.Rod(Brass,{X-17.,378.,40.},{X-17.,378.,69.},4.);
                W.Box(Walnut,{X,378.,70.},{42.,9.,7.});
                W.Box(Brass,{X+18.,378.,78.},{4.,6.,23.});
            }

            // A scuffed mirror rides in the split seam of number twelve.
            W.Box(Indigo,{319.,378.,82.},{19.,8.,15.});
            W.Rod(Walnut,{313.,377.,88.},{296.,377.,98.},4.48);
            W.Coin(Coach,Brass,{299.,378.,96.},20.34,4.52);
            W.Coin(Coach,Ice,{299.,375.34,96.},16.56,1.61);
            W.Coin(Coach,Silver,{299.,374.61,96.},14.73,1.12);
            W.Rod(White,{294.,373.82,99.},{300.,373.82,102.},1.03);
            W.Rod(Ice,{299.,373.87,90.},{305.,373.87,94.},.81);
            W.Box(Copper,{312.,374.,89.},{7.,2.,3.});

            // The travelling conductor's clip tray and hand punch stay
            // on this chassis even when the player walks along the quay.
            W.Post(Lead,{-292.,421.,49.},17.,98.);
            W.Box(Sea,{-292.,418.,98.},{69.,56.,9.});
            W.Box(Brass,{-292.,418.,104.},{72.,58.,4.});
            W.Box(Burgundy,{-292.,425.,118.},{59.,31.,26.});
            W.Box(Carbon,{-292.,407.,119.},{53.,6.,22.});
            W.Label(Coach,{-292.,403.,119.},TEXT("FARES"),7.47f);
            W.Post(Brass,{-276.,425.,134.},9.,8.);
            W.Box(Walnut,{-306.,395.,108.},{31.,12.,4.});
            W.Add(Unused,Cream,{-306.,396.,110.93},{28.,14.,1.93});
            W.Add(Punched,Stone,{-306.,396.,110.93},{28.,14.,1.93});
            for(int J=0;J<4;++J){
                const double X=-317.+J*6.;
                W.Add(Punched,Indigo,{X,396.,111.95},{2.63,2.63,.52},FRotator::ZeroRotator,Cylinder);
            }
            W.Box(Brass,{-311.,409.,132.},{23.,11.,4.});
            W.Box(Lead,{-309.,409.,140.},{7.,8.,14.});
            W.Rod(Brass,{-311.,409.,146.},{-287.,402.,151.},4.);
            W.Orb(Rose,{-285.,402.,151.},{7.,8.,7.});
        }

        static void RightOfWay(Workshop& W)
        {
            W.Base=Street;
            W.Box(Sea,{30800.,0.,-48.},{10000.,290.,82.});
            W.Box(Water,{31740.,-13.,-204.},{9720.,6790.,118.});
            W.Box(Carbon,{30800.,305.,-113.},{10000.,332.,28.});
            for(double S:{-1.,1.}){
                W.Box(Lead,{30800.,305.+S*120.,-91.},{10000.,11.,21.});
                W.Box(Zinc,{30800.,305.+S*120.,-81.},{10000.,8.,2.});
                W.Box(Lead,{30800.,305.+S*37.,497.},{10000.,3.,3.});
                W.Box(Brass,{30800.,305.+S*37.,462.},{10000.,3.,3.});
            }
            for(int I=0;I<125;++I){
                const double X=25840.+I*80.;
                W.Box(Lead,{X,305.,-100.},{24.,301.,11.});
                W.Box(I%4?Tile:Lead,{X,0.,-3.5},{79.36,289.,7.});
                W.Box(I%3?Stone:Brass,{X,112.,.24},{31.,7.,.48});
                if(I%7==0){
                    W.Box(Sea,{X,170.,-126.},{109.,643.,59.});
                    W.Post(Indigo,{X,305.,-214.},101.,173.);
                    W.Post(Indigo,{X,0.,-186.},77.,287.);
                }
            }
            W.Box(Brass,{30800.,-119.,.19},{9991.,4.,.38});
            for(int J=0;J<100;++J){
                const double X=25850.+100.*J;
                if(std::abs(X-26400.)>=100.&&std::abs(X-34400.)>=100.){
                    W.Box(Lead,{X,143.,46.},{4.,4.,92.});
                    W.Box(Indigo,{X,143.,94.},{100.,4.,7.});
                    W.Box(Brass,{X,143.,42.},{100.,4.,4.});
                    if(J%5==2)W.Box(Amber,{X,141.,82.},{21.,2.,5.});
                }
                if(J%4==1&&X<33000.&&std::abs(X-30300.)>160.){
                    W.Post(Indigo,{X,-155.,164.},11.,347.);
                    W.Post(Copper,{X,-155.,215.},23.,28.);
                    W.Post(Lead,{X,-155.,340.},49.,11.);
                    W.Post(Pearl,{X,-155.,309.},31.,54.);
                    W.Post(Brass,{X,-155.,279.},37.,6.);
                }
            }
            W.Box(Carbon,{35802.,0.,53.},{7.,284.,106.});
            W.Box(Brass,{35796.,0.,103.},{6.,279.,9.});
            for(double X:{26400.,34400.}){
                W.Box(Brass,{X,129.,.37},{221.,31.,.61});
                for(int K=0;K<13;++K)
                    W.Post(K%2?Gold:Lead,{X-96.+16.*K,128.,.75},8.,.41);
                for(double S:{-1.,1.}){
                    W.Post(Sea,{X+S*118.,140.,71.},9.,142.);
                    W.Post(Amber,{X+S*118.,140.,143.},9.,8.);
                }
            }
            for(int J=0;J<10;++J){
                const double X=26203.+1034.*J;
                W.Post(Sea,{X,-154.,242.},13.,532.);
                W.Rod(Carbon,{X,-154.,505.},{X,384.,505.},8.);
                W.Rod(Lead,{X,-154.,389.},{X,92.,504.},7.);
                for(double S:{-1.,1.})W.Post(Brass,{X,305.+S*37.,482.},6.,37.);
                W.Lamp({X,23.,286.},{.531f,.754f,1.f},3341.f,585.f);
            }
            for(int J=0;J<53;++J){
                const double X=26988.+169.*J;
                for(int K=0;K<5;++K){
                    const double A=std::cos(4.71*J+K*8.11);
                    W.Add(Ripples,J%5==1?Copper:K%2?Tile:Pine,
                          {X+A*41.,532.+83.*K,-143.87},{135.+A*39.,12.+K*6.,2.72},FRotator(0.,5.*A,0.),Ball);
                }
            }
        }

        static void Waterfront(Workshop& W)
        {
            // South-facing addresses repeat a party wall rhythm. Rooflines,
            // awnings and shop lighting vary from one tenant to the next.
            const TCHAR* Signs[]={
                TEXT("TICKETS"),TEXT("PILOT HOUSE"),TEXT("MACKEREL"),TEXT("TIDELINE CAFE"),
                TEXT("STAR LAUNDRY"),TEXT("LOW SALVAGE"),TEXT("BUOY HOTEL"),TEXT("MEMORIAL"),
                TEXT("OLD TRAWLER"),TEXT("RAY OPTICS"),TEXT("SALT RECORDS"),TEXT("PIER NIGHT BAR")};
            for(int I=0;I<12;++I){
                const double X=26100.+600.*I;
                const double H=987.+291.*(I%3)+193.*(I%2);
                const Tone Brickwork=I%4==0?Tile:I%4==1?Rose:I%4==2?Sea:Walnut;
                const Tone Trim=I%3==0?Burgundy:I%3==1?Pine:Navy;
                W.Box(Brickwork,{X,-555.,H*.5},{599.,662.,H});
                W.Box(Indigo,{X,-520.,H},{618.,693.,51.});
                W.Box(Copper,{X,-183.,H-16.},{607.,28.,19.});
                W.Box(Lead,{X+63.,-538.,H+71.},{297.,362.,109.});
                W.Post(Carbon,{X-136.,-586.,H+164.},126.,291.);
                W.Post(Zinc,{X-136.,-586.,H+297.},157.,35.);
                W.Post(Amber,{X-136.,-586.,H+331.},31.,38.);
                W.Box(Stone,{X,-266.,-61.},{599.,222.,116.});
                W.Box(Trim,{X,-222.,171.},{596.,23.,341.});
                W.Box(Lead,{X,-191.,22.},{598.,78.,44.});
                for(double S:{-1.,1.}){
                    W.Box(Carbon,{X+S*281.,-191.,179.},{32.,69.,358.});
                    W.Post(Copper,{X+S*274.,-156.,284.},11.,567.);
                    W.Box(Tile,{X+S*269.,-164.,135.},{11.,27.,211.});
                    W.Box(Mist,{X+S*138.,-204.,138.},{227.,11.,166.});
                    W.Box(Sea,{X+S*138.,-196.,134.},{218.,7.,148.});
                    for(int K=0;K<3;++K){
                        const double U=X+S*(69.+K*68.);
                        W.Box(Lead,{U,-192.,129.},{5.,9.,171.});
                        W.Box((I+K)%2?Stone:Mist,{U+S*18.,-190.,123.},
                              {19.,17.,61.+9.*K},FRotator(S*3.,0.,0.));
                    }
                    W.Box(Oak,{X+S*139.,-184.,86.},{229.,37.,9.});
                    W.Add(I==2?Lights:Street,I%2?Ice:Pearl,{X+S*138.,-182.,197.},{204.,7.,6.});
                    W.Pane(Street,{X+S*135.,-168.,136.},{231.,.71,162.});
                    for(int J=0;J<4;++J){
                        const double Y=104.+std::fmod(I*95.+J*153.,82.);
                        W.Add(Downpour,Mist,{X+S*(61.+47.*J),-166.61,Y},{1.31,1.22,18.+J*3.},
                              FRotator(-9.,0.,0.),Ball);
                    }
                }
                W.Box(Brass,{X,-180.,292.},{559.,59.,99.});
                W.Box(Trim,{X,-148.,292.},{544.,13.,86.});
                W.Label(Street,{X,-155.,292.},Signs[I],49.3f,90.,I%3?FColor(255,207,124):FColor(141,235,255));
                for(int J=0;J<9;++J)
                    W.Box(J%2?Trim:Cream,{X-248.+62.*J,-111.,242.},{62.,146.,16.},FRotator(0.,0.,11.));
                W.Box(Lead,{X,-189.,386.},{594.,88.,37.});
                W.Box(Brass,{X,-137.,384.},{578.,18.,11.});
                for(int K=0;K<2+I%3;++K){
                    const double Z=531.+251.*K;
                    W.Box(Tile,{X,-201.,Z},{546.,57.,191.});
                    for(int J=0;J<4;++J){
                        const double U=X-207.+138.*J;
                        W.Box(Carbon,{U,-170.,Z},{112.,9.,154.});
                        W.Box((I+K+J*7)%5?Indigo:I%2?Cream:Mist,{U,-163.,Z},{96.,7.,143.});
                        W.Box(Lead,{U,-158.,Z+24.},{96.,4.,6.});
                        W.Box(Brass,{U,-160.,Z-71.},{109.,13.,9.});
                    }
                    if(K==0){
                        W.Box(Carbon,{X,-121.,Z-72.},{499.,123.,13.});
                        W.Box(Copper,{X,-66.,Z+16.},{496.,8.,9.});
                        for(int J=0;J<9;++J)
                            W.Box(Lead,{X-241.+J*60.,-65.,Z-25.},{6.,6.,88.});
                    }
                }
                if(I%2==1)W.Lamp({X,-83.,183.},I%3?FLinearColor(1.f,.48f,.23f):
                                  FLinearColor(.23f,.88f,1.f),1362.f,312.f);
            }

            // The mackerel counter and Cameo share the last live feeder.
            // Ice remains visible in the window after the lamps go out.
            W.Box(Stone,{27300.,-161.,82.},{426.,29.,21.});
            for(int K=-6;K<=6;++K){
                const double X=27300.+32.*K;
                W.Orb(K%2?Silver:Tile,{X,-151.,112.},{22.,8.,56.},FRotator(11.,0.,0.));
                W.Orb(Indigo,{X-6.,-147.,127.},{3.,2.,3.});
                W.Add(Lights,Ice,{X,-151.,210.},{25.,6.,9.});
            }
            W.Base=Lights;
            W.Lamp({27300.,-86.,174.},{.459f,.877f,1.f},2011.f,379.f);
            W.Base=Street;

            // Beyond the tidal channel, warehouse ladders, skybridges
            // and roof markings sweep past the windows in parallax.
            for(int J=0;J<16;++J){
                const double X=26101.+642.*J;
                const double H=1181.+std::fmod(J*1643.,2701.);
                W.Box(Sea,{X,-1921.,H*.5},{646.,1178.,H});
                W.Box(Indigo,{X+144.,-3188.,H},{761.,1002.,H*2.28});
                W.Box(Lead,{X,1865.,H*.29},{632.,644.,H*.67});
                W.Box(Carbon,{X+18.,2866.,H*.57},{763.,791.,H*1.24});
                W.Box(Amber,{X-143.,2468.,H*.57},{13.,11.,H*.82});
                W.Box(J%2?Blue:Copper,{X,-1321.,H*.68},{51.,41.,H*.58});
                W.Box(Ice,{X,-1317.,H*.71},{12.,55.,H*.51});
                W.Box(Brass,{X,1513.,137.},{601.,117.,47.});
                W.Box(Sea,{X,1497.,-18.},{119.,126.,292.});
                for(int K=0;K<6;++K){
                    const double Y=239.+K*153.;
                    W.Box(J%2?Indigo:Pine,{X,1533.,Y},{462.,41.,94.});
                    W.Box((K+J)%3?Mist:Copper,{X+38.,1508.,Y},{334.,17.,17.});
                    W.Box((K+J)%3?Lead:Amber,{X,-1327.,H-177.*K},{506.,26.,38.});
                }
                W.Post(Carbon,{X-218.,1502.,476.},22.,1251.);
                W.Post(J%3?Amber:Ice,{X-218.,1502.,1104.},36.,83.);
            }
        }

        static void Clock(Workshop& W)
        {
            W.Offset={26100.,-17.,0.};
            W.Box(Indigo,{0.,-186.,113.},{202.,58.,226.});
            W.Box(Brass,{0.,-156.,117.},{188.,8.,199.});
            W.Box(Burgundy,{0.,-150.,117.},{177.,8.,188.});
            W.Coin(Street,Copper,{0.,-146.,138.},131.,8.);
            W.Coin(Street,Carbon,{0.,-141.,138.},124.,6.);
            W.Coin(Street,Cream,{0.,-138.,138.},113.,4.);
            for(int J=0;J<48;++J){
                const double A=.1308996939*J;
                const double X=std::sin(A),Z=std::cos(A),R=J%4?48.:42.;
                W.Rod(J%4?Lead:Ink,{X*R,-136.,138.+Z*R},{X*54.,-136.,138.+Z*54.},J%4?1.:2.78);
            }
            W.Parts[Hand]->SetRelativeLocation({26100.,-151.,138.});
            W.Add(Hand,Red,{0.,0.,17.},{1.53,1.7,57.});
            W.Rod(Carbon,{0.,-134.,138.},{-15.,-134.,171.},3.28);
            W.Rod(Carbon,{0.,-134.,138.},{22.,-134.,123.},4.26);
            W.Coin(Street,Gold,{0.,-132.,138.},9.,3.);
            W.Box(Brass,{0.,-147.,46.},{137.,4.,37.});
            W.Box(Indigo,{0.,-143.,46.},{124.,4.,29.});
            W.Label(Street,{0.,-140.,47.},TEXT("90   /   CAMEO"),11.68f,90.);
            W.Lamp({45.,-63.,181.},{1.f,.743f,.411f},466.f,187.f);
            W.Offset=FVector::ZeroVector;
        }

        static void Memorial(Workshop& W)
        {
            W.Offset={30300.,-11.,0.};
            W.Box(Sea,{0.,-191.,115.},{277.,46.,223.});
            W.Box(Indigo,{0.,-165.,117.},{256.,9.,193.});
            W.Box(Oak,{0.,-164.,57.},{279.,54.,16.});
            W.Box(Brass,{0.,-138.,57.},{278.,4.,7.});
            W.Box(Stone,{0.,-161.,29.},{183.,16.,37.});
            W.Label(Street,{0.,-152.,29.},TEXT("IN REMEMBRANCE"),12.7f,90.,FColor(48,35,30));
            for(int I=0;I<3;++I){
                const double X=65.*(I-1);
                const double H=I==2?159.:I==1?117.:143.;
                W.Post(Brass,{X,-155.,(65.+H)*.5},4.31,H-65.);
                const Group Pin=Group(VaneL+I);
                W.Parts[Pin]->SetRelativeLocation({30300.+X,-158.,H});
                W.Coin(Pin,Gold,{0.,0.,0.},12.,11.);
                for(int J=0;J<6;++J){
                    const double A=J*1.04719755;
                    W.Add(Pin,J%2?Zinc:Silver,{19.*std::sin(A),0.,19.*std::cos(A)},
                          {13.,2.5,28.},FRotator(13.-60.*J,0.,21.),Brick);
                    W.Rod(Copper,{0.,1.21,0.},{29.*std::sin(A),1.21,29.*std::cos(A)},1.44,Pin);
                }
            }
            for(int J=0;J<9;++J){
                const double X=J%2?-116.+3.*J:116.-2.78*J;
                const double H=13.+7.*(J%3);
                W.Post(J%2?Claret:Cream,{X,-148.-J%3,65.+H*.5},8.,H);
                W.Orb(Amber,{X,-148.-J%3,68.+H},{3.2,3.2,8.3});
            }
            W.Lamp({-66.,-86.,102.},{1.f,.541f,.261f},206.f,148.f);
            W.Offset=FVector::ZeroVector;
        }

        static void Foyer(Workshop& W)
        {
            W.Base=Cameo;
            W.Box(Indigo,{34300.,-633.,-21.},{2600.,975.,38.});
            W.Box(Burgundy,{34300.,-633.,-1.},{2599.,975.,2.});
            W.Box(Carbon,{34300.,-635.,537.},{2605.,992.,31.});
            W.Box(Indigo,{34300.,-1115.,264.},{2600.,10.,538.});
            W.Box(Velvet,{34300.,-158.,388.},{2600.,26.,283.});
            W.Box(Copper,{34300.,-149.,267.},{2600.,31.,17.});
            W.Box(Gold,{34300.,-173.,496.},{2619.,44.,21.});
            W.Box(Navy,{34300.,-184.,484.},{2607.,55.,13.});
            W.Box(Brass,{34300.,-155.,469.},{2606.,17.,7.});
            W.Box(Carbon,{34300.,-128.,391.},{1181.,73.,167.});
            W.Box(Brass,{34300.,-88.,390.},{1164.,11.,159.});
            W.Box(Velvet,{34300.,-81.,389.},{1149.,8.,143.});
            W.Label(Cameo,{34300.,-75.,391.},TEXT("T H E    C A M E O"),106.f,90.,FColor(220,178,109));
            W.Label(Power,{34300.,-73.,391.},TEXT("T H E    C A M E O"),106.f,90.,FColor(255,252,209));
            W.Box(Sea,{34300.,-61.,289.},{1230.,234.,45.});
            W.Box(Brass,{34300.,62.,288.},{1224.,14.,11.});
            W.Box(Stone,{34300.,-52.,264.},{1195.,203.,6.});
            W.Add(Power,Pearl,{34300.,-42.,260.},{1174.,184.,3.});
            for(int J=-16;J<=16;++J){
                W.Orb(Brass,{34300.+36.*J,71.,289.},{13.,12.,13.});
                W.Add(Power,Pearl,{34300.+36.*J,77.,289.},{9.,9.,9.},FRotator::ZeroRotator,Ball);
            }
            W.Label(Cameo,{34300.,-175.,301.},TEXT("EXIT"),33.f);
            for(double S:{-1.,1.}){
                const double X=34300.+707.5*S;
                W.Box(Sea,{X,-162.,48.},{1185.,32.,96.});
                W.Box(Brass,{X,-166.,95.},{1185.,35.,9.});
                W.Pane(Cameo,{X,-164.,172.},{1180.,.96,153.});
                W.Box(Indigo,{34300.+S*129.,-166.,128.},{28.,41.,256.});
                W.Box(Brass,{34300.+S*119.,-165.,126.},{8.,39.,252.});
                W.Box(Sea,{34300.+S*1294.,-632.,254.},{12.,972.,509.});
                for(int J=0;J<6;++J){
                    const double U=34300.+S*(156.+222.*J);
                    W.Box(Carbon,{U,-163.,168.},{14.,25.,157.});
                    W.Box(Copper,{U,-152.,168.},{6.,7.,161.});
                    if(J==5)continue;
                    W.Box(Claret,{U+S*109.,-153.,372.},{131.,41.,171.});
                    W.Box(Brass,{U+S*109.,-128.,386.},{77.,13.,209.});
                    for(int K=0;K<5;++K)
                        W.Add(Downpour,Mist,{U+S*(24.+41.*K),-162.,131.+std::fmod(J*28.27+K*41.,91.)},
                              {.91,1.,14.68},FRotator(-11.,0.,0.),Ball);
                }
                for(int J=0;J<11;++J){
                    const double U=34300.+S*(348.+86.*J);
                    W.Box(Walnut,{U,-1101.,320.},{74.,15.,363.});
                    W.Box(Brass,{U,-1090.,321.},{8.,7.,331.});
                    W.Box(Lead,{U,-1083.,438.},{28.,13.,71.});
                    W.Add(Power,Amber,{U,-1074.,438.},{11.,7.,53.});
                }
                W.Box(Cream,{34300.+S*118.,-611.,.19},{5.,906.,.38});
                W.Box(Brass,{34300.+S*104.,-611.,.21},{9.,906.,.42});
                W.Box(Cream,{34300.,-662.+S*94.,.36},{2577.,4.,.51});
                W.Box(Brass,{34300.,-662.+S*102.,.39},{2577.,7.,.54});
                W.Box(Lead,{34300.+S*692.,-617.,491.},{63.,899.,76.});
                for(int J=0;J<4;++J){
                    const double Y=-251.-241.*J;
                    W.Box(Copper,{34300.+S*691.,Y,454.},{1215.,14.,22.});
                    W.Box(Cream,{34300.+S*691.,Y,442.},{1187.,9.,7.});
                }
                W.Lamp({34300.+S*753.,-542.,307.},{1.f,.542f,.313f},2693.f,608.f);
            }
            W.Box(Burgundy,{34300.,-635.,.14},{199.,960.,.28});
            W.Box(Claret,{34300.,-662.,.21},{2572.,178.,.32});
            W.Post(Gold,{34300.,-662.,.44},176.,.15);
            W.Post(Carbon,{34300.,-662.,.63},164.,.21);
            for(int J=0;J<16;++J){
                const double A=J*.3926990817;
                W.Box(J%2?Gold:Cream,{34300.+49.*std::cos(A),-662.+49.*std::sin(A),.86},
                      {46.,7.,.29},FRotator(0.,22.5*J,0.));
            }
            W.Post(Brass,{34300.,-662.,1.},42.,.27);

            // Concentric glass pendants hang well above the projection beam.
            W.Post(Lead,{34300.,-614.,507.},402.,23.);
            for(int J=0;J<4;++J){
                const double D=372.-J*67.;
                const double Z=482.-J*19.;
                W.Post(Gold,{34300.,-614.,Z},D,14.);
                W.Add(Power,Pearl,{34300.,-614.,Z-8.},{D-4.,D-4.,11.},FRotator::ZeroRotator,Cylinder);
            }
            W.Box(Burgundy,{34300.,-1093.,277.},{669.,24.,469.});
            W.Box(Brass,{34300.,-1073.,261.},{631.,21.,374.});
            W.Box(Carbon,{34300.,-1058.,261.},{601.,11.,349.});
            W.Box(Lead,{34300.,-1050.,261.},{572.,4.,322.});
            for(double S:{-1.,1.}){
                for(int J=0;J<6;++J)
                    W.Post(J%2?Burgundy:Velvet,{34300.+S*(328.+23.*J),-1069.,259.},29.,509.);
                W.Box(Gold,{34300.+S*384.,-1054.,158.},{153.,8.,21.});
            }
            W.Lamp({34300.,-311.,254.},{.62f,.529f,.478f},1348.f,369.f);
        }

        static void Counter(Workshop& W,bool Ticket)
        {
            W.Offset={Ticket?35000.:33600.,-1079.,0.};
            W.Box(Indigo,{0.,22.,45.},{417.,31.,89.});
            W.Box(Copper,{0.,22.,88.},{429.,36.,7.});
            W.Box(Oak,{0.,22.,94.},{427.,42.,6.});
            W.Box(Brass,{0.,39.,45.},{401.,6.,69.});
            W.Box(Burgundy,{0.,42.,44.},{392.,4.,61.});
            W.Label(Cameo,{0.,44.34,44.},Ticket?TEXT("TICKETS"):TEXT("NEWSREEL"),30.7f,90.);
            W.Box(Claret,{0.,-3.,289.},{397.,33.,69.});
            W.Box(Gold,{0.,16.,291.},{387.,9.,59.});
            W.Box(Sea,{0.,22.,291.},{379.,7.,49.});
            W.Label(Cameo,{0.,27.,291.},Ticket?TEXT("BOX OFFICE"):TEXT("PROJECTION"),24.f,90.);
            for(double S:{-1.,1.}){
                W.Box(Lead,{S*191.,0.,178.},{31.,37.,173.});
                W.Box(Copper,{S*191.,19.,191.},{19.,6.,148.});
                W.Add(Power,Pearl,{S*191.,24.,191.},{8.,5.,126.});
            }
            if(Ticket){
                // Hearing loop pickup, writing slate and a roll of old tickets.
                W.Box(Navy,{-29.,20.,116.},{97.,28.,38.});
                W.Box(Copper,{-29.,35.,116.},{94.,5.,34.});
                W.Box(Ink,{-29.,38.,116.},{88.,4.,29.});
                W.Label(Cameo,{-29.,40.54,116.},TEXT("HEARING LOOP"),9.9f,90.);
                W.Box(Cream,{23.,27.,98.},{42.,24.,1.6});
                W.Rod(Indigo,{13.,17.,99.67},{42.,31.,99.67},1.63);
                W.Box(Walnut,{-109.,24.,107.},{28.,24.,19.});
                W.Coin(Cameo,Cream,{-109.,22.,129.},34.,16.);
                W.Coin(Cameo,Brass,{-109.,31.,129.},11.,4.);
                for(int J=0;J<5;++J)
                    W.Box(J%2?Gold:Cream,{-128.+5.1*J,33.,111.},{5.,3.,12.});
                W.Box(Lead,{119.,13.,121.},{23.,19.,49.});
                W.Box(Gold,{119.,24.,129.},{19.,5.,31.});
                for(int J=0;J<5;++J)
                    W.Box(Ebony,{119.,27.,119.+4.31*J},{14.,1.8,2.});
                W.Lamp({35.,111.,184.},{1.f,.776f,.596f},441.f,196.f);
            }
            W.Offset=FVector::ZeroVector;
        }

        static void ProjectorDesk(Workshop& W)
        {
            W.Offset={33600.,-1079.,0.};
            W.Box(Sea,{0.,21.,117.},{202.,33.,41.});
            W.Box(Brass,{0.,37.,116.},{191.,6.,34.});
            W.Box(Ink,{0.,39.,116.},{186.,4.,29.});
            W.Box(Carbon,{0.,1.,187.},{171.,32.,109.});
            W.Box(Brass,{0.,18.,187.},{158.,6.,98.});
            W.Box(Lead,{0.,22.,187.},{146.,4.,83.});
            W.Box(Brass,{0.,30.,141.},{144.,4.,4.});
            W.Add(Selector,Amber,{0.,34.,141.},{19.,4.,5.7});
            for(int K=0;K<3;++K){
                W.Coin(Cameo,Brass,{-56.+K*56.,41.,116.},18.,4.);
                W.Coin(Cameo,Navy,{-56.+K*56.,43.,116.},13.,2.);
                W.Label(Cameo,{-56.+K*56.,44.27,116.},K==0?TEXT("1"):K==1?TEXT("2"):TEXT("3"),6.31f,90.);
            }
            W.Box(Indigo,{0.,17.,241.},{215.,27.,23.});
            for(int I=0;I<2;++I){
                const Group Reel=I?Takeup:Feed;
                const double X=I?121.:-121.;
                W.Box(Sea,{X,-4.,161.},{44.,28.,128.});
                W.Box(Brass,{X,14.,128.},{17.,7.,61.});
                W.Coin(Cameo,Carbon,{X,12.,180.},74.,21.);
                W.Coin(Cameo,Copper,{X,22.,180.},68.,3.);
                W.Coin(Cameo,Ink,{X,24.,180.},61.,3.);
                W.Parts[Reel]->SetRelativeLocation({33600.+X,-1052.,180.});
                W.Rod(Ebony,{X,11.,145.},{X*.51,11.,135.},3.);
                W.Rod(Ebony,{X,12.,214.},{X*.52,12.,225.},3.);
            }
            W.Lamp({-42.,127.,204.},{.736f,.872f,1.f},372.f,217.f);
            W.Offset=FVector::ZeroVector;
            for(int I=0;I<2;++I){
                const Group Reel=I?Takeup:Feed;
                W.Coin(Reel,Gold,{0.,0.,0.},14.,6.);
                for(int J=0;J<6;++J){
                    const double A=1.04719755*J;
                    W.Rod(Lead,{0.,0.,0.},{31.*std::sin(A),0.,31.*std::cos(A)},5.,Reel);
                }
                if(I){
                    W.Rod(Brass,{0.,4.,0.},{21.,5.,0.},5.,Reel);
                    W.Coin(Reel,Walnut,{21.,10.,0.},8.,10.);
                }
            }
        }

        static void FrameArt(Workshop& W,bool Wall)
        {
            // In-camera titles and cut-paper newsreel frames. Identical
            // artwork on the hand viewer and the powered auditorium screen.
            const double R=Wall?3.93:1.;
            W.Offset=Wall?FVector(34300.,-1047.,261.):FVector(33600.,-1054.,187.);
            for(int I=0;I<3;++I){
                const Group Film=Group((Wall?Screen0:Aisle)+I);
                W.Base=Film;
                W.Box(I==0?Rose:I==1?Navy:Sea,{0.,0.,0.},{144.*R,.26*R,80.*R});
                if(!Wall)W.Label(Film,{0.,2.31,54.},I==0?TEXT("EMPTY AISLE"):
                                I==1?TEXT("SILVER GLASS"):TEXT("TURNED PALMS"),11.61f,90.);
                if(I==0){
                    // Empty seats recede to a slit of sunset through the cab.
                    W.Box(Indigo,{0.,.18*R,-25.*R},{143.*R,.18*R,29.*R});
                    W.Box(Copper,{0.,.21*R,21.*R},{143.*R,.18*R,36.*R});
                    W.Box(Lead,{0.,.43*R,0.},{38.*R,.22*R,31.*R});
                    W.Box(Amber,{0.,.65*R,1.*R},{17.*R,.22*R,23.*R});
                    W.Box(Indigo,{0.,.87*R,1.*R},{1.1*R,.24*R,24.*R});
                    for(double S:{-1.,1.}){
                        W.Rod(Cream,{13.*S*R,.91*R,14.*R},{63.*S*R,.91*R,38.*R},2.*R);
                        W.Rod(Gold,{7.*S*R,.68*R,-12.*R},{32.*S*R,.68*R,-39.*R},1.34*R);
                        for(int J=0;J<4;++J){
                            const double X=(20.+12.53*J)*R*S;
                            const double H=4.8+J*3.69;
                            W.Box(Velvet,{X,1.04*R,-H*R},{(7.44+J*4.42)*R,.75*R,H*2.4*R});
                            W.Box(Gold,{X,1.63*R,.14*H*R},{(7.44+J*4.42)*R,.53*R,1.88*R});
                            W.Box(Indigo,{X,1.14*R,H*R},{1.47*R,.94*R,H*2.*R});
                        }
                    }
                }else if(I==1){
                    W.Coin(Film,Brass,{-12.*R,.37*R,4.*R},57.*R,.38*R);
                    W.Coin(Film,Silver,{-12.*R,.71*R,4.*R},52.*R,.38*R);
                    W.Coin(Film,Ice,{-12.*R,1.01*R,4.*R},45.*R,.33*R);
                    W.Rod(White,{-27.*R,1.48*R,12.*R},{-16.*R,1.48*R,21.*R},2.14*R);
                    W.Rod(Brass,{6.*R,.44*R,-12.*R},{35.*R,.44*R,-36.*R},5.67*R);
                    for(int K=0;K<4;++K){
                        const double Z=K*6.17-24.;
                        W.Orb(Stone,{(16.+K*1.41)*R,2.1*R,Z*R},{18.*R,.78*R,5.96*R},FRotator(-22.,0.,0.));
                        W.Orb(Cream,{(11.+K*1.41)*R,2.49*R,(Z+2.)*R},{5.4*R,.39*R,3.77*R});
                    }
                }else{
                    W.Box(Tile,{0.,.26*R,-16.*R},{143.*R,.19*R,45.*R});
                    for(int K=-4;K<=4;++K)
                        W.Box(Mist,{K*15.*R,.48*R,-9.*R},{3.*R,.33*R,29.*R});
                    W.Box(Gold,{0.,.61*R,3.*R},{143.*R,.51*R,3.*R});
                    W.Box(Oak,{0.,.76*R,-33.*R},{143.*R,.29*R,13.*R});
                    W.Orb(Cream,{1.*R,1.27*R,-2.*R},{29.*R,.63*R,32.*R},FRotator(9.,0.,0.));
                    for(int K=0;K<4;++K){
                        const double D=K-1.5;
                        W.Orb(Cream,{(1.+D*7.8)*R,1.47*R,(17.-D*D)*R},
                              {6.28*R,.71*R,(37.-5.21*D*D)*R},FRotator(-D*6.,0.,0.));
                    }
                    W.Orb(Cream,{-15.*R,1.54*R,-.84*R},{8.41*R,.78*R,25.*R},FRotator(45.,0.,0.));
                    W.Box(Tan,{3.*R,1.34*R,-16.*R},{17.6*R,.66*R,13.*R});
                    W.Box(Burgundy,{3.*R,1.79*R,-29.*R},{27.*R,.56*R,21.*R});
                    W.Box(Gold,{3.*R,2.01*R,-21.*R},{27.*R,.46*R,3.*R});
                }
            }
            W.Offset=FVector::ZeroVector;
            W.Base=Cameo;
        }

        static void StreetBill(Workshop& W)
        {
            W.Base=Street;
            W.Offset={35600.,-169.,0.};
            for(double S:{-1.,1.}){
                W.Post(Lead,{121.*S,-8.,165.},14.,333.);
                W.Rod(Brass,{S*91.,13.,224.},{S*121.,-9.,311.},5.);
                W.Post(Brass,{121.*S,-5.,306.},24.,17.);
            }
            W.Box(Carbon,{0.,3.,147.},{254.,34.,165.});
            W.Box(Brass,{0.,23.,148.},{246.,6.,157.});
            W.Box(Ink,{0.,28.,149.},{234.,6.,146.});
            W.Label(Street,{0.,32.,196.},TEXT("THE  CAMEO"),16.5f,90.);
            const TCHAR* Words[]={TEXT("FIRST SHOW"),TEXT("FULL REEL"),TEXT("SHOW CANCELLED"),
                                  TEXT("STILL ONLY"),TEXT("LIVE TONIGHT")};
            for(int I=0;I<5;++I){
                const Group Outcome=Group(FirstShow+I);
                const Tone Lamp=I==0?Copper:I==1?Beacon:I==2?Claret:I==3?Ice:Mint;
                W.Add(Outcome,Lamp,{0.,33.,99.},{197.,3.,6.});
                W.Add(Outcome,Lamp,{0.,33.,165.},{197.,3.,6.});
                W.Label(Outcome,{0.,34.,134.},Words[I],I==2?19.f:23.5f,90.,
                        I==0?FColor(188,128,59):I==1?FColor(255,209,78):I==2?FColor(181,43,42):
                        I==3?FColor(133,203,255):FColor(144,255,211));
            }
            W.Offset=FVector::ZeroVector;
        }

        static void Portrait(Workshop& W,bool Guard)
        {
            const Tone Skin=Guard?Umber:Porcelain;
            const Tone Shade=Guard?Mahogany:Ochre;
            const Tone Hair=Guard?Ebony:Ginger;
            const Group Lids=Guard?EvelynLid:LionelLid;
            const double Width=Guard?16.22:16.62;
            W.Orb(Skin,{0.,1.42,13.28},{Width,19.17,21.47},FRotator(0.,0.,-6.));
            W.Orb(Skin,{0.,5.12,7.22},{Width-(Guard?2.28:1.42),10.94,11.91},FRotator(0.,0.,-14.));
            W.Orb(Skin,{0.,8.3,3.57},{Guard?5.73:7.63,4.63,4.11});
            W.Orb(Skin,{0.,8.66,6.23},{8.4,4.55,5.81});
            // Nasal bridge, the rounded tip and columella.
            W.Limb(Skin,{0.,10.4,13.36},{0.,12.08,9.25},2.37,2.13,1.13);
            W.Orb(Skin,{0.,12.15,9.02},{Guard?3.11:2.75,2.96,2.58});
            W.Orb(Shade,{0.,11.79,8.31},{1.05,1.79,1.28});
            for(double S:{-1.,1.}){
                W.Orb(Skin,{3.51*S,8.16,9.61},{6.35,4.98,6.66},FRotator(S*17.,0.,0.));
                W.Orb(Skin,{1.58*S,11.32,8.72},{Guard?2.15:1.74,2.27,1.74});
                W.Orb(Shade,{1.26*S,12.38,8.38},{1.25,.46,.57},FRotator(16.*S,0.,0.));
                W.Orb(Skin,{7.39*S,1.7,10.42},{2.25,3.86,5.82},FRotator(0.,0.,-14.));
                W.Orb(Shade,{8.42*S,1.95,10.78},{.51,2.23,3.74});
                if(Guard)W.Orb(Cream,{7.83*S,2.96,8.18},{1.27,1.24,1.38});
                // Sculpted orbital planes and a recessed iris under the brow.
                const double E=3.31*S;
                W.Orb(Shade,{E,9.96,12.54},{4.61,1.51,2.38},FRotator(4.*S,0.,0.));
                W.Orb(Cream,{E,10.6,12.55},{3.42,.91,Guard?1.34:1.02},FRotator((Guard?8.:3.)*S,0.,0.));
                W.Orb(Guard?Mahogany:Ebony,{E,10.96,12.59},{1.13,.43,1.11});
                W.Orb(Ebony,{E,11.14,12.61},{.72,.24,.89});
                W.Orb(Cream,{E-.21,11.27,12.84},{.21,.11,.19});
                W.Orb(Skin,{E,10.48,11.54},{4.14,1.24,1.14},FRotator(-6.*S,0.,0.));
                W.Orb(Skin,{E,10.55,13.48},{4.25,1.35,1.35},FRotator(4.*S,0.,0.));
                W.Orb(Shade,{E,11.03,13.03},{3.25,.44,.29},FRotator(4.*S,0.,0.));
                W.Limb(Guard?Ebony:Ginger,{1.24*S,10.69,14.05},{4.18*S,10.31,14.47+S*.37},.76,.74,.66);
                W.Limb(Guard?Ebony:Ginger,{4.18*S,10.31,14.58},{5.93*S,9.08,13.9},.61,.47,.56);
                W.Add(Lids,Skin,{E,11.21,12.53},{3.95,.98,1.88},FRotator(4.*S,0.,0.),Ball);
                W.Add(Lids,Shade,{E,11.68,12.37},{3.1,.27,.29},FRotator(4.*S,0.,0.),Ball);
                // Lip corners, cupid's bow and the small hollows of the cheeks.
                const double Corner=Guard?6.12-.12*S:5.76+.11*S;
                W.Limb(Guard?Mahogany:Coral,{.41*S,11.,6.19},{2.91*S,10.04,Corner},.94,.69,.68);
                W.Limb(Shade,{2.51*S,10.38,8.16},{3.48*S,9.57,6.13},.25,.21,.37);
                if(!Guard){
                    W.Orb(Ochre,{5.18*S,9.49,11.7},{1.95,.35,.23},FRotator(-27.*S,0.,0.));
                    W.Orb(Ochre,{5.24*S,9.43,12.33},{2.07,.33,.19},FRotator(-9.*S,0.,0.));
                }
            }
            W.Orb(Guard?Mahogany:Coral,{0.,10.79,5.37},{4.67,1.13,.88});
            W.Orb(Ebony,{0.,11.24,5.83},{4.96,.51,.29});
            W.Orb(Guard?Umber:Ochre,{0.,11.36,5.43},{1.78,.17,.24});
            W.Orb(Hair,{0.,-2.44,14.63},{Width+1.46,15.,20.27});
            if(Guard){
                // Service cap, brass wing badge and tightly pinned twists.
                W.Orb(Ebony,{0.,-6.17,12.71},{18.42,12.91,19.74});
                W.Orb(Ebony,{0.,-11.12,6.84},{13.4,12.3,10.1});
                for(int I=0;I<11;++I){
                    const double A=.314159265*I;
                    W.Limb(I%4?Ebony:Chestnut,{7.82*std::cos(A),7.63*std::sin(A),17.41},
                           {6.1*std::cos(A),-3.6,18.77},4.39,4.31,3.61);
                }
                W.Post(Navy,{0.,.61,20.73},20.01,5.1);
                W.Orb(Sea,{0.,.78,23.67},{23.24,23.71,7.62},FRotator(4.,0.,-7.));
                W.Post(Gold,{0.,.61,20.1},20.28,.76);
                W.Orb(Indigo,{0.,10.55,18.69},{17.42,9.72,1.67},FRotator(0.,0.,9.));
                W.Coin(W.Base,Gold,{0.,11.11,22.41},4.9,.78);
                W.Coin(W.Base,Burgundy,{0.,11.55,22.41},3.1,.47);
                for(double S:{-1.,1.}){
                    W.Rod(Brass,{S*1.67,11.2,22.34},{S*6.38,10.27,23.32},.77);
                    W.Limb(Ebony,{7.36*S,4.63,17.72},{7.94*S,2.12,11.83},3.27,2.81,2.12);
                    W.Orb(Gold,{7.88*S,3.11,8.01},{1.4,1.31,1.46});
                }
            }else{
                // Swept red hair going silver at the temples, a trimmed
                // moustache and hearing aid tubing looped behind the ear.
                W.Orb(Ginger,{-.61,1.47,21.68},{17.91,16.17,8.51},FRotator(7.,0.,0.));
                W.Orb(Ginger,{0.,-5.62,11.89},{17.33,11.5,15.67});
                for(int J=0;J<7;++J){
                    const double X=-5.67+J*1.74;
                    W.Limb(J%4?Ginger:Rust,{X,8.46,19.7+J*.36},{X+3.39,-4.9,22.54},3.51,5.11,3.3);
                }
                for(double S:{-1.,1.}){
                    W.Orb(Ginger,{7.33*S,1.69,15.51},{4.37,7.16,10.74});
                    W.Orb(Stone,{8.07*S,3.01,13.69},{2.54,3.47,6.92});
                    W.Limb(Silver,{S*6.83,5.34,17.82},{S*8.,4.37,12.02},.81,1.42,.86);
                    W.Limb(Ginger,{.26*S,11.37,7.08},{3.19*S,10.67,6.43},1.75,1.36,1.14);
                    W.Limb(Stone,{2.63*S,10.65,6.26},{3.6*S,9.81,5.13},1.11,1.06,.77);
                    W.Limb(Ochre,{1.89*S,10.97,11.05},{4.56*S,10.12,10.4},.27,.26,.21);
                }
                W.Orb(Gold,{8.62,1.54,11.26},{1.51,2.46,4.12});
                W.Rod(Stone,{8.62,1.81,13.33},{8.74,3.46,13.11},.54);
                W.Rod(Stone,{8.74,3.46,13.11},{8.35,3.71,11.1},.34);
            }
        }

        static void Garments(Workshop& W,bool Guard)
        {
            // Weight on one heel, the other foot advanced. Both soles rest
            // on their own deck and the hips sit slightly behind the toes.
            const Tone Cloth=Guard?Sea:Wool;
            const Tone Edge=Guard?Burgundy:Lead;
            const double Shoulder=Guard?133.:140.;
            const double Hip=Guard?85.:90.;
            const double Chest=Shoulder-11.;
            const double Elbow=Guard?108.:111.;
            W.Orb(Guard?Wool:Cloth,{0.,-.86,Hip},{37.,26.,26.});
            for(double S:{-1.,1.}){
                const double X=Guard?8.84*S:11.33*S;
                const double Y=Guard?-2.12*S:4.65*S;
                const FVector Knee(X,2.91+Y*.77,Guard?47.:49.);
                W.Limb(Guard?Wool:Cloth,{S*8.,-1.67,Hip},Knee,16.,18.,12.);
                W.Limb(Guard?Wool:Cloth,Knee,{X,Y,12.2},12.14,15.27,10.);
                W.Orb(Guard?Wool:Cloth,Knee,{13.45,14.39,13.68});
                W.Orb(Carbon,{X,Y,14.},{14.14,16.51,Guard?18.:25.});
                W.Orb(Ebony,{X,Y+5.31,7.67},{13.98,25.69,12.8},FRotator(0.,-4.*S,4.));
                W.Orb(Ebony,{X,Y+5.21,2.6},{14.32,27.53,5.2},FRotator(0.,-4.*S,0.));
                W.Orb(Guard?Indigo:Lead,{X,Y,Guard?21.:23.},{14.64,16.63,5.11});
                W.Limb(Cloth,{S*17.23,2.33,Shoulder},{S*23.,4.,Elbow},14.71,15.64,13.8);
                W.Orb(Cloth,{S*18.,2.35,Shoulder-2.29},{15.57,16.47,18.8});
                W.Orb(Cloth,{S*23.,4.,Elbow},{12.14,13.88,14.68});
                W.Orb(Edge,{S*22.63,3.88,Elbow+7.},{13.01,14.83,6.83},FRotator(11.*S,0.,6.));
                if(!Guard){
                    W.Orb(Stone,{21.2*S,3.41,128.72},{15.77,16.37,5.5},FRotator(S*10.,0.,0.));

                }
            }
            W.Orb(Cloth,{0.,-.7,Hip+3.15},{Guard?42.:45.,30.6,38.47});
            W.Orb(Cloth,{0.,.81,Hip+23.},{37.91,27.48,48.22},FRotator(0.,0.,5.));
            W.Orb(Cloth,{0.,2.27,Chest},{41.2,28.87,35.9},FRotator(0.,0.,4.));
            W.Orb(Cloth,{0.,2.59,Shoulder-.91},{48.,24.28,17.67});
            W.Orb(Guard?Umber:Porcelain,{0.,3.49,Shoulder+8.18},{12.34,13.11,19.61});
            if(Guard){
                W.Orb(Sea,{0.,-1.,79.25},{43.,31.4,18.82});
                W.Orb(Cream,{0.,10.68,127.55},{16.,13.86,32.41});
                for(double S:{-1.,1.}){
                    W.Limb(Burgundy,{S*11.13,11.,136.92},{S*1.32,16.17,111.25},5.87,6.52,2.4);
                    W.Limb(Cream,{S*9.31,10.28,138.22},{S*6.11,16.,129.89},5.6,5.47,1.99);
                }
                for(int J=0;J<5;++J)
                    W.Orb(Brass,{1.63,15.23,80.47+J*7.57},{2.32,2.64,2.34});
            }else{
                W.Orb(Cream,{0.,10.34,137.41},{18.1,14.31,20.19});
                W.Limb(Burgundy,{0.,17.91,137.61},{0.,15.13,110.37},5.63,3.81,4.);
                for(double S:{-1.,1.}){
                    W.Limb(Lead,{12.34*S,9.52,144.4},{1.87*S,17.74,119.35},6.43,5.11,3.84);
                    W.Limb(Stone,{9.14*S,9.74,144.91},{3.32*S,16.87,134.37},4.94,3.88,3.72);
                }
                for(int I=0;I<4;++I)
                    W.Orb(Chestnut,{1.56,15.51,91.2+I*7.72},{2.47,2.66,2.4});
                W.Coin(W.Base,Gold,{-10.44,16.5,128.22},5.31,1.52);
                W.Coin(W.Base,Claret,{-10.44,17.41,128.22},3.64,.78);
            }
            const double Y=Guard?15.6:16.57;
            W.Box(Indigo,{10.76,Y,Chest},{8.51,2.48,10.35},FRotator(0.,0.,5.));
            W.Box(White,{10.76,Y+1.51,Chest-.77},{7.66,.69,7.18});
            W.Orb(Copper,{10.76,Y+1.43,Chest+4.72},{2.,1.76,1.75});
            W.Label(W.Base,{10.76,Y+1.99,Chest+.61},Guard?TEXT("BROOKS"):TEXT("FINCH"),
                    2.02f,90.,FColor(26,42,55));
            W.Box(Lead,{10.76,Y+1.94,Chest-2.13},{5.,.24,.63});
        }

        static void Hands(Workshop& W,bool Guard)
        {
            const Tone Fabric=Guard?Sea:Wool;
            const Tone Skin=Guard?Umber:Porcelain;
            for(double S:{-1.,1.}){
                const double H=S<0.?-2.:3.;
                W.Limb(Fabric,{23.*S,0.,0.},{S*19.76,16.78,H},11.85,12.32,10.3);
                W.Orb(Guard?Burgundy:Lead,{S*20.,16.3,H},{11.7,9.43,11.64});
                W.Limb(Skin,{19.*S,18.,H},{15.31*S,26.,H+1.9},8.26,6.46,4.17);
                for(int J=0;J<4;++J){
                    const double X=15.7*S+1.81*(J-1.5);
                    W.Limb(Skin,{X,26.,H+1.38},{X-2.12*S,31.-J*.55,H-.61},1.81,1.9,1.79);
                }
                W.Limb(Skin,{14.*S,22.,H+1.41},{10.87*S,26.37,H+4.31},2.67,2.58,1.71);
            }
            if(Guard){
                // Two jaws, hinge, handles and the perforated collector.
                W.Rod(Brass,{-13.,25.81,-.6},{-29.,29.,7.17},2.11);
                W.Rod(Copper,{-13.,25.81,5.42},{-29.,29.,4.11},1.94);
                W.Coin(W.Base,Gold,{-23.,28.,4.48},4.84,4.6);
                W.Coin(W.Base,Lead,{-23.,30.41,4.48},2.48,1.3);
                W.Box(Brass,{-32.,29.3,7.},{8.,4.46,2.61});
                W.Box(Brass,{-32.,29.3,4.11},{8.,4.45,1.42});
                W.Post(Lead,{-34.,29.33,5.21},1.32,1.16);
                W.Box(Burgundy,{-32.,29.3,1.76},{6.,4.7,4.1});
                W.Orb(Gold,{15.32,26.63,4.83},{2.38,2.63,2.41});
            }else{
                W.Box(Cream,{12.41,25.,8.74},{7.,.53,9.3},FRotator(5.,0.,-2.));
                W.Box(Burgundy,{12.6,25.54,10.69},{6.3,.37,1.31});
                W.Box(Burgundy,{12.72,25.54,8.96},{5.32,.37,.67});
            }
        }

        static void Personnel(Workshop& W)
        {
            W.Offset=FVector::ZeroVector;
            for(int I=0;I<2;++I){
                const bool Guard=I==0;
                const Group Body=Guard?Evelyn:Lionel;
                const Group Head=Guard?EvelynHead:LionelHead;
                const Group Lids=Guard?EvelynLid:LionelLid;
                const Group Wrist=Guard?EvelynHand:LionelHand;
                const double X=Guard?-347.:35069.;
                const double Y=Guard?428.9:-1084.3;
                const double D=Guard?-1.:1.;
                const FVector Neck(X,Y+D*3.49,Guard?139.5:149.);
                W.Parts[Body]->SetRelativeLocationAndRotation({X,Y,0.},FRotator(0.,Guard?180.:0.,0.));
                W.Parts[Head]->SetRelativeLocation(Neck);
                W.Parts[Lids]->SetRelativeLocation(Neck);
                W.Parts[Wrist]->SetRelativeLocation({X,Y+4.*D,Guard?108.:111.});
                W.Base=Body;Garments(W,Guard);
                W.Base=Head;Portrait(W,Guard);
                W.Base=Wrist;Hands(W,Guard);
            }
            W.Base=Cameo;
        }

        void Perform(double Time,double Dt,bool Cut,int Site,double Speed,bool Boarded,uint64& Mask)
        {
            for(int I=0;I<2;++I){
                const bool Guard=I==0;
                const Group Head=Guard?EvelynHead:LionelHead;
                const Group Lids=Guard?EvelynLid:LionelLid;
                const Group Wrist=Guard?EvelynHand:LionelHand;
                const double Meet=Site==(Guard?1:5)?1.:(Guard&&Boarded?.38:0.);
                Look[I]+=(Meet-Look[I])*(Cut?1.:1.-std::exp(-Dt*4.61));
                const double A=Look[I];
                const double Phase=Time*(Guard?1.77:1.43)+2.46*I;
                const double B=std::sin(Phase),K=std::cos(Phase*.68);
                const double Sway=Guard?Speed*std::sin(Time*3.87):0.;
                const double Tilt=(Guard?19.:26.)*(1.-A)+3.89*A+B+2.24*K*A;
                const double Turn=(Guard?180.:0.)+(Guard?22.:29.)*(1.-A)+A*(Guard?12.:15.);
                const FRotator Gaze(1.43*K+Sway,Turn+1.71*B,Tilt);
                Nodes[Head]->SetRelativeRotation(Gaze);
                Nodes[Wrist]->SetRelativeRotation(Guard?
                    FRotator(B*1.56,180.+1.31*K,3.64-11.36*A+1.7*B-Sway):
                    FRotator(.91*B,1.39*K,4.68-17.64*A+1.26*K));
                Mask|=Bit(Guard?Evelyn:Lionel)|Bit(Head)|Bit(Wrist);
                if(std::fmod(Time+2.66*I+.53,5.74+.41*I)<.139){
                    Nodes[Lids]->SetRelativeRotation(Gaze);
                    Mask|=Bit(Lids);
                }
            }
        }

    public:
        bool Build(APawn* Owner)
        {
            if(Nodes[Coach])return true;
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
            Tram=NewFrame(Anchor,FVector::ZeroVector);
            for(int I=0;I<GroupCount;++I)
                Nodes[I]=NewFrame(I<Street?Tram:Anchor,FVector::ZeroVector);
            Workshop W{Owner,Nodes,{Cube,Column,Globe}};
            W.ChooseGlass();
            Bogies(W);EndCaps(W);Gallery(W);BackRow(W);
            RightOfWay(W);Waterfront(W);Clock(W);Memorial(W);
            Foyer(W);Counter(W,false);Counter(W,true);ProjectorDesk(W);
            FrameArt(W,false);FrameArt(W,true);StreetBill(W);Personnel(W);
            Reader=W.Lamp({33600.,-998.,151.},{1.f,.752f,.417f},68.f,121.f);
            Projector=W.Lamp({34300.,-854.,268.},{.54f,.794f,1.f},0.f,461.f);
            Marquee=W.Lamp({34300.,-36.,238.},{1.f,.711f,.344f},0.f,505.f);
            W.Base=Street;
            Bill=W.Lamp({35600.,-79.,147.},{.531f,.283f,.081f},0.f,199.f);
            for(auto* Node:Nodes)Node->SetVisibility(false,true);
            return true;
        }

        void Update(double Time,bool Visible,bool Wet,int Site,int Index,int Decision,
                    double Rail,double Door,double Speed,bool Boarded,bool Lit)
        {
            if(!Tram)return;
            if(!Visible||!std::isfinite(Time)||!std::isfinite(Rail)||!std::isfinite(Door)||!std::isfinite(Speed)){
                Show(0);Last=-1.;return;
            }
            const double X=Centre(Rail);
            const bool Cut=Last<0.||Time<Last||Time-Last>1.;
            const double Dt=FMath::Clamp(Time-Last,0.,.15);
            const double Pace=FMath::Clamp(Speed,0.,1.);
            const int Key=FMath::Clamp(Index,0,2);
            const int End=Decision>=1&&Decision<=4?Decision:0;
            Last=Time;
            uint64 Mask=Bit(Street)|Bit(Coach)|Bit(Cameo)|Bit(LeftDoor)|Bit(RightDoor)|
                Bit(Hand)|Bit(Ripples)|Bit(Feed)|Bit(Takeup)|Bit(Selector)|Bit(Group(Aisle+Key))|
                Bit(Group(FirstShow+End))|Bit(Boarded?Punched:Unused);
            Tram->SetRelativeLocation({X,0.,0.});
            const bool Berth=std::abs(X-26400.)<.51||std::abs(X-34400.)<.51;
            const double Gap=50.+104.*(Berth?FMath::Clamp(Door,0.,1.):0.);
            Nodes[LeftDoor]->SetRelativeLocation({-Gap,0.,0.});
            Nodes[RightDoor]->SetRelativeLocation({Gap,0.,0.});
            const double Phase=std::fmod((26400.-X)*57.295779513/39.,360.);
            for(int I=0;I<4;++I){
                Nodes[WheelA+I]->SetRelativeRotation(FRotator(Phase,0.,0.));
                Mask|=Bit(Group(WheelA+I));
            }
            if(Wet){
                Mask|=Bit(Downpour)|Bit(CoachRain);
                Nodes[Downpour]->SetRelativeLocation({0.,0.,13.-std::fmod(82.*Time,28.)});
                Nodes[CoachRain]->SetRelativeLocation({-4.7*Pace,0.,8.-std::fmod(44.*Time,19.)});
            }
            Nodes[Ripples]->SetRelativeLocation({17.*std::sin(Time*.77),9.*std::cos(Time),.33*std::cos(2.*Time)});
            Nodes[Hand]->SetRelativeRotation(FRotator(-std::fmod(6.*Time,360.),0.,0.));
            for(int I=0;I<3;++I){
                const double Spin=Time*(39.+I*13.)+16.*std::sin(Time*2.+I);
                Nodes[VaneL+I]->SetRelativeRotation(FRotator(std::fmod(Spin,360.),0.,0.));
                Mask|=Bit(Group(VaneL+I));
            }

            // The hand viewer can be cranked without power. The lamp behind
            // the large screen is on a separate breaker from the viewer.
            const double Target=double(Key-1);
            Setting=Cut?Target:Target+(Setting-Target)*std::exp(-Dt*9.74);
            Nodes[Selector]->SetRelativeLocation({56.*Setting,0.,0.});
            Nodes[Feed]->SetRelativeRotation(FRotator(158.*Setting,0.,0.));
            Nodes[Takeup]->SetRelativeRotation(FRotator(-173.*Setting,0.,0.));
            if(Lit)Mask|=Bit(Power)|Bit(Group(Screen0+Key));
            else Mask|=Bit(Lights);
            if(Cut||Choice!=Key){
                Reader->SetRelativeLocation({33600.+56.*Target,-998.,151.});
                Projector->SetLightColor(Key==0?FLinearColor(1.f,.57f,.32f):
                                         Key==1?FLinearColor(.48f,.773f,1.f):FLinearColor(.46f,1.f,.81f));
                Choice=Key;
            }
            if(Cut||Lit!=bool(Shown&Bit(Power))){
                Projector->SetIntensity(Lit?2763.f:0.f);
                Marquee->SetIntensity(Lit?3327.f:0.f);
            }
            if(Cut||Previous!=End){
                const FLinearColor Tint[]={{.533f,.271f,.061f},{1.f,.621f,.133f},{.441f,.018f,.031f},
                                          {.24f,.581f,1.f},{.27f,1.f,.659f}};
                Bill->SetLightColor(Tint[End]);
                Bill->SetIntensity(End==0?87.f:End==2?196.f:427.f);
                Previous=End;
            }
            Perform(Time,Dt,Cut,Site,Pace,Boarded,Mask);
            Show(Mask);
        }
    };
}
