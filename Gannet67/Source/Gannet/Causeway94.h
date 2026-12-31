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

// Route Four. The sprung body and the two landings share the East Quay
// datum. Centre takes the bus position in metres, Door and Speed are
// normalized. A moving frame holds both the cabin and its passengers.
namespace Print98 { class Scene; }
namespace Waterline97 { class Scene; }
namespace Stairs96 { class Scene; }
namespace Lane95 { class Scene; }
namespace Causeway94
{
    inline FVector Origin(){return FVector(13860.,-183.,0.);}
    inline double Centre(double Bus)
    {return std::isfinite(Bus)?100.*FMath::Clamp(Bus,660.,750.):66000.;}

    inline void Frame(int Site,bool Clean,double Bus,FVector& Eye,FVector& Target,float& Fov)
    {
        const int I=FMath::Clamp(Site,0,7);
        const bool OnDeck=I==3||I==4;
        const bool Street=I==0||I==5;
        const double X[]={62500.,63800.,65000.,Centre(Bus)-400.,Centre(Bus)+400.,
                          75500.,76600.,78200.};
        const double H[]={131.,132.,135.,132.,137.,132.,129.,136.};
        const double Distance[]={244.,263.,273.,251.,261.,252.,289.,269.};
        const double Rise[]={17.,28.,26.,24.,17.,24.,28.,21.};
        const double Shift=Clean?(I==1||I==6?21.:I==3?-21.:0.):(OnDeck?-1.:1.)*.366*Distance[I];
        Target=Origin()+FVector(X[I]+Shift,OnDeck?615.:Street?-168.5:-1079.,H[I]);
        Eye=Target+FVector(0.,OnDeck?-Distance[I]:Distance[I],Rise[I]);
        Fov=Clean?62.f:84.f;
    }

    class Scene
    {
        friend class Lane95::Scene;
        friend class Waterline97::Scene;
        friend class Print98::Scene;
        friend class Stairs96::Scene;
        // Every node before Pier is a child of the vehicle.
        enum Group { Hull, Port, Starboard, Droplets, Churn, RoofFan,
                     Axle0, Axle1, Axle2, Axle3, Axle4, Axle5,
                     Hydro0, Hydro1, Hydro2, HydroPointer, VU, Reverse,
                     Leon, LeonHead, LeonLid, LeonHand,
                     Pier, Channel, Wander, Buoys, Rain, Beacons, Shed, Exchange,
                     Arthur, ArthurHead, ArthurLid, ArthurHand,
                     Grace, GraceHead, GraceLid, GraceHand,
                     Print0, Print1, Print2, Cutter, PressArm, Ticket, Perch, HeronHead,
                     Line0, Line1, Line2, Breaker, Semaphore,
                     Awaiting, AllDay, AfterDark, Repairs, Twin,
                     JuneQuestion, JuneTea, OmarSeats, OmarTickets, NellCrew, NellFare, BathPacket,
                     GroupCount };
        static_assert(GroupCount<=64,"One visibility bit per frame");
        enum Tone { Ink, Carbon, Lead, Zinc, Sea, Pine, Jade, Mist, Stone, Cream,
                    White, Oak, Cedar, Walnut, Tan, Copper, Brass, Gold, Rust, Red,
                    Indigo, Blue, Claret, Rose, Ice, Amber, Vermilion, Aqua, Orange,
                    Ebony, Umber, Mahogany, Porcelain, Ochre, Coral, Silver,
                    Chestnut, Heather, Slicker, Wax, Wool, Oilskin, Beacon, Water, Azure, Lilac, Lime, Iris, Honey, Buff, Celadon, Tile, Burgundy, Velvet, Pearl, Mint, Ginger, Navy, FinishCount };
        enum Shape { Brick, Cylinder, Ball, ShapeCount };
        USceneComponent* Nodes[GroupCount]{};
        USceneComponent* Chassis=nullptr;
        UPointLightComponent *Radial=nullptr,*BeaconLamp=nullptr,*StampLamp=nullptr;
        uint64 Shown=0;
        double Last=-1.,Look[3]{},Band[3]{},Feed=0.;
        int Prior[3]{0,0,0},Outcome=-1;
        double PreviousX=0.;
        bool Eastbound=true;
        static uint64 Bit(Group G){return uint64(1)<<int(G);}
        void Show(uint64 Mask)
        {
            const uint64 Changed=Mask^Shown;
            for(int I=0;I<GroupCount;++I)if(Changed&(uint64(1)<<I))
                Nodes[I]->SetVisibility((Mask&(uint64(1)<<I))!=0,true);
            Shown=Mask;
        }

        // One batch per material and primitive in each independent frame.
        // The vehicle and walking controllers own the pedestrian footprint.
        struct Workshop
        {
            APawn* Owner;
            USceneComponent** Parts;
            UStaticMesh* Meshes[ShapeCount];
            Group Base=Hull;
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
                    Batch->SetCastShadow((G==Pier||G==Shed||G==Exchange)&&(T==Carbon||T==Oak||T==Pine));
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

        static void RunningGear(Workshop& W)
        {
            W.Base=Hull;
            // Six transverse axles run below the sealed saloon. The four
            // lead bogies and two inner pairs follow the same wheel phase.
            W.Box(Carbon,{0.,413.,-117.},{1219.,276.,113.});
            W.Box(Indigo,{0.,413.,-66.},{1333.,363.,111.});
            W.Box(Sea,{0.,413.,-28.},{1367.,447.,49.});
            W.Box(Pine,{0.,413.,-11.},{1367.,504.,23.});
            W.Box(Lead,{0.,413.,-3.},{1365.,509.,5.});
            W.Box(Indigo,{0.,413.,-1.},{1365.,509.,2.});
            for(int J=0;J<6;++J){
                const Group Axle=Group(Axle0+J);
                const double X=-537.5+J*215.;
                W.Parts[Axle]->SetRelativeLocation({X,413.,-123.});
                W.Coin(Hull,Lead,{X,413.,-123.},48.,393.);
                for(double S:{-1.,1.}){
                    W.Coin(Axle,Carbon,{0.,S*197.,0.},182.,66.);
                    W.Coin(Axle,Ebony,{0.,S*226.,0.},161.,19.);
                    W.Coin(Axle,Lead,{0.,S*236.,0.},128.,14.);
                    W.Coin(Axle,Jade,{0.,S*244.,0.},99.,6.);
                    W.Coin(Axle,Brass,{0.,S*248.,0.},57.,7.);
                    W.Coin(Axle,Ink,{0.,S*252.,0.},31.,6.);
                    // Cast fins and a mustard maintenance index let the
                    // wheel read in profile as it enters shallow water.
                    for(int K=0;K<8;++K){
                        const double A=K*.7853981634;
                        W.Add(Axle,K?Stone:Gold,{47.*std::cos(A),S*248.,47.*std::sin(A)},
                              {37.,7.,14.},FRotator(45.*K,0.,0.));
                        W.Add(Axle,Lead,{82.*std::cos(A),S*228.,82.*std::sin(A)},
                              {14.,22.,39.},FRotator(45.*K,0.,0.));
                    }
                }
            }
            for(double S:{-1.,1.}){
                W.Box(Carbon,{0.,413.+245.*S,-13.},{1363.,18.,24.});
                W.Box(Copper,{0.,413.+249.*S,-8.},{1364.,12.,6.});
                W.Box(Brass,{0.,413.+126.*S,.21},{1291.,5.,.37});
                W.Box(Cream,{0.,413.+119.*S,.25},{1291.,3.,.37});
                W.Box(Brass,{S*107.,242.,.54},{4.,163.,.34});
                W.Box(Cream,{S*114.,242.,.54},{4.,163.,.34});
                for(int J=0;J<5;++J){
                    W.Box(Lead,{-430.+215.*J,413.+202.*S,-78.},{23.,36.,129.});
                    W.Box(Copper,{-430.+215.*J,413.+219.*S,-66.},{17.,17.,51.});
                }
                W.Box(Burgundy,{701.*S,413.,-74.},{84.,311.,117.},FRotator(-18.*S,0.,0.));
                W.Box(Sea,{702.*S,413.,-24.},{64.,416.,57.});
                W.Box(Lead,{733.*S,413.,-9.},{17.,403.,33.});
                W.Box(Brass,{741.*S,413.,-8.},{6.,367.,9.});
                W.Box(Indigo,{727.*S,413.,-57.},{16.,217.,44.});
                for(int J=-5;J<=5;++J)
                    W.Box(Copper,{735.*S,413.+18.*J,-57.},{13.,7.,31.});
            }
            W.Box(Zinc,{0.,159.,-4.},{201.,28.,8.});
            W.Box(Gold,{0.,154.,.28},{199.,14.,.52});
            for(int J=-6;J<=6;++J)
                W.Box(J%2?Indigo:Gold,{J*15.,154.,.61},{14.,11.,.61});
            for(int J=0;J<30;++J)
                W.Box(Lead,{-621.+43.*J,413.,.091},{2.,465.,.18});
            for(int J=-13;J<=13;++J){
                const double X=J*62.;
                const double Spread=J<0?-J*6.:J*6.;
                for(double S:{-1.,1.}){
                    W.Add(Churn,J%3?Mist:White,
                          {X+26.*S,413.+S*(254.+Spread),-141.},
                          {89.,27.,8.},FRotator(0.,-S*4.,0.),Ball);
                    W.Add(Churn,J%2?Jade:Tile,
                          {X,413.+S*(302.+Spread),-143.},
                          {145.,23.,3.},FRotator(0.,S*5.,0.),Ball);
                }
            }
        }

