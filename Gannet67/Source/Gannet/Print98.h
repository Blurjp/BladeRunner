#pragma once
#include "Stairs96.h"
#include "Route87.h"

// Rill Baths. Both floors use the quay datum. Route87 supplies the
// pedestrian envelope and lift travel. This scene only renders them.
namespace Print98
{
    inline FVector Origin(){return Causeway94::Origin();}
    inline constexpr double Xs[]={116100.,121700.,117500.,120400.,116100.,119400.,118800.,121700.};
    inline constexpr int Floors[]={0,0,0,0,1,1,0,1};
    inline constexpr double Rise=440.,Shaft=118600.;

    inline void Frame(int Site,bool Clean,FVector& Eye,FVector& Target,float& Fov)
    {
        const int I=FMath::Clamp(Site,0,7);
        const bool Actor=I==0||I==1||I==3||I==4;
        const double H[]={137.,144.,116.,136.,142.,136.,135.,122.};
        const double Range[]={224.,234.,217.,232.,233.,217.,253.,248.};
        const double Shift=Clean?(Actor?24.:0.):.366*Range[I];
        Target=Origin()+FVector(Xs[I]+Shift,I==6?-156.:-1088.,H[I]+Floors[I]*Rise);
        Eye=Target+FVector(Actor?-13.:3.,Range[I],Actor?12.:I==2?56.:I==7?47.:24.);
        Fov=Clean?61.f:84.f;
    }

    class Scene : private Causeway94::Scene
    {
        // The four recent counter batches and the crew slip have separate
        // scene roots at Rill. Reuse their slots for five local notices.
        static constexpr Group DocketFirst=JuneQuestion;
        static_assert(NellCrew-JuneQuestion==4,"Five adjacent notice batches");
        static constexpr Group Clip=Wander,BlankPaper=Repairs,Envelope=Twin;
        static constexpr Group June=Hull,Omar=Leon,Rosa=Arthur,Mae=Grace;
        static constexpr Group Quay=Pier,Hall=Shed,Pool=Exchange,City=Channel,Gloss=Buoys;
        static constexpr Group Steam=Churn,Clock=RoofFan,Car=Hydro0,LandingLight=HydroPointer;
        static constexpr Group FirstDoor=Axle0,Damp=Axle4,Warm=Axle5;
        static constexpr Group PressRoll=Hydro1,Screen=Hydro2,PressHead=VU,Handle=Reverse;
        static constexpr Group PressChoice=Print0,Glass=Line0,Basin=Awaiting;
        static constexpr Group Pump=Cutter,Pawl=PressArm,RosaEyes=Ticket,Slip=Perch,Drum=HeronHead;
        static constexpr Group MaeEyes=Breaker,NeedleUV=Semaphore;
        static constexpr Group Residents[]={June,Omar,Rosa,Mae};
        static constexpr int Speakers[]={0,1,3,4};
        static constexpr const TCHAR* Names[]={TEXT("0   /   NIGHT PRINT"),TEXT("1   /   RILL BATHS")};
        static constexpr const TCHAR* InkNames[]={TEXT("CLEAR"),TEXT("BLUE"),TEXT("BLACK")};
        static constexpr const TCHAR* LayerNames[]={TEXT("FRONT"),TEXT("MIDDLE"),TEXT("BACK")};
        static constexpr const TCHAR* LaneNames[]={TEXT("SHALLOW"),TEXT("CENTER"),TEXT("DEEP")};
        static constexpr Tone Trim[]={Walnut,Pine},Highlight[]={Gold,Mint};
        double Attention[4]{},Settings[3]{1.,1.,1.},PressCycle=0.,PoolCycle=0.;
        int LastMark=-1,LastOrder=-1;
        UTextRenderComponent *Earlier=nullptr,*Receipt=nullptr;
        UPointLightComponent *BlueLight=nullptr,*PoolLight=nullptr;

        static void Rail(Workshop& W,double A,double B,double Y)
        {
            const double X=(A+B)*.5,L=B-A;
            W.Box(Lead,{X,Y,19.},{L,11.,37.});
            W.Box(Copper,{X,Y,65.},{L,6.,6.});
            W.Box(Brass,{X,Y,108.},{L,9.,8.});
            const int Count=1+int(L/179.);
            for(int J=0;J<=Count;++J){
                const double U=A+5.+(L-10.)*J/Count;
                W.Box(Carbon,{U,Y,56.},{8.,12.,110.});
                W.Box(Brass,{U,Y,101.},{12.,13.,9.});
            }
        }

        static void Quayside(Workshop& W)
        {
            W.Base=Quay;
            W.Box(Sea,{119300.,0.,-66.},{8800.,290.,127.});
            W.Box(Copper,{119300.,114.,.27},{8800.,7.,.51});
            W.Box(Brass,{119300.,-121.,.31},{8800.,6.,.52});
            Rail(W,114900.,123700.,149.);
            Rail(W,114900.,115550.,-151.);
            Rail(W,122250.,123700.,-151.);
            W.Box(Lead,{123705.,0.,54.},{8.,296.,108.});
            W.Box(Amber,{123705.,0.,109.},{9.,295.,7.});
            for(int J=0;J<88;++J){
                const double X=114950.+100.*J;
                W.Box(J%8?Tile:Lead,{X,0.,-3.},{99.,288.,6.});
                if(J%2)W.Box(Cream,{X,-103.,.22},{29.,4.,.36});
                if(J%4==0){
                    W.Post(Indigo,{X,-53.,-146.},63.,286.);
                    W.Post(Copper,{X,-53.,-119.},68.,27.);
                }
                const double Y=41.*std::sin(43.*J);
                W.Add(Gloss,Sea,{X,Y,.16},{86.,96.,.27},FRotator(0.,39.*J,0.),Ball);
                W.Add(Gloss,J%3?Mist:Stone,{X+7.,Y,.36},{7.,51.,.3},FRotator(0.,J%2?7.:-4.,0.),Ball);
                for(int K=0;K<3;++K)
                    W.Add(Rain,Mist,{X+25.*(K-1),64.+105.*std::cos(J*19.+K*1.1),91.+std::fmod(J*31.+K*103.,337.)},
                          {.62,.62,19.+2.*K},FRotator(0.,0.,-9.));
            }
            for(int I=0;I<9;++I){
                const double X=115167.+1011.*I;
                W.Post(Carbon,{X,149.,182.},10.,364.);
                W.Post(Copper,{X,149.,132.},13.,27.);
                W.Rod(Lead,{X,149.,331.},{X,37.,404.},8.);
                W.Post(Pine,{X,37.,383.},53.,19.);
                W.Post(I%2?Ice:Amber,{X,37.,355.},43.,37.);
                W.Post(Brass,{X,37.,333.},49.,7.);
                W.Lamp({X,37.,309.},I%2?FLinearColor(.44f,.71f,1.f):FLinearColor(1.f,.69f,.39f),1431.f,487.f);
            }
            W.Base=City;
            W.Box(Water,{121546.,-58.,-221.},{9600.,7218.,152.});
            for(int J=0;J<9;++J){
                const double X=116954.+937.*J,H=1299.+std::fmod(J*719.,2097.);
                W.Box(Indigo,{X,2483.,H*.5-92.},{921.,873.,H+184.});
                W.Box(Sea,{X-161.,3221.,H*.81},{1093.,824.,1.83*H});
                W.Box(Lead,{X+174.,2521.,H},{334.,571.,.73*H});
                W.Box(J%2?Rust:Pine,{X-175.,1997.,H*.5},{107.,106.,H});
                W.Box(J%2?Amber:Ice,{X-173.,1939.,H*.5},{17.,15.,H*.87});
                for(int K=0;K<7;++K){
                    const double Z=H*(.11+.12*K);
                    W.Box(Lead,{X+142.,2017.,Z},{312.,83.,109.});
                    W.Box((K+J)%4?Mist:Gold,{X+142.,1968.,Z},{266.,14.,36.});
                }
                W.Post(Carbon,{X+174.,2521.,H*1.37},17.,186.);
                W.Add(Beacons,Vermilion,{X+174.,2521.,H*1.37+108.},{24.,24.,29.},FRotator::ZeroRotator,Cylinder);
            }
        }

        static void Windows(Workshop& W,double A,double B,bool Upper)
        {
            const double X=.5*(A+B),Span=B-A;
            W.Box(Upper?Jade:Walnut,{X,-163.,51.},{Span,31.,102.});
            W.Box(Upper?Cream:Brass,{X,-164.,102.},{Span,45.,9.});
            W.Pane(Hall,{X,-167.,178.},{Span,2.,146.});
            W.Box(Lead,{X,-168.,208.},{Span,11.,7.});
            W.Box(Upper?Pine:Oak,{X,-165.,329.},{Span,41.,161.});
            W.Box(Upper?Mint:Amber,{X,-142.,252.},{Span,8.,7.});
            const int Count=1+int(Span/178.);
            for(int J=0;J<Count;++J){
                const double U=A+Span*(J+.5)/Count;
                W.Box(Lead,{U,-164.,175.},{11.,38.,152.});
                W.Box(Copper,{U,-143.,176.},{5.,7.,151.});
                W.Box(Upper?Celadon:Chestnut,{U,-142.,313.},{Span/Count-9.,9.,61.});
                W.Box(Upper?Cream:Tan,{U,-141.,47.},{Span/Count-5.,6.,14.});
                if(Upper)for(int M=-2;M<=2;++M)
                    W.Box(M%2?Mist:Celadon,{U+24.*M,-152.,171.},{3.,5.,122.});
            }
        }

