#pragma once
#include "CoreMinimal.h"
#include "Components/InstancedStaticMeshComponent.h"
#include "Components/PointLightComponent.h"
#include "Components/SceneComponent.h"
#include "Components/TextRenderComponent.h"
#include "Engine/StaticMesh.h"
#include "GameFramework/Pawn.h"
#include "Materials/MaterialInstanceDynamic.h"
#include <cmath>

// East Quay, apartment 12. All local dimensions in centimetres. +Y runs
// from the entrance toward the water, X increases toward the kitchenette.
namespace Home83
{
    inline FVector Door(){return FVector(11200.,-8.,0.);}

    inline void Frame(int Site,bool Clean,FVector& Eye,FVector& Target,float& Fov)
    {
        // Dolly parallel to the picture plane to clear the dialogue panel.
        const bool Bell=Site==0;
        const FVector Focus=Bell?FVector(86.,123.,129.):Site==1?FVector(-300.,576.,126.):
            Site==2?FVector(300.,581.,121.):FVector(0.,880.,29.);
        const FVector Offset=Bell?FVector(-124.,0.,12.):Site==1?FVector(0.,-113.,19.):
            Site==2?FVector(0.,-103.,77.):FVector(0.,-101.,40.);
        const double Shift=Clean?0.:(Bell?53.:Site==1?50.:Site==2?56.:46.);
        Target=Door()+Focus+(Bell?FVector(0.,Shift,0.):FVector(-Shift,0.,0.));
        Eye=Target+Offset;
        Fov=Clean?(Bell?65.f:Site==1?60.f:Site==2?57.f:47.f):82.f;
    }

    class Scene
    {
        enum Group { House, LeftDoor, RightDoor, Minute, Hour, Winder, Soil,
                     Cutting, Key, Spare, Slip, Rain, BedBulb, ChairBulb, Twin, GroupCount };
        enum Tone { Ink, Carbon, Lead, Zinc, Sea, Pine, Jade, Mist, Stone, Cream, White,
                    Oak, Cedar, Walnut, Tan, Copper, Brass, Gold, Rust, Red, Indigo, Blue,
                    Olive, Fern, Spring, Light, Ice, SoilBrown, Damp, FinishCount };
        enum Shape { Brick, Cylinder, Ball, ShapeCount };
        USceneComponent* Nodes[GroupCount]{};
        UPointLightComponent *Bed=nullptr,*Chair=nullptr,*Bells[2]{},*Rim=nullptr,*Desk=nullptr;
        UMaterialInstanceDynamic* Earth=nullptr;
        unsigned Visible=0;
        int Notch=-1,Previous=-1,PreviousWatch=-1;
        bool PreviousWet=false;
        double Changed=0.,Angle=0.,From=0.,Last=-1.,Pulled=0.;

        static double Ease(double V)
        {
            const double A=FMath::Clamp(V,0.,1.);
            return A*A*(3.-2.*A);
        }
        static unsigned Bit(Group G){return 1u<<int(G);}
        void Show(unsigned Mask)
        {
            for(int I=0;I<GroupCount;++I)if((Visible^Mask)&(1u<<I))
                Nodes[I]->SetVisibility((Mask&(1u<<I))!=0,true);
            Visible=Mask;
        }

