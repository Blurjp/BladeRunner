// Local metres. x includes the vehicle translation. Guide 6 goes back to
// the city. 7 and 8 are the platforms, 9 to 14 serve Low Water Post,
// 15 to 20 cover Argent Baths, 21 to 27 the tram and The Cameo.
// 28 to 35 run along the fish market. The lower arcade is at y=-4.4.
// 36 to 43 cover the radio booth, passenger ferry and lodge.
// 44 to 51 cover the glassworks, washhouse and their upper bridge.
// 52 to 59 cross the flooded causeway by amphibious bus.
// 60 to 67 cover three island shops, their rear lane and the east gate.
// 68 to 75 extend the waterfront through three floors of Meridian Court.
// 76 to 83 run from the launch steps across to the sail loft.
// 84 to 91 link Rill Baths and the print works on both floors.
const rillStops98=[1161,1217,1175,1204,1161,1194,1188,1217]
const towerStops96=[890,899,920,895,930,899,928,955]
const laneStops95=[802,814,830,842,858,870,822,878]
const laneDoor95=x=>x<822?808:x<850?836:864
const routeHex87=(n,width)=>n.toString(16).padStart(width,'0')
function routeCheck87(data){
    let n=87
    for(let i=0;i<data.length;++i)n=(31*n+data.charCodeAt(i))&65535
    return routeHex87(n,4)
}