        static void Facade(Workshop& W)
        {
            W.Base=Hall;
            W.Box(Indigo,{118900.,-648.,-88.},{6700.,1006.,139.});
            W.Box(Walnut,{118900.,-648.,-10.},{6700.,1006.,20.});
            Windows(W,115550.,115980.,false);
            Windows(W,116220.,118631.,false);
            Windows(W,118969.,121580.,false);
            Windows(W,121820.,122250.,false);
            for(double X:{116100.,121700.}){
                W.Box(Walnut,{X,-161.,332.},{241.,43.,181.});
                W.Box(Pine,{X,-121.,335.},{751.,82.,115.});
                W.Box(Brass,{X,-68.,335.},{728.,29.,102.});
                W.Box(Navy,{X,-49.,335.},{704.,14.,89.});
                W.Label(Hall,{X,-39.,335.},X==116100.?TEXT("NIGHT PRINT WORKS"):TEXT("RILL BATHS"),51.9f,90.);
                W.Label(Hall,{X,-187.,294.},TEXT("QUAYSIDE"),25.f);
                for(double S:{-1.,1.}){
                    W.Box(Carbon,{X+121.*S,-164.,124.},{31.,68.,248.});
                    W.Box(Brass,{X+107.*S,-159.,123.},{6.,61.,246.});
                    W.Box(Amber,{X+119.*S,-129.,176.},{9.,4.,78.});
                    W.Box(Brass,{X+81.*S,-342.,.29},{6.,421.,.4});
                }
                for(int K=-4;K<=4;++K){
                    W.Box(K%2?Pine:Celadon,{X+66.*K,-68.,260.},{66.,181.,12.},FRotator(0.,0.,7.));
                    W.Box(Brass,{X+66.*K,21.,247.},{66.,9.,9.});
                }
                W.Lamp({X,-63.,226.},{1.f,.69f,.38f},1291.f,419.f);
            }
            W.Offset={0.,0.,Rise};
            Windows(W,115550.,122250.,true);
            W.Offset=FVector::ZeroVector;
            W.Box(Lead,{118900.,-158.,421.},{6700.,72.,36.});
            W.Box(Brass,{118900.,-116.,422.},{6700.,16.,9.});
            W.Box(Sea,{118900.,-144.,866.},{6701.,87.,63.});
            W.Box(Cream,{118900.,-95.,867.},{6699.,21.,15.});
            W.Box(Pine,{118900.,-94.,757.},{1571.,123.,167.});
            W.Box(Brass,{118900.,-27.,757.},{1539.,18.,143.});
            W.Box(Navy,{118900.,-11.,757.},{1511.,19.,121.});
            W.Label(Hall,{118900.,2.,757.},TEXT("R I L L    /    B A T H S"),79.f,90.);
            W.Coin(Hall,Brass,{119843.,-88.,759.},169.,54.);
            W.Coin(Hall,Cream,{119843.,-57.,759.},149.,9.);
            for(int J=0;J<12;++J){
                const double A=.5235987756*J;
                W.Box(J==3?Red:Indigo,{119843.+64.*std::cos(A),-51.,759.+64.*std::sin(A)},
                      {13.,3.,5.},FRotator(30.*J,0.,0.));
            }
            W.Rod(Indigo,{119843.,-48.,759.},{119826.,-48.,725.},7.);
            W.Parts[Clock]->SetRelativeLocation({119843.,-44.,759.});
            W.Add(Clock,Vermilion,{28.,0.,0.},{63.,5.,5.});
            W.Coin(Clock,Brass,{0.,3.,0.},13.,5.);
        }

        static void Interior(Workshop& W)
        {
            W.Base=Hall;
            // The upper promenade has an inset inspection strip over the
            // two copper runs. Its steel ribs and panes finish flush.
            W.Box(Jade,{117400.,-647.5,427.5},{3700.,1005.,25.});
            W.Box(Tile,{120750.,-342.5,427.5},{3000.,395.,25.});
            W.Box(Tile,{120750.,-935.,427.5},{3000.,430.,25.});
            W.Box(Carbon,{120750.,-630.,412.},{3000.,184.,9.});
            for(double S:{-1.,1.}){
                W.Rod(Copper,{119253.,-630.+S*34.,425.},{122247.,-630.+S*34.,425.},13.);
                W.Box(Brass,{120750.,-630.+S*90.,438.},{3000.,7.,5.});
            }
            W.Pane(Hall,{120750.,-630.,438.},{3000.,179.,3.});
            for(int K=0;K<25;++K){
                const double X=119310.+120.*K;
                W.Box(Lead,{X,-630.,428.},{6.,183.,24.});
                W.Box(Mist,{X+10.,-630.,439.6},{1.,176.,.43});
            }
            for(int I=0;I<2;++I){
                W.Offset={0.,0.,I*Rise};
                const Tone TileShade=I?Celadon:Cedar;
                for(double X:{115571.,122229.}){
                    W.Box(Trim[I],{X,-654.,208.},{32.,1016.,416.});
                    W.Box(Brass,{X,-655.,97.},{45.,1004.,7.});
                    W.Box(Highlight[I],{X,-649.,298.},{42.,996.,9.});
                }
                W.Box(Trim[I],{116970.,-1165.,207.},{2840.,26.,414.});
                if(!I)W.Box(Walnut,{120530.,-1165.,207.},{3440.,26.,414.});
                else W.Box(Jade,{119043.,-1165.,207.},{466.,26.,414.});
                for(double X:{118000.,119200.}){
                    W.Box(Trim[I],{X,-309.,208.},{79.,331.,416.});
                    W.Box(TileShade,{X,-942.,208.},{79.,423.,416.});
                    W.Box(Trim[I],{X,-600.,339.},{65.,278.,151.});
                    for(double S:{-1.,1.}){
                        W.Box(Brass,{X,-600.+S*137.,133.},{99.,17.,266.});
                        W.Box(Highlight[I],{X,-600.+S*132.,148.},{108.,8.,102.});
                        W.Label(Hall,{X+S*38.,-600.,303.},TEXT("SERVICE LIFT"),19.f,S<0.?180.:0.);
                        W.Box(Gold,{X,-600.+S*115.,.23},{139.,7.,.31});
                    }
                    W.Box(Cream,{X,-600.,263.},{91.,266.,6.});
                    W.Lamp({X,-600.,233.},{.72f,.88f,1.f},431.f,264.f);
                }
                // Vertical seams avoid the glass strip in the upper east bay.
                for(int J=0;J<55;++J){
                    const double X=115650.+120.*J;
                    if(I&&X>119200.){
                        W.Box(Cream,{X,-350.,.11},{1.71,361.,.19});
                        W.Box(Cream,{X,-913.,.11},{1.71,376.,.19});
                    }else W.Box(TileShade,{X,-641.,.11},{1.61,958.,.19});
                }
                for(double Y:{-316.,-464.,-748.,-899.})
                    W.Box(I?Cream:Brass,{118900.,Y,.27},{6621.,4.,.29});
                for(int J=0;J<10;++J){
                    const double X=115850.+675.*J;
                    if(std::abs(X-118000.)<198.||std::abs(X-119200.)<198.)continue;
                    W.Box(Lead,{X,-655.,397.},{26.,1008.,31.});
                    W.Post(Carbon,{X,-546.,354.},7.,101.);
                    W.Post(Brass,{X,-546.,314.},51.,12.);
                    W.Post(I?Ice:Amber,{X,-546.,296.},43.,28.);
                    W.Post(Lead,{X,-546.,281.},51.,7.);
                    W.Lamp({X,-546.,261.},I?FLinearColor(.51f,.81f,1.f):FLinearColor(1.f,.72f,.42f),1791.f,539.f);
                }
                for(double X:{116802.,118605.,120986.}){
                    W.Box(Trim[I],{X,-179.,317.},{591.,53.,73.});
                    const TCHAR* Words=X<118000.?(I?TEXT("TYPE ROOM"):TEXT("NIGHT PRINT")):
                        X>119200.?(I?TEXT("POOL DECK"):TEXT("ATTENDANT")):TEXT("SERVICE LIFT");
                    W.Label(Hall,{X,-209.,317.},Words,34.f);
                }
            }
            W.Offset=FVector::ZeroVector;
            W.Box(Sea,{117375.,-650.,862.},{3650.,1014.,26.});
            W.Box(Lead,{117331.,-791.,1096.},{3421.,713.,453.});
            for(int I=0;I<6;++I){
                const double X=115917.+546.*I,H=681.+std::fmod(I*419.,1277.);
                W.Box(Indigo,{X,-852.,1231.+H*.5},{494.,731.,H});
                W.Box(Lead,{X-133.,-811.,1293.+H},{161.,663.,174.});
                for(int J=0;J<5;++J){
                    W.Box(Tile,{X,-459.,1211.+H*(.1+.18*J)},{412.,67.,106.});
                    W.Box((I+J)%3?Stone:Amber,{X,-422.,1211.+H*(.1+.18*J)},{356.,11.,57.});
                }
                W.Post(Carbon,{X-133.,-811.,1458.+H},12.,167.);
                W.Add(Beacons,Vermilion,{X-133.,-811.,1547.+H},{26.,26.,28.},FRotator::ZeroRotator,Cylinder);
            }
        }

