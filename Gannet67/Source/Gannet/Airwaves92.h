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

// The Spare Key. The launch and both piers share the East Quay datum.
// Ferry is the actual centre of the hull in metres. Door is a fraction.
namespace Airwaves92
{
    inline FVector Origin(){return FVector(13860.,-183.,0.);}
    inline double Centre(double Ferry)
    {return std::isfinite(Ferry)?100.*FMath::Clamp(Ferry,449.,513.):44900.;}

    inline void Frame(int Site,bool Clean,double Ferry,FVector& Eye,FVector& Target,float& Fov)
    {
        const int I=FMath::Clamp(Site,0,7);
        const bool OnDeck=I==3||I==4;
        const bool Street=I==0||I==5;
        const double X[]={42400.,42900.,43900.,Centre(Ferry)-400.,Centre(Ferry)+400.,
                          51700.,52400.,53700.};
        const double H[]={126.,132.,131.,132.,131.,128.,119.,139.};
        const double Distance[]={221.,257.,244.,251.,244.,236.,243.,262.};
        const double Rise[]={14.,28.,17.,24.,18.,41.,52.,14.};
        const double Shift=Clean?(I==1?21.:I==3?-21.:0.):(OnDeck?-1.:1.)*.366*Distance[I];
        Target=Origin()+FVector(X[I]+Shift,OnDeck?615.:Street?-168.5:-1079.,H[I]);
        Eye=Target+FVector(0.,OnDeck?-Distance[I]:Distance[I],Rise[I]);
        Fov=Clean?62.f:84.f;
    }

    class Scene
    {
        // Parts before Pier ride on the same movable frame as Milo.
        enum Group { Hull, Port, Starboard, Churn, Jets, Radar, Droplets,
                     Needle, Pointer, Bar0, Bar1, Bar2, Milo, MiloHead, MiloLid, MiloHand,
                     Pier, Channel, Wander, Buoys, Rain, AerialLights, Studio, Lodge, June, JuneHead, JuneLid, JuneHand,
                     OnAir, Silent, Toggle, Meter, Promise, Spare, Joint, Night, Envelope, Pending,
                     GroupCount };
        static_assert(GroupCount<=64,"One visibility bit per frame");
        enum Tone { Ink, Carbon, Lead, Zinc, Sea, Pine, Jade, Mist, Stone, Cream,
                    White, Oak, Cedar, Walnut, Tan, Copper, Brass, Gold, Rust, Red,
                    Indigo, Blue, Claret, Rose, Ice, Amber, Vermilion, Aqua, Orange,
                    Ebony, Umber, Mahogany, Porcelain, Ochre, Coral, Silver,
                    Chestnut, Heather, Slicker, Wax, Wool, Oilskin, Beacon, Water, Azure, Lilac, Lime, Iris, Honey, Buff, Celadon, Tile, Burgundy, Velvet, Pearl, Mint, Ginger, Navy, FinishCount };
        enum Shape { Brick, Cylinder, Ball, ShapeCount };
        USceneComponent* Nodes[GroupCount]{};
        USceneComponent* Launch=nullptr;
        UPointLightComponent *Tuner=nullptr,*Sign=nullptr,*Desk=nullptr,*WatchLamp=nullptr;
        uint64 Shown=0;
        double Last=-1.,Look[2]{},Band=0.,Switching=0.;
        int Choice=-1;
        static uint64 Bit(Group G){return uint64(1)<<int(G);}
        void Show(uint64 Mask)
        {
            const uint64 Changed=Mask^Shown;
            for(int I=0;I<GroupCount;++I)if(Changed&(uint64(1)<<I))
                Nodes[I]->SetVisibility((Mask&(uint64(1)<<I))!=0,true);
            Shown=Mask;
        }

        // One batch per material and primitive in each independent frame.
        // The launch and walking controllers own the pedestrian footprint.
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
                    Batch->SetCastShadow((G==Pier||G==Studio||G==Lodge)&&(T==Carbon||T==Oak||T==Pine));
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

        static void Keel(Workshop& W)
        {
            // The waterline sits at -145 cm. The lower plates narrow
            // towards the keel. Side entry is flush with the pier at zero.
            W.Base=Hull;
            W.Box(Lead,{0.,415.,-174.},{1149.,339.,66.});
            W.Box(Burgundy,{0.,414.,-132.},{1274.,439.,48.});
            W.Box(Indigo,{0.,412.,-92.},{1321.,481.,79.});
            W.Box(Sea,{0.,413.,-41.},{1349.,505.,72.});
            W.Box(Lead,{0.,413.,-10.},{1369.,509.,16.});
            W.Box(Oak,{0.,413.,-1.},{1369.,509.,2.});
            W.Box(Zinc,{0.,159.,-4.},{201.,28.,8.});
            W.Box(Gold,{0.,154.,.28},{199.,14.,.52});
            for(int J=-6;J<=6;++J)
                W.Box(J%2?Indigo:Gold,{J*15.,154.,.61},{14.,11.,.61});
            for(int J=0;J<20;++J)
                W.Box(Walnut,{0.,173.+J*25.,.15},{1348.,1.61,.28});
            for(double S:{-1.,1.}){
                W.Box(Brass,{0.,413.+S*134.,.29},{1278.,4.,.47});
                W.Box(Cream,{0.,413.+S*127.,.28},{1275.,6.,.46});
                W.Box(Brass,{S*107.,245.,.49},{4.,166.,.36});
                W.Box(Cream,{S*114.,245.,.49},{4.,165.,.36});
                W.Box(Carbon,{0.,413.+S*251.,-73.},{1323.,15.,22.});
                W.Box(Copper,{0.,413.+S*255.,-49.},{1353.,7.,6.});
                for(int J=-4;J<=4;++J){
                    W.Coin(Hull,Copper,{139.*J,413.+S*243.,-106.},34.,19.);
                    W.Coin(Hull,Ink,{139.*J,413.+S*254.,-106.},28.,6.);
                }
                // Flared steel ends with rubber rubbing strakes, vents
                // and a recessed wheelhouse lamp over the water.
                W.Box(Sea,{S*699.,413.,-34.},{65.,307.,113.});
                W.Box(Lead,{S*729.,413.,-26.},{17.,299.,47.});
                W.Box(Copper,{S*740.,413.,-21.},{7.,264.,7.});
                W.Box(Carbon,{S*708.,413.,-99.},{58.,199.,44.});
                W.Box(Burgundy,{S*676.,413.,-126.},{94.,306.,37.});
                for(double D:{-1.,1.}){
                    W.Box(Pine,{S*689.,413.+D*177.,-51.},{55.,141.,99.},FRotator(0.,S*D*32.,0.));
                    W.Box(Indigo,{S*707.,413.+D*182.,-52.},{19.,139.,23.},FRotator(0.,S*D*32.,0.));
                    W.Post(Lead,{S*671.,413.+D*218.,78.},16.,167.);
                    W.Post(Brass,{S*671.,413.+D*218.,140.},21.,31.);
                    W.Post(D>0.?Mint:Vermilion,{S*671.,413.+D*218.,165.},17.,17.);
                }
                W.Coin(Hull,Lead,{S*736.,413.,-69.},51.,14.,true);
                W.Coin(Hull,Pearl,{S*745.,413.,-69.},39.,7.,true);
                W.Box(Sea,{S*665.,413.,46.},{24.,451.,92.});
                W.Box(Brass,{S*664.,413.,97.},{21.,458.,12.});
                for(int K=-3;K<=3;++K){
                    W.Box(Lead,{S*664.,413.+K*51.,48.},{23.,14.,57.});
                    W.Box(Copper,{S*664.,413.+K*51.,76.},{24.,21.,7.});
                }
            }
            W.Coin(Hull,Carbon,{-703.,413.,-146.},91.,68.,true);
            W.Parts[Jets]->SetRelativeLocation({-746.,413.,-146.});
            for(int J=0;J<6;++J){
                const double A=1.04719755*J;
                W.Add(Jets,Brass,{0.,24.*std::cos(A),24.*std::sin(A)},{9.,41.,13.},
                      FRotator(0.,17.,-J*60.),Ball);
            }
            W.Coin(Jets,Lead,{0.,0.,0.},26.,21.,true);
            for(int J=0;J<28;++J){
                const double X=-1176.+J*68.;
                const double Spread=J<9?89.+9.*(9.-J):0.;
                for(int I=0;I<3;++I){
                    W.Add(Churn,I==0?Cream:I==1?Mist:Jade,
                          {X+12.*I,690.+I*21.+Spread+13.*std::cos(J*7.89),-142.},
                          {84.+19.*I,33.,6.+4.*I},FRotator(0.,-6.,0.),Ball);
                }
                if(J<9)
                    W.Add(Churn,Mist,{X,397.-Spread,-142.},{139.,44.,7.},FRotator(0.,8.,0.),Ball);
            }
        }

