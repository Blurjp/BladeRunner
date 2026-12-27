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

// East Quay to Lantern Hill. Local +X is east and +Y is north.
// The boarding line is at Y=145. All dimensions are centimetres.
namespace LastBus87
{
    inline double Unit(double X){return std::isfinite(X)?FMath::Clamp(X,0.,1.):0.;}
    inline FVector Quay(){return FVector(13860.,-183.,0.);}
    inline FVector Centre(double Progress){return FVector(900.+14400.*Unit(Progress),0.,0.);}
    inline void Frame(int Site,double Progress,bool Clean,FVector& Eye,FVector& Target,float& Fov)
    {
        const bool Inside=Site==1||Site==2;
        const bool Staff=Site==0||Site==4;
        const double X=Site==0?900.:Site==3?13500.:Site==4?15300.:16200.;
        const FVector Focus=Inside?Centre(Progress)+FVector(Site==1?-300.:300.,400.,116.):
            FVector(X,Site==5?-176.:-1000.,Site==5?129.:Staff?128.:118.);
        const double Shift=Inside?-66.:Site==4?94.:Staff?76.:70.;
        Target=Quay()+Focus+FVector(Clean&&Staff?-13.:Clean?0.:Shift,0.,0.);
        Eye=Target+FVector(Site==0&&!Clean?-91.:0.,Inside?-163.:Staff?212.:Site==5?202.:181.,Site==3?61.:Staff?26.:13.);
        Fov=Clean?(Inside?61.f:58.f):(Inside?88.f:83.f);
    }
    inline void Exterior(double Progress,FVector& Eye,FVector& Target)
    {
        const FVector Base=Quay()+Centre(Progress);
        // Above the traffic barrier, below the service launch's approach.
        Eye=Base+FVector(975.,842.,528.);
        Target=Base+FVector(161.,295.,121.);
    }

    class Scene
    {
        enum Group { Coach, WestAxle, EastAxle, LeafL, LeafR, Pin, Switch0, Switch1,
                     Switch2, CoachRain, Express, Service, Street, Skyline, Downpour,
                     Flood, Ripples, Shelter, Notice, SecondCup, Welcome, Restored,
                     Mara, MaraHead, MaraLid, MaraHand, Leon, LeonHead, LeonLid,
                     LeonHand, GroupCount };
        enum Tone { Ink, Carbon, Lead, Zinc, Sea, Pine, Jade, Mist, Stone, Cream,
                    White, Oak, Cedar, Walnut, Tan, Copper, Brass, Gold, Rust, Red,
                    Indigo, Blue, Claret, Rose, Ice, Amber, Vermilion, Aqua, Orange,
                    Ebony, Umber, Mahogany, Porcelain, Ochre, Coral, Silver,
                    Chestnut, Heather, Slicker, Wax, Wool, FinishCount };
        enum Shape { Brick, Cylinder, Ball, ShapeCount };
        USceneComponent* Nodes[GroupCount]{};
        USceneComponent* Bus=nullptr;
        UPointLightComponent *Reader=nullptr,*Bread=nullptr,*DoorLight=nullptr,*Tea=nullptr;
        uint64 Shown=0;
        double Last=-1.,Look[2]{},Rocker=0.;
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
        // The bus and walking controllers own the pedestrian footprint.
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
                {.013f,.008f,.01f},{.492f,.264f,.167f},{.211f,.084f,.056f},
                {.612f,.328f,.195f},{.492f,.237f,.168f},{.398f,.102f,.084f},
                {.59f,.608f,.649f},{.076f,.028f,.016f},{.274f,.089f,.144f},
                {.013f,.137f,.091f},{.046f,.261f,.186f},{.044f,.039f,.059f}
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
                    Batch->SetCastShadow((G==Street||G==Coach)&&(T==Carbon||T==Oak||T==Pine));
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
            void Pane(Group G,FVector P,FVector Size)
            {
                if(!Glazing)return;
                auto* Glass=NewObject<UStaticMeshComponent>(Owner);
                Bind(Glass,G);
                Glass->SetStaticMesh(Meshes[Brick]);
                Glass->SetMaterial(0,Glazing);
                Glass->SetCastShadow(false);
                Glass->SetCollisionEnabled(ECollisionEnabled::NoCollision);
                Glass->SetCanEverAffectNavigation(false);
                Glass->SetRelativeScale3D(Size*.01);
                Glass->SetRelativeLocation(P+Offset);
                Glass->RegisterComponent();
            }
        };

        static void Chassis(Workshop& W)
        {
            W.Base=Coach;
            // Floating floor above a dropped battery cradle. Tyre radius
            // is 42 cm with its axle at -23 and its contact patch at -65.
            W.Box(Carbon,{0.,295.,-25.},{1144.,206.,42.});
            W.Box(Indigo,{0.,295.,-44.},{594.,242.,28.});
            W.Box(Lead,{0.,295.,-7.},{1198.,297.,12.});
            for(int I=0;I<12;++I){
                W.Box(I%3?Sea:Pine,{-264.+48.*I,295.,-46.},{46.,248.,21.});
                W.Box(Brass,{-264.+48.*I,295.,-31.},{9.,257.,13.});
            }
            for(double S:{-1.,1.}){
                W.Coin(Coach,Lead,{S*437.,295.,-23.},18.,273.);
                const Group Axle=S<0.?WestAxle:EastAxle;
                W.Parts[Axle]->SetRelativeLocation({S*437.,295.,-23.});
                for(double D:{-1.,1.}){
                    W.Coin(Axle,Ink,{0.,D*126.,0.},84.,33.);
                    W.Coin(Axle,Lead,{0.,D*142.,0.},62.,4.);
                    W.Coin(Axle,Zinc,{0.,D*144.,0.},54.,4.);
                    W.Coin(Axle,Copper,{0.,D*146.,0.},28.,4.);
                    for(int J=0;J<12;++J){
                        const double A=6.28318530718*J/12.;
                        const FVector V(std::cos(A),0.,std::sin(A));
                        const FVector Hub(0.,D*146.,0.);
                        W.Coin(Axle,Ink,Hub+V*20.7,7.6,2.);
                        W.Coin(Axle,Brass,Hub+V*10.4,3.44,5.);
                        W.Rod(Lead,Hub+V*33.5,Hub+V*39.,2.6,Axle);
                    }
                    W.Box(Indigo,{S*536.,295.+D*132.,-21.},{97.,27.,44.});
                    W.Box(Pine,{S*249.,295.+D*133.,-23.},{271.,26.,39.});
                    W.Box(Copper,{S*249.,295.+D*147.,-36.},{271.,3.,5.});
                    W.Box(Carbon,{S*438.,295.+D*125.,17.},{116.,45.,40.});
                    for(int J=0;J<9;++J){
                        const double A=3.14159265*J/9.,B=3.14159265*(J+1)/9.;
                        W.Rod(Lead,{S*437.+49.*std::cos(A),295.+D*146.,-23.+49.*std::sin(A)},
                              {S*437.+49.*std::cos(B),295.+D*146.,-23.+49.*std::sin(B)},6.);
                    }
                }
            }
            W.Box(Sea,{0.,295.,-.61},{1195.,299.,1.22});
            for(double D:{-1.,1.}){
                W.Box(Brass,{0.,295.+D*62.,.13},{1049.,2.,.26});
                W.Box(Blue,{0.,295.+D*58.,.11},{1048.,4.,.22});
            }
            for(int I=-8;I<=8;++I)
                W.Box(I%4?Zinc:Copper,{58.*I,295.,.12},{1.6,93.,.24});
            W.Box(Zinc,{0.,154.,.13},{201.,18.,.26});
            for(int I=-5;I<=5;++I)
                W.Box(I%2?Orange:Ink,{I*17.2,156.,.4},{16.,8.,.29});
        }

