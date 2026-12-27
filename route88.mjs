// Local metres. x includes the bus translation. Guide 6 goes back to
// the city. Guides 7 and 8 are the platforms. 9 to 14 serve Low Water Post.
const routeHex87=(n,width)=>n.toString(16).padStart(width,'0')
function routeCheck87(data){
    let n=87
    for(let i=0;i<21;++i)n=(31*n+data.charCodeAt(i))&65535
    return routeHex87(n,4)
}

class RouteState87 {
    constructor(){this.reset()}
    reset(){
        this.x=.55
        this.z=this.progress=this.speed=this._phase=this._elapsed=0
        this.door=1
        this.target=-1
        this.exit=this.wet=this._rider=false
    }
    moving(){return this._phase==1||this._phase==3;}
    onboard(){return !this.exit&&this.z>1.45;}
    station(){
        if(this.exit)return -1;
        if(this.onboard()){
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
        }
        return -1;
    }
    guide(i){
        if(this.exit||!Number.isInteger(i)||i<0||i>14)return false;
        this.target=i;
        return true;
    }
    cancel(){this.target=-1;}
    depart(){
        if(this.exit||this.moving()||this.z<2.41||!this.clear(this.x,this.z))return false;
        this.cancel();this.start(true);
        return true;
    }
    call(){
        const dx=this.x-(this.x>81 ? 153:9),dz=this.z-.65;
        if(this.exit||this.moving()||this.z>1.23||dx*dx+dz*dz>1.69)return false;
        this.cancel();
        if((this.x>81)!=(this._phase==2))this.start(false);
        return true;
    }

    // dx,dz are this frame's walking displacement. A manual takeover
    // stops the guide, while the driver finishes the run.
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
            if(this.target>=0)this.direct(2.8*h);
            else if(manual){
                const nx=Math.max(0,this.x+dx/steps);
                if(this.clear(nx,this.z))this.x=nx;
                if(this.clear(this.x,this.z+dz/steps))this.z+=dz/steps;
            }
            if(this.x<=1e-10){this.x=0;this.exit=true;this.cancel();}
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
    // feet are stored in deck space. A summoned bus can travel empty.
    save(){
        if(!this.valid())return ''
        const px=this._rider?this.x-this.centre()+5:this.x
        const x=Math.max(this.exit?0:1,Math.floor(px*10000+.5))
        const post=this.x>=164-.00005
        const z=Math.floor((this.shelter(this.x,this.z)+(post?20:10))*10000+.5)
        const t=Math.min(2179999,Math.floor(this._elapsed*100000+.5))
        const data=(post?'p':'r')+this._phase+Number(this._rider)+Number(this.exit)+
            routeHex87(x,6)+routeHex87(z,5)+routeHex87(t,6)
        return data+routeCheck87(data)
    }
    load(s){
        if(typeof s!=='string'||s.length!==25||!/^[rp][0-3][01]{2}[0-9a-f]{21}$/.test(s)||
           routeCheck87(s)!==s.slice(21))return false
        const r=new RouteState87()
        r.wet=this.wet
        r._phase=Number(s[1])
        r._rider=s[2]==='1'
        r.exit=s[3]==='1'
        r._elapsed=parseInt(s.slice(15,21),16)/100000
        r.pose()
        r.x=parseInt(s.slice(4,10),16)/10000+(r._rider?r.centre()-5:0)
        const post=s[0]==='p'
        if(post!==(r.x>=164))return false
        r.z=(parseInt(s.slice(10,15),16)-(post?200000:100000))/10000
        if(!r.valid())return false
        r.z=r.shelter(r.x,r.z)
        Object.assign(this,r)
        return true
    }

    // Keep doors and corners inset by the visitor's 22 cm radius.
    centre(){return 9+144*this.progress;}
    closeTo(px,pz){
        const dx=this.x-px,dz=this.z-pz;
        return dx*dx+dz*dz<=.72*.72;
    }
    shelter(px,pz){
        return this.wet&&px>54.78&&px<100.22&&pz>=-1.23&&pz<.22 ? .22:pz;
    }
    room(px){return px<72 ? 9:px<144 ? 135:153;}
    clear(px,pz){
        if(!Number.isFinite(px)||!Number.isFinite(pz)||px<0||px>211.78)return false;
        if(pz>1.23){
            if(this.moving()&&!this._rider)return false;
            const d=Math.abs(px-this.centre());
            if(pz<2.41)return !this.moving()&&d<=.78+1e-10;
            return d<=4.78+1e-10&&pz<=3.49;
        }
        if(this._rider)return false;
        if(pz>=-1.23)return pz==this.shelter(px,pz);
        if(px>=164){
            if(pz<=-9.22)return pz>=-15.24&&px>=172.22&&px<=206.78;
            const west=Math.abs(px-178)<=.78+1e-10;
            // No new entrants during a flood. Anyone already on the
            // low span may finish crossing, including on resumption.
            if(west&&this.wet&&(this.z>=-1.23||this.z<=-9.22))return false;
            return west||Math.abs(px-201)<=.78+1e-10;
        }
        return pz>=-9.18&&Math.abs(px-this.room(px))<=(pz>-1.67 ? .78:5.78)+1e-10;
    }
    valid(){
        if(this._phase<0||this._phase>3||this.exit!=(this.x==0)||!this.clear(this.x,this.shelter(this.x,this.z)))return false;
        if(!this.moving())return !this._rider&&this._elapsed==0;
        return this._elapsed>=0&&this._elapsed<21.8&&this._rider==(this.z>=2.41);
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
        // 144 m in 20 s. Peak speed 13.5 m/s. Both ends have
        // zero velocity and acceleration when the doors move.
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
    direct(budget){
        const i=this.target;
        const cab=i==1||i==2;
        const building=i==0||i==3||i==4;
        const tx=i==9?170:i==10?178:i==11?201:i==12?185:i==13?196:i==14?208:i==0||i==7?9:i==3?135:i==4||i==8?153:i==5?162:0;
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
        if(this.z< -1.23&&this.x>=164){
            const inside=i==12||i==13;
            if(this.z<=-9.22){
                if(inside){this.walk(tx,-14.65,budget,true);return;}
                const eastGate=this.wet||tx>=190;
                const gate=eastGate?201:178;
                if(Math.abs(this.x-gate)>.78)this.walk(gate,-11,budget);
                else this.walk(gate,0,budget);
            }else{
                const bay=this.x<190?178:201;
                this.walk(bay,inside?-11:0,budget);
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
            else this.walk(this.x>81 ? 101:54,this.z,budget);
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
        if(i==12||i==13){
            const gate=this.wet||i==13?201:178;
            if(Math.abs(this.x-gate)>.78)this.walk(gate,0,budget);
            else this.walk(gate,-11,budget);
        }else if(building){
            if(Math.abs(this.x-tx)>.78)this.walk(tx,0,budget);
            else this.walk(tx,-8.65,budget);
        }else this.walk(tx,(i==7||i==8)?.65:0,budget,true);
    }
}

export function route88(){ return new RouteState87() }