        static void Deckhouse(Workshop& W)
        {
            W.Base=Hull;
            // Keep the central deck and the boarding funnel clear of all
            // seats and pilasters. The upper bridge sits to the north.
            for(double S:{-1.,1.}){
                W.Box(Sea,{S*383.,165.,43.},{565.,14.,86.});
                W.Box(Cream,{S*383.,165.,86.},{565.,17.,11.});
                W.Box(Copper,{S*383.,166.,52.},{565.,16.,6.});
                W.Box(Brass,{S*383.,168.,12.},{565.,21.,8.});
                W.Box(Lead,{S*109.,167.,123.},{17.,23.,249.});
                W.Box(Cream,{S*109.,180.,121.},{7.,5.,221.});
                W.Box(Brass,{S*104.,186.,120.},{7.,6.,218.});
                const Group Leaf=S<0.?Port:Starboard;
                W.Add(Leaf,Pine,{0.,194.,47.},{100.,8.,94.});
                W.Add(Leaf,Copper,{0.,194.,88.},{100.,12.,7.});
                W.Add(Leaf,Lead,{0.,194.,219.},{100.,9.,24.});
                W.Add(Leaf,Amber,{0.,194.,222.},{69.,12.,4.});
                W.Pane(Leaf,{0.,194.,146.},{93.,.7,126.});
                for(double D:{-1.,1.})
                    W.Add(Leaf,Lead,{D*46.,194.,148.},{8.,8.,123.});
                W.Add(Leaf,Brass,{-S*34.,199.,99.},{6.,6.,47.});
                W.Box(Carbon,{S*386.,187.,29.},{294.,32.,54.});
                W.Box(Cream,{S*386.,187.,54.},{297.,37.,6.});
                for(int J=0;J<5;++J){
                    W.Box(Navy,{S*(268.+J*59.),187.,62.},{55.,39.,11.});
                    W.Box(Lead,{S*(268.+J*59.),165.,85.},{47.,13.,49.},FRotator(0.,0.,-7.));
                }
                W.Rod(Zinc,{S*110.,167.,244.},{S*291.,631.,298.},9.);
                W.Box(Lead,{S*609.,165.,137.},{12.,15.,139.});
                W.Pane(Hull,{S*383.,165.,156.},{545.,1.,131.});
                for(int J=0;J<5;++J){
                    const double X=S*(189.+J*101.);
                    W.Box(Brass,{X,165.,154.},{5.,9.,133.});
                    for(int K=0;K<3;++K)
                        W.Add(Droplets,Mist,{X-35.+33.*K,167.,126.+std::fmod(K*33.+J*79.21,66.)},
                              {.96,.92,12.+1.98*K},FRotator(-6.,0.,0.),Ball);
                }
                W.Box(Cream,{S*385.,167.,224.},{543.,21.,9.});
            }
            W.Box(Indigo,{0.,167.,254.},{239.,31.,48.});
            W.Box(Lead,{0.,166.,278.},{259.,37.,9.});
            W.Label(Hull,{0.,150.,253.},TEXT("ANCHOR HOUSE"),18.f);
            W.Label(Hull,{0.,184.,253.},TEXT("GANGWAY"),19.f,90.);
            W.Box(Sea,{0.,662.,63.},{1330.,26.,126.});
            W.Box(Cream,{0.,662.,119.},{1330.,31.,17.});
            W.Box(Copper,{0.,667.,85.},{1333.,9.,9.});
            W.Box(Cream,{0.,650.,289.},{1336.,32.,67.});
            W.Box(Brass,{0.,650.,257.},{1335.,35.,7.});
            W.Pane(Hull,{0.,654.,187.},{1319.,1.,132.});
            for(int J=-5;J<=5;++J){
                W.Box(Lead,{J*128.,651.,184.},{12.,21.,168.});
                W.Box(Brass,{J*128.,637.,182.},{7.,8.,141.});
            }
            W.Box(Navy,{0.,632.,271.},{369.,13.,45.});
            W.Label(Hull,{0.,624.,271.},TEXT("THE LINNET"),25.7f);
            W.Label(Hull,{0.,671.,271.},TEXT("THE LINNET"),25.7f,90.,FColor(24,58,65));
            W.Box(Pine,{0.,599.,321.},{1311.,219.,25.});
            W.Box(Cream,{0.,486.,322.},{1299.,15.,21.});
            W.Box(Brass,{0.,488.,310.},{1296.,18.,7.});
            W.Box(Pearl,{0.,551.,305.},{1287.,24.,7.});
            for(double S:{-1.,1.}){
                W.Post(Lead,{607.*S,610.,181.},24.,257.);
                W.Post(Brass,{607.*S,610.,231.},31.,61.);
                W.Post(Carbon,{607.*S,610.,270.},37.,17.);
                W.Post(Pearl,{607.*S,610.,287.},29.,16.);
                W.Box(Indigo,{83.+S*212.,607.,401.},{21.,147.,157.});
                W.Pane(Hull,{83.+S*204.,608.,409.},{1.4,135.,84.});
                W.Rod(Sea,{83.+S*204.,521.,356.},{83.+S*193.,499.,457.},14.);
            }
            W.Box(Sea,{83.,601.,351.},{441.,164.,47.});
            W.Pane(Hull,{83.,513.,412.},{399.,1.38,95.});
            W.Pane(Hull,{83.,672.,411.},{397.,1.3,86.});
            for(int I=-1;I<=1;++I)
                W.Rod(Cream,{83.+I*103.,518.,364.},{83.+I*103.,494.,458.},7.);
            W.Box(Cream,{83.,584.,465.},{461.,208.,19.});
            W.Box(Copper,{83.,584.,475.},{459.,201.,5.});
            W.Post(Indigo,{83.,581.,531.},27.,111.);
            W.Post(Brass,{83.,581.,582.},49.,8.);
            W.Parts[Radar]->SetRelativeLocation({83.,581.,591.});
            W.Add(Radar,Pearl,{0.,0.,0.},{142.,17.,13.});
            W.Add(Radar,Lead,{0.,0.,-5.},{76.,19.,9.});
            for(double X:{-472.,0.,472.})
                W.Lamp({X,472.,251.},{1.f,.758f,.456f},1435.f,357.f);
        }

        static void TunerBench(Workshop& W)
        {
            W.Offset={400.,615.,0.};
            W.Box(Pine,{0.,-5.,53.},{322.,63.,105.});
            W.Box(Copper,{0.,-33.,49.},{305.,12.,67.});
            W.Box(Carbon,{0.,-39.,51.},{292.,5.,57.});
            W.Label(Hull,{0.,-42.,54.},TEXT("SERVICE RADIO"),20.3f);
            W.Box(Oak,{0.,-4.,103.},{333.,75.,11.});
            W.Box(Brass,{0.,-39.,101.},{333.,7.,4.});
            W.Box(Lead,{0.,0.,146.},{247.,47.,73.});
            W.Box(Brass,{0.,-24.,146.},{234.,6.,64.});
            W.Box(Indigo,{0.,-28.,146.},{229.,4.,59.});
            W.Box(Stone,{0.,-30.,158.},{177.,2.,25.});
            W.Box(Ebony,{0.,-31.,158.},{171.,2.,21.});
            for(int J=-18;J<=18;++J){
                const double X=4.36*J;
                W.Box(J%6==0?Gold:Silver,{X,-32.74,156.},{1.34,1.33,J%6?8.:16.});
            }
            W.Box(Navy,{0.,-14.,196.},{197.,11.,28.});
            W.Label(Hull,{0.,-21.,196.},TEXT("KITCHEN    /    ORANGE BUOYS"),10.3f);
            W.Add(Needle,Vermilion,{0.,-34.16,158.},{2.,1.46,22.});
            for(int K=0;K<3;++K){
                // In this bay the passenger faces north, so the first
                // engraved detent appears at positive X, on screen left.
                const double X=51.*(1-K);
                W.Box(Tile,{X,-31.,131.},{47.,6.,19.});
                W.Label(Hull,{X,-34.56,131.},K==0?TEXT("PILOT"):K==1?TEXT("KITCHEN"):TEXT("PUBLIC"),
                        7.47f);
                W.Add(Group(Bar0+K),Amber,{X,-36.,122.},{37.,3.,4.});
            }
            for(double S:{-1.,1.}){
                W.Coin(Hull,Lead,{S*99.,-33.,135.},25.,11.);
                W.Coin(Hull,Copper,{S*99.,-39.,135.},19.,5.);
                W.Coin(Hull,Indigo,{S*99.,-41.,135.},16.,4.);
                W.Post(Carbon,{S*138.,-9.,151.},13.,86.);
                W.Post(Brass,{S*138.,-9.,195.},11.,11.);
                W.Post(Lead,{S*138.,-9.,216.},5.,38.);
            }
            W.Offset=FVector::ZeroVector;
            W.Parts[Pointer]->SetRelativeLocation({499.,572.,135.});
            W.Add(Pointer,Cream,{0.,0.,4.},{1.93,1.43,7.4});

            // A tool chest, spare belt and dismantled sea-water pump.
            W.Offset={-400.,617.,0.};
            W.Box(Lead,{0.,-23.,42.},{286.,31.,83.});
            W.Box(Copper,{0.,-26.,87.},{298.,29.,7.});
            W.Box(Tile,{0.,-25.,94.},{308.,33.,8.});
            W.Box(Indigo,{0.,-38.,48.},{266.,9.,62.});
            for(int I=0;I<4;++I){
                W.Box(Sea,{0.,-41.,22.+16.*I},{249.,4.,12.});
                W.Box(Brass,{0.,-44.,22.+16.*I},{68.,2.,4.});
            }
            W.Box(Oak,{24.,-24.,102.},{94.,31.,8.});
            W.Coin(Hull,Sea,{20.,-18.,123.},51.,32.);
            W.Coin(Hull,Brass,{20.,-33.,123.},47.,8.);
            W.Coin(Hull,Ink,{20.,-38.,123.},37.,5.);
            W.Coin(Hull,Gold,{20.,-41.,123.},10.,4.);
            for(int J=0;J<6;++J){
                const double A=J*1.04719755;
                W.Rod(Zinc,{20.,-41.,123.},{20.+17.*std::cos(A),-41.,123.+17.*std::sin(A)},3.67);
            }
            W.Rod(Copper,{41.,-16.,135.},{72.,-16.,135.},18.);
            W.Post(Brass,{73.,-16.,117.},25.,53.);
            W.Box(Carbon,{-68.,-31.,101.},{55.,18.,5.});
            W.Box(Cream,{-68.,-32.,104.},{53.,17.,2.});
            W.Box(Indigo,{107.,-17.,123.},{37.,28.,47.});
            W.Box(Cream,{107.,-31.,121.},{31.,3.,21.});
            W.Label(Hull,{107.,-33.,121.},TEXT("TOOLS"),6.44f,-90.,FColor(38,44,52));
            W.Lamp({-48.,-102.,183.},{1.f,.721f,.449f},216.f,182.f);
            W.Offset=FVector::ZeroVector;
        }

