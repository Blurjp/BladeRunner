#pragma once
#include "Causeway94.h"

// Night Lane. Shop fronts face the quayside, the rear doors open into
// one covered lane. Route87 handles movement in the same coordinate frame.
namespace Lane95
{
    inline FVector Origin(){return Causeway94::Origin();}
    inline constexpr double Stations[]={80200.,81400.,83000.,84200.,85800.,87000.,82200.,87800.};
    inline void Frame(int Site,bool Clean,FVector& Eye,FVector& Target,float& Fov)
    {
        const int I=FMath::Clamp(Site,0,7);
        const bool Person=I<6&&I%2==0;
        const double Range[]={244.,222.,241.,232.,235.,221.,242.,266.};
        const double Height[]={139.,119.,143.,115.,142.,133.,123.,138.};
        const double Offset=Clean?(Person?27.:0.):.366*Range[I];
        Target=Origin()+FVector(Stations[I]+Offset,I<6?-1081.:-168.,Height[I]);
        Eye=Target+FVector(Person?-12.:6.,Range[I],Person?14.:I==3?43.:24.);
        Fov=Clean?60.f:84.f;
    }

    // Share the sculpted faces, clothing and material palette of the
    // crossing. All geometry, mask bits and transforms remain local.
    class Scene : private Causeway94::Scene
    {
        static constexpr Group Walk=Pier, Interior=Shed, Machines=Exchange, Horizon=Channel;
        static constexpr Group Ruth=Arthur, RuthHead=ArthurHead, RuthBlink=ArthurLid, RuthHands=ArthurHand;
        static constexpr Group VaporA=Droplets, VaporB=Churn, Pot=HydroPointer, Registration=PressArm;
        static constexpr Group FirstKey=Axle0, FirstLever=Line0, FirstGlass=Print0;
        static constexpr Group ParcelOne=Port, ParcelTwo=Starboard, Plated=Perch;
        static constexpr Group ClockHand=Semaphore, Lamp=Reverse, Puddles=Buoys;
        static constexpr Group FirstOrder=Hydro0, LastOrder=VU;
        static constexpr Group Crew[]={Grace,Leon,Ruth};
        static constexpr double Centres[]={80800.,83600.,86400.};
        static constexpr const TCHAR* Names[]={TEXT("FIRST LIGHT"),TEXT("WARD PIANOS"),TEXT("FIELD OFFICE")};
        static constexpr const TCHAR* Marks[]={TEXT("I"),TEXT("II"),TEXT("III")};
        static constexpr const TCHAR* Directions[]={TEXT("LEFT"),TEXT("CENTER"),TEXT("RIGHT")};
        static constexpr Tone Brands[]={Pine,Burgundy,Navy};
        static constexpr Tone Lights[]={Mint,Gold,Amber};
        static constexpr Tone Floors[]={Tile,Oak,Lead};
        double Slides[3]{1.,1.,1.};
        UPointLightComponent* CookerGlow=nullptr;

        static void Rail(Workshop& W,double A,double B,double Y)
        {
            const double Mid=.5*(A+B),Span=B-A;
            W.Box(Indigo,{Mid,Y,14.},{Span,13.,27.});
            W.Box(Lead,{Mid,Y,59.},{Span,6.,5.});
            W.Box(Brass,{Mid,Y,108.},{Span,9.,8.});
            const int N=1+int(Span/184.);
            for(int I=0;I<=N;++I){
                const double X=A+4.+(Span-8.)*I/N;
                W.Box(Carbon,{X,Y,54.},{8.,11.,108.});
                W.Box(Copper,{X,Y,104.},{13.,13.,14.});
            }
        }
        static void Promenade(Workshop& W)
        {
            W.Base=Walk;
            W.Box(Sea,{83800.,0.,-59.},{9000.,290.,102.});
            W.Box(Lead,{83800.,0.,-5.},{9000.,290.,9.});
            W.Box(Brass,{83800.,-122.,.18},{9000.,5.,.33});
            W.Box(Copper,{83800.,114.,.18},{9000.,7.,.33});
            Rail(W,79300.,88300.,149.);
            Rail(W,79300.,79700.,-152.);
            Rail(W,81900.,82500.,-152.);
            Rail(W,84700.,85300.,-152.);
            Rail(W,87500.,88300.,-152.);
            W.Box(Lead,{88308.,0.,53.},{8.,305.,106.});
            W.Box(Copper,{88308.,0.,107.},{11.,305.,10.});
            for(int I=0;I<90;++I){
                const double X=79350.+100.*I;
                W.Box(I%9?Tile:Lead,{X,0.,-3.},{99.,288.,6.});
                if(I%2)W.Box(Cream,{X,-102.,.21},{29.,4.,.35});
                if(I%4==0){
                    W.Box(Carbon,{X,0.,-103.},{55.,288.,33.});
                    W.Post(Indigo,{X,63.,-161.},69.,301.);
                    W.Post(Copper,{X,63.,-127.},77.,29.);
                }
                if(I%3){
                    const double Y=51.*std::sin(I*19.);
                    W.Add(Puddles,Sea,{X,Y,.14},{89.,88.,.32},FRotator(0.,I*77.,0.),Ball);
                    W.Add(Puddles,I%3==1?Mist:Stone,{X+9.,Y,.36},{7.,57.,.31},FRotator(0.,I%2?4.:-7.,0.),Ball);
                }
                for(int J=0;J<3;++J){
                    const double H=106.+std::fmod(157.*I+81.*J,287.);
                    const double Y=41.+98.*std::sin(31.*I+37.*J);
                    W.Add(Rain,Mist,{X+27.*(J-1),Y,H},{.51,.51,15.+J*3.},FRotator(0.,0.,-9.));
                }
            }
            for(int I=0;I<9;++I){
                const double X=79546.+1034.*I;
                W.Post(Carbon,{X,151.,182.},11.,371.);
                W.Post(Copper,{X,151.,147.},15.,39.);
                W.Rod(Lead,{X,151.,347.},{X,34.,395.},9.);
                W.Post(Indigo,{X,34.,382.},54.,19.);
                W.Post(I%2?Amber:Ice,{X,34.,359.},39.,34.);
                W.Post(Brass,{X,34.,342.},47.,4.);
                W.Lamp({X,34.,306.},I%2?FLinearColor(1.f,.57f,.28f):FLinearColor(.28f,.66f,1.f),1490.f,557.f);
            }
            W.Box(Indigo,{83600.,-1500.,-57.},{7800.,304.,112.});
            W.Box(Lead,{83600.,-1500.,-5.},{7800.,304.,10.});
            W.Box(Carbon,{83600.,-1500.,343.},{7800.,336.,19.});
            W.Box(Copper,{83600.,-1638.,78.},{7800.,22.,156.});
            W.Box(Brass,{83600.,-1584.,.22},{7800.,4.,.33});
            W.Box(Brass,{83600.,-1416.,.22},{7800.,4.,.33});
            for(double S:{-1.,1.}){
                W.Box(Indigo,{83600.+3887.*S,-1500.,168.},{15.,312.,336.});
                for(double D:{82200.,85000.}){
                    W.Box(Pine,{D,-1358.,51.},{600.,15.,102.});
                    W.Box(Copper,{D,-1358.,105.},{600.,21.,6.});
                    W.Box(Lead,{D+S*151.,-1358.,161.},{8.,21.,322.});
                }
            }
            for(int I=0;I<26;++I){
                const double X=79850.+300.*I;
                W.Box(Carbon,{X,-1641.,164.},{23.,18.,328.});
                W.Box(Lead,{X,-1498.,320.},{31.,321.,31.});
                W.Rod(Copper,{X,-1636.,265.},{X,-1589.,314.},13.);
                W.Box(Tile,{X,-1500.,.16},{6.,278.,.25});
                if(I%2==0)W.Box(I%3?Ice:Amber,{X,-1498.,302.},{9.,127.,5.});
                if(I%4==0)W.Lamp({X,-1498.,251.},{.44f,.8f,.91f},1127.f,583.f);
            }
            W.Base=Horizon;
            W.Box(Water,{84774.,-58.,-221.},{11000.,7218.,152.});
            for(int I=0;I<10;++I){
                const double X=79683.+987.*I;
                for(double S:{-1.,1.}){
                    const double Y=S*2360.,H=1551.+std::fmod(I*807.+342.*S+751.,2241.);
                    const double Front=Y-402.*S;
                    W.Box(Indigo,{X,Y,H*.5-90.},{969.,798.,H+180.});
                    W.Box(Lead,{X-168.,Y+186.*S,H},{507.,581.,H*.44});
                    W.Box(Sea,{X+129.,Y+880.*S,H*.82},{825.,1060.,H*1.93});
                    W.Box(S>0.?Rust:Navy,{X+181.,Front,H*.5},{113.,37.,H});
                    W.Box(S>0.?Amber:Ice,{X+183.,Front-24.*S,H*.5},{18.,18.,H*.85});
                    for(int J=0;J<6;++J){
                        const double Z=(J+1)*H/7.;
                        W.Box(I%3==J%4?Stone:Tile,{X-120.,Front-7.*S,Z},{482.,24.,77.});
                        W.Box((I+J)%7?Mist:Gold,{X-130.,Front-21.*S,Z},{438.,4.,19.});
                    }
                    W.Post(Carbon,{X,Y,H*1.21},12.,212.);
                    W.Add(Lamp,Vermilion,{X,Y,H*1.21+114.},{19.,19.,27.},FRotator::ZeroRotator,Cylinder);
                }
            }
        }

