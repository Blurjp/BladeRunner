// Local metres. height is the service lift floor, y is the visitor's sole.
// Geometry and checkpoint fields are shared with Ward86.h.
const wardHex86 = (n,width) => n.toString(16).padStart(width,'0')
function wardCheck86(data) {
    let n=86
    for(let i=0;i<20;++i)n=(31*n+data.charCodeAt(i))&65535
    return wardHex86(n,4)
}

class WardState86 {
    constructor(){this.reset()}
    reset(){
        this.x=this.height=this.y=0
        this.z=.55
        this.door=1
        this.level=this._from=this._to=this._elapsed=0
        this.target=-1
        this.exit=this.access=false
    }
    moving(){return this._from!=this._to;}
    inside(){return this.x>=3.22&&this.x<=5.58&&this.z>=12.22;}
    station(){
        if(this.exit||this.inside()||Math.abs(this.z-7.3)>.68)return -1;
        for(let side=0;side<2;++side){
            const dx=this.x-(side?7.15:.85),dz=this.z-7.3;
            if(dx*dx+dz*dz<=.68*.68)return 2*this.level+side;
        }
        return -1;
    }
    guide(i){
        if(this.exit||!Number.isInteger(i)||i<0||i>6||(i==5&&!this.access))return false;
        this.target=i;
        return true;
    }
    cancel(){this.target=-1;}
    call(){
        const dx=this.x-4.4,dz=this.z-11.2;
        if(this.exit||this.moving()||(!this.inside()&&dx*dx+dz*dz>1.44))return false;
        this.cancel();
        this._to=this.level;
        return true;
    }
    request(destination){
        if(this.exit||this.moving()||!this.inside()||!Number.isInteger(destination)||destination<0||destination>2||destination==this.level)return false;
        this.cancel();
        this._to=destination;
        return true;
    }

    // Manual displacements are per frame. The car continues to its
    // landing after a route cancellation or a mid-ride reload.
    tick(dt,dx=0,dz=0){
        if(this.exit||!(dt>0)||!Number.isFinite(dt)||!Number.isFinite(dx)||
           !Number.isFinite(dz)||Math.abs(dx)+Math.abs(dz)>64)return;
        dt=Math.min(dt,60);
        const manual=dx!=0||dz!=0;
        if(manual||(this.target==5&&!this.access))this.cancel();
        const steps=Math.max(1,(Math.ceil(dt/.04)),(Math.ceil((Math.abs(dx)+Math.abs(dz))/.025)));
        const h=dt/steps;
        for(let j=0;j<steps&&!this.exit;++j){
            if(this.target>=0)this.direct(2.8*h);
            else if(manual){
                const nx=this.x+dx/steps;
                if(this.clear(nx,this.z))this.x=nx;
                const nz=Math.max(0,this.z+dz/steps);
                if(this.clear(this.x,nz))this.z=nz;
            }
            if(this.z<=1e-10){this.z=0;this.exit=true;this.cancel();}
            if(this.moving()){
                this._elapsed+=h;
                if(this._elapsed>=this.duration()-1e-10){
                    this._from=this._to;
                    this.level=this._to;
                    this._elapsed=0;
                }
                this.pose();
            }
        }
    }

    // Coordinates at 0.1 mm, timer at 10 us. Access comes only from
    // the external story replay. A guide is never saved or restored.
    save(){
        if(!this.valid())return ''
        const x=Math.floor((this.x+2)*10000+.5)
        const z=Math.max(this.exit?0:1,Math.floor(this.z*10000+.5))
        const t=Math.min(Math.round(this.duration()*100000)-1,Math.floor(this._elapsed*100000+.5))
        const data='w'+this.level+this._from+this._to+Number(this.exit)+
            wardHex86(x,5)+wardHex86(z,5)+wardHex86(t,5)
        return data+wardCheck86(data)
    }
    load(s){
        if(typeof s!=='string'||s.length!==24||!/^w[012]{3}[01][0-9a-f]{19}$/.test(s)||
           wardCheck86(s)!==s.slice(20))return false
        const r=new WardState86()
        r.access=this.access
        r.level=Number(s[1])
        r._from=Number(s[2])
        r._to=Number(s[3])
        r.exit=s[4]==='1'
        r.x=(parseInt(s.slice(5,10),16)-20000)/10000
        r.z=parseInt(s.slice(10,15),16)/10000
        r._elapsed=parseInt(s.slice(15,20),16)/100000
        if(!r.valid())return false
        r.pose()
        Object.assign(this,r)
        return true
    }

