#pragma once
#include "Guide68.h"

// Native tower transit. Only elapsed time advances a cabin. Navigation
// may be cancelled at any point without stopping a passenger between floors.
namespace Lift72
{
    using Point=GannetService::FStep68;
    using Car=Drive69::State;
    inline constexpr double Floors[]={0,910,1365,1820};
    inline constexpr double Speed=310;
    // Keep capsule centres inside the inboard edges of the handrails.
    inline constexpr double CabWidthLimit=80,CabRearLimit=2080;
    enum class Phase { Open, Closing, Moving, Opening };
    struct Cabin
    {
        int Floor=0,Target=0;
        double Z=0,Door=1;
        Phase Mode=Phase::Open;
        double Clock=0;
    };
    struct State
    {
        int Level=0,Riding=0;
        Cabin Cabs[2];
        bool NellPresent=true;
        bool CinemaOpen=false;
        bool SaltOpen=false;
    };
    inline bool IsFloor(int F){return F>=0&&F<=3;}
    inline const Cabin& Cab(const State& S,int Side){return S.Cabs[Side>0];}
    inline bool Open(const State& S,int Side)
    {
        const Cabin& C=Cab(S,Side);
        return (Side==1||Side==-1)&&C.Mode==Phase::Open&&C.Floor==S.Level;
    }
    inline double Height(const State& S)
    {
        return S.Riding?Cab(S,S.Riding).Z:Floors[S.Level];
    }
    inline int Bank(Point P){return P.Y<-1250?-1:1;}
    inline Point Axis(int Side,double D){return {-3000,-1250+Side*D};}
    inline int Near(Point P)
    {
        const double D=std::abs(P.Y+1250);
        return D>=1630&&D<=CabRearLimit&&std::abs(P.X+3000)<=122?Bank(P):0;
    }
    inline bool Inside(Point P)
    {
        const double D=std::abs(P.Y+1250);
        return D>=1892&&D<=CabRearLimit&&std::abs(P.X+3000)<=CabWidthLimit;
    }

    namespace Detail
    {
        constexpr double Ramp=1.2,Cruise=360,Pi=3.14159265358979323846;
        inline double Duration(const Cabin& C)
        {
            return C.Mode==Phase::Closing?.96:C.Mode==Phase::Opening?.9:
                std::abs(Floors[C.Target]-Floors[C.Floor])/Cruise+Ramp;
        }
        inline double Smooth(double K){return K<=0?0:K>=1?1:K*K*(3-2*K);}
        inline double Rise(double T){return Cruise*.5*(T-Ramp/Pi*std::sin(Pi*T/Ramp));}
        inline void Pose(Cabin& C)
        {
            C.Door=C.Mode==Phase::Open?1:C.Mode==Phase::Closing?1-Smooth((C.Clock-.14)/.82):
                C.Mode==Phase::Opening?Smooth((C.Clock-.09)/.81):0;
            C.Z=Floors[C.Floor];
            if(C.Mode!=Phase::Moving)return;
            const double Left=Duration(C)-C.Clock,Delta=Floors[C.Target]-C.Z;
            const double Offset=C.Clock<Ramp?Rise(C.Clock):Left<Ramp?std::abs(Delta)-Rise(Left):
                Cruise*(C.Clock-Ramp*.5);
            C.Z+=(Delta<0?-Offset:Offset);
        }
        inline bool ValidCabin(Cabin C)
        {
            if(!IsFloor(C.Floor)||!IsFloor(C.Target)||!std::isfinite(C.Clock)||C.Clock<0||
               !std::isfinite(C.Door)||!std::isfinite(C.Z)||C.Door<0||C.Door>1||
               C.Mode<Phase::Open||C.Mode>Phase::Opening)return false;
            if((C.Mode==Phase::Open||C.Mode==Phase::Opening)!=(C.Target==C.Floor))return false;
            if(C.Mode==Phase::Open?C.Clock!=0:C.Clock>=Duration(C))return false;
            const double Z=C.Z,Door=C.Door;
            Pose(C);
            return std::abs(C.Z-Z)<1e-6&&std::abs(C.Door-Door)<1e-6;
        }
        inline void Advance(Cabin& C,double Dt)
        {
            while(C.Mode!=Phase::Open&&Dt>0){
                const double End=Duration(C);
                if(C.Clock+Dt<End){C.Clock+=Dt;break;}
                Dt-=End-C.Clock;
                C.Clock=0;
                if(C.Mode==Phase::Closing)C.Mode=Phase::Moving;
                else if(C.Mode==Phase::Moving){C.Mode=Phase::Opening;C.Floor=C.Target;}
                else C.Mode=Phase::Open;
            }
            Pose(C);
        }
    }

