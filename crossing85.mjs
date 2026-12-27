// Metres from the home landing. z includes the moving deck's offset.
// Stops 0 and 1 ride with the cab. 2..4 are fixed ashore. 5 steps off.
const marks85 = [[-.66,2.2],[.66,5.8],[-2.22,33.3],[2.22,33.3],[0,37.82],[0,0]]
  .map(([x,z]) => Object.freeze({x,z}))
export function stop85(i) { return marks85[i] }

const ease85 = t => {
  if (t <= 0) return 0
  if (t >= 1) return 1
  return Math.min(1, t*t*t*(10+t*(6*t-15)))
}

// All obstacles already include 24 cm of visitor clearance. d is relative
// to the cab, so the aligned school occupies d=8..19 only while tied up.
function clear85(phase,x,d) {
  if (!Number.isFinite(x) || !Number.isFinite(d)) return false
  const a = Math.abs(x)
  if (a <= 1.22 && d >= .36 && d <= 7.64) return true
  if (phase === 0) return a <= .72 && d >= 0 && d < .36
  if (phase !== 2 || d < 7.64 || d > 18.56) return false
  if (d < 8.36) return a <= .72
  return a <= 5.55 && !(a > 2.81 && d > 10.06 && d < 12.54) &&
    !(a < 2.69 && d > 16.38)
}

const hex85 = (n,width) => n.toString(16).padStart(width,'0')
function check85(data) {
  let n = 85
  for (let i=0;i<data.length;i++) n = (31*n + data.charCodeAt(i)) & 65535
  return hex85(n,4)
}

