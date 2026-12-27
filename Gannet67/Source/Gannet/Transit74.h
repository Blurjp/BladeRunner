#pragma once
#include "Drive69.h"
#include <cstdint>
#include <cstring>
#include <limits>
#include <string>

// Fixed-width, locale-free ASCII. Save each binary64 field explicitly to
// preserve the wheel, suspension and turn solver without saving struct padding.
// A checksum catches torn or edited records. Validate the geometry separately.
namespace Transit74
{
    namespace Detail
    {
        using Car=Drive69::State;
        inline constexpr double Car::* Fields[]={
            &Car::X,&Car::Y,&Car::Yaw,&Car::Speed,&Car::Steer,&Car::Wheel,
            &Car::Pitch,&Car::Roll,&Car::PitchRate,&Car::RollRate,
            &Car::Impact,&Car::Bend,&Car::Remaining
        };
        static_assert(sizeof(double)==8&&std::numeric_limits<double>::is_iec559,
                      "The driving checkpoint needs binary64");
        inline constexpr std::size_t Payload=6+16*(sizeof(Fields)/sizeof(Fields[0]));
        inline constexpr char Digits[]="0123456789abcdef";
        inline void Append(std::string& S,std::uint64_t V,int N)
        {
            for(int I=N-1;I>=0;--I)S+=Digits[(V>>(4*I))&15];
        }
        inline std::uint32_t Checksum(const std::string& S)
        {
            std::uint32_t C=0xffffffffu;
            for(std::size_t I=0;I<Payload;++I){
                C^=static_cast<unsigned char>(S[I]);
                for(int J=0;J<8;++J)C=(C>>1)^((C&1)?0xedb88320u:0u);
            }
            return ~C;
        }
        inline std::uint64_t Bits(double V)
        {
            std::uint64_t U;
            std::memcpy(&U,&V,sizeof U);
            return U;
        }
        inline bool Finite(std::uint64_t U){return ((U>>52)&2047)!=2047;}

        // Does this pose lead to the intended station when the current
        // bend finishes? The first turn starts in a slightly skewed bay.
        inline bool Arc(const Car& D)
        {
            using namespace Drive69;
            const bool Opening=D.Phase==1;
            if(!Opening&&!Drive69::Detail::FinalTurn(D))return false;
            if(D.Bend>-.00174||D.Bend<-.00188||D.Remaining>1800||
               D.Remaining*std::abs(D.Bend)>182*Rad+1e-6||D.Speed>504)return false;
            if(D.Speed>0&&std::abs(std::atan(2*Axle*D.Bend)/Rad-D.Steer)>.011)return false;
            Car Tip=D;
            Drive69::Detail::Advance(Tip,D.Remaining,D.Bend);
            const int To=Opening?D.Direction:-D.Direction;
            if(std::abs(Tip.Y-Stops[To<0?2:0].Y)>.03||
               std::abs(std::remainder(Tip.Yaw-(To<0?180.:0.),360.))>.001)return false;
            if(!Opening)return std::abs(Tip.X-Stops[D.Target].X)<.1&&
                std::abs(D.Bend+2./(Stops[0].Y-Stops[2].Y))<1e-7;
            // The rear axle turns by 180 degrees, shifting the centre by
            // one wheelbase. Allow for starting position and yaw tolerances.
            const double Origin=Tip.X-2*Axle*To;
            for(int I=0;I<3;++I)
                if(I!=D.Target&&To==(I==2?1:-1)&&
                   (Stops[D.Target].X-Stops[I].X)*To>0&&
                   std::abs(Origin-Stops[I].X)<62)return true;
            return false;
        }