        static void Heads(Workshop& W)
        {
            // Two cab ends share a chamfered mask and independent trip lamps.
            for(double S:{-1.,1.}){
                W.Box(Pine,{S*576.,295.,59.},{46.,285.,127.});
                W.Box(Indigo,{S*573.,295.,229.},{55.,284.,54.});
                W.Box(Copper,{S*597.,295.,87.},{6.,264.,7.});
                W.Box(Carbon,{S*597.,295.,14.},{7.,261.,24.});
                W.Box(Lead,{S*581.,295.,-18.},{35.,272.,21.});
                W.Box(Indigo,{S*597.,295.,49.},{9.,115.,66.});
                W.Pane(Coach,{S*580.,295.,162.},{.8,251.,104.});
                W.Box(Lead,{S*580.,295.,164.},{11.,6.,115.});
                for(double D:{-1.,1.}){
                    W.Rod(Pine,{S*591.,295.+D*133.,100.},{S*565.,295.+D*133.,222.},21.);
                    W.Rod(Zinc,{S*590.,295.+D*125.,118.},{S*590.,295.+D*32.,140.},2.83);
                    W.Rod(Carbon,{S*592.,295.+D*65.,135.},{S*592.,295.+D*11.,157.},4.);
                    W.Box(Carbon,{S*599.,295.+D*101.,55.},{8.,66.,43.});
                    W.Coin(Coach,Lead,{S*602.,295.+D*97.,59.},32.,4.,true);
                    W.Coin(Coach,Ice,{S*604.,295.+D*97.,59.},23.,3.,true);
                    W.Box(Amber,{S*603.,295.+D*101.,39.},{4.,58.,5.});
                    W.Box(Sea,{S*584.,295.+D*135.,49.},{27.,18.,106.},FRotator(0.,-S*D*19.,0.));
                    W.Box(Cream,{S*555.,295.+D*138.,226.},{36.,12.,54.});
                }
                for(int I=0;I<7;++I)
                    W.Box(Lead,{S*602.,295.,24.+7.*I},{2.,109.,3.});
                W.Box(Ink,{S*599.,295.,229.},{6.,250.,44.});
                W.Label(Coach,{S*603.,295.,229.},S>0.?TEXT("LANTERN HILL"):TEXT("EAST QUAY"),25.f,
                        S>0.?0.:180.);
                // Recessed cab console, brake toggles and control yoke.
                W.Box(Carbon,{S*548.,295.,55.},{63.,153.,106.});
                W.Box(Sea,{S*538.,295.,106.},{47.,146.,9.});
                W.Box(Blue,{S*532.,295.,119.},{19.,100.,17.},FRotator(18.*S,0.,0.));
                for(int I=-5;I<=5;++I)
                    W.Post(I%3?Aqua:Amber,{S*518.,295.+I*8.3,112.},4.1,4.);
                W.Rod(Brass,{S*532.,243.,128.},{S*532.,347.,128.},4.);
                W.Coin(Coach,Lead,{S*510.,295.,99.},19.,11.,true);
                W.Box(Carbon,{S*505.,295.,99.},{5.,53.,4.});
            }
            W.Box(Lead,{0.,295.,259.},{1136.,281.,14.});
            W.Box(Sea,{0.,295.,271.},{1066.,262.,13.});
            for(double S:{-1.,1.}){
                W.Box(Indigo,{S*271.,295.,288.},{349.,211.,37.});
                for(int J=0;J<13;++J)
                    W.Box(Zinc,{S*(119.+25.*J),295.,310.},{11.,187.,7.},FRotator(18.*S,0.,0.));
                W.Box(Brass,{0.,295.+S*131.,268.},{1107.,4.,6.});
                W.Rod(Copper,{S*101.,256.,283.},{S*57.,295.,331.},5.);
                W.Rod(Brass,{S*101.,334.,283.},{S*57.,295.,331.},5.);
            }
            W.Box(Lead,{0.,295.,331.},{127.,8.,7.});
        }

        static void Windows(Workshop& W)
        {
            for(double D:{-1.,1.}){
                const double Y=295.+D*142.;
                W.Box(Indigo,{0.,Y,232.},{1149.,15.,42.});
                W.Box(Copper,{0.,Y,252.},{1132.,16.,5.});
                W.Box(Amber,{0.,Y,213.},{1093.,16.,3.});
                if(D>0.){
                    W.Box(Pine,{0.,Y,50.},{207.,12.,101.});
                    W.Box(Zinc,{0.,Y,99.},{204.,14.,6.});
                    W.Pane(Coach,{0.,Y,155.},{1132.,.68,111.});
                    W.Box(Lead,{0.,Y,156.},{7.,12.,115.});
                    W.Label(Coach,{0.,Y+9.2,52.},TEXT("EAST QUAY   /   ELECTRIC"),16.f,90.);
                }
                for(double S:{-1.,1.}){
                    W.Box(Pine,{S*335.,Y,49.},{465.,13.,101.});
                    W.Box(Cream,{S*335.,Y+D*7.1,81.},{463.,2.,23.});
                    W.Box(Orange,{S*335.,Y+D*7.2,65.},{463.,2.,5.});
                    W.Box(Brass,{S*335.,Y,101.},{464.,14.8,6.});
                    if(D<0.)W.Pane(Coach,{S*335.,Y,156.},{461.,.62,108.});
                    for(int I=0;I<=4;++I){
                        const double X=S*(106.+114.*I);
                        W.Box(Lead,{X,Y,153.},{11.,15.,118.});
                        W.Box(Pine,{X,Y-D*7.,151.},{7.,4.,119.});
                        if(I==4)continue;
                        W.Rod(Mist,{X+S*18.,Y,187.},{X+S*55.,Y,207.},1.08);
                        for(int J=0;J<6;++J)
                            W.Add(CoachRain,Mist,{X+S*(12.+16.6*J),Y+D,123.+std::fmod(17.62*I+31.91*J,68.)},
                                  {1.11,.74,5.+1.8*(J%3)},FRotator(7.,0.,0.),Ball);
                    }
                    W.Label(Coach,{S*271.,Y+D*8.58,81.},TEXT("LANTERN   /   87"),14.f,D<0.?-90.:90.,FColor(31,52,67));
                    W.Box(Lead,{S*267.,Y,36.},{211.,15.,16.});
                    for(int J=0;J<13;++J)
                        W.Box(Carbon,{S*(178.+14.*J),Y+D*7.66,37.},{5.5,2.,13.});
                }
                W.Box(Pine,{0.,295.+D*66.,246.},{1078.,26.,13.});
                W.Box(Cream,{0.,295.+D*66.,238.},{1061.,16.,4.});
                W.Rod(Brass,{-479.,295.+D*86.,219.},{479.,295.+D*86.,219.},4.);
                for(int I=-7;I<=7;++I){
                    const double X=I*62.;
                    if(I%3==0)W.Rod(Zinc,{X,295.+D*86.,219.},{X,295.+D*86.,253.},3.3);
                    W.Rod(Chestnut,{X,295.+D*86.,219.},{X-7.,295.+D*85.,201.},2.);
                    W.Rod(Chestnut,{X,295.+D*86.,219.},{X+7.,295.+D*85.,201.},2.);
                    W.Rod(Brass,{X-8.,295.+D*85.,201.},{X+8.,295.+D*85.,201.},3.37);
                }
            }
            for(double S:{-1.,1.}){
                const Group Leaf=S<0.?LeafL:LeafR;
                W.Add(Leaf,Sea,{0.,165.,42.},{99.9,5.,84.});
                W.Add(Leaf,Brass,{0.,165.,83.},{99.,8.,5.});
                W.Add(Leaf,Indigo,{0.,165.,201.},{99.87,6.,18.});
                W.Pane(Leaf,{0.,165.,138.},{86.,.62,109.});
                for(double E:{-1.,1.})
                    W.Add(Leaf,Lead,{45.*E,165.,138.},{9.,6.,113.});
                W.Add(Leaf,Orange,{-S*47.,165.,103.},{4.,7.,203.});
                W.Add(Leaf,Amber,{0.,165.,202.},{76.,7.,3.});
                W.Add(Leaf,Brass,{-S*39.,165.,108.},{7.,9.,47.});
                W.Box(Brass,{S*102.,169.,106.},{4.,7.,212.});
            }
            W.Box(Ink,{0.,144.,232.},{413.,4.,35.});
            W.Label(Express,{0.,141.,232.},TEXT("87   LANTERN HILL"),27.f);
            W.Label(Service,{0.,141.,232.},TEXT("87   NIGHT SERVICE"),23.f);
            for(double X:{-348.,0.,348.})
                W.Lamp({X,296.,204.},{1.f,.637f,.316f},1036.f,258.f);
        }

