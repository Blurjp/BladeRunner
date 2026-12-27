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
std::set<Pt> reachable,stations;
int visits=0;
int Walk(int id,const std::string& history)
{
    assert(id>=0&&id<=Start&&history.size()<=100);
    int out=-1;
    assert(Restore(history,int(history.size()),out)&&id==out);
    const auto& a=Lines[id];
    assert(a.Speaker[0]&&a.Words[0]&&a.Mark[0]);
    assert(Pick(id,0)==id&&Pick(id,a.Count+1)==id);
    if(a.Count==0)return 1;
    if(stations.insert({a.X,a.Y}).second){
        assert(Walkable(a.X,a.Y));
        assert(reachable.count({a.X/5*5,a.Y/5*5})>0);
    }
    int paths=0;
    ++visits;
    for(int k=1;k<=a.Count;++k){
        assert(Pick(id,k)<id&&a.Replies[k-1].Label[0]);
        paths+=Walk(Pick(id,k),history+char(48+k));
    }
    return paths;
}
int main()
{
    std::queue<Pt> q;
    q.push({0,-255});
    while(!q.empty()){
        auto p=q.front();q.pop();
        if(!Walkable(p.first,p.second)||!reachable.insert(p).second)continue;
        for(int s:{-5,5}){
            q.push({p.first+s,p.second});q.push({p.first,p.second+s});
        }
    }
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
    int total=Walk(Start,"");
    assert(total==TotalPaths && stations.size()==11);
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
    std::cout<<reachable.size()<<" reachable cells, "<<stations.size()-2<<" stops, "<<visits<<" choices/lines restored and "<<total<<" complete routes.\n";
}
