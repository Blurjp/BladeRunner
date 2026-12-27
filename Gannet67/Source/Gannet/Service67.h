#pragma once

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
    };
    struct FWall { int L,R,A,B; };
    #include "Menu68.inl"

    inline double Floor(double Y)
    {
        if(Y>=-368||Y<=-2083)return 0;
        if(Y>-412)return (Y+368)*(14./44);
        if(Y<-2039)return -(Y+2083)*(14./44);
        return -14;
    }
    inline bool Walkable(double X,double Y)
    {
        if(!(X>=-454 && X<=454 && Y>=-3055 && Y<=559)) return false;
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
        if(Count<0||Count>100) return false;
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