        struct Workshop
        {
            APawn* Owner;
            USceneComponent** Parts;
            UStaticMesh* Meshes[ShapeCount];
            UInstancedStaticMeshComponent* Pool[GroupCount][FinishCount][ShapeCount]{};
            UMaterialInstanceDynamic* Paint[FinishCount]{};
            const FLinearColor Palette[FinishCount]={
                {.007f,.011f,.014f},{.018f,.025f,.026f},{.069f,.097f,.111f},{.382f,.436f,.403f},
                {.022f,.094f,.118f},{.026f,.155f,.151f},{.095f,.262f,.207f},{.258f,.418f,.405f},
                {.324f,.292f,.238f},{.729f,.602f,.421f},{.91f,.811f,.662f},
                {.354f,.175f,.076f},{.186f,.066f,.028f},{.083f,.031f,.015f},{.472f,.247f,.118f},
                {.438f,.155f,.055f},{.586f,.321f,.096f},{.958f,.668f,.247f},
                {.321f,.055f,.023f},{.693f,.062f,.032f},{.025f,.059f,.117f},{.123f,.268f,.392f},
                {.122f,.163f,.032f},{.092f,.267f,.118f},{.305f,.472f,.109f},
                {1.6f,.884f,.315f},{.312f,.864f,1.3f},{.108f,.042f,.016f},{.096f,.051f,.033f}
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
                    Batch->SetCastShadow(G==House&&(T==Carbon||T==Cedar||T==Pine||T==Stone));
                    if(!Paint[T]){
                        Paint[T]=Batch->CreateDynamicMaterialInstance(0);
                        if(Paint[T])Paint[T]->SetVectorParameterValue(TEXT("Color"),Palette[T]);
                    }else Batch->SetMaterial(0,Paint[T]);
                    Batch->RegisterComponent();
                }
                Batch->AddInstance(FTransform(R,P,Size*.01));
            }
            void Box(Tone T,FVector P,FVector Size,FRotator R=FRotator::ZeroRotator)
            {Add(House,T,P,Size,R);}
            void Orb(Tone T,FVector P,FVector Size,FRotator R=FRotator::ZeroRotator)
            {Add(House,T,P,Size,R,Ball);}
            void Post(Tone T,FVector P,double D,double H)
            {Add(House,T,P,{D,D,H},FRotator::ZeroRotator,Cylinder);}
            void Coin(Group G,Tone T,FVector P,double D,double Depth,bool Side=false)
            {Add(G,T,P,{D,D,Depth},Side?FRotator(90.,0.,0.):FRotator(0.,0.,90.),Cylinder);}
            void Rod(Tone T,FVector A,FVector B,double Size,Group G=House)
            {
                const FVector V=B-A;
                Add(G,T,(A+B)*.5,{V.Size(),Size,Size},V.Rotation());
            }
            UPointLightComponent* Lamp(FVector P,FLinearColor Tint,float Power,float Range)
            {
                auto* L=NewObject<UPointLightComponent>(Owner);
                Bind(L,House);L->SetRelativeLocation(P);
                L->SetLightColor(Tint);L->SetCastShadows(false);
                L->SetAttenuationRadius(Range);L->SetIntensity(Power);L->RegisterComponent();
                return L;
            }
            void Label(Group G,FVector P,const TCHAR* Words,float Size,bool Side=false,
                       FColor Tint=FColor(255,220,168))
            {
                auto* C=NewObject<UTextRenderComponent>(Owner);
                Bind(C,G);C->SetRelativeLocationAndRotation(P,FRotator(0.,Side?180.:-90.,0.));
                C->SetHorizontalAlignment(EHorizTextAligment::EHTA_Center);
                C->SetVerticalAlignment(EVerticalTextAligment::EVRTA_TextCenter);
                C->SetTextRenderColor(Tint);C->SetWorldSize(Size);
                C->SetText(FText::FromString(Words));
                C->SetCollisionEnabled(ECollisionEnabled::NoCollision);
                C->SetCanEverAffectNavigation(false);C->RegisterComponent();
            }
        };