        static void Cabs(Workshop& W)
        {
            // The two sealed control ends are mirror images. Only the
            // running lights change over when the bus reverses.
            W.Parts[Reverse]->SetRelativeLocation({0.,413.,0.});
            W.Base=Hull;
            for(double S:{-1.,1.}){
                W.Box(Sea,{S*682.,413.,52.},{62.,477.,107.});
                W.Box(Cream,{S*708.,413.,91.},{37.,433.,28.});
                W.Box(Brass,{S*725.,413.,73.},{11.,429.,9.});
                W.Box(Indigo,{S*711.,413.,41.},{28.,363.,48.});
                for(int J=-2;J<=2;++J)
                    W.Box(Lead,{S*726.,413.,40.+J*8.},{7.,242.,4.});
                W.Box(Sea,{S*687.,413.,243.},{72.,453.,61.});
                W.Box(Cream,{S*716.,413.,242.},{22.,399.,51.});
                W.Box(Indigo,{S*729.,413.,242.},{9.,237.,41.});
                W.Label(Hull,{S*735.,413.,242.},TEXT("04   /   TIDAL"),29.f,S>0.?0.:180.);
                W.Box(Lead,{S*689.,413.,159.},{19.,9.,131.});
                W.Pane(Hull,{S*696.,413.,160.},{1.71,446.,114.});
                W.Box(Copper,{S*666.,413.,106.},{31.,428.,9.});
                W.Box(Carbon,{S*663.,413.,113.},{24.,197.,14.});
                W.Box(Aqua,{S*657.,413.,119.},{11.,86.,4.});
                for(double D:{-1.,1.}){
                    W.Box(Pine,{S*682.,413.+D*219.,151.},{44.,29.,194.});
                    W.Box(Brass,{S*676.,413.+D*226.,151.},{38.,26.,183.});
                    W.Box(Cream,{S*678.,413.+D*230.,152.},{31.,20.,189.});
                    W.Coin(Hull,Carbon,{S*728.,413.+D*173.,43.},49.,22.,true);
                    W.Coin(Hull,Copper,{S*741.,413.+D*173.,43.},41.,9.,true);
                    W.Coin(Hull,Pearl,{S*747.,413.+D*173.,43.},32.,7.,true);
                    W.Rod(Lead,{S*702.,413.+D*51.,103.},{S*702.,413.+D*142.,162.},4.);
                    W.Rod(Ebony,{S*703.,413.+D*118.,125.},{S*703.,413.+D*154.,196.},8.);
                    W.Rod(Lead,{S*688.,413.+D*218.,217.},{S*718.,413.+D*255.,188.},5.);
                    W.Box(Indigo,{S*718.,413.+D*255.,166.},{18.,17.,48.});
                    W.Box(Stone,{S*726.,413.+D*255.,166.},{5.,11.,42.});
                    if(S<0.)W.Coin(Reverse,Vermilion,{-752.,D*173.,43.},34.,7.,true);
                }
            }
            W.Box(Indigo,{0.,413.,267.},{1363.,517.,24.});
            W.Box(Cream,{0.,413.,285.},{1417.,493.,23.});
            W.Box(Stone,{0.,413.,299.},{1371.,423.,14.});
            for(int J=-4;J<=4;++J){
                W.Box(Lead,{143.*J,413.,253.},{13.,486.,8.});
                W.Box(Brass,{143.*J,413.,248.},{11.,121.,4.});
                W.Box(Pearl,{143.*J,413.,244.},{8.,104.,5.});
                W.Box(Cream,{143.*J,413.,309.},{18.,412.,9.});
            }
            for(double S:{-1.,1.}){
                W.Box(Indigo,{412.*S,413.,332.},{381.,321.,58.});
                W.Box(Pine,{412.*S,413.,363.},{366.,298.,17.});
                W.Box(Stone,{412.*S,413.,372.},{368.,299.,4.});
                for(int K=-4;K<=4;++K)
                    W.Box(Cream,{412.*S+35.*K,413.,382.},{21.,253.,19.},FRotator(21.*S,0.,0.));
                W.Post(Copper,{S*189.,413.,362.},16.,114.);
                W.Post(Amber,{S*189.,413.,427.},11.,23.);
            }
            W.Post(Carbon,{0.,413.,333.},239.,48.);
            W.Post(Copper,{0.,413.,362.},231.,13.);
            W.Post(Indigo,{0.,413.,371.},213.,11.);
            W.Parts[RoofFan]->SetRelativeLocation({0.,413.,381.});
            for(int J=0;J<7;++J){
                const double A=J*.897597901;
                W.Add(RoofFan,Lead,{56.*std::cos(A),56.*std::sin(A),0.},{84.,31.,9.},
                      FRotator(0.,51.428571*J,11.),Ball);
            }
            W.Post(Brass,{0.,413.,385.},31.,13.);
            W.Post(Stone,{0.,413.,393.},26.,27.);
        }

        static void Saloon(Workshop& W)
        {
            W.Base=Hull;
            // A clear aisle from end to end. Tread strips and seat backs
            // share a repeat length with the grab loops over the bench.
            for(double S:{-1.,1.}){
                W.Box(Sea,{S*388.,166.,44.},{575.,15.,88.});
                W.Box(Cream,{S*389.,166.,88.},{576.,17.,13.});
                W.Box(Brass,{S*389.,165.,61.},{576.,18.,6.});
                W.Box(Lead,{S*389.,165.,14.},{576.,19.,8.});
                W.Box(Indigo,{S*389.,163.,239.},{576.,17.,51.});
                W.Box(Cream,{S*389.,163.,249.},{576.,22.,19.});
                W.Box(Gold,{S*389.,162.,228.},{576.,24.,5.});
                W.Pane(Hull,{S*390.,165.,154.},{547.,1.,126.});
                W.Box(Pine,{S*105.,166.,127.},{10.,19.,254.});
                W.Box(Brass,{S*105.,179.,118.},{9.,7.,206.});
                const Group Leaf=S<0.?Port:Starboard;
                W.Add(Leaf,Pine,{0.,190.,45.},{100.,8.,90.});
                W.Add(Leaf,Copper,{0.,190.,89.},{100.,12.,7.});
                W.Add(Leaf,Indigo,{0.,190.,217.},{100.,11.,19.});
                W.Add(Leaf,Amber,{0.,190.,218.},{69.,12.,4.});
                W.Pane(Leaf,{0.,190.,149.},{93.,.7,119.});
                for(double D:{-1.,1.})
                    W.Add(Leaf,Lead,{D*46.,190.,149.},{8.,9.,123.});
                W.Add(Leaf,Brass,{-S*31.,198.,106.},{6.,6.,63.});
                W.Box(Lead,{S*418.,193.,23.},{395.,32.,46.});
                W.Box(Copper,{S*418.,209.,34.},{397.,7.,6.});
                for(int J=0;J<6;++J){
                    const double X=S*(249.+66.*J);
                    W.Box(Navy,{X,193.,51.},{64.,43.,13.});
                    W.Box(Burgundy,{X,194.,54.},{56.,43.,5.});
                    W.Box(Navy,{X,176.,83.},{64.,16.,56.},FRotator(0.,0.,-8.));
                    W.Box(Stone,{X,176.,104.},{56.,18.,14.},FRotator(0.,0.,-8.));
                    for(int K=-1;K<=1;++K)
                        W.Box(Indigo,{X+K*14.,184.,76.},{1.71,4.,31.},FRotator(0.,0.,-8.));
                    W.Rod(Copper,{X,233.,228.},{X,233.,213.},3.);
                    for(double D:{-1.,1.})
                        W.Rod(Oak,{X,233.,214.},{X+D*8.,233.,205.},2.3);
                    W.Box(Cream,{X,233.,204.},{18.,2.4,2.5});
                }
                W.Rod(Brass,{S*206.,233.,229.},{S*636.,233.,229.},5.);
                for(double D:{213.,622.})W.Rod(Lead,{S*D,233.,229.},{S*D,233.,259.},5.);
                for(int J=0;J<6;++J){
                    const double X=S*(165.+92.*J);
                    W.Box(Lead,{X,165.,153.},{11.,13.,126.});
                    W.Box(Brass,{X,158.,153.},{4.,3.,124.});
                    W.Box(Cream,{X,166.,198.},{79.,13.,4.});
                    for(int K=0;K<3;++K)
                        W.Add(Droplets,Mist,{X-33.+33.*K,167.,129.+std::fmod(K*36.+J*21.47,56.)},
                              {.85,.83,9.+1.66*K},FRotator(-6.,0.,0.),Ball);
                }
                W.Box(Sea,{S*373.,157.,45.},{273.,6.,34.});
                W.Label(Hull,{S*373.,153.,44.},TEXT("04   /   CAUSEWAY"),21.7f);
                W.Post(Indigo,{S*125.,208.,114.},8.,225.);
                W.Post(Gold,{S*125.,208.,132.},9.,88.);
                W.Post(Copper,{S*125.,208.,180.},12.,9.);
            }
            W.Box(Carbon,{0.,169.,243.},{226.,48.,35.});
            W.Label(Hull,{0.,144.,243.},TEXT("ROUTE FOUR"),20.f);
            W.Label(Hull,{0.,195.,243.},TEXT("EXIT"),18.f,90.);
            W.Box(Pine,{0.,662.,52.},{1351.,26.,104.});
            W.Box(Cream,{0.,662.,102.},{1359.,29.,13.});
            W.Box(Copper,{0.,662.,61.},{1355.,31.,11.});
            W.Pane(Hull,{0.,659.,166.},{1349.,1.3,126.});
            W.Box(Cream,{0.,653.,239.},{1347.,33.,47.});
            W.Box(Brass,{0.,650.,217.},{1345.,37.,5.});
            for(int J=-5;J<=5;++J){
                const double X=125.*J;
                W.Box(Sea,{X,654.,158.},{13.,26.,124.});
                W.Box(Brass,{X,639.,156.},{6.,8.,119.});
            }
            W.Box(Indigo,{0.,621.,31.},{533.,84.,58.});
            W.Box(Copper,{0.,591.,54.},{532.,29.,7.});
            for(int J=-3;J<=3;++J){
                const double X=70.*J;
                W.Box(Burgundy,{X,610.,63.},{67.,71.,14.});
                W.Box(Navy,{X,632.,94.},{68.,24.,69.},FRotator(0.,0.,7.));
                W.Box(Stone,{X,622.,113.},{63.,12.,18.},FRotator(0.,0.,7.));
                W.Box(Claret,{X,578.,62.},{65.,9.,12.});
            }
            W.Box(Navy,{0.,631.,237.},{494.,11.,46.});
            W.Box(Brass,{0.,624.,218.},{489.,5.,4.});
            W.Label(Hull,{0.,624.,239.},TEXT("04     /     CAUSEWAY"),26.37f);
            W.Label(Hull,{0.,673.,239.},TEXT("ROUTE FOUR"),24.f,90.,FColor(31,49,61));
            for(double X:{-479.,0.,479.})
                W.Lamp({X,441.,225.},{1.f,.799f,.593f},1647.f,349.f);
        }

        static void Passenger(Workshop& W)
        {
            // A tuner travels with his roll of tools open on the ledge.
            W.Base=Hull;
            W.Offset={-400.,615.,0.};
            W.Box(Indigo,{46.,9.,53.},{121.,54.,101.});
            W.Box(Brass,{46.,-11.,82.},{119.,17.,7.});
            W.Box(Walnut,{46.,-9.,100.},{129.,59.,7.});
            W.Box(Chestnut,{41.,-11.,107.},{95.,53.,11.});
            W.Box(Tan,{41.,-11.,113.},{91.,49.,3.});
            W.Box(Oak,{41.,10.,131.},{96.,11.,54.},FRotator(0.,0.,-4.));
            W.Box(Claret,{41.,4.,132.},{89.,6.,47.},FRotator(0.,0.,-4.));
            W.Label(Hull,{42.,-1.,144.},TEXT("H. WARD"),9.7f);
            for(double D:{-1.,1.}){
                W.Box(Copper,{41.+D*31.,-38.,109.},{8.,3.,11.});
                W.Box(Brass,{41.+D*31.,-39.,110.},{4.,2.,4.});
            }
            W.Rod(Oak,{27.,-33.,110.},{55.,-33.,110.},3.2);
            for(int J=0;J<6;++J){
                const double X=7.+13.*J;
                W.Box(Walnut,{X,-13.,115.},{11.,33.,1.61});
                W.Rod(J%2?Gold:Silver,{X,0.,117.},{X,-26.,117.},1.81);
                W.Rod(J%2?Oak:Lead,{X,1.,117.},{X,-9.,117.},4.);
            }
            W.Coin(Hull,Brass,{41.,-.43,126.},13.,6.);
            W.Coin(Hull,Cream,{41.,-4.,126.},11.,1.91);
            W.Rod(Indigo,{40.,-6.,122.},{43.,-6.,129.},1.);
            W.Box(Pine,{-65.,31.,62.},{76.,12.,109.});
            W.Rod(Brass,{-103.,11.,119.},{-103.,11.,219.},5.);
            W.Box(Indigo,{-66.,11.,210.},{88.,11.,31.});
            W.Label(Hull,{-66.,5.,210.},TEXT("SEAT 04"),12.3f);
            W.Lamp({-62.,-91.,174.},{.984f,.638f,.431f},363.f,183.f);
            W.Offset=FVector::ZeroVector;
        }