        static void Shop(Workshop& W,int I)
        {
            W.Offset={Centres[I],0.,0.};
            W.Base=Interior;
            const Tone Trim=Brands[I],Accent=Lights[I];
            W.Box(Indigo,{0.,-746.,-65.},{2200.,1200.,117.});
            W.Box(Floors[I],{0.,-746.,-5.},{2200.,1200.,10.});
            W.Box(Carbon,{0.,-744.,388.},{2200.,1216.,29.});
            W.Box(Trim,{0.,-159.,327.},{2200.,26.,153.});
            W.Box(Brass,{0.,-144.,254.},{2198.,17.,8.});
            W.Box(Trim,{0.,-1269.,312.},{2200.,27.,133.});
            W.Box(Lead,{0.,-593.,490.},{2198.,855.,173.});
            W.Box(Indigo,{0.,-726.,1054.},{1967.,928.,1057.});
            W.Box(Carbon,{0.,-701.,1618.},{1406.,663.,127.});
            W.Box(Copper,{0.,-237.,1528.},{1950.,33.,19.});
            W.Post(Lead,{71.,-711.,1741.},55.,267.);
            W.Post(Amber,{71.,-711.,1872.},37.,25.);
            for(double S:{-1.,1.}){
                W.Box(Trim,{S*1086.,-750.,189.},{21.,1203.,378.});
                W.Box(Brass,{S*1068.,-602.,113.},{8.,823.,8.});
                W.Box(Trim,{S*603.,-162.,53.},{994.,32.,106.});
                W.Box(Gold,{S*603.,-161.,105.},{994.,38.,6.});
                W.Pane(Interior,{S*603.,-162.,177.},{994.,1.4,144.});
                W.Box(Lead,{S*603.,-162.,212.},{994.,12.,4.});
                W.Box(Brass,{S*113.,-163.,128.},{14.,32.,256.});
                W.Box(Trim,{S*603.,-1269.,189.},{994.,19.,378.});
                W.Box(Lead,{S*603.,-1351.,157.},{994.,15.,314.});
                W.Box(Copper,{S*115.,-1191.,129.},{18.,341.,258.});
                W.Box(Carbon,{S*113.,-1306.,264.},{16.,101.,31.});
                W.Box(Gold,{S*104.,-1288.,127.},{5.,64.,254.});
                W.Box(Trim,{S*602.,-1186.,257.},{993.,107.,109.});
                W.Box(Accent,{S*602.,-1127.,209.},{987.,11.,7.});
                W.Box(Brass,{S*74.,-744.,.24},{5.,1191.,.31});
                W.Box(Brass,{S*569.,-930.,.19},{925.,4.,.31});
                for(int J=0;J<6;++J){
                    const double X=S*(191.+163.*J);
                    W.Box(Lead,{X,-159.,174.},{9.,23.,151.});
                    W.Box(Brass,{X,-146.,176.},{4.,7.,148.});
                    W.Box(Accent,{X,-143.,296.},{115.,14.,13.});
                    W.Box(Copper,{X,-150.,385.},{151.,23.,14.});
                    W.Box(Stone,{X,-1074.,.14},{6.,333.,.22});
                    for(int K=0;K<4;++K){
                        const double Z=670.+212.*K;
                        W.Box(Trim,{X,-237.,Z},{153.,85.,189.});
                        W.Box(Lead,{X,-188.,Z},{126.,15.,149.});
                        W.Box((K*3+I+J)%5?Tile:Accent,{X,-177.,Z},{111.,9.,119.});
                        W.Box(Indigo,{X,-167.,Z+7.},{117.,13.,6.});
                    }
                }
            }
            for(int J=-10;J<=10;++J){
                W.Box(I==1?Walnut:Sea,{100.*J,-603.,.09},{1.75,831.,.15});
                if(J%4==0){
                    W.Box(Trim,{J*100.,-613.,357.},{21.,917.,37.});
                    W.Box(Cream,{J*100.,-624.,335.},{8.,633.,7.});
                }
            }
            W.Box(Walnut,{0.,-134.,333.},{726.,55.,127.});
            W.Box(Brass,{0.,-99.,333.},{704.,18.,108.});
            W.Box(Trim,{0.,-85.,333.},{681.,12.,94.});
            W.Label(Interior,{0.,-76.,333.},Names[I],64.f,90.,I==0?FColor(255,244,213):FColor(255,197,107));
            W.Label(Interior,{0.,-186.,281.},TEXT("QUAYSIDE"),23.f);
            W.Label(Interior,{0.,-1248.,278.},TEXT("NIGHT LANE"),25.f,90.);
            W.Label(Interior,{0.,-1371.,255.},Names[I],24.f);
            for(int J=-5;J<=5;++J){
                W.Box(J%2?Trim:Floors[I],{59.*J,-43.,264.},{59.,198.,13.},FRotator(0.,0.,7.));
                W.Box(Brass,{59.*J,53.,251.},{59.,7.,9.});
            }
            W.Box(Pearl,{0.,-38.,243.},{584.,111.,5.});
            W.Lamp({0.,-89.,224.},I==0?FLinearColor(.52f,.98f,.82f):FLinearColor(1.f,.61f,.29f),1432.f,417.f);
            W.Lamp({0.,-560.,304.},{.93f,.85f,.78f},4068.f,756.f);
            W.Lamp({0.,-1206.,229.},{.54f,.81f,.95f},722.f,253.f);
            W.Offset=FVector::ZeroVector;
        }

