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

// The Soundings. Geometry in centimetres from East Quay. The service
// ramp and the freight lift lead to the same level under the fish stalls.
namespace Undercroft91
{
    inline FVector Origin(){return FVector(13860.,-183.,0.);}
    inline void Frame(int Site,bool Clean,FVector& Eye,FVector& Target,float& Fov)
    {
        const int I=FMath::Clamp(Site,0,7);
        const double X[]={36100.,38000.,40700.,38000.,38700.,40200.,41000.,41900.};
        const bool Lower=I>=3&&I<=6;
        const bool Booth=I==2||I==3;
        const bool Quay=I==0||I==7;
        const double Focus[]={128.,117.,132.,132.,122.,119.,122.,135.};
        const double Rise[]={17.,52.,25.,31.,51.,17.,25.,14.};
        const double Dist[]={231.,252.,256.,259.,271.,254.,237.,267.};
        const FVector Mark(X[I],Quay?-180.5:-1705.,Focus[I]-(Lower?440.:0.));
        Target=Origin()+Mark+FVector(Clean?(Booth?22.:0.):.362*Dist[I],0.,0.);
        Eye=Target+FVector(0.,Dist[I],Rise[I]);
        Fov=Clean?61.f:84.f;
    }

    class Scene
    {
        enum Group { Deck, House, Car, Display0, Display1,
                     DoorG0, DoorG1, DoorG2, DoorG3, DoorG4, DoorG5,
                     DoorB0, DoorB1, DoorB2, DoorB3, DoorB4, DoorB5,
                     DoorC0, DoorC1, DoorC2, DoorC3, DoorC4, DoorC5,
                     Rain, Glare, Drips, Drops, ShadeLamp, Needle, Press, Follower,
                     Heat, Damp, ClothL, ClothR, Drawer, Claim, Ticket,
                     First, Made, Back, Held, Pair, Bell,
                     Ruth, RuthHead, RuthLid, RuthHand,
                     Jonah, JonahHead, JonahLid, JonahHand, GroupCount };
        static_assert(GroupCount<=64,"One visibility bit per scene group");
        enum Tone { Ink, Carbon, Lead, Zinc, Sea, Pine, Jade, Mist, Stone, Cream,
                    White, Oak, Cedar, Walnut, Tan, Copper, Brass, Gold, Rust, Red,
                    Indigo, Blue, Claret, Rose, Ice, Amber, Vermilion, Aqua, Orange,
                    Ebony, Umber, Mahogany, Porcelain, Ochre, Coral, Silver,
                    Chestnut, Heather, Slicker, Wax, Wool, Oilskin, Beacon, Water, Azure, Lilac, Lime, Iris, Honey, Buff, Celadon, Tile, Burgundy, Velvet, Pearl, Mint, Ginger, Navy, FinishCount };
        enum Shape { Brick, Cylinder, Ball, ShapeCount };
        USceneComponent* Nodes[GroupCount]{};
        UPointLightComponent *WorkLamp=nullptr,*NoticeLamp=nullptr;
        uint64 Shown=0;
        double Last=-1.,Look[2]{},Cutting=0.,Stroke=0.,Spread=0.,BellStart=-99.;
        int Previous=-1;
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

        static void Wharf(Workshop& W)
        {
            W.Base=Deck;
            W.Box(Indigo,{39000.,0.,-49.},{6400.,290.,82.});
            W.Box(Carbon,{39000.,0.,-211.},{6400.,193.,301.});
            // Only the seaward half has a water plane. The lower gallery
            // and sloped lane are behind a continuous retaining wall.
            W.Box(Water,{39600.,1443.,-216.},{6400.,2596.,142.});
            W.Box(Sea,{39000.,139.,-146.},{6400.,12.,287.});
            W.Box(Lead,{39000.,0.,-4.42},{6400.,290.,7.66});
            W.Box(Brass,{39000.,124.,.26},{6392.,5.,.52});
            W.Box(Lead,{39000.,-123.,.18},{6390.,4.,.36});
            W.Box(Indigo,{42200.,0.,59.},{8.,290.,118.});
            W.Box(Copper,{42194.,0.,114.},{6.,282.,13.});
            for(int I=0;I<128;++I){
                const double X=35825.+50.*I;
                W.Box(I%5?Tile:Lead,{X,0.,-4.},{49.67,289.,8.});
                if(I%2)W.Box(Stone,{X,99.,.23},{23.,5.,.46});
                if(I%4==2){
                    W.Post(Lead,{X,161.,-102.},37.,279.);
                    W.Post(Brass,{X,161.,27.},43.,14.);
                    W.Post(Indigo,{X,161.,-83.},46.,27.);
                    W.Box(Sea,{X,143.,50.},{8.,6.,101.});
                }
            }
            for(double Z:{28.,65.,101.})
                W.Box(Z>99.?Brass:Lead,{39000.,143.,Z},{6399.,4.,5.});
            for(int J=0;J<12;++J){
                const double X=35875.+543.*J;
                W.Post(Sea,{X,143.,169.},14.,376.);
                W.Post(Copper,{X,143.,244.},21.,38.);
                W.Rod(Lead,{X,143.,349.},{X,-21.,423.},12.);
                W.Rod(Lead,{X,-12.,420.},{X,-12.,358.},7.);
                W.Post(Carbon,{X,-12.,358.},67.,18.);
                W.Post(Pearl,{X,-12.,337.},54.,28.);
                W.Post(Lead,{X,-12.,318.},57.,11.);
                if(J%2==0)
                    W.Lamp({X,-12.,293.},{.514f,.736f,1.f},2366.f,586.f);
            }
            for(int J=0;J<47;++J){
                const double X=36466.+J*124.;
                for(int I=0;I<5;++I){
                    const double A=std::sin(I*2.6+J*13.1);
                    W.Add(Glare,J%4?I%2?Tile:Pine:Copper,{X+A*9.,239.+64.*I,-143.71},
                          {86.+13.*A,11.+5.*I,2.86},FRotator(0.,A*6.,0.),Ball);
                }
            }
        }

        static void Ramp(Workshop& W)
        {
            const double Slope=-18.434948823;
            const double Length=1391.40217;
            // The unrounded centreline drops one unit for three forward.
            // The slab is offset along its normal so both sills meet at zero.
            W.Box(Lead,{36600.,-801.205267,-231.3842},{300.,Length,24.},FRotator(0.,0.,Slope));
            W.Box(Sea,{36600.,-1565.,-452.},{300.,200.,24.});
            W.Box(Sea,{36975.,-1555.,-452.},{450.,220.,24.});
            W.Box(Brass,{36600.,-1468.,-439.71},{298.,4.,.47});
            for(int I=0;I<44;++I){
                const double Z=-(5.+10.*I);
                W.Box(I%4?Zinc:Gold,{36600.,-145.+3.*Z,Z+.27},{298.,2.49,.44},FRotator(0.,0.,Slope));
            }
            for(double S:{-1.,1.}){
                const double X=36600.+165.*S;
                W.Box(Copper,{36600.+S*115.,-805.,.27-220.},{4.,Length-4.,.49},FRotator(0.,0.,Slope));
                W.Box(Indigo,{X,-795.,-28.},{22.,1300.,950.});
                W.Box(Sea,{X,-805.,-172.},{28.,Length-87.,90.},FRotator(0.,0.,Slope));
                W.Box(Brass,{X-S*12.,-805.,-114.},{6.,Length-66.,6.},FRotator(0.,0.,Slope));
                for(int J=0;J<10;++J){
                    const double Y=-211.-130.*J;
                    const double Z=-22.-(130./3.)*J;
                    W.Box(Tile,{X-9.*S,Y,Z+217.},{9.,112.,175.});
                    W.Box(Celadon,{X-11.*S,Y,Z+155.},{7.,103.,24.});
                    W.Box(J%3?Zinc:Amber,{X-10.*S,Y,Z+104.},{9.,91.,6.});
                }
            }
            W.Box(Sea,{36600.,-805.,126.},{347.,Length,44.},FRotator(0.,0.,Slope));
            for(int J=0;J<7;++J){
                const double Z=303.-J*62.;
                const double Y=-242.-186.*J;
                W.Box(Lead,{36600.,Y,Z},{301.,29.,13.});
                W.Box(Cream,{36600.,Y,Z-8.},{219.,19.,7.});
                if(J%2==1)
                    W.Lamp({36600.,Y,Z-34.},{1.f,.643f,.311f},1138.f,294.f);
            }
            W.Box(Sea,{36600.,-163.,296.},{329.,32.,61.});
            W.Label(Deck,{36600.,-146.,297.},TEXT("REPAIRS    /    RAMP"),22.f,90.);
            W.Box(Amber,{36600.,-160.,261.},{311.,16.,5.});

            // The low turn, including the inside corner, is open to the
            // full width of the cut in the market wall.
            W.Box(Lead,{36439.,-1551.,-246.},{22.,249.,412.});
            W.Box(Carbon,{36830.,-1675.,-214.},{763.,20.,469.});
            W.Box(Pine,{36976.,-1435.,-203.},{449.,20.,483.});
            W.Box(Lead,{36828.,-1556.,-51.},{776.,231.,26.});
            W.Box(Oak,{36600.,-1671.,-283.},{257.,11.,91.});
            W.Label(Deck,{36600.,-1664.5,-281.},TEXT("REPAIRS    >"),25.f,90.);
            W.Box(Brass,{36975.,-1554.,-439.64},{446.,4.,.65});
            W.Box(Amber,{36975.,-1554.,-92.},{384.,34.,9.});
            W.Lamp({36770.,-1554.,-171.},{1.f,.568f,.24f},1647.f,381.f);
        }