        static void Hydrophone(Workshop& W)
        {
            W.Base=Hull;
            W.Offset={400.,615.,0.};
            W.Box(Pine,{0.,-5.,52.},{293.,63.,104.});
            W.Box(Copper,{0.,-33.,49.},{277.,12.,67.});
            W.Box(Carbon,{0.,-39.,51.},{264.,5.,57.});
            W.Label(Hull,{0.,-42.,54.},TEXT("HYDROPHONE"),21.2f);
            W.Box(Oak,{0.,-4.,103.},{303.,75.,11.});
            W.Box(Brass,{0.,-39.,101.},{299.,7.,4.});
            W.Box(Lead,{0.,0.,148.},{257.,47.,79.});
            W.Box(Brass,{0.,-24.,148.},{246.,6.,71.});
            W.Box(Indigo,{0.,-28.,148.},{239.,4.,66.});
            W.Box(Stone,{0.,-30.,158.},{177.,2.,31.});
            W.Box(Ebony,{0.,-31.,158.},{171.,2.,27.});
            for(int J=-18;J<=18;++J){
                const double X=4.31*J;
                W.Box(J%6==0?Gold:Silver,{X,-32.74,158.},{1.34,1.33,J%6?8.:19.});
            }
            W.Box(Navy,{0.,-14.,196.},{189.,11.,29.});
            W.Label(Hull,{0.,-21.,196.},TEXT("04    /    INDUCTION"),13.9f);
            W.Add(HydroPointer,Vermilion,{0.,-34.16,158.},{2.,1.46,24.});
            for(int K=0;K<3;++K){
                // The seated side faces north. Positive X appears on the
                // observer's left, reversing the workshops' detent order.
                const double X=51.*(1-K);
                W.Box(Tile,{X,-31.,131.},{47.,6.,19.});
                W.Label(Hull,{X,-34.56,131.},K==0?TEXT("MOTOR"):K==1?TEXT("BELL"):TEXT("VOICE"),8.4f);
                W.Coin(Hull,Copper,{X,-32.,117.},12.,6.);
                W.Coin(Hull,Carbon,{X,-36.,117.},9.,3.);
                W.Coin(Group(Hydro0+K),K==0?Amber:K==1?Ice:Mint,{X,-38.,117.},8.,3.);
                W.Add(Group(Hydro0+K),Pearl,{X,-34.,143.},{43.,3.,2.});
            }
            W.Coin(Hull,Lead,{99.,-33.,135.},25.,11.);
            W.Coin(Hull,Copper,{99.,-39.,135.},19.,5.);
            W.Coin(Hull,Indigo,{99.,-41.,135.},16.,4.);
            W.Box(Cream,{-101.,-33.,158.},{31.,6.,22.});
            W.Box(Indigo,{-101.,-36.,149.},{29.,2.,4.});
            for(int J=-2;J<=2;++J)
                W.Box(J==-2?Red:Lead,{-101.+5.1*J,-37.,164.},{1.,1.68,4.});
            for(double S:{-1.,1.}){
                const double X=S*138.;
                W.Post(Carbon,{X,-9.,143.},13.,72.);
                W.Post(Brass,{X,-9.,155.},18.,7.);
                W.Post(Lead,{X,-9.,182.},9.,21.);
                for(int J=0;J<5;++J)
                    W.Post(Copper,{X,-9.,116.+J*6.},16.,4.);
                W.Rod(Brass,{X,-9.,191.},{X,-9.,207.},4.);
                W.Rod(Lead,{X,-9.,207.},{X,27.,222.},7.);
            }
            W.Offset=FVector::ZeroVector;
            W.Parts[VU]->SetRelativeLocation({299.,577.,150.});
            W.Add(VU,Ink,{0.,0.,7.1},{1.16,1.31,14.3});
        }

        static void Landing(Workshop& W,bool East)
        {
            W.Base=Pier;
            const double A=East?74600.:62323.,B=East?79300.:66400.;
            const double X=(A+B)*.5,Span=B-A;
            const double Dock=East?75000.:66000.;
            W.Box(Sea,{X,0.,-59.},{Span,290.,102.});
            W.Box(Indigo,{X,0.,-122.},{Span-32.,245.,31.});
            W.Box(Lead,{X,0.,-4.29},{Span,290.,7.92});
            W.Box(Copper,{X,114.,.22},{Span,7.,.42});
            W.Box(Brass,{X,-122.,.17},{Span-4.,5.,.34});
            const int N=East?97:85;
            const double Step=Span/N;
            for(int J=0;J<N;++J){
                const double U=A+Step*(J+.5);
                W.Box(J%7?Tile:Lead,{U,0.,-3.5},{Step-.61,289.,7.});
                if(J%2)W.Box(Cream,{U,-99.,.31},{29.,4.,.44});
                if(J%6==2){
                    W.Post(Indigo,{U,66.,-144.},55.,276.);
                    W.Post(Lead,{U,66.,-107.},67.,34.);
                    W.Box(Carbon,{U,0.,-83.},{59.,282.,29.});
                }
            }
            // Both landings have a 200 cm break in the rail. The rails are
            // dock-side of the rubbing strake and outside the pedestrian area.
            for(double S:{-1.,1.}){
                const double Edge=S>0.?B:A,Stop=Dock+S*100.;
                const double Width=std::abs(Edge-Stop);
                const double U=(Edge+Stop)*.5;
                W.Box(Lead,{U,149.,98.},{Width,7.,7.});
                W.Box(Brass,{U,148.,57.},{Width,5.,6.});
                W.Box(Indigo,{U,149.,13.},{Width,7.,14.});
                const int Posts=East?(S<0.?4:33):(S<0.?29:4);
                for(int K=0;K<Posts;++K)
                    W.Box(Lead,{Stop+S*(5.+(Width-10.)*K/(Posts-1)),149.,52.},{8.,6.,99.});
                W.Post(Brass,{Dock+107.*S,149.,111.},8.,32.);
                W.Post(Pearl,{Dock+107.*S,149.,133.},8.,17.);
            }
            W.Box(Zinc,{Dock,116.,.51},{233.,49.,.47});
            for(int K=0;K<14;++K)
                W.Box(K%2?Gold:Carbon,{Dock-97.5+15.*K,125.,.84},{14.55,29.,.55});
            // Protect the ends of each pier at the open gap.
            const double End=East?A-3.:B+3.;
            W.Box(Lead,{End,0.,51.},{4.,288.,101.});
            W.Box(Amber,{End,0.,99.},{6.,286.,7.});
            for(int J=0;J<6;++J){
                const double U=A+Span*(.076+.16*J);
                if(std::abs(U-Dock)<195.)continue;
                W.Post(Indigo,{U,149.,161.},7.,336.);
                W.Post(Copper,{U,149.,283.},8.,36.);
                W.Rod(Lead,{U,149.,327.},{U,13.,389.},7.);
                W.Post(Carbon,{U,13.,381.},57.,17.);
                W.Post(Pearl,{U,13.,356.},42.,33.);
                W.Post(Brass,{U,13.,339.},53.,7.);
                W.Lamp({U,13.,296.},{.483f,.786f,1.f},2056.f,497.f);
            }
            // Partial revetment beneath the station protects both
            // unguarded edges without crossing the two station doors.
            const double Stop=East?76100.:65400.,Back=East?A:B;
            const double Mid=(Stop+Back)*.5,Long=std::abs(Stop-Back);
            W.Box(Sea,{Mid,-191.,-62.},{Long,78.,188.});
            W.Box(Indigo,{Mid,-204.,41.},{Long,27.,123.});
            W.Box(Brass,{Mid,-198.,105.},{Long,17.,9.});
            if(East){
                W.Box(Indigo,{79000.,-181.,43.},{600.,32.,139.});
                W.Box(Copper,{79000.,-176.,118.},{598.,33.,8.});
            }
            W.Box(Sea,{Dock,-181.,142.},{372.,69.,288.});
            W.Box(Lead,{Dock,-152.,148.},{319.,12.,137.});
            W.Box(Brass,{Dock,-149.,152.},{313.,7.,128.});
            W.Box(Navy,{Dock,-148.,151.},{306.,5.,119.});
            W.Label(Pier,{Dock,-145.,174.},East?TEXT("TIDAL EXCHANGE"):TEXT("TURNING SHED"),
                    24.7f,90.);
            W.Label(Pier,{Dock,-145.,122.},East?TEXT("WESTBOUND"):TEXT("EASTBOUND"),19.47f,90.);
        }

        static void Crossing(Workshop& W)
        {
            W.Base=Channel;
            // The former road lies just under the estuary. Its upright
            // lamps and old lane boards indicate the submerged route.
            W.Box(Water,{70887.,-58.,-221.},{16774.,7218.,152.});
            W.Box(Lead,{70500.,413.,-282.},{11651.,936.,134.});
            W.Box(Sea,{70500.,413.,-367.},{11651.,777.,41.});
            for(int K=-5;K<=5;++K){
                const double X=70500.+K*733.;
                W.Post(Carbon,{X,413.,-713.},263.,757.);
                W.Box(Indigo,{X,413.,-373.},{167.,917.,109.});
                W.Box(Stone,{X,413.,-214.},{390.,11.,2.});
                for(double D:{-1.,1.}){
                    const double Y=413.+D*464.;
                    W.Box(Carbon,{X,Y,-146.},{103.,53.,311.});
                    W.Post(Lead,{X,Y,119.},17.,281.);
                    W.Post(Brass,{X,Y,213.},23.,48.);
                    W.Rod(Lead,{X,Y,257.},{X,Y-72.*D,294.},9.);
                    W.Post(Pine,{X,Y-72.*D,291.},41.,13.);
                    W.Post(K%2?Ice:Amber,{X,Y-72.*D,271.},28.,31.);
                    W.Box(Carbon,{X,Y-D*11.,139.},{89.,11.,88.});
                    W.Box(Brass,{X,Y-D*18.,139.},{84.,7.,83.});
                    W.Box(Sea,{X,Y-D*24.,139.},{75.,6.,74.});
                    W.Box(Cream,{X,Y-D*29.,139.},{47.,6.,7.},FRotator(37.,0.,0.));
                    W.Box(Cream,{X+33.,Y-D*29.,139.},{47.,6.,7.},FRotator(-37.,0.,0.));
                    W.Post(Amber,{X,Y,35.},22.,7.);
                }
                if(K%3==0)
                    W.Lamp({X,812.,231.},{.556f,.729f,1.f},1856.f,433.f);
            }
            for(int I=0;I<49;++I){
                const double X=62597.+339.*I;
                const double Y=X>=66400.&&X<=74600.?-326.:-1603.;
                for(int J=0;J<5;++J){
                    const double A=std::sin(I*8.2+J*3.18);
                    W.Add(Wander,J%3?Tile:I%2?Copper:Jade,{X+A*33.,904.+99.*J,-143.67},
                          {171.+51.*A,18.+7.*J,2.91},FRotator(0.,4.*A,0.),Ball);
                    W.Add(Wander,J%2?Sea:Mist,{X-A*48.,Y-J*77.,-143.91},
                          {136.+38.*A,14.+7.*J,2.37},FRotator(0.,-5.*A,0.),Ball);
                }
            }
            // Two caissons and a lattice of rusted girders mark the
            // deepest point. Leave a full five metres above the fan.
            for(double S:{-1.,1.}){
                const double X=70500.+S*1863.;
                for(double D:{-1.,1.}){
                    const double Y=413.+D*721.;
                    W.Post(Sea,{X,Y,11.},278.,441.);
                    W.Post(Copper,{X,Y,167.},291.,47.);
                    W.Post(Lead,{X,Y,219.},321.,23.);
                    for(double A:{-1.,1.}){
                        W.Box(Rust,{X+A*81.,Y,758.},{34.,187.,1061.});
                        W.Box(Brass,{X+A*81.,Y-D*92.,806.},{21.,37.,679.});
                    }
                    for(int J=0;J<5;++J){
                        const double H=237.+201.*J;
                        W.Box(Rust,{X,Y,H},{217.,211.,23.});
                        W.Rod(Rose,{X-81.,Y-D*91.,H},{X+81.,Y-D*91.,H+199.},23.);
                        W.Rod(Rose,{X+81.,Y-D*94.,H},{X-81.,Y-D*94.,H+199.},23.);
                    }
                    W.Add(Beacons,Vermilion,{X,Y,1476.},{68.,68.,39.},FRotator::ZeroRotator,Cylinder);
                    W.Post(Carbon,{X,Y,1369.},41.,211.);
                    W.Box(Carbon,{X,Y-D*108.,516.},{249.,44.,113.});
                    W.Box(D>0.?Mint:Vermilion,{X,Y-D*138.,516.},{193.,23.,41.});
                }
                W.Box(Carbon,{X,413.,1236.},{341.,1737.,146.});
                W.Box(Rust,{X,413.,1136.},{271.,1663.,77.});
                W.Box(Amber,{X,413.,1091.},{162.,1159.,17.});
                for(double D:{-1.,1.}){
                    W.Box(Rust,{X+D*169.,413.,1236.},{41.,1638.,129.});
                    W.Box(Sea,{X+D*197.,413.,1236.},{24.,713.,116.});
                    W.Label(Channel,{X+D*212.,413.,1241.},TEXT("04    /    LOW WATER"),
                            56.2f,D>0.?0.:180.);
                }
            }
            W.Base=Buoys;
            for(int J=0;J<5;++J){
                const double X=67837.+J*1432.,Y=J%2?1212.:-415.;
                W.Post(Orange,{X,Y,-103.},143.,143.);
                W.Post(Cream,{X,Y,-83.},144.,33.);
                W.Post(Lead,{X,Y,-31.},154.,16.);
                W.Post(Orange,{X,Y,18.},36.,94.);
                W.Post(Amber,{X,Y,76.},31.,27.);
                for(double D:{-1.,1.})
                    W.Rod(Orange,{X+48.*D,Y,-23.},{X+13.*D,Y,64.},7.);
            }
        }