        static void Baths(Workshop& W)
        {
            W.Base=Pool;
            // Three separate lane bottoms. The far one has been stripped
            // to a sump. Unequal water marks remain on the empty tile.
            W.Box(Sea,{120750.,-1950.,102.},{3000.,1660.,123.});
            W.Box(Pine,{120750.,-2761.,491.},{3004.,37.,747.});
            for(double S:{-1.,1.}){
                W.Box(Jade,{120750.+1486.*S,-1941.,313.},{41.,1629.,391.});
                W.Box(Cream,{120750.+1486.*S,-1941.,511.},{44.,1627.,13.});
            }
            for(int I=0;I<3;++I){
                const double Y=-1418.-528.*I,Z=326.-77.*I;
                W.Box(I%2?Tile:Celadon,{120750.,Y,Z-21.},{2934.,529.,42.});
                W.Box(Cream,{120750.,Y-251.,Z+2.},{2934.,23.,6.});
                W.Box(Vermilion,{120750.,Y,Z+1.1},{2790.,17.,2.});
                W.Box(Navy,{120750.,Y,Z+1.9},{2754.,5.,1.8});
                W.Box(Pine,{120750.,Y+259.,Z-18.},{2937.,13.,89.});
                for(int J=0;J<39;++J){
                    W.Box(Mist,{119318.+75.*J,Y,Z+.29},{1.61,521.,.41});
                    if(J%4==0)W.Box(Cream,{119318.+75.*J,Y,Z+1.6},{47.,14.,3.});
                }
                for(double S:{-1.,1.}){
                    W.Box(Vermilion,{120750.+S*1377.,Y,Z+1.77},{21.,206.,3.});
                    W.Box(Lead,{120750.+S*1422.,Y+146.,Z+2.4},{51.,94.,4.});
                    for(int J=0;J<6;++J)
                        W.Box(Silver,{120750.+S*1422.,Y+111.+J*14.,Z+5.},{42.,4.,2.});
                }
                W.Add(Group(Basin+I),Amber,{120750.,Y+217.,Z+3.},{2794.,9.,5.});
            }
            for(int J=0;J<10;++J){
                const double X=119398.+300.*J;
                W.Box(Cream,{X,-2733.,647.},{285.,24.,279.});
                W.Box(Pine,{X,-2716.,645.},{264.,17.,261.});
                W.Box(Mist,{X,-2701.,642.},{237.,17.,222.});
                W.Box(Lead,{X,-2690.,642.},{13.,8.,224.});
                W.Box(Lead,{X,-2690.,677.},{233.,9.,11.});
                W.Box(Brass,{X,-2712.,460.},{297.,34.,17.});
                W.Box(Stone,{X,-2727.,319.},{299.,22.,9.});
            }
            // A fluted glazed vault spans the whole pool. Each rib follows
            // eight chords so the clerestory is visible from both ends.
            for(int J=0;J<9;++J){
                const double X=119281.+366.*J;
                for(int K=0;K<8;++K){
                    const double A=K*.3926990817,B=A+.3926990817;
                    const FVector P(X,-1454.+1298.*std::cos(A),851.+431.*std::sin(A));
                    const FVector Q(X,-1454.+1298.*std::cos(B),851.+431.*std::sin(B));
                    W.Rod(Lead,P,Q,21.);
                    if(J<8){
                        W.Rod(Copper,P,P+FVector(366.,0.,0.),14.);
                        W.Rod(Mist,(P+Q)*.5,(P+Q)*.5+FVector(366.,0.,0.),8.);
                    }
                }
                W.Box(Lead,{X,-1454.,851.},{23.,2611.,21.});
                W.Box(Brass,{X,-1454.,1066.},{13.,14.,437.});
                W.Box(Lead,{X,-2731.,643.},{21.,23.,425.});
                W.Post(Carbon,{X,-1611.,809.},8.,79.);
                W.Post(Brass,{X,-1611.,771.},56.,19.);
                W.Post(Ice,{X,-1611.,744.},47.,36.);
                if(J%2==0)W.Lamp({X,-1611.,693.},{.49f,.87f,1.f},1588.f,672.f);
            }
            // Each pane is a thin box pitched along the glass barrel.
            // Keep the steel ribs when cooked engine glass is unavailable.
            if(W.Glazing)for(int K=0;K<8;++K){
                const double A=K*.3926990817,B=A+.3926990817;
                const double Y0=-1454.+1298.*std::cos(A),Y1=-1454.+1298.*std::cos(B);
                const double Z0=851.+431.*std::sin(A),Z1=851.+431.*std::sin(B);
                auto* Pane=NewObject<UStaticMeshComponent>(W.Owner);
                W.Bind(Pane,Pool);
                Pane->SetStaticMesh(W.Meshes[Brick]);Pane->SetMaterial(0,W.Glazing);
                Pane->SetCastShadow(false);Pane->SetCanEverAffectNavigation(false);
                Pane->SetCollisionEnabled(ECollisionEnabled::NoCollision);
                Pane->SetRelativeLocationAndRotation({120745.,(Y0+Y1)*.5,(Z0+Z1)*.5},
                    FRotator(0.,0.,57.295779513*std::atan2(Z1-Z0,Y0-Y1)));
                Pane->SetRelativeScale3D({29.63,.01*std::hypot(Y1-Y0,Z1-Z0),.047});
                Pane->RegisterComponent();
            }
            RailBehindDesk(W,119273.,122226.);
            for(double X:{119826.,121022.}){
                for(double S:{-1.,1.}){
                    W.Post(Brass,{X+S*43.,-1229.,428.},7.,191.);
                    W.Rod(Brass,{X+S*43.,-1229.,522.},{X+S*43.,-1073.,522.},7.);
                    W.Post(Brass,{X+S*43.,-1073.,481.},7.,82.);
                }
                for(int K=0;K<5;++K)W.Box(Lead,{X,-1229.,356.+K*24.},{87.,13.,6.});
            }
        }

        static void RailBehindDesk(Workshop& W,double A,double B)
        {
            W.Box(Cream,{(A+B)*.5,-1131.,454.},{B-A,26.,29.});
            W.Box(Brass,{(A+B)*.5,-1131.,547.},{B-A,8.,8.});
            W.Box(Lead,{(A+B)*.5,-1131.,507.},{B-A,6.,6.});
            for(int J=0;J<=18;++J)W.Post(Pine,{A+(B-A)*J/18.,-1131.,492.},9.,104.);
        }

        static void Lift(Workshop& W)
        {
            W.Base=Hall;
            W.Box(Indigo,{Shaft,-1483.,392.},{469.,48.,1098.});
            for(double S:{-1.,1.}){
                W.Box(Lead,{Shaft+222.*S,-1250.,392.},{32.,411.,1098.});
                W.Post(Copper,{Shaft+197.*S,-1397.,395.},11.,1058.);
            }
            for(int I=0;I<2;++I){
                W.Offset={Shaft,0.,Rise*I};
                W.Box(Lead,{0.,-1151.5,-1.7},{366.,4.,3.4});
                W.Box(Carbon,{0.,-1085.,311.},{432.,95.,161.});
                W.Box(Brass,{0.,-1037.,248.},{394.,5.,7.});
                W.Label(Hall,{0.,-1031.,295.},Names[I],25.f,90.);
                W.Box(Trim[I],{0.,-1056.,335.},{248.,42.,29.});
                for(double S:{-1.,1.}){
                    const Group Leaf=Group(FirstDoor+2*I+(S>0.?1:0));
                    W.Box(Trim[I],{S*164.,-1064.,122.},{114.,69.,244.});
                    W.Box(Brass,{S*108.,-1057.,124.},{6.,56.,248.});
                    W.Box(Lead,{S*143.,-1024.,137.},{37.,9.,66.});
                    W.Coin(Hall,Highlight[I],{S*143.,-1018.,137.},19.,3.);
                    W.Box(Copper,{S*137.,-1142.,124.},{49.,16.,248.});
                    W.Box(Carbon,{S*109.,-1111.,122.},{13.,84.,244.});
                    W.Offset=FVector::ZeroVector;
                    W.Add(Leaf,Lead,{0.,0.,119.},{104.,9.,238.});
                    W.Add(Leaf,Brass,{-S*47.,0.,119.},{4.,14.,238.});
                    W.Add(Leaf,Indigo,{0.,0.,121.},{74.,11.,61.});
                    W.Add(Leaf,Cream,{0.,0.,132.},{64.,13.,4.});
                    W.Offset={Shaft,0.,Rise*I};
                }
            }
            W.Offset=FVector::ZeroVector;
            W.Add(LandingLight,Mint,{0.,0.,0.},{211.,6.,6.});
            W.Base=Car;
            W.Box(Indigo,{0.,-1288.,-10.},{311.,272.,20.});
            W.Box(Brass,{0.,-1288.,.21},{254.,237.,.39});
            W.Box(Lead,{0.,-1288.,.44},{249.,231.,.37});
            W.Box(Carbon,{0.,-1288.,289.},{311.,279.,17.});
            W.Box(Cream,{0.,-1288.,276.},{207.,122.,7.});
            W.Box(Navy,{0.,-1424.,139.},{311.,13.,278.});
            W.Box(Brass,{0.,-1411.,93.},{287.,6.,8.});
            W.Label(Car,{0.,-1413.,199.},TEXT("RILL BATHS"),21.f,90.);
            W.Label(Car,{0.,-1413.,162.},TEXT("0    /    1"),16.f,90.);
            for(double S:{-1.,1.}){
                W.Box(Sea,{S*149.,-1288.,141.},{13.,273.,282.});
                W.Box(Copper,{S*138.,-1290.,93.},{9.,239.,9.});
                W.Box(Brass,{S*136.,-1166.,135.},{35.,21.,270.});
                W.Box(Carbon,{S*136.,-1206.,135.},{11.,37.,83.});
                for(int J=0;J<2;++J)W.Coin(Car,Highlight[J],{S*128.,-1206.,112.+21.*J},11.,8.,true);
            }
            W.Lamp({0.,-1281.,244.},{.62f,.88f,1.f},501.f,227.f);
        }

        void MoveCar(double Height,double Gate,uint64& Mask)
        {
            const double H=FMath::Clamp(Height,0.,4.4)*100.;
            const double Open=FMath::Clamp(Gate,0.,1.);
            Nodes[Car]->SetRelativeLocation({Shaft,0.,H});
            Mask|=Bit(Car);
            // Landing shutters stay closed until the cabin floor is level.
            // The two leaves clear the 156 cm walking aperture completely.
            for(int I=0;I<2;++I){
                const bool Aligned=std::abs(H-I*Rise)<.1;
                const double Shift=52.+(Aligned?106.*Open:0.);
                for(int J=0;J<2;++J){
                    const Group Leaf=Group(FirstDoor+I*2+J);
                    Nodes[Leaf]->SetRelativeLocation({Shaft+(J?Shift:-Shift),-1070.,I*Rise});
                    Mask|=Bit(Leaf);
                }
                if(Aligned&&Open>.99){
                    Nodes[LandingLight]->SetRelativeLocation({Shaft,-1032.,335.+I*Rise});
                    Mask|=Bit(LandingLight);
                }
            }
        }