        static void Cabin(Workshop& W)
        {
            // Two seat colours alternate by bay. Wheel covers support the
            // end seats. Keep the low floor continuous past both controls.
            for(double S:{-1.,1.}){
                for(double D:{-1.,1.}){
                    const double Y=295.+D*111.;
                    for(int J=0;J<6;++J){
                        if(D>0.&&(J==2||J==3))continue;
                        const double X=S*(147.+61.*J);
                        W.Box(Sea,{X,Y,28.},{59.,51.,42.});
                        W.Box(J%2?Claret:Indigo,{X,Y-D*4.,54.},{58.,49.,14.});
                        W.Box(J%2?Rose:Blue,{X,Y+D*18.,82.},{59.,16.,66.},FRotator(0.,0.,4.*D));
                        for(int K=-1;K<=1;++K){
                            W.Orb(J%2?Claret:Indigo,{X+17.*K,Y+D*9.,84.},{18.8,11.,59.});
                            W.Orb(J%2?Rose:Blue,{X+17.*K,Y-D*23.,53.},{19.12,14.,13.});
                        }
                        W.Rod(Lead,{X-28.*S,Y-D*27.,40.},{X-28.*S,Y-D*27.,76.},4.);
                        W.Rod(Brass,{X-28.*S,Y-D*27.,76.},{X-28.*S,Y+D*11.,76.},4.);
                    }
                    W.Post(Brass,{S*107.,Y-D*26.,111.},4.,222.);
                    W.Post(Lead,{S*107.,Y-D*26.,8.},9.,16.);
                }
                W.Box(Sea,{S*300.,407.,41.},{104.,49.,81.});
                W.Box(Brass,{S*300.,406.,83.},{105.,49.,5.});
                W.Box(Indigo,{S*300.,423.,128.},{109.,11.,94.});
                W.Box(Amber,{S*300.,421.,170.},{87.,20.,4.5});
            }
            // Cast-metal punch. A moving lever presses a notched ticket
            // below the fare rollers. The sensor stays on the near side.
            W.Box(Oak,{-300.,409.,122.},{82.,27.,72.});
            W.Box(Copper,{-300.,395.,121.},{79.,6.,68.});
            W.Box(Pine,{-300.,391.,121.},{74.,4.,63.});
            W.Label(Coach,{-300.,388.55,145.},TEXT("TICKET PUNCH"),6.91f);
            for(double S:{-1.,1.}){
                W.Coin(Coach,Brass,{-300.+18.*S,389.,125.},24.,6.);
                W.Coin(Coach,Carbon,{-300.+18.*S,385.,125.},19.,3.);
                W.Coin(Coach,Cream,{-300.+18.*S,383.,125.},13.,2.);
                W.Label(Coach,{-300.+18.*S,381.44,125.},S>0.?TEXT("8"):TEXT("7"),9.4f,
                        -90.,FColor(25,39,41));
            }
            W.Box(Lead,{-300.,386.,106.},{49.,8.,8.});
            W.Box(Ink,{-300.,381.,106.},{40.,3.,4.1});
            W.Box(Cream,{-300.,380.,96.},{29.,1.2,21.});
            for(int J=0;J<7;++J){
                const double X=-312.+4.*J;
                W.Box(Cream,{X,380.,85.},{3.8,1.,2.74+J%3});
                W.Box(Ink,{X,379.,93.},{2.,.88,4.1});
            }
            W.Parts[Pin]->SetRelativeLocation({-337.,399.,116.});
            W.Coin(Pin,Lead,{0.,0.,0.},14.,7.);
            W.Rod(Copper,{0.,0.,0.},{-8.,-8.,25.},2.93,Pin);
            W.Add(Pin,Orange,{-8.,-8.,25.},{7.,7.,10.},FRotator::ZeroRotator,Ball);
            // Each bell is its own moving unit, with a tactile ridge and
            // a backlight that travels along the same horizontal axis.
            const TCHAR* Stops[]={TEXT("BRIDGE"),TEXT("BAKEHOUSE"),TEXT("HOME")};
            W.Box(Pine,{300.,405.,120.},{111.,25.,71.});
            W.Box(Brass,{300.,392.,120.},{108.,4.,64.});
            W.Box(Ink,{300.,389.,120.},{104.,3.,61.});
            W.Label(Coach,{300.,387.,141.},TEXT("REQUEST STOP"),7.f);
            for(int I=0;I<3;++I){
                const double X=300.+34.*(1-I);
                const Group Key=Group(Switch0+I);
                W.Coin(Coach,Lead,{X,386.,119.},28.,8.);
                W.Coin(Key,I==0?Rust:I==1?Blue:Jade,{X,381.,119.},22.,9.);
                W.Coin(Key,Amber,{X,376.,119.},8.,2.);
                W.Label(Coach,{X,386.92,98.},Stops[I],4.67f);
            }
        }

        static void Road(Workshop& W)
        {
            W.Base=Street;
            W.Box(Lead,{8200.,0.,-43.},{16400.,290.,85.});
            W.Box(Carbon,{8200.,322.5,-97.},{16400.,355.,64.});
            W.Box(Lead,{8200.,319.,-124.},{16400.,372.,21.});
            for(int I=0;I<82;++I){
                const double X=100.+200.*I;
                W.Box(I%4?Stone:Zinc,{X,0.,-.78},{198.8,289.,1.56});
                W.Box(Brass,{X,129.,.2},{198.,4.,.4});
                W.Box(Cream,{X,475.,-64.8},{134.,6.,.4});
                if(I%2==0)W.Box(Indigo,{X,204.,-64.6},{196.,3.,.7});
                if(I%3==0)W.Box(Mist,{X,-69.,.16},{18.,109.,.32});
            }
            for(int J=0;J<25;++J){
                const double X=278.+650.*J;
                W.Box(Carbon,{X,187.,-262.},{96.,92.,317.});
                W.Box(Sea,{X,182.,-146.},{139.,621.,33.});
                W.Rod(Lead,{X,37.,-152.},{X,187.,-309.},29.);
                W.Rod(Lead,{X,355.,-152.},{X,187.,-309.},29.);
                W.Box(Orange,{X,-134.,-121.},{138.,9.,21.});
            }
            // Modular guard rails leave only two accessible bus platforms.
            // No column or planter crosses either bridge footpath.
            for(int I=0;I<164;++I){
                const double X=50.+100.*I;
                const bool Near=X>790.&&X<1010.;
                const bool Far=X>15190.&&X<15410.;
                const bool Doorway=Near||Far||(X>13390.&&X<13610.);
                if(!(Near||Far)){
                    W.Post(Lead,{X,139.,46.},5.4,93.);
                    W.Box(Zinc,{X,139.,88.},{100.,4.6,5.});
                    if(I%3==0)W.Box(Amber,{X,137.,81.},{15.,2.,6.});
                }
                if(!Doorway&&!(X>16100.&&X<16300.)){
                    W.Post(Lead,{X,-141.,53.},6.4,106.);
                    W.Box(Brass,{X,-141.,103.},{100.,5.9,6.});
                    W.Box(Sea,{X,-141.,47.},{100.,4.,4.});
                }
                W.Box(Lead,{X,490.,-19.},{100.,11.,95.});
                if(I%3==0)W.Box(Cream,{X,482.,18.},{58.,6.,7.});
            }
            W.Box(Carbon,{16400.,0.,47.},{8.,289.,96.});
            W.Box(Amber,{16395.,0.,88.},{3.,263.,6.});
            W.Box(Lead,{16400.,322.,-11.},{9.,353.,111.});
            for(double X:{900.,15300.}){
                W.Box(Amber,{X,133.,.33},{201.,11.,.48});
                for(double S:{-1.,1.}){
                    W.Post(Indigo,{X+S*128.,131.,101.},8.,201.);
                    W.Post(Brass,{X+S*128.,131.,203.},14.,21.);
                    W.Coin(Street,Blue,{X+S*128.,125.,173.},45.,6.);
                    W.Label(Street,{X+S*128.,121.,173.},TEXT("87"),24.f);
                }
            }
            for(int J=0;J<8;++J){
                const double X=389.+2106.*J;
                W.Post(Indigo,{X,-141.,271.},9.,542.);
                W.Rod(Zinc,{X,-141.,527.},{X,93.,578.},9.);
                W.Box(Cream,{X,91.,566.},{52.,85.,17.});
                W.Box(Ice,{X,91.,555.},{45.,74.,7.});
                W.Lamp({X,82.,495.},J%3?FLinearColor(.523f,.847f,1.f):FLinearColor(1.f,.542f,.277f),
                       4380.f,710.f);
            }
        }