class RouteState87 {
    constructor(){this.reset()}
    reset(){
        this.x=.55
        this.z=this.progress=this.speed=this._phase=this._elapsed=0
        this.y=this.height=this.level=this.clock89=this.from89=this.to89=0
        this.gate=this.door=this.tramDoor=1
        this.tramPhase=this.tramSpeed=this.tramClock=0
        this.rail=264
        this.tramRider=false
        this.marketLevel=this.marketHeight=this.marketFrom=this.marketTo=this.marketClock=0
        this.marketGate=this.ferryDoor=1
        this.ferryPhase=this.ferrySpeed=this.ferryClock=0
        this.ferry=449
        this.ferryRider=false
        this.launch=1006
        this.launchDoor=1
        this.launchPhase=this.launchSpeed=this.launchClock=0
        this.launchRider=false
        this.reed=660
        this.reedDoor=1
        this.reedPhase=this.reedSpeed=this.reedClock=0
        this.reedRider=false
        this.escort98=null
        this.rillLevel=this.rillFrom=this.rillTo=0
        this.rillHeight=this.rillClock=0;this.rillGate=1
        this.towerLevel=this.towerFrom=this.towerTo=0
        this.towerHeight=this.towerClock=0;this.towerGate=1;this.westShut=false
        this.worksLevel=0
        this.worksHeight=[0,0]
        this.worksGate=[1,1]
        this.worksFrom=[0,0]
        this.worksTo=[0,0]
        this.worksClock=[0,0]
        this.target=-1
        this.exit=this.wet=this._rider=false
    }
    moving(){return this._phase==1||this._phase==3;}
    tramMoving(){return this.tramPhase==1||this.tramPhase==3;}
    ferryMoving(){return this.ferryPhase==1||this.ferryPhase==3;}
    onFerry(){return this.onboard()&&this.x>421.78&&this.x<=622.78;}
    launchMoving(){return this.launchPhase==1||this.launchPhase==3;}
    launchAboard(){return !this.exit&&this.x>960.78&&this.z>=2.41;}
    launchCall(){
        if(this.exit||this.z>1.23||this.x<=960.78)return false;
        const dx=this.x-(this.x>=1092.22?1096:1006),dz=this.z-.65;
        return dx*dx+dz*dz<=1.69;
    }
    launchUse(){
        if(this.exit||this.launchMoving())return false;
        if(this.launchAboard()){
            if(!this.clear(this.x,this.z))return false;
            this.cancel();this.launchStart(true);
            return true;
        }
        if(!this.launchCall())return false;
        this.cancel();
        if((this.x>=1092.22)!=(this.launchPhase==2))this.launchStart(false);
        return true;
    }
    reedMoving(){return this.reedPhase==1||this.reedPhase==3;}
    reedAboard(){return !this.exit&&this.x>622.78&&this.x<=960.78&&this.z>=2.41;}
    reedCall(){
        if(this.exit||this.z>1.23||this.x<=622.78||this.x>960.78)return false;
        const dx=this.x-(this.x>=746.22?750:660),dz=this.z-.65;
        return dx*dx+dz*dz<=1.69;
    }
    reedUse(){
        if(this.exit||this.reedMoving())return false;
        if(this.reedAboard()){
            if(!this.clear(this.x,this.z))return false;
            this.cancel();this.reedStart(true);
            return true;
        }
        if(!this.reedCall())return false;
        this.cancel();
        if((this.x>=746.22)!=(this.reedPhase==2))this.reedStart(false);
        return true;
    }
    onTram(){return this.onboard()&&this.x>250&&this.x<=421.78;}
    onboard(){return !this.exit&&this.z>1.45+1e-10;}
    // Lift indices are west 0, east 1 and -1 away from both cars.
    // Meridian Court. The city owns the shutter state. Moving it must
    // never leave a visitor trapped between the room and the sidewalk.
    setWestShut(shut){
        this.westShut=shut;
        if(shut&&!this.towerLevel&&Math.abs(this.x-895)<=.78+1e-10&&this.z< -1.23&&this.z> -2.1)
            this.z=this.z< -1.665?-2.1:-1.23;
    }
    // One continuous path between the two counters. Store its distance,
    // not a second simulation of the lift car or a free-form world position.
    startEscort98(step,distance=0){
        if(![15,16,17].includes(step)||!Number.isFinite(distance)||distance<0)return false
        const upper=step===16,points=[[1203.139,-10.824],[1203.139,-9.48],[1193.24,-5.39],[1186.53,-5.39],
          [1186.53,-9.64],[1186.53,-12.84],[1186.53,-9.64],[1186.53,-5.39],[1193.24,-5.39],[1215.668,-9.48],[1215.668,-10.707]]
        if(upper)points.reverse()
        const arc=[0]
        for(let j=1;j<points.length;j++)arc.push(arc[j-1]+Math.hypot(points[j][0]-points[j-1][0],points[j][1]-points[j-1][1]))
        if(distance>=arc[10])return false
        if(distance<arc[5]&&this.rillLevel!==Number(upper))return false
        if(distance>arc[5]&&this.rillLevel===Number(upper)&&distance<arc[6])return false
        this.escort98={step,points,arc,d:distance,from:Number(upper),pace:0}
        return true
    }
    escortPose98(){
        const e=this.escort98
        if(!e)return null
        const {points,arc,d,from,pace}=e
        let i=0
        while(i<9&&arc[i+1]<=d)i++
        const a=points[i],b=points[i+1],u=(d-arc[i])/(arc[i+1]-arc[i])
        const angle=k=>Math.atan2(points[k+1][0]-points[k][0],points[k+1][1]-points[k][1])
        let yaw=angle(i)
        const mix=(to,f)=>yaw+=Math.atan2(Math.sin(to-yaw),Math.cos(to-yaw))*Math.max(0,Math.min(1,f))
        if(i!==4&&i!==5){
            if(i>0)mix(angle(i-1),.5-(d-arc[i])/.84)
            if(i<9)mix(angle(i+1),.5-(arc[i+1]-d)/.84)
        }
        if(d<.65)mix(from?.131:.292,1-d/.65)
        if(Math.abs(d-arc[5])<.85)mix(0,1-Math.abs(d-arc[5])/.85)
        if(arc[10]-d<.75)mix(from?.292:.131,1-(arc[10]-d)/.75)
        return {x:a[0]+u*(b[0]-a[0]),z:a[1]+u*(b[1]-a[1]),yaw,d,pace,
            y:d===arc[5]?this.rillHeight:4.4*(d<arc[5]?from:1-from)}
    }
    escortTick98(dt){
        const e=this.escort98
        if(!e)return false
        const {d,arc,from}=e
        const depart=this.rillFrom===from,closing=this.rillRising()&&this.rillClock===0
        // Hold the car at the open landing while either threshold is occupied.
        const wait=closing&&((depart&&d<arc[5])||(!depart&&d>=arc[5]&&d<arc[6]))
        let end=arc[10]
        if(d<arc[5])end=depart&&(!this.rillRising()||closing)?arc[5]:arc[4]
        if(d===arc[5]&&(depart||(this.rillRising()&&!closing)))end=d
        const current=this.escortPose98()
        const speed=this.target>=0?3.38:2.24+2.18*Math.min(1,Math.hypot(this.x-current.x,this.z-current.z)/4)
        e.d=Math.max(d,Math.min(end,d+speed*dt))
        e.pace=(e.d-d)/dt
        if(e.d>=arc[10])this.escort98=null
        return wait
    }
    rillInside(){return this.z<=-11.55&&Math.abs(this.x-1186)<=1.15+1e-10;}
    rillCall(){return this.z>=-10.12&&Math.hypot(this.x-1186,this.z+9.65)<1.46;}
    rillRising(){return this.rillFrom!=this.rillTo;}
    rillSummon(){
        if(!this.rillCall()||this.rillRising())return false;
        this.cancel();this.rillTo=this.rillLevel;return true;
    }
    rillFloor(dest){
        if(!Number.isInteger(dest))return false;
        if(!this.rillInside()||this.rillRising()||dest<0||dest>1||dest==this.rillLevel)return false;
        this.cancel();this.rillTo=dest;return true;
    }
    rillPose(){
        if(!this.rillRising()){
            this.rillGate=1;this.rillHeight=4.4*this.rillFrom;return;
        }
        this.rillGate=1-this.ease(this.rillClock/.85)+this.ease((this.rillClock-4.35)/.85);
        this.rillHeight=4.4*(this.rillFrom+(this.rillTo-this.rillFrom)*this.ease((this.rillClock-.85)/3.5));
    }
    rillTick(dt){
        this.rillClock+=dt;
        if(this.rillClock>=5.2-1e-10){
            this.rillFrom=this.rillTo;this.rillClock=0;
            if(this.rillInside())this.rillLevel=this.rillFrom;
        }
        this.rillPose();
    }
    // The print shop and the pool each open onto the same lift lobby.
    // Region 3 is a doorway in either partition, never a destination.
    rillRoom(px){
        if(px<=1179.35)return 0;
        if(px>=1192.65)return 2;
        if(px>=1180.65&&px<=1191.35)return 1;
        return 3;
    }
    rillClear(px,pz){
        if(pz>=-1.23)return !this.rillLevel;
        if(px<1156||px>1222)return false;
        if(pz> -2.1)return !this.rillLevel&&Math.min(Math.abs(px-1161),Math.abs(px-1217))<=.78+1e-10;
        if(pz< -10.12){
            if(this.rillFrom!=this.rillLevel)return false;
            const across=Math.abs(px-1186);
            if(pz> -11.55)return !this.rillRising()&&across<=.78+1e-10;
            return pz>=-14&&across<=1.15+1e-10&&(!this.rillRising()||this.rillInside());
        }
        return this.rillRoom(px)!=3||Math.abs(pz+6)<=1.23+1e-10;
    }
    rillHall(tx,tz,budget,finish=false){
        if(this.rillRoom(this.x)==this.rillRoom(tx))return this.walk(tx,tz,budget,finish);
        if(Math.abs(this.z+6)>1.23)this.walk(this.x,-6,budget);
        else this.walk(tx,-6,budget);
        return false;
    }
    rillStep(i,tx,budget){
        const visit=i>=84&&i!=90;
        const dest=visit&&i>=88?1:0;
        const change=dest!=this.rillLevel;
        if(this.rillInside()){
            if(this.rillRising())return;
            if(change){this.rillTo=dest;return;}
            if(Math.abs(this.x-1186)>.78)this.walk(1186,this.z,budget);
            else this.walk(1186,-9.65,budget);
            return;
        }
        if(this.z< -10.12){
            this.walk(1186,change?-12.8:-9.65,budget);
            return;
        }
        const entry=this.x<=1186?1161:1217;
        if(this.z> -2.1){
            this.walk(entry,visit?-3:0,budget);
            return;
        }
        if(change){
            if(this.rillRising()||this.rillFrom!=this.rillLevel||Math.abs(this.x-1186)>.78){
                if(this.rillHall(1186,-9.65,budget)&&!this.rillRising())this.rillTo=this.rillLevel;
            }else this.walk(1186,-12.8,budget);
        }else if(visit)this.rillHall(tx,-9.65,budget,true);
        else if(Math.abs(this.x-entry)>.78)this.rillHall(entry,-3,budget);
        else this.walk(entry,0,budget);
    }
    towerInside(){return this.z<=-11.55&&Math.abs(this.x-943)<=1.15+1e-10;}
    towerCall(){return this.z>=-10.12&&Math.hypot(this.x-943,this.z+9.65)<1.46;}
    towerRising(){return this.towerFrom!=this.towerTo;}
    towerSummon(){
        if(!this.towerCall()||this.towerRising())return false;
        this.cancel();this.towerTo=this.towerLevel;return true;
    }
    towerFloor(dest){
            if(!Number.isInteger(dest))return false;
        if(!this.towerInside()||this.towerRising()||dest<0||dest>2||dest==this.towerLevel)return false;
        this.cancel();this.towerTo=dest;return true;
    }
    towerStair(){
        return this.towerLevel<2&&this.x>903.78&&this.x<918.22&&Math.abs(this.z+7)<=1.23+1e-10;
    }
    towerDuration(){return Math.abs(this.towerTo-this.towerFrom)==2?8.7:5.2;}
    towerPose(){
        if(!this.towerRising()){
            this.towerGate=1;this.towerHeight=4.4*this.towerFrom;return;
        }
        const ride=this.towerDuration()-1.7;
        this.towerGate=1-this.ease(this.towerClock/.85)+this.ease((this.towerClock-.85-ride)/.85);
        this.towerHeight=4.4*(this.towerFrom+(this.towerTo-this.towerFrom)*this.ease((this.towerClock-.85)/ride));
    }
    towerTick(dt){
        this.towerClock+=dt;
        if(this.towerClock>=this.towerDuration()-1e-10){
            this.towerFrom=this.towerTo;this.towerClock=0;
            if(this.towerInside())this.towerLevel=this.towerFrom;
        }
        this.towerPose();
    }
    towerClear(px,pz){
        if(pz>=-1.23)return this.towerLevel==0;
        if(px<888||px>951)return false;
        const across=Math.abs(px-943);
        if(pz> -2.1)return !this.towerLevel&&(across<=.78+1e-10||
            (!this.westShut&&Math.abs(px-895)<=.78+1e-10));
        if(pz< -10.12){
            if(this.towerFrom!=this.towerLevel)return false;
            if(pz> -11.55)return !this.towerRising()&&across<=.78+1e-10;
            return pz>=-14&&across<=1.15+1e-10&&(!this.towerRising()||this.towerInside());
        }
        if(this.towerLevel==2||px<=903.78||px>=918.22||pz<=-8.72||pz>=-5.28)return true;
        if(Math.abs(pz+7)>1.23+1e-10)return false;
        // Only enter the flight at the matching landing. Once on the
        // steps, either direction can cross the half-height boundary.
        return this.towerStair()||this.towerLevel==(px>=911?1:0);
    }
    // Head for the back corridor to get around the stairwell without
    // clipping the rails. Both landings double as approach waypoints.
    towerHall(tx,budget){
        if(this.towerLevel==2)return this.walk(tx,-9.65,budget);
        if(this.z> -8.72){
            if(this.x>903.78&&this.x<918.22)this.walk(tx<911?903:919,this.z,budget);
            else this.walk(this.x,-9.65,budget);
            return false;
        }
        return this.walk(tx,-9.65,budget);
    }
    towerStep(i,tx,budget){
        const visit=i>=69&&i<=74;
        const dest=!visit||i<=70?0:i<=72?1:2;
        const change=dest!=this.towerLevel;
        if(this.towerInside()){
            if(this.towerRising())return;
            if(change){this.towerTo=dest;return;}
            if(Math.abs(this.x-943)>.78)this.walk(943,this.z,budget);
            else this.walk(943,-9.65,budget);
            return;
        }
        if(this.z< -10.12){
            this.walk(943,change?-12.8:-9.65,budget);
            return;
        }
        if(this.z> -2.1){
            this.walk(this.x<920?895:943,visit?-3:0,budget);
            return;
        }
        if(this.towerStair()){
            this.walk(dest?919:903,-7,budget);
            return;
        }
        const stairs=(this.towerLevel==0&&i==71)||(this.towerLevel==1&&dest==0);
        if(stairs){
            const up=this.towerLevel==0;
            const landing=up?903:919;
            if(up?this.x<=903.78:this.x>=918.22){
                if(Math.abs(this.z+7)>.95)this.walk(landing,-7,budget);
                else this.walk(up?919:903,-7,budget);
            }else this.towerHall(landing,budget);
        }else if(change){
            if(this.towerRising()||this.towerFrom!=this.towerLevel||Math.abs(this.x-943)>.78){
                if(this.towerHall(943,budget)&&!this.towerRising())this.towerTo=this.towerLevel;
            }else this.walk(943,-12.8,budget);
        }else if(visit){
            if(this.towerHall(tx,budget))this.cancel();
        }else{
            const entry=this.westShut||i>=75?943:895;
            if(Math.abs(this.x-entry)>.78)this.towerHall(entry,budget);
            else this.walk(entry,0,budget);
        }
    }
    worksInside(){
        if(this.z> -14.64)return -1;
        const k=this.x<584?0:1;
        return Math.abs(this.x-(568+32*k))<=1.15+1e-10?k:-1;
    }
    worksCall(){
        if(this.z< -13.12)return -1;
        const k=this.x<584?0:1;
        return Math.hypot(this.x-(568+32*k),this.z+12.67)<1.46?k:-1;
    }
    worksRising(k){
        return Number.isInteger(k)&&k>=0&&k<2&&this.worksFrom[k]!=this.worksTo[k];
    }
    worksSummon(){
        const k=this.worksCall();
        if(k<0||this.worksRising(k))return false;
        this.cancel();this.worksTo[k]=this.worksLevel;return true;
    }
    worksFloor(dest){
        if(!Number.isInteger(dest))return false;
        const k=this.worksInside();
        if(k<0||this.worksRising(k)||dest<0||dest>1||dest==this.worksLevel)return false;
        this.cancel();this.worksTo[k]=dest;return true;
    }
    marketInside(){
        return this.x>=392.85-1e-10&&this.x<=395.15+1e-10&&this.z<=-17.87;
    }
    marketRamp(){return this.x>=364.75&&this.x<372.4&&this.z< -1.23;}
    marketRising(){return this.marketFrom!=this.marketTo;}
    marketCall(){
        return this.z>=-16.35&&Math.hypot(this.x-394,this.z+15.9)<1.46;
    }
    marketSummon(){
        if(!this.marketCall()||this.marketRising())return false;
        this.cancel();this.marketTo=this.marketLevel;return true;
    }
    marketFloor(dest){
        if(!Number.isInteger(dest))return false;
        if(!this.marketInside()||this.marketRising()||dest<0||dest>1||dest==this.marketLevel)return false;
        this.cancel();this.marketTo=dest;return true;
    }
    rising(){return this.from89!=this.to89;}
    inside(){return this.x>=234.85-1e-10&&this.x<=237.15+1e-10&&this.z<=-12.42+1e-10;}
    atLift(){return !this.inside()&&this.x>212&&this.z>=-11.1&&Math.hypot(this.x-236,this.z+10.45)<1.46;}
    summon(){
        if(!this.atLift()||this.rising())return false;
        this.cancel();this.to89=this.level;return true;
    }
    floor(dest){
        if(!Number.isInteger(dest))return false;
        if(!this.inside()||this.rising()||dest<0||dest>1||dest==this.level)return false;
        this.cancel();this.to89=dest;return true;
    }
    liftPose89(){
        if(!this.rising()){
            this.height=4.4*this.from89;
            this.gate=1.;
        }else{
            const t89=this.ease((this.clock89-.85)/3.5);
            this.height=4.4*(this.from89+(this.to89-this.from89)*t89);
            this.gate=1.-this.ease(this.clock89/.85)+this.ease((this.clock89-4.35)/.85);
        }
        this.y=this.inside()?this.height:4.4*this.level;
    }
    liftTick89(dt){
        if(this.rising()){
            this.clock89+=dt;
            if(this.clock89>=5.2-1e-10){
                this.from89=this.to89;
                this.clock89=0.;
                if(this.inside())this.level=this.from89;
            }
            this.liftPose89();
        }
    }
    clearBath89(px,pz){
        if(pz>=-1.23)return this.level==0;
        if(pz> -2.1)return this.level==0&&Math.abs(px-225)<=.78+1e-10;
        if(pz< -10.9){
            if(pz<=-12.42)return pz>=-14.55&&Math.abs(px-236)<=1.15+1e-10&&
                (this.from89==this.level&&(!this.rising()||this.inside()));
            return Math.abs(px-236)<=.78+1e-10&&!this.rising()&&this.from89==this.level;
        }
        if(px<220.45||px>251.55||(this.inside()&&this.rising()))return false;
        if(Math.abs(px-232)<.32-1e-10||Math.abs(px-244)<.32-1e-10)return Math.abs(pz+6.5)<=1.17+1e-10;
        return true;
    }
    bathStep89(i,budget){
        const visit=i>=16&&i<=20;
        const dest=i==18||i==19?1:0;
        const ride=this.level!=dest;
        if(this.inside()){
            if(this.rising())return;
            if(ride){this.to89=dest;return;}
            if(Math.abs(this.x-236)>.78)this.walk(236,this.z,budget);
            else this.walk(236,-6.5,budget);
            return;
        }
        if(this.z< -10.9){
            this.walk(236,ride?-13.5:-6.5,budget);
            return;
        }
        const gx=ride?236:i==17||i==19?248:i==20?241:225;
        if(Math.abs(this.x-gx)>1e-9){
            if(Math.abs(this.z+6.5)>.00001)this.walk(this.x,-6.5,budget);
            else this.walk(gx,-6.5,budget);
        }else if(ride){
            if(this.rising()||this.from89!=this.level){
                if(this.walk(236,-10.45,budget)&&!this.rising())this.to89=this.level;
            }else this.walk(236,-13.5,budget);
        }else if(visit)this.walk(gx,-10.28,budget,true);
        else this.walk(225,0,budget);
    }
    // Cars may travel empty. Only the lift carrying the visitor controls y.
    worksPose(k){
        if(!this.worksRising(k)){
            this.worksHeight[k]=4.4*this.worksFrom[k];
            this.worksGate[k]=1;
            return;
        }
        const t=this.worksClock[k],u=this.ease((t-.85)/3.5);
        this.worksHeight[k]=4.4*(this.worksFrom[k]+(this.worksTo[k]-this.worksFrom[k])*u);
        this.worksGate[k]=1-this.ease(t/.85)+this.ease((t-4.35)/.85);
    }
    worksTick(k,dt){
        this.worksClock[k]+=dt;
        if(this.worksClock[k]>=5.2-1e-10){
            this.worksFrom[k]=this.worksTo[k];
            this.worksClock[k]=0;
            if(this.worksInside()==k)this.worksLevel=this.worksFrom[k];
        }
        this.worksPose(k);
    }
    worksClear(px,pz){
        if(this.level||this.marketLevel)return false;
        if(pz>=-1.23)return !this.worksLevel;
        if(px<551.35||px>616.65)return false;
        const k=px<584?0:1;
        if(pz> -2.1)return !this.worksLevel&&Math.abs(px-(k?610:558))<=.78+1e-10;
        if(px>575.65&&px<592.35)return this.worksLevel&&pz>=-8.23&&pz<=-5.77;
        if(pz>=-13.12)return true;
        if(this.worksFrom[k]!=this.worksLevel)return false;
        const across=Math.abs(px-(568+32*k));
        if(pz> -14.64)return !this.worksRising(k)&&across<=.78+1e-10;
        return pz>=-16.77&&across<=1.15+1e-10&&(!this.worksRising(k)||this.worksInside()==k);
    }
    worksStep(i,budget){
        const visit=i>=45&&i<=51;
        const dest=i>=49&&i<=51?1:0;
        const wing=i==47||i==48||i==50||i>=52?1:0;
        if(this.x>575.65&&this.x<592.35){
            if(i==49)this.walk(584,-7.76,budget,true);
            else this.walk(wing?593:575,-7,budget);
            return;
        }
        const k=this.x<584?0:1;
        const liftX=568+32*k,entry=k?610:558;
        // Ride up locally, cross the bridge, then take the other car down if needed.
        const cross=this.worksLevel&&visit&&(i==49||k!=wing);
        const ride=!cross&&this.worksLevel!=dest;
        if(this.worksInside()==k){
            if(this.worksRising(k))return;
            if(ride){this.worksTo[k]=dest;return;}
            if(Math.abs(this.x-liftX)>.78)this.walk(liftX,this.z,budget);
            else this.walk(liftX,-12.67,budget);
            return;
        }
        if(this.z< -13.12){
            this.walk(liftX,ride?-15.7:-12.67,budget);
            return;
        }
        if(this.z> -2.1){
            this.walk(entry,visit&&(dest||wing==k)?-3:0,budget);
            return;
        }
        if(ride){
            if(this.worksRising(k)||this.worksFrom[k]!=this.worksLevel||Math.abs(this.x-liftX)>.78){
                if(this.walk(liftX,-12.67,budget)&&!this.worksRising(k))this.worksTo[k]=this.worksLevel;
            }else this.walk(liftX,-15.7,budget);
        }else if(cross){
            if(this.z< -8.23||this.z> -5.77)this.walk(this.x,-7,budget);
            else this.walk(584,-7,budget);
        }else if(visit&&wing==k){
            const counter=i==46?573:i==48?595:k?614:554;
            this.walk(counter,-12.65,budget,true);
        }else if(Math.abs(this.x-entry)>.78)this.walk(entry,-2.5,budget);
        else this.walk(entry,0,budget);
    }
    syncFeet(){
        if(this.x>1148.78){
            this.y=this.rillInside()?this.rillHeight:4.4*this.rillLevel
            return
        }
        if(this.x>882.78){
            if(this.towerStair()){
                this.towerLevel=this.x>=911?1:0
                this.y=4.4*Math.max(0,Math.min(1,(this.x-904)/14))
            }else this.y=this.towerInside()?this.towerHeight:4.4*this.towerLevel
            return
        }
        if(this.x>544.78){
            const k=this.worksInside();
            this.y=k<0?4.4*this.worksLevel:this.worksHeight[k];
            return;
        }
        if(this.marketRamp()){
            this.marketLevel=this.z<=-14.65?1:0;
            this.y=-4.4*Math.max(0,Math.min(1,(-this.z-1.45)/13.2));
        }else if(this.marketInside())this.y=this.marketHeight;
        else if(this.marketLevel)this.y=-4.4;
        else this.y=this.inside()?this.height:4.4*this.level;
    }
    marketPose(){
        if(!this.marketRising()){
            this.marketHeight=-4.4*this.marketFrom;
            this.marketGate=1;
            return;
        }
        const u=this.ease((this.marketClock-.85)/3.5);
        this.marketHeight=-4.4*(this.marketFrom+(this.marketTo-this.marketFrom)*u);
        this.marketGate=1-this.ease(this.marketClock/.85)+this.ease((this.marketClock-4.35)/.85);
    }
    marketTick(dt){
        this.marketClock+=dt;
        if(this.marketClock>=5.2-1e-10){
            this.marketFrom=this.marketTo;
            this.marketClock=0;
            if(this.marketInside())this.marketLevel=this.marketFrom;
        }
        this.marketPose();
    }
    marketClear(px,pz){
        if(this.level)return false;
        if(pz>=-1.23)return !this.marketLevel;
        if(px>=364.75&&px<=367.25)return pz>=-16.39;
        if(px>367.25&&px<=372.5&&this.marketLevel&&pz>=-16.39&&pz<=-14.71)return true;
        if(px<372.4||px>415.6)return false;
        if(pz> -2.1)return !this.marketLevel&&Math.abs(px-380)<=.78+1e-10;
        if(pz>=-16.35)return true;
        if(this.marketFrom!=this.marketLevel)return false;
        if(pz> -17.87)return !this.marketRising()&&Math.abs(px-394)<=.78+1e-10;
        return pz>=-20&&Math.abs(px-394)<=1.15+1e-10&&(!this.marketRising()||this.marketInside());
    }
    marketStep(i,budget){
        const visit=i>=29&&i<=34;
        const dest=i>=31&&i<=34?1:0;
        const ride=this.marketLevel!=dest;
        // Stay on the ramp on handover. Choose the useful end of it.
        if(this.marketRamp()){
            if(!dest){
                if(this.x>367.25)this.walk(366,-15.55,budget);
                else this.walk(366,0,budget);
            }else if(this.z> -14.71||this.z< -16.35)this.walk(this.x,-15.55,budget);
            else this.walk(374,-15.55,budget);
            return;
        }
        if(this.x<=372.5&&this.z< -16.35){
            this.walk(this.x,-15.55,budget);
            return;
        }
        if(this.marketInside()){
            if(this.marketRising())return;
            if(ride){this.marketTo=dest;return;}
            if(Math.abs(this.x-394)>.78)this.walk(394,this.z,budget);
            else this.walk(394,-15.9,budget);
            return;
        }
        if(this.z< -16.35){
            this.walk(394,ride?-19:-15.9,budget);
            return;
        }
        if(this.z> -2.1){
            this.walk(380,visit?-3:0,budget);
            return;
        }
        if(ride){
            if(this.marketRising()||this.marketFrom!=this.marketLevel||Math.abs(this.x-394)>.78){
                if(this.walk(394,-15.9,budget)&&!this.marketRising())this.marketTo=this.marketLevel;
            }else this.walk(394,-19,budget);
        }else if(visit){
            const counter=i==30?407:i==32?387:i==33?402:i==34?410:380;
            this.walk(counter,-15.95,budget,true);
        }else if(Math.abs(this.x-380)>.78)this.walk(380,-2.5,budget);
        else this.walk(380,0,budget);
    }
    station(){
        if(this.exit)return -1;
        if(this.launchAboard()){
            if(this.closeTo(this.launch-4,4.95))return 79;
            if(this.closeTo(this.launch+4,4.95))return 80;
        }else if(this.reedAboard()){
            if(this.closeTo(this.reed-4,4.95))return 55;
            if(this.closeTo(this.reed+4,4.95))return 56;
        }else if(this.onFerry()){
            if(this.closeTo(this.ferry-4,4.95))return 39;
            if(this.closeTo(this.ferry+4,4.95))return 40;
        }else if(this.onTram()){
            if(this.closeTo(this.rail-3,2.95))return 22;
            if(this.closeTo(this.rail+3,2.95))return 23;
        }else if(this.onboard()){
            if(this.closeTo(this.centre()-3,2.95))return 1;
            if(this.closeTo(this.centre()+3,2.95))return 2;
        }else{
            if(this.closeTo(9,-8.65))return 0;
            if(this.closeTo(135,-8.65))return 3;
            if(this.closeTo(153,-8.65))return 4;
            if(this.closeTo(162,0))return 5;
            if(this.closeTo(170,0))return 9;
            if(this.closeTo(178,0))return 10;
            if(this.closeTo(201,0))return 11;
            if(this.closeTo(185,-14.65))return 12;
            if(this.closeTo(196,-14.65))return 13;
            if(this.closeTo(208,0))return 14;
            if(this.closeTo(216,0))return 15;
            if(this.closeTo(225,-10.28))return this.level?18:16;
            if(this.closeTo(248,-10.28))return this.level?19:17;
            if(!this.level&&this.closeTo(241,-10.28))return 20;
            if(this.closeTo(261,0))return 21;
            if(this.closeTo(303,0))return 24;
            if(this.closeTo(336,-9.65))return 25;
            if(this.closeTo(350,-9.65))return 26;
            if(this.closeTo(356,0))return 27;
            if(this.closeTo(361,0))return 28;
            if(this.closeTo(380,-15.95))return this.marketLevel?31:29;
            if(!this.marketLevel&&this.closeTo(407,-15.95))return 30;
            if(this.marketLevel&&this.closeTo(387,-15.95))return 32;
            if(this.marketLevel&&this.closeTo(402,-15.95))return 33;
            if(this.marketLevel&&this.closeTo(410,-15.95))return 34;
            if(this.closeTo(419,0))return 35;
            if(this.closeTo(424,0))return 36;
            if(this.closeTo(429,-9.65))return 37;
            if(this.closeTo(439,-9.65))return 38;
            if(this.closeTo(517,0))return 41;
            if(this.closeTo(524,-9.65))return 42;
            if(this.closeTo(537,-9.65))return 43;
            if(this.closeTo(548,0))return 44;
            if(this.closeTo(554,-12.65))return this.worksLevel?51:45;
            if(!this.worksLevel&&this.closeTo(573,-12.65))return 46;
            if(this.closeTo(614,-12.65))return this.worksLevel?50:47;
            if(!this.worksLevel&&this.closeTo(595,-12.65))return 48;
            if(this.worksLevel&&this.closeTo(584,-7.76))return 49;
            if(this.closeTo(625,0))return 52;
            if(this.closeTo(638,-9.65))return 53;
            if(this.closeTo(650,-9.65))return 54;
            if(this.closeTo(755,0))return 57;
            if(this.closeTo(766,-9.65))return 58;
            if(this.closeTo(782,-9.65))return 59;
            if(this.x>1148.78){
                for(let k=0;k<8;++k){
                    const deck=k>=4&&k!==6?1:0
                    if(this.rillLevel===deck&&this.closeTo(rillStops98[k],k===6?0:-9.65))return 84+k
                }
                return -1
            }
            if(this.x>960.78){
                if(this.closeTo(968,0))return 76;
                if(this.closeTo(984,0))return 77;
                if(this.closeTo(1000,0))return 78;
                if(this.closeTo(1106,-9.65))return 81;
                if(this.closeTo(1123,-9.65))return 82;
                if(this.closeTo(1140,-9.65))return 83;
                return -1;
            }
            if(this.x>882.78)for(let i=0;i<8;++i){
                const floor=i===0||i===7||i<=2?0:i<=4?1:2
                if(this.towerLevel===floor&&this.closeTo(towerStops96[i],i===0||i===7?0:-9.65))return 68+i
            }
            if(this.x>792.78)for(let i=0;i<laneStops95.length;++i)
                if(this.closeTo(laneStops95[i],i<6?-9.65:0))return 60+i;
        }
        return -1;
    }
    guide(i){
        if(this.exit||!Number.isInteger(i)||i<0||i>91)return false;
        this.target=i;
        return true;
    }
    cancel(){this.target=-1;}
    depart(){
        if(this.x>960.78)return this.launchAboard()&&this.launchUse();
        if(this.x>622.78)return this.reedAboard()&&this.reedUse();
        if(this.exit||this.z<2.41||!this.clear(this.x,this.z)||(this.onFerry()?this.ferryMoving():this.onTram()?this.tramMoving():this.moving()))return false;
        this.cancel();
        if(this.onFerry())this.ferryStart(true);
        else if(this.onTram())this.tramStart(true);
        else this.start(true);
        return true;
    }
    call(){
        if(this.x>960.78)return this.launchCall()&&this.launchUse();
        if(this.x>622.78)return this.reedCall()&&this.reedUse();
        if(this.x>421.78){
            const island=this.x>=510;
            const berth=this.x-(island?513:449),edge=this.z-.65;
            if(this.exit||this.ferryMoving()||this.z>1.23||berth*berth+edge*edge>1.69)return false;
            this.cancel();
            if(island!=(this.ferryPhase==2))this.ferryStart(false);
            return true;
        }
        if(this.x>250){
            const railGap=this.x-(this.x>304?344:264),edge=this.z-.65;
            if(this.exit||this.tramMoving()||this.z>1.23||railGap*railGap+edge*edge>1.69)return false;
            this.cancel();
            if((this.x>304)!=(this.tramPhase==2))this.tramStart(false);
            return true;
        }
        const dx=this.x-(this.x>81?153:9),dz=this.z-.65;
        if(this.exit||this.moving()||this.z>1.23||dx*dx+dz*dz>1.69)return false;
        this.cancel();
        if((this.x>81)!=(this._phase==2))this.start(false);
        return true;
    }