        inline bool Valid(const Car& D,bool Driving)
        {
            using namespace Drive69;
            for(auto Field:Fields)if(!Finite(Bits(D.*Field)))return false;
            if(std::abs(D.X)>End||D.Y<Low||D.Y>High||std::abs(D.Yaw)>1e9||
               std::abs(D.Wheel)>1e12||D.Speed< -790||D.Speed>3630||std::abs(D.Steer)>35||
               std::abs(D.Pitch)>3||std::abs(D.Roll)>3||std::abs(D.PitchRate)>40||
               std::abs(D.RollRate)>40||D.Impact<0||D.Impact>1||
               Drive69::Detail::Gap(D)<.04999)return false;
            if(D.Target==-1){
                if(D.Phase||D.Direction||D.Remaining!=0||D.Bend!=0)return false;
                double X=0,Y=0;
                return Driving||(D.Speed==0&&Exit(D,X,Y));
            }
            if(!Driving||D.Target<0||D.Target>2||D.Phase<1||D.Phase>4||
               (D.Direction!=1&&D.Direction!=-1)||(D.Target==1&&D.Direction!=1)||
               (D.Target==2&&D.Direction!=-1)||D.Speed<0||D.Speed>1970||
               D.Remaining<0||D.Remaining>16000||
               (D.Bend!=0&&(D.Bend>-.00174||D.Bend<-.00188)))return false;
            // Only the Gannet to East Steps trip starts without a turn.
            if(D.Bend==0&&D.Target!=1)return false;
            // The dry stopping envelope is the widest possible one.
            // Each tick reserves enough distance to stop within this bound.
            if(D.Speed*D.Speed>2*414*D.Remaining+.01)return false;
            if(D.Phase==4){
                const Point P=Stops[D.Target];
                return D.Speed==0&&D.Remaining<.0001&&std::hypot(D.X-P.X,D.Y-P.Y)<.1&&
                    std::abs(std::remainder(D.Yaw-(D.Target==2?180.:0.),360.))<.01;
            }
            if(D.Phase==1||D.Phase==3)return Arc(D);
            // At the first lane tick the turn has just been cleared and
            // Pilot has yet to compute Remaining. Later it updates distance
            // before projecting each short steering step onto the road.
            const double Lane=Stops[D.Direction<0?2:0].Y;
            const double Ahead=Drive69::Detail::LaneDistance(D);
            if(std::abs(D.Y-Lane)>38||std::abs(std::remainder(D.Yaw-
               (D.Direction<0?180.:0.),360.))>6||Ahead<-.01||Ahead>16000)return false;
            const bool Initial=D.Speed==0&&D.Remaining<.0001;
            if(!Initial&&std::abs(Ahead-D.Remaining)>=.15)return false;
            if(D.Speed>0&&std::abs(D.Steer)>10)return false;
            for(int I=0;I<3;++I){
                const int Facing=I==2?-1:1;
                if((Stops[D.Target].X-Stops[I].X)*D.Direction<=0)continue;
                if((Facing==D.Direction)!=(D.Bend==0))continue;
                const double Start=Stops[I].X+(Facing==D.Direction?0:2*Axle*D.Direction);
                const double Progress=(D.X-Start)*D.Direction;
                if(Progress>=-62&&((!Initial&&D.Speed>0)||Progress<=62))return true;
            }
            return false;
        }
    }

    inline std::string Encode(const Drive69::State& D,bool Driving)
    {
        if(!Detail::Valid(D,Driving))return {};
        std::string S="T1";
        S.reserve(Detail::Payload+8);
        S+=Driving?'1':'0';
        S+=char('1'+D.Target);
        S+=char('0'+D.Phase);
        S+=char('1'+D.Direction);
        for(auto Field:Detail::Fields)Detail::Append(S,Detail::Bits(D.*Field),16);
        Detail::Append(S,Detail::Checksum(S),8);
        return S;
    }

    inline bool Decode(const std::string& Raw,Drive69::State& Out,bool& Driving)
    {
        if(Raw.size()!=Detail::Payload+8||Raw[0]!='T'||Raw[1]!='1'||
           (Raw[2]!='0'&&Raw[2]!='1'))return false;
        for(std::size_t I=3;I<=5;++I)if(Raw[I]<'0'||Raw[I]>'4')return false;
        Drive69::State D;
        D.Target=Raw[3]-'1';D.Phase=Raw[4]-'0';D.Direction=Raw[5]-'1';
        std::size_t Pos=6;
        for(auto Field:Detail::Fields){
            std::uint64_t U=0;
            for(int J=0;J<16;++J){
                const char C=Raw[Pos++];
                if(C>='0'&&C<='9')U=U*16+std::uint64_t(C-'0');
                else if(C>='a'&&C<='f')U=U*16+std::uint64_t(C-'a'+10);
                else return false;
            }
            if(!Detail::Finite(U))return false;
            std::memcpy(&(D.*Field),&U,sizeof U);
        }
        std::string Footer;
        Detail::Append(Footer,Detail::Checksum(Raw),8);
        if(Raw.compare(Pos,8,Footer)!=0||!Detail::Valid(D,Raw[2]=='1'))return false;
        Out=D;Driving=Raw[2]=='1';
        return true;
    }
}