        static void Span(Workshop& W)
        {
            // Rain shears off the lip of the roof at the centreline.
            // The flood sits entirely on the exposed southern half.
            W.Box(Carbon,{7750.,72.,324.},{4500.,145.,12.});
            W.Box(Copper,{7750.,3.,313.},{4504.,7.,13.});
            W.Box(Amber,{7750.,12.,312.},{4473.,7.,8.});
            for(int J=0;J<=15;++J){
                const double X=5500.+300.*J;
                W.Post(Indigo,{X,136.,159.},10.,318.);
                W.Rod(Lead,{X,136.,251.},{X,56.,316.},7.);
                W.Box(Pine,{X,71.,312.},{14.,144.,11.});
                W.Box(Orange,{X,129.,151.},{11.,5.,32.});
                if(J%4==0)W.Lamp({X,57.,272.},{1.f,.651f,.334f},1268.f,368.f);
                if(J==15)continue;
                W.Box(Lead,{X+151.,71.,310.},{144.,27.,7.});
                W.Box(Ice,{X+151.,71.,305.},{133.,21.,4.});
                W.Add(Flood,Sea,{X+150.,-72.5,3.},{300.,145.,5.});
                for(int K=0;K<12;++K){
                    const double D=-14.-std::fmod(41.53*K+22.7*J,111.);
                    const double H=std::fmod(73.19*K+57.13*J,291.);
                    W.Add(Ripples,K%3?Jade:Mist,{X+23.+22.9*K,D,5.64},
                          {18.+K%4*6.,2.1,1.25},FRotator(0.,7.*std::sin(K*1.63),0.),Ball);
                    W.Add(Downpour,Mist,{X+12.+25.*K,-13.53,H+12.},
                          {.16,.17,14.+2.*(K%6)},FRotator(5.,0.,0.));
                }
            }
            W.Add(Flood,Indigo,{7740.,-140.,184.},{268.,8.,57.});
            W.Label(Flood,{7740.,-135.,184.},TEXT("FLOOD    /    KEEP UNDER COVER"),13.2f,90.);
            for(double X:{5501.,9999.}){
                W.Box(Indigo,{X,71.,271.},{9.,143.,53.});
                W.Label(Street,{X+(X<7000.?-5.:5.),71.,271.},TEXT("HIGH WATER"),14.f,X<7000.?180.:0.);
                W.Add(Flood,Orange,{X,72.,250.},{11.,116.,6.});
            }
        }

        static void SkylineBlock(Workshop& W,int I,double X,double Y,double H,double SpanX)
        {
            const double D=Y>0.?-1.:1.;
            W.Box(I%3?Indigo:Sea,{X,Y,H*.5-173.},{SpanX,721.,H+346.});
            W.Box(Lead,{X,Y,H},{SpanX+58.,749.,73.});
            W.Box(Carbon,{X+94.,Y,H+133.},{SpanX*.48,484.,221.});
            W.Post(Lead,{X-114.,Y,H+345.},12.,585.);
            W.Post(Vermilion,{X-114.,Y,H+631.},22.,24.);
            for(int J=0;J<4;++J){
                const double U=X+SpanX*(J-1.5)*.24;
                W.Box(Pine,{U-SpanX*.115,Y+D*362.,H*.5},{39.,47.,H});
                for(int K=0;K<9;++K){
                    const double Z=274.+K*(H-399.)/9.;
                    const int Seed=I*173+J*29+K*47;
                    W.Box(Seed%7<3?(I%2?Mist:Gold):Carbon,
                          {U,Y+D*366.,Z},{SpanX*(.121+Seed%3*.027),14.,80.+Seed%3*38.});
                }
            }
            W.Box(I%3==1?Brass:Blue,{X,Y+D*375.,566.},{SpanX+30.,37.,81.});
            W.Box(I%2?Amber:Aqua,{X,Y+D*396.,577.},{SpanX,8.,14.});
        }

        static void City(Workshop& W)
        {
            W.Base=Skyline;
            // Long sight lines down each side, with an unobstructed north
            // water lane beside East Quay for the earlier pilot launch.
            for(int I=0;I<14;++I){
                const double X=618.+I*1247.;
                SkylineBlock(W,I,X,-2085.-(I%3)*341.,1504.+std::fmod(I*1437.,3227.),1061.);
                if(I>1)SkylineBlock(W,17+I,X+189.,1703.+I%3*392.,
                                     1428.+std::fmod(901.*I,3116.),1050.);
                W.Box(Indigo,{X,-3954.,1783.},{1225.,927.,4100.+std::fmod(I*2617.,3375.)});
            }
            W.Box(Sea,{8507.,-1232.,-183.},{17111.,2177.,54.});
            W.Box(Lead,{10411.,1893.,-191.},{15610.,2299.,68.});
            // Upper service roads, suspended feeds, and a descending stair of
            // shop signs between the viaduct and the lit residential towers.
            for(double D:{-1.,1.}){
                const double Y=D<0.?-1355.:1055.;
                W.Box(Carbon,{9710.,Y,731.},{13971.,327.,57.});
                W.Box(Lead,{9710.,Y-D*157.,756.},{13951.,34.,118.});
                W.Box(Amber,{9710.,Y-D*176.,771.},{13940.,11.,14.});
                for(int J=0;J<12;++J){
                    const double X=2960.+1177.*J;
                    W.Box(Pine,{X,Y,268.},{121.,121.,902.});
                    W.Rod(Lead,{X,Y,450.},{X+268.,Y,709.},43.);
                    W.Box(Orange,{X,Y-D*64.,527.},{93.,8.,39.});
                }
            }
            const TCHAR* Signs[]={TEXT("MOTEL"),TEXT("RADIO"),TEXT("HOT MEALS"),TEXT("NIGHT MARKET"),
                                 TEXT("COLD STORE"),TEXT("CINEMA"),TEXT("ROOMS"),TEXT("PHARMACY")};
            for(int I=0;I<8;++I){
                const double X=2552.+I*1275.;
                const double H=1077.+(I%3)*338.;
                W.Post(Lead,{X,-1513.,H*.5},41.,H);
                W.Box(Sea,{X,-1481.,H},{863.,82.,231.});
                W.Box(Indigo,{X,-1433.,H},{821.,22.,195.});
                W.Box(I%2?Ice:Amber,{X,-1416.,H-84.},{783.,11.,12.});
                W.Label(Skyline,{X,-1420.,H},Signs[I],92.f,90.,
                        I%2?FColor(103,226,255):FColor(247,167,88));
            }
            W.Base=Street;
        }