        static void Rooms(Workshop& W)
        {
            // Flush deck and sill. The old wharf paving ends at local Y=8.
            W.Box(Carbon,{0.,504.,-18.},{1016.,992.,35.});
            W.Box(Brass,{0.,0.,.03},{239.,16.,.5});
            for(int X=0;X<40;++X){
                const double U=-487.5+25.*X;
                for(int K=0;K<=5;++K){
                    const double A=FMath::Max(8.,8.+K*200.-50.*(X%4));
                    const double B=FMath::Min(1000.,208.+K*200.-50.*(X%4));
                    if(B>A)W.Box((X+K)%7==0?Cedar:(3*X+K)%4?Oak:Tan,{U,(A+B)*.5,-.25},{24.76,B-A-.41,.5});
                }
            }
            // Piles and crossmembers above the tide basin.
            for(double X:{-448.,0.,448.})for(double Y:{55.,512.,948.}){
                W.Post(Carbon,{X,Y,-143.},49.,253.);
                for(double Z:{-184.,-72.})W.Post(Copper,{X,Y,Z},53.,8.);
            }
            W.Box(Carbon,{0.,500.,341.},{1030.,1028.,32.});
            for(int J=0;J<10;++J)
                W.Box(J%3?Stone:Lead,{0.,50.+100.*J,324.4},{987.,98.8,1.2});
            for(double S:{-1.,1.}){
                W.Box(Stone,{S*500.,500.,162.5},{16.,1016.,325.});
                W.Box(Sea,{S*491.,500.,50.},{2.,984.,100.});
                for(double Z:{8.,102.,313.})
                    W.Box(Z==102.?Brass:Walnut,{S*489.,500.,Z},{4.,984.,Z==102.?3.:12.});
                W.Box(Sea,{S*310.,0.,162.5},{380.,16.,325.});
                W.Box(Stone,{S*310.,8.6,211.},{363.,1.2,217.});
                W.Box(Carbon,{S*310.,-8.7,66.},{375.,1.4,132.});
                for(int K=0;K<14;++K){
                    const double X=S*(141.+26.3*K);
                    W.Box(K%3?Pine:Sea,{X,-10.,214.},{24.9,3.,144.});
                    W.Box(Copper,{X,-11.8,82.},{.91,1.1,147.});
                }
                for(double Z:{14.,132.,290.,315.})
                    W.Box(Z==132.?Copper:Lead,{S*310.,-11.,Z},{375.,6.,Z==290.?13.:4.});
                // Paired openings to the bed and galley. Flush returns on
                // the jambs preserve the entire 210..435 cm passage.
                for(int K=0;K<2;++K){
                    const double Y=K?517.5:105.,D=K?165.:210.;
                    W.Box(Stone,{135.*S,Y,162.5},{16.,D,325.});
                    for(double F:{-1.,1.}){
                        W.Box(Pine,{135.*S+F*8.,Y,53.},{1.,D,106.});
                        for(double Z:{8.,105.,306.})
                            W.Box(Z==105.?Copper:Walnut,{135.*S+F*8.6,Y,Z},{1.2,D,Z==8.?11.:3.});
                    }
                    for(double A:{-1.,1.})
                        W.Box(Cedar,{135.*S,Y+A*(D*.5-3.),162.5},{16.,6.,325.});
                }
                W.Box(Pine,{135.*S,322.5,295.},{16.,225.,60.});
                W.Box(Brass,{135.*S,322.5,266.},{16.,225.,2.});
                W.Box(Pine,{135.*S,300.,309.},{16.,600.,32.});
                W.Box(Brass,{135.*S,610.,307.},{25.,53.,9.});
                const Group Leaf=S<0.?LeftDoor:RightDoor;
                W.Add(Leaf,Pine,{0.,0.,122.},{119.8,5.,244.});
                W.Add(Leaf,Sea,{0.,-2.6,111.},{108.,1.5,192.});
                W.Add(Leaf,Lead,{0.,3.,111.},{108.,1.5,192.});
                for(double Z:{32.,98.,211.})
                    W.Add(Leaf,Brass,{0.,0.,Z},{116.,8.,1.41});
                for(int I=0;I<7;++I)
                    W.Add(Leaf,I==3?Ice:Ink,{0.,0.,144.+6.2*I},{64.,8.,3.5});
                W.Add(Leaf,Copper,{-S*53.,0.,115.},{4.,7.6,229.});
                W.Add(Leaf,Brass,{-S*44.,0.,124.},{3.1,11.,42.});
            }
            W.Box(Stone,{0.,0.,284.5},{240.,16.,81.});
            W.Box(Carbon,{0.,-10.,268.},{201.,8.,38.});
            W.Box(Brass,{0.,-14.3,252.},{196.,.75,1.8});
            W.Label(House,{0.,-14.55,269.},TEXT("12  /  D. COLE"),21.f);
            W.Box(Carbon,{0.,-39.,302.},{327.,87.,9.});
            W.Box(Light,{0.,-77.,296.},{307.,4.,3.1});
            W.Lamp({0.,-56.,271.},{1.f,.52f,.24f},1260.f,323.f);
            // A long woven runner ties the two doorways to the reading nook.
            W.Box(Rust,{0.,458.,.18},{163.,688.,.36});
            for(double S:{-1.,1.})for(double X:{61.,70.,74.})
                W.Box(X==70.?Tan:Indigo,{S*X,458.,.41},{X==70.?6.:1.8,686.,.11});
            for(int J=0;J<19;++J){
                const double D=142.+35.*J;
                for(double S:{-1.,1.}){
                    W.Rod(Cedar,{-50.,D,.45},{0.,D+S*14.,.45},.36);
                    W.Rod(Cedar,{0.,D+S*14.,.45},{50.,D,.45},.36);
                }
            }
            for(double D:{147.,445.,709.}){
                W.Box(Cedar,{0.,D,317.},{980.,13.,13.});
                W.Box(Lead,{0.,D,309.},{62.,23.,4.});
                W.Box(D==445.?Ice:Light,{0.,D,306.},{56.,18.,2.});
                W.Lamp({0.,D,292.},D==445.?FLinearColor(.39f,.74f,1.f):FLinearColor(1.f,.59f,.29f),
                       1470.f,364.f);
            }
        }

        static void Windows(Workshop& W)
        {
            // Harbour-facing picture windows. The actual tide basin, boat
            // and lights beyond the pier are visible between the brass bars.
            W.Box(Sea,{0.,1000.,42.},{1016.,16.,84.});
            W.Box(Sea,{0.,1000.,302.},{1016.,16.,46.});
            W.Box(Indigo,{0.,1000.,181.},{252.,16.,196.});
            for(double S:{-1.,1.}){
                W.Box(Carbon,{S*481.,1000.,181.},{38.,16.,196.});
                for(double X:{127.,241.,351.,462.}){
                    W.Box(Pine,{S*X,1000.,181.5},{7.,16.,195.});
                    W.Box(Brass,{S*X,991.,181.5},{1.3,2.3,195.});
                }
                for(double Z:{83.,181.,238.,278.})
                    W.Box(Lead,{294.*S,1000.,Z},{339.,16.,4.51});
                for(int I=0;I<5;++I)
                    W.Box(Cedar,{294.*S,997.,272.-I*7.3},{334.,22.,2.1},FRotator(0.,0.,-14.));
                for(int I=0;I<13;++I){
                    const double X=S*(404.+5.56*I);
                    W.Orb(I%2?Mist:Blue,{X,980.+3.*std::sin(I),174.},{9.,12.,224.+I%4});
                }
                W.Box(Brass,{291.*S,980.,286.},{377.,4.,4.});
                W.Box(Oak,{294.*S,994.,81.},{342.,21.,8.});
                for(int K=0;K<30;++K){
                    const double X=S*(145.+std::fmod(K*53.1,247.));
                    W.Add(Rain,K%4?Zinc:Ice,{X,996.,120.+std::fmod(K*41.37,96.)},
                          {.24,.32,1.2+K%6},FRotator(9.,0.,0.),Ball);
                }
                W.Lamp({S*307.,945.,211.},{.21f,.53f,1.f},1850.f,364.f);
            }
            // Framed woodcut made from horizontal blocks of dyed paper.
            W.Box(Brass,{0.,990.,199.},{161.,4.,107.});
            W.Box(Cream,{0.,987.,199.},{156.,3.,102.});
            W.Box(Indigo,{0.,985.,199.},{139.,2.,86.});
            W.Coin(House,Rust,{22.,983.,214.},39.,1.);
            for(int K=0;K<14;++K){
                const double Width=16.+std::fmod(K*23.,53.);
                W.Box(K%3?Sea:Mist,{-67.+Width*.5,982.,160.+K*4.2},{Width,2.,3.7});
                W.Box(K%3?Copper:Tan,{67.-Width*.39,982.,160.+K*1.86},{Width*.78,2.,1.5});
            }
            W.Lamp({0.,920.,261.},{1.f,.64f,.34f},437.f,214.f);
        }

