#pragma once
#include "Stairs96.h"

// Spindle Sound. The launch and its occupants use one moving reference
// frame. The deck stays level with the two floating pontoons, while the
// water, foam, propeller and hanging gear respond to the crossing.
namespace Waterline97
{
    inline FVector Origin(){return Causeway94::Origin();}
    inline double Boat(double Launch)
    {return std::isfinite(Launch)?100.*FMath::Clamp(Launch,1006.,1096.):100600.;}
    inline constexpr double Positions[]={96800.,98400.,100000.,-400.,400.,110600.,112300.,114000.};
    inline void Frame(int Site,bool Clean,double Launch,FVector& Eye,FVector& Target,float& Fov)
    {
        const int I=FMath::Clamp(Site,0,7);
        const bool Afloat=I==3||I==4;
        const bool Person=I==0||I==1||I==3||I==5;
        const double X=Positions[I]+(Afloat?Boat(Launch):0.);
        const double H[]={138.,146.,131.,139.,127.,139.,136.,129.};
        const double Range[]={228.,237.,233.,235.,212.,243.,235.,233.};
        const double D=Afloat?-1.:1.;
        const double Shift=Clean?(Person?23.:0.):.366*Range[I];
        Target=Origin()+FVector(X+D*Shift,Afloat?601.:I<=2?-184.:-1088.,H[I]);
        Eye=Target+FVector(D*(Person?-11.:3.),D*Range[I],Person?11.:I==4?29.:23.);
        Fov=Clean?60.f:84.f;
    }

    class Scene : private Causeway94::Scene
    {
        // Shared meshes and materials use the same batch conventions as
        // the other quays. No animation node is shared between districts.
        static constexpr Group June=Hull,Omar=Leon,Kit=Arthur,Elsie=Grace;
        static constexpr Group Kite=Churn,Foam=RoofFan,FirstLeaf=Axle0,Bridge=Axle2;
        static constexpr Group Propeller=Axle3,Engine=Axle4,Slick=Axle5;
        static constexpr Group SpeedLight=Hydro0,CylinderRoll=HydroPointer,Stylus=VU,Carried=Reverse;
        static constexpr Group Quay=Pier,Backdrop=Channel,Swells=Wander,Loft=Shed,Fixtures=Exchange;
        static constexpr Group Card=Print0,Minute=Cutter,Stamp=PressArm,Bell=Ticket;
        static constexpr Group Restored=Perch,FileLever=HeronHead,Plug=Line0,Jack=Breaker,Flag=Semaphore;
        static constexpr Group People[]={June,Omar,Kit,Elsie};
        static constexpr int Speakers[]={0,1,3,5};
        static constexpr const TCHAR* Times[]={TEXT("DAWN"),TEXT("NOON"),TEXT("DUSK")};
        static constexpr const TCHAR* Rates[]={TEXT("SLOW"),TEXT("NORMAL"),TEXT("FAST")};
        static constexpr const TCHAR* Wires[]={TEXT("BELL"),TEXT("VOICE"),TEXT("RETURN")};
        static constexpr const TCHAR* Orders[]={TEXT("UNFILED"),TEXT("OPEN LOG"),TEXT("PRIVATE CALL"),TEXT("CUTOFF"),TEXT("PAIRED LINE")};
        static constexpr Tone StatusTint[]={Stone,Mint,Ice,Vermilion,Amber};
        UTextRenderComponent* SourcePlate=nullptr;
        UPointLightComponent* BoardLight=nullptr;
        UPointLightComponent* KeyLight=nullptr;
        double Attention[4]{},Needles[3]{1.,1.,1.};
        double Rotation=0.,Filed=0.,Drift=0.;
        int PreviousMark=-1;
        static bool MovingPart(int I)
        {return (I>=Kite&&I<=Carried)||(I>=Kit&&I<=ArthurHand)||I==Flag||I==NellCrew||I==NellFare;}

        static void Rail(Workshop& W,double A,double B,double Y)
        {
            const double Mid=.5*(A+B),Span=B-A;
            W.Box(Indigo,{Mid,Y,15.},{Span,12.,29.});
            W.Box(Lead,{Mid,Y,58.},{Span,7.,6.});
            W.Box(Brass,{Mid,Y,107.},{Span,9.,8.});
            const int N=1+int(Span/177.);
            for(int I=0;I<=N;++I){
                const double X=A+5.+(Span-10.)*I/N;
                W.Box(Carbon,{X,Y,53.},{8.,11.,106.});
                W.Box(Copper,{X,Y,103.},{11.,13.,13.});
            }
        }

        static void Landing(Workshop& W,bool East)
        {
            W.Base=Quay;
            const double A=East?109200.:96100.,B=East?114900.:101000.;
            const double X=(A+B)*.5,Span=B-A,Dock=East?109600.:100600.;
            W.Box(Sea,{X,0.,-67.},{Span,290.,126.});
            W.Box(Lead,{X,0.,-6.},{Span,290.,7.});
            W.Box(Copper,{X,114.,.24},{Span,5.,.42});
            W.Box(Brass,{X,-121.,.22},{Span,6.,.38});
            Rail(W,A,Dock-107.,149.);
            Rail(W,Dock+107.,B,149.);
            if(East){
                Rail(W,A,110250.,-151.);
                Rail(W,114450.,B,-151.);
            }else{
                double Start=A;
                for(double U:{96800.,98400.,100000.}){
                    Rail(W,Start,U-218.,-152.);
                    Start=U+218.;
                }
                Rail(W,Start,B,-152.);
            }
            const double End=East?A-5.:B+5.;
            W.Box(Lead,{End,0.,52.},{8.,295.,104.});
            W.Box(Amber,{End,0.,104.},{8.,293.,8.});
            for(int I=0;I<int(Span/100.);++I){
                const double U=A+50.+100.*I;
                W.Box(I%8?Tile:Lead,{U,0.,-3.},{99.,289.,6.});
                if(I%2)W.Box(Cream,{U,-101.,.25},{32.,4.,.42});
                if(I%4==0){
                    W.Box(Carbon,{U,0.,-101.},{59.,286.,41.});
                    W.Post(Indigo,{U,-55.,-163.},64.,313.);
                    W.Post(Copper,{U,-55.,-112.},72.,21.);
                }
                const double Y=40.*std::sin(31.*I);
                W.Add(Buoys,Water,{U,-416.,-141.},{86.,46.,7.},FRotator(0.,I*11.,0.),Ball);
                for(int K=0;K<4;++K){
                    const double Z=107.+std::fmod(U*1.267+K*91.,314.);
                    W.Add(Rain,Mist,{U+21.*(K-1.5),Y+54.*std::sin(I*1.32+K),Z},
                          {.57,.51,18.+K*3.},FRotator(0.,0.,-9.));
                }
                if(I%3){
                    W.Add(Swells,Sea,{U,Y,.19},{91.,101.,.32},FRotator(0.,I*33.,0.),Ball);
                    W.Add(Swells,I%4?Mist:Stone,{U+4.,Y,.41},{6.,62.,.31},FRotator(0.,I%2?5.:-4.,0.),Ball);
                }
            }
            for(int I=0;I<(East?7:6);++I){
                const double U=A+193.+I*826.;
                if(std::abs(U-Dock)<229.)continue;
                W.Post(Lead,{U,149.,181.},11.,362.);
                W.Post(Copper,{U,149.,267.},13.,34.);
                W.Rod(Brass,{U,149.,327.},{U,41.,402.},8.);
                W.Post(Navy,{U,41.,381.},61.,29.);
                W.Post(I%2?Ice:Amber,{U,41.,353.},48.,32.);
                W.Post(Brass,{U,41.,333.},54.,9.);
                W.Lamp({U,41.,302.},I%2?FLinearColor(.33f,.67f,1.f):FLinearColor(1.f,.64f,.31f),1538.f,501.f);
            }
            // Boarding clearance is 214 cm between the two fender posts.
            for(double S:{-1.,1.}){
                W.Post(Carbon,{Dock+S*117.,152.,91.},19.,319.);
                W.Post(Orange,{Dock+S*117.,152.,129.},21.,33.);
                W.Post(Mint,{Dock+S*117.,152.,231.},24.,27.);
                W.Box(Lead,{Dock+S*168.,176.,-61.},{51.,54.,137.});
                for(int J=0;J<4;++J)
                    W.Box(J%2?Amber:Carbon,{Dock+S*168.,206.,-111.+J*32.},{47.,9.,31.});
            }
            for(int K=-6;K<=6;++K)
                W.Box(K%2?Carbon:Gold,{Dock+15.*K,121.,.74},{14.,38.,.5});
            W.Box(Pine,{Dock,-238.,132.},{351.,65.,264.});
            W.Box(Brass,{Dock,-197.,151.},{327.,21.,153.});
            W.Box(Indigo,{Dock,-183.,151.},{313.,12.,141.});
            W.Label(Quay,{Dock,-174.,183.},East?TEXT("MERIDIAN COURT"):TEXT("SPINDLE SOUND"),25.7f,90.);
            W.Label(Quay,{Dock,-174.,123.},TEXT("KITE   /   LANDING"),18.3f,90.);
            W.Box(Gold,{Dock,-169.,237.},{314.,11.,7.});
            W.Lamp({Dock,-73.,273.},{.63f,.81f,1.f},977.f,381.f);
        }

