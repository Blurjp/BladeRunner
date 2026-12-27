#include <cassert>
#include <cmath>
#include <iostream>
#include <string>
#define TEXT(x) x
using TCHAR=char;
#include "Source/Gannet/House76.h"

namespace
{
    int Visits=0,Endings[4]{};
    void Check(const Register75::Run& Before,House76::Run Film)
    {
        ++Visits;
        House76::Run Copy;
        assert(House76::Restore(Before,Film.Log,Film.Wheel,Copy));
        assert(Copy.Id==Film.Id&&Copy.Log==Film.Log);
        const auto& Page=Film.Current();
        assert(Page.Prior==Before.Current().Decision);
        assert(Page.Site>=0&&Page.Site<=3);
        const auto P=House76::Places[Page.Site].Feet;
        assert(House76::Near(P,0,false,false)==Page.Site);
        assert(House76::Near(P,0,true,false)<0&&House76::Near(P,1,false,false)<0);
        assert(!Copy.Choose(0)&&!Copy.Choose(Page.Count+1));
        if(Film.Done()){
            assert(Page.Decision>=1&&Page.Decision<=3);
            if(Page.Decision==1)assert(Page.Track==1&&Film.Log[3]=='1');
            if(Page.Decision==2)assert(Page.Track!=3);
            for(const auto* Memo:Page.Trace)assert(Memo[0]);
            ++Endings[Page.Decision];
            return;
        }
        for(int Key=1;Key<=Page.Count;Key++){
            Copy=Film;
            if(Copy.Editing()){
                assert(Copy.Turn(Key-1));
                assert(Copy.Preview()==Key);
                House76::Run Resume;
                assert(House76::Restore(Before,Copy.Log,Copy.Wheel,Resume));
                assert(Resume.Wheel==Copy.Wheel&&Resume.Id==Copy.Id);
                assert(!Resume.Choose(Key==1?2:1));
            }
            assert(Copy.Choose(Key)&&Copy.Wheel==0);
            Check(Before,Copy);
        }
    }
}
int main()
{
    Quiet74::Call C;
    C.At=Quiet74::Beat::End;
    C.Ended=Quiet74::Outcome::Meeting;
    for(int K=1;K<=4;++K){
        Register75::Run R;
        assert(Register75::Restore(C,std::string("1112121")+std::to_string(K),R));
        assert(R.Done()&&R.Current().Decision==K);
        House76::Run Film;
        assert(House76::Restore(R,"",0,Film));
        assert(Film.Ready()&&!Film.Done());
        Check(R,Film);
    }
    assert(Visits==1116&&Endings[1]==32&&Endings[2]==128&&Endings[3]==192);
    std::cout<<Visits<<" cinema histories verified\n";
}
