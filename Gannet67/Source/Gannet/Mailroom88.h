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

// Low Water Post. All positions are centimetres from the east pavement
// boundary. The street, bridges and sorting hall have a common walking plane.
namespace Mailroom88
{
    inline FVector Origin(){return FVector(13860.,-183.,0.);}
    inline void Frame(int Site,bool Clean,FVector& Eye,FVector& Target,float& Fov)
    {
        const double Centres[]={17000.,17800.,20100.,18500.,19600.,20800.};
        const int Bay=FMath::Clamp(Site,0,5);
        const bool Staff=Bay==0||Bay==2;
        const bool Indoor=Bay==3||Bay==4;
        const FVector Mark(Centres[Bay],Indoor?-1600.:176.,118.);
        // Keep the actors on the same side as their hands in dialogue
        // framing. The glass in front of the gauge remains transparent.
        if(Staff){
            Target=Origin()+Mark+FVector(Clean?6.:-77.,0.,10.);
            Eye=Origin()+Mark+FVector(18.,-212.,39.);
            Fov=Clean?58.f:83.f;
        }else{
            const double Side=Indoor?1.:-1.;
            Target=Origin()+Mark+FVector(Clean?0.:Side*77.,0.,0.);
            Eye=Target+FVector(0.,Side*196.,Bay==4?78.:17.);
            Fov=Clean?61.f:86.f;
        }
    }

    class Scene
    {
        enum Group { QuayDeck, Sorting, Rain, Basin, Glare, Swell, Foam, Alarm, Safe,
                     TideNeedle, TideLine, Key0, Key1, Key2, Carriage, Printout,
                     Flap, TransitA, TransitB, Mara, MaraHead, MaraLid, MaraHand,
                     Nadine, NadineHead, NadineLid, NadineHand, GroupCount };
        enum Tone { Ink, Carbon, Lead, Zinc, Sea, Pine, Jade, Mist, Stone, Cream,
                    White, Oak, Cedar, Walnut, Tan, Copper, Brass, Gold, Rust, Red,
                    Indigo, Blue, Claret, Rose, Ice, Amber, Vermilion, Aqua, Orange,
                    Ebony, Umber, Mahogany, Porcelain, Ochre, Coral, Silver,
                    Chestnut, Heather, Slicker, Wax, Wool, Oilskin, Beacon, Water, Azure, Signal, Lime, FinishCount };
        enum Shape { Brick, Cylinder, Ball, ShapeCount };
        USceneComponent* Nodes[GroupCount]{};
        UPointLightComponent *BayLights[2]{},*KeyLamp=nullptr,*ChuteLamp=nullptr;
        UMaterialInstanceDynamic* Lens=nullptr;
        uint64 Shown=0;
        double Last=-1.,Look[2]{},Level=0.,Roller=0.,Paper=0.,Latch=0.;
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
        // The route and flood controllers own the pedestrian footprint.
        struct Workshop
        {
            APawn* Owner;
            USceneComponent** Parts;
            UStaticMesh* Meshes[ShapeCount];
            Group Base=QuayDeck;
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
                {.058f,.343f,1.68f},{.094f,.121f,.15f},{.124f,1.31f,.373f}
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
                    Batch->SetCastShadow((G==QuayDeck||G==Sorting)&&(T==Carbon||T==Oak||T==Pine));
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

        static void Waterworks(Workshop& W)
        {
            // Clear the adjacent service road to the west. All moving water
            // is below the piles except where the tide crosses the low walk.
            W.Add(Basin,Water,{19075.,120.,-212.},{5610.,5310.,134.});
            for(int I=0;I<39;++I){
                const double X=16481.+137.*I;
                for(double S:{-1.,1.}){
                    const double Y=S<0.?-345.:642.;
                    const Tone T=I%5==1?Copper:I%3?Pine:Jade;
                    for(int J=0;J<7;++J){
                        const double K=std::sin(15.17*J+1.92*I);
                        W.Add(Glare,J==0&&I%7==0?Ice:T,{X+21.*K,Y+S*J*64.,-144.29},
                              {88.+35.*K,18.+J*4.,1.9+K*.64},FRotator(K*.67,4.*K,0.),Ball);
                    }
                    W.Add(Basin,Sea,{X,Y+S*536.,-145.7},{224.,49.,7.},
                          FRotator(0.,I%2?16.:-12.,0.),Ball);
                }
            }
            // Copper intake towers flank the sorting hall. The vertical
            // marks read as a record of past tides underneath the windows.
            for(double X:{17354.,18704.,19411.,20531.}){
                W.Post(Sea,{X,-824.,47.},88.,524.);
                W.Post(Lead,{X,-824.,304.},113.,47.);
                W.Post(Brass,{X,-824.,335.},104.,21.);
                W.Post(Amber,{X,-824.,362.},67.,34.);
                W.Post(Carbon,{X,-824.,387.},91.,15.);
                for(int K=0;K<9;++K)
                    W.Box(K%3?Stone:Amber,{X,-780.,-101.+35.*K},{K%3?26.:56.,5.,7.});
                for(double H:{-57.,122.,256.})W.Post(Copper,{X,-824.,H},98.,12.);
            }
            for(int J=0;J<8;++J){
                const double X=17312.+448.*J;
                W.Box(Lead,{X,-992.,-213.},{77.,91.,352.});
                W.Box(Lead,{X,-1545.,-213.},{77.,91.,352.});
                W.Box(Carbon,{X,-1260.,-75.},{127.,728.,62.});
                W.Rod(Sea,{X,-994.,-221.},{X,-1210.,-85.},26.);
            }
        }

