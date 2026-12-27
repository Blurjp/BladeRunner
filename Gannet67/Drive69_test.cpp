// g++ -std=c++17 -O2 Drive69_test.cpp -o /tmp/drive69 && /tmp/drive69
#include "Source/Gannet/Drive69.h"
#include <cassert>
#include <iostream>

using namespace Drive69;

static void Inside(const State& D,double Gap=0)
{
    const double C=std::cos(D.Yaw*Rad),S=std::sin(D.Yaw*Rad);
    for(double Along:{-268.5,268.5})for(double Across:{-105.,105.}){
        const double X=D.X+Along*C-Across*S,Y=D.Y+Along*S+Across*C;
        assert(std::abs(X)<=10400-Gap && Y>=-2083+Gap && Y<=-368-Gap);
    }
}

static void Doors()
{
    State D;
    const Point P=Door(D);
    assert(P.X==128&&P.Y==-464&&CanBoard(D,P.X,P.Y));
    assert(!CanBoard(D,D.X,D.Y)&&!CanBoard(D,P.X+150,P.Y));
    assert(Blocks(D,D.X,D.Y+136)&&!Blocks(D,D.X,D.Y+136,30));
    D.Yaw=90;
    assert(Blocks(D,D.X,D.Y+273)&&!Blocks(D,D.X+155,D.Y));
    D.Yaw=0;D.Y=-495; // no space on the right
    double X=0,Y=0;
    assert(Exit(D,X,Y)&&Y<D.Y&&CanBoard(D,X,Y));
    assert(NearestDoor(D,D.X,High).Y==Y);
    D.Speed=-21;
    assert(!Exit(D,X,Y)&&!CanBoard(D,X,Y));
    Reset(D);
    assert(Go(D,1)&&!Exit(D,X,Y)&&!CanBoard(D,P.X,P.Y));
}

static void Manual()
{
    State D;
    Step(D,1,1,0,false,false,0);
    assert(D.X>450&&D.Speed>600&&D.Pitch>.5);
    assert(std::abs(D.Wheel*Rad*Radius-(D.X-130))<1e-7);
    Step(D,.27,0,0,true,false,0);
    assert(D.Pitch<-.5&&D.Speed>0);
    Step(D,.8,0,0,true,false,0);
    assert(D.Speed==0);
    const double Before=D.Wheel;
    Step(D,1,-1,1,false,false,0);
    assert(D.Speed<0&&D.Yaw<0&&D.Wheel<Before&&D.Roll<0);
    assert(FrontSteer(D,1)>D.Steer&&D.Steer>FrontSteer(D,-1));
    Step(D,1,1,0,false,true,1);
    assert(D.Steer==0&&D.Speed>0);
    Reset(D);
    assert(Parked(D)==0&&D.Wheel==0&&D.Pitch==0&&D.Roll==0&&D.Speed==0);

    double Speed[3]{};
    for(int V=0;V<3;++V){
        State Dry,Wet;
        Step(Dry,1,1,0,false,false,V);Speed[V]=Dry.Speed;
        Wet=Dry;
        Step(Dry,2,0,0,true,false,V);
        Step(Wet,2,0,0,true,true,V);
        assert(Wet.X>Dry.X+48&&Wet.Speed==0&&Dry.Speed==0);
        Dry=Wet=State{};Dry.Speed=Wet.Speed=1630;
        Step(Dry,.34,0,-1,false,false,V);Step(Wet,.34,0,-1,false,true,V);
        assert(Dry.Yaw<Wet.Yaw&&Wet.Yaw<0);
    }
    assert(Speed[0]>Speed[2]&&Speed[2]>Speed[1]);
    // A driver can park at the east stop using throttle and brakes alone.
    for(int Tick=0;Tick<2000;++Tick){
        const bool Brake=Stops[1].X-D.X<=D.Speed*D.Speed/(2*990.);
        if(Brake&&D.Speed==0)break;
        assert(Step(D,1./120.,1,0,Brake,false,0)==0);
    }
    assert(D.Speed==0&&Parked(D)==1&&Go(D,2));
}

static void Barriers()
{
    for(double Yaw:{0.,90.,180.,-90.,43.,-131.})for(double Sign:{-1.,1.}){
        State D;D.X=0;D.Y=-1250;D.Yaw=Yaw;
        if(Yaw==0||Yaw==180)D.X=std::cos(Yaw*Rad)*Sign*9850;
        D.Speed=Sign*3200;
        assert(Step(D,.4,0,0,false,true,0)==1);
        Inside(D);
        assert(D.Speed*Sign<0&&std::abs(D.Speed)<=150);
    }
    State D;
    assert(Step(D,9,1,0,false,false,0)==1);
    Inside(D);
    assert(D.X>10120);
    Step(D,1,-1,0,false,true,0);
    assert(D.X<10030);
    for(int I=0;I<6000;++I){
        Step(D,.042,I%376<240?1:-1,I%112<47?-1:1,false,I%4==0,I%3);
        Inside(D);
        assert(std::abs(D.Pitch)<3&&std::abs(D.Roll)<3);
    }
}

static void Trips()
{
    State D;
    assert(!Go(D,3)&&!Go(D,-1)&&!Go(D,0));
    for(int Override=0;Override<3;++Override){
        Reset(D);
        assert(Go(D,2)&&!Go(D,1));
        Step(D,2.,0,0,false,true,0);
        assert(Step(D,.01,Override==0,Override==1,Override==2,true,0)==3);
        assert(D.Target==-1&&Parked(D)==-1&&!Go(D,1));
    }
    int TripsRun=0;
    for(int From=0;From<3;++From)for(int To=0;To<3;++To)if(From!=To)
    for(int V=0;V<3;++V)for(bool Rain:{false,true})
    for(double Fps:{24.,60.,144.})for(int Skew:{-1,0,1}){
        Reset(D);
        D.X=Stops[From].X+32*Skew;D.Y=Stops[From].Y+24*Skew;
        D.Yaw=(From==2?180.:0.)+2*Skew;D.Steer=35*Skew;
        assert(Parked(D)==From&&Go(D,To));
        int Event=0;
        for(int I=0;I<30*Fps&&!Event;++I){
            const State Before=D;
            Event=Step(D,1/Fps,0,0,false,Rain,V);
            Inside(D,55);
            assert(std::hypot(D.X-Before.X,D.Y-Before.Y)<2010/Fps);
            assert(std::abs(D.Steer-Before.Steer)<113/Fps);
            assert(std::abs(D.Speed-Before.Speed)<550/Fps);
        }
        assert(Event==2&&Parked(D)==To&&D.Speed==0&&D.Steer==0);
        assert(std::hypot(D.X-Stops[To].X,D.Y-Stops[To].Y)<.01);
        assert(std::abs(std::remainder(D.Yaw-(To==2?180.:0.),360.))<.01);
        double X=0,Y=0;
        assert(Exit(D,X,Y)&&CanBoard(D,X,Y));
        assert(Step(D,1.,0,0,false,Rain,V)==0&&Parked(D)==To);
        ++TripsRun;
    }
    std::cout<<TripsRun<<" assisted trips passed at 24, 60 and 144 Hz.\n";
}

int main()
{
    Doors();Manual();Barriers();Trips();
    std::cout<<"Boarding, driving, braking, suspension, parking and barrier checks passed.\n";
}