        static UTextRenderComponent* Sign(Workshop& W,FVector P,float Height)
        {
            auto* Label=NewObject<UTextRenderComponent>(W.Owner);
            W.Bind(Label,W.Base);
            Label->SetRelativeLocationAndRotation(P+W.Offset,FRotator(0.,90.,0.));
            Label->SetHorizontalAlignment(EHorizTextAligment::EHTA_Center);
            Label->SetVerticalAlignment(EVerticalTextAligment::EVRTA_TextCenter);
            Label->SetTextRenderColor(FColor(242,220,172));Label->SetWorldSize(Height);
            Label->SetCollisionEnabled(ECollisionEnabled::NoCollision);
            Label->SetCanEverAffectNavigation(false);
            Label->RegisterComponent();
            return Label;
        }
        void Notice(Workshop& W)
        {
            W.Base=Hall;
            W.Offset={Xs[6],-166.,0.};
            W.Box(Walnut,{0.,-13.,205.},{339.,41.,412.});
            W.Box(Brass,{0.,9.,145.},{288.,13.,188.});
            W.Box(Pine,{0.,18.,145.},{276.,9.,176.});
            W.Label(Hall,{0.,25.,211.},TEXT("PUBLIC NOTICES"),19.f,90.);
            W.Box(Brass,{0.,25.,189.},{237.,4.,3.});
            W.Box(Brass,{0.,25.,138.},{237.,4.,3.});
            Earlier=Sign(W,{-38.,25.,163.},14.6f);
            Receipt=Sign(W,{-38.,25.,106.},16.1f);
            W.Pane(Hall,{0.,34.,145.},{273.,2.,169.});
            W.Box(Ice,{0.,31.,232.},{263.,9.,5.});
            W.Label(Hall,{0.,-37.,243.},TEXT("PUBLIC NOTICES"),21.f);
            W.Lamp({0.,117.,204.},{.48f,.76f,1.f},391.f,212.f);
            const TCHAR* Titles[]={TEXT("CLAIM 11"),TEXT("CLAIM 01"),TEXT("BAY 2"),TEXT("TO ALL"),TEXT("TO ELI")};
            for(int I=0;I<5;++I){
                const Group Paper=Group(DocketFirst+I);
                const double X=I<3?-94.:94.;
                W.Add(Paper,I<3?Cream:Buff,{X,26.,75.},{30.,1.,34.});
                W.Label(Paper,{X,27.,82.},Titles[I],3.3f,90.,FColor(24,54,62));
                for(int K=0;K<5;++K)
                    W.Add(Paper,I<3?Indigo:Jade,{X,27.,77.-K*3.},{23.-(K%3)*3.,.6,.65});
                W.Coin(Paper,Brass,{X,28.,89.},3.,1.);
            }
            W.Parts[Slip]->SetRelativeLocation(W.Offset+FVector(88.,26.,128.));
            W.Offset=FVector::ZeroVector;
            W.Add(Slip,Cream,{0.,0.,0.},{49.,3.,71.});
            for(int J=0;J<7;++J)
                W.Add(Slip,Indigo,{0.,2.,22.-6.*J},{31.-J*.72,1.,1.59});
            W.Coin(Slip,Burgundy,{9.,3.,-21.},17.,3.);
        }

        static void Counter(Workshop& W,int Site)
        {
            W.Base=Hall;
            W.Offset={Xs[Site],-1094.,Floors[Site]*Rise};
            const bool Print=Site==0||Site==2||Site==4;
            const Tone Brand=Print?Walnut:Pine,Face=Print?Cedar:Jade;
            const TCHAR* Labels[]={TEXT("JUNE FORD    /    PROOFS"),TEXT("OMAR BELL    /    KEYS"),
                TEXT("INK TEST"),TEXT("ROSA ORTIZ    /    BATHS"),TEXT("AGNES CLARKE    /    TYPE"),
                TEXT("ULTRAVIOLET"),TEXT(""),TEXT("LANE DEPTH")};
            W.Box(Brand,{0.,36.,43.},{237.,54.,86.});
            W.Box(Brass,{0.,64.,29.},{238.,4.,6.});
            W.Box(Print?Oak:Cream,{0.,37.,89.},{249.,67.,9.});
            W.Box(Copper,{0.,71.,87.},{247.,6.,5.});
            for(int J=-2;J<=2;++J){
                W.Box(Face,{46.*J,65.,56.},{43.,5.,41.});
                W.Box(Brass,{46.*J,69.,65.},{14.,4.,3.6});
            }
            for(double S:{-1.,1.}){
                W.Post(Lead,{S*119.,49.,98.},9.,197.);
                W.Post(Brass,{S*119.,49.,79.},11.,33.);
                W.Rod(Brass,{S*119.,49.,192.},{S*92.,49.,221.},7.);
            }
            W.Box(Brand,{0.,49.,218.},{204.,33.,28.});
            W.Box(Print?Amber:Ice,{0.,49.,201.},{184.,16.,5.});
            W.Label(Hall,{0.,68.,218.},Labels[Site],11.3f,90.);
            W.Lamp({-41.,139.,191.},Print?FLinearColor(1.f,.72f,.45f):FLinearColor(.64f,.88f,1.f),
                   418.f,237.f);
            if(Site==0||Site==1||Site==3||Site==4){
                W.Box(Cream,{-53.,31.,95.4},{44.,37.,3.},FRotator(0.,-8.,0.));
                for(int K=0;K<5;++K)W.Box(Indigo,{-52.,19.+5.*K,97.1},{32.-2.*K,.66,.31},FRotator(0.,-8.,0.));
                W.Rod(Copper,{-28.,11.,97.},{-23.,51.,98.},2.);
                W.Post(Print?Tan:Celadon,{88.,26.,102.},19.,17.);
                W.Post(Walnut,{88.,26.,111.},16.,1.);
                W.Coin(Hall,Print?Tan:Celadon,{97.,26.,103.},9.,1.6);
                W.Box(Brand,{-48.,70.,51.},{117.,3.,19.});
                W.Label(Hall,{-48.,73.,51.},Site==0?TEXT("NIGHT DESK"):Site==1?TEXT("PORTER"):
                        Site==3?TEXT("LESSON LIST"):TEXT("COMPOSITOR"),9.1f,90.);
            }
            W.Offset=FVector::ZeroVector;
        }

        static void Lockers(Workshop& W)
        {
            W.Base=Hall;
            for(int K=0;K<2;++K){
                W.Offset={0.,0.,K*Rise};
                for(double Mid:{116737.,117172.}){
                    W.Box(Walnut,{Mid,-1112.,122.},{368.,73.,244.});
                    for(int J=-3;J<=3;++J){
                        const double X=Mid+51.*J;
                        for(int M=0;M<5;++M){
                            const double H=29.+M*45.;
                            W.Box(M%2?Cedar:Oak,{X,-1067.,H},{47.,19.,39.});
                            W.Box(Brass,{X,-1054.,H+4.},{23.,7.,5.});
                            W.Box(Cream,{X,-1053.,H-7.},{16.,4.,7.});
                        }
                    }
                }
                W.Rod(Copper,{115618.,-1106.,312.},{117927.,-1106.,312.},13.);
                for(int J=0;J<16;++J)W.Box(Lead,{115685.+142.*J,-1106.,312.},{14.,19.,19.});
            }
            W.Offset=FVector::ZeroVector;
            for(double Mid:{119753.,120983.}){
                W.Box(Tile,{Mid,-1117.,126.},{481.,69.,252.});
                W.Box(Cream,{Mid,-1068.,242.},{482.,31.,13.});
                for(int J=-3;J<=3;++J){
                    const double X=Mid+67.*J;
                    W.Box(J%2?Jade:Celadon,{X,-1069.,122.},{62.,33.,222.});
                    W.Box(Lead,{X-19.,-1047.,119.},{12.,9.,34.});
                    W.Coin(Hall,Brass,{X-19.,-1041.,122.},7.,5.);
                    for(int M=0;M<4;++M)W.Box(Pine,{X,-1049.,187.+9.*M},{41.,7.,4.});
                }
            }
            // A returned towel hangs over the steam rail. June's folded
            // copy of the proof remains at the other end of the room.
            W.Offset={Xs[3],-1094.,0.};
            W.Rod(Copper,{-103.,22.,101.},{-103.,22.,148.},5.);
            W.Rod(Copper,{-103.,22.,148.},{-52.,22.,148.},5.);
            W.Rod(Copper,{-52.,22.,148.},{-52.,22.,101.},5.);
            W.Add(Warm,Blue,{-78.,23.,125.},{43.,11.,51.});
            W.Add(Warm,Indigo,{-78.,29.,121.},{45.,4.,37.});
            W.Add(Warm,Cream,{-78.,32.,111.},{44.,2.,4.});
            W.Label(Warm,{-78.,36.,129.},TEXT("RILL"),7.8f,90.);
            W.Box(Lead,{126.,-5.,81.},{52.,57.,161.});
            W.Coin(Hall,Brass,{126.,26.,146.},41.,11.);
            W.Coin(Hall,Cream,{126.,33.,146.},35.,5.);
            W.Parts[Pump]->SetRelativeLocation(W.Offset+FVector(126.,37.,146.));
            W.Post(Copper,{69.,19.,111.},14.,36.);
            W.Post(Lead,{69.,19.,134.},9.,13.);
            W.Rod(Lead,{55.,19.,139.},{83.,19.,139.},4.);
            W.Box(Jade,{70.,10.,95.},{54.,21.,4.});
            W.Offset=FVector::ZeroVector;
            for(int K=0;K<5;++K)
                W.Pane(Steam,{5.*std::cos(2.4*K),4.*std::sin(K),K*5.3},{7.+K,8.+K,11.+2.*K},true);
            W.Offset={Xs[4],-1094.,Rise};
            W.Box(Cedar,{-71.,27.,99.},{81.,53.,9.});
            for(int J=-2;J<=2;++J)for(int M=0;M<3;++M){
                W.Box(Lead,{-71.+J*14.,10.+M*16.,109.},{12.,14.,14.});
                W.Box(Silver,{-71.+J*14.,10.+M*16.,117.},{7.,6.,3.});
            }
            W.Offset={Xs[1],-1094.,0.};
            W.Box(Indigo,{-78.,-5.,147.},{72.,19.,95.});
            for(int J=-1;J<=1;++J){
                W.Coin(Hall,Gold,{-78.+J*21.,8.,166.},14.,3.);
                W.Rod(Brass,{-78.+J*21.,8.,162.},{-78.+J*21.,8.,139.},3.);
                W.Box(Copper,{-75.+J*21.,8.,141.},{8.,4.,5.});
            }
            W.Offset=FVector::ZeroVector;
        }