    // dx,dz are this frame's displacement, in metres.
    tick(dt,dx=0,dz=0){
        if(this.exit)return;
        this.z=this.shelter(this.x,this.z);
        if(!(dt>0)||!Number.isFinite(dt)||!Number.isFinite(dx)||
           !Number.isFinite(dz)||Math.abs(dx)+Math.abs(dz)>512)return;
        dt=Math.min(dt,120);
        const manual=dx!=0||dz!=0;
        if(manual)this.cancel();
        const steps=Math.max(1,Math.ceil(dt/.04),Math.ceil((Math.abs(dx)+Math.abs(dz))/.025));
        const h=dt/steps;
        for(let j=0;j<steps&&!this.exit;++j){
            this.liftTick89(h);
            const holdRill=this.escortTick98(h)
            if(this.rillRising()&&!holdRill)this.rillTick(h);
            if(this.towerRising())this.towerTick(h);
            if(this.marketRising())this.marketTick(h);
            for(let k=0;k<2;++k)if(this.worksRising(k))this.worksTick(k,h);
            if(this.target>=0)this.direct(2.8*h);
            else if(manual){
                const nx=Math.max(0,this.x+dx/steps);
                if(this.clear(nx,this.z))this.x=nx;
                if(this.clear(this.x,this.z+dz/steps))this.z+=dz/steps;
            }
            this.syncFeet();
            if(this.x<=1e-10){this.x=0;this.exit=true;this.cancel();}
            if(this.launchMoving())this.launchTick(h);
            if(this.reedMoving())this.reedTick(h);
            if(this.ferryMoving())this.ferryTick(h);
            if(this.tramMoving())this.tramTick(h);
            if(this.moving()){
                const offset=this.x-this.centre();
                const carried=this._rider;
                this._elapsed+=h;
                if(this._elapsed>=21.8-1e-10){
                    this._phase=this._phase==1?2:0;
                    this._elapsed=0;this._rider=false;
                }
                this.pose();
                if(carried)this.x=this.centre()+offset;
            }
        }
    }

