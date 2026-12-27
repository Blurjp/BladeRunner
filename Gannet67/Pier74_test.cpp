// g++ -std=c++17 -O2 Pier74_test.cpp -o /tmp/pier74 && /tmp/pier74
#include <cassert>
#include <iostream>
#include <limits>
#define TEXT(x) x
using TCHAR=char;
#include "Source/Gannet/Pier74.h"
#include "Source/Gannet/Lift72.h"

namespace
{
    using Pier74::Site;
    using Point=Sunday73::Point;
    constexpr Site Stops[]={Site::Nell,Site::Hatch,Site::Pier,Site::Phone};
    constexpr Site Indoors[]={Site::Nell,Site::Hatch,Site::Phone};

    struct Play
    {
        Drive69::State Car;
        Lift72::State Lift;
        Point Feet;
        double Dt;
        int Rides=0,Walks=0;
        Play(Site At,int Bay,double Step,bool Cast=true):Feet(Pier74::Stop(At).Feet),Dt(Step)
        {
            GannetService::Berth(Car,Bay);
            Lift.NellPresent=Cast;
            assert(Lift72::Restore(Lift,Pier74::Stop(At).Level,Feet,Car));
            assert(Ready(At));
        }
        bool Ready(Site At) const
        {
            return Pier74::Near(At,Feet,Lift.Level,Lift.Riding!=0,false);
        }
        void Walk(Point To,int Level)
        {
            Lift72::Route R;
            assert(Lift72::Plan(R,Lift,Feet,To,Level,Car));
            for(int I=0;I<23000;++I){
                const auto From=Feet;
                const double Z=Lift72::Height(Lift);
                Lift72::Tick(Lift,Dt);
                const bool Passenger=Lift.Riding!=0;
                const int Event=Lift72::Follow(R,Lift,Feet,Dt,Car);
                if(Event<0)std::cerr<<"Blocked "<<Feet.X<<","<<Feet.Y<<" floor "<<Lift.Level
                                    <<" -> "<<To.X<<","<<To.Y<<" floor "<<Level<<"\n";
                assert(Event>=0&&Lift72::Valid(Lift,Feet,Car));
                assert(std::abs(Z-Lift72::Height(Lift))<=360*Dt+1e-6);
                const double Length=std::hypot(Feet.X-From.X,Feet.Y-From.Y);
                assert(Length<=Lift72::Speed*Dt+1e-6);
                if(Passenger)assert(Length==0);
                if(!Passenger&&Lift.Riding)++Rides;
                if(Event==1){
                    assert(!R.Active&&!Lift.Riding&&Lift.Level==Level);
                    assert(Feet.X==To.X&&Feet.Y==To.Y);
                    ++Walks;
                    return;
                }
            }
            assert(false&&"Walk timed out");
        }
        void WalkTo(Site At)
        {
            const auto To=Pier74::Stop(At);
            Walk(To.Feet,To.Level);
            assert(Ready(At));
            for(Site Other:Stops)assert((At==Other)==Ready(Other));
        }
        void Board(Site To)
        {
            const auto Door=Drive69::NearestDoor(Car,Feet.X,Feet.Y);
            const auto Way=Pier74::Waypoint(To,Car,false,Feet);
            assert(Way.X==Door.X&&Way.Y==Door.Y);
            Walk(Way,0);
            assert(Drive69::CanBoard(Car,Feet.X,Feet.Y));
            assert(!Lift.Level&&!Lift.Riding);
        }
        void Exit()
        {
            assert(Drive69::Exit(Car,Feet.X,Feet.Y));
            assert(Lift72::Valid(Lift,Feet,Car));
            assert(Drive69::CanBoard(Car,Feet.X,Feet.Y));
        }
        void Drive(Site To,int Bay,int Variant,bool Wet)
        {
            assert(Pier74::Destination(To,Car)==Bay);
            Board(To);
            const auto P=Pier74::Waypoint(To,Car,true,Feet);
            assert(P.X==Drive69::Stops[Bay].X&&P.Y==Drive69::Stops[Bay].Y);
            assert(Drive69::Go(Car,Bay));
            for(int I=0;I<8000;++I){
                const int Event=Drive69::Step(Car,Dt,0,0,false,Wet,Variant);
                assert(Event==0||Event==2);
                if(Event==2){
                    assert(Drive69::Parked(Car)==Bay&&Pier74::Destination(To,Car)==-1);
                    Exit();
                    WalkTo(To);
                    return;
                }
                double X=0,Y=0;
                assert(!Drive69::Exit(Car,X,Y)&&Pier74::Destination(To,Car)==Bay);
            }
            assert(false&&"Drive timed out");
        }
    };

