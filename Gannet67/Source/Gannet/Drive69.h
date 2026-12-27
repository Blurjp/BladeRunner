#pragma once
#include <cmath>

// UE coordinates in cm, elapsed seconds, signed cm/s, angles in degrees.
// X is forward and Y points right at yaw zero. Positive yaw turns right.
// The origin is the centre of the car, not an axle or a wheel contact.
namespace Drive69
{
    struct Point { double X,Y; };
    inline constexpr Point Stops[]={{130,-665},{7000,-665},{-8000,-1770}};
    inline constexpr double End=10400,Low=-2083,High=-368;
    inline constexpr double HalfLength=268.5,HalfWidth=105,Axle=166,Radius=40.3;
    inline constexpr double Rad=.01745329251994329577;

    struct State
    {
        double X=Stops[0].X,Y=Stops[0].Y,Yaw=0,Speed=0;
        double Steer=0,Wheel=0,Pitch=0,Roll=0;
        int Target=-1;
        double PitchRate=0,RollRate=0,Impact=0;
        // Phases 1 and 3 are station turns. Phase 2 is the lane.
        // Phase 4 eases the steering to centre before opening the doors.
        int Phase=0,Direction=0;
        double Bend=0,Remaining=0;
    };

    inline void Reset(State& D) { D=State{}; }
    inline double Clamp(double V,double A,double B) { return V<A?A:V>B?B:V; }
    inline double Approach(double A,double B,double Amount) { return A+Clamp(B-A,-Amount,Amount); }

    // Front wheel yaw relative to the body. Side +1 is the right tyre.
    inline double FrontSteer(const State& D,int Side)
    {
        const double T=std::tan(D.Steer*Rad);
        return std::atan2(T,1-(Side<0?-84.:84.)*T/(2*Axle))/Rad;
    }
    inline bool Blocks(const State& D,double X,double Y,double Margin=38)
    {
        const double C=std::cos(D.Yaw*Rad),S=std::sin(D.Yaw*Rad);
        const double U=X-D.X,V=Y-D.Y;
        return std::abs(C*U+S*V)<=HalfLength+Margin && std::abs(C*V-S*U)<=HalfWidth+Margin;
    }
    inline Point Door(const State& D,int Side=1)
    {
        const double C=std::cos(D.Yaw*Rad),S=std::sin(D.Yaw*Rad);
        const double Offset=Side<0?-201.:201.;
        return {D.X-2*C-Offset*S,D.Y-2*S+Offset*C};
    }
    inline bool SafeDoor(Point P)
    {
        return std::abs(P.X)<=End-38 && P.Y>=Low+38 && P.Y<=High-38;
    }
    inline Point NearestDoor(const State& D,double X,double Y)
    {
        const Point R=Door(D),L=Door(D,-1);
        const auto Sq=[X,Y](Point P){ return (P.X-X)*(P.X-X)+(P.Y-Y)*(P.Y-Y); };
        return SafeDoor(L)&&(!SafeDoor(R)||Sq(L)<Sq(R))?L:R;
    }
    inline bool CanBoard(const State& D,double X,double Y)
    {
        const Point P=NearestDoor(D,X,Y);
        return D.Target<0&&std::abs(D.Speed)<=20&&SafeDoor(P)&&!Blocks(D,X,Y)
            &&(P.X-X)*(P.X-X)+(P.Y-Y)*(P.Y-Y)<=120*120;
    }
    inline bool Exit(const State& D,double& X,double& Y,int Side=1)
    {
        if(D.Target>=0||std::abs(D.Speed)>20)return false;
        Point P=Door(D,Side);
        if(!SafeDoor(P))P=Door(D,Side<0?1:-1);
        if(!SafeDoor(P))return false;
        X=P.X;Y=P.Y;
        return true;
    }
    inline int Parked(const State& D)
    {
        if(D.Target>=0||std::abs(D.Speed)>20)return -1;
        for(int I=0;I<3;++I){
            if(std::abs(D.X-Stops[I].X)<=32&&std::abs(D.Y-Stops[I].Y)<=24&&
               std::abs(std::remainder(D.Yaw-(I==2?180.:0.),360.))<=2.)return I;
        }
        return -1;
    }