        static void Boardwalk(Workshop& W)
        {
            W.Box(Carbon,{18800.,0.,-37.},{4800.,290.,62.});
            W.Box(Sea,{18800.,0.,-79.},{4800.,201.,29.});
            // Modular strips of timber retain a clear, flat 2.9 m path.
            for(int I=0;I<96;++I){
                const double X=16425.+50.*I;
                W.Box(I%5?Oak:Cedar,{X,0.,-3.},{49.38,289.,6.});
                if(I%4==0)W.Box(Lead,{X,0.,.14},{3.,258.,.28});
                if(I%2==1)W.Box(Tan,{X,96.,.22},{22.,4.,.44});
            }
            for(double S:{-1.,1.}){
                W.Box(Zinc,{18800.,127.*S,.17},{4799.,5.,.34});
                W.Box(Copper,{18800.,141.*S,-36.},{4799.,4.,11.});
                for(int J=0;J<48;++J){
                    const double X=16450.+100.*J;
                    const bool Entry=std::abs(X-17800.)<100.||std::abs(X-20100.)<100.;
                    const bool Kiosk=std::abs(X-17000.)<200.||std::abs(X-20100.)<200.||
                        std::abs(X-20800.)<100.||std::abs(X-17800.)<100.;
                    if((S<0.&&Entry)||(S>0.&&Kiosk))continue;
                    W.Post(Lead,{X,141.*S,49.},7.,98.);
                    W.Box(Copper,{X,141.*S,101.},{100.,7.,7.});
                    W.Box(Zinc,{X,141.*S,61.},{100.,3.,4.});
                    W.Box(Sea,{X,141.*S,31.},{100.,3.,5.});
                    if(J%7==1)W.Box(Amber,{X,136.*S,91.},{23.,4.,7.});
                }
            }
            W.Box(Lead,{21201.,0.,57.},{8.,289.,114.});
            W.Box(Orange,{21196.,0.,91.},{4.,271.,10.});
            for(int J=0;J<12;++J){
                const double X=16556.+401.*J;
                W.Post(Indigo,{X,0.,-208.},71.,313.);
                W.Box(Carbon,{X,0.,-76.},{83.,315.,28.});
                for(double S:{-1.,1.})
                    W.Rod(Lead,{X,0.,-173.},{X,135.*S,-72.},19.);
            }
            // Distribution boxes lean over the north rail, never into the
            // walk. The slots alternate between old and replacement enamel.
            for(double Bank:{16640.,17424.,18205.,19130.,19674.,20472.}){
                W.Box(Sea,{Bank,188.,88.},{251.,75.,178.});
                W.Box(Brass,{Bank,188.,180.},{263.,83.,11.});
                for(double U:{-104.,104.})W.Post(Lead,{Bank+U,187.,-117.},17.,251.);
                for(int I=-2;I<=2;++I){
                    const double X=Bank+47.*I;
                    for(int J=0;J<3;++J){
                        const double H=39.+52.*J;
                        W.Box((I+J)%3?Pine:Rust,{X,149.,H},{44.,6.,48.});
                        W.Box(Carbon,{X,145.,H+11.},{33.,4.,5.});
                        W.Box(Cream,{X,145.,H-4.},{17.,2.,7.});
                        W.Coin(QuayDeck,Brass,{X+15.,144.,H-8.},5.,3.);
                    }
                }
            }
            for(double X:{16542.,17535.,18541.,19528.,20374.,21145.}){
                W.Post(Sea,{X,-140.,184.},9.,368.);
                W.Rod(Lead,{X,-140.,346.},{X,56.,409.},8.);
                W.Box(Pine,{X,48.,389.},{65.,81.,19.});
                W.Box(Ice,{X,48.,377.},{52.,70.,6.});
                W.Lamp({X,38.,337.},{.393f,.719f,1.f},2517.f,536.f);
            }
            W.Box(Indigo,{18860.,156.,289.},{601.,26.,108.});
            W.Box(Brass,{18860.,141.,289.},{587.,8.,93.});
            W.Box(Pine,{18860.,136.,289.},{577.,6.,85.});
            W.Label(QuayDeck,{18860.,132.,289.},TEXT("LOW WATER POST"),52.f);
            for(double S:{-1.,1.}){
                W.Post(Lead,{18860.+S*264.,166.,162.},16.,332.);
                W.Box(Amber,{18860.,132.,289.+S*43.},{593.,4.,5.});
            }
        }

        static void Passage(Workshop& W,bool Covered)
        {
            const double X=Covered?20100.:17800.;
            W.Box(Sea,{X,-522.5,-23.},{200.,755.,34.});
            W.Box(Pine,{X,-517.,-55.},{161.,719.,32.});
            for(int I=0;I<25;++I){
                const double Y=-160.1-I*30.2;
                W.Box(Covered?(I%3?Zinc:Lead):(I%3?Cedar:Oak),{X,Y,-3.},{199.87,29.73,6.});
                W.Box(I%3?Lead:Gold,{X,Y,.17},{39.,3.,.34});
            }
            for(double S:{-1.,1.}){
                const double U=X+105.*S;
                W.Box(Lead,{U,-522.5,103.},{6.,754.,7.});
                W.Box(Zinc,{U,-522.5,49.},{4.,754.,5.});
                W.Box(Covered?Ice:Amber,{U,-522.5,97.},{5.65,737.,4.});
                for(int J=0;J<6;++J){
                    const double Y=-161.-J*143.;
                    W.Post(Carbon,{U,Y,Covered?46.:6.},6.,Covered?522.:207.);
                    W.Post(Copper,{U,Y,87.},9.,15.);
                    if(Covered)W.Rod(Brass,{U,Y,242.},{U-S*66.,Y,301.},7.);
                }
                if(!Covered){
                    for(double D:{-166.,-866.}){
                        W.Post(Indigo,{X+117.*S,D,116.},20.,232.);
                        W.Post(Lead,{X+117.*S,D,224.},28.,12.);
                        W.Add(Alarm,Vermilion,{X+117.*S,D,246.},{17.,17.,32.},FRotator::ZeroRotator,Cylinder);
                        W.Add(Safe,Jade,{X+117.*S,D,246.},{17.,17.,32.},FRotator::ZeroRotator,Cylinder);
                        W.Post(Brass,{X+117.*S,D,263.},24.,8.);
                    }
                }
            }
            if(Covered){
                W.Box(Sea,{X,-522.5,317.},{258.,755.,27.});
                W.Box(Copper,{X,-151.,309.},{265.,18.,25.});
                W.Box(Amber,{X,-522.,301.},{11.,749.,7.});
                W.Box(Indigo,{X,-158.,271.},{226.,14.,62.});
                W.Label(QuayDeck,{X,-150.,271.},TEXT("COVERED WAY"),22.f,90.);
                W.Lamp({X,-519.,237.},{1.f,.693f,.337f},1426.f,361.f);
            }else{
                W.Box(Carbon,{X,-166.,294.},{267.,11.,56.});
                W.Label(Alarm,{X,-159.,294.},TEXT("HIGH WATER"),23.f,90.,FColor(255,111,57));
                W.Label(Safe,{X,-159.,294.},TEXT("WEST WALK"),23.f,90.);
                W.Add(Swell,Water,{X,-522.5,4.3},{199.,754.,7.});
                for(int J=0;J<42;++J){
                    const double Y=-165.-J*17.34;
                    W.Add(Foam,J%5?Jade:Mist,{X+54.*std::sin(J*1.71),Y,7.91},
                          {44.+J%5*6.,4.+J%3,1.71},FRotator(0.,6.7*std::sin(J*3.),0.),Ball);
                }
            }
        }