        static void Counter(Workshop& W,int I)
        {
            W.Offset={Stations[I],-1088.,0.};
            W.Base=Machines;
            const int ShopIndex=I/2;
            const Tone Trim=Brands[ShopIndex],Accent=Lights[ShopIndex];
            W.Box(Trim,{0.,32.,42.},{286.,43.,84.});
            W.Box(Gold,{0.,55.,13.},{284.,4.,5.});
            W.Box(I<2?Cream:I<4?Walnut:Tile,{0.,29.,88.},{292.,56.,9.});
            W.Box(Brass,{0.,58.,87.},{292.,3.,6.});
            for(int J=-3;J<=3;++J){
                W.Box(J%2?Lead:Trim,{39.*J,56.,49.},{34.,3.,49.});
                W.Box(Brass,{39.*J,59.,66.},{13.,3.,2.3});
            }
            for(double S:{-1.,1.}){
                W.Post(Brass,{151.*S,49.,97.},7.,194.);
                W.Rod(Brass,{151.*S,49.,191.},{126.*S,49.,222.},7.);
                W.Box(Trim,{289.*S,-125.,130.},{211.,71.,260.});
                for(int K=0;K<4;++K){
                    W.Box(Accent,{289.*S,-86.,43.+59.*K},{212.,11.,4.});
                    for(int M=0;M<5;++M){
                        const double X=(207.+38.*M)*S,Z=45.+59.*K;
                        if(ShopIndex==0){
                            W.Post((K+M)%2?Cream:Celadon,{X,-85.,Z+13.},26.,26.);
                            W.Post(Copper,{X,-85.,Z+28.},27.,4.);
                        }else if(ShopIndex==1){
                            W.Box(M%2?Oak:Cedar,{X,-84.,Z+18.},{23.,28.,36.});
                            W.Box(Cream,{X,-68.,Z+19.},{14.,4.,7.});
                        }else{
                            W.Post(Cream,{X,-86.,Z+21.},17.,42.);
                            W.Post((M+K)%2?Rust:Navy,{X,-86.,Z+19.},18.,6.);
                        }
                    }
                }
            }
            W.Box(Trim,{0.,49.,221.},{257.,25.,19.});
            W.Box(Accent,{0.,49.,210.},{248.,15.,4.});
            W.Lamp({-31.,133.,195.},I==4?FLinearColor(.71f,.89f,1.f):FLinearColor(1.f,.748f,.51f),489.f,261.f);
            if(I%2==0){
                const TCHAR* Caption=I==0?TEXT("G. FORD   /   BREAKFAST"):I==2?
                    TEXT("L. WARD   /   TUNING"):TEXT("R. WARD   /   SURVEY");
                W.Box(Trim,{-48.,59.,54.},{158.,5.,26.});
                W.Label(Machines,{-48.,63.,54.},Caption,10.1f,90.);
                W.Box(Cream,{-68.,28.,93.9},{51.,34.,2.4},FRotator(0.,-8.,0.));
                for(int J=0;J<4;++J)
                    W.Box(Lead,{-68.,22.+5.*J,95.33},{32.-4.*J,1.,.41},FRotator(0.,-8.,0.));
                W.Rod(Copper,{-48.,11.,96.},{-43.,42.,96.},1.9);
                W.Post(Celadon,{-111.,21.,100.},18.,15.);
                W.Post(Walnut,{-111.,21.,107.6},16.,1.);
                W.Coin(Machines,Celadon,{-102.,21.,101.},9.,1.6);
            }
            W.Offset=FVector::ZeroVector;
        }