        static void BedAndRange(Workshop& W)
        {
            // The folded-back quilt and the hollow in one pillow leave
            // the other side of the bed undisturbed.
            W.Box(Walnut,{-432.,140.,17.},{100.,215.,32.});
            W.Box(Cedar,{-432.,36.,55.},{100.,8.,110.});
            W.Box(Cream,{-432.,143.,41.},{98.,205.,17.});
            for(int I=0;I<6;++I)
                W.Orb(Tan,{-432.,37.+I*3.,72.+I*5.},{89.,11.,9.});
            W.Orb(White,{-439.,68.,57.},{81.,46.,19.},FRotator(-4.,-7.,0.));
            W.Orb(Cream,{-432.,73.,63.},{45.,28.,6.},FRotator(4.,-9.,0.));
            W.Box(Blue,{-434.,179.,51.},{94.,124.,7.});
            for(int I=0;I<12;++I){
                const double Y=127.+I*9.19,U=std::sin(2.14*I);
                W.Orb(I%3?Mist:Blue,{-434.+3.*U,Y,55.+1.4*U},{88.,18.,10.+4.*U},
                      FRotator(2.7*U,4.*U,0.));
                W.Orb(I%3?Blue:Indigo,{-389.,Y,41.+3.*U},{12.,17.,34.+8.*U});
            }
            W.Orb(Cream,{-433.,114.,65.},{87.,24.,15.},FRotator(-4.,12.,2.));
            for(int I=0;I<9;++I)
                W.Orb(I%2?Cedar:Rust,{-434.,202.+I*4.,64.},{85.,6.,6.},FRotator(1.,3.,0.));
            W.Box(Copper,{-484.,81.,151.},{12.,26.,33.});
            W.Rod(Brass,{-481.,81.,165.},{-439.,81.,149.},3.4);
            W.Post(Sea,{-438.,81.,139.},27.,21.);
            W.Post(Brass,{-438.,81.,128.},28.,2.);
            W.Add(BedBulb,Light,{-438.,81.,126.},{24.,24.,3.},FRotator::ZeroRotator,Cylinder);
            W.Lamp({-339.,200.,254.},{.28f,.46f,.74f},863.f,283.f);

            W.Box(Sea,{432.,141.,43.},{97.,215.,86.});
            W.Box(Stone,{432.,141.,88.},{100.,216.,5.});
            for(int I=0;I<3;++I){
                const double Y=69.+I*72.;
                W.Box(Pine,{383.,Y,46.},{1.63,69.,76.});
                W.Box(Brass,{382.6,Y,72.},{1.15,26.,2.5});
                W.Box(Oak,{459.,Y,201.},{54.,69.,62.});
                W.Box(Cream,{431.,Y,201.},{2.6,65.,58.});
                W.Box(Copper,{428.,Y,183.},{3.5,25.,2.3});
            }
            for(int I=0;I<10;++I)for(int J=0;J<4;++J)
                W.Box((J+I)%7?Mist:Pine,{486.,45.+I*21.,102.+J*18.},{5.,20.2,17.35});
            W.Box(Lead,{431.,82.,91.},{68.,62.,2.});
            W.Box(Ink,{431.,82.,92.},{54.,51.,1.});
            W.Rod(Zinc,{466.,82.,90.},{466.,82.,122.},3.);
            W.Rod(Zinc,{466.,82.,122.},{439.,82.,122.},3.);
            W.Box(Carbon,{429.,192.,91.},{65.,87.,2.});
            for(double D:{171.,212.}){
                W.Post(Zinc,{429.,D,93.},33.,1.8);
                W.Post(Ink,{429.,D,94.4},29.,1.8);
            }
            W.Orb(Rust,{429.,212.,107.},{29.,29.,25.});
            W.Post(Copper,{429.,212.,118.},17.,2.4);
            W.Post(Ink,{429.,212.,121.},7.,4.);
            W.Rod(Rust,{420.,212.,105.},{403.,212.,120.},6.);
            for(double S:{-1.,1.})W.Rod(Carbon,{429.,212.+S*12.,112.},{429.,212.+S*7.,133.},3.);
            W.Rod(Carbon,{429.,205.,133.},{429.,219.,133.},3.);
            W.Box(Light,{444.,142.,168.},{8.,207.,2.});
            W.Lamp({401.,141.,157.},{1.f,.61f,.27f},512.f,186.f);
        }

