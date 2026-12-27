#include "Source/Gannet/Recorder72.h"
#include <cassert>
#include <iostream>
#include <limits>

int main(){
    Recorder72::Clock C;
    C.Start(-1);
    assert(C.Playing&&C.Clip()==9&&!C.Late());
    C.Tick(5.59);
    C.Next();
    assert(C.Clip()==13&&!C.Late()&&C.Position==5.59);
    C.Toggle();
    C.Tick(2);
    C.Next();
    assert(!C.Playing&&C.Position==5.59&&C.Clip()==10);
    C.Seek(5.6);
    assert(C.Late());
    C.Toggle();
    C.Next();
    C.Tick(6);
    assert(C.Clip()==9&&!C.Playing&&C.Position==10.6);
    C.Toggle();
    assert(C.Playing&&!C.Late()&&C.Position==0);
    C.Start(-2);assert(C.Clip()==13);
    C.Start(-3);assert(C.Clip()==10);
    C.Seek(-1);C.Tick(-2);C.Seek(std::numeric_limits<double>::quiet_NaN());
    assert(C.Playing&&C.Position==0);
    std::cout<<"Recorder72 passed playback, seek, caption and channel checks.\n";
}
