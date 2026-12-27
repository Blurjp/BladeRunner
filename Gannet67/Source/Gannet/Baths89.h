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

// Argent Baths. Centimetres from the East Quay datum. The deck, both
// landings and the sill inside the lift share the pawn's walking plane.
namespace Baths89
{
    inline FVector Origin(){return FVector(13860.,-183.,0.);}
    inline void Frame(int Site,bool Clean,FVector& Eye,FVector& Target,float& Fov)
    {
        const double Centres[]={21600.,22500.,24800.,22500.,24800.,24100.};
        const int Bay=FMath::Clamp(Site,0,5);
        const bool Staff=Bay==1||Bay==4;
        const double Side=Bay==0?-1.:1.;
        const double H=Bay==3||Bay==4?440.:0.;
        const FVector Mark(Centres[Bay],Bay==0?176.:-1165.,118.+H);
        // Room for the conversation panel on the right. In the clear
        // view, stay on axis with the comb and the pressure gauge.
        Target=Origin()+Mark+FVector(Clean?0.:Side*82.,0.,Staff?11.:Bay==2?23.:0.);
        const double Distance=Staff?243.:Bay==5?321.:Bay==3?269.:Bay==2?254.:218.;
        Eye=Target+FVector(0.,Side*Distance,Bay==1?44.:18.);
        Fov=Clean?(Staff?56.f:62.f):84.f;
    }

    class Scene
    {
        enum Group { Deck, House, Car, Display0, Display1,
                     DoorG0, DoorG1, DoorG2, DoorG3, DoorG4, DoorG5,
                     DoorU0, DoorU1, DoorU2, DoorU3, DoorU4, DoorU5,
                     DoorC0, DoorC1, DoorC2, DoorC3, DoorC4, DoorC5,
                     Rain, Reflection, SteamA, SteamB, LampLine,
                     Key0, Key1, Key2, Needle, Marker,
                     Linen, Receipt, Tally, Shutter, Hot, Vapour, Hanging,
                     Dora, DoraHead, DoraLid, DoraHand, Tomas, TomasHead, TomasLid, TomasHand,
                     GroupCount };
        static_assert(GroupCount<=64,"One visibility bit per scene group");
        enum Tone { Ink, Carbon, Lead, Zinc, Sea, Pine, Jade, Mist, Stone, Cream,
                    White, Oak, Cedar, Walnut, Tan, Copper, Brass, Gold, Rust, Red,
                    Indigo, Blue, Claret, Rose, Ice, Amber, Vermilion, Aqua, Orange,
                    Ebony, Umber, Mahogany, Porcelain, Ochre, Coral, Silver,
                    Chestnut, Heather, Slicker, Wax, Wool, Oilskin, Beacon, Water, Azure, Lilac, Lime, Iris, Honey, Buff, Celadon, Tile, FinishCount };
        enum Shape { Brick, Cylinder, Ball, ShapeCount };
        USceneComponent* Nodes[GroupCount]{};
        UPointLightComponent *KeyLamp=nullptr,*ReturnLamp=nullptr;
        uint64 Shown=0;
        double Last=-1.,Look[2]{},Tuning=-1.,Raised=0.;
        int Choice=-1,Previous=-1;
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
            Group Base=Deck;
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
                {.211f,.382f,.351f},{.129f,.237f,.251f}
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
                    Batch->SetCastShadow((G==Deck||G==House)&&(T==Carbon||T==Oak||T==Pine));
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

        static void Promenade(Workshop& W)
        {
            W.Box(Indigo,{23500.,0.,-39.},{4600.,290.,64.});
            W.Box(Carbon,{23500.,0.,-101.},{4598.,179.,71.});
            W.Box(Water,{24380.,-169.,-207.},{5000.,5900.,124.});
            for(int J=0;J<41;++J){
                const double X=21949.+109.*J;
                for(int I=0;I<7;++I){
                    const double A=17.*std::cos(J*11.3+I*5.74);
                    W.Add(Reflection,I==0&&J%6==0?Ice:I%3?Jade:Sea,
                          {X+A,248.+I*54.,-144.14},{96.+A,22.-I,2.11},FRotator(0.,A*.34,0.),Ball);
                }
            }
            for(int I=0;I<92;++I){
                const double X=21225.+50.*I;
                W.Box(I%9?Tile:Lead,{X,0.,-3.5},{49.61,289.,7.});
                W.Box(I%2?Brass:Stone,{X,110.,.17},{27.,6.,.34});
                if(I%9==1){
                    W.Post(Sea,{X,0.,-142.},88.,245.);
                    W.Box(Carbon,{X,0.,-94.},{81.,310.,17.});
                    W.Rod(Lead,{X,0.,-201.},{X,135.,-97.},16.);
                }
            }
            W.Box(Copper,{23500.,128.,.21},{4597.,3.,.42});
            W.Box(Copper,{23500.,-128.,.21},{4597.,3.,.42});
            for(double S:{-1.,1.}){
                for(int I=0;I<46;++I){
                    const double X=21250.+100.*I;
                    if(S<0.&&std::abs(X-22500.)<100.)continue;
                    if(S>0.&&std::abs(X-21600.)<100.)continue;
                    W.Box(Indigo,{X,S*141.,53.},{7.,7.,106.});
                    W.Box(Zinc,{X,S*141.,74.},{100.,4.,4.});
                    W.Box(Sea,{X,S*141.,33.},{100.,5.,6.});
                    W.Box(Brass,{X,S*141.,107.},{100.,7.,5.});
                    if(I%4==0)
                        W.Add(LampLine,Mist,{X,S*136.,82.},{37.,3.,7.});
                }
            }
            W.Box(Sea,{25800.,0.,56.},{8.,290.,112.});
            W.Box(Brass,{25795.,0.,105.},{3.,284.,7.});
            for(double X:{21337.,21859.,22847.,23499.,24211.,24931.,25617.}){
                W.Post(Indigo,{X,141.,142.},12.,321.);
                W.Post(Copper,{X,141.,90.},16.,52.);
                W.Post(Carbon,{X,141.,300.},44.,12.);
                W.Post(Ice,{X,141.,348.},27.,88.);
                W.Post(Lead,{X,141.,393.},39.,7.);
                W.Post(Brass,{X,141.,401.},21.,11.);
                for(double S:{-1.,1.})W.Post(Sea,{X+S*15.,141.,348.},4.,89.);
                W.Lamp({X,71.,315.},{.43f,.73f,1.f},1764.f,507.f);
            }
            for(int J=0;J<6;++J){
                const double X=22200.+J*543.;
                W.Box(Carbon,{X,-634.,-111.},{127.,997.,92.});
                W.Post(Sea,{X,-211.,-153.},83.,302.);
                W.Post(Sea,{X,-1088.,-153.},83.,302.);
            }
        }

        // A fan of brass rays lies over the black stone lintel. The central
        // keystone repeats in miniature in the service lift and towel hatch.
        static void Sunburst(Workshop& W,double X,double Y,double H,double R)
        {
            for(int I=0;I<13;++I){
                const double A=.2617993878*I;
                const double U=R*std::cos(A),V=R*std::sin(A);
                const double T=I%2?.74:1.;
                W.Rod(I%2?Copper:Brass,{X+.18*U,Y,H+.18*V},{X+T*U,Y,H+T*V},R*.042);
            }
            W.Coin(W.Base,Brass,{X,Y,H},R*.51,R*.1);
            W.Coin(W.Base,Amber,{X,Y+.067*R,H},R*.38,R*.08);
        }

        static void Entrance(Workshop& W)
        {
            W.Base=House;
            W.Box(Indigo,{23600.,-157.,886.},{3244.,63.,61.});
            W.Box(Copper,{23600.,-123.,891.},{3249.,9.,12.});
            W.Box(Sea,{23600.,-205.,925.},{3195.,156.,36.});
            W.Box(Cream,{23600.,-158.,937.},{3201.,13.,7.});
            for(int J=0;J<7;++J){
                const double X=22200.+475.*J;
                W.Box(Lead,{X,-311.,935.},{213.,159.,115.});
                W.Post(Carbon,{X,-311.,1004.},121.,21.);
                W.Post(Brass,{X,-311.,1017.},93.,9.);
            }
            W.Box(Indigo,{22500.,-135.,661.},{558.,32.,479.});
            for(double S:{-1.,1.}){
                for(int J=0;J<3;++J){
                    const double X=22500.+S*(142.+J*35.);
                    W.Box(J%2?Zinc:Tile,{X,-161.,423.},{35.,38.,890.-J*94.});
                    W.Box(Gold,{X,-138.,448.},{7.,6.,806.-J*107.});
                    W.Box(Brass,{22500.+S*(107.+J*8.),-158.,142.},{8.,39.,284.});
                }
                W.Box(Sea,{22500.+S*110.,-160.,133.},{19.,52.,266.});
                W.Box(Amber,{22500.+S*117.,-180.,133.},{7.,11.,253.});
            }
            W.Box(Indigo,{22500.,-59.,295.},{598.,262.,37.});
            W.Box(Brass,{22500.,73.,295.},{603.,7.,11.});
            W.Box(Cream,{22500.,-58.,276.},{534.,219.,4.});
            W.Box(Sea,{22500.,-125.,393.},{671.,72.,161.});
            W.Box(Copper,{22500.,-86.,396.},{665.,14.,144.});
            W.Box(Carbon,{22500.,-78.,396.},{651.,7.,131.});
            W.Label(House,{22500.,-73.,412.},TEXT("ARGENT BATHS"),66.f,90.);
            W.Label(House,{22500.,-73.,353.},TEXT("M U N I C I P A L     /     1 9 3 1"),21.f,90.);
            Sunburst(W,22500.,-104.,577.,155.);
            W.Box(Sea,{22500.,-102.,540.},{363.,19.,36.});
            W.Box(Cream,{22500.,-89.,540.},{339.,8.,7.});
            W.Box(Pine,{22500.,-150.,255.},{200.,38.,42.});
            W.Label(House,{22500.,-130.,254.},TEXT("NIGHT ENTRY"),18.93f,90.);
            W.Lamp({22500.,-17.,249.},{1.f,.663f,.354f},2971.f,427.f);
        }