        static void Sound(Workshop& W)
        {
            W.Base=Backdrop;
            // Start at the previous sheet's eastern edge. Only the short
            // ripples move. Both pontoons and the launch have level decks.
            W.Box(Water,{107460.,-58.,-221.},{18572.,7218.,152.});
            for(int J=0;J<20;++J){
                const double X=98324.+J*932.;
                for(double S:{-1.,1.}){
                    const double Y=S*(2291.+306.*std::sin(J*2.91));
                    const double H=639.+std::fmod(J*671.+511.*S+712.,1617.);
                    W.Box(Indigo,{X,Y+S*362.,H*.5-81.},{871.,727.,H+162.});
                    W.Box(Sea,{X-209.,Y+S*1261.,H*.75},{957.,979.,H*1.81});
                    W.Box(Lead,{X+171.,Y+S*431.,H},{282.,477.,.68*H});
                    W.Box(J%2?Rust:Tile,{X+153.,Y-S*41.,H*.5},{136.,91.,H});
                    W.Box(J%4?Gold:Ice,{X+154.,Y-S*92.,H*.5},{14.,12.,H*.91});
                    W.Box(Stone,{X,Y-S*101.,-6.},{895.,237.,177.});
                    for(int K=0;K<5;++K){
                        const double Z=H*(.13+K*.17);
                        W.Box(Lead,{X-137.,Y-S*21.,Z},{301.,61.,78.});
                        W.Box((K+J)%4?Mist:Amber,{X-137.,Y-S*56.,Z},{261.,12.,31.});
                    }
                    W.Post(Lead,{X+171.,Y+S*431.,H*1.31},17.,205.);
                    W.Add(Beacons,Vermilion,{X+171.,Y+S*431.,H*1.31+114.},{22.,22.,31.},FRotator::ZeroRotator,Cylinder);
                }
            }
            // Crane silhouettes cross the shop roofs. Their cables and
            // hanging blocks stay away from the two directions of travel.
            for(int K=0;K<3;++K){
                const double X=101631.+3331.*K,Y=K==1?-1104.:1818.;
                W.Post(Carbon,{X,Y,197.},141.,877.);
                W.Post(Orange,{X,Y,438.},158.,47.);
                W.Post(Lead,{X,Y,643.},178.,59.);
                W.Box(Indigo,{X,Y,719.},{337.,256.,127.});
                W.Box(Ice,{X,Y-111.,738.},{303.,69.,36.});
                W.Rod(Copper,{X-119.,Y,717.},{X+713.,Y,1171.},41.);
                W.Rod(Rust,{X-201.,Y,854.},{X+713.,Y,1171.},46.);
                W.Rod(Gold,{X+713.,Y,1171.},{X+713.,Y,666.},7.);
                W.Box(Orange,{X+713.,Y,648.},{56.,61.,57.});
                W.Coin(Backdrop,Lead,{X+713.,Y,603.},67.,29.);
                for(int J=0;J<8;++J){
                    const double F=J/8.;
                    W.Rod(Lead,{X-119.+832.*F,Y,717.+454.*F},
                               {X-201.+914.*F,Y,854.+317.*F},19.);
                }
            }
            W.Base=Buoys;
            for(int K=0;K<7;++K){
                const double X=101433.+1227.*K,Y=K%2?1103.:-286.;
                W.Post(Carbon,{X,Y,-123.},105.,113.);
                W.Post(Orange,{X,Y,-74.},91.,51.);
                W.Post(Cream,{X,Y,-38.},71.,24.);
                W.Post(Orange,{X,Y,4.},31.,77.);
                W.Post(Ice,{X,Y,56.},23.,31.);
                W.Post(Lead,{X,Y,78.},32.,16.);
                for(double S:{-1.,1.})W.Rod(Copper,{X+S*39.,Y,-41.},{X+S*14.,Y,34.},7.);
            }
            for(int J=0;J<112;++J){
                const double X=100933.+std::fmod(337.*J,8008.);
                const double Y=388.+1279.*std::sin(3.97*J);
                for(double Side:{-1.,1.}){
                    W.Add(Rain,Mist,{X,411.+Side*(353.+183.*std::sin(1.91*J)),60.+std::fmod(193.*J,374.)},
                          {.68,.71,23.},FRotator(0.,0.,-11.));
                }
                W.Add(Buoys,J%3?Tile:Mist,{X,Y,-146.},{183.+103.*std::sin(J*1.17),9.,11.},
                      FRotator(0.,5.*std::cos(J*3.1),0.),Ball);
            }
        }

        void Testimony(Workshop& W)
        {
            const Group Before=W.Base;
            for(int I=0;I<4;++I){
                const Group Display=Group(JuneQuestion+I);
                W.Base=Display;
                W.Offset={Positions[I/2]+55.,-163.,93.5};
                W.Box(Walnut,{0.,0.,1.},{38.,24.,2.});
                if(I%2==0){
                    W.Box(Oak,{0.,-6.,23.},{34.,4.,42.});
                    W.Box(Cream,{0.,-3.,23.},{31.,2.,39.});
                    W.Label(Display,{0.,-1.,38.},TEXT("ELI"),4.2f,90.,FColor(17,68,54));
                    for(int J=0;J<4;++J)
                        W.Box(Indigo,{0.,-1.6,33.-2.*J},{24.-J,.5,.5});
                    if(I==0){
                        W.Label(Display,{0.,-1.,19.},TEXT("DID YOU"),3.7f,90.,FColor(17,68,54));
                        W.Label(Display,{0.,-1.,12.},TEXT("WRITE BACK?"),3.1f,90.,FColor(17,68,54));
                    }else for(int J=0;J<6;++J){
                        const double X=9.*(J%3-1),Z=18.-9.*(J/3);
                        W.Box(Gold,{X,-1.,Z+2.},{6.,1.,5.});
                        W.Box(Honey,{X,0.,Z},{7.,1.,1.5});
                        for(double S:{-1.,1.})W.Box(Oak,{X+S*2.,0.,Z-1.5},{.8,1.,2.});
                    }
                }else for(double S:{-1.,1.}){
                    const double X=8.5*S;
                    if(I==1){
                        W.Post(Cream,{X,0.,3.},15.,2.);
                        W.Post(S<0.?Jade:Cream,{X,0.,9.},10.,10.);
                        W.Post(Walnut,{X,0.,14.1},9.,.4);
                        W.Coin(Display,Brass,{X+5.*S,0.,9.},5.,1.6);
                    }else{
                        W.Box(Indigo,{X,-4.,11.},{17.,5.,18.});
                        W.Box(Cream,{X,0.,14.},{15.,3.,21.});
                        W.Label(Display,{X,2.,17.},S<0.?TEXT("17"):TEXT("18"),5.f,90.,FColor(17,68,54));
                        W.Coin(Display,Red,{X,2.,8.},4.,1.);
                    }
                }
            }
            W.Offset=FVector::ZeroVector;
            W.Base=Before;
        }

        void Counters(Workshop& W)
        {
            W.Base=Fixtures;
            for(int I=0;I<3;++I){
                W.Offset={Positions[I],-209.,0.};
                const Tone Trim=I==0?Burgundy:I==1?Navy:Pine;
                W.Box(Indigo,{0.,-83.,-41.},{436.,326.,82.});
                W.Box(Trim,{0.,-153.,126.},{427.,31.,252.});
                W.Box(Brass,{0.,-133.,142.},{401.,12.,147.});
                W.Box(Sea,{0.,-123.,142.},{390.,11.,138.});
                W.Box(Carbon,{0.,-31.,269.},{468.,311.,17.},FRotator(0.,0.,5.));
                W.Box(Brass,{0.,121.,257.},{469.,7.,13.});
                W.Box(Trim,{0.,36.,235.},{387.,23.,48.});
                W.Box(Gold,{0.,51.,213.},{378.,8.,5.});
                W.Label(Fixtures,{0.,51.,237.},I==0?TEXT("JUNE FORD   /   REPAIRS"):
                        I==1?TEXT("OMAR BELL   /   NIGHT HALL"):TEXT("SPINDLE    /    CLOCK"),18.3f,90.);
                for(double S:{-1.,1.}){
                    W.Post(Lead,{S*202.,39.,130.},13.,260.);
                    W.Post(Copper,{S*202.,39.,88.},16.,27.);
                    W.Rod(Copper,{S*202.,39.,194.},{S*202.,104.,252.},8.);
                    W.Box(Trim,{S*207.,-46.,49.},{17.,221.,98.});
                    W.Pane(Fixtures,{S*207.,-46.,156.},{2.,211.,116.});
                    W.Box(Brass,{S*207.,-46.,97.},{21.,227.,6.});
                }
                W.Box(Trim,{0.,41.,44.},{393.,47.,88.});
                W.Box(Copper,{0.,63.,79.},{388.,9.,6.});
                W.Box(I==1?Walnut:Oak,{0.,38.,90.},{408.,69.,7.});
                W.Box(Brass,{0.,74.,88.},{401.,4.,4.});
                W.Lamp({-46.,137.,199.},I==1?FLinearColor(.78f,.86f,1.f):FLinearColor(1.f,.71f,.42f),624.f,301.f);
                for(int J=-4;J<=4;++J){
                    W.Box(Lead,{41.*J,65.,42.},{38.,5.,59.});
                    W.Box(Trim,{41.*J,68.,42.},{34.,3.,55.});
                }
                if(I<2){
                    W.Box(Walnut,{-89.,-101.,125.},{179.,36.,137.});
                    for(int J=0;J<3;++J)for(int K=0;K<5;++K){
                        const double X=-161.+K*34.,Z=77.+J*43.;
                        if(I==0){
                            const Tone Yarn[]={Cream,Heather,Jade,Cedar,Buff};
                            W.Post(Tan,{X,-78.,Z},11.,41.);
                            W.Post(Yarn[(J+K)%5],{X,-78.,Z},24.,26.);
                            W.Post(Cream,{X,-78.,Z+14.},27.,3.);
                        }else{
                            W.Box(K%2?Indigo:Lead,{X,-73.,Z},{31.,21.,37.});
                            W.Box(Brass,{X,-61.,Z+6.},{24.,4.,8.});
                            W.Coin(Fixtures,Gold,{X,-61.,Z-7.},6.,3.);
                        }
                    }
                    W.Post(Celadon,{107.,22.,103.},19.,18.);
                    W.Post(Walnut,{107.,22.,112.},17.,1.1);
                    W.Coin(Fixtures,Celadon,{116.,22.,104.},9.,1.6);
                    W.Box(Cream,{-43.,33.,95.},{49.,34.,2.},FRotator(0.,-11.,0.));
                    for(int J=0;J<4;++J)
                        W.Box(Lead,{-44.,22.+6.*J,96.3},{33.-3.*J,1.,.51},FRotator(0.,-11.,0.));
                    W.Rod(Copper,{-16.,17.,97.},{-24.,51.,97.},2.1);
                }
            }
            W.Offset={Positions[0],-209.,0.};
            for(int I=0;I<5;++I){
                W.Orb(I%2?Velvet:Lilac,{-124.,24.,98.+6.4*I},{81.,47.,9.1},FRotator(0.,2.*I,0.));
                W.Box(Cream,{-115.,44.,99.+6.4*I},{29.,9.,4.});
            }
            W.Rod(Brass,{-157.,41.,134.},{-89.,19.,131.},2.);
            W.Coin(Fixtures,Gold,{-158.,41.,134.},11.,2.);
            W.Offset={Positions[1],-209.,0.};
            W.Box(Walnut,{-124.,26.,108.},{73.,47.,31.});
            W.Box(Indigo,{-124.,51.,107.},{64.,6.,21.});
            W.Label(Fixtures,{-124.,56.,107.},TEXT("NIGHT KEY"),7.4f,90.);
            W.Post(Lead,{-124.,22.,127.},42.,11.);
            W.Orb(Brass,{-124.,22.,135.},{36.,36.,21.});
            W.Post(Lead,{-124.,22.,146.},7.,13.);
            W.Post(Copper,{-124.,22.,153.},13.,3.);
            W.Box(Indigo,{111.,-109.,160.},{137.,21.,37.});
            SourcePlate=NewObject<UTextRenderComponent>(W.Owner);
            W.Bind(SourcePlate,Fixtures);
            SourcePlate->SetRelativeLocationAndRotation(W.Offset+FVector(111.,-94.,160.),FRotator(0.,90.,0.));
            SourcePlate->SetHorizontalAlignment(EHorizTextAligment::EHTA_Center);
            SourcePlate->SetVerticalAlignment(EVerticalTextAligment::EVRTA_TextCenter);
            SourcePlate->SetTextRenderColor(FColor(242,201,144));
            SourcePlate->SetWorldSize(12.f);
            SourcePlate->SetCollisionEnabled(ECollisionEnabled::NoCollision);
            SourcePlate->SetCanEverAffectNavigation(false);
            SourcePlate->RegisterComponent();
            W.Offset=FVector::ZeroVector;
        }