    namespace Detail
    {
        struct Profile { double Power,Stop,Limit,SteerRate,Grip; };
        // Cinder, Meridian, Patrol. Limits are in cm/s.
        inline constexpr Profile Profiles[]={
            {680,990,3630,112,1.04},{438,846,2880,86,.94},{562,960,3270,99,1.0}
        };
        inline double Gap(const State& D)
        {
            const double C=std::abs(std::cos(D.Yaw*Rad)),S=std::abs(std::sin(D.Yaw*Rad));
            const double Side=(High-Low)*.5-std::abs(D.Y-(High+Low)*.5)-HalfLength*S-HalfWidth*C;
            const double Nose=End-std::abs(D.X)-HalfLength*C-HalfWidth*S;
            return Side<Nose?Side:Nose;
        }
        // Constant-curvature bicycle integration about the rear axle.
        // Midpoint form is stable even as steering passes through zero.
        inline void Advance(State& D,double Distance,double K)
        {
            const double Half=.5*Distance*K,A=D.Yaw*Rad+Half;
            const double Along=std::abs(Half)<1e-8?Distance:Distance*std::sin(Half)/Half;
            const double Across=2*Axle*std::sin(Half);
            D.X+=Along*std::cos(A)-Across*std::sin(A);
            D.Y+=Along*std::sin(A)+Across*std::cos(A);
            D.Yaw+=2*Half/Rad;
            D.Wheel+=Distance/(Radius*Rad);
        }
        // The axis-aligned road is convex. At 120 Hz or faster the arc of
        // every corner lies within .03 cm of its chord: |k|*v² <= 1100 and
        // |k| <= tan(35°)/332. Keep .05 cm behind the wall and bisect
        // penetrating sweeps to the last safe position, including yaw.
        inline bool Sweep(State& D,double Distance,double K)
        {
            const State Start=D;
            Advance(D,Distance,K);
            if(Gap(D)>=.05)return true;
            double A=0,B=1;
            for(int I=0;I<20;++I){
                State Probe=Start;
                const double M=(A+B)*.5;
                Advance(Probe,M*Distance,K);
                if(Gap(Probe)>=.05)A=M;
                else B=M;
            }
            D=Start;
            Advance(D,A*Distance,K);
            return false;
        }
        inline void BeginTurn(State& D,int To,int Phase)
        {
            // One full low-speed U-turn fits between the kerbs. Calculate
            // the curvature from the actual rear axle so a slightly skewed
            // starting berth still ends tangent to the destination lane.
            const double C=std::cos(D.Yaw*Rad),S=std::sin(D.Yaw*Rad);
            const double Lane=Stops[To<0?2:0].Y;
            D.Bend=(C-To)/(Lane-D.Y+Axle*S);
            const double Error=std::atan2(-To*S,-To*C);
            D.Remaining=(-180*Rad-Error)/D.Bend;
            D.Phase=Phase;
        }
        inline bool FinalTurn(const State& D) { return D.Direction!=(D.Target==2?-1:1); }
        inline double LaneDistance(const State& D)
        {
            // A turn shifts the centre back one wheelbase along the lane.
            return D.Direction*(Stops[D.Target].X-D.X)+(FinalTurn(D)?2*Axle:0);
        }
        inline void Clear(State& D)
        {
            D.Target=-1;D.Phase=D.Direction=0;D.Remaining=D.Bend=0;
        }
        inline double Pilot(State& D,double H,const Profile& P,bool Rain)
        {
            const bool Lane=D.Phase==2;
            double K=D.Bend;
            if(Lane){
                D.Remaining=LaneDistance(D);
                const double S=std::sin(D.Yaw*Rad),C=std::cos(D.Yaw*Rad);
                const double Cross=D.Direction*(D.Y-Axle*S-Stops[D.Direction<0?2:0].Y);
                const double Error=std::atan2(D.Direction*S,D.Direction*C);
                constexpr double Look=380;
                K=-2*(Cross/Look+Error)/Look;
            }
            const double Aim=std::atan(2*Axle*K)/Rad;
            D.Steer=Approach(D.Steer,Aim,P.SteerRate*H);
            if(std::abs(Aim-D.Steer)>.01&&D.Speed==0)return 0;
            const double Decel=Rain?332.:414.;
            const double Limit=Lane?(Rain?1630.:1970.):(Rain?424.:504.);
            // Plan one integration step ahead so a stop does not need a
            // position jump or a large last-frame braking impulse.
            const double Room=Clamp(D.Remaining,0,25000);
            // vNext² / (2a) + (vNow + vNext) h / 2 <= Room.
            const double Half=.5*Decel*H;
            const double Radicand=Half*Half+2*Decel*Room-2*Half*D.Speed;
            const double Safe=std::sqrt(Radicand>0?Radicand:0)-Half;
            const double Goal=Clamp(Safe,0,Limit);
            // Keep some extra braking capacity if the weather changes
            // while already following the dry stopping envelope.
            D.Speed=Approach(D.Speed,Goal,H*(Goal>D.Speed?P.Power*.68:495.));
            return std::tan(D.Steer*Rad)/(2*Axle);
        }
        inline double Manual(State& D,double H,const Profile& P,double Gas,double Turn,bool Brake,bool Rain)
        {
            const double V=std::abs(D.Speed);
            const double Grip=P.Grip*(Rain?.675:1.);
            const double Power=P.Power*(Rain?.79:1.);
            const double Brakes=P.Stop*(Rain?.635:1.);
            const double Lock=35./(1.+.00000045*V*V);
            D.Steer=Approach(D.Steer,Turn*Lock,H*P.SteerRate*(Turn==0?1.42:1.));
            if(Brake||Gas*D.Speed<0){
                D.Speed=Approach(D.Speed,0,Brakes*H);
            }else if(Gas==0){
                D.Speed=Approach(D.Speed,0,(46.+.000012*V*V)*H);
            }else{
                const double Top=Gas<0?790.:P.Limit;
                const double Drive=Power*(Gas<0?.56:1.)*std::abs(Gas);
                const double Drag=Clamp(1.-.79*V*V/(Top*Top),.18,1.);
                D.Speed=Approach(D.Speed,Gas<0?-Top:Top,H*Drive*Drag);
            }
            // Tyre saturation gives speed-dependent understeer. Wet tyres
            // and concurrent longitudinal braking spend more of the grip.
            const double Demand=std::abs(std::abs(D.Speed)-V)/(H*1100.);
            const double Lateral=980*Grip*std::sqrt(1.-Clamp(Demand*Demand,0,.81));
            const double MaxV=V>std::abs(D.Speed)?V:std::abs(D.Speed);
            const double Limit=Lateral/(1.+MaxV*MaxV);
            return Clamp(std::tan(D.Steer*Rad)/(2*Axle),-Limit,Limit);
        }
        inline void Spring(double& Angle,double& Rate,double Goal,double H)
        {
            Rate+=(169*(Goal-Angle)-20*Rate)*H;
            Angle+=Rate*H;
        }
    }

