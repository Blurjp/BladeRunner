#pragma once
#include "Lane95.h"

// Meridian Court. Route87 owns walkability, lift travel and checkpointing.
// All positions below are in centimetres relative to the east-quay datum.
// The front windows face +Y. The lift and the stairs increase world Z.
namespace Stairs96
{
    inline FVector Origin(){return Causeway94::Origin();}
    inline constexpr double Xs[]={89000.,89900.,92000.,89500.,93000.,89900.,92800.,95500.};
    inline constexpr int Storeys[]={0,0,0,1,1,2,2,0};
    inline constexpr double Rise=440.;
    inline constexpr double Shaft=94300.;

    inline void Frame(int Site,bool Clean,FVector& Eye,FVector& Target,float& Fov)
    {
        const int I=FMath::Clamp(Site,0,7);
        const bool Person=I==0||I==1||I==3||I==5;
        const double H[]={138.,139.,136.,136.,123.,148.,143.,157.};
        const double Range[]={228.,235.,243.,228.,234.,246.,232.,261.};
        const double Shift=Clean?(Person?24.:0.):Range[I]*.366;
        Target=Origin()+FVector(Xs[I]+Shift,I==0||I==7?-188.:-1092.,H[I]+Storeys[I]*Rise);
        Eye=Target+FVector(Person?-9.:5.,Range[I],Person?14.:I==4?39.:22.);
        Fov=Clean?60.f:84.f;
    }

    // The shared workshop collects identical materials and shapes in one
    // instanced batch per moving frame. This scene owns its own components.
    class Scene : private Causeway94::Scene
    {
        static constexpr Group Quay=Pier,Hall=Shed,Set=Exchange,City=Channel,Gloss=Buoys,Drum=Wander;
        static constexpr Group June=Hull,JuneEyes=Starboard,Omar=Leon,OmarEyes=LeonLid;
        static constexpr Group Ruth=Arthur,Steam=Churn,LockedDoor=Hydro1,Sealed=Hydro2;
        static constexpr Group Car=Hydro0,FirstDoor=Axle0,LandingLight=HydroPointer;
        static constexpr Group Inlet=Print0,Stroke=Cutter,Slide=PressArm,NeedleBar=Ticket;
        static constexpr Group Tension=Line0,Flywheel=HeronHead,Parcel=Breaker,Returned=Semaphore;
        static constexpr Group Pointer=Perch,Voice=VU,CallLight=Reverse,HandsClock=RoofFan;
        static constexpr Group Residents[]={Grace,Ruth,June,Omar};
        static constexpr int Conversations[]={0,1,3,5};
        static constexpr Tone Trim[]={Pine,Burgundy,Navy};
        static constexpr Tone Highlight[]={Mint,Gold,Ice};
        static constexpr Tone Surface[]={Tile,Oak,Walnut};
        static constexpr const TCHAR* Names[]={TEXT("0    /    POST HALL"),TEXT("1    /    MENDING ROOMS"),TEXT("2    /    APARTMENTS")};
        static constexpr const TCHAR* Index[]={TEXT("I"),TEXT("II"),TEXT("III")};
        static constexpr const TCHAR* Settings[]={TEXT("LEFT"),TEXT("CENTER"),TEXT("RIGHT")};
        static constexpr const TCHAR* Signs[]={TEXT("NO BROADCAST"),TEXT("ON AIR"),TEXT("HOUSE ONLY"),TEXT("LINE DOWN"),TEXT("SECOND LINE")};
        int RouteMark=-1;
        double Attention[4]{},Knobs[3]{1.,1.,1.};
        UTextRenderComponent* GateText=nullptr;
        UPointLightComponent* ReceiverGlow=nullptr;
        UPointLightComponent* TubeGlow=nullptr;

        static void Shore(Workshop& W)
        {
            W.Base=Quay;
            W.Box(Sea,{92200.,0.,-67.},{7800.,290.,130.});
            W.Box(Copper,{92200.,114.,.24},{7800.,6.,.4});
            W.Box(Brass,{92200.,-122.,.24},{7800.,5.,.4});
            Lane95::Scene::Rail(W,88300.,96100.,149.);
            Lane95::Scene::Rail(W,88300.,88750.,-151.);
            Lane95::Scene::Rail(W,95150.,95350.,-151.);
            Lane95::Scene::Rail(W,95650.,96100.,-151.);
            W.Box(Lead,{96104.,0.,55.},{6.,298.,110.});
            W.Box(Copper,{96104.,0.,112.},{8.,298.,7.});
            for(int I=0;I<78;++I){
                const double X=88350.+I*100.;
                W.Box(I%8?Tile:Lead,{X,0.,-3.7},{99.,289.,7.4});
                if(I%2)W.Box(Cream,{X,-99.,.26},{31.,5.,.37});
                if(I%5==0){
                    W.Box(Carbon,{X,0.,-100.},{63.,297.,21.});
                    W.Post(Lead,{X,78.,-194.},68.,277.);
                    W.Post(Copper,{X,78.,-125.},72.,23.);
                }
                const double Y=41.*std::sin(45.*I);
                W.Add(Gloss,Sea,{X,Y,.16},{92.,96.,.29},FRotator(0.,28.*I,0.),Ball);
                if(I%3)W.Add(Gloss,I%5?Mist:Stone,{X+8.,Y,.38},{9.,72.,.32},FRotator(0.,I%2?3.:-4.,0.),Ball);
                for(int J=0;J<3;++J){
                    const double Z=108.+std::fmod(I*103.+J*61.,307.);
                    W.Add(Rain,Mist,{X+29.*(J-1),47.+58.*std::sin(31.*I+J),Z},
                          {.56,.54,22.+2.*J},FRotator(0.,0.,-11.));
                }
            }
            for(int I=0;I<8;++I){
                const double X=88500.+1040.*I;
                W.Post(Carbon,{X,150.,180.},11.,365.);
                W.Post(Brass,{X,150.,159.},14.,32.);
                W.Rod(Copper,{X,150.,316.},{X,46.,391.},9.);
                W.Post(Sea,{X,46.,367.},49.,58.);
                W.Post(I%2?Amber:Ice,{X,46.,341.},38.,37.);
                W.Post(Brass,{X,46.,324.},45.,5.);
                W.Lamp({X,46.,301.},I%2?FLinearColor(1.f,.66f,.36f):FLinearColor(.26f,.57f,.92f),1471.f,561.f);
            }
            W.Base=City;
            // Continue the estuary from the east face of Night Lane.
            W.Box(Water,{93024.,-58.,-221.},{5500.,7218.,152.});
            W.Box(Water,{96974.,-58.,-221.},{2400.,7218.,152.});
            for(int I=0;I<9;++I){
                const double X=89561.+1001.*I;
                const double H=1443.+std::fmod(I*771.+413.,2319.);
                W.Box(Indigo,{X,2560.,H*.5-90.},{967.,1163.,H+181.});
                W.Box(Sea,{X-79.,3289.,H*.81},{1036.,693.,H*1.73});
                W.Box(Lead,{X+221.,2586.,H},{352.,738.,.56*H});
                W.Box(Rust,{X-151.,1934.,H*.5},{141.,98.,H});
                W.Box(I%2?Ice:Gold,{X-149.,1883.,H*.5},{11.,9.,H*.94});
                for(int J=0;J<6;++J){
                    W.Box(Tile,{X+193.,1936.,111.+H*J/7.},{399.,102.,135.});
                    W.Box((I+J)%4?Mist:Amber,{X+193.,1879.,124.+H*J/7.},{322.,17.,29.});
                }
                W.Post(Lead,{X+221.,2586.,1.28*H},9.,292.);
                W.Add(Beacons,Vermilion,{X+221.,2586.,1.28*H+154.},{23.,23.,27.},FRotator::ZeroRotator,Cylinder);
                if(I%3==1){
                    W.Box(Lead,{X,1220.,1134.},{216.,1712.,213.});
                    W.Box(Sea,{X,1235.,1190.},{239.,1736.,104.});
                    for(double S:{-1.,1.}){
                        W.Box(Amber,{X+116.*S,1220.,1136.},{21.,1697.,16.});
                        W.Rod(Carbon,{X+104.*S,1729.,1751.},{X+104.*S,736.,1231.},17.);
                    }
                    W.Post(Indigo,{X,422.,503.},122.,1163.);
                    W.Post(Brass,{X,422.,1009.},162.,91.);
                }
            }
        }

