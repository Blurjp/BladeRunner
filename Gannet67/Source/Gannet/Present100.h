#pragma once
#include "Name99.h"

// Present. The last chapter, after A Name Aboard is filed. Lead, Find and
// Choose cover both chapters, so the game asks one set of questions.
namespace Present100
{
    inline constexpr std::size_t Length=10;
    using Name99::Entry;
    inline constexpr Entry Entries[]={
#include "Present100.inl"
    };
    inline bool Filed(const Blue98::Run& Run){return Run.Last.size()==Length;}
    inline const Entry* Row(const Blue98::Run& Run,int Site=0){
        if(!Name99::Filed(Run)||Run.Last.size()>Length)return nullptr;
        std::string K(1,Run.Name[8]);
        for(const int I:{0,1,2,3,5,7,8})K+=std::size_t(I)<Run.Last.size()?Run.Last[I]:'-';
        for(const auto& Line:Entries){
            if(Line.Step!=int(Run.Last.size())||(Site?Line.Site!=Site:!Line.Target))continue;
            bool Match=true;
            for(std::size_t I=0;I<K.size();++I)if(Line.Mask[I]!='*'&&Line.Mask[I]!=K[I])Match=false;
            if(Match)return &Line;
        }
        return nullptr;
    }
    inline const Entry* Lead(const Blue98::Run& Run){
        return Name99::Filed(Run)?Row(Run):Name99::Lead(Run);
    }
    // Rooms the last chapter hasn't reached keep their earlier notes.
    inline const Entry* Find(const Blue98::Run& Run,int Site){
        const auto* Line=Row(Run,Site);
        return Line?Line:Name99::Find(Run,Site);
    }
    inline bool Choose(Blue98::Run& Run,int Site,int Pick){
        if(!Name99::Filed(Run))return Name99::Choose(Run,Site,Pick);
        if(Pick<1||Pick>4||Run.Last.size()>=Length)return false;
        const auto* Line=Row(Run,Site);
        if(!Line||!Line->Target||!Line->Options[Pick-1].Code)return false;
        Run.Last+=Line->Options[Pick-1].Code;
        return true;
    }
    inline bool Restore(Blue98::Run& Run,const std::string& Log){
        if(!Name99::Filed(Run)||Log.size()>Length)return false;
        auto Next=Run;
        Next.Last.clear();
        for(const char Code:Log){
            const auto* Line=Row(Next);
            int Pick=0;
            for(int I=0;Line&&I<4;++I)if(Line->Options[I].Code&&Line->Options[I].Code==Code)Pick=I+1;
            if(!Pick||!Choose(Next,Line->Site,Pick))return false;
        }
        Run=Next;
        return true;
    }
}
