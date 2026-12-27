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

// East Quay Infirmary. Horizontal measurements below are centimetres.
// Height supplied by the lift controller is in metres, including in transit.
namespace Infirmary86
{
    inline FVector Bridge(){return FVector(12835.,1181.,0.);}
    inline void Frame(int Site,bool Clean,FVector& Eye,FVector& Target,float& Fov)
    {
        const int Stop=FMath::Clamp(Site,0,5);
        const double Side=Stop%2?1.:-1.;
        const FVector Focus(400.+467.*Side,730.,118.+440.*(Stop/2));
        const bool Paper=Stop==0||Stop==2;
        Target=Bridge()+Focus+FVector(0.,Clean?0.:Side*71.,0.);
        Eye=Target+FVector(-Side*184.,0.,Paper?36.:16.);
        Fov=Clean?66.f:84.f;
        if(Paper){
            // The clerk stands just upstage of the paper. Keep both on
            // the left while the case panel occupies the right of frame.
            const double Level=440.*(Stop/2);
            Eye=Bridge()+FVector(81.,745.,162.+Level);
            Target=Bridge()+FVector(-88.,Clean?751.:687.,134.+Level);
            Fov=Clean?52.f:69.f;
        }
    }

    class Scene
    {
        enum Group { House, Rain, Car, GroundL, GroundR, GroundL2, GroundR2, GroundL3, GroundR3,
                     WardL, WardR, WardL2, WardR2, WardL3, WardR3,
                     ServiceL, ServiceR, ServiceL2, ServiceR2, ServiceL3, ServiceR3,
                     LockA, LockB, Display0, Display1, Display2, Dial, KeyLight, Steam, Coat,
                     Relief, Notice, Cups, Finch, FinchHead, FinchLid, FinchHand,
                     Vale, ValeHead, ValeLid, ValeHand, GroupCount };
        enum Tone { Ink, Carbon, Lead, Zinc, Sea, Pine, Jade, Mist, Stone, Cream,
                    White, Oak, Cedar, Walnut, Tan, Copper, Brass, Gold, Rust, Red,
                    Indigo, Blue, Claret, Rose, Ice, Amber, Vermilion, Aqua, Orange,
                    Ebony, Umber, Mahogany, Porcelain, Ochre, Coral, Silver,
                    Chestnut, Heather, Slicker, Wax, Wool, FinishCount };
        enum Shape { Brick, Cylinder, Ball, ShapeCount };
        USceneComponent* Nodes[GroupCount]{};
        UPointLightComponent *AccessLamp=nullptr,*Speaker=nullptr,*ReliefLamp=nullptr,*TeaLight=nullptr;
        uint64 Shown=0;
        double Last=-1.,Unlock=0.,Hang=0.,Tuning=0.,AtDesk[2]{};
        int Previous=-1;
        static double Unit(double V){return std::isfinite(V)?FMath::Clamp(V,0.,1.):0.;}

        static uint64 Bit(Group G){return uint64(1)<<int(G);}
        void Show(uint64 Mask)
        {
            const uint64 Changed=Mask^Shown;
            for(int I=0;I<GroupCount;++I)if(Changed&(uint64(1)<<I))
                Nodes[I]->SetVisibility((Mask&(uint64(1)<<I))!=0,true);
            Shown=Mask;
        }

        // One batch per material and primitive in each independent frame.
        // The hospital movement controllers own the pedestrian footprint.
        struct Workshop
        {
            APawn* Owner;
            USceneComponent** Parts;
            UStaticMesh* Meshes[ShapeCount];
            Group Base=House;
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
                {.013f,.008f,.01f},{.301f,.135f,.073f},{.132f,.047f,.033f},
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
                    Batch->SetCastShadow((G==House||G==Car)&&(T==Carbon||T==Oak||T==Pine));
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

        static void Pier(Workshop& W)
        {
            // The footbridge lands on the quay handrail line. The piles
            // reach below the -210.5 cm tide surface, clear of Cab 119.
            W.Box(Carbon,{0.,150.,-17.},{260.,300.,31.});
            for(int J=0;J<15;++J){
                W.Box(J%3?Lead:Zinc,{0.,10.+J*20.,-1.},{258.,19.3,2.});
                if(J%3==1)W.Box(Mist,{0.,11.+J*20.,.13},{47.,4.,.26});
            }
            for(double S:{-1.,1.}){
                W.Box(Amber,{S*108.,150.,.19},{5.,292.,.38});
                for(int I=0;I<=5;++I)W.Post(Indigo,{S*127.,7.+I*57.,54.},8.,108.);
                for(double Z:{46.,74.,108.})
                    W.Box(Z==108.?Copper:Lead,{S*127.,150.,Z},{7.,300.,7.});
                W.Box(Mist,{S*126.,150.,98.},{6.,293.,3.});
                W.Post(Lead,{S*126.,108.,-127.},32.,221.);
            }
            W.Box(Sea,{400.,925.,-39.},{1100.,1250.,61.});
            for(int J=0;J<5;++J){
                const double X=-91.+246.*J;
                W.Box(Indigo,{X,925.,-71.},{89.,1235.,87.});
                for(int I=0;I<4;++I){
                    W.Post(Carbon,{X,373.+I*368.,-162.},58.,257.);
                    W.Post(Copper,{X,373.+I*368.,-95.},67.,21.);
                }
            }
            W.Box(Pine,{400.,321.,-64.},{1098.,47.,57.});
            W.Box(Brass,{400.,296.,-54.},{1093.,6.,7.});
            W.Box(Indigo,{0.,221.,313.},{309.,197.,24.});
            W.Box(Copper,{0.,125.,312.},{313.,6.,19.});
            W.Box(Ice,{0.,212.,299.},{218.,131.,6.});
            for(double S:{-1.,1.})W.Rod(Brass,{S*146.,129.,325.},{S*146.,298.,429.},5.);
            W.Lamp({0.,198.,259.},{.37f,.71f,1.f},1963.f,379.f);
            W.Box(Indigo,{400.,925.,1345.},{1127.,1273.,53.});
            W.Box(Brass,{400.,290.,1342.},{1126.,8.,9.});
            W.Box(Sea,{400.,925.,1391.},{1034.,1217.,42.});
            for(int J=0;J<3;++J){
                const double X=108.+J*266.;
                W.Box(Lead,{X,940.,1450.},{146.,616.,111.});
                for(int K=0;K<9;++K)W.Box(Zinc,{X,654.+K*53.,1511.},{136.,17.,12.});
            }
            // Vertical electric spine, aged ceramic lettering and a pulse
            // trace over the rain canopy. No structural element crosses it.
            W.Box(Pine,{871.,268.,704.},{123.,76.,1227.});
            W.Box(Indigo,{871.,229.,704.},{115.,4.,1211.});
            for(double X:{816.,926.})W.Box(Aqua,{X,225.,704.},{4.,4.,1203.});
            const TCHAR* Letters[]={TEXT("H"),TEXT("O"),TEXT("S"),TEXT("P"),TEXT("I"),TEXT("T"),TEXT("A"),TEXT("L")};
            for(int J=0;J<8;++J)W.Label(House,{871.,226.,1181.-135.*J},Letters[J],92.f);
            W.Box(Sea,{354.,277.,371.},{884.,44.,102.});
            W.Box(Indigo,{354.,253.,371.},{869.,8.,90.});
            W.Label(House,{429.,248.,370.},TEXT("EAST QUAY INFIRMARY"),51.f);
            W.Rod(Aqua,{-48.,247.,372.},{-7.,247.,372.},5.);
            W.Rod(Aqua,{-7.,247.,372.},{6.,247.,397.},5.);
            W.Rod(Aqua,{6.,247.,397.},{22.,247.,341.},5.);
            W.Rod(Aqua,{22.,247.,341.},{34.,247.,372.},5.);
            W.Rod(Aqua,{34.,247.,372.},{78.,247.,372.},5.);
        }