        static void Skyline(Workshop& W)
        {
            W.Base=Channel;
            // Blue apartment blocks behind copper gantries on one side,
            // cooling towers and flood defences on the other.
            for(int I=0;I<16;++I){
                const double X=62817.+1051.*I;
                for(double D:{-1.,1.}){
                    const double Y=D>0.?1784.:-1938.;
                    const double Z=641.+std::fmod(371.*I+722.+411.*D,1714.);
                    const Tone Rib=D>0.?Tile:Rust;
                    W.Box(Indigo,{X,Y+D*391.,Z*.5-77.},{988.,783.,Z+154.});
                    W.Box(Sea,{X+182.,Y+D*1277.,Z},{1074.,956.,2.27*Z});
                    W.Box(Lead,{X-147.,Y+D*823.,Z*1.41},{471.,293.,Z*1.43});
                    W.Box(Rib,{X+11.,Y-D*57.,Z*.5},{193.,114.,Z});
                    W.Box(I%3?Amber:Ice,{X+8.,Y-D*116.,Z*.5},{34.,17.,Z*.87});
                    W.Box(Stone,{X,Y-D*121.,127.},{1039.,283.,193.});
                    W.Box(Lead,{X,Y-D*266.,196.},{1024.,44.,71.});
                    for(double S:{-1.,1.}){
                        W.Post(Carbon,{X+S*342.,Y-D*159.,-73.},97.,396.);
                        W.Post(Copper,{X+S*342.,Y-D*159.,6.},117.,49.);
                        for(int J=0;J<4;++J){
                            const double H=316.+163.*J;
                            W.Box(Rib,{X+S*281.,Y-D*14.,H},{328.,55.,138.});
                            W.Box(J%2&&I%2?Mist:Lead,{X+S*281.,Y-D*48.,H},{301.,47.,74.});
                            W.Box(I%3==J?Amber:Zinc,{X+S*289.,Y-D*73.,H},{261.,7.,16.});
                        }
                    }
                    W.Post(Lead,{X-211.,Y+D*257.,Z+121.},D>0.?17.:191.,481.);
                    W.Post(Rib,{X-211.,Y+D*257.,Z+319.},D>0.?91.:207.,21.);
                    W.Add(Beacons,Vermilion,{X-211.,Y+D*257.,Z+373.},{33.,33.,34.},
                          FRotator::ZeroRotator,Cylinder);
                }
            }
        }

        static void Rooms(Workshop& W,bool East)
        {
            const Group G=East?Exchange:Shed;
            const double X=East?77400.:64100.;
            const double Door=East?77400.:63400.;
            const double Width=2600.;
            const Tone Trim=East?Navy:Rust;
            W.Base=G;
            W.Box(Indigo,{X,-654.,-72.},{Width,1018.,127.});
            W.Box(East?Tile:Oak,{X,-653.,-4.},{Width,1016.,8.});
            W.Box(Carbon,{X,-654.,431.},{Width,1018.,34.});
            W.Box(Trim,{X,-1157.,217.},{Width,8.,435.});
            W.Box(Sea,{X,-158.,342.},{Width,21.,188.});
            W.Box(Brass,{X,-145.,337.},{Width,9.,11.});
            W.Box(Copper,{X,-142.,432.},{Width,11.,13.});
            W.Box(Stone,{X,-619.,507.},{Width-36.,901.,151.});
            for(double S:{-1.,1.}){
                const double Edge=X+S*.5*Width;
                const double Span=std::abs(Edge-Door)-100.;
                const double U=Door+S*(100.+.5*Span);
                W.Box(Indigo,{Edge-6.*S,-652.,208.},{12.,1014.,419.});
                W.Box(Trim,{Edge-10.*S,-646.,49.},{5.,971.,78.});
                W.Box(Trim,{U,-160.,49.},{Span,29.,98.});
                W.Box(Brass,{U,-165.,93.},{Span,36.,7.});
                W.Box(Lead,{U,-163.,172.},{Span,7.,5.});
                W.Box(Cream,{U,-164.,245.},{Span,37.,9.});
                W.Pane(G,{U,-158.,172.},{Span-8.,1.,148.});
                W.Box(Copper,{Door+S*113.,-163.,128.},{26.,33.,256.});
                W.Box(Brass,{Door+S*105.,-170.,121.},{9.,31.,241.});
                for(int J=0;J<6;++J){
                    const double V=U+Span*(J-2.5)/6.;
                    W.Box(Lead,{V,-156.,171.},{11.,17.,152.});
                    W.Box(Brass,{V,-149.,178.},{5.,7.,141.});
                    W.Box(East?Blue:Copper,{V,-169.,385.},{91.,39.,67.});
                    W.Box(Gold,{V,-145.,374.},{84.,12.,7.});
                    for(int I=0;I<4;++I)
                        W.Add(Rain,Mist,{V-36.+I*24.,-156.86,137.+std::fmod(I*47.+J*67.19,73.)},
                              {1.23,1.3,11.31+I},FRotator(-8.,0.,0.),Ball);
                }
                W.Box(Brass,{Door+S*81.,-619.,.52},{5.,925.,.27});
                W.Box(Brass,{X,-621.+S*71.,.61},{Width-51.,4.,.32});
                for(int J=0;J<5;++J){
                    const double Z=638.+192.*J;
                    W.Box(Tile,{Edge-S*174.,-519.,Z},{328.,588.,209.});
                    W.Box(Indigo,{Edge-S*171.,-214.,Z},{287.,26.,138.});
                    W.Box(J%2?Lead:Stone,{Edge-S*162.,-199.,Z},{236.,11.,117.});
                    W.Box(Copper,{Edge-S*163.,-191.,Z},{13.,7.,144.});
                    W.Box(Lead,{Edge-S*163.,-184.,Z+21.},{241.,9.,13.});
                }
            }
            W.Box(Indigo,{X,-691.,1021.},{Width-641.,722.,981.});
            W.Post(Carbon,{X,-564.,1531.},247.,91.);
            W.Post(Brass,{X,-564.,1573.},176.,37.);
            W.Post(Lead,{X,-564.,1721.},17.,304.);
            W.Add(Beacons,Vermilion,{X,-564.,1878.},{28.,28.,47.},FRotator::ZeroRotator,Cylinder);
            W.Box(Trim,{Door,-137.,331.},{811.,77.,125.});
            W.Box(Brass,{Door,-92.,338.},{797.,19.,111.});
            W.Box(East?Cream:Walnut,{Door,-79.,338.},{779.,11.,97.});
            W.Label(G,{Door,-71.,339.},East?TEXT("TIDAL EXCHANGE"):TEXT("TURNING SHED"),
                    56.f,90.,East?FColor(19,42,69):FColor(245,214,164));
            W.Box(Lead,{Door,-136.,258.},{228.,51.,41.});
            W.Label(G,{Door,-163.,258.},TEXT("EXIT"),19.f);
            for(int K=0;K<13;++K){
                const double V=Door-366.+61.*K;
                W.Box(East?(K%2?Tile:Navy):(K%2?Rose:Copper),{V,-67.,266.},{61.,211.,15.},FRotator(0.,0.,8.));
                W.Box(Brass,{V,36.,249.},{61.,7.,8.});
            }
            W.Box(Pearl,{Door,-58.,248.},{618.,119.,6.});
            W.Lamp({Door,-54.,205.},East?FLinearColor(1.f,.685f,.47f):FLinearColor(.48f,.861f,.774f),
                   1786.f,368.f);
            for(int J=0;J<36;++J)
                W.Box(East?Celadon:Walnut,{X+Width*(J-17.5)/36.,-628.,.098},{1.11,921.,.17});
            W.Box(East?Indigo:Walnut,{Door,-622.,.24},{177.,917.,.26});
            W.Box(East?Indigo:Walnut,{X,-621.,.33},{Width-38.,158.,.24});
            W.Post(Brass,{Door,-621.,.68},129.,.28);
            W.Post(Trim,{Door,-621.,.86},118.,.24);
            for(int K=0;K<8;++K){
                const double A=K*.785398163;
                W.Box(Cream,{Door+34.*std::cos(A),-621.+34.*std::sin(A),1.12},
                      {35.,5.,.27},FRotator(0.,45.*K,0.));
            }
            W.Post(Brass,{Door,-621.,1.23},26.,.41);
            for(int J=-2;J<=2;++J){
                const double V=X+Width*.194*J;
                W.Box(East?Sea:Walnut,{V,-635.,398.},{29.,959.,39.});
                W.Box(Gold,{V,-634.,376.},{14.,946.,6.});
                for(double D:{-395.,-836.}){
                    W.Post(Brass,{V,D,354.},5.,53.);
                    W.Post(East?Sea:Rose,{V,D,323.},87.,17.);
                    W.Post(Pearl,{V,D,309.},71.,13.);
                    W.Post(Brass,{V,D,301.},77.,6.);
                }
                if(J%2==0)
                    W.Lamp({V,-597.,241.},East?FLinearColor(.43f,.769f,1.f):FLinearColor(1.f,.733f,.47f),
                           3147.f,591.f);
            }
            // A branching conductor diagram spans the wall over the
            // crossing keeper. Spare wheels hang above the shed benches.
            W.Box(Lead,{X,-1131.,322.},{Width-37.,27.,143.});
            for(int J=0;J<3;++J){
                W.Box(East?Ice:Amber,{X,-1113.,289.+J*29.},{Width-41.,14.,3.});
                for(int K=-3;K<=3;++K){
                    const double U=X+351.*K;
                    W.Coin(G,Brass,{U+J*42.,-1093.,289.+J*29.},31.,17.);
                    W.Coin(G,J==0?Amber:J==1?Ice:Mint,{U+J*42.,-1084.,289.+J*29.},18.,9.);
                }
            }
            for(int I=0;I<13;++I){
                const double U=X+(I-6)*Width*.076;
                const bool Skip=East?(std::abs(U-76600.)<304.||std::abs(U-78200.)<304.):
                                     (std::abs(U-63800.)<304.||std::abs(U-65000.)<304.);
                W.Box(Copper,{U,-1125.,378.},{17.,43.,41.});
                if(Skip||(East&&std::abs(U-77100.)<276.))continue;
                W.Box(East?Indigo:Walnut,{U,-1121.,129.},{175.,68.,251.});
                W.Box(Lead,{U,-1085.,59.},{166.,27.,84.});
                if(East){
                    for(int J=0;J<6;++J){
                        W.Box(Tile,{U,-1072.,122.+J*21.},{153.,44.,17.});
                        for(int K=-1;K<=1;++K){
                            W.Box(Carbon,{U+K*42.,-1049.,122.+J*21.},{33.,6.,9.});
                            W.Coin(G,(K+J+I)%3?Brass:Mint,{U+K*42.,-1044.,122.+J*21.},5.,5.);
                        }
                    }
                }else{
                    W.Coin(G,Carbon,{U,-1083.,163.},158.,47.);
                    W.Coin(G,Lead,{U,-1059.,163.},114.,17.);
                    W.Coin(G,Sea,{U,-1048.,163.},81.,13.);
                    W.Coin(G,Brass,{U,-1042.,163.},41.,13.);
                    for(int J=0;J<6;++J){
                        const double A=J*1.047197551;
                        W.Coin(G,Carbon,{U+48.*std::cos(A),-1049.,163.+48.*std::sin(A)},9.,7.);
                    }
                }
            }
            if(East){
                for(double S:{-1.,1.}){
                    W.Post(Lead,{X+S*626.,-494.,1243.},77.,1277.);
                    for(int K=0;K<9;++K)
                        W.Box(Stone,{X+S*626.,-494.,1374.+K*61.},{534.-K*53.,24.,24.});
                    W.Add(Beacons,Vermilion,{X+S*626.,-494.,1893.},{61.,61.,31.},
                          FRotator::ZeroRotator,Cylinder);
                }
            }else{
                for(int K=-3;K<=3;++K){
                    const double U=X+K*337.;
                    W.Rod(Copper,{U,-402.,482.},{U,-133.,833.},49.);
                    W.Box(Rust,{U,-134.,843.},{42.,42.,69.});
                    W.Box(Brass,{U,-132.,824.},{43.,51.,9.});
                }
                W.Box(Lead,{X,-133.,863.},{2084.,44.,26.});
                W.Box(Pearl,{X,-148.,814.},{2041.,17.,28.});
            }
        }