        static void Street(Workshop& W)
        {
            // Two salt-darkened workshops flank the market, with a narrow
            // comb of condenser stacks rising from the ramp to the west.
            for(int J=0;J<3;++J){
                const double X=J==0?36120.:J==1?36970.:41900.;
                const double Span=J==0?638.:J==1?391.:598.;
                const double H=J==0?1038.:J==1?1691.:1323.;
                W.Box(Sea,{X,-753.,H*.5-38.},{Span,907.,H+76.});
                W.Box(Lead,{X,-264.,H*.5},{Span-12.,92.,H});
                W.Box(Indigo,{X,-207.,158.},{Span-21.,57.,332.});
                W.Box(Copper,{X,-194.,369.},{Span-9.,44.,17.});
                W.Box(Carbon,{X,-741.,H},{Span,931.,44.});
                W.Post(Lead,{X,-715.,H+144.},123.,286.);
                W.Post(Copper,{X,-715.,H+271.},144.,51.);
                W.Post(Vermilion,{X,-715.,H+312.},44.,33.);
                for(double S:{-1.,1.}){
                    const double U=X+S*(Span*.5-37.);
                    W.Box(Pine,{U,-195.,H*.43},{41.,66.,H*.89});
                    W.Box(Brass,{U,-158.,H*.43},{8.,7.,H*.84});
                    W.Post(Lead,{X+S*121.,-161.,137.},18.,288.);
                    W.Post(Copper,{X+S*121.,-161.,137.},24.,31.);
                    W.Box(J==1?Rose:Tile,{X+S*76.,-218.,113.},{121.,52.,226.});
                }
                for(int I=0;I<4+J;++I){
                    const double Z=442.+128.*I;
                    W.Box(Indigo,{X,-202.,Z},{Span*.79,61.,95.});
                    W.Box(I%2?Tile:Jade,{X,-168.,Z},{Span*.76,11.,91.});
                    W.Box(Lead,{X,-159.,Z},{Span*.79,13.,11.});
                    W.Box(I%3?Stone:Amber,{X,-143.,Z+35.},{Span*.52,11.,9.});
                    for(int K=-2;K<=2;++K)
                        W.Box(Lead,{X+K*Span*.139,-151.,Z},{8.,15.,89.});
                }
                W.Box(J==2?Burgundy:Navy,{X,-120.,291.},{Span,207.,24.});
                W.Box(Brass,{X,-14.,291.},{Span,8.,11.});
                W.Box(Sea,{X,-179.,331.},{Span-7.,66.,73.});
                W.Label(Deck,{X,-144.,331.},J==0?TEXT("MARKET CLAIMS"):J==1?
                        TEXT("COLD STORE"):TEXT("LANDING BELL"),27.34f,90.);
                W.Box(Pearl,{X,-89.,276.},{Span*.82,123.,7.71});
            }
            // Across the channel: service catwalks, black stacks and
            // stacked cold-room windows as a counterpoint to the fish hall.
            for(int J=0;J<11;++J){
                const double X=36430.+548.*J;
                const double H=1067.+std::fmod(J*721.,1679.);
                W.Box(Indigo,{X,1691.,H*.5-93.},{533.,857.,H+186.});
                W.Box(Lead,{X+52.,2451.,H},{611.,867.,H*2.12});
                W.Post(Sea,{X+132.,1567.,H+234.},93.,516.);
                W.Post(Rust,{X+132.,1567.,H+477.},127.,36.);
                W.Post(Amber,{X+132.,1567.,H+503.},41.,21.);
                W.Box(Copper,{X-224.,1265.,H*.41},{34.,83.,H*.87});
                W.Box(Lead,{X,1174.,103.},{552.,204.,42.});
                W.Post(Carbon,{X,1156.,-47.},87.,315.);
                W.Box(Zinc,{X,1097.,157.},{551.,14.,8.});
                W.Box(J%3?Ice:Amber,{X,1089.,163.},{429.,4.,7.});
                for(int K=0;K<5;++K){
                    const double Z=289.+145.*K;
                    W.Box(Sea,{X,1259.,Z},{433.,25.,93.});
                    for(int I=0;I<4;++I)
                        W.Box((I+J+K)%5?Tile:J%2?Cream:Mist,{X-141.+I*91.,1238.,Z},{72.,19.,61.});
                }
                W.Box(Carbon,{X,-2795.,H*.5},{614.,796.,H});
                W.Box(J%3?Mist:Copper,{X+117.,-2377.,H*.54},{19.,73.,H*.74});
            }
        }

        static void Facade(Workshop& W)
        {
            W.Base=House;
            W.Box(Indigo,{39400.,-153.,355.},{4398.,16.,211.});
            W.Box(Pine,{39400.,-142.,388.},{4404.,18.,117.});
            W.Box(Brass,{39400.,-131.,342.},{4417.,8.,11.});
            W.Box(Carbon,{39400.,-149.,458.},{4414.,91.,33.});
            W.Box(Copper,{39400.,-143.,475.},{4397.,88.,12.});
            for(double S:{-1.,1.}){
                const double Span=S<0.?685.:3485.;
                const double X=38000.+S*(115.+.5*Span);
                W.Box(Pine,{X,-158.,53.},{Span,25.,106.});
                W.Box(Cream,{X,-163.,102.},{Span,35.,11.});
                W.Pane(House,{X,-158.,181.},{Span,1.46,149.});
                W.Box(Copper,{X,-160.,223.},{Span,23.,8.});
                W.Box(Indigo,{38000.+S*132.,-159.,133.},{34.,32.,266.});
                W.Box(Brass,{38000.+S*121.,-167.,126.},{11.,39.,251.});
            }
            for(int J=0;J<25;++J){
                const double X=37228.+179.6*J;
                if(std::abs(X-38000.)<151.)continue;
                W.Box(Lead,{X,-157.,176.},{11.,21.,153.});
                W.Box(Brass,{X,-151.,176.},{4.,11.,147.});
                W.Box(Mist,{X,-164.,292.},{154.,41.,66.});
                W.Box(Sea,{X,-135.,292.},{139.,34.,51.});
                for(int K=0;K<4;++K)
                    W.Add(Rain,K%3?Mist:Silver,{X-43.+K*31.,-156.81,135.+std::fmod(K*43.+J*131.61,86.)},
                          {.87,.72,14.+1.61*K},FRotator(-8.,0.,0.),Ball);
            }
            for(int I=0;I<11;++I){
                const double X=37400.+400.*I;
                if(std::abs(X-38000.)<461.)continue;
                for(int J=-3;J<=3;++J)
                    W.Box(J%2?Pine:Cream,{X+J*57.,-65.,297.},{57.,194.,15.},FRotator(0.,0.,15.));
                W.Box(Lead,{X,24.,273.},{397.,16.,16.});
                W.Box(Brass,{X,-171.,39.},{378.,5.,9.});
            }

            W.Box(Sea,{38000.,-48.,302.},{1003.,279.,38.});
            W.Box(Brass,{38000.,95.,302.},{1009.,8.,17.});
            W.Box(Cream,{38000.,-12.,281.},{919.,174.,9.});
            W.Box(Rose,{38000.,-131.,408.},{1047.,125.,194.});
            W.Box(Brass,{38000.,-62.,404.},{1029.,17.,161.});
            W.Box(Cream,{38000.,-49.,404.},{1003.,15.,149.});
            W.Label(House,{38000.,-39.,428.},TEXT("THE SOUNDINGS"),81.f,90.,FColor(101,32,23));
            W.Label(House,{38000.,-39.,358.},TEXT("F I S H    /    R E P A I R S"),24.f,90.,FColor(10,59,57));
            W.Box(Pine,{38000.,-147.,263.},{231.,32.,37.});
            W.Label(House,{38000.,-128.,262.},TEXT("OPEN   ALL   NIGHT"),14.93f,90.);
            W.Box(Indigo,{38000.,-171.,294.},{311.,26.,54.});
            W.Label(House,{38000.,-185.,292.},TEXT("EXIT"),28.4f);
            W.Lamp({38000.,-14.,246.},{1.f,.798f,.539f},2874.f,487.f);
        }