    void Corners()
    {
        using GannetService::ClearsCar68;
        Drive69::State D;
        // The old shortcut to the south lift passed inside the padded car
        // for less than two centimetres, then stalled during a 60 Hz walk.
        const Point Exit{128,-464},Corner{-2980,-1160};
        assert(!GannetService::Segment68(Exit,Corner,D));
        assert(!Lift72::Segment({},Exit,Corner,D));
        assert(!ClearsCar68({-169,-530},{-168,-530},D));
        assert(ClearsCar68({-169,-529.99},{-168,-529.99},D));
        for(double Degrees:{0.,15.,90.,-111.,180.,-267.,360.}){
            D.Yaw=Degrees;
            const double C=std::cos(D.Yaw*Drive69::Rad),S=std::sin(D.Yaw*Drive69::Rad);
            const auto World=[&](double X,double Y)->Point{
                return {D.X+C*X-S*Y,D.Y+S*X+C*Y};
            };
            for(int I:{-1,1})for(int J:{-1,1}){
                const auto A=World(I*300.,J*134.);
                const auto B=World(I*297.,J*135.99);
                const auto Q=World(I*297.,J*136.01);
                assert(!ClearsCar68(A,B,D)&&!ClearsCar68(B,A,D));
                assert(ClearsCar68(A,Q,D)&&ClearsCar68(Q,A,D));
                assert(ClearsCar68(A,A,D)&&!ClearsCar68(A,World(0,0),D));
            }
        }
    }

    void Range()
    {
        for(Site At:Stops){
            const auto Stop=Pier74::Stop(At);
            const auto P=Stop.Feet;
            assert(Pier74::Near(At,P,Stop.Level,false,false));
            assert(!Pier74::Near(At,P,Stop.Level,true,false));
            assert(!Pier74::Near(At,P,Stop.Level,false,true));
            assert(!Pier74::Near(At,P,(Stop.Level+1)%4,false,false));
            assert(!Pier74::Near(At,{P.X+81,P.Y},Stop.Level,false,false));
            assert(!Pier74::Near(At,{P.X,std::numeric_limits<double>::quiet_NaN()},Stop.Level,false,false));
            assert(Pier74::Near(At,{P.X+80,P.Y},Stop.Level,false,false));
        }
        Play Scene(Site::Nell,1,.05);
        assert(Lift72::Free(Scene.Lift,Scene.Feet,Scene.Car));
        assert(!Lift72::Free(Scene.Lift,{-2665,513},Scene.Car));
    }

    void OnFoot()
    {
        int Pairs=0;
        for(int Bay:{0,1,2})for(Site A:Stops)for(Site B:Stops){
            Play Scene(A,Bay,.05);
            Scene.WalkTo(B);
            assert(Drive69::Parked(Scene.Car)==Bay);
            ++Pairs;
        }
        Play Intercom(Site::Hatch,1,.06,false);
        Intercom.WalkTo(Site::Nell);
        Intercom.WalkTo(Site::Phone);
        assert(Intercom.Rides==1);
        std::cout<<Pairs<<" walks with all three parking locations and the intercom fallback passed.\n";
    }

    void Shuttle()
    {
        int Trips=0;
        // On departure the last conversation may have been in the lunch
        // hall or at the extension. Either bank must connect to every car.
        for(int Bay:{0,1})for(int Variant:{0,1,2})for(bool Wet:{false,true}){
            const double Dt=1./(Variant==0?24:Variant==1?60:144);
            Play Scene(Indoors[Variant],Bay,Dt);
            Scene.Drive(Site::Pier,2,Variant,Wet);
            Scene.Drive(Indoors[(Variant+1)%3],0,Variant,Wet);
            assert(Scene.Walks==4&&Scene.Rides==2);
            Trips+=2;
        }
        std::cout<<Trips<<" guided car journeys with both lift banks, all trims and wet/dry roads passed.\n";
    }

    void TakeOver()
    {
        int Total=0;
        for(int Bay:{0,1,2})for(int Control:{0,1,2}){
            const auto A=Bay==2?Site::Pier:Site::Nell;
            const auto B=Bay==2?Site::Phone:Site::Pier;
            Play Scene(A,Bay,1./60);
            auto& D=Scene.Car;
            Scene.Board(B);
            const int Goal=Pier74::Destination(B,D);
            assert(Drive69::Go(D,Goal));
            for(int I=0;I<1500&&!(D.Phase==2&&D.Speed>600);++I)
                assert(Drive69::Step(D,Scene.Dt,0,0,false,true,0)==0);
            assert(D.Phase==2&&D.Speed>600);
            assert(Drive69::Step(D,Scene.Dt,Control==0,Control==1?.5:0,Control==2,true,0)==3);
            assert(D.Target<0&&Drive69::Parked(D)<0);
            assert(!Drive69::Exit(D,Scene.Feet.X,Scene.Feet.Y));
            for(int I=0;I<600&&D.Speed>0;++I)assert(Drive69::Step(D,Scene.Dt,0,0,true,true,0)==0);
            assert(!D.Speed&&Drive69::Parked(D)<0&&!Drive69::Go(D,Goal));
            Scene.Exit();
            assert(Pier74::Destination(B,D)<0);
            const auto Way=Pier74::Waypoint(B,D,false,Scene.Feet);
            const auto Stop=Pier74::Stop(B);
            assert(Way.X==Stop.Feet.X&&Way.Y==Stop.Feet.Y);
            Scene.WalkTo(B);
            ++Total;
        }
        std::cout<<Total<<" throttle, steer or brake takeovers followed by on-foot arrivals passed.\n";
    }
}
int main()
{
    Corners();
    Range();
    OnFoot();
    Shuttle();
    TakeOver();
}
