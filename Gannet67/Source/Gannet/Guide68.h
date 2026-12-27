#pragma once
#include "Service67.h"
#include <cmath>
#include <vector>

namespace GannetService
{
    struct FStep68 { double X,Y; };
    // Clip the full line against the same padded, oriented rectangle that
    // Walkable uses for a parked car. Even a sub-centimetre corner crossing
    // can pass a long route's samples and fail at a different frame rate.
    inline bool ClearsCar68(FStep68 P,FStep68 Q,const Drive69::State& D)
    {
        const double C=std::cos(D.Yaw*Drive69::Rad),S=std::sin(D.Yaw*Drive69::Rad);
        const double X=P.X-D.X,Y=P.Y-D.Y,U=Q.X-D.X,V=Q.Y-D.Y;
        double First=0,Last=1;
        const auto Overlaps=[&](double A,double B,double Radius){
            if(A==B)return std::abs(A)<=Radius;
            const double Extent=A<B?Radius:-Radius;
            const double Enter=(-Extent-A)/(B-A),Leave=(Extent-A)/(B-A);
            if(Enter>First)First=Enter;
            if(Leave<Last)Last=Leave;
            return First<=Last;
        };
        return !Overlaps(C*X+S*Y,C*U+S*V,Drive69::HalfLength+30)||
               !Overlaps(-S*X+C*Y,-S*U+C*V,Drive69::HalfWidth+30);
    }
    // Clip diagonal shortcuts to the same open rectangles as SaltFloor.
    // A grazing corner can otherwise slip between 2 cm guide samples and
    // interrupt a saved walk when followed at a different frame rate.
    inline bool ClearsSalt68(FStep68 P,FStep68 Q)
    {
        if((P.Y>=-2430.&&Q.Y>=-2430.)||(P.X< -7600.&&Q.X< -7600.)||
           (P.X> -6200.&&Q.X> -6200.))return true;
        const auto Hit=[&](double Side,double L,double R,double A,double B){
            double Lo=0.,Hi=1.;
            const auto Slice=[&](double V,double Step,double Min,double Max){
                if(!Step)return V>Min&&V<Max;
                const double Enter=((Step>0?Min:Max)-V)/Step,Leave=((Step>0?Max:Min)-V)/Step;
                if(Enter>Lo)Lo=Enter;
                if(Leave<Hi)Hi=Leave;
                return Lo<Hi;
            };
            return Slice(Side*(P.X+6900.),Side*(Q.X-P.X),L,R)&&Slice(-2500.-P.Y,P.Y-Q.Y,A,B);
        };
        for(double Side:{-1.,1.}){
            if(Hit(Side,650,700,-70,700)||Hit(Side,128,700,-22,47)||Hit(Side,208,592,518,700))
                return false;
        }
        return true;
    }
    // Sweep a whole step against the same expanded furniture, walls and
    // water as the foot tests. Thin diagonal corner cuts can miss samples.
    template<class Boxes>
    inline bool ClearsRoom84(FStep68 P,FStep68 Q,const Boxes& Bounds,double X,double Y)
    {
        for(const auto& W:Bounds){
            double Lo=0.,Hi=1.;
            const auto Slice=[&](double V,double Step,double A,double B){
                if(Step==0.)return V>A&&V<B;
                const double Enter=((Step>0.?A:B)-V)/Step,Leave=((Step>0.?B:A)-V)/Step;
                if(Enter>Lo)Lo=Enter;
                if(Leave<Hi)Hi=Leave;
                return Lo<Hi;
            };
            // Translate each wall once per ray, not the endpoints. A step
            // ending exactly on a legal edge then has a clip ratio of one.
            if(Slice(P.X,Q.X-P.X,W.L+X,W.R+X)&&
               Slice(P.Y,Q.Y-P.Y,W.A+Y,W.B+Y))return false;
        }
        return true;
    }
    inline bool ClearsHome83(FStep68 P,FStep68 Q)
    {
        if((P.Y<=QuaySeam81&&Q.Y<=QuaySeam81)||(P.X>=QuayTurn81&&Q.X>=QuayTurn81)||
           (P.X<=EastKerb81&&Q.X<=EastKerb81))return true;
        return ClearsRoom84(P,Q,HomeBlocks83,HomeX83,HomeY83);
    }
    inline bool ClearsSpool84(FStep68 P,FStep68 Q)
    {
        if((P.Y<=QuaySeam81&&Q.Y<=QuaySeam81)||(P.X<=PostEdge84&&Q.X<=PostEdge84))return true;
        return ClearsRoom84(P,Q,SpoolBlocks84,SpoolX84,SpoolY84);
    }
    // Clip both re-entrant corners of the pier and sweep the complete
    // centre line against each mooring post. A tiny chord through a post
    // can otherwise lie between two samples at one frame rate but not another.
    inline bool ClearsQuay81(FStep68 P,FStep68 Q)
    {
        if(P.X<=EastKerb81&&Q.X<=EastKerb81)return true;
        if(P.X>Q.X){const auto A=P;P=Q;Q=A;}
        const double X=Q.X-P.X,Y=Q.Y-P.Y;
        const auto At=[&](double U){return P.Y+Y*((U-P.X)/X);};
        // At is evaluated only when the endpoints straddle a vertical cut.
        const double Entry=P.X<EastKerb81?At(EastKerb81):P.Y;
        if(Entry<QuayLow81||Q.Y<QuayLow81)return false;
        if(!ClearsHome83(P,Q)||!ClearsSpool84(P,Q))return false;
        if(Q.X<QuayTurn81)return true;
        const double Length2=X*X+Y*Y;
        for(double B:Bollards81){
            const double U=B-P.X,V=BollardY81-P.Y;
            const double T=Length2>0.?Drive69::Clamp((U*X+V*Y)/Length2,0.,1.):0.;
            const double A=U-X*T,C=V-Y*T;
            if(A*A+C*C<BollardRadius81*BollardRadius81)return false;
        }
        return true;
    }
    inline bool Segment68(FStep68 P,FStep68 Q,const Drive69::State& D=Drive69::State{},bool Cinema=false,bool Salt=false)
    {
        if(!ClearsQuay81(P,Q)||!ClearsCar68(P,Q,D)||(Salt&&!ClearsSalt68(P,Q)))return false;
        const double X=Q.X-P.X,Y=Q.Y-P.Y;
        const int Steps=1+int(std::sqrt(X*X+Y*Y)*.5);
        for(int I=1;I<Steps;++I){
            const double K=double(I)/Steps;
            if(!Walkable(P.X+K*X,P.Y+K*Y,D,Cinema,Salt))return false;
        }
        return Walkable(Q.X,Q.Y,D,Cinema,Salt);
    }

