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
    inline bool Segment68(FStep68 P,FStep68 Q,const Drive69::State& D=Drive69::State{},bool Cinema=false)
    {
        if(!ClearsCar68(P,Q,D))return false;
        const double X=Q.X-P.X,Y=Q.Y-P.Y;
        const int Steps=1+int(std::sqrt(X*X+Y*Y)*.5);
        for(int I=1;I<=Steps;++I){
            const double K=double(I)/Steps;
            if(!Walkable(P.X+K*X,P.Y+K*Y,D,Cinema))return false;
        }
        return true;
    }

    // Requested only on G. The same padded shop, car, furniture and actor
    // bounds also constrain free walking. Both ends can be off the grid.
    inline std::vector<FStep68> Guide68(FStep68 P,FStep68 Goal,const Drive69::State& D=Drive69::State{},bool Cinema=false)
    {
        if(!Walkable(P.X,P.Y,D,Cinema)||!Walkable(Goal.X,Goal.Y,D,Cinema))return {};
        if(Segment68(P,Goal,D,Cinema))return {Goal};
        // 10 cm sample spacing near furniture, 40 cm along the open road.
        constexpr int Width=595,Height=391;
        auto Point=[](int Id)->FStep68{
            const int U=Id%Width-297;
            return {U<-50?-500.+40*(U+50):U>50?500.+40*(U-50):10.*U,10.*(Id/Width)-3200};
        };
        auto Sq=[](FStep68 A,FStep68 B){const double X=A.X-B.X,Y=A.Y-B.Y;return X*X+Y*Y;};
        std::vector<int> Prev(Width*Height,-1),Open;
        Open.reserve(Width*Height);
        for(int Id=0;Id<Width*Height;++Id){
            const auto C=Point(Id);
            if(Sq(C,P)>43*43||!Segment68(P,C,D,Cinema))continue;
            Prev[Id]=Id;Open.push_back(Id);
        }
        int Last=-1;
        for(int Head=0;Head<int(Open.size());Head++){
            const int Id=Open[Head];
            const FStep68 C=Point(Id);
            if(Sq(C,Goal)<43*43&&Segment68(C,Goal,D,Cinema)){Last=Id;break;}
            for(const int J:{Id-1,Id+1,Id-Width,Id+Width}){
                if(J<0||J>=Width*Height||Prev[J]>=0)continue;
                const auto Next=Point(J);
                if(Sq(C,Next)>1601||!Walkable(Next.X,Next.Y,D,Cinema)||!Segment68(C,Next,D,Cinema))continue;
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
                if(Segment68(P,Back[0],D,Cinema))To=0;
                else while(To>1&&Segment68(P,Back[To-1],D,Cinema))--To;
            }
            P=Back[To];Route.push_back(P);I=To-1;
        }
        return Route;
    }
}