        static void Exchange(Workshop& W)
        {
            W.Base=Sorting;
            W.Box(Carbon,{18950.,-1275.,-30.},{3500.,750.,46.});
            W.Box(Stone,{18950.,-1275.,-5.},{3500.,750.,10.});
            W.Box(Pine,{18950.,-1642.,235.},{3500.,16.,470.});
            for(double X:{17194.,20706.}){
                W.Box(Lead,{X,-1270.,54.},{12.,749.,108.});
                W.Box(Pine,{X,-1270.,388.},{12.,749.,176.});
                W.Pane(Sorting,{X,-1270.,205.},{1.24,739.,196.});
                for(int I=0;I<6;++I)
                    W.Box(Lead,{X,-920.-138.*I,217.},{14.,12.,273.});
            }
            // Three lengths of facade leave a two-metre opening at each
            // bridge. The office can be read from the opposite quay.
            for(int Bay=0;Bay<3;++Bay){
                const double X=Bay==0?17450.:Bay==1?18950.:20450.;
                const double Span=Bay==1?2100.:500.;
                const int N=Bay==1?14:4;
                W.Box(Sea,{X,-900.,48.},{Span,15.,96.});
                W.Box(Brass,{X,-899.,97.},{Span,19.,11.});
                W.Box(Indigo,{X,-902.,320.},{Span,16.,126.});
                W.Pane(Sorting,{X,-899.,181.},{Span,.68,158.});
                for(int K=0;K<N;++K){
                    const double U=X+(K+.5-N*.5)*Span/N;
                    W.Box(Lead,{U,-900.,179.},{11.,19.,169.});
                    W.Rod(Mist,{U+12.,-898.,217.},{U+43.,-898.,236.},1.92);
                    W.Rod(Zinc,{U+34.,-898.,236.},{U+57.,-898.,249.},1.06);
                    for(int J=0;J<5;++J)
                        W.Add(Rain,J%3?Mist:Zinc,
                              {U-51.+J*21.,-897.85,128.+std::fmod(K*79.+43.31*J,101.)},
                              {.94,.78,5.61+1.93*J},FRotator(6.,0.,0.),Ball);
                }
                W.Box(Lead,{X,-900.,188.},{Span,8.,5.});
            }
            W.Box(Sea,{18950.,-900.,413.},{3506.,27.,107.});
            W.Box(Copper,{18950.,-887.,372.},{3513.,9.,14.});
            W.Box(Carbon,{18950.,-882.,342.},{1060.,21.,141.});
            W.Box(Amber,{18950.,-870.,285.},{1032.,6.,6.});
            W.Label(Sorting,{18950.,-870.,361.},TEXT("LOW WATER POST"),64.f,90.);
            W.Label(Sorting,{18950.,-870.,313.},TEXT("S O R T I N G    H A L L"),19.12f,90.);
            for(double X:{17800.,20100.}){
                W.Box(Lead,{X,-900.,310.},{200.,22.,142.});
                W.Box(Indigo,{X,-913.,300.},{211.,16.,77.});
                W.Label(Sorting,{X,-922.,304.},X<18000.?TEXT("WEST WALK"):TEXT("COVERED WAY"),19.f);
                W.Box(Amber,{X,-909.,243.},{199.,26.,7.});
                W.Box(Brass,{X,-920.,.21},{194.,35.,.42});
                W.Box(Pine,{X,-1228.,.12},{196.,577.,.24});
                for(double S:{-1.,1.}){
                    W.Box(Copper,{X+S*108.,-896.,161.},{16.,27.,322.});
                    W.Box(Tan,{X+S*91.,-1228.,.36},{4.,577.,.27});
                }
            }

            // The sawtooth roof catches the blue spill of the quay.
            // Every truss and sorting conveyor sits above head height.
            for(int J=0;J<14;++J){
                const double X=17325.+250.*J;
                W.Box(Sea,{X,-1269.,516.},{269.,794.,19.},FRotator(19.,0.,0.));
                W.Box(Ice,{X+124.,-1269.,514.},{14.,769.,85.});
                W.Box(Lead,{X,-1269.,423.},{10.,774.,27.});
                W.Box(Copper,{X,-989.,418.},{238.,13.,13.});
                W.Rod(Lead,{X,-910.,312.},{X,-1020.,420.},11.);
                W.Rod(Lead,{X,-1640.,315.},{X,-1521.,423.},11.);
                W.Rod(Zinc,{X,-1521.,422.},{X+119.,-1521.,541.},7.);
                W.Box(Oak,{X,-1261.,.11},{2.,509.,.22});
                W.Box(Lead,{X,-1642.,232.},{22.13,28.,463.});
            }
            for(double D:{-1070.,-1490.}){
                W.Box(Carbon,{18950.,D,403.},{3494.,29.,43.});
                W.Box(Brass,{18950.,D,381.},{3467.,19.,9.});
                W.Box(Amber,{18950.,D,374.},{3466.,9.,6.});
            }
            for(int K=0;K<6;++K){
                const double X=17500.+568.*K;
                W.Post(Lead,{X,-1321.,398.},6.,163.);
                W.Post(Pine,{X,-1321.,314.},86.,23.);
                W.Post(Copper,{X,-1321.,303.},97.,6.);
                W.Orb(Cream,{X,-1321.,302.},{72.,72.,38.});
                W.Lamp({X,-1321.,263.},K%2?FLinearColor(.495f,.781f,.938f):
                        FLinearColor(1.f,.687f,.409f),1677.f,381.f);
            }
            W.Box(Indigo,{18950.,-1599.,45.},{3498.,66.,88.});
            W.Box(Copper,{18950.,-1598.,88.},{3499.,66.,6.});
            W.Box(Oak,{18950.,-1598.,94.},{3499.,66.,7.});
            for(int J=0;J<34;++J){
                const double X=17300.+J*100.;
                W.Box(Pine,{X,-1569.,48.},{91.,6.,61.});
                W.Box(Brass,{X,-1567.,64.},{37.,4.,6.});
                if(std::abs(X-18500.)<170.||std::abs(X-19600.)<170.)continue;
                W.Box(Walnut,{X,-1624.,174.},{96.,22.,153.});
                for(int I=0;I<4;++I){
                    const double H=122.+35.*I;
                    W.Box((J+I)%3?Sea:Lead,{X,-1613.,H},{88.,6.,29.});
                    W.Box(Cream,{X-9.,-1609.,H},{36.,2.5,9.});
                    W.Box(Copper,{X+26.,-1608.,H},{13.,3.,5.});
                    if((I*2+J)%5==0)W.Box(Tan,{X,-1588.,H+7.},{61.,43.,7.},FRotator(0.,0.,-6.));
                }
            }
            // Two mail tubs run in opposite directions above the old desks.
            for(int J=0;J<2;++J){
                const Group Carrier=J?TransitB:TransitA;
                const double Y=J?-1130.:-1463.;
                W.Box(Lead,{18950.,Y,366.},{3458.,15.,19.});
                for(double S:{-1.,1.}){
                    W.Coin(Carrier,Carbon,{S*37.,Y+9.,372.},17.,23.);
                    W.Rod(Lead,{S*37.,Y,363.},{S*37.,Y,332.},6.,Carrier);
                }
                W.Add(Carrier,J?Rust:Pine,{0.,Y,313.},{113.,63.,47.});
                W.Add(Carrier,Copper,{0.,Y,336.},{122.,71.,8.});
                W.Add(Carrier,Cream,{0.,Y+32.,310.},{56.,4.,19.});
            }
            W.Box(Indigo,{18500.,-1621.,239.},{309.,14.,71.});
            W.Label(Sorting,{18500.,-1612.,239.},TEXT("POSTMARKS"),27.f,90.);
            W.Box(Indigo,{19600.,-1621.,239.},{309.,14.,71.});
            W.Label(Sorting,{19600.,-1612.,239.},TEXT("SIGNATURES"),27.f,90.);
        }

