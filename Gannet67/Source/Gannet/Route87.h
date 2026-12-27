#pragma once
#include <algorithm>
#include <cmath>
#include <string>

// Local metres. x includes the vehicle translation. Guide 6 goes back to
// the city. 7 and 8 are the platforms, 9 to 14 serve Low Water Post,
// 15 to 20 cover Argent Baths, 21 to 27 the tram and The Cameo.
// 28 to 35 run along the fish market. The lower arcade is at y=-4.4.
// 36 to 43 cover the radio booth, passenger ferry and lodge.
// 44 to 51 cover the glassworks, washhouse and their upper bridge.
// 52 to 59 cross the flooded causeway by amphibious bus.
// 60 to 67 cover three island shops, their rear lane and the east gate.
// 68 to 75 extend the waterfront through three floors of Meridian Court.
// 76 to 83 run from the launch steps across to the sail loft.
// 84 to 91 link Rill Baths and the print works on both floors.
namespace Route87
{
    inline constexpr double rillStops98[]={1161.,1217.,1175.,1204.,1161.,1194.,1188.,1217.};
    inline constexpr double towerStops96[]={890.,899.,920.,895.,930.,899.,928.,955.};
    inline constexpr double laneStops95[]={802.,814.,830.,842.,858.,870.,822.,878.};
    inline double laneDoor95(double px){return px<822.?808.:px<850.?836.:864.;}
    struct State
    {
        double x=.55,z=0.,progress=0.,door=1.,speed=0.;
        double rail=264.,tramDoor=1.,tramSpeed=0.;
        int target=-1,level=0,from89=0,to89=0;
        double y=0.,height=0.,gate=1.,clock89=0.;
        int marketLevel=0;
        double marketHeight=0.,marketGate=1.;
        double ferry=449.,ferryDoor=1.,ferryClock=0.,ferrySpeed=0.;
        int ferryPhase=0;
        bool ferryRider=false;
        int rillLevel=0,rillFrom=0,rillTo=0;
        double rillHeight=0.,rillClock=0.,rillGate=1.;
        int towerLevel=0,towerFrom=0,towerTo=0;
        double towerHeight=0.,towerClock=0.,towerGate=1.;
        bool westShut=false;
        int worksLevel=0;
        double worksHeight[2]={0.,0.},worksGate[2]={1.,1.};
        double launch=1006.,launchDoor=1.,launchClock=0.,launchSpeed=0.;
        int launchPhase=0;
        bool launchRider=false;
        double reed=660.,reedDoor=1.,reedClock=0.,reedSpeed=0.;
        int reedPhase=0;
        bool reedRider=false;
        bool exit=false,wet=false;