    inline void Tick(State& S,double Dt)
    {
        if(!std::isfinite(Dt)||Dt<=0)return;
        for(Cabin& C:S.Cabs)Detail::Advance(C,Dt);
        if(S.Riding&&Cab(S,S.Riding).Mode==Phase::Open){
            S.Level=Cab(S,S.Riding).Floor;
            S.Riding=0;
        }
    }

    // A hall button only recalls a remote cabin to the current floor.
    // Departure is allowed once the passenger has cleared the threshold.
    inline bool Request(State& S,Point P,int To)
    {
        const int Side=Near(P);
        if(!Side||S.Riding||!IsFloor(To))return false;
        Cabin& C=S.Cabs[Side>0];
        if(C.Mode!=Phase::Open||C.Floor==To)return false;
        if(Inside(P)){
            if(!Open(S,Side))return false;
            S.Riding=Side;
        }else if(To!=S.Level||std::abs(P.Y+1250)>1817)return false;
        C.Target=To;
        C.Mode=Phase::Closing;
        return true;
    }

    namespace Detail
    {
        struct Wall { double L,R,A,B; };
        #include "Lift72Walls.inl"
        // All rectangles in this function are in tower-local centimetres.
        // Operating on the padded solids also lets route corners follow the
        // exact same margins as manual movement.
        template<class Visitor>
        inline bool Obstacles(const State& S,Visitor Visit)
        {
            const auto Deck=[&](const auto& List){
                for(const Wall& W:List)
                    if(Visit(Wall{W.L-22,W.R+22,W.A-22,W.B+22}))return true;
                return false;
            };
            if(S.Level==1?Deck(Deck1):S.Level==2?Deck(Deck2):Deck(Deck3))return true;
            // Include the cook's standing pose only in projects with the
            // optional FBX. The V72 intercom fallback leaves this space free.
            if(S.Level==2&&S.NellPresent&&Visit(Wall{279,391,1716,1804}))return true;
            if(S.Level!=2){
                if(Visit(Wall{-700,700,-1251,1251}))return true;
            }else if(Visit(Wall{-700,-128,-1251,1251})||Visit(Wall{128,700,-1251,1251}))return true;
            for(int Side:{-1,1}){
                const auto Hit=[&](double L,double R,double A,double B){
                    return Visit(Wall{L,R,Side>0?A:-B,Side>0?B:-A});
                };
                if(Hit(-700,-98,1798,2200)||Hit(98,700,1798,2200)||
                   Hit(-120,-66,1809,1883)||Hit(66,120,1809,1883)||
                   Hit(-120,-CabWidthLimit,1835,2200)||Hit(CabWidthLimit,120,1835,2200)||
                   (!Open(S,Side)&&Hit(-160,160,1817,2200)))return true;
            }
            return false;
        }
        inline bool Terminal(Point P){return std::abs(P.X+3000)<=125&&std::abs(P.Y+1250)>1815;}
        inline bool Slice(double A,double Delta,double L,double R,double& Lo,double& Hi)
        {
            if(Delta==0)return A>L&&A<R;
            const double U=((Delta>0?L:R)-A)/Delta,V=((Delta>0?R:L)-A)/Delta;
            if(U>Lo)Lo=U;
            if(V<Hi)Hi=V;
            return Lo<Hi;
        }
        inline double Distance(Point P,Point Q){return std::hypot(Q.X-P.X,Q.Y-P.Y);}
    }

    inline bool Free(const State& S,Point P,const Car& D)
    {
        if(S.Riding||!IsFloor(S.Level)||!std::isfinite(P.X)||!std::isfinite(P.Y))return false;
        const double X=P.X+3000,Y=P.Y+1250;
        if(S.Level==0){
            if(!Detail::Terminal(P))return GannetService::Walkable(P.X,P.Y,D,S.CinemaOpen,S.SaltOpen);
            return Open(S,Bank(P))&&std::abs(Y)<=CabRearLimit&&std::abs(X)<=(std::abs(Y)<1883?66:CabWidthLimit);
        }
        return std::abs(X)<=616&&std::abs(Y)<=CabRearLimit&&!Detail::Obstacles(S,[&](Detail::Wall W){
            return X>W.L&&X<W.R&&Y>W.A&&Y<W.B;
        });
    }

