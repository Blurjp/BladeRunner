#pragma once
#include <algorithm>
#include <cmath>
#include <string>

// Local metres. height is the service lift floor, y is the visitor's sole.
// Geometry and checkpoint fields are shared with ward86.mjs.
namespace Ward86
{
    struct State
    {
        double x=0.,z=.55,height=0.,y=0.,door=1.;
        int level=0,target=-1;
        bool exit=false,access=false;

        void reset(){*this=State{};}
        bool moving()const{return from!=to;}
        bool inside()const{return x>=3.22&&x<=5.58&&z>=12.22;}
        int station()const{
            if(exit||inside()||std::abs(z-7.3)>.68)return -1;
            for(int side=0;side<2;++side){
                const double dx=x-(side?7.15:.85),dz=z-7.3;
                if(dx*dx+dz*dz<=.68*.68)return 2*level+side;
            }
            return -1;
        }
        bool guide(int i){
            if(exit||i<0||i>6||(i==5&&!access))return false;
            target=i;
            return true;
        }
        void cancel(){target=-1;}
        bool call(){
            const double dx=x-4.4,dz=z-11.2;
            if(exit||moving()||(!inside()&&dx*dx+dz*dz>1.44))return false;
            cancel();
            to=level;
            return true;
        }
        bool request(int destination){
            if(exit||moving()||!inside()||destination<0||destination>2||destination==level)return false;
            cancel();
            to=destination;
            return true;
        }

        // Manual displacements are per frame. The car continues to its
        // landing after a route cancellation or a mid-ride reload.
        void tick(double dt,double dx=0.,double dz=0.){
            if(exit||!(dt>0.)||!std::isfinite(dt)||!std::isfinite(dx)||
               !std::isfinite(dz)||std::abs(dx)+std::abs(dz)>64.)return;
            dt=std::min(dt,60.);
            const bool manual=dx!=0.||dz!=0.;
            if(manual||(target==5&&!access))cancel();
            const int steps=std::max({1,int(std::ceil(dt/.04)),int(std::ceil((std::abs(dx)+std::abs(dz))/.025))});
            const double h=dt/steps;
            for(int j=0;j<steps&&!exit;++j){
                if(target>=0)direct(2.8*h);
                else if(manual){
                    const double nx=x+dx/steps;
                    if(clear(nx,z))x=nx;
                    const double nz=std::max(0.,z+dz/steps);
                    if(clear(x,nz))z=nz;
                }
                if(z<=1.e-10){z=0.;exit=true;cancel();}
                if(moving()){
                    elapsed+=h;
                    if(elapsed>=duration()-1.e-10){
                        from=to;
                        level=to;
                        elapsed=0.;
                    }
                    pose();
                }
            }
        }

        // Coordinates at 0.1 mm, timer at 10 us. Access comes only from
        // the external story replay. A guide is never saved or restored.
        std::string save()const{
            if(!valid())return {};
            std::string s="w";
            s+=char('0'+level);s+=char('0'+from);s+=char('0'+to);s+=(exit?'1':'0');
            append(s,int(std::floor((x+2.)*10000.+.5)),5);
            append(s,std::max(exit?0:1,int(std::floor(z*10000.+.5))),5);
            append(s,std::min(int(std::round(duration()*100000.))-1,int(std::floor(elapsed*100000.+.5))),5);
            append(s,journalCheck(s),4);
            return s;
        }
        bool load(const std::string& s){
            if(s.size()!=24||s[0]!='w'||s[4]<'0'||s[4]>'1')return false;
            for(std::size_t i=1;i<s.size();++i){
                const char c=s[i];
                if((c<'0'||c>'9')&&(c<'a'||c>'f'))return false;
            }
            if(journalCheck(s)!=parse(s,20,4))return false;
            State r;
            r.access=access;
            r.level=s[1]-'0';r.from=s[2]-'0';r.to=s[3]-'0';r.exit=s[4]=='1';
            r.x=(parse(s,5,5)-20000)/10000.;
            r.z=parse(s,10,5)/10000.;
            r.elapsed=parse(s,15,5)/100000.;
            if(!r.valid())return false;
            r.pose();
            *this=r;
            return true;
        }

    private:
        int from=0,to=0;
        double elapsed=0.;