        static void TimeClock(Workshop& W)
        {
            W.Base=Fixtures;
            W.Offset={Positions[2],-209.,0.};
            W.Box(Navy,{0.,-9.,144.},{262.,53.,131.});
            W.Box(Brass,{0.,23.,133.},{244.,15.,134.});
            W.Box(Pine,{0.,34.,133.},{236.,9.,127.});
            W.Coin(Fixtures,Brass,{0.,43.,173.},74.,7.);
            W.Coin(Fixtures,Cream,{0.,48.,173.},67.,6.);
            for(int J=0;J<12;++J){
                const double A=J*.5235987756;
                W.Box(J==0?Rust:Indigo,{28.*std::cos(A),52.,173.+28.*std::sin(A)},
                      {6.,1.7,2.},FRotator(J*30.,0.,0.));
            }
            W.Rod(Indigo,{0.,55.,173.},{-9.,55.,162.},3.);
            W.Parts[Minute]->SetRelativeLocation(W.Offset+FVector(0.,56.,173.));
            W.Box(Lead,{0.,33.,110.},{222.,47.,28.});
            W.Box(Brass,{0.,56.,99.},{217.,6.,6.});
            W.Box(Carbon,{0.,56.,122.},{221.,7.,4.});
            for(int K=0;K<3;++K){
                const double X=69.*(K-1);
                W.Box(Carbon,{X,58.,107.},{61.,7.,9.});
                W.Box(Cream,{X,60.,117.},{47.,4.,24.});
                W.Box(K==0?Rust:K==1?Sea:Burgundy,{X,63.,126.},{47.,2.,4.});
                W.Label(Fixtures,{X,65.,116.},Times[K],7.6f,90.,FColor(30,42,51));
                W.Add(Group(Card+K),Mint,{X,65.,94.},{56.,5.,6.});
                W.Add(Group(Card+K),Gold,{X,65.,128.},{47.,3.,3.});
            }
            for(double S:{-1.,1.}){
                W.Post(Copper,{133.*S,22.,134.},17.,98.);
                W.Post(Brass,{133.*S,22.,189.},24.,18.);
                W.Post(Lead,{133.*S,22.,103.},26.,22.);
                W.Coin(Fixtures,Brass,{83.*S,44.,166.},39.,8.);
                W.Coin(Fixtures,Lead,{83.*S,51.,166.},32.,9.);
                W.Coin(Fixtures,Pearl,{83.*S,56.,166.},11.,3.);
            }
            W.Offset=FVector::ZeroVector;
            W.Add(Minute,Rust,{12.,0.,0.},{25.,2.,2.5});
            W.Coin(Minute,Brass,{0.,1.,0.},6.,3.);
            W.Add(Stamp,Brass,{0.,0.,0.},{52.,12.,7.});
            W.Add(Stamp,Carbon,{0.,1.,-6.},{29.,7.,7.});
            for(int J=-1;J<=1;++J)W.Add(Stamp,Silver,{8.*J,0.,-11.},{4.,4.,5.});
        }

        // The main shell uses a taper at each end. On the west transom
        // the gearbox and drive stay clear of the walkable rectangle.
        static void LaunchHull(Workshop& W)
        {
            W.Base=Kite;
            W.Offset={0.,436.,0.};
            W.Box(Sea,{0.,0.,-63.},{1303.,411.,111.});
            W.Box(Indigo,{0.,0.,-139.},{1251.,361.,61.});
            W.Box(Lead,{0.,0.,-173.},{1128.,207.,41.});
            W.Box(Carbon,{0.,0.,-194.},{1213.,57.,25.});
            W.Box(Pine,{0.,0.,-8.1},{1301.,406.,14.});
            for(int J=0;J<12;++J){
                const double Scale=1.-J/12.;
                const double X=660.+J*18.;
                W.Box(Sea,{X,0.,-62.},{20.,403.*Scale,112.});
                W.Box(Indigo,{X-22.,0.,-131.},{20.,342.*Scale,43.*Scale+8.});
                W.Box(Oak,{X,0.,-3.},{20.,401.*Scale,6.});
                W.Box(Carbon,{-657.-J*6.,0.,-71.},{8.,307.*Scale,93.});
            }
            for(double S:{-1.,1.}){
                W.Box(Orange,{0.,S*209.,-26.},{1316.,21.,35.});
                W.Box(Carbon,{0.,S*212.,-51.},{1306.,23.,9.});
                W.Box(Gold,{0.,S*207.,-69.},{1301.,7.,6.});
                W.Rod(Orange,{648.,S*209.,-26.},{878.,S*6.,-26.},27.);
                W.Rod(Carbon,{646.,S*213.,-51.},{874.,S*8.,-51.},9.);
                W.Rod(Brass,{651.,S*196.,79.},{866.,S*7.,57.},6.);
                W.Rod(Brass,{651.,S*196.,39.},{866.,S*7.,27.},4.);
                W.Post(Carbon,{654.,S*196.,38.},7.,83.);
                W.Post(Carbon,{758.,S*101.,31.},7.,77.);
                W.Box(Lead,{S*641.,0.,13.},{14.,404.,25.});
                W.Box(Brass,{S*640.,0.,23.},{15.,399.,4.});
                W.Box(Sea,{S*647.,0.,106.},{9.,391.,203.});
                W.Box(Gold,{S*638.,0.,163.},{6.,381.,6.});
                W.Box(Navy,{S*635.,0.,132.},{5.,310.,46.});
                W.Label(Kite,{S*629.,0.,133.},S<0.?TEXT("KITE    /    PILOT"):TEXT("KITE    /    RECORDER"),
                        21.f,S<0.?0.:180.);
                W.Post(S<0.?Vermilion:Mint,{667.,S*167.,103.},14.,24.);
                W.Post(Lead,{667.,S*167.,87.},17.,8.);
            }
            W.Post(Brass,{866.,0.,41.},9.,86.);
            W.Post(Ice,{866.,0.,93.},17.,27.);
            W.Post(Indigo,{794.,0.,11.},49.,21.);
            W.Post(Brass,{794.,0.,24.},61.,6.);
            for(int I=0;I<51;++I){
                const double X=25.*(I-25);
                W.Box(I%7?Oak:Cedar,{X,0.,-2.},{24.6,387.,4.});
                if(I%2)W.Box(Brass,{X,96.,.18},{16.,2.,.29});
            }
            W.Box(Indigo,{0.,-12.,.19},{1246.,137.,.33});
            W.Box(Brass,{0.,-83.,.31},{1246.,3.,.38});
            W.Box(Brass,{0.,58.,.31},{1246.,3.,.38});
            W.Box(Sea,{0.,206.,118.},{1303.,9.,238.});
            W.Box(Carbon,{0.,0.,258.},{1378.,446.,18.});
            W.Box(Cream,{0.,0.,271.},{1359.,431.,13.});
            W.Box(Brass,{0.,0.,281.},{1268.,289.,9.});
            W.Box(Lead,{0.,0.,292.},{1238.,266.,14.});
            W.Box(Pine,{0.,-225.,251.},{1374.,12.,27.});
            W.Box(Cream,{0.,-232.,243.},{1376.,6.,5.});
            for(int J=-3;J<=3;++J){
                const double X=187.*J;
                W.Box(Lead,{X,0.,241.},{13.,409.,15.});
                W.Box(Pearl,{X,0.,232.},{7.,242.,4.});
                W.Box(Brass,{X,192.,136.},{9.,13.,213.});
                W.Box(J%2?Tile:Lead,{X,199.,141.},{156.,6.,98.});
            }
            W.Post(Carbon,{0.,0.,363.},14.,149.);
            W.Post(Copper,{0.,0.,426.},26.,31.);
            W.Post(Amber,{0.,0.,455.},19.,27.);
            W.Box(Lead,{0.,0.,418.},{173.,17.,8.});
            W.Rod(Carbon,{-413.,0.,289.},{0.,0.,426.},3.);
            W.Rod(Carbon,{413.,0.,289.},{0.,0.,426.},3.);
            W.Parts[Flag]->SetRelativeLocation({0.,436.,397.});
            W.Offset=FVector::ZeroVector;
            W.Add(Flag,Orange,{61.,0.,0.},{119.,3.,36.});
            W.Add(Flag,Cream,{39.,0.,0.},{17.,5.,35.});
        }

        static void Windows(Workshop& W)
        {
            W.Base=Kite;
            // Level passenger deck, paired sliding leaves and a telescoping
            // non-slip gangway. No trim crosses the opening when docked.
            for(int J=0;J<2;++J){
                const double S=J?1.:-1.;
                W.Box(Sea,{S*377.,221.,42.},{544.,19.,84.});
                W.Box(Brass,{S*377.,222.,82.},{544.,24.,6.});
                W.Box(Cream,{S*377.,220.,221.},{544.,23.,46.});
                W.Pane(Kite,{S*377.,225.,142.},{522.,1.,114.});
                W.Box(Lead,{S*113.,220.,115.},{16.,25.,230.});
                W.Box(Amber,{S*107.,221.,157.},{5.,28.,67.});
                W.Box(Copper,{S*376.,228.,186.},{547.,9.,4.});
                W.Label(Kite,{S*368.,207.,44.},TEXT("K I T E"),31.f);
                W.Box(Cream,{S*376.,227.,61.},{359.,6.,4.});
                for(int K=0;K<5;++K){
                    const double X=S*(135.+119.*K);
                    W.Box(Lead,{X,221.,141.},{8.,17.,116.});
                    W.Box(Copper,{X,211.,137.},{4.,5.,108.});
                    for(int N=0;N<4;++N)
                        W.Add(Slick,Mist,{X+S*(7.+18.*N),219.,112.+std::fmod(K*31.+N*29.,65.)},
                              {.74,.91,13.+2.*N},FRotator(-9.,0.,0.),Ball);
                }
                W.Lamp({S*302.,402.,204.},{1.f,.82f,.58f},941.f,366.f);
                const Group G=Group(FirstLeaf+J);
                W.Add(G,Lead,{0.,0.,43.},{105.,8.,86.});
                W.Add(G,Brass,{0.,0.,86.},{105.,9.,4.});
                W.Add(G,Cream,{0.,0.,210.},{105.,8.,31.});
                W.Add(G,Orange,{-49.*S,0.,141.},{7.,9.,114.});
                W.Add(G,Lead,{49.*S,0.,141.},{7.,9.,114.});
                W.Pane(G,{0.,0.,141.},{91.,2.,109.});
                W.Add(G,Brass,{-34.*S,0.,67.},{19.,13.,9.});
                W.Add(Bridge,Brass,{S*96.,0.,1.6},{7.,131.,3.6});
            }
            W.Box(Pine,{0.,215.,232.},{209.,23.,28.});
            W.Label(Kite,{0.,231.,231.},TEXT("LANDING"),14.f,90.);
            W.Add(Bridge,Lead,{0.,0.,-5.},{204.,132.,10.});
            for(int K=0;K<11;++K)
                W.Add(Bridge,K%5?Tile:Gold,{0.,-60.+12.*K,.43},{181.,5.,.78});
        }