        static void BathsPool(Workshop& W)
        {
            // A disused second basin west of the public gallery. The glass
            // wall is sealed. The water and the foot of the pool stay well
            // beyond the player's walking area.
            W.Box(Lead,{21600.,-665.,-142.},{800.,1048.,41.});
            W.Box(Sea,{21600.,-665.,-112.},{765.,1005.,21.});
            W.Box(Jade,{21600.,-665.,-51.},{602.,841.,107.});
            W.Box(Tile,{21600.,-665.,4.},{598.,837.,3.});
            for(int I=0;I<25;++I){
                const double X=21312.+24.*I;
                for(int J=0;J<6;++J){
                    const double A=std::sin(7.54*I+4.72*J);
                    W.Add(Reflection,I%5==1?Mist:A>0.?Jade:Pine,
                          {X,-1001.+J*126.+A*35.,6.23},{24.+9.*A,126.+49.*A,1.86},FRotator(0.,3.*A,0.),Ball);
                }
            }
            for(double S:{-1.,1.}){
                W.Box(Tile,{21600.+S*350.,-665.,1.},{100.,1048.,83.});
                W.Box(Cream,{21600.+S*306.,-665.,42.},{22.,853.,8.});
                W.Box(White,{21600.,-665.+S*476.,1.},{606.,106.,81.});
                W.Box(Sea,{21600.,-665.+S*516.,421.},{800.,22.,909.});
                W.Box(Brass,{21600.,-665.+S*496.,244.},{790.,25.,12.});
                W.Box(Mist,{21600.,-665.+S*498.,299.},{790.,19.,76.});
                W.Box(Copper,{21600.,-665.+S*492.,737.},{790.,19.,18.});
                for(int I=0;I<17;++I)
                    W.Box(Sea,{21312.+36.*I,-665.+S*470.,42.31},{1.,105.,1.2});
            }
            W.Box(Indigo,{21205.,-665.,413.},{15.,1052.,932.});
            W.Box(Sea,{21600.,-665.,875.},{799.,1048.,23.});
            W.Box(Celadon,{21217.,-665.,155.},{14.,1024.,254.});
            W.Box(Zinc,{21231.,-665.,271.},{18.,1019.,22.});
            for(int J=0;J<6;++J){
                const double Y=-248.-168.*J;
                W.Box(Mist,{21223.,Y,516.},{16.,142.,353.});
                W.Box(Lead,{21230.,Y,519.},{11.,5.,350.});
                W.Box(Lead,{21230.,Y,621.},{11.,147.,5.});
                W.Box(Cream,{21225.,Y,707.},{14.,142.,16.});
                W.Box(Brass,{21234.,Y,106.},{21.,42.,39.});
                W.Box(Ice,{21246.,Y,106.},{7.,33.,28.});
                W.Rod(Copper,{21217.,Y,541.},{21476.,Y,862.},16.);
                W.Rod(Lead,{21223.,Y,662.},{21752.,Y,859.},9.);
                W.Rod(Sea,{21200.,Y,851.},{22000.,Y,851.},21.);
                W.Rod(Copper,{21994.,Y,598.},{21778.,Y,864.},11.);
                W.Post(Copper,{21600.,Y,689.},4.,305.);
                W.Post(Lead,{21600.,Y,533.},88.,19.);
                W.Post(Cream,{21600.,Y,517.},71.,12.);
            }
            for(int J=0;J<12;++J){
                const double X=21426.+std::fmod(J*223.1,391.);
                const double Y=-315.-std::fmod(418.71*J,658.);
                W.Pane(J%2?SteamA:SteamB,{X,Y,82.+54.*(J%3)},
                       {238.+17.*(J%4),249.,126.+J*7.},true);
            }
            for(double Y:{-345.,-655.,-972.}){
                W.Lamp({21646.,Y,148.},{.161f,.834f,1.f},2970.f,431.f);
                W.Lamp({21600.,Y,494.},{.716f,.791f,1.f},2491.f,460.f);
            }
            for(double S:{-1.,1.}){
                W.Post(Brass,{21933.,-478.+S*28.,95.},5.,104.);
                W.Post(Brass,{21849.,-478.+S*28.,75.},5.,144.);
                W.Rod(Brass,{21849.,-478.+S*28.,145.},{21933.,-478.+S*28.,145.},6.);
            }
            for(int J=0;J<4;++J)
                W.Box(Stone,{21849.,-478.,9.+25.*J},{15.,54.,5.});
        }

        static void Arch(Workshop& W,double X)
        {
            // The opening is 300 cm across up to 256 cm above each floor.
            W.Box(Tile,{X,-325.,217.},{18.,350.,433.});
            W.Box(Tile,{X,-998.,217.},{18.,396.,433.});
            W.Box(Tile,{X,-650.,347.},{18.,300.,175.});
            for(double S:{-1.,1.}){
                const double D=-650.+S*160.;
                W.Box(Lead,{X,D,148.},{43.,20.,297.});
                W.Box(Copper,{X,D,152.},{48.,7.,283.});
                W.Box(Amber,{X,D,60.},{49.,14.,14.});
                W.Box(Brass,{X,D,231.},{49.,18.,13.});
                W.Box(Indigo,{X,D,258.},{52.,34.,21.});
                for(double U:{-1.,1.}){
                    const double Y=S>0.?-317.:-982.;
                    W.Box(Mist,{X+U*11.,Y,104.},{5.,S>0.?307.:320.,164.});
                    W.Box(Cream,{X+U*14.,Y,183.},{4.,S>0.?307.:320.,14.});
                    W.Box(Copper,{X+U*16.,Y,172.},{5.,S>0.?307.:320.,4.});
                    for(int J=0;J<7;++J)
                        W.Box(Tile,{X+U*14.,Y-130.+J*42.,99.},{1.,1.45,151.});
                    W.Box(Pine,{X+U*12.,Y,276.},{7.,235.,133.});
                    W.Coin(House,Gold,{X+U*17.,Y,276.},89.,6.,true);
                    W.Coin(House,Sea,{X+U*21.,Y,276.},84.,5.,true);
                    for(int J=0;J<5;++J)
                        W.Box(J%2?White:Gold,{X+U*24.,Y,248.+J*14.},
                              {2.,J%4==0?35.:56.,5.});
                }
            }
            W.Box(Lead,{X,-650.,301.},{39.,307.,89.});
            W.Box(Amber,{X,-650.,255.},{36.,305.,7.});
            W.Box(Copper,{X,-650.,316.},{47.,355.,11.});
            for(int I=-4;I<=4;++I)
                W.Box(I%2?Brass:Cream,{X,-650.+I*31.,287.},{43.,17.,27.-3.*std::abs(I)});
        }