    // The rider and the empty car can never exchange sides while
    // doors animate. The landing below stays open to pedestrians.
    clear(px,pz){
        if(!Number.isFinite(px)||!Number.isFinite(pz))return false;
        if(this.moving()&&this.level==this._from)return px>=3.22&&px<=5.58&&pz>=12.22&&pz<=15.28;
        if(pz<3.67)return this.level==0&&pz>=0&&Math.abs(px)<=(pz>2.78 ? .88 : 1.08);
        if(px<-.93||px>8.93)return false;
        if(px>2.78&&px<6.02&&pz>11.78){
            if(this.moving()||this._from!=this.level||pz>15.28)return false;
            return pz<12.22?px>=3.62&&px<=5.18:px>=3.22&&px<=5.58;
        }
        if(pz>14.58)return false;
        if(pz>5.58&&pz<9.02&&(px<.42||px>7.58))return false;
        if(px>6.08&&pz<10.22){
            if((this.level==2&&!this.access)||pz>9.78)return false;
            if(px<6.52&&(pz<6.32||pz>8.28))return false;
        }
        return true;
    }
    valid(){
        if(!Number.isInteger(this.level)||!Number.isInteger(this._from)||!Number.isInteger(this._to))return false;
        if(this.level<0||this.level>2||this._from<0||this._from>2||this._to<0||this._to>2)return false;
        if(!this.clear(this.x,this.z)||this.exit!=(this.z==0))return false;
        if(this.moving())return (this.level==this._from||this.level==this._to)&&this._elapsed>=0&&this._elapsed<this.duration();
        return this._elapsed==0;
    }
    duration(){return Math.abs(this._to-this._from)>1?6.4:4.8;}
    ease(v){
        if(v<=0)return 0;
        if(v>=1)return 1;
        return Math.min(1,v*v*v*(10+v*(6*v-15)));
    }
    pose(){
        if(!this.moving()){
            this.height=4.4*this._from;
            this.y=4.4*this.level;
            this.door=1;
            return;
        }
        const u=this.ease((this._elapsed-.8)/(this.duration()-1.6));
        this.height=4.4*(this._from+(this._to-this._from)*u);
        this.y=this.level==this._from?this.height:4.4*this.level;
        this.door=1-this.ease(this._elapsed/.8)+this.ease((this._elapsed-this.duration()+.8)/.8);
    }

    // Each step connects two points in a convex part of the floor.
    // Repeat from the actual feet after a manual takeover or resume.
    walk(tx,tz,budget){
        const dx=tx-this.x,dz=tz-this.z,gap=Math.hypot(dx,dz);
        if(gap<=budget){this.x=tx;this.z=tz;return true;}
        this.x+=dx*(budget/gap);
        this.z+=dz*(budget/gap);
        return false;
    }
    direct(budget){
        const wanted=this.target==6?0:Math.floor(this.target/2);
        if(this.moving()&&this.level==this._from)return;
        // Keep a central line through the narrow bridge opening.
        if(this.z<3.67){
            if(Math.abs(this.x)>.88){this.walk(0,this.z,budget);return;}
            this.walk(0,this.target==6?0:4,budget);return;
        }
        // Side bays must clear the shaft before turning. On a ride
        // the guide stays active until the destination doors open.
        if(this.z>11.78){
            if(this.x<=2.78||this.x>=6.02){this.walk(this.x,11.2,budget);return;}
            if(wanted!=this.level){
                if(this.walk(4.4,13.5,budget))this._to=wanted;
                return;
            }
            if(this.x<3.62||this.x>5.18){this.walk(4.4,this.z,budget);return;}
            this.walk(4.4,11.2,budget);return;
        }
        // Clear the right desk, then take the gap in the partition.
        if(this.x>6.08&&this.z<10.22){
            if(this.x>7.58){this.walk(7.15,this.z,budget);return;}
            if(this.z<6.32||this.z>8.28){this.walk(7.15,7.3,budget);return;}
            if(this.target==2*this.level+1){
                if(this.walk(7.15,7.3,budget))this.cancel();
            }else this.walk(5.7,7.3,budget);
            return;
        }
        if(this.x>6.08){this.walk(5.7,this.z,budget);return;}
        if(this.level==0&&this.target==6&&this.z<=4&&Math.abs(this.x)<=.88){this.walk(0,0,budget);return;}
        if(this.x<.42){this.walk(.85,this.z,budget);return;}
        // On the main floor, call an empty car from the landing.
        // Approach an open car through the centre of its doors.
        if(wanted!=this.level){
            if(this.moving()||this._from!=this.level){
                if(this.walk(4.4,11.2,budget)&&!this.moving())this._to=this.level;
            }else if(this.x<3.62||this.x>5.18)this.walk(4.4,this.z,budget);
            else this.walk(4.4,13.5,budget);
            return;
        }
        if(this.target==6){this.walk(.6,4,budget);return;}
        if(this.target%2==1){
            if(this.z<6.32||this.z>8.28)this.walk(5.7,7.3,budget);
            else this.walk(7.15,7.3,budget);
            return;
        }
        if(this.walk(.85,7.3,budget))this.cancel();
    }
}

export function ward86(){ return new WardState86() }