        static void Motor(Workshop& W)
        {
            W.Base=Kite;
            W.Offset={-689.,438.,0.};
            W.Box(Lead,{12.,0.,-11.},{98.,179.,78.});
            W.Box(Carbon,{-24.,0.,-77.},{46.,89.,174.});
            W.Box(Sea,{-51.,0.,-172.},{99.,63.,37.});
            W.Coin(Kite,Brass,{-109.,0.,-177.},42.,25.,true);
            W.Box(Copper,{-39.,0.,-111.},{101.,111.,6.});
            for(double S:{-1.,1.}){
                W.Rod(Lead,{48.,S*64.,-91.},{-19.,S*39.,12.},13.);
                W.Post(Carbon,{-54.,S*58.,38.},13.,105.);
                W.Post(Lead,{-54.,S*58.,98.},17.,20.);
                W.Post(Ebony,{-54.,S*58.,109.},13.,3.);
            }
            W.Offset=FVector::ZeroVector;
            W.Add(Engine,Sea,{0.,0.,39.},{97.,143.,72.});
            W.Add(Engine,Orange,{0.,0.,67.},{99.,144.,11.});
            W.Add(Engine,Cream,{0.,0.,82.},{93.,137.,22.});
            for(int I=0;I<5;++I)
                W.Add(Engine,Carbon,{-49.,0.,20.+9.*I},{5.,97.,4.});
            W.Parts[Propeller]->SetRelativeLocation({-817.,438.,-177.});
            W.Coin(Propeller,Brass,{0.,0.,0.},22.,29.,true);
            for(int K=0;K<3;++K){
                const double A=2.09439510239*K;
                W.Add(Propeller,Copper,{0.,-26.*std::sin(A),26.*std::cos(A)},
                      {9.,26.,41.},FRotator(14.,0.,-120.*K),Ball);
            }
            // Wake stretches behind the trailing end. It never modifies
            // the stable deck frame used by the route and scene cameras.
            for(double S:{-1.,1.}){
                for(int J=0;J<27;++J){
                    const double A=J*.19;
                    W.Add(Foam,J%4?Mist:Pearl,{-32.*J,S*(97.+14.*J+24.*std::cos(A*4.)),-141.+4.*std::sin(A)},
                          {114.+J*2.,28.+J*1.9,13.+7.*std::cos(A)},FRotator(0.,-S*24.,0.),Ball);
                }
                for(int J=0;J<12;++J)
                    W.Add(Foam,J%3?Celadon:Pearl,{-12.*J,S*(42.+J*5.),-125.+21.*std::sin(J*.41)},
                          {29.+J*2.,13.+J,21.+J},FRotator(15.,S*29.,0.),Ball);
            }
        }

        static void Helm(Workshop& W)
        {
            W.Base=Kite;
            W.Offset={-400.,605.,0.};
            W.Box(Navy,{0.,-16.,43.},{253.,47.,86.});
            W.Box(Brass,{0.,-41.,74.},{259.,7.,9.});
            W.Box(Walnut,{0.,-17.,88.},{267.,64.,9.});
            W.Box(Cream,{0.,-47.,87.},{261.,4.,3.});
            W.Label(Kite,{0.,-47.,51.},TEXT("K. WEST    /    MASTER"),14.6f);
            for(int I=0;I<3;++I){
                const double U=32.+I*34.;
                W.Box(Carbon,{U,-22.,108.},{34.,28.,34.});
                W.Coin(Kite,Brass,{U,-38.,108.},24.,4.);
                W.Coin(Kite,Sea,{U,-42.,108.},21.,5.);
                W.Rod(I==0?Amber:Mint,{U,-46.,108.},{U-6.+I*5.,-46.,115.},1.56);
                W.Coin(Kite,Cream,{U,-46.,108.},3.,3.);
            }
            W.Box(Indigo,{-93.,-17.,108.},{45.,36.,31.});
            W.Rod(Silver,{-106.,-17.,119.},{-104.,-34.,143.},4.);
            W.Orb(Orange,{-104.,-34.,143.},{12.,13.,12.});
            W.Rod(Brass,{-87.,-17.,119.},{-87.,-28.,136.},4.);
            W.Orb(Lead,{-87.,-28.,136.},{11.,11.,11.});
            W.Label(Kite,{0.,20.,196.},TEXT("KITE    /    WEST TRANSOM"),14.8f);
            W.Lamp({-31.,-119.,177.},{1.f,.66f,.37f},376.f,208.f);
            for(int J=0;J<2;++J){
                const Group ClipGroup=J?NellFare:NellCrew;
                W.Base=ClipGroup;
                W.Box(Brass,{-53.,-21.,116.},{3.,3.,49.});
                W.Box(Walnut,{-53.,-24.,149.},{28.,4.,36.});
                W.Box(J?Cream:White,{-53.,-27.,149.},{25.,2.,33.});
                W.Box(Brass,{-53.,-29.,165.},{11.,3.,3.});
                W.Label(ClipGroup,{-53.,-28.6,158.},J?TEXT("KITE"):TEXT("N SHAW"),4.2f,-90.,FColor(24,57,62));
                W.Label(ClipGroup,{-53.,-28.6,149.},J?TEXT("18"):TEXT("1 HR"),6.f,-90.,FColor(24,57,62));
                W.Label(ClipGroup,{-53.,-28.6,139.},J?TEXT("0600"):TEXT("PAID"),4.4f,-90.,FColor(118,43,19));
            }
            W.Base=Kite;
            // The winding key travels on a lanyard beside the pilot.
            W.Add(Carried,Copper,{77.,-51.,83.},{2.,2.,21.});
            W.Coin(Carried,Gold,{77.,-51.,69.},15.,4.);
            W.Coin(Carried,Navy,{77.,-54.,69.},9.,2.);
            W.Add(Carried,Brass,{77.,-53.,53.},{4.,3.,22.});
            W.Add(Carried,Gold,{82.,-53.,45.},{11.,4.,6.});
            W.Label(Carried,{75.,-52.,26.},TEXT("BELL KEY"),8.1f);
            W.Offset=FVector::ZeroVector;
        }

        static void Recorder(Workshop& W)
        {
            W.Base=Kite;
            W.Offset={400.,605.,0.};
            W.Box(Sea,{0.,-15.,44.},{289.,53.,88.});
            W.Box(Brass,{0.,-44.,57.},{272.,6.,11.});
            W.Box(Walnut,{0.,-17.,94.},{311.,66.,16.});
            W.Box(Brass,{0.,-19.,104.},{298.,52.,6.});
            W.Box(Indigo,{0.,-46.,94.},{221.,7.,24.});
            W.Label(Kite,{0.,19.,196.},TEXT("WAX    /    PLAYBACK"),15.1f);
            for(int I=0;I<3;++I){
                // Viewed facing +Y, screen left is local +X.
                const double X=68.*(1-I);
                W.Box(Lead,{X,-51.,95.},{62.,7.,19.});
                W.Label(Kite,{X,-54.9,95.},Rates[I],8.96f);
                W.Add(Group(SpeedLight+I),Mint,{X,-51.,81.},{54.,6.,5.});
            }
            for(double S:{-1.,1.}){
                W.Post(Copper,{S*76.,-16.,122.},13.,38.);
                W.Coin(Kite,Brass,{S*76.,-16.,137.},29.,13.,true);
                W.Box(Lead,{S*75.,-39.,136.},{9.,8.,52.});
                W.Post(Lead,{S*133.,-15.,127.},8.,43.);
                W.Post(Cream,{S*133.,-15.,143.},13.,13.);
            }
            W.Rod(Copper,{-79.,-43.,163.},{79.,-43.,163.},5.);
            W.Rod(Brass,{-84.,-16.,139.},{-92.,-16.,166.},7.);
            for(int K=0;K<7;++K)
                W.Coin(Kite,K==6?Gold:Copper,{-99.,-15.-4.5*K,168.},11.+5.41*K,6.);
            W.Coin(Kite,Walnut,{-99.,-46.,168.},38.,5.);
            W.Coin(Kite,Carbon,{-99.,-49.,168.},24.,3.);
            W.Coin(Kite,Lead,{107.,-26.,137.},46.,33.);
            W.Coin(Kite,Cream,{107.,-47.,137.},38.,9.);
            W.Rod(Carbon,{107.,-54.,137.},{112.,-54.,152.},2.2);
            W.Lamp({-29.,-109.,175.},{.62f,.84f,1.f},336.f,211.f);
            W.Offset=FVector::ZeroVector;
            W.Parts[CylinderRoll]->SetRelativeLocation({400.,589.,137.});
            W.Coin(CylinderRoll,Ochre,{0.,0.,0.},36.,129.,true);
            for(int J=-11;J<=11;++J)
                W.Coin(CylinderRoll,J%3?Buff:Chestnut,{J*5.4,0.,0.},36.6,.84,true);
            W.Add(CylinderRoll,Cream,{0.,-18.,0.},{112.,1.,1.7});
            W.Add(Stylus,Lead,{0.,0.,0.},{11.,11.,13.});
            W.Add(Stylus,Gold,{0.,9.,-5.},{4.,17.,6.});
            W.Add(Stylus,Silver,{0.,15.,-11.},{1.56,2.,11.});
        }