        static void Storey(Workshop& W,int Floor)
        {
            W.Base=House;
            W.Offset={0.,0.,440.*Floor};
            W.Box(Floor?Lead:Tile,{23600.,-672.5,-13.},{3200.,1055.,26.});
            // Grout lines, a brass threshold and a mosaic path spanning
            // all three rooms. Inlays below a centimetre stay flush.
            for(int I=0;I<64;++I)
                W.Box(Floor?Tile:Mist,{22025.+50.*I,-674.,.091},{.72,1018.,.18});
            for(int I=0;I<21;++I)
                W.Box(Floor?Tile:Mist,{23600.,-168.-50.*I,.11},{3179.,.67,.22});
            for(double X:{22500.,23600.,24800.}){
                W.Box(Sea,{X,-664.,.19},{197.,1011.,.32});
                for(double S:{-1.,1.}){
                    W.Box(Brass,{X+87.*S,-665.,.36},{4.,1008.,.27});
                    W.Box(Mist,{X+79.*S,-665.,.35},{6.,1008.,.24});
                }
            }
            W.Box(Floor?Indigo:Pine,{23600.,-650.,.42},{3140.,214.,.28});
            for(double S:{-1.,1.}){
                W.Box(Brass,{23600.,-650.+S*92.,.61},{3142.,4.,.25});
                W.Box(Mist,{23600.,-650.+S*85.,.61},{3140.,5.,.25});
            }
            for(int I=0;I<59;++I)
                W.Box(I%2?Celadon:Stone,{22121.+51.*I,-650.,.67},{14.,14.,.23},FRotator(0.,45.,0.));
            for(double X:{22500.,23600.,24800.}){
                W.Post(Brass,{X,-650.,.75},149.,.14);
                W.Post(Indigo,{X,-650.,.84},141.,.17);
                for(int J=0;J<12;++J){
                    const double A=.5235987756*J;
                    W.Box(J%2?Gold:Mist,{X+43.*std::cos(A),-650.+43.*std::sin(A),.97},
                          {29.,8.,.26},FRotator(0.,J*30.,0.));
                }
                W.Post(Cream,{X,-650.,1.05},43.,.22);
            }

            // Front gallery, ground-level opening and stepped window bays.
            W.Box(Indigo,{23600.,-154.,380.},{3200.,17.,84.});
            W.Box(Cream,{23600.,-149.,339.},{3201.,37.,15.});
            W.Box(Brass,{23600.,-142.,326.},{3201.,19.,6.});
            for(int J=0;J<16;++J){
                if(!Floor&&J==2)continue;
                const double X=22100.+200.*J;
                W.Box(Sea,{X,-154.,54.},{200.,18.,108.});
                W.Box(Zinc,{X,-167.,98.},{200.,23.,17.});
                W.Box(Cream,{X,-169.,19.},{200.,9.,25.});
                W.Box(Lead,{X,-149.,213.},{8.,13.,224.});
                W.Box(Lead,{X,-150.,268.},{200.,17.,8.});
                W.Box(Lead,{X-93.,-155.,216.},{13.,23.,224.});
                W.Box(Lead,{X+93.,-155.,216.},{13.,23.,224.});
                W.Box(Copper,{X,-139.,215.},{4.,9.,222.});
                W.Pane(House,{X,-150.,218.},{178.,1.1,215.});
                for(int K=0;K<6;++K)
                    W.Add(Rain,K%3?Mist:Zinc,{X-79.+K*29.,-148.92,144.+std::fmod(K*65.+J*129.6,144.)},
                          {.71,.73,13.+K*3.},FRotator(3.,0.,0.),Ball);
            }
            W.Box(Cream,{22500.,-148.,294.},{200.,29.,77.});
            W.Box(Sea,{22500.,-174.,286.},{199.,26.,69.});
            W.Label(House,{22500.,-188.,286.},Floor?TEXT("SERVICE"):TEXT("EXIT"),21.f);

            // A continuous west-facing window overlooks the pool hall.
            W.Box(Sea,{22008.,-672.,57.},{16.,1054.,114.});
            W.Box(Cream,{22017.,-672.,111.},{29.,1054.,18.});
            W.Box(Indigo,{22008.,-672.,382.},{16.,1054.,89.});
            W.Pane(House,{22008.,-673.,227.},{1.41,1031.,227.});
            for(int I=0;I<11;++I){
                const double Y=-157.-102.*I;
                W.Box(Lead,{22008.,Y,226.},{18.,8.,247.});
                W.Box(Copper,{22018.,Y,225.},{5.,4.,238.});
            }
            W.Box(Brass,{22008.,-670.,305.},{22.,1052.,8.});
            W.Box(Indigo,{25191.,-672.,216.},{18.,1054.,432.});
            for(int I=0;I<8;++I){
                const double Y=-218.-129.*I;
                W.Box(Floor?Pine:Tile,{25175.,Y,179.},{15.,122.,326.});
                W.Box(Brass,{25166.,Y,291.},{5.,96.,9.});
                W.Box(Amber,{25166.,Y,265.},{7.,91.,5.});
                W.Box(Lead,{25169.,Y,48.},{8.,117.,15.});
                for(int J=0;J<4;++J)
                    W.Box(Zinc,{25166.,Y,140.+J*11.},{4.,49.,6.});
            }

            W.Box(Floor?Indigo:Pine,{22725.,-1191.,215.},{1450.,18.,432.});
            W.Box(Floor?Indigo:Pine,{24475.,-1191.,215.},{1450.,18.,432.});
            for(double X:{22230.,22860.,23127.,23925.,24300.,24557.,25068.}){
                W.Box(Lead,{X,-1177.,210.},{16.,16.,422.});
                W.Box(Brass,{X,-1166.,183.},{4.,7.,351.});
                W.Post(Lead,{X,-1167.,361.},41.,9.);
                W.Post(Cream,{X,-1167.,332.},29.,49.);
            }
            Arch(W,23200.);Arch(W,24400.);
            for(int J=0;J<4;++J){
                const double X=22370.+802.*J;
                W.Box(Lead,{X,-673.,399.},{24.,1036.,32.});
                W.Box(Brass,{X,-673.,381.},{11.,1029.,6.});
                W.Post(Brass,{X,-640.,365.},7.,45.);
                W.Post(Carbon,{X,-640.,338.},131.,14.);
                W.Post(Amber,{X,-640.,319.},109.,27.);
                W.Post(Brass,{X,-640.,303.},114.,8.);
                W.Post(Cream,{X,-640.,292.},77.,15.);
                W.Lamp({X,-640.,247.},Floor?FLinearColor(.564f,.808f,1.f):
                       FLinearColor(1.f,.736f,.457f),3468.f,566.f);
            }
            for(int I=0;I<7;++I){
                const double Y=-277.-132.*I;
                W.Box(Sea,{23600.,Y,394.},{3171.,15.,31.});
                W.Box(Copper,{23600.,Y,375.},{3171.,7.,7.});
            }
            W.Offset=FVector::ZeroVector;
        }

        static void Lift(Workshop& W)
        {
            W.Base=House;
            W.Box(Lead,{23600.,-1496.,433.},{300.,8.,910.});
            W.Box(Carbon,{23600.,-1343.,887.},{300.,316.,36.});
            W.Box(Sea,{23600.,-1347.,-68.},{300.,306.,42.});
            W.Box(Indigo,{23600.,-671.,875.},{3199.,1052.,39.});
            for(double S:{-1.,1.}){
                W.Box(Indigo,{23600.+S*146.,-1341.,433.},{8.,302.,902.});
                W.Box(Brass,{23600.+S*141.,-1350.,426.},{2.,19.,838.});
            }

            // Three nested 33 cm blades per side fit inside the jambs.
            // The car has a second set of doors that travel with the floor.
            for(int I=0;I<3;++I){
                const bool Cabin=I==2;
                W.Offset={0.,0.,I==1?440.:0.};
                for(double S:{-1.,1.}){
                    for(int K=0;K<3;++K){
                        const Group Leaf=Group(DoorG0+6*I+2*K+(S>0.?1:0));
                        const double Y=(Cabin?-1206.:-1190.)-4.36*K;
                        const double Front=Cabin?-1.:1.;
                        W.Add(Leaf,Cabin?Tile:Zinc,{0.,Y,121.},{33.344,2.81,242.});
                        W.Add(Leaf,Cabin?Indigo:Pine,{0.,Y+1.62*Front,132.},{29.,.61,171.});
                        W.Add(Leaf,Lead,{0.,Y+1.74*Front,29.},{29.,.81,7.});
                        W.Add(Leaf,Brass,{0.,Y+2.13*Front,134.},{2.,.61,137.});
                        if(K==0)W.Add(Leaf,Ice,{-S*14.,Y+2.38*Front,132.},{1.96,.34,168.});
                    }
                }
                if(Cabin)continue;
                const Group Active=Group(Display0+I);
                W.Box(Indigo,{23600.,-1193.,333.},{300.,16.,180.});
                W.Box(Brass,{23600.,-1180.,319.},{292.,12.,141.});
                W.Box(Sea,{23600.,-1173.,319.},{282.,7.,132.});
                W.Label(House,{23600.,-1168.,325.},TEXT("SERVICE LIFT"),26.f,90.);
                W.Label(House,{23600.,-1168.,283.},I?TEXT("1    SERVICE"):TEXT("G    BATHS"),17.f,90.);
                Sunburst(W,23600.,-1167.,347.,31.);
                W.Add(Active,Aqua,{23600.,-1165.,259.},{208.,6.,6.});
                W.Box(Brass,{23600.,-1199.,-.43},{208.,26.,1.66});
                W.Box(Amber,{23600.,-1189.,.51},{197.,3.,.36});
                for(double S:{-1.,1.}){
                    const double X=23600.+S*124.;
                    W.Box(Sea,{X,-1176.,124.},{48.,18.,248.});
                    W.Box(Brass,{X,-1164.,125.},{39.,9.,232.});
                    W.Box(Indigo,{X,-1159.,132.},{30.,6.,169.});
                    W.Box(Copper,{X,-1154.,132.},{4.,5.,149.});
                }
                W.Box(Carbon,{23724.,-1151.,118.},{24.,8.,56.});
                W.Coin(House,Brass,{23724.,-1146.,116.},18.,5.);
                W.Coin(House,Pine,{23724.,-1143.,116.},12.,2.);
                W.Coin(Active,Ice,{23724.,-1141.,116.},11.,3.);
                W.Label(House,{23724.,-1146.,136.},TEXT("CALL"),6.19f,90.);
                W.Lamp({23600.,-1083.,232.},{.297f,.726f,.945f},989.f,254.f);
            }

            W.Base=Car;
            W.Box(Carbon,{23600.,-1350.,-11.},{278.,280.,22.});
            W.Box(Sea,{23600.,-1352.,.18},{267.,263.,.36});
            W.Box(Lead,{23600.,-1350.,295.},{278.,280.,21.});
            W.Box(Cream,{23600.,-1350.,278.},{197.,203.,17.});
            W.Box(Sea,{23600.,-1488.,144.},{268.,6.,288.});
            W.Box(Brass,{23600.,-1484.,166.},{222.,2.,143.});
            W.Box(Indigo,{23600.,-1482.,166.},{214.,2.,134.});
            W.Label(Car,{23600.,-1480.,185.},TEXT("1   /   LAUNDRY"),16.f,90.);
            W.Label(Car,{23600.,-1480.,148.},TEXT("G   /   BATHS"),16.f,90.);
            W.Box(Pine,{23600.,-1221.,263.},{268.,12.,41.});
            W.Label(Car,{23600.,-1228.,262.},TEXT("STAND CLEAR"),14.3f);
            for(double S:{-1.,1.}){
                const double X=23600.+S*135.;
                W.Box(Sea,{X,-1351.,140.},{6.,269.,280.});
                W.Box(Brass,{X-S*2.,-1351.,98.},{8.,240.,5.});
                W.Box(Copper,{X-S*2.,-1351.,233.},{6.,241.,6.});
                for(int K=0;K<6;++K)
                    W.Box(Celadon,{X-S*3.,-1249.-41.*K,169.},{5.,35.,113.});
                W.Box(Carbon,{23600.+S*118.,-1220.,127.},{36.,7.,253.});
                W.Box(Brass,{23600.+S*118.,-1226.,127.},{29.,6.,174.});
                for(int J=0;J<2;++J)
                    W.Coin(Car,Indigo,{23600.+S*118.,-1227.,113.+34.*J},17.,6.);
            }
            W.Lamp({23600.,-1363.,224.},{.892f,.819f,.681f},1347.f,282.f);
            W.Base=House;
        }