        static void Storey(Workshop& W,int Floor)
        {
            const bool Shop=Floor==1;
            W.Offset={0.,0.,-440.*Floor};
            W.Base=House;
            W.Box(Shop?Walnut:Tile,{39400.,-945.,-14.},{4400.,1600.,28.});
            W.Box(Shop?Lead:Pine,{41591.,-945.,213.},{18.,1600.,426.});
            W.Box(Shop?Lead:Pine,{37209.,-795.,213.},{18.,1300.,426.});
            W.Box(Shop?Lead:Pine,{37209.,-1705.,213.},{18.,80.,426.});
            if(Shop){
                W.Box(Walnut,{37209.,-1555.,355.},{18.,220.,113.});
                W.Box(Indigo,{39400.,-154.,209.},{4397.,18.,418.});
                W.Box(Copper,{39400.,-166.,97.},{4392.,11.,37.});
                W.Box(Brass,{39400.,-173.,118.},{4392.,7.,6.});
                W.Box(Navy,{39400.,-178.,224.},{632.,38.,184.});
                W.Label(House,{39400.,-198.,274.},TEXT("REPAIRS"),41.2f);
                W.Label(House,{39400.,-198.,211.},TEXT("WEST    /    SHOE PRESS"),21.f);
                W.Label(House,{39400.,-198.,161.},TEXT("EAST    /    TICKET DRAWER"),21.f);
                W.Box(Rose,{37219.,-1555.,338.},{28.,242.,87.});
                W.Label(House,{37235.,-1555.,339.},TEXT("RAMP"),22.64f,0.);
            }else{
                W.Pane(House,{37208.,-1555.,151.},{1.7,220.,168.});
                W.Box(Tile,{37209.,-1555.,38.},{18.,220.,76.});
                W.Box(Sea,{37209.,-1555.,332.},{18.,220.,211.});
            }
            for(double S:{-1.,1.}){
                W.Box(Carbon,{39400.+1175.*S,-1738.,211.},{2050.,14.,423.});
                W.Box(Shop?Copper:Cream,{39400.+1175.*S,-1727.,288.},{2050.,8.,17.});
                W.Box(Shop?Lead:Pine,{39400.+1175.*S,-1726.,32.},{2050.,11.,32.});
            }
            for(int J=0;J<73;++J)
                W.Box(Shop?Oak:Celadon,{37237.+60.*J,-948.,.11},{.91,1573.,.21});
            for(int J=0;J<26;++J)
                W.Box(Shop?Oak:Celadon,{39400.,-196.-60.*J,.14},{4371.,.94,.26});
            for(double X:{38000.,39400.,40700.}){
                W.Box(Shop?Carbon:Sea,{X,-961.,.29},{156.,1492.,.35});
                for(double S:{-1.,1.}){
                    W.Box(Brass,{X+69.*S,-961.,.57},{4.,1491.,.33});
                    W.Box(Shop?Stone:Mist,{X+61.*S,-961.,.58},{6.,1490.,.32});
                }
            }
            W.Box(Shop?Carbon:Sea,{39400.,-945.,.67},{4320.,194.,.23});
            for(double S:{-1.,1.})
                W.Box(Brass,{39400.,-945.+S*88.,.88},{4320.,4.,.28});
            for(int J=0;J<32;++J)
                W.Box(Shop?Amber:Silver,{37302.+135.*J,-945.,.86},{14.,14.,.27},FRotator(0.,45.,0.));

            for(double S:{-1.,1.}){
                for(int J=0;J<8;++J){
                    const double Y=-245.-151.*J;
                    const double X=39400.+S*2175.;
                    W.Box(Shop?Copper:Tile,{X,Y,171.},{14.,137.,313.});
                    W.Box(Lead,{X-S*8.,Y,108.},{7.,129.,119.});
                    W.Box(Brass,{X-S*10.,Y,266.},{9.,128.,5.});
                    for(int K=0;K<3;++K)
                        W.Box(Zinc,{X-S*12.,Y,101.+K*11.},{4.,88.,5.});
                }
            }

            // Keep all hanging ironwork well above the pedestrian clearance.
            for(int J=0;J<10;++J){
                const double X=37420.+440.*J;
                W.Box(Lead,{X,-945.,393.},{29.,1589.,24.});
                W.Box(Shop?Brass:Zinc,{X,-944.,381.},{14.,1577.,7.});
                for(double Y:{-518.,-1284.}){
                    W.Post(Copper,{X,Y,351.},6.,91.);
                    W.Post(Indigo,{X,Y,308.},92.,18.);
                    W.Post(Shop?Amber:Pearl,{X,Y,293.},73.,14.);
                    W.Post(Brass,{X,Y,283.},82.,7.);
                    if(J%2==0)
                        W.Lamp({X,Y,258.},Shop?FLinearColor(.986f,.613f,.384f):
                               FLinearColor(.437f,.821f,1.f),3072.f,577.f);
                }
                for(double Y:{-588.,-1317.}){
                    W.Rod(Lead,{X,Y,388.},{X+174.,Y,311.},7.);
                    W.Rod(Zinc,{X+174.,Y,311.},{X+364.,Y,393.},5.);
                }
            }
            for(double Y:{-324.,-899.,-1381.}){
                W.Box(Carbon,{39400.,Y,331.},{4345.,38.,41.});
                W.Box(Brass,{39400.,Y,309.},{4341.,26.,7.});
                W.Box(Shop?Amber:Ice,{39400.,Y,305.},{4329.,12.,5.});
            }
            for(double X:{38000.,39400.,40700.}){
                W.Box(Shop?Walnut:Navy,{X,-858.,282.},{491.,21.,66.});
                const TCHAR* Name=X==39400.?TEXT("FREIGHT LIFT"):
                    Shop?(X<39400.?TEXT("SHOE REPAIR"):TEXT("CLAIMS")):
                    (X<39400.?TEXT("WET FISH"):TEXT("MARKET OFFICE"));
                W.Label(House,{X,-845.,282.},Name,31.f,90.);
                W.Label(House,{X,-871.,282.},X==39400.?TEXT("WEST RAMP"):
                    Shop?TEXT("RAMP  /  WEST"):TEXT("EXIT"),22.f);
            }
            W.Offset=FVector::ZeroVector;
        }