        static void LoftWindows(Workshop& W,double A,double B)
        {
            const double X=(A+B)*.5,Span=B-A;
            W.Box(Rust,{X,-161.,55.},{Span,32.,110.});
            W.Box(Cream,{X,-163.,108.},{Span,45.,11.});
            W.Pane(Loft,{X,-166.,189.},{Span,2.,152.});
            W.Box(Brass,{X,-164.,197.},{Span,8.,5.});
            W.Box(Rust,{X,-168.,333.},{Span,41.,143.});
            const int N=1+int(Span/187.);
            for(int J=0;J<N;++J){
                const double U=A+Span*(J+.5)/N;
                W.Box(Lead,{U,-162.,187.},{13.,31.,154.});
                W.Box(Brass,{U,-147.,177.},{6.,9.,127.});
                W.Box(J%2?Cedar:Chestnut,{U,-144.,319.},{Span/N-7.,11.,18.});
                W.Box(J%3?Cedar:Rust,{U,-145.,352.},{Span/N-9.,9.,19.});
                W.Box(J%2?Chestnut:Cedar,{U,-145.,49.},{Span/N-6.,12.,13.});
                W.Box(J%2?Rust:Walnut,{U,-145.,84.},{Span/N-6.,12.,14.});
            }
        }

        static void SailLoft(Workshop& W)
        {
            W.Base=Loft;
            const double X=112350.;
            W.Box(Sea,{X,-725.,-81.},{4200.,1160.,146.});
            W.Box(Oak,{X,-725.,-6.},{4200.,1160.,12.});
            W.Box(Rust,{X,-1279.,215.},{4200.,32.,430.});
            W.Box(Carbon,{X,-1255.,318.},{4199.,11.,71.});
            W.Box(Lead,{X,-166.,414.},{4200.,55.,41.});
            W.Box(Cream,{X,-151.,267.},{4199.,41.,18.});
            W.Box(Copper,{X,-163.,396.},{4198.,64.,12.});
            LoftWindows(W,110250.,110480.);
            LoftWindows(W,110720.,113880.);
            LoftWindows(W,114120.,114450.);
            for(double S:{-1.,1.}){
                const double Edge=X+S*2074.;
                W.Box(Rust,{Edge,-721.,218.},{33.,1144.,436.});
                W.Box(Lead,{Edge,-708.,153.},{48.,1091.,8.});
                for(int J=0;J<12;++J){
                    const double H=426.+J*39.;
                    W.Box(J%3?Cedar:Rust,{Edge,-716.,H},{21.,1150.-J*95.,40.});
                }
                W.Box(Lead,{X,-714.+S*293.,651.},{4382.,815.,22.},FRotator(0.,0.,S*39.2));
                W.Box(Carbon,{X,-714.+S*309.,657.},{4307.,821.,14.},FRotator(0.,0.,S*39.2));
                W.Box(Brass,{X,-714.+S*569.,429.},{4319.,28.,22.});
            }
            W.Box(Carbon,{X,-714.,892.},{4411.,63.,27.});
            W.Box(Brass,{X,-714.,908.},{4345.,33.,11.});
            for(int J=0;J<72;++J){
                const double U=110283.+58.21*J;
                W.Box(J%3?Cedar:Walnut,{U,-718.,.17},{1.4,1137.,.26});
                if(J%4==0){
                    W.Post(Carbon,{U,-927.,-171.},68.,276.);
                    W.Post(Copper,{U,-927.,-106.},81.,24.);
                    W.Box(Lead,{U,-741.,-55.},{31.,1072.,33.});
                }
            }
            W.Box(Cream,{X,-771.,.34},{4151.,4.,.39});
            W.Box(Brass,{X,-1003.,.34},{4161.,5.,.41});
            for(int J=0;J<11;++J){
                const double U=110305.+409.*J;
                W.Box(Walnut,{U,-705.,417.},{37.,1131.,46.});
                W.Rod(Cedar,{U,-704.,431.},{U,-704.,867.},26.);
                for(double S:{-1.,1.}){
                    W.Rod(Lead,{U,-706.+S*565.,406.},{U,-706.,865.},27.);
                    W.Rod(Copper,{U,-706.+S*377.,436.},{U,-706.,657.},11.);
                    W.Rod(Brass,{U,-706.+S*291.,448.},{U,-706.+S*291.,598.},9.);
                }
                W.Post(Lead,{U,-629.,354.},6.,96.);
                W.Post(Brass,{U,-629.,311.},39.,17.);
                W.Post(Pearl,{U,-629.,287.},49.,27.);
                W.Post(Lead,{U,-629.,271.},66.,7.);
                if(J%2==1)
                    W.Lamp({U,-629.,243.},{1.f,.68f,.38f},1864.f,531.f);
            }
            for(double U:{110600.,114000.}){
                W.Box(Pine,{U,-167.,332.},{242.,38.,128.});
                W.Box(Navy,{U,-141.,346.},{613.,57.,113.});
                W.Box(Brass,{U,-103.,346.},{592.,23.,96.});
                W.Box(Sea,{U,-86.,346.},{568.,14.,82.});
                W.Label(Loft,{U,-77.,346.},U==110600.?TEXT("EXCHANGE"):TEXT("SAIL LOFT"),54.4f,90.);
                W.Label(Loft,{U,-189.,307.},TEXT("KITE"),21.f);
                for(double S:{-1.,1.}){
                    W.Box(Carbon,{U+S*119.,-167.,133.},{28.,69.,266.});
                    W.Box(Brass,{U+S*108.,-168.,117.},{8.,82.,234.});
                    W.Box(Amber,{U+S*117.,-131.,165.},{9.,6.,84.});
                    W.Box(Brass,{U+S*81.,-512.,.35},{6.,719.,.36});
                }
                for(int J=-4;J<=4;++J){
                    W.Box(J%2?Rust:Cream,{U+57.*J,-71.,265.},{57.,172.,13.},FRotator(0.,0.,7.));
                    W.Box(Copper,{U+57.*J,13.,251.},{57.,9.,12.});
                }
                W.Lamp({U,-76.,236.},{1.f,.71f,.4f},1471.f,386.f);
            }
            W.Box(Sea,{112300.,-116.,336.},{1462.,116.,117.});
            W.Box(Brass,{112300.,-51.,336.},{1429.,19.,98.});
            W.Box(Navy,{112300.,-36.,336.},{1401.,17.,88.});
            W.Label(Loft,{112300.,-25.,336.},TEXT("S P I N D L E    S O U N D"),64.f,90.);
            // Tarred shrouds, folded sails and the exchange trunk run above
            // head height. There are no floor posts across the side aisles.
            for(int J=0;J<8;++J){
                const double U=110848.+407.*J;
                W.Rod(Copper,{U,-1007.,406.},{U,-1007.,358.},4.);
                W.Rod(Copper,{U+303.,-1007.,406.},{U+303.,-1007.,358.},4.);
                W.Add(Loft,J%2?Stone:Cream,{U+152.,-1007.,336.},{61.,61.,357.},FRotator(90.,0.,0.),Cylinder);
                for(double S:{-1.,1.})W.Coin(Loft,Walnut,{U+152.+S*107.,-1007.,336.},63.,11.,true);
            }
            for(int K=0;K<4;++K)
                W.Rod(K%2?Lead:Copper,{110326.,-1211.,264.+K*21.},{114370.,-1211.,264.+K*21.},9.);
            for(double U:{111177.,113246.}){
                W.Box(Copper,{U,-1033.,374.},{647.,46.,39.});
                W.Label(Loft,{U,-1006.,374.},U<112300.?TEXT("OPERATOR    /    WEST"):TEXT("LOG    /    EAST"),22.f,90.);
            }
        }

        static void Recess(Workshop& W,int Site)
        {
            W.Base=Fixtures;
            W.Offset={Positions[Site],-1100.,0.};
            const Tone Trim=Site==5?Pine:Site==6?Navy:Burgundy;
            W.Box(Trim,{0.,37.,43.},{391.,59.,86.});
            W.Box(Brass,{0.,68.,17.},{393.,7.,9.});
            W.Box(Walnut,{0.,32.,90.},{411.,87.,11.});
            W.Box(Brass,{0.,74.,88.},{409.,9.,6.});
            W.Box(Trim,{0.,-114.,138.},{404.,51.,276.});
            W.Box(Lead,{0.,17.,262.},{432.,121.,22.});
            W.Box(Cream,{0.,68.,249.},{392.,8.,9.});
            W.Box(Trim,{0.,41.,224.},{361.,39.,34.});
            W.Label(Fixtures,{0.,63.,224.},Site==5?TEXT("ELSIE SHAW    /    OPERATOR"):
                    Site==6?TEXT("MANUAL BOARD"):TEXT("FILING LEVER"),15.4f,90.);
            for(double S:{-1.,1.}){
                W.Box(Lead,{S*206.,-32.,126.},{17.,185.,252.});
                W.Box(Brass,{S*205.,62.,154.},{12.,11.,175.});
                W.Rod(Copper,{S*202.,63.,187.},{S*178.,63.,218.},7.);
                for(int J=0;J<3;++J){
                    W.Box(Oak,{152.*S,-71.,119.+J*37.},{83.,26.,33.});
                    W.Box(Lead,{152.*S,-55.,119.+J*37.},{54.,6.,18.});
                    W.Box(Cream,{152.*S,-51.,120.+J*37.},{37.,3.,7.});
                }
            }
            for(int J=-4;J<=4;++J){
                W.Box(Lead,{J*43.,68.,51.},{39.,6.,39.});
                W.Box(Copper,{J*43.,72.,58.},{24.,4.,5.});
            }
            W.Lamp({-51.,151.,197.},Site==6?FLinearColor(.51f,.82f,1.f):FLinearColor(1.f,.76f,.52f),514.f,277.f);
            W.Offset=FVector::ZeroVector;
        }