        static void Switchboard(Workshop& W)
        {
            W.Base=Deck;
            W.Offset={21600.,0.,0.};
            W.Box(Indigo,{0.,210.,113.},{192.,18.,256.});
            W.Box(Pine,{0.,194.,112.},{177.,21.,222.});
            W.Box(Lead,{0.,182.,115.},{158.,5.,126.});
            W.Box(Brass,{0.,179.,115.},{151.,3.,119.});
            W.Box(Carbon,{0.,176.,115.},{144.,4.,112.});
            W.Box(Sea,{0.,179.,207.},{188.,31.,43.});
            W.Label(Deck,{0.,162.,208.},TEXT("ARGENT BATHS"),15.f);
            W.Box(Brass,{0.,156.,244.},{261.,138.,15.});
            W.Box(Indigo,{0.,158.,252.},{270.,145.,11.});
            W.Box(Cream,{0.,149.,237.},{175.,79.,4.});
            W.Box(Lead,{0.,176.,65.},{186.,49.,13.});
            W.Box(Copper,{0.,150.,65.},{191.,5.,6.});
            for(double S:{-1.,1.}){
                W.Post(Lead,{91.*S,165.,44.},14.,389.);
                W.Post(Brass,{91.*S,165.,131.},18.,17.);
                W.Box(Tile,{80.*S,174.,37.},{9.,49.,54.});
                W.Box(Sea,{80.*S,176.,122.},{8.,47.,109.});
            }
            W.Box(Sea,{14.,172.,158.},{93.,5.,19.});
            W.Label(Deck,{14.,168.,159.},TEXT("SWITCHBOARD"),8.67f);
            for(int J=0;J<5;++J){
                for(int I=0;I<7;++I){
                    const double X=-25.+13.*I,H=86.+13.3*J;
                    W.Coin(Deck,Brass,{X,173.22,H},8.77,4.32);
                    W.Coin(Deck,(I+2*J)%11?Ink:Amber,{X,170.,H},5.91,2.65);
                }
            }
            W.Coin(Deck,Gold,{14.,167.,125.9},6.3,9.);
            W.Coin(Deck,Copper,{40.,167.,99.3},6.3,9.);
            W.Rod(Copper,{14.,162.,125.9},{22.,154.,92.},2.1);
            W.Rod(Copper,{22.,154.,92.},{33.,154.,91.},2.1);
            W.Rod(Copper,{33.,154.,91.},{40.,162.,99.3},2.1);
            W.Box(Pine,{-52.,170.,121.},{29.,11.,86.});
            W.Box(Brass,{-52.,162.,139.},{27.,9.,5.});
            W.Rod(Claret,{-52.,159.,94.},{-52.,159.,149.},8.);
            for(double H:{94.,149.}){
                W.Orb(Red,{-52.,159.,H},{21.,21.,17.});
                W.Coin(Deck,Ink,{-52.,149.,H},15.,4.);
                W.Coin(Deck,Brass,{-52.,146.,H},9.,2.);
            }
            for(int J=0;J<29;++J){
                const double A=J*1.53;
                W.Rod(Ebony,{-67.+2.63*std::sin(A),159.+2.63*std::cos(A),92.-1.61*J},
                      {-67.+2.63*std::sin(A+1.53),159.+2.63*std::cos(A+1.53),90.39-1.61*J},1.79);
            }
            W.Rod(Ebony,{-67.,159.,92.},{-53.,159.,94.},2.4);
            W.Rod(Ebony,{-67.,159.,47.},{-56.,181.,43.},2.4);
            W.Lamp({0.,114.,195.},{1.f,.736f,.503f},475.f,201.f);
            W.Offset=FVector::ZeroVector;
            W.Base=House;
        }

        static void Towel(Workshop& W,Group G,double X,double Y,double H,Tone T)
        {
            W.Add(G,T,{X,Y,H},{51.,24.,8.});
            W.Add(G,T,{X,Y+12.,H},{8.,8.,51.},FRotator(90.,0.,0.),Cylinder);
            W.Add(G,Cream,{X,Y+15.79,H-.41},{49.,1.,1.84});
            for(double S:{-1.,1.}){
                W.Add(G,Celadon,{X+S*19.,Y,H+4.08},{2.,24.,.39});
                W.Add(G,Celadon,{X+S*19.,Y+12.,H},{8.44,8.44,2.},FRotator(90.,0.,0.),Cylinder);
            }
        }

        static void Counter(Workshop& W,bool Upper)
        {
            W.Offset={Upper?24800.:22500.,-1165.,Upper?440.:0.};
            W.Box(Indigo,{0.,48.,43.},{323.,41.,86.});
            W.Box(Upper?Pine:Oak,{0.,68.,42.},{307.,6.,69.});
            W.Box(Brass,{0.,48.,89.},{328.,47.,6.});
            W.Box(Upper?Zinc:Cream,{0.,48.,95.},{335.,51.,6.});
            W.Box(Lead,{0.,71.,42.},{223.,4.,43.});
            W.Label(House,{0.,74.,43.},Upper?TEXT("PUMP ROOM"):TEXT("TOWEL COUNTER"),16.31f,90.);
            W.Box(Copper,{0.,-9.,225.},{329.,16.,71.});
            W.Box(Indigo,{0.,1.,225.},{321.,8.,64.});
            W.Label(House,{0.,7.,225.},Upper?TEXT("WATER PRESSURE"):TEXT("TOWELS"),25.f,90.);
            for(double S:{-1.,1.}){
                W.Box(Lead,{S*162.,2.,138.},{14.,24.,271.});
                W.Box(Brass,{S*162.,16.,148.},{9.,6.,233.});
                W.Box(Cream,{S*162.,21.,145.},{5.,7.,79.});
                W.Box(Copper,{S*125.,71.,42.},{4.,5.,68.});
            }
            W.Box(Sea,{0.,16.,264.},{338.,83.,14.});
            W.Box(Cream,{0.,37.,255.},{291.,28.,6.});
            W.Lamp({46.,107.,197.},Upper?FLinearColor(.63f,.854f,1.f):
                   FLinearColor(1.f,.762f,.561f),412.f,249.f);
            W.Lamp({-85.,108.,165.},Upper?FLinearColor(1.f,.693f,.381f):
                   FLinearColor(.677f,.837f,1.f),224.f,173.f);
            if(!Upper){
                for(double S:{-1.,1.}){
                    for(int J=0;J<3;++J){
                        const double H=111.+J*31.;
                        W.Box(Walnut,{117.*S,3.,H},{81.,41.,5.});
                        W.Box(Oak,{117.*S,24.,H},{83.,4.,8.});
                        for(int I=0;I<2;++I)
                            Towel(W,House,117.*S+2.*I,5.,H+7.+I*8.5,J==1?Stone:White);
                    }
                }
                for(int J=0;J<4;++J)
                    Towel(W,House,-39.+J*1.83,41.,102.+8.5*J,J==2?Cream:White);
                Towel(W,House,80.,53.,102.,White);
                // Rest the chipped comb against the folds. Two adjacent
                // teeth are missing, with one broken stub between them.
                W.Box(Slicker,{-34.,62.,116.},{45.,3.,6.},FRotator(0.,0.,-13.));
                W.Box(Wax,{-34.,63.61,117.},{42.,.58,1.03});
                for(int I=0;I<25;++I){
                    if(I==7||I==9)continue;
                    const double X=-55.+1.75*I;
                    const double Length=I==8?4.:I==10?9.1:12.47;
                    W.Rod(Slicker,{X,62.4,114.},{X,62.4+.31*Length,114.-Length},1.14);
                    W.Orb(Wax,{X,62.4+.31*Length,114.-Length},{1.23,1.33,1.32});
                }
                W.Post(Brass,{111.,51.,102.},27.,8.);
                W.Orb(Brass,{111.,51.,107.},{22.,22.,17.});
                W.Post(Indigo,{111.,51.,117.},4.,6.);
                W.Post(Gold,{111.,51.,121.},9.,3.);
            }
            W.Offset=FVector::ZeroVector;
        }