    inline bool Go(State& D,int Target)
    {
        const int Source=Parked(D);
        if(Source<0||Target<0||Target>2||Target==Source)return false;
        D.Target=Target;D.Speed=0;
        D.Direction=Stops[Target].X>D.X?1:-1;
        D.Phase=2;
        if(D.Direction!=(Source==2?-1:1))Detail::BeginTurn(D,D.Direction,1);
        return true;
    }

    // Controls: throttle +1 forward / -1 reverse, turn +1 right / -1 left.
    // Events: 0 normal, 1 impact, 2 arrived, 3 player took over.
    inline int Step(State& D,double Dt,double Throttle,double Turn,bool Brake,bool Rain,int Variant)
    {
        if(!std::isfinite(Dt)||Dt<=0)return 0;
        Throttle=std::isfinite(Throttle)?Clamp(Throttle,-1,1):0;
        Turn=std::isfinite(Turn)?Clamp(Turn,-1,1):0;
        const auto& P=Detail::Profiles[Variant>=0&&Variant<3?Variant:0];
        int Event=0;
        if(D.Target>=0&&(Brake||Throttle!=0||Turn!=0)){
            Detail::Clear(D);Event=3;
        }
        Dt=Clamp(Dt,0,10);
        const int N=int(std::ceil(Dt*120));
        const double H=Dt/N;
        for(int I=0;I<N;++I){
            if(D.Target>=0&&D.Phase==4){
                D.Steer=Approach(D.Steer,0,H*P.SteerRate);
                if(D.Steer==0){ Detail::Clear(D);Event=2; }
                Detail::Spring(D.Pitch,D.PitchRate,0,H);
                Detail::Spring(D.Roll,D.RollRate,0,H);
                continue;
            }
            const double Before=D.Speed;
            const double K=D.Target>=0?Detail::Pilot(D,H,P,Rain):
                Detail::Manual(D,H,P,Throttle,Turn,Brake,Rain);
            double Travel=(Before+D.Speed)*.5*H;
            D.Impact=Approach(D.Impact,0.,H*2.4);
            if(D.Target>=0)Travel=Clamp(Travel,0,D.Remaining);
            if(Travel!=0&&!Detail::Sweep(D,Travel,K)){
                if(D.Impact==0)Event=1;
                D.Impact=1;
                D.Speed=std::abs(D.Speed)>60?Clamp(-D.Speed*.115,-150,150):0;
                Detail::Clear(D);
            }else if(D.Target>=0){
                D.Remaining-=Travel;
                if(D.Remaining<.0001){
                    D.Speed=0;
                    if(D.Phase==1)D.Phase=2;
                    else if(D.Phase==2&&Detail::FinalTurn(D))
                        Detail::BeginTurn(D,-D.Direction,3);
                    else D.Phase=4;
                }
            }
            const double Along=Clamp((D.Speed-Before)/H,-1150,1150);
            Detail::Spring(D.Pitch,D.PitchRate,Along*.00138,H);
            Detail::Spring(D.Roll,D.RollRate,-D.Speed*D.Speed*K*.00228,H);
        }
        return Event;
    }
}