    // Clip the entire elevated segment against furniture, shafts and rails.
    // On G, take the same <=2 cm samples as the street guide.
    inline bool Segment(const State& S,Point P,Point Q,const Car& D)
    {
        if(!Free(S,P,D)||!Free(S,Q,D))return false;
        if(!S.Level){
            if(!GannetService::ClearsQuay81(P,Q)||!GannetService::ClearsCar68(P,Q,D)||(S.SaltOpen&&!GannetService::ClearsSalt68(P,Q)))return false;
            const int Count=1+int(Detail::Distance(P,Q)*.5);
            for(int I=1;I<Count;++I){
                const double K=double(I)/Count;
                if(!Free(S,{P.X+K*(Q.X-P.X),P.Y+K*(Q.Y-P.Y)},D))return false;
            }
            return true;
        }
        return !Detail::Obstacles(S,[&](Detail::Wall W){
            double Lo=0,Hi=1;
            return Detail::Slice(P.X+3000,Q.X-P.X,W.L,W.R,Lo,Hi)&&
                   Detail::Slice(P.Y+1250,Q.Y-P.Y,W.A,W.B,Lo,Hi);
        });
    }

    inline bool Valid(const State& S,Point P,const Car& D)
    {
        if(!IsFloor(S.Level)||S.Riding<-1||S.Riding>1)return false;
        for(const Cabin& C:S.Cabs)if(!Detail::ValidCabin(C))return false;
        if(!S.Riding)return Free(S,P,D);
        const Cabin& C=Cab(S,S.Riding);
        return Inside(P)&&Bank(P)==S.Riding&&C.Mode!=Phase::Open&&C.Target!=S.Level&&
            (C.Floor==S.Level||C.Mode==Phase::Opening);
    }

    // For checkpoints that store only a safe stop, restore an open cabin
    // on that bank. Do not modify a running trip if validation fails.
    inline bool Restore(State& S,int Level,Point P,const Car& D)
    {
        if(!IsFloor(Level))return false;
        State Saved{};
        Saved.Level=Level;
        Saved.NellPresent=S.NellPresent;Saved.CinemaOpen=S.CinemaOpen;Saved.SaltOpen=S.SaltOpen;
        Cabin& C=Saved.Cabs[Bank(P)>0];
        C.Floor=C.Target=Level;
        C.Z=Floors[Level];
        if(!Valid(Saved,P,D))return false;
        S=Saved;
        return true;
    }

    namespace Detail
    {
        inline std::vector<Point> Street(const State& S,Point P,Point Q,const Car& D)
        {
            // Guide68 ends in the lobbies. Cross the threshold squarely
            // when leaving a corner of the cab or approaching one.
            std::vector<Point> Path;
            if(Terminal(P)){
                Path.push_back({-3000,P.Y});
                P=Axis(Bank(P),1704);
                Path.push_back(P);
            }
            const bool EndCab=Terminal(Q);
            const auto Main=GannetService::Guide68(P,EndCab?Axis(Bank(Q),1704):Q,D,S.CinemaOpen,S.SaltOpen);
            if(Main.empty())return {};
            Path.insert(Path.end(),Main.begin(),Main.end());
            if(EndCab){
                Path.push_back({-3000,Q.Y});
                Path.push_back(Q);
            }
            for(int I=1;I<int(Path.size());++I)if(!Segment(S,Path[I-1],Path[I],D))return {};
            return Path;
        }

        // Small visibility graph, built once per obstructed walking leg.
        // Dijkstra keeps the bridge continuous instead of forcing a walk
        // to a preset waypoint past a destination on the shared deck.
        inline std::vector<Point> Walk(const State& S,Point P,Point Q,const Car& D)
        {
            if(!Free(S,P,D)||!Free(S,Q,D))return {};
            if(!S.Level&&GannetService::QuayTrip81(P,Q))return Street(S,P,Q,D);
            if(Segment(S,P,Q,D))return {Q};
            if(!S.Level)return Street(S,P,Q,D);
            struct Node { Point At; double Cost=1e20; int Prev=-1; bool Done=false; };
            std::vector<Node> Nodes{{P,0},{Q}};
            Obstacles(S,[&](Wall W){
                for(double X:{W.L-.25,W.R+.25})for(double Y:{W.A-.25,W.B+.25}){
                    Point Corner{X-3000,Y-1250};
                    if(Free(S,Corner,D))Nodes.push_back({Corner});
                }
                return false;
            });
            for(;;){
                int Best=-1;
                double Value=1e20;
                for(int I=0;I<int(Nodes.size());++I){
                    const auto& N=Nodes[I];
                    if(!N.Done&&N.Cost<Value){Value=N.Cost;Best=I;}
                }
                if(Best<0)return {};
                if(Best==1)break;
                auto& A=Nodes[Best];
                A.Done=true;
                for(auto& B:Nodes){
                    if(B.Done)continue;
                    const double Cost=A.Cost+Distance(A.At,B.At);
                    if(Cost<B.Cost&&Segment(S,A.At,B.At,D)){B.Cost=Cost;B.Prev=Best;}
                }
            }
            std::vector<Point> Back;
            for(int I=1;I>0;I=Nodes[I].Prev)Back.push_back(Nodes[I].At);
            return {Back.rbegin(),Back.rend()};
        }
    }

