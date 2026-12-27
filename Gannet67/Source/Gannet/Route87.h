#pragma once
#include <algorithm>
#include <cmath>
#include <string>

// Local metres. x includes the bus translation. Guide 6 goes back to
// the city. Guides 7 and 8 are the platforms. 9 to 14 serve Low Water Post.
namespace Route87
{
    struct State
    {
        double x=.55,z=0.,progress=0.,door=1.,speed=0.;
        int target=-1;
        bool exit=false,wet=false;

        void reset(){*this=State{};}
        bool moving()const{return phase==1||phase==3;}
        bool onboard()const{return !exit&&z>1.45;}
        int station()const{
            if(exit)return -1;
            if(onboard()){
                if(closeTo(centre()-3.,2.95))return 1;
                if(closeTo(centre()+3.,2.95))return 2;
            }else{
                if(closeTo(9.,-8.65))return 0;
                if(closeTo(135.,-8.65))return 3;
                if(closeTo(153.,-8.65))return 4;
                if(closeTo(162.,0.))return 5;
                if(closeTo(170,0))return 9;
                if(closeTo(178,0))return 10;
                if(closeTo(201,0))return 11;
                if(closeTo(185,-14.65))return 12;
                if(closeTo(196,-14.65))return 13;
                if(closeTo(208,0))return 14;
            }
            return -1;
        }
        bool guide(int i){
            if(exit||i<0||i>14)return false;
            target=i;
            return true;
        }
        void cancel(){target=-1;}
        bool depart(){
            if(exit||moving()||z<2.41||!clear(x,z))return false;
            cancel();start(true);
            return true;
        }
        bool call(){
            const double dx=x-(x>81.?153.:9.),dz=z-.65;
            if(exit||moving()||z>1.23||dx*dx+dz*dz>1.69)return false;
            cancel();
            if((x>81.)!=(phase==2))start(false);
            return true;
        }

        // dx,dz are this frame's walking displacement. A manual takeover
        // stops the guide, while the driver finishes the run.
        void tick(double dt,double dx=0.,double dz=0.){
            if(exit)return;
            z=shelter(x,z);
            if(!(dt>0.)||!std::isfinite(dt)||!std::isfinite(dx)||
               !std::isfinite(dz)||std::abs(dx)+std::abs(dz)>512.)return;
            dt=std::min(dt,120.);
            const bool manual=dx!=0.||dz!=0.;
            if(manual)cancel();
            const int steps=std::max({1,int(std::ceil(dt/.04)),int(std::ceil((std::abs(dx)+std::abs(dz))/.025))});
            const double h=dt/steps;
            for(int j=0;j<steps&&!exit;++j){
                if(target>=0)direct(2.8*h);
                else if(manual){
                    const double nx=std::max(0.,x+dx/steps);
                    if(clear(nx,z))x=nx;
                    if(clear(x,z+dz/steps))z+=dz/steps;
                }
                if(x<=1.e-10){x=0.;exit=true;cancel();}
                if(moving()){
                    const double offset=x-centre();
                    const bool carried=rider;
                    elapsed+=h;
                    if(elapsed>=21.8-1.e-10){
                        phase=phase==1?2:0;
                        elapsed=0.;rider=false;
                    }
                    pose();
                    if(carried)x=centre()+offset;
                }
            }
        }

        // Weather belongs to the city and is applied before load(). Rider
        // feet are stored in deck space. A summoned bus can travel empty.
        std::string save()const{
            if(!valid())return {};
            const bool post=x>=164.-.00005;
            std::string s=post?"p":"r";
            s+=char('0'+phase);s+=(rider?'1':'0');s+=(exit?'1':'0');
            const double px=rider?x-centre()+5.:x;
            append(s,std::max(exit?0:1,int(std::floor(px*10000.+.5))),6);
            append(s,int(std::floor((shelter(x,z)+(post?20.:10.))*10000.+.5)),5);
            append(s,std::min(2179999,int(std::floor(elapsed*100000.+.5))),6);
            append(s,journalCheck(s),4);
            return s;
        }
        bool load(const std::string& s){
            if(s.size()!=25||(s[0]!='r'&&s[0]!='p')||s[1]<'0'||s[1]>'3'||s[2]<'0'||s[2]>'1'||
               s[3]<'0'||s[3]>'1')return false;
            for(std::size_t i=4;i<s.size();++i){
                const char c=s[i];
                if((c<'0'||c>'9')&&(c<'a'||c>'f'))return false;
            }
            if(journalCheck(s)!=parse(s,21,4))return false;
            State r;
            r.wet=wet;
            r.phase=s[1]-'0';r.rider=s[2]=='1';r.exit=s[3]=='1';
            r.elapsed=parse(s,15,6)/100000.;
            r.pose();
            r.x=parse(s,4,6)/10000.+(r.rider?r.centre()-5.:0.);
            const bool post=s[0]=='p';
            if(post!=(r.x>=164.))return false;
            r.z=(parse(s,10,5)-(post?200000:100000))/10000.;
            if(!r.valid())return false;
            r.z=r.shelter(r.x,r.z);
            *this=r;
            return true;
        }

    private:
        int phase=0;
        double elapsed=0.;
        bool rider=false;

