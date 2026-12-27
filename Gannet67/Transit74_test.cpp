#include "Source/Gannet/Transit74.h"
#include <cassert>
#include <iostream>
#include <random>

using Drive69::State;
using Transit74::Encode;
using Transit74::Decode;

static void Same(const State& A,const State& B)
{
    assert(A.Target==B.Target&&A.Phase==B.Phase&&A.Direction==B.Direction);
    for(auto Field:Transit74::Detail::Fields)
        assert(Transit74::Detail::Bits(A.*Field)==Transit74::Detail::Bits(B.*Field));
}

static void Restore(State& D,bool Driving)
{
    State Copy;
    bool Seat=!Driving;
    const auto S=Encode(D,Driving);
    if(S.empty()){
        std::cerr<<"Invalid snapshot at target "<<D.Target<<" phase "<<D.Phase
                 <<" bearing "<<D.Direction<<" pose "<<D.X<<' '<<D.Y<<' '<<D.Yaw
                 <<" speed "<<D.Speed<<" remaining "<<D.Remaining
                 <<" bend "<<D.Bend<<" steer "<<D.Steer<<'\n';
    }
    assert(!S.empty()&&Decode(S,Copy,Seat)&&Seat==Driving);
    Same(D,Copy);
    D=Copy;
}

static void Trips()
{
    int Count=0,Frames=0;
    int Seen[5]{};
    for(int From=0;From<3;++From)for(int To=0;To<3;++To)if(From!=To)
    for(double Hz:{24.,60.,144.})for(bool Wet:{false,true})
    for(int V=0;V<3;++V)for(int Skew:{-1,0,1}){
        State D;
        D.X=Drive69::Stops[From].X+32*Skew;
        D.Y=Drive69::Stops[From].Y+24*Skew;
        D.Yaw=(From==2?180:0)+2*Skew;
        D.Steer=35*Skew;
        Restore(D,false);
        assert(Drive69::Go(D,To));
        State Control=D;
        int Event=0;
        for(int I=0;!Event&&I<30*Hz;++I){
            ++Frames;
            ++Seen[D.Phase];
            Restore(D,true);
            Event=Drive69::Step(D,1./Hz,0,0,false,Wet,V);
            assert(Drive69::Step(Control,1./Hz,0,0,false,Wet,V)==Event);
            Same(D,Control);
        }
        assert(Event==2&&Drive69::Parked(D)==To);
        Restore(D,false);
        ++Count;
    }
    for(int I=1;I<=4;++I)assert(Seen[I]);
    std::cout<<Count<<" trips and "<<Frames<<" frame-exact assisted reloads passed.\n";
}

static void ChangingWeather()
{
    std::mt19937 Generator(74);
    std::uniform_real_distribution<double> Offset(-1,1);
    for(int I=0;I<180;++I){
        const int From=Generator()%3,To=(From+1+Generator()%2)%3;
        State D;
        D.X=Drive69::Stops[From].X+32*Offset(Generator);
        D.Y=Drive69::Stops[From].Y+24*Offset(Generator);
        D.Yaw=(From==2?180:0)+2*Offset(Generator)+360.*(int(Generator()%20)-10);
        D.Steer=35*Offset(Generator);
        assert(Drive69::Go(D,To));
        int Event=0;
        for(int J=0;!Event&&J<4000;++J){
            const double Dt=1./(20+Generator()%200);
            Event=Drive69::Step(D,Dt,0,0,false,Generator()%2,I%3);
            if(J%11==0)Restore(D,true);
        }
        assert(Event==2&&Drive69::Parked(D)==To);
        Restore(D,false);
    }
}
static void Manual()
{
    State D;
    assert(Drive69::Go(D,2));
    Drive69::Step(D,1.,0,0,false,true,1);
    assert(Drive69::Step(D,.01,0,0,true,true,1)==3);
    Restore(D,true);
    assert(Encode(D,false).empty());
    for(int I=0;I<6000;++I){
        Drive69::Step(D,.042,I%376<240?1:-1,I%112<47?-1:1,false,I%4==0,I%3);
        Restore(D,true);
    }
    Drive69::Step(D,6.,0,0,true,true,1);
    Restore(D,false);
}

static void Damage()
{
    State D;
    assert(Drive69::Go(D,2));
    Drive69::Step(D,1,0,0,false,true,0);
    const auto Original=Encode(D,true);
    assert(!Original.empty());
    auto Reject=[](const std::string& S){
        State Copy;
        Copy.X=9600;
        const auto Before=Copy;
        bool Seat=false;
        assert(!Decode(S,Copy,Seat)&&!Seat);
        Same(Copy,Before);
    };
    for(std::size_t I=0;I<Original.size();++I){
        auto S=Original;
        S[I]^=1;
        Reject(S);
        Reject(Original.substr(0,I));
    }
    Reject(Original+"0");
    Reject(std::string(30000,'f'));
    auto Tamper=[&](int At,const std::string& Value){
        auto S=Original.substr(0,Transit74::Detail::Payload);
        S.replace(At,Value.size(),Value);
        Transit74::Detail::Append(S,Transit74::Detail::Checksum(S),8);
        Reject(S);
    };
    Tamper(2,"0");Tamper(3,"4");Tamper(4,"0");Tamper(5,"2");
    Tamper(6,"7ff8000000000000");Tamper(6,"7ff0000000000000");
    Tamper(6,"0000000000000000");Tamper(6+12*16,"0000000000000000");
    for(auto Field:Transit74::Detail::Fields){
        State Temp=D;
        Temp.*Field=std::numeric_limits<double>::quiet_NaN();
        assert(Encode(Temp,true).empty());
    }
    D.Y=-2000;assert(Encode(D,true).empty());
    D={};D.Speed=4000;assert(Encode(D,true).empty());
    D={};D.Target=1;D.Phase=2;D.Direction=-1;assert(Encode(D,true).empty());
    D={};D.Phase=3;assert(Encode(D,true).empty());
}
int main()
{
    Damage();Manual();ChangingWeather();Trips();
    std::cout<<"Manual control, stopped exits and corrupt checkpoint rejection passed.\n";
}
