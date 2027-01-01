#pragma once
#include "Blue98.h"

// A Name Aboard. Ten saved choices after The Blue Hour is filed. They start
// when the margin is untouched or complete, and the margin is never changed.
namespace Name99
{
    inline constexpr std::size_t Length=10;
    struct Reply { char Code; const TCHAR* Label; };
    struct Entry
    {
        int Step,Site;
        const char* Mask;
        int Target;
        const TCHAR *Hint,*Note;
        Reply Options[4];
    };
    inline constexpr Entry Entries[]={
#include "Name99.inl"
    };
    inline bool Ready(const Blue98::Run& Run){
        return Run.Done()&&(Run.Margin.empty()||Run.Margin.size()==29);
    }
    inline std::string Key(const Blue98::Run& Run){
        const auto& Page=Run.Current();
        std::string K;
        K+=Page.Promise==2?'P':'L';
        K+=char('0'+Page.Decision-1);
        K+=Run.Margin.empty()?'N':Run.Margin[6];
        K+=Run.Margin.empty()?'N':Run.Margin[19];
        for(const int I:{1,3,5,7,8})K+=std::size_t(I)<Run.Name.size()?Run.Name[I]:'-';
        return K;
    }
    // Site 0 finds the page that moves the conversation on.
    inline const Entry* Find(const Blue98::Run& Run,int Site=0){
        if(!Ready(Run)||Run.Name.size()>Length)return nullptr;
        const std::string K=Key(Run);
        for(const auto& Row:Entries){
            if(Row.Step!=int(Run.Name.size())||(Site?Row.Site!=Site:!Row.Target))continue;
            bool Match=true;
            for(std::size_t I=0;I<K.size();++I)if(Row.Mask[I]!='*'&&Row.Mask[I]!=K[I])Match=false;
            if(Match)return &Row;
        }
        return nullptr;
    }
    inline const Entry* Lead(const Blue98::Run& Run){return Find(Run);}
    inline bool Started(const Blue98::Run& Run){return !Run.Name.empty();}
    inline bool Filed(const Blue98::Run& Run){return Run.Name.size()==Length;}
    // An untouched errand at the same door keeps the first number.
    inline int Shift(const Blue98::Run& Run,int Site,bool Wet=false){
        if(Started(Run)||!Run.Margin.empty())return 0;
        const auto* Row=Margin98::Inspect(Run,Site,Wet);
        return !Row?0:Row->Options[1].Code?2:Row->Options[0].Code?1:0;
    }
    inline bool Choose(Blue98::Run& Run,int Site,int Pick){
        if(Pick<1||Pick>4||Run.Name.size()>=Length)return false;
        const auto* Row=Find(Run,Site);
        if(!Row||!Row->Target||!Row->Options[Pick-1].Code)return false;
        Run.Name+=Row->Options[Pick-1].Code;
        return true;
    }
    inline bool Restore(Blue98::Run& Run,const std::string& Log){
        if(Log.size()>Length)return false;
        auto Next=Run;
        Next.Name.clear();
        for(const char Code:Log){
            const auto* Row=Lead(Next);
            int Pick=0;
            for(int I=0;Row&&I<4;++I)if(Row->Options[I].Code&&Row->Options[I].Code==Code)Pick=I+1;
            if(!Pick||!Choose(Next,Row->Site,Pick))return false;
        }
        Run=Next;
        return true;
    }
}