        static void Gauge(Workshop& W)
        {
            // The counterweighted gate is on the basin side of the path.
            // Its small viewing glass faces the mouth of the west walk.
            W.Base=QuayDeck;
            W.Box(Sea,{17800.,220.,62.},{188.,48.,405.});
            for(int J=0;J<13;++J)
                W.Box(J%5?Lead:Sea,{17800.,193.,-113.+J*29.},{170.,9.,26.});
            for(double S:{-1.,1.}){
                const double X=17800.+S*91.;
                W.Post(Carbon,{X,191.,53.},16.,454.);
                W.Post(Copper,{X,191.,231.},23.,24.);
                W.Coin(QuayDeck,Lead,{X,181.,263.},41.,21.);
                W.Coin(QuayDeck,Brass,{X,168.,263.},24.,8.);
                W.Coin(QuayDeck,Carbon,{X,162.,263.},12.,8.);
                W.Box(Walnut,{X,183.,312.},{8.,11.,135.});
                W.Box(Indigo,{X,183.,380.},{38.,36.,43.});
                W.Rod(Brass,{X+10.*S,189.,269.},{X+10.*S,189.,-84.},4.);
            }
            W.Box(Indigo,{17800.,182.,217.},{133.,19.,45.});
            W.Label(QuayDeck,{17800.,171.,217.},TEXT("TIDE CLOCK"),14.21f);
            W.Coin(QuayDeck,Carbon,{17800.,178.,118.},126.,32.);
            W.Coin(QuayDeck,Copper,{17800.,161.,118.},119.,6.);
            W.Coin(QuayDeck,Ink,{17800.,157.,118.},109.,4.);
            W.Coin(QuayDeck,Brass,{17800.,154.,118.},91.,3.);
            W.Coin(QuayDeck,Carbon,{17800.,152.7,118.},87.,2.);
            for(int I=0;I<40;++I){
                const double A=I*6.28318530718/40.;
                const double R=I%5==0?45.3:49.3;
                W.Rod(I%5==0?Amber:Cream,
                      {17800.+std::sin(A)*R,154.,118.+std::cos(A)*R},
                      {17800.+std::sin(A)*53.,154.,118.+std::cos(A)*53.},1.27);
            }
            W.Label(QuayDeck,{17800.,151.19,145.},TEXT("HIGH"),6.57f);
            W.Label(QuayDeck,{17800.,151.19,91.},TEXT("LOW"),6.57f);
            W.Parts[TideNeedle]->SetRelativeLocation({17800.,149.6,118.});
            W.Add(TideNeedle,Gold,{0.,0.,14.5},{2.6,1.4,55.});
            W.Coin(TideNeedle,Brass,{0.,0.,-12.},9.,2.4);
            W.Coin(QuayDeck,Brass,{17800.,148.3,118.},10.,2.37);
            W.Coin(QuayDeck,Red,{17800.,147.1,118.},6.,1.79);
            W.Pane(QuayDeck,{17800.,145.9,118.},{105.,.56,101.});
            W.Rod(Mist,{17764.,145.4,147.},{17784.,145.4,156.},.98);
            W.Add(TideLine,Ice,{17800.,146.34,0.},{74.,.82,1.47});
            W.Add(TideLine,Aqua,{17800.,146.41,-1.62},{67.,.82,.73});
            W.Coin(TideLine,White,{17837.,146.3,0.},3.62,1.13);
            W.Box(Indigo,{17800.,170.,38.},{109.,20.,25.});
            W.Label(Alarm,{17800.,159.,38.},TEXT("FLOODED"),10.4f,-90.,FColor(255,128,73));
            W.Label(Safe,{17800.,159.,38.},TEXT("CLEAR"),10.4f,-90.,FColor(119,255,191));
            W.Lamp({17758.,89.,166.},{.417f,.756f,1.f},239.f,158.f);
        }

        static void Chute(Workshop& W)
        {
            W.Box(Pine,{20800.,213.,119.},{181.,124.,237.});
            W.Box(Indigo,{20800.,212.,236.},{216.,129.,21.});
            W.Box(Copper,{20800.,151.,228.},{201.,8.,8.});
            W.Box(Lead,{20800.,153.,54.},{151.,8.,94.});
            for(int J=0;J<9;++J)
                W.Box(Carbon,{20744.+14.*J,148.,61.},{7.,3.,52.});
            W.Box(Brass,{20800.,153.,150.},{142.,11.,92.});
            W.Box(Indigo,{20800.,151.,150.},{137.,9.,85.});
            W.Label(QuayDeck,{20800.,145.92,183.},TEXT("PARCEL CHUTE"),10.47f);
            // The lamp uses a dedicated material. Its tint and the bounce
            // light both derive from the committed choice, even on reload.
            W.Coin(QuayDeck,Copper,{20800.,157.,153.},39.,12.);
            W.Coin(QuayDeck,Signal,{20800.,149.,153.},32.,6.);
            W.Pane(QuayDeck,{20800.,145.6,153.},{28.,.6,31.});
            W.Coin(QuayDeck,White,{20805.,145.27,159.},3.76,.59);
            for(double S:{-1.,1.}){
                const double U=20800.+46.*S;
                W.Coin(QuayDeck,Zinc,{U,150.,151.},15.,6.);
                W.Coin(QuayDeck,Ink,{U,147.,151.},9.,3.);
                W.Rod(Copper,{U-2.,145.5,147.},{U+2.,145.5,155.},1.);
            }
            W.Box(Carbon,{20800.,155.,113.},{104.,11.,36.});
            W.Parts[Flap]->SetRelativeLocation({20800.,151.,130.});
            W.Add(Flap,Lead,{0.,0.,-15.},{96.,4.,30.});
            W.Add(Flap,Copper,{0.,-2.66,-22.},{42.,2.71,4.});
            W.Add(Flap,Zinc,{0.,-2.45,-7.},{79.,1.13,2.71});
            W.Box(Indigo,{20800.,159.,208.},{162.,16.,25.});
            W.Label(QuayDeck,{20800.,150.,208.},TEXT("LOW WATER POST"),9.6f);
            W.Lamp({20716.,83.,165.},{1.f,.577f,.281f},178.f,175.f);
        }

        static void Machine(Workshop& W)
        {
            W.Base=Sorting;
            W.Box(Sea,{18500.,-1607.,137.},{153.,51.,79.});
            W.Box(Brass,{18500.,-1579.,134.},{143.,9.,69.});
            W.Box(Indigo,{18500.,-1574.,134.},{139.,3.,66.});
            W.Label(Sorting,{18500.,-1571.85,158.},TEXT("MARK REVIEW"),8.f,90.);
            const TCHAR* Labels[]={TEXT("BLUE"),TEXT("GOLD"),TEXT("RED")};
            for(int I=0;I<3;++I){
                const Group Switch=Group(Key0+I);
                const Tone Colour=I==0?Azure:I==1?Beacon:Vermilion;
                const double X=18500.+43.*(I-1);
                W.Box(Lead,{X,-1572.,126.},{40.,4.,41.});
                W.Box(Carbon,{X,-1569.,123.},{36.,2.,30.});
                W.Add(Switch,Colour,{X,-1568.,123.},{33.,5.5,27.});
                W.Add(Switch,Indigo,{X,-1565.4,123.},{28.,1.,20.5});
                W.Label(Switch,{X,-1564.61,123.},Labels[I],6.54f,90.);
                // Different tactile marks distinguish the three keys.
                for(int J=0;J<=I;++J)
                    W.Add(Switch,Cream,{X+(J-I*.5)*4.2,-1564.39,115.},{2.,.76,2.17});
            }
            W.Parts[Carriage]->SetRelativeLocation({18500.,-1567.,148.});
            W.Add(Carriage,Gold,{0.,0.,0.},{32.,4.,3.84});
            W.Add(Carriage,Amber,{0.,2.4,0.},{22.,1.,1.61});
            W.Box(Lead,{18500.,-1606.,179.},{142.,48.,7.});
            W.Box(Carbon,{18500.,-1602.,184.},{67.,22.,6.});
            W.Add(Printout,Cream,{18500.,-1603.,192.},{59.,2.,23.});
            for(int I=0;I<5;++I)
                W.Add(Printout,Lead,{18498.,-1601.5,190.+2.43*I},{34.-I*2.,.88,.84});
            W.Coin(Printout,Rust,{18520.,-1601.5,197.},9.,1.11);
            W.Coin(Printout,Cream,{18520.,-1600.84,197.},6.,1.);
            for(double S:{-1.,1.}){
                const double X=18500.+97.*S;
                W.Box(Copper,{X,-1606.,125.},{34.,42.,54.});
                W.Box(Sea,{X,-1583.,125.},{28.,6.,46.});
                W.Coin(Sorting,Lead,{X,-1579.,131.},21.,5.);
                W.Coin(Sorting,Brass,{X,-1575.,131.},15.,5.);
                W.Coin(Sorting,Ink,{X,-1572.,131.},9.,2.);
                W.Rod(Lead,{X,-1601.,134.},{X,-1601.,179.},6.);
                W.Rod(Copper,{X,-1601.,179.},{18500.+S*61.,-1601.,179.},5.);
                W.Rod(Indigo,{X,-1583.,112.},{18500.+S*136.,-1576.,100.},3.);
            }
            // The enamel has not dried. Catch points of the task light in
            // the rivulets along the feed tray and under its raised lip.
            for(int J=0;J<14;++J){
                const double X=18435.+9.7*J;
                W.Orb(Mist,{X,-1585.,182.83},{5.+J%3,6.,1.22});
                if(J%3)W.Orb(J%2?Mist:Ice,{X,-1581.8,177.22},{1.1,1.41,6.+J%4});
            }
            W.Lamp({18431.,-1504.,209.},{.637f,.862f,1.f},283.f,184.f);
        }