        static void Cabinets(Workshop& W)
        {
            for(double S:{-1.,1.}){
                const double X=318.*S;
                for(double A:{-1.,1.})for(double B:{-1.,1.})
                    W.Post(Walnut,{X+94.*A,596.+32.*B,10.},8.,20.);
                W.Box(Cedar,{X,596.,50.},{212.,74.,74.});
                W.Box(S<0.?Oak:Stone,{X,596.5,89.},{216.,81.,6.});
                for(int I=-1;I<=1;++I){
                    const double U=X+I*69.;
                    for(double Z:{33.,68.}){
                        W.Box(S<0.?Walnut:Pine,{U,559.,Z},{67.6,3.8,32.9});
                        W.Box(Brass,{U,557.,Z+7.},{22.,1.8,2.8});
                    }
                }
                // Stacked plates or frayed clothbound books.
                for(int I=0;I<5;++I){
                    if(S>0.)W.Post(I%3?Cream:Blue,{397.,599.,94.+4.*I},40.,3.4);
                    else W.Box(I%2?Rust:Sea,{-391.,604.,94.6+I*5.15},{47.,36.,5.},
                               FRotator(0.,3.1*I-6.,0.));
                }
                W.Post(Cream,{236.*S,607.,102.},17.,20.);
                W.Post(Indigo,{236.*S,607.,112.2},17.3,.8);
                W.Post(Walnut,{236.*S,607.,112.7},14.2,.6);
                W.Lamp({X,511.,227.},S>0.?FLinearColor(.55f,.81f,1.f):FLinearColor(1.f,.57f,.27f),932.f,235.f);
            }
        }

        static void Alarm(Workshop& W)
        {
            constexpr double Turn=6.283185307179586;
            const FVector C(-300.,576.,126.);
            W.Coin(House,Pine,C+FVector(0.,14.,0.),49.,24.);
            W.Coin(House,Brass,C+FVector(0.,2.8,0.),49.7,4.21);
            W.Coin(House,Gold,C+FVector(0.,.43,0.),46.85,1.11);
            W.Coin(House,Ink,C,45.76,.63);
            W.Coin(House,White,C+FVector(0.,-.5,0.),44.04,.64);
            const auto Tick=[&](double A,double Radius){
                return C+FVector(-Radius*std::sin(A),-.94,Radius*std::cos(A));
            };
            for(int J=0;J<60;++J){
                const double A=J*Turn/60.;
                W.Rod(J==0?Rust:Ink,Tick(A,J%5?20.6:18.61),Tick(A,21.46),J%5?.24:.48);
            }
            const TCHAR* const Dial[]={TEXT("12"),TEXT("3"),TEXT("6"),TEXT("9")};
            for(int J=0;J<4;++J)
                W.Label(House,Tick(J*Turn/4.,15.45)+FVector(0.,-.17,0.),Dial[J],4.82f,false,FColor(25,37,41));
            W.Label(House,C+FVector(0.,-1.1,-8.),TEXT("PIER"),2.15f,false,FColor(104,48,29));
            W.Add(Hour,Ink,{0.,-1.65,4.35},{1.52,.59,14.4});
            W.Add(Hour,Brass,{0.,-2.01,5.4},{.48,.18,8.92});
            W.Add(Minute,Rust,{0.,-2.54,7.04},{.86,.51,21.95});
            W.Coin(House,Brass,C+FVector(0.,-3.1,0.),3.88,.92);
            W.Coin(House,Ink,C+FVector(0.,-3.73,0.),1.49,.53);
            W.Parts[Hour]->SetRelativeLocation(C);
            W.Parts[Minute]->SetRelativeLocation(C);
            for(double S:{-1.,1.}){
                W.Rod(Brass,C+FVector(12.*S,14.,-19.),C+FVector(17.*S,10.,-33.),2.85);
                W.Post(Carbon,{-300.+S*17.,586.,93.},6.,2.);
                W.Rod(Zinc,C+FVector(12.*S,13.,20.),C+FVector(17.*S,11.,32.),2.15);
                W.Orb(Brass,{-300.+S*16.,588.,152.},{21.,18.,11.},FRotator(-28.*S,0.,0.));
                W.Orb(Gold,{-300.+S*17.,587.,155.},{7.,6.,6.});
            }
            W.Rod(Copper,{-300.,587.,150.},{-300.,587.,155.},1.2);
            W.Box(Brass,{-300.,587.,155.},{10.,3.,2.5});
            W.Parts[Winder]->SetRelativeLocation({-326.,584.,113.});
            W.Coin(Winder,Copper,{0.,0.,0.},6.,6.);
            W.Add(Winder,Brass,{0.,-3.,0.},{12.,2.,3.});
            for(double S:{-1.,1.})W.Coin(Winder,Gold,{S*5.,-4.,0.},4.,1.7);
        }

