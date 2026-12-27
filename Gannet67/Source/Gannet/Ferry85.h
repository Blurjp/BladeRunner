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

// Gannet root centimetres. Both decks share the quay walking plane.
// The stern is the reference point. For the entire 22 m run it is
// exactly one cabin length nearer land than the bow.
namespace Ferry85
{
    inline double Unit(double V){return std::isfinite(V)?FMath::Clamp(V,0.,1.):0.;}
    inline FVector SternAt(double Progress){return FVector(12390.,1181.+2200.*Unit(Progress),0.);}
    inline FVector Landing(){return FVector(12390.,4181.,0.);}

    inline void Frame(int Site,double Progress,bool Clean,FVector& Eye,FVector& Target,float& Fov)
    {
        // The unshifted camera travels with the evidence in the clean view.
        // The offset version keeps it in the left half of the dialogue view.
        const FVector Centre=Site==0?FVector(-148.,220.,128.):
            Site==1?FVector(148.,580.,100.):Site==2?FVector(-325.,330.,132.):
            Site==3?FVector(325.,330.,128.):FVector(0.,888.,108.);
        const FVector Offset=Site==0?FVector(121.,0.,9.):
            Site==1?FVector(-107.,0.,17.):Site==2?FVector(132.,0.,12.):
            Site==3?FVector(-163.,0.,11.):FVector(0.,-144.,100.);
        const FVector Shift=Site==0?FVector(0.,-54.,0.):
            Site==1?FVector(0.,46.,0.):Site==2?FVector(0.,-58.,0.):
            Site==3?FVector(0.,65.,0.):FVector(-69.,0.,0.);
        Target=(Site<2?SternAt(Progress):Landing())+Centre+(Clean?FVector::ZeroVector:Shift);
        Eye=Target+Offset;
        Fov=Clean?(Site==1?57.f:65.f):84.f;
    }

    class Scene
    {
        // All groups are siblings under one of two independent anchors.
        // This keeps visibility flags stable through docking and departure.
        enum Group { Cabin, AftL, AftR, ForeL, ForeR, MeterArm, SeatPair, FoamL,
                     FoamR, Drops, CabHeat, CabSignal, Moss, MossHead, MossLid, MossGrip,
                     School, RackPair, Button0,
                     Button1, Button2, MeterVU, Showers, HallHeat, Dispatch,
                     HallSignal, Avery, AveryHead, AveryLid, AveryBook, GroupCount };
        enum Tone { Ink, Carbon, Lead, Zinc, Sea, Pine, Jade, Mist, Stone, Cream,
                    White, Oak, Cedar, Walnut, Tan, Copper, Brass, Gold, Rust, Red,
                    Indigo, Blue, Claret, Rose, Ice, Amber, Vermilion, Aqua, Orange,
                    Ebony, Umber, Mahogany, Porcelain, Ochre, Coral, Silver,
                    Plum, Heather, Slicker, Wax, Wool, FinishCount };
        enum Shape { Brick, Cylinder, Ball, ShapeCount };
        USceneComponent* Craft=nullptr;
        USceneComponent* Nodes[GroupCount]{};
        UPointLightComponent *CabLight=nullptr,*StudyLight=nullptr,*RadioLight=nullptr,
            *CabStar=nullptr,*HallStar=nullptr,*Cue=nullptr;
        unsigned Visible=0;
        int PriorEnd=-1,PriorKey=-1;
        double Last=-1.,PriorTravel=0.,Flow=0.,Dial=0.,Direction=1.;

        double HelmTurn=0.,StudyTurn=0.,StudyDip=0.,GripAngle=0.,BookAngle=0.;

        static unsigned Bit(Group G){return 1u<<int(G);}
        void Show(unsigned Mask)
        {
            const unsigned Changed=Mask^Visible;
            for(int I=0;I<GroupCount;++I)if(Changed&(1u<<I))
                Nodes[I]->SetVisibility((Mask&(1u<<I))!=0,true);
            Visible=Mask;
        }