        static void Facade(Workshop& W)
        {
            W.Base=Hall;
            W.Box(Sea,{91950.,-760.,-93.},{6400.,1230.,157.});
            W.Box(Lead,{91950.,-722.,1362.},{6400.,1194.,103.});
            W.Box(Indigo,{91950.,-849.,1653.},{6197.,877.,517.});
            W.Box(Copper,{91950.,-359.,1436.},{6284.,132.,28.});
            for(int J=0;J<7;++J){
                const double X=89331.+J*862.;
                const double H=613.+std::fmod(J*229.,899.);
                W.Box(Sea,{X,-756.,1834.+H*.5},{641.,764.,H});
                W.Box(Lead,{X-188.,-751.,1905.+H},{152.,762.,218.});
                W.Box(Brass,{X+175.,-369.,1834.+H*.5},{19.,18.,H*.89});
                for(int I=0;I<5;++I){
                    W.Box(Tile,{X-41.,-355.,1834.+H*(.1+.18*I)},{325.,46.,81.});
                    W.Box((I+J)%3?Stone:Amber,{X-41.,-328.,1834.+H*(.1+.18*I)},{298.,11.,49.});
                }
                W.Post(Lead,{X,-623.,1915.+H},14.,161.);
                W.Add(Beacons,Vermilion,{X,-623.,2000.+H},{31.,31.,28.},FRotator::ZeroRotator,Cylinder);
            }
            // A sheltered entrance is set back from the towpath. The
            // plaque sits above the cover and the clock faces the river.
            W.Box(Indigo,{91950.,-122.,1193.},{1570.,95.,153.});
            W.Box(Brass,{91950.,-72.,1193.},{1528.,17.,126.});
            W.Box(Pine,{91950.,-61.,1193.},{1491.,9.,102.});
            W.Label(Hall,{91950.,-53.,1193.},TEXT("M E R I D I A N    C O U R T"),73.f,90.);
            for(double X:{89500.,94300.}){
                W.Box(Carbon,{X,-138.,342.},{798.,78.,106.});
                W.Box(Brass,{X,-89.,342.},{778.,24.,89.});
                W.Box(Pine,{X,-71.,342.},{755.,17.,78.});
                W.Label(Hall,{X,-57.,342.},X==89500.?TEXT("MERIDIAN COURT"):TEXT("RESIDENT LIFT"),44.f,90.);
                W.Box(Sea,{X,-89.,269.},{901.,222.,23.},FRotator(0.,0.,6.));
                W.Box(Brass,{X,21.,258.},{908.,8.,24.});
                W.Box(Pearl,{X,-34.,247.},{719.,85.,6.});
                W.Lamp({X,-56.,212.},{1.f,.66f,.33f},1433.f,412.f);
                W.Label(Hall,{X,-207.,305.},TEXT("WATERFRONT"),31.f);
                for(double S:{-1.,1.}){
                    W.Box(Carbon,{X+121.*S,-165.,137.},{31.,75.,274.});
                    W.Box(Brass,{X+107.*S,-145.,127.},{6.,31.,254.});
                    W.Box(Cream,{X+91.*S,-181.,.4},{5.,92.,.62});
                    W.Box(Amber,{X+109.*S,-127.,175.},{10.,6.,101.});
                }
            }
            W.Add(LockedDoor,Navy,{89500.,-164.,124.},{211.,17.,248.});
            for(int J=0;J<13;++J)
                W.Add(LockedDoor,Lead,{89500.,-164.,12.+18.*J},{209.,23.,8.});
            W.Add(LockedDoor,Rust,{89500.,-164.,133.},{183.,31.,45.});
            W.Label(LockedDoor,{89500.,-147.,133.},TEXT("EAST DOOR   >"),18.f,90.);
            W.Label(LockedDoor,{89500.,-181.,133.},TEXT("USE LIFT EXIT"),18.f);
            W.Add(LockedDoor,Vermilion,{89500.,-132.,277.},{198.,9.,7.});
            W.Box(Mint,{89500.,-138.,277.},{198.,7.,6.});
            W.Box(Mint,{94300.,-132.,277.},{198.,9.,7.});
            W.Coin(Hall,Brass,{91000.,-111.,297.},157.,35.);
            W.Coin(Hall,Cream,{91000.,-92.,297.},139.,7.);
            for(int J=0;J<12;++J){
                const double A=J*.5235987756;
                W.Box(Navy,{91000.+61.*std::cos(A),-87.,297.+61.*std::sin(A)},{11.,3.,4.},FRotator(30.*J,0.,0.));
            }
            W.Rod(Navy,{91000.,-85.,297.},{90977.,-85.,263.},6.);
            W.Parts[HandsClock]->SetRelativeLocation({91000.,-83.,297.});
            W.Add(HandsClock,Rust,{26.,0.,0.},{61.,4.,4.});
            W.Coin(HandsClock,Gold,{0.,2.,0.},13.,3.);
        }

        static void Windows(Workshop& W,int Level,double A,double B)
        {
            const double Mid=.5*(A+B),Span=B-A;
            const Tone FrameTone=Trim[Level];
            W.Box(FrameTone,{Mid,-161.,51.},{Span,27.,102.});
            W.Box(Brass,{Mid,-164.,103.},{Span,42.,8.});
            W.Box(FrameTone,{Mid,-161.,336.},{Span,36.,174.});
            W.Box(Lead,{Mid,-161.,232.},{Span,17.,8.});
            W.Box(Highlight[Level],{Mid,-142.,252.},{Span,8.,7.});
            W.Box(Lead,{Mid,-166.,378.},{Span,58.,34.});
            W.Pane(Hall,{Mid,-166.,176.},{Span,2.,148.});
            const int Count=1+int(Span/218.);
            for(int J=0;J<Count;++J){
                const double X=A+Span*(J+.5)/Count;
                W.Box(Lead,{X,-165.,174.},{12.,32.,151.});
                W.Box(Copper,{X,-146.,174.},{6.,8.,146.});
                if(J%5==1)W.Box(Cream,{X,-151.,298.},{81.,37.,27.});
            }
        }

        static void Room(Workshop& W,int Level)
        {
            W.Base=Hall;
            W.Offset={0.,0.,Rise*Level};
            const Tone Brand=Trim[Level],Floor=Surface[Level],Strip=Highlight[Level];
            if(Level==1){
                // Four real slabs around the 14 x 3 m stairwell.
                W.Box(Floor,{89575.,-647.5,-12.5},{1650.,1005.,25.});
                W.Box(Floor,{93475.,-647.5,-12.5},{3350.,1005.,25.});
                W.Box(Floor,{91100.,-347.5,-12.5},{1400.,405.,25.});
                W.Box(Floor,{91100.,-1000.,-12.5},{1400.,300.,25.});
            }else W.Box(Floor,{91950.,-647.5,-12.5},{6400.,1005.,25.});
            W.Box(Brand,{91950.,-160.,415.},{6400.,39.,47.});
            W.Box(Carbon,{91950.,-158.,259.},{6400.,27.,16.});
            if(Level==0){
                Windows(W,Level,88750.,88800.);
                Windows(W,Level,89200.,89380.);
                W.Box(Pine,{89000.,-161.,332.},{400.,39.,138.});
                Windows(W,Level,89620.,94180.);
                Windows(W,Level,94420.,95150.);
                for(double X:{89500.,94300.})W.Box(Pine,{X,-160.,332.},{234.,39.,138.});
            }else Windows(W,Level,88750.,95150.);
            W.Box(Brand,{91430.,-1163.,207.},{5360.,26.,414.});
            W.Box(Brand,{94820.,-1163.,207.},{660.,26.,414.});
            W.Box(Carbon,{Shaft,-1163.,338.},{386.,26.,152.});
            W.Box(Brass,{91430.,-1146.,92.},{5360.,12.,6.});
            W.Box(Brass,{94820.,-1146.,92.},{660.,12.,6.});
            for(double X:{88768.,95132.}){
                W.Box(Brand,{X,-655.,208.},{23.,1007.,415.});
                W.Box(Copper,{X,-655.,95.},{42.,1003.,7.});
                W.Box(Strip,{X,-655.,271.},{43.,991.,6.});
            }
            for(int J=0;J<32;++J){
                const double X=88850.+200.*J;
                W.Box(Level?Cedar:Sea,{X,-354.,.12},{2.,363.,.21});
                W.Box(Level?Cedar:Sea,{X,-948.,.12},{2.,176.,.21});
                if(Level!=1||X<90400.||X>91800.)
                    W.Box(Level?Cedar:Sea,{X,-699.,.12},{2.,325.,.21});
                if(J%3==0){
                    if(Level!=0||X<90400.||X>91800.){
                        W.Box(Carbon,{X,-655.,397.},{21.,987.,34.});
                        W.Box(Cream,{X,-662.,378.},{9.,621.,5.});
                    }else{
                        W.Box(Brass,{X,-369.,394.},{18.,319.,21.});
                        W.Box(Lead,{X,-1011.,394.},{17.,264.,21.});
                    }
                }
            }
            W.Box(Brass,{91950.,-297.,.3},{6320.,5.,.31});
            W.Box(Brass,{91950.,-474.,.3},{6320.,5.,.31});
            W.Box(Strip,{91950.,-896.,.3},{6320.,4.,.31});
            W.Box(Brass,{91950.,-997.,.3},{6320.,4.,.31});
            for(int J=0;J<9;++J){
                const double X=89054.+717.*J;
                if(Level==0&&X>90300.&&X<91900.)continue;
                W.Post(Lead,{X,-443.,366.},8.,81.);
                W.Post(Brass,{X,-443.,332.},37.,12.);
                W.Post(Cream,{X,-443.,313.},54.,28.);
                W.Post(Brand,{X,-443.,298.},64.,6.);
                W.Lamp({X,-470.,281.},Level==1?FLinearColor(1.f,.7f,.44f):
                       Level==2?FLinearColor(.5f,.73f,1.f):FLinearColor(.63f,.97f,.87f),1573.f,536.f);
            }
            for(double X:{88950.,91950.,94950.}){
                W.Box(Lead,{X,-1128.,302.},{392.,19.,63.});
                W.Box(Brand,{X,-1111.,302.},{384.,17.,54.});
                W.Label(Hall,{X,-1100.,302.},Names[Level],26.1f,90.);
            }
            // The pneumatic route follows the north wall, turning into
            // the building riser and leaving the whole corridor clear.
            for(double Z:{341.,373.}){
                W.Rod(Copper,{88830.,-1111.,Z},{95085.,-1111.,Z},13.);
                for(int J=0;J<18;++J)
                    W.Box(Brass,{88900.+361.*J,-1111.,Z},{13.,18.,18.});
            }
            W.Offset=FVector::ZeroVector;
        }