        // Meridian Court. The city owns the shutter state. Moving it must
        // never leave a visitor trapped between the room and the sidewalk.
        void setWestShut(bool shut){
            westShut=shut;
            if(shut&&!towerLevel&&std::abs(x-895.)<=.78+1.e-10&&z< -1.23&&z> -2.1)
                z=z< -1.665?-2.1:-1.23;
        }
        // One arc-length coordinate for a companion. The middle knot is
        // carried by the player's actual service lift, including return trips.
        struct EscortPose98 {
            double X=0.,Y=0.,Z=0.,Yaw=0.,Distance=0.,Pace=0.;
            bool Visible=false;
        };
        int escortStep98=0;
        double escortDistance98=0.,escortSpeed98=0.,escortArc98[11]{};
        static constexpr double escortX98[11]={1203.39,1203.39,1193.24,1186.53,1186.53,1186.53,1186.53,1186.53,1193.24,1215.62,1215.62};
        static constexpr double escortZ98[11]={-11.04,-9.48,-5.39,-5.39,-9.64,-12.84,-9.64,-5.39,-5.39,-9.48,-10.90};
        bool startEscort98(int Step,double Distance=0.){
            if(Step<15||Step>17||!std::isfinite(Distance)||Distance<0.)return false;
            const int From=Step==16?1:0;
            double Arc[11]{};
            for(int J=1;J<=10;++J){
                const int K=From?11-J:J;
                const double Span=std::hypot(escortX98[K]-escortX98[K-1],escortZ98[K]-escortZ98[K-1]);
                Arc[J]=std::round((Arc[J-1]+Span)*100000.)/100000.;
            }
            if(Distance>=Arc[10]||(Distance<Arc[5]&&rillLevel!=From)||
               (Distance>Arc[5]&&Distance<Arc[6]&&rillLevel==From))return false;
            for(int J=0;J<=10;++J)escortArc98[J]=Arc[J];
            escortStep98=Step;escortDistance98=Distance;escortSpeed98=0.;
            return true;
        }
        EscortPose98 escortPose98()const{
            EscortPose98 P;
            if(!escortStep98)return P;
            const bool Back=escortStep98==16;
            const double D=escortDistance98;
            const double* A=escortArc98;
            const auto Index=[Back](int J){return Back?10-J:J;};
            const auto Angle=[&](int J){
                const int K=Index(J),L=Index(J+1);
                return std::atan2(escortZ98[L]-escortZ98[K],escortX98[L]-escortX98[K])-1.5707963267948966;
            };
            int I=0;
            while(I<9&&D>=A[I+1])++I;
            const int K=Index(I),L=Index(I+1);
            const double U=(D-A[I])/(A[I+1]-A[I]);
            P.X=escortX98[K]+U*(escortX98[L]-escortX98[K]);
            P.Y=escortZ98[K]+U*(escortZ98[L]-escortZ98[K]);
            P.Z=D==A[5]?rillHeight:4.4*(D<A[5]?int(Back):int(!Back));
            double Yaw=Angle(I);
            const auto Turn=[&](double To,double Blend){
                Yaw+=std::atan2(std::sin(To-Yaw),std::cos(To-Yaw))*std::clamp(Blend,0.,1.);
            };
            if(I>0&&I!=5)Turn(Angle(I-1),.5-(D-A[I])/.84);
            if(I<9&&I!=4)Turn(Angle(I+1),.5-(A[I+1]-D)/.84);
            Turn(Back?-.122:-.262,1.-D/.65);
            Turn(0.,1.-std::abs(D-A[5])/.85);
            Turn(Back?-.262:-.122,1.-(A[10]-D)/.75);
            P.Yaw=Yaw*57.295779513;P.Distance=D;P.Pace=escortSpeed98;P.Visible=true;
            return P;
        }
        bool escortTick98(double Dt){
            if(!escortStep98||Dt<=0.)return false;
            const double* A=escortArc98;
            const double D=escortDistance98;
            const bool Depart=rillFrom==(escortStep98==16?1:0);
            const bool Closing=rillRising()&&rillClock==0.;
            const bool Hold=Closing&&((Depart&&D<A[5])||(!Depart&&D>=A[5]&&D<A[6]));
            double End=A[10];
            if(D<A[5])End=Depart&&(!rillRising()||Closing)?A[5]:A[4];
            if(D==A[5]&&(Depart||(rillRising()&&!Closing)))End=D;
            const auto P=escortPose98();
            const double Rate=target>=0?3.38:2.24+2.18*std::min(1.,std::hypot(x-P.X,z-P.Y)/4.);
            escortDistance98=std::max(D,std::min(End,D+Rate*Dt));
            escortSpeed98=(escortDistance98-D)/Dt;
            if(escortDistance98>=A[10]){escortStep98=0;escortSpeed98=escortDistance98=0.;}
            return Hold;
        }
        bool rillInside()const{return z<=-11.55&&std::abs(x-1186.)<=1.15+1.e-10;}
        bool rillCall()const{return z>=-10.12&&std::hypot(x-1186.,z+9.65)<1.46;}
        bool rillRising()const{return rillFrom!=rillTo;}
        bool rillSummon(){
            if(!rillCall()||rillRising())return false;
            cancel();rillTo=rillLevel;return true;
        }
        bool rillFloor(int dest){
            if(!rillInside()||rillRising()||dest<0||dest>1||dest==rillLevel)return false;
            cancel();rillTo=dest;return true;
        }
        void rillPose(){
            if(!rillRising()){
                rillGate=1.;rillHeight=4.4*rillFrom;return;
            }
            rillGate=1.-ease(rillClock/.85)+ease((rillClock-4.35)/.85);
            rillHeight=4.4*(rillFrom+(rillTo-rillFrom)*ease((rillClock-.85)/3.5));
        }
        void rillTick(double dt){
            rillClock+=dt;
            if(rillClock>=5.2-1.e-10){
                rillFrom=rillTo;rillClock=0.;
                if(rillInside())rillLevel=rillFrom;
            }
            rillPose();
        }
        // The print shop and the pool each open onto the same lift lobby.
        // Region 3 is a doorway in either partition, never a destination.
        int rillRoom(double px)const{
            if(px<=1179.35)return 0;
            if(px>=1192.65)return 2;
            if(px>=1180.65&&px<=1191.35)return 1;
            return 3;
        }
        bool rillClear(double px,double pz)const{
            if(pz>=-1.23)return !rillLevel;
            if(px<1156.||px>1222.)return false;
            if(pz> -2.1)return !rillLevel&&std::min(std::abs(px-1161.),std::abs(px-1217.))<=.78+1.e-10;
            if(pz< -10.12){
                if(rillFrom!=rillLevel)return false;
                const double across=std::abs(px-1186.);
                if(pz> -11.55)return !rillRising()&&across<=.78+1.e-10;
                return pz>=-14.&&across<=1.15+1.e-10&&(!rillRising()||rillInside());
            }
            return rillRoom(px)!=3||std::abs(pz+6.)<=1.23+1.e-10;
        }
        bool rillHall(double tx,double tz,double budget,bool finish=false){
            if(rillRoom(x)==rillRoom(tx))return walk(tx,tz,budget,finish);
            if(std::abs(z+6.)>1.23)walk(x,-6.,budget);
            else walk(tx,-6.,budget);
            return false;
        }
        void rillStep(int i,double tx,double budget){
            const bool visit=i>=84&&i!=90;
            const int dest=visit&&i>=88?1:0;
            const bool change=dest!=rillLevel;
            if(rillInside()){
                if(rillRising())return;
                if(change){rillTo=dest;return;}
                if(std::abs(x-1186.)>.78)walk(1186.,z,budget);
                else walk(1186.,-9.65,budget);
                return;
            }
            if(z< -10.12){
                walk(1186.,change?-12.8:-9.65,budget);
                return;
            }
            const double entry=x<=1186.?1161.:1217.;
            if(z> -2.1){
                walk(entry,visit?-3.:0.,budget);
                return;
            }
            if(change){
                if(rillRising()||rillFrom!=rillLevel||std::abs(x-1186.)>.78){
                    if(rillHall(1186.,-9.65,budget)&&!rillRising())rillTo=rillLevel;
                }else walk(1186.,-12.8,budget);
            }else if(visit)rillHall(tx,-9.65,budget,true);
            else if(std::abs(x-entry)>.78)rillHall(entry,-3.,budget);
            else walk(entry,0.,budget);
        }
        bool towerInside()const{return z<=-11.55&&std::abs(x-943.)<=1.15+1.e-10;}
        bool towerCall()const{return z>=-10.12&&std::hypot(x-943.,z+9.65)<1.46;}
        bool towerRising()const{return towerFrom!=towerTo;}
        bool towerSummon(){
            if(!towerCall()||towerRising())return false;
            cancel();towerTo=towerLevel;return true;
        }
        bool towerFloor(int dest){
            if(!towerInside()||towerRising()||dest<0||dest>2||dest==towerLevel)return false;
            cancel();towerTo=dest;return true;
        }
        bool towerStair()const{
            return towerLevel<2&&x>903.78&&x<918.22&&std::abs(z+7.)<=1.23+1.e-10;
        }
        double towerDuration()const{return std::abs(towerTo-towerFrom)==2?8.7:5.2;}
        void towerPose(){
            if(!towerRising()){
                towerGate=1.;towerHeight=4.4*towerFrom;return;
            }
            const double ride=towerDuration()-1.7;
            towerGate=1.-ease(towerClock/.85)+ease((towerClock-.85-ride)/.85);
            towerHeight=4.4*(towerFrom+(towerTo-towerFrom)*ease((towerClock-.85)/ride));
        }
        void towerTick(double dt){
            towerClock+=dt;
            if(towerClock>=towerDuration()-1.e-10){
                towerFrom=towerTo;towerClock=0.;
                if(towerInside())towerLevel=towerFrom;
            }
            towerPose();
        }
        bool towerClear(double px,double pz)const{
            if(pz>=-1.23)return towerLevel==0;
            if(px<888.||px>951.)return false;
            const double across=std::abs(px-943.);
            if(pz> -2.1)return !towerLevel&&(across<=.78+1.e-10||
                (!westShut&&std::abs(px-895.)<=.78+1.e-10));
            if(pz< -10.12){
                if(towerFrom!=towerLevel)return false;
                if(pz> -11.55)return !towerRising()&&across<=.78+1.e-10;
                return pz>=-14.&&across<=1.15+1.e-10&&(!towerRising()||towerInside());
            }
            if(towerLevel==2||px<=903.78||px>=918.22||pz<=-8.72||pz>=-5.28)return true;
            if(std::abs(pz+7.)>1.23+1.e-10)return false;
            // Only enter the flight at the matching landing. Once on the
            // steps, either direction can cross the half-height boundary.
            return towerStair()||towerLevel==(px>=911.?1:0);
        }
        // Head for the back corridor to get around the stairwell without
        // clipping the rails. Both landings double as approach waypoints.
        bool towerHall(double tx,double budget){
            if(towerLevel==2)return walk(tx,-9.65,budget);
            if(z> -8.72){
                if(x>903.78&&x<918.22)walk(tx<911.?903.:919.,z,budget);
                else walk(x,-9.65,budget);
                return false;
            }
            return walk(tx,-9.65,budget);
        }
        void towerStep(int i,double tx,double budget){
            const bool visit=i>=69&&i<=74;
            const int dest=!visit||i<=70?0:i<=72?1:2;
            const bool change=dest!=towerLevel;
            if(towerInside()){
                if(towerRising())return;
                if(change){towerTo=dest;return;}
                if(std::abs(x-943.)>.78)walk(943.,z,budget);
                else walk(943.,-9.65,budget);
                return;
            }
            if(z< -10.12){
                walk(943.,change?-12.8:-9.65,budget);
                return;
            }
            if(z> -2.1){
                walk(x<920.?895.:943.,visit?-3.:0.,budget);
                return;
            }
            if(towerStair()){
                walk(dest?919.:903.,-7.,budget);
                return;
            }
            const bool stairs=(towerLevel==0&&i==71)||(towerLevel==1&&dest==0);
            if(stairs){
                const bool up=towerLevel==0;
                const double landing=up?903.:919.;
                if(up?x<=903.78:x>=918.22){
                    if(std::abs(z+7.)>.95)walk(landing,-7.,budget);
                    else walk(up?919.:903.,-7.,budget);
                }else towerHall(landing,budget);
            }else if(change){
                if(towerRising()||towerFrom!=towerLevel||std::abs(x-943.)>.78){
                    if(towerHall(943.,budget)&&!towerRising())towerTo=towerLevel;
                }else walk(943.,-12.8,budget);
            }else if(visit){
                if(towerHall(tx,budget))cancel();
            }else{
                const double entry=westShut||i>=75?943.:895.;
                if(std::abs(x-entry)>.78)towerHall(entry,budget);
                else walk(entry,0.,budget);
            }
        }
        void reset(){*this=State{};}
        bool moving()const{return phase==1||phase==3;}
        bool tramMoving()const{return tramPhase==1||tramPhase==3;}
        bool ferryMoving()const{return ferryPhase==1||ferryPhase==3;}
        bool onFerry()const{return onboard()&&x>421.78&&x<=622.78;}
        bool launchMoving()const{return launchPhase==1||launchPhase==3;}
        bool launchAboard()const{return !exit&&x>960.78&&z>=2.41;}
        bool launchCall()const{
            if(exit||z>1.23||x<=960.78)return false;
            const double dx=x-(x>=1092.22?1096.:1006.),dz=z-.65;
            return dx*dx+dz*dz<=1.69;
        }
        bool launchUse(){
            if(exit||launchMoving())return false;
            if(launchAboard()){
                if(!clear(x,z))return false;
                cancel();launchStart(true);
                return true;
            }
            if(!launchCall())return false;
            cancel();
            if((x>=1092.22)!=(launchPhase==2))launchStart(false);
            return true;
        }
        bool reedMoving()const{return reedPhase==1||reedPhase==3;}
        bool reedAboard()const{return !exit&&x>622.78&&x<=960.78&&z>=2.41;}
        bool reedCall()const{
            if(exit||z>1.23||x<=622.78||x>960.78)return false;
            const double dx=x-(x>=746.22?750.:660.),dz=z-.65;
            return dx*dx+dz*dz<=1.69;
        }
        bool reedUse(){
            if(exit||reedMoving())return false;
            if(reedAboard()){
                if(!clear(x,z))return false;
                cancel();reedStart(true);
                return true;
            }
            if(!reedCall())return false;
            cancel();
            if((x>=746.22)!=(reedPhase==2))reedStart(false);
            return true;
        }
        bool onTram()const{return onboard()&&x>250.&&x<=421.78;}
        bool onboard()const{return !exit&&z>1.45+1e-10;}
        // Lift indices are west 0, east 1 and -1 away from both cars.
        int worksInside()const{
            if(z> -14.64)return -1;
            const int k=x<584.?0:1;
            return std::abs(x-(568.+32.*k))<=1.15+1.e-10?k:-1;
        }
        int worksCall()const{
            if(z< -13.12)return -1;
            const int k=x<584.?0:1;
            return std::hypot(x-(568.+32.*k),z+12.67)<1.46?k:-1;
        }
        bool worksRising(int k)const{
            return k>=0&&k<2&&worksFrom[k]!=worksTo[k];
        }
        bool worksSummon(){
            const int k=worksCall();
            if(k<0||worksRising(k))return false;
            cancel();worksTo[k]=worksLevel;return true;
        }
        bool worksFloor(int dest){
            const int k=worksInside();
            if(k<0||worksRising(k)||dest<0||dest>1||dest==worksLevel)return false;
            cancel();worksTo[k]=dest;return true;
        }
        bool marketInside()const{
            return x>=392.85-1.e-10&&x<=395.15+1.e-10&&z<=-17.87;
        }
        bool marketRamp()const{return x>=364.75&&x<372.4&&z< -1.23;}
        bool marketRising()const{return marketFrom!=marketTo;}
        bool marketCall()const{
            return z>=-16.35&&std::hypot(x-394.,z+15.9)<1.46;
        }
        bool marketSummon(){
            if(!marketCall()||marketRising())return false;
            cancel();marketTo=marketLevel;return true;
        }
        bool marketFloor(int dest){
            if(!marketInside()||marketRising()||dest<0||dest>1||dest==marketLevel)return false;
            cancel();marketTo=dest;return true;
        }
        bool rising()const{return from89!=to89;}
        bool inside()const{return x>=234.85-1e-10&&x<=237.15+1e-10&&z<=-12.42+1e-10;}
        bool atLift()const{return !inside()&&x>212&&z>=-11.1&&std::hypot(x-236,z+10.45)<1.46;}
        bool summon(){
            if(!atLift()||rising())return false;
            cancel();to89=level;return true;
        }
        bool floor(int dest){
            if(!inside()||rising()||dest<0||dest>1||dest==level)return false;
            cancel();to89=dest;return true;
        }
        void liftPose89(){
            if(!rising()){
                height=4.4*from89;
                gate=1.;
            }else{
                const double t89=ease((clock89-.85)/3.5);
                height=4.4*(from89+(to89-from89)*t89);
                gate=1.-ease(clock89/.85)+ease((clock89-4.35)/.85);
            }
            y=inside()?height:4.4*level;
        }
        void liftTick89(double dt){
            if(rising()){
                clock89+=dt;
                if(clock89>=5.2-1e-10){
                    from89=to89;
                    clock89=0.;
                    if(inside())level=from89;
                }
                liftPose89();
            }
        }
        bool clearBath89(double px,double pz)const{
            if(pz>=-1.23)return level==0;
            if(pz> -2.1)return level==0&&std::abs(px-225)<=.78+1e-10;
            if(pz< -10.9){
                if(pz<=-12.42)return pz>=-14.55&&std::abs(px-236)<=1.15+1e-10&&
                    (from89==level&&(!rising()||inside()));
                return std::abs(px-236)<=.78+1e-10&&!rising()&&from89==level;
            }
            if(px<220.45||px>251.55||(inside()&&rising()))return false;
            if(std::abs(px-232)<.32-1e-10||std::abs(px-244)<.32-1e-10)return std::abs(pz+6.5)<=1.17+1e-10;
            return true;
        }
        void bathStep89(int i,double budget){
            const bool visit=i>=16&&i<=20;
            const int dest=i==18||i==19?1:0;
            const bool ride=level!=dest;
            if(inside()){
                if(rising())return;
                if(ride){to89=dest;return;}
                if(std::abs(x-236)>.78)walk(236,z,budget);
                else walk(236,-6.5,budget);
                return;
            }
            if(z< -10.9){
                walk(236,ride?-13.5:-6.5,budget);
                return;
            }
            const double gx=ride?236:i==17||i==19?248:i==20?241:225;
            if(std::abs(x-gx)>1e-9){
                if(std::abs(z+6.5)>.00001)walk(x,-6.5,budget);
                else walk(gx,-6.5,budget);
            }else if(ride){
                if(rising()||from89!=level){
                    if(walk(236,-10.45,budget)&&!rising())to89=level;
                }else walk(236,-13.5,budget);
            }else if(visit)walk(gx,-10.28,budget,true);
            else walk(225,0,budget);
        }
        int station()const{
            if(exit)return -1;
            if(launchAboard()){
                if(closeTo(launch-4.,4.95))return 79;
                if(closeTo(launch+4.,4.95))return 80;
            }else if(reedAboard()){
                if(closeTo(reed-4.,4.95))return 55;
                if(closeTo(reed+4.,4.95))return 56;
            }else if(onFerry()){
                if(closeTo(ferry-4.,4.95))return 39;
                if(closeTo(ferry+4.,4.95))return 40;
            }else if(onTram()){
                if(closeTo(rail-3.,2.95))return 22;
                if(closeTo(rail+3.,2.95))return 23;
            }else if(onboard()){
                if(closeTo(centre()-3.,2.95))return 1;
                if(closeTo(centre()+3.,2.95))return 2;
            }else{
                if(closeTo(9.,-8.65))return 0;
                if(closeTo(135.,-8.65))return 3;
                if(closeTo(153.,-8.65))return 4;
                if(closeTo(162.,0.))return 5;
                if(closeTo(170,0))return 9;
                if(closeTo(178,0))return 10;
                if(closeTo(201,0))return 11;
                if(closeTo(185,-14.65))return 12;
                if(closeTo(196,-14.65))return 13;
                if(closeTo(208,0))return 14;
                if(closeTo(216,0))return 15;
                if(closeTo(225,-10.28))return level?18:16;
                if(closeTo(248,-10.28))return level?19:17;
                if(!level&&closeTo(241,-10.28))return 20;
                if(closeTo(261.,0.))return 21;
                if(closeTo(303.,0.))return 24;
                if(closeTo(336.,-9.65))return 25;
                if(closeTo(350.,-9.65))return 26;
                if(closeTo(356.,0.))return 27;
                if(closeTo(361.,0.))return 28;
                if(closeTo(380.,-15.95))return marketLevel?31:29;
                if(!marketLevel&&closeTo(407.,-15.95))return 30;
                if(marketLevel&&closeTo(387.,-15.95))return 32;
                if(marketLevel&&closeTo(402.,-15.95))return 33;
                if(marketLevel&&closeTo(410.,-15.95))return 34;
                if(closeTo(419.,0.))return 35;
                if(closeTo(424.,0.))return 36;
                if(closeTo(429.,-9.65))return 37;
                if(closeTo(439.,-9.65))return 38;
                if(closeTo(517.,0.))return 41;
                if(closeTo(524.,-9.65))return 42;
                if(closeTo(537.,-9.65))return 43;
                if(closeTo(548.,0.))return 44;
                if(closeTo(554.,-12.65))return worksLevel?51:45;
                if(!worksLevel&&closeTo(573.,-12.65))return 46;
                if(closeTo(614.,-12.65))return worksLevel?50:47;
                if(!worksLevel&&closeTo(595.,-12.65))return 48;
                if(worksLevel&&closeTo(584.,-7.76))return 49;
                if(closeTo(625.,0.))return 52;
                if(closeTo(638.,-9.65))return 53;
                if(closeTo(650.,-9.65))return 54;
                if(closeTo(755.,0.))return 57;
                if(closeTo(766.,-9.65))return 58;
                if(closeTo(782.,-9.65))return 59;
                if(x>1148.78){
                    for(int k=0;k<8;++k){
                        const int deck=k>=4&&k!=6?1:0;
                        if(rillLevel==deck&&closeTo(rillStops98[k],k==6?0.:-9.65))return 84+k;
                    }
                    return -1;
                }
                if(x>960.78){
                    if(closeTo(968.,0.))return 76;
                    if(closeTo(984.,0.))return 77;
                    if(closeTo(1000.,0.))return 78;
                    if(closeTo(1106.,-9.65))return 81;
                    if(closeTo(1123.,-9.65))return 82;
                    if(closeTo(1140.,-9.65))return 83;
                    return -1;
                }
                if(x>882.78)for(int i=0;i<8;++i){
                    const int deck=i==7||i<=2?0:i<=4?1:2;
                    if(towerLevel==deck&&closeTo(towerStops96[i],i==0||i==7?0.:-9.65))return 68+i;
                }
                if(x>792.78)for(int i=0;i<8;++i)
                    if(closeTo(laneStops95[i],i<6?-9.65:0.))return 60+i;
            }
            return -1;
        }
        bool guide(int i){
            if(exit||i<0||i>91)return false;
            target=i;
            return true;
        }
        void cancel(){target=-1;}
        bool depart(){
            if(x>960.78)return launchAboard()&&launchUse();
            if(x>622.78)return reedAboard()&&reedUse();
            if(exit||z<2.41||!clear(x,z)||(onFerry()?ferryMoving():onTram()?tramMoving():moving()))return false;
            cancel();
            if(onFerry())ferryStart(true);
            else if(onTram())tramStart(true);
            else start(true);
            return true;
        }
        bool call(){
            if(x>960.78)return launchCall()&&launchUse();
            if(x>622.78)return reedCall()&&reedUse();
            if(x>421.78){
                const bool island=x>=510.;
                const double berth=x-(island?513.:449.),edge=z-.65;
                if(exit||ferryMoving()||z>1.23||berth*berth+edge*edge>1.69)return false;
                cancel();
                if(island!=(ferryPhase==2))ferryStart(false);
                return true;
            }
            if(x>250.){
                const double railGap=x-(x>304.?344.:264.),edge=z-.65;
                if(exit||tramMoving()||z>1.23||railGap*railGap+edge*edge>1.69)return false;
                cancel();
                if((x>304.)!=(tramPhase==2))tramStart(false);
                return true;
            }
            const double dx=x-(x>81.?153.:9.),dz=z-.65;
            if(exit||moving()||z>1.23||dx*dx+dz*dz>1.69)return false;
            cancel();
            if((x>81.)!=(phase==2))start(false);
            return true;
        }