        static void Receipts(Workshop& W)
        {
            // Two separated slips on a tilted writing surface. The torn
            // edges match from one side to the other when read across.
            const FRotator Tilt(0.,0.,55.);
            auto P=[](double X,double U,double V){
                return FVector(19600.+X,-1599.-.819152*U+.573576*V,
                               117.+.573576*U+.819152*V);
            };
            W.Box(Walnut,{19600.,-1619.,111.},{93.,18.,26.});
            W.Box(Brass,P(0.,0.,-2.),{104.,3.,58.},Tilt);
            W.Box(Pine,P(0.,0.,-.1),{101.,1.74,57.},Tilt);
            const FColor TextInk(31,39,52);
            for(double S:{-1.,1.}){
                const double X=23.5*S;
                W.Box(S<0.?Cream:White,P(X,0.,1.23),{39.,.88,51.},Tilt);
                W.Box(Blue,P(X,15.,1.78),{34.,.14,.51},Tilt);
                W.Label(Sorting,P(X,19.1,1.85),S<0.?TEXT("RECEIVED"):TEXT("WITNESS"),
                        4.69f,90.,TextInk,55.);
                W.Rod(Lead,P(X-15.,-14.,1.82),P(X+15.,-14.,1.82),.52);
                W.Rod(Rust,P(X-15.,-20.,1.81),P(X+11.,-20.,1.81),.61);
                for(int I=0;I<5;++I)
                    W.Box(Stone,P(X-2.,10.-I*3.21,1.86),{27.-I%3*4.,.39,.65},Tilt);
                for(int J=0;J<14;++J)
                    W.Box(S<0.?Cream:White,P(S*4.,-23.5+J*3.61,1.22),
                          {1.68+S*(J%3-1),.88,3.61},Tilt);
                W.Box(Lead,P(X,25.,2.4),{13.,2.1,4.93},Tilt);
                W.Box(Zinc,P(X,28.,2.21),{17.,1.92,2.64},Tilt);
                // Distinct graphite signatures. One line trails off over
                // the fold, the other terminates in a single downstroke.
                for(int I=0;I<12;++I){
                    const double A=I*(S<0.?1.33:2.56);
                    const double B=(I+1)*(S<0.?1.33:2.56);
                    const double U=X-13.4+2.11*I;
                    W.Rod(Indigo,P(U,-10.+3.03*std::sin(A),1.91),
                           P(U+2.11,-10.+3.03*std::sin(B),1.91),.62);
                }
                W.Rod(S<0.?Orange:Indigo,P(47.*S,-21.,2.2),P(45.72*S,8.,2.2),1.84);
                W.Rod(Chestnut,P(47.*S,-21.,2.2),P(47.*S,-24.,2.2),1.09);
                W.Rod(Zinc,P(45.72*S,8.,2.2),P(45.61*S,11.,2.2),2.17);
                W.Box(Copper,{19600.+S*83.,-1596.,102.},{34.,31.,8.});
                W.Box(S<0.?Blue:Claret,{19600.+S*83.,-1596.,106.},{31.,27.,2.});
                W.Post(Walnut,{19600.+S*83.,-1596.,110.},24.,6.);
                W.Post(Brass,{19600.+S*83.,-1596.,116.},9.,12.);
                W.Orb(Walnut,{19600.+S*83.,-1596.,124.},{15.,15.,16.});
                for(int I=0;I<6;++I)
                    W.Box(I%3?Tan:Cream,{19600.+S*128.,-1590.,99.+2.94*I},
                          {42.,31.,2.71},FRotator(0.,S*(3.*I-6.),0.));
                W.Box(Rust,{19600.+S*128.,-1590.,115.},{6.,31.,.75});
            }
            W.Lamp({19600.,-1523.,203.},{1.f,.727f,.49f},217.f,182.f);
        }

        static void Booth(Workshop& W,bool Clerk)
        {
            W.Base=QuayDeck;
            W.Offset={Clerk?20100.:17000.,0.,0.};
            W.Box(Carbon,{0.,253.,-11.},{382.,211.,20.});
            W.Box(Oak,{0.,252.,-1.},{376.,210.,2.});
            W.Box(Pine,{0.,356.,129.},{379.,12.,268.});
            W.Box(Indigo,{0.,258.,272.},{403.,227.,24.});
            W.Box(Copper,{0.,148.,259.},{395.,8.,13.});
            W.Box(Carbon,{0.,211.,252.},{265.,33.,12.});
            W.Box(Cream,{0.,206.,245.},{237.,23.,4.});
            W.Box(Sea,{0.,155.,226.},{357.,11.,47.});
            W.Label(QuayDeck,{0.,149.,226.},Clerk?TEXT("CALL REGISTER"):TEXT("DIVE RECOVERY"),20.5f);
            for(double S:{-1.,1.}){
                const double X=S*178.;
                W.Post(Lead,{X,178.,31.},19.,477.);
                W.Post(Brass,{X,178.,94.},23.,27.);
                W.Post(Amber,{X,178.,181.},24.,24.);
                W.Box(Indigo,{X,274.,123.},{11.,172.,241.});
                W.Post(Lead,{X,327.,-104.},23.,206.);
                for(int J=0;J<4;++J)
                    W.Box(Zinc,{S*116.,339.,78.+J*37.},{93.,18.,11.});
                W.Box(Copper,{S*125.,264.,284.},{63.,117.,7.});
            }
            W.Box(Pine,{0.,178.,43.},{359.,55.,86.});
            W.Box(Brass,{0.,178.,87.},{370.,63.,6.});
            W.Box(Cream,{0.,178.,92.},{370.,63.,4.});
            W.Box(Lead,{0.,150.,41.},{296.,4.,62.});
            W.Box(Indigo,{0.,148.,41.},{285.,2.,53.});
            W.Label(QuayDeck,{0.,146.,42.},Clerk?TEXT("M. FINCH"):TEXT("N. SHAW"),18.f);
            W.Box(Carbon,{0.,346.,178.},{317.,5.,96.});
            W.Box(Sea,{0.,342.,178.},{310.,4.,89.});
            W.Label(QuayDeck,{-67.,339.,179.},Clerk?TEXT("POST  /  02"):TEXT("TIDE  /  01"),11.2f);
            W.Lamp({4.,136.,189.},Clerk?FLinearColor(1.f,.698f,.481f):
                      FLinearColor(.536f,.847f,1.f),228.f,198.f);
            W.Offset=FVector::ZeroVector;
        }

