"""Inject V45 weather into an assembled V44 source string."""
from pathlib import Path


def patch(s):
    def edit(original, new):
        nonlocal s
        assert s.count(original) == 1, (original[:98], s.count(original))
        s = s.replace(original, new, 1)

    src = Path(__file__).resolve().parent
    edit((src/'weather44.js').read_text(), (src/'weather45.js').read_text())
    s += '\n' + (src/'sky45.js').read_text() + '\n'
    edit('!number41(d.forecast44,0,4)', '!number41(d.forecast44,0,5)')
    edit("d.forecast44=(d.forecast44+1)%5;", "d.forecast44=(d.forecast44+1)%6;")
    edit("  if(k==='w'||q.chart43||d.board.phase!=='air')return false", """  if(k==='w'||q.chart43||d.board.phase!=='air')return false
  if(k==='z'){d.forecast44=(d.forecast44+1)%6;return refresh()}""")
    edit('const ship=hull42(T,hull,own)', 'const ship=hull42(T,hull,own),radio45=deckRadio45(T,hull,own)')
    edit("  if(hull.visible)ship.step(r.time,open,a.phase==='park'?1-open:1,sit)", """  if(hull.visible){
   const profile=r.d.cross41
   radio45(profile,r.time)
   ship.step(r.time,open,a.phase==='park'?1-open:1,sit,skyMode44(profile,r.time))
  }""")
    edit('  const msg=airStep41(a,keys,dt)', '  const msg=airStep41(a,keys,dt,gust45(d,r.time,keys.x))')
    edit('function airStep41(a,k,dt){', 'function airStep41(a,k,dt,gust=null){')
    edit('thrust*(thrust<0?9:k.shift?28:16),k.x?8:1.5', 'thrust*(thrust<0?9:k.shift?28:16)+(gust?.forward||0),k.x?8:1.5')
    edit('climb*10.5,k.x?9:3.2','climb*10.5+(gust?.lift||0),k.x?9:3.2')
    edit('a.bank=ease(a.bank,-yaw*.27,4.1)','a.bank=ease(a.bank,-yaw*.27+(gust?.roll||0),4.1)')
    edit('''<label>Flight deck</label><b class="speed41"></b>''','''<label style="display:block;max-width:32em"><span>Flight deck</span><small class="wx45" style="display:block;font-size:1em;letter-spacing:.02em;color:#ffce8a"></small></label><b class="speed41"></b>''')
    edit("  const read=ui.querySelector('.speed41')", """  const read=ui.querySelector('.speed41')
  if(a.pilot&&read){
   const tag=ui.querySelector('.wx45')
   if(tag){
    const line='Z  ·  '+wxLine45(d,r.time)
    if(tag.textContent!==line)tag.textContent=line
   }
  }""")
    # The windscreen no longer displays rain trails on a clear, dry flight.
    edit('uniforms:{clock:{value:0},motor:{value:0}}', 'uniforms:{clock:{value:0},motor:{value:0},film45:{value:1}}')
    edit('varying vec2 st;uniform float clock,motor;', 'varying vec2 st;uniform float clock,motor,film45;')
    edit('*step(.73,speed);', '*step(1.-.27*film45,speed)*film45;')
    edit(' function step(t,open,power,seated){', ' function step(t,open,power,seated,mode45=1){')
    edit('canopy.uniforms.motor.value=power', '''canopy.uniforms.motor.value=power
  canopy.uniforms.film45.value=[1,.88,.35,.167,0,1.32][mode45]''')
    # Expose one set of uniforms for street materials, rain and the sky.
    edit(' const uniforms={clock,haze,density,rainFilm,powder:snow44,wash}', ''' const wx45={value:new T.Vector4()},wind45x=new T.Vector2()
 const uniforms={clock,haze,density,rainFilm,powder:snow44,wash,wx45}''')
    edit('uniform float clock,density;uniform vec3 haze;', 'uniform float clock,density;uniform vec3 haze;uniform vec4 wx45;')
    edit("vec3 mist(vec3 c,float range){float a=density*range;return mix(haze,c,exp(-a*a));}", """vec3 mist(vec3 c,float range){
   float a=density*range;
   float low=1.-smoothstep(1.,46.,w.y);
   float layer=mix(.885,1.105,low);
   float distanceFade=exp(-a*a*layer);
   float scatter=distanceFade*(1.-distanceFade);
   vec3 warm=vec3(.063,.022,.007),cool=vec3(.012,.036,.079);
   vec3 local=mix(warm,cool,smoothstep(-24.,24.,w.x));
   vec3 litMist=haze+local*low*(.56+.44*sin(w.z*.054+clock*.048));
   return mix(litMist,c,distanceFade)+scatter*min(c,vec3(1.))*.141;
  }""")
    edit('   if(axis.y>.5)colour=tint;', '''   // Broken blue-hour specular glints and the north-end sheet light.
   vec3 spec=reflect(-normalize(v),axis);
   float rim=pow(1.-angle,2.);
   float streak=pool(vec2((fract(grid.x)-.395)*8.,0.));
   colour+=accent*rim*opening*streak*.118;
   float cloudEdge=smoothstep(.02,.96,spec.y);
   float lamps=smoothstep(309.,556.,w.z);
   colour+=vec3(.097,.16,.257)*lamps*wx45.y*(.144+opening*.68+cloudEdge*.26);
   if(axis.y>.5)colour=tint;''')
    edit('uniform vec4 wash;','''uniform vec4 wash;
  // Approximate a mirrored, rippled neon band from the visible curb or
  // tower at grazing angles, without a second pass over the scene.
  vec3 groundShine45(vec3 base,vec3 tint45,float wet,float grit){
   vec3 ray=normalize(w-cameraPosition);
   float rim=pow(max(0.,1.-abs(ray.y)),3.);
   float northern=smoothstep(309.,545.,w.z);
   vec2 p=w.xz+ray.xz*(2.74/max(.075,-ray.y));
   float gate=abs(w.x)>48.?abs(abs(w.x)-70.94):abs(w.x);
   float lane=step(.384,fract((p.y+.14*grit)/5.));
   float ripple=perlin(p*vec2(2.1,.244)+grit*.19);
   float edge=1.-smoothstep(.13,.68,abs(fract((gate+.052*grit)*.273)-.5));
   float fresnel=wet*(.22+.78*rainFilm)*(.14+.86*rim)*(.217+.783*ripple);
   base+=tint45*(.036+lane*.26)*edge*fresnel*(1.+.4*wx45.x);
   return base+vec3(.137,.209,.327)*wx45.y*northern*(.084+fresnel*.94);
  }''')
    edit('base=winterLight44(base,grit,grain', 'base=groundShine45(base,trim,wet,grit);\n   base=winterLight44(base,grit,grain')
    edit('base=winterLight44(base,grit,film','base=groundShine45(base,tint,wet,grit);\n   base=winterLight44(base,grit,film')
    edit('base=winterLight44(base,rough,water','base=groundShine45(base,tone,water,rough);\n   base=winterLight44(base,rough,water')
    edit('base=winterLight44(base,seed,stain','base=groundShine45(base,mix(vec3(1.,.314,.128),vec3(.212,.633,1.),step(0.,w.x)),wet,seed);\n   base=winterLight44(base,seed,stain')
    edit('   float wave=perlin(uv*vec2(1.4,13.)+vec2(clock*.12,clock*.61));', '''   float wave=perlin(uv*vec2(1.4,13.)+vec2(clock*.12,clock*.61));
   wave+=wx45.x*.43*perlin(uv*vec2(5.971,3.611)+clock*.78);''')
    edit('vec3 c=vec3(.004,.011,.028)+lamp*pow(noise,2.)*pool(vec2(zone*2.76,0.));','''vec3 c=vec3(.004,.011,.028)+lamp*pow(noise,2.)*pool(vec2(zone*2.76,0.));
   c+=wx45.y*vec3(.159,.204,.391)*(.12+wave*.78)*smoothstep(310.,549.,w.z);
   c+=vec3(.035,.107,.091)*smoothstep(.44,.93,noise)*pool(vec2(zone*.73,0.));''')
    edit('for(let j=0;j<2430;j++){','for(let j=0;j<3820;j++){')
    edit('  uniforms:{clock,amount44:', '  uniforms:{clock,wx45,amount44:')
    edit('uniform vec4 cover44; uniform float amount44;', 'uniform vec4 cover44,wx45; uniform float amount44;')
    edit('    h+=position.y*(.058+.119*phase);\n    vec3 p=vec3(xz.x+.022*h,h,xz.y);','''    h+=position.y*(.067+.139*phase+.173*wx45.x);
    float fall=h-max(0.,cameraPosition.y-5.6);
    xz-=wx45.zw*(fall-6.3)*(.011+.016*wx45.x);
    vec3 p=vec3(xz.x,h,xz.y);''')
    edit('    alpha*=smoothstep(0.,.107,amount44-.891*fract(phase*97.13));','''    float amount=amount44*(.711+.289*wx45.x);
    alpha*=smoothstep(0.,.107,amount-.891*fract(phase*97.13));
    alpha*=.79+.51*wx45.x+.47*wx45.y*smoothstep(332.,536.,p.z);''')
    edit(' function weather44(amount=1,cold=0){',''' function weather44(amount=1,cold=0,storm=0,flash=0,wind=null){
  wind45x.lerp(new T.Vector2(wind?.x||0,wind?.z||0),.065)
  wx45.value.set(storm,flash,wind45x.x,wind45x.y)''')
    return s
