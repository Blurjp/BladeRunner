#pragma once

namespace GannetTrack
{
    // Time in seconds, camera and focus positions in cm, horizontal field of view.
    struct FShot
    {
        double At,X,Y,Z,AimX,AimY,AimZ,Fov;
        const TCHAR* Station;
    };
    constexpr double Duration=30.;
    constexpr FShot Points[]={
        { 0,-355,-265,147,-181,  13,159,78,TEXT("Shopfront")},
        { 5,   0,-164,159,   0, 443,160,74,TEXT("Entrance")},
        {10,   0, 229,154,  62, 441,153,72,TEXT("Counter")},
        {15, 196, 263,153, 239, 431,152,57,TEXT("Inez")},
        {18, 258, 301,157, 254, 430,151,47,TEXT("Inez")},
        {23,  -8, 310,153, -31, 518,109,68,TEXT("BackTable")},
        {27,-233, 314,146,-302, 482,142,56,TEXT("Press")},
        {30,-293, 363,141,-302, 487,140,43,TEXT("Press")}
    };
    inline FShot At(double Sec)
    {
        if(Sec<=0)return Points[0];
        constexpr int Last=int(sizeof(Points)/sizeof(Points[0]))-1;
        if(Sec>=Duration)return Points[Last];
        int I=0;
        while(I<Last-1&&Sec>=Points[I+1].At)++I;
        const auto& L=Points[I];
        const auto& R=Points[I+1];
        const double T=(Sec-L.At)/(R.At-L.At);
        const double Ease=T*T*(3.-2.*T);
        auto Blend=[Ease](double A,double B){return A+Ease*(B-A);};
        return {Sec,Blend(L.X,R.X),Blend(L.Y,R.Y),Blend(L.Z,R.Z),
                Blend(L.AimX,R.AimX),Blend(L.AimY,R.AimY),Blend(L.AimZ,R.AimZ),
                Blend(L.Fov,R.Fov),L.Station};
    }
}