        static void Locker(Workshop& W)
        {
            W.Offset={24800.,-1165.,0.};
            W.Box(Lead,{0.,9.,109.},{353.,48.,218.});
            W.Box(Brass,{0.,13.,217.},{361.,62.,9.});
            W.Box(Carbon,{0.,11.,239.},{288.,33.,41.});
            W.Label(House,{0.,30.,239.},TEXT("CHANGING ROOM"),19.f,90.);
            for(int I=-2;I<=2;++I){
                if(I==0)continue;
                const double X=68.*I;
                W.Box(I%2?Tile:Pine,{X,37.,106.},{66.,11.,201.});
                W.Box(Copper,{X,44.,163.},{28.,4.,16.});
                W.Label(House,{X,47.,163.},I<0?(I==-1?TEXT("13"):TEXT("12")):
                        (I==1?TEXT("15"):TEXT("16")),10.4f,90.);
                W.Box(Lead,{X-23.,44.,89.},{9.,7.,29.});
                W.Coin(House,Brass,{X-23.,49.,91.},7.,5.);
                for(int J=0;J<5;++J)
                    W.Box(Carbon,{X,43.,23.+J*5.},{45.,4.,2.5});
            }
            W.Box(Ebony,{0.,35.,105.},{68.,7.,200.});
            W.Box(Sea,{0.,39.,195.},{65.,4.,22.});
            W.Label(House,{0.,42.,195.},TEXT("14"),16.32f,90.);
            W.Box(Cream,{0.,47.,183.},{68.,14.,4.});
            W.Post(Brass,{0.,48.,174.},3.,17.);
            W.Rod(Brass,{-24.,48.,156.},{0.,48.,168.},3.);
            W.Rod(Brass,{24.,48.,156.},{0.,48.,168.},3.);
            W.Base=Hanging;
            W.Box(Indigo,{0.,49.,108.},{43.,18.,100.});
            W.Orb(Indigo,{0.,49.,153.},{54.,24.,21.});
            W.Box(Blue,{0.,58.,103.},{2.31,2.74,83.});
            for(double S:{-1.,1.}){
                W.Limb(Indigo,{22.*S,50.,154.},{28.*S,52.,120.},13.,15.,7.);
                W.Orb(Blue,{26.*S,54.,121.},{11.,12.,19.});
                W.Limb(Indigo,{28.*S,54.,121.},{S>0.?18.:-14.,62.,102.+S*9.},14.,13.,9.);
                W.Limb(Blue,{13.*S,57.,166.},{2.*S,62.,139.},10.,5.,3.);
                W.Box(Lead,{S*14.,59.,85.},{11.,2.,3.},FRotator(13.*S,0.,0.));
                W.Box(Blue,{S*14.,58.,61.},{14.,3.,5.});
            }
            W.Box(Wax,{18.,63.,108.},{16.,12.,14.},FRotator(-14.,0.,0.));
            W.Box(Slicker,{18.,69.,108.},{15.,3.,9.});
            for(int J=0;J<6;++J){
                const double X=11.71+2.3*J;
                W.Rod(Celadon,{X,70.72,104.},{X+1.,70.9,109.},.72);
            }
            W.Box(Blue,{-14.,62.,91.},{15.,12.,9.},FRotator(17.,0.,0.));
            for(int J=0;J<5;++J)
                W.Coin(Hanging,Brass,{2.,59.78,79.+J*13.3},2.54,1.83);
            W.Base=House;
            W.Lamp({3.,118.,154.},{.721f,.836f,1.f},483.f,219.f);
            W.Offset=FVector::ZeroVector;
        }

        static void HotWater(Workshop& W)
        {
            // Selector and pump are on the same circuit. The remote gauge
            // follows the setting even if the player exits mid-transition.
            W.Offset={22500.,-1165.,440.};
            W.Box(Lead,{0.,12.,106.},{301.,53.,212.});
            W.Box(Pine,{0.,41.,108.},{273.,11.,161.});
            W.Box(Carbon,{0.,49.,126.},{193.,7.,97.});
            W.Box(Brass,{0.,53.,129.},{188.,4.,85.});
            W.Box(Indigo,{0.,55.,129.},{181.,4.,79.});
            W.Box(Lead,{0.,38.,205.},{298.,37.,64.});
            W.Label(House,{0.,58.,205.},TEXT("TEMPERATURE"),21.18f,90.);
            W.Box(Lead,{0.,57.,151.},{148.,4.,11.});
            W.Box(Copper,{0.,61.,151.},{145.,4.,3.});
            W.Add(Marker,White,{0.,63.,151.},{19.,6.,9.});
            W.Box(Cream,{0.,49.,67.},{194.,19.,6.});
            for(int I=0;I<3;++I){
                const Group Key=Group(Key0+I);
                const Tone Colour=I==0?Ice:I==1?Amber:Vermilion;
                const double X=(I-1)*52.;
                W.Coin(House,Carbon,{X,58.,123.},39.,3.43);
                W.Coin(Key,Colour,{X,61.,123.},36.,5.69);
                W.Coin(Key,Brass,{X,65.,123.},29.,5.39);
                W.Coin(Key,Gold,{X,68.,123.},24.,3.13);
                W.Label(Key,{X,70.,123.},I==0?TEXT("COLD"):I==1?TEXT("WARM"):TEXT("HOT"),
                        6.99f,90.,FColor(31,30,19));
                for(int J=0;J<=I;++J)
                    W.Coin(Key,Carbon,{X+3.8*(J-I*.5),69.21,116.},1.67,1.7);
            }
            for(double S:{-1.,1.}){
                W.Post(Copper,{S*114.,51.,184.},21.,367.);
                for(int J=0;J<7;++J)
                    W.Post(Brass,{S*114.,51.,43.+51.*J},27.,11.);
                W.Rod(Copper,{S*114.,51.,360.},{S*214.,51.,360.},19.);
                W.Box(Zinc,{S*73.,55.,37.},{66.,22.,35.});
                for(int J=0;J<4;++J)
                    W.Box(Lead,{S*73.,65.,26.+J*7.},{51.,5.,4.});
            }
            W.Lamp({0.,116.,185.},{1.f,.741f,.521f},314.f,221.f);

            W.Offset={24800.,-1165.,440.};
            for(double S:{-1.,1.}){
                W.Post(Copper,{S*108.,14.,184.},24.,365.);
                W.Rod(Copper,{S*108.,14.,360.},{S*297.,14.,360.},21.);
                W.Rod(Brass,{S*108.,14.,122.},{S*108.,43.,122.},11.);
                for(int J=0;J<4;++J)
                    W.Post(Brass,{S*108.,14.,102.+54.*J},31.,11.);
                for(int J=0;J<14;++J){
                    const double A=.4487989505*J;
                    W.Rod(Rust,{108.*S+24.*std::sin(A),44.,122.+24.*std::cos(A)},
                          {108.*S+24.*std::sin(A+.4487989505),44.,122.+24.*std::cos(A+.4487989505)},4.);
                    if(J%2==0)
                        W.Rod(Rust,{108.*S,44.,122.},{108.*S+24.*std::sin(A),44.,122.+24.*std::cos(A)},3.);
                }
                W.Coin(House,Brass,{108.*S,44.,122.},8.,12.);
            }
            W.Box(Carbon,{-31.,45.,104.},{71.,41.,12.});
            W.Coin(House,Ink,{-31.,43.,133.},77.,29.);
            W.Coin(House,Brass,{-31.,58.,133.},74.,8.);
            W.Coin(House,White,{-31.,62.,133.},66.,4.);
            for(int I=0;I<29;++I){
                const double A=I*.14959965-2.094395;
                const double X=std::sin(A),Z=std::cos(A);
                const double R=I%4?27.8:23.66;
                W.Rod(I>=24?Rust:Carbon,{-31.+X*R,64.38,133.+Z*R},{-31.+31.68*X,64.38,133.+31.68*Z},1.36);
            }
            W.Label(House,{-31.,64.28,118.},TEXT("BAR"),6.1f,90.,FColor(40,38,32));
            W.Pane(House,{-31.,71.,133.},{56.,.92,57.});
            W.Coin(House,Carbon,{-31.,69.,133.},5.67,2.3);
            W.Offset=FVector::ZeroVector;
            W.Parts[Needle]->SetRelativeLocation({24769.,-1098.,573.});
            W.Add(Needle,Claret,{0.,0.,10.},{1.72,1.68,36.});
        }

        static void Returns(Workshop& W)
        {
            // A rolling steel shutter exposes a second, hot towel. The
            // clean fold, lamp and painted tally are distinct saved states.
            W.Offset={24100.,-1165.,0.};
            W.Box(Celadon,{0.,11.,124.},{269.,51.,241.});
            W.Box(Indigo,{0.,37.,127.},{254.,9.,222.});
            W.Box(Brass,{0.,42.,125.},{162.,7.,119.});
            W.Box(Ink,{0.,45.,125.},{152.,7.,111.});
            W.Box(Copper,{0.,49.,213.},{217.,11.,46.});
            W.Box(Sea,{0.,55.,213.},{211.,4.,39.});
            W.Label(House,{0.,58.,213.},TEXT("TOWEL RETURN"),20.4f,90.);
            W.Box(Tile,{0.,43.,56.},{177.,61.,25.});
            W.Box(Brass,{0.,72.,64.},{182.,4.,6.});
            W.Box(Pine,{0.,58.,111.},{151.,16.,16.});
            W.Box(Lead,{0.,54.,178.},{166.,17.,15.});
            for(double S:{-1.,1.}){
                W.Box(Copper,{S*78.,55.,124.},{7.,18.,109.});
                W.Box(Brass,{S*78.,65.,122.},{4.,3.,104.});
                W.Box(Cream,{S*104.,49.,126.},{29.,11.,96.});
            }
            W.Coin(House,Brass,{104.,57.,144.},24.,6.);
            W.Coin(House,Lead,{104.,61.,144.},19.,4.);
            W.Coin(Receipt,Amber,{104.,64.,144.},18.1,3.);
            for(int J=0;J<4;++J){
                const double X=-112.+J*5.13;
                W.Rod(Slicker,{X,55.,96.+J%2},{X+2.,55.,121.-J%3},2.44,Tally);
            }
            W.Rod(Slicker,{-115.,55.74,102.},{-93.,55.74,116.},2.83,Tally);
            Towel(W,Linen,0.,53.,73.,White);
            Towel(W,Linen,2.31,53.,81.23,White);
            for(int J=0;J<7;++J)
                W.Add(Shutter,J%2?Lead:Tile,{0.,56.,123.+J*7.11},{145.,9.,6.9});
            W.Add(Shutter,Zinc,{0.,61.,123.},{145.,4.,7.31});
            W.Add(Shutter,Gold,{0.,65.,125.},{47.,6.,5.});
            W.Coin(Shutter,Brass,{0.,61.,145.},28.,4.);
            W.Coin(Shutter,Sea,{0.,64.,145.},23.,4.);
            W.Add(Shutter,White,{0.,67.,145.},{14.,2.,3.81});
            Towel(W,Hot,2.,53.,123.,Cream);
            Towel(W,Hot,-1.,53.,131.5,White);
            W.Add(Hot,Amber,{0.,53.,159.},{122.,7.,4.});
            for(int J=0;J<6;++J)
                W.Pane(Vapour,{-21.+9.*J,64.,137.+11.*(J%2)},{21.,19.,23.+2.*J},true);
            W.Lamp({-87.,136.,193.},{.424f,.811f,1.f},482.f,227.f);
            W.Offset=FVector::ZeroVector;
        }