        static void Storey(Workshop& W,int Level)
        {
            W.Offset={0.,0.,440.*Level};
            const Tone Accent=Level==0?Jade:Level==1?Blue:Rust;
            // Open shaft, with no crossing slab above the travelling cab.
            W.Box(Stone,{400.,750.,-10.},{1100.,900.,20.});
            W.Box(Stone,{75.,1375.,-10.},{450.,350.,20.});
            W.Box(Stone,{765.,1375.,-10.},{370.,350.,20.});
            W.Box(Indigo,{400.,314.,371.},{1100.,28.,131.});
            W.Box(Carbon,{400.,340.,416.},{1096.,72.,32.});
            W.Box(Lead,{400.,1543.,208.},{1100.,14.,416.});
            W.Box(Indigo,{400.,303.,411.},{1108.,25.,29.});
            W.Box(Copper,{400.,290.,404.},{1097.,7.,8.});
            for(double S:{-1.,1.}){
                const double X=400.+S*541.;
                W.Box(Sea,{X,925.,51.},{18.,1246.,102.});
                W.Box(Cream,{X,925.,346.},{18.,1246.,150.});
                W.Box(Lead,{X,925.,98.},{21.,1244.,11.});
                W.Pane(House,{X,925.,188.},{.71,1234.,173.});
                W.Box(Accent,{400.+S*533.,925.,302.},{9.,1220.,16.});
                W.Box(Copper,{400.+S*526.,925.,93.},{7.,1220.,6.});
                for(int J=0;J<=8;++J){
                    const double Y=320.+151.*J;
                    W.Box(Indigo,{X,Y,199.},{32.,18.,404.});
                    W.Box(Brass,{X-S*14.,Y,182.},{6.,6.,324.});
                    if(J==8)continue;
                    W.Rod(Mist,{X,Y+29.,229.},{X,Y+76.,255.},1.77);
                    for(int K=0;K<5;++K)
                        W.Add(Rain,K%4?Mist:Ice,{X+S*1.2,Y+21.+26.*K,127.+std::fmod(J*38.3+K*17.1,118.)},
                              {.83,1.19,6.4+K*1.35},FRotator(0.,0.,-5.),Ball);
                }
            }
            if(Level==0){
                W.Box(Sea,{-130.,311.,158.},{40.,22.,316.});
                W.Box(Pine,{127.,311.,158.},{34.,23.,316.});
                W.Box(Pine,{0.,310.,282.},{220.,20.,65.});
                W.Label(House,{0.,321.,280.},TEXT("EAST QUAY"),18.f,90.);
                W.Label(House,{0.,298.,280.},TEXT("ADMISSIONS"),22.f);
                W.Box(Amber,{0.,308.,248.},{219.,9.,5.3});
            }else{
                W.Box(Sea,{-130.,312.,158.},{40.,23.,314.});
                W.Box(Lead,{117.,311.,158.},{27.,23.,314.});
                W.Box(Pine,{0.,311.,59.},{224.,21.,118.});
                W.Pane(House,{0.,310.,213.},{220.,.68,193.});
                W.Box(Brass,{0.,310.,121.},{211.,28.,7.});
                W.Box(Lead,{0.,310.,214.},{9.,15.,192.});
            }
            W.Box(Pine,{537.,311.,51.},{825.,22.,99.});
            W.Box(Copper,{537.,311.,99.},{825.,26.,8.});
            W.Pane(House,{538.,310.,203.},{810.,.68,202.});
            for(int J=0;J<7;++J){
                const double X=138.+133.*J;
                W.Box(Lead,{X,312.,205.},{14.,23.,225.});
                if(J==6)continue;
                W.Rod(Mist,{X+26.,309.,250.},{X+85.,309.,282.},2.04);
                for(int K=0;K<6;++K)
                    W.Add(Rain,Mist,{X+19.+17.*K,309.,131.+std::fmod(J*18.7+K*53.43,143.)},
                          {1.1,.8,5.+(K%4)*2.53},FRotator(6.,0.,0.),Ball);
            }

            // Painted wayfinding, fire doors and warm runners below the
            // overhead cable trays. Only the service floor can be locked.
            W.Box(Accent,{407.,760.,.11},{18.,829.,.22});
            W.Box(Cream,{421.,760.,.12},{5.,829.,.24});
            W.Box(Sea,{309.,730.,.13},{590.,6.,.26});
            for(int J=0;J<5;++J){
                const double Y=426.+J*143.;
                for(double S:{-1.,1.})W.Rod(Jade,{440.,Y,.42},{440.+S*16.,Y-17.,.42},1.34);
            }
            for(double D:{455.,925.}){
                const double Span=D<600.?310.:150.;
                W.Box(Cream,{630.,D,201.},{16.,Span,402.});
                W.Box(Sea,{630.,D,53.},{19.,Span,106.});
                W.Box(Accent,{630.,D,119.},{21.,Span,12.});
                W.Box(Lead,{630.,D,335.},{19.,Span,18.});
            }
            W.Box(Indigo,{630.,730.,324.},{18.,240.,168.});
            W.Box(Amber,{630.,730.,242.},{22.,224.,4.});
            for(double D:{602.,858.})W.Box(Copper,{630.,D,121.},{23.,16.,242.});
            W.Label(House,{619.,730.,289.},Level==0?TEXT("DISPATCH"):Level==1?TEXT("RADIO"):TEXT("LAUNDRY"),
                    22.f,180.);
            W.Box(Cream,{789.,1000.,205.},{320.,16.,410.});
            W.Box(Accent,{789.,1000.,88.},{320.,20.,16.});
            if(Level==2)for(double S:{-1.,1.}){
                const Group Leaf=S<0.?LockA:LockB;
                W.Add(Leaf,Pine,{630.,0.,119.},{9.,119.8,238.});
                W.Add(Leaf,Lead,{630.,0.,153.},{11.,80.,86.});
                W.Add(Leaf,Indigo,{630.,0.,153.},{12.,71.,76.});
                W.Add(Leaf,Amber,{630.,-S*51.,116.},{13.,6.,62.});
                W.Add(Leaf,Brass,{630.,0.,37.},{11.,113.,12.});
            }

            // Central strips and louvred lights stay above head height.
            for(double Y:{516.,952.}){
                W.Box(Lead,{392.,Y,383.},{1064.,18.,61.});
                W.Box(Cream,{183.,Y,350.},{346.,74.,14.});
                W.Box(Ice,{183.,Y,341.},{338.,48.,5.});
                for(int J=0;J<11;++J)
                    W.Box(Lead,{33.+30.*J,Y,337.},{3.,56.,4.});
                W.Lamp({218.,Y,299.},{.534f,.79f,1.f},1943.f,438.f);
            }
            W.Box(Copper,{538.,730.,374.},{24.,819.,35.});
            W.Box(Cream,{762.,730.,332.},{145.,263.,21.});
            W.Box(Amber,{762.,730.,318.},{114.,218.,8.});
            W.Lamp({778.,730.,249.},{1.f,.65f,.344f},1197.f,315.f);
        }