    // Requested only on G. The same padded shop, car, furniture and actor
    // bounds also constrain free walking. Both ends can be off the grid.
    inline std::vector<FStep68> Grid68(FStep68 P,FStep68 Goal,const Drive69::State& D=Drive69::State{},bool Cinema=false,bool Salt=false)
    {
        if(!Walkable(P.X,P.Y,D,Cinema,Salt)||!Walkable(Goal.X,Goal.Y,D,Cinema,Salt))return {};
        if(Segment68(P,Goal,D,Cinema,Salt))return {Goal};
        // 10 cm sample spacing near furniture, 40 cm along the open road.
        // Keep the previous grid size and indexing for every earlier destination.
        const bool East=P.X>EastKerb81||Goal.X>EastKerb81;
        const bool Spool=P.X>PostEdge84||Goal.X>PostEdge84;
        const bool Fine=Spool||HomeFloor83(P.X,P.Y)||HomeFloor83(Goal.X,Goal.Y);
        // Aisles beside both cabinets are narrower than a 40 cm street
        // cell. Add a 10 cm strip from X=13300 to the end of the landing.
        // Most apartment legs need only the small local slab grid.
        const bool Local=Fine&&P.X>=10370.&&Goal.X>=10370.&&P.Y>=QuayLow81&&Goal.Y>=QuayLow81;
        const int Width=Local?(Spool?347:284):Spool?796:Fine?740:East?665:595;
        const int Height=Local?148:East?436:391;
        auto Point=[Width,Local,Fine,Spool](int Id)->FStep68{
            if(Local)return {10370.+10.*(Id%Width),-320.+10.*(Id/Width)};
            const int U=Id%Width-297;
            const double Y=10.*(Id/Width)-3200.;
            if(Spool&&U>445)return {13300.+10.*(U-445),Y};
            if(Fine&&U>305)return {U<=405?10700.+10.*(U-305):11700.+40.*(U-405),Y};
            return {U<-50?-500.+40*(U+50):U>50?500.+40*(U-50):10.*U,Y};
        };
        auto Sq=[](FStep68 A,FStep68 B){const double X=A.X-B.X,Y=A.Y-B.Y;return X*X+Y*Y;};
        std::vector<int> Prev(Width*Height,-1),Open;
        Open.reserve(Width*Height);
        for(int Id=0;Id<Width*Height;++Id){
            const auto C=Point(Id);
            if(Sq(C,P)>43*43||!Segment68(P,C,D,Cinema,Salt))continue;
            Prev[Id]=Id;Open.push_back(Id);
        }
        int Last=-1;
        for(int Head=0;Head<int(Open.size());Head++){
            const int Id=Open[Head];
            const FStep68 C=Point(Id);
            if(Sq(C,Goal)<43*43&&Segment68(C,Goal,D,Cinema,Salt)){Last=Id;break;}
            for(const int J:{Id-1,Id+1,Id-Width,Id+Width}){
                if(J<0||J>=Width*Height||Prev[J]>=0)continue;
                const auto Next=Point(J);
                if(Sq(C,Next)>1601||!Walkable(Next.X,Next.Y,D,Cinema,Salt)||!Segment68(C,Next,D,Cinema,Salt))continue;
                Prev[J]=Id;Open.push_back(J);
            }
        }
        if(Last<0)return {};
        std::vector<FStep68> Back{Goal},Route;
        for(;;){
            Back.push_back(Point(Last));
            if(Prev[Last]==Last)break;
            Last=Prev[Last];
        }
        // Shorten straight stretches before testing diagonals so a long
        // pavement stays cheap even when its end is around a corner.
        for(int I=int(Back.size())-1;I>=0;){
            int To=I;
            // Check distant targets first, so a long straight takes one trace.
            if(To>0){
                if(Segment68(P,Back[0],D,Cinema,Salt))To=0;
                else while(To>1&&Segment68(P,Back[To-1],D,Cinema,Salt))--To;
            }
            P=Back[To];Route.push_back(P);I=To-1;
        }
        return Route;
    }

