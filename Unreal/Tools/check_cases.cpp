// Standalone data check. Does not use Unreal headers or the Editor.
// g++ -Wall -Wextra -std=c++17 Tools/check_cases.cpp -o check_cases
#include <cassert>
#include <cmath>
#include <cstdint>
#include <iostream>
#include <string>
using int32 = std::int32_t;
using TCHAR = wchar_t;
#define TEXT(x) L ## x
#include "../Source/Ebb/EbbCases.inl"
#include "../Source/Ebb/EbbApproach.inl"

int main()
{
    using namespace Crossing;
    static_assert(sizeof(Stops)/sizeof(FStop)==6);
    int lights=0,blocks=0,runs=0;
    for(const FStop& s:Stops)
    {
        assert(std::wstring(s.Name).size()>5);
        assert(std::wstring(s.Options[s.Answer]).size()>0);
        assert(std::wstring(s.Effects[0])!=std::wstring(s.Effects[1]));
        for(int i=0;i<s.LampCount;++i)
            assert(s.Lamps[i].Radius>0 && s.Lamps[i].Power>0);
        lights+=s.LampCount;
        blocks+=s.BlockCount;
        for(const FStop& t:Stops)
        {
            if(&s==&t) continue;
            const double distance=std::hypot(s.GX-t.GX,s.GY-t.GY)*Block;
            assert(distance>Block);
            for(double dt:{1./120,1./60,1./30,.055})
            {
                double z=Deck+680.0,velocity=-2400.0,remaining=distance;
                bool arrived=false;
                for(double time=0;time<160.0;time+=dt)
                {
                    auto g=Guide(z,remaining,time<2.0 ? 30.0 : 0.0,velocity,dt);
                    assert(g.Travel>=0.0 && g.Travel<=remaining);
                    if(g.Travel>0 && remaining>32) assert(g.Altitude==Cruise);
                    z=g.Altitude;
                    velocity=g.Speed;
                    remaining-=g.Travel;
                    if(g.Arrived){arrived=true;break;}
                }
                assert(arrived && remaining==0.0 && z==Deck+680.0 && velocity==0.0);
                ++runs;
            }
        }
    }
    assert(lights==57 && blocks==83);
    assert(runs==120);
    std::cout<<"120 guided flight simulations, 6 case records, 57 lights, 83 barriers. Standalone assertions passed.\n";
}