        static void Plant(Workshop& W)
        {
            // Two nested clay lips leave a shallow reveal over the wet earth.
            W.Post(Copper,{300.,590.,94.},54.,4.);
            for(int I=0;I<8;++I)W.Post(I==5?Tan:Rust,{300.,590.,97.5+I*2.78},40.+1.19*I,2.88);
            W.Post(Copper,{300.,590.,118.},56.,5.);
            W.Post(Walnut,{300.,590.,120.48},51.,.4);
            W.Add(Soil,Damp,{300.,590.,120.91},{49.,49.,.61},FRotator::ZeroRotator,Cylinder);
            for(int J=0;J<61;++J){
                const double R=3.+std::fmod(3.49*J,19.);
                W.Add(Soil,J%5?Damp:SoilBrown,{300.+R*std::cos(J*2.4),590.+R*std::sin(J*2.4),121.29},
                      {2.5+(J%4),2.+J%3,1.23},FRotator(0.,J*13.,0.),Ball);
            }
            W.Parts[Cutting]->SetRelativeLocation({300.,596.,121.});
            for(int J=0;J<5;++J){
                const double X=-15.+J*6.18,Y=3.+J%3*2.44,H=22.+J%3*11.;
                const FVector Base(X,Y,0.),End(1.42*X,Y+1.5,H);
                W.Rod(J%2?Olive:Fern,Base,End,.97,Cutting);
                for(int K=0;K<4;++K){
                    const double S=K%2?1.:-1.;
                    const FVector A=Base+(End-Base)*(.37+.19*K),B=A+FVector(S*11.,K-1.7,5.+K);
                    W.Add(Cutting,(J+K)%2?Spring:Fern,(A+B)*.5,{15.2,6.2,1.84},
                          FRotator(S*(24.+K*2.),K*8.-12.,S*38.),Ball);
                    W.Rod(Olive,A,B,.47,Cutting);
                }
            }
            // A jam jar of short green slips beside the parent plant.
            W.Post(Sea,{347.,612.,102.},19.,20.);
            W.Post(Mist,{347.,612.,112.},20.,3.);
            W.Post(Indigo,{347.,612.,113.9},17.,1.);
            for(int K=0;K<4;++K){
                const FVector P(332.+K*9.,611.,133.+K%3*6.);
                W.Rod(Olive,{345.+K,613.,114.},P,.81);
                W.Orb(Fern,P,{12.,5.,5.},FRotator(31.,35.*K,12.));
            }
        }

        static void Intercom(Workshop& W)
        {
            W.Box(Walnut,{110.,123.,104.},{34.,74.,208.});
            W.Box(Sea,{92.,123.,128.},{6.,71.,92.});
            W.Box(Brass,{88.8,123.,129.},{1.4,68.,86.});
            W.Box(Pine,{87.8,123.,129.},{1.3,66.,84.});
            W.Box(Carbon,{87.,123.,161.},{1.,59.,13.});
            W.Label(House,{86.28,123.,161.},TEXT("12  /  D. COLE"),6.22f,true);
            for(int K=0;K<7;++K){
                W.Box(Ink,{86.83,123.,134.+2.6*K},{1.,52.-K*.67,1.49});
                W.Box(Zinc,{86.37,123.,134.47+2.6*K},{.42,51.-K*.67,.28});
            }
            W.Box(Brass,{86.55,123.,128.},{1.,58.,1.34});
            for(double S:{-1.,1.}){
                const double Y=123.+S*14.;
                W.Coin(House,Ink,{87.8,Y,119.},13.,3.64,true);
                W.Coin(House,Brass,{86.29,Y,119.},10.6,1.52,true);
                W.Coin(House,Carbon,{85.58,Y,119.},8.59,.62,true);
                W.Coin(Twin,S<0.?Light:Ice,{85.17,Y,119.},7.71,.24,true);
                W.Coin(House,Gold,{86.15,Y,109.},2.9,1.71,true);
                for(double H:{89.,168.})W.Coin(House,Gold,{86.66,123.+S*30.7,H},1.13,.92,true);
            }
            // Open ring, shoulder, shaft, two unequal teeth and a blue tag.
            for(Group G:{Key,Spare}){
                const auto Link=[](double U){return FVector(2.48*std::cos(U),0.,4.96+2.48*std::sin(U));};
                for(int K=0;K<18;++K)
                    W.Rod(Brass,Link(K*.34906585),Link((K+1)*.34906585),.89,G);
                W.Add(G,Gold,{0.,0.,-2.07},{1.22,.81,9.81});
                W.Add(G,Brass,{0.,0.,1.18},{3.17,1.11,1.12});
                W.Add(G,Brass,{1.17,0.,-6.36},{2.93,.81,1.18});
                W.Add(G,Brass,{.76,0.,-4.26},{1.98,.81,.91});
                W.Add(G,G==Key?Blue:Rust,{-2.9,.28,2.39},{2.38,.49,4.67},FRotator(-16.,0.,0.));
            }
        }