        static void Staircase(Workshop& W)
        {
            W.Base=Hall;
            // Align each tread to the guided ramp at the centre of its
            // run. The maximum discrepancy at either edge is 7.86 cm.
            for(int J=0;J<28;++J){
                const double X=90425.+50.*J,H=(J+.5)*Rise/28.;
                W.Box(Oak,{X,-700.,H-5.},{50.,298.,10.});
                W.Box(Brass,{X-23.,-700.,H-.85},{5.,297.,2.});
                W.Box(Walnut,{X-21.,-700.,H-12.},{7.,297.,19.});
                for(double S:{-1.,1.}){
                    W.Box(Lead,{X,-700.+S*142.,H-12.},{51.,16.,21.});
                    W.Box(J%4?Cream:Amber,{X-25.,-700.+S*126.,H-6.},{2.,21.,4.});
                }
            }
            // The low entrance is on the west and the high landing is on
            // the east. Neither set of guard rails crosses its landing.
            for(double S:{-1.,1.}){
                const double Y=-700.+S*150.;
                W.Box(Lead,{91100.,Y,434.},{1410.,11.,12.});
                W.Box(Brass,{91100.,Y,552.},{1410.,9.,8.});
                W.Box(Lead,{91100.,Y,499.},{1407.,6.,5.});
                W.Box(Carbon,{91100.,Y,12.},{1407.,9.,24.});
                W.Rod(Brass,{90400.,Y,112.},{91800.,Y,552.},9.);
                W.Rod(Copper,{90400.,Y,54.},{91800.,Y,494.},6.);
                W.Rod(Lead,{90400.,Y,1.},{91800.,Y,441.},16.);
                W.Rod(Pine,{90400.,Y,-26.},{91800.,Y,414.},18.);
                for(int J=0;J<=14;++J){
                    const double X=90400.+100.*J;
                    W.Box(Carbon,{X,Y,276.},{7.,8.,552.});
                    W.Box(Brass,{X,Y,490.},{10.,12.,21.});
                    W.Box(Copper,{X,Y,112.+J*Rise/14.},{11.,12.,13.});
                }
            }
            W.Box(Pine,{91800.,-700.,213.},{8.,299.,426.});
            W.Box(Brass,{91800.,-700.,427.},{11.,299.,11.});
            W.Box(Lead,{90400.,-700.,446.},{11.,303.,12.});
            W.Box(Brass,{90400.,-700.,552.},{9.,303.,8.});
            for(int K=-2;K<=2;++K)W.Box(Carbon,{90400.,-700.+K*53.,499.},{6.,7.,104.});
            W.Box(Pine,{90400.,-700.,495.},{12.,276.,54.});
            W.Label(Hall,{90392.,-700.,495.},TEXT("STAIR   /   EAST"),21.f,180.);
            W.Label(Hall,{91807.,-700.,147.},TEXT("STAIR   /   WEST"),22.f,0.);
            for(double S:{-1.,1.}){
                W.Post(Carbon,{90392.,-700.+S*157.,67.},14.,131.);
                W.Post(Amber,{90392.,-700.+S*157.,141.},15.,24.);
                W.Post(Carbon,{91808.,-700.+S*157.,507.},14.,131.);
                W.Post(Mint,{91808.,-700.+S*157.,581.},15.,24.);
            }
            W.Box(Lead,{91100.,-542.,377.},{536.,13.,71.});
            W.Label(Hall,{91100.,-533.,377.},TEXT("MENDING ROOMS   /   1"),31.f,90.);
            W.Lamp({90881.,-705.,387.},{1.f,.66f,.34f},810.f,463.f);
            W.Lamp({91560.,-704.,663.},{.45f,.87f,1.f},810.f,463.f);
        }