        // Keep doors and corners inset by the visitor's 22 cm radius.
        double centre()const{return 9.+144.*progress;}
        bool closeTo(double px,double pz)const{
            const double dx=x-px,dz=z-pz;
            return dx*dx+dz*dz<=.72*.72;
        }
        double shelter(double px,double pz)const{
            return wet&&px>54.78&&px<100.22&&pz>=-1.23&&pz<.22?.22:pz;
        }
        double room(double px)const{return px<72.?9.:px<144.?135.:153.;}
        bool clear(double px,double pz)const{
            if(!std::isfinite(px)||!std::isfinite(pz)||px<0.||px>211.78)return false;
            if(pz>1.23){
                if(moving()&&!rider)return false;
                const double d=std::abs(px-centre());
                if(pz<2.41)return !moving()&&d<=.78+1.e-10;
                return d<=4.78+1.e-10&&pz<=3.49;
            }
            if(rider)return false;
            if(pz>=-1.23)return pz==shelter(px,pz);
            if(px>=164){
                if(pz<=-9.22)return pz>=-15.24&&px>=172.22&&px<=206.78;
                const bool west=std::abs(px-178)<=.78+1e-10;
                // No new entrants during a flood. Anyone already on the
                // low span may finish crossing, including on resumption.
                if(west&&wet&&(z>=-1.23||z<=-9.22))return false;
                return west||std::abs(px-201)<=.78+1e-10;
            }
            return pz>=-9.18&&std::abs(px-room(px))<=(pz>-1.67?.78:5.78)+1.e-10;
        }
        bool valid()const{
            if(phase<0||phase>3||exit!=(x==0.)||!clear(x,shelter(x,z)))return false;
            if(!moving())return !rider&&elapsed==0.;
            return elapsed>=0.&&elapsed<21.8&&rider==(z>=2.41);
        }
        static double ease(double v){
            if(v<=0.)return 0.;
            if(v>=1.)return 1.;
            return std::min(1.,v*v*v*(10.+v*(6.*v-15.)));
        }
        void pose(){
            if(!moving()){
                progress=phase==2?1.:0.;door=1.;speed=0.;return;
            }
            // 144 m in 20 s. Peak speed 13.5 m/s. Both ends have
            // zero velocity and acceleration when the doors move.
            const double u=std::min(1.,std::max(0.,(elapsed-.9)/20.));
            progress=phase==1?ease(u):1.-ease(u);
            speed=std::min(1.,16.*u*u*(1.-u)*(1.-u));
            door=1.-ease(elapsed/.9)+ease((elapsed-20.9)/.9);
        }
        void start(bool occupied){
            phase=phase==0?1:3;
            elapsed=0.;rider=occupied;
            pose();
        }
        bool walk(double tx,double tz,double budget,bool finish=false){
            const double dx=tx-x,dz=tz-z,gap=std::hypot(dx,dz);
            if(gap<=budget){
                x=tx;z=tz;
                if(finish)cancel();
                return true;
            }
            x+=dx*(budget/gap);z+=dz*(budget/gap);
            return false;
        }
        void direct(double budget){
            const int i=target;
            const bool cab=i==1||i==2;
            const bool building=i==0||i==3||i==4;
            const double tx=i==9?170:i==10?178:i==11?201:i==12?185:i==13?196:i==14?208:i==0||i==7?9.:i==3?135.:i==4||i==8?153.:i==5?162.:0.;
            if(z>1.23){
                const double dock=centre();
                if(cab){
                    if(z<2.41)walk(dock,2.95,budget);
                    else walk(dock+(i==1?-3.:3.),2.95,budget,true);
                    return;
                }
                if(moving())return;
                if((tx>81.)!=(phase==2)){
                    if(walk(dock,2.95,budget))start(true);
                    return;
                }
                if(std::abs(x-dock)>.78)walk(dock,z,budget);
                else walk(dock,.65,budget);
                return;
            }
            if(z< -1.23&&x>=164){
                const bool inside=i==12||i==13;
                if(z<=-9.22){
                    if(inside){walk(tx,-14.65,budget,true);return;}
                    const bool eastGate=wet||tx>=190;
                    const double gate=eastGate?201:178;
                    if(std::abs(x-gate)>.78)walk(gate,-11,budget);
                    else walk(gate,0,budget);
                }else{
                    const double bay=x<190?178:201;
                    walk(bay,inside?-11:0,budget);
                }
                return;
            }
            if(z< -1.23){
                const double mid=room(x);
                if(building&&tx==mid){walk(mid,-8.65,budget,true);return;}
                if(std::abs(x-mid)>.78)walk(mid,z,budget);
                else walk(mid,0.,budget);
                return;
            }

            // Cross the flooded section on the covered, northern half.
            if(wet&&x>=54.78&&x<=100.22){
                if(z!=.75)walk(x,.75,budget);
                else walk(x>81.?101.:54.,z,budget);
                return;
            }
            const bool east=x>81.;
            if(cab||(tx>81.)!=east){
                const double dock=east?153.:9.;
                if(moving()||(phase==2)!=east){
                    if(walk(dock,.65,budget)&&!moving())start(false);
                }else if(std::abs(x-dock)>.78)walk(dock,.65,budget);
                else walk(dock,2.95,budget);
                return;
            }
            if(i==12||i==13){
                const double gate=wet||i==13?201:178;
                if(std::abs(x-gate)>.78)walk(gate,0,budget);
                else walk(gate,-11,budget);
            }else if(building){
                if(std::abs(x-tx)>.78)walk(tx,0.,budget);
                else walk(tx,-8.65,budget);
            }else walk(tx,(i==7||i==8)?.65:0.,budget,true);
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
            int n=87;
            for(std::size_t i=0;i<21;++i)n=(n*31+int(s[i]))&65535;
            return n;
        }
    };
}