        static void ReadingCorner(Workshop& W)
        {
            for(double S:{-1.,1.}){
                for(double D:{895.,958.}){
                    W.Rod(Walnut,{44.*S,D,1.},{38.*S,D,45.},6.6);
                    W.Post(Brass,{44.*S,D,3.},8.,6.);
                }
                W.Box(Cedar,{S*46.,925.,59.},{9.,74.,31.});
                W.Orb(Rust,{S*45.,925.,71.},{16.,81.,17.});
                W.Box(Copper,{S*45.,891.,68.},{13.,2.,4.});
            }
            W.Box(Walnut,{0.,924.,44.},{97.,76.,6.});
            W.Coin(House,Brass,{-31.,885.,45.7},2.43,3.72);
            W.Box(Rust,{0.,925.,50.},{84.,75.,7.});
            W.Orb(Cedar,{0.,921.,55.},{84.,72.,12.});
            W.Box(Rust,{0.,962.,81.},{92.,12.,79.},FRotator(0.,0.,8.));
            W.Orb(Cedar,{0.,951.,89.},{85.,19.,76.},FRotator(0.,0.,8.));
            for(int I=-1;I<=1;++I)for(double Z:{82.,103.})
                W.Coin(House,Brass,{22.*I,941.2,Z},2.1,2.);
            // A folded blue shawl, left on the opposite arm from the key.
            for(int I=0;I<10;++I){
                W.Orb(I%3?Blue:Mist,{44.+1.42*std::sin(I),909.+4.3*I,78.},{26.,6.,6.});
                W.Orb(I%3?Blue:Mist,{55.,909.+4.3*I,56.},{5.,6.,46.});
                W.Rod(Cream,{55.,909.+4.3*I,35.},{56.,910.+4.3*I,27.+I%3},.8);
            }
            W.Post(Carbon,{-86.,947.,3.},49.,6.);
            W.Post(Brass,{-86.,947.,8.},15.,4.);
            W.Post(Copper,{-86.,947.,89.},3.68,162.);
            for(double Z:{33.,131.,152.})W.Post(Brass,{-86.,947.,Z},6.,4.);
            W.Post(Indigo,{-86.,947.,162.},52.,38.);
            for(double Z:{143.,181.})W.Post(Brass,{-86.,947.,Z},53.,3.);
            W.Add(ChairBulb,Light,{-86.,947.,141.},{49.,49.,3.},FRotator::ZeroRotator,Cylinder);
            W.Rod(Brass,{-69.,936.,144.},{-69.,936.,121.},.52);
            W.Orb(Gold,{-69.,936.,120.},{2.7,2.7,5.});

            // A spring-loaded pocket beneath the seat slides out on inspection.
            for(double S:{-1.,1.})W.Box(Zinc,{S*26.,922.,36.},{2.,68.,4.});
            W.Add(Slip,Walnut,{0.,1.73,1.},{54.,3.,31.});
            W.Add(Slip,Cream,{-1.2,-.12,-.74},{47.,.52,29.});
            W.Add(Slip,Indigo,{-17.9,-.53,-11.81},{11.8,.44,6.1});
            W.Label(Slip,{-17.9,-.91,-11.8},TEXT("14"),4.12f);
            W.Add(Slip,White,{.8,-.87,2.3},{43.,.54,22.},FRotator(1.8,0.,0.));
            W.Add(Slip,Pine,{.8,-1.29,9.17},{41.,.4,6.7});
            W.Label(Slip,{.8,-1.64,9.22},TEXT("NIGHT VISIT / 12"),4.08f);
            const FColor Dark(29,45,51);
            W.Label(Slip,{1.,-1.49,2.4},TEXT("IN 02:00"),4.33f,false,Dark);
            W.Label(Slip,{1.,-1.49,-4.02},TEXT("OUT 02:06"),4.33f,false,Dark);
            for(int K=0;K<20;++K)
                W.Add(Slip,Lead,{-18.+2.*K,-1.32,-.81},{1.3,.14,.18});
            for(double S:{-1.,1.})W.Coin(Slip,Brass,{S*23.9,-1.66,13.5},1.53,.84);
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
            auto* Anchor=NewObject<USceneComponent>(Owner);
            Owner->AddInstanceComponent(Anchor);
            Anchor->SetMobility(EComponentMobility::Movable);
            Anchor->SetupAttachment(Owner->GetRootComponent());
            Anchor->SetRelativeLocation(Door());
            Anchor->RegisterComponent();
            for(auto*& Node:Nodes){
                Node=NewObject<USceneComponent>(Owner);
                Owner->AddInstanceComponent(Node);
                Node->SetMobility(EComponentMobility::Movable);
                Node->SetupAttachment(Anchor);
                Node->RegisterComponent();
            }
            Workshop W{Owner,Nodes,{Cube,Column,Globe}};
            Rooms(W);Windows(W);BedAndRange(W);Cabinets(W);
            Alarm(W);Plant(W);Intercom(W);ReadingCorner(W);
            Earth=W.Paint[Damp];
            const FLinearColor Warm(1.f,.51f,.17f);
            Bed=W.Lamp({-438.,81.,116.},Warm,0.f,252.f);
            Chair=W.Lamp({-86.,947.,123.},Warm,0.f,281.f);
            Bells[0]=W.Lamp({77.,109.,119.},Warm,0.f,38.f);
            Bells[1]=W.Lamp({77.,137.,119.},{.27f,.77f,1.f},0.f,38.f);
            Rim=W.Lamp({314.,559.,143.},{.64f,.78f,1.f},0.f,88.f);
            Desk=W.Lamp({0.,850.,42.},Warm,0.f,114.f);
            W.Lamp({57.,119.,164.},{1.f,.72f,.47f},75.f,108.f);
            W.Lamp({-299.,540.,153.},{1.f,.61f,.29f},69.f,151.f);
            for(auto* N:Nodes)N->SetVisibility(false,true);
            Update(0.,0.,0.,-1,1,0,false,false);
            return true;
        }