        // dx,dz are this frame's walking displacement. A manual takeover
        // stops the guide, while the driver finishes the run.
        void tick(double dt,double dx=0.,double dz=0.){
            if(exit)return;
            z=shelter(x,z);
            if(!(dt>0.)||!std::isfinite(dt)||!std::isfinite(dx)||
               !std::isfinite(dz)||std::abs(dx)+std::abs(dz)>512.)return;
            dt=std::min(dt,120.);
            const bool manual=dx!=0.||dz!=0.;
            if(manual)cancel();
            const int steps=std::max({1,int(std::ceil(dt/.04)),int(std::ceil((std::abs(dx)+std::abs(dz))/.025))});
            const double h=dt/steps;
            for(int j=0;j<steps&&!exit;++j){
                liftTick89(h);
                const bool Hold98=escortTick98(h);
                if(rillRising()&&!Hold98)rillTick(h);
                if(towerRising())towerTick(h);
                if(marketRising())marketTick(h);
                for(int k=0;k<2;++k)if(worksRising(k))worksTick(k,h);
                if(target>=0)direct(2.8*h);
                else if(manual){
                    const double nx=std::max(0.,x+dx/steps);
                    if(clear(nx,z))x=nx;
                    if(clear(x,z+dz/steps))z+=dz/steps;
                }
                syncFeet();
                if(x<=1.e-10){x=0.;exit=true;cancel();}
                if(launchMoving())launchTick(h);
                if(reedMoving())reedTick(h);
                if(ferryMoving())ferryTick(h);
                if(tramMoving())tramTick(h);
                if(moving()){
                    const double offset=x-centre();
                    const bool carried=rider;
                    elapsed+=h;
                    if(elapsed>=21.8-1.e-10){
                        phase=phase==1?2:0;
                        elapsed=0.;rider=false;
                    }
                    pose();
                    if(carried)x=centre()+offset;
                }
            }
        }