        static void Laundry(Workshop& W)
        {
            // Above the return hatch, the rear wall contains enamel drums,
            // a steam manifold and a continuous run of clean linen shelves.
            W.Offset={24100.,-1165.,440.};
            W.Box(Sea,{0.,9.,130.},{362.,49.,258.});
            W.Box(Lead,{0.,34.,221.},{341.,27.,49.});
            W.Label(House,{0.,49.,221.},TEXT("LINEN SERVICE"),20.f,90.);
            for(int I=0;I<3;++I){
                const double X=-111.+111.*I;
                W.Box(Cream,{X,41.,92.},{106.,23.,169.});
                W.Coin(House,Lead,{X,54.,87.},87.,8.);
                W.Coin(House,Silver,{X,59.,87.},77.,6.);
                W.Coin(House,Water,{X,63.,87.},66.,5.);
                W.Box(Indigo,{X,55.,151.},{79.,9.,25.});
                W.Coin(House,Brass,{X-22.,62.,151.},17.,7.);
                W.Box(Aqua,{X+14.,61.,151.},{32.,7.,7.});
                W.Box(Zinc,{X+39.,65.,86.},{12.,11.,21.});
                W.Rod(Mist,{X-22.,65.64,101.},{X-11.,65.64,112.},2.6);
                W.Post(Copper,{X,2.,308.},21.,173.);
                W.Post(Gold,{X,2.,289.},28.,23.);
            }
            W.Lamp({-33.,173.,263.},{1.f,.655f,.42f},1703.f,351.f);
            W.Offset=FVector::ZeroVector;
            for(int I=0;I<4;++I){
                const double X=22186.+I*74.;
                W.Box(Lead,{X,-1169.,560.},{74.,34.,241.});
                for(int J=0;J<5;++J){
                    const double H=467.+41.*J;
                    W.Box(Oak,{X,-1143.,H},{74.,34.,6.});
                    Towel(W,House,X,-1141.,H+7.,Stone);
                    Towel(W,House,X+2.,-1141.,H+15.5,White);
                    if((J+I)%3)Towel(W,House,X-3.,-1141.,H+24.,Cream);
                }
            }
            W.Box(Sea,{23600.,-173.,597.},{317.,37.,186.});
            W.Box(Brass,{23600.,-193.,597.},{304.,8.,171.});
            W.Box(Indigo,{23600.,-198.,597.},{291.,6.,157.});
            W.Label(House,{23600.,-202.,643.},TEXT("ARGENT BATHS"),24.f);
            W.Label(House,{23600.,-202.,597.},TEXT("TEMPERATURE    /    WEST"),15.f);
            W.Label(House,{23600.,-202.,555.},TEXT("PUMP ROOM    /    EAST"),15.f);
        }

        static void Portrait(Workshop& W,bool Attendant)
        {
            const Tone Skin=Attendant?Porcelain:Honey;
            const Tone Shade=Attendant?Ochre:Buff;
            const Tone Hair=Attendant?Silver:Ebony;
            const Group Lids=Attendant?DoraLid:TomasLid;
            const double Width=Attendant?15.49:16.72;
            W.Orb(Skin,{0.,1.42,13.28},{Width,19.17,21.47},FRotator(0.,0.,-6.));
            W.Orb(Skin,{0.,5.12,7.22},{Width-(Attendant?2.89:1.21),10.94,11.91},FRotator(0.,0.,-14.));
            W.Orb(Skin,{0.,8.3,3.57},{Attendant?5.73:7.63,4.63,4.11});
            W.Orb(Skin,{0.,8.66,6.23},{8.4,4.55,5.81});
            // Nasal bridge, the rounded tip and columella.
            W.Limb(Skin,{0.,10.4,13.36},{0.,12.08,9.25},2.37,2.13,1.13);
            W.Orb(Skin,{0.,12.15,9.02},{Attendant?2.89:2.97,2.96,2.58});
            W.Orb(Shade,{0.,11.79,8.31},{1.05,1.79,1.28});
            for(double S:{-1.,1.}){
                W.Orb(Skin,{3.51*S,8.16,9.61},{6.35,4.98,6.66},FRotator(S*17.,0.,0.));
                W.Orb(Skin,{1.58*S,11.32,8.72},{Attendant?1.61:1.84,2.27,1.74});
                W.Orb(Shade,{1.26*S,12.38,8.38},{1.25,.46,.57},FRotator(16.*S,0.,0.));
                W.Orb(Skin,{7.39*S,1.7,10.42},{2.25,3.86,5.82},FRotator(0.,0.,-14.));
                W.Orb(Shade,{8.42*S,1.95,10.78},{.51,2.23,3.74});
                if(Attendant)W.Orb(Cream,{7.83*S,2.96,8.18},{1.27,1.24,1.38});
                // Sculpted orbital planes and a recessed iris under the brow.
                const double E=3.31*S;
                W.Orb(Shade,{E,9.96,12.54},{4.61,1.51,2.38},FRotator(4.*S,0.,0.));
                W.Orb(Cream,{E,10.6,12.55},{3.42,.91,Attendant?1.03:1.39},FRotator((Attendant?8.:3.)*S,0.,0.));
                W.Orb(Attendant?Mahogany:Ebony,{E,10.96,12.59},{1.13,.43,1.11});
                W.Orb(Ebony,{E,11.14,12.61},{.72,.24,.89});
                W.Orb(Cream,{E-.21,11.27,12.84},{.21,.11,.19});
                W.Orb(Skin,{E,10.48,11.54},{4.14,1.24,1.14},FRotator(-6.*S,0.,0.));
                W.Orb(Skin,{E,10.55,13.48},{4.25,1.35,1.35},FRotator(4.*S,0.,0.));
                W.Orb(Shade,{E,11.03,13.03},{3.25,.44,.29},FRotator(4.*S,0.,0.));
                W.Limb(Attendant?Lead:Ebony,{1.24*S,10.69,14.05},{4.18*S,10.31,14.47+S*.37},.76,.74,.66);
                W.Limb(Attendant?Lead:Ebony,{4.18*S,10.31,14.58},{5.93*S,9.08,13.9},.61,.47,.56);
                W.Add(Lids,Skin,{E,11.21,12.53},{3.95,.98,1.88},FRotator(4.*S,0.,0.),Ball);
                W.Add(Lids,Shade,{E,11.68,12.37},{3.1,.27,.29},FRotator(4.*S,0.,0.),Ball);
                // Lip corners, cupid's bow and the small hollows of the cheeks.
                const double Corner=Attendant?5.81-.12*S:5.93+.17*S;
                W.Limb(Attendant?Coral:Mahogany,{.41*S,11.,6.19},{2.91*S,10.04,Corner},.94,.69,.68);
                W.Limb(Shade,{2.51*S,10.38,8.16},{3.48*S,9.57,6.13},.25,.21,.37);
                if(Attendant){
                    W.Orb(Ochre,{5.18*S,9.49,11.7},{1.95,.35,.23},FRotator(-27.*S,0.,0.));
                    W.Orb(Ochre,{5.24*S,9.43,12.33},{2.07,.33,.19},FRotator(-9.*S,0.,0.));
                }
            }
            W.Orb(Attendant?Coral:Mahogany,{0.,10.79,5.37},{4.67,1.13,.88});
            W.Orb(Ebony,{0.,11.24,5.83},{4.96,.51,.29});
            W.Orb(Attendant?Ochre:Honey,{0.,11.36,5.43},{1.78,.17,.24});
            W.Orb(Hair,{0.,-2.44,14.63},{Width+1.46,15.,20.27});
            if(Attendant){
                // Pearl curls, a rolled chignon, a fine pair of round
                // spectacles and a chain tucked into the uniform collar.
                W.Orb(Silver,{.42,-6.14,13.72},{16.69,13.1,20.51});
                W.Orb(Silver,{0.,-10.01,10.34},{11.04,11.45,9.16});
                for(int I=0;I<23;++I){
                    const double A=.27318197*I;
                    const double X=7.54*std::cos(A),Y=7.44*std::sin(A);
                    const double H=19.72+Y*.32+std::sin(4.*A);
                    W.Orb(I%4?Silver:Zinc,{X,Y,H},{5.32,5.97,6.82});
                    W.Orb(I%3?Silver:Stone,{X*.81,Y*.69,H+3.63},{7.94,7.82,6.91});
                }
                W.Orb(Silver,{-.41,0.,23.84},{15.85,12.72,5.84});
                for(double S:{-1.,1.}){
                    W.Limb(Silver,{6.43*S,5.8,17.77},{7.76*S,2.37,11.69},3.16,3.13,1.6);
                    W.Limb(Shade,{S*2.08,11.17,10.86},{S*4.68,10.12,10.38},.22,.19,.19);
                    W.Limb(Shade,{S*1.51,11.4,8.43},{S*3.32,9.8,5.41},.21,.23,.18);
                    for(int K=0;K<16;++K){
                        const double A=.3926990817*K;
                        W.Rod(Brass,{3.52*S+2.97*std::cos(A),12.18,12.01+2.45*std::sin(A)},
                              {3.52*S+2.97*std::cos(A+.3926990817),12.18,12.01+2.45*std::sin(A+.3926990817)},.26);
                    }
                    W.Rod(Brass,{6.39*S,12.13,12.12},{8.4*S,3.14,12.61},.32);
                    W.Rod(Copper,{8.4*S,3.14,12.61},{8.66*S,6.46,4.71},.17);
                    W.Rod(Copper,{8.66*S,6.46,4.71},{6.55*S,7.45,-1.89},.17);
                    W.Orb(Gold,{8.66*S,6.46,4.71},{.7,.64,.7});
                }
                W.Rod(Brass,{-.78,12.28,12.64},{.78,12.28,12.64},.29);
                W.Orb(Ochre,{-.4,10.09,16.48},{6.7,.37,.19});
                W.Orb(Ochre,{.5,9.96,17.22},{5.91,.37,.19});
            }else{
                // A close taper over the ears, dense curls and a single
                // loose lock on one side of the forehead.
                W.Orb(Ebony,{0.,-.43,20.46},{18.91,17.78,10.19});
                for(int J=0;J<21;++J){
                    const double A=.2991993*J;
                    const double H=20.6+1.21*std::cos(5.*A);
                    W.Orb(J%7?Ebony:Chestnut,{7.28*std::cos(A),7.83*std::sin(A),H},
                          {5.69,5.79,7.18});
                    W.Orb(Ebony,{5.1*std::cos(A),4.8*std::sin(A),H+3.91},{6.84,7.23,5.82});
                }
                for(double S:{-1.,1.}){
                    W.Orb(Ebony,{7.34*S,2.54,15.85},{3.71,7.44,7.94});
                    W.Limb(Ebony,{S*7.79,3.98,16.71},{S*7.62,4.2,11.71},2.08,1.42,.8);
                    W.Limb(Chestnut,{S*1.41,10.81,14.14},{S*4.77,10.18,14.11},1.19,.79,.77);
                    W.Limb(Buff,{S*4.52,8.91,4.76},{S*2.41,9.39,2.61},.67,.64,1.1);
                }
                W.Orb(Chestnut,{3.11,9.44,18.95},{3.42,3.15,4.84});
                W.Orb(Ebony,{3.44,9.62,17.44},{2.71,2.73,3.14});
                W.Orb(Honey,{-3.21,10.56,14.18},{.42,.69,1.42},FRotator(21.,0.,0.));
            }
        }