    // Weather belongs to the city and is applied before load(). Rider
    // feet are stored in deck space. Omit trailing zeroed transport
    // sections, so old 25, 33, 41, 49, 57 and 72 byte saves round trip unchanged.
    save(){
        if(!this.valid())return ''
        const px=this.launchRider?this.x-this.launch+7:this.reedRider?this.x-this.reed+7:this.ferryRider?this.x-this.ferry+7:this.tramRider?this.x-this.rail+6:this._rider?this.x-this.centre()+5:this.x
        const x=Math.max(this.exit?0:1,Math.floor(px*10000+.5))
        const post=this.x>=164-.00005
        const z=Math.floor((this.shelter(this.x,this.z)+(post?20:10))*10000+.5)
        const t=Math.min(2179999,Math.floor(this._elapsed*100000+.5))
        let data=(post?'p':'r')+this._phase+Number(this._rider)+Number(this.exit)+
            routeHex87(x,6)+routeHex87(z,5)+routeHex87(t,6)
        // Quantize the ramp level using the serialized foot position.
        const deck=this.marketRamp()?Number(z<=53500):this.marketLevel
        const floor=this.towerStair()?Number(x>=9110000):this.towerLevel
        const rill=this.rillLevel||this.rillFrom||this.rillTo
        const tower=rill||this.launchPhase||floor||this.towerFrom||this.towerTo
        const works=tower||this.worksLevel||this.worksFrom[0]||this.worksTo[0]||this.worksFrom[1]||this.worksTo[1]||this.reedPhase
        const market=deck||this.marketFrom||this.marketTo||this.ferryPhase||works
        if(this.level||this.from89||this.to89||this.tramPhase||market)data+=String(this.level)+this.from89+this.to89+
            routeHex87(Math.min(519999,Math.floor(this.clock89*100000+.5)),5)
        if(this.tramPhase||market)data+=String(this.tramPhase)+Number(this.tramRider)+
            routeHex87(Math.min(1579999,Math.floor(this.tramClock*100000+.5)),6)
        if(market)data+=String(deck)+this.marketFrom+this.marketTo+
            routeHex87(Math.min(519999,Math.floor(this.marketClock*100000+.5)),5)
        if(this.ferryPhase||works)data+=String(this.ferryPhase)+Number(this.ferryRider)+
            routeHex87(Math.min(1779999,Math.floor(this.ferryClock*100000+.5)),6)
        if(works){
            data+=String(this.worksLevel)
            for(let k=0;k<2;++k)data+=String(this.worksFrom[k])+this.worksTo[k]+
                routeHex87(Math.min(519999,Math.floor(this.worksClock[k]*100000+.5)),5)
        }
        if(this.reedPhase||tower)data+=String(this.reedPhase)+Number(this.reedRider)+
            routeHex87(Math.min(2179999,Math.floor(this.reedClock*100000+.5)),6)
        if(tower)data+=String(floor)+this.towerFrom+this.towerTo+
            routeHex87(Math.min(this.towerDuration()>6?869999:519999,Math.floor(this.towerClock*100000+.5)),5)
        if(this.launchPhase||rill)data+=String(this.launchPhase)+Number(this.launchRider)+
            routeHex87(Math.min(2179999,Math.floor(this.launchClock*100000+.5)),6)
        if(rill)data+=String(this.rillLevel)+this.rillFrom+this.rillTo+
            routeHex87(Math.min(519999,Math.floor(this.rillClock*100000+.5)),5)
        return data+routeCheck87(data)
    }
    load(s){
        if(typeof s!=='string'||![25,33,41,49,57,72,80,88,96,104].includes(s.length)||
           !/^[rp][0-3][01]{2}[0-9a-f]+$/.test(s)||
           (s.length>=33&&!/^[01]{3}$/.test(s.slice(21,24)))||
           (s.length>=41&&!/^[0-3][01]$/.test(s.slice(29,31)))||
           (s.length>=49&&!/^[01]{3}$/.test(s.slice(37,40)))||
           (s.length>=57&&!/^[0-3][01]$/.test(s.slice(45,47)))||
           (s.length>=80&&(!/^[0-3][01]$/.test(s.slice(68,70))||(s.length===80&&s[68]==='0')))||
           (s.length>=88&&(!/^[0-2]{3}$/.test(s.slice(76,79))||(s.length===88&&s.slice(76,79)==='000')))||
           (s.length>=96&&(!/^[0-3][01]$/.test(s.slice(84,86))||(s.length===96&&s[84]==='0')))||
           (s.length===104&&(!/^[01]{3}$/.test(s.slice(92,95))||s.slice(92,95)==='000'))||
           (s.length>=72&&(!/^[01]{3}$/.test(s.slice(53,56))||!/^[01]{2}$/.test(s.slice(61,63))))||
           routeCheck87(s.slice(0,-4))!==s.slice(-4))return false
        const r=new RouteState87()
        r.wet=this.wet
        r._phase=Number(s[1])
        r._rider=s[2]==='1'
        r.exit=s[3]==='1'
        r._elapsed=parseInt(s.slice(15,21),16)/100000
        r.pose()
        if(s.length>=41){
            if(s.length===41&&s[29]==='0')return false
            r.tramPhase=Number(s[29]);r.tramRider=s[30]==='1'
            r.tramClock=parseInt(s.slice(31,37),16)/100000
            r.tramPose()
        }
        if(s.length>=57){
            if(s.length===57&&s[45]==='0')return false
            r.ferryPhase=Number(s[45]);r.ferryRider=s[46]==='1'
            r.ferryClock=parseInt(s.slice(47,53),16)/100000
            r.ferryPose()
        }
        if(s.length>=80){
            r.reedPhase=Number(s[68]);r.reedRider=s[69]==='1'
            r.reedClock=parseInt(s.slice(70,76),16)/100000
            r.reedPose()
        }
        if(s.length>=96){
            r.launchPhase=Number(s[84]);r.launchRider=s[85]==='1'
            r.launchClock=parseInt(s.slice(86,92),16)/100000
            r.launchPose()
        }
        r.x=parseInt(s.slice(4,10),16)/10000+(r.launchRider?r.launch-7:r.reedRider?r.reed-7:r.ferryRider?r.ferry-7:r.tramRider?r.rail-6:r._rider?r.centre()-5:0)
        const post=s[0]==='p'
        if(post!==(r.x>=164))return false
        r.z=(parseInt(s.slice(10,15),16)-(post?200000:100000))/10000
        if(s.length>=33){
            r.level=Number(s[21]);r.from89=Number(s[22]);r.to89=Number(s[23])
            r.clock89=parseInt(s.slice(24,29),16)/100000
            if(s.length===33&&!r.level&&!r.from89&&!r.to89)return false
            r.liftPose89()
        }
        if(s.length>=49){
            r.marketLevel=Number(s[37]);r.marketFrom=Number(s[38]);r.marketTo=Number(s[39])
            r.marketClock=parseInt(s.slice(40,45),16)/100000
            if(s.length===49&&!r.marketLevel&&!r.marketFrom&&!r.marketTo)return false
            r.marketPose()
        }
        if(s.length>=72){
            r.worksLevel=Number(s[53])
            for(let k=0;k<2;++k){
                const base=54+7*k
                r.worksFrom[k]=Number(s[base]);r.worksTo[k]=Number(s[base+1])
                r.worksClock[k]=parseInt(s.slice(base+2,base+7),16)/100000
                r.worksPose(k)
            }
            if(s.length===72&&!r.worksLevel&&!r.worksFrom[0]&&!r.worksTo[0]&&!r.worksFrom[1]&&!r.worksTo[1])return false
        }
        if(s.length>=88){
            r.towerLevel=Number(s[76]);r.towerFrom=Number(s[77]);r.towerTo=Number(s[78])
            r.towerClock=parseInt(s.slice(79,84),16)/100000
            r.towerPose()
        }
        if(s.length===104){
            r.rillLevel=Number(s[92]);r.rillFrom=Number(s[93]);r.rillTo=Number(s[94])
            r.rillClock=parseInt(s.slice(95,100),16)/100000
            r.rillPose()
        }
        if(!r.valid())return false
        r.setWestShut(this.westShut)
        r.syncFeet()
        r.z=r.shelter(r.x,r.z)
        Object.assign(this,r)
        return true
    }