        static void Landing(Workshop& W,bool East)
        {
            W.Base=Pier;
            const double A=East?50976.:42200.,B=East?54500.:45224.;
            const double X=(A+B)*.5,Span=B-A;
            const double Dock=East?51300.:44900.;
            W.Box(Sea,{X,0.,-59.},{Span,290.,102.});
            W.Box(Indigo,{X,0.,-122.},{Span-32.,245.,31.});
            W.Box(Lead,{X,0.,-4.29},{Span,290.,7.92});
            W.Box(Copper,{X,114.,.22},{Span,7.,.42});
            W.Box(Brass,{X,-122.,.17},{Span-4.,5.,.34});
            const int N=East?72:62;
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
                const int Posts=East?(S<0.?3:27):(S<0.?23:3);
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
            if(East){
                W.Box(Lead,{54504.,0.,55.},{5.,288.,111.});
                W.Box(Brass,{54505.,0.,110.},{9.,288.,8.});
            }
            for(int J=0;J<5;++J){
                const double U=A+Span*(.09+.193*J);
                if(std::abs(U-Dock)<195.)continue;
                W.Post(Indigo,{U,149.,161.},7.,336.);
                W.Post(Copper,{U,149.,283.},8.,36.);
                W.Rod(Lead,{U,149.,327.},{U,13.,389.},7.);
                W.Post(Carbon,{U,13.,381.},57.,17.);
                W.Post(Pearl,{U,13.,356.},42.,33.);
                W.Post(Brass,{U,13.,339.},53.,7.);
                W.Lamp({U,13.,296.},{.483f,.786f,1.f},2056.f,497.f);
            }
            W.Box(Sea,{Dock,-181.,142.},{372.,69.,288.});
            W.Box(Lead,{Dock,-152.,148.},{319.,12.,137.});
            W.Box(Brass,{Dock,-149.,152.},{313.,7.,128.});
            W.Box(Navy,{Dock,-148.,151.},{306.,5.,119.});
            W.Label(Pier,{Dock,-145.,174.},East?TEXT("ANCHOR HOUSE"):TEXT("MARINER RADIO"),
                    29.21f,90.);
            W.Label(Pier,{Dock,-145.,122.},East?TEXT("WESTBOUND"):TEXT("EASTBOUND"),19.47f,90.);
        }

        static void Estuary(Workshop& W)
        {
            W.Base=Channel;
            W.Box(Water,{49200.,-41.,-221.},{12800.,6536.,152.});
            W.Box(Sea,{42500.,-1382.,-153.},{600.,2734.,17.});
            // Broken highlights on the north and south sides of the channel.
            for(int I=0;I<47;++I){
                const double X=42964.+251.*I;
                const double Y=X>=45224.&&X<=50976.?-338.:-1591.;
                for(int J=0;J<5;++J){
                    const double A=std::sin(I*8.2+J*3.18);
                    W.Add(Wander,J%3?Tile:I%2?Copper:Jade,{X+A*33.,812.+87.*J,-143.67},
                          {171.+51.*A,18.+7.*J,2.91},FRotator(0.,4.*A,0.),Ball);
                    W.Add(Wander,J%2?Sea:Mist,{X-A*48.,Y-J*77.,-143.91},
                          {136.+38.*A,14.+7.*J,2.37},FRotator(0.,-5.*A,0.),Ball);
                }
            }

            // Alternating breakwater beacons and low arched warehouses.
            // No quay furniture or rock extends into the moving deck.
            for(int I=0;I<13;++I){
                const double X=42451.+992.*I;
                for(double D:{-1.,1.}){
                    const double Y=D>0.?1447.:-1981.;
                    const double H=711.+std::fmod(I*641.+D*411.,1134.);
                    W.Box(Indigo,{X,Y+D*424.,H*.5-119.},{981.,788.,H+238.});
                    W.Box(Lead,{X+83.,Y+D*1193.,H},{998.,771.,2.3*H});
                    W.Box(Sea,{X,Y,61.},{990.,161.,236.});
                    W.Box(Copper,{X,Y-D*88.,141.},{987.,16.,19.});
                    W.Box(Walnut,{X,Y-D*94.,-88.},{31.,71.,218.});
                    W.Box(Lead,{X+319.,Y-D*133.,-88.},{41.,72.,239.});
                    W.Box(I%2?Amber:Ice,{X+388.,Y+D*801.,H*1.31},{33.,41.,H*1.27});
                    for(int J=0;J<4;++J){
                        const double Z=272.+J*142.;
                        W.Box(Tile,{X,Y+D*29.,Z},{839.,25.,101.});
                        W.Box((J+I)%3?Lead:J%2?Mist:Amber,{X-117.,Y+D*11.,Z},{516.,12.,41.});
                        W.Box(Zinc,{X+229.,Y+D*6.,Z},{57.,27.,68.});
                    }
                    W.Post(Carbon,{X-361.,Y+D*304.,H+137.},137.,497.);
                    W.Post(I%3?Rust:Cream,{X-361.,Y+D*304.,H+331.},156.,71.);
                    W.Post(Lead,{X-361.,Y+D*304.,H+391.},171.,19.);
                    W.Add(AerialLights,Vermilion,{X-361.,Y+D*304.,H+411.},{37.,37.,24.},FRotator::ZeroRotator,Cylinder);
                }
            }
            // These two identical orange cans mark the only stretch
            // where the kitchen carrier reaches the aerial.
            W.Base=Buoys;
            for(double X:{46200.,50000.}){
                W.Post(Orange,{X,1008.,-84.},138.,151.);
                W.Post(Stone,{X,1008.,-81.},139.,34.);
                W.Post(Copper,{X,1008.,-11.},157.,13.);
                W.Post(Orange,{X,1008.,42.},48.,101.);
                W.Post(White,{X,1008.,55.},51.,24.);
                W.Post(Amber,{X,1008.,104.},34.,32.);
                for(double S:{-1.,1.})
                    W.Rod(Orange,{X+52.*S,1008.,-4.},{X+15.*S,1008.,97.},8.);
                W.Box(Orange,{X,990.,41.},{136.,21.,54.});
                W.Label(Buoys,{X,977.,42.},X<48000.?TEXT("01"):TEXT("02"),31.f);
            }
            W.Base=Channel;
            for(int I=0;I<6;++I){
                const double X=45743.+901.*I;
                const double Y=I%2?1261.:-487.;
                W.Post(Sea,{X,Y,-101.},123.,244.);
                W.Post(Copper,{X,Y,-44.},152.,27.);
                W.Post(Indigo,{X,Y,38.},31.,69.);
                W.Post(I%2?Mint:Vermilion,{X,Y,85.},57.,34.);
                W.Post(Lead,{X,Y,109.},68.,13.);
            }
        }