        static void Counter(Workshop& W,bool East,bool Right)
        {
            W.Base=East?Exchange:Shed;
            W.Offset={East?(Right?78200.:76600.):(Right?65000.:63800.),-1079.,0.};
            W.Box(Indigo,{0.,23.,47.},{412.,35.,91.});
            W.Box(Copper,{0.,23.,91.},{419.,38.,7.});
            W.Box(East?Oak:Tile,{0.,23.,97.},{422.,41.,6.});
            W.Box(Brass,{0.,38.,48.},{377.,6.,63.});
            W.Box(East?Sea:Rust,{0.,41.,48.},{369.,4.,56.});
            const TCHAR* Heading=East?(Right?TEXT("SIGNAL BOX"):TEXT("CROSSING KEEPER")):
                Right?TEXT("STENCIL PRESS"):TEXT("GLASS BENCH");
            W.Label(W.Base,{0.,43.68,48.},Heading,23.7f,90.);
            W.Box(Lead,{0.,8.,261.},{421.,61.,17.});
            W.Box(Pearl,{0.,17.,250.},{371.,31.,6.});
            for(double S:{-1.,1.}){
                W.Box(Lead,{S*189.,0.,143.},{21.,24.,234.});
                W.Box(Copper,{S*189.,12.,158.},{9.,4.,167.});
            }
            W.Lamp({38.,106.,185.},East?FLinearColor(1.f,.739f,.536f):
                   FLinearColor(.639f,.918f,1.f),342.f,224.f);
            W.Offset=FVector::ZeroVector;
        }

        static void Piano(Workshop& W)
        {
            // The stained bottom rail has been lifted off the floor. Two
            // stacks of bricks and a strip of felt keep it in service.
            W.Base=Exchange;
            W.Offset={77100.,-1091.,0.};
            for(double S:{-1.,1.}){
                for(int J=0;J<4;++J)
                    for(int K=-1;K<=1;++K){
                        const double X=S*89.+K*23.+(J%2?2.51:-2.51);
                        W.Box((J+K)%3?Rust:Rose,{X,1.,4.9+10.*J},{22.11,61.,9.49});
                        W.Box(Tan,{X,2.,9.82+10.*J},{23.,57.,.79});
                    }
                W.Box(Walnut,{S*109.,11.,90.},{14.,63.,99.});
                W.Box(Cedar,{S*109.,39.,94.},{13.,11.,93.});
                W.Box(Brass,{S*109.,44.,53.},{9.,4.,9.});
                W.Box(Brass,{S*109.,44.,125.},{9.,4.,9.});
            }
            W.Box(Chestnut,{0.,-14.,121.},{239.,73.,163.});
            W.Box(Cedar,{0.,23.,89.},{198.,7.,81.});
            W.Box(Walnut,{0.,29.,93.},{179.,9.,62.});
            W.Box(Lead,{0.,34.,74.},{187.,3.,3.});
            W.Box(Oak,{0.,32.,145.},{235.,42.,17.});
            W.Box(Brass,{0.,52.,145.},{219.,4.,6.});
            W.Box(Walnut,{0.,16.,172.},{231.,11.,56.});
            W.Box(Brass,{0.,22.,179.},{174.,3.,31.});
            W.Box(Chestnut,{0.,24.,179.},{169.,3.,26.});
            W.Label(Exchange,{0.,26.,179.},TEXT("TIDE   &   SON"),13.8f,90.);
            W.Box(Oak,{0.,-11.,204.},{247.,83.,9.});
            W.Box(Copper,{0.,29.,203.},{242.,4.,6.});
            W.Box(Ebony,{0.,37.,150.},{207.,34.,9.});
            for(int J=0;J<52;++J){
                const double X=-99.45+3.9*J;
                W.Box(J%9?Cream:Stone,{X,37.,155.6},{3.61,34.,3.5});
                const int Note=(J+5)%7;
                if(J<51&&Note!=2&&Note!=6)
                    W.Box(Ebony,{X+1.95,29.5,158.7},{2.34,19.,4.5});
            }
            for(int J=-1;J<=1;++J){
                W.Rod(Brass,{11.*J,34.,53.},{13.*J,49.,48.},5.);
                W.Orb(Brass,{13.*J,47.,48.},{7.,14.,4.});
            }
            W.Box(Pine,{57.,37.,162.},{87.,38.,5.});
            W.Box(Pine,{57.,52.,151.},{87.,6.,22.});
            W.Box(Jade,{57.,55.,144.},{86.,3.,4.});
            for(int J=0;J<21;++J){
                const double H=6.+std::sin(J*4.318)*3.;
                W.Box(J%6?Jade:Tan,{17.+J*4.,54.,141.-H*.47},{1.8,3.,H});
            }
            W.Post(Lead,{-77.,-5.,218.},17.,23.);
            W.Post(Brass,{-77.,-5.,229.},21.,6.);
            W.Post(Cream,{-77.,-5.,237.},14.,11.);
            W.Lamp({-54.,86.,222.},{.988f,.681f,.418f},512.f,268.f);
            W.Offset=FVector::ZeroVector;
        }

        static void Kiosk(Workshop& W)
        {
            W.Base=Pier;
            W.Offset={62500.,-179.,0.};
            W.Box(Sea,{11.,-118.,92.},{363.,203.,372.});
            W.Box(Indigo,{11.,-73.,297.},{401.,263.,28.});
            W.Box(Copper,{11.,58.,291.},{403.,13.,14.});
            W.Box(Amber,{11.,37.,277.},{372.,21.,7.});
            W.Box(Pine,{0.,-7.,203.},{283.,25.,56.});
            W.Box(Brass,{0.,6.,203.},{272.,6.,51.});
            W.Box(Sea,{0.,9.,203.},{263.,3.,42.});
            W.Label(Pier,{0.,13.,204.},TEXT("ROUTE FOUR"),22.37f,90.);
            W.Box(Copper,{0.,-3.,103.},{199.,41.,139.});
            W.Box(Indigo,{0.,13.,106.},{187.,17.,127.});
            W.Box(Lead,{0.,16.,66.},{169.,13.,41.});
            W.Label(Pier,{0.,24.,66.},TEXT("PUNCH HERE"),14.26f,90.);
            W.Box(Brass,{18.,21.,142.},{111.,11.,31.});
            W.Box(Ebony,{18.,27.,142.},{101.,5.,14.});
            W.Box(Amber,{18.,29.,135.},{91.,3.,3.});
            W.Box(Lead,{18.,14.,84.},{109.,31.,7.});
            W.Add(Ticket,Cream,{18.,30.,119.},{69.,1.,42.});
            W.Add(Ticket,Rust,{18.,30.79,124.},{64.,.61,3.});
            W.Label(Ticket,{18.,31.,113.},TEXT("04"),12.61f,90.,FColor(44,66,81));
            for(int J=0;J<11;++J){
                const double X=-11.+5.82*J;
                W.Coin(Ticket,Ebony,{X,30.93,137.},2.17,.83);
                W.Add(Ticket,Indigo,{X,30.83,102.},{J%3?1.9:4.,.69,5.});
            }
            W.Coin(Pier,Copper,{-62.,19.,136.},49.,13.);
            W.Coin(Pier,Lead,{-62.,26.,136.},41.,7.);
            W.Coin(Pier,Ink,{-62.,30.,136.},31.,2.);
            W.Box(Gold,{-62.,31.,136.},{4.,2.,21.},FRotator(-27.,0.,0.));
            for(double S:{-1.,1.}){
                W.Post(Copper,{S*154.,-11.,123.},11.,311.);
                W.Post(Brass,{S*154.,-11.,207.},16.,81.);
                W.Post(Lead,{S*154.,-11.,172.},19.,12.);
                W.Box(Stone,{S*117.,-12.,117.},{13.,31.,103.});
                W.Box(Mist,{S*117.,5.,117.},{9.,4.,84.});
            }
            W.Lamp({17.,98.,197.},{1.f,.677f,.338f},317.f,198.f);
            W.Offset=FVector::ZeroVector;
        }