        static void Breakfast(Workshop& W)
        {
            W.Offset={Stations[0],-1088.,0.};
            W.Base=Machines;
            W.Post(Lead,{107.,25.,94.},51.,3.);
            W.Post(Cream,{107.,25.,96.},46.,3.);
            W.Add(Plated,Porcelain,{106.,23.,100.},{34.,29.,8.},FRotator::ZeroRotator,Ball);
            W.Add(Plated,Gold,{105.,24.,104.},{14.,15.,7.},FRotator::ZeroRotator,Ball);
            W.Add(Plated,Oak,{121.,32.,105.},{12.,19.,5.},FRotator(0.,24.,8.));
            W.Offset={Stations[1],-1088.,0.};
            W.Box(Lead,{0.,-27.,126.},{171.,47.,83.});
            W.Box(Sea,{0.,-2.,133.},{167.,5.,59.});
            W.Post(Copper,{-101.,23.,125.},39.,72.);
            W.Post(Brass,{-101.,23.,156.},43.,7.);
            W.Post(Zinc,{-101.,23.,163.},33.,7.);
            W.Rod(Copper,{-104.,23.,165.},{-104.,23.,183.},7.);
            W.Rod(Copper,{-104.,23.,183.},{-61.,23.,183.},7.);
            W.Rod(Brass,{-61.,23.,183.},{-61.,23.,165.},5.);
            W.Coin(Machines,Brass,{-101.,45.,136.},24.,7.);
            W.Coin(Machines,Cream,{-101.,49.,136.},21.,2.);
            W.Rod(Carbon,{-101.,51.,136.},{-97.,51.,144.},1.6);
            W.Coin(Machines,Lead,{105.,30.,135.},55.,38.);
            W.Coin(Machines,Brass,{105.,50.,135.},47.,4.);
            W.Coin(Machines,Cream,{105.,53.,135.},43.,3.);
            W.Label(Machines,{105.,57.,100.},TEXT("STEAM"),8.7f,90.);
            for(int K=0;K<12;++K){
                const double A=K*.5235987756;
                W.Box(K>9?Vermilion:Lead,{105.+18.*std::cos(A),55.,135.+18.*std::sin(A)},
                      {4.,1.,1.},FRotator(K*30.,0.,0.));
            }
            W.Parts[ClockHand]->SetRelativeLocation(W.Offset+FVector(105.,56.,135.));
            W.Post(Indigo,{0.,21.,97.},69.,9.);
            W.Post(Copper,{0.,21.,125.},63.,47.);
            W.Post(Brass,{0.,21.,115.},67.,5.);
            W.Post(Brass,{0.,21.,147.},68.,7.);
            W.Orb(Copper,{0.,21.,151.},{68.,68.,14.});
            W.Post(Walnut,{0.,21.,162.},13.,10.);
            for(double S:{-1.,1.}){
                W.Box(Walnut,{S*42.,21.,137.},{26.,11.,8.});
                W.Post(Brass,{S*34.,21.,137.},6.,13.);
            }
            W.Box(Indigo,{0.,58.,98.},{149.,8.,45.});
            W.Box(Copper,{0.,64.,120.},{151.,6.,5.});
            for(int J=0;J<3;++J){
                const double X=47.*(J-1);
                W.Coin(Machines,Lead,{X,63.,98.},26.,5.);
                W.Coin(Machines,Brass,{X,66.,98.},23.,4.);
                W.Coin(Machines,Sea,{X,69.,98.},19.,3.);
                W.Label(Machines,{X,72.,98.},Marks[J],9.4f,90.);
                W.Add(Group(FirstLever+J),Mint,{X,69.,114.},{25.,2.,4.});
            }
            W.Label(Machines,{0.,63.,220.},TEXT("STEAM   /   FIRST LIGHT"),12.4f,90.);
            W.Parts[Pot]->SetRelativeLocation(W.Offset+FVector(0.,21.,106.));
            CookerGlow=W.Lamp({0.,59.,128.},{1.f,.39f,.13f},141.f,115.f);
            W.Offset=FVector::ZeroVector;
            W.Add(ClockHand,Rust,{8.,0.,0.},{19.,1.4,1.8});
            W.Add(Pot,Amber,{0.,0.,0.},{65.,65.,4.},FRotator::ZeroRotator,Cylinder);
            for(int J=0;J<2;++J){
                const Group Steam=J?VaporB:VaporA;
                for(int K=0;K<4;++K)
                    W.Pane(Steam,{3.1*std::cos(1.77*K),1.3*std::sin(K*2.1),4.1*K},
                           {7.+K*2.,7.+K*2.,13.+K*1.8},true);
            }
        }

        static void Upright(Workshop& W)
        {
            W.Offset={Stations[3],-1101.,0.};
            W.Base=Machines;
            W.Box(Walnut,{0.,-24.,98.},{211.,56.,187.});
            W.Box(Oak,{0.,4.,135.},{201.,5.,83.});
            W.Box(Carbon,{0.,9.,135.},{191.,5.,78.});
            W.Box(Cedar,{0.,5.,186.},{218.,105.,11.},FRotator(0.,0.,-11.));
            W.Box(Brass,{0.,53.,195.},{214.,6.,6.});
            W.Box(Walnut,{0.,42.,91.},{212.,69.,9.});
            W.Box(Gold,{0.,77.,89.},{214.,4.,3.});
            for(double S:{-1.,1.}){
                W.Box(Cedar,{S*102.,31.,138.},{11.,65.,101.});
                W.Box(Brass,{S*96.,31.,137.},{3.,67.,98.});
                W.Post(Copper,{S*79.,54.,49.},18.,79.);
                W.Coin(Machines,Gold,{S*102.,65.,148.},7.,2.);
            }
            // An exposed action. Each group moves one long key, a jack,
            // and the felt hammer aligned over it. The short keys stay still.
            for(int J=-13;J<=13;++J){
                const double X=J*6.9;
                W.Rod(J%4?Brass:Copper,{X-2.,13.,101.},{X+2.,13.,173.},.97);
                W.Coin(Machines,Silver,{X,15.,169.},3.3,4.);
                const bool Active=J==-8||J==0||J==8;
                const int K=(J+8)/8;
                if(Active){
                    const Group Key=Group(FirstKey+K);
                    W.Parts[Key]->SetRelativeLocation(W.Offset+FVector(X,24.,100.));
                    W.Label(Machines,{X,81.,79.},Marks[K],10.9f,90.);
                    W.Box(Burgundy,{X,76.,79.},{36.,8.,19.});
                }else{
                    W.Box(Cream,{X,48.,101.},{6.51,49.,8.});
                    W.Box(Oak,{X,23.,123.},{2.7,4.,42.});
                    W.Orb(Stone,{X,21.,147.},{5.8,12.,13.});
                }
                if((J+14)%7!=2&&(J+14)%7!=6&&J<13)
                    W.Box(Ebony,{X+3.46,39.,108.},{4.1,29.,8.});
            }
            W.Box(Burgundy,{0.,37.,156.},{189.,4.,3.});
            W.Box(Copper,{0.,37.,120.},{191.,3.,3.});
            W.Label(Machines,{0.,64.,220.},TEXT("WARD   /   OPEN ACTION"),13.6f,90.);
            W.Offset=FVector::ZeroVector;
            for(int K=0;K<3;++K){
                const Group Key=Group(FirstKey+K);
                W.Add(Key,Pearl,{0.,24.,1.},{6.51,49.,8.});
                W.Add(Key,Gold,{0.,-1.,23.},{2.7,4.,42.});
                W.Add(Key,Cream,{0.,-3.,47.},{5.8,12.,13.},FRotator::ZeroRotator,Ball);
                W.Add(Key,Amber,{0.,48.,1.},{6.3,1.6,3.});
            }
        }