        static void Garments(Workshop& W,bool Attendant)
        {
            // Weight on one heel, the other foot advanced. Both soles rest
            // on their own deck and the hips sit slightly behind the toes.
            const Tone Cloth=Attendant?Lilac:Slicker;
            const Tone Edge=Attendant?Iris:Wax;
            const double Shoulder=Attendant?133.:140.;
            const double Hip=Attendant?85.:90.;
            const double Chest=Shoulder-11.;
            const double Elbow=Attendant?108.:111.;
            W.Orb(Attendant?Wool:Cloth,{0.,-.86,Hip},{37.,26.,26.});
            for(double S:{-1.,1.}){
                const double X=Attendant?8.84*S:11.33*S;
                const double Y=Attendant?-2.12*S:4.65*S;
                const FVector Knee(X,2.91+Y*.77,Attendant?47.:49.);
                W.Limb(Attendant?Wool:Cloth,{S*8.,-1.67,Hip},Knee,16.,18.,12.);
                W.Limb(Attendant?Wool:Cloth,Knee,{X,Y,12.2},12.14,15.27,10.);
                W.Orb(Attendant?Wool:Cloth,Knee,{13.45,14.39,13.68});
                W.Orb(Carbon,{X,Y,14.},{14.14,16.51,Attendant?18.:25.});
                W.Orb(Ebony,{X,Y+5.31,7.67},{13.98,25.69,12.8},FRotator(0.,-4.*S,4.));
                W.Orb(Ebony,{X,Y+5.21,2.6},{14.32,27.53,5.2},FRotator(0.,-4.*S,0.));
                W.Orb(Attendant?Iris:Lead,{X,Y,Attendant?21.:23.},{14.64,16.63,5.11});
                W.Limb(Cloth,{S*17.23,2.33,Shoulder},{S*23.,4.,Elbow},14.71,15.64,13.8);
                W.Orb(Cloth,{S*18.,2.35,Shoulder-2.29},{15.57,16.47,18.8});
                W.Orb(Cloth,{S*23.,4.,Elbow},{12.14,13.88,14.68});
                W.Orb(Edge,{S*22.63,3.88,Elbow+7.},{13.01,14.83,6.83},FRotator(11.*S,0.,6.));
                if(!Attendant){
                    W.Orb(Stone,{21.2*S,3.41,128.72},{15.77,16.37,5.5},FRotator(S*10.,0.,0.));

                }
            }
            W.Orb(Cloth,{0.,-.7,Hip+3.15},{Attendant?42.:45.,30.6,38.47});
            W.Orb(Cloth,{0.,.81,Hip+23.},{37.91,27.48,48.22},FRotator(0.,0.,5.));
            W.Orb(Cloth,{0.,2.27,Chest},{41.2,28.87,35.9},FRotator(0.,0.,4.));
            W.Orb(Cloth,{0.,2.59,Shoulder-.91},{48.,24.28,17.67});
            W.Orb(Attendant?Porcelain:Honey,{0.,3.49,Shoulder+8.18},{12.34,13.11,19.61});
            if(Attendant){
                W.Orb(Lilac,{0.,-1.,79.25},{43.,31.4,18.82});
                W.Orb(Cream,{0.,10.68,127.55},{16.,13.86,32.41});
                for(double S:{-1.,1.}){
                    W.Limb(Iris,{S*11.13,11.,136.92},{S*1.32,16.17,111.25},5.87,6.52,2.4);
                    W.Limb(Cream,{S*9.31,10.28,138.22},{S*6.11,16.,129.89},5.6,5.47,1.99);
                }
                for(int J=0;J<5;++J)
                    W.Orb(White,{1.63,15.23,80.47+J*7.57},{2.32,2.64,2.34});
            }else{
                W.Orb(Cream,{0.,9.37,137.2},{17.64,14.93,20.32});
                W.Orb(Slicker,{0.,-.1,97.54},{42.97,31.54,21.72});
                W.Orb(Ebony,{0.,.46,98.95},{42.7,32.47,7.41});
                W.Box(Brass,{0.,16.27,99.5},{11.,3.77,6.18});
                W.Limb(Wax,{.6,14.33,100.1},{.6,17.43,135.31},2.61,1.27,2.24);
                W.Rod(Zinc,{.8,16.13,104.56},{.8,18.21,132.},.73);
                for(double S:{-1.,1.}){
                    W.Limb(Wax,{11.74*S,9.7,145.71},{2.36*S,16.73,131.43},6.17,4.63,3.84);
                    W.Limb(Slicker,{12.34*S,9.7,145.81},{12.61*S,15.3,130.37},4.21,3.27,2.61);
                    W.Box(Wax,{S*9.,14.,119.},{12.54,4.,12.});
                    W.Box(Lead,{S*9.,16.26,123.56},{12.8,1.41,3.43});
                }
                W.Orb(Sea,{-9.,16.61,119.},{3.8,1.21,4.97});
                W.Rod(Brass,{-15.72,11.41,109.7},{-6.91,17.11,104.74},.69);
                W.Box(Oak,{-17.82,8.61,96.22},{8.78,10.41,15.29});
                W.Box(Stone,{-17.82,8.61,101.22},{9.32,10.84,3.48});
            }
            const double Y=Attendant?15.6:16.57;
            W.Box(Indigo,{10.76,Y,Chest},{8.51,2.48,10.35},FRotator(0.,0.,5.));
            W.Box(White,{10.76,Y+1.51,Chest-.77},{7.66,.69,7.18});
            W.Orb(Copper,{10.76,Y+1.43,Chest+4.72},{2.,1.76,1.75});
            W.Label(W.Base,{10.76,Y+1.99,Chest+.61},Attendant?TEXT("WEBB"):TEXT("REED"),
                    2.02f,90.,FColor(26,42,55));
            W.Box(Lead,{10.76,Y+1.94,Chest-2.13},{5.,.24,.63});
        }

        static void Hands(Workshop& W,bool Attendant)
        {
            const Tone Fabric=Attendant?Lilac:Slicker;
            const Tone Skin=Attendant?Porcelain:Honey;
            for(double S:{-1.,1.}){
                const double H=S<0.?-2.:3.;
                W.Limb(Fabric,{23.*S,0.,0.},{S*19.76,16.78,H},11.85,12.32,10.3);
                W.Orb(Attendant?Iris:Wax,{S*20.,16.3,H},{11.7,9.43,11.64});
                W.Limb(Skin,{19.*S,18.,H},{15.31*S,26.,H+1.9},8.26,6.46,4.17);
                for(int J=0;J<4;++J){
                    const double X=15.7*S+1.81*(J-1.5);
                    W.Limb(Skin,{X,26.,H+1.38},{X-2.12*S,31.-J*.55,H-.61},1.81,1.9,1.79);
                }
                W.Limb(Skin,{14.*S,22.,H+1.41},{10.87*S,26.37,H+4.31},2.67,2.58,1.71);
            }
            if(Attendant){
                W.Orb(Brass,{15.15,27.21,3.81},{2.34,2.76,2.71});
                W.Orb(Jade,{15.22,27.24,5.26},{1.28,2.24,.96});
                // Reserve ticket between forefinger and thumb.
                W.Box(Cream,{12.74,24.92,8.39},{6.48,.44,9.78},FRotator(12.,0.,6.));
                W.Box(Iris,{12.33,25.67,10.89},{5.65,.39,1.11},FRotator(12.,0.,6.));
            }else{
                W.Orb(Lead,{20.,16.3,8.},{9.,8.4,4.3});
                W.Orb(Ice,{20.,16.3,10.02},{6.,6.,.97});
                W.Rod(Lead,{-16.,26.,-1.},{-26.,21.,12.},2.29);
                W.Rod(Zinc,{-16.,27.,-1.},{-26.,22.,12.},.77);
                W.Coin(W.Base,Zinc,{-26.,21.,12.},7.,2.61);
                W.Coin(W.Base,Carbon,{-26.,22.67,12.},3.5,1.21);
            }
        }