        static void Sack(Workshop& W)
        {
            W.Offset={17000.,0.,0.};
            // Oilcloth bag, doubled roll seal and two rubber hold-downs.
            // Several dated envelopes project above the still-dry sleeve.
            W.Box(Indigo,{-7.,179.,109.},{65.,35.,29.});
            W.Orb(Blue,{-7.,179.,108.},{76.,42.,32.});
            W.Box(Lead,{-7.,179.,121.},{78.,39.,7.});
            W.Box(Ink,{-7.,179.,124.},{73.,34.,5.});
            for(double S:{-1.,1.}){
                const double X=-7.+26.*S;
                W.Box(Orange,{X,157.,110.},{6.,3.,30.});
                W.Box(Zinc,{X,155.,112.},{8.,3.,8.});
                W.Box(Indigo,{X,153.,112.},{4.,1.,4.});
                W.Rod(Indigo,{X,195.,119.},{X-3.*S,203.,147.},3.41);
                W.Rod(Indigo,{X-3.*S,203.,147.},{-7.,202.,151.},3.41);
            }
            W.Box(Cream,{-7.,156.,109.},{34.,2.,14.});
            W.Label(QuayDeck,{-7.,154.8,109.},TEXT("DRY MAIL"),5.71f,-90.,FColor(23,35,51));
            for(int J=0;J<4;++J){
                const double X=-7.+J*.83;
                const double Y=169.+6.*J;
                const double H=130.+4.*J;
                W.Box(J%2?Tan:Cream,{X,Y,H},{37.,4.,25.},FRotator(3.*J-4.,0.,0.));
                W.Box(J%2?Rust:Blue,{X+12.,Y-2.32,H+7.},{6.,.57,6.7});
            }
            for(int J=0;J<4;++J)
                W.Box(Indigo,{-12.,166.4,130.+2.4*J},{20.-J*2.37,.47,.54});
            W.Coin(QuayDeck,Lead,{1.,166.2,136.},7.5,.42);
            W.Coin(QuayDeck,Cream,{1.,165.91,136.},5.7,.33);
            W.Rod(Copper,{64.,171.,97.},{104.,171.,97.},5.);
            W.Post(Sea,{111.,170.,113.},17.,38.);
            W.Post(Brass,{111.,170.,136.},11.,8.);
            W.Offset=FVector::ZeroVector;
        }

        static void Telephone(Workshop& W)
        {
            W.Offset={20100.,0.,0.};
            W.Box(Sea,{-31.,189.,113.},{58.,37.,38.});
            W.Box(Copper,{-31.,171.,115.},{53.,4.,32.});
            W.Box(Indigo,{-31.,168.,114.},{47.,3.,27.});
            for(int J=0;J<8;++J)
                W.Box(Lead,{-49.+5.3*J,166.,121.},{2.82,1.2,7.2});
            W.Label(QuayDeck,{-31.,165.79,108.},TEXT("NIGHT LINE"),5.21f);
            // Lacquered handset with a coiled cord and a brass cradle.
            for(double S:{-1.,1.}){
                W.Post(Brass,{-31.+S*21.,184.,136.},6.,11.);
                W.Orb(Red,{-31.+S*24.,183.,141.},{17.,18.,16.});
                W.Post(Claret,{-31.+S*24.,183.,135.},15.,4.);
                W.Coin(QuayDeck,Vermilion,{-31.+S*24.,174.5,141.},6.,2.);
            }
            W.Rod(Red,{-54.,183.,144.},{-8.,183.,144.},8.61);
            W.Rod(Vermilion,{-54.,179.,143.},{-8.,179.,143.},1.16);
            for(int J=0;J<21;++J){
                const double A=J*1.61;
                W.Rod(Claret,{-62.+3.*std::sin(A),181.+3.*std::cos(A),141.-J*1.65},
                      {-62.+3.*std::sin(A+1.61),181.+3.*std::cos(A+1.61),139.35-J*1.65},1.71);
            }
            W.Rod(Claret,{-64.,181.,107.},{-58.,182.,102.},2.);
            W.Box(Oak,{32.,171.,97.},{54.,36.,6.});
            W.Box(Cream,{32.,171.,101.},{51.,34.,2.5});
            W.Box(Rust,{32.,171.,102.6},{1.42,33.,.48});
            for(int I=0;I<7;++I)
                W.Box(Lead,{32.,158.+4.*I,102.46},{46.,.49,.24});
            for(int I=0;I<5;++I)
                W.Rod(Indigo,{37.,159.+4.*I,102.84},{52.,160.+4.*I,102.84},.49);
            W.Box(Brass,{32.,188.,103.},{32.,3.,3.});
            W.Offset=FVector::ZeroVector;
        }