        static void Lift(Workshop& W)
        {
            W.Base=House;
            W.Box(Lead,{39400.,-2041.,-7.},{300.,8.,910.});
            W.Box(Carbon,{39400.,-1888.,447.},{300.,316.,36.});
            W.Box(Sea,{39400.,-1892.,-508.},{300.,306.,42.});

            for(double S:{-1.,1.}){
                W.Box(Indigo,{39400.+S*146.,-1886.,-7.},{8.,302.,902.});
                W.Box(Brass,{39400.+S*141.,-1895.,-14.},{1.,19.,838.});
            }

            // Three nested 33 cm blades per side fit inside the jambs.
            // The car has a second set of doors that travel with the floor.
            for(int I=0;I<3;++I){
                const bool Cabin=I==2;
                W.Offset={0.,0.,I==1?-440.:0.};
                for(double S:{-1.,1.}){
                    for(int K=0;K<3;++K){
                        const Group Leaf=Group(DoorG0+6*I+2*K+(S>0.?1:0));
                        const double Y=(Cabin?-1751.:-1735.)-4.36*K;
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
                W.Box(Indigo,{39400.,-1738.,333.},{300.,16.,180.});
                W.Box(Brass,{39400.,-1725.,319.},{292.,12.,141.});
                W.Box(Sea,{39400.,-1718.,319.},{282.,7.,132.});
                W.Label(House,{39400.,-1713.,325.},TEXT("FREIGHT LIFT"),26.f,90.);
                W.Label(House,{39400.,-1713.,283.},I?TEXT("B    REPAIRS"):TEXT("G    MARKET"),17.f,90.);
                W.Box(Brass,{39400.,-1712.,359.},{108.,4.,7.});
                W.Add(Active,Aqua,{39400.,-1710.,259.},{208.,6.,6.});
                W.Box(Brass,{39400.,-1744.,-.43},{208.,26.,1.66});
                W.Box(Amber,{39400.,-1734.,.51},{197.,3.,.36});
                for(double S:{-1.,1.}){
                    const double X=39400.+S*124.;
                    W.Box(Sea,{X,-1721.,124.},{48.,18.,248.});
                    W.Box(Brass,{X,-1709.,125.},{39.,9.,232.});
                    W.Box(Indigo,{X,-1704.,132.},{30.,6.,169.});
                    W.Box(Copper,{X,-1699.,132.},{4.,5.,149.});
                }
                W.Box(Carbon,{39524.,-1696.,118.},{24.,8.,56.});
                W.Coin(House,Brass,{39524.,-1691.,116.},18.,5.);
                W.Coin(House,Pine,{39524.,-1688.,116.},12.,2.);
                W.Coin(Active,Ice,{39524.,-1686.,116.},11.,3.);
                W.Label(House,{39524.,-1691.,136.},TEXT("CALL"),6.19f,90.);
                W.Lamp({39400.,-1628.,232.},{.297f,.726f,.945f},989.f,254.f);
            }

            W.Base=Car;
            W.Box(Carbon,{39400.,-1895.,-11.},{278.,280.,22.});
            W.Box(Sea,{39400.,-1897.,.18},{267.,263.,.36});
            W.Box(Lead,{39400.,-1895.,295.},{278.,280.,21.});
            W.Box(Cream,{39400.,-1895.,278.},{197.,203.,17.});
            W.Box(Sea,{39400.,-2033.,144.},{278.,6.,288.});
            W.Box(Brass,{39400.,-2029.,166.},{222.,2.,143.});
            W.Box(Indigo,{39400.,-2027.,166.},{214.,2.,134.});
            W.Label(Car,{39400.,-2025.,185.},TEXT("G  /  MARKET"),16.f,90.);
            W.Label(Car,{39400.,-2025.,148.},TEXT("B  /  REPAIRS"),16.f,90.);
            W.Box(Pine,{39400.,-1766.,263.},{268.,12.,41.});
            W.Label(Car,{39400.,-1773.,262.},TEXT("STAND CLEAR"),14.3f);
            for(double S:{-1.,1.}){
                const double X=39400.+S*139.;
                W.Box(Sea,{X,-1896.,140.},{2.,269.,280.});
                W.Box(Brass,{X-S*1.,-1896.,98.},{2.,240.,5.});
                W.Box(Copper,{X-S*1.,-1896.,233.},{2.,241.,6.});
                for(int K=0;K<6;++K)
                    W.Box(Celadon,{X-S*1.,-1794.-41.*K,169.},{2.,35.,113.});
                W.Box(Carbon,{39400.+S*118.,-1765.,127.},{36.,7.,253.});
                W.Box(Brass,{39400.+S*118.,-1771.,127.},{29.,6.,174.});
                for(int J=0;J<2;++J)
                    W.Coin(Car,Indigo,{39400.+S*118.,-1772.,113.+34.*J},17.,6.);
            }
            W.Lamp({39400.,-1908.,224.},{.892f,.819f,.681f},1347.f,282.f);
            W.Base=House;
        }

        static void ReceiptBox(Workshop& W)
        {
            W.Base=Deck;
            W.Offset={36100.,-186.,0.};
            W.Box(Pine,{0.,4.,127.},{174.,21.,189.});
            W.Box(Brass,{0.,15.,127.},{152.,6.,181.});
            W.Box(Cream,{0.,19.,127.},{142.,6.,172.});
            W.Box(Navy,{0.,24.,182.},{129.,5.,44.});
            W.Label(Deck,{0.,27.,181.},TEXT("CLAIM SLIPS"),13.f,90.);
            W.Box(Sea,{0.,21.,127.},{107.,12.,51.});
            W.Coin(Deck,Brass,{-24.,31.,127.},43.,11.);
            W.Coin(Deck,Cream,{-24.,36.,127.},33.,4.);
            W.Label(Deck,{-24.,38.58,127.},TEXT("91"),13.67f,90.,FColor(41,37,22));
            W.Coin(Deck,Lead,{24.,31.,127.},33.,12.);
            W.Coin(Deck,Amber,{24.,37.,127.},25.,6.);
            W.Box(Lead,{0.,18.,81.},{117.,29.,19.});
            W.Box(Ebony,{0.,33.,85.},{104.,3.,8.});
            W.Box(Gold,{0.,18.,55.},{121.,31.,7.});
            W.Box(Cream,{0.,36.,73.},{58.,1.33,27.},FRotator(0.,0.,8.));
            W.Box(Burgundy,{0.,37.44,71.},{55.,1.,3.});
            for(int I=0;I<8;++I)
                W.Box(Indigo,{-24.+7.*I,38.,64.},{2.,1.,6.});
            W.Lamp({-38.,104.,184.},{1.f,.737f,.49f},432.f,196.f);
            W.Offset=FVector::ZeroVector;
        }

        static void LandingBell(Workshop& W)
        {
            W.Base=Deck;
            W.Offset={41900.,-202.,0.};
            W.Box(Lead,{0.,3.,143.},{215.,31.,153.});
            W.Box(Copper,{0.,19.,148.},{211.,8.,126.});
            W.Box(Navy,{0.,24.,148.},{207.,5.,116.});
            W.Box(Carbon,{0.,12.,215.},{195.,47.,14.});
            W.Rod(Copper,{0.,15.,219.},{0.,15.,253.},7.);
            W.Label(Deck,{0.,27.,101.},TEXT("THE SOUNDINGS"),8.24f,90.);
            const TCHAR* Names[]={TEXT("FIRST SHIFT"),TEXT("CLAIM MADE"),TEXT("RETURNED"),
                                  TEXT("ON HOLD"),TEXT("PAIRED")};
            for(int J=0;J<5;++J){
                const Group Signal=Group(First+J);
                const Tone Glow=J==0?Stone:J==1?Beacon:J==2?Ice:J==3?Vermilion:Mint;
                W.Label(Signal,{0.,27.,129.},Names[J],19.f,90.,J==0?FColor(224,212,178):
                        J==1?FColor(255,205,78):J==2?FColor(103,182,255):
                        J==3?FColor(255,114,81):FColor(111,255,189));
                for(double S:{-1.,1.}){
                    W.Add(Signal,Glow,{93.*S,28.,153.},{6.,4.,78.});
                    W.Add(Signal,Glow,{57.*S,28.,174.},{41.,4.,7.});
                }
            }
            W.Offset=FVector::ZeroVector;
            W.Parts[Bell]->SetRelativeLocation({41900.,-166.,208.});
            W.Base=Bell;
            W.Post(Indigo,{0.,0.,-5.},8.,13.);
            W.Orb(Brass,{0.,0.,-23.},{33.,21.,37.});
            W.Post(Copper,{0.,0.,-32.},32.,16.);
            W.Post(Gold,{0.,0.,-38.},36.,9.);
            W.Post(Brass,{0.,0.,-42.},37.,4.);
            W.Orb(Amber,{0.,0.,-47.},{11.,12.,14.});
            W.Base=House;
        }

        static void Stall(Workshop& W,int I)
        {
            const bool Lower=I>=3;
            const double X=I==1||I==3?38000.:I==2?40700.:I==4?38700.:I==5?40200.:41000.;
            W.Offset={X,-1705.,Lower?-440.:0.};
            const TCHAR* Names[]={TEXT(""),TEXT("HERRING"),TEXT("FISH OFFICE"),TEXT("SHOE REPAIR"),
                                  TEXT("SOLE PRESS"),TEXT("DRYING"),TEXT("CLAIM DESK")};
            W.Box(Lower?Walnut:Sea,{0.,35.,44.},{418.,54.,87.});
            W.Box(Brass,{0.,35.,87.},{433.,58.,6.});
            W.Box(Lower?Oak:Cream,{0.,36.,93.},{441.,62.,6.});
            W.Box(Indigo,{0.,62.,46.},{314.,5.,59.});
            W.Box(Lower?Rose:Cream,{0.,65.,46.},{303.,4.,51.});
            W.Label(House,{0.,67.4,46.},Names[I],24.f,90.,Lower?FColor(254,217,144):FColor(85,28,11));
            W.Box(Lead,{0.,14.,277.},{431.,71.,24.});
            W.Box(Lower?Copper:Tile,{0.,0.,239.},{377.,31.,59.});
            W.Box(Lower?Burgundy:Cream,{0.,16.,239.},{371.,5.,51.});
            W.Label(House,{0.,19.,239.},Names[I],27.f,90.,Lower?FColor(255,223,144):FColor(101,36,20));
            W.Box(Lower?Amber:Pearl,{0.,34.,262.},{382.,17.,7.});
            for(double S:{-1.,1.}){
                W.Box(Lead,{202.*S,5.,139.},{17.,37.,277.});
                W.Box(Brass,{202.*S,24.,157.},{8.,7.,206.});
                W.Box(Indigo,{177.*S,62.,42.},{17.,6.,57.});
                W.Box(Copper,{184.*S,64.,82.},{49.,6.,14.});
            }
            W.Lamp({51.,126.,197.},Lower?FLinearColor(1.f,.683f,.404f):
                   FLinearColor(.631f,.849f,1.f),427.f,263.f);
            W.Lamp({-142.,116.,163.},Lower?FLinearColor(.773f,.617f,.571f):
                   FLinearColor(.48f,.841f,1.f),178.f,168.f);
            W.Offset=FVector::ZeroVector;
        }

        static void Fish(Workshop& W,double X,double Y,double Z,double S)
        {
            // Silver herring: curved spine, pale belly and forked tail.
            W.Orb(Silver,{X,Y,Z},{48.,14.,14.});
            W.Orb(Tile,{X,Y-.83,Z+3.2},{46.,13.86,9.15});
            W.Orb(White,{X,Y+3.13,Z-2.2},{41.,9.,8.61});
            W.Orb(Mist,{X+S*19.,Y,Z},{15.,13.32,13.41});
            W.Coin(House,Gold,{X+S*21.,Y+6.14,Z+1.5},4.1,2.);
            W.Coin(House,Ebony,{X+S*21.,Y+7.31,Z+1.5},2.51,1.);
            W.Limb(Zinc,{X+S*6.71,Y+6.43,Z},{X-S*1.47,Y+8.37,Z-1.66},2.54,3.1,.76);
            for(double D:{-1.,1.})
                W.Limb(Lead,{X-S*19.33,Y,Z},{X-S*31.,Y+1.,Z+6.61*D},3.87,5.13,3.);
        }

        static void WetFish(Workshop& W)
        {
            W.Offset={38000.,-1705.,0.};
            for(double S:{-1.,1.}){
                W.Box(Sea,{S*117.,34.,103.},{146.,57.,13.});
                W.Box(White,{S*117.,34.,109.},{143.,54.,6.});
                for(int J=0;J<11;++J){
                    const double Y=19.+std::fmod(J*53.21,39.);
                    W.Box(J%2?Ice:Mist,{S*(53.+J*12.6),Y,113.},{14.,11.,11.},
                          FRotator(J*23.,J*69.,J*7.12));
                }
                for(int J=0;J<2;++J){
                    Fish(W,S*(87.+J*65.),43.,120.+2.*J,J?1.:-1.);
                    Fish(W,S*(78.+J*65.),22.,123.,J?-1.:1.);
                }
            }
            W.Box(Lead,{0.,32.,101.},{89.,39.,9.});
            W.Box(Pine,{0.,35.,120.},{58.,33.,34.});
            W.Coin(House,Carbon,{0.,52.,125.},49.,11.);
            W.Coin(House,Brass,{0.,59.,125.},46.,6.);
            W.Coin(House,Cream,{0.,62.,125.},41.,3.);
            for(int J=0;J<19;++J){
                const double A=.2443461*J-2.199115;
                W.Rod(J%3?Lead:Carbon,{15.*std::sin(A),64.,125.+15.*std::cos(A)},
                      {19.1*std::sin(A),64.,125.+19.1*std::cos(A)},J%3?.81:1.31);
            }
            W.Label(House,{0.,63.79,116.},TEXT("KG"),4.88f,90.,FColor(28,47,43));
            W.Coin(House,Gold,{0.,66.,125.},5.,2.44);
            W.Post(Zinc,{0.,34.,148.},17.,24.);
            W.Orb(Zinc,{0.,34.,155.},{84.,51.,12.});
            W.Orb(Silver,{0.,34.,159.},{78.,47.,7.});
            W.Post(Lead,{38.,-6.,271.},11.,287.);
            W.Rod(Zinc,{38.,-6.,225.},{12.,34.,225.},9.);
            W.Post(Lead,{12.,34.,218.},8.88,16.);
            W.Post(Copper,{12.,34.,212.},11.,4.);
            W.Add(Drips,Water,{0.,34.,162.},{34.,33.,2.},FRotator::ZeroRotator,Cylinder);
            W.Offset=FVector::ZeroVector;
            W.Parts[Needle]->SetRelativeLocation({38000.,-1640.,125.});
            W.Add(Needle,Rust,{0.,0.,5.5},{1.39,.74,24.});
            // The drop group translates one period. Mask the first and
            // last drop within the nozzle and bowl during each wrap.
            W.Parts[Drops]->SetRelativeLocation({38012.,-1671.,211.});
            for(int K=0;K<5;++K)
                W.Add(Drops,Ice,{0.,0.,-9.97*K},{1.92,1.83,4.12},FRotator::ZeroRotator,Ball);
            W.Parts[ShadeLamp]->SetRelativeLocation({37917.,-1662.,269.});
            W.Base=ShadeLamp;
            W.Post(Carbon,{0.,0.,-27.},2.18,54.);
            W.Post(Pine,{0.,0.,-57.},36.,13.);
            W.Post(Brass,{0.,0.,-64.},39.,5.);
            W.Orb(Pearl,{0.,0.,-69.},{24.,24.,21.});
            W.Lamp({0.,0.,-81.},{.622f,.923f,1.f},173.f,107.f);
            W.Base=House;
        }

        static void Glove(Workshop& W,double X,double Y,double H,double S)
        {
            W.Orb(Navy,{X,Y,H},{12.6,6.1,15.7});
            W.Box(Sea,{X,Y,H+8.3},{13.,7.2,6.36});
            W.Box(Cream,{X,Y+.55,H+9.25},{13.1,7.27,1.65});
            W.Limb(Navy,{X+4.4*S,Y,H+2.3},{X+8.3*S,Y+1.1,H-4.8},3.91,3.46,2.15);
            for(int J=0;J<4;++J){
                const double U=J-1.5;
                W.Limb(Indigo,{X+U*2.82*S,Y,H-4.},
                       {X+U*3.5*S,Y+.45,H-13.7+U*U},2.81,3.03,2.43);
                W.Orb(Mist,{X+U*3.17*S,Y+1.4,H-8.3+std::sin(J*4.)},{.81,.61,2.21});
            }
        }

        static void CounterTools(Workshop& W,bool Repair)
        {
            W.Offset={Repair?38000.:40700.,-1705.,Repair?-440.:0.};
            for(int J=0;J<4;++J){
                const double H=106.+J*26.7;
                W.Box(Repair?Oak:Stone,{-138.,7.,H},{65.,41.,6.});
                for(int K=0;K<3;++K){
                    const double X=-161.+K*23.;
                    W.Box((J+K)%2?Rose:Pine,{X,6.,H+12.},{19.,29.,18.});
                    W.Box(Cream,{X,21.,H+13.},{17.,2.,7.});
                    W.Box(Lead,{X,23.,H+13.},{11.,2.,2.});
                }
            }
            W.Box(Indigo,{-16.,31.,100.},{93.,54.,7.});
            if(Repair){
                // A wooden last on a cast-iron stand, leather offcuts,
                // thread cones and a hand-ground awl.
                W.Box(Tan,{-57.,42.,105.},{44.,27.,2.},FRotator(0.,9.,0.));
                W.Box(Chestnut,{-59.,43.,107.},{42.,24.,3.},FRotator(0.,-12.,0.));
                W.Post(Lead,{-1.,32.,109.},34.,11.);
                W.Post(Carbon,{-1.,32.,122.},9.,22.);
                W.Orb(Oak,{-11.,32.,135.},{44.,18.,11.});
                W.Orb(Cedar,{-1.,32.,142.},{21.,16.,26.},FRotator(18.,0.,0.));
                W.Orb(Tan,{-18.,32.,138.},{28.,16.,13.},FRotator(7.,0.,0.));
                W.Coin(House,Brass,{-1.,40.,143.},6.,3.);
                W.Rod(Lead,{-75.,52.,109.},{-53.,52.,111.},1.11);
                W.Limb(Oak,{-53.,52.,111.},{-39.,52.,112.},4.36,5.14,3.47);
                for(int K=0;K<3;++K){
                    W.Post(Copper,{133.+14.*K,32.,108.},8.,23.);
                    W.Post(K%2?Rose:Cream,{133.+14.*K,32.,108.},12.,17.);
                }
            }else{
                W.Box(Stone,{-16.,31.,104.},{88.,49.,2.});
                W.Box(Cream,{-37.,31.,105.67},{42.,48.,1.});
                W.Box(Brass,{3.,42.,112.},{26.,27.,16.});
                W.Box(Carbon,{3.,56.,113.},{24.,2.,11.});
                W.Label(House,{3.,57.4,113.},TEXT("FISH"),5.47f,90.);
                for(int J=0;J<8;++J)
                    W.Box(Lead,{-37.,11.+5.21*J,106.29},{35.,.81,.34});
                W.Rod(Rust,{-45.,12.,106.86},{-37.,51.,106.86},1.27);
                W.Post(Copper,{-84.,31.,127.},8.,61.);
                W.Box(Navy,{-84.,31.,151.},{51.,7.,16.});
                W.Label(House,{-84.,35.,151.},TEXT("LANDINGS"),6.41f,90.);
                W.Box(Lead,{142.,2.,151.},{57.,11.,7.});
                Glove(W,131.,11.,137.,1.);
                Glove(W,153.,11.,137.,-1.);
            }
            W.Box(Cream,{61.,47.,97.42},{50.,29.,2.43});
            W.Rod(Lead,{43.,38.,99.16},{71.,49.,99.16},1.63);
            W.Offset=FVector::ZeroVector;
        }

        static void SolePress(Workshop& W)
        {
            W.Offset={38700.,-1707.,-440.};
            W.Box(Carbon,{0.,23.,110.},{235.,52.,27.});
            W.Box(Walnut,{0.,21.,164.},{189.,38.,85.});
            W.Box(Gold,{0.,42.,164.},{176.,6.,79.});
            W.Box(Lead,{0.,46.,164.},{172.,4.,73.});
            W.Box(Copper,{0.,51.,194.},{158.,7.,9.});
            // Full-size cast displayed above a magnified pressure print.
            W.Orb(Stone,{-48.,50.,158.},{41.,8.,31.});
            W.Orb(Stone,{-12.,50.,160.},{72.,8.,21.},FRotator(2.,0.,0.));
            W.Orb(Stone,{35.,50.,158.},{67.,8.,42.},FRotator(-4.,0.,0.));
            W.Box(Carbon,{-49.,54.,159.},{23.,2.,22.});
            for(int I=0;I<4;++I)
                W.Box(Zinc,{-49.,55.,151.+5.*I},{19.,1.1,2.34});
            for(int I=0;I<5;++I)
                W.Box(Lead,{-23.+9.*I,54.,159.},{4.,2.,14.36},FRotator(-12.,0.,0.));
            for(int I=0;I<6;++I){
                const double X=24.+6.76*I;
                const double U=I-2.;
                W.Rod(Lead,{X,54.,158.},{X+3.2,54.,170.-U*U*.63},2.51);
                W.Rod(Lead,{X,54.,158.},{X+3.2,54.,146.+U*U*.63},2.51);
            }
            W.Box(Sea,{0.,49.,109.},{167.,9.,21.});
            for(int I=0;I<3;++I){
                const double X=(I-1)*48.;
                W.Label(House,{X,54.08,110.},I==0?TEXT("HEEL"):I==1?TEXT("ARCH"):TEXT("TOE"),
                        9.1f,90.);
            }
            // A rolling head and its pointer wrap the same section of
            // the impression as the selected brass detent below.
            W.Add(Press,Gold,{0.,61.,193.},{49.,13.,21.});
            W.Add(Press,Carbon,{0.,68.,193.},{31.,3.,12.});
            W.Add(Press,Amber,{0.,69.,193.},{22.,3.,4.41});
            W.Add(Press,Gold,{0.,59.,133.},{41.,3.,3.91});
            for(double S:{-1.,1.}){
                W.Add(Press,Gold,{S*19.,59.,157.},{3.,4.,51.});
                W.Post(Lead,{S*104.,24.,149.},14.,106.);
                W.Post(Brass,{S*104.,24.,193.},21.,11.);
                W.Coin(House,Gold,{S*104.,31.,156.},27.,17.);
            }
            W.Add(Follower,Amber,{0.,56.,102.},{39.,3.,3.45});
            W.Offset=FVector::ZeroVector;
        }

        static void LeftShoe(Workshop& W,double X,double Y,double Z,double R,bool Small)
        {
            // Both shoes point west. The toe swells on the north side and
            // the arch cuts into the same side on each of these two lasts.
            const Tone Upper=Small?Claret:Chestnut;
            W.Orb(Carbon,{X,Y,Z+1.43*R},{39.*R,15.1*R,4.*R});
            W.Orb(Carbon,{X-10.*R,Y+1.31*R,Z+1.5*R},{21.*R,15.9*R,3.5*R});
            W.Box(Ebony,{X+12.*R,Y,Z+1.84*R},{11.*R,13.*R,3.22*R});
            W.Orb(Upper,{X,Y,Z+5.13*R},{39.4*R,14.51*R,8.14*R});
            W.Orb(Upper,{X-11.*R,Y+1.32*R,Z+5.61*R},{18.*R,15.1*R,8.24*R});
            W.Orb(Upper,{X+9.*R,Y,Z+8.44*R},{20.4*R,15.13*R,12.1*R});
            W.Orb(Ebony,{X+10.*R,Y,Z+12.42*R},{15.31*R,12.*R,6.4*R});
            for(int J=0;J<4;++J){
                const double U=X+(J*2.41-8.)*R;
                const double H=Z+(9.11+J*.87)*R;
                W.Rod(Tan,{U,Y+4.63*R,H-1.37*R},{U+2.*R,Y-4.66*R,H+.33*R},.89*R);
            }
            W.Box(Cream,{X+10.*R,Y+7.64*R,Z+13.66*R},{13.3*R,.81*R,15.22*R},FRotator(-8.,0.,0.));
            W.Box(Rust,{X+9.36*R,Y+8.23*R,Z+17.84*R},{10.*R,.51*R,1.29*R},FRotator(-8.,0.,0.));
            for(int J=0;J<3;++J)
                W.Box(Lead,{X+(7.11+J*2.44)*R,Y+8.33*R,Z+11.76*R},{.91*R,.7*R,5.71*R});
        }

        static void Cabinet(Workshop& W)
        {
            W.Offset={40200.,-1705.,-440.};
            W.Box(Lead,{0.,9.,151.},{241.,53.,111.});
            W.Box(Carbon,{0.,32.,151.},{231.,11.,99.});
            W.Box(Brass,{0.,39.,151.},{211.,6.,88.});
            W.Box(Indigo,{0.,42.,153.},{206.,3.,82.});
            W.Box(Oak,{0.,45.,122.},{211.,39.,11.});
            W.Box(Brass,{0.,63.,122.},{213.,7.,6.33});
            W.Box(Lead,{0.,46.,186.},{216.,22.,17.});
            W.Box(Carbon,{0.,54.,107.},{183.,13.,17.});
            W.Box(Brass,{69.,50.,169.},{57.,7.,5.});
            W.Add(Heat,Amber,{0.,58.,179.},{198.,4.,6.});
            W.Add(Damp,Ice,{0.,58.,179.},{198.,4.,6.});
            W.Label(Heat,{0.,61.4,107.},TEXT("WARM AIR"),8.1f,90.,FColor(255,173,57));
            W.Label(Damp,{0.,61.4,107.},TEXT("DAMP"),8.1f,90.,FColor(121,202,254));
            W.Coin(Heat,Amber,{59.,62.,107.},9.,4.);
            W.Coin(Damp,Ice,{59.,62.,107.},9.,4.);
            LeftShoe(W,-62.,49.,128.,1.31,false);
            LeftShoe(W,-2.,49.,128.,.91,true);
            Glove(W,57.,50.,155.,1.);Glove(W,82.,50.,155.,-1.);
            for(int K=0;K<9;++K){
                const double X=-83.+11.*K;
                W.Add(Damp,Ice,{X,58.41,133.+1.11*std::cos(K*7.)},{2.7,1.31,3.61},FRotator::ZeroRotator,Ball);
            }
            for(double S:{-1.,1.}){
                W.Post(Copper,{S*138.,23.,172.},24.,151.);
                W.Post(Zinc,{S*138.,23.,189.},31.,13.);
                W.Post(Brass,{S*138.,23.,132.},31.,13.);
                W.Rod(Lead,{S*138.,23.,173.},{S*99.,23.,173.},14.);
            }
            W.Offset=FVector::ZeroVector;
        }

        static void ClaimCounter(Workshop& W)
        {
            W.Offset={41000.,-1705.,-440.};
            W.Box(Carbon,{0.,0.,152.},{271.,31.,110.});
            W.Box(Walnut,{0.,12.,112.},{237.,33.,31.});
            W.Box(Brass,{0.,31.,112.},{208.,7.,24.});
            W.Box(Ebony,{0.,34.,112.},{131.,2.,19.});
            W.Add(Drawer,Oak,{0.,25.,112.},{125.,41.,17.});
            W.Add(Drawer,Brass,{0.,47.,112.},{41.,4.,13.});
            W.Add(Drawer,Indigo,{0.,51.,112.},{27.,7.,4.});
            W.Add(Ticket,Cream,{0.,44.,126.},{39.,11.,16.});
            W.Add(Ticket,Claret,{0.,50.,130.},{34.,2.,3.});
            W.Label(Ticket,{0.,50.6,124.},TEXT("CLAIM"),5.44f,90.,FColor(43,41,21));
            W.Box(Oak,{0.,7.,166.},{177.,19.,72.});
            W.Box(Brass,{0.,16.,169.},{117.,6.,37.});
            W.Box(Indigo,{0.,19.,169.},{109.,5.,31.});
            W.Label(Claim,{0.,22.21,169.},TEXT("RETURNED"),12.31f,90.);
            W.Rod(Brass,{-169.,30.,206.},{169.,30.,206.},6.71);
            for(double S:{-1.,1.}){
                const Group Side=S<0.?ClothL:ClothR;
                for(int I=0;I<7;++I){
                    const double X=S*(6.+I*12.);
                    W.Add(Side,I%2?Burgundy:Rose,{X,28.,168.},{15.,15.,72.-I%3},
                          FRotator::ZeroRotator,Cylinder);
                    W.Add(Side,Gold,{X,28.,137.},{15.3,15.3,4.},FRotator::ZeroRotator,Cylinder);
                    W.Add(Side,Brass,{X,29.,203.},{6.,6.,12.},FRotator::ZeroRotator,Cylinder);
                }
            }
            W.Offset=FVector::ZeroVector;
        }

        static void Shutters(Workshop& W)
        {
            // Retired stalls, end-grain crates, drying racks and slatted
            // shutters only occupy the strip behind the six approach marks.
            W.Base=House;
            for(int K=0;K<2;++K){
                const double H=K?-440.:0.;
                W.Offset={0.,0.,H};
                for(int I=0;I<20;++I){
                    const double X=37310.+I*216.;
                    if((K&&I==0)||std::abs(X-39400.)<265.||std::abs(X-38000.)<334.)continue;
                    if(!K&&std::abs(X-40700.)<342.)continue;
                    if(K&&(std::abs(X-38700.)<336.||std::abs(X-40200.)<342.||
                           std::abs(X-41000.)<342.))continue;
                    W.Box(K?Oak:Pine,{X,-1714.,129.},{199.,23.,251.});
                    W.Box(K?Copper:Zinc,{X,-1699.,233.},{182.,8.,22.});
                    for(int J=0;J<9;++J)
                        W.Box(I%3?Lead:Sea,{X,-1694.,104.+J*13.},{173.,9.,11.6});
                    W.Box(Brass,{X,-1688.,99.},{51.,7.,7.});
                    W.Box(K?Walnut:Tile,{X,-1684.,37.},{173.,67.,74.});
                    W.Box(Indigo,{X,-1651.,41.},{154.,9.,49.});
                    W.Box(Cream,{X-40.,-1646.,42.},{47.,5.,31.});
                    W.Box(K?Chestnut:Indigo,{X-40.,-1643.,42.},{35.,3.,7.});
                    W.Box(Brass,{X+41.,-1641.,41.},{41.,8.,8.});
                    if(I%2){
                        W.Post(Lead,{X+43.,-1671.,99.},41.,51.);
                        W.Post(K?Tan:Cream,{X+43.,-1671.,117.},45.,11.);
                    }
                }
            }
            W.Offset=FVector::ZeroVector;
            // Deep folded roof and north lights give the market its
            // sawtooth silhouette on the approach from the west.
            W.Box(Sea,{39400.,-945.,431.},{4400.,1600.,24.});
            for(int I=0;I<11;++I){
                const double X=37400.+I*400.;
                W.Box(Lead,{X,-945.,505.},{437.,1551.,21.},FRotator(19.,0.,0.));
                W.Box(Zinc,{X+184.,-945.,504.},{11.,1542.,141.});
                W.Box(Celadon,{X+184.,-223.,512.},{14.,129.,103.});
                W.Box(Tile,{X,-233.,463.},{361.,66.,42.});
                W.Box(Brass,{X,-189.,467.},{317.,22.,13.});
                for(double S:{-1.,1.}){
                    W.Post(Sea,{X+S*97.,-1540.,639.},79.,249.);
                    W.Post(Lead,{X+S*97.,-1540.,749.},91.,21.);
                    W.Post(Copper,{X+S*97.,-1540.,709.},83.,11.);
                }
            }
        }

        static void Portrait(Workshop& W,bool Clerk)
        {
            const Tone Skin=Clerk?Porcelain:Umber;
            const Tone Shade=Clerk?Ochre:Mahogany;
            const Tone Hair=Clerk?Ginger:Zinc;
            const Group Lids=Clerk?RuthLid:JonahLid;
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
                W.Limb(Clerk?Ginger:Zinc,{1.24*S,10.69,14.05},{4.18*S,10.31,14.47+S*.37},.76,.74,.66);
                W.Limb(Clerk?Ginger:Zinc,{4.18*S,10.31,14.58},{5.93*S,9.08,13.9},.61,.47,.56);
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
                // Ruth shares Lionel's sweep and raised left brow. Wind
                // from the quay has teased two locks out of the plait.
                W.Orb(Ginger,{-.61,1.47,21.68},{17.84,16.11,8.31},FRotator(7.,0.,0.));
                W.Orb(Ginger,{0.,-5.61,11.89},{17.31,11.46,17.43});
                for(int J=0;J<7;++J){
                    const double X=-5.67+J*1.74;
                    W.Limb(J%4?Ginger:Rust,{X,8.52,19.7+J*.36},{X+3.39,-4.9,22.54},
                           3.52,5.32,3.5);
                }
                for(int J=0;J<5;++J)
                    W.Orb(J%2?Ginger:Chestnut,{J%2?-1.61:1.31,-10.42,9.14-J*3.48},
                          {7.52,6.51,9.13},FRotator(J%2?23.:-21.,0.,0.));
                W.Orb(Blue,{0.,-10.72,-6.1},{6.74,6.2,3.38});
                for(double S:{-1.,1.}){
                    W.Limb(Ginger,{S*6.21,5.17,21.43},{S*8.14,.56,9.74},6.14,4.39,4.18);
                    W.Limb(Ginger,{S*6.69,6.12,18.56},{S*7.94,4.11,12.23},2.11,1.96,1.14);
                    W.Limb(Rust,{S*7.96,4.61,13.41},{S*7.63,5.76,8.31},1.17,.81,1.08);
                    for(int J=0;J<3;++J)
                        W.Orb(Ochre,{S*(2.73+.77*J),10.59-.22*J,10.62-.48*(J%2)},{.27,.21,.23});
                }
            }else{
                // Close-cropped salt and pepper hair, bronze reading
                // glasses just below the eyes and a full silver beard.
                W.Orb(Lead,{0.,-1.27,19.21},{18.67,17.92,12.23});
                for(int J=0;J<19;++J){
                    const double A=.330693964*J;
                    W.Orb(J%4?Zinc:Lead,{7.37*std::cos(A),7.34*std::sin(A),19.74+std::sin(A*4.)},
                          {4.31,5.46,4.71});
                }
                W.Orb(Zinc,{0.,6.38,1.41},{13.67,10.51,8.42});
                W.Orb(Silver,{0.,8.81,1.4},{11.27,6.31,7.36});
                for(double S:{-1.,1.}){
                    W.Limb(Stone,{7.91*S,4.17,16.74},{S*7.21,5.63,7.14},3.13,3.26,2.91);
                    W.Limb(Zinc,{6.38*S,6.66,8.74},{S*4.19,8.34,1.37},4.44,4.28,4.);
                    W.Limb(Silver,{.32*S,11.39,7.28},{S*3.26,10.64,6.47},1.69,1.26,1.14);
                    for(int J=0;J<4;++J){
                        const double X=S*(J+.56);
                        W.Limb(J%3?Silver:Stone,{X,10.67,4.04},{X*1.06,11.18,-1.76+J*.31},
                               .88,1.11,.81);
                    }
                    W.Limb(Shade,{S*1.32,11.14,10.71},{S*5.69,9.19,10.13},.24,.22,.37);
                    W.Rod(Brass,{S*.61,13.26,11.46},{S*6.92,12.11,11.52},.34);
                    W.Rod(Brass,{S*6.89,12.19,11.57},{S*8.6,3.61,12.81},.36);
                    W.Rod(Copper,{S*6.84,12.18,11.61},{S*6.2,12.37,8.81},.23);
                    W.Rod(Copper,{S*6.26,12.37,8.81},{S*2.08,13.44,8.73},.24);
                    W.Rod(Copper,{S*2.13,13.43,8.71},{S*1.02,13.32,11.25},.27);
                }
                W.Rod(Brass,{-.71,13.33,11.44},{.71,13.33,11.44},.32);
            }
        }

        static void Garments(Workshop& W,bool Clerk)
        {
            // Weight on one heel, the other foot advanced. Both soles rest
            // on their own deck and the hips sit slightly behind the toes.
            const Tone Cloth=Clerk?Navy:Pine;
            const Tone Edge=Clerk?Blue:Lead;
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
            W.Orb(Clerk?Porcelain:Umber,{0.,3.49,Shoulder+8.18},{12.34,13.11,19.61});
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
                W.Box(Copper,{-7.,21.1,110.23},{4.1,2.82,11.84});
                W.Box(Lead,{-2.63,20.73,107.83},{2.36,2.21,7.86});
            }
            const double Y=Clerk?15.6:19.94;
            W.Box(Indigo,{10.76,Y,Chest},{8.51,2.48,10.35},FRotator(0.,0.,5.));
            W.Box(White,{10.76,Y+1.51,Chest-.77},{7.66,.69,7.18});
            W.Orb(Copper,{10.76,Y+1.43,Chest+4.72},{2.,1.76,1.75});
            W.Label(W.Base,{10.76,Y+1.99,Chest+.61},Clerk?TEXT("FINCH"):TEXT("BELL"),
                    2.02f,90.,FColor(26,42,55));
            W.Box(Lead,{10.76,Y+1.94,Chest-2.13},{5.,.24,.63});
        }