        // Weather belongs to the city and is applied before load(). Rider
        // feet are stored in deck space. Omit trailing empty sections
        // to keep the original 25/33/41/49/57 byte checkpoints intact.
        // The bridge adds one shared level byte and seven per lift.
        // The amphibious bus adds eight only when away or in transit.
        std::string save()const{
            if(!valid())return {};
            const bool post=x>=164.-.00005;
            std::string s=post?"p":"r";
            s+=char('0'+phase);s+=(rider?'1':'0');s+=(exit?'1':'0');
            const double px=launchRider?x-launch+7.:reedRider?x-reed+7.:ferryRider?x-ferry+7.:tramRider?x-rail+6.:rider?x-centre()+5.:x;
            append(s,std::max(exit?0:1,int(std::floor(px*10000.+.5))),6);
            const int depth=int(std::floor((shelter(x,z)+(post?20.:10.))*10000.+.5));
            append(s,depth,5);
            // Match the ramp level to the stored, rounded foot position.
            const int deck=marketRamp()?(depth<=53500?1:0):marketLevel;
            const int storey=towerStair()?(std::floor(x*10000.+.5)>=9110000.?1:0):towerLevel;
            const bool rill=rillLevel||rillFrom||rillTo||escortStep98;
            const bool tower=rill||launchPhase||storey||towerFrom||towerTo;
            const bool works=tower||worksLevel||worksFrom[0]||worksTo[0]||worksFrom[1]||worksTo[1]||reedPhase;
            const bool market=deck||marketFrom||marketTo||ferryPhase||works;
            append(s,std::min(2179999,int(std::floor(elapsed*100000.+.5))),6);
            if(level||from89||to89||tramPhase||market){
                s+=char('0'+level);s+=char('0'+from89);s+=char('0'+to89);
                append(s,std::min(519999,int(std::floor(clock89*100000.+.5))),5);
            }
            if(tramPhase||market){
                s+=char('0'+tramPhase);s+=(tramRider?'1':'0');
                append(s,std::min(1579999,int(std::floor(tramClock*100000.+.5))),6);
            }
            if(market){
                s+=char('0'+deck);s+=char('0'+marketFrom);s+=char('0'+marketTo);
                append(s,std::min(519999,int(std::floor(marketClock*100000.+.5))),5);
            }
            if(ferryPhase||works){
                s+=char('0'+ferryPhase);s+=(ferryRider?'1':'0');
                append(s,std::min(1779999,int(std::floor(ferryClock*100000.+.5))),6);
            }
            if(works){
                s+=char('0'+worksLevel);
                for(int k=0;k<2;++k){
                    const int origin=worksFrom[k],dest=worksTo[k];
                    s+=char('0'+origin);s+=char('0'+dest);
                    append(s,std::min(519999,int(std::floor(worksClock[k]*100000.+.5))),5);
                }
            }
            if(reedPhase||tower){
                s+=char('0'+reedPhase);s+=(reedRider?'1':'0');
                append(s,std::min(2179999,int(std::floor(reedClock*100000.+.5))),6);
            }
            if(tower){
                s+=char('0'+storey);s+=char('0'+towerFrom);s+=char('0'+towerTo);
                append(s,std::min(towerDuration()>6.?869999:519999,int(std::floor(towerClock*100000.+.5))),5);
            }
            if(launchPhase||rill){
                s+=char('0'+launchPhase);s+=(launchRider?'1':'0');
                append(s,std::min(2179999,int(std::floor(launchClock*100000.+.5))),6);
            }
            if(rill){
                s+=char('0'+rillLevel);s+=char('0'+rillFrom);s+=char('0'+rillTo);
                append(s,std::min(519999,int(std::floor(rillClock*100000.+.5))),5);
            }
            if(escortStep98){
                if(escortStep98<15||escortStep98>17||!std::isfinite(escortDistance98)||escortDistance98<0.||escortDistance98>=escortArc98[10])return {};
                s+=char('0'+escortStep98-14);
                const int Units=int(std::round(escortDistance98*100000.));
                append(s,std::min(Units,int(std::round(escortArc98[10]*100000.))-1),7);
            }
            append(s,journalCheck(s),4);
            return s;
        }
        bool load(const std::string& s){
            if((s.size()!=25&&s.size()!=33&&s.size()!=41&&s.size()!=49&&s.size()!=57&&s.size()!=72&&s.size()!=80&&s.size()!=88&&s.size()!=96&&s.size()!=104&&s.size()!=112)||(s[0]!='r'&&s[0]!='p')||s[1]<'0'||s[1]>'3'||s[2]<'0'||s[2]>'1'||
               s[3]<'0'||s[3]>'1')return false;
            for(std::size_t i=4;i<s.size();++i){
                const char c=s[i];
                if((c<'0'||c>'9')&&(c<'a'||c>'f'))return false;
            }
            const int end=int(s.size())-4;
            if(journalCheck(s.substr(0,end))!=parse(s,end,4))return false;
            State r;
            r.wet=wet;
            r.phase=s[1]-'0';r.rider=s[2]=='1';r.exit=s[3]=='1';
            r.elapsed=parse(s,15,6)/100000.;
            r.pose();
            if(end>=37){
                if((end==37&&s[29]=='0')||s[29]>'3'||s[30]>'1')return false;
                r.tramPhase=s[29]-'0';
                r.tramRider=s[30]=='1';
                r.tramClock=parse(s,31,6)/100000.;
                r.tramPose();
            }
            if(end>=53){
                if((end==53&&s[45]=='0')||s[45]>'3'||s[46]>'1')return false;
                r.ferryPhase=s[45]-'0';
                r.ferryRider=s[46]=='1';
                r.ferryClock=parse(s,47,6)/100000.;
                r.ferryPose();
            }
            if(end>=76){
                if((end==76&&s[68]=='0')||s[68]>'3'||s[69]>'1')return false;
                r.reedPhase=s[68]-'0';
                r.reedRider=s[69]=='1';
                r.reedClock=parse(s,70,6)/100000.;
                r.reedPose();
            }
            if(end>=92){
                if((end==92&&s[84]=='0')||s[84]>'3'||s[85]>'1')return false;
                r.launchPhase=s[84]-'0';r.launchRider=s[85]=='1';
                r.launchClock=parse(s,86,6)/100000.;
                r.launchPose();
            }
            r.x=parse(s,4,6)/10000.+(r.launchRider?r.launch-7.:r.reedRider?r.reed-7.:r.ferryRider?r.ferry-7.:r.tramRider?r.rail-6.:r.rider?r.centre()-5.:0.);
            const bool post=s[0]=='p';
            if(post!=(r.x>=164.))return false;
            r.z=(parse(s,10,5)-(post?200000:100000))/10000.;
            if(end>=29){
                if(s[21]>'1'||s[22]>'1'||s[23]>'1')return false;
                r.level=s[21]-'0';r.from89=s[22]-'0';r.to89=s[23]-'0';
                r.clock89=parse(s,24,5)/100000.;
                if(end==29&&!r.level&&!r.from89&&!r.to89)return false;
                r.liftPose89();
            }
            if(end>=45){
                if(s[37]>'1'||s[38]>'1'||s[39]>'1')return false;
                r.marketLevel=s[37]-'0';r.marketFrom=s[38]-'0';r.marketTo=s[39]-'0';
                r.marketClock=parse(s,40,5)/100000.;
                if(end==45&&!r.marketLevel&&!r.marketFrom&&!r.marketTo)return false;
                r.marketPose();
            }
            if(end>=68){
                if(s[53]>'1')return false;
                r.worksLevel=s[53]-'0';
                for(int k=0;k<2;++k){
                    const int base=54+7*k;
                    if(s[base]>'1'||s[base+1]>'1')return false;
                    r.worksFrom[k]=s[base]-'0';r.worksTo[k]=s[base+1]-'0';
                    r.worksClock[k]=parse(s,base+2,5)/100000.;
                    r.worksPose(k);
                }
                if(end==68&&!r.worksLevel&&!r.worksFrom[0]&&!r.worksTo[0]&&!r.worksFrom[1]&&!r.worksTo[1])return false;
            }
            if(end>=84){
                if(s[76]>'2'||s[77]>'2'||s[78]>'2')return false;
                r.towerLevel=s[76]-'0';r.towerFrom=s[77]-'0';r.towerTo=s[78]-'0';
                if(end==84&&!r.towerLevel&&!r.towerFrom&&!r.towerTo)return false;
                r.towerClock=parse(s,79,5)/100000.;
                r.towerPose();
            }
            if(end>=100){
                if(s[92]>'1'||s[93]>'1'||s[94]>'1')return false;
                r.rillLevel=s[92]-'0';r.rillFrom=s[93]-'0';r.rillTo=s[94]-'0';
                if(end==100&&!r.rillLevel&&!r.rillFrom&&!r.rillTo)return false;
                r.rillClock=parse(s,95,5)/100000.;
                r.rillPose();
            }
            if(end==108&&(s[100]<'1'||s[100]>'3'||
                !r.startEscort98(14+s[100]-'0',parse(s,101,7)/100000.)))return false;
            if(!r.valid())return false;
            r.setWestShut(westShut);
            r.syncFeet();
            r.z=r.shelter(r.x,r.z);
            *this=r;
            return true;
        }

