#pragma once
#include "Guide68.h"

namespace GannetService
{
    inline bool Aboard(int Trip) { return Trip==9||(Trip>=0&&Trip<=2); }

    // A guide leads to the car first when the prop belongs to a different berth.
    inline int Destination(const FLine& L,const Drive69::State& D)
    {
        if(L.Trip==11||L.Trip==12)return Drive69::Parked(D)==L.Trip-10?-1:L.Trip-10;
        return Aboard(L.Trip)?L.Trip:-1;
    }
    inline FStep68 Waypoint(int Id,const Drive69::State& D,bool Seated,FStep68 P)
    {
        const auto& L=Lines[Id];
        const int Goal=Destination(L,D);
        if(!Seated&&(Goal>=0||L.Trip==-2)){
            auto Q=Drive69::NearestDoor(D,P.X,P.Y);
            return {Q.X,Q.Y};
        }
        if(Seated&&Goal>=0&&Goal<3){
            const auto Q=Drive69::Stops[Goal];
            return {Q.X,Q.Y};
        }
        if(Seated&&Goal==9)return {D.X,D.Y};
        return {double(L.X),double(L.Y)};
    }
    inline bool CanSpeak(int Id,const Drive69::State& D,bool Seated,FStep68 P,int Level=0)
    {
        const auto& L=Lines[Id];
        if(!L.Count)return true;
        if(Level!=Deck(L.Trip))return false;
        if(Seated)
            return L.Trip==9?(D.Target<0&&std::abs(D.Speed)<=20):
                Aboard(L.Trip)&&Drive69::Parked(D)==L.Trip;
        if(L.Trip==-2)return Drive69::CanBoard(D,P.X,P.Y);
        return Destination(L,D)<0&&Close(Id,P.X,P.Y);
    }
    // Recover the last berth at which a choice was made, even if that choice
    // has just changed the destination. Recoveries always start on foot.
    template<class String>
    inline int LastBay(const String& Choices,int Count)
    {
        int Id=Start,Bay=0;
        for(int I=0;I<Count;++I){
            const int Trip=Lines[Id].Trip;
            if(Trip>=0&&Trip<=2)Bay=Trip;
            if(Trip==11||Trip==12)Bay=Trip-10;
            if(Trip>=20)Bay=1;
            Id=Pick(Id,int(Choices[I])-48);
        }
        return Bay;
    }
    inline void Berth(Drive69::State& D,int Stop)
    {
        Drive69::Reset(D);
        D.X=Drive69::Stops[Stop].X;D.Y=Drive69::Stops[Stop].Y;
        D.Yaw=Stop==2?180:0;
    }
}