        static void Portrait(Workshop& W,bool Clerk)
        {
            const Tone Skin=Clerk?Porcelain:Umber;
            const Tone Shade=Clerk?Ochre:Mahogany;
            const Tone Hair=Ebony;
            const Group Lids=Clerk?MaraLid:NadineLid;
            const double Width=Clerk?15.78:16.34;
            W.Orb(Skin,{0.,1.42,13.28},{Width,19.17,21.47},FRotator(0.,0.,-6.));
            W.Orb(Skin,{0.,5.12,7.22},{Width-(Clerk?3.34:2.52),10.94,11.91},FRotator(0.,0.,-14.));
            W.Orb(Skin,{0.,8.3,3.57},{6.08,4.5,4.02});
            W.Orb(Skin,{0.,8.66,6.23},{8.4,4.55,5.81});
            // Nasal bridge, the rounded tip and columella.
            W.Limb(Skin,{0.,10.4,13.36},{0.,12.08,9.25},2.37,2.13,1.13);
            W.Orb(Skin,{0.,12.15,9.02},{Clerk?2.69:3.08,2.96,2.58});
            W.Orb(Shade,{0.,11.79,8.31},{1.05,1.79,1.28});
            for(double S:{-1.,1.}){
                W.Orb(Skin,{3.51*S,8.16,9.61},{6.35,4.98,6.66},FRotator(S*17.,0.,0.));
                W.Orb(Skin,{1.58*S,11.32,8.72},{Clerk?1.57:2.18,2.27,1.74});
                W.Orb(Shade,{1.26*S,12.38,8.38},{1.25,.46,.57},FRotator(16.*S,0.,0.));
                W.Orb(Skin,{7.39*S,1.7,10.42},{2.25,3.86,5.82},FRotator(0.,0.,-14.));
                W.Orb(Shade,{8.42*S,1.95,10.78},{.51,2.23,3.74});
                W.Orb(Cream,{7.83*S,2.96,8.18},{1.27,1.24,1.38});
                // Sculpted orbital planes and a recessed iris under the brow.
                const double E=3.31*S;
                W.Orb(Shade,{E,9.96,12.54},{4.61,1.51,2.38},FRotator(4.*S,0.,0.));
                W.Orb(Cream,{E,10.6,12.55},{3.42,.91,Clerk?1.11:1.23},FRotator((Clerk?8.:3.)*S,0.,0.));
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
                const double Corner=Clerk?6.02-.147*S:5.99+.11*S;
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
                // Greying curls pushed above the temples by a neoprene band.
                W.Orb(Ebony,{0.,-2.76,21.15},{19.33,18.2,12.42});
                for(int J=0;J<15;++J){
                    const double A=.419*J;
                    W.Orb(J%7?Ebony:Lead,{7.63*std::cos(A),7.8*std::sin(A),22.8+1.3*std::cos(5.*A)},
                          {5.74,6.83,6.45});
                }
                for(double S:{-1.,1.}){
                    W.Orb(Lead,{8.01*S,3.13,16.65},{3.98,6.74,7.96});
                    W.Limb(Silver,{S*7.32,5.,17.29},{8.41*S,3.87,14.6},.74,.66,.75);
                    W.Limb(Shade,{S*4.86,10.63,12.22},{S*6.08,9.22,11.56},.27,.22,.32);
                    W.Limb(Shade,{S*4.57,10.68,11.94},{S*5.79,9.71,10.95},.21,.26,.25);
                    W.Orb(Brass,{8.19*S,3.5,8.1},{1.34,1.41,1.31});
                }
                W.Orb(Ink,{0.,.32,18.41},{20.2,21.88,5.38});
                W.Box(Carbon,{.43,11.41,18.31},{9.31,4.,5.15});
                W.Box(Oilskin,{.43,13.32,18.31},{8.94,1.11,4.37});
                W.Coin(W.Base,Carbon,{.43,14.,18.31},4.14,.89);
                W.Coin(W.Base,Ice,{.43,14.58,18.31},2.98,.56);
            }
        }

        static void Garments(Workshop& W,bool Clerk)
        {
            // Weight on one heel, the other foot advanced. Both soles rest
            // on their own deck and the hips sit slightly behind the toes.
            const Tone Cloth=Clerk?Slicker:Oilskin;
            const Tone Edge=Clerk?Wax:Ink;
            const double Shoulder=Clerk?133.:140.;
            const double Hip=Clerk?85.:90.;
            const double Chest=Shoulder-11.;
            const double Elbow=Clerk?108.:111.;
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
                W.Orb(Slicker,{0.,-1.,79.25},{43.,31.4,18.82});
                W.Orb(Cream,{0.,10.68,127.55},{16.,13.86,32.41});
                for(double S:{-1.,1.}){
                    W.Limb(Wax,{S*11.13,11.,136.92},{S*1.32,16.17,111.25},5.87,6.52,2.4);
                    W.Limb(Cream,{S*9.31,10.28,138.22},{S*6.11,16.,129.89},5.6,5.47,1.99);
                }
                for(int J=0;J<5;++J)
                    W.Orb(Copper,{1.63,15.23,80.47+J*7.57},{2.32,2.64,2.34});
            }else{
                W.Orb(Ink,{0.,3.51,144.91},{24.,22.,11.77});
                W.Orb(Carbon,{0.,3.62,149.54},{19.96,18.,5.64});
                W.Orb(Lead,{0.,-8.14,142.76},{28.,22.,19.34});
                W.Orb(Ink,{0.,0.,102.},{43.4,32.,11.});
                W.Box(Brass,{0.,15.82,102.14},{11.,3.77,7.22});
                W.Limb(Carbon,{-13.22,15.,116.},{14.,13.36,139.67},3.,2.4,3.);
                for(double S:{-1.,1.}){
                    W.Post(Lead,{9.26*S,-17.23,120.},15.7,51.);
                    W.Orb(Silver,{9.26*S,-17.23,145.},{14.51,14.51,11.57});
                    W.Post(Brass,{9.26*S,-17.23,150.},7.,7.);
                    W.Post(Ink,{9.26*S,-17.23,107.},16.84,7.);
                    W.Limb(Lead,{S*12.7,4.,145.7},{S*13.8,14.95,107.},6.,5.46,4.);
                    W.Limb(Cream,{S*14.9,14.,137.4},{S*2.91,17.,138.94},3.2,2.97,2.);
                }
                W.Rod(Ink,{-9.,-16.,149.},{-22.,9.,146.},3.);
                W.Rod(Ink,{-22.,9.,146.},{-17.,20.66,129.7},3.);
                W.Rod(Ink,{-17.,20.66,129.7},{-2.51,19.,122.},3.);
                W.Coin(W.Base,Ink,{-2.51,17.6,122.},10.5,5.67);
                W.Coin(W.Base,Silver,{-2.51,21.,122.},6.,2.2);
            }
            const double Y=Clerk?15.6:16.57;
            W.Box(Indigo,{10.76,Y,Chest},{8.51,2.48,10.35},FRotator(0.,0.,5.));
            W.Box(White,{10.76,Y+1.51,Chest-.77},{7.66,.69,7.18});
            W.Orb(Copper,{10.76,Y+1.43,Chest+4.72},{2.,1.76,1.75});
            W.Label(W.Base,{10.76,Y+1.99,Chest+.61},Clerk?TEXT("FINCH"):TEXT("SHAW"),
                    2.02f,90.,FColor(26,42,55));
            W.Box(Lead,{10.76,Y+1.94,Chest-2.13},{5.,.24,.63});
        }

        static void Hands(Workshop& W,bool Clerk)
        {
            const Tone Fabric=Clerk?Slicker:Oilskin;
            const Tone Skin=Clerk?Porcelain:Carbon;
            for(double S:{-1.,1.}){
                const double H=S<0.?-2.:3.;
                W.Limb(Fabric,{23.*S,0.,0.},{S*19.76,16.78,H},11.85,12.32,10.3);
                W.Orb(Clerk?Wax:Ink,{S*20.,16.3,H},{11.7,9.43,11.64});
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
                W.Orb(Lead,{20.,16.3,8.},{9.,8.4,4.3});
                W.Orb(Ice,{20.,16.3,10.02},{6.,6.,.97});
            }
        }


        static void Personnel(Workshop& W)
        {
            for(int I=0;I<2;++I){
                const bool Clerk=I==1;
                const Group Body=Clerk?Mara:Nadine;
                const Group Head=Clerk?MaraHead:NadineHead;
                const Group Lids=Clerk?MaraLid:NadineLid;
                const Group Wrist=Clerk?MaraHand:NadineHand;
                const double X=Clerk?20131.:17033.;
                const FVector Neck(X,233.51,Clerk?139.5:149.);
                W.Parts[Body]->SetRelativeLocationAndRotation({X,237.,0.},FRotator(0.,180.,0.));
                W.Parts[Head]->SetRelativeLocation(Neck);
                W.Parts[Lids]->SetRelativeLocation(Neck);
                W.Parts[Wrist]->SetRelativeLocation({X,233.,Clerk?108.:111.});
                W.Base=Body;Garments(W,Clerk);
                W.Base=Head;Portrait(W,Clerk);
                W.Base=Wrist;Hands(W,Clerk);
            }
            W.Base=QuayDeck;
        }