        static void Staff(Workshop& W)
        {
            W.Offset=FVector::ZeroVector;
            for(int I=0;I<2;++I){
                const bool Attendant=I==0;
                const Group Body=Attendant?Dora:Tomas;
                const Group Head=Attendant?DoraHead:TomasHead;
                const Group Lids=Attendant?DoraLid:TomasLid;
                const Group Wrist=Attendant?DoraHand:TomasHand;
                const double X=Attendant?22534.:24836.;
                const double H=Attendant?0.:440.;
                const FVector Neck(X,-1155.51,H+(Attendant?139.5:149.));
                W.Parts[Body]->SetRelativeLocation({X,-1159.,H});
                W.Parts[Head]->SetRelativeLocation(Neck);
                W.Parts[Lids]->SetRelativeLocation(Neck);
                W.Parts[Wrist]->SetRelativeLocation({X,-1155.,H+(Attendant?108.:111.)});
                W.Base=Body;Garments(W,Attendant);
                W.Base=Head;Portrait(W,Attendant);
                W.Base=Wrist;Hands(W,Attendant);
            }
            W.Base=House;
        }

        void Perform(double Time,double Dt,bool Cut,int Site,int End,uint64& Mask)
        {
            for(int I=0;I<2;++I){
                const bool Attendant=I==0;
                const Group Head=Attendant?DoraHead:TomasHead;
                const Group Lids=Attendant?DoraLid:TomasLid;
                const Group Wrist=Attendant?DoraHand:TomasHand;
                const bool Speaking=Site==(Attendant?1:4);
                const double Meet=Speaking?1.:(Attendant?End==1:End==4)?.47:0.;
                Look[I]+=(Meet-Look[I])*(Cut?1.:1.-std::exp(-Dt*4.1));
                const double A=Look[I];
                const double Phase=Time*(Attendant?1.51:1.92)+2.41*I;
                const double B=std::sin(Phase),K=std::cos(Phase*.72);
                // Dora lifts her ticket and looks over the glasses. Tomas
                // glances between the visitor and the manometer at his side.
                const double Tilt=(Attendant?26.:16.)*(1.-A)+4.7*A+B+K*A*2.;
                const double Turn=(Attendant?21.:39.+5.*K)*(1.-A)+A*8.;
                const FRotator Gaze(1.71*K,Turn+1.64*B,Tilt);
                Nodes[Head]->SetRelativeRotation(Gaze);
                Nodes[Wrist]->SetRelativeRotation(Attendant?
                    FRotator(B*1.76,1.6*K,6.34-20.41*A+1.72*K):
                    FRotator(.81*B,1.73*K,6.66-15.67*A+1.31*K));
                Mask|=Bit(Attendant?Dora:Tomas)|Bit(Head)|Bit(Wrist);
                if(std::fmod(Time+2.55*I+1.21,5.77+.62*I)<.137){
                    Nodes[Lids]->SetRelativeRotation(Gaze);
                    Mask|=Bit(Lids);
                }
            }
        }

        void MoveCar(double Z,double Door,uint64& Mask)
        {
            // Open only when the car is level with the selected sill.
            // Cabin leaves follow the actual cabin through the full shaft.
            Nodes[Car]->SetRelativeLocation({0.,0.,Z});
            // A remote call can open the doors on a different floor from
            // the player. Resolve the landing from measured height alone.
            const int Landing=Z>220.?1:0;
            const bool Docked=std::abs(Z-440.*Landing)<.51;
            if(Docked)Mask|=Bit(Group(Display0+Landing));
            for(int I=0;I<3;++I){
                const double Travel=I==2?Z:0.;
                const double Open=Docked&&(I==2||I==Landing)?Door:0.;
                for(int K=0;K<3;++K){
                    const double Closed=(.5+K)*100./3.;
                    const double Gap=Closed+(119.-Closed)*Open;
                    const Group Left=Group(DoorG0+6*I+2*K);
                    const Group Right=Group(DoorG1+6*I+2*K);
                    Nodes[Left]->SetRelativeLocation({23600.-Gap,0.,Travel});
                    Nodes[Right]->SetRelativeLocation({23600.+Gap,0.,Travel});
                    Mask|=Bit(Left)|Bit(Right);
                }
            }
        }

    public:
        bool Build(APawn* Owner)
        {
            if(Nodes[Deck])return true;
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
            Promenade(W);Entrance(W);BathsPool(W);
            Storey(W,0);Storey(W,1);Lift(W);Switchboard(W);
            Counter(W,false);Counter(W,true);
            Locker(W);HotWater(W);Returns(W);Laundry(W);Staff(W);
            KeyLamp=W.Lamp({22500.,-1063.,563.},{1.f,.68f,.24f},41.f,77.f);
            ReturnLamp=W.Lamp({24100.,-1056.,144.},{1.f,.577f,.291f},0.f,199.f);
            for(auto* Node:Nodes)Node->SetVisibility(false,true);
            return true;
        }

        void Update(double Time,bool Visible,bool Wet,int Site,int Index,int Decision,
                    double Height,double Door,int Level,bool Carried=false,bool Heated=false)
        {
            if(!Nodes[Deck])return;
            if(!Visible||!std::isfinite(Time)||!std::isfinite(Height)||!std::isfinite(Door)){
                Show(0);Last=-1.;return;
            }
            const bool Cut=Last<0.||Time<Last||Time-Last>1.;
            const double Dt=FMath::Clamp(Time-Last,0.,.15);
            Last=Time;
            const int End=Decision>=1&&Decision<=4?Decision:0;
            const int Key=FMath::Clamp(Index,0,2);
            uint64 Mask=Bit(Deck)|Bit(House)|Bit(Car)|Bit(Reflection)|Bit(SteamA)|
                Bit(SteamB)|Bit(Key0)|Bit(Key1)|Bit(Key2)|Bit(Needle)|Bit(Marker)|Bit(Shutter);
            if(!Carried&&End!=2)Mask|=Bit(Hanging);
            MoveCar(FMath::Clamp(Height*100.,0.,440.),FMath::Clamp(Door,0.,1.),Mask);

            Nodes[Reflection]->SetRelativeLocation({5.4*std::sin(Time*1.79),11.*std::cos(Time),.41*std::sin(Time*3.)});
            Nodes[SteamA]->SetRelativeLocation({14.*std::sin(Time*.38),26.*std::cos(Time*.55),22.*std::cos(Time*.42)});
            Nodes[SteamB]->SetRelativeLocation({19.*std::sin(Time*.47),21.*std::sin(Time*.73),27.*std::sin(Time*.41)});
            if(Wet){
                Mask|=Bit(Rain)|Bit(LampLine);
                Nodes[Rain]->SetRelativeLocation({0.,0.,14.-std::fmod(Time*93.,33.)});
            }
            const double Target=double(Key-1);
            Tuning=Cut?Target:Target+(Tuning-Target)*std::exp(-Dt*9.41);
            Nodes[Marker]->SetRelativeLocation({52.*Tuning,0.,0.});
            Nodes[Needle]->SetRelativeRotation(FRotator(-82.*Tuning+(Heated?12.:0.)+1.51*std::sin(Time*13.21),0.,0.));
            if(Choice!=Key||Cut){
                for(int I=0;I<3;++I)
                    Nodes[Key0+I]->SetRelativeLocation({0.,I==Key?-3.74:0.,0.});
                KeyLamp->SetRelativeLocation({22500.+52.*Target,-1063.,563.});
                KeyLamp->SetLightColor(Key==0?FLinearColor(.134f,.586f,1.f):
                                        Key==1?FLinearColor(1.f,.728f,.27f):FLinearColor(1.f,.117f,.053f));
                Choice=Key;
            }
            const double Open=End==4?1.:0.;
            Raised=Cut?Open:Open+(Raised-Open)*std::exp(-Dt*5.26);
            Nodes[Shutter]->SetRelativeLocation({0.,-25.*Raised,54.*Raised});
            if(End==1)Mask|=Bit(Linen);
            if(End==2)Mask|=Bit(Receipt);
            if(End==3)Mask|=Bit(Tally);
            if(End==4){
                Mask|=Bit(Hot);
                if(Raised>.56)Mask|=Bit(Vapour);
                Nodes[Vapour]->SetRelativeLocation({2.*std::cos(Time),0.,6.*std::sin(Time*1.71)});
            }
            if(Previous!=End||Cut){
                ReturnLamp->SetRelativeLocation({24100.+(End==2?104.:0.),-1056.,144.});
                ReturnLamp->SetIntensity(End==2?375.f:End==4?133.f:0.f);
                Previous=End;
            }
            const bool FaceToFace=(Level==0&&Site==1)||(Level==1&&Site==4);
            Perform(Time,Dt,Cut,FaceToFace?Site:-1,End,Mask);
            Show(Mask);
        }
    };
}
