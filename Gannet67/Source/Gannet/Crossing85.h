#pragma once
#include <algorithm>
#include <cmath>
#include <string>

// Metres from the home landing. z includes the moving deck's offset.
// Keep this motion and journal layout in sync with crossing85.mjs.
namespace Crossing85
{
    struct Point { double x,z; };
    inline constexpr Point Stops[]={
        {-.66,2.2},{.66,5.8},{-2.22,33.3},{2.22,33.3},{0.,37.82},{0.,0.}
    };
    inline constexpr Point stop(int i){return i>=0&&i<=5?Stops[i]:Point{0.,.48};}

    struct State
    {
        double x=0.,z=.48;
        double progress=0.,speed=0.,stern=1.,bow=0.;
        int target=-1;
        bool exit=false;

        void reset(){*this=State{};}
        bool onboard()const{return !exit&&(phase!=2||z<30.);}
        bool moving()const{return phase==1||phase==3;}
        bool atSchool()const{return phase==2;}
        int station()const{
            if(exit)return -1;
            const bool aboard=onboard();
            for(int i=aboard?0:2;i<(aboard?2:5);++i){
                const auto p=stop(i);
                const double dx=x-p.x,dz=z-p.z-(aboard?22.*progress:0.);
                if(dx*dx+dz*dz<.76*.76)return i;
            }
            return -1;
        }
        bool guide(int i){
            if(exit||i<0||i>5)return false;
            target=i;
            return true;
        }
        void cancel(){target=-1;}
        bool depart(){
            if(!start(deck()))return false;
            cancel();
            return true;
        }

        // dx,dz are frame displacement in metres. Sliding along one axis
        // never teleports through a door. Manual input stops only the walk.
        void tick(double dt,double dx=0.,double dz=0.){
            if(exit||!(dt>0.)||!std::isfinite(dt)||!std::isfinite(dx)||
               !std::isfinite(dz)||std::abs(dx)+std::abs(dz)>64.)return;
            dt=std::min(dt,60.);
            const bool manual=dx!=0.||dz!=0.;
            if(manual)cancel();
            const int steps=std::max({1,int(std::ceil(dt/.04)),
                int(std::ceil((std::abs(dx)+std::abs(dz))/.025))});
            const double h=dt/steps;
            double d=deck();
            for(int j=0;j<steps&&!exit;++j){
                if(target>=0)d=direct(d,2.8*h);
                else if(manual){
                    const double nx=x+dx/steps;
                    if(clear(phase,nx,d))x=nx;
                    const double nz=phase==0?std::max(0.,d+dz/steps):d+dz/steps;
                    if(clear(phase,x,nz))d=nz;
                }
                if(phase==0&&d<=1.e-10){
                    exit=true;
                    d=0.;
                    cancel();
                }
                if(moving()){
                    elapsed+=h;
                    if(elapsed>=13.2-1.e-10){
                        phase=phase==1?2:0;
                        elapsed=0.;
                    }
                    pose();
                }
            }
            z=22.*progress+d;
        }

        // Shared checkpoint: c, phase, 5+5 hex digits for feet at 0.1 mm,
        // 6 for time at 10 us, 4 for error detection. Never resume a walk.
        std::string save()const{
            const double d=deck();
            if(!clear(phase,x,d)||(exit&&(phase!=0||d!=0.)))return {};
            const int a=exit?4:phase;
            const int px=int(std::floor((x+6.)*10000.+.5));
            const int pz=std::max(a==0?1:0,int(std::floor(d*10000.+.5)));
            const int t=std::min(1319999,int(std::floor(elapsed*100000.+.5)));
            std::string s="c";
            s+=char('0'+a);
            append(s,px,5);append(s,pz,5);append(s,t,6);
            append(s,journalCheck(s),4);
            return s;
        }
        bool load(const std::string& s){
            if(s.size()!=22||s[0]!='c'||s[1]<'0'||s[1]>'4')return false;
            for(std::size_t i=2;i<22;++i){
                const char c=s[i];
                if((c<'0'||c>'9')&&(c<'a'||c>'f'))return false;
            }
            const auto parse=[&](int from,int length){
                int n=0;
                for(int i=from;i<from+length;++i){
                    const char c=s[i];
                    n=n*16+(c<='9'?c-'0':10+c-'a');
                }
                return n;
            };
            if(journalCheck(s)!=parse(18,4))return false;
            const int a=s[1]-'0',mode=a==4?0:a;
            const double px=(parse(2,5)-60000)/10000.,d=parse(7,5)/10000.;
            const double t=parse(12,6)/100000.;
            if(!clear(mode,px,d)||(a==4)!=(d==0.)||t>=13.2||(mode%2==0&&t!=0.))return false;
            x=px;
            phase=mode;
            elapsed=t;
            pose();
            z=22.*progress+d;
            exit=a==4;
            cancel();
            return true;
        }