        static void Room(Workshop& W,int Site)
        {
            const bool Depot=Site==0;
            const bool Bake=Site==3;
            const Tone Wall=Depot?Pine:Bake?Claret:Blue;
            const Tone Trim=Depot?Jade:Bake?Copper:Sea;
            W.Offset={Depot?900.:Bake?13500.:15300.,0.,0.};
            W.Box(Carbon,{0.,-622.5,-109.},{1200.,955.,210.});
            W.Box(Stone,{0.,-622.5,-5.},{1200.,955.,10.});
            W.Box(Wall,{0.,-1094.,197.},{1200.,12.,394.});
            W.Box(Lead,{0.,-623.,396.},{1210.,966.,23.});
            W.Box(Wall,{0.,-158.,309.},{1198.,22.,147.});
            W.Box(Brass,{0.,-146.,369.},{1196.,7.,12.});
            W.Box(Indigo,{0.,-146.,299.},{876.,8.,93.});
            W.Label(Street,{0.,-140.8,299.},Depot?TEXT("EAST QUAY    /    NIGHT DESK"):
                    Bake?TEXT("SUNROOM BAKERY"):TEXT("LANTERN HILL    /    12"),38.f,90.);
            W.Box(Amber,{0.,-147.,242.},{199.,11.,8.});
            W.Box(Trim,{0.,-610.,.12},{431.,726.,.24});
            for(double S:{-1.,1.}){
                W.Box(Brass,{210.*S,-610.,.33},{5.,698.,.23});
                W.Box(Wall,{594.*S,-623.,198.},{12.,951.,394.});
                W.Box(Trim,{350.*S,-151.,52.},{500.,12.,104.});
                W.Box(Copper,{350.*S,-152.,103.},{500.,13.,7.});
                W.Pane(Street,{350.*S,-151.,172.},{482.,.66,130.});
                for(int I=0;I<5;++I){
                    const double X=S*(107.+121.*I);
                    W.Box(Lead,{X,-151.,172.},{14.,12.,152.});
                    if(I==4)continue;
                    W.Rod(Mist,{X+19.*S,-152.,209.},{X+47.*S,-152.,222.},1.77);
                    for(int J=0;J<4;++J)
                        W.Add(Downpour,Mist,{X+S*(22.+22.*J),-150.,128.+std::fmod(I*17.2+J*31.7,86.)},
                              {1.24,.7,5.+J*2.18},FRotator(4.,0.,0.),Ball);
                }
                W.Box(Trim,{S*394.,-1081.,176.},{321.,13.,241.});
                for(int J=0;J<4;++J){
                    const double Z=114.+52.*J;
                    W.Box(Oak,{S*394.,-1044.,Z},{312.,86.,8.});
                    for(int K=0;K<7;++K){
                        const double X=S*(273.+K*41.);
                        if(Bake)W.Orb((J+K)%3?Tan:Oak,{X,-1027.,Z+16.},{37.,49.,25.});
                        else W.Box((J+K)%3?Indigo:Rose,{X,-1038.,Z+22.},{36.,56.,37.});
                    }
                }
                W.Box(Brass,{S*253.,-632.,352.},{21.,753.,14.});
                W.Box(Cream,{S*253.,-632.,343.},{9.,691.,8.});
            }
            for(int I=0;I<24;++I){
                const double X=-575.+50.*I;
                W.Box(Bake?(I%2?Rose:Tan):Wall,{X,-225.,409.},{49.,151.,11.},FRotator(0.,0.,-9.));
                if(Bake)W.Coin(Street,I%2?Rose:Tan,{X,-152.,390.},48.,9.);
            }
            W.Box(Wall,{0.,-977.,46.},{1187.,68.,92.});
            W.Box(Brass,{0.,-978.,93.},{1186.,73.,5.});
            W.Box(Bake?Cream:Oak,{0.,-978.,96.},{1184.,74.,4.});
            for(int I=-8;I<=8;++I){
                W.Box(Trim,{62.*I,-942.,44.},{56.,4.,70.});
                W.Box(Brass,{62.*I,-941.,71.},{38.,2.,5.});
            }
            W.Lamp({0.,-519.,271.},Bake?FLinearColor(1.f,.631f,.318f):FLinearColor(.546f,.76f,1.f),
                   2468.f,467.f);
            W.Lamp({-14.,-887.,205.},{1.f,.722f,.463f},548.f,238.f);
        }

        static void Counter(Workshop& W,int Site)
        {
            if(Site==0){
                W.Box(Sea,{15.,-994.,131.},{62.,29.,65.});
                W.Coin(Street,Copper,{15.,-979.,131.},56.,6.);
                W.Coin(Street,Brass,{15.,-975.,131.},50.,4.);
                W.Coin(Street,Cream,{15.,-972.,131.},47.,3.);
                for(int I=0;I<12;++I){
                    const double A=.5235987756*I;
                    W.Rod(Indigo,{15.+17.*std::sin(A),-970.,131.+17.*std::cos(A)},
                          {15.+21.*std::sin(A),-970.,131.+21.*std::cos(A)},1.13);
                }
                W.Rod(Lead,{15.,-968.5,131.},{9.,-968.5,142.},2.16);
                W.Rod(Indigo,{15.,-967.,131.},{17.,-967.,149.},1.54);
                W.Coin(Street,Brass,{15.,-965.,131.},4.82,1.9);
                W.Box(Indigo,{15.,-977.,102.},{62.,7.,11.});
                W.Label(Street,{15.,-973.,102.},TEXT("FARE CLOCK"),6.13f,90.);
                W.Box(Cream,{-31.,-972.,99.},{38.,47.,1.6});
                for(int J=0;J<9;++J)
                    W.Box(Lead,{-31.,-989.+J*4.,100.},{30.,.68,.39});
                W.Box(Claret,{-60.,-979.,104.},{12.,28.,12.});
                W.Post(Walnut,{-60.,-978.,115.},7.,11.);
                W.Orb(Brass,{-60.,-978.,121.},{13.,13.,6.});
                W.Box(Indigo,{0.,-1086.,236.},{314.,3.,93.});
                W.Label(Street,{0.,-1083.,258.},TEXT("NIGHT DISPATCH"),22.f,90.);
                W.Label(Street,{0.,-1083.,221.},TEXT("EAST QUAY    /    LANTERN HILL"),15.f,90.);
                W.Add(Restored,Aqua,{0.,-1081.,202.},{284.,4.,7.});
            }else if(Site==3){
                // Twin buns with uneven ridges of glaze, candied peel,
                // parchment and the rolled edge of a baker's tin.
                W.Box(Indigo,{0.,-980.,101.},{94.,56.,6.});
                W.Box(Cream,{0.,-980.,104.},{88.,52.,1.2});
                for(double S:{-1.,1.}){
                    W.Box(Zinc,{S*46.,-980.,105.},{4.,56.,6.});
                    W.Box(Zinc,{0.,-980.+26.*S,105.},{95.,3.,6.});
                    W.Orb(Oak,{S*19.,-980.,111.},{33.,33.,16.});
                    W.Orb(Tan,{S*19.,-980.,116.},{32.,32.,14.5});
                    W.Orb(White,{S*19.,-980.,121.},{28.,28.,7.1});
                    for(int J=-2;J<=2;++J){
                        W.Limb(White,{S*19.+5.*J,-991.,121.},{S*19.+5.*J,-966.,119.},
                               3.51,5.,2.71);
                        W.Orb(White,{S*19.+5.*J,-967.,117.},{3.41,3.77,7.64+J});
                        W.Orb(J%2?Orange:Gold,{S*19.+3.*J,-980.+(J%2)*4.,124.4},{3.,4.1,2.46});
                    }
                }
                W.Box(Oak,{-79.,-989.,113.},{38.,6.,28.});
                W.Label(Street,{-79.,-985.,113.},TEXT("ICED"),7.9f,90.);
                W.Box(Cream,{0.,-1084.,222.},{286.,6.,120.});
                W.Label(Street,{0.,-1080.,242.},TEXT("SUNROOM"),34.f,90.,FColor(83,44,36));
                W.Label(Street,{0.,-1080.,197.},TEXT("FIRST BATCH"),16.f,90.,FColor(83,44,36));
                W.Post(Copper,{75.,-985.,105.},28.,14.);
                W.Orb(Cream,{75.,-985.,118.},{23.,23.,21.});
                W.Add(Shelter,Amber,{75.,-985.,118.},{24.,24.,22.},FRotator::ZeroRotator,Ball);
                W.Add(Shelter,Amber,{350.,-151.,172.},{451.,.9,128.});
            }else{
                W.Box(Chestnut,{0.,-1084.,242.},{222.,8.,123.});
                W.Box(Blue,{0.,-1079.,242.},{209.,6.,111.});
                for(int J=0;J<12;++J){
                    const double H=23.+std::fmod(39.89*J,47.);
                    W.Box(J%3?Sea:Lead,{-91.+16.*J,-1074.,199.+H*.5},{15.,5.,H});
                    W.Box(Amber,{-90.+16.*J,-1071.,198.+H*.61},{5.,1.,7.});
                }
                W.Coin(Street,Cream,{-61.,-1072.,271.},34.,4.);
                W.Box(Indigo,{64.,-978.,104.},{27.,35.,11.});
                W.Box(Cream,{64.,-978.,111.},{24.,31.,3.});
                W.Add(Notice,White,{66.,-989.,141.},{55.,3.,72.});
                W.Add(Notice,Rust,{66.,-986.,163.},{46.,3.,6.});
                W.Label(Notice,{66.,-987.,148.},TEXT("EVICTION"),6.68f,90.,FColor(63,43,39));
                W.Label(Notice,{66.,-987.,136.},TEXT("NOTICE"),7.81f,90.,FColor(63,43,39));
                for(int J=0;J<4;++J)
                    W.Add(Notice,Lead,{66.,-987.,114.+J*4.},{37.-J,.8,.87});
                W.Post(Lead,{-91.,-986.,104.},27.,11.);
                W.Post(Brass,{-91.,-986.,137.},4.,65.);
                W.Post(Indigo,{-91.,-986.,170.},31.,23.);
                W.Add(Welcome,Aqua,{-91.,-986.,157.},{32.,32.,6.},FRotator::ZeroRotator,Cylinder);
                for(int I=0;I<2;++I){
                    const Group Cup=I==0?Street:SecondCup;
                    const double X=-47.-21.*I;
                    W.Add(Cup,Cream,{X,-962.,107.},{16.,16.,18.},FRotator::ZeroRotator,Cylinder);
                    W.Add(Cup,Chestnut,{X,-962.,116.},{13.,13.,.8},FRotator::ZeroRotator,Cylinder);
                    for(double H:{103.,112.})W.Rod(Cream,{X-6.,-962.,H},{X-12.,-962.,H},2.,Cup);
                    W.Rod(Cream,{X-12.,-962.,103.},{X-12.,-962.,112.},2.,Cup);
                }
            }
        }