        void Operator(Workshop& W)
        {
            W.Base=Fixtures;
            W.Offset={Positions[5],-1100.,0.};
            W.Box(Cream,{-37.,31.,97.},{51.,43.,3.},FRotator(0.,-9.,0.));
            for(int J=0;J<5;++J)W.Box(Lead,{-39.,19.+6.*J,98.81},{36.-J*2.,1.,.51},FRotator(0.,-9.,0.));
            W.Rod(Copper,{-21.,49.,99.},{-9.,16.,99.},2.1);
            W.Box(Indigo,{114.,32.,107.},{84.,56.,21.});
            W.Coin(Fixtures,Brass,{114.,55.,122.},34.,5.);
            W.Coin(Fixtures,Carbon,{114.,59.,122.},28.,4.);
            for(int J=0;J<10;++J){
                const double A=.6283185307*J;
                W.Coin(Fixtures,Cream,{114.+10.*std::cos(A),62.,122.+10.*std::sin(A)},4.,1.2);
            }
            W.Box(Carbon,{114.,14.,132.},{77.,23.,11.});
            for(double S:{-1.,1.})
                W.Orb(Ebony,{114.+S*34.,17.,129.},{21.,27.,27.});
            W.Box(Oak,{-116.,21.,101.},{79.,63.,11.});
            W.Post(Copper,{-116.,21.,113.},56.,17.);
            W.Post(Brass,{-116.,21.,124.},29.,9.);
            for(double S:{-1.,1.})
                W.Rod(Lead,{-116.+S*31.,19.,106.},{-116.+S*31.,19.,176.},5.);
            W.Rod(Copper,{-148.,19.,174.},{-84.,19.,174.},7.);
            W.Rod(Brass,{-116.,17.,174.},{-116.,39.,174.},6.);
            W.Parts[Bell]->SetRelativeLocation(W.Offset+FVector(-116.,39.,173.));
            W.Parts[Restored]->SetRelativeLocation(W.Offset+FVector(-116.,55.,114.));
            W.Label(Fixtures,{-116.,65.,79.},TEXT("FOG BELL"),9.f,90.);
            KeyLight=W.Lamp({-116.,83.,132.},{1.f,.58f,.22f},41.f,98.f);
            W.Offset=FVector::ZeroVector;
            W.Base=Bell;
            W.Post(Brass,{0.,0.,-5.},6.,13.);
            W.Orb(Gold,{0.,0.,-17.},{29.,29.,23.});
            for(int K=0;K<5;++K)W.Post(Brass,{0.,0.,-18.-K*3.},29.+K*2.6,4.);
            W.Post(Gold,{0.,0.,-31.},47.,5.);
            W.Post(Carbon,{0.,0.,-34.},39.,2.);
            W.Orb(Copper,{0.,0.,-37.},{9.,9.,11.});
            W.Coin(Restored,Brass,{0.,0.,0.},7.,13.);
            for(double S:{-1.,1.}){
                W.Coin(Restored,Gold,{S*7.,7.,0.},13.,4.);
                W.Coin(Restored,Walnut,{S*7.,10.,0.},7.,2.);
            }
        }

        void Panel(Workshop& W)
        {
            W.Base=Fixtures;
            W.Offset={Positions[6],-1100.,0.};
            W.Box(Carbon,{0.,-23.,148.},{288.,49.,114.});
            W.Box(Brass,{0.,4.,149.},{273.,11.,104.});
            W.Box(Indigo,{0.,13.,150.},{262.,9.,96.});
            for(int J=0;J<3;++J){
                const double X=83.*(J-1);
                W.Box(Lead,{X,20.,153.},{73.,6.,76.});
                W.Coin(Fixtures,Brass,{X,27.,154.},33.,11.);
                W.Coin(Fixtures,Carbon,{X,34.,154.},26.,5.);
                W.Coin(Fixtures,Ebony,{X,37.,154.},17.,3.);
                W.Label(Fixtures,{X,26.,124.},Wires[J],9.8f,90.);
                W.Add(Group(Plug+J),J==0?Amber:J==1?Mint:Ice,{X,27.,182.},{39.,7.,6.});
                W.Coin(Fixtures,Lead,{X,37.,105.},16.,9.);
                W.Coin(Fixtures,Brass,{X,43.,105.},11.,7.);
                for(double S:{-1.,1.}){
                    W.Coin(Fixtures,Copper,{X+S*29.,25.,150.},6.,3.);
                    W.Coin(Fixtures,Cream,{X+S*29.,25.,164.},6.,3.);
                }
            }
            BoardLight=W.Lamp({0.,59.,177.},{.41f,1.f,.83f},112.f,103.f);
            W.Offset=FVector::ZeroVector;
            W.Base=Jack;
            W.Coin(Jack,Copper,{0.,0.,0.},17.,21.);
            W.Coin(Jack,Gold,{0.,12.,0.},19.,7.);
            W.Coin(Jack,Sea,{0.,18.,0.},15.,8.);
            W.Rod(Carbon,{0.,23.,0.},{-13.,32.,-18.},4.);
            W.Rod(Carbon,{-13.,32.,-18.},{-11.,33.,-38.},4.);
            W.Rod(Carbon,{-11.,33.,-38.},{0.,24.,-49.},4.);
            W.Rod(Carbon,{0.,24.,-49.},{0.,3.,-49.},4.);
        }

        static void Register(Workshop& W)
        {
            W.Base=Fixtures;
            W.Offset={Positions[7],-1100.,0.};
            W.Box(Cedar,{0.,3.,135.},{232.,93.,83.});
            W.Box(Copper,{0.,54.,137.},{225.,9.,61.});
            W.Box(Sea,{0.,61.,137.},{216.,7.,53.});
            W.Box(Brass,{0.,63.,157.},{184.,7.,6.});
            W.Box(Carbon,{0.,23.,183.},{198.,41.,11.});
            W.Box(Cream,{-43.,35.,186.},{84.,71.,4.},FRotator(0.,-8.,0.));
            W.Coin(Fixtures,Brass,{136.,32.,129.},62.,33.);
            W.Coin(Fixtures,Walnut,{136.,53.,129.},53.,14.);
            W.Coin(Fixtures,Gold,{136.,64.,129.},24.,11.);
            W.Parts[FileLever]->SetRelativeLocation(W.Offset+FVector(136.,67.,129.));
            for(int J=0;J<5;++J){
                const Group Current=Group(Awaiting+J);
                W.Label(Current,{0.,69.,134.},Orders[J],16.3f,90.);
                W.Add(Current,StatusTint[J],{0.,68.,112.},{164.,6.,5.});
            }
            W.Offset=FVector::ZeroVector;
            W.Base=FileLever;
            W.Rod(Brass,{0.,0.,0.},{0.,0.,59.},8.);
            W.Orb(Walnut,{0.,0.,64.},{19.,17.,21.});
            W.Coin(FileLever,Copper,{0.,0.,0.},13.,8.);
        }

        static void Face(Workshop& W,bool Pilot)
        {
            const Tone Skin=Pilot?Mahogany:Porcelain,Shade=Pilot?Chestnut:Ochre;
            const Tone Hair=Pilot?Ebony:Silver;
            const Group Lids=Pilot?ArthurLid:GraceLid;
            const double Width=Pilot?16.7:16.1;
            W.Orb(Skin,{0.,1.57,13.12},{Width,19.17,21.24},FRotator(0.,0.,-5.3));
            W.Orb(Skin,{0.,5.21,7.1},{Width-(Pilot?1.36:2.11),11.21,11.96},FRotator(0.,0.,-13.));
            W.Orb(Skin,{0.,8.28,3.51},{Pilot?6.99:5.92,4.77,4.21});
            W.Orb(Skin,{0.,8.63,6.32},{8.27,4.88,5.94});
            W.Limb(Skin,{0.,10.28,13.17},{0.,12.06,9.27},2.34,2.1,1.07);
            W.Orb(Skin,{0.,12.31,9.17},{Pilot?3.83:2.73,3.1,2.51});
            W.Orb(Shade,{0.,11.74,8.3},{1.11,1.78,1.33});
            for(double S:{-1.,1.}){
                const double Ear=(Width*.5-.46)*S;
                W.Orb(Skin,{Ear,1.8,10.29},{2.81,4.51,5.86});
                W.Orb(Shade,{Ear+.84*S,2.09,10.63},{.91,2.74,3.61});
                W.Orb(Skin,{S*3.57,8.17,9.66},{6.51,5.06,6.91},FRotator(S*14.,0.,0.));
                W.Orb(Skin,{S*1.61,11.4,8.73},{Pilot?2.91:2.16,2.33,1.83});
                W.Orb(Shade,{S*1.34,12.52,8.33},{1.21,.52,.5},FRotator(S*13.,0.,0.));
                const double X=3.36*S;
                W.Orb(Shade,{X,10.11,12.58},{4.71,1.56,2.46},FRotator(4.*S,0.,0.));
                W.Orb(Cream,{X,10.62,12.54},{3.52,1.12,Pilot?1.39:1.18},FRotator(6.*S,0.,0.));
                W.Orb(Pilot?Mahogany:Sea,{X-.12,11.11,12.57},{1.23,.47,1.21});
                W.Orb(Ebony,{X-.12,11.26,12.57},{.84,.34,.97});
                W.Orb(Pearl,{X-.24,11.41,12.8},{.19,.14,.21});
                W.Orb(Skin,{X,10.49,13.57},{4.28,1.47,1.32},FRotator(5.*S,0.,0.));
                W.Orb(Skin,{X,10.48,11.48},{4.37,1.31,1.27},FRotator(-6.*S,0.,0.));
                W.Limb(Shade,{2.61*S,10.52,10.86},{5.62*S,9.72,11.06},.31,.29,.47);
                // Kit holds his inner brows high and pinched, eyes on the
                // instrument. Elsie's eyes peer just over her lenses.
                W.Limb(Hair,{1.12*S,10.51,Pilot?15.41:14.13},
                            {4.11*S,10.43,14.69+.18*S},.91,.77,.62);
                W.Limb(Hair,{4.11*S,10.43,14.69+.18*S},{5.87*S,9.32,Pilot?13.39:14.1},.67,.57,.44);
                W.Add(Lids,Skin,{X,11.29,12.51},{3.98,.91,1.91},FRotator(4.*S,0.,0.),Ball);
                W.Add(Lids,Shade,{X,11.73,12.38},{3.1,.37,.3},FRotator(4.*S,0.,0.),Ball);
                W.Limb(Pilot?Chestnut:Coral,{.39*S,11.13,6.39},{2.89*S,10.21,Pilot?5.66:6.1},1.13,.76,.67);
                W.Limb(Shade,{2.53*S,10.41,8.19},{3.61*S,9.67,6.11},.27,.24,.39);
                if(Pilot){
                    W.Limb(Ebony,{8.19*S,3.49,16.31},{7.78*S,4.92,11.21},2.66,2.39,2.48);
                    W.Limb(Shade,{.91*S,10.36,14.71},{1.04*S,9.59,16.92},.36,.26,.31);
                    W.Orb(Silver,{7.87*S,3.61,8.19},{1.12,1.09,.97});
                }else{
                    W.Limb(Shade,{3.51*S,10.32,10.43},{6.42*S,8.54,11.3},.21,.2,.28);
                    W.Limb(Shade,{5.04*S,9.16,12.63},{6.94*S,7.78,12.42},.29,.21,.23);
                    W.Limb(Shade,{2.91*S,10.12,6.11},{4.51*S,8.34,4.28},.31,.21,.27);
                    W.Limb(Hair,{7.47*S,5.33,17.12},{7.26*S,3.1,11.7},3.12,2.71,3.11);
                    W.Orb(Jade,{9.2*S,1.34,11.76},{5.2,8.43,10.32});
                    W.Orb(Sea,{10.63*S,1.31,11.66},{3.27,7.72,7.69});
                    W.Orb(Brass,{11.91*S,1.3,11.67},{1.31,4.9,4.84});
                    W.Limb(Pine,{9.58*S,1.27,14.8},{9.79*S,1.06,20.87},1.93,2.11,2.2);
                    W.Limb(Pine,{9.79*S,1.06,20.87},{6.4*S,.71,24.83},1.91,2.12,1.79);
                    W.Limb(Pine,{6.4*S,.71,24.83},{0.,.57,26.1},1.92,2.13,2.1);
                    for(int J=0;J<16;++J){
                        const double A=.3926990817*J,B=A+.3926990817;
                        W.Rod(J%4?Copper:Gold,{X+2.93*std::cos(A),12.28,11.3+2.16*std::sin(A)},
                              {X+2.93*std::cos(B),12.28,11.3+2.16*std::sin(B)},.36);
                    }
                    W.Rod(Copper,{S*6.13,12.23,11.79},{S*8.31,3.24,12.57},.36);
                }
            }
            W.Orb(Pilot?Umber:Coral,{0.,10.93,5.49},{4.86,1.13,.93});
            W.Orb(Ebony,{0.,11.28,5.93},{5.12,.54,.27});
            W.Orb(Hair,{0.,-2.41,15.27},{Width+1.41,15.72,19.31});
            W.Orb(Hair,{0.,-1.63,19.41},{Width+1.29,18.21,10.63});
            if(Pilot){
                for(int K=0;K<2;++K)for(int J=0;J<23;++J){
                    const double A=.27318197*(J+.47*K);
                    W.Orb(J%7?Ebony:Chestnut,{(7.92-K*1.79)*std::cos(A),(8.17-K*1.84)*std::sin(A),
                            19.31+K*3.51+.66*std::sin(6.*A)},{3.88,4.11,4.73},FRotator(J%2?19.:-17.,0.,0.));
                }
                W.Limb(Umber,{3.21,9.72,15.81},{4.41,9.31,16.7},.32,.26,.36);
            }else{
                W.Orb(Silver,{0.,-9.51,17.92},{15.42,13.76,14.41});
                for(int K=0;K<8;++K)
                    W.Limb(K%3?Silver:Stone,{4.23-.91*K,6.82,20.29},{-.34-.83*K,7.47,16.84},1.67,2.23,2.11);
                W.Rod(Gold,{-5.33,-12.41,20.31},{7.41,-10.16,15.67},1.);
                W.Rod(Brass,{-1.23,12.29,12.47},{1.23,12.29,12.47},.47);
                W.Rod(Lead,{-10.8,2.11,10.36},{-11.43,10.83,7.42},.68);
                W.Rod(Lead,{-11.43,10.83,7.42},{-5.,14.61,6.4},.74);
                W.Orb(Carbon,{-4.26,14.63,6.36},{4.31,2.51,3.37});
                W.Orb(Mint,{-4.62,15.78,6.86},{.72,.34,.72});
            }
        }