        static void Press(Workshop& W)
        {
            W.Base=Hall;
            W.Offset={Xs[2],-1094.,0.};
            W.Box(Carbon,{0.,-2.,111.},{197.,91.,31.});
            W.Box(Gold,{0.,45.,115.},{194.,7.,11.});
            W.Box(Indigo,{0.,5.,130.},{132.,69.,6.});
            W.Box(Pearl,{0.,15.,134.},{113.,63.,3.});
            for(double S:{-1.,1.}){
                W.Post(Lead,{84.*S,-8.,145.},14.,102.);
                W.Post(Brass,{84.*S,-8.,139.},17.,13.);
                W.Box(Gold,{84.*S,-9.,191.},{36.,41.,9.});
                W.Coin(Hall,Copper,{84.*S,14.,157.},24.,11.);
            }
            W.Box(Walnut,{0.,-14.,181.},{169.,39.,21.});
            W.Box(Lead,{0.,9.,181.},{161.,9.,12.});
            W.Parts[PressRoll]->SetRelativeLocation(W.Offset+FVector(0.,-9.,155.));
            W.Parts[Drum]->SetRelativeLocation(W.Offset+FVector(-83.,32.,157.));
            W.Box(Indigo,{0.,69.,80.},{189.,7.,31.});
            for(int J=0;J<3;++J){
                const double X=61.*(J-1);
                W.Label(Hall,{X,74.,82.},InkNames[J],8.4f,90.);
                W.Add(Group(PressChoice+J),Gold,{X,74.,68.},{47.,4.,4.});
                const Tone Pigment=J==0?Stone:J==1?Blue:Ink;
                W.Coin(Hall,Pigment,{X,51.,112.},21.,6.);
                for(int M=0;M<5;++M)
                    W.Add(Group(PressChoice+J),Pigment,{0.,6.+7.*M,135.91},{87.-8.*M,3.,.64});
            }
            W.Offset=FVector::ZeroVector;
            // Shallow display tray in front of the cylinders. Local clip
            // coordinates keep the jaws swinging about the upper rivet.
            W.Parts[Clip]->SetRelativeLocation({Xs[2],-1031.,138.});
            W.Add(Clip,Brass,{0.,0.,0.},{5.,3.,5.});
            W.Add(Clip,Lead,{0.,0.,-7.},{2.,2.,13.});
            W.Add(Clip,Gold,{0.,0.,-14.},{16.,4.,4.});
            W.Offset={Xs[2],-1035.,106.};
            W.Add(BlankPaper,Cream,{0.,0.,0.},{58.,1.,38.});
            W.Add(Envelope,Oak,{0.,0.,0.},{58.,2.,38.});
            W.Add(Envelope,Tan,{0.,1.2,0.},{56.,1.,36.});
            for(double Sign:{-1.,1.}){
                W.Add(Envelope,Walnut,{14.*Sign,2.,8.},{33.,.6,.8},FRotator(Sign*34.,0.,0.));
                for(int J=0;J<5;++J)
                    W.Add(BlankPaper,Oak,{27.*Sign,1.,12.-6.*J},{1.5,.5,2.});
            }
            W.Add(Envelope,Cream,{22.,4.,13.},{10.,1.,9.},FRotator(0.,-22.,28.));
            W.Add(Envelope,Claret,{0.,3.,-2.},{11.,3.,10.},FRotator::ZeroRotator,Ball);
            W.Add(Envelope,Red,{0.,4.5,-2.},{8.,1.,7.},FRotator::ZeroRotator,Ball);
            W.Add(Envelope,Ink,{0.,5.1,-2.},{.6,.3,9.},FRotator(27.,0.,0.));
            W.Offset=FVector::ZeroVector;
            W.Coin(PressRoll,Lead,{0.,0.,0.},33.,143.,true);
            W.Coin(PressRoll,Ink,{0.,0.,0.},34.,116.,true);
            W.Add(PressRoll,Blue,{0.,-17.,0.},{107.,1.4,3.});
            W.Add(PressHead,Brass,{0.,0.,0.},{122.,17.,7.});
            W.Add(PressHead,Carbon,{0.,1.,-4.},{114.,11.,3.});
            for(int K=0;K<24;++K){
                const double A=.2617993878*K,B=A+.2617993878;
                W.Rod(Copper,{26.*std::cos(A),0.,26.*std::sin(A)},
                    {26.*std::cos(B),0.,26.*std::sin(B)},4.,Drum);
                if(K%4==0)W.Rod(Gold,{0.,0.,0.},{26.*std::cos(A),0.,26.*std::sin(A)},3.,Drum);
            }
            W.Coin(Drum,Brass,{0.,0.,0.},13.,22.);
            W.Coin(Drum,Walnut,{21.,7.,0.},9.,14.);
        }

        void Viewer(Workshop& W)
        {
            W.Base=Pool;
            W.Offset={Xs[5],-1094.,Rise};
            W.Box(Navy,{0.,3.,146.},{215.,44.,113.});
            W.Box(Brass,{0.,26.,146.},{207.,7.,106.});
            W.Box(Indigo,{0.,32.,146.},{193.,6.,98.});
            for(int I=-8;I<=8;++I)W.Box(Blue,{I*11.,36.,146.},{.76,.83,89.});
            for(int J=-3;J<=3;++J)W.Box(Blue,{0.,36.,146.+13.*J},{183.,.86,.69});
            W.Box(Cream,{0.,39.,139.},{154.,2.,2.});
            W.Box(Cream,{-16.,39.,163.},{106.,2.,3.});
            W.Box(Cream,{36.,39.,152.},{3.,2.,24.});
            W.Box(Sea,{0.,56.,105.},{203.,8.,23.});
            for(int K=0;K<3;++K){
                const double X=63.*(K-1);
                W.Label(Pool,{X,63.,105.},LayerNames[K],8.5f,90.);
                W.Add(Group(Glass+K),Ice,{X,61.,94.},{48.,4.,5.});
            }
            BlueLight=W.Lamp({0.,78.,157.},{.22f,.26f,1.f},148.f,133.f);
            W.Offset=FVector::ZeroVector;
            W.Pane(Screen,{0.,0.,0.},{61.,2.,77.});
            for(double S:{-1.,1.}){
                W.Add(Screen,Azure,{S*31.,3.,0.},{2.,4.,73.});
                W.Add(Screen,Silver,{0.,3.,S*37.},{65.,3.,3.});
            }
            for(int J=-3;J<=3;++J){
                W.Add(Screen,Mint,{3.1*std::cos(J*2.),4.,8.*J},{42.-4.*J,2.,2.});
                W.Add(Screen,Pearl,{21.,5.,8.*J},{2.8,2.6,3.});
            }
            W.Add(NeedleUV,Lilac,{0.,0.,0.},{188.,3.,3.4});
        }

        void LaneGate(Workshop& W)
        {
            W.Base=Pool;
            W.Offset={Xs[7],-1094.,Rise};
            W.Box(Sea,{0.,-12.,121.},{184.,39.,62.});
            W.Box(Brass,{0.,11.,123.},{175.,9.,58.});
            W.Box(Navy,{0.,19.,124.},{169.,9.,51.});
            W.Box(Pine,{0.,62.,88.},{212.,13.,27.});
            for(int J=0;J<3;++J){
                const double X=65.*(J-1);
                W.Coin(Pool,Brass,{X,31.,126.},37.,12.);
                W.Coin(Pool,Lead,{X,39.,126.},31.,8.);
                W.Coin(Group(Basin+J),J==0?Mint:J==1?Ice:Amber,{X,44.,126.},25.,4.);
                W.Label(Pool,{X,72.,89.},LaneNames[J],8.7f,90.);
            }
            // NellFare is unused by the print scene. These parts share the pool floor.
            for(double S:{-1.,1.}){
                W.Rod(Indigo,{-74.,54.,184.},{-74.+12.*S,54.,160.},1.6,NellFare);
                W.Coin(NellFare,Ice,{-74.+6.5*S,54.,160.},11.,3.);
                W.Coin(NellFare,Sea,{-74.+6.5*S,56.,160.},8.,2.);
            }
            W.Add(NellFare,Brass,{-74.,54.,160.},{4.,2.,2.});
            for(int J=0;J<11;++J)
                W.Add(BathPacket,J%2?Cream:Buff,{-74.,53.+.4*J,176.-2.*J},{22.,.4,14.});
            W.Add(BathPacket,Claret,{-74.,58.,166.},{2.,1.,36.});
            W.Parts[Handle]->SetRelativeLocation(W.Offset+FVector(0.,44.,117.));
            PoolLight=W.Lamp({-268.,-342.,54.},{.57f,.82f,1.f},1667.f,557.f);
            W.Offset=FVector::ZeroVector;
            W.Add(Handle,Copper,{0.,8.,31.},{7.,7.,67.});
            W.Coin(Handle,Brass,{0.,9.,0.},21.,16.);
            W.Add(Handle,Walnut,{0.,9.,67.},{19.,21.,23.},FRotator::ZeroRotator,Ball);
            W.Add(Pawl,Silver,{0.,0.,0.},{61.,11.,7.});
            W.Add(Pawl,Lead,{0.,0.,-11.},{5.,6.,21.});
        }