        static void Table(Workshop& W)
        {
            W.Base=Machines;
            W.Offset={Stations[5],-1082.,0.};
            W.Box(Navy,{0.,4.,149.},{207.,51.,118.});
            W.Box(Lead,{0.,31.,149.},{199.,6.,109.});
            W.Box(Celadon,{0.,35.,149.},{189.,3.,97.});
            W.Box(Brass,{0.,45.,152.},{183.,2.,2.});
            W.Box(Brass,{0.,45.,152.},{2.,2.,93.});
            for(int J=-4;J<=4;++J){
                W.Box(Mist,{J*19.,38.,149.},{1.2,1.2,97.});
                W.Box(Mist,{0.,38.,149.+J*10.},{184.,1.2,.85});
            }
            for(int K=0;K<3;++K){
                const double X=56.*(K-1);
                W.Box(Navy,{X,56.,106.},{55.,5.,18.});
                W.Label(Machines,{X,59.,106.},Directions[K],7.6f,90.);
                W.Add(Group(FirstGlass+K),Amber,{X,58.,94.},{52.,4.,4.});
            }
            W.Box(Indigo,{-17.,41.,158.},{92.,2.,2.});
            W.Box(Indigo,{-62.,41.,140.},{2.,2.,38.});
            W.Box(Indigo,{34.,41.,142.},{2.,2.,34.});
            W.Box(Indigo,{2.,41.,125.},{66.,2.,2.});
            W.Box(Indigo,{-44.,41.,124.},{36.,2.,2.});
            W.Box(Indigo,{-5.,41.,139.},{2.,2.,37.});
            W.Label(Machines,{0.,64.,220.},TEXT("FIELD OFFICE    /    GLASS"),12.5f,90.);
            W.Offset=FVector::ZeroVector;
            W.Base=Registration;
            W.Pane(Registration,{0.,1.,0.},{121.,1.,86.});
            for(double S:{-1.,1.}){
                W.Box(Copper,{S*61.,0.,0.},{3.,2.,86.});
                W.Box(Brass,{0.,0.,S*42.},{123.,2.,2.});
                W.Box(Rust,{S*47.,3.,29.},{12.,1.,2.});
                W.Box(Rust,{S*47.,3.,29.},{2.,1.,12.});
            }
            W.Box(Cream,{-11.,4.,9.},{69.,2.,2.});
            W.Box(Cream,{-45.,4.,-5.},{2.,2.,29.});
            W.Box(Cream,{-21.,4.,-18.},{49.,2.,2.});
            W.Box(Cream,{23.,4.,-2.},{2.,2.,24.});
            W.Rod(Cream,{23.,4.,-14.},{38.,4.,-3.},1.9);
            W.Base=Machines;
        }
        static void Courier(Workshop& W)
        {
            W.Base=Machines;
            W.Offset={Stations[6],-211.,0.};
            W.Box(Indigo,{0.,0.,126.},{174.,31.,135.});
            W.Box(Pine,{0.,17.,136.},{167.,6.,105.});
            W.Box(Sea,{0.,21.,137.},{153.,5.,65.});
            W.Box(Gold,{0.,18.,170.},{158.,17.,4.});
            W.Label(Machines,{0.,24.,184.},TEXT("CYCLE DISPATCH"),13.5f,90.);
            W.Box(Brass,{0.,34.,105.},{168.,57.,7.});
            W.Box(Carbon,{0.,32.,197.},{197.,119.,11.});
            W.Box(Mint,{0.,71.,189.},{178.,7.,5.});
            for(double S:{-1.,1.}){
                W.Box(Lead,{S*78.,42.,97.},{11.,13.,194.});
                W.Rod(Oak,{S*75.,42.,171.},{S*75.,86.,192.},5.);
                W.Coin(Machines,Lead,{S*67.,27.,145.},12.,6.);
            }
            W.Add(ParcelOne,Brass,{0.,42.,128.},{41.,41.,39.},FRotator::ZeroRotator,Cylinder);
            for(int J=0;J<3;++J)
                W.Add(ParcelOne,Copper,{0.,42.,114.+14.*J},{43.,43.,4.},FRotator::ZeroRotator,Cylinder);
            W.Add(ParcelOne,Indigo,{0.,42.,149.},{43.,43.,5.},FRotator::ZeroRotator,Cylinder);
            W.Add(ParcelOne,Lead,{0.,42.,154.},{18.,6.,6.});
            W.Label(ParcelOne,{0.,68.,128.},TEXT("HOT BOX"),6.7f,90.,FColor(67,36,20));
            for(double S:{-1.,1.}){
                W.Add(ParcelTwo,Lead,{S*26.,42.,117.},{39.,39.,18.},FRotator::ZeroRotator,Cylinder);
                W.Add(ParcelTwo,Silver,{S*26.,42.,127.},{41.,41.,4.},FRotator::ZeroRotator,Cylinder);
                W.Add(ParcelTwo,Carbon,{S*26.,42.,130.},{37.,37.,1.},FRotator::ZeroRotator,Cylinder);
            }
            W.Label(ParcelTwo,{0.,28.,153.},TEXT("RETURNED"),11.4f,90.);
            W.Offset={Stations[6]-183.,-187.,0.};
            for(double S:{-1.,1.}){
                const double X=57.*S;
                W.Coin(Machines,Lead,{X,0.,38.},11.,13.);
                for(int J=0;J<24;++J){
                    const double A=J*.2617993878,B=A+.2617993878;
                    const FVector U(X+35.*std::cos(A),0.,38.+35.*std::sin(A));
                    const FVector V(X+35.*std::cos(B),0.,38.+35.*std::sin(B));
                    W.Rod(Carbon,U,V,5.7);
                    if(J%2==0)W.Rod(Silver,{X,1.,38.},U,.87);
                }
                W.Rod(Copper,{X,6.,38.},{X*.77,6.,84.},5.);
            }
            W.Rod(Jade,{-57.,6.,38.},{-8.,6.,34.},5.);
            W.Rod(Jade,{-57.,6.,38.},{-19.,6.,83.},5.);
            W.Rod(Jade,{-8.,6.,34.},{-23.,6.,92.},6.);
            W.Rod(Copper,{-19.,6.,83.},{44.,6.,84.},5.);
            W.Rod(Jade,{-8.,6.,34.},{44.,6.,84.},6.);
            W.Rod(Brass,{44.,6.,84.},{39.,6.,109.},5.);
            W.Rod(Carbon,{39.,-19.,109.},{39.,29.,109.},4.);
            W.Orb(Walnut,{-24.,6.,93.},{27.,18.,8.});
            W.Coin(Machines,Silver,{-8.,10.,34.},22.,4.);
            W.Coin(Machines,Lead,{-8.,13.,34.},16.,3.);
            W.Box(Oak,{-59.,0.,87.},{47.,41.,21.});
            W.Box(Brass,{-59.,0.,97.},{49.,43.,4.});
            W.Offset=FVector::ZeroVector;
        }
        static void Gate(Workshop& W)
        {
            W.Offset={Stations[7],-214.,0.};
            W.Base=Machines;
            W.Box(Lead,{0.,-17.,121.},{384.,16.,242.});
            W.Box(Navy,{0.,0.,145.},{257.,27.,143.});
            W.Box(Brass,{0.,17.,144.},{249.,9.,137.});
            W.Box(Carbon,{0.,23.,144.},{244.,7.,131.});
            W.Label(Machines,{0.,30.,193.},TEXT("NIGHT GATE"),20.f,90.);
            W.Box(Lead,{0.,27.,174.},{222.,3.,4.});
            W.Box(Lead,{0.,27.,131.},{222.,3.,4.});
            for(double S:{-1.,1.}){
                W.Post(Copper,{S*161.,2.,133.},27.,266.);
                W.Post(Brass,{S*161.,2.,258.},38.,17.);
                W.Post(Amber,{S*161.,2.,289.},23.,43.);
                W.Post(Lead,{S*161.,2.,317.},37.,13.);
                W.Box(Indigo,{S*135.,38.,81.},{14.,12.,162.});
            }
            W.Box(Carbon,{0.,12.,236.},{366.,118.,11.});
            W.Box(Amber,{0.,68.,228.},{349.,7.,8.});
            W.Lamp({0.,99.,191.},{.49f,.68f,1.f},582.f,308.f);
            const TCHAR* Route[]={TEXT("NO SERVICE"),TEXT("PUBLIC LINE"),TEXT("NIGHT CREW"),
                                  TEXT("REPAIRS"),TEXT("SECOND CIRCUIT")};
            const TCHAR* Order[]={TEXT("PUBLIC WALK"),TEXT("NIGHT KEY"),TEXT("ROOMS SEALED"),TEXT("SHARED WATCH")};
            const Tone Glow[]={Stone,Mint,Ice,Vermilion,Gold};
            for(int J=0;J<5;++J){
                const Group G=Group(Awaiting+J);
                W.Label(G,{0.,31.,152.},Route[J],17.3f,90.);
                W.Add(G,Glow[J],{-108.,32.,152.},{9.,6.,9.},FRotator::ZeroRotator,Ball);
                W.Add(G,Glow[J],{108.,32.,152.},{9.,6.,9.},FRotator::ZeroRotator,Ball);
                if(J<4){
                    const Group Record=J==3?LastOrder:Group(FirstOrder+J);
                    W.Label(Record,{0.,32.,105.},Order[J],16.f,90.);
                    W.Add(Record,Glow[J+1],{0.,30.,91.},{197.,5.,4.});
                }
            }
            W.Offset=FVector::ZeroVector;
        }

