#pragma once
#include "Drive69.h"

// Pure data and navigation shared by the UE pawn and the standalone audit.
namespace GannetService
{
    struct FReply { const TCHAR* Label; int To; };
    struct FLine
    {
        int X,Y;
        const TCHAR* Mark;
        const TCHAR* Speaker;
        const TCHAR* Words;
        int Count;
        FReply Replies[5];
        bool bPearl;
        int Trip,Voice;
    };
    struct FWall { int L,R,A,B; };
    #ifdef EBB_ARCHIVE70
    #include "Menu70.inl"
    inline int Deck(int){return 0;}
    #else
    #include "Menu72.inl"
    inline int Deck(int Trip){return Trip>=30&&Trip<=38?Decks[Trip-30]:0;}
    #endif

    inline double Floor(double Y)
    {
        if(Y>=-368||Y<=-2083)return 0;
        if(Y>-412)return (Y+368)*(14./44);
        if(Y<-2039)return -(Y+2083)*(14./44);
        return -14;
    }
    // Centimetres from the West Pier threshold. Wall, shelving and bench
    // bounds include the visitor's 22 cm radius. Preserve the old pavement.
    inline bool LiftWorks(double X,double Y)
    {
        const double U=std::abs(X+8300);
        if(Y< -70||Y>652||U>651)return false;
        if(Y> -22&&Y<47&&U>113)return false;
        if(Y>348&&U>595)return false;
        if(Y>383&&Y<537&&(U<162||std::abs(U-400)<162))return false;
        if(std::abs(Y-575)<46&&U<46)return false;
        return true;
    }
    // A shallow mobile screening rig parked against the closed south bays.
    // Dimensions include 22 cm of visitor clearance. Leave both gaps open.
    inline bool ScreeningCase(double X,double Y)
    {
        return Y>=-2430&&Y<=-2373&&(std::abs(X+10100)<=117||
               std::abs(X+9700)<=120||std::abs(X+9300)<=135);
    }
    // Positive D points inwards from the south kerb. Plan in the same
    // 22 cm visitor envelope as the Lift Works. The last row has two
    // side aisles and space behind the counters, including Miles's mark.
    inline bool CinemaFloor(double X,double Y)
    {
        const double U=std::abs(X+9700.),D=-2500.-Y;
        if(D< -70||D>652||U>651)return false;
        if(D> -22&&D<47&&U>113)return false;
        if(D>348&&U>595)return false;
        if(D>383&&D<537&&(U<162||std::abs(U-400)<162))return false;
        if(std::abs(D-575)<46&&U<46)return false;
        return true;
    }
    // Salt Steps is on the south bank. Coordinates and thresholds include
    // 22 cm of visitor clearance, including the sides of both work units.
    inline bool SaltFloor(double X,double Y)
    {
        const double U=std::abs(X+6900.),D=-2500.-Y;
        if(D< -70.||D>653.||U>650.)return false;
        if(D> -22.&&D<47.&&U>128.)return false;
        return D<=518.||U<=208.||U>=592.;
    }
    // East Quay extends the north pavement only. All limits describe
    // foot centres, already inset from the rail and from the water.
    inline constexpr double EastKerb81=10380.,QuayTurn81=11900.,QuayLow81=-328.,QuaySeam81=-70.;
    inline constexpr double Bollards81[]={12100.,13070.};
    inline constexpr double BollardY81=1040.,BollardRadius81=55.;
    // East Quay apartment, centimetres from the centre of the front wall.
    // Open rectangles exclude the visitor's centre. Physical walls have
    // an 8 cm half thickness, then 22 cm for the same capsule as the street.
    // The first three exclusions close off water on either side and behind
    // the home. The old pavement and the listening platform remain clear.
    inline constexpr double HomeX83=11200.,HomeY83=-8.;
    struct HomeBox83 { double L,R,A,B; };
    inline constexpr HomeBox83 HomeBlocks83[]={
        {EastKerb81-HomeX83,-470.,QuaySeam81-HomeY83,1160.},
        {470.,QuayTurn81-HomeX83,QuaySeam81-HomeY83,1160.},
        {-471.,471.,970.,1160.},
        // Paved approach and sliding leaves. The 240 cm opening is
        // always available, with a 196 cm clear span for foot centres.
        {-471.,-130.,QuaySeam81-HomeY83,30.},{130.,471.,QuaySeam81-HomeY83,30.},
        {-471.,-98.,-30.,30.},{98.,471.,-30.,30.},
        {-165.,-105.,-22.,232.},{105.,165.,-22.,232.},
        {-165.,-105.,413.,622.},{105.,165.,413.,622.},
        // Daybed, kitchenette, clock, planter, rear chair and bell.
        {-505.,-360.,10.,272.},{360.,505.,10.,272.},
        {-448.,-188.,534.,659.},{188.,448.,534.,659.},
        {-137.,137.,854.,997.},{63.,150.,64.,182.}
    };
    inline bool HomeFloor83(double X,double Y)
    {
        if(!(X>=HomeX83-470.&&X<=HomeX83+470.&&Y>QuaySeam81&&Y<=HomeY83+970.))return false;
        const double U=X-HomeX83,D=Y-HomeY83;
        for(const auto& W:HomeBlocks83)
            if(U>W.L&&U<W.R&&D>W.A&&D<W.B)return false;
        return true;
    }
    // No. 14 occupies a new landing east of the listening platform. The
    // 200 cm doorway has 156 cm of clear walking width for the same 22 cm
    // visitor radius as No. 12. Roof and furniture never enter a car lane.
    inline constexpr double SpoolX84=13580.,SpoolY84=-8.;
    inline constexpr double PostEdge84=13200.,WharfEnd84=13830.;
    inline constexpr HomeBox83 SpoolBlocks84[]={
        // Open water beside and behind the apartment. Keep the old pier
        // edge legal and the approach on the continuous flat pavement.
        {PostEdge84-SpoolX84,-190.,QuaySeam81-SpoolY84,1160.},
        {190.,WharfEnd84-SpoolX84+1.,QuaySeam81-SpoolY84,1160.},
        {-191.,191.,870.,1160.},
        {-191.,-78.,QuaySeam81-SpoolY84,30.},{78.,191.,QuaySeam81-SpoolY84,30.},
        // Shelf, workbench, sewing table and lightbox, expanded once.
        {-232.,-110.,64.,184.},{104.,232.,246.,430.},
        {-232.,-70.,473.,657.},{-177.,177.,775.,911.}
    };
    inline bool SpoolFloor84(double X,double Y)
    {
        if(!(X>=SpoolX84-190.&&X<=SpoolX84+190.&&Y>QuaySeam81&&Y<=SpoolY84+870.))return false;
        for(const auto& W:SpoolBlocks84)
            if(X>SpoolX84+W.L&&X<SpoolX84+W.R&&Y>SpoolY84+W.A&&Y<SpoolY84+W.B)return false;
        return true;
    }
    inline bool QuayFloor81(double X,double Y)
    {
        if(!(X>=10360.&&X<=WharfEnd84&&Y>=QuayLow81&&Y<=1150.))return false;
        if(X>PostEdge84)return Y<=QuaySeam81||SpoolFloor84(X,Y);
        if(X<QuayTurn81&&Y>QuaySeam81)return HomeFloor83(X,Y);
        for(double B:Bollards81)
            if((X-B)*(X-B)+(Y-BollardY81)*(Y-BollardY81)<BollardRadius81*BollardRadius81)return false;
        return true;
    }
    inline bool Walkable(double X,double Y,const Drive69::State& Car=Drive69::State{},bool Cinema=false,bool Salt=false)
    {
        if(X>EastKerb81)return QuayFloor81(X,Y)&&!Drive69::Blocks(Car,X,Y,30);
        const bool Arcade=X>=-454 && X<=454 && Y>=-3055 && Y<=559;
        const bool Steps=X>6400&&X<7800&&Y>=-80&&Y<=700;
        const bool Lobby=X>=-3125&&X<=-2875&&std::abs(Y+1250.)>=1180&&std::abs(Y+1250.)<=1815;
        if(!Lobby&&!Steps&&!Arcade&&!LiftWorks(X,Y)&&!(Cinema&&CinemaFloor(X,Y))&&
           !(Salt&&SaltFloor(X,Y))&&!(X>=-10380&&X<=10380&&Y>=-2430&&Y<=-70))return false;
        if((!Cinema&&ScreeningCase(X,Y))||Drive69::Blocks(Car,X,Y,30))return false;
        if(X>6928&&X<7072&&Y>-200&&Y<-100)return false;
        if(X>-8079&&X<-7921&&Y>-2408&&Y<-2291)return false;
        if(!Steps&&(X<-510||X>510))return true;
        if(Steps&&((X-7120)*(X-7120)+(Y-513)*(Y-513)<46*46||
            (X-7315)*(X-7315)+(Y-502)*(Y-502)<46*46))return false;
        if((X-254)*(X-254)+(Y-430)*(Y-430)<48*48)return false;
        if((X-243)*(X-243)+(Y+2925)*(Y+2925)<46*46)return false;
        for(const auto& W:Walls)
            if(X>W.L-22 && X<W.R+22 && Y>W.A-22 && Y<W.B+22) return false;
        return true;
    }
    inline bool Close(int Index,double X,double Y)
    {
        const FLine& L=Lines[Index];
        const double U=X-L.X,V=Y-L.Y;
        return U*U+V*V<81.0*81.0;
    }
    inline int Pick(int Index,int Key)
    {
        const auto& L=Lines[Index];
        return Key>=1 && Key<=L.Count ? L.Replies[Key-1].To : Index;
    }
    template<class String>
    inline bool Restore(const String& Choices,int Count,int& Out)
    {
        int Id=Start;
        if(Count<0||Count>240) return false;
        for(int I=0;I<Count;I++){
            const int Key=int(Choices[I])-48;
            const int To=Pick(Id,Key);
            if(To==Id) return false;
            Id=To;
        }
        Out=Id;
        return true;
    }
}