        // Rosa keeps her original proportions and embroidered heron.
        // Pupils move separately from the orbital planes and eyelids.
        static void Face(Workshop& W,bool Print,bool Apprentice=false)
        {
            const Tone Skin=Print?Mahogany:Honey,Shade=Print?Chestnut:Buff;
            const Group Lids=Print?GraceLid:ArthurLid,Eye=Print?MaeEyes:RosaEyes;
            const double Width=Apprentice?15.18:Print?16.43:15.85;
            W.Orb(Skin,{0.,1.42,13.28},{Width,19.17,21.47},FRotator(0.,0.,-6.));
            W.Orb(Skin,{0.,5.12,7.22},{Width-(Print?1.82:2.12),10.94,11.91},FRotator(0.,0.,-14.));
            W.Orb(Skin,{0.,8.3,3.57},{Print?6.61:5.73,4.63,4.11});
            W.Orb(Skin,{0.,8.66,6.23},{8.4,4.55,5.81});
            W.Limb(Skin,{0.,10.4,13.36},{0.,12.08,9.25},2.37,2.13,1.13);
            W.Orb(Skin,{0.,12.15,9.02},{Print?3.71:2.75,2.96,2.58});
            W.Orb(Shade,{0.,11.79,8.31},{1.05,1.79,1.28});
            for(double S:{-1.,1.}){
                W.Orb(Skin,{3.51*S,8.16,9.61},{6.35,4.98,6.66},FRotator(S*17.,0.,0.));
                W.Orb(Skin,{1.58*S,11.32,8.72},{Print?2.67:1.74,2.27,1.74});
                W.Orb(Shade,{1.26*S,12.38,8.38},{1.25,.46,.57},FRotator(16.*S,0.,0.));
                W.Orb(Skin,{7.39*S,1.7,10.42},{2.25,3.86,5.82},FRotator(0.,0.,-14.));
                W.Orb(Shade,{8.42*S,1.95,10.78},{.51,2.23,3.74});
                W.Orb(Print?Gold:Cream,{7.83*S,2.96,8.18},{1.27,1.24,1.38});
                const double E=3.31*S;
                W.Orb(Shade,{E,9.96,12.54},{4.61,1.51,2.38},FRotator(4.*S,0.,0.));
                W.Orb(Cream,{E,10.61,12.53},{3.52,1.06,Print?1.21:1.16},FRotator(7.*S,0.,0.));
                W.Add(Eye,Print?Umber:Mahogany,{E,11.11,12.55},{1.26,.41,1.16},FRotator::ZeroRotator,Ball);
                W.Add(Eye,Ebony,{E,11.26,12.55},{.76,.26,.89},FRotator::ZeroRotator,Ball);
                W.Add(Eye,Pearl,{E-.21,11.41,12.79},{.22,.13,.19},FRotator::ZeroRotator,Ball);
                W.Add(Eye,Silver,{E+.26,11.36,12.46},{.1,.11,.1},FRotator::ZeroRotator,Ball);
                W.Orb(Skin,{E,10.48,11.54},{4.14,1.24,1.14},FRotator(-6.*S,0.,0.));
                W.Orb(Skin,{E,10.55,13.48},{4.25,1.35,1.35},FRotator(4.*S,0.,0.));
                W.Limb(Ebony,{1.29*S,10.59,Print?14.51:14.13},{4.13*S,10.23,14.76+.24*S},.82,.76,.69);
                W.Limb(Ebony,{4.13*S,10.23,14.76+.24*S},{5.93*S,9.05,13.97},.64,.57,.56);
                W.Add(Lids,Skin,{E,11.26,12.53},{3.95,.98,1.88},FRotator(4.*S,0.,0.),Ball);
                W.Add(Lids,Ebony,{E,11.74,12.37},{3.1,.27,.29},FRotator(4.*S,0.,0.),Ball);
                W.Limb(Print?Chestnut:Coral,{.41*S,11.,6.19},{2.91*S,10.04,5.93-.19*S},.94,.69,.68);
                W.Limb(Shade,{2.51*S,10.38,8.16},{3.48*S,9.57,6.13},.25,.21,.37);
                W.Limb(Ebony,{7.49*S,4.61,16.47},{7.34*S,4.17,12.17},2.91,2.27,2.84);
                if(Print){
                    W.Limb(Shade,{2.71*S,10.61,10.75},{5.72*S,9.52,10.31},.39,.22,.36);
                    W.Limb(Shade,{3.32*S,10.47,10.17},{5.31*S,9.37,9.86},.23,.17,.3);
                    W.Limb(Silver,{7.73*S,4.54,15.39},{7.66*S,4.66,13.29},1.37,1.74,1.73);
                    for(int J=0;J<17;++J){
                        const double A=.3695991357*J,B=A+.3695991357;
                        W.Rod(Copper,{E+2.94*std::cos(A),12.28,12.1+2.48*std::sin(A)},
                              {E+2.94*std::cos(B),12.28,12.1+2.48*std::sin(B)},.33);
                        W.Rod(Gold,{8.11*S+1.31*std::cos(A),3.21,6.87+1.69*std::sin(A)},
                              {8.11*S+1.31*std::cos(B),3.21,6.87+1.69*std::sin(B)},.31);
                    }
                    W.Rod(Copper,{S*6.17,12.29,12.37},{8.57*S,2.19,12.31},.41);
                }
            }
            W.Orb(Print?Umber:Coral,{0.,10.79,5.37},{4.67,1.13,.88});
            W.Orb(Ebony,{0.,11.24,5.83},{4.96,.51,.29});
            W.Orb(Ebony,{0.,-2.44,14.63},{Width+1.46,15.,20.27});
            W.Orb(Ebony,{0.,-1.53,19.41},{Width+1.66,18.1,10.74});
            if(Apprentice){
                for(int J=0;J<28;++J){
                    const double A=.224399475*J;
                    W.Orb(J%5?Chestnut:Cedar,{7.16*std::cos(A),1.4+6.63*std::sin(A),21.6+1.68*std::cos(A)},
                        {4.7,4.3,6.11},FRotator(14.,0.,-17.));
                }
                W.Orb(Indigo,{8.03,2.2,10.91},{2.41,2.69,3.14});
                W.Coin(W.Base,Brass,{8.08,3.4,10.91},1.86,.43);
            }else if(Print){
                W.Rod(Brass,{-1.24,12.31,13.4},{1.24,12.31,13.4},.46);
                for(int K=0;K<2;++K)for(int J=0;J<19;++J){
                    const double A=.3306939635*(J+.45*K);
                    W.Orb((J+K)%6?Ebony:Stone,{(8.11-1.93*K)*std::cos(A),(8.37-2.1*K)*std::sin(A),
                                19.61+3.69*K+.66*std::sin(6.*A)},{4.52,4.62,5.21});
                }
            }else{
                W.Orb(Ebony,{0.,-10.42,14.61},{9.11,12.76,13.12});
                W.Post(Jade,{0.,-14.,10.27},8.91,2.9);
                W.Limb(Ebony,{0.,-14.,10.33},{1.19,-14.27,-7.31},8.17,7.77,12.);
                W.Limb(Chestnut,{2.07,-17.31,9.83},{3.67,-17.46,-9.21},1.41,1.36,2.);
            }
        }

        static void Clothes(Workshop& W,bool Print,bool Apprentice=false)
        {
            const Tone Cloth=Apprentice?Sea:Print?Navy:Rose,Skin=Print?Mahogany:Honey;
            const double Hip=Print?88.:85.,Shoulder=Print?137.:133.,Elbow=Print?110.:107.;
            for(double S:{-1.,1.}){
                const double X=S*9.1,Y=S*(Print?3.71:-2.12);
                if(Apprentice){
                    const int J=S<0.?0:1;
                    const Group Top=Group(Axle0+J*3);
                    W.Base=Top;
                    W.Limb(Indigo,{0.,0.,0.},{0.,1.,-38.},16.,18.,12.);
                    W.Base=Group(Top+1);
                    W.Orb(Indigo,{0.,0.,0.},{13.5,14.6,13.5});
                    W.Limb(Navy,{0.,0.,0.},{0.,-1.,-36.},12.6,15.24,11.);
                    W.Post(Orange,{0.,-.8,-26.},14.,2.);
                    W.Base=Group(Top+2);
                    W.Orb(Carbon,{0.,0.,3.6},{14.71,16.77,22.1});
                    W.Orb(Ebony,{0.,5.2,-3.4},{14.,26.,12.9});
                    W.Orb(Carbon,{0.,5.4,-8.32},{14.4,27.4,5.36});
                    W.Base=Arthur;
                }else{
                    const FVector Knee(X,3.12+Y,47.3);
                    W.Limb(Indigo,{S*8.3,-1.72,Hip},Knee,16.,18.,12.);
                    W.Limb(Navy,Knee,{X,Y,12.4},12.6,15.24,11.);
                    W.Orb(Indigo,Knee,{13.5,14.6,13.5});
                    W.Orb(Carbon,{X,Y,14.6},{14.71,16.77,22.1});
                    W.Orb(Ebony,{X,Y+5.2,7.6},{14.,26.,12.9});
                    W.Orb(Carbon,{X,Y+5.4,2.68},{14.4,27.4,5.36});
                }
                W.Limb(Cloth,{S*17.4,2.31,Shoulder},{S*22.9,4.,Elbow},15.4,16.7,14.);
                W.Orb(Cloth,{S*18.,2.61,Shoulder-2.1},{16.8,16.44,19.13});
                W.Orb(Cloth,{S*22.9,4.,Elbow},{14.,14.3,16.43});
                W.Orb(Print?Ochre:Jade,{S*22.31,4.,Elbow+6.1},{15.1,16.3,4.4},FRotator(S*9.,0.,1.));
            }
            W.Orb(Cloth,{0.,-.8,Hip},{44.,31.,36.});
            W.Orb(Cloth,{0.,1.1,Hip+22.},{38.3,29.2,48.3});
            W.Orb(Cloth,{0.,2.3,Shoulder-10.},{44.,29.7,36.});
            W.Orb(Cloth,{0.,2.53,Shoulder-.7},{46.,25.1,18.});
            W.Orb(Skin,{0.,3.53,Shoulder+8.3},{12.8,13.61,19.9});
            if(Apprentice){
                W.Orb(Sea,{0.,4.,136.},{24.,25.,16.});
                W.Rod(Silver,{0.,14.,87.},{0.,18.,135.},.82);
                W.Coin(W.Base,Brass,{0.,18.,132.},2.18,.7);
                W.Box(Orange,{0.,0.,98.},{39.,29.,2.});
                W.Box(Sea,{8.,17.2,119.},{14.,2.,8.});
                W.Label(W.Base,{8.,18.4,119.},TEXT("SHAW"),2.48f,90.);
                for(int I=0;I<3;++I)W.Box(Orange,{-9.,17.,126.+1.37*I},{7.,1.5,.82});
                return;
            }
            const Tone Bib=Print?Ochre:Cream,Edge=Print?Walnut:Jade;
            W.Orb(Bib,{0.,10.4,96.3},{42.,19.43,69.8});
            W.Box(Bib,{0.,15.3,107.4},{31.,7.3,46.2});
            W.Box(Edge,{0.,19.4,97.11},{32.,4.6,8.7});
            W.Box(Bib,{0.,18.,87.},{31.,7.5,14.1});
            for(double S:{-1.,1.}){
                W.Limb(Edge,{12.1*S,5.,Shoulder+4.4},{10.4*S,17.12,127.8},5.7,4.,3.9);
                W.Rod(Edge,{15.*S,19.3,129.},{15.4*S,20.6,83.},.99);
                W.Coin(W.Base,Brass,{11.*S,20.1,127.1},2.71,1.21);
            }
            if(Print){
                W.Box(Navy,{-8.2,20.1,111.},{10.3,3.1,13.1});
                for(int K=0;K<3;++K)W.Rod(K?Silver:Copper,{-11.+K*3.,19.6,116.},{-13.+3.9*K,19.8,124.-K*1.3},1.3);
                W.Orb(Blue,{7.4,20.31,105.},{6.2,1.43,9.6},FRotator(11.,0.,0.));
            }else{
                W.Limb(Pine,{-9.,20.1,113.},{-4.1,20.1,119.},3.42,1.47,3.1);
                W.Rod(Pine,{-4.,20.1,119.},{-2.1,20.1,125.6},1.);
                W.Rod(Ochre,{-2.1,20.1,125.6},{1.91,20.1,124.8},.76);
                W.Orb(Ebony,{-2.1,20.61,125.6},{1.07,.6,1.09});
                for(int K=0;K<5;++K)W.Rod(Celadon,{-10.+K*.9,21.,114.4},{-13.+K*.9,21.,112.2},.73);
            }
            W.Box(Edge,{7.9,19.39,118.},{12.94,2.41,6.19});
            W.Label(W.Base,{7.9,20.92,118.},Print?TEXT("CLARKE"):TEXT("ORTIZ"),2.23f,90.);
        }