        static void Jacket(Workshop& W,bool Pilot)
        {
            const Tone Coat=Pilot?Navy:Lilac,Trim=Pilot?Orange:Heather;
            const double Hip=Pilot?91.:86.,Shoulder=Pilot?140.:133.,Elbow=Pilot?111.:107.;
            for(double S:{-1.,1.}){
                const double X=Pilot?11.41*S:9.17*S,Y=Pilot?4.31*S:-2.96*S;
                const FVector Knee(X,3.1+Y,47.9);
                W.Limb(Indigo,{S*8.,-1.47,Hip},Knee,16.4,18.3,12.);
                W.Limb(Navy,Knee,{X,Y,11.56},12.9,15.4,12.);
                W.Orb(Indigo,Knee,{14.1,15.13,13.71});
                W.Orb(Carbon,{X,Y,16.4},{14.5,17.2,25.});
                W.Orb(Ebony,{X,Y+5.41,7.6},{14.3,26.1,13.});
                W.Orb(Carbon,{X,Y+5.3,2.7},{14.7,27.1,5.4});
                W.Limb(Coat,{S*17.99,2.18,Shoulder},{S*22.9,4.,Elbow},15.6,16.87,14.7);
                W.Orb(Coat,{S*17.5,2.31,Shoulder-1.8},{17.,17.43,20.8});
                W.Orb(Coat,{S*22.9,3.8,Elbow},{14.,14.3,16.7});
                W.Orb(Trim,{S*22.31,4.,Elbow+7.3},{15.2,16.3,5.6},FRotator(11.*S,0.,0.));
            }
            W.Orb(Coat,{0.,-.74,Hip},{Pilot?44.:46.,31.,36.});
            W.Orb(Coat,{0.,1.1,Hip+21.},{39.3,29.8,48.});
            W.Orb(Coat,{0.,2.3,Shoulder-10.},{44.7,29.6,36.1});
            W.Orb(Coat,{0.,2.1,Shoulder-.8},{47.7,25.3,19.3});
            W.Orb(Pilot?Mahogany:Porcelain,{0.,3.29,Shoulder+8.4},{13.,14.,19.81});
            if(Pilot){
                W.Orb(Carbon,{0.,7.46,143.},{21.3,16.3,13.9});
                for(double S:{-1.,1.}){
                    W.Limb(Orange,{S*12.6,8.21,145.},{S*9.81,16.3,110.},16.2,14.6,12.1);
                    W.Orb(Orange,{S*11.,14.2,107.},{18.4,15.1,26.});
                    W.Orb(Rust,{S*15.,4.2,145.},{15.7,21.2,12.4});
                    W.Box(Cream,{S*11.2,21.21,132.},{11.71,2.46,8.7},FRotator(6.*S,0.,0.));
                    W.Box(Silver,{S*11.6,20.8,137.},{11.8,2.7,1.4},FRotator(6.*S,0.,0.));
                    W.Limb(Carbon,{S*18.,9.7,119.},{S*5.,23.,118.},4.,4.67,2.19);
                }
                W.Box(Carbon,{0.,19.87,104.},{36.,6.,6.3});
                W.Box(Lead,{0.,23.7,104.},{9.,2.7,6.2});
                W.Box(Brass,{0.,25.1,104.},{5.,1.6,4.});
                W.Box(Lead,{0.,23.77,118.},{9.,2.7,6.6});
                W.Box(Navy,{-11.1,23.19,126.},{12.7,2.,5.29});
                W.Label(W.Base,{-11.1,24.37,126.},TEXT("WEST"),2.72f,90.);
                W.Rod(Carbon,{14.,20.7,134.},{17.,18.,155.},1.57);
                W.Box(Lead,{13.,21.,125.},{9.,6.,15.});
                W.Box(Mint,{13.,24.6,129.},{6.,1.,3.});
            }else{
                W.Orb(Velvet,{0.,-.73,74.},{45.,32.1,35.});
                W.Orb(Cream,{0.,11.,119.3},{26.9,14.1,41.4});
                W.Orb(Heather,{0.,5.,139.4},{23.,23.,11.});
                for(double S:{-1.,1.}){
                    W.Limb(Heather,{S*12.4,11.4,135.},{S*1.9,18.8,108.},6.18,4.7,2.3);
                    W.Limb(Heather,{S*1.9,18.8,108.},{S*3.,15.6,81.},5.9,4.1,1.8);
                    for(int J=0;J<5;++J)
                        W.Rod(Stone,{S*(8.+J*1.84),16.2,91.},{S*(6.+J*1.97),17.,107.},.57);
                    W.Rod(Brass,{S*5.,15.,137.},{0.,20.,119.},.48);
                }
                W.Coin(W.Base,Brass,{0.,20.,119.},5.18,1.11);
                W.Coin(W.Base,Jade,{0.,20.97,119.},3.67,.8);
                for(int J=0;J<4;++J)W.Orb(Cream,{1.61,18.6,86.+J*6.71},{2.41,2.23,2.31});
                W.Box(Navy,{11.38,15.,125.},{11.4,4.8,6.12});
                W.Label(W.Base,{11.38,17.8,125.},TEXT("SHAW"),2.66f,90.);
            }
        }

        static void Fingers(Workshop& W,bool Pilot)
        {
            const Tone Skin=Pilot?Mahogany:Porcelain;
            for(double S:{-1.,1.}){
                const double H=S*2.9;
                W.Limb(Pilot?Navy:Lilac,{S*22.9,0.,0.},{19.1*S,16.8,H},12.1,12.9,11.);
                W.Orb(Pilot?Lead:Heather,{S*19.1,16.41,H},{12.1,9.7,12.6});
                W.Limb(Skin,{18.8*S,18.,H},{15.34*S,26.,H+1.51},8.31,6.52,4.19);
                for(int J=0;J<4;++J){
                    const double X=15.63*S+1.78*(J-1.5);
                    W.Limb(Skin,{X,26.,H+1.3},{X-2.13*S,31.-J*.51,H-.64},1.77,1.81,1.76);
                }
                W.Limb(Skin,{14.*S,22.,H+1.36},{10.91*S,26.4,H+4.3},2.61,2.36,1.7);
            }
            if(Pilot){
                W.Box(Carbon,{-15.2,26.,1.14},{5.,5.7,16.3});
                W.Coin(W.Base,Copper,{-15.,26.,10.},5.,6.31);
                W.Rod(Gold,{-15.,26.,12.},{-15.,26.,17.},1.3);
                W.Box(Walnut,{15.,28.,2.78},{6.71,5.33,9.41});
            }else{
                W.Box(Cream,{-12.47,28.,.71},{16.39,.91,12.26},FRotator(-6.,0.,7.));
                W.Box(Sea,{-11.31,29.,2.7},{11.64,.51,1.81},FRotator(-6.,0.,7.));
                W.Rod(Lead,{14.21,26.,-2.24},{18.13,26.57,15.91},1.36);
                W.Rod(Brass,{18.13,26.57,15.91},{18.57,26.81,18.31},1.41);
                W.Post(Gold,{13.,30.17,4.1},2.3,1.36);
            }
        }

