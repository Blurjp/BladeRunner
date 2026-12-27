#pragma once
#include <cmath>

// Logical tape time survives a monitor change. Voices 9,10,13 are the
// matched full mix, launch and hall stems in the native recording array.
namespace Recorder72
{
    enum class Bus { Mix,Hall,Launch };
    constexpr double Length=10.6,Second=5.6;
    struct Clock
    {
        Bus Channel=Bus::Mix;
        double Position=0;
        bool Playing=false;
        void Start(int Voice)
        {
            Channel=Voice==-2?Bus::Hall:Voice==-3?Bus::Launch:Bus::Mix;
            Position=0;
            Playing=true;
        }
        void Seek(double T)
        {
            if(!std::isfinite(T))return;
            Position=T<0?0:T>Length?Length:T;
            if(Position>=Length)Playing=false;
        }
        void Toggle()
        {
            if(Position>=Length)Position=0;
            Playing=!Playing;
        }
        void Next()
        {
            Channel=Channel==Bus::Mix?Bus::Hall:Channel==Bus::Hall?Bus::Launch:Bus::Mix;
        }
        int Clip() const {return Channel==Bus::Hall?13:Channel==Bus::Launch?10:9;}
        void Tick(double Dt){if(Playing&&Dt>0)Seek(Position+Dt);}
        bool Late() const {return Position>=Second;}
    };
}