        // The rider and the empty car can never exchange sides while
        // doors animate. The landing below stays open to pedestrians.
        bool clear(double px,double pz)const{
            if(!std::isfinite(px)||!std::isfinite(pz))return false;
            if(moving()&&level==from)return px>=3.22&&px<=5.58&&pz>=12.22&&pz<=15.28;
            if(pz<3.67)return level==0&&pz>=0.&&std::abs(px)<=(pz>2.78?.88:1.08);
            if(px<-.93||px>8.93)return false;
            if(px>2.78&&px<6.02&&pz>11.78){
                if(moving()||from!=level||pz>15.28)return false;
                return pz<12.22?px>=3.62&&px<=5.18:px>=3.22&&px<=5.58;
            }
            if(pz>14.58)return false;
            if(pz>5.58&&pz<9.02&&(px<.42||px>7.58))return false;
            if(px>6.08&&pz<10.22){
                if((level==2&&!access)||pz>9.78)return false;
                if(px<6.52&&(pz<6.32||pz>8.28))return false;
            }
            return true;
        }
        bool valid()const{
            if(level<0||level>2||from<0||from>2||to<0||to>2)return false;
            if(!clear(x,z)||exit!=(z==0.))return false;
            if(moving())return (level==from||level==to)&&elapsed>=0.&&elapsed<duration();
            return elapsed==0.;
        }
        double duration()const{return std::abs(to-from)>1?6.4:4.8;}
        static double ease(double v){
            if(v<=0.)return 0.;
            if(v>=1.)return 1.;
            return std::min(1.,v*v*v*(10.+v*(6.*v-15.)));
        }
        void pose(){
            if(!moving()){
                height=4.4*from;
                y=4.4*level;
                door=1.;
                return;
            }
            const double u=ease((elapsed-.8)/(duration()-1.6));
            height=4.4*(from+(to-from)*u);
            y=level==from?height:4.4*level;
            door=1.-ease(elapsed/.8)+ease((elapsed-duration()+.8)/.8);
        }

        // Each step connects two points in a convex part of the floor.
        // Repeat from the actual feet after a manual takeover or resume.
        bool walk(double tx,double tz,double budget){
            const double dx=tx-x,dz=tz-z,gap=std::hypot(dx,dz);
            if(gap<=budget){x=tx;z=tz;return true;}
            x+=dx*(budget/gap);
            z+=dz*(budget/gap);
            return false;
        }
        void direct(double budget){
            const int wanted=target==6?0:target/2;
            if(moving()&&level==from)return;
            // Keep a central line through the narrow bridge opening.
            if(z<3.67){
                if(std::abs(x)>.88){walk(0.,z,budget);return;}
                walk(0.,target==6?0.:4.,budget);return;
            }
            // Side bays must clear the shaft before turning. On a ride
            // the guide stays active until the destination doors open.
            if(z>11.78){
                if(x<=2.78||x>=6.02){walk(x,11.2,budget);return;}
                if(wanted!=level){
                    if(walk(4.4,13.5,budget))to=wanted;
                    return;
                }
                if(x<3.62||x>5.18){walk(4.4,z,budget);return;}
                walk(4.4,11.2,budget);return;
            }
            // Clear the right desk, then take the gap in the partition.
            if(x>6.08&&z<10.22){
                if(x>7.58){walk(7.15,z,budget);return;}
                if(z<6.32||z>8.28){walk(7.15,7.3,budget);return;}
                if(target==2*level+1){
                    if(walk(7.15,7.3,budget))cancel();
                }else walk(5.7,7.3,budget);
                return;
            }
            if(x>6.08){walk(5.7,z,budget);return;}
            if(level==0&&target==6&&z<=4.&&std::abs(x)<=.88){walk(0.,0.,budget);return;}
            if(x<.42){walk(.85,z,budget);return;}
            // On the main floor, call an empty car from the landing.
            // Approach an open car through the centre of its doors.
            if(wanted!=level){
                if(moving()||from!=level){
                    if(walk(4.4,11.2,budget)&&!moving())to=level;
                }else if(x<3.62||x>5.18)walk(4.4,z,budget);
                else walk(4.4,13.5,budget);
                return;
            }
            if(target==6){walk(.6,4.,budget);return;}
            if(target%2==1){
                if(z<6.32||z>8.28)walk(5.7,7.3,budget);
                else walk(7.15,7.3,budget);
                return;
            }
            if(walk(.85,7.3,budget))cancel();
        }
        static int parse(const std::string& s,int at,int n){
            int v=0;
            for(int i=at;i<at+n;++i){
                const char c=s[i];
                v=v*16+(c<='9'?c-'0':10+c-'a');
            }
            return v;
        }
        static void append(std::string& s,int v,int n){
            for(int i=n-1;i>=0;--i)s+="0123456789abcdef"[(v>>(4*i))&15];
        }
        static int journalCheck(const std::string& s){
            int n=86;
            for(std::size_t i=0;i<20;++i)n=(n*31+int(s[i]))&65535;
            return n;
        }
    };
}