        static void Landing(Workshop& W,int Level)
        {
            W.Offset={0.,0.,440.*Level};
            const Group Active=Group(Display0+Level);
            W.Box(Sea,{440.,1201.,331.},{287.,20.,182.});
            W.Box(Indigo,{440.,1189.,313.},{271.,7.,91.});
            W.Box(Copper,{440.,1185.,353.},{260.,2.,5.});
            const TCHAR* Number=Level==0?TEXT("G"):Level==1?TEXT("1"):TEXT("2");
            const TCHAR* Name=Level==0?TEXT("ADMISSIONS"):Level==1?TEXT("WARD SIX"):TEXT("NIGHT SERVICE");
            W.Label(House,{440.,1184.,326.},Name,20.f);
            W.Label(House,{440.,1184.,290.},Number,26.f);
            W.Add(Active,Aqua,{440.,1185.,269.},{227.,2.,4.});
            W.Box(Lead,{440.,1197.,-.13},{209.,26.,.92});
            W.Box(Amber,{440.,1191.,.44},{196.,2.,.23});
            for(double S:{-1.,1.}){
                W.Box(Sea,{440.+S*134.,1375.,210.},{12.,350.,420.});
                W.Box(Zinc,{440.+120.*S,1194.,119.},{40.,12.,238.});
                W.Box(Lead,{440.+120.*S,1209.,119.},{40.,7.,238.});
                W.Box(Brass,{440.+103.*S,1190.,121.},{6.,6.,238.});
                W.Box(Lead,{440.+129.*S,1375.,206.},{7.,28.,417.});
                // Three telescoping panels nest inside each 40 cm jamb.
                // A single 100 cm leaf would intrude into the public aisle.
                for(int J=0;J<3;++J){
                    const Group Leaf=Group(GroundL+6*Level+2*J+(S>0.?1:0));
                    const double Y=1198.+5.*J;
                    W.Add(Leaf,Zinc,{0.,Y,120.},{33.39,3.,240.});
                    W.Add(Leaf,Lead,{0.,Y-1.74,156.},{28.,.9,83.});
                    W.Add(Leaf,Lead,{0.,Y-1.74,31.},{28.,.9,4.});
                    if(J==0)W.Add(Leaf,Amber,{-S*14.,Y-1.91,120.},{3.,.92,209.});
                }
            }
            W.Box(Carbon,{563.,1184.,121.},{23.,8.,51.});
            W.Coin(House,Brass,{563.,1179.,121.},14.,5.);
            W.Coin(Active,Aqua,{563.,1176.,121.},10.,2.);
            W.Label(House,{563.,1179.,136.},TEXT("LIFT"),5.67f);
            W.Lamp({440.,1110.,243.},{.264f,.698f,1.f},967.f,272.f);
            // Repeated record drawers and one bold storey mark opposite
            // the exit. Rear storage fits in the 70 cm dressing strip.
            for(int J=0;J<4;++J){
                const double X=-84.+98.*J;
                W.Box(Walnut,{X,1514.,114.},{94.,44.,218.});
                for(int K=0;K<5;++K){
                    W.Box((K+J)%3?Pine:Sea,{X,1490.,29.+41.*K},{88.,8.,37.});
                    W.Box(Cream,{X,1484.,37.+41.*K},{43.,2.,9.});
                    W.Box(Brass,{X,1484.,22.+41.*K},{25.,4.,6.});
                }
            }
            W.Box(Indigo,{767.,1525.,193.},{303.,32.,291.});
            W.Label(House,{768.,1508.,206.},Number,162.f);
            W.Label(House,{768.,1508.,99.},Name,23.f);
        }

