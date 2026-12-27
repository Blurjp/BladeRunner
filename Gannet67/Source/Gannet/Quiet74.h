#pragma once
#include "Sunday73.h"
#include <string>

// A private after-hours scene at the upright. All decisions are recoverable
// from input, including whether the caller consented to being introduced.
namespace Quiet74
{
    enum class Beat
    {
        Waiting,Key,Caller,Question,Permission,AskRuth,Answer,Pass,End
    };
    enum class Outcome { Pending,Quieter,Shift,Ring,Letter,Meeting };
    struct Card
    {
        const TCHAR *Name,*Words;
        int Count;
        const TCHAR* Replies[3];
    };
    struct Call
    {
        Beat At=Beat::Waiting;
        Outcome Ended=Outcome::Pending;
        bool Asked=false,Identified=false;
        std::string Log;
        bool Open()const{return At!=Beat::Waiting&&At!=Beat::End;}
        bool Done()const{return At==Beat::End;}
        bool CanRing(const Sunday73::Duty& D)const
        {
            return Asked&&(D.Proof==Sunday73::Pick::Tap||D.Kit==Sunday73::Pick::Pair||
                           D.Ruth==Sunday73::Pick::No);
        }
        const TCHAR* Label()const
        {
            switch(Ended){
            case Outcome::Quieter:return TEXT("LINE OFF");
            case Outcome::Shift:return TEXT("TEST 06:10");
            case Outcome::Ring:return TEXT("ONE RING");
            case Outcome::Letter:return TEXT("HOLD / DESK");
            case Outcome::Meeting:return TEXT("TABLE 04");
            default:return Open()?TEXT("SERVICE 6"):TEXT("AFTER HOURS");
            }
        }
        const TCHAR* Trace()const
        {
            switch(Ended){
            case Outcome::Quieter:return TEXT("\"Let me sleep tomorrow,\" Ruth says. The wire ends in a brown envelope. Ruth has written the date on it and left the flap open.");
            case Outcome::Shift:return TEXT("\"Tell her I'll be up.\" The test is back on the rota. It used to last ten seconds. Someone has allowed it a whole minute.");
            case Outcome::Ring:return TEXT("One key moves. After a pause, the key beside it moves once. Both women keep their hands exactly where they are.");
            case Outcome::Letter:return TEXT("At the foot of the pad is a pencil rubbing of the latch on the letterbox. Beside it, a time in Iris's hand.");
            case Outcome::Meeting:return TEXT("A chit for table four is tucked under the brass weight. On the back Ruth has drawn two routes to the same chair.");
            default:return TEXT("");
            }
        }
        Card Show(const Sunday73::Duty& D,bool Away)const
        {
            using P=Sunday73::Pick;
            switch(At){
            case Beat::Waiting:return {TEXT("Salt Terrace"),TEXT("A single wooden key is moving against the felt."),1,{TEXT("Take the line")}};
            case Beat::Key:return {TEXT("Ruth Bell"),D.Closed()?
                TEXT("They took the bell away. That key's still moving. That's the one I meant. Could you get it for me?"):
                D.Ruth==P::No?TEXT("You left my address out. Thank you. There's one more person I'd like you to do that for. Would you take the far left key?"):
                TEXT("The test call's early. Usually I have time to finish my tea. Take the far left key, would you?"),1,{TEXT("Lift the felt. Hold the key down")}};
            case Beat::Caller:return {TEXT("Service Six"),TEXT("Can you put the lady back on? I only need to know she got to the kettle."),2,{
                TEXT("Ask what the test is supposed to measure"),
                TEXT("Tell the caller Ruth is here. Keep the room number private")}};
            case Beat::Question:return {TEXT("Iris Bell"),TEXT("The lift used to stick on three. I used to fix it. Then she told me to get out, and the next morning she rang the depot to ask if I'd got home."),1,{
                TEXT("Wait. Let her finish")}};
            case Beat::Permission:return {TEXT("Iris Bell"),Asked?
                TEXT("I've been doing a line test at ten past six ever since. I don't work for the depot any more. Does she know it's me?"):
                TEXT("Sorry. Iris Bell. I'm her daughter. I can hear the spoons hit the side of the cup. It's how I know she's all right."),2,{
                TEXT("Ask Iris if you can tell Ruth her name"),
                TEXT("Keep her name out of it. Ask Ruth if she wants the test to stop")}};
            case Beat::AskRuth:return {TEXT("Iris Bell"),Identified?
                TEXT("Yes. Tell her it's Iris. Would you mind not calling it a test when you do?"):
                TEXT("All right. If she says stop, take the wire out at her end. Otherwise I'll just sit here looking at the button."),1,{TEXT("Switch back to the upright")}};
            case Beat::Answer:return {TEXT("Ruth Bell"),Identified?
                TEXT("I know. That little pause halfway through. She's waiting for me to tell her she's done a good job. I ought to have told her that when she was twelve."):
                TEXT("I know who's calling. If I say her name she'll have to tell me why she left. I'd like us to get through breakfast first."),CanRing(D)?3:2,{
                    TEXT("Ask Ruth whether she wants tomorrow's test"),
                    TEXT("Offer to leave a message with the desk"),
                    TEXT("Show Ruth how to answer with one key. No address, no conversation")}};
            case Beat::Pass:return {TEXT("Ruth Bell"),Identified?
                (Away?TEXT("Nell's gone out. Good. I want a table where nobody knows either of us. Or I could just write."):
                      TEXT("Do they still have that little table behind the door? The one you can't see from the till? I could do that. Or write.")):
                TEXT("A note, yes. I don't think I can say it if she's listening. Give me something hard to write on."),Identified?2:1,{
                    TEXT("Take down a private letter for Iris"),
                    TEXT("Ask both women if they want table four at the Exchange")}};
            case Beat::End:return {TEXT("Quiet Hours"),Trace(),0,{}};
            }
            return {TEXT(""),TEXT(""),0,{}};
        }
        bool Choose(const Sunday73::Duty& D,int Key)
        {
            if(!D.Filed||Key<1||Key>Show(D,false).Count)return false;
            Log+=char('0'+Key);
            switch(At){
            case Beat::Waiting:At=Beat::Key;break;
            case Beat::Key:At=Beat::Caller;break;
            case Beat::Caller:Asked=Key==1;At=Asked?Beat::Question:Beat::Permission;break;
            case Beat::Question:At=Beat::Permission;break;
            case Beat::Permission:Identified=Key==1;At=Beat::AskRuth;break;
            case Beat::AskRuth:At=Beat::Answer;break;
            case Beat::Answer:
                if(Key==2)At=Beat::Pass;
                else{
                    Ended=Key==3?Outcome::Ring:Identified?Outcome::Shift:Outcome::Quieter;
                    At=Beat::End;
                }
                break;
            case Beat::Pass:Ended=Key==1?Outcome::Letter:Outcome::Meeting;At=Beat::End;break;
            case Beat::End:return false;
            }
            return true;
        }
        double Pulse(double Time)const
        {
            const double S=std::fmod(Time,4.8);
            if(Ended==Outcome::Quieter||Ended==Outcome::Letter||Ended==Outcome::Meeting)return 0;
            const double A=S<.41?std::sin(S*7.66):0.;
            const double B=Ended==Outcome::Ring&&S>1.27&&S<1.68?std::sin((S-1.27)*7.66):0.;
            return A*A+B*B;
        }
    };
    inline bool Restore(const Sunday73::Duty& D,const std::string& Path,Call& Out)
    {
        if(Path.size()>8)return false;
        Call C;
        for(const char Key:Path)if(!C.Choose(D,int(Key)-'0'))return false;
        Out=C;return true;
    }
}
