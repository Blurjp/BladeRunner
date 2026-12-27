#define EBB_ARCHIVE70
// g++ -std=c++17 -O2 Verify67.cpp -o /tmp/check67 && /tmp/check67
#include <cassert>
#include <iostream>
#include <queue>
#include <set>
#include <string>
#include <utility>
#define TEXT(x) x
using TCHAR=char;
#include "Source/Gannet/Guide68.h"
#include "Source/Gannet/Track67.h"

using namespace GannetService;
using Pt=std::pair<int,int>;
std::set<Pt> stations;
long long totals[Start+1]{};
int visits=0;
long long Walk(int id,const std::string& history)
{
    assert(id>=0&&id<=Start&&history.size()<=135);
    int out=-1;
    assert(Restore(history,int(history.size()),out)&&id==out);
    const auto& a=Lines[id];
    assert(a.Speaker[0]&&a.Words[0]&&a.Mark[0]);
    assert(Pick(id,0)==id&&Pick(id,a.Count+1)==id);
    if(totals[id])return totals[id];
    if(a.Count==0)return totals[id]=1;
    if((a.Trip<0||a.Trip>9)&&stations.insert({a.X,a.Y}).second){
        assert(Walkable(a.X,a.Y));
    }
    long long paths=0;
    ++visits;
    for(int k=1;k<=a.Count;++k){
        assert(Pick(id,k)<id&&a.Replies[k-1].Label[0]);
        paths+=Walk(Pick(id,k),history+char(48+k));
    }
    return totals[id]=paths;
}
int main()
{
    int invalid=-1;
    std::set<std::string> shots;
    for(int i=0;i<=3000;i++){
        const auto c=GannetTrack::At(i*.01);
        assert(Walkable(c.X,c.Y));
        assert(c.Z>=70 && c.Z<190 && c.Fov>=40 && c.Fov<=84);
        assert(std::hypot(c.AimX-c.X,c.AimY-c.Y)>53);
        shots.insert(c.Station);
    }
    assert(shots.size()==10);
    std::cout<<"Camera walk passed 3001 positions over "<<shots.size()<<" stations.\n";
    assert(!Restore(std::string("19"),2,invalid)&&invalid==-1);
    const std::string preset=PearlPreset;
    assert(Restore(preset,int(preset.size()),invalid)&&Lines[invalid].bPearl);
    assert(!Walkable(130,-665)&&!Walkable(243,-2925));
    assert(Floor(-665)==-14 && Floor(-2800)==0 && Floor(73)==0);
    for(int y=-2500;y<0;y++)assert(Walkable(-248,y)||y>-120||y<-2320);
    long long total=Walk(Start,"");
    assert(total==TotalPaths && stations.size()==17);
    int routes=0;
    stations.insert({0,-255});
    stations.insert({0,-2235});
    for(auto a:stations)for(auto b:stations){
        if(a==b)continue;
        FStep68 cur{double(a.first),double(a.second)},goal{double(b.first),double(b.second)};
        const auto steps=Guide68(cur,goal);
        assert(!steps.empty());
        for(const auto& p:steps){
            assert(Segment68(cur,p));cur=p;
        }
        assert(cur.X==goal.X&&cur.Y==goal.Y);
        ++routes;
    }
    std::cout<<routes<<" directed walking routes including both spawns checked.\n";
    for(const auto t:{1,2}){
        Drive69::State d;
        assert(Drive69::Go(d,t));
        for(int i=0;i<3600&&d.Target>=0;++i)Drive69::Step(d,1./60,0,0,false,true,2);
        assert(Drive69::Parked(d)==t);
        double x=0,y=0;
        assert(Drive69::Exit(d,x,y));
        FStep68 p{x,y},dest{Drive69::Stops[t].X,t==1?-224.:-2270.};
        assert(Drive69::CanBoard(d,x,y));
        assert(!Walkable(d.X,d.Y,d)&&Walkable(130,-665,d));
        for(auto q:Guide68(p,dest,d)){assert(Segment68(p,q,d));p=q;}
        assert(p.X==dest.X&&p.Y==dest.Y);
    }
    const std::string night=NightPreset;
    assert(Restore(night,int(night.size()),invalid)&&Lines[invalid].Trip==9);
    for(auto n:totals)assert(n>0);
    std::cout<<stations.size()-2<<" stops, "<<visits<<" choices/lines restored and "<<total<<" complete routes.\n";
}