    private:
        int phase=0;
        double elapsed=0.;
        bool rider=false;
        int tramPhase=0;
        double tramClock=0.;
        bool tramRider=false;
        int marketFrom=0,marketTo=0;
        double marketClock=0.;
        int worksFrom[2]={0,0},worksTo[2]={0,0};
        double worksClock[2]={0.,0.};

        void worksPose(int k){
            if(!worksRising(k)){
                worksHeight[k]=4.4*worksFrom[k];
                worksGate[k]=1.;
                return;
            }
            const double t=worksClock[k],u=ease((t-.85)/3.5);
            worksHeight[k]=4.4*(worksFrom[k]+(worksTo[k]-worksFrom[k])*u);
            worksGate[k]=1.-ease(t/.85)+ease((t-4.35)/.85);
        }
        void worksTick(int k,double dt){
            worksClock[k]+=dt;
            if(worksClock[k]>=5.2-1.e-10){
                worksFrom[k]=worksTo[k];
                worksClock[k]=0.;
                if(worksInside()==k)worksLevel=worksFrom[k];
            }
            worksPose(k);
        }
        bool worksClear(double px,double pz)const{
            if(level||marketLevel)return false;
            if(pz>=-1.23)return !worksLevel;
            if(px<551.35||px>616.65)return false;
            const int k=px<584.?0:1;
            if(pz> -2.1)return !worksLevel&&std::abs(px-(k?610.:558.))<=.78+1.e-10;
            if(px>575.65&&px<592.35)return worksLevel&&pz>=-8.23&&pz<=-5.77;
            if(pz>=-13.12)return true;
            if(worksFrom[k]!=worksLevel)return false;
            const double across=std::abs(px-(568.+32.*k));
            if(pz> -14.64)return !worksRising(k)&&across<=.78+1.e-10;
            return pz>=-16.77&&across<=1.15+1.e-10&&(!worksRising(k)||worksInside()==k);
        }
        void worksStep(int i,double budget){
            const bool visit=i>=45&&i<=51;
            const int dest=i>=49&&i<=51?1:0;
            const int wing=i==47||i==48||i==50||i>=52?1:0;
            if(x>575.65&&x<592.35){
                if(i==49)walk(584.,-7.76,budget,true);
                else walk(wing?593.:575.,-7.,budget);
                return;
            }
            const int k=x<584.?0:1;
            const double liftX=568.+32.*k,entry=k?610.:558.;
            // First ride up locally, then cross. For a ground stop on
            // the far side, cross before taking its lift down.
            const bool cross=worksLevel&&visit&&(i==49||k!=wing);
            const bool ride=!cross&&worksLevel!=dest;
            if(worksInside()==k){
                if(worksRising(k))return;
                if(ride){worksTo[k]=dest;return;}
                if(std::abs(x-liftX)>.78)walk(liftX,z,budget);
                else walk(liftX,-12.67,budget);
                return;
            }
            if(z< -13.12){
                walk(liftX,ride?-15.7:-12.67,budget);
                return;
            }
            if(z> -2.1){
                walk(entry,visit&&(dest||wing==k)?-3.:0.,budget);
                return;
            }
            if(ride){
                if(worksRising(k)||worksFrom[k]!=worksLevel||std::abs(x-liftX)>.78){
                    if(walk(liftX,-12.67,budget)&&!worksRising(k))worksTo[k]=worksLevel;
                }else walk(liftX,-15.7,budget);
            }else if(cross){
                if(z< -8.23||z> -5.77)walk(x,-7.,budget);
                else walk(584.,-7.,budget);
            }else if(visit&&wing==k){
                const double counter=i==46?573.:i==48?595.:k?614.:554.;
                walk(counter,-12.65,budget,true);
            }else if(std::abs(x-entry)>.78)walk(entry,-2.5,budget);
            else walk(entry,0.,budget);
        }

        // Cars can travel empty at the same time. Only the lift carrying
        // the visitor changes their level. Elsewhere, use the walking surface.
        void syncFeet(){
            if(x>1148.78){
                y=rillInside()?rillHeight:4.4*rillLevel;
                return;
            }
            if(x>882.78){
                if(towerStair()){
                    towerLevel=x>=911.?1:0;
                    y=4.4*std::max(0.,std::min(1.,(x-904.)/14.));
                }else y=towerInside()?towerHeight:4.4*towerLevel;
                return;
            }
            if(x>544.78){
                const int k=worksInside();
                y=k<0?4.4*worksLevel:worksHeight[k];
                return;
            }
            if(marketRamp()){
                marketLevel=z<=-14.65?1:0;
                y=-4.4*std::max(0.,std::min(1.,(-z-1.45)/13.2));
            }else if(marketInside())y=marketHeight;
            else if(marketLevel)y=-4.4;
            else y=inside()?height:4.4*level;
        }
        void marketPose(){
            if(!marketRising()){
                marketHeight=-4.4*marketFrom;
                marketGate=1.;
                return;
            }
            const double u=ease((marketClock-.85)/3.5);
            marketHeight=-4.4*(marketFrom+(marketTo-marketFrom)*u);
            marketGate=1.-ease(marketClock/.85)+ease((marketClock-4.35)/.85);
        }
        void marketTick(double dt){
            marketClock+=dt;
            if(marketClock>=5.2-1.e-10){
                marketFrom=marketTo;
                marketClock=0.;
                if(marketInside())marketLevel=marketFrom;
            }
            marketPose();
        }
        bool marketClear(double px,double pz)const{
            if(level)return false;
            if(pz>=-1.23)return !marketLevel;
            if(px>=364.75&&px<=367.25)return pz>=-16.39;
            if(px>367.25&&px<=372.5&&marketLevel&&pz>=-16.39&&pz<=-14.71)return true;
            if(px<372.4||px>415.6)return false;
            if(pz> -2.1)return !marketLevel&&std::abs(px-380.)<=.78+1.e-10;
            if(pz>=-16.35)return true;
            if(marketFrom!=marketLevel)return false;
            if(pz> -17.87)return !marketRising()&&std::abs(px-394.)<=.78+1.e-10;
            return pz>=-20.&&std::abs(px-394.)<=1.15+1.e-10&&(!marketRising()||marketInside());
        }
        void marketStep(int i,double budget){
            const bool visit=i>=29&&i<=34;
            const int dest=i>=31&&i<=34?1:0;
            const bool ride=marketLevel!=dest;
            // A guide taking over on the ramp continues to the useful
            // end. The ordinary route from the quay uses the market lift.
            if(marketRamp()){
                if(!dest){
                    if(x>367.25)walk(366.,-15.55,budget);
                    else walk(366.,0.,budget);
                }else if(z> -14.71||z< -16.35)walk(x,-15.55,budget);
                else walk(374.,-15.55,budget);
                return;
            }
            if(x<=372.5&&z< -16.35){
                walk(x,-15.55,budget);
                return;
            }
            if(marketInside()){
                if(marketRising())return;
                if(ride){marketTo=dest;return;}
                if(std::abs(x-394.)>.78)walk(394.,z,budget);
                else walk(394.,-15.9,budget);
                return;
            }
            if(z< -16.35){
                walk(394.,ride?-19.:-15.9,budget);
                return;
            }
            if(z> -2.1){
                walk(380.,visit?-3.:0.,budget);
                return;
            }
            if(ride){
                if(marketRising()||marketFrom!=marketLevel||std::abs(x-394.)>.78){
                    if(walk(394.,-15.9,budget)&&!marketRising())marketTo=marketLevel;
                }else walk(394.,-19.,budget);
            }else if(visit){
                const double counter=i==30?407.:i==32?387.:i==33?402.:i==34?410.:380.;
                walk(counter,-15.95,budget,true);
            }else if(std::abs(x-380.)>.78)walk(380.,-2.5,budget);
            else walk(380.,0.,budget);
        }