        static void Hands(Workshop& W,bool Clerk)
        {
            const Tone Fabric=Clerk?Navy:Pine;
            const Tone Skin=Clerk?Porcelain:Umber;
            for(double S:{-1.,1.}){
                const double H=S<0.?-2.:3.;
                W.Limb(Fabric,{23.*S,0.,0.},{S*19.76,16.78,H},11.85,12.32,10.3);
                W.Orb(Clerk?Blue:Lead,{S*20.,16.3,H},{11.7,9.43,11.64});
                W.Limb(Skin,{19.*S,18.,H},{15.31*S,26.,H+1.9},8.26,6.46,4.17);
                for(int J=0;J<4;++J){
                    const double X=15.7*S+1.81*(J-1.5);
                    W.Limb(Skin,{X,26.,H+1.38},{X-2.12*S,31.-J*.55,H-.61},1.81,1.9,1.79);
                }
                W.Limb(Skin,{14.*S,22.,H+1.41},{10.87*S,26.37,H+4.31},2.67,2.58,1.71);
            }
            if(Clerk){
                W.Box(Cream,{13.24,26.74,8.76},{9.52,.81,11.81},FRotator(9.,0.,1.3));
                W.Box(Burgundy,{12.76,27.2,10.12},{8.1,.47,1.31},FRotator(9.,0.,1.3));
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
                const Group Body=Clerk?Ruth:Jonah;
                const Group Head=Clerk?RuthHead:JonahHead;
                const Group Lids=Clerk?RuthLid:JonahLid;
                const Group Wrist=Clerk?RuthHand:JonahHand;
                const double X=Clerk?40767.:38067.;
                const double H=Clerk?0.:-440.;
                const FVector Neck(X,-1709.11,H+(Clerk?139.5:149.));
                W.Parts[Body]->SetRelativeLocation({X,-1712.6,H});
                W.Parts[Head]->SetRelativeLocation(Neck);
                W.Parts[Lids]->SetRelativeLocation(Neck);
                W.Parts[Wrist]->SetRelativeLocation({X,-1708.6,H+(Clerk?108.:111.)});
                W.Base=Body;Garments(W,Clerk);
                W.Base=Head;Portrait(W,Clerk);
                W.Base=Wrist;Hands(W,Clerk);
            }
            W.Base=House;
        }