        void Update(double Seconds,double X,double Y,int Site,int Slot,int Decision,bool Wet,bool Rainy,int Watch=0)
        {
            if(!Nodes[House])return;
            if(!std::isfinite(Seconds)||!std::isfinite(X)||!std::isfinite(Y)||(X<=1200.&&Site<0)){
                Show(0);Last=-1.;return;
            }
            const int End=Decision>=1&&Decision<=4?Decision:0;
            const bool Cut=Last<0.||Seconds<Last;
            const double Dt=Cut?0.:Seconds-Last;
            const double Distance=FMath::Max(std::abs(X-11200.)-85.,std::abs(Y+8.));
            const double Gap=60.+122.*Ease((242.-Distance)/158.);
            Nodes[LeftDoor]->SetRelativeLocation({-Gap,0.,0.});
            Nodes[RightDoor]->SetRelativeLocation({Gap,0.,0.});

            const int Index=FMath::Clamp(Slot,0,2);
            // 01:54, 02:00, 02:06. The hour hand follows each six-minute
            // step through three degrees, including when winding backwards.
            const double Delta=36.*(Index-1);
            if(Cut){From=Angle=Delta;Changed=Seconds-.6;}
            else if(Index!=Notch){From=Angle;Changed=Seconds;}
            Angle=From+(Delta-From)*Ease((Seconds-Changed)/.39);
            Nodes[Minute]->SetRelativeRotation(FRotator(Angle,0.,0.));
            Nodes[Hour]->SetRelativeRotation(FRotator(60.+Angle/12.,0.,0.));
            Nodes[Winder]->SetRelativeRotation(FRotator(Angle*3.7,0.,0.));
            const bool Inspect=Site==3;
            if(Cut)Pulled=Inspect?1.:0.;
            else Pulled=FMath::Clamp(Pulled+Dt*(Inspect?3.4:-3.4),0.,1.);
            Nodes[Slip]->SetRelativeLocationAndRotation({0.,918.-38.*Ease(Pulled),25.},
                                                         FRotator(0.,0.,8.));
            const double Sway=std::sin(Seconds*1.43)*.74+std::sin(Seconds*2.69)*.31;
            Nodes[Cutting]->SetRelativeRotation(FRotator(Sway+(Wet?4.1:0.),0.,-.43*Sway));
            Nodes[Rain]->SetRelativeLocation({0.,0.,18.-std::fmod(Seconds*12.,36.)});
            if(Earth&&(Cut||Wet!=PreviousWet))
                Earth->SetVectorParameterValue(TEXT("Color"),Wet?FLinearColor(.029f,.018f,.013f):
                                                                         FLinearColor(.121f,.061f,.029f));

            // The spare has one home. Only a paired handover adds another.
            const bool Pair=End==3;
            unsigned Mask=Bit(House)|Bit(LeftDoor)|Bit(RightDoor)|Bit(Hour)|Bit(Minute)|
                Bit(Winder)|Bit(Soil)|Bit(Cutting)|Bit(Slip)|Bit(Key);
            if(End==1){
                Mask|=Bit(ChairBulb);
                Nodes[Key]->SetRelativeLocationAndRotation({-31.,884.,40.9},FRotator(-7.,0.,0.));
            }else if(Pair){
                Mask|=Bit(Twin)|Bit(Spare);
                Nodes[Key]->SetRelativeLocationAndRotation({85.69,109.,103.2},FRotator(0.,-90.,0.));
                Nodes[Spare]->SetRelativeLocationAndRotation({85.69,137.,103.2},FRotator(0.,-90.,0.));
            }else if(End==4){
                Mask|=Bit(BedBulb);
                Nodes[Key]->SetRelativeLocationAndRotation({-326.,578.,106.9},FRotator(-11.,0.,0.));
            }else{
                const bool Reveal=Wet||End==2;
                Nodes[Key]->SetRelativeLocationAndRotation({311.,578.,Reveal?122.51:120.97},
                                                          FRotator(0.,18.,Reveal?83.:76.));
            }
            if(Watch)Mask&=~(Bit(ChairBulb)|Bit(BedBulb));
            if(Watch>=2)Mask|=Bit(ChairBulb);
            if(Watch==3)Mask|=Bit(BedBulb);
            if(Rainy)Mask|=Bit(Rain);
            Show(Mask);
            if(Cut||Previous!=End||PreviousWatch!=Watch){
                PreviousWatch=Watch;
                Bed->SetIntensity((Watch?Watch==3:End==4)?821.f:0.f);
                Chair->SetIntensity((Watch?Watch>=2:End==1)?1170.f:0.f);
                Bells[0]->SetIntensity(Pair?8.f:0.f);
                Bells[1]->SetIntensity(Pair?8.f:0.f);
            }
            Rim->SetIntensity(Site==2?(Wet?32.f:14.f):0.f);
            Desk->SetIntensity(float(53.*Ease(Pulled)));
            PreviousWet=Wet;Previous=End;Notch=Index;Last=Seconds;
        }
    };
}