        void Perform(double Seconds,double Dt,bool Cut,int Site,int End,uint64& Mask)
        {
            for(int I=0;I<2;++I){
                const bool Clerk=I==1;
                const Group Head=Clerk?MaraHead:NadineHead;
                const Group Lids=Clerk?MaraLid:NadineLid;
                const Group Wrist=Clerk?MaraHand:NadineHand;
                const bool Speaking=Site==(Clerk?2:0);
                const double Meet=Speaking?1.:(Clerk?End==2:End==4) ? .48 : 0.;
                Look[I]+=(Meet-Look[I])*(Cut?1.:1.-std::exp(-Dt*4.1));
                const double A=Look[I],Phase=Seconds*(Clerk?1.67:1.32)+2.64*I;
                const double B=std::sin(Phase),K=std::cos(Phase*.72);
                const double Tilt=(Clerk?21.:29.)*(1.-A)+5.7*A+B+K*A*2.;
                const double Turn=180.+(Clerk?-21.+14.*A:-14.+5.*K+8.*A);
                const FRotator Gaze(1.66*K,Turn+1.91*B,Tilt);
                Nodes[Head]->SetRelativeRotation(Gaze);
                Nodes[Wrist]->SetRelativeRotation(Clerk?
                    FRotator(B*1.77,180.+1.54*K,6.43-8.43*A+2.12*K):
                    FRotator(.81*B,180.+1.73*K,4.82-8.67*A+1.31*K));
                Mask|=Bit(Clerk?Mara:Nadine)|Bit(Head)|Bit(Wrist);
                if(std::fmod(Seconds+2.55*I+1.21,5.77+.62*I)<.137){
                    Nodes[Lids]->SetRelativeRotation(Gaze);
                    Mask|=Bit(Lids);
                }
            }
        }

    public:
        bool Build(APawn* Owner)
        {
            if(Nodes[QuayDeck])return true;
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
            Waterworks(W);Boardwalk(W);Passage(W,false);Passage(W,true);
            Exchange(W);Gauge(W);Chute(W);Machine(W);Receipts(W);
            Booth(W,false);Sack(W);Booth(W,true);Telephone(W);
            Personnel(W);
            Lens=W.Paint[Signal];
            ChuteLamp=W.Lamp({20800.,112.,153.},{1.f,.5f,.15f},0.f,138.f);
            for(int I=0;I<2;++I)
                BayLights[I]=W.Lamp({17800.,-185.-658.*I,202.},{1.f,.046f,.021f},0.f,357.f);
            W.Base=Sorting;
            KeyLamp=W.Lamp({18500.,-1529.,123.},{.11f,.44f,1.f},34.f,79.f);
            for(auto* Node:Nodes)Node->SetVisibility(false,true);
            return true;
        }

        void Update(double Time,bool Visible,bool Wet,int Site,int Index,int Decision,bool OnDuty=true)
        {
            if(!Nodes[QuayDeck])return;
            if(!Visible||!std::isfinite(Time)){Show(0);Last=-1.;return;}
            const bool Cut=Last<0.||Time<Last||Time-Last>1.;
            const double Dt=FMath::Clamp(Time-Last,0.,.15);
            Last=Time;
            const int End=Decision>=1&&Decision<=4?Decision:0;
            const int Key=FMath::Clamp(Index,0,2);
            uint64 Mask=Bit(QuayDeck)|Bit(Sorting)|Bit(Basin)|Bit(Glare)|Bit(TideNeedle)|
                Bit(TideLine)|Bit(Key0)|Bit(Key1)|Bit(Key2)|Bit(Carriage)|Bit(Printout)|
                Bit(Flap)|Bit(TransitA)|Bit(TransitB);
            Mask|=Wet?(Bit(Rain)|Bit(Swell)|Bit(Foam)|Bit(Alarm)):Bit(Safe);
            const double Bob=1.81*std::sin(1.56*Time);
            Nodes[Basin]->SetRelativeLocation({0.,0.,Bob});
            Nodes[Glare]->SetRelativeLocation({13.*std::sin(Time*1.71),11.*std::cos(Time),Bob});
            const double Ease=Cut?1.:1.-std::exp(-Dt*4.7);
            Level+=((Wet?1.:0.)-Level)*Ease;
            Nodes[TideNeedle]->SetRelativeRotation(FRotator(159.-139.*Level+Bob,0.,0.));
            Nodes[TideLine]->SetRelativeLocation({0.,0.,100.+35.*Level+.73*Bob});
            if(Wet){
                Nodes[Rain]->SetRelativeLocation({0.,0.,12.-std::fmod(Time*78.,31.)});
                Nodes[Swell]->SetRelativeLocation({0.,0.,.17*Bob});
                Nodes[Foam]->SetRelativeLocation({3.*std::sin(Time*3.24),6.*std::cos(Time*2.),.33*Bob});
            }
            const float Pulse=Wet?float(465.+407.*std::sin(Time*4.7)):0.f;
            for(auto* Lamp:BayLights)Lamp->SetIntensity(Pulse);
            Nodes[TransitA]->SetRelativeLocation({18950.+1540.*std::sin(Time*.191),0.,0.});
            Nodes[TransitB]->SetRelativeLocation({18950.-1540.*std::sin(Time*.177+1.8),0.,0.});
            // Positive feedback from the selected review key. Keep the slug
            // aligned to the previous key until it physically crosses over.
            Roller+=(double(Key-1)-Roller)*(Cut?1.:1.-std::exp(-Dt*11.));
            Paper+=((Site==3?13.:0.)-Paper)*Ease;
            Nodes[Carriage]->SetRelativeLocation({18500.+43.*Roller,-1567.,148.});
            Nodes[Printout]->SetRelativeLocation({0.,0.,Paper});
            if(Choice!=Key||Cut){
                for(int I=0;I<3;++I)
                    Nodes[Key0+I]->SetRelativeLocation({0.,I==Key?-2.31:0.,0.});
                KeyLamp->SetRelativeLocation({18500.+43.*(Key-1),-1529.,123.});
                KeyLamp->SetLightColor(Key==0?FLinearColor(.077f,.253f,1.f):
                                        Key==1?FLinearColor(1.f,.564f,.08f):FLinearColor(1.f,.024f,.015f));
                Choice=Key;
            }
            Latch+=((Site==5?5.42:0.)-Latch)*Ease;
            Nodes[Flap]->SetRelativeRotation(FRotator(0.,0.,Latch));
            if(Previous!=End||Cut){
                const FLinearColor Lights[]={
                    {.094f,.121f,.15f},{1.f,.626f,.093f},{1.f,.018f,.011f},
                    {.057f,1.f,.183f},{.033f,.884f,1.f}};
                if(Lens)Lens->SetVectorParameterValue(TEXT("Color"),Lights[End]);
                ChuteLamp->SetLightColor(Lights[End]);
                ChuteLamp->SetIntensity(End?198.f:0.f);
                Previous=End;
            }
            Perform(Time,Dt,Cut,Site,End,Mask);
            if(!OnDuty)Mask&=~(Bit(Mara)|Bit(MaraHead)|Bit(MaraHand)|Bit(MaraLid));
            Show(Mask);
        }
    };
}