    inline bool QuayTrip81(FStep68 P,FStep68 Goal)
    {
        return (P.X>EastKerb81)!=(Goal.X>EastKerb81);
    }
    // For a cross-bank walk to the pier, cross at right angles near East
    // Steps. If a vehicle occupies that line, use the other side of the bay.
    // Keep the old grid search for entrances and destinations off the grid.
    inline std::vector<FStep68> Guide68(FStep68 P,FStep68 Goal,const Drive69::State& D=Drive69::State{},bool Cinema=false,bool Salt=false)
    {
        if(!QuayTrip81(P,Goal))return Grid68(P,Goal,D,Cinema,Salt);
        const bool Inbound=P.X>EastKerb81;
        const FStep68 Start=Inbound?Goal:P,End=Inbound?P:Goal;
        if(!Walkable(Start.X,Start.Y,D,Cinema,Salt)||!Walkable(End.X,End.Y,D,Cinema,Salt))return {};
        std::vector<FStep68> Stops{Start};
        if(Start.Y<=Drive69::Low){
            constexpr double South=-2355.,North=-255.;
            if(Start.Y< -2430.&&std::abs(Start.X+3000.)<=125.)Stops.push_back({-3000.,South});
            const double Crossing=Segment68({6620.,South},{6620.,North},D,Cinema,Salt)?6620.:7380.;
            Stops.push_back({Crossing,South});
            Stops.push_back({Crossing,North});
        }else if(Start.Y> -80.&&Start.X>6400.&&Start.X<7800.){
            if(Start.Y>97.)Stops.push_back({6740.,228.});
            Stops.push_back({6740.,-255.});
        }else if(Start.X<6400.||Start.Y<QuayLow81){
            const double X=std::abs(Start.X+3000.)<=125.?-3000.:Start.X;
            Stops.push_back({X,-255.});
        }
        const FStep68 Last=Stops.back();
        if(Last.X<7800.)Stops.push_back({10370.,-255.});
        if(HomeFloor83(End.X,End.Y))Stops.push_back({HomeX83,-185.});
        else if(SpoolFloor84(End.X,End.Y))Stops.push_back({SpoolX84,-185.});
        else if(End.Y>QuaySeam81)Stops.push_back({11970.,-255.});
        Stops.push_back(End);
        std::vector<FStep68> Route;
        FStep68 From=P;
        for(int I=1;I<int(Stops.size());++I){
            const auto To=Stops[Inbound?int(Stops.size())-1-I:I];
            if(To.X==From.X&&To.Y==From.Y)continue;
            const auto Leg=Grid68(From,To,D,Cinema,Salt);
            if(Leg.empty())return {};
            Route.insert(Route.end(),Leg.begin(),Leg.end());
            From=To;
        }
        return Route;
    }
}