    private:
        // 0 home, 1 outward, 2 school, 3 return. During a crossing only
        // the interior is walkable, including both door animations.
        int phase=0;
        double elapsed=0.;

        static bool clear(int mode,double px,double d){
            if(!std::isfinite(px)||!std::isfinite(d))return false;
            const double a=std::abs(px);
            if(a<=1.22&&d>=.36&&d<=7.64)return true;
            if(mode==0)return a<=.72&&d>=0.&&d<.36;
            if(mode!=2||d<7.64||d>18.56)return false;
            if(d<8.36)return a<=.72;
            return a<=5.55&&!(a>2.81&&d>10.06&&d<12.54)&&!(a<2.69&&d>16.38);
        }
        bool start(double d){
            if(exit||moving()||!clear(1,x,d))return false;
            phase=phase==0?1:3;
            elapsed=0.;
            pose();
            return true;
        }
        double deck()const{
            // Conversion back to local can lose a few ulps at a boundary.
            const double d=z-22.*progress;
            for(double edge:{.36,7.64,8.36,10.06,12.54,16.38,18.56})
                if(std::abs(d-edge)<1.e-10)return edge;
            return d;
        }
        static double ease(double t){
            if(t<=0.)return 0.;
            if(t>=1.)return 1.;
            return std::min(1.,t*t*t*(10.+t*(6.*t-15.)));
        }
        void pose(){
            if(!moving()){
                progress=phase==0?0.:1.;
                speed=0.;
                stern=1.-progress;
                bow=progress;
                return;
            }
            // The doors finish closing before travel starts. A quintic
            // gives zero acceleration at departure and arrival.
            const double u=std::min(1.,std::max(0.,(elapsed-1.1)/11.));
            const double leaving=1.-ease(elapsed/1.1),arriving=ease((elapsed-12.1)/1.1);
            stern=phase==1?leaving:arriving;
            bow=phase==1?arriving:leaving;
            progress=phase==1?ease(u):1.-ease(u);
            speed=std::min(1.,16.*u*u*(1.-u)*(1.-u));
        }
        double walk(double d,double px,double pz,double budget,bool finish=false){
            const double dx=px-x,dz=pz-d,gap=std::hypot(dx,dz);
            if(gap<=budget){
                x=px;
                if(finish)cancel();
                return pz;
            }
            x+=dx*(budget/gap);
            return d+dz*(budget/gap);
        }
        double direct(double d,double budget){
            const int i=target;
            const auto p=stop(i);
            const bool shore=i>=2&&i<=4;
            if(atSchool()&&(shore||d>7.64)){
                // Clear the side of the desk, then the two wings, before
                // using the central aisle. The reverse path enters on axis.
                if(d>16.38)return walk(d,x,15.82,budget);
                if(std::abs(x)>2.81)return walk(d,0.,d,budget);
                if(shore){
                    if(d<8.36){
                        if(std::abs(x)>.72)return walk(d,0.,d,budget);
                        return walk(d,0.,8.5,budget);
                    }
                    return walk(d,p.x,p.z-22.,budget,true);
                }
                if(d>8.36||std::abs(x)>.72)return walk(d,0.,8.36,budget);
                return walk(d,0.,7.5,budget);
            }
            if(i<2)return walk(d,p.x,p.z,budget,true);
            if(i==5&&phase==0){
                if(std::abs(x)>.72)return walk(d,0.,.5,budget);
                return walk(d,0.,0.,budget,true);
            }
            if(!moving()&&!start(d))return walk(d,0.,.55,budget);
            return walk(d,0.,phase==1?7.48:.52,budget);
        }
        static void append(std::string& s,int v,int n){
            for(int i=n-1;i>=0;--i)s+="0123456789abcdef"[(v>>(4*i))&15];
        }
        static int journalCheck(const std::string& s){
            int n=85;
            for(std::size_t i=0;i<18;++i)n=(n*31+int(s[i]))&65535;
            return n;
        }
    };
}
