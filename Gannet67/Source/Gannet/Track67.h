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
        { 0, 168, 272,151, 254, 430,151,49,TEXT("Inez")},
        { 3,   0, 237,159,-264, 447,148,67,TEXT("Counter")},
        { 5,   0, 209,158, -66,-221,129,78,TEXT("Threshold")},
        { 8,   0,-199,135, 114,-681, 77,64,TEXT("Vale")},
        {11, 276,-371,103,  71,-641, 59,80,TEXT("Vale")},
        {14,-261,-451, 79,  98,-664, 71,77,TEXT("Rear")},
        {17,-249,-1012,121,120,-735, 62,78,TEXT("Crosswalk")},
        {19,-249,-1143,137, 38,-2318,164,69,TEXT("Crosswalk")},
        {22,  -8,-2030,149,   0,-2500,181,78,TEXT("Pearl")},
        {24,   0,-2481,153,  -5,-2933,171,83,TEXT("Aisle")},
        {26,   0,-2780,169,-246,-2987,182,76,TEXT("Rail47")},
        {28,-182,-2792,169,-238,-2987,182,60,TEXT("Ticket")},
        {30,-220,-2838,173,-236,-2987,183,52,TEXT("Ticket")}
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