        static void CallBox(Workshop& W)
        {
            W.Offset={16200.,0.,0.};
            W.Post(Lead,{0.,-178.,73.},22.,166.);
            W.Box(Pine,{0.,-183.,136.},{118.,48.,113.});
            W.Box(Copper,{0.,-156.,135.},{111.,7.,102.});
            W.Box(Indigo,{0.,-152.,135.},{103.,5.,95.});
            W.Box(Sea,{0.,-180.,207.},{153.,67.,12.});
            W.Box(Ice,{0.,-177.,199.},{122.,53.,4.});
            W.Label(Street,{0.,-148.,172.},TEXT("CALL EAST QUAY"),9.f,90.);
            W.Add(Restored,Aqua,{0.,-148.,163.},{86.,2.,2.});
            W.Coin(Street,Copper,{15.,-149.,126.},54.,5.);
            W.Coin(Street,Lead,{15.,-146.,126.},47.,4.);
            for(int I=0;I<10;++I){
                const double A=I*.582;
                W.Coin(Street,Cream,{15.+17.*std::sin(A),-144.,126.+17.*std::cos(A)},7.3,4.);
            }
            W.Coin(Street,Brass,{15.,-143.,126.},19.,5.);
            W.Label(Street,{15.,-140.,126.},TEXT("87"),8.3f,90.,FColor(31,43,54));
            W.Rod(Carbon,{-32.,-146.,110.},{-32.,-146.,148.},8.);
            for(double Z:{108.,149.})W.Orb(Walnut,{-32.,-147.,Z},{18.,13.,16.});
            for(int J=0;J<11;++J)
                W.Orb(Lead,{-34.+2.31*std::sin(3.*J),-156.,104.-4.54*J},{5.,5.,6.8});
            W.Lamp({4.,-114.,180.},{.427f,.758f,1.f},193.f,157.f);
            W.Offset=FVector::ZeroVector;
        }

        static void Portrait(Workshop& W,bool Clerk)
        {
            const Tone Skin=Clerk?Porcelain:Umber;
            const Tone Shade=Clerk?Ochre:Mahogany;
            const Tone Hair=Clerk?Ebony:Chestnut;
            const Group Lids=Clerk?MaraLid:LeonLid;
            const double Width=Clerk?15.78:17.41;
            W.Orb(Skin,{0.,1.42,13.28},{Width,19.17,21.47},FRotator(0.,0.,-6.));
            W.Orb(Skin,{0.,5.12,7.22},{Width-(Clerk?3.34:1.47),10.94,11.91},FRotator(0.,0.,-14.));
            W.Orb(Skin,{0.,8.3,3.57},{6.08,4.5,4.02});
            W.Orb(Skin,{0.,8.66,6.23},{8.4,4.55,5.81});
            // Nasal bridge, the rounded tip and columella.
            W.Limb(Skin,{0.,10.4,13.36},{0.,12.08,9.25},2.37,2.13,1.13);
            W.Orb(Skin,{0.,12.15,9.02},{Clerk?2.69:3.27,2.96,2.58});
            W.Orb(Shade,{0.,11.79,8.31},{1.05,1.79,1.28});
            for(double S:{-1.,1.}){
                W.Orb(Skin,{3.51*S,8.16,9.61},{6.35,4.98,6.66},FRotator(S*17.,0.,0.));
                W.Orb(Skin,{1.58*S,11.32,8.72},{Clerk?1.57:2.18,2.27,1.74});
                W.Orb(Shade,{1.26*S,12.38,8.38},{1.25,.46,.57},FRotator(16.*S,0.,0.));
                W.Orb(Skin,{7.39*S,1.7,10.42},{2.25,3.86,5.82},FRotator(0.,0.,-14.));
                W.Orb(Shade,{8.42*S,1.95,10.78},{.51,2.23,3.74});
                if(Clerk)W.Orb(Cream,{7.83*S,2.96,8.18},{1.27,1.24,1.38});
                // Sculpted orbital planes and a recessed iris under the brow.
                const double E=3.31*S;
                W.Orb(Shade,{E,9.96,12.54},{4.61,1.51,2.38},FRotator(4.*S,0.,0.));
                W.Orb(Cream,{E,10.6,12.55},{3.42,.91,Clerk?1.11:1.43},FRotator((Clerk?8.:3.)*S,0.,0.));
                W.Orb(Clerk?Mahogany:Ebony,{E,10.96,12.59},{1.13,.43,1.11});
                W.Orb(Ebony,{E,11.14,12.61},{.72,.24,.89});
                W.Orb(Cream,{E-.21,11.27,12.84},{.21,.11,.19});
                W.Orb(Skin,{E,10.48,11.54},{4.14,1.24,1.14},FRotator(-6.*S,0.,0.));
                W.Orb(Skin,{E,10.55,13.48},{4.25,1.35,1.35},FRotator(4.*S,0.,0.));
                W.Orb(Shade,{E,11.03,13.03},{3.25,.44,.29},FRotator(4.*S,0.,0.));
                W.Limb(Clerk?Lead:Ebony,{1.24*S,10.69,14.05},{4.18*S,10.31,14.47+S*.37},.76,.74,.66);
                W.Limb(Clerk?Lead:Ebony,{4.18*S,10.31,14.58},{5.93*S,9.08,13.9},.61,.47,.56);
                W.Add(Lids,Skin,{E,11.21,12.53},{3.95,.98,1.88},FRotator(4.*S,0.,0.),Ball);
                W.Add(Lids,Shade,{E,11.68,12.37},{3.1,.27,.29},FRotator(4.*S,0.,0.),Ball);
                // Lip corners, cupid's bow and the small hollows of the cheeks.
                const double Corner=Clerk?6.02-.147*S:5.66+.08*S;
                W.Limb(Clerk?Coral:Mahogany,{.41*S,11.,6.19},{2.91*S,10.04,Corner},.94,.69,.68);
                W.Limb(Shade,{2.51*S,10.38,8.16},{3.48*S,9.57,6.13},.25,.21,.37);
                if(Clerk){
                    W.Orb(Ochre,{5.18*S,9.49,11.7},{1.95,.35,.23},FRotator(-27.*S,0.,0.));
                    W.Orb(Ochre,{5.24*S,9.43,12.33},{2.07,.33,.19},FRotator(-9.*S,0.,0.));
                }
            }
            W.Orb(Clerk?Coral:Mahogany,{0.,10.79,5.37},{4.67,1.13,.88});
            W.Orb(Ebony,{0.,11.24,5.83},{4.96,.51,.29});
            W.Orb(Clerk?Ochre:Umber,{0.,11.36,5.43},{1.78,.17,.24});
            W.Orb(Hair,{0.,-2.44,14.63},{Width+1.46,15.,20.27});
            if(Clerk){
                // A blunt dark bob tucked behind one ear, with a silver slide.
                W.Orb(Ebony,{-.61,1.75,21.17},{17.72,15.84,9.41},FRotator(8.,0.,0.));
                W.Orb(Ebony,{0.,-4.38,9.52},{20.13,14.46,26.95});
                W.Limb(Ebony,{-5.49,9.12,20.42},{5.92,8.11,17.46},4.76,3.93,4.);
                for(double S:{-1.,1.}){
                    W.Limb(Ebony,{S*5.21,4.77,21.32},{S*8.44,.93,7.03},6.2,4.6,7.3);
                    W.Limb(Ebony,{S*8.03,3.19,17.73},{S*8.96,S>0.?-.84:5.17,3.81},4.8,3.61,5.);
                }
                W.Limb(Silver,{-9.13,4.37,15.61},{-6.97,8.11,17.03},.72,.85,.7);
            }else{
                // Leon keeps the same prominent brows as Mara. A receding
                // hairline, wiry silver temples and substantial jaw set him apart.
                W.Orb(Chestnut,{-.33,.03,21.48},{17.91,14.97,7.78});
                W.Limb(Chestnut,{6.01,5.64,20.81},{-3.57,7.51,22.31},4.18,4.69,5.01);
                W.Orb(Mahogany,{0.,6.51,3.31},{11.79,7.84,6.08});
                W.Orb(Chestnut,{0.,9.91,3.24},{7.89,1.84,4.17});
                for(double S:{-1.,1.}){
                    W.Limb(Chestnut,{S*.44,11.31,7.01},{S*3.67,9.65,6.22},1.17,1.51,.97);
                    W.Limb(Mahogany,{S*6.71,4.46,7.73},{S*3.44,7.76,3.17},3.14,3.53,3.46);
                    W.Limb(Chestnut,{S*5.34,4.11,20.15},{S*8.26,1.97,13.15},4.71,4.32,4.59);
                    W.Limb(Zinc,{S*8.19,4.39,18.32},{S*8.14,3.94,11.1},2.69,2.19,1.25);
                    W.Orb(Mahogany,{S*4.18,10.23,11.29},{2.83,.46,.47},FRotator(S*7.,0.,0.));
                    for(int J=0;J<4;++J)
                        W.Limb(Silver,{S*(2.71+J*.88),9.97-.72*J,2.28+.69*J},
                               {S*(2.96+J*.83),10.07-.72*J,3.06+.81*J},.38,.31,.41);
                }
            }
        }