        static void HandsAtWork(Workshop& W,bool Print,bool Apprentice=false)
        {
            const Tone Skin=Print?Mahogany:Honey;
            for(double S:{-1.,1.}){
                const double H=2.9*S;
                W.Limb(Apprentice?Sea:Print?Navy:Rose,{22.9*S,0.,0.},{19.4*S,17.,H},12.1,12.7,11.);
                W.Orb(Apprentice?Orange:Print?Ochre:Cream,{19.*S,16.7,H},{12.,9.7,12.5});
                W.Limb(Skin,{18.8*S,18.,H},{15.31*S,26.,H+1.48},8.31,6.58,4.19);
                for(int J=0;J<4;++J){
                    const double X=15.66*S+1.78*(J-1.5);
                    W.Limb(Skin,{X,26.,H+1.3},{X-2.16*S,31.-J*.54,H-.61},1.74,1.82,1.78);
                }
                W.Limb(Skin,{14.*S,22.,H+1.36},{10.94*S,26.41,H+4.14},2.66,2.4,1.73);
            }
            if(Print){
                W.Box(Lead,{-11.,27.,-1.1},{21.,6.,4.});
                W.Box(Copper,{-17.,27.,3.11},{6.,6.,7.1});
                W.Box(Silver,{14.,26.,6.21},{7.,8.,9.});
                W.Box(Navy,{14.,30.23,7.11},{4.,.8,3.91});
                W.Orb(Blue,{13.2,30.4,2.81},{2.7,1.31,2.31});
            }else{
                W.Box(Cream,{12.9,27.,8.7},{13.8,1.2,16.3},FRotator(7.,0.,1.3));
                for(int J=0;J<4;++J)
                    W.Box(J?Lead:Jade,{13.,28.,14.-J*2.2},{10.,.64,.66},FRotator(7.,0.,1.3));
                W.Rod(Indigo,{-16.21,26.8,-4.6},{-13.4,27.4,12.1},1.3);
                W.Rod(Brass,{-13.4,27.4,12.1},{-13.,27.4,14.},1.38);
            }
        }

        static void People(Workshop& W)
        {
            W.Offset=FVector::ZeroVector;
            const double Heights[]={140.,151.,139.5,144.},Elbows[]={106.,112.,107.,110.};
            for(int I=0;I<4;++I){
                const Group Body=Residents[I],Head=Group(Body+1),Lids=Group(Body+2),Wrist=Group(Body+3);
                const double X=Xs[Speakers[I]]+26.,Y=-1104.,Z=Floors[Speakers[I]]*Rise;
                W.Parts[Body]->SetRelativeLocation({X,Y,Z});
                W.Parts[Head]->SetRelativeLocation({X,Y+3.49,Z+Heights[I]});
                W.Parts[Lids]->SetRelativeLocation({X,Y+3.49,Z+Heights[I]});
                W.Parts[Wrist]->SetRelativeLocation({X,Y+4.,Z+Elbows[I]});
                W.Base=Body;
                if(I<2)Stairs96::Scene::Clothes(W,I==0);else Clothes(W,I==3);
                W.Base=Head;
                if(I<2)Stairs96::Scene::Face(W,I==0);else Face(W,I==3);
                W.Base=Wrist;
                if(I<2)Stairs96::Scene::Gesture(W,I==0);else HandsAtWork(W,I==3);
            }
            W.Add(Pump,Rust,{6.,0.,0.},{18.,2.,2.2});
            W.Coin(Pump,Lead,{0.,1.,0.},5.,3.);
            W.Base=Damp;
            W.Orb(Indigo,{0.,0.,0.},{26.,14.,28.});
            W.Orb(Blue,{-3.,1.,-8.},{23.,14.,26.});
            W.Box(Cream,{-3.,8.,-14.},{13.,1.,3.});
        }

        void Performers(double Time,double Ease,int Site,int Level,int Side,uint64& Mask)
        {
            for(int I=0;I<4;++I){
                const Group Body=Residents[I],Head=Group(Body+1),Lids=Group(Body+2),Wrist=Group(Body+3);
                const bool Active=Site==Speakers[I];
                Attention[I]+=((Active?1.:0.)-Attention[I])*Ease;
                if(!Active&&Level!=Floors[Speakers[I]])continue;
                const double A=Attention[I],P=Time*(1.37+.09*I)+2.34*I;
                const double B=std::sin(P),C=std::cos(P*.69);
                const double Idle=I==0?24.:I==1?19.:I==2?26.:31.;
                const double Nod=A*std::sin(2.17*P)*2.5;
                const double Listen=I==2&&Side==2?5.:0.;
                const double Sway=A*1.22*std::sin(.79*P);
                const FRotator Gaze(1.62*C+Sway+Listen,Idle*(1.-A)+8.*A+1.53*B,
                                    2.+(1.-A)*Idle*.77+Nod+1.24*B);
                const FRotator Motion(1.39*C+Sway,2.08*B,1.81-12.2*A+2.1*C);
                Nodes[Head]->SetRelativeRotation(Gaze);
                Nodes[Wrist]->SetRelativeRotation(Motion);
                Mask|=Bit(Body)|Bit(Head)|Bit(Wrist);
                const double T=std::fmod(Time+I*2.11+.71,4.21+.33*I);
                if(T<.137||(I==2&&T>.26&&T<.351)){
                    Nodes[Lids]->SetRelativeRotation(Gaze);
                    Mask|=Bit(Lids);
                }else if(I>=2){
                    // The compositor checks the sort in her right hand.
                    // Rosa looks from her register to the lift.
                    const Group Eyes=I==2?RosaEyes:MaeEyes;
                    const double Shift=(I==2?.22:-.21)*(1.-A)+.09*std::sin(.91*P);
                    const double Drop=-.12*(1.-A)+.04*B;
                    Nodes[Eyes]->SetRelativeLocationAndRotation({Xs[Speakers[I]]+26.+Shift,-1100.51,
                        Floors[Speakers[I]]*Rise+(I==2?139.5:144.)+Drop},Gaze);
                    Mask|=Bit(Eyes);
                }
                if(I==2&&Side==1){
                    Nodes[Damp]->SetRelativeLocationAndRotation({Xs[3]+7.,-1074.,96.+6.*A+1.31*C},Motion);
                    Mask|=Bit(Damp);
                }
            }
        }

        void Devices(double Time,double Dt,double Ease,int Site,int Dial,int Level,int Side,uint64& Mask)
        {
            const int Places[]={2,5,7};
            for(int I=0;I<3;++I){
                if(Site==Places[I])Prior[I]=FMath::Clamp(Dial,0,2);
                else if(Last<0.)Prior[I]=1;
                Settings[I]+=(Prior[I]-Settings[I])*Ease;
            }
            if(Level==0||Site==2||Site==3){
                Mask|=Bit(Pump)|Bit(Drum)|Bit(PressRoll)|Bit(PressHead)|Bit(Group(PressChoice+Prior[0]));
                PressCycle=std::fmod(PressCycle+Dt*(Site==2?3.8:.69),6.28318530718);
                Nodes[PressRoll]->SetRelativeRotation(FRotator(0.,0.,57.295779513*PressCycle));
                Nodes[Drum]->SetRelativeRotation(FRotator(-57.295779513*PressCycle,0.,0.));
                Nodes[PressHead]->SetRelativeLocation({Xs[2],-1056.,145.+5.*std::cos(PressCycle)});
                Nodes[Pump]->SetRelativeRotation(FRotator(107.-(Side==2?67.:0.)+2.1*std::sin(Time*3.6),0.,0.));
                if(Side==2){
                    Mask|=Bit(Warm)|Bit(Steam);
                    const double A=std::fmod(Time*.53,1.);
                    Nodes[Steam]->SetRelativeLocation({Xs[3]-76.+4.*std::sin(2.71*Time),-1073.,151.+A*19.});
                    const double Scale=.3+1.1*std::sin(A*3.14159265359);
                    Nodes[Steam]->SetRelativeScale3D({Scale,Scale,Scale});
                }
            }
            if(Level==1||Site==5||Site==7){
                Mask|=Bit(Screen)|Bit(NeedleUV)|Bit(Handle)|Bit(Pawl)|
                      Bit(Group(Glass+Prior[1]))|Bit(Group(Basin+Prior[2]));
                const double X=Xs[5]+63.*(Settings[1]-1.);
                Nodes[Screen]->SetRelativeLocation({X,-1049.,Rise+149.});
                Nodes[NeedleUV]->SetRelativeLocation({Xs[5],-1040.,Rise+149.+27.*std::sin(Time*1.26)});
                BlueLight->SetRelativeLocation({X,-1016.,Rise+157.});
                BlueLight->SetIntensity(float(146.+13.*std::sin(Time*1.97)));
                Nodes[Handle]->SetRelativeRotation(FRotator(43.*(1.-Settings[2]),0.,0.));
                Nodes[Pawl]->SetRelativeLocation({Xs[7]+65.*(Settings[2]-1.),-1032.,Rise+76.});
                PoolLight->SetRelativeLocation({Xs[7]-268.,-1418.-528.*Settings[2],Rise+54.});
            }
        }

