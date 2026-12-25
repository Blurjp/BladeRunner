// One guide step, shared by the UE pawn and the standalone route simulation.
namespace Crossing
{
    constexpr double Block = 42000.0;
    constexpr double Deck = 9600.0;
    constexpr double Cruise = 33600.0;

    struct FGuideStep
    {
        double Altitude;
        double Travel;
        double Speed;
        bool Arrived;
    };

    inline double Approach(double Value,double Goal,double Step)
    {
        if(Value<Goal-Step) return Value+Step;
        if(Value>Goal+Step) return Value-Step;
        return Goal;
    }

    inline FGuideStep Guide(double Altitude,double Distance,double Error,double Velocity,double Dt)
    {
        const bool OverPad=Distance<=32.0;
        const double Level=OverPad ? Deck+680.0 : Cruise;
        const double Z=Approach(Altitude,Level,4350.0*Dt);
        if(OverPad) return {Z,Distance,0.0,Z==Level};
        if(Z!=Cruise || Error>=2.5) return {Z,0.0,0.0,false};
        const double Desired=Distance*1.45<15700.0 ? Distance*1.45 : 15700.0;
        const double Next=Approach(Velocity>0.0 ? Velocity : 0.0,Desired,6600.0*Dt);
        const double Travel=Next*Dt;
        return {Z,Travel<Distance ? Travel : Distance,Next,false};
    }
}
