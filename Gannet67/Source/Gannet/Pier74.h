#pragma once
#include "Sunday73.h"

// The night hire has a berth requirement. The baths and the tower rooms
// do not. Even a walker who left the car in East Steps can hand back a key.
namespace Pier74
{
    enum class Site { Nell, Hatch, Pier, Phone };

    inline constexpr Sunday73::Place Stop(Site At)
    {
        switch(At){
        case Site::Nell:return {{-2665,327},2,TEXT("The Exchange   /   Nell Archer   /   N2")};
        case Site::Hatch:return Sunday73::Stops[0];
        case Site::Pier:return {{-8000,-2270},0,TEXT("West Pier   /   Baths collection   /   07")};
        case Site::Phone:return Sunday73::Stops[1];
        }
        return {{0,0},-1,TEXT("")};
    }

    inline bool Near(Site At,Sunday73::Point P,int Level,bool Riding,bool Driving)
    {
        const auto Goal=Stop(At);
        return !Riding&&!Driving&&Level>=0&&Level==Goal.Level&&
               std::hypot(P.X-Goal.Feet.X,P.Y-Goal.Feet.Y)<81;
    }

    // Guide preference only. After a manual takeover away from a bay the
    // car cannot start a new assisted run. Let the player brake and walk.
    inline int Destination(Site At,const Drive69::State& Car)
    {
        if(Car.Target>=0)return Car.Target;
        const int Bay=Drive69::Parked(Car);
        if(At==Site::Pier)return Bay==0||Bay==1?2:-1;
        return Bay==2?0:-1;
    }

    inline Sunday73::Point Waypoint(Site At,const Drive69::State& Car,bool Driving,Sunday73::Point P)
    {
        const int Goal=Destination(At,Car);
        if(Goal<0||Goal>=3)return Stop(At).Feet;
        const auto Q=Driving?Drive69::Stops[Goal]:Drive69::NearestDoor(Car,P.X,P.Y);
        return {Q.X,Q.Y};
    }
}