        static void Garments(Workshop& W,bool Clerk)
        {
            // Weight on one heel, the other foot advanced. Both soles rest
            // on their own deck and the hips sit slightly behind the toes.
            const Tone Cloth=Clerk?Slicker:Indigo;
            const Tone Edge=Clerk?Wax:Blue;
            const double Shoulder=Clerk?133.:143.;
            const double Hip=Clerk?85.:90.;
            const double Chest=Shoulder-11.;
            const double Elbow=Clerk?108.:113.;
            W.Orb(Wool,{0.,-.86,Hip},{37.,26.,26.});
            for(double S:{-1.,1.}){
                const double X=Clerk?8.84*S:11.33*S;
                const double Y=Clerk?-2.12*S:4.65*S;
                const FVector Knee(X,2.91+Y*.77,Clerk?47.:49.);
                W.Limb(Wool,{S*8.,-1.67,Hip},Knee,16.,18.,12.);
                W.Limb(Wool,Knee,{X,Y,12.2},12.14,15.27,10.);
                W.Orb(Wool,Knee,{13.45,14.39,13.68});
                W.Orb(Carbon,{X,Y,14.},{14.14,16.51,Clerk?18.:25.});
                W.Orb(Ebony,{X,Y+5.31,7.67},{13.98,25.69,12.8},FRotator(0.,-4.*S,4.));
                W.Orb(Ebony,{X,Y+5.21,2.6},{14.32,27.53,5.2},FRotator(0.,-4.*S,0.));
                W.Orb(Clerk?Slicker:Lead,{X,Y,Clerk?21.:23.},{14.64,16.63,5.11});
                W.Limb(Cloth,{S*(Clerk?17.23:20.),2.33,Shoulder},{S*23.,Clerk?4.:10.,Elbow},14.71,15.64,13.8);
                W.Orb(Cloth,{S*18.,2.35,Shoulder-2.29},{15.57,16.47,18.8});
                W.Orb(Cloth,{S*23.,4.,Elbow},{12.14,13.88,14.68});
                W.Orb(Edge,{S*22.63,Clerk?3.88:9.88,Elbow+7.},{13.01,14.83,6.83},FRotator(11.*S,0.,6.));
                if(!Clerk){
                    W.Orb(Stone,{21.2*S,3.41,128.72},{15.77,16.37,5.5},FRotator(S*10.,0.,0.));

                }
            }
            W.Orb(Cloth,{0.,-.7,Hip+3.15},{Clerk?42.:45.,30.6,38.47});
            W.Orb(Cloth,{0.,.81,Hip+23.},{37.91,27.48,48.22},FRotator(0.,0.,5.));
            W.Orb(Cloth,{0.,2.27,Chest},{41.2,28.87,35.9},FRotator(0.,0.,4.));
            W.Orb(Cloth,{0.,2.59,Shoulder-.91},{Clerk?48.:52.,24.28,17.67});
            W.Orb(Clerk?Porcelain:Umber,{0.,3.49,Shoulder+8.18},{12.34,13.11,19.61});
            if(Clerk){
                W.Orb(Slicker,{0.,-1.,79.25},{43.,31.4,18.82});
                W.Orb(Cream,{0.,10.68,127.55},{16.,13.86,32.41});
                for(double S:{-1.,1.}){
                    W.Limb(Wax,{S*11.13,11.,136.92},{S*1.32,16.17,111.25},5.87,6.52,2.4);
                    W.Limb(Cream,{S*9.31,10.28,138.22},{S*6.11,16.,129.89},5.6,5.47,1.99);
                }
                for(int J=0;J<5;++J)
                    W.Orb(Copper,{1.63,15.23,80.47+J*7.57},{2.32,2.64,2.34});
            }else{
                W.Orb(Indigo,{0.,-1.12,81.89},{46.,32.21,23.67});
                W.Orb(Blue,{0.,-1.04,79.91},{46.81,32.59,7.01});
                W.Orb(Wool,{0.,10.65,130.43},{21.8,14.31,36.17});
                W.Orb(Wool,{0.,4.12,147.51},{23.16,19.62,10.77});
                for(double S:{-1.,1.}){
                    W.Limb(Blue,{S*12.85,10.49,146.21},{S*1.63,16.44,118.6},5.37,6.82,2.92);
                    W.Limb(Blue,{S*6.88,14.23,91.},{S*16.36,8.43,98.61},3.12,4.18,2.06);
                }
                for(int I=0;I<5;++I)
                    W.Orb(Brass,{1.21,15.65,117.17-I*7.84},{1.67,1.81,1.84});
            }
            const double Height=Clerk?Chest:Chest+1.26;
            W.Box(Clerk?Indigo:Blue,{11.46,16.42,Height},{9.,2.28,11.1});
            W.Box(Clerk?White:Brass,{11.46,17.81,Height-.71},{8.42,.69,7.49});
            W.Label(W.Base,{11.46,18.36,Height},Clerk?TEXT("FINCH"):TEXT("87"),Clerk?1.94f:3.69f,
                    90.,FColor(27,41,55));
        }

        static void Hands(Workshop& W,bool Clerk)
        {
            const Tone Fabric=Clerk?Slicker:Indigo;
            const Tone Skin=Clerk?Porcelain:Umber;
            for(double S:{-1.,1.}){
                const double H=Clerk?(S<0.?-2.:3.):2.;
                W.Limb(Fabric,{23.*S,0.,0.},{S*19.76,16.78,H},11.85,12.32,10.3);
                W.Orb(Clerk?Wax:Blue,{S*20.,16.3,H},{11.7,9.43,11.64});
                W.Limb(Skin,{19.*S,18.,H},{15.31*S,26.,H+1.9},8.26,6.46,4.17);
                for(int J=0;J<4;++J){
                    const double X=15.7*S+1.81*(J-1.5);
                    W.Limb(Skin,{X,26.,H+1.38},{X-2.12*S,31.-J*.55,H-.61},1.81,1.9,1.79);
                }
                W.Limb(Skin,{14.*S,22.,H+1.41},{10.87*S,26.37,H+4.31},2.67,2.58,1.71);
            }
            if(Clerk){
                W.Box(Indigo,{16.,26.83,6.61},{1.52,1.61,18.39},FRotator(17.,0.,-9.));
                W.Orb(Brass,{13.38,25.38,15.65},{1.92,1.95,2.14});
            }else{
                // The tin and Leon's fingers share one elbow frame. Keep
                // the clasp and the school label on the side facing the aisle.
                W.Box(Gold,{0.,21.,4.9},{29.,15.,17.8});
                W.Box(Orange,{0.,21.,11.91},{30.11,15.7,3.6});
                W.Box(Brass,{0.,29.,9.92},{5.11,2.41,5.81});
                W.Box(Cream,{0.,28.89,3.21},{18.5,1.1,7.91});
                W.Label(LeonHand,{0.,29.63,3.75},TEXT("SCHOOL"),3.29f,90.,FColor(49,55,73));
                for(double S:{-1.,1.})
                    W.Rod(Walnut,{S*7.,21.,13.93},{S*7.,21.,18.53},1.87);
                W.Rod(Walnut,{-7.,21.,18.53},{7.,21.,18.53},2.26);
            }
        }