        // Ruth carries the tools of a surveyor. The plan and brass compass
        // follow the wrist joints while she gestures toward the glass.
        static void Surveyor(Workshop& W)
        {
            W.Base=Ruth;
            for(double S:{-1.,1.}){
                const double X=9.6*S,Y=S*3.3;
                W.Limb(Indigo,{S*9.,.5,91.},{X,3.+Y,47.},16.,17.,12.);
                W.Limb(Navy,{X,3.+Y,47.},{X,Y,11.},13.,15.,11.);
                W.Orb(Indigo,{X,3.+Y,47.},{14.,14.,14.});
                W.Orb(Walnut,{X,Y,13.},{15.,15.,20.});
                W.Orb(Walnut,{X,Y+4.,7.5},{14.,26.,14.});
                W.Orb(Carbon,{X,Y+4.,2.8},{14.6,27.,5.6});
                W.Limb(Chestnut,{S*17.,2.3,136.},{S*22.,4.,111.},14.3,15.2,15.);
                W.Orb(Chestnut,{S*17.,3.,134.},{16.5,16.7,17.9});
                W.Orb(Chestnut,{S*22.,4.,111.},{13.,14.,15.});
                W.Limb(Oak,{S*12.7,11.8,138.},{S*2.5,17.,112.5},7.3,4.6,3.);
                W.Orb(Ochre,{S*21.,6.,119.},{14.4,14.9,5.1},FRotator(11.*S,0.,6.));
            }
            W.Orb(Navy,{0.,-1.,91.},{38.,28.,32.});
            W.Orb(Chestnut,{0.,1.,95.},{45.,31.,41.});
            W.Orb(Chestnut,{0.,2.,115.},{38.,28.,46.});
            W.Orb(Chestnut,{0.,3.,129.},{41.,28.,31.});
            W.Orb(Chestnut,{0.,3.,135.},{45.,23.,18.});
            W.Orb(Umber,{0.,3.,146.},{13.,14.,18.});
            W.Orb(Cream,{0.,12.,127.},{14.,11.,29.});
            W.Orb(Jade,{0.,5.,141.},{25.,23.,12.},FRotator(-11.,0.,5.));
            W.Limb(Celadon,{-3.,15.,142.},{7.,17.,121.},7.5,5.,3.);
            W.Limb(Jade,{-3.,15.,142.},{-7.,17.,131.},5.,4.,2.);
            W.Orb(Gold,{-3.,16.,140.},{6.,3.,5.});
            W.Limb(Tan,{-16.,11.,135.},{17.,15.,94.},5.,5.,3.);
            W.Box(Walnut,{17.,14.,91.},{18.,11.,19.},FRotator(7.,0.,0.));
            W.Box(Brass,{17.,20.,93.},{3.,2.,6.});
            W.Box(Navy,{-11.,15.,115.},{11.,4.,6.});
            W.Label(Ruth,{-11.,17.5,115.},TEXT("WARD"),2.5f,90.);
            for(int J=0;J<4;++J)W.Orb(Brass,{1.,17.,87.+7.*J},{2.1,2.8,2.1});
            W.Base=RuthHead;
            W.Orb(Umber,{0.,1.6,13.2},{16.1,19.4,21.4});
            W.Orb(Umber,{0.,5.2,7.4},{14.2,11.3,12.7},FRotator(0.,0.,-12.));
            W.Orb(Umber,{0.,8.5,3.7},{6.1,4.45,4.2});
            W.Orb(Umber,{0.,8.9,6.2},{8.3,4.6,6.1});
            W.Limb(Umber,{0.,10.1,13.1},{0.,12.1,9.4},2.3,2.2,1.1);
            W.Orb(Umber,{0.,12.2,9.3},{3.4,3.,2.5});
            W.Orb(Ebony,{0.,-3.1,15.2},{18.,16.3,20.3});
            W.Orb(Ebony,{0.,-2.1,20.3},{17.3,18.1,10.5});
            W.Orb(Ebony,{0.,-10.4,19.3},{13.6,12.5,14.3});
            for(int J=0;J<24;++J){
                const double A=J*.2617993878;
                W.Orb(J%3?Ebony:Walnut,{8.*std::cos(A),8.23*std::sin(A),19.3+1.42*std::sin(2.*A)},
                      {4.2,4.1,5.5},FRotator(J%2?22.:-19.,0.,9.));
            }
            for(double S:{-1.,1.}){
                W.Orb(Umber,{7.6*S,1.7,10.2},{2.9,4.6,5.8});
                W.Orb(Copper,{7.7*S,2.7,7.4},{1.8,1.5,2.2});
                W.Orb(Umber,{3.46*S,8.2,9.6},{6.7,5.1,6.6});
                W.Orb(Umber,{1.67*S,11.5,8.87},{2.,2.2,1.7});
                W.Orb(Mahogany,{1.32*S,12.49,8.5},{1.1,.51,.46});
                W.Limb(Burgundy,{.29*S,11.1,6.4},{2.73*S,10.34,6.04+.21*S},1.1,.82,.73);
                const double X=3.36*S;
                W.Orb(Mahogany,{X,10.1,12.5},{4.7,1.6,2.5});
                W.Orb(Cream,{X,10.77,12.5},{3.5,.97,1.31},FRotator(S*7.,0.,0.));
                W.Orb(Ebony,{X,11.11,12.5},{1.32,.65,1.23});
                W.Orb(Pearl,{X-.21,11.41,12.79},{.23,.13,.23});
                W.Limb(Ebony,{1.35*S,10.82,14.27},{4.57*S,10.19,14.87},.81,.63,.6);
                W.Limb(Ebony,{4.57*S,10.19,14.87},{5.98*S,9.13,14.3},.52,.69,.41);
                W.Add(RuthBlink,Umber,{X,11.42,12.5},{3.94,.94,1.95},FRotator(S*7.,0.,0.),Ball);
                W.Add(RuthBlink,Ebony,{X,11.89,12.39},{3.16,.3,.32},FRotator(S*7.,0.,0.),Ball);
                for(int K=0;K<18;++K){
                    const double A=K*.3490658504,B=A+.3490658504;
                    W.Rod(Brass,{X+2.94*std::cos(A),12.23,12.24+2.39*std::sin(A)},
                                {X+2.94*std::cos(B),12.23,12.24+2.39*std::sin(B)},.28);
                }
                W.Rod(Brass,{6.27*S,12.23,12.61},{8.41*S,2.32,12.65},.32);
                W.Rod(Ebony,{7.83*S,4.11,12.67},{8.36*S,1.21,11.96},.71);
            }
            W.Orb(Coral,{0.,10.92,5.66},{4.39,1.04,.9});
            W.Orb(Ebony,{0.,11.27,6.07},{4.89,.56,.23});
            W.Rod(Brass,{-1.1,12.23,13.54},{1.1,12.23,13.54},.37);
            W.Base=RuthHands;
            for(double S:{-1.,1.}){
                W.Limb(Chestnut,{22.*S,0.,0.},{18.1*S,16.,3.*S},12.,13.,10.);
                W.Orb(Tan,{18.*S,16.,3.*S},{12.3,9.4,12.2});
                W.Limb(Umber,{18.*S,18.,3.*S},{14.9*S,26.,3.*S},7.7,6.3,4.);
                for(int J=0;J<4;++J){
                    const double X=15.*S+(J-1.5)*1.79;
                    W.Limb(Umber,{X,25.,3.*S},{X-S*1.9,30.8-.48*J,3.*S-2.},1.7,1.8,1.6);
                }
                W.Limb(Umber,{14.*S,22.,3.*S+1.4},{10.3*S,26.,3.*S+3.},2.5,2.7,1.63);
            }
            W.Rod(Brass,{13.,27.,-2.},{19.,27.,21.},1.44);
            W.Rod(Brass,{19.,27.,21.},{25.,29.,-2.},1.44);
            W.Coin(RuthHands,Copper,{19.,27.,21.},4.4,2.1);
            W.Post(Cream,{-14.,26.,5.},6.2,29.);
            W.Post(Indigo,{-14.,26.,1.},6.63,3.1);
        }
        static void Staff(Workshop& W)
        {
            W.Offset=FVector::ZeroVector;
            for(int I=0;I<3;++I){
                const Group Body=Crew[I],Head=Group(Body+1),Blink=Group(Body+2),Hand=Group(Body+3);
                const double X=Stations[2*I]+29.,Y=-1092.,Height=I==0?139.5:I==1?149.:145.;
                W.Parts[Body]->SetRelativeLocation({X,Y,0.});
                W.Parts[Head]->SetRelativeLocation({X,Y+3.49,Height});
                W.Parts[Blink]->SetRelativeLocation({X,Y+3.49,Height});
                W.Parts[Hand]->SetRelativeLocation({X,Y+4.,I==0?108.:111.});
                if(I==2){Surveyor(W);continue;}
                const int Role=I==0?2:1;
                W.Base=Body;Garments(W,Role);
                W.Base=Head;Portrait(W,Role);
                W.Base=Hand;Hands(W,Role);
            }
        }