        static void Cast(Workshop& W)
        {
            W.Offset=FVector::ZeroVector;
            const double Necks[]={140.,151.,148.,140.},Arms[]={106.,112.,111.,107.};
            for(int I=0;I<4;++I){
                const Group Body=People[I],Head=Group(Body+1),Lids=Group(Body+2),Hand=Group(Body+3);
                const bool Pilot=I==2;
                const double D=Pilot?-1.:1.,Yaw=Pilot?180.:0.;
                const double X=Positions[Speakers[I]]+D*27.,Y=Pilot?608.:I==3?-1109.:-219.;
                W.Parts[Body]->SetRelativeLocationAndRotation({X,Y,0.},FRotator(0.,Yaw,0.));
                W.Parts[Head]->SetRelativeLocation({X,Y+D*3.49,Necks[I]});
                W.Parts[Lids]->SetRelativeLocation({X,Y+D*3.49,Necks[I]});
                W.Parts[Hand]->SetRelativeLocation({X,Y+D*4.,Arms[I]});
                // June and Omar retain their previous models and costumes.
                W.Base=Body;
                if(I<2)Stairs96::Scene::Clothes(W,I==0);else Jacket(W,Pilot);
                W.Base=Head;
                if(I<2)Stairs96::Scene::Face(W,I==0);else Face(W,Pilot);
                W.Base=Hand;
                if(I<2)Stairs96::Scene::Gesture(W,I==0);else Fingers(W,Pilot);
            }
        }

        void Gestures(double Time,int Site,double Rate,double Ease,uint64& Mask)
        {
            for(int I=0;I<4;++I){
                const Group Body=People[I],Head=Group(Body+1),Lids=Group(Body+2),Hand=Group(Body+3);
                Attention[I]+=((Site==Speakers[I]?1.:0.)-Attention[I])*Ease;
                const bool Pilot=I==2;
                const double A=Attention[I],P=Time*(1.19+.11*I)+2.17*I;
                const double B=std::sin(P),C=std::cos(P*.69),Yaw=Pilot?180.:0.;
                const double Bob=Pilot?Rate*1.71*std::sin(Time*2.13):0.;
                const double Idle=I==0?27.:I==1?19.:Pilot?36.:29.;
                const double Glance=Pilot?6.*std::sin(P*1.7)*Rate*(1.-A):0.;
                const FRotator Gaze(1.68*C+I-1.+Bob,Yaw+Idle*(1.-A)+8.*A+1.6*B+Glance,
                                    2.+Idle*.71*(1.-A)+A*2.86*std::sin(P*2.71)+B+Bob);
                Nodes[Head]->SetRelativeRotation(Gaze);
                Nodes[Hand]->SetRelativeRotation(FRotator(1.41*C,Yaw+2.17*B,2.-13.9*A+2.1*C+Bob));
                Mask|=Bit(Body)|Bit(Head)|Bit(Hand);
                if(std::fmod(Time+I*2.11+.71,Pilot?3.27:4.7+.27*I)<.129){
                    Nodes[Lids]->SetRelativeRotation(Gaze);
                    Mask|=Bit(Lids);
                }
            }
        }

        void Voyage(double Time,double Dt,bool Cut,double X,double Gate,double Rate,uint64& Mask)
        {
            if(Cut)Eastbound=X<105100.;
            else if(std::abs(X-PreviousX)>.01)Eastbound=X>PreviousX;
            PreviousX=X;
            const bool Moored=std::abs(X-100600.)<.5||std::abs(X-109600.)<.5;
            const double Gap=Moored?FMath::Clamp(Gate,0.,1.):0.;
            Chassis->SetRelativeLocation({X,0.,0.});
            for(int I=0;I<2;++I){
                const Group Leaf=Group(FirstLeaf+I);
                Nodes[Leaf]->SetRelativeLocation({(I?1.:-1.)*(52.5+Gap*106.),231.,0.});
                Mask|=Bit(Leaf);
            }
            Nodes[Bridge]->SetRelativeLocation({0.,181.+(1.-Gap)*133.,-16.*(1.-Gap)});
            Nodes[Engine]->SetRelativeLocation({-708.,438.,Rate*1.2*std::sin(Time*37.)});
            Nodes[Propeller]->SetRelativeRotation(FRotator(0.,0.,std::fmod((X-100600.)*4.2,360.)));
            Nodes[Flag]->SetRelativeRotation(FRotator(3.+8.*std::sin(Time*3.77),
                                                    (Eastbound?180.:0.)+8.*std::sin(Time*2.1),-7.));
            Nodes[Buoys]->SetRelativeLocation({0.,4.*std::sin(Time*.81),3.1*std::sin(Time*1.22)});
            if(Rate>.005){
                Mask|=Bit(Foam);
                Drift=std::fmod(Drift+Dt*Rate*6.1,6.28318530718);
                Nodes[Foam]->SetRelativeLocationAndRotation({Eastbound?-697.:817.,436.,4.11*std::sin(Drift)},
                                                             FRotator(0.,Eastbound?0.:180.,0.));
                Nodes[Foam]->SetRelativeScale3D({.12+.88*Rate,.64+.36*Rate,1.});
            }
        }

        void Instruments(double Time,double Dt,bool Cut,int Site,int Dial,int Order,int Side,uint64& Mask,int RegisterSide)
        {
            const double Ease=Cut?1.:1.-std::exp(-Dt*13.71);
            for(int I=0;I<3;++I){
                if(Site==2+I*2)Prior[I]=FMath::Clamp(Dial,0,2);
                else if(Cut)Prior[I]=1;
                Needles[I]+=(Prior[I]-Needles[I])*Ease;
            }
            Mask|=Bit(Group(Card+Prior[0]))|Bit(Group(SpeedLight+Prior[1]))|Bit(Group(Plug+Prior[2]));
            const double Punch=Site==2&&RegisterSide<0?4.1*(1.+std::sin(4.8*Time)):0.;
            Nodes[Stamp]->SetRelativeLocation({Positions[2]+69.*(Needles[0]-1.),-144.,148.-Punch});
            Nodes[Minute]->SetRelativeRotation(FRotator(RegisterSide>=0?(RegisterSide?90.:24.):171.-82.*Needles[0]+.58*std::cos(Time*2.4),0.,0.));

            // Integrate the selected rate, so turning the dial while
            // listening cannot jump to a different point on the cylinder.
            const double Rpm=Site==4?39.*(1.+Needles[1]*Needles[1]):0.;
            Rotation=std::fmod(Rotation+Dt*Rpm*6.,360.);
            Nodes[CylinderRoll]->SetRelativeRotation(FRotator(0.,0.,Rotation));
            Nodes[Stylus]->SetRelativeLocation({400.+51.*(1.-Needles[1]),562.,162.});
            const double PlugX=Positions[6]+83.*(Needles[2]-1.);
            Nodes[Jack]->SetRelativeLocation({PlugX,-1061.,154.});
            BoardLight->SetRelativeLocation({PlugX,-1041.,177.});
            Filed+=((Order?1.:0.)-Filed)*Ease;
            Nodes[FileLever]->SetRelativeRotation(FRotator(38.-74.*Filed,0.,0.));

            // The restored bell key turns with the small brass cup. Leave
            // the cup stationary when the mechanism has no winding key.
            const double Strike=Side==2?std::fmod(Time,6.41):0.;
            const double Swing=Side==2?std::sin(Strike*14.71)*std::exp(-Strike*1.9):0.;
            Nodes[Bell]->SetRelativeRotation(FRotator(Swing*14.2,0.,0.));
            Nodes[Restored]->SetRelativeRotation(FRotator(22.+Swing*66.,0.,0.));
            KeyLight->SetIntensity(float(37.+std::abs(Swing)*166.));
            if(Side==1)Mask|=Bit(Carried);
            if(Side==2)Mask|=Bit(Restored);
        }

    public:
        bool Build(APawn* Owner)
        {
            if(Chassis)return true;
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
            Chassis=NewFrame(Anchor,{100600.,0.,0.});
            for(int I=0;I<GroupCount;++I)
                Nodes[I]=NewFrame(MovingPart(I)?Chassis:Anchor,FVector::ZeroVector);
            Workshop W{Owner,Nodes,{Cube,Column,Globe}};
            W.ChooseGlass();
            Landing(W,false);Landing(W,true);Sound(W);
            Counters(W);Testimony(W);TimeClock(W);
            LaunchHull(W);Windows(W);Motor(W);Helm(W);Recorder(W);
            SailLoft(W);
            for(int I=5;I<8;++I)Recess(W,I);
            Operator(W);Panel(W);Register(W);Cast(W);
            for(auto* Node:Nodes)Node->SetVisibility(false,true);
            return true;
        }

        void Hide()
        {
            if(Shown)Show(0);
            Last=-1.;
        }

        void Update(double Time,int Site,int Dial,bool Wet,double Launch,double Gate,
                    double Speed,int Decision,int Side,int Previous,int Account=0,int Wage=0,int RegisterSide=-1)
        {
            if(!Chassis||!std::isfinite(Time)||!std::isfinite(Launch)||
               !std::isfinite(Gate)||!std::isfinite(Speed)){
                Hide();return;
            }
            const bool Cut=Last<0.||Time<Last||Time-Last>1.;
            const double Dt=Cut?0.:FMath::Clamp(Time-Last,0.,.15);
            const double X=Boat(Launch),Rate=FMath::Clamp(Speed,0.,1.);
            const int Order=Decision>=1&&Decision<=4?Decision:0;
            const int Mark=Previous>=1&&Previous<=4?Previous:0;
            uint64 Mask=Bit(Kite)|Bit(Bridge)|Bit(Propeller)|Bit(Engine)|Bit(Flag)|
                        Bit(CylinderRoll)|Bit(Stylus)|Bit(Quay)|Bit(Backdrop)|Bit(Buoys)|
                        Bit(Loft)|Bit(Fixtures)|Bit(Minute)|Bit(Stamp)|Bit(Bell)|
                        Bit(FileLever)|Bit(Jack)|Bit(Group(Awaiting+Order));
            if(Wage==1||Wage==2)Mask|=Bit(Wage==1?NellCrew:NellFare);
            if(Account>=1&&Account<=4)Mask|=Bit(Group(JuneQuestion+Account-1));
            if(PreviousMark!=Mark){
                const TCHAR* Labels[]={TEXT("NO LINE"),TEXT("ON AIR"),TEXT("HOUSE ONLY"),
                                       TEXT("LINE DOWN"),TEXT("SECOND LINE")};
                SourcePlate->SetText(FText::FromString(Labels[Mark]));
                PreviousMark=Mark;
            }
            if(Wet){
                Mask|=Bit(Rain)|Bit(Swells)|Bit(Slick);
                Nodes[Rain]->SetRelativeLocation({0.,0.,15.-std::fmod(Time*257.,79.)});
                Nodes[Slick]->SetRelativeLocation({0.,0.,9.-std::fmod(Time*41.,27.)});
            }
            if(std::fmod(Time,2.37)<1.32)Mask|=Bit(Beacons);
            Voyage(Time,Dt,Cut,X,Gate,Rate,Mask);
            Instruments(Time,Dt,Cut,Site,Dial,Order,Side,Mask,RegisterSide);
            Gestures(Time,Site,Rate,Cut?1.:1.-std::exp(-Dt*4.9),Mask);
            Show(Mask);
            Last=Time;
        }
    };
}