        static void Cab(Workshop& W)
        {
            W.Offset=FVector::ZeroVector;
            W.Base=Car;
            W.Box(Carbon,{440.,1374.,-8.},{248.,331.,16.});
            W.Box(Sea,{440.,1371.,.14},{235.,295.,.28});
            W.Box(Lead,{440.,1371.,289.},{248.,331.,19.});
            W.Box(Ice,{440.,1371.,275.},{184.,231.,9.});
            W.Box(Pine,{440.,1530.,141.},{248.,10.,282.});
            W.Box(Brass,{440.,1524.,146.},{201.,3.,134.});
            W.Box(Indigo,{440.,1521.,146.},{196.,4.,128.});
            W.Label(Car,{440.,1518.,181.},TEXT("2     NIGHT SERVICE"),13.f);
            W.Label(Car,{440.,1518.,146.},TEXT("1     WARD SIX"),13.f);
            W.Label(Car,{440.,1518.,111.},TEXT("G     ADMISSIONS"),13.f);
            for(double S:{-1.,1.}){
                const double X=440.+S*121.;
                W.Box(Sea,{X,1371.,140.},{7.,325.,280.});
                W.Box(Lead,{X-S*4.,1375.,160.},{4.,285.,172.});
                W.Box(Brass,{X-S*7.,1375.,99.},{5.,281.,7.});
                W.Box(Amber,{X-S*7.,1375.,231.},{4.,289.,6.});
                for(int J=0;J<5;++J)
                    W.Box(Sea,{X-S*7.,1273.+51.*J,161.},{3.,3.,119.});
                W.Box(Pine,{440.+S*111.,1214.,139.},{21.,7.,278.});
            }
            W.Lamp({440.,1365.,229.},{.66f,.881f,1.f},938.f,290.f);
            W.Base=House;
        }

        static void Station(Workshop& W,int Site)
        {
            W.Offset={0.,0.,440.*(Site/2)};
            const double S=Site%2?1.:-1.;
            const double X=400.+S*435.;
            W.Box(Site<2?Sea:Pine,{X,730.,43.},{95.,287.,84.});
            W.Box(Copper,{X+S*1.3,730.,84.},{103.,294.,6.});
            W.Box(Stone,{X+S*.6,730.,88.},{107.,296.,6.});
            for(int J=0;J<4;++J){
                const double Y=624.+70.*J;
                W.Box(Lead,{X-S*48.,Y,47.},{6.,66.,62.});
                for(int K=0;K<3;++K)
                    W.Box(Zinc,{X-S*52.,Y,28.+17.*K},{2.,47.,4.});
            }
            W.Box(Indigo,{X-S*52.,730.,61.},{2.,173.,25.});
            const TCHAR* Labels[]={TEXT("VISITORS"),TEXT("AMBULANCE"),TEXT("WARD SIX"),
                                  TEXT("BEDSIDE RADIO"),TEXT("STAFF TEA"),TEXT("LAUNDRY")};
            W.Label(House,{X-S*53.7,730.,61.},Labels[Site],12.f,S<0.?0.:180.);
            W.Lamp({400.+S*369.,713.,192.},Site%2?FLinearColor(.481f,.789f,1.f):
                       FLinearColor(1.f,.72f,.459f),274.f,226.f);
        }

        static void Papers(Workshop& W,bool Chart)
        {
            // Prop up the book on a hinged brass reading stand. Local U
            // points up each page, D towards the reader in the aisle.
            const FRotator Tilt(27.,0.,0.);
            auto P=[](double D,double Y,double U){
                return FVector(-67.+.891007*D-.453991*U,730.+Y,118.+.453991*D+.891007*U);
            };
            W.Box(Brass,{-62.,730.,93.},{41.,87.,4.});
            W.Box(Lead,P(-3.,0.,0.),{6.,83.,54.},Tilt);
            W.Box(Chart?Blue:Claret,P(.5,0.,0.),{2.,80.,53.},Tilt);
            const FColor Pen(21,37,44);
            const FColor Mark(132,49,30);
            W.Box(Cream,P(2.64,0.,0.),{2.7,76.,50.5},Tilt);
            W.Label(House,P(4.36,0.,19.),Chart?TEXT("WARD SIX"):TEXT("VISITORS"),7.6f,0.,Pen,27.);
            W.Box(Copper,P(4.17,0.,14.),{.28,70.,.89},Tilt);
            for(int I=-2;I<=2;++I)
                W.Box(Stone,P(4.11,I*16.,-4.),{.18,.39,31.},Tilt);
            for(int I=0;I<6;++I){
                const double H=10.-I*6.;
                W.Box(Stone,P(4.12,0.,H),{.23,68.,.38},Tilt);
                if(!Chart&&I!=3)for(double S:{-1.,1.}){
                    W.Rod(Indigo,P(4.35,S*5.,H+1.7),P(4.35,S*12.,H+2.9),.65);
                    W.Rod(Lead,P(4.35,S*18.,H+2.7),P(4.35,S*(24.+I),H+2.15),.63);
                    W.Rod(Indigo,P(4.41,S*23.,H+1.7),P(4.41,S*21.,H+3.6),.49);
                }
            }
            if(Chart){
                for(int I=0;I<18;++I){
                    const double Y=-30.6+I*3.4;
                    const double A=7.*std::sin(I*.67)+1.32*std::cos(I*2.1)-4.;
                    const double B=7.*std::sin((I+1)*.67)+1.32*std::cos((I+1)*2.1)-4.;
                    W.Rod(Rust,P(4.51,Y,A),P(4.51,Y+3.4,B),.79);
                    W.Orb(Red,P(4.74,Y,A),{1.22,1.71,1.66});
                }
                W.Box(Lead,P(4.5,0.,24.),{1.6,21.,3.},Tilt);
                W.Box(Zinc,P(5.5,0.,25.),{1.1,18.,1.8},Tilt);
            }else{
                W.Label(House,P(4.46,-18.,-5.15),TEXT("NIGHT"),4.31f,0.,Mark,27.);
                W.Box(Red,P(4.6,33.,-3.8),{.62,2.27,44.5},Tilt);
                W.Add(Notice,White,{-35.,639.,124.},{1.4,65.,60.});
                W.Add(Notice,Indigo,{-33.84,639.,124.},{1.1,58.,3.4});
                W.Label(Notice,{-34.,639.,137.},TEXT("NOTICE"),8.92f,0.,Pen);
                W.Label(Notice,{-34.,639.,113.},TEXT("WARD SIX"),6.9f,0.,Mark);
                W.Coin(Notice,Copper,{-33.48,639.,149.},4.6,1.71,true);
            }
            W.Rod(Indigo,{-45.,681.,94.},{-11.,704.,94.},2.11);
            W.Rod(Brass,{-46.,681.,94.},{-50.,678.,94.},1.77);
            W.Post(Lead,{-62.,841.,95.},26.,8.);
            W.Rod(Copper,{-62.,841.,99.},{-71.,836.,176.},2.);
            W.Rod(Brass,{-71.,836.,176.},{-38.,826.,173.},3.);
            W.Post(Pine,{-38.,826.,167.},31.,13.);
            W.Post(Amber,{-38.,826.,160.},30.,2.5);
            for(int I=0;I<4;++I)
                W.Box(I%2?Blue:Walnut,{-28.,777.,94.+4.*I},{44.,29.,3.91},FRotator(0.,-6.+3.*I,0.));
        }