        USceneComponent *Tea98=nullptr,*Guests98=nullptr;
        USceneComponent *NellBody=nullptr,*NellHead=nullptr,*NellEyes=nullptr,*NellLids=nullptr,*NellArms=nullptr;
        USceneComponent *NellHip[2]{},*NellKnee[2]{},*NellBoot[2]{};
        void ApprenticePose(double Time,int Stage,bool ReadAloud,bool Stayed,int Site,int Floor,
                            const Route87::State::EscortPose98& Walk)
        {
            const bool Upper=Stage==2||Stage==4;
            const int Stop=Upper?7:3;
            const bool Active=Site==Stop;
            const bool Visible=Stage>=1&&Stage<=4&&(Walk.Visible||Active||Floor==Floors[Stop]);
            if(NellBody->IsVisible()!=Visible)NellBody->SetVisibility(Visible,true);
            if(!Visible)return;
            const bool Quiet=(Stage==4&&!Stayed)||(Stage==3&&!ReadAloud);
            const double Breath=std::sin(Time*1.52+4.019),Shift=std::sin(Time*.91);
            const double Stride=Walk.Visible?FMath::Clamp(Walk.Pace/2.1,0.,1.):0.;
            const double Gait=Walk.Distance*6.283185307179586/1.89;
            const double Swing=Stride*std::cos(Gait);
            for(int J=0;J<2;++J){
                const double S=J?1.:-1.;
                const double Lift=std::max(0.,S*std::sin(Gait));
                const double Bend=Stride*(8.+42.*Lift*Lift);
                const double Hip=S*27.*Swing+Bend*.5;
                NellHip[J]->SetRelativeRotation(FRotator(0.,0.,Hip));
                NellKnee[J]->SetRelativeRotation(FRotator(0.,0.,-Bend));
                NellBoot[J]->SetRelativeRotation(FRotator(0.,0.,Bend-Hip));
            }
            if(Walk.Visible){
                NellBody->SetRelativeLocationAndRotation(
                    {100.*Walk.X,100.*Walk.Y,100.*Walk.Z-7.*Swing*Swing},FRotator(0.,Walk.Yaw,0.));
                NellHead->SetRelativeRotation(FRotator(1.3*Breath,3.*Shift,2.));
                NellArms->SetRelativeRotation(FRotator(3.*Swing,13.*Swing,14.+4.*Breath));
            }else{
                NellBody->SetRelativeLocationAndRotation(
                    {Xs[Stop]-(Upper?138.:61.),Upper?-1090.:-1104.,Upper?Rise:0.},
                    FRotator(0.,Upper?-7.:-15.,0.));
                NellHead->SetRelativeRotation(FRotator(Breath*2.,Active?(Upper?-4.:-12.-18.*Shift):13.,
                    (Quiet?16.:1.)+2.1*Breath));
                NellArms->SetRelativeRotation(FRotator(1.2*Breath,2.6*Shift,Quiet?14.:-9.+6.*Shift));
            }
            const bool Blink=std::fmod(Time+.74,4.12)<.124;
            if(NellEyes->IsVisible()==Blink)NellEyes->SetVisibility(!Blink,true);
            if(NellLids->IsVisible()!=Blink)NellLids->SetVisibility(Blink,true);
        }

    public:
        bool Build(APawn* Owner)
        {
            if(Nodes[Quay])return true;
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
            Quayside(W);Facade(W);Interior(W);Baths(W);Lift(W);Notice(W);
            for(int I=0;I<8;++I)if(I!=6)Counter(W,I);
            Lockers(W);Press(W);Viewer(W);LaneGate(W);People(W);
            {
                USceneComponent* Service[GroupCount]{};
                const FVector Shelf(Xs[7]-100.,-1024.,Rise+116.);
                Tea98=Service[NellFare]=NewFrame(Anchor,Shelf);
                Guests98=Service[BathPacket]=NewFrame(Anchor,Shelf);
                TUniquePtr<Workshop> Tray(new Workshop{Owner,Service,{Cube,Column,Globe}});
                Tray->Add(NellFare,Brass,{0.,0.,-1.5},{45.,24.,3.});
                Tray->Add(NellFare,Cream,{0.,0.,1.},{16.,16.,1.4},FRotator::ZeroRotator,Cylinder);
                Tray->Add(NellFare,Sea,{0.,0.,6.8},{11.,11.,10.4},FRotator::ZeroRotator,Cylinder);
                Tray->Add(NellFare,Cream,{0.,0.,12.},{11.4,11.4,.6},FRotator::ZeroRotator,Cylinder);
                Tray->Add(NellFare,Claret,{0.,0.,12.3},{9.8,9.8,.2},FRotator::ZeroRotator,Cylinder);
                for(double S:{-1.,1.}){
                    for(int J=0;J<10;++J){
                        const double A=J*.31415926536,B=A+.31415926536;
                        Tray->Rod(S<0.?Brass:Sea,{S*(5.+3.6*std::sin(A)),0.,7.+3.4*std::cos(A)},
                            {S*(5.+3.6*std::sin(B)),0.,7.+3.4*std::cos(B)},.8,NellFare);
                    }
                    Tray->Add(BathPacket,Cream,{15.*S,-3.,1.},{12.,12.,1.2},FRotator::ZeroRotator,Cylinder);
                    Tray->Add(BathPacket,Buff,{15.*S,-3.,6.},{8.,8.,9.},FRotator::ZeroRotator,Cylinder);
                    Tray->Add(BathPacket,Claret,{15.*S,-3.,10.5},{7.,7.,.3},FRotator::ZeroRotator,Cylinder);
                }
                Tea98->SetVisibility(false,true);
                Guests98->SetVisibility(false,true);
            }
            // A local batch table keeps the independent rig out of the shared 64-bit scene mask.
            USceneComponent* Rig[GroupCount]{};
            NellBody=Rig[Arthur]=NewFrame(Anchor,FVector::ZeroVector);
            NellHead=Rig[ArthurHead]=NewFrame(NellBody,{0.,3.49,139.5});
            NellEyes=Rig[RosaEyes]=NewFrame(NellHead,FVector::ZeroVector);
            NellLids=Rig[ArthurLid]=NewFrame(NellHead,FVector::ZeroVector);
            NellArms=Rig[ArthurHand]=NewFrame(NellBody,{0.,4.,107.});
            for(int J=0;J<2;++J){
                const int First=Axle0+J*3;
                NellHip[J]=Rig[First]=NewFrame(NellBody,{J?9.1:-9.1,0.,85.});
                NellKnee[J]=Rig[First+1]=NewFrame(NellHip[J],{0.,1.,-38.});
                NellBoot[J]=Rig[First+2]=NewFrame(NellKnee[J],{0.,-1.,-36.});
            }
            TUniquePtr<Workshop> CastShop(new Workshop{Owner,Rig,{Cube,Column,Globe}});
            CastShop->Base=Arthur;Clothes(*CastShop,false,true);
            CastShop->Base=ArthurHead;Face(*CastShop,false,true);
            CastShop->Base=ArthurHand;HandsAtWork(*CastShop,false,true);
            NellBody->SetVisibility(false,true);
            for(auto* Node:Nodes)Node->SetVisibility(false,true);
            return true;
        }

        void Hide()
        {
            if(Tea98&&Tea98->IsVisible())Tea98->SetVisibility(false,true);
            if(Guests98&&Guests98->IsVisible())Guests98->SetVisibility(false,true);
            if(NellBody&&NellBody->IsVisible())NellBody->SetVisibility(false,true);
            if(Shown)Show(0);
            Last=-1.;
        }

        void Update(double Time,int Site,int Dial,bool Wet,int Level,double Height,
                    double Gate,int Decision,int Side,int Previous,int Custody=0,int Docket=0,int Letter=0,int Keepsake=0,
                    int NellStage=0,bool ReadAloud=false,bool Stayed=false,
                    Route87::State::EscortPose98 Walk={},int TeaSetting=0)
        {
            if(!Nodes[Quay]||!std::isfinite(Time)||!std::isfinite(Height)||!std::isfinite(Gate)){
                Hide();return;
            }
            const bool Cut=Last<0.||Time<Last||Time-Last>1.;
            const double Dt=Cut?0.:FMath::Clamp(Time-Last,0.,.15);
            const int Floor=FMath::Clamp(Level,0,1);
            const int Order=Decision>=1&&Decision<=4?Decision:0;
            const int Mark=Previous>=1&&Previous<=4?Previous:0;
            uint64 Mask=Bit(Quay)|Bit(Hall)|Bit(Pool)|Bit(City)|Bit(Clock);
            if(Mark!=LastMark){
                const TCHAR* From[]={TEXT("SPINDLE"),TEXT("OPEN LOG"),TEXT("PRIVATE CALL"),TEXT("CUTOFF"),TEXT("PAIRED LINE")};
                Earlier->SetText(FText::FromString(From[Mark]));
                LastMark=Mark;
            }
            if(Order!=LastOrder){
                const TCHAR* Status[]={TEXT("PENDING"),TEXT("SIGNED"),TEXT("BLANK"),TEXT("RECALLED"),TEXT("HAND DELIVERY")};
                Receipt->SetText(FText::FromString(Status[Order]));
                LastOrder=Order;
            }
            const bool Serve=(Floor==1||Site==7)&&TeaSetting>0;
            if(Tea98&&Tea98->IsVisible()!=Serve)Tea98->SetVisibility(Serve,true);
            if(Guests98&&Guests98->IsVisible()!=(Serve&&TeaSetting==1))Guests98->SetVisibility(Serve&&TeaSetting==1,true);
            if((Floor==1||Site==7)&&(Keepsake==1||Keepsake==2))
                Mask|=Bit(Keepsake==1?NellFare:BathPacket);
            if(Docket>=1&&Docket<=3&&Letter>=1&&Letter<=2){
                Mask|=Bit(Group(DocketFirst+Docket-1))|Bit(Group(DocketFirst+Letter+2));
            }
            if((Custody==1||Custody==2)&&(Floor==0||Site==2)){
                Mask|=Bit(Clip)|Bit(Custody==1?BlankPaper:Envelope);
                Nodes[Clip]->SetRelativeRotation(FRotator(Custody==1?5.33*std::sin(Time*6.08+.27*std::sin(Time*1.4)):0.,0.,0.));
            }
            if(Order==1||Order==2)Mask|=Bit(Slip);
            if(Wet){
                Mask|=Bit(Gloss)|Bit(Rain);
                Nodes[Rain]->SetRelativeLocation({0.,0.,11.-std::fmod(Time*264.,78.)});
            }
            if(std::fmod(Time,2.13)<1.09)Mask|=Bit(Beacons);
            Nodes[Clock]->SetRelativeRotation(FRotator(81.-std::fmod(Time*6.,360.),0.,0.));
            MoveCar(Height,Gate,Mask);
            Performers(Time,Cut?1.:1.-std::exp(-Dt*4.83),Site,Floor,Side,Mask);
            Devices(Time,Dt,Cut?1.:1.-std::exp(-Dt*13.7),Site,Dial,Floor,Side,Mask);
            ApprenticePose(Time,NellStage,ReadAloud,Stayed,Site,Floor,Walk);
            Show(Mask);
            Last=Time;
        }
    };
}