        // One batch per material and primitive in each independent frame.
        // The street and crossing controllers own the pedestrian footprint.
        struct Workshop
        {
            APawn* Owner;
            USceneComponent** Parts;
            UStaticMesh* Meshes[ShapeCount];
            Group Base=Cabin;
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
                {.013f,.008f,.01f},{.245f,.103f,.064f},{.132f,.047f,.033f},
                {.728f,.447f,.326f},{.492f,.237f,.168f},{.398f,.102f,.084f},
                {.59f,.608f,.649f},{.131f,.032f,.084f},{.274f,.089f,.144f},
                {.009f,.074f,.079f},{.026f,.146f,.147f},{.044f,.039f,.059f}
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
                    Batch->SetCastShadow((G==Cabin||G==School)&&(T==Carbon||T==Oak||T==Pine));
                    if(!Paint[T]){
                        Paint[T]=Batch->CreateDynamicMaterialInstance(0);
                        if(Paint[T])Paint[T]->SetVectorParameterValue(TEXT("Color"),Palette[T]);
                    }else Batch->SetMaterial(0,Paint[T]);
                    Batch->RegisterComponent();
                }
                Batch->AddInstance(FTransform(R,P,Size*.01));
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
                Bind(L,Base);L->SetRelativeLocation(P);
                L->SetLightColor(Tint);L->SetCastShadows(false);
                L->SetAttenuationRadius(Range);L->SetIntensity(Power);L->RegisterComponent();
                return L;
            }
            void Label(Group G,FVector P,const TCHAR* Words,float Size,double Yaw=-90.,
                       FColor Tint=FColor(255,220,168),double Pitch=0.)
            {
                auto* C=NewObject<UTextRenderComponent>(Owner);
                Bind(C,G);C->SetRelativeLocationAndRotation(P,FRotator(Pitch,Yaw,0.));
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
                Glass->SetRelativeLocation(P);
                Glass->RegisterComponent();
            }
        };

        static void Hull(Workshop& W)
        {
            // The tide basin surface is at -210.5. Two skegs and four jet
            // nozzles straddle it. The rub rails stop short of both sills.
            W.Box(Ink,{0.,400.,-104.},{348.,776.,203.});
            for(int I=0;I<16;++I){
                const double Y=25.+50.*I;
                const double Half=230.-FMath::Max(0.,std::abs(I-7.5)-4.5)*8.;
                W.Box(Sea,{0.,Y,-103.},{Half*2.-29.,49.99,201.});
                for(double S:{-1.,1.}){
                    W.Box(I%3?Pine:Sea,{S*(Half-11.),Y,-78.},{23.,49.87,140.});
                    W.Box(I%4?Orange:Rust,{S*(Half-1.),Y,-128.},{7.,49.88,19.});
                    W.Box(Lead,{S*(Half-21.),Y,-186.},{35.,49.94,93.},FRotator(19.*S,0.,0.));
                    W.Box(Carbon,{S*Half,Y,-28.},{13.,49.93,21.});
                    W.Box(Zinc,{S*Half,Y,-15.},{8.,49.9,5.});
                    W.Box(Brass,{S*(Half+1.3),Y+13.,-57.},{4.,7.,6.});
                }
            }
            for(double S:{-1.,1.}){
                W.Box(Carbon,{S*138.,400.,-220.},{82.,745.,59.});
                for(double D:{-1.,1.}){
                    const double Y=400.+362.*D;
                    W.Coin(Cabin,Lead,{S*138.,Y,-215.},63.,54.);
                    W.Coin(Cabin,Copper,{S*138.,Y+26.*D,-215.},52.,7.);
                    W.Coin(Cabin,Ink,{S*138.,Y+29.*D,-215.},41.,3.);
                    W.Coin(Cabin,Zinc,{S*138.,Y+31.*D,-215.},15.,4.);
                }
                for(int J=0;J<8;++J){
                    const double Y=75.+J*92.;
                    W.Box(Cream,{S*224.,Y,48.},{10.,90.,95.});
                    W.Box(J%2?Indigo:Sea,{S*229.,Y,44.},{2.6,91.,67.});
                    W.Box(Orange,{S*229.,Y,79.},{3.4,90.,9.});
                    W.Rod(Lead,{S*216.,Y-24.,11.},{S*216.,Y-35.,43.},6.);
                    if(J%2==0){
                        W.Rod(Brass,{S*229.,Y,56.},{S*237.,Y,-45.},5.);
                        W.Post(Carbon,{S*238.,Y,-64.},22.,87.);
                        W.Post(Rust,{S*238.,Y,-44.},23.5,11.);
                    }
                }
                W.Label(Cabin,{231.1*S,400.,46.},TEXT("EAST QUAY     /    CAB 119"),19.f,S>0.?0.:180.);
                // Moving side foam. Each bank follows the hull, losing its
                // length on approach rather than projecting into either dock.
                const Group Spray=S<0.?FoamL:FoamR;
                for(int J=0;J<52;++J){
                    const double F=J/51.;
                    const double K=std::sin(J*9.77);
                    const double X=237.+69.*(1.-F)+12.*K;
                    W.Add(Spray,J%6?Mist:Ice,{S*X,(F-.5)*599.,-206.+3.1*K},
                          {7.+4.1*K,34.+16.*K,5.8+K},FRotator(0.,S*(8.+3.7*K),0.),Ball);
                    if(J%3==1)W.Add(Spray,White,{S*(X-6.),(F-.5)*591.,-198.+7.23*K},
                                    {4.,8.,3.22},FRotator::ZeroRotator,Ball);
                }
            }
            W.Box(Carbon,{0.,400.,-5.},{460.,800.,9.});
            for(int J=0;J<26;++J)
                W.Box(J%3?Lead:Sea,{0.,25.+30.*J,-.34},{446.,29.4,.68});
            for(double S:{-1.,1.}){
                W.Box(Brass,{S*110.,400.,.17},{2.,706.,.34});
                for(int J=0;J<18;++J)
                    W.Box(J%5?Stone:Orange,{S*99.,74.+38.*J,.11},{4.,22.,.22});
            }
        }

        static void CabinWalls(Workshop& W)
        {
            W.Box(Sea,{0.,400.,291.},{424.,793.,22.});
            W.Box(Indigo,{0.,400.,308.},{368.,753.,13.});
            W.Box(Lead,{0.,400.,318.},{144.,498.,9.});
            for(int I=0;I<11;++I){
                W.Box(Carbon,{0.,257.+32.*I,325.},{139.,28.,6.});
                W.Box(Zinc,{0.,253.+32.*I,329.},{130.,6.,3.},FRotator(0.,0.,8.));
            }
            for(double S:{-1.,1.}){
                W.Box(Sea,{S*223.,400.,46.},{11.,783.,92.});
                W.Box(Copper,{S*222.,400.,92.},{16.,780.,9.});
                W.Box(Indigo,{S*219.,400.,101.},{14.,778.,8.});
                W.Box(Cream,{S*216.,400.,263.},{20.,777.,52.},FRotator(24.*S,0.,0.));
                W.Box(Carbon,{S*223.,400.,241.},{15.,783.,14.});
                W.Box(Brass,{S*219.,400.,275.},{10.,782.,7.});
                W.Box(Lead,{S*151.,400.,277.},{43.,774.,6.});
                W.Box(Amber,{S*151.,400.,273.},{8.,760.,2.1});
                W.Rod(Copper,{S*185.,43.,228.},{S*185.,757.,228.},5.);
                W.Pane(Cabin,{S*223.,400.,169.},{.7,753.,133.});
                for(int I=0;I<7;++I){
                    const double Y=25.+125.*I;
                    const double Skew=(I==0||I==6)?0.:(I-3.)*9.;
                    W.Rod(Indigo,{S*222.,Y,96.},{S*222.,Y+Skew,243.},14.);
                    W.Rod(Brass,{S*214.,Y,96.},{S*214.,Y+Skew,243.},3.7);
                    W.Rod(Zinc,{S*187.,Y,228.},{S*217.,Y+Skew,247.},5.);
                    if(I==6)continue;
                    for(int J=0;J<2;++J){
                        W.Rod(Mist,{S*222.,Y+42.+8.*J,214.},{S*222.,Y+72.+8.*J,229.},1.17);
                        const double D=Y+45.+34.*J;
                        W.Rod(Walnut,{S*185.,D,228.},{S*185.,D-8.,204.},2.4);
                        W.Rod(Walnut,{S*185.,D,228.},{S*185.,D+8.,204.},2.4);
                        W.Rod(Brass,{S*185.,D-9.,204.},{S*185.,D+9.,204.},3.8);
                    }
                    for(int J=0;J<10;++J){
                        const double D=Y+14.+std::fmod(J*17.8+I*14.4,95.);
                        const double Z=126.+std::fmod((J+1)*31.7+I*8.81,85.);
                        W.Add(Drops,J%4?Mist:Ice,{S*223.95,D,Z},
                              {.74,.48+J*.063,3.1+1.16*(J%5)},FRotator(0.,0.,-8.),Ball);
                    }
                }
                for(int I=0;I<6;++I)
                    W.Box(Zinc,{S*151.,90.+I*125.,272.},{17.,1.84,1.8});
            }
            for(double D:{-1.,1.}){
                const bool Front=D>0.;
                const double Y=400.+393.*D;
                W.Box(Sea,{0.,Y,252.},{456.,11.,58.});
                W.Box(Carbon,{0.,Y+5.62*D,254.},{263.,2.,43.});
                W.Label(Cabin,{0.,Y+6.75*D,254.},TEXT("CAB    119"),37.f,Front?90.:-90.);
                W.Box(Brass,{0.,Y-9.*D,225.},{223.,4.,5.});
                W.Label(Cabin,{0.,Y-6.43*D,254.},Front?TEXT("NIGHT SCHOOL"):TEXT("EAST QUAY"),
                        19.f,Front?-90.:90.);
                W.Box(Zinc,{0.,400.+382.*D,-.12},{224.,36.,.24});
                for(int J=0;J<13;++J)
                    W.Box(J%2?Orange:Ink,{(J-6)*15.7,400.+371.*D,.18},{14.,9.,.36});
                for(double S:{-1.,1.}){
                    W.Box(Sea,{S*164.,Y,112.},{128.,11.,224.});
                    W.Box(Pine,{S*164.,Y+5.6*D,119.},{111.,2.2,185.});
                    W.Coin(Cabin,Copper,{S*162.,Y+5.7*D,158.},72.,1.9);
                    W.Coin(Cabin,Indigo,{S*162.,Y+6.1*D,158.},62.,1.64);
                    W.Coin(Cabin,Ice,{S*162.,Y+6.5*D,158.},45.,.75);
                    W.Box(S<0.?Vermilion:Aqua,{S*185.,Y+5.96*D,251.},{51.,1.35,9.});
                    for(int J=0;J<7;++J)
                        W.Box(Lead,{S*162.,Y+5.86*D,34.+9.*J},{80.,1.7,5.});
                    const Group Leaf=Front?(S<0.?ForeL:ForeR):(S<0.?AftL:AftR);
                    W.Add(Leaf,Pine,{0.,0.,47.},{99.8,7.,94.});
                    W.Add(Leaf,Copper,{0.,0.,92.},{99.,9.,8.});
                    W.Add(Leaf,Sea,{0.,0.,210.},{99.8,7.,24.});
                    for(double E:{-1.,1.})
                        W.Add(Leaf,Lead,{E*44.,0.,147.},{11.4,8.,108.});
                    W.Pane(Leaf,{0.,0.,147.},{78.,.59,103.});
                    W.Add(Leaf,Orange,{-S*47.,0.,111.},{4.,8.14,220.});
                    W.Add(Leaf,Gold,{-S*31.,0.,76.},{11.,11.,23.});
                    W.Add(Leaf,Amber,{0.,0.,207.},{69.,7.38,4.});
                    for(int J=0;J<4;++J)
                        W.Add(Leaf,J%2?Zinc:Ice,{0.,0.,135.+J*5.},{77.,.87,.85});
                }
            }
            for(double Y:{147.,408.,654.}){
                W.Box(Brass,{0.,Y,275.},{68.,115.,9.});
                W.Box(Mist,{0.,Y,269.},{62.,108.,5.});
                W.Add(CabHeat,Amber,{0.,Y,266.},{61.,107.,3.});
                if(Y!=408.)W.Lamp({0.,Y,235.},{.548f,.763f,1.f},1330.f,348.f);
            }
            W.Post(Carbon,{0.,91.,330.},42.,51.);
            W.Post(Sea,{0.,91.,357.},36.,13.);
            W.Post(Indigo,{0.,91.,374.},27.,23.);
            W.Add(CabSignal,Aqua,{0.,91.,374.},{29.,29.,23.},FRotator::ZeroRotator,Cylinder);
            W.Post(Brass,{0.,91.,386.},38.,3.);
        }

        static void Seating(Workshop& W)
        {
            // Folded cushions stand clear of the centre gangway. Leave the
            // standing helm position (-173,712) and its approach unobstructed.
            for(double S:{-1.,1.}){
                for(int I=0;I<6;++I){
                    if((S<0.&&(I==1||I==5))||(S>0.&&I==4))continue;
                    const double Y=78.+125.*I;
                    W.Box(Sea,{S*186.,Y,28.},{70.,98.,42.});
                    W.Box(Brass,{S*149.,Y,34.},{5.,98.,7.});
                    W.Box(Claret,{S*177.,Y,56.},{78.,98.,15.});
                    W.Box(Rose,{S*207.,Y,85.},{15.,98.,65.},FRotator(7.*S,0.,0.));
                    for(int J=0;J<5;++J){
                        const double D=Y-38.6+19.3*J;
                        W.Orb(Claret,{S*199.,D,91.},{13.,19.5,58.},FRotator(6.*S,0.,0.));
                        W.Orb(Rose,{S*143.,D,55.},{21.,21.,15.});
                        if(J%2==1)W.Coin(Cabin,Brass,{S*192.77,D,84.},2.5,1.,true);
                    }
                    for(double E:{-1.,1.}){
                        W.Box(Carbon,{S*144.,Y+49.*E,56.},{10.,6.,42.});
                        W.Box(Copper,{S*169.,Y+49.*E,77.},{59.,7.,5.});
                    }
                }
            }
            W.Box(Indigo,{-173.,765.,56.},{86.,28.,112.});
            W.Box(Zinc,{-173.,763.,111.},{88.,31.,6.});
            W.Box(Carbon,{-171.,766.,128.},{78.,11.,31.},FRotator(0.,0.,7.));
            W.Box(Blue,{-171.,760.,128.},{68.,2.,22.},FRotator(0.,0.,7.));
            for(int I=0;I<10;++I){
                W.Post(I%2?Brass:Ink,{-201.+6.*I,752.,115.5},4.,4.);
                W.Box(I%3?Aqua:Amber,{-198.+5.9*I,758.,125.+I%4},{3.,1.,3.+I%3});
            }
            W.Coin(Cabin,Copper,{-172.,749.,97.},17.,11.);
            W.Coin(Cabin,Ink,{-172.,742.,97.},12.,4.);
            W.Rod(Lead,{-194.,742.,98.},{-150.,742.,98.},3.);
            for(double S:{-1.,1.})
                W.Post(Walnut,{-172.+S*22.,742.,103.},6.,17.);
        }

        static void Taximeter(Workshop& W)
        {
            W.Box(Carbon,{-195.,220.,61.},{37.,81.,122.});
            W.Box(Pine,{-180.,220.,133.},{47.,83.,84.});
            W.Box(Brass,{-156.,220.,129.},{6.,80.,81.});
            W.Box(Sea,{-152.,220.,129.},{6.,77.,78.});
            W.Box(Indigo,{-148.,220.,155.},{3.,70.,14.});
            W.Label(Cabin,{-146.18,220.,155.},TEXT("CAB 119"),11.4f,0.);
            W.Coin(Cabin,Copper,{-148.,220.,126.},41.,6.,true);
            W.Coin(Cabin,Gold,{-144.87,220.,126.},37.8,1.9,true);
            W.Coin(Cabin,Cream,{-143.81,220.,126.},34.83,1.55,true);
            constexpr double Arc=2.13;
            for(int I=-12;I<=12;++I){
                const double A=Arc*I/12.;
                const FVector V(0.,std::sin(A),std::cos(A));
                const FVector C(-142.8,220.,126.);
                W.Rod(I>8?Red:Ink,C+V*(I%3==0?12.31:14.35),C+V*16.1,.62);
            }
            W.Parts[MeterArm]->SetRelativeLocation({-142.12,220.,126.});
            W.Add(MeterArm,Red,{0.,0.,5.2},{.94,.87,18.});
            W.Coin(Cabin,Ink,{-141.3,220.,126.},4.,2.,true);
            W.Coin(Cabin,Brass,{-140.1,220.,126.},1.93,1.,true);
            W.Box(Lead,{-145.,220.,101.},{8.,57.,7.});
            W.Box(Ink,{-140.9,220.,101.},{1.,52.,3.9});
            W.Box(Cream,{-140.,220.,94.},{.54,36.,15.},FRotator(17.,0.,0.));
            for(int J=0;J<4;++J)W.Box(Lead,{-140.8+J*.862,220.,98.-J*2.82},{.48,27.-3.*J,.56});
            for(double S:{-1.,1.}){
                W.Coin(Cabin,Ink,{-146.,220.+S*29.,124.},9.,9.,true);
                W.Coin(Cabin,S>0.?Amber:Aqua,{-141.,220.+S*29.,124.},6.,2.,true);
                for(double H:{97.,160.})
                    W.Coin(Cabin,Copper,{-146.,220.+S*35.,H},2.8,3.,true);
            }
            W.Lamp({-92.,198.,171.},{1.f,.576f,.226f},150.f,146.f);
        }

        // Both views show the very same mended mittens. A thin loop runs
        // through the cuffs and disappears behind the peg when hung.
        static void Mittens(Workshop& W,Group G,FVector C,double Face)
        {
            auto P=[&](double D,double Y,double Z){return C+FVector(Face*D,Y,Z);};
            W.Coin(G,Brass,P(-1.,0.,19.),3.8,9.,true);
            for(double S:{-1.,1.}){
                const double Y=11.2*S;
                W.Rod(Tan,P(1.,0.,18.5),P(1.1,Y,10.6),1.13,G);
                W.Add(G,Red,P(0.,Y,-2.5),{8.9,15.,23.2},FRotator(0.,0.,S*6.),Ball);
                W.Add(G,Rust,P(.4,Y+S*6.39,1.),{7.,6.9,13.3},FRotator(0.,0.,-S*29.),Ball);
                W.Add(G,Claret,P(0.,Y,8.5),{8.61,13.42,7.83});
                for(int J=0;J<7;++J){
                    W.Add(G,J%2?Rose:Rust,P(4.4,Y+1.85*(J-3),8.6),{1.5,1.66,7.51},
                          FRotator::ZeroRotator,Ball);
                    W.Rod(Cream,P(4.31,Y-5.4+1.45*J,-.84+(J%2)*1.2),
                                P(4.35,Y-3.93+1.45*J,-.84+((J+1)%2)*1.2),.58,G);
                }
                W.Add(G,Cream,P(4.79,Y,5.76),{1.,12.6,1.08});
            }
            for(int I=0;I<4;++I)
                W.Rod(Mist,P(4.1,-14.7+I*1.17,-6.7),P(4.1,-12.9+I*1.17,-4.6),.49,G);
        }

        static void Jump(Workshop& W)
        {
            W.Box(Lead,{194.,580.,54.},{56.,96.,70.});
            W.Box(Sea,{186.,580.,112.},{47.,92.,70.});
            W.Box(Copper,{165.,580.,68.},{10.,102.,13.});
            W.Box(Indigo,{162.,580.,103.},{17.,86.,58.});
            W.Box(Blue,{154.,580.,104.},{3.4,76.,47.});
            for(int J=0;J<8;++J)
                W.Box(Indigo,{152.4,548.5+9.*J,104.},{1.,.91,46.});
            for(double S:{-1.,1.}){
                W.Coin(Cabin,Brass,{151.,580.+S*45.,73.},14.,16.,true);
                W.Rod(Copper,{144.,580.+S*45.,72.},{144.,580.+S*45.,119.},4.);
                W.Rod(Lead,{144.,580.+S*45.,119.},{180.,580.+S*45.,136.},4.);
            }
            W.Box(Amber,{162.,580.,141.},{6.,68.,3.9});
            W.Label(Cabin,{159.1,580.,135.},TEXT("JUMP SEAT"),5.2f,180.);
            Mittens(W,SeatPair,{148.,580.,100.},-1.);
            W.Lamp({91.,559.,154.},{1.f,.682f,.385f},172.f,158.f);
        }

        static void Pontoons(Workshop& W)
        {
            // Two longitudinal floats, rubber compression bands and cross
            // members. Keep the entire 4.6 m docking plane unobstructed.
            W.Box(Carbon,{0.,550.,-23.},{1200.,1100.,38.});
            for(double S:{-1.,1.}){
                const double X=403.*S;
                W.Box(Lead,{X,550.,-143.},{355.,1090.,229.});
                W.Box(Pine,{X,550.,-157.},{375.,1095.,118.});
                for(int J=0;J<7;++J){
                    const double Y=87.+154.*J;
                    W.Box(Carbon,{X,Y,-136.},{382.,24.,202.});
                    W.Box(Oak,{X,5.+J*153.,-59.},{377.,8.,28.});
                    W.Box(Orange,{S*583.,Y,-95.},{24.,137.,18.});
                }
                W.Box(Brass,{X,3.,-51.},{351.,4.,13.});
                W.Box(Sea,{X,3.,-132.},{354.,4.,116.});
                W.Box(Orange,{X,1.6,-152.},{354.,3.1,22.});
                for(int I=0;I<4;++I){
                    const double U=S*(261.+91.*I);
                    W.Post(Carbon,{U,-15.,-99.},36.,154.);
                    W.Post(Stone,{U,-15.,-79.},37.,8.);
                    W.Rod(Lead,{U,5.,3.},{U,-15.,-55.},6.);
                }
                W.Rod(Zinc,{S*391.,167.,-66.},{-S*391.,896.,-153.},26.);
                W.Post(Carbon,{S*641.,83.,-42.},53.,541.);
                W.Post(Orange,{S*641.,83.,185.},57.,23.);
                W.Post(Brass,{S*641.,83.,222.},55.,19.);
                W.Rod(Lead,{S*592.,64.,-31.},{S*641.,83.,14.},22.);
                W.Rod(Lead,{S*592.,113.,-31.},{S*641.,83.,14.},22.);
            }
            for(int I=0;I<11;++I)
                W.Box(I%2?Pine:Sea,{0.,56.+99.*I,-67.},{546.,84.,51.});
            // The centre of the projection is a continuous threshold.
            for(int I=0;I<44;++I){
                const double Y=12.5+25.*I;
                const double Joint=-228.+152.*(I%4);
                for(double S:{-1.,1.}){
                    const double X=596.*S;
                    W.Box(I%4?Oak:Cedar,{(X+Joint)*.5,Y,-2.25},{std::abs(X-Joint)-.46,24.46,4.5});
                }
            }
            W.Box(Sea,{0.,500.,.11},{568.,826.,.22});
            for(double S:{-1.,1.}){
                W.Box(Brass,{S*278.,500.,.28},{3.,814.,.15});
                W.Box(Mist,{S*260.,500.,.28},{11.,813.,.15});
                for(int I=0;I<10;++I)
                    W.Rod(Jade,{S*266.,109.+I*78.,.453},{S*230.,148.+I*78.,.453},1.);
            }
            W.Box(Zinc,{0.,13.,.21},{201.,26.,.42});
            for(int I=-5;I<=5;++I)
                W.Box(I%2?Orange:Ink,{16.*I,14.,.56},{15.6,12.,.3});
        }

        static void SchoolHouse(Workshop& W)
        {
            W.Box(Carbon,{0.,550.,396.},{1210.,1105.,32.});
            W.Box(Sea,{0.,550.,415.},{1216.,1114.,23.});
            W.Box(Copper,{0.,8.,414.},{1217.,10.,9.});
            W.Box(Pine,{0.,10.,318.},{1200.,20.,124.});
            W.Box(Lead,{0.,6.,323.},{778.,9.,107.});
            W.Box(Indigo,{0.,4.,323.},{768.,6.,98.});
            W.Label(School,{0.,.27,324.},TEXT("EAST TIDE NIGHT SCHOOL"),46.f);
            W.Box(Oak,{0.,20.,263.},{208.,11.,14.});
            W.Label(School,{0.,21.,322.},TEXT("TO EAST QUAY"),28.f,90.);
            W.Box(Indigo,{0.,1091.,191.},{1200.,18.,382.});
            W.Box(Brass,{0.,1080.,211.},{621.,11.,212.});
            W.Box(Pine,{0.,1074.,211.},{602.,9.,194.});
            W.Label(School,{0.,1068.8,263.},TEXT("EAST TIDE     /     ROLL CALL"),27.f);
            // Tidal traces left on the blackboard, one line in blue chalk,
            // the other half rubbed out. Hand-ruled columns behind the desk.
            for(int I=-3;I<=3;++I)
                W.Box(Stone,{73.*I,1069.,182.},{1.2,.9,92.});
            for(int I=0;I<33;++I){
                const double X=-264.+16.*I;
                const double Z=189.+30.*std::sin(I*.38);
                const double H=189.+30.*std::sin((I+1)*.38);
                W.Rod(Mist,{X,1067.,Z},{X+16.,1067.,H},2.31);
                if(I%4)W.Rod(Cream,{X,1067.,386.-Z},{X+16.,1067.,386.-H},1.4);
            }
            for(double S:{-1.,1.}){
                W.Box(Sea,{S*350.,10.,51.},{500.,20.,102.});
                W.Box(Brass,{S*350.,11.,102.},{500.,21.,9.});
                W.Box(Cream,{S*591.,550.,48.},{18.,1086.,96.});
                W.Box(Sea,{S*591.,550.,337.},{18.,1086.,86.});
                W.Box(Brass,{S*588.,550.,93.},{23.,1086.,9.});
                W.Box(Carbon,{S*591.,550.,291.},{22.,1086.,15.});
                W.Pane(School,{S*591.,550.,190.},{.7,1065.,194.});
                W.Pane(School,{S*350.,10.,181.},{467.,.6,154.});
                W.Box(Copper,{S*120.,13.,173.},{40.,24.,183.});
                W.Box(Amber,{S*112.,1.5,182.},{6.,3.,138.});
                for(int J=0;J<5;++J){
                    const double X=S*(140.+111.*J);
                    W.Box(Sea,{X,13.,178.},{17.,24.,162.});
                    if(J==4)continue;
                    W.Rod(Mist,{X+31.*S,11.,233.},{X+68.*S,11.,246.},2.43);
                    for(int K=0;K<6;++K)
                        W.Add(Showers,Mist,{X+S*(13.+17.*K),8.,135.+std::fmod(17.31*K+24.66*J,97.)},
                              {1.2,.83,6.+2.71*(K%3)},FRotator(4.,0.,0.),Ball);
                }
                for(int I=0;I<7;++I){
                    const double Y=19.+176.*I;
                    W.Box(Walnut,{S*581.,Y,191.},{31.,28.,379.});
                    W.Box(Copper,{S*567.,Y,182.},{9.,11.,362.});
                    W.Box(Cream,{S*367.,Y,371.},{438.,21.,16.});
                    W.Rod(Brass,{S*581.,Y,272.},{S*474.,Y,367.},11.);
                    if(I==6)continue;
                    W.Box(Indigo,{S*589.,Y+88.,273.},{17.,168.,47.});
                    for(int J=0;J<4;++J)
                        W.Box(Oak,{S*579.,Y+88.,250.+10.*J},{12.,166.,4.},FRotator(25.*S,0.,0.));
                    W.Rod(Zinc,{S*591.,Y+32.,202.},{S*591.,Y+114.,233.},2.25);
                }
                W.Box(Oak,{S*139.,546.,363.},{26.,1076.,29.});
                W.Box(Amber,{S*139.,546.,346.},{7.,1036.,4.});
                W.Box(Lead,{S*477.,8.,316.},{138.,26.,68.});
                W.Box(Sea,{S*477.,-6.,316.},{132.,5.,64.});
                W.Label(School,{S*477.,-9.,315.},TEXT("119"),36.f);
                // Raised beacons on the two corner parapets.
                W.Post(Lead,{S*543.,70.,446.},61.,44.);
                W.Post(Indigo,{S*543.,70.,490.},43.,46.);
                W.Post(Copper,{S*543.,70.,519.},59.,13.);
                W.Add(HallSignal,Amber,{S*543.,70.,490.},{45.,45.,45.},FRotator::ZeroRotator,Cylinder);
            }
            for(int I=0;I<3;++I){
                const double Y=175.+291.*I;
                W.Post(Copper,{0.,Y,345.},5.5,71.);
                W.Post(Sea,{0.,Y,306.},83.,14.);
                W.Post(Brass,{0.,Y,297.},89.,5.);
                W.Orb(Cream,{0.,Y,295.},{64.,64.,33.});
                W.Add(HallHeat,Amber,{0.,Y,294.},{65.,65.,36.},FRotator::ZeroRotator,Ball);
                if(I!=1)W.Lamp({0.,Y,254.},{.634f,.817f,1.f},2390.f,498.f);
            }
            W.Lamp({0.,-36.,333.},{1.f,.744f,.474f},1103.f,437.f);
        }

        static void LostProperty(Workshop& W)
        {
            W.Box(Walnut,{-439.,330.,49.},{254.,194.,84.});
            W.Box(Brass,{-437.,330.,89.},{258.,197.,7.});
            W.Box(Indigo,{-443.,330.,134.},{203.,189.,85.});
            W.Box(Sea,{-338.,330.,135.},{13.,186.,84.});
            W.Box(Oak,{-436.,330.,182.},{226.,197.,14.});
            W.Box(Copper,{-435.,330.,191.},{230.,197.,4.});
            W.Box(Pine,{-327.,330.,170.},{7.,157.,25.});
            W.Label(School,{-323.24,330.,170.},TEXT("LOST PROPERTY"),13.6f,0.);
            for(double S:{-1.,1.}){
                W.Box(Brass,{-328.,330.+S*91.,126.},{9.,6.,68.});
                W.Box(Lead,{-436.,330.+S*94.,134.},{218.,6.,82.});
                W.Box(Pine,{-434.,330.+S*96.,135.},{192.,4.,65.});
                for(int J=0;J<4;++J)
                    W.Box(Copper,{-518.+49.*J,330.+S*97.,135.},{5.,4.,62.});
                W.Rod(Zinc,{-329.,330.+S*67.,147.},{-317.,330.+S*67.,151.},3.);
                W.Coin(School,Brass,{-316.,330.+S*67.,151.},6.,2.,true);
                for(double H:{34.,72.}){
                    const double D=330.+S*48.;
                    W.Box(Oak,{-312.,D,H},{9.,92.,33.});
                    W.Box(Copper,{-307.,D,H},{2.,31.,12.});
                    W.Box(Cream,{-305.8,D,H+1.91},{.58,26.,5.9});
                    W.Box(Walnut,{-305.58,D,H-4.},{.86,23.,3.4});
                }
            }
            // A child's satchel with its brass clasps and folded handle.
            W.Box(Rose,{-402.,283.,216.},{64.,48.,46.});
            W.Box(Rust,{-369.,283.,222.},{4.,47.,26.});
            W.Rod(Walnut,{-403.,274.,246.},{-403.,292.,246.},4.);
            for(double S:{-1.,1.}){
                W.Box(Walnut,{-402.,283.+S*13.,238.},{63.,6.,4.});
                W.Box(Walnut,{-366.,283.+S*13.,220.},{4.,6.,37.});
                W.Box(Brass,{-363.,283.+S*13.,215.},{4.,9.,8.});
                W.Post(Walnut,{-403.,283.+S*9.,242.},4.,11.);
            }
            W.Orb(Blue,{-414.,373.,206.},{61.,55.,46.});
            W.Post(Indigo,{-414.,373.,199.},66.,12.);
            W.Orb(Cream,{-414.,373.,232.},{15.,15.,15.});
            // Two mismatched pieces hang beyond the empty central hook.
            for(int I=0;I<3;++I){
                W.Box(I%2?Jade:Blue,{-320.+2.*I,261.+7.*I,126.-4.*I},
                      {6.,11.,46.+7.*I},FRotator(0.,0.,8.-7.*I));
                W.Box(Mist,{-316.+2.*I,258.+7.*I,111.-6.*I},{4.,12.,2.8});
            }
            W.Orb(Orange,{-321.,394.,136.},{18.,26.,26.});
            W.Box(Brass,{-321.,394.,126.},{18.,31.,5.});
            W.Rod(Copper,{-332.,330.,149.},{-318.,330.,154.},2.07);
            W.Coin(School,Brass,{-317.,330.,154.},4.8,1.55,true);
            W.Coin(School,Brass,{-328.,330.,108.},8.,2.,true);
            W.Box(Cream,{-326.,330.,108.},{2.,42.,11.});
            W.Label(School,{-324.71,330.,108.},TEXT("119"),6.74f,0.,FColor(24,35,41));
            Mittens(W,RackPair,{-325.,330.,132.},1.);
            W.Lamp({-275.,357.,183.},{1.f,.597f,.318f},209.f,175.f);
        }

        static void Recorder(Workshop& W)
        {
            // Felt acoustic lining and matching side returns around the
            // voice booth. A small three-key tape reader is set into it.
            W.Box(Indigo,{466.,330.,117.},{192.,191.,232.});
            W.Box(Blue,{360.,330.,121.},{29.,188.,219.});
            W.Box(Walnut,{438.,330.,241.},{256.,198.,18.});
            W.Box(Brass,{438.,330.,232.},{258.,199.,5.});
            W.Box(Amber,{332.,330.,227.},{39.,173.,7.});
            for(double S:{-1.,1.}){
                const double D=330.+92.*S;
                W.Box(Pine,{433.,D,119.},{254.,11.,227.});
                W.Box(Copper,{310.,D,120.},{8.,12.,228.});
                W.Box(Sea,{396.,D+S*6.,154.},{161.,2.,107.});
                W.Box(Cream,{396.,D+S*5.99,166.},{118.,3.4,15.});
                W.Box(Orange,{396.,D+S*6.2,141.},{118.,3.4,6.});
            }
            for(int J=0;J<21;++J)
                W.Box(J%2?Indigo:Sea,{345.,248.+8.2*J,122.},{12.,6.1,207.},FRotator(0.,25.,0.));
            W.Box(Carbon,{330.,330.,77.},{46.,177.,8.});
            W.Box(Brass,{307.,330.,77.},{4.,173.,7.});
            W.Box(Sea,{335.,330.,130.},{23.,133.,95.});
            W.Box(Copper,{324.,330.,129.},{5.,121.,86.});
            W.Box(Indigo,{321.,330.,129.},{5.,117.,82.});
            W.Label(School,{317.81,330.,162.},TEXT("VOICE MESSAGES"),7.36f,180.);
            for(int I=0;I<13;++I)
                W.Box(Lead,{318.,297.,120.+2.84*I},{3.,22.-std::abs(I-6),1.3});
            // Analogue gain meter, reel flange, capstan and ceramic mouthpiece.
            W.Box(Copper,{317.,330.,139.},{5.,33.,27.});
            W.Box(Cream,{314.,330.,139.},{2.,31.,24.});
            for(int J=-5;J<=5;++J){
                const double A=.167*J;
                W.Rod(J>2?Vermilion:Ink,{312.71,330.+14.*std::sin(A),129.+14.*std::cos(A)},
                      {312.71,330.+17.1*std::sin(A),129.+17.1*std::cos(A)},.64);
            }
            W.Parts[MeterVU]->SetRelativeLocation({311.97,330.,129.});
            W.Add(MeterVU,Red,{0.,0.,7.33},{.6,.66,15.4});
            W.Coin(School,Ink,{311.5,330.,129.},4.,2.,true);
            W.Coin(School,Brass,{317.,364.,140.},26.,6.,true);
            W.Coin(School,Ink,{314.,364.,140.},22.,3.,true);
            W.Coin(School,Zinc,{311.6,364.,140.},11.,4.,true);
            W.Coin(School,Copper,{309.,364.,140.},6.,3.,true);
            W.Rod(Carbon,{312.,364.,148.},{312.,379.,128.},1.78);
            W.Coin(School,Gold,{311.,379.,128.},6.,4.,true);
            W.Rod(Lead,{322.,265.,81.},{318.,267.,128.},3.6);
            W.Add(School,Stone,{316.,267.,137.},{15.,16.,26.},FRotator::ZeroRotator,Ball);
            for(int J=0;J<4;++J)W.Post(Lead,{316.,267.,132.+J*3.},15.67,1.);
            const TCHAR* Titles[]={TEXT("BEFORE"),TEXT("NOW"),TEXT("AFTER")};
            const TCHAR* Digits[]={TEXT("1"),TEXT("2"),TEXT("3")};
            for(int I=0;I<3;++I){
                const double D=330.+35.*(I-1);
                const Group Button=Group(Button0+I);
                W.Box(Lead,{318.,D,106.},{4.,32.,31.});
                W.Box(Ink,{315.93,D,110.},{2.,31.4,19.});
                W.Add(Button,I==0?Rust:I==1?Jade:Blue,{312.,D,110.},{9.,29.5,17.});
                W.Label(Button,{307.,D,110.},Digits[I],10.5f,180.);
                W.Label(School,{315.65,D,95.9},Titles[I],5.45f,180.);
                W.Add(Button,Cream,{308.05,D,118.},{1.,25.,1.04});
            }
            W.Lamp({267.,315.,184.},{.5f,.739f,1.f},233.f,176.f);
        }

        static void Attendance(Workshop& W)
        {
            // A narrow writing desk leaves the teacher a clear standing
            // position at (127,1004). No chair impedes the back aisle.
            W.Box(Walnut,{0.,907.,84.},{488.,88.,9.});
            W.Box(Brass,{0.,863.6,84.},{488.,2.2,5.5});
            W.Box(Oak,{0.,891.,44.},{391.,13.,77.});
            for(double S:{-1.,1.}){
                const double X=182.*S;
                W.Box(Oak,{X,908.,41.},{87.,81.,81.});
                W.Box(Carbon,{X,866.,42.},{77.,3.,73.});
                for(int J=0;J<3;++J){
                    W.Box(Cedar,{X,864.2,19.+J*23.},{73.,3.,21.});
                    W.Box(Brass,{X,862.8,21.+J*23.},{22.,1.55,4.});
                }
                for(int K=0;K<4;++K)
                    W.Box(K%2?Claret:Blue,{X+S*5.,892.+K,93.+6.*K},
                          {57.-K,42.,5.8},FRotator(0.,S*(K*3.-4.),0.));
                W.Box(Cream,{X+S*5.,895.,114.},{48.,36.,.7});
                for(int I=0;I<15;++I)
                    W.Box(Walnut,{S*(13.+8.*I),884.,41.},{4.,4.,64.});
            }
            W.Box(Sea,{0.,884.,45.},{181.,6.,43.});
            W.Label(School,{0.,880.37,45.},TEXT("ATTENDANCE"),17.f);

            // The clothbound register is open on a sloped book rest.
            // Local U is page height, V its normal, both in centimetres.
            const FRotator Tilt(0.,0.,-30.);
            auto Page=[](double X,double U,double V){
                return FVector(X,889.+.8660254*U-.5*V,105.+.5*U+.8660254*V);
            };
            W.Box(Walnut,{0.,902.,95.},{104.,14.,13.});
            W.Box(Walnut,Page(0.,0.,-3.),{112.,50.,3.8},Tilt);
            W.Box(Claret,Page(0.,0.,-.2),{108.,48.,3.1},Tilt);
            const FColor Pen(35,44,51);
            for(double S:{-1.,1.}){
                const double X=S*26.;
                W.Box(Tan,Page(X,0.,2.4),{50.,45.,3.8},Tilt);
                W.Box(Cream,Page(X,0.,4.5),{49.,44.,.67},Tilt);
                W.Box(Brass,Page(X,13.,4.94),{44.,.67,.19},Tilt);
                W.Label(School,Page(X,17.,5.02),S>0.?TEXT("EAST TIDE"):TEXT("NIGHT SCHOOL"),
                        4.37f,-90.,Pen,60.);
                W.Box(Rust,Page(X+S*12.,-3.,4.89),{.38,29.,.1},Tilt);
                for(int I=0;I<6;++I){
                    const double U=9.-5.*I;
                    W.Box(Stone,Page(X,U,4.94),{44.,.38,.12},Tilt);
                    if(I==3)continue;
                    W.Rod(Indigo,Page(X-S*6.,U+2.,5.12),Page(X-S*(12.+I%3*3.),U+2.49,5.12),.53);
                    W.Rod(Copper,Page(X-S*5.,U+2.33,5.12),Page(X+S*7.,U+1.93,5.12),.48);
                    W.Rod(Blue,Page(X+S*15.,U+3.,5.14),Page(X+S*18.,U+1.6,5.14),.68);
                }
            }
            W.Label(School,Page(10.,-3.59,5.1),TEXT("119"),3.82f,-90.,Pen,60.);
            W.Box(Red,Page(0.,-1.54,4.16),{1.78,48.,1.1},Tilt);
            W.Rod(Indigo,Page(-14.,-17.,5.87),Page(-41.,-9.,5.87),1.61);
            W.Rod(Gold,Page(-41.,-9.,5.88),Page(-44.,-8.,5.88),1.42);
            W.Rod(Brass,Page(-19.,-15.51,6.77),Page(-27.,-13.2,6.77),.53);
            // Desktop transmitter and counterweighted bronze reading light.
            W.Box(Indigo,{-92.,897.,105.},{55.,49.,32.});
            W.Box(Copper,{-92.,872.,105.},{52.,4.,25.});
            W.Box(Carbon,{-91.,869.,105.},{49.,3.,22.});
            for(int I=0;I<8;++I)
                W.Box(Lead,{-104.+4.15*I,867.,110.},{2.,1.4,8.});
            W.Label(School,{-91.,867.21,99.},TEXT("SEND"),6.1f);
            W.Post(Brass,{-92.,889.,125.},23.,8.);
            W.Post(Claret,{-92.,889.,136.},17.,15.);
            W.Post(Lead,{-92.,889.,145.},19.,4.);
            W.Add(Dispatch,Vermilion,{-92.,889.,136.},{18.,18.,15.5},FRotator::ZeroRotator,Cylinder);
            W.Rod(Zinc,{-111.,910.,121.},{-138.,910.,189.},1.6);
            W.Post(Lead,{99.,909.,91.},36.,6.);
            W.Rod(Copper,{99.,909.,92.},{105.,917.,156.},4.);
            W.Rod(Copper,{121.,921.,158.},{65.,900.,159.},5.);
            W.Orb(Brass,{120.,921.,158.},{12.,12.,12.});
            W.Post(Pine,{64.,900.,154.},33.,12.);
            W.Post(Amber,{64.,900.,147.},34.,4.);
            W.Lamp({47.,887.,139.},{1.f,.654f,.372f},191.f,157.f);
        }

        // Adult portraits use a common centimetre frame, local +Y forward.
        // Hair, glasses, lips and cap turn around the neck with the head.
        static void Portrait(Workshop& W,bool Teacher)
        {
            const Tone Skin=Teacher?Porcelain:Umber;
            const Tone Shade=Teacher?Ochre:Mahogany;
            const Tone Hair=Teacher?Silver:Ebony;
            const Group Lids=Teacher?AveryLid:MossLid;
            const double Width=Teacher?15.4:16.1;
            W.Orb(Skin,{0.,1.42,13.28},{Width,19.17,21.47},FRotator(0.,0.,-6.));
            W.Orb(Skin,{0.,5.12,7.22},{Width-2.3,10.94,11.74},FRotator(0.,0.,-14.));
            W.Orb(Skin,{0.,8.3,3.57},{6.08,4.5,4.02});
            W.Orb(Skin,{0.,8.66,6.23},{8.4,4.55,5.81});
            // Nasal bridge, the rounded tip and columella.
            W.Limb(Skin,{0.,10.4,13.36},{0.,12.08,9.25},2.37,2.13,1.13);
            W.Orb(Skin,{0.,12.15,9.02},{Teacher?2.83:3.34,2.96,2.58});
            W.Orb(Shade,{0.,11.79,8.31},{1.05,1.79,1.28});
            for(double S:{-1.,1.}){
                W.Orb(Skin,{3.51*S,8.16,9.61},{6.35,4.98,6.66},FRotator(S*17.,0.,0.));
                W.Orb(Skin,{1.58*S,11.32,8.72},{Teacher?1.57:2.18,2.27,1.74});
                W.Orb(Shade,{1.26*S,12.38,8.38},{1.25,.46,.57},FRotator(16.*S,0.,0.));
                W.Orb(Skin,{7.39*S,1.7,10.42},{2.25,3.86,5.82},FRotator(0.,0.,-14.));
                W.Orb(Shade,{8.42*S,1.95,10.78},{.51,2.23,3.74});
                W.Orb(Cream,{7.83*S,2.96,8.18},{1.27,1.24,1.38});
                // Sculpted orbital planes and a recessed iris under the brow.
                const double E=3.22*S;
                W.Orb(Shade,{E,9.96,12.54},{4.61,1.51,2.38},FRotator(4.*S,0.,0.));
                W.Orb(Cream,{E,10.6,12.55},{3.19,.83,1.29},FRotator(5.*S,0.,0.));
                W.Orb(Teacher?Lead:Ebony,{E,10.96,12.59},{1.13,.43,1.11});
                W.Orb(Ebony,{E,11.14,12.61},{.72,.24,.89});
                W.Orb(Cream,{E-.21,11.27,12.84},{.21,.11,.19});
                W.Orb(Skin,{E,10.48,11.54},{4.14,1.24,1.14},FRotator(-6.*S,0.,0.));
                W.Orb(Skin,{E,10.55,13.48},{4.25,1.35,1.35},FRotator(4.*S,0.,0.));
                W.Orb(Shade,{E,11.03,13.03},{3.25,.44,.29},FRotator(4.*S,0.,0.));
                W.Limb(Teacher?Lead:Ebony,{1.24*S,10.69,14.05},{4.18*S,10.31,14.68+S*.16},.76,.74,.66);
                W.Limb(Teacher?Lead:Ebony,{4.18*S,10.31,14.58},{5.93*S,9.08,13.9},.61,.47,.56);
                W.Add(Lids,Skin,{E,11.21,12.53},{3.95,.98,1.88},FRotator(4.*S,0.,0.),Ball);
                W.Add(Lids,Shade,{E,11.68,12.37},{3.1,.27,.29},FRotator(4.*S,0.,0.),Ball);
                // Lip corners, cupid's bow and the small hollows of the cheeks.
                const double Corner=Teacher?5.86+S*.09:5.89-S*.135;
                W.Limb(Teacher?Coral:Mahogany,{.41*S,11.,6.19},{2.91*S,10.04,Corner},.94,.69,.68);
                W.Limb(Shade,{2.51*S,10.38,8.16},{3.48*S,9.57,6.13},.25,.21,.37);
                if(Teacher){
                    W.Orb(Ochre,{5.18*S,9.49,11.7},{1.95,.35,.23},FRotator(-27.*S,0.,0.));
                    W.Orb(Ochre,{5.24*S,9.43,12.33},{2.07,.33,.19},FRotator(-9.*S,0.,0.));
                }
            }
            W.Orb(Teacher?Coral:Mahogany,{0.,10.79,5.37},{4.67,1.13,.88});
            W.Orb(Ebony,{0.,11.24,5.83},{4.96,.51,.29});
            W.Orb(Teacher?Ochre:Umber,{0.,11.36,5.43},{1.78,.17,.24});
            W.Orb(Hair,{0.,-2.44,14.63},{Width+1.46,15.,20.27});
            if(Teacher){
                // Silver knot, low-set reading glasses and a clipped side part.
                W.Orb(Silver,{0.,-9.28,13.06},{12.37,8.53,11.53});
                W.Orb(Zinc,{0.,-6.6,13.79},{13.13,2.62,10.91});
                W.Orb(Silver,{-.28,2.66,21.36},{16.62,15.29,8.97},FRotator(9.,0.,-3.));
                W.Rod(Brass,{-1.49,12.87,11.51},{1.49,12.87,11.51},.29);
                for(double S:{-1.,1.}){
                    W.Limb(Silver,{S*2.38,7.5,20.55},{S*7.45,-2.2,15.27},5.5,5.3,4.41);
                    W.Limb(Silver,{S*7.15,3.84,17.81},{S*7.33,3.46,12.67},2.36,2.63,1.63);
                    for(int J=0;J<4;++J)
                        W.Limb(J%2?Zinc:Silver,{S*(2.23+J*.97),8.36,22.13-J*.72},
                               {S*(6.82+J*.38),-.62,16.13-J*.51},.84,.68,1.2);
                    for(int J=0;J<14;++J){
                        const double A=6.28318530718*J/14.,B=6.28318530718*(J+1)/14.;
                        W.Rod(Brass,{S*3.9+2.69*std::cos(A),12.97,11.22+1.88*std::sin(A)},
                              {S*3.9+2.69*std::cos(B),12.97,11.22+1.88*std::sin(B)},.22);
                    }
                    W.Rod(Brass,{S*6.48,12.97,11.76},{S*7.94,2.32,12.35},.28);
                }
            }else{
                // Short dark coils and individual grey curls at the temples.
                for(int J=0;J<17;++J){
                    const double A=.34+3.59*J/16.;
                    W.Orb(J==2||J==16?Lead:Ebony,
                          {7.2*std::cos(A-.56),-6.9*std::sin(A-.56),13.22+.86*std::sin(3.4*J)},
                          {3.69,3.66,5.86});
                }
                W.Orb(Slicker,{0.,1.54,22.56},{21.34,24.39,8.97},FRotator(-5.,0.,1.));
                W.Orb(Ebony,{0.,2.,19.07},{19.85,22.38,6.33});
                W.Orb(Slicker,{0.,2.,19.66},{20.39,22.81,5.39});
                W.Orb(Ebony,{0.,11.78,17.34},{21.35,13.79,1.74},FRotator(0.,0.,11.));
                W.Orb(Wax,{0.,11.7,17.75},{20.76,13.15,1.53},FRotator(0.,0.,11.));
                W.Orb(Gold,{0.,13.17,20.48},{4.21,1.09,4.69});
                W.Orb(Slicker,{0.,13.63,20.58},{2.73,.58,3.24});
                W.Orb(Gold,{0.,13.92,20.12},{2.12,.37,.59});
            }
        }

        static void Garments(Workshop& W,bool Teacher)
        {
            // Weight on one heel, the other foot advanced. Both soles rest
            // on their own deck and the hips sit slightly behind the toes.
            const Tone Cloth=Teacher?Plum:Slicker;
            const Tone Edge=Teacher?Heather:Wax;
            const double Shoulder=Teacher?133.:140.;
            const double Hip=Teacher?85.:90.;
            const double Chest=Shoulder-11.;
            const double Elbow=Teacher?108.:111.;
            W.Orb(Wool,{0.,-.86,Hip},{37.,26.,26.});
            for(double S:{-1.,1.}){
                const double X=Teacher?8.84*S:11.33*S;
                const double Y=Teacher?-2.12*S:4.65*S;
                const FVector Knee(X,2.91+Y*.77,Teacher?47.:49.);
                W.Limb(Wool,{S*8.,-1.67,Hip},Knee,16.,18.,12.);
                W.Limb(Wool,Knee,{X,Y,12.2},12.14,15.27,10.);
                W.Orb(Wool,Knee,{13.45,14.39,13.68});
                W.Orb(Carbon,{X,Y,14.},{14.14,16.51,Teacher?18.:25.});
                W.Orb(Ebony,{X,Y+5.31,7.67},{13.98,25.69,12.8},FRotator(0.,-4.*S,4.));
                W.Orb(Ebony,{X,Y+5.21,2.6},{14.32,27.53,5.2},FRotator(0.,-4.*S,0.));
                W.Orb(Teacher?Plum:Wax,{X,Y,Teacher?21.:23.},{14.64,16.63,5.11});
                W.Limb(Cloth,{S*17.23,2.33,Shoulder},{S*23.,4.,Elbow},14.71,15.64,13.8);
                W.Orb(Cloth,{S*18.,2.35,Shoulder-2.29},{15.57,16.47,18.8});
                W.Orb(Cloth,{S*23.,4.,Elbow},{12.14,13.88,14.68});
                W.Orb(Edge,{S*22.63,3.88,Elbow+7.},{13.01,14.83,6.83},FRotator(11.*S,0.,6.));
                if(!Teacher){
                    W.Orb(Stone,{21.2*S,3.41,128.72},{15.77,16.37,5.5},FRotator(S*10.,0.,0.));
                    W.Orb(Wax,{X,9.31+Y*.75,48.88},{11.62,5.94,15.84});
                }
            }
            W.Orb(Cloth,{0.,-.7,Hip+3.15},{Teacher?42.:45.,30.6,38.47});
            W.Orb(Cloth,{0.,.81,Hip+23.},{37.91,27.48,48.22},FRotator(0.,0.,5.));
            W.Orb(Cloth,{0.,2.27,Chest},{41.2,28.87,35.9},FRotator(0.,0.,4.));
            W.Orb(Cloth,{0.,2.59,Shoulder-.91},{48.,24.28,17.67});
            W.Orb(Teacher?Porcelain:Umber,{0.,3.49,Shoulder+8.18},{12.34,13.11,19.61});
            if(Teacher){
                // Rib-knit cardigan with gathered hem and a cream blouse.
                W.Orb(Heather,{0.,-1.,78.63},{41.18,29.48,10.87});
                W.Orb(Cream,{0.,9.85,125.67},{18.,16.4,31.53});
                W.Orb(Cream,{0.,3.41,138.43},{21.73,20.17,8.22});
                for(double S:{-1.,1.}){
                    W.Limb(Heather,{S*12.41,11.24,136.93},{S*3.,15.71,110.82},4.02,6.54,4.19);
                    W.Limb(Cream,{S*8.32,10.55,138.76},{S*5.89,16.39,131.24},4.5,5.34,2.07);
                    W.Limb(Gold,{S*6.19,15.95,135.34},{0.,18.02,121.72},.41,.51,.5);
                    W.Limb(Heather,{S*2.,-11.,123.},{S*4.,-13.56,86.91},.69,.77,1.33);
                }
                W.Orb(Gold,{0.,18.41,120.35},{3.41,1.5,4.58});
                W.Orb(Plum,{0.,19.15,120.43},{2.53,.68,3.27});
                for(int I=0;I<4;++I)
                    W.Orb(Cream,{1.,14.67,84.71+7.22*I},{1.89,1.84,1.92});
            }else{
                // Oilskin storm flap, double collar, worn tape and hip keys.
                W.Orb(Slicker,{0.,-1.25,82.},{46.3,32.83,26.41});
                W.Orb(Wax,{0.,-1.25,76.82},{44.9,31.1,9.88});
                W.Orb(Wax,{0.,-5.32,138.69},{44.,22.,23.55});
                W.Orb(Slicker,{0.,-8.,138.92},{41.,21.,20.51});
                W.Orb(Stone,{0.,-14.61,130.03},{35.9,5.39,5.94},FRotator(3.,0.,0.));
                W.Orb(Slicker,{0.,3.,146.},{30.,25.68,13.73},FRotator(0.,0.,13.));
                W.Orb(Wax,{0.,2.21,148.27},{31.63,26.13,6.17},FRotator(0.,0.,13.));
                W.Limb(Wax,{.94,16.4,142.},{1.5,14.43,81.},3.85,3.94,2.22);
                for(int I=0;I<7;++I)
                    W.Orb(Gold,{1.54,18.24-I*.31,138.-8.91*I},{1.52,1.28,1.49});
                for(double S:{-1.,1.}){
                    W.Limb(Wax,{S*7.65,13.47,99.},{S*17.47,8.19,91.},4.67,3.64,3.2);
                    W.Limb(Wax,{S*14.8,-10.94,115.},{S*17.,-11.73,82.},1.73,2.65,3.5);
                }
                W.Orb(Stone,{14.22,13.81,129.48},{9.38,3.57,4.88},FRotator(4.,-28.,0.));
                W.Orb(Gold,{21.,2.77,92.38},{3.89,4.77,4.39});
                W.Limb(Gold,{21.16,2.77,91.},{22.54,1.97,85.61},1.49,.96,1.55);
                W.Limb(Gold,{21.16,2.6,91.},{23.32,4.25,87.26},1.31,.89,1.22);
            }
        }

        static void Grip(Workshop& W)
        {
            // Elbow pivot is four centimetres forward of the operator.
            // The two wooden handles are 44 cm apart on the existing yoke.
            for(double S:{-1.,1.}){
                const double X=1.+22.*S;
                W.Limb(Slicker,{S*23.,0.,0.},{X,19.,-6.27},12.31,12.61,10.6);
                W.Orb(Wax,{X,17.74,-5.92},{12.23,9.65,11.67},FRotator(0.,0.,16.));
                W.Orb(Stone,{X,19.23,-6.24},{11.86,4.41,11.78},FRotator(0.,0.,16.));
                W.Orb(Umber,{X+S*2.28,23.98,-7.21},{7.59,11.09,9.7});
                for(int J=0;J<4;++J){
                    const double Z=-4.14-2.02*J;
                    W.Limb(Umber,{X+S*4.84,26.2,Z},{X+S*2.76,29.52,Z-.26},2.24,2.,1.29);
                    W.Limb(Umber,{X+S*2.84,29.47,Z-.29},{X-S*2.14,29.08,Z-.73},2.1,1.93,1.41);
                }
                W.Limb(Umber,{X+S*.56,21.71,-6.21},{X-S*3.68,24.89,-4.17},3.,3.64,1.51);
            }
        }

        static void Manuscript(Workshop& W)
        {
            // The spine is cloth. Covers face the room, pages face Ruth.
            // Fingers, sleeves, page edges and pencil turn on one elbow line.
            const FRotator Tilt(0.,0.,22.);
            for(double S:{-1.,1.}){
                W.Box(Pine,{S*9.,25.,11.},{17.91,1.28,24.31},Tilt);
                W.Box(Cream,{S*9.,23.67,11.55},{17.1,1.88,23.41},Tilt);
                W.Box(Copper,{S*9.,25.83,10.68},{14.12,.49,20.28},Tilt);
                W.Box(Pine,{S*9.,26.13,10.55},{13.47,.34,19.48},Tilt);
                for(int J=0;J<3;++J)
                    W.Box(Cream,{S*9.,27.44+J*.4,13.25+J},{9.-1.5*J,.35,.41},Tilt);
                W.Limb(Plum,{S*23.,0.,0.},{S*19.,17.,1.41},12.11,11.5,10.73);
                W.Orb(Heather,{S*19.61,15.47,1.27},{11.68,9.89,11.48});
                W.Limb(Porcelain,{S*19.82,17.36,1.27},{S*17.,22.86,4.18},8.16,6.74,4.52);
                W.Limb(Porcelain,{S*18.34,18.65,2.29},{S*15.22,20.05,8.97},2.74,3.27,1.93);
                for(int J=0;J<4;++J){
                    const double Z=6.49-1.64*J;
                    const double Y=23.17+Z*.4;
                    W.Limb(Porcelain,{S*18.,Y-.71,Z},{S*(11.64+J*.87),Y+.63,Z+.61},
                           1.91,1.68,1.55);
                }
            }
            W.Orb(Pine,{0.,24.37,11.26},{3.54,4.5,25.5},Tilt);
            W.Limb(Orange,{4.42,27.41,22.11},{5.,29.33,26.75},1.18,1.13,.43);
        }

        static void Adults(Workshop& W)
        {
            // Irene Moss faces the wheel, Ruth Avery faces the incoming ferry.
            W.Parts[Moss]->SetRelativeLocation({-173.,712.,0.});
            W.Parts[Avery]->SetRelativeLocationAndRotation({127.,1004.,0.},FRotator(0.,180.,0.));
            W.Parts[MossHead]->SetRelativeLocation({-173.,715.5,149.});
            W.Parts[MossLid]->SetRelativeLocation({-173.,715.5,149.});
            W.Parts[MossGrip]->SetRelativeLocation({-173.,716.,111.});
            W.Parts[AveryHead]->SetRelativeLocation({127.,1000.5,139.5});
            W.Parts[AveryLid]->SetRelativeLocation({127.,1000.5,139.5});
            W.Parts[AveryBook]->SetRelativeLocation({127.,1000.,108.});
            W.Base=Moss;
            Garments(W,false);
            W.Base=MossHead;
            Portrait(W,false);
            W.Base=MossGrip;
            Grip(W);
            W.Base=Avery;
            Garments(W,true);
            W.Base=AveryHead;
            Portrait(W,true);
            W.Base=AveryBook;
            Manuscript(W);
            W.Base=Cabin;
            W.Lamp({-138.,753.,182.},{.76f,.848f,1.f},57.f,98.f);
            W.Base=School;
            W.Lamp({83.,946.,182.},{1.f,.793f,.547f},81.f,132.f);
        }

        void Watch(double Seconds,double Dt,bool Cut,int Site,int End,bool Gloves,double Power,
                   double Upstream,double Across,double Steps,unsigned& Mask)
        {
            const bool Passenger=Site==0||Site==1||
                (std::abs(Across)<233.&&Upstream>0.&&Upstream<800.);
            const bool Visitor=Site>=2||(std::abs(Across)<580.&&Steps>=0.&&Steps<1090.);
            const double A=std::sin(Seconds*1.21),B=std::sin(Seconds*1.94+.31);
            const double Meet=Passenger&&Power<.09?(Gloves||End==2?-52.:-30.):-4.;
            const double Read=Visitor&&End!=3?(End==1||Site==4?-31.:-17.):0.;
            const double Dip=Visitor&&End!=3?(End==1?3.9:8.6):24.;
            const double Lift=Visitor&&End!=3?(End==4?10.:6.):-3.;
            const double Blend=Cut?1.:1.-std::exp(-Dt*3.91);
            HelmTurn+=(Meet-HelmTurn)*Blend;
            StudyTurn+=(Read-StudyTurn)*Blend;
            StudyDip+=(Dip-StudyDip)*Blend;
            GripAngle+=((End==2?-2.:.92)-GripAngle)*Blend;
            BookAngle+=(Lift-BookAngle)*Blend;
            const FRotator Helm(1.4*A,HelmTurn+2.*B,6.+.94*B+Power*3.21);
            const FRotator Tutor(-1.38*B,180.+StudyTurn+2.28*A,StudyDip+1.45*A);
            Nodes[MossHead]->SetRelativeRotation(Helm);
            Nodes[AveryHead]->SetRelativeRotation(Tutor);
            Nodes[MossGrip]->SetRelativeRotation(FRotator(0.,0.,GripAngle+.52*B));
            Nodes[AveryBook]->SetRelativeRotation(FRotator(0.,180.,BookAngle+.69*A));
            Mask|=Bit(Moss)|Bit(MossHead)|Bit(MossGrip)|Bit(Avery)|Bit(AveryHead)|Bit(AveryBook);
            // Closed eyelids have their own instanced batches. Their base
            // always matches the gaze, including the exact turn on arrival.
            if(std::fmod(Seconds+1.91,5.37)<.139){
                Nodes[MossLid]->SetRelativeRotation(Helm);
                Mask|=Bit(MossLid);
            }
            if(std::fmod(Seconds+3.71,6.24)<.158){
                Nodes[AveryLid]->SetRelativeRotation(Tutor);
                Mask|=Bit(AveryLid);
            }
        }

    public:
        bool Build(APawn* Owner)
        {
            if(Nodes[Cabin])return true;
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
            Craft=NewFrame(Owner->GetRootComponent(),SternAt(0.));
            auto* Hall=NewFrame(Owner->GetRootComponent(),Landing());
            for(int I=0;I<GroupCount;++I)
                Nodes[I]=NewFrame(I<School?Craft:Hall,FVector::ZeroVector);
            Workshop W{Owner,Nodes,{Cube,Column,Globe}};
            W.ChooseGlass();
            Hull(W);CabinWalls(W);Seating(W);Taximeter(W);Jump(W);
            CabLight=W.Lamp({0.,414.,226.},{1.f,.462f,.194f},0.f,471.f);
            CabStar=W.Lamp({0.,78.,381.},{.045f,1.f,.832f},0.f,227.f);
            W.Base=School;
            Pontoons(W);SchoolHouse(W);LostProperty(W);Recorder(W);Attendance(W);
            StudyLight=W.Lamp({0.,498.,245.},{1.f,.517f,.186f},0.f,624.f);
            RadioLight=W.Lamp({-92.,872.,136.},{1.f,.027f,.016f},0.f,118.f);
            HallStar=W.Lamp({543.,38.,495.},{1.f,.618f,.156f},0.f,248.f);
            Cue=W.Lamp({291.,330.,113.},{1.f,.71f,.341f},17.f,48.f);
            Adults(W);
            for(auto* Node:Nodes)Node->SetVisibility(false,true);
            return true;
        }

        void Update(double Seconds,double X,double Y,double Progress,double Stern,double Bow,
                    double Speed,int Site,int Index,int Decision,bool Gloves,bool Raining)
        {
            if(!Nodes[Cabin])return;
            if(!std::isfinite(Seconds)||!std::isfinite(X)||!std::isfinite(Y)||(X<=1200.&&Site<0)){
                Show(0);Last=-1.;return;
            }
            const double Travel=Unit(Progress);
            const double Power=Unit(Speed);
            const int End=Decision>=1&&Decision<=4?Decision:0;
            const int Key=FMath::Clamp(Index,0,2);
            const bool Cut=Last<0.||Seconds<Last;
            const double Dt=Cut?0.:Seconds-Last;
            if(Cut||Travel!=PriorTravel)Craft->SetRelativeLocation(SternAt(Travel));
            // Gate travel is owned by the same two fractions as walkability.
            // Neither leaf projects beyond the eight-metre hull at full lock.
            const double Aft=50.+102.*Unit(Stern);
            const double Fore=50.+102.*Unit(Bow);
            Nodes[AftL]->SetRelativeLocation({-Aft,18.,0.});
            Nodes[AftR]->SetRelativeLocation({Aft,18.,0.});
            Nodes[ForeL]->SetRelativeLocation({-Fore,782.,0.});
            Nodes[ForeR]->SetRelativeLocation({Fore,782.,0.});

            unsigned Mask=Bit(Cabin)|Bit(AftL)|Bit(AftR)|Bit(ForeL)|Bit(ForeR)|
                Bit(MeterArm)|Bit(School)|Bit(Button0)|Bit(Button1)|Bit(Button2)|Bit(MeterVU);
            Mask|=Gloves?Bit(SeatPair):Bit(RackPair);
            // Wake trails the working end, even on the return crossing.
            // Only the foam and streaks oscillate. Passengers, doors and the
            // operator keep a stable relationship to the moving deck.
            if(Cut)Direction=Travel>.5?-1.:1.;
            else if(Travel!=PriorTravel)Direction=Travel>PriorTravel?1.:-1.;
            if(Power>.002){
                Mask|=Bit(FoamL)|Bit(FoamR);
                Flow=std::fmod(Flow+Dt*Power*5.39,6.283185307179586);
                const FRotator Turn(0.,Direction<0.?180.:0.,0.);
                for(int I=0;I<2;++I){
                    auto* Bank=Nodes[FoamL+I];
                    const double Phase=Flow+2.89*I;
                    Bank->SetRelativeScale3D({1.,.37+.61*Power,1.});
                    Bank->SetRelativeLocationAndRotation({
                        Direction*(I==0?-1.:1.)*(13.*Power+4.*std::sin(Phase)),
                        400.-Direction*(31.+21.*std::cos(Phase)),
                        -16.*(1.-Power)+2.28*std::sin(Phase)},Turn);
                }
            }
            if(Raining){
                Mask|=Bit(Drops)|Bit(Showers);
                Nodes[Drops]->SetRelativeLocation({0.,0.,13.-std::fmod(Seconds*19.,26.)});
                Nodes[Showers]->SetRelativeLocation({0.,0.,15.-std::fmod(Seconds*16.,30.)});
            }
            const double Goal=-109.+194.*Power+25.*Travel;
            Dial=Cut?Goal:Goal+(Dial-Goal)*std::exp(-Dt*12.);
            Nodes[MeterArm]->SetRelativeRotation(FRotator(0.,0.,Dial));
            if(Cut||Key!=PriorKey){
                for(int I=0;I<3;++I)
                    Nodes[Button0+I]->SetRelativeLocation({I==Key?4.4:0.,0.,0.});
                Cue->SetRelativeLocation({291.,330.+35.*(Key-1),113.});
            }
            const double Audio=Site==3?11.*std::sin(Seconds*13.9)+8.*std::sin(Seconds*19.3):0.;
            Nodes[MeterVU]->SetRelativeRotation(FRotator(0.,0.,(Key-1)*21.+Audio));
            if(End==1)Mask|=Bit(HallHeat);
            if(End==2)Mask|=Bit(CabHeat);
            if(End==3)Mask|=Bit(Dispatch);
            if(End==4)Mask|=Bit(CabSignal)|Bit(HallSignal);
            Watch(Seconds,Dt,Cut,Site,End,Gloves,Power,
                  Y-SternAt(Travel).Y,X-Landing().X,Y-Landing().Y,Mask);
            Show(Mask);
            if(Cut||End!=PriorEnd){
                StudyLight->SetIntensity(End==1?5570.f:0.f);
                CabLight->SetIntensity(End==2?3420.f:0.f);
                RadioLight->SetIntensity(End==3?247.f:0.f);
                CabStar->SetIntensity(End==4?1450.f:0.f);
                HallStar->SetIntensity(End==4?1540.f:0.f);
            }
            PriorEnd=End;PriorKey=Key;PriorTravel=Travel;Last=Seconds;
        }
    };
}