        static void DispatchBoard(Workshop& W)
        {
            W.Box(Sea,{893.,730.,128.},{58.,171.,75.});
            W.Box(Copper,{864.,730.,129.},{6.,164.,68.});
            W.Box(Indigo,{861.,730.,129.},{4.,158.,63.});
            W.Label(House,{858.23,715.,152.},TEXT("AMBULANCE"),9.41f,180.);
            for(int I=0;I<8;++I){
                const double Y=673.+10.1*I;
                W.Coin(House,Brass,{858.,Y,137.},8.7,3.,true);
                W.Coin(House,I%3?Lead:Aqua,{856.,Y,137.},6.4,1.3,true);
                W.Box(Carbon,{858.,Y,116.},{4.,8.,21.});
                W.Box(I%3?Jade:Rust,{854.,Y,116.+(I%3?4.:-4.)},{6.,6.5,7.});
            }
            W.Coin(House,Brass,{857.,775.,130.},52.,11.,true);
            W.Coin(House,White,{851.,775.,130.},46.,3.,true);
            for(int I=0;I<12;++I){
                const double A=I*.5235987756;
                W.Rod(Indigo,{849.,775.+17.*std::sin(A),130.+17.*std::cos(A)},
                      {849.,775.+21.*std::sin(A),130.+21.*std::cos(A)},1.31);
            }
            W.Rod(Lead,{848.,775.,130.},{848.,784.,136.},2.04);
            W.Rod(Indigo,{847.,775.,130.},{847.,775.,147.},1.49);
            W.Coin(House,Red,{846.,775.,130.},4.,3.,true);
            W.Post(Brass,{873.,702.,170.},27.,9.);
            W.Post(Rust,{873.,702.,187.},22.,25.);
            W.Add(Relief,Orange,{873.,702.,187.},{23.,23.,25.3},FRotator::ZeroRotator,Cylinder);
            W.Post(Lead,{873.,702.,201.},24.,4.);
            W.Box(Lead,{819.,715.,96.},{46.,114.,10.});
            W.Rod(Indigo,{821.,685.,109.},{821.,748.,109.},7.);
            for(double D:{685.,748.})W.Post(Carbon,{821.,D,104.},16.,14.);
            for(int J=0;J<10;++J)
                W.Post(Lead,{819.+4.6*std::cos(J*2.8),752.+3.86*J,94.},4.,5.);
        }

        static void Bedside(Workshop& W)
        {
            // The low ward mattress and tucked blanket share this alcove.
            W.Box(Mist,{849.,821.,101.},{117.,105.,20.});
            W.Orb(Cream,{856.,849.,122.},{91.,52.,26.},FRotator(0.,-4.,-5.));
            W.Box(Blue,{846.,796.,113.},{115.,41.,6.});
            for(int J=0;J<5;++J)W.Orb(Indigo,{846.,780.+8.*J,115.},{112.,8.4,5.43});
            W.Post(Zinc,{909.,619.,164.},3.8,143.);
            W.Rod(Lead,{909.,610.,231.},{909.,655.,231.},3.);
            W.Box(Mist,{909.,641.,201.},{11.,19.,37.});
            W.Rod(Cream,{909.,641.,182.},{896.,654.,119.},1.33);
            W.Box(Oak,{889.,717.,124.},{49.,110.,67.});
            W.Box(Brass,{865.,717.,124.},{5.,104.,62.});
            W.Box(Indigo,{862.,717.,124.},{4.,101.,58.});
            W.Label(House,{859.64,703.,145.},TEXT("WARD SIX"),6.11f,180.);
            for(int J=0;J<8;++J)
                W.Box(Lead,{859.,681.+5.8*J,130.},{3.,3.,17.});
            W.Coin(House,Brass,{858.,747.,134.},29.,5.,true);
            W.Coin(House,Cream,{855.,747.,134.},25.,2.,true);
            W.Parts[Dial]->SetRelativeLocation({853.,747.,574.});
            W.Add(Dial,Red,FVector(0.,0.,4.7)-W.Offset,{1.3,1.19,11.9});
            W.Coin(House,Carbon,{851.9,747.,134.},4.,3.,true);
            const TCHAR* Texts[]={TEXT("CALL"),TEXT("ROOM"),TEXT("LINE")};
            for(int I=0;I<3;++I){
                const double D=684.+33.*I;
                W.Box(Lead,{857.,D,108.},{9.,30.,17.});
                W.Label(House,{852.,D,108.},Texts[I],6.77f,180.);
            }
            W.Add(KeyLight,Amber,{852.,0.,100.},{2.,26.,2.1});
            W.Add(KeyLight,Amber,{852.,0.,116.},{2.,26.,2.1});
            W.Rod(Lead,{890.,735.,156.},{903.,738.,203.},1.7);
        }