    centre(){return 9+144*this.progress;}
    closeTo(px,pz){
        const dx=this.x-px,dz=this.z-pz;
        return dx*dx+dz*dz<=.72*.72;
    }
    shelter(px,pz){
        return this.wet&&px>54.78&&px<100.22&&pz>=-1.23&&pz<.22? .22:pz;
    }
    room(px){return px<72?9:px<144?135:153;}
    clear(px,pz){
        if(!Number.isFinite(px)||!Number.isFinite(pz)||px<0||px>1236.78)return false;
        if(pz>1.23){
            if(px>960.78){
                if(this.launchMoving()&&!this.launchRider)return false;
                const span=Math.abs(px-this.launch);
                if(pz<2.41)return !this.launchMoving()&&span<=.78+1e-10;
                return span<=6.28+1e-10&&pz<=5.49;
            }
            if(px>622.78){
                if(this.reedMoving()&&!this.reedRider)return false;
                const span=Math.abs(px-this.reed);
                if(pz<2.41)return !this.reedMoving()&&span<=.78+1e-10;
                return span<=6.28+1e-10&&pz<=5.49;
            }
            if(px>421.78){
                if(this.ferryMoving()&&!this.ferryRider)return false;
                const span=Math.abs(px-this.ferry);
                if(pz<2.41)return !this.ferryMoving()&&span<=.78+1e-10;
                return span<=6.28+1e-10&&pz<=5.49;
            }
            if(px>250){
                if(this.tramMoving()&&!this.tramRider)return false;
                const side=Math.abs(px-this.rail);
                if(pz<2.41)return !this.tramMoving()&&side<=.78+1e-10;
                return side<=5.28+1e-10&&pz<=3.49;
            }
            if(this.moving()&&!this._rider)return false;
            const d=Math.abs(px-this.centre());
            if(pz<2.41)return !this.moving()&&d<=.78+1e-10;
            return d<=4.78+1e-10&&pz<=3.49;
        }
        if(this._rider||this.tramRider||this.ferryRider||this.reedRider||this.launchRider)return false;
        if(px>622.78){
            if(this.level||this.marketLevel||this.worksLevel||(px>663.78&&px<746.22))return false;
            if(px>960.78){
                if(this.towerLevel||(px>1009.78&&px<1092.22))return false;
                if(px>1148.78)return this.rillClear(px,pz);
                if(pz>=-1.23)return true;
                if(px<1103||px>1144||pz< -12.5)return false;
                const left=Math.abs(px-1106),right=Math.abs(px-1140);
                if(pz> -2.1)return Math.min(left,right)<=.78+1e-10;
                // The three workstations occupy the rear recesses.
                return pz>=-10.12||Math.min(left,right,Math.abs(px-1123))>=2.2-1e-10;
            }
            if(px>882.78)return this.towerClear(px,pz);
            if(pz>=-1.23)return true;
            if(px>792.78){
                if(pz<=-13.8)return pz>=-16.2&&px>=797.65&&px<=874.35;
                const jamb=pz> -2.1||pz< -10.12;
                return Math.abs(px-laneDoor95(px))<=(jamb?.78:10.35)+1e-10;
            }
            const tide=px>=746.22;
            if(pz> -2.1)return Math.abs(px-(tide?774:634))<=.78+1e-10;
            return pz>=-10.12&&(tide?(px>=761.35&&px<=786.65):(px>=628.35&&px<=653.65));
        }
        if(px>544.78)return this.worksClear(px,pz);
        if(px>421.78){
            if(this.level||this.marketLevel||(px>452&&px<510))return false;
            if(pz>=-1.23)return true;
            const island=px>=510;
            if(pz> -2.1)return Math.abs(px-(island?530:434))<=.78+1e-10;
            return pz>=-10.12&&(island?(px>=520.35&&px<=540.65):(px>=425.35&&px<=442.65));
        }
        if(px>=358)return this.marketClear(px,pz);
        if(px>=258){
            if(this.level)return false;
            if(pz>=-1.23)return true;
            if(pz> -2.1)return Math.abs(px-343)<=.78+1e-10;
            return px>=330.35&&px<=355.65&&pz>=-10.12;
        }
        if(px>=212)return this.clearBath89(px,pz);
        if(pz>=-1.23)return pz==this.shelter(px,pz);
        if(px>=164){
            if(pz<=-9.22)return pz>=-15.24&&px>=172.22&&px<=206.78;
            const west=Math.abs(px-178)<=.78+1e-10;
            // Let visitors caught by the flood finish their crossing.
            if(west&&this.wet&&(this.z>=-1.23||this.z<=-9.22))return false;
            return west||Math.abs(px-201)<=.78+1e-10;
        }
        return pz>=-9.18&&Math.abs(px-this.room(px))<=(pz>-1.67? .78:5.78)+1e-10;
    }
    valid(){
        if(!Number.isInteger(this.rillLevel)||!Number.isInteger(this.rillFrom)||!Number.isInteger(this.rillTo)||
           this.rillLevel<0||this.rillLevel>1||this.rillFrom<0||this.rillFrom>1||this.rillTo<0||this.rillTo>1)return false
        if(this.rillLevel&&(this.x<1156||this.x>1222||this.z> -2.1))return false
        if(this.rillRising()?!(this.rillClock>=0&&this.rillClock<5.2):this.rillClock!==0)return false
        if(!Number.isInteger(this.towerLevel)||!Number.isInteger(this.towerFrom)||!Number.isInteger(this.towerTo)||
           this.towerLevel<0||this.towerLevel>2||this.towerFrom<0||this.towerFrom>2||this.towerTo<0||this.towerTo>2)return false
        if(this.towerLevel&&(this.x<888||this.z> -2.1))return false
        if(this.towerStair()&&this.towerLevel!==(this.x>=911?1:0))return false
        if(this.towerRising()?!(this.towerClock>=0&&this.towerClock<this.towerDuration()):this.towerClock!==0)return false
        if(this.worksLevel&&(this.x<=544.78||this.z> -2.1))return false;
        for(let k=0;k<2;++k){
            if(this.worksRising(k)?this.worksClock[k]<0||this.worksClock[k]>=5.2:this.worksClock[k]!=0)return false;
        }
        if(this.marketLevel&&(this.x<364.75||this.z>=-1.23))return false;
        if(this.marketRamp()&&this.marketLevel!=(this.z<=-14.65?1:0))return false;
        if(this.marketRising()?this.marketClock<0||this.marketClock>=5.2:this.marketClock!=0)return false;
        if(this.level&&(this.x<212||this.z> -2.1))return false;
        if(this.rising()?this.clock89<0||this.clock89>=5.2:this.clock89!=0)return false;
        if(this._phase<0||this._phase>3||this.exit!=(this.x==0)||!this.clear(this.x,this.shelter(this.x,this.z)))return false;
        if(this.launchPhase<0||this.launchPhase>3)return false;
        if(this.launchMoving()){
            if(!(this.launchClock>=0&&this.launchClock<21.8)||this.launchRider!=this.launchAboard())return false;
        }else if(this.launchRider||this.launchClock!=0)return false;
        if(this.reedPhase<0||this.reedPhase>3)return false;
        if(this.reedMoving()){
            if(!(this.reedClock>=0&&this.reedClock<21.8)||this.reedRider!=this.reedAboard())return false;
        }else if(this.reedRider||this.reedClock!=0)return false;
        if(this.ferryPhase<0||this.ferryPhase>3)return false;
        if(this.ferryMoving()){
            if(!(this.ferryClock>=0&&this.ferryClock<17.8)||this.ferryRider!=(this.z>=2.41&&this.x>421.78&&this.x<=622.78))return false;
        }else if(this.ferryRider||this.ferryClock!=0)return false;
        if(this.tramPhase<0||this.tramPhase>3)return false;
        if(this.tramMoving()){
            if(!(this.tramClock>=0&&this.tramClock<15.8)||this.tramRider!=(this.z>=2.41&&this.x>250&&this.x<=421.78))return false;
        }else if(this.tramRider||this.tramClock!=0)return false;
        if(!this.moving())return !this._rider&&this._elapsed==0;
        return this._elapsed>=0&&this._elapsed<21.8&&this._rider==(this.z>=2.41&&this.x<=250);
    }
    ease(v){
        if(v<=0)return 0;
        if(v>=1)return 1;
        return Math.min(1,v*v*v*(10+v*(6*v-15)));
    }
    pose(){
        if(!this.moving()){
            this.progress=this._phase==2?1:0;this.door=1;this.speed=0;return;
        }
        const u=Math.min(1,Math.max(0,(this._elapsed-.9)/20));
        this.progress=this._phase==1?this.ease(u):1-this.ease(u);
        this.speed=Math.min(1,16*u*u*(1-u)*(1-u));
        this.door=1-this.ease(this._elapsed/.9)+this.ease((this._elapsed-20.9)/.9);
    }
    start(occupied){
        this._phase=this._phase==0?1:3;
        this._elapsed=0;this._rider=occupied;
        this.pose();
    }
    // The tram runs independently of both the bath lift and the bus.
    tramPose(){
        if(!this.tramMoving()){
            this.rail=this.tramPhase==2?344:264;this.tramDoor=1;this.tramSpeed=0;return;
        }
        const u=Math.min(1,Math.max(0,(this.tramClock-.9)/14));
        this.rail=264+80*(this.tramPhase==1?this.ease(u):1-this.ease(u));
        this.tramSpeed=Math.min(1,16*u*u*(1-u)*(1-u));
        this.tramDoor=1-this.ease(this.tramClock/.9)+this.ease((this.tramClock-14.9)/.9);
    }
    tramStart(occupied){
        this.tramPhase=this.tramPhase==0?1:3;
        this.tramClock=0;this.tramRider=occupied;
        this.tramPose();
    }
    tramTick(dt){
        const across=this.x-this.rail;
        const riding=this.tramRider;
        this.tramClock+=dt;
        if(this.tramClock>=15.8-1e-10){
            this.tramPhase=this.tramPhase==1?2:0;
            this.tramClock=0;this.tramRider=false;
        }
        this.tramPose();
        if(riding)this.x=this.rail+across;
    }
    // The ferry crosses open water. Both banks have a calling point.
    ferryPose(){
        if(!this.ferryMoving()){
            this.ferry=this.ferryPhase==2?513:449;this.ferryDoor=1;this.ferrySpeed=0;return;
        }
        const u=Math.min(1,Math.max(0,(this.ferryClock-.9)/16));
        this.ferry=449+64*(this.ferryPhase==1?this.ease(u):1-this.ease(u));
        this.ferrySpeed=Math.min(1,16*u*u*(1-u)*(1-u));
        this.ferryDoor=1-this.ease(this.ferryClock/.9)+this.ease((this.ferryClock-16.9)/.9);
    }
    ferryStart(occupied){
        this.ferryPhase=this.ferryPhase==0?1:3;
        this.ferryClock=0;this.ferryRider=occupied;
        this.ferryPose();
    }
    ferryTick(dt){
        const across=this.x-this.ferry;
        const riding=this.ferryRider;
        this.ferryClock+=dt;
        if(this.ferryClock>=17.8-1e-10){
            this.ferryPhase=this.ferryPhase==1?2:0;
            this.ferryClock=0;this.ferryRider=false;
        }
        this.ferryPose();
        if(riding)this.x=this.ferry+across;
    }
    // At the causeway the amphibious bus is the only path over water.
    launchPose(){
        if(!this.launchMoving()){
            this.launch=this.launchPhase==2?1096:1006;this.launchDoor=1;this.launchSpeed=0;return;
        }
        const u=Math.min(1,Math.max(0,(this.launchClock-.9)/20));
        this.launch=1006+90*(this.launchPhase==1?this.ease(u):1-this.ease(u));
        this.launchSpeed=Math.min(1,16*u*u*(1-u)*(1-u));
        this.launchDoor=1-this.ease(this.launchClock/.9)+this.ease((this.launchClock-20.9)/.9);
    }
    launchStart(occupied){
        this.launchPhase=this.launchPhase==0?1:3;
        this.launchClock=0;this.launchRider=occupied;
        this.launchPose();
    }
    launchTick(dt){
        const across=this.x-this.launch;
        const riding=this.launchRider;
        this.launchClock+=dt;
        if(this.launchClock>=21.8-1e-10){
            this.launchPhase=this.launchPhase==1?2:0;
            this.launchClock=0;this.launchRider=false;
        }
        this.launchPose();
        if(riding)this.x=this.launch+across;
    }
    reedPose(){
        if(!this.reedMoving()){
            this.reed=this.reedPhase==2?750:660;this.reedDoor=1;this.reedSpeed=0;return;
        }
        const u=Math.min(1,Math.max(0,(this.reedClock-.9)/20));
        this.reed=660+90*(this.reedPhase==1?this.ease(u):1-this.ease(u));
        this.reedSpeed=Math.min(1,16*u*u*(1-u)*(1-u));
        this.reedDoor=1-this.ease(this.reedClock/.9)+this.ease((this.reedClock-20.9)/.9);
    }
    reedStart(occupied){
        this.reedPhase=this.reedPhase==0?1:3;
        this.reedClock=0;this.reedRider=occupied;
        this.reedPose();
    }
    reedTick(dt){
        const across=this.x-this.reed;
        const riding=this.reedRider;
        this.reedClock+=dt;
        if(this.reedClock>=21.8-1e-10){
            this.reedPhase=this.reedPhase==1?2:0;
            this.reedClock=0;this.reedRider=false;
        }
        this.reedPose();
        if(riding)this.x=this.reed+across;
    }
    walk(tx,tz,budget,finish=false){
        const dx=tx-this.x,dz=tz-this.z,gap=Math.hypot(dx,dz);
        if(gap<=budget){
            this.x=tx;this.z=tz;
            if(finish)this.cancel();
            return true;
        }
        this.x+=dx*(budget/gap);this.z+=dz*(budget/gap);
        return false;
    }
    // The covered lane links the three back doors. Derive the path from
    // the current position so a manual detour or reload needs no waypoint.
    laneStep(shop,tx,budget){
        const door=laneDoor95(this.x),next=laneDoor95(tx)
        if(this.z<=-13.8){
            const via=tx===822&&this.x<822?808:next
            if(Math.abs(this.x-via)>.78)this.walk(via,-15,budget)
            else this.walk(via,-9.65,budget)
        }else if(this.z< -10.12){
            this.walk(door,shop&&next!==door?-15:-9.65,budget)
        }else if(this.z> -2.1){
            this.walk(door,shop&&next===door?-3:0,budget)
        }else if(shop&&next===door){
            this.walk(tx,-9.65,budget,true)
        }else if(Math.abs(this.x-door)>.78){
            this.walk(door,this.z,budget)
        }else this.walk(door,shop?-15:0,budget)
    }
    direct(budget){
        const i=this.target;
        const cab=i==1||i==2;
        const building=i==0||i==3||i==4;
        const tram=i==22||i==23;
        const cameo=i==25||i==26;
        const deck=i==39||i==40;
        const booth=i==37||i==38;
        const lodge=i==42||i==43;
        const passenger=i==55||i==56;
        const shed=i==53||i==54;
        const houses=i==58||i==59;
        const shop=i>=60&&i<66;
        const kite=i===79||i===80;
        const tx=i>=84?rillStops98[i-84]:i===76?968:i===77?984:i===78?1000:kite?1006:i===81?1106:i===82?1123:i===83?1140:
            i>=68&&i<=75?towerStops96[i-68]:i>=60&&i<=67?laneStops95[i-60]:i==52?625:i==53?638:i==54?650:passenger?660:i==57?755:i==58?766:i==59?782:
            i==44?548:i>=45?584:
            i==36?424:i==37?429:i==38?439:deck?449:i==41?517:i==42?524:i==43?537:
            i==28?361:i==35?419:i>=29?380:
            i==21?261:tram?264:i==24?303:i==25?336:i==26?350:i==27?356:
            i==15?216:i>=16?225:i==9?170:i==10?178:i==11?201:i==12?185:i==13?196:i==14?208:i==0||i==7?9:i==3?135:i==4||i==8?153:i==5?162:0;
        if(this.z>1.23&&this.x>960.78){
            if(kite){
                if(this.z<2.41)this.walk(this.launch,2.95,budget);
                else this.walk(this.launch+(i==79?-4:4),4.95,budget,true);
                return;
            }
            if(this.launchMoving())return;
            if((i>=81)!=(this.launchPhase==2)){
                if(this.walk(this.launch,2.95,budget))this.launchStart(true);
                return;
            }
            if(Math.abs(this.x-this.launch)>.78)this.walk(this.launch,this.z,budget);
            else this.walk(this.launch,.65,budget);
            return;
        }
        if(this.z>1.23&&this.x>622.78){
            if(passenger){
                if(this.z<2.41)this.walk(this.reed,2.95,budget);
                else this.walk(this.reed+(i==55?-4:4),4.95,budget,true);
                return;
            }
            if(this.reedMoving())return;
            if((i>=57)!=(this.reedPhase==2)){
                if(this.walk(this.reed,2.95,budget))this.reedStart(true);
                return;
            }
            if(Math.abs(this.x-this.reed)>.78)this.walk(this.reed,this.z,budget);
            else this.walk(this.reed,.65,budget);
            return;
        }
        if(this.z>1.23&&this.x>421.78){
            if(deck){
                if(this.z<2.41)this.walk(this.ferry,2.95,budget);
                else this.walk(this.ferry+(i==39?-4:4),4.95,budget,true);
                return;
            }
            if(this.ferryMoving())return;
            if((i>=41)!=(this.ferryPhase==2)){
                if(this.walk(this.ferry,2.95,budget))this.ferryStart(true);
                return;
            }
            if(Math.abs(this.x-this.ferry)>.78)this.walk(this.ferry,this.z,budget);
            else this.walk(this.ferry,.65,budget);
            return;
        }
        if(this.z>1.23&&this.x>250){
            if(tram){
                if(this.z<2.41)this.walk(this.rail,2.95,budget);
                else this.walk(this.rail+(i==22?-3:3),2.95,budget,true);
                return;
            }
            if(this.tramMoving())return;
            // The memorial has no stop. Walk there from this end of the line.
            if(i!=24&&((i>=25)!=(this.tramPhase==2))){
                if(this.walk(this.rail,2.95,budget))this.tramStart(true);
                return;
            }
            if(Math.abs(this.x-this.rail)>.78)this.walk(this.rail,this.z,budget);
            else this.walk(this.rail,.65,budget);
            return;
        }
        if(this.z>1.23){
            const dock=this.centre();
            if(cab){
                if(this.z<2.41)this.walk(dock,2.95,budget);
                else this.walk(dock+(i==1?-3:3),2.95,budget,true);
                return;
            }
            if(this.moving())return;
            if((tx>81)!=(this._phase==2)){
                if(this.walk(dock,2.95,budget))this.start(true);
                return;
            }
            if(Math.abs(this.x-dock)>.78)this.walk(dock,this.z,budget);
            else this.walk(dock,.65,budget);
            return;
        }
        if(this.z< -1.23&&this.x>1148.78){this.rillStep(i,tx,budget);return;}
        if(this.z< -1.23&&this.x>960.78){
            const entry=this.x<1123?1106:1140;
            if(this.z> -2.1)this.walk(entry,i>=81&&i<=83?-3:0,budget);
            else if(this.z< -10.12)this.walk(this.x,-9.65,budget);
            else if(i>=81&&i<=83)this.walk(tx,-9.65,budget,true);
            else if(Math.abs(this.x-entry)>.78)this.walk(entry,this.z,budget);
            else this.walk(entry,0,budget);
            return;
        }
        if(this.z< -1.23&&this.x>882.78){this.towerStep(i,tx,budget);return;}
        if(this.z< -1.23&&this.x>792.78){this.laneStep(shop,tx,budget);return;}
        if(this.z< -1.23&&this.x>622.78){
            const tide=this.x>=746.22;
            const entry=tide?774:634;
            if(tide?houses:shed){
                if(this.z> -2.1)this.walk(entry,-3,budget);
                else this.walk(tx,-9.65,budget,true);
            }else if(Math.abs(this.x-entry)>.78)this.walk(entry,this.z,budget);
            else this.walk(entry,0,budget);
            return;
        }
        if(this.z< -1.23&&this.x>544.78){this.worksStep(i,budget);return;}
        if(this.z< -1.23&&this.x>421.78){
            const island=this.x>=510;
            const entrance=island?530:434;
            if(island?lodge:booth){
                if(this.z> -2.1)this.walk(entrance,-3,budget);
                else this.walk(tx,-9.65,budget,true);
            }else if(Math.abs(this.x-entrance)>.78)this.walk(entrance,this.z,budget);
            else this.walk(entrance,0,budget);
            return;
        }
        if(this.z< -1.23&&this.x>=358){this.marketStep(i,budget);return;}
        if(this.z< -1.23&&this.x>=258){
            if(cameo){
                if(this.z> -2.1)this.walk(343,-3,budget);
                else this.walk(tx,-9.65,budget,true);
            }else if(Math.abs(this.x-343)>.78)this.walk(343,this.z,budget);
            else this.walk(343,0,budget);
            return;
        }
        if(this.z< -1.23&&this.x>=212){this.bathStep89(i,budget);return;}
        if(this.z< -1.23&&this.x>=164){
            const postalRoom=i==12||i==13;
            if(this.z<=-9.22){
                if(postalRoom){this.walk(tx,-14.65,budget,true);return;}
                const eastGate=this.wet||tx>=190;
                const postalGate=eastGate?201:178;
                if(Math.abs(this.x-postalGate)>.78)this.walk(postalGate,-11,budget);
                else this.walk(postalGate,0,budget);
            }else{
                const bay=this.x<190?178:201;
                this.walk(bay,postalRoom?-11:0,budget);
            }
            return;
        }
        if(this.z< -1.23){
            const mid=this.room(this.x);
            if(building&&tx==mid){this.walk(mid,-8.65,budget,true);return;}
            if(Math.abs(this.x-mid)>.78)this.walk(mid,this.z,budget);
            else this.walk(mid,0,budget);
            return;
        }
        // Cross the flooded section on the covered, northern half.
        if(this.wet&&this.x>=54.78&&this.x<=100.22){
            if(this.z!=.75)this.walk(this.x,.75,budget);
            else this.walk(this.x>81?101:54,this.z,budget);
            return;
        }
        // Route east over the viaduct, ferry, then causeway. Reverse
        // the order on the return journey to avoid walking over water.
        const loftSide=this.x>=1092.22;
        if(this.x>=746.22&&(kite||loftSide!=(i>=81))){
            const berth=loftSide?1096:1006;
            if(this.launchMoving()||(this.launchPhase==2)!=loftSide){
                if(this.walk(berth,.65,budget)&&!this.launchMoving())this.launchStart(false);
            }else if(Math.abs(this.x-berth)>.78)this.walk(berth,.65,budget);
            else this.walk(berth,2.95,budget);
            return;
        }
        const tideSide=this.x>=746.22;
        if(this.x>=510&&(passenger||tideSide!=(i>=57))){
            const berth=tideSide?750:660;
            if(this.reedMoving()||(this.reedPhase==2)!=tideSide){
                if(this.walk(berth,.65,budget)&&!this.reedMoving())this.reedStart(false);
            }else if(Math.abs(this.x-berth)>.78)this.walk(berth,.65,budget);
            else this.walk(berth,2.95,budget);
            return;
        }
        const islandSide=this.x>=510;
        if(this.x>81&&(deck||islandSide!=(i>=41))){
            const pier=islandSide?513:449;
            if(this.ferryMoving()||(this.ferryPhase==2)!=islandSide){
                if(this.walk(pier,.65,budget)&&!this.ferryMoving())this.ferryStart(false);
            }else if(Math.abs(this.x-pier)>.78)this.walk(pier,.65,budget);
            else this.walk(pier,2.95,budget);
            return;
        }
        const east=this.x>81;
        if(cab||(tx>81)!=east){
            const dock=east?153:9;
            if(this.moving()||(this._phase==2)!=east){
                if(this.walk(dock,.65,budget)&&!this.moving())this.start(false);
            }else if(Math.abs(this.x-dock)>.78)this.walk(dock,.65,budget);
            else this.walk(dock,2.95,budget);
            return;
        }
        if(tram){
            const farStop=this.x>304;
            const platform=farStop?344:264;
            if(this.tramMoving()||(this.tramPhase==2)!=farStop){
                if(this.walk(platform,.65,budget)&&!this.tramMoving())this.tramStart(false);
            }else if(Math.abs(this.x-platform)>.78)this.walk(platform,.65,budget);
            else this.walk(platform,2.95,budget);
        }else if(i===90){
            this.walk(tx,0,budget,true);
        }else if(i>=84){
            const entry=tx<1186?1161:1217;
            if(Math.abs(this.x-entry)>.78)this.walk(entry,0,budget);
            else this.walk(entry,-3,budget);
        }else if(i>=81){
            const entry=i===83?1140:1106;
            if(Math.abs(this.x-entry)>.78)this.walk(entry,0,budget);
            else this.walk(entry,-3,budget);
        }else if(i>=69&&i<=74){
            const entry=this.westShut||!(i===69||i===71)?943:895;
            if(Math.abs(this.x-entry)>.78)this.walk(entry,0,budget);
            else this.walk(entry,-3,budget);
        }else if(shop){
            const door=laneDoor95(tx);
            if(Math.abs(this.x-door)>.78)this.walk(door,0,budget);
            else this.walk(door,-3,budget);
        }else if(shed||houses){
            const entry=houses?774:634;
            if(Math.abs(this.x-entry)>.78)this.walk(entry,0,budget);
            else this.walk(entry,-3,budget);
        }else if(i>=45&&i<=51){
            const wash=i>=49?this.x>=584:i==47||i==48;
            const entry=wash?610:558;
            if(Math.abs(this.x-entry)>.78)this.walk(entry,0,budget);
            else this.walk(entry,-3,budget);
        }else if(booth||lodge){
            const entrance=lodge?530:434;
            if(Math.abs(this.x-entrance)>.78)this.walk(entrance,0,budget);
            else this.walk(entrance,-3,budget);
        }else if(i>=29&&i<=34){
            if(Math.abs(this.x-380)>.78)this.walk(380,0,budget);
            else this.walk(380,-3,budget);
        }else if(cameo){
            if(Math.abs(this.x-343)>.78)this.walk(343,0,budget);
            else this.walk(343,-3,budget);
        }else if(i>=16&&i<=20){
            if(Math.abs(this.x-225)>.78)this.walk(225,0,budget);
            else this.walk(225,-6.5,budget);
        }else if(i==12||i==13){
            const postalGate=this.wet||i==13?201:178;
            if(Math.abs(this.x-postalGate)>.78)this.walk(postalGate,0,budget);
            else this.walk(postalGate,-11,budget);
        }else if(building){
            if(Math.abs(this.x-tx)>.78)this.walk(tx,0,budget);
            else this.walk(tx,-8.65,budget);
        }else this.walk(tx,(i==7||i==8)? .65:0,budget,true);
    }
}

export function route98(){ return new RouteState87() }