        static void Shelter(Workshop& W)
        {
            W.Base=Pier;
            W.Offset={75500.,-208.,0.};
            W.Box(Indigo,{0.,-37.,-9.},{419.,193.,21.});
            W.Box(Sea,{0.,-107.,131.},{413.,19.,286.});
            W.Box(Tile,{0.,-96.,128.},{379.,11.,234.});
            W.Box(Lead,{0.,-13.,263.},{422.,283.,24.});
            W.Box(Brass,{0.,124.,264.},{421.,11.,15.});
            W.Box(Mint,{0.,102.,251.},{328.,18.,6.});
            for(double S:{-1.,1.}){
                W.Post(Pine,{S*189.,19.,118.},19.,271.);
                W.Post(Brass,{S*189.,19.,131.},23.,51.);
                W.Box(Lead,{S*127.,-72.,84.},{117.,36.,181.});
                W.Box(Pine,{S*127.,-52.,88.},{111.,8.,161.});
                for(int J=0;J<5;++J){
                    W.Box(Oak,{S*127.,-21.,23.+J*31.},{119.,62.,6.});
                    W.Box(Stone,{S*131.,-9.,37.+J*31.},{64.,33.,19.});
                    W.Box(Cream,{S*131.,9.,37.+J*31.},{39.,4.,9.});
                }
                W.Pane(Pier,{S*195.,-41.,151.},{1.7,136.,183.});
                W.Rod(Walnut,{S*122.,9.,76.},{S*52.,-5.,7.},8.);
            }
            W.Rod(Oak,{-157.,9.,79.},{157.,9.,79.},13.);
            W.Box(Pine,{0.,-51.,207.},{343.,27.,53.});
            W.Label(Pier,{0.,-36.,211.},TEXT("BIRD SHELTER"),22.f,90.);
            W.Lamp({-51.,133.,181.},{.832f,.991f,.873f},421.f,213.f);
            W.Offset=FVector::ZeroVector;

            // A green heron curls its neck down between its shoulders.
            // The toes stay planted while the head checks the channel.
            W.Parts[Perch]->SetRelativeLocation({75500.,-199.,82.});
            W.Parts[HeronHead]->SetRelativeLocation({75521.,-191.,146.});
            W.Base=Perch;
            for(double S:{-1.,1.}){
                W.Rod(Brass,{S*6.,0.,1.},{S*6.-6.,0.,16.},2.41);
                W.Rod(Ochre,{S*6.-6.,0.,16.},{S*6.-1.,1.,29.},3.26);
                for(int J=-1;J<=1;++J)
                    W.Rod(Gold,{S*6.,0.,1.},{S*6.+4.*J,S*5.+2.,-.51},1.57);
            }
            W.Limb(Navy,{-21.,-6.,27.},{13.,6.,46.},31.,36.,14.);
            W.Limb(Chestnut,{13.,5.,29.},{21.,8.,59.},21.,23.,13.);
            W.Limb(Cream,{19.,13.,32.},{25.,12.,54.},6.,7.,5.);
            for(int J=0;J<9;++J){
                const double X=-39.+4.*J;
                W.Limb(J%2?Jade:Pine,{X,6.+J*.44,25.+2.*J},
                       {X+19.,8.+J*.72,33.+2.61*J},8.,8.,7.);
            }
            W.Base=HeronHead;
            W.Orb(Chestnut,{0.,0.,-3.},{21.,19.,18.});
            W.Orb(Pine,{0.,0.,3.},{26.,19.,14.});
            W.Limb(Pine,{-18.,-2.,1.},{3.,1.,7.},11.,7.,8.);
            W.Limb(Lead,{8.,1.,1.},{39.,1.,-.46},5.,5.,8.);
            W.Limb(Brass,{5.,1.,-3.},{37.,1.,-.82},3.,3.,4.);
            for(double S:{-1.,1.}){
                W.Orb(Gold,{6.,7.*S,1.4},{6.,4.,6.});
                W.Orb(Ebony,{6.,9.*S,1.4},{3.,1.,3.});
                W.Orb(White,{7.,9.5*S,2.2},{.91,.71,.81});
            }
            W.Base=Pier;
        }

        static void Bench(Workshop& W,bool East)
        {
            W.Base=East?Exchange:Shed;
            W.Offset={East?76600.:63800.,-1079.,0.};
            W.Box(Sea,{-37.,21.,103.},{166.,39.,6.});
            W.Box(Walnut,{-37.,1.,126.},{151.,11.,43.});
            if(East){
                // Switch ledger, graphite pencil and a salt-stiffened cap
                // tally next to the crossing keeper's old brass instrument.
                W.Box(Cream,{-29.,12.,129.},{113.,7.,57.});
                W.Box(Burgundy,{-29.,17.,129.},{4.,5.,58.});
                for(int J=0;J<6;++J){
                    W.Box(Lead,{-56.,16.,111.+7.*J},{41.,1.,1.});
                    W.Box(Lead,{-3.,16.,111.+7.*J},{41.,1.,1.});
                    W.Box(J%2?Cedar:Jade,{-8.+J,17.,114.+7.*J},{21.-J,1.,1.58},
                          FRotator(11.,0.,0.));
                }
                W.Post(Pine,{-148.,16.,117.},22.,33.);
                W.Post(Copper,{-148.,16.,135.},28.,4.);
                W.Rod(Oak,{-146.,16.,123.},{-157.,21.,161.},2.83);
                W.Rod(Brass,{-157.,21.,161.},{-158.,21.,164.},3.1);
                W.Coin(W.Base,Brass,{-113.,1.,129.},51.,31.);
                W.Coin(W.Base,Ink,{-113.,18.,129.},44.,6.);
                W.Coin(W.Base,Stone,{-113.,22.,129.},36.,3.);
                W.Rod(Pine,{-113.,25.,129.},{-123.,25.,137.},1.92);
                W.Coin(W.Base,Cream,{-113.,25.,129.},5.,3.);
            }else{
                W.Box(Indigo,{-24.,10.,133.},{108.,11.,51.});
                W.Box(Brass,{-24.,17.,133.},{101.,7.,46.});
                W.Box(Pine,{-24.,21.,133.},{96.,4.,41.});
                W.Label(Shed,{-24.,24.,133.},TEXT("04"),26.61f,90.);
                W.Pane(Shed,{-24.,26.,132.},{108.,1.,47.});
                W.Rod(Ice,{-62.,27.,114.},{-38.,27.,150.},1.31);
                W.Rod(Stone,{-55.,27.,114.},{-31.,27.,150.},1.21);
                W.Post(Lead,{-151.,23.,113.},21.,26.);
                W.Post(Brass,{-151.,23.,127.},23.,6.);
                for(int J=0;J<5;++J)
                    W.Rod(J%2?Copper:Oak,{-151.+J,23.,116.},{-162.+5.*J,21.,142.+J},3.);
            }
            W.Box(Cream,{61.,24.,101.12},{57.,32.,1.91});
            W.Box(Brass,{52.,18.,102.86},{38.,3.,1.27});
            W.Rod(Lead,{29.,39.,102.24},{56.,26.,102.24},2.13);
            W.Lamp({73.,103.,164.},{.977f,.662f,.521f},213.f,181.f);
            W.Offset=FVector::ZeroVector;
        }

        static void Stencil(Workshop& W)
        {
            W.Base=Shed;
            W.Offset={65000.,-1079.,0.};
            W.Box(Walnut,{0.,-6.,157.},{292.,47.,118.});
            W.Box(Lead,{0.,13.,157.},{271.,19.,109.});
            W.Box(Indigo,{0.,22.,155.},{253.,9.,93.});
            W.Box(Brass,{0.,26.,193.},{192.,7.,23.});
            W.Box(Ebony,{0.,31.,193.},{187.,6.,19.});
            W.Label(Shed,{0.,35.,193.},TEXT("TURNING SHED    /    04"),10.9f,90.);
            W.Box(Copper,{0.,26.,155.},{177.,7.,45.});
            W.Box(Walnut,{0.,31.,155.},{172.,6.,42.});
            W.Box(Lead,{0.,26.,106.},{295.,19.,12.});
            W.Box(Cream,{0.,21.,113.},{166.,36.,3.});
            for(int J=0;J<3;++J){
                const double X=(J-1)*54.;
                W.Box(Stone,{X,33.,154.},{49.,4.,38.});
                W.Box(Cream,{X,35.,154.},{45.,3.,34.});
                W.Label(Shed,{X,37.,154.},TEXT("04"),22.6f,90.,FColor(31,45,59));
                W.Box(Carbon,{X,37.6,153.},{41.,.66,1.63});
                W.Box(Sea,{X,27.,123.},{51.,11.,19.});
                W.Label(Shed,{X,33.4,123.},J==0?TEXT("ORIGIN"):J==1?TEXT("COPIES"):TEXT("RETURN"),
                        8.47f,90.);
                W.Coin(Shed,Brass,{X,33.,179.},11.,7.);
                W.Coin(Shed,Lead,{X,37.,179.},8.54,2.);
                W.Coin(Group(Print0+J),J==0?Amber:J==1?Ice:Mint,{X,39.,179.},7.31,3.);
            }
            // The cutter travels on two rails. Its brass window falls
            // around the selected stencil and clears the engraved labels.
            for(double S:{-1.,1.}){
                W.Add(Cutter,Gold,{S*23.,39.,154.},{4.,4.,39.});
                W.Add(Cutter,Gold,{0.,39.,154.+S*17.},{49.,4.,4.});
                W.Post(Lead,{S*137.,11.,157.},21.,111.);
                W.Post(Copper,{S*137.,11.,133.},27.,11.);
                W.Post(Brass,{S*137.,11.,192.},27.,7.);
                W.Coin(Shed,Carbon,{S*108.,29.,157.},39.,11.);
                W.Coin(Shed,Copper,{S*108.,36.,157.},31.,5.);
                W.Coin(Shed,Ebony,{S*108.,39.,157.},19.,3.);
            }
            W.Rod(Gold,{-108.,42.,157.},{-116.,42.,167.},3.);
            W.Box(Pine,{0.,-9.,216.},{317.,32.,13.});
            W.Offset=FVector::ZeroVector;
            W.Parts[PressArm]->SetRelativeLocation({65108.,-1038.,157.});
            W.Add(PressArm,Gold,{0.,0.,16.},{5.,3.,32.});
            W.Coin(PressArm,Oak,{0.,.41,31.},12.,4.21);
        }

        static void SignalBox(Workshop& W)
        {
            W.Base=Exchange;
            W.Offset={78200.,-1079.,0.};
            W.Box(Indigo,{0.,-3.,158.},{304.,51.,117.});
            W.Box(Copper,{0.,21.,156.},{297.,17.,104.});
            W.Box(Tile,{0.,27.,157.},{284.,11.,99.});
            W.Box(Sea,{0.,31.,185.},{227.,8.,32.});
            for(int I=0;I<3;++I){
                const double X=(I-1)*54.;
                W.Coin(Exchange,Brass,{X,32.,148.},39.,8.);
                W.Coin(Exchange,Ebony,{X,36.,148.},34.,6.);
                W.Coin(Exchange,Lead,{X,39.,148.},24.,4.);
                W.Coin(Group(Line0+I),I==0?Amber:I==1?Ice:Mint,{X,41.,148.},24.,3.);
                W.Box(Navy,{X,33.,116.},{49.,7.,18.});
                W.Label(Exchange,{X,37.11,116.},I==0?TEXT("ONE"):I==1?TEXT("TWO"):TEXT("THREE"),
                        8.91f,90.);
            }
            W.Add(Breaker,Gold,{0.,41.,128.},{38.,3.,3.11});
            for(double S:{-1.,1.}){
                W.Post(Copper,{S*154.,13.,169.},15.,133.);
                W.Post(Brass,{S*154.,13.,139.},21.,19.);
                W.Post(Carbon,{S*154.,13.,218.},23.,15.);
                W.Rod(Lead,{S*154.,13.,221.},{S*189.,13.,221.},11.);
                W.Coin(Exchange,Indigo,{S*108.,33.,141.},43.,12.);
                W.Coin(Exchange,Cream,{S*108.,39.,141.},31.,6.);
                W.Coin(Exchange,Lead,{S*108.,42.,141.},9.,3.);
                for(int J=-3;J<=3;++J){
                    const double A=J*.39;
                    W.Rod(Lead,{S*108.+9.*std::sin(A),42.,141.+9.*std::cos(A)},
                          {S*108.+14.*std::sin(A),42.,141.+14.*std::cos(A)},1.27);
                }
            }
            W.Rod(Vermilion,{-108.,43.,141.},{-115.,43.,151.},2.2);
            // Corresponding enamel destinations in the exchange and at
            // both stops on the causeway. The bus always stays available.
            for(int I=0;I<5;++I){
                const Group State=Group(Awaiting+I);
                const TCHAR* Board=I==0?TEXT("AWAITING SIGNAL"):I==1?TEXT("ALL DAY"):
                    I==2?TEXT("NIGHT CREW"):I==3?TEXT("REPAIRS"):TEXT("TWIN SERVICE");
                const Tone Shutter=I==0?Indigo:I==1?Jade:I==2?Navy:I==3?Claret:Pine;
                const Tone Bright=I==0?Stone:I==1?Amber:I==2?Ice:I==3?Vermilion:Mint;
                W.Add(State,Shutter,{0.,35.,185.},{216.,4.,28.});
                W.Label(State,{0.,38.,185.},Board,15.12f,90.);
                W.Add(State,Bright,{0.,36.,204.},{191.,5.,4.});
                W.Offset=FVector::ZeroVector;
                for(double X:{66000.,75000.}){
                    W.Add(State,Shutter,{X,-157.,227.},{306.,22.,39.});
                    W.Label(State,{X,-145.,227.},Board,18.36f,90.);
                    W.Add(State,Bright,{X,-148.,248.},{283.,5.,6.});
                }
                W.Offset={78200.,-1079.,0.};
            }
            W.Offset=FVector::ZeroVector;
            W.Parts[Semaphore]->SetRelativeLocation({78308.,-1036.,141.});
            W.Add(Semaphore,Rust,{0.,0.,6.},{1.84,1.4,13.});
        }