        static void Tea(Workshop& W)
        {
            W.Post(Indigo,{-55.,745.,95.},53.,8.);
            W.Post(Copper,{-55.,745.,125.},44.,56.);
            W.Post(Brass,{-55.,745.,103.},45.,6.);
            W.Post(Cream,{-55.,745.,132.},45.,11.);
            W.Post(Lead,{-55.,745.,154.},48.,4.);
            W.Orb(Brass,{-55.,745.,155.},{46.,46.,8.});
            W.Post(Walnut,{-55.,745.,160.},11.,7.);
            for(double S:{-1.,1.}){
                const double D=745.+S*29.;
                W.Rod(Walnut,{-55.,D,116.},{-55.,D,140.},6.41);
                for(double H:{116.,140.})
                    W.Rod(Lead,{-55.,D,H},{-55.,745.+S*20.,H},3.64);
            }
            W.Rod(Lead,{-36.,745.,118.},{-20.,745.,118.},5.83);
            W.Post(Brass,{-20.,745.,118.},6.,18.);
            W.Rod(Red,{-23.,740.,126.},{-17.,750.,126.},3.);
            W.Coin(House,Ink,{-31.,745.,132.},8.,5.,true);
            W.Coin(Cups,Aqua,{-28.,745.,132.},6.,3.,true);
            for(int J=0;J<8;++J)
                W.Add(Steam,Mist,{-47.+1.81*std::sin(J*1.3),743.+J*.56,165.+4.01*J},
                      {.78+.134*J,.88,4.77},FRotator(8.*std::cos(J*1.31),0.,14.),Ball);
            W.Box(Pine,{-30.,675.,93.},{66.,59.,4.});
            for(int I=0;I<2;++I){
                const Group Mug=I==0?House:Cups;
                const double Y=663.+25.*I;
                W.Add(Mug,Gold,{-29.,Y,104.},{17.,17.,18.},FRotator::ZeroRotator,Cylinder);
                W.Add(Mug,Walnut,{-29.,Y,113.},{14.,14.,1.},FRotator::ZeroRotator,Cylinder);
                W.Add(Mug,Amber,{-29.,Y,100.},{17.4,17.4,3.},FRotator::ZeroRotator,Cylinder);
                for(double Z:{100.,110.})W.Rod(Gold,{-22.,Y,Z},{-15.,Y,Z},2.,Mug);
                W.Rod(Gold,{-15.,Y,100.},{-15.,Y,110.},2.,Mug);
            }
            W.Post(Stone,{-52.,823.,108.},31.,34.);
            W.Post(Lead,{-52.,823.,127.},34.,6.);
            W.Box(Indigo,{-36.,823.,109.},{3.,29.,13.});
            W.Label(House,{-34.18,823.,109.},TEXT("TEA"),7.53f,0.);
        }

        static void Laundry(Workshop& W)
        {
            for(double S:{-1.,1.}){
                W.Post(Lead,{894.,730.+S*95.,156.},6.,132.);
                for(int J=0;J<4;++J){
                    const double D=730.+S*107.;
                    W.Box(J%2?Cream:Mist,{834.,D,97.+12.*J},{72.,61.,11.8});
                    W.Orb(J%2?Cream:Mist,{806.,D,97.+12.*J},{25.,60.,12.});
                }
            }
            W.Rod(Copper,{894.,632.,220.},{894.,828.,220.},5.);
            W.Box(Sea,{898.,730.,146.},{24.,117.,108.});
            W.Box(Lead,{883.,730.,146.},{9.,102.,97.});
            // The same garment moves from the steam press to the rail.
            // The torn stub stays tucked under the breast pocket welt.
            W.Offset=FVector::ZeroVector;
            W.Base=Coat;
            W.Box(Blue,{0.,0.,0.},{12.,51.,61.});
            W.Box(Indigo,{-6.,0.,0.},{3.,4.,61.});
            W.Box(Indigo,{0.,0.,-29.},{14.,53.,5.});
            W.Box(Cream,{-1.,0.,26.},{12.,13.,11.});
            for(double S:{-1.,1.}){
                W.Limb(Blue,{0.,20.*S,23.},{0.,38.*S,-20.},16.,16.,12.);
                W.Orb(Blue,{0.,19.*S,22.},{13.87,21.,16.4});
                W.Orb(Indigo,{0.,38.*S,-20.},{16.83,16.4,11.2});
                W.Rod(Mist,{-7.,9.*S,30.},{-7.,1.*S,20.},3.);
                W.Rod(Copper,{0.,0.,34.},{0.,28.*S,23.},2.5);
            }
            W.Rod(Brass,{0.,0.,34.},{0.,0.,50.},3.);
            W.Rod(Brass,{0.,0.,50.},{25.,0.,53.},3.);
            W.Rod(Brass,{25.,0.,53.},{25.,0.,47.},3.);
            for(int J=0;J<6;++J)W.Coin(Coat,Brass,{-8.,0.,16.-J*7.6},2.,1.53,true);
            W.Box(Indigo,{-7.18,13.,2.},{2.55,17.,16.});
            W.Box(White,{-8.13,13.,13.},{.81,12.6,10.},FRotator(0.,0.,-4.));
            for(int J=0;J<6;++J)
                W.Box(White,{-8.13,7.84+J*2.1,17.67+.16*J},{.79,2.1,2.+J%3});
            for(int J=0;J<3;++J)
                W.Box(Lead,{-8.69,13.,12.+J*1.84},{.29,7.8-J,.58},FRotator(0.,0.,-4.));
            W.Box(Blue,{-9.,13.,9.},{2.,18.,4.});
            W.Base=House;
        }