        void AnimateStaff(double Time,double Ease,int Site,uint64& Mask)
        {
            for(int I=0;I<3;++I){
                const Group Body=Crew[I],Head=Group(Body+1),Blink=Group(Body+2),Hand=Group(Body+3);
                const double Meet=Site==I*2?1.:0.;
                Look[I]+=(Meet-Look[I])*Ease;
                const double A=Look[I],Phase=Time*(1.44-I*.11)+2.34*I;
                const double Breath=std::sin(Phase),Nod=std::sin(Phase*2.32);
                const double Idle=I==1?22.:I==2?32.:27.;
                const FRotator Gaze(1.4*Breath+I-1.,Idle*(1.-A)+A*9.+1.31*std::cos(Phase*.69),
                                    (1.-A)*17.+4.8+A*2.8*Nod+Breath);
                Nodes[Head]->SetRelativeRotation(Gaze);
                Nodes[Hand]->SetRelativeRotation(FRotator(.83*Breath,1.79*std::cos(Phase),2.-11.8*A+1.7*Nod));
                Mask|=Bit(Body)|Bit(Head)|Bit(Hand);
                if(std::fmod(Time+2.17*I+.6,4.32+.41*I)<.143){
                    Nodes[Blink]->SetRelativeRotation(Gaze);
                    Mask|=Bit(Blink);
                }
            }
        }