        static void Rooms(Workshop& W,bool East)
        {
            const Group G=East?Lodge:Studio;
            const double X=East?53050.:43400.;
            const double Door=East?53000.:43400.;
            const double Width=East?2100.:1800.;
            const Tone Trim=East?Navy:Pine;
            W.Base=G;
            W.Box(Indigo,{X,-634.,-72.},{Width,978.,127.});
            W.Box(East?Oak:Tile,{X,-632.,-4.},{Width,974.,8.});
            W.Box(Carbon,{X,-633.,431.},{Width,979.,34.});
            W.Box(Trim,{X,-1116.,217.},{Width,8.,435.});
            W.Box(Sea,{X,-158.,342.},{Width,21.,188.});
            W.Box(Brass,{X,-145.,337.},{Width,9.,11.});
            W.Box(Copper,{X,-142.,432.},{Width,11.,13.});
            W.Box(Stone,{X,-598.,507.},{Width-36.,859.,151.});
            for(double S:{-1.,1.}){
                const double Edge=X+S*.5*Width;
                const double Span=std::abs(Edge-Door)-100.;
                const double U=Door+S*(100.+.5*Span);
                W.Box(Indigo,{Edge-6.*S,-631.,208.},{12.,972.,419.});
                W.Box(Trim,{Edge-10.*S,-623.,49.},{5.,930.,78.});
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
                    W.Box(East?Blue:Jade,{V,-169.,385.},{91.,39.,67.});
                    W.Box(Gold,{V,-145.,374.},{84.,12.,7.});
                    for(int I=0;I<4;++I)
                        W.Add(Rain,Mist,{V-51.+I*33.,-156.86,137.+std::fmod(I*47.+J*67.19,73.)},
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
            W.Add(AerialLights,Vermilion,{X,-564.,1878.},{28.,28.,47.},FRotator::ZeroRotator,Cylinder);
            W.Box(Trim,{Door,-137.,331.},{811.,77.,125.});
            W.Box(Brass,{Door,-92.,338.},{797.,19.,111.});
            W.Box(East?Cream:Sea,{Door,-79.,338.},{779.,11.,97.});
            W.Label(G,{Door,-71.,339.},East?TEXT("ANCHOR HOUSE"):TEXT("MARINER RADIO"),
                    65.f,90.,East?FColor(19,42,69):FColor(245,214,164));
            W.Box(Lead,{Door,-136.,258.},{228.,51.,41.});
            W.Label(G,{Door,-163.,258.},TEXT("EXIT"),19.f);
            for(int K=0;K<13;++K){
                const double V=Door-366.+61.*K;
                W.Box(East?(K%2?Navy:Blue):Pine,{V,-67.,266.},{61.,211.,15.},FRotator(0.,0.,8.));
                W.Box(Brass,{V,36.,249.},{61.,7.,8.});
            }
            W.Box(Pearl,{Door,-58.,248.},{618.,119.,6.});
            W.Lamp({Door,-54.,205.},East?FLinearColor(1.f,.685f,.47f):FLinearColor(.48f,.861f,.774f),
                   1786.f,368.f);
            for(int J=0;J<36;++J)
                W.Box(East?Walnut:Celadon,{X+Width*(J-17.5)/36.,-628.,.098},{1.11,921.,.17});
            W.Box(East?Claret:Sea,{Door,-622.,.24},{177.,917.,.26});
            W.Box(East?Claret:Sea,{X,-621.,.33},{Width-38.,158.,.24});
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
                W.Box(East?Walnut:Sea,{V,-635.,398.},{29.,959.,39.});
                W.Box(Gold,{V,-634.,376.},{14.,946.,6.});
                for(double D:{-395.,-836.}){
                    W.Post(Brass,{V,D,354.},5.,53.);
                    W.Post(East?Burgundy:Pine,{V,D,323.},87.,17.);
                    W.Post(Pearl,{V,D,309.},71.,13.);
                    W.Post(Brass,{V,D,301.},77.,6.);
                }
                if(J%2==0)
                    W.Lamp({V,-597.,241.},East?FLinearColor(1.f,.733f,.47f):FLinearColor(.48f,.914f,.813f),
                           2609.f,539.f);
            }
            // Rear acoustic slats in the studio, room mail shelves in
            // the lodge. Keep both beside the counters, never in the aisle.
            for(int I=0;I<13;++I){
                const double U=X+(I-6)*Width*.076;
                const bool Skip=East?(std::abs(U-52400.)<264.||std::abs(U-53700.)<264.):
                                     (std::abs(U-42900.)<264.||std::abs(U-43900.)<264.);
                W.Box(Brass,{U,-1102.,356.},{17.,21.,129.});
                if(Skip)continue;
                W.Box(East?Walnut:Indigo,{U,-1094.,139.},{131.,37.,261.});
                if(East){
                    for(int J=0;J<6;++J){
                        W.Box(Oak,{U,-1063.,61.+J*32.},{119.,43.,7.});
                        W.Box(I%2?Burgundy:Tile,{U-23.,-1064.,77.+J*32.},{54.,26.,22.});
                        W.Box(Cream,{U-23.,-1049.,77.+J*32.},{28.,4.,9.});
                    }
                }else{
                    for(int J=0;J<8;++J)
                        W.Box(J%2?Pine:Sea,{U-51.+14.*J,-1065.,131.},{8.,25.,211.});
                    W.Box(Copper,{U,-1051.,221.},{112.,9.,14.});
                }
            }
        }

        static void Counter(Workshop& W,bool East,bool Right)
        {
            W.Base=East?Lodge:Studio;
            W.Offset={East?(Right?53700.:52400.):(Right?43900.:42900.),-1079.,0.};
            W.Box(Indigo,{0.,23.,47.},{412.,35.,91.});
            W.Box(Copper,{0.,23.,91.},{419.,38.,7.});
            W.Box(East?Oak:Tile,{0.,23.,97.},{422.,41.,6.});
            W.Box(Brass,{0.,38.,48.},{377.,6.,63.});
            W.Box(East?Burgundy:Pine,{0.,41.,48.},{369.,4.,56.});
            const TCHAR* Heading=East?(Right?TEXT("KEY RETURN"):TEXT("KITCHEN")):
                Right?TEXT("STUDIO"):TEXT("NIGHT DESK");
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

        static void PublicPhone(Workshop& W)
        {
            W.Base=Pier;
            W.Offset={42400.,-168.5,0.};
            W.Box(Pine,{0.,-47.,111.},{164.,58.,238.});
            W.Box(Gold,{0.,-17.,127.},{153.,6.,199.});
            W.Box(Carbon,{0.,-13.,127.},{147.,4.,193.});
            W.Box(Brass,{0.,-9.,195.},{119.,7.,33.});
            W.Label(Pier,{0.,-4.,195.},TEXT("PUBLIC PHONE"),11.47f,90.,FColor(33,39,43));
            W.Box(Sea,{17.,-6.,119.},{84.,16.,94.});
            W.Coin(Pier,Brass,{17.,5.,126.},63.,11.);
            W.Coin(Pier,Zinc,{17.,11.,126.},51.,6.);
            W.Coin(Pier,Carbon,{17.,14.,126.},29.,4.);
            W.Label(Pier,{17.,17.,126.},TEXT("92"),9.54f,90.);
            for(int J=0;J<10;++J){
                const double A=.53*J-.92;
                W.Coin(Pier,Ink,{17.+20.*std::sin(A),15.,126.+20.*std::cos(A)},7.31,3.);
            }
            W.Box(Gold,{17.,5.,86.},{53.,6.,14.});
            W.Box(Indigo,{17.,8.,86.},{31.,4.,6.});
            W.Box(Brass,{-42.,2.,125.},{32.,15.,31.});
            W.Rod(Gold,{-41.,11.,97.},{-41.,11.,154.},9.);
            for(double Z:{94.,157.}){
                W.Orb(Brass,{-41.,11.,Z},{24.,18.,19.});
                W.Coin(Pier,Indigo,{-41.,19.,Z},16.,5.);
                W.Coin(Pier,Copper,{-41.,21.,Z},7.,3.);
            }
            for(int J=0;J<24;++J){
                const double A=J*1.57;
                W.Rod(Lead,{-49.+3.41*std::sin(A),7.+3.31*std::cos(A),91.-J*1.6},
                      {-49.+3.41*std::sin(A+1.57),7.+3.31*std::cos(A+1.57),89.4-J*1.6},1.88);
            }
            W.Rod(Lead,{-49.,10.,52.6},{-42.,-11.,53.},2.);
            W.Box(Pine,{0.,-3.,238.},{197.,126.,19.});
            W.Box(Pearl,{0.,19.,226.},{173.,47.,6.});
            W.Lamp({-37.,93.,161.},{.928f,.681f,.394f},271.f,183.f);
            W.Offset=FVector::ZeroVector;
        }

        static void PostBox(Workshop& W)
        {
            W.Base=Pier;
            W.Offset={51700.,-168.5,0.};
            W.Box(Burgundy,{0.,-22.,83.},{183.,76.,166.});
            W.Box(Brass,{0.,-24.,164.},{191.,83.,9.});
            W.Box(Navy,{0.,-23.,197.},{179.,69.,57.});
            W.Label(Pier,{0.,13.,197.},TEXT("ANCHOR HOUSE"),16.47f,90.);
            W.Box(Copper,{0.,15.,119.},{143.,11.,37.});
            W.Box(Ebony,{0.,21.,121.},{124.,4.,17.});
            W.Box(Cream,{0.,21.,77.},{102.,4.,37.});
            W.Label(Pier,{0.,23.31,78.},TEXT("HOUSE POST"),8.74f,90.,FColor(31,44,48));
            for(double S:{-1.,1.}){
                W.Box(Gold,{81.*S,8.,79.},{8.,18.,147.});
                W.Box(Lead,{S*84.,-14.,246.},{14.,57.,41.});
                W.Post(Copper,{S*84.,-21.,288.},11.,101.);
            }
            W.Box(Lead,{0.,-34.,335.},{253.,182.,19.});
            W.Box(Copper,{0.,54.,329.},{251.,11.,11.});
            W.Lamp({51.,81.,194.},{1.f,.69f,.383f},267.f,192.f);
            W.Offset=FVector::ZeroVector;
        }

        static void NightDesk(Workshop& W)
        {
            W.Base=Studio;W.Offset={42900.,-1079.,0.};
            W.Box(Oak,{-23.,21.,107.},{158.,39.,13.});
            W.Box(Sea,{-32.,18.,128.},{119.,32.,37.});
            W.Box(Brass,{-32.,34.,128.},{114.,4.,32.});
            W.Box(Carbon,{-32.,37.,128.},{109.,4.,28.});
            for(int J=0;J<12;++J)
                W.Box(J%4?Mist:Amber,{-79.+8.47*J,39.43,129.},{4.1,1.91,J%3==1?16.:9.});
            W.Box(Cream,{64.,23.,101.},{44.,32.,2.});
            for(int K=0;K<6;++K)
                W.Box(Lead,{65.,11.+4.27*K,102.35},{36.-2.8*K,.5,.41});
            W.Box(Copper,{61.,38.,103.},{19.,3.,3.});
            W.Box(Sea,{0.,1.,223.},{149.,36.,41.});
            W.Add(OnAir,Claret,{0.,21.,223.},{141.,6.,36.});
            W.Label(OnAir,{0.,25.,223.},TEXT("LIVE"),25.f,90.,FColor(255,118,66));
            W.Add(Silent,Lead,{0.,21.,223.},{141.,6.,36.});
            W.Label(Silent,{0.,25.,223.},TEXT("STANDBY"),17.4f,90.);
            for(int J=0;J<4;++J){
                W.Box(Lead,{-137.,7.,111.+31.*J},{77.,37.,8.});
                W.Box(J%2?Navy:Rose,{-137.,11.,126.+31.*J},{61.,27.,22.});
                W.Box(Cream,{-137.,26.,126.+31.*J},{27.,4.,9.});
            }
            W.Post(Lead,{-77.,0.,154.},6.,113.);
            W.Rod(Brass,{-77.,0.,208.},{2.,21.,141.},6.);
            W.Orb(Indigo,{5.,22.,138.},{19.,13.,17.});
            W.Coin(Studio,Zinc,{5.,30.,138.},13.,6.);
            W.Offset=FVector::ZeroVector;
        }

        static void Microphone(Workshop& W)
        {
            W.Offset={43900.,-1079.,0.};
            W.Box(Lead,{0.,16.,107.},{255.,34.,13.});
            W.Box(Sea,{0.,12.,111.},{247.,41.,8.});
            W.Box(Copper,{0.,36.,106.},{119.,6.,16.});
            W.Box(Indigo,{0.,39.,106.},{108.,4.,11.});
            W.Label(Studio,{0.,41.74,106.},TEXT("MARINER RADIO"),7.37f,90.);
            W.Post(Indigo,{-27.,18.,118.},47.,7.);
            W.Post(Brass,{-27.,18.,137.},8.,37.);
            for(double S:{-1.,1.}){
                W.Rod(Brass,{-27.,18.,139.},{-27.+S*22.,18.,154.},4.21);
                W.Rod(Copper,{-27.+S*22.,18.,151.},{-27.+S*22.,18.,175.},4.34);
                W.Coin(Studio,Lead,{-27.+S*21.,18.,173.},11.,14.,true);
            }
            W.Orb(Zinc,{-27.,18.,173.},{34.,28.,47.});
            W.Box(Carbon,{-27.,29.,173.},{24.,7.,34.});
            for(int J=0;J<7;++J)
                W.Box(Silver,{-27.,34.,160.+J*4.46},{24.,4.,2.1});
            W.Box(Lead,{45.,14.,137.},{63.,39.,45.});
            W.Box(Brass,{45.,34.,138.},{57.,4.,39.});
            W.Box(Indigo,{45.,37.,138.},{48.,3.,34.});
            W.Label(Studio,{45.,39.,128.},TEXT("MUTE"),6.69f,90.);
            W.Coin(Studio,Carbon,{45.,39.,144.},14.,4.);
            W.Box(Lead,{92.,7.,149.},{24.,24.,87.});
            W.Add(OnAir,Vermilion,{92.,21.,149.},{17.,5.,74.});
            W.Add(Silent,Stone,{92.,21.,149.},{17.,5.,74.});
            W.Box(Brass,{-92.,14.,141.},{48.,32.,51.});
            W.Box(Cream,{-92.,32.,147.},{43.,5.,29.});
            W.Label(Studio,{-92.,35.,139.},TEXT("VU"),5.73f,90.,FColor(57,32,21));
            for(int J=-3;J<=3;++J)
                W.Box(Indigo,{-92.+5.*J,35.,157.},{1.2,1.,4.});
            W.Offset=FVector::ZeroVector;
            W.Parts[Toggle]->SetRelativeLocation({43945.,-1038.,144.});
            W.Add(Toggle,Silver,{0.,0.,6.},{4.,3.,13.});
            W.Add(Toggle,Red,{0.,0.,12.},{11.,4.,8.},FRotator::ZeroRotator,Ball);
            W.Parts[Meter]->SetRelativeLocation({43808.,-1042.,143.});
            W.Add(Meter,Claret,{0.,0.,7.},{1.47,1.7,15.34});
        }

        static void Key(Workshop& W,Group G,double X,double Y,double Z,double R)
        {
            W.Coin(G,Gold,{X,Y,Z},9.41*R,1.94*R);
            W.Coin(G,Walnut,{X,Y+1.11*R,Z},5.39*R,.71*R);
            W.Add(G,Gold,{X,Y,Z-11.31*R},{2.63*R,2.18*R,16.47*R});
            W.Add(G,Brass,{X-2.34*R,Y,Z-16.72*R},{5.21*R,2.31*R,5.89*R});
            W.Add(G,Gold,{X-3.29*R,Y,Z-13.61*R},{4.31*R,2.44*R,1.97*R});
        }

        static void Tea(Workshop& W)
        {
            W.Base=Lodge;
            W.Offset={52400.,-1079.,0.};
            W.Box(Sea,{0.,15.,103.},{221.,44.,6.});
            W.Box(Copper,{0.,37.,103.},{214.,6.,5.});
            for(double S:{-1.,1.}){
                const double X=S*44.;
                W.Post(Cream,{X,15.,107.},31.,2.7);
                W.Post(S>0.?Blue:Cream,{X,15.,116.},17.,15.);
                W.Post(Brass,{X,15.,122.},18.,1.92);
                W.Post(Walnut,{X,15.,123.},14.,1.);
                W.Coin(Lodge,Cream,{X+S*10.,14.,115.},11.,5.);
                W.Coin(Lodge,Sea,{X+S*10.,16.,115.},6.57,2.);
                W.Box(Oak,{S*147.,-3.,181.},{56.,39.,8.});
                W.Box(Walnut,{S*147.,-3.,137.},{56.,39.,6.});
                for(int I=0;I<3;++I){
                    W.Post(I%2?Rose:Pine,{X+S*89.+S*14.*I,0.,153.},12.,26.);
                    W.Post(Cream,{X+S*89.+S*14.*I,0.,167.},14.,5.);
                    W.Post(I%2?Stone:Silver,{X+S*89.+S*14.*I,0.,194.},11.,19.);
                }
            }
            W.Box(Walnut,{0.,-4.,142.},{48.,24.,82.});
            W.Box(Copper,{0.,9.,147.},{41.,6.,64.});
            W.Box(Indigo,{0.,13.,147.},{36.,4.,59.});
            W.Label(Lodge,{0.,16.,169.},TEXT("6   SPARE"),5.32f,90.);
            W.Coin(Lodge,Brass,{0.,19.,158.},4.,9.);
            Key(W,Spare,0.,25.,153.,1.45);
            W.Post(Brass,{-99.,17.,105.},29.,7.);
            W.Post(Copper,{-99.,17.,143.},4.,78.);
            W.Post(Blue,{-99.,17.,185.},37.,24.);
            W.Post(Gold,{-99.,17.,173.},41.,4.);
            W.Add(Promise,Pearl,{-99.,17.,166.},{26.,26.,23.},FRotator::ZeroRotator,Ball);
            W.Box(Cream,{16.,32.,107.},{24.,14.,1.7});
            W.Box(Burgundy,{14.,32.,108.},{16.,5.,1.});
            W.Box(Stone,{0.,8.,216.},{181.,19.,36.});
            W.Label(Lodge,{0.,19.,216.},TEXT("FLAT 6   /   KITCHEN"),12.61f,90.,FColor(61,34,20));
            W.Offset=FVector::ZeroVector;
        }

        static void KeyBoard(Workshop& W)
        {
            W.Base=Lodge;
            W.Offset={53700.,-1079.,0.};
            W.Box(Navy,{0.,-2.,157.},{261.,41.,118.});
            W.Box(Copper,{0.,18.,157.},{247.,7.,109.});
            W.Box(Walnut,{0.,22.,157.},{239.,6.,102.});
            W.Box(Brass,{0.,4.,220.},{273.,51.,7.});
            W.Label(Lodge,{0.,28.,197.},TEXT("ANCHOR HOUSE"),14.92f,90.);
            const TCHAR* Tags[]={TEXT("04"),TEXT("05"),TEXT(""),TEXT(""),TEXT("07"),TEXT("08")};
            for(int J=0;J<6;++J){
                const double X=-103.+J*41.2;
                if(J==2||J==3)continue;
                W.Box(Oak,{X,26.,143.},{33.,4.,67.});
                W.Box(Brass,{X,29.,169.},{23.,4.,13.});
                W.Label(Lodge,{X,31.61,169.},Tags[J],8.5f,90.,FColor(35,27,17));
                W.Coin(Lodge,Brass,{X,31.,153.},5.,9.);
                if(J==1||J==5)Key(W,Lodge,X,34.,149.,1.21);
            }
            // The brass bar takes two keys. The vacancy outcome leaves
            // the bare pair of hooks visible between the numbered tags.
            W.Box(Sea,{0.,26.,147.},{71.,5.,73.});
            W.Box(Cream,{0.,30.,176.},{65.,4.,11.});
            W.Label(Lodge,{0.,33.,176.},TEXT("FLAT 6"),8.17f,90.,FColor(28,39,45));
            for(double S:{-1.,1.}){
                W.Coin(Lodge,Brass,{S*17.,31.,160.},5.,8.);
                Key(W,Joint,17.*S,35.,155.,1.58);
            }
            Key(W,Night,-17.,35.,155.,1.58);
            W.Add(Night,Amber,{17.,34.,139.},{12.,8.,37.},FRotator::ZeroRotator,Ball);
            Key(W,Envelope,-17.,33.,155.,1.34);
            W.Add(Envelope,Cream,{0.,37.,131.},{58.,5.,33.});
            W.Rod(Copper,{-28.,40.,147.},{0.,40.,128.},1.21,Envelope);
            W.Rod(Copper,{28.,40.,147.},{0.,40.,128.},1.21,Envelope);
            W.Coin(Envelope,Rose,{0.,41.,128.},9.,1.31);
            W.Add(Pending,Stone,{0.,32.,136.},{48.,4.,19.});
            W.Label(Pending,{0.,35.,136.},TEXT("DESK"),7.61f,90.,FColor(37,28,23));
            W.Label(Envelope,{16.,41.5,122.},TEXT("6"),6.f,90.,FColor(55,39,33));
            W.Box(Lead,{0.,32.,105.},{117.,19.,9.});
            W.Box(Ink,{0.,32.,110.},{91.,7.,2.});
            W.Offset=FVector::ZeroVector;
        }

        static void Portrait(Workshop& W,bool Reader)
        {
            const Tone Skin=Reader?Umber:Honey;
            const Tone Shade=Reader?Mahogany:Buff;
            const Tone Hair=Reader?Silver:Ebony;
            const Group Lids=Reader?JuneLid:MiloLid;
            const double Width=Reader?16.36:16.91;
            W.Orb(Skin,{0.,1.42,13.28},{Width,19.17,21.47},FRotator(0.,0.,-6.));
            W.Orb(Skin,{0.,5.12,7.22},{Width-(Reader?2.35:1.53),10.94,11.91},FRotator(0.,0.,-14.));
            W.Orb(Skin,{0.,8.3,3.57},{Reader?5.73:7.63,4.63,4.11});
            W.Orb(Skin,{0.,8.66,6.23},{8.4,4.55,5.81});
            // Nasal bridge, the rounded tip and columella.
            W.Limb(Skin,{0.,10.4,13.36},{0.,12.08,9.25},2.37,2.13,1.13);
            W.Orb(Skin,{0.,12.15,9.02},{Reader?3.19:2.96,2.96,2.58});
            W.Orb(Shade,{0.,11.79,8.31},{1.05,1.79,1.28});
            for(double S:{-1.,1.}){
                W.Orb(Skin,{3.51*S,8.16,9.61},{6.35,4.98,6.66},FRotator(S*17.,0.,0.));
                W.Orb(Skin,{1.58*S,11.32,8.72},{Reader?2.31:1.94,2.27,1.74});
                W.Orb(Shade,{1.26*S,12.38,8.38},{1.25,.46,.57},FRotator(16.*S,0.,0.));
                W.Orb(Skin,{7.39*S,1.7,10.42},{2.25,3.86,5.82},FRotator(0.,0.,-14.));
                W.Orb(Shade,{8.42*S,1.95,10.78},{.51,2.23,3.74});
                if(Reader)W.Orb(Cream,{7.83*S,2.96,8.18},{1.27,1.24,1.38});
                // Sculpted orbital planes and a recessed iris under the brow.
                const double E=3.31*S;
                W.Orb(Shade,{E,9.96,12.54},{4.61,1.51,2.38},FRotator(4.*S,0.,0.));
                W.Orb(Cream,{E,10.6,12.55},{3.42,.91,Reader?1.08:1.24},FRotator((Reader?8.:3.)*S,0.,0.));
                W.Orb(Reader?Mahogany:Ebony,{E,10.96,12.59},{1.13,.43,1.11});
                W.Orb(Ebony,{E,11.14,12.61},{.72,.24,.89});
                W.Orb(Cream,{E-.21,11.27,12.84},{.21,.11,.19});
                W.Orb(Skin,{E,10.48,11.54},{4.14,1.24,1.14},FRotator(-6.*S,0.,0.));
                W.Orb(Skin,{E,10.55,13.48},{4.25,1.35,1.35},FRotator(4.*S,0.,0.));
                W.Orb(Shade,{E,11.03,13.03},{3.25,.44,.29},FRotator(4.*S,0.,0.));
                W.Limb(Reader?Silver:Ebony,{1.24*S,10.69,14.05},{4.18*S,10.31,14.47+S*.37},.76,.74,.66);
                W.Limb(Reader?Silver:Ebony,{4.18*S,10.31,14.58},{5.93*S,9.08,13.9},.61,.47,.56);
                W.Add(Lids,Skin,{E,11.21,12.53},{3.95,.98,1.88},FRotator(4.*S,0.,0.),Ball);
                W.Add(Lids,Shade,{E,11.68,12.37},{3.1,.27,.29},FRotator(4.*S,0.,0.),Ball);
                // Lip corners, cupid's bow and the small hollows of the cheeks.
                const double Corner=Reader?5.91+.12*S:5.71-.11*S;
                W.Limb(Reader?Mahogany:Coral,{.41*S,11.,6.19},{2.91*S,10.04,Corner},.94,.69,.68);
                W.Limb(Shade,{2.51*S,10.38,8.16},{3.48*S,9.57,6.13},.25,.21,.37);
                if(Reader){
                    W.Orb(Shade,{5.18*S,9.49,11.7},{1.95,.35,.23},FRotator(-27.*S,0.,0.));
                    W.Orb(Shade,{5.24*S,9.43,12.33},{2.07,.33,.19},FRotator(-9.*S,0.,0.));
                }
            }
            W.Orb(Reader?Mahogany:Coral,{0.,10.79,5.37},{4.67,1.13,.88});
            W.Orb(Ebony,{0.,11.24,5.83},{4.96,.51,.29});
            W.Orb(Reader?Umber:Honey,{0.,11.36,5.43},{1.78,.17,.24});
            W.Orb(Hair,{0.,-2.44,14.63},{Width+1.46,15.,20.27});
            if(Reader){
                // June's crown rolls back in six pinned silver twists.
                // Her split headset leaves one ear free of the monitor.
                W.Orb(Silver,{-.86,-1.06,21.61},{18.51,18.4,10.21});
                W.Orb(Stone,{.55,-6.56,12.76},{17.53,13.85,17.6});
                for(int I=0;I<6;++I){
                    const double X=I*2.64-6.51;
                    W.Limb(I%3?Silver:Stone,{X,8.76,19.47-.1*X},{X+1.3,-5.11,22.37},
                           4.33,5.31,3.85);
                    W.Orb(Silver,{X,-7.61,18.41},{5.37,7.13,9.77});
                }
                for(double S:{-1.,1.}){
                    W.Orb(Zinc,{S*7.41,1.43,14.45},{4.29,6.23,9.79});
                    W.Limb(Silver,{S*6.76,5.91,18.67},{S*7.76,4.31,11.64},2.89,2.4,1.51);
                    W.Limb(Shade,{1.66*S,11.,10.61},{4.52*S,10.1,10.14},.28,.24,.26);
                    W.Limb(Shade,{2.33*S,11.18,8.36},{3.63*S,9.91,5.66},.29,.21,.47);
                    W.Orb(Gold,{8.12*S,3.21,8.01},{1.51,1.39,1.51});
                }
                W.Coin(W.Base,Carbon,{-9.03,2.28,11.47},9.72,4.,true);
                W.Coin(W.Base,Burgundy,{-11.24,2.28,11.47},7.81,1.21,true);
                W.Coin(W.Base,Brass,{-12.01,2.28,11.47},4.66,1.04,true);
                W.Rod(Indigo,{-10.3,2.28,12.81},{-9.47,2.28,21.76},1.35);
                for(int J=0;J<9;++J){
                    const double A=J*.303;
                    W.Rod(Indigo,{-9.47*std::cos(A),2.28,21.76+5.22*std::sin(A)},
                          {-9.47*std::cos(A+.303),2.28,21.76+5.22*std::sin(A+.303)},1.35);
                }
            }else{
                // Milo's curls sit over a close taper. One old shaved line
                // is still visible just above his ear.
                W.Orb(Ebony,{-.88,.16,21.66},{18.16,15.23,9.08});
                for(int I=0;I<17;++I){
                    const double A=.3695991357*I,H=19.8+std::cos(A*5.);
                    W.Orb(I%4?Ebony:Chestnut,{7.4*std::cos(A),7.5*std::sin(A),H},
                          {5.21,6.11,6.21});
                    W.Orb(Ebony,{5.13*std::cos(A),5.13*std::sin(A),H+4.14},{6.74,7.21,5.91});
                }
                for(double S:{-1.,1.}){
                    W.Limb(Ebony,{S*7.12,4.57,18.71},{S*7.66,3.16,12.21},3.63,4.2,2.56);
                    W.Limb(Chestnut,{S*1.34,10.94,14.16},{S*4.38,10.16,14.57},.89,.66,.76);
                    W.Limb(Buff,{S*.47,11.32,7.31},{S*2.73,10.51,6.62},1.13,.81,.78);
                    W.Limb(Buff,{S*6.82,6.71,7.12},{S*4.11,7.37,2.39},1.19,1.36,1.16);
                }
                W.Orb(Chestnut,{1.66,9.15,18.31},{3.32,3.41,4.33});
                W.Rod(Honey,{8.82,5.86,15.38},{9.09,2.58,16.26},.43);
            }
        }

        static void Garments(Workshop& W,bool Reader)
        {
            // Weight on one heel, the other foot advanced. Both soles rest
            // on their own deck and the hips sit slightly behind the toes.
            const Tone Cloth=Reader?Burgundy:Oilskin;
            const Tone Edge=Reader?Rose:Lead;
            const double Shoulder=Reader?133.:140.;
            const double Hip=Reader?85.:90.;
            const double Chest=Shoulder-11.;
            const double Elbow=Reader?108.:111.;
            W.Orb(Reader?Wool:Cloth,{0.,-.86,Hip},{37.,26.,26.});
            for(double S:{-1.,1.}){
                const double X=Reader?8.84*S:11.33*S;
                const double Y=Reader?-2.12*S:4.65*S;
                const FVector Knee(X,2.91+Y*.77,Reader?47.:49.);
                W.Limb(Reader?Wool:Cloth,{S*8.,-1.67,Hip},Knee,16.,18.,12.);
                W.Limb(Reader?Wool:Cloth,Knee,{X,Y,12.2},12.14,15.27,10.);
                W.Orb(Reader?Wool:Cloth,Knee,{13.45,14.39,13.68});
                W.Orb(Carbon,{X,Y,14.},{14.14,16.51,Reader?18.:25.});
                W.Orb(Ebony,{X,Y+5.31,7.67},{13.98,25.69,12.8},FRotator(0.,-4.*S,4.));
                W.Orb(Ebony,{X,Y+5.21,2.6},{14.32,27.53,5.2},FRotator(0.,-4.*S,0.));
                W.Orb(Reader?Indigo:Lead,{X,Y,Reader?21.:23.},{14.64,16.63,5.11});
                W.Limb(Cloth,{S*17.23,2.33,Shoulder},{S*23.,4.,Elbow},14.71,15.64,13.8);
                W.Orb(Cloth,{S*18.,2.35,Shoulder-2.29},{15.57,16.47,18.8});
                W.Orb(Cloth,{S*23.,4.,Elbow},{12.14,13.88,14.68});
                W.Orb(Edge,{S*22.63,3.88,Elbow+7.},{13.01,14.83,6.83},FRotator(11.*S,0.,6.));
                if(!Reader){
                    W.Orb(Stone,{21.2*S,3.41,128.72},{15.77,16.37,5.5},FRotator(S*10.,0.,0.));

                }
            }
            W.Orb(Cloth,{0.,-.7,Hip+3.15},{Reader?42.:45.,30.6,38.47});
            W.Orb(Cloth,{0.,.81,Hip+23.},{37.91,27.48,48.22},FRotator(0.,0.,5.));
            W.Orb(Cloth,{0.,2.27,Chest},{41.2,28.87,35.9},FRotator(0.,0.,4.));
            W.Orb(Cloth,{0.,2.59,Shoulder-.91},{48.,24.28,17.67});
            W.Orb(Reader?Umber:Honey,{0.,3.49,Shoulder+8.18},{12.34,13.11,19.61});
            if(Reader){
                W.Orb(Burgundy,{0.,-1.,79.25},{43.,31.4,18.82});
                W.Orb(Cream,{0.,10.68,127.55},{16.,13.86,32.41});
                for(double S:{-1.,1.}){
                    W.Limb(Rose,{S*11.13,11.,136.92},{S*1.32,16.17,111.25},5.87,6.52,2.4);
                    W.Limb(Cream,{S*9.31,10.28,138.22},{S*6.11,16.,129.89},5.6,5.47,1.99);
                }
                for(int J=0;J<5;++J)
                    W.Orb(Brass,{1.63,15.23,80.47+J*7.57},{2.32,2.64,2.34});
            }else{
                W.Orb(Navy,{0.,10.46,136.21},{22.,14.51,24.66});
                W.Orb(Lead,{0.,0.,101.91},{41.68,32.61,7.18});
                W.Box(Copper,{0.,16.34,101.91},{11.14,2.57,6.3});
                W.Rod(Lead,{0.,15.46,106.4},{0.,17.62,132.41},1.84);
                for(double S:{-1.,1.}){
                    W.Limb(Tan,{S*10.51,10.64,144.6},{S*2.91,16.48,130.16},5.28,3.71,3.44);
                    W.Box(Oak,{S*8.8,14.21,116.51},{11.51,4.33,11.19});
                    W.Box(Stone,{S*8.8,16.53,121.61},{12.14,1.34,3.44});
                    W.Box(Cream,{S*8.8,16.34,110.41},{13.26,1.47,1.44});
                }
                W.Box(Carbon,{-15.89,10.94,98.6},{8.91,8.66,16.84});
                W.Box(Lead,{-15.89,15.47,99.67},{7.44,1.41,9.31});
            }
            const double Y=Reader?15.6:16.26;
            W.Box(Indigo,{10.76,Y,Chest},{8.51,2.48,10.35},FRotator(0.,0.,5.));
            W.Box(White,{10.76,Y+1.51,Chest-.77},{7.66,.69,7.18});
            W.Orb(Copper,{10.76,Y+1.43,Chest+4.72},{2.,1.76,1.75});
            W.Label(W.Base,{10.76,Y+1.99,Chest+.61},Reader?TEXT("ELLIS"):TEXT("FINCH"),
                    2.02f,90.,FColor(26,42,55));
            W.Box(Lead,{10.76,Y+1.94,Chest-2.13},{5.,.24,.63});
        }

        static void Hands(Workshop& W,bool Reader)
        {
            const Tone Fabric=Reader?Burgundy:Oilskin;
            const Tone Skin=Reader?Umber:Honey;
            for(double S:{-1.,1.}){
                const double H=S<0.?-2.:3.;
                W.Limb(Fabric,{23.*S,0.,0.},{S*19.76,16.78,H},11.85,12.32,10.3);
                W.Orb(Reader?Rose:Lead,{S*20.,16.3,H},{11.7,9.43,11.64});
                W.Limb(Skin,{19.*S,18.,H},{15.31*S,26.,H+1.9},8.26,6.46,4.17);
                for(int J=0;J<4;++J){
                    const double X=15.7*S+1.81*(J-1.5);
                    W.Limb(Skin,{X,26.,H+1.38},{X-2.12*S,31.-J*.55,H-.61},1.81,1.9,1.79);
                }
                W.Limb(Skin,{14.*S,22.,H+1.41},{10.87*S,26.37,H+4.31},2.67,2.58,1.71);
            }
            if(Reader){
                W.Box(Cream,{13.24,26.74,8.76},{9.52,.81,11.81},FRotator(9.,0.,1.3));
                W.Box(Burgundy,{12.76,27.2,10.12},{8.1,.47,1.31},FRotator(9.,0.,1.3));
                W.Rod(Indigo,{-16.02,26.81,-4.64},{-13.14,27.32,11.97},1.24);
                W.Rod(Copper,{-13.14,27.32,11.97},{-12.81,27.39,13.6},1.31);
            }else{
                // Cotton bandage runs over the heel of the hand and
                // leaves the fingertips free for the tiny pump screws.
                W.Limb(Cream,{-19.57,16.34,-2.},{-15.49,26.,-.31},9.32,5.41,3.16);
                for(int K=0;K<4;++K){
                    const double X=-19.47+.97*K,Y=17.21+2.44*K;
                    W.Limb(K%2?Stone:White,{X-3.41,Y-1.48,.71},{X+3.86,Y+1.7,.16},1.68,2.23,1.69);
                }
                W.Rod(Walnut,{15.,26.,3.12},{21.,23.,14.5},2.37);
                W.Rod(Silver,{15.,26.,3.12},{8.31,30.14,-2.16},.87);
            }
        }

        static void Personnel(Workshop& W)
        {
            W.Offset=FVector::ZeroVector;
            for(int I=0;I<2;++I){
                const bool Reader=I==0;
                const Group Body=Reader?June:Milo;
                const Group Head=Reader?JuneHead:MiloHead;
                const Group Lids=Reader?JuneLid:MiloLid;
                const Group Wrist=Reader?JuneHand:MiloHand;
                const double X=Reader?42964.9:-463.6;
                const double Y=Reader?-1087.6:623.5;
                const double SignY=Reader?1.:-1.;
                const FVector Neck(X,Y+3.49*SignY,Reader?139.5:149.);
                W.Parts[Body]->SetRelativeLocationAndRotation({X,Y,0.},FRotator(0.,Reader?0.:180.,0.));
                W.Parts[Head]->SetRelativeLocation(Neck);
                W.Parts[Lids]->SetRelativeLocation(Neck);
                W.Parts[Wrist]->SetRelativeLocation({X,Y+4.*SignY,Reader?108.:111.});
                W.Base=Body;Garments(W,Reader);
                W.Base=Head;Portrait(W,Reader);
                W.Base=Wrist;Hands(W,Reader);
            }
            W.Base=Studio;
        }

        void Perform(double Time,double Dt,bool Cut,int Site,bool Live,bool Muted,uint64& Mask)
        {
            for(int I=0;I<2;++I){
                const bool Reader=I==0;
                const Group Head=Reader?JuneHead:MiloHead;
                const Group Lids=Reader?JuneLid:MiloLid;
                const Group Wrist=Reader?JuneHand:MiloHand;
                const double Meet=Site==(Reader?1:3)?1.:(Reader&&!Muted?.29:0.);
                Look[I]+=(Meet-Look[I])*(Cut?1.:1.-std::exp(-Dt*4.38));
                const double A=Look[I],Phase=Time*(Reader?1.4:1.83)+I*2.33;
                const double B=std::sin(Phase),K=std::cos(.69*Phase);
                const double Roll=!Reader&&Live?1.71*std::cos(Time*2.13):0.;
                const double Tilt=(Reader?18.4:25.71)*(1.-A)+4.*A+1.62*B+A*2.1*K;
                const double Turn=(Reader?0.:180.)+(Reader?23.:34.)*(1.-A)+14.*A;
                const FRotator Gaze(1.74*K+Roll,Turn+1.53*B,Tilt);
                Nodes[Head]->SetRelativeRotation(Gaze);
                Nodes[Wrist]->SetRelativeRotation(Reader?
                    FRotator(.83*B,1.56*K,2.18-15.87*A+1.86*B):
                    FRotator(.72*B,180.+1.63*K,3.77-13.4*A+1.41*K+Roll));
                Mask|=Bit(Reader?June:Milo)|Bit(Head)|Bit(Wrist);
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
            Launch=NewFrame(Anchor,FVector::ZeroVector);
            for(int I=0;I<GroupCount;++I)
                Nodes[I]=NewFrame(I<Pier?Launch:Anchor,FVector::ZeroVector);
            Workshop W{Owner,Nodes,{Cube,Column,Globe}};
            W.ChooseGlass();
            Keel(W);Deckhouse(W);TunerBench(W);
            Landing(W,false);Landing(W,true);Estuary(W);
            Rooms(W,false);Rooms(W,true);
            PublicPhone(W);PostBox(W);
            Counter(W,false,false);Counter(W,false,true);NightDesk(W);Microphone(W);
            Counter(W,true,false);Counter(W,true,true);Tea(W);KeyBoard(W);
            Personnel(W);
            Sign=W.Lamp({43992.,-1019.,149.},{1.f,.113f,.049f},0.f,127.f);
            W.Base=Hull;
            Tuner=W.Lamp({400.,527.,129.},{1.f,.586f,.231f},0.f,103.f);
            W.Base=Lodge;
            Desk=W.Lamp({52301.,-1039.,153.},{1.f,.611f,.316f},0.f,192.f);
            WatchLamp=W.Lamp({53717.,-997.,139.},{1.f,.562f,.174f},0.f,117.f);
            for(auto* Node:Nodes)Node->SetVisibility(false,true);
            return true;
        }

        void Update(double Time,bool Visible,bool Wet,int Site,int Index,int Decision,
                    double Ferry,double Door,bool Live,bool Muted,bool Kept)
        {
            if(!Launch)return;
            if(!Visible||!std::isfinite(Time)||!std::isfinite(Ferry)||!std::isfinite(Door)){
                Show(0);Last=-1.;return;
            }
            const bool Cut=Last<0.||Time<Last||Time-Last>1.;
            const double Dt=FMath::Clamp(Time-Last,0.,.15);
            const int KeyIndex=FMath::Clamp(Index,0,2);
            const int End=Decision>=1&&Decision<=4?Decision:0;
            const double X=Centre(Ferry);
            const bool AtDock=std::abs(X-44900.)<.51||std::abs(X-51300.)<.51;
            const double Gap=50.+104.*(AtDock?FMath::Clamp(Door,0.,1.):0.);
            Launch->SetRelativeLocation({X,0.,0.});
            Nodes[Port]->SetRelativeLocation({-Gap,0.,0.});
            Nodes[Starboard]->SetRelativeLocation({Gap,0.,0.});
            uint64 Mask=Bit(Hull)|Bit(Port)|Bit(Starboard)|Bit(Radar)|Bit(Jets)|Bit(Pier)|
                Bit(Channel)|Bit(Buoys)|Bit(Wander)|Bit(Studio)|Bit(Lodge)|Bit(Needle)|Bit(Pointer)|
                Bit(Toggle)|Bit(Meter)|Bit(Muted?Silent:OnAir);
            if(Live)Mask|=Bit(Churn);
            if(std::fmod(Time,2.14)<1.07)Mask|=Bit(AerialLights);
            if(Wet){
                Mask|=Bit(Rain)|Bit(Droplets);
                Nodes[Rain]->SetRelativeLocation({0.,0.,14.-std::fmod(Time*76.,33.)});
                Nodes[Droplets]->SetRelativeLocation({-4.*std::sin(Time*2.),0.,14.-std::fmod(Time*49.,31.)});
            }
            // Motion lives in a rigid deck frame. Only the water moves
            // vertically, keeping the boarding plane aligned to the pawn.
            Nodes[Radar]->SetRelativeRotation(FRotator(0.,std::fmod(Time*72.,360.),0.));
            Nodes[Jets]->SetRelativeRotation(FRotator(0.,0.,std::fmod(X*2.71,360.)));
            Nodes[Churn]->SetRelativeLocation({28.*std::sin(Time*5.1),9.*std::cos(Time*3.1),2.72*std::sin(Time*6.2)});
            Nodes[Wander]->SetRelativeLocation({16.*std::cos(Time*1.37),21.*std::sin(Time*1.44),.36*std::sin(Time*3.)});
            Nodes[Buoys]->SetRelativeLocation({0.,6.*std::cos(Time),9.*std::sin(Time*1.84)});

            const bool Receiving=KeyIndex!=1||(X>=46200.&&X<=50000.);
            const double Target=double(1-KeyIndex);
            Band=Cut?Target:Target+(Band-Target)*std::exp(-Dt*10.11);
            Nodes[Needle]->SetRelativeLocation({51.*Band,0.,0.});
            Nodes[Pointer]->SetRelativeRotation(FRotator(-93.*Band,0.,0.));
            if(Receiving)Mask|=Bit(Group(Bar0+KeyIndex));
            if(Cut||Choice!=KeyIndex||Receiving!=bool(Shown&Bit(Group(Bar0+KeyIndex)))){
                Tuner->SetRelativeLocation({400.+51.*Target,527.,129.});
                Tuner->SetIntensity(Receiving?67.f:0.f);
                Choice=KeyIndex;
            }
            Switching+=((Muted?1.:0.)-Switching)*(Cut?1.:1.-std::exp(-Dt*13.7));
            Nodes[Toggle]->SetRelativeRotation(FRotator(42.-84.*Switching,0.,0.));
            Nodes[Meter]->SetRelativeRotation(FRotator(Muted?51.:
                19.*std::sin(Time*7.9)+15.*std::sin(Time*13.6),0.,0.));
            if(Cut||Muted!=bool(Shown&Bit(Silent)))Sign->SetIntensity(Muted?0.f:138.f);
            if(Kept)Mask|=Bit(Promise);
            if(Cut||Kept!=bool(Shown&Bit(Promise)))Desk->SetIntensity(Kept?339.f:0.f);
            if(End==0)Mask|=Bit(Spare)|Bit(Pending);
            if(End==1)Mask|=Bit(Joint);
            if(End==3)Mask|=Bit(Night);
            if(End==4)Mask|=Bit(Envelope);
            if(Cut||(End==3)!=bool(Shown&Bit(Night)))WatchLamp->SetIntensity(End==3?176.f:0.f);
            Perform(Time,Dt,Cut,Site,Live,Muted,Mask);
            Last=Time;
            Show(Mask);
        }
    };
}