        // Adult portraits use a common centimetre frame, local +Y forward.
        // Hair, eyes, lips and ears turn around the neck with the head.
        static void Portrait(Workshop& W,bool Clerk)
        {
            const Tone Skin=Clerk?Porcelain:Umber;
            const Tone Shade=Clerk?Ochre:Mahogany;
            const Tone Hair=Clerk?Ebony:Chestnut;
            const Group Lids=Clerk?FinchLid:ValeLid;
            const double Width=Clerk?15.78:15.18;
            W.Orb(Skin,{0.,1.42,13.28},{Width,19.17,21.47},FRotator(0.,0.,-6.));
            W.Orb(Skin,{0.,5.12,7.22},{Width-(Clerk?3.34:1.98),10.94,11.91},FRotator(0.,0.,-14.));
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
                // Rolled braids gathered above the neck, held by a linen tie.
                for(int I=0;I<10;++I){
                    const double A=I*.69;
                    W.Orb(Chestnut,{3.41*std::cos(A),-6.19+3.21*std::sin(A),22.61+1.33*std::cos(4.*A)},
                          {9.78,9.26,8.85});
                }
                W.Orb(Blue,{0.,-5.39,20.29},{15.71,13.86,6.83});
                for(int J=0;J<13;++J){
                    const double A=J*.254;
                    const double U=std::cos(A);
                    W.Limb(Chestnut,{7.91*U,1.+8.2*std::sin(A),14.06+3.74*std::sin(A)},
                           {3.26*U,-3.32,22.64},3.94,4.22,3.23);
                }
                W.Orb(Ebony,{0.,-6.66,11.16},{12.52,6.84,11.61});
            }
        }

        static void Garments(Workshop& W,bool Clerk)
        {
            // Weight on one heel, the other foot advanced. Both soles rest
            // on their own deck and the hips sit slightly behind the toes.
            const Tone Cloth=Clerk?Slicker:Blue;
            const Tone Edge=Clerk?Wax:Mist;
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
                W.Orb(Cream,{0.,10.,100.},{37.45,15.,62.});
                W.Box(Cream,{0.,15.6,103.},{3.,5.,58.});
                for(double S:{-1.,1.}){
                    W.Limb(Cream,{12.2*S,5.55,145.27},{8.94*S,16.17,122.73},4.21,5.58,3.);
                    W.Limb(Mist,{1.88*S,18.41,92.31},{13.*S,16.14,92.31},2.,3.41,1.67);
                }
                W.Orb(Cream,{0.,12.87,123.96},{28.,12.62,26.33});
                W.Orb(Blue,{0.,4.82,143.96},{26.,22.,9.5});
            }
            const double Y=Clerk?15.6:16.57;
            W.Box(Indigo,{10.76,Y,Chest},{8.51,2.48,10.35},FRotator(0.,0.,5.));
            W.Box(White,{10.76,Y+1.51,Chest-.77},{7.66,.69,7.18});
            W.Orb(Copper,{10.76,Y+1.43,Chest+4.72},{2.,1.76,1.75});
            W.Label(W.Base,{10.76,Y+1.99,Chest+.61},Clerk?TEXT("FINCH"):TEXT("VALE"),
                    2.02f,90.,FColor(26,42,55));
            W.Box(Lead,{10.76,Y+1.94,Chest-2.13},{5.,.24,.63});
        }

        static void Hands(Workshop& W,bool Clerk)
        {
            const Tone Fabric=Clerk?Slicker:Blue;
            const Tone Skin=Clerk?Porcelain:Umber;
            for(double S:{-1.,1.}){
                const double H=S<0.?-2.:3.;
                W.Limb(Fabric,{23.*S,0.,0.},{S*19.76,16.78,H},11.85,12.32,10.3);
                W.Orb(Clerk?Wax:Mist,{S*20.,16.3,H},{11.7,9.43,11.64});
                W.Limb(Skin,{19.*S,18.,H},{15.31*S,26.,H+1.9},8.26,6.46,4.17);
                for(int J=0;J<4;++J){
                    const double X=15.7*S+1.81*(J-1.5);
                    W.Limb(Skin,{X,26.,H+1.38},{X-2.12*S,31.-J*.55,H-.61},1.81,1.9,1.79);
                }
                W.Limb(Skin,{14.*S,22.,H+1.41},{10.87*S,26.37,H+4.31},2.67,2.58,1.71);
            }
            W.Box(Clerk?Indigo:Rust,{16.,26.83,6.61},{1.52,1.61,18.39},FRotator(17.,0.,-9.));
            W.Orb(Brass,{13.38,25.38,15.65},{1.92,1.95,2.14});
        }

        static void Personnel(Workshop& W)
        {
            W.Offset=FVector::ZeroVector;
            for(int I=0;I<2;++I){
                const bool Clerk=I==0;
                const Group Body=Clerk?Finch:Vale;
                const Group Head=Clerk?FinchHead:ValeHead;
                const Group Lids=Clerk?FinchLid:ValeLid;
                const Group Wrist=Clerk?FinchHand:ValeHand;
                const double H=440.*I;
                W.Parts[Body]->SetRelativeLocationAndRotation({-107.,773.,H},FRotator(0.,-90.,0.));
                W.Parts[Head]->SetRelativeLocation({-103.5,773.,H+(Clerk?139.5:149.)});
                W.Parts[Lids]->SetRelativeLocation({-103.5,773.,H+(Clerk?139.5:149.)});
                W.Parts[Wrist]->SetRelativeLocation({-103.,773.,H+(Clerk?108.:111.)});
                W.Base=Body;
                Garments(W,Clerk);
                W.Base=Head;
                Portrait(W,Clerk);
                W.Base=Wrist;
                Hands(W,Clerk);
            }
            W.Base=House;
        }

        void Attend(double Seconds,double Dt,bool Cut,int Site,int End,uint64& Mask)
        {
            for(int I=0;I<2;++I){
                const bool Clerk=I==0;
                const Group Head=Clerk?FinchHead:ValeHead;
                const Group Lids=Clerk?FinchLid:ValeLid;
                const Group Wrist=Clerk?FinchHand:ValeHand;
                const bool Speaking=Site==I*2;
                const double Toward=Speaking?1.:((Clerk?End==3:End==4)?.59:0.);
                AtDesk[I]+=(Toward-AtDesk[I])*(Cut?1.:1.-std::exp(-Dt*4.3));
                const double A=AtDesk[I];
                const double Phase=I*2.37+Seconds*(1.61+.13*I);
                const double K=std::sin(Phase);
                const double B=std::sin(Phase*1.37+.49);
                const FRotator Gaze(K*1.86,-120.+17.*A+2.94*B,25.-19.2*A+1.19*K+B*A*1.88);
                Nodes[Head]->SetRelativeRotation(Gaze);
                Nodes[Wrist]->SetRelativeRotation(FRotator(1.43*B,-90.,3.7-9.*A+2.1*K));
                Mask|=Bit(Clerk?Finch:Vale)|Bit(Head)|Bit(Wrist);
                if(std::fmod(Seconds+1.7+2.61*I,4.93+.64*I)<.156){
                    Nodes[Lids]->SetRelativeRotation(Gaze);
                    Mask|=Bit(Lids);
                }
            }
        }