        // Keep doors and corners inset by the visitor's 22 cm radius.
        double centre()const{return 9.+144.*progress;}
        bool closeTo(double px,double pz)const{
            const double dx=x-px,dz=z-pz;
            return dx*dx+dz*dz<=.72*.72;
        }
        double shelter(double px,double pz)const{
            return wet&&px>54.78&&px<100.22&&pz>=-1.23&&pz<.22?.22:pz;
        }
        double room(double px)const{return px<72.?9.:px<144.?135.:153.;}
        bool clear(double px,double pz)const{
            if(!std::isfinite(px)||!std::isfinite(pz)||px<0.||px>1236.78)return false;
            if(pz>1.23){
                if(px>960.78){
                    if(launchMoving()&&!launchRider)return false;
                    const double span=std::abs(px-launch);
                    if(pz<2.41)return !launchMoving()&&span<=.78+1.e-10;
                    return span<=6.28+1.e-10&&pz<=5.49;
                }
                if(px>622.78){
                    if(reedMoving()&&!reedRider)return false;
                    const double span=std::abs(px-reed);
                    if(pz<2.41)return !reedMoving()&&span<=.78+1.e-10;
                    return span<=6.28+1.e-10&&pz<=5.49;
                }
                if(px>421.78){
                    if(ferryMoving()&&!ferryRider)return false;
                    const double span=std::abs(px-ferry);
                    if(pz<2.41)return !ferryMoving()&&span<=.78+1.e-10;
                    return span<=6.28+1.e-10&&pz<=5.49;
                }
                if(px>250.){
                    if(tramMoving()&&!tramRider)return false;
                    const double side=std::abs(px-rail);
                    if(pz<2.41)return !tramMoving()&&side<=.78+1.e-10;
                    return side<=5.28+1.e-10&&pz<=3.49;
                }
                if(moving()&&!rider)return false;
                const double d=std::abs(px-centre());
                if(pz<2.41)return !moving()&&d<=.78+1.e-10;
                return d<=4.78+1.e-10&&pz<=3.49;
            }
            if(rider||tramRider||ferryRider||reedRider||launchRider)return false;
            if(px>622.78){
                if(level||marketLevel||worksLevel||(px>663.78&&px<746.22))return false;
                if(px>960.78){
                    if(towerLevel||(px>1009.78&&px<1092.22))return false;
                    if(px>1148.78)return rillClear(px,pz);
                    if(pz>=-1.23)return true;
                    if(px<1103.||px>1144.||pz< -12.5)return false;
                    const double left=std::abs(px-1106.),right=std::abs(px-1140.);
                    if(pz> -2.1)return std::min(left,right)<=.78+1.e-10;
                    // The three workstations occupy the rear recesses.
                    return pz>=-10.12||std::min({left,right,std::abs(px-1123.)})>=2.2-1.e-10;
                }
                if(px>882.78)return towerClear(px,pz);
                if(pz>=-1.23)return true;
                if(px>792.78){
                    if(pz<=-13.8)return pz>=-16.2&&px>=797.65&&px<=874.35;
                    const bool jamb=pz> -2.1||pz< -10.12;
                    return std::abs(px-laneDoor95(px))<=(jamb?.78:10.35)+1.e-10;
                }
                const bool tide=px>=746.22;
                if(pz> -2.1)return std::abs(px-(tide?774.:634.))<=.78+1.e-10;
                return pz>=-10.12&&(tide?(px>=761.35&&px<=786.65):(px>=628.35&&px<=653.65));
            }
            if(px>544.78)return worksClear(px,pz);
            if(px>421.78){
                if(level||marketLevel||(px>452.&&px<510.))return false;
                if(pz>=-1.23)return true;
                const bool island=px>=510.;
                if(pz> -2.1)return std::abs(px-(island?530.:434.))<=.78+1.e-10;
                return pz>=-10.12&&(island?(px>=520.35&&px<=540.65):(px>=425.35&&px<=442.65));
            }
            if(px>=358.)return marketClear(px,pz);
            if(px>=258.){
                if(level)return false;
                if(pz>=-1.23)return true;
                if(pz> -2.1)return std::abs(px-343.)<=.78+1.e-10;
                return px>=330.35&&px<=355.65&&pz>=-10.12;
            }
            if(px>=212)return clearBath89(px,pz);
            if(pz>=-1.23)return pz==shelter(px,pz);
            if(px>=164){
                if(pz<=-9.22)return pz>=-15.24&&px>=172.22&&px<=206.78;
                const bool west=std::abs(px-178)<=.78+1e-10;
                // No new entrants during a flood. Anyone already on the
                // low span may finish crossing, including on resumption.
                if(west&&wet&&(z>=-1.23||z<=-9.22))return false;
                return west||std::abs(px-201)<=.78+1e-10;
            }
            return pz>=-9.18&&std::abs(px-room(px))<=(pz>-1.67?.78:5.78)+1.e-10;
        }
        bool valid()const{
            if(rillLevel<0||rillLevel>1||rillFrom<0||rillFrom>1||rillTo<0||rillTo>1)return false;
            if(rillLevel&&(x<1156.||x>1222.||z> -2.1))return false;
            if(rillRising()?!(rillClock>=0.&&rillClock<5.2):rillClock!=0.)return false;
            if(towerLevel<0||towerLevel>2||towerFrom<0||towerFrom>2||towerTo<0||towerTo>2)return false;
            if(towerLevel&&(x<888.||z> -2.1))return false;
            if(towerStair()&&towerLevel!=(x>=911.?1:0))return false;
            if(towerRising()?!(towerClock>=0.&&towerClock<towerDuration()):towerClock!=0.)return false;
            if(worksLevel&&(x<=544.78||z> -2.1))return false;
            for(int k=0;k<2;++k){
                if(worksRising(k)?worksClock[k]<0.||worksClock[k]>=5.2:worksClock[k]!=0.)return false;
            }
            if(marketLevel&&(x<364.75||z>=-1.23))return false;
            if(marketRamp()&&marketLevel!=(z<=-14.65?1:0))return false;
            if(marketRising()?marketClock<0.||marketClock>=5.2:marketClock!=0.)return false;
            if(level&&(x<212||z> -2.1))return false;
            if(rising()?clock89<0||clock89>=5.2:clock89!=0)return false;
            if(phase<0||phase>3||exit!=(x==0.)||!clear(x,shelter(x,z)))return false;
            if(launchPhase<0||launchPhase>3)return false;
            if(launchMoving()){
                if(!(launchClock>=0.&&launchClock<21.8)||launchRider!=launchAboard())return false;
            }else if(launchRider||launchClock!=0.)return false;
            if(reedPhase<0||reedPhase>3)return false;
            if(reedMoving()){
                if(!(reedClock>=0.&&reedClock<21.8)||reedRider!=reedAboard())return false;
            }else if(reedRider||reedClock!=0.)return false;
            if(ferryPhase<0||ferryPhase>3)return false;
            if(ferryMoving()){
                if(!(ferryClock>=0.&&ferryClock<17.8)||ferryRider!=(z>=2.41&&x>421.78&&x<=622.78))return false;
            }else if(ferryRider||ferryClock!=0.)return false;
            if(tramPhase<0||tramPhase>3)return false;
            if(tramMoving()){
                if(!(tramClock>=0.&&tramClock<15.8)||tramRider!=(z>=2.41&&x>250.&&x<=421.78))return false;
            }else if(tramRider||tramClock!=0.)return false;
            if(!moving())return !rider&&elapsed==0.;
            return elapsed>=0.&&elapsed<21.8&&rider==(z>=2.41&&x<=250.);
        }
        static double ease(double v){
            if(v<=0.)return 0.;
            if(v>=1.)return 1.;
            return std::min(1.,v*v*v*(10.+v*(6.*v-15.)));
        }
        void pose(){
            if(!moving()){
                progress=phase==2?1.:0.;door=1.;speed=0.;return;
            }
            // 144 m in 20 s. Peak speed 13.5 m/s. Both ends have
            // zero velocity and acceleration when the doors move.
            const double u=std::min(1.,std::max(0.,(elapsed-.9)/20.));
            progress=phase==1?ease(u):1.-ease(u);
            speed=std::min(1.,16.*u*u*(1.-u)*(1.-u));
            door=1.-ease(elapsed/.9)+ease((elapsed-20.9)/.9);
        }
        void start(bool occupied){
            phase=phase==0?1:3;
            elapsed=0.;rider=occupied;
            pose();
        }
        // Independent of the viaduct bus and bath lift, including on
        // empty returns. Integrate foot motion before moving the deck.
        void tramPose(){
            if(!tramMoving()){
                rail=tramPhase==2?344.:264.;tramDoor=1.;tramSpeed=0.;return;
            }
            const double u=std::min(1.,std::max(0.,(tramClock-.9)/14.));
            rail=264.+80.*(tramPhase==1?ease(u):1.-ease(u));
            tramSpeed=std::min(1.,16.*u*u*(1.-u)*(1.-u));
            tramDoor=1.-ease(tramClock/.9)+ease((tramClock-14.9)/.9);
        }
        void tramStart(bool occupied){
            tramPhase=tramPhase==0?1:3;
            tramClock=0.;tramRider=occupied;
            tramPose();
        }
        void tramTick(double dt){
            const double across=x-rail;
            const bool riding=tramRider;
            tramClock+=dt;
            if(tramClock>=15.8-1.e-10){
                tramPhase=tramPhase==1?2:0;
                tramClock=0.;tramRider=false;
            }
            tramPose();
            if(riding)x=rail+across;
        }
        // Four ferry phases: west, outbound, east, inbound. There is
        // no path on foot across the water between x=452 and x=510.
        void ferryPose(){
            if(!ferryMoving()){
                ferry=ferryPhase==2?513.:449.;ferryDoor=1.;ferrySpeed=0.;return;
            }
            const double u=std::min(1.,std::max(0.,(ferryClock-.9)/16.));
            ferry=449.+64.*(ferryPhase==1?ease(u):1.-ease(u));
            ferrySpeed=std::min(1.,16.*u*u*(1.-u)*(1.-u));
            ferryDoor=1.-ease(ferryClock/.9)+ease((ferryClock-16.9)/.9);
        }
        void ferryStart(bool occupied){
            ferryPhase=ferryPhase==0?1:3;
            ferryClock=0.;ferryRider=occupied;
            ferryPose();
        }
        void ferryTick(double dt){
            const double across=x-ferry;
            const bool riding=ferryRider;
            ferryClock+=dt;
            if(ferryClock>=17.8-1.e-10){
                ferryPhase=ferryPhase==1?2:0;
                ferryClock=0.;ferryRider=false;
            }
            ferryPose();
            if(riding)x=ferry+across;
        }
        // Two dry landings and no pedestrian path over the flooded road.
        // Hold the doors for 0.9 s at each end of the 20 s crossing.
        void launchPose(){
            if(!launchMoving()){
                launch=launchPhase==2?1096.:1006.;launchDoor=1.;launchSpeed=0.;return;
            }
            const double u=std::min(1.,std::max(0.,(launchClock-.9)/20.));
            launch=1006.+90.*(launchPhase==1?ease(u):1.-ease(u));
            launchSpeed=std::min(1.,16.*u*u*(1.-u)*(1.-u));
            launchDoor=1.-ease(launchClock/.9)+ease((launchClock-20.9)/.9);
        }
        void launchStart(bool occupied){
            launchPhase=launchPhase==0?1:3;
            launchClock=0.;launchRider=occupied;
            launchPose();
        }
        void launchTick(double dt){
            const double across=x-launch;
            const bool riding=launchRider;
            launchClock+=dt;
            if(launchClock>=21.8-1.e-10){
                launchPhase=launchPhase==1?2:0;
                launchClock=0.;launchRider=false;
            }
            launchPose();
            if(riding)x=launch+across;
        }
        void reedPose(){
            if(!reedMoving()){
                reed=reedPhase==2?750.:660.;reedDoor=1.;reedSpeed=0.;return;
            }
            const double u=std::min(1.,std::max(0.,(reedClock-.9)/20.));
            reed=660.+90.*(reedPhase==1?ease(u):1.-ease(u));
            reedSpeed=std::min(1.,16.*u*u*(1.-u)*(1.-u));
            reedDoor=1.-ease(reedClock/.9)+ease((reedClock-20.9)/.9);
        }
        void reedStart(bool occupied){
            reedPhase=reedPhase==0?1:3;
            reedClock=0.;reedRider=occupied;
            reedPose();
        }
        void reedTick(double dt){
            const double across=x-reed;
            const bool riding=reedRider;
            reedClock+=dt;
            if(reedClock>=21.8-1.e-10){
                reedPhase=reedPhase==1?2:0;
                reedClock=0.;reedRider=false;
            }
            reedPose();
            if(riding)x=reed+across;
        }
        bool walk(double tx,double tz,double budget,bool finish=false){
            const double dx=tx-x,dz=tz-z,gap=std::hypot(dx,dz);
            if(gap<=budget){
                x=tx;z=tz;
                if(finish)cancel();
                return true;
            }
            x+=dx*(budget/gap);z+=dz*(budget/gap);
            return false;
        }
        // The covered lane links the three back doors. Derive the path from
        // the current position so a manual detour or reload needs no waypoint.
        void laneStep(bool shop,double tx,double budget){
            const double opening=laneDoor95(x),next=laneDoor95(tx);
            if(z<=-13.8){
                const double via=tx==822.&&x<822.?808.:next;
                if(std::abs(x-via)>.78)walk(via,-15.,budget);
                else walk(via,-9.65,budget);
            }else if(z< -10.12){
                walk(opening,shop&&next!=opening?-15.:-9.65,budget);
            }else if(z> -2.1){
                walk(opening,shop&&next==opening?-3.:0.,budget);
            }else if(shop&&next==opening){
                walk(tx,-9.65,budget,true);
            }else if(std::abs(x-opening)>.78){
                walk(opening,z,budget);
            }else walk(opening,shop?-15.:0.,budget);
        }
        void direct(double budget){
            const int i=target;
            const bool cab=i==1||i==2;
            const bool building=i==0||i==3||i==4;
            const bool tram=i==22||i==23;
            const bool cameo=i==25||i==26;
            const bool deck=i==39||i==40;
            const bool booth=i==37||i==38;
            const bool lodge=i==42||i==43;
            const bool passenger=i==55||i==56;
            const bool shed=i==53||i==54;
            const bool houses=i==58||i==59;
            const bool shop=i>=60&&i<66;
            const bool kite=i==79||i==80;
            const double tx=i>=84?rillStops98[i-84]:i==76?968.:i==77?984.:i==78?1000.:kite?1006.:i==81?1106.:i==82?1123.:i==83?1140.:
                i>=68&&i<=75?towerStops96[i-68]:i>=60&&i<=67?laneStops95[i-60]:i==52?625.:i==53?638.:i==54?650.:passenger?660.:i==57?755.:i==58?766.:i==59?782.:
                i==44?548.:i>=45?584.:
                i==36?424.:i==37?429.:i==38?439.:deck?449.:i==41?517.:i==42?524.:i==43?537.:
                i==28?361.:i==35?419.:i>=29?380.:
                i==21?261.:tram?264.:i==24?303.:i==25?336.:i==26?350.:i==27?356.:
                i==15?216:i>=16?225:i==9?170:i==10?178:i==11?201:i==12?185:i==13?196:i==14?208:i==0||i==7?9.:i==3?135.:i==4||i==8?153.:i==5?162.:0.;
            if(z>1.23&&x>960.78){
                if(kite){
                    if(z<2.41)walk(launch,2.95,budget);
                    else walk(launch+(i==79?-4.:4.),4.95,budget,true);
                    return;
                }
                if(launchMoving())return;
                if((i>=81)!=(launchPhase==2)){
                    if(walk(launch,2.95,budget))launchStart(true);
                    return;
                }
                if(std::abs(x-launch)>.78)walk(launch,z,budget);
                else walk(launch,.65,budget);
                return;
            }
            if(z>1.23&&x>622.78){
                if(passenger){
                    if(z<2.41)walk(reed,2.95,budget);
                    else walk(reed+(i==55?-4.:4.),4.95,budget,true);
                    return;
                }
                if(reedMoving())return;
                if((i>=57)!=(reedPhase==2)){
                    if(walk(reed,2.95,budget))reedStart(true);
                    return;
                }
                if(std::abs(x-reed)>.78)walk(reed,z,budget);
                else walk(reed,.65,budget);
                return;
            }
            if(z>1.23&&x>421.78){
                if(deck){
                    if(z<2.41)walk(ferry,2.95,budget);
                    else walk(ferry+(i==39?-4.:4.),4.95,budget,true);
                    return;
                }
                if(ferryMoving())return;
                if((i>=41)!=(ferryPhase==2)){
                    if(walk(ferry,2.95,budget))ferryStart(true);
                    return;
                }
                if(std::abs(x-ferry)>.78)walk(ferry,z,budget);
                else walk(ferry,.65,budget);
                return;
            }
            if(z>1.23&&x>250.){
                if(tram){
                    if(z<2.41)walk(rail,2.95,budget);
                    else walk(rail+(i==22?-3.:3.),2.95,budget,true);
                    return;
                }
                if(tramMoving())return;
                // The intermediate memorial has no station. Alight on
                // the current side and take the pedestrian path.
                if(i!=24&&((i>=25)!=(tramPhase==2))){
                    if(walk(rail,2.95,budget))tramStart(true);
                    return;
                }
                if(std::abs(x-rail)>.78)walk(rail,z,budget);
                else walk(rail,.65,budget);
                return;
            }
            if(z>1.23){
                const double dock=centre();
                if(cab){
                    if(z<2.41)walk(dock,2.95,budget);
                    else walk(dock+(i==1?-3.:3.),2.95,budget,true);
                    return;
                }
                if(moving())return;
                if((tx>81.)!=(phase==2)){
                    if(walk(dock,2.95,budget))start(true);
                    return;
                }
                if(std::abs(x-dock)>.78)walk(dock,z,budget);
                else walk(dock,.65,budget);
                return;
            }
            if(z< -1.23&&x>1148.78){rillStep(i,tx,budget);return;}
            if(z< -1.23&&x>960.78){
                const double entry=x<1123.?1106.:1140.;
                if(z> -2.1)walk(entry,i>=81&&i<=83?-3.:0.,budget);
                else if(z< -10.12)walk(x,-9.65,budget);
                else if(i>=81&&i<=83)walk(tx,-9.65,budget,true);
                else if(std::abs(x-entry)>.78)walk(entry,z,budget);
                else walk(entry,0.,budget);
                return;
            }
            if(z< -1.23&&x>882.78){towerStep(i,tx,budget);return;}
            if(z< -1.23&&x>792.78){laneStep(shop,tx,budget);return;}
            if(z< -1.23&&x>622.78){
                const bool tide=x>=746.22;
                const double entry=tide?774.:634.;
                if(tide?houses:shed){
                    if(z> -2.1)walk(entry,-3.,budget);
                    else walk(tx,-9.65,budget,true);
                }else if(std::abs(x-entry)>.78)walk(entry,z,budget);
                else walk(entry,0.,budget);
                return;
            }
            if(z< -1.23&&x>544.78){worksStep(i,budget);return;}
            if(z< -1.23&&x>421.78){
                const bool island=x>=510.;
                const double entrance=island?530.:434.;
                if(island?lodge:booth){
                    if(z> -2.1)walk(entrance,-3.,budget);
                    else walk(tx,-9.65,budget,true);
                }else if(std::abs(x-entrance)>.78)walk(entrance,z,budget);
                else walk(entrance,0.,budget);
                return;
            }
            if(z< -1.23&&x>=358.){marketStep(i,budget);return;}
            if(z< -1.23&&x>=258.){
                if(cameo){
                    if(z> -2.1)walk(343.,-3.,budget);
                    else walk(tx,-9.65,budget,true);
                }else if(std::abs(x-343.)>.78)walk(343.,z,budget);
                else walk(343.,0.,budget);
                return;
            }
            if(z< -1.23&&x>=212){bathStep89(i,budget);return;}
            if(z< -1.23&&x>=164){
                const bool postalRoom=i==12||i==13;
                if(z<=-9.22){
                    if(postalRoom){walk(tx,-14.65,budget,true);return;}
                    const bool eastGate=wet||tx>=190;
                    const double postalGate=eastGate?201:178;
                    if(std::abs(x-postalGate)>.78)walk(postalGate,-11,budget);
                    else walk(postalGate,0,budget);
                }else{
                    const double bay=x<190?178:201;
                    walk(bay,postalRoom?-11:0,budget);
                }
                return;
            }
            if(z< -1.23){
                const double mid=room(x);
                if(building&&tx==mid){walk(mid,-8.65,budget,true);return;}
                if(std::abs(x-mid)>.78)walk(mid,z,budget);
                else walk(mid,0.,budget);
                return;
            }

            // Cross the flooded section on the covered, northern half.
            if(wet&&x>=54.78&&x<=100.22){
                if(z!=.75)walk(x,.75,budget);
                else walk(x>81.?101.:54.,z,budget);
                return;
            }
            // Exit the island before choosing westward transport. From
            // the far west take the bus before approaching the ferry.
            const bool loftSide=x>=1092.22;
            if(x>=746.22&&(kite||loftSide!=(i>=81))){
                const double berth=loftSide?1096.:1006.;
                if(launchMoving()||(launchPhase==2)!=loftSide){
                    if(walk(berth,.65,budget)&&!launchMoving())launchStart(false);
                }else if(std::abs(x-berth)>.78)walk(berth,.65,budget);
                else walk(berth,2.95,budget);
                return;
            }
            const bool tideSide=x>=746.22;
            if(x>=510.&&(passenger||tideSide!=(i>=57))){
                const double berth=tideSide?750.:660.;
                if(reedMoving()||(reedPhase==2)!=tideSide){
                    if(walk(berth,.65,budget)&&!reedMoving())reedStart(false);
                }else if(std::abs(x-berth)>.78)walk(berth,.65,budget);
                else walk(berth,2.95,budget);
                return;
            }
            const bool islandSide=x>=510.;
            if(x>81.&&(deck||islandSide!=(i>=41))){
                const double pier=islandSide?513.:449.;
                if(ferryMoving()||(ferryPhase==2)!=islandSide){
                    if(walk(pier,.65,budget)&&!ferryMoving())ferryStart(false);
                }else if(std::abs(x-pier)>.78)walk(pier,.65,budget);
                else walk(pier,2.95,budget);
                return;
            }
            const bool east=x>81.;
            if(cab||(tx>81.)!=east){
                const double dock=east?153.:9.;
                if(moving()||(phase==2)!=east){
                    if(walk(dock,.65,budget)&&!moving())start(false);
                }else if(std::abs(x-dock)>.78)walk(dock,.65,budget);
                else walk(dock,2.95,budget);
                return;
            }
            if(tram){
                const bool farStop=x>304.;
                const double platform=farStop?344.:264.;
                if(tramMoving()||(tramPhase==2)!=farStop){
                    if(walk(platform,.65,budget)&&!tramMoving())tramStart(false);
                }else if(std::abs(x-platform)>.78)walk(platform,.65,budget);
                else walk(platform,2.95,budget);
            }else if(i==90){
                walk(tx,0.,budget,true);
            }else if(i>=84){
                const double entry=tx<1186.?1161.:1217.;
                if(std::abs(x-entry)>.78)walk(entry,0.,budget);
                else walk(entry,-3.,budget);
            }else if(i>=81){
                const double entry=i==83?1140.:1106.;
                if(std::abs(x-entry)>.78)walk(entry,0.,budget);
                else walk(entry,-3.,budget);
            }else if(i>=69&&i<=74){
                const double entry=westShut||!(i==69||i==71)?943.:895.;
                if(std::abs(x-entry)>.78)walk(entry,0.,budget);
                else walk(entry,-3.,budget);
            }else if(shop){
                const double entry=laneDoor95(tx);
                if(std::abs(x-entry)>.78)walk(entry,0.,budget);
                else walk(entry,-3.,budget);
            }else if(shed||houses){
                const double entry=houses?774.:634.;
                if(std::abs(x-entry)>.78)walk(entry,0.,budget);
                else walk(entry,-3.,budget);
            }else if(i>=45&&i<=51){
                const bool wash=i>=49?x>=584.:i==47||i==48;
                const double entry=wash?610.:558.;
                if(std::abs(x-entry)>.78)walk(entry,0.,budget);
                else walk(entry,-3.,budget);
            }else if(booth||lodge){
                const double entrance=lodge?530.:434.;
                if(std::abs(x-entrance)>.78)walk(entrance,0.,budget);
                else walk(entrance,-3.,budget);
            }else if(i>=29&&i<=34){
                if(std::abs(x-380.)>.78)walk(380.,0.,budget);
                else walk(380.,-3.,budget);
            }else if(cameo){
                if(std::abs(x-343.)>.78)walk(343.,0.,budget);
                else walk(343.,-3.,budget);
            }else if(i>=16&&i<=20){
                if(std::abs(x-225)>.78)walk(225,0,budget);
                else walk(225,-6.5,budget);
            }else if(i==12||i==13){
                const double postalGate=wet||i==13?201:178;
                if(std::abs(x-postalGate)>.78)walk(postalGate,0,budget);
                else walk(postalGate,-11,budget);
            }else if(building){
                if(std::abs(x-tx)>.78)walk(tx,0.,budget);
                else walk(tx,-8.65,budget);
            }else walk(tx,(i==7||i==8)?.65:0.,budget,true);
        }
        static int parse(const std::string& s,int at,int n){
            int v=0;
            for(int i=at;i<at+n;++i){
                const char c=s[i];
                v=v*16+(c<='9'?c-'0':10+c-'a');
            }
            return v;
        }
        static void append(std::string& s,int v,int n){
            for(int i=n-1;i>=0;--i)s+="0123456789abcdef"[(v>>(4*i))&15];
        }
        static int journalCheck(const std::string& s){
            int n=87;
            for(std::size_t i=0;i<s.size();++i)n=(n*31+int(s[i]))&65535;
            return n;
        }
    };
}