    public:
        bool Build(APawn* Owner)
        {
            if(Nodes[Walk])return true;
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
            for(auto& Node:Nodes)Node=NewFrame(Anchor,FVector::ZeroVector);
            Workshop W{Owner,Nodes,{Cube,Column,Globe}};
            W.ChooseGlass();
            Promenade(W);
            for(int I=0;I<3;++I)Shop(W,I);
            for(int I=0;I<6;++I)Counter(W,I);
            Breakfast(W);Upright(W);Table(W);Courier(W);Gate(W);Staff(W);
            for(auto* Node:Nodes)Node->SetVisibility(false,true);
            return true;
        }
        void Hide()
        {
            if(Shown)Show(0);
            Last=-1.;
        }
        void Update(double Time,int Site,int Dial,int Service,int Decision,bool Wet,bool Served,int Side)
        {
            if(!Nodes[Walk]||!std::isfinite(Time)){Hide();return;}
            const bool Cut=Last<0.||Time<Last||Time-Last>1.;
            const double Dt=FMath::Clamp(Time-Last,0.,.15);
            const double Ease=Cut?1.:1.-std::exp(-Dt*12.6);
            const int Selection=FMath::Clamp(Dial,0,2);
            const int Line=Service>=1&&Service<=4?Service:0;
            uint64 Mask=Bit(Walk)|Bit(Interior)|Bit(Machines)|Bit(Horizon)|Bit(Registration)|
                        Bit(ClockHand)|Bit(Pot)|Bit(VaporA)|Bit(VaporB)|Bit(Group(Awaiting+Line));
            if(std::fmod(Time,2.43)<1.14)Mask|=Bit(Lamp);
            if(Wet){
                Mask|=Bit(Rain)|Bit(Puddles);
                Nodes[Rain]->SetRelativeLocation({0.,0.,19.-std::fmod(Time*183.,68.)});
            }
            if(Served)Mask|=Bit(Plated);
            if(Side==1)Mask|=Bit(ParcelOne);
            if(Side==2)Mask|=Bit(ParcelTwo);
            if(Decision>=1&&Decision<=4)
                Mask|=Bit(Decision==4?LastOrder:Group(FirstOrder+Decision-1));
            for(int I=0;I<3;++I){
                if(Site==1+2*I)Prior[I]=Selection;
                else if(Cut)Prior[I]=1;
                Slides[I]+=(Prior[I]-Slides[I])*Ease;
            }
            Mask|=Bit(Group(FirstLever+Prior[0]))|Bit(Group(FirstGlass+Prior[2]));
            Nodes[ClockHand]->SetRelativeRotation(FRotator(151.-61.*Slides[0]+1.7*std::sin(Time*4.7),0.,0.));
            Nodes[Registration]->SetRelativeLocation({Stations[5]+29.*(Slides[2]-1.),-1033.,148.});
            if(CookerGlow)CookerGlow->SetIntensity(float(84.+46.*Slides[0]+6.*std::sin(Time*5.6)));
            for(int K=0;K<3;++K){
                const Group Key=Group(FirstKey+K);
                const double Press=Site==3&&K==Selection?1.:0.;
                Band[K]+=(Press-Band[K])*Ease;
                Nodes[Key]->SetRelativeRotation(FRotator(0.,0.,6.1*Band[K]));
                Mask|=Bit(Key);
            }
            for(int J=0;J<2;++J){
                auto* Puff=Nodes[J?VaporB:VaporA];
                const double Cycle=std::fmod(Time*.52+J*.5,1.);
                const double Width=.25+.98*std::sin(3.1415926536*Cycle);
                Puff->SetRelativeLocation({Stations[1]+7.+9.*Cycle*std::sin(Time*2.7+J*2.1),
                    -1067.+Cycle*5.1,157.+Cycle*(31.+Slides[0]*8.)});
                Puff->SetRelativeScale3D({Width,Width,Width});
            }
            AnimateStaff(Time,Cut?1.:1.-std::exp(-Dt*4.83),Site,Mask);
            Show(Mask);
            Last=Time;
        }
    };
}