        static void Lift(Workshop& W)
        {
            W.Base=Hall;
            W.Box(Indigo,{Shaft,-1483.,612.},{469.,48.,1538.});
            for(double S:{-1.,1.}){
                W.Box(Lead,{Shaft+222.*S,-1250.,612.},{32.,411.,1538.});
                W.Post(Copper,{Shaft+197.*S,-1397.,615.},11.,1498.);
            }
            for(int I=0;I<3;++I){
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
            W.Label(Car,{0.,-1413.,199.},TEXT("MERIDIAN COURT"),21.f,90.);
            W.Label(Car,{0.,-1413.,162.},TEXT("0    1    2"),16.f,90.);
            for(double S:{-1.,1.}){
                W.Box(Sea,{S*149.,-1288.,141.},{13.,273.,282.});
                W.Box(Copper,{S*138.,-1290.,93.},{9.,239.,9.});
                W.Box(Brass,{S*136.,-1166.,135.},{35.,21.,270.});
                W.Box(Carbon,{S*136.,-1206.,135.},{11.,37.,83.});
                for(int J=0;J<3;++J)W.Coin(Car,Highlight[J],{S*128.,-1206.,112.+21.*J},11.,8.,true);
            }
            W.Lamp({0.,-1281.,244.},{.62f,.88f,1.f},501.f,227.f);
        }

        void WestPorch(Workshop& W)
        {
            W.Base=Set;
            W.Offset={Xs[0],-178.,0.};
            W.Box(Indigo,{0.,-2.,15.},{379.,56.,30.});
            W.Box(Lead,{0.,8.,7.5},{409.,76.,15.});
            W.Box(Brass,{0.,45.,13.},{409.,4.,5.});
            W.Box(Copper,{0.,26.,28.},{381.,7.,4.});
            W.Box(Pine,{0.,-25.,133.},{400.,8.,211.});
            W.Box(Brass,{0.,-18.,157.},{347.,4.,107.});
            W.Box(Navy,{0.,-14.,157.},{339.,4.,98.});
            W.Box(Carbon,{0.,31.,249.},{397.,159.,16.},FRotator(0.,0.,6.));
            W.Box(Gold,{0.,97.,239.},{401.,6.,11.});
            W.Box(Pearl,{0.,27.,235.},{269.,62.,6.});
            for(double S:{-1.,1.}){
                W.Post(Brass,{S*182.,23.,132.},11.,226.);
                W.Post(Lead,{S*182.,23.,49.},19.,69.);
                W.Rod(Copper,{S*182.,23.,189.},{S*182.,77.,240.},7.);
            }
            // A route plate shifts when a different campaign save loads.
            GateText=NewObject<UTextRenderComponent>(W.Owner);
            W.Bind(GateText,Set);
            GateText->SetRelativeLocationAndRotation(W.Offset+FVector(-73.,-9.,162.),FRotator(0.,90.,0.));
            GateText->SetHorizontalAlignment(EHorizTextAligment::EHTA_Center);
            GateText->SetVerticalAlignment(EVerticalTextAligment::EVRTA_TextCenter);
            GateText->SetTextRenderColor(FColor(253,211,154));
            GateText->SetWorldSize(15.f);
            GateText->SetCollisionEnabled(ECollisionEnabled::NoCollision);
            GateText->SetCanEverAffectNavigation(false);
            GateText->RegisterComponent();
            W.Label(Set,{-73.,-9.,190.},TEXT("WEST ENTRANCE"),13.f,90.);
            W.Label(Set,{102.,-9.,180.},TEXT("0 1 2"),19.f,90.);
            W.Lamp({-22.,69.,196.},{1.f,.76f,.43f},361.f,244.f);
            W.Offset=FVector::ZeroVector;
        }

        static void Cabinets(Workshop& W,int I)
        {
            W.Base=Set;
            const int Level=Storeys[I];
            const Tone Brand=Trim[Level];
            W.Offset={Xs[I],-1098.,Level*Rise};
            W.Box(Brand,{0.,38.,43.},{332.,39.,86.});
            W.Box(Copper,{0.,59.,27.},{333.,5.,8.});
            W.Box(Level==0?Cream:Level==1?Oak:Walnut,{0.,38.,89.},{339.,56.,7.});
            W.Box(Brass,{0.,67.,86.},{342.,6.,4.});
            for(int J=-3;J<=3;++J){
                const double X=46.*J;
                W.Box(Lead,{X,59.,56.},{42.,4.,46.});
                W.Box(Brand,{X,62.,56.},{38.,3.,42.});
                W.Box(Brass,{X,65.,66.},{12.,4.,3.8});
            }
            for(double S:{-1.,1.}){
                W.Box(Brand,{S*173.,32.,103.},{11.,27.,206.});
                W.Rod(Brass,{S*173.,32.,203.},{S*137.,32.,233.},7.);
            }
            W.Box(Brand,{0.,33.,231.},{284.,41.,19.});
            W.Box(Highlight[Level],{0.,36.,220.},{257.,26.,5.});
            W.Lamp({-47.,124.,198.},I==6?FLinearColor(.63f,.78f,1.f):FLinearColor(1.f,.783f,.56f),498.f,249.f);
            // Some high cupboards and table lamps are set directly behind
            // each workbench. Keep the public aisle free even at knee level.
            for(double S:{-1.,1.}){
                W.Box(Brand,{S*265.,-28.,117.},{159.,34.,234.});
                for(int K=0;K<3;++K){
                    const double Z=57.+60.*K;
                    W.Box(Copper,{S*265.,-6.,Z},{158.,32.,4.});
                    for(int J=0;J<4;++J){
                        const double X=S*(211.+35.*J);
                        if(Level==0){
                            W.Box(Stone,{X,-8.,Z+21.},{31.,27.,38.});
                            W.Box(Cream,{X,6.,Z+26.},{16.,4.,8.});
                            W.Box(Rust,{X,6.,Z+13.},{7.,3.,9.});
                        }else if(Level==1){
                            const Tone Cloth[]={Lilac,Slicker,Ochre,Velvet};
                            W.Post(Oak,{X,-8.,Z+23.},13.,43.);
                            W.Post(Cloth[(J+K)%4],{X,-8.,Z+21.},22.,32.);
                            W.Post(Cream,{X,-8.,Z+6.},27.,4.);
                            W.Post(Cream,{X,-8.,Z+36.},27.,4.);
                        }else{
                            W.Box((K+J)%2?Cedar:Navy,{X,-9.,Z+21.},{16.,33.,39.});
                            W.Box(Gold,{X,9.,Z+32.},{14.,2.,3.});
                            W.Box(Cream,{X,9.,Z+11.},{14.,2.,4.});
                        }
                    }
                }
            }
            if(I==1||I==3||I==5){
                const TCHAR* Tag=I==1?TEXT("R. WARD  /  SURVEY"):I==3?TEXT("J. FORD  /  REPAIRS"):TEXT("O. BELL  /  NIGHT");
                W.Box(Brand,{-36.,68.,53.},{173.,7.,31.});
                W.Label(Set,{-36.,74.,53.},Tag,11.2f,90.);
                W.Post(Celadon,{111.,31.,101.},18.,17.);
                W.Post(Walnut,{111.,31.,109.6},16.,1.2);
                W.Coin(Set,Celadon,{121.,30.,104.},9.,1.8);
                W.Box(Cream,{-47.,38.,94.},{37.,29.,3.},FRotator(0.,11.,0.));
                for(int J=0;J<4;++J)W.Box(Indigo,{-48.,31.+4.*J,95.8},{24.-J*2.,.8,.36},FRotator(0.,11.,0.));
            }
            if(I==1){
                // The physical parcel leaves with its bearer. The stub on
                // the counter and the returned open lid are separate states.
                W.Add(Sealed,Tan,{-104.,41.,111.},{66.,41.,37.});
                W.Add(Sealed,Oak,{-104.,41.,128.},{68.,44.,8.});
                W.Add(Sealed,Cream,{-104.,41.,111.},{6.,46.,43.});
                W.Add(Sealed,Cream,{-104.,41.,112.},{69.,5.,43.});
                W.Coin(Sealed,Burgundy,{-104.,65.,111.},16.,4.);
                W.Coin(Sealed,Gold,{-104.,68.,111.},9.,3.);
                W.Add(Parcel,Cream,{-104.,44.,94.},{38.,22.,1.8},FRotator(0.,-8.,0.));
                W.Add(Parcel,Indigo,{-104.,44.,95.},{19.,4.,1.},FRotator(0.,-8.,0.));
                W.Add(Returned,Tan,{-104.,41.,107.},{66.,41.,29.});
                W.Add(Returned,Walnut,{-104.,41.,122.},{60.,36.,2.});
                W.Add(Returned,Oak,{-104.,13.,134.},{68.,41.,5.},FRotator(0.,0.,48.));
                W.Coin(Returned,Burgundy,{-104.,62.,104.},11.,3.);
                W.Add(Parcel,Mint,{-104.,71.,86.},{77.,4.,6.});
                W.Add(Returned,Vermilion,{-104.,71.,86.},{77.,4.,6.});
                W.Label(Parcel,{-104.,69.,151.},TEXT("CARRIED"),11.5f,90.);
                W.Label(Returned,{-104.,69.,151.},TEXT("RETURNED"),11.5f,90.);
            }else if(I==3){
                for(int K=0;K<6;++K){
                    W.Orb(K%2?Lilac:Burgundy,{-98.,38.,97.+8.*K},{71.-3.*K,39.,11.},FRotator(2.,K*3.,1.));
                    W.Box(Cream,{-103.,53.,97.+8.*K},{21.,7.,4.});
                }
                W.Coin(Set,Brass,{-47.,37.,99.},10.,2.);
                W.Coin(Set,Brass,{-59.,37.,99.},10.,2.);
                W.Rod(Silver,{-59.,38.,99.},{-32.,47.,104.},2.);
                W.Rod(Silver,{-47.,38.,99.},{-66.,47.,104.},2.);
            }else if(I==5){
                W.Box(Walnut,{-99.,37.,99.},{56.,42.,13.});
                W.Post(Brass,{-99.,37.,109.},39.,11.);
                W.Post(Gold,{-99.,37.,119.},33.,12.);
                W.Orb(Brass,{-99.,37.,126.},{33.,33.,13.});
                W.Post(Lead,{-99.,37.,135.},5.,10.);
                W.Post(Copper,{-99.,37.,141.},12.,3.);
                W.Parts[Steam]->SetRelativeLocation(W.Offset+FVector(110.,31.,112.));
            }
            W.Offset=FVector::ZeroVector;
        }

        void Pneumatic(Workshop& W)
        {
            W.Base=Set;
            W.Offset={Xs[2],-1103.,0.};
            W.Box(Navy,{0.,-11.,143.},{244.,37.,176.});
            W.Box(Brass,{0.,21.,163.},{238.,33.,94.});
            W.Box(Indigo,{0.,41.,163.},{231.,12.,84.});
            W.Box(Lead,{0.,36.,104.},{232.,42.,24.});
            for(int K=0;K<3;++K){
                const double X=74.*(K-1);
                W.Post(Lead,{X,-8.,284.},26.,126.);
                W.Post(Copper,{X,-8.,296.},29.,12.);
                W.Post(Brass,{X,-8.,234.},38.,26.);
                W.Post(Silver,{X,-8.,254.},32.,9.);
                W.Pane(Set,{X,49.,162.},{62.,4.,68.});
                W.Box(Tan,{X,48.,163.},{58.,3.,39.});
                for(double S:{-1.,1.})
                    W.Rod(Walnut,{X+S*28.,51.,181.},{X,51.,159.},1.7);
                W.Coin(Set,Burgundy,{X,52.,159.},11.,2.);
                W.Box(Lead,{X,62.,104.},{61.,8.,22.});
                W.Label(Set,{X,69.,104.},Index[K],11.9f,90.);
                W.Add(Group(Inlet+K),Mint,{X,67.,118.},{57.,5.,6.});
            }
            W.Parts[Stroke]->SetRelativeLocation(W.Offset+FVector(0.,60.,162.));
            W.Label(Set,{0.,59.,231.},TEXT("AIR POST    /    RETURN"),12.5f,90.);
            // The circular selector advances by one third of a turn per
            // detent. Its brass vanes index the three capsule feeds.
            W.Parts[Drum]->SetRelativeLocation(W.Offset+FVector(0.,37.,285.));
            W.Coin(Set,Lead,{0.,20.,285.},84.,21.);
            W.Coin(Set,Brass,{0.,32.,285.},76.,5.);
            W.Coin(Set,Carbon,{0.,35.,285.},69.,3.);
            W.Rod(Gold,{-9.,41.,333.},{0.,41.,324.},4.);
            W.Rod(Gold,{0.,41.,324.},{9.,41.,333.},4.);
            TubeGlow=W.Lamp({0.,76.,180.},{.48f,1.f,.86f},144.f,104.f);
            W.Offset=FVector::ZeroVector;
            W.Base=Drum;
            W.Coin(Drum,Copper,{0.,5.,0.},13.,7.);
            for(int K=0;K<3;++K){
                const double A=1.57079632679+K*2.09439510239;
                const double X=22.*std::cos(A),Z=22.*std::sin(A);
                W.Rod(Brass,{0.,4.,0.},{X,4.,Z},4.);
                W.Coin(Drum,K==0?Mint:K==1?Gold:Ice,{X,6.,Z},19.,5.);
                W.Coin(Drum,Lead,{X,9.,Z},8.,3.);
            }
            W.Base=Stroke;
            for(double S:{-1.,1.}){
                W.Box(Gold,{S*32.,0.,0.},{4.,5.,52.});
                W.Box(Brass,{0.,0.,S*24.},{62.,6.,5.});
                W.Box(Lead,{S*11.,1.,30.},{7.,14.,10.});
            }
            W.Box(Pearl,{0.,4.,-25.},{44.,3.,2.});
        }

        static void Singer(Workshop& W)
        {
            W.Base=Set;
            W.Offset={Xs[4],-1101.,Rise};
            W.Box(Walnut,{0.,31.,101.},{216.,69.,16.});
            W.Box(Carbon,{0.,31.,112.},{178.,58.,8.});
            W.Box(Brass,{0.,61.,114.},{174.,4.,4.});
            W.Box(Navy,{42.,30.,137.},{43.,38.,55.});
            W.Orb(Lead,{43.,31.,158.},{47.,39.,52.});
            W.Orb(Carbon,{6.,30.,165.},{134.,43.,41.});
            W.Box(Carbon,{-51.,31.,160.},{28.,33.,36.});
            W.Box(Brass,{-50.,49.,158.},{24.,5.,33.});
            W.Box(Gold,{-5.,52.,164.},{62.,4.,3.});
            W.Label(Set,{-3.,55.,174.},TEXT("FORD"),9.3f,90.);
            W.Post(Copper,{5.,32.,195.},4.,32.);
            W.Post(Cream,{5.,32.,197.},21.,22.);
            W.Post(Burgundy,{5.,32.,197.},24.,18.);
            W.Rod(Cream,{5.,32.,204.},{-51.,39.,187.},.91);
            W.Rod(Cream,{-51.,39.,187.},{-50.,43.,142.},.63);
            W.Box(Lilac,{-44.,38.,118.},{84.,47.,4.},FRotator(0.,8.,0.));
            W.Box(Velvet,{-47.,58.,116.},{77.,7.,18.});
            for(int K=0;K<12;++K)W.Box(Cream,{-80.+6.*K,62.,119.},{2.1,1.,1.4});
            for(int J=0;J<3;++J){
                const double X=49.*(J-1);
                W.Box(Navy,{X,68.,94.},{46.,6.,21.});
                W.Label(Set,{X,73.,94.},Index[J],10.4f,90.);
                W.Add(Group(Tension+J),Gold,{X,69.,80.},{38.,3.,5.});
            }
            W.Label(Set,{0.,59.,231.},TEXT("MENDING    /    TENSION"),12.5f,90.);
            W.Parts[Flywheel]->SetRelativeLocation(W.Offset+FVector(75.,46.,160.));
            W.Parts[Pointer]->SetRelativeLocation(W.Offset+FVector(42.,54.,143.));
            W.Coin(Set,Brass,{42.,50.,143.},27.,4.);
            W.Coin(Set,Carbon,{42.,53.,143.},23.,3.);
            W.Offset=FVector::ZeroVector;
            W.Base=Flywheel;
            for(int K=0;K<24;++K){
                const double A=K*.2617993878,B=A+.2617993878;
                W.Rod(Brass,{25.*std::cos(A),0.,25.*std::sin(A)},{25.*std::cos(B),0.,25.*std::sin(B)},4.);
                if(K%4==0)W.Rod(Lead,{0.,0.,0.},{25.*std::cos(A),0.,25.*std::sin(A)},3.);
            }
            W.Coin(Flywheel,Gold,{0.,0.,0.},13.,19.);
            W.Coin(Flywheel,Walnut,{19.,9.,0.},7.,17.);
            W.Add(Pointer,Gold,{6.,4.,0.},{13.,1.3,1.71});
            W.Add(NeedleBar,Lead,{0.,0.,4.},{5.,5.,12.});
            W.Add(NeedleBar,Silver,{0.,0.,-6.},{1.,1.,11.});
        }

        static void Textile(Workshop& W)
        {
            W.Base=Set;
            W.Offset={Xs[6],-1096.,2.*Rise};
            W.Box(Navy,{0.,3.,153.},{217.,51.,132.});
            W.Box(Brass,{0.,32.,153.},{211.,11.,125.});
            W.Box(Pearl,{0.,39.,151.},{196.,5.,106.});
            for(int J=-9;J<=9;++J){
                W.Box(J%3?Stone:Copper,{J*10.,43.,151.},{.94,1.,103.});
                if(J%2)W.Box(Stone,{0.,43.,151.+5.2*J},{191.,1.,.81});
            }
            W.Rod(Navy,{-71.,45.,124.},{-35.,45.,167.},3.);
            W.Rod(Navy,{-35.,45.,167.},{-12.,45.,152.},3.);
            W.Rod(Navy,{-12.,45.,152.},{57.,45.,187.},3.);
            W.Box(Indigo,{0.,57.,103.},{201.,8.,22.});
            for(int I=0;I<3;++I)
                W.Label(Set,{63.*(I-1),63.,103.},Settings[I],8.1f,90.);
            W.Label(Set,{0.,59.,231.},TEXT("BACKLIGHT    /    SELVEDGE"),12.3f,90.);
            W.Lamp({0.,64.,155.},{.52f,.81f,1.f},184.f,117.f);
            W.Offset=FVector::ZeroVector;
            W.Base=Slide;
            W.Pane(Slide,{0.,0.,0.},{65.,3.,79.});
            for(double S:{-1.,1.}){
                W.Box(Carbon,{S*33.,2.,0.},{2.,5.,84.});
                W.Box(Brass,{0.,2.,S*41.},{68.,5.,3.});
            }
            for(int K=0;K<7;++K){
                const double X=K*8.-24.;
                W.Rod(Burgundy,{X,4.,-20.},{X+5.,4.,-3.},1.8);
                W.Rod(Burgundy,{X+5.,4.,-3.},{X,4.,18.},1.8);
                W.Box(Copper,{X,6.,25.},{4.,2.,8.});
            }
            W.Box(Amber,{0.,12.,-61.},{48.,4.,4.});
        }

        void HarbourHorn(Workshop& W)
        {
            W.Base=Set;
            W.Offset={Xs[7],-215.,0.};
            W.Box(Sea,{0.,-41.,123.},{302.,39.,246.});
            W.Box(Navy,{0.,-9.,27.},{302.,47.,54.});
            W.Box(Brass,{0.,19.,28.},{302.,9.,8.});
            W.Box(Copper,{0.,-16.,135.},{284.,15.,198.});
            W.Box(Indigo,{0.,-4.,135.},{272.,11.,191.});
            W.Box(Carbon,{0.,13.,267.},{357.,158.,17.});
            W.Box(Amber,{0.,88.,255.},{339.,9.,7.});
            W.Label(Set,{0.,4.,222.},TEXT("MERIDIAN   /   PUBLIC ADDRESS"),14.2f,90.);
            W.Lamp({49.,108.,219.},{1.f,.59f,.26f},472.f,283.f);
            for(double S:{-1.,1.}){
                W.Post(Lead,{S*141.,32.,141.},13.,272.);
                W.Post(Brass,{S*141.,32.,77.},16.,53.);
                W.Post(Carbon,{S*141.,32.,299.},29.,54.);
                W.Post(Ice,{S*141.,32.,331.},21.,29.);
                W.Box(Brass,{S*103.,21.,151.},{37.,27.,96.});
                W.Box(Carbon,{S*103.,37.,151.},{32.,7.,91.});
                for(int J=0;J<8;++J)
                    W.Box(J%2?Lead:Zinc,{S*103.,42.,115.+10.*J},{25.,6.,5.});
                W.Coin(Set,Copper,{S*103.,48.,82.},21.,8.);
                W.Coin(Set,Ink,{S*103.,53.,82.},16.,4.);
            }
            for(int I=0;I<7;++I)
                W.Coin(Set,I==6?Brass:Lead,{0.,9.+I*9.,152.},36.+I*12.,10.);
            W.Coin(Set,Ink,{0.,69.,152.},97.,5.);
            for(int J=0;J<16;++J){
                const double A=J*.3926990817;
                W.Rod(Lead,{19.*std::cos(A),72.,152.+19.*std::sin(A)},
                           {48.*std::cos(A),72.,152.+48.*std::sin(A)},1.7);
            }
            W.Parts[Voice]->SetRelativeLocation(W.Offset+FVector(0.,74.,152.));
            W.Box(Carbon,{0.,23.,70.},{161.,19.,38.});
            W.Box(Brass,{0.,23.,89.},{161.,21.,4.});
            for(int J=0;J<=4;++J){
                const Group State=Group(Awaiting+J);
                W.Label(State,{0.,34.,70.},Signs[J],14.2f,90.);
            }
            ReceiverGlow=W.Lamp({0.,81.,143.},{.31f,.89f,1.f},117.f,101.f);
            W.Offset=FVector::ZeroVector;
            W.Coin(Voice,Carbon,{0.,0.,0.},37.,5.);
            W.Coin(Voice,Copper,{0.,4.,0.},24.,7.);
            W.Coin(Voice,Brass,{0.,10.,0.},12.,6.);
            W.Add(CallLight,Mint,{Xs[7],-177.,48.},{139.,5.,6.});
        }

        static void Domestic(Workshop& W)
        {
            W.Base=Set;
            // Recessed furnishings are behind the 10.12 m walking line.
            // Wall cupboards, lockers and bookcases have full depth here.
            for(int I=0;I<3;++I){
                W.Offset={0.,0.,I*Rise};
                const Tone Brand=Trim[I],Hot=Highlight[I];
                for(double X:{90640.,91366.,93560.,94810.}){
                    W.Box(Brand,{X,-1107.,110.},{433.,68.,220.});
                    W.Box(Copper,{X,-1059.,217.},{436.,43.,12.});
                    W.Box(Hot,{X,-1035.,211.},{407.,6.,6.});
                    if(I==0){
                        for(int J=0;J<5;++J)for(int K=0;K<3;++K){
                            const double U=X+83.*(J-2),Z=56.+59.*K;
                            W.Box(J%2?Lead:Tile,{U,-1064.,Z},{79.,16.,54.});
                            W.Box(Brass,{U,-1053.,Z},{28.,7.,7.});
                            W.Box(Cream,{U,-1053.,Z+12.},{17.,4.,7.});
                        }
                    }else if(I==1){
                        W.Box(Navy,{X,-1073.,112.},{399.,11.,192.});
                        W.Rod(Brass,{X-201.,-1050.,193.},{X+201.,-1050.,193.},5.);
                        const Tone Suits[]={Cedar,Velvet,Heather,Navy,Wax};
                        for(int J=0;J<6;++J){
                            const double U=X+63.*(J-2.5);
                            const Tone Coat=Suits[J%5];
                            W.Rod(Brass,{U,-1050.,193.},{U,-1050.,179.},2.);
                            W.Orb(Coat,{U,-1049.,121.},{49.,22.,126.});
                            W.Orb(Coat,{U,-1047.,164.},{57.,25.,30.});
                            W.Box(Cream,{U,-1033.,164.},{12.,3.,11.});
                            W.Box(Walnut,{U,-1036.,122.},{44.,4.,9.});
                            W.Rod(Stone,{U,-1035.,135.},{U,-1031.,157.},1.8);
                        }
                    }else{
                        W.Box(Walnut,{X,-1094.,69.},{423.,101.,102.});
                        W.Box(Oak,{X,-1082.,113.},{424.,113.,12.});
                        W.Box(Navy,{X-88.,-1080.,155.},{157.,66.,82.});
                        W.Box(Carbon,{X-88.,-1044.,155.},{147.,11.,72.});
                        W.Box(Mist,{X-103.,-1036.,155.},{106.,8.,61.});
                        for(int J=0;J<3;++J)W.Coin(Set,Brass,{X-31.,-1036.,135.+20.*J},11.,6.);
                        W.Post(Celadon,{X+84.,-1079.,129.},63.,20.);
                        W.Post(Lead,{X+84.,-1079.,155.},41.,46.);
                        W.Post(Cream,{X+84.,-1079.,181.},57.,11.);
                        W.Post(Brass,{X+84.,-1079.,189.},19.,6.);
                        W.Box(Stone,{X+156.,-1063.,132.},{64.,42.,26.});
                        W.Box(Cream,{X+156.,-1063.,149.},{58.,38.,9.});
                    }
                }
            }
            // A folded wall bed, family picture and quilt in the apartment.
            W.Offset={91900.,-1099.,2.*Rise};
            W.Box(Oak,{0.,0.,131.},{416.,96.,262.});
            W.Box(Walnut,{0.,47.,125.},{382.,26.,227.});
            W.Box(Cream,{0.,61.,125.},{361.,6.,204.});
            for(int J=0;J<8;++J)for(int K=0;K<4;++K){
                const Tone Patches[]={Burgundy,Gold,Wax,Stone,Indigo,Silver};
                W.Box(Patches[(J*3+K)%6],{43.*(J-3.5),66.,54.+46.*K},{41.,5.,44.});
            }
            W.Box(Brass,{0.,69.,142.},{74.,7.,9.});
            W.Box(Navy,{300.,0.,172.},{116.,67.,113.});
            W.Box(Brass,{300.,37.,172.},{108.,11.,104.});
            W.Box(Mist,{300.,45.,172.},{94.,6.,91.});
            for(double S:{-1.,1.}){
                W.Orb(Walnut,{300.+S*21.,51.,179.},{27.,6.,32.});
                W.Orb(Indigo,{300.+S*21.,51.,149.},{42.,6.,37.});
            }
            W.Offset=FVector::ZeroVector;
            for(int K=0;K<4;++K)
                W.Pane(Steam,{3.*std::sin(K*1.74),2.1*std::cos(K),4.3*K},{5.+K,5.+K,9.+K},true);
        }

        static void Face(Workshop& W,bool Sister)
        {
            const Tone Skin=Sister?Honey:Mahogany,Shadow=Sister?Buff:Chestnut;
            const Tone Hair=Sister?Silver:Ebony;
            const Group Eyelids=Sister?JuneEyes:OmarEyes;
            const double Width=Sister?15.9:17.8;
            W.Orb(Skin,{0.,1.6,13.1},{Width,19.1,21.4},FRotator(0.,0.,-5.));
            W.Orb(Skin,{0.,5.4,7.1},{Width-(Sister?2.4:1.),11.4,11.8},FRotator(0.,0.,-13.));
            W.Orb(Skin,{0.,8.2,3.8},{Sister?5.7:7.4,4.8,4.4});
            W.Orb(Skin,{0.,8.9,6.1},{8.3,4.7,6.1});
            W.Limb(Skin,{0.,10.3,13.7},{0.,12.3,9.4},2.37,2.24,1.2);
            W.Orb(Skin,{0.,12.1,9.3},{Sister?2.7:3.9,3.1,2.5});
            W.Orb(Shadow,{0.,11.86,8.41},{.97,1.61,1.34});
            for(double S:{-1.,1.}){
                const double Ear=(Width*.5-.31)*S;
                W.Orb(Skin,{Ear,1.76,10.28},{2.7,4.7,5.8},FRotator(0.,0.,-11.));
                W.Orb(Shadow,{Ear+S*.73,2.43,10.73},{1.11,2.38,3.51});
                W.Orb(Skin,{3.61*S,8.19,9.56},{6.77,5.11,6.53},FRotator(S*13.,0.,0.));
                W.Orb(Skin,{S*1.68,11.48,8.84},{Sister?1.87:2.84,2.2,1.88});
                W.Orb(Shadow,{S*1.53,12.5,8.39},{1.12,.64,.43},FRotator(12.*S,0.,0.));
                const double X=S*3.39;
                W.Orb(Shadow,{X,10.17,12.57},{4.72,1.41,2.51},FRotator(5.*S,0.,0.));
                W.Orb(Cream,{X,10.69,12.53},{3.43,1.08,Sister?1.09:1.3},FRotator(6.*S,0.,0.));
                W.Orb(Sister?Mahogany:Walnut,{X,11.09,12.62},{1.31,.43,1.16});
                W.Orb(Ebony,{X,11.27,12.62},{.74,.31,.83});
                W.Orb(Cream,{X-.24,11.41,12.83},{.21,.13,.19});
                W.Orb(Skin,{X,10.56,13.51},{4.14,1.37,1.32},FRotator(4.*S,0.,0.));
                W.Orb(Skin,{X,10.51,11.49},{4.27,1.32,1.31},FRotator(-6.*S,0.,0.));
                W.Limb(Hair,{1.24*S,10.81,14.21},{4.42*S,10.4,14.72+.28*S},.83,.66,.68);
                W.Limb(Hair,{4.42*S,10.4,14.72+.28*S},{6.06*S,9.21,14.13},.62,.46,.53);
                W.Add(Eyelids,Skin,{X,11.29,12.55},{3.84,.95,1.84},FRotator(5.*S,0.,0.),Ball);
                W.Add(Eyelids,Shadow,{X,11.78,12.38},{3.08,.25,.29},FRotator(4.*S,0.,0.),Ball);
                W.Limb(Sister?Coral:Chestnut,{.37*S,11.1,6.33},{2.87*S,10.21,5.98+S*.22},1.02,.78,.67);
                W.Limb(Shadow,{2.48*S,10.52,8.3},{3.57*S,9.61,6.06},.29,.27,.49);
                if(Sister){
                    W.Orb(Brass,{Ear,3.,7.41},{1.61,1.34,2.34});
                    W.Orb(Pearl,{Ear,3.1,6.45},{1.38,1.34,1.58});
                    W.Limb(Buff,{S*3.37,10.52,11.03},{S*6.42,8.79,12.17},.23,.21,.31);
                    W.Limb(Buff,{S*3.11,10.29,10.43},{S*6.11,8.53,11.27},.24,.22,.37);
                    W.Limb(Buff,{S*2.88,10.38,6.34},{S*4.43,8.72,4.54},.28,.21,.27);
                    W.Limb(Silver,{S*7.39,4.84,17.62},{S*7.47,3.5,11.72},3.12,2.87,3.17);
                    for(int J=0;J<16;++J){
                        const double A=J*.3926990817,B=A+.3926990817;
                        W.Rod(J%4?Walnut:Brass,{X+2.91*std::cos(A),12.39,10.34+1.92*std::sin(A)},
                              {X+2.91*std::cos(B),12.39,10.34+1.92*std::sin(B)},.38);
                    }
                    W.Rod(Walnut,{S*6.18,12.39,10.79},{S*8.53,2.48,12.57},.39);
                    W.Rod(Brass,{S*8.53,2.48,12.57},{S*8.72,3.39,5.3},.29);
                }else{
                    W.Limb(Ebony,{8.3*S,3.76,16.49},{7.57*S,4.37,10.37},2.72,2.49,2.84);
                    W.Limb(Lead,{8.13*S,4.48,15.13},{7.98*S,5.06,12.97},1.74,.92,.71);
                    W.Limb(Ebony,{.34*S,11.52,7.45},{S*3.47,10.45,6.89},1.26,1.11,1.15);
                    W.Limb(Ebony,{6.89*S,6.19,8.74},{4.26*S,8.54,3.14},2.77,2.44,2.78);
                    W.Limb(Shadow,{2.5*S,10.47,10.81},{5.57*S,9.57,10.31},.31,.27,.33);
                }
            }
            W.Orb(Sister?Coral:Umber,{0.,10.91,5.53},{4.63,1.16,.87});
            W.Orb(Ebony,{0.,11.34,5.94},{4.76,.51,.24});
            W.Orb(Hair,{0.,-2.5,15.13},{Width+1.71,15.14,19.67});
            W.Orb(Hair,{0.,-1.74,19.38},{Width+1.48,18.17,11.48});
            if(Sister){
                W.Rod(Brass,{-1.16,12.41,11.52},{1.16,12.41,11.52},.44);
                W.Orb(Silver,{0.,-9.45,17.27},{14.67,12.5,13.91});
                for(int J=0;J<8;++J){
                    W.Orb(J%2?Stone:Silver,{J%2?-1.14:1.24,-11.28,13.21-3.11*J},
                          {7.17-.42*J,6.63,6.79},FRotator(J%2?27.:-27.,0.,0.));
                    W.Limb(Silver,{4.1-.86*J,6.8,20.61},{-1.21-.8*J,7.67,17.33},1.92,2.44,1.96);
                }
                W.Post(Cream,{0.,-11.24,-8.19},6.21,2.83);
            }else{
                for(int J=0;J<21;++J){
                    const double A=J*.2991993;
                    W.Orb(J%9?Ebony:Lead,{8.51*std::cos(A),8.33*std::sin(A),19.43+1.03*std::cos(4.*A)},
                          {4.12,4.53,4.61},FRotator(J%2?17.:-17.,0.,0.));
                }
                W.Orb(Ebony,{0.,7.71,2.23},{12.4,7.34,5.36});
                W.Limb(Lead,{-2.3,10.75,3.44},{-1.84,10.31,1.27},.73,.5,.54);
            }
        }

        static void Clothes(Workshop& W,bool Sister)
        {
            const Tone Cloth=Sister?Burgundy:Navy,Edge=Sister?Ochre:Gold;
            const double Hip=Sister?86.:92.,Shoulder=Sister?133.:142.,Forearm=Sister?106.:112.;
            for(double S:{-1.,1.}){
                const double X=S*(Sister?8.8:11.4),Y=S*(Sister?-2.5:4.11);
                const FVector Knee(X,Y+3.,Sister?46.:49.);
                W.Limb(Indigo,{S*8.,-1.71,Hip},Knee,16.4,18.1,12.);
                W.Limb(Indigo,Knee,{X,Y,12.9},12.7,16.1,11.);
                W.Orb(Navy,Knee,{14.1,15.,14.});
                W.Orb(Carbon,{X,Y,15.41},{14.8,17.21,24.});
                W.Orb(Ebony,{X,Y+5.3,7.5},{14.21,26.44,12.94});
                W.Orb(Carbon,{X,Y+5.4,2.7},{14.64,27.53,5.4});
                W.Limb(Cloth,{S*17.5,1.93,Shoulder},{S*22.,4.,Forearm},15.76,16.9,14.8);
                W.Orb(Cloth,{S*17.2,1.92,Shoulder-2.1},{17.,17.6,21.});
                W.Orb(Cloth,{S*22.,4.,Forearm},{13.9,14.2,16.});
                W.Orb(Edge,{S*21.47,4.,Forearm+6.},{14.6,16.4,3.8},FRotator(S*12.,0.,4.));
            }
            W.Orb(Cloth,{0.,-.74,Hip},{Sister?45.:43.,32.,34.});
            W.Orb(Cloth,{0.,1.,Hip+22.},{39.,29.,49.});
            W.Orb(Cloth,{0.,2.4,Shoulder-11.},{44.,29.7,35.7});
            W.Orb(Cloth,{0.,2.3,Shoulder-1.},{47.,25.,19.});
            W.Orb(Sister?Honey:Mahogany,{0.,3.5,Shoulder+8.},{13.,13.7,20.2});
            if(Sister){
                W.Orb(Velvet,{0.,-.41,72.1},{45.1,31.,36.3});
                W.Orb(Cream,{0.,11.,116.},{32.,15.,44.});
                W.Orb(Jade,{0.,5.3,140.},{24.,24.,11.},FRotator(-9.,0.,-4.));
                W.Limb(Celadon,{-3.,14.,140.},{8.,18.,116.},8.1,4.9,3.7);
                W.Limb(Jade,{-4.,14.,141.},{-7.,17.,130.},6.3,4.7,3.2);
                W.Coin(W.Base,Gold,{-4.,17.,137.},5.,1.31);
                for(double S:{-1.,1.}){
                    W.Limb(Ochre,{S*13.1,10.,135.},{S*2.1,18.,105.},6.3,4.7,3.7);
                    W.Limb(Claret,{S*3.,16.,108.},{S*6.,15.1,82.},5.7,4.,4.);
                    for(int J=0;J<6;++J){
                        const double Z=116.+2.2*J;
                        W.Rod(Gold,{S*19.1,12.,Z},{S*22.4,10.,Z+1.9},.56);
                    }
                }
                W.Box(Heather,{-12.,15.,103.},{14.,4.,13.});
                for(int K=0;K<5;++K){
                    W.Rod(Silver,{-17.+2.1*K,16.,107.},{-19.+2.6*K,16.,116.-.5*K},.44);
                    W.Orb(K%2?Pearl:Amber,{-19.+2.6*K,16.,116.-.5*K},{1.3,1.44,1.3});
                }
            }else{
                W.Orb(Indigo,{0.,10.9,114.3},{34.,14.,49.});
                W.Box(Cream,{0.,15.,137.},{15.3,7.8,20.43});
                W.Box(Navy,{0.,19.,132.},{4.87,2.7,24.});
                W.Orb(Indigo,{0.,18.,144.},{6.4,6.7,7.});
                for(double S:{-1.,1.}){
                    W.Limb(Lead,{S*13.,11.3,145.},{S*.81,19.,116.},7.61,4.4,2.6);
                    W.Limb(Ochre,{S*13.,13.6,145.},{S*4.,19.8,126.},1.47,1.67,.8);
                    W.Orb(Ochre,{S*17.3,2.5,147.},{14.3,13.,3.1});
                    W.Orb(Brass,{S*17.3,3.,148.4},{3.2,4.,2.1});
                }
                W.Box(Gold,{-12.,15.3,129.},{13.,4.7,6.4});
                W.Label(W.Base,{-12.,18.,129.},TEXT("BELL"),2.8f,90.,FColor(25,43,69));
                W.Box(Walnut,{0.,14.,97.},{38.,8.,6.});
                W.Box(Brass,{0.,18.3,97.},{11.,2.,6.9});
            }
            for(int J=0;J<4;++J)
                W.Orb(Brass,{1.2,18.4,90.+J*6.9},{2.31,2.21,2.1});
        }

        static void Gesture(Workshop& W,bool Sister)
        {
            const Tone Skin=Sister?Honey:Mahogany;
            for(double S:{-1.,1.}){
                const double H=3.*S;
                W.Limb(Sister?Burgundy:Navy,{22.*S,0.,0.},{19.1*S,17.,H},12.23,12.71,10.);
                W.Orb(Sister?Ochre:Lead,{19.*S,17.,H},{12.,9.9,12.});
                W.Limb(Skin,{18.8*S,18.,H},{15.21*S,26.,H+1.7},8.2,6.5,4.11);
                for(int J=0;J<4;++J){
                    const double X=15.67*S+1.76*(J-1.5);
                    W.Limb(Skin,{X,26.,H+1.2},{X-2.09*S,31.-J*.55,H-.62},1.8,1.9,1.84);
                }
                W.Limb(Skin,{14.*S,22.,H+1.4},{10.74*S,26.4,H+4.2},2.64,2.68,1.8);
            }
            if(Sister){
                W.Limb(Lilac,{-14.,27.,-3.1},{14.,26.8,3.8},8.2,12.7,5.71);
                W.Limb(Heather,{-11.,28.,-6.7},{9.,29.1,-2.2},9.,14.,5.);
                W.Rod(Silver,{13.,28.,2.},{8.4,30.11,12.},.57);
                W.Rod(Cream,{8.4,30.11,12.},{-11.,31.,4.1},.32);
                W.Post(Brass,{13.,31.,2.1},2.4,2.1);
            }else{
                for(int J=0;J<14;++J){
                    const double A=J*.44879895,B=A+.44879895;
                    W.Rod(Brass,{14.61+4.*std::cos(A),29.,.1+4.*std::sin(A)},
                                {14.61+4.*std::cos(B),29.,.1+4.*std::sin(B)},.78);
                }
                for(int J=0;J<3;++J){
                    const double X=12.+2.7*J;
                    W.Coin(W.Base,Gold,{X,29.+J*.48,-5.},4.3,1.);
                    W.Box(Copper,{X,29.+J*.48,-9.},{1.13,1.23,6.});
                    W.Box(Gold,{X+.77,29.+J*.48,-11.},{2.31,1.14,1.21});
                }
                W.Box(Cream,{-14.,27.,3.},{13.,1.2,12.},FRotator(-8.,0.,9.));
                W.Box(Navy,{-14.,28.,4.},{9.,.6,1.31},FRotator(-8.,0.,9.));
            }
        }

        static void Staff(Workshop& W)
        {
            W.Offset=FVector::ZeroVector;
            const double Height[]={139.5,145.,140.,151.};
            const double Arms[]={108.,111.,106.,112.};
            for(int I=0;I<4;++I){
                const Group Body=Residents[I],Head=Group(Body+1),Lids=Group(Body+2),Hand=Group(Body+3);
                const int Site=Conversations[I];
                const double X=Xs[Site]+27.,Y=I==0?-177.:-1102.,Z=I==0?30.:Storeys[Site]*Rise;
                W.Parts[Body]->SetRelativeLocation({X,Y,Z});
                W.Parts[Head]->SetRelativeLocation({X,Y+3.49,Z+Height[I]});
                W.Parts[Lids]->SetRelativeLocation({X,Y+3.49,Z+Height[I]});
                W.Parts[Hand]->SetRelativeLocation({X,Y+4.,Z+Arms[I]});
                if(I==1){Lane95::Scene::Surveyor(W);continue;}
                W.Base=Body;
                if(I==0)Garments(W,2);else Clothes(W,I==2);
                W.Base=Head;
                if(I==0)Portrait(W,2);else Face(W,I==2);
                W.Base=Hand;
                if(I==0)Hands(W,2);else Gesture(W,I==2);
            }
        }

        void People(double Time,int Site,int Level,double Ease,uint64& Mask)
        {
            for(int I=0;I<4;++I){
                const int Floor=Storeys[Conversations[I]];
                const Group Body=Residents[I],Head=Group(Body+1),Lids=Group(Body+2),Hand=Group(Body+3);
                const bool Active=Site==Conversations[I];
                Attention[I]+=((Active?1.:0.)-Attention[I])*Ease;
                if(!Active&&Floor!=Level)continue;
                const double A=Attention[I],P=Time*(1.24+.09*I)+2.13*I;
                const double B=std::sin(P),C=std::cos(P*.67);
                const double Idle=I==0?13.:I==2?31.:22.;
                const double Reach=I==3?16.7:I==2?9.8:12.9;
                const FRotator Gaze(1.5*C+I-1.,Idle*(1.-A)+8.*A+1.73*B,
                                    2.+Idle*.81*(1.-A)+A*2.9*std::sin(P*2.48)+B);
                Nodes[Head]->SetRelativeRotation(Gaze);
                Nodes[Hand]->SetRelativeRotation(FRotator(1.3*C,2.08*B,2.-Reach*A+1.83*C));
                Mask|=Bit(Body)|Bit(Head)|Bit(Hand);
                if(std::fmod(Time+1.56*I+.58,4.57+.32*I)<.133){
                    Nodes[Lids]->SetRelativeRotation(Gaze);
                    Mask|=Bit(Lids);
                }
            }
        }

        void MoveCar(double Height,double Gate,uint64& Mask)
        {
            const double H=FMath::Clamp(Height,0.,8.8)*100.;
            const double Open=FMath::Clamp(Gate,0.,1.);
            Nodes[Car]->SetRelativeLocation({Shaft,0.,H});
            Mask|=Bit(Car);
            // Landing shutters stay closed until the cabin floor is level.
            // The two leaves clear the 156 cm walking aperture completely.
            for(int I=0;I<3;++I){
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
            Shore(W);Facade(W);
            for(int I=0;I<3;++I)Room(W,I);
            Staircase(W);Lift(W);WestPorch(W);
            for(int I=1;I<=6;++I)Cabinets(W,I);
            Pneumatic(W);Singer(W);Textile(W);HarbourHorn(W);
            Domestic(W);Staff(W);
            for(auto* Node:Nodes)Node->SetVisibility(false,true);
            return true;
        }

        void Hide()
        {
            if(Shown)Show(0);
            Last=-1.;
        }

        void Update(double Time,int Site,int Dial,bool Wet,bool Locked,int Level,
                    double Height,double Gate,int Decision,int Side,int Previous)
        {
            if(!Nodes[Quay]||!std::isfinite(Time)||!std::isfinite(Height)||!std::isfinite(Gate)){
                Hide();return;
            }
            const bool Cut=Last<0.||Time<Last||Time-Last>1.;
            const double Dt=FMath::Clamp(Time-Last,0.,.15);
            const double Ease=Cut?1.:1.-std::exp(-Dt*13.2);
            const int Floor=FMath::Clamp(Level,0,2),Choice=FMath::Clamp(Dial,0,2);
            const int Order=Decision>=1&&Decision<=4?Decision:0;
            const int Mark=Previous>=1&&Previous<=4?Previous:0;
            uint64 Mask=Bit(Quay)|Bit(Hall)|Bit(Set)|Bit(City)|Bit(HandsClock)|
                        Bit(Group(Awaiting+Order))|Bit(Voice);
            if(Locked)Mask|=Bit(LockedDoor);
            if(RouteMark!=Mark){
                const TCHAR* GateMarks[]={TEXT("WEST STEPS"),TEXT("PUBLIC WALK"),TEXT("NIGHT KEY"),
                                          TEXT("SEALED"),TEXT("SHARED WATCH")};
                GateText->SetText(FText::FromString(GateMarks[Mark]));
                RouteMark=Mark;
            }
            MoveCar(Height,Gate,Mask);
            People(Time,Site,Floor,Cut?1.:1.-std::exp(-Dt*4.9),Mask);
            if(Wet){
                Mask|=Bit(Rain)|Bit(Gloss);
                Nodes[Rain]->SetRelativeLocation({0.,0.,12.-std::fmod(Time*181.,62.)});
            }
            if(std::fmod(Time,2.17)<1.13)Mask|=Bit(Beacons);
            Nodes[HandsClock]->SetRelativeRotation(FRotator(78.-std::fmod(Time*6.,360.),0.,0.));
            Mask|=Bit(Side==1?Parcel:Side==2?Returned:Sealed);
            for(int I=0;I<3;++I){
                if(Site==2+2*I)Prior[I]=Choice;
                else if(Cut)Prior[I]=1;
                Knobs[I]+=(Prior[I]-Knobs[I])*Ease;
            }
            if(Floor==0||Site==2){
                Mask|=Bit(Group(Inlet+Prior[0]))|Bit(Stroke)|Bit(Drum);
                Nodes[Drum]->SetRelativeRotation(FRotator(-120.*Knobs[0],0.,0.));
                const double X=Xs[2]+74.*(Knobs[0]-1.);
                Nodes[Stroke]->SetRelativeLocation({X,-1043.,162.});
                TubeGlow->SetRelativeLocation({X,-1027.,180.});
            }
            if(Floor==1||Site==4){
                Mask|=Bit(Flywheel)|Bit(NeedleBar)|Bit(Pointer)|Bit(Group(Tension+Prior[1]));
                const double Rate=Site==4?4.3+Knobs[1]*2.8:0.;
                Feed=std::fmod(Feed+Rate*Dt,6.28318530718);
                Nodes[Flywheel]->SetRelativeRotation(FRotator(Feed*57.2957795,0.,0.));
                Nodes[NeedleBar]->SetRelativeLocation({Xs[4]-50.,-1058.,Rise+133.+4.3*std::cos(Feed)});
                Nodes[Pointer]->SetRelativeRotation(FRotator(155.-65.*Knobs[1],0.,0.));
            }
            if(Floor==2||Site==6){
                Mask|=Bit(Slide)|Bit(Steam);
                Nodes[Slide]->SetRelativeLocation({Xs[6]+63.*(Knobs[2]-1.),-1045.,2.*Rise+151.});
                const double Cycle=std::fmod(Time*.62,1.);
                Nodes[Steam]->SetRelativeLocation({Xs[5]+111.+3.1*std::sin(Time*2.7),
                           -1067.,2.*Rise+112.+Cycle*20.});
            }
            const bool Live=Order==1||Order==4||(Order==0&&Site==7);
            if(Live)Mask|=Bit(CallLight);
            const double Beat=Live?.5+.33*std::sin(Time*23.41)+.17*std::cos(Time*9.16):0.;
            Nodes[Voice]->SetRelativeLocation({Xs[7],-141.+Beat*1.3,152.});
            ReceiverGlow->SetIntensity(float(21.+137.*Beat));
            Show(Mask);
            Last=Time;
        }
    };
}