        static void CastPair(Workshop& W)
        {
            W.Offset=FVector::ZeroVector;
            for(int I=0;I<2;++I){
                const bool Clerk=I==0;
                const Group Body=Clerk?Mara:Leon;
                const Group Head=Clerk?MaraHead:LeonHead;
                const Group Lids=Clerk?MaraLid:LeonLid;
                const Group Wrist=Clerk?MaraHand:LeonHand;
                const double X=Clerk?866.:15300.;
                const double Y=Clerk?-1051.:-1044.;
                const FVector Neck(X,Y+3.49,Clerk?139.5:152.);
                W.Parts[Body]->SetRelativeLocation({X,Y,0.});
                W.Parts[Head]->SetRelativeLocation(Neck);
                W.Parts[Lids]->SetRelativeLocation(Neck);
                W.Parts[Wrist]->SetRelativeLocation({X,Y+(Clerk?4.:10.),Clerk?108.:113.});
                W.Base=Body;
                Garments(W,Clerk);
                W.Base=Head;
                Portrait(W,Clerk);
                W.Base=Wrist;
                Hands(W,Clerk);
            }
            W.Base=Street;
        }

        void Perform(double Seconds,double Dt,bool Cut,int Site,int End,uint64& Mask)
        {
            for(int I=0;I<2;++I){
                const bool Clerk=I==0;
                const Group Head=Clerk?MaraHead:LeonHead;
                const Group Lids=Clerk?MaraLid:LeonLid;
                const Group Wrist=Clerk?MaraHand:LeonHand;
                const bool Speaking=Site==(Clerk?0:4);
                const double Meet=Speaking?1.:(Clerk?End==2:End==4) ? .48 : 0.;
                Look[I]+=(Meet-Look[I])*(Cut?1.:1.-std::exp(-Dt*4.1));
                const double A=Look[I],Phase=Seconds*(Clerk?1.67:1.32)+2.64*I;
                const double B=std::sin(Phase),K=std::cos(Phase*.72);
                const double Tilt=(Clerk?21.:29.)*(1.-A)+5.7*A+B+K*A*2.;
                const double Turn=Clerk?-21.+14.*A:4.*K+(End==3?8.:0.);
                const FRotator Gaze(1.66*K,Turn+1.91*B,Tilt);
                Nodes[Head]->SetRelativeRotation(Gaze);
                Nodes[Wrist]->SetRelativeRotation(Clerk?
                    FRotator(B*1.77,1.54*K,8.23-10.43*A+2.12*K):
                    FRotator(.81*B,1.73*K,6.82-10.67*A+1.31*K));
                Mask|=Bit(Clerk?Mara:Leon)|Bit(Head)|Bit(Wrist);
                if(std::fmod(Seconds+2.55*I+1.21,5.77+.62*I)<.137){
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
            auto* Anchor=NewFrame(Owner->GetRootComponent(),Quay());
            Bus=NewFrame(Anchor,Centre(0.));
            for(int I=0;I<GroupCount;++I)
                Nodes[I]=NewFrame(I<Street?Bus:Anchor,FVector::ZeroVector);
            Workshop W{Owner,Nodes,{Cube,Column,Globe}};
            W.ChooseGlass();
            Chassis(W);Heads(W);Windows(W);Cabin(W);
            Reader=W.Lamp({300.,349.,118.},{1.f,.68f,.33f},36.f,56.f);
            DoorLight=W.Lamp({0.,129.,192.},{.24f,.84f,1.f},71.f,166.f);
            Road(W);Span(W);City(W);
            Room(W,0);Counter(W,0);
            Room(W,3);Counter(W,3);
            Bread=W.Lamp({67.,-906.,153.},{1.f,.411f,.13f},0.f,318.f);
            Room(W,4);Counter(W,4);
            Tea=W.Lamp({-81.,-919.,152.},{.096f,1.f,.471f},0.f,233.f);
            CallBox(W);
            CastPair(W);
            for(auto* Node:Nodes)Node->SetVisibility(false,true);
            return true;
        }

        void Update(double Seconds,bool Visible,double Progress,double Door,double Speed,
                    bool Wet,int Site,int Index,int Decision)
        {
            if(!Nodes[Coach])return;
            if(!Visible||!std::isfinite(Seconds)||!std::isfinite(Progress)){
                Show(0);Last=-1.;return;
            }
            const bool Cut=Last<0.||Seconds<Last;
            const double Dt=Cut?0.:Seconds-Last;
            const int Key=FMath::Clamp(Index,0,2);
            const int End=Decision>=1&&Decision<=4?Decision:0;
            const double Open=Unit(Door);
            const double Power=Unit(Speed);
            const double Gap=50.+102.*Open;
            Bus->SetRelativeLocation(Centre(Progress));
            Nodes[LeafL]->SetRelativeLocation({-Gap,0.,0.});
            Nodes[LeafR]->SetRelativeLocation({Gap,0.,0.});
            DoorLight->SetIntensity(float(57.+243.*Open));
            // Phase comes from the actual distance. Tyres therefore reverse
            // naturally and continue at the correct angle after a reload.
            const double Phase=std::fmod(-14400.*Unit(Progress)*57.2957795131/42.,360.);
            for(int I=0;I<2;++I)
                Nodes[WestAxle+I]->SetRelativeRotation(FRotator(Phase,0.,0.));
            const double Press=Site==1?1.:0.;
            Rocker=Cut?Press:Press+(Rocker-Press)*std::exp(-Dt*8.);
            Nodes[Pin]->SetRelativeRotation(FRotator(27.*Rocker,0.,0.));
            if(Cut||Choice!=Key){
                for(int J=0;J<3;++J)
                    Nodes[Switch0+J]->SetRelativeLocation({0.,J==Key?4.1:0.,0.});
                Reader->SetRelativeLocation({300.+34.*(1-Key),349.,118.});
            }
            uint64 Mask=Bit(Street)|Bit(Skyline)|Bit(Coach)|Bit(EastAxle)|Bit(WestAxle)|
                Bit(LeafL)|Bit(LeafR)|Bit(Switch0)|Bit(Switch1)|Bit(Switch2)|Bit(Pin);
            if(Wet){
                Mask|=Bit(Downpour)|Bit(Ripples)|Bit(Flood)|Bit(CoachRain);
                Nodes[Downpour]->SetRelativeLocation({0.,0.,12.-std::fmod(Seconds*32.,24.)});
                Nodes[Ripples]->SetRelativeLocation({4.*std::sin(Seconds*.91),2.*std::sin(Seconds*2.3),.21});
                Nodes[CoachRain]->SetRelativeLocation({-4.*Power,0.,9.-std::fmod(Seconds*18.,18.)});
            }
            Mask|=End==2?(Bit(Express)|Bit(Restored)):Bit(Service);
            if(End==1)Mask|=Bit(Shelter);
            if(End==3)Mask|=Bit(Notice);
            if(End==4)Mask|=Bit(SecondCup)|Bit(Welcome);
            Perform(Seconds,Dt,Cut,Site,End,Mask);
            Show(Mask);
            if(Cut||Previous!=End){
                Bread->SetIntensity(End==1?1860.f:0.f);
                Tea->SetIntensity(End==4?547.f:0.f);
            }
            Last=Seconds;Choice=Key;Previous=End;
        }
    };
}