    enum class Action { Walk, Call, Ride };
    struct Leg
    {
        Action Kind;
        Point At;
        int Side,Level;
    };
    struct Route
    {
        bool Active=false;
        std::vector<Leg> Steps;
        std::vector<Point> Path;
        int Index=0,Next=0;
    };

    inline bool Plan(Route& R,const State& S,Point Start,Point Goal,int Level,const Car& D)
    {
        R=Route{};
        State Arrival;
        Arrival.NellPresent=S.NellPresent;Arrival.CinemaOpen=S.CinemaOpen;Arrival.SaltOpen=S.SaltOpen;
        if(!Valid(S,Start,D)||!Restore(Arrival,Level,Goal,D))return false;
        int Floor=S.Riding?Cab(S,S.Riding).Target:S.Level;
        const int End=Bank(Goal);
        int Side=Bank(Start);
        const auto Walk=[&](Point P){R.Steps.push_back({Action::Walk,P,0,Floor});};
        const auto Call=[&](){
            Walk(Axis(Side,1704));
            R.Steps.push_back({Action::Call,{},Side,Floor});
        };
        const auto Ride=[&](int To){
            if(To==Floor)return;
            if(!(R.Steps.empty()&&Inside(Start)&&Bank(Start)==Side))Call();
            Walk(Axis(Side,2000));
            R.Steps.push_back({Action::Ride,{},Side,To});
            Floor=To;
        };
        if((!Floor&&Level!=2)||(Floor==2&&!Level))Side=End;
        if(Floor&&Level&&Side!=End){Ride(2);Side=End;}
        Ride(Level);
        // A destination inside an unattended cabin can require a call
        // even if the journey itself has no vertical leg.
        if(Detail::Terminal(Goal)&&!(Side==End&&!R.Steps.empty()&&R.Steps.back().Kind==Action::Ride)
            &&!(R.Steps.empty()&&(Open(S,End)||S.Riding==End))){
            Side=End;
            Call();
        }
        Walk(Goal);
        R.Active=true;
        return true;
    }

    // Caller advances Tick exactly once per frame, whether assisted or not.
    // 0 = in progress, 1 = arrived, -1 = blocked. Only Tick sets the level.
    inline int Follow(Route& R,State& S,Point& Feet,double Dt,const Car& D)
    {
        const auto Finish=[&](int Code){R.Active=false;return Code;};
        if(!R.Active)return -1;
        if(S.Riding||!std::isfinite(Dt)||Dt<=0)return 0;
        double Budget=Speed*Dt;
        while(R.Index<int(R.Steps.size())){
            const auto& Step=R.Steps[R.Index];
            if(Step.Kind==Action::Ride){
                if(Step.Side!=Near(Feet)||!Inside(Feet)||!Request(S,Feet,Step.Level))return Finish(-1);
                ++R.Index;
                return 0;
            }
            if(S.Level!=Step.Level)return Finish(-1);
            if(Step.Kind==Action::Call){
                if(!Open(S,Step.Side)){
                    if(Cab(S,Step.Side).Mode==Phase::Open&&
                       (Near(Feet)!=Step.Side||!Request(S,Feet,S.Level)))return Finish(-1);
                    return 0;
                }
            }else{
                if(R.Path.empty()){
                    R.Path=Detail::Walk(S,Feet,Step.At,D);
                    if(R.Path.empty())return Finish(-1);
                    R.Next=0;
                }
                while(R.Next<int(R.Path.size())){
                    const Point P=R.Path[R.Next];
                    const double Gap=Detail::Distance(Feet,P);
                    if(Gap>Budget){
                        const double T=Budget/Gap;
                        const Point Q{Feet.X+T*(P.X-Feet.X),Feet.Y+T*(P.Y-Feet.Y)};
                        if(!Segment(S,Feet,Q,D))return Finish(-1);
                        Feet=Q;
                        return 0;
                    }
                    if(!Segment(S,Feet,P,D))return Finish(-1);
                    Feet=P;
                    Budget-=Gap;
                    ++R.Next;
                }
                R.Path.clear();
            }
            ++R.Index;
        }
        return Finish(1);
    }
}