        void Perform(double Time,double Dt,bool Cut,int Site,bool Returned,uint64& Mask)
        {
            for(int I=0;I<2;++I){
                const bool Clerk=I==0;
                const Group Head=Clerk?RuthHead:JonahHead;
                const Group Lids=Clerk?RuthLid:JonahLid;
                const Group Wrist=Clerk?RuthHand:JonahHand;
                const double Meet=Site==(Clerk?2:3)?1.:(Returned?.37:0.);
                Look[I]+=(Meet-Look[I])*(Cut?1.:1.-std::exp(-Dt*4.12));
                const double A=Look[I];
                const double Phase=Time*(Clerk?1.74:1.31)+2.34*I;
                const double B=std::sin(Phase),K=std::cos(Phase*.72);
                const double Tilt=(Clerk?22.:29.)*(1.-A)+3.37*A+B+1.62*K*A;
                const double Turn=(Clerk?31.:38.)*(1.-A)+A*14.;
                const FRotator Gaze(1.62*K,Turn+1.82*B,Tilt);
                Nodes[Head]->SetRelativeRotation(Gaze);
                Nodes[Wrist]->SetRelativeRotation(Clerk?
                    FRotator(B*1.47,1.14*K,5.21-17.73*A+1.52*B):
                    FRotator(.82*B,1.22*K,7.68-13.32*A+1.48*K));
                Mask|=Bit(Clerk?Ruth:Jonah)|Bit(Head)|Bit(Wrist);
                if(std::fmod(Time+2.63*I+.61,5.21+.49*I)<.126){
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
            const int Landing=Z< -220.?1:0;
            const bool Docked=std::abs(Z+440.*Landing)<.51;
            if(Docked)Mask|=Bit(Group(Display0+Landing));
            for(int I=0;I<3;++I){
                const double Travel=I==2?Z:0.;
                const double Open=Docked&&(I==2||I==Landing)?Door:0.;
                for(int K=0;K<3;++K){
                    const double Closed=(.5+K)*100./3.;
                    const double Gap=Closed+(119.-Closed)*Open;
                    const Group Left=Group(DoorG0+6*I+2*K);
                    const Group Right=Group(DoorG1+6*I+2*K);
                    Nodes[Left]->SetRelativeLocation({39400.-Gap,0.,Travel});
                    Nodes[Right]->SetRelativeLocation({39400.+Gap,0.,Travel});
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
            Wharf(W);Ramp(W);Street(W);Facade(W);
            Storey(W,0);Storey(W,1);Lift(W);
            ReceiptBox(W);LandingBell(W);Shutters(W);
            for(int I=1;I<=6;++I)Stall(W,I);
            WetFish(W);CounterTools(W,false);CounterTools(W,true);
            SolePress(W);Cabinet(W);ClaimCounter(W);Personnel(W);
            WorkLamp=W.Lamp({40200.,-1607.,-279.},{.257f,.594f,1.f},123.f,143.f);
            W.Base=Deck;
            NoticeLamp=W.Lamp({41900.,-82.,133.},{.81f,.541f,.339f},101.f,184.f);
            for(auto* Node:Nodes)Node->SetVisibility(false,true);
            return true;
        }

        void Update(double Time,bool Visible,bool Wet,int Site,int Index,int Decision,
                    double Height,double Door,int Level,bool Dry,bool Returned)
        {
            if(!Nodes[Deck])return;
            if(!Visible||!std::isfinite(Time)||!std::isfinite(Height)||!std::isfinite(Door)){
                Show(0);Last=-1.;return;
            }
            const bool Cut=Last<0.||Time<Last||Time-Last>1.;
            const double Dt=FMath::Clamp(Time-Last,0.,.15);
            const double Ease=Cut?1.:1.-std::exp(-Dt*5.91);
            const int End=Decision>=1&&Decision<=4?Decision:0;
            const int Key=FMath::Clamp(Index,0,2);
            uint64 Mask=Bit(Deck)|Bit(House)|Bit(Car)|Bit(Glare)|Bit(ShadeLamp)|Bit(Needle)|
                Bit(Press)|Bit(Follower)|Bit(ClothL)|Bit(ClothR)|Bit(Drawer)|Bit(Bell)|
                Bit(Dry?Heat:Damp)|Bit(Returned?Claim:Ticket)|Bit(Group(First+End));
            MoveCar(FMath::Clamp(Height*100.,-440.,0.),FMath::Clamp(Door,0.,1.),Mask);

            Nodes[Glare]->SetRelativeLocation({9.*std::sin(Time*1.46),17.*std::cos(Time),.45*std::sin(Time*1.83)});
            Nodes[ShadeLamp]->SetRelativeRotation(FRotator((Wet?7.61:2.3)*std::sin(Time*1.61),0.,1.72*std::cos(Time)));
            const double Stream=std::fmod(Time*82.,9.97);
            if(Wet){
                Mask|=Bit(Rain)|Bit(Drops)|Bit(Drips);
                Nodes[Rain]->SetRelativeLocation({0.,0.,14.-std::fmod(77.*Time,29.)});
                Nodes[Drops]->SetRelativeLocation({38012.,-1671.,211.-Stream});
            }
            Nodes[Needle]->SetRelativeRotation(FRotator(Wet?-58.+2.7*std::sin(Time*4.1):47.,0.,0.));
            Cutting=Cut?double(Key-1):Cutting+(Key-1.-Cutting)*(1.-std::exp(-Dt*11.32));
            Stroke+=((Site==4?1.:0.)-Stroke)*Ease;
            Nodes[Press]->SetRelativeLocation({48.*Cutting,0.,-4.66*Stroke});
            Nodes[Follower]->SetRelativeLocation({48.*Cutting,0.,0.});
            Spread+=((Returned?1.:0.)-Spread)*Ease;
            Nodes[ClothL]->SetRelativeLocation({-78.*Spread,0.,0.});
            Nodes[ClothR]->SetRelativeLocation({78.*Spread,0.,0.});
            Nodes[Drawer]->SetRelativeLocation({0.,9.-22.*Spread,0.});
            if(Cut||Dry!=bool(Shown&Bit(Heat))){
                WorkLamp->SetLightColor(Dry?FLinearColor(1.f,.364f,.071f):FLinearColor(.257f,.594f,1.f));
                WorkLamp->SetIntensity(Dry?299.f:123.f);
            }
            if(Cut||Previous!=End){
                const FLinearColor Lamp[]={{.81f,.541f,.339f},{1.f,.643f,.124f},{.135f,.378f,1.f},
                                          {1.f,.087f,.041f},{.137f,1.f,.372f}};
                NoticeLamp->SetLightColor(Lamp[End]);
                NoticeLamp->SetIntensity(End?394.f:101.f);
                BellStart=Cut?Time-9.:Time;
                Previous=End;
            }
            const double Elapsed=Time-BellStart;
            Nodes[Bell]->SetRelativeRotation(FRotator(32.*std::exp(-Elapsed*1.79)*std::sin(Elapsed*7.11),0.,0.));
            const bool Facing=(Site==2&&Level==0)||(Site==3&&Level==1);
            Perform(Time,Dt,Cut,Facing?Site:-1,Returned,Mask);
            Last=Time;
            Show(Mask);
        }
    };
}