        static void Portrait(Workshop& W,int Role)
        {
            const bool Clerk=Role==2,Tuner=Role==1;
            const Tone Skin=Clerk?Honey:Tuner?Umber:Porcelain;
            const Tone Shade=Clerk?Buff:Tuner?Mahogany:Ochre;
            const Tone Hair=Clerk?Silver:Tuner?Ebony:Ginger;
            const Group Lids=Clerk?GraceLid:Tuner?LeonLid:ArthurLid;
            const double Width=Clerk?15.85:Tuner?16.68:17.21;
            W.Orb(Skin,{0.,1.42,13.28},{Width,19.17,21.47},FRotator(0.,0.,-6.));
            W.Orb(Skin,{0.,5.12,7.22},{Width-(Clerk?2.12:1.03),10.94,11.91},FRotator(0.,0.,-14.));
            W.Orb(Skin,{0.,8.3,3.57},{Clerk?5.73:Tuner?6.47:7.63,4.63,4.11});
            W.Orb(Skin,{0.,8.66,6.23},{8.4,4.55,5.81});
            // Nasal bridge, the rounded tip and columella.
            W.Limb(Skin,{0.,10.4,13.36},{0.,12.08,9.25},2.37,2.13,1.13);
            W.Orb(Skin,{0.,12.15,9.02},{Clerk?2.75:Tuner?3.87:3.32,2.96,2.58});
            W.Orb(Shade,{0.,11.79,8.31},{1.05,1.79,1.28});
            for(double S:{-1.,1.}){
                W.Orb(Skin,{3.51*S,8.16,9.61},{6.35,4.98,6.66},FRotator(S*17.,0.,0.));
                W.Orb(Skin,{1.58*S,11.32,8.72},{Clerk?1.74:Tuner?2.81:2.42,2.27,1.74});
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
                W.Limb(Clerk?Silver:Tuner?Ebony:Ginger,{1.24*S,10.69,14.05},{4.18*S,10.31,14.47+S*.37},.76,.74,.66);
                W.Limb(Clerk?Silver:Tuner?Ebony:Ginger,{4.18*S,10.31,14.58},{5.93*S,9.08,13.9},.61,.47,.56);
                W.Add(Lids,Skin,{E,11.21,12.53},{3.95,.98,1.88},FRotator(4.*S,0.,0.),Ball);
                W.Add(Lids,Shade,{E,11.68,12.37},{3.1,.27,.29},FRotator(4.*S,0.,0.),Ball);
                // Lip corners, cupid's bow and the small hollows of the cheeks.
                const double Corner=Clerk?5.92-.22*S:Tuner?5.85+.22*S:5.71-.11*S;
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
                W.Orb(Silver,{0.,-4.7,14.29},{18.87,14.21,19.42});
                W.Post(Claret,{0.,.31,20.18},19.43,6.13);
                W.Orb(Burgundy,{0.,1.01,23.96},{22.36,22.17,6.37});
                W.Post(Gold,{0.,.4,18.73},20.21,1.16);
                W.Orb(Carbon,{0.,9.55,17.9},{18.,12.72,1.61});
                W.Coin(W.Base,Brass,{0.,10.63,21.1},4.52,1.15);
                W.Coin(W.Base,Pine,{0.,11.24,21.1},2.77,.61);
                for(int J=0;J<7;++J){
                    W.Orb(J%2?Stone:Silver,{J%2?-1.19:1.39,-11.16,11.26-3.31*J},
                          {7.41-.55*J,6.52,7.28},FRotator(J%2?24.:-24.,0.,0.));
                }
                W.Post(Brass,{0.,-11.11,-8.11},5.65,1.63);
                for(double S:{-1.,1.}){
                    W.Limb(Silver,{S*7.39,5.13,17.51},{S*7.23,3.64,11.93},3.14,2.69,3.13);
                    W.Limb(Shade,{S*1.37,11.,10.77},{S*5.38,9.27,10.3},.22,.24,.34);
                    W.Limb(Buff,{S*4.,10.24,11.14},{S*6.17,8.76,12.09},.36,.41,.29);
                    W.Limb(Buff,{S*2.77,10.07,6.31},{S*4.61,8.16,4.41},.31,.28,.37);
                }
            }else if(Tuner){
                W.Orb(Ebony,{0.,-1.88,19.26},{17.84,18.18,10.13});
                for(int J=0;J<17;++J){
                    const double A=.369599136*J;
                    W.Orb(J%4?Ebony:Lead,{std::cos(A)*7.41,7.83*std::sin(A),19.+std::sin(A*6.)},
                          {3.97,4.94,3.79});
                }
                for(double S:{-1.,1.}){
                    W.Limb(Lead,{7.97*S,3.56,16.41},{7.58*S,4.61,10.93},2.47,1.88,2.6);
                    W.Limb(Ebony,{.21*S,11.46,7.41},{S*3.41,10.38,6.72},1.23,.91,.88);
                    W.Limb(Shade,{S*2.46,10.72,10.41},{S*5.49,9.59,10.13},.33,.24,.31);
                    for(int J=0;J<4;++J)
                        W.Orb(J==3?Stone:Ebony,{S*(.44+J),10.68-J*.36,3.37},
                              {1.62,1.21,2.43});
                }
                // Behind-the-ear amplifier, a short curved tube above
                // the pinna and a pinhead-sized battery indicator.
                W.Orb(Carbon,{8.87,1.32,12.39},{2.26,3.73,6.46});
                W.Orb(Brass,{9.31,1.82,12.28},{1.93,3.68,5.21});
                W.Rod(Gold,{8.91,1.16,14.01},{9.11,3.47,15.03},.71);
                W.Rod(Cream,{9.11,3.47,15.03},{9.66,4.71,11.18},.44);
                W.Orb(Lead,{9.45,4.22,10.83},{1.55,1.43,2.28});
                W.Orb(Aqua,{9.69,3.34,12.43},{.62,.42,.63});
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

        static void Garments(Workshop& W,int Role)
        {
            const bool Clerk=Role==2,Tuner=Role==1;
            // Weight on one heel, the other foot advanced. Both soles rest
            // on their own deck and the hips sit slightly behind the toes.
            const Tone Cloth=Clerk?Wax:Tuner?Navy:Pine;
            const Tone Edge=Clerk?Cream:Tuner?Stone:Lead;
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
                if(!Clerk&&!Tuner){
                    W.Orb(Stone,{21.2*S,3.41,128.72},{15.77,16.37,5.5},FRotator(S*10.,0.,0.));

                }
            }
            W.Orb(Cloth,{0.,-.7,Hip+3.15},{Clerk?42.:45.,30.6,38.47});
            W.Orb(Cloth,{0.,.81,Hip+23.},{37.91,27.48,48.22},FRotator(0.,0.,5.));
            W.Orb(Cloth,{0.,2.27,Chest},{41.2,28.87,35.9},FRotator(0.,0.,4.));
            W.Orb(Cloth,{0.,2.59,Shoulder-.91},{48.,24.28,17.67});
            W.Orb(Clerk?Honey:Tuner?Umber:Porcelain,{0.,3.49,Shoulder+8.18},{12.34,13.11,19.61});
            if(Clerk){
                W.Orb(Navy,{0.,-1.,79.25},{43.,31.4,18.82});
                W.Orb(Indigo,{0.,10.68,127.55},{16.,13.86,32.41});
                for(double S:{-1.,1.}){
                    W.Limb(Ochre,{S*11.13,11.,136.92},{S*1.32,16.17,111.25},5.87,6.52,2.4);
                    W.Limb(Cream,{S*9.31,10.28,138.22},{S*6.11,16.,129.89},5.6,5.47,1.99);
                }
                for(int J=0;J<5;++J)
                    W.Orb(Brass,{1.63,15.23,80.47+J*7.57},{2.32,2.64,2.34});
            }else if(Tuner){
                W.Orb(Indigo,{0.,10.88,112.16},{34.,14.86,51.49});
                W.Box(Cream,{0.,14.83,134.},{17.11,6.81,19.17});
                W.Box(Burgundy,{0.,19.01,130.},{4.63,2.22,21.66});
                W.Orb(Claret,{0.,18.61,141.},{6.18,5.71,6.34});
                for(double S:{-1.,1.}){
                    W.Limb(White,{S*9.61,10.83,145.},{S*3.17,17.91,137.82},5.61,3.73,2.19);
                    W.Limb(Indigo,{S*12.79,10.94,143.},{S*.57,18.73,113.41},7.84,4.,2.71);
                    W.Limb(Lead,{S*13.22,12.61,143.},{S*6.32,18.19,129.41},3.,2.51,1.16);
                }
                W.Box(Cream,{-11.83,14.49,130.87},{9.2,3.49,5.61},FRotator(9.,0.,0.));
                W.Box(Navy,{-11.83,15.83,128.48},{11.51,3.92,3.73});
                for(int J=0;J<4;++J)
                    W.Orb(Brass,{.83,18.21,94.19+6.28*J},{2.11,2.21,2.17});
                return;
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
            W.Label(W.Base,{10.76,Y+1.99,Chest+.61},Clerk?TEXT("FORD"):TEXT("PIKE"),
                    2.02f,90.,FColor(26,42,55));
            W.Box(Lead,{10.76,Y+1.94,Chest-2.13},{5.,.24,.63});
        }

        static void Hands(Workshop& W,int Role)
        {
            const bool Clerk=Role==2,Tuner=Role==1;
            const Tone Fabric=Clerk?Wax:Tuner?Navy:Pine;
            const Tone Skin=Clerk?Honey:Tuner?Umber:Porcelain;
            for(double S:{-1.,1.}){
                const double H=S<0.?-2.:3.;
                W.Limb(Fabric,{23.*S,0.,0.},{S*19.76,16.78,H},11.85,12.32,10.3);
                W.Orb(Clerk?Cream:Tuner?Stone:Lead,{S*20.,16.3,H},{11.7,9.43,11.64});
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
            }else if(Tuner){
                W.Rod(Ebony,{-15.,26.,-6.},{-15.,26.,4.},2.36);
                W.Rod(Silver,{-15.,26.,3.},{-15.,26.,11.},1.11);
                W.Rod(Silver,{-17.4,26.,11.},{-12.6,26.,11.},1.16);
                for(double S:{-1.,1.})
                    W.Rod(Silver,{-15.+2.4*S,26.,11.},{-15.+2.4*S,26.,24.},1.03);
                W.Orb(Brass,{15.21,26.71,4.46},{2.46,2.74,2.12});
            }else{
                W.Limb(Walnut,{-15.,26.,-4.},{-18.,26.61,3.7},3.58,3.47,1.42);
                W.Rod(Zinc,{-18.,26.6,3.4},{-21.,26.69,10.62},.76);
                W.Orb(Brass,{15.21,26.71,4.46},{2.46,2.74,2.12});
            }
        }

        static void Personnel(Workshop& W)
        {
            W.Offset=FVector::ZeroVector;
            for(int I=0;I<3;++I){
                const bool Tuner=I==1,Keeper=I==2;
                const Group Body=Tuner?Leon:Keeper?Grace:Arthur;
                const Group Head=Group(Body+1),Lids=Group(Body+2),Wrist=Group(Body+3);
                const double X=Tuner?-465.:Keeper?76665.:63865.;
                const double Y=Tuner?623.:-1122.;
                const double SignY=Tuner?-1.:1.;
                const FVector Neck(X,Y+3.49*SignY,Keeper?139.5:149.);
                W.Parts[Body]->SetRelativeLocationAndRotation({X,Y,0.},FRotator(0.,Tuner?180.:0.,0.));
                W.Parts[Head]->SetRelativeLocation(Neck);
                W.Parts[Lids]->SetRelativeLocation(Neck);
                W.Parts[Wrist]->SetRelativeLocation({X,Y+4.*SignY,Keeper?108.:111.});
                W.Base=Body;Garments(W,I);
                W.Base=Head;Portrait(W,I);
                W.Base=Wrist;Hands(W,I);
            }
            W.Base=Shed;
        }

        void Perform(double Time,double Dt,bool Cut,int Site,double Speed,uint64& Mask)
        {
            for(int I=0;I<3;++I){
                const bool Tuner=I==1,Keeper=I==2;
                const Group Body=Tuner?Leon:Keeper?Grace:Arthur;
                const Group Head=Group(Body+1),Lids=Group(Body+2),Wrist=Group(Body+3);
                const double Meet=Site==(Tuner?3:Keeper?6:1)?1.:0.;
                Look[I]+=(Meet-Look[I])*(Cut?1.:1.-std::exp(-Dt*4.38));
                const double A=Look[I],Phase=Time*(Keeper?1.4:Tuner?1.11:1.77)+I*2.33;
                const double B=std::sin(Phase),K=std::cos(.69*Phase);
                const double Roll=Tuner?Speed*1.47*std::cos(Time*2.13):0.;
                const double Tilt=(Keeper?21.41:Tuner?19.81:27.41)*(1.-A)+4.*A+1.62*B+A*2.1*K;
                const double Turn=(Tuner?180.:0.)+(Keeper?26.:34.)*(1.-A)+14.*A;
                const FRotator Gaze(1.74*K+Roll+(Tuner?A*6.:0.),Turn+1.53*B,Tilt);
                Nodes[Head]->SetRelativeRotation(Gaze);
                Nodes[Wrist]->SetRelativeRotation(Tuner?
                    FRotator(.72*B,180.+1.63*K,3.77-13.4*A+1.41*K+Roll):
                    FRotator(.83*B,1.56*K,2.18-15.87*A+1.86*B));
                Mask|=Bit(Body)|Bit(Head)|Bit(Wrist);
                if(std::fmod(Time+2.44*I+.84,5.24+.54*I)<.141){
                    Nodes[Lids]->SetRelativeRotation(Gaze);
                    Mask|=Bit(Lids);
                }
            }
        }

    public:
        bool Build(APawn* Owner)
        {
            if(Nodes[Hull])return true;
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
            Chassis=NewFrame(Anchor,FVector::ZeroVector);
            for(int I=0;I<GroupCount;++I)
                Nodes[I]=NewFrame(I<Pier?Chassis:Anchor,FVector::ZeroVector);
            Workshop W{Owner,Nodes,{Cube,Column,Globe}};
            W.ChooseGlass();
            RunningGear(W);Cabs(W);Saloon(W);Passenger(W);Hydrophone(W);
            Landing(W,false);Landing(W,true);Crossing(W);Skyline(W);
            Rooms(W,false);Rooms(W,true);
            Counter(W,false,false);Counter(W,false,true);
            Counter(W,true,false);Counter(W,true,true);
            Kiosk(W);Shelter(W);Bench(W,false);Bench(W,true);
            Stencil(W);SignalBox(W);Piano(W);Personnel(W);
            W.Base=Hull;
            Radial=W.Lamp({400.,527.,129.},{1.f,.586f,.231f},67.f,132.f);
            W.Base=Exchange;
            BeaconLamp=W.Lamp({78200.,-1001.,184.},{1.f,.722f,.414f},112.f,191.f);
            W.Base=Shed;
            StampLamp=W.Lamp({65000.,-999.,151.},{1.f,.622f,.334f},122.f,143.f);
            for(auto* Node:Nodes)Node->SetVisibility(false,true);
            return true;
        }

        void Update(double Time,bool Visible,bool Wet,int Site,int Index,int Decision,
                    double Bus,double Door,double Speed)
        {
            if(!Chassis)return;
            if(!Visible||!std::isfinite(Time)||!std::isfinite(Bus)||!std::isfinite(Door)||
               !std::isfinite(Speed)){
                Show(0);Last=-1.;return;
            }
            const bool Cut=Last<0.||Time<Last||Time-Last>1.;
            const double Dt=FMath::Clamp(Time-Last,0.,.15);
            const double Ease=Cut?1.:1.-std::exp(-Dt*11.71);
            const int KeyIndex=FMath::Clamp(Index,0,2);
            const int End=Decision>=1&&Decision<=4?Decision:0;
            const double X=Centre(Bus),Rate=FMath::Clamp(Speed,0.,1.);
            const bool AtDock=std::abs(X-66000.)<.51||std::abs(X-75000.)<.51;
            const double Gap=50.+104.*(AtDock?FMath::Clamp(Door,0.,1.):0.);
            Chassis->SetRelativeLocation({X,0.,0.});
            Nodes[Port]->SetRelativeLocation({-Gap,0.,0.});
            Nodes[Starboard]->SetRelativeLocation({Gap,0.,0.});
            uint64 Mask=Bit(Hull)|Bit(Port)|Bit(Starboard)|Bit(Reverse)|Bit(RoofFan)|
                Bit(Pier)|Bit(Channel)|Bit(Buoys)|Bit(Wander)|Bit(Shed)|Bit(Exchange)|
                Bit(Ticket)|Bit(Cutter)|Bit(PressArm)|Bit(HydroPointer)|Bit(VU)|
                Bit(Perch)|Bit(HeronHead)|Bit(Breaker)|Bit(Semaphore)|Bit(Group(Awaiting+End));
            if(std::fmod(Time,2.14)<1.07)Mask|=Bit(Beacons);
            if(Wet){
                Mask|=Bit(Rain)|Bit(Droplets);
                Nodes[Rain]->SetRelativeLocation({0.,0.,14.-std::fmod(Time*76.,33.)});
                Nodes[Droplets]->SetRelativeLocation({-4.*std::sin(Time*2.),0.,14.-std::fmod(Time*49.,31.)});
            }

            // Rotate the wheels by distance on the 91 cm rolling radius.
            // Spray and the body-mounted fan can move without moving the
            // boarding surface away from a checkpointed rider.
            if(Cut)Eastbound=X<70500.;
            else if(std::abs(X-PreviousX)>.001)Eastbound=X>PreviousX;
            PreviousX=X;
            Nodes[Reverse]->SetRelativeRotation(FRotator(0.,Eastbound?0.:180.,0.));
            const double Wheel=-std::fmod((X-66000.)*57.295779513/91.,360.);
            for(int J=0;J<6;++J){
                const Group G=Group(Axle0+J);
                Nodes[G]->SetRelativeRotation(FRotator(Wheel,0.,0.));
                Mask|=Bit(G);
            }
            Nodes[RoofFan]->SetRelativeRotation(FRotator(0.,std::fmod(Time*161.,360.),0.));
            if(Rate>.006){
                Mask|=Bit(Churn);
                Nodes[Churn]->SetRelativeLocation({Rate*19.*std::sin(Time*6.8),7.*std::cos(Time*5.34),
                    Rate*(Wet?6.1:3.2)*std::sin(Time*6.19)});
            }
            Nodes[Wander]->SetRelativeLocation({16.*std::cos(Time*1.37),21.*std::sin(Time*1.44),.36*std::sin(Time*3.)});
            Nodes[Buoys]->SetRelativeLocation({0.,6.*std::cos(Time),(Wet?11.:6.)*std::sin(Time*1.84)});
            const double Observe=Site==5?1.:0.;
            Nodes[HeronHead]->SetRelativeRotation(FRotator(-4.-11.*Observe+6.*std::sin(Time*1.38),
                37.*std::sin(Time*.71)+16.*Observe,4.31*std::cos(Time*.88)));
            Feed+=((Site==0?1.:0.)-Feed)*Ease;
            Nodes[Ticket]->SetRelativeLocation({0.,0.,11.*(1.-Feed)});

            // The three machines share an input dial, but maintain
            // separate physical stops when the player walks away.
            for(int I=0;I<3;++I){
                const int Contact=I==0?2:I==1?4:7;
                const int K=Site==Contact?KeyIndex:Prior[I];
                const Group First=I==0?Print0:I==1?Hydro0:Line0;
                Mask|=Bit(Group(First+K));
                Band[I]+=(double(K)-1.-Band[I])*Ease;
                if(Cut||K!=Prior[I]){
                    const double Step=54.*(K-1);
                    if(I==0)StampLamp->SetRelativeLocation({65000.+Step,-999.,151.});
                    if(I==1)Radial->SetRelativeLocation({400.-51.*(K-1),527.,129.});
                    Prior[I]=K;
                }
            }
            Nodes[Cutter]->SetRelativeLocation({54.*Band[0],0.,0.});
            Nodes[PressArm]->SetRelativeRotation(FRotator(65.*Band[0],0.,0.));
            Nodes[HydroPointer]->SetRelativeLocation({-51.*Band[1],0.,0.});
            const double Volume=Prior[1]==0?Rate*42.+3.:Prior[1]==1?(AtDock?33.:6.):19.;
            Nodes[VU]->SetRelativeRotation(FRotator(Volume*std::sin(9.13*Time),0.,0.));
            Nodes[Breaker]->SetRelativeLocation({54.*Band[2],0.,0.});
            Nodes[Semaphore]->SetRelativeRotation(FRotator(-41.*Band[2],0.,0.));
            if(Cut||End!=Outcome){
                const FLinearColor Tint[]={{.83f,.61f,.43f},{1.f,.568f,.181f},{.33f,.662f,1.f},
                                           {1.f,.081f,.037f},{.173f,1.f,.688f}};
                BeaconLamp->SetLightColor(Tint[End]);
                BeaconLamp->SetIntensity(End?323.f:112.f);
                Outcome=End;
            }
            Perform(Time,Dt,Cut,Site,Rate,Mask);
            Last=Time;
            Show(Mask);
        }
    };
}