    public:
        bool Build(APawn* Owner)
        {
            if(Nodes[House])return true;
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
            auto* Anchor=NewFrame(Owner->GetRootComponent(),Bridge());
            for(auto*& Node:Nodes)Node=NewFrame(Anchor,FVector::ZeroVector);
            Workshop W{Owner,Nodes,{Cube,Column,Globe}};
            W.ChooseGlass();
            Pier(W);
            for(int I=0;I<3;++I){
                Storey(W,I);
                Landing(W,I);
            }
            Cab(W);
            Station(W,0);Papers(W,false);
            Station(W,1);DispatchBoard(W);
            ReliefLamp=W.Lamp({821.,702.,188.},{1.f,.281f,.049f},0.f,187.f);
            Station(W,2);Papers(W,true);
            Station(W,3);Bedside(W);
            Station(W,4);Tea(W);
            TeaLight=W.Lamp({19.,730.,148.},{.081f,1.f,.48f},0.f,163.f);
            Station(W,5);Laundry(W);
            Personnel(W);
            Speaker=W.Lamp({825.,717.,547.},{1.f,.624f,.232f},41.f,62.f);
            AccessLamp=W.Lamp({593.,730.,1091.},{.24f,1.f,.677f},12.f,115.f);
            for(auto* Node:Nodes)Node->SetVisibility(false,true);
            return true;
        }

        void Update(double Seconds,bool Visible,double Height,int LiftLevel,double Door,
                    bool Access,int Site,int Index,int Decision,bool Raining,bool OnDuty=true)
        {
            if(!Nodes[House])return;
            if(!Visible||!std::isfinite(Seconds)||!std::isfinite(Height)){
                Show(0);Last=-1.;return;
            }
            const bool Cut=Last<0.||Seconds<Last;
            const double Dt=Cut?0.:Seconds-Last;
            const int End=Decision>=1&&Decision<=4?Decision:0;
            uint64 Mask=Bit(House)|Bit(Car)|Bit(LockA)|Bit(LockB)|Bit(Dial)|
                Bit(KeyLight)|Bit(Steam)|Bit(Coat);
            // The car is never snapped by this scene. An open landing can
            // only exist when both the lift controller and the sill agree.
            const double Z=FMath::Clamp(Height*100.,0.,880.);
            Nodes[Car]->SetRelativeLocation({0.,0.,Z});
            for(int I=0;I<3;++I){
                const bool Aligned=I==LiftLevel&&std::abs(Z-440.*I)<.51;
                const double Open=Aligned?Unit(Door):0.;
                for(int J=0;J<3;++J){
                    const double Shut=(.5+J)*100./3.;
                    const double Gap=Shut+(120.-Shut)*Open;
                    const Group Left=Group(GroundL+6*I+2*J);
                    const Group Right=Group(GroundR+6*I+2*J);
                    Nodes[Left]->SetRelativeLocation({440.-Gap,0.,0.});
                    Nodes[Right]->SetRelativeLocation({440.+Gap,0.,0.});
                    Mask|=Bit(Left)|Bit(Right);
                }
                if(Aligned)Mask|=Bit(Group(Display0+I));
            }
            Unlock=Cut?(Access?1.:0.):Unit(Unlock+Dt*(Access?2.84:-2.84));
            const double Spread=60.+121.*Unlock*Unlock*(3.-2.*Unlock);
            Nodes[LockA]->SetRelativeLocation({0.,730.-Spread,0.});
            Nodes[LockB]->SetRelativeLocation({0.,730.+Spread,0.});
            AccessLamp->SetIntensity(float(15.+73.*Unlock));

            // Radio labels are fixed. The needle, light and key surround
            // move together, including after input reverses partway through.
            const double Key=double(FMath::Clamp(Index,0,2)-1);
            Tuning=Cut?Key:Key+(Tuning-Key)*std::exp(-Dt*20.);
            Nodes[Dial]->SetRelativeRotation(FRotator(0.,0.,49.*Tuning));
            Nodes[KeyLight]->SetRelativeLocation({0.,717.+33.*Tuning,0.});
            Speaker->SetRelativeLocation({825.,717.+33.*Tuning,547.});
            Nodes[Steam]->SetRelativeLocation({.91*std::sin(Seconds*1.34),0.,std::fmod(Seconds*7.,4.)});
            if(Raining){
                Mask|=Bit(Rain);
                Nodes[Rain]->SetRelativeLocation({0.,0.,14.-std::fmod(Seconds*21.,28.)});
            }

            Hang=Cut?(End==1?1.:0.):Unit(Hang+Dt*(End==1?1.49:-1.49));
            const double Raised=Hang*Hang*(3.-2.*Hang);
            Nodes[Coat]->SetRelativeLocation({867.,730.,1005.+42.*Raised});
            if(End==2)Mask|=Bit(Relief);
            if(End==3)Mask|=Bit(Notice);
            if(End==4)Mask|=Bit(Cups);
            if(Cut||End!=Previous){
                ReliefLamp->SetIntensity(End==2?484.f:0.f);
                TeaLight->SetIntensity(End==4?293.f:0.f);
            }
            Attend(Seconds,Dt,Cut,Site,End,Mask);
            if(!OnDuty)Mask&=~(Bit(Finch)|Bit(FinchHead)|Bit(FinchHand)|Bit(FinchLid));
            Show(Mask);
            Previous=End;Last=Seconds;
        }
    };
}