class CrossingState85 {
  constructor() { this.reset() }
  reset() {
    this.x=0
    this.z=.48
    this.target=-1
    this.exit=false
    this._phase=0
    this._time=0
    this._pose()
  }
  onboard() { return !this.exit && (this._phase !== 2 || this.z < 30) }
  moving() { return this._phase === 1 || this._phase === 3 }
  atSchool() { return this._phase === 2 }
  near() {
    if (this.exit) return -1
    const deck=this.onboard()
    for (let i=deck?0:2;i<(deck?2:5);i++) {
      const p=marks85[i], x=this.x-p.x, z=this.z-p.z-(deck?22*this.progress:0)
      if (x*x+z*z < .76*.76) return i
    }
    return -1
  }
  guide(i) {
    if (this.exit || !Number.isInteger(i) || i<0 || i>5) return false
    this.target=i
    return true
  }
  cancel() { this.target=-1 }
  depart() {
    if (!this._start(this._deck())) return false
    this.cancel()
    return true
  }
  _start(d) {
    if (this.exit || this.moving() || !clear85(1,this.x,d)) return false
    this._phase=this._phase===0?1:3
    this._time=0
    this._pose()
    return true
  }
  _deck() {
    // A carried position can lose a few ulps on conversion back to local.
    const d=this.z-22*this.progress
    if (Math.abs(d-.36)<1e-10) return .36
    if (Math.abs(d-7.64)<1e-10) return 7.64
    if (Math.abs(d-8.36)<1e-10) return 8.36
    if (Math.abs(d-10.06)<1e-10) return 10.06
    if (Math.abs(d-12.54)<1e-10) return 12.54
    if (Math.abs(d-16.38)<1e-10) return 16.38
    if (Math.abs(d-18.56)<1e-10) return 18.56
    return d
  }
  _pose() {
    const a=this._phase
    if (a===0 || a===2) {
      this.progress=a===0?0:1
      this.speed=0
      this.stern=1-this.progress
      this.bow=this.progress
      return
    }
    // Non-overlapping doors, then 22 m in 11 s with zero acceleration
    // at both ends. Normalized speed is the derivative divided by its peak.
    const t=this._time, u=Math.min(1,Math.max(0,(t-1.1)/11))
    const leaving=1-ease85(t/1.1), arriving=ease85((t-12.1)/1.1)
    this.stern=a===1?leaving:arriving
    this.bow=a===1?arriving:leaving
    this.progress=a===1?ease85(u):1-ease85(u)
    this.speed=Math.min(1,16*u*u*(1-u)*(1-u))
  }
  _walk(d,x,z,budget,finish=false) {
    const dx=x-this.x,dz=z-d,gap=Math.hypot(dx,dz)
    if (gap<=budget) {
      this.x=x
      if (finish) this.cancel()
      return z
    }
    this.x+=dx*(budget/gap)
    return d+dz*(budget/gap)
  }
  _guide(d,budget) {
    const i=this.target, p=marks85[i], shore=i>=2 && i<=4
    // A returning passenger first goes around the desk and both wings,
    // through the aligned doors, then far enough inside to close the bow.
    if (this.atSchool() && (shore || d>7.64)) {
      if (d>16.38) return this._walk(d,this.x,15.82,budget)
      if (Math.abs(this.x)>2.81) return this._walk(d,0,d,budget)
      if (shore) {
        if (d<8.36) {
          if (Math.abs(this.x)>.72) return this._walk(d,0,d,budget)
          return this._walk(d,0,8.5,budget)
        }
        return this._walk(d,p.x,p.z-22,budget,true)
      }
      if (d>8.36 || Math.abs(this.x)>.72) return this._walk(d,0,8.36,budget)
      return this._walk(d,0,7.5,budget)
    }
    if (i<2) return this._walk(d,p.x,p.z,budget,true)
    if (i===5 && this._phase===0) {
      if (Math.abs(this.x)>.72) return this._walk(d,0,.5,budget)
      return this._walk(d,0,0,budget,true)
    }
    if (!this.moving() && !this._start(d)) return this._walk(d,0,.55,budget)
    return this._walk(d,0,this._phase===1?7.48:.52,budget)
  }
  // dx,dz are this frame's walking displacement in metres, not velocity.
  // Hitting a wall slides along its clear axis. Movement cancels guidance
  // without cancelling a crossing that has already begun.
  tick(dt,dx=0,dz=0) {
    if (this.exit || !(dt>0) || !Number.isFinite(dt) ||
        !Number.isFinite(dx) || !Number.isFinite(dz) || Math.abs(dx)+Math.abs(dz)>64) return
    dt=Math.min(dt,60)
    const manual=dx!==0 || dz!==0
    if (manual) this.cancel()
    const steps=Math.max(1,Math.ceil(dt/.04),Math.ceil((Math.abs(dx)+Math.abs(dz))/.025))
    const h=dt/steps
    let d=this._deck()
    for (let j=0;j<steps && !this.exit;j++) {
      if (this.target>=0) d=this._guide(d,2.8*h)
      else if (manual) {
        const x=this.x+dx/steps
        if (clear85(this._phase,x,d)) this.x=x
        const z=this._phase===0?Math.max(0,d+dz/steps):d+dz/steps
        if (clear85(this._phase,this.x,z)) d=z
      }
      if (this._phase===0 && d<=1e-10) {
        this.exit=true
        d=0
        this.cancel()
      }
      if (this.moving()) {
        this._time+=h
        if (this._time>=13.2-1e-10) {
          this._phase=this._phase===1?2:0
          this._time=0
        }
        this._pose()
      }
    }
    this.z=22*this.progress+d
  }
  // Shared native/browser checkpoint. Store deck-relative feet at 0.1 mm,
  // travel time at 10 us and a short error check. Never replay a walk.
  save() {
    const d=this._deck()
    if (!clear85(this._phase,this.x,d) || (this.exit && (this._phase!==0 || d!==0))) return ''
    const a=this.exit?4:this._phase
    const x=Math.floor((this.x+6)*10000+.5)
    const z=Math.max(a===0?1:0,Math.floor(d*10000+.5))
    const t=Math.min(1319999,Math.floor(this._time*100000+.5))
    const s='c'+a+hex85(x,5)+hex85(z,5)+hex85(t,6)
    return s+check85(s)
  }
  load(s) {
    if (typeof s!=='string' || s.length!==22 || !/^c[0-4][0-9a-f]{20}$/.test(s) ||
        s.slice(18)!==check85(s.slice(0,18))) return false
    const a=Number(s[1]), phase=a===4?0:a
    const x=(parseInt(s.slice(2,7),16)-60000)/10000
    const d=parseInt(s.slice(7,12),16)/10000, t=parseInt(s.slice(12,18),16)/100000
    if (!clear85(phase,x,d) || (a===4)!==(d===0) || t>=13.2 || (phase%2===0 && t!==0)) return false
    this.x=x
    this._phase=phase
    this._time=t
    this._pose()
    this.z=22*this.progress+d
    this.exit=a===4
    this.cancel()
    return true
  }
}

export function crossing85() { return new CrossingState85() }
