"""Build Rain Check. The full bundle and the compact GitHub checkout use the same entry point."""
from pathlib import Path
import os
if os.getenv('FAST27') and Path('base27.js').exists():
    s=Path('base27.js').read_text()
    def edit(a,b):
        global s
        if s.count(a)!=1:raise RuntimeError('Ambiguous target '+a+' '+str(s.count(a)))
        s=s.replace(a,b,1)
else:
    exec(Path('apply26.py').read_text().split("\nif not os.getenv('SOURCE26')")[0])
    Path('base27.js').write_text(s)
from dialogbank27 import embed27
if not os.getenv('FAST27') or not Path('audio27.json').exists():embed27()
edit("slot='ebb09en26'","slot='ebb09en27'")
edit("localStorage.getItem(slot)||localStorage.getItem('ebb09en25')","localStorage.getItem(slot)||localStorage.getItem('ebb09en26')||localStorage.getItem('ebb09en25')")
edit("a.download='EbbLine-V26-'", "a.download='EbbLine-V27-'")
edit('normalize25(v);normalize26(v);','normalize25(v);normalize26(v);normalize27(v);')
edit("import spoken19 from './audio26.json'","import spoken19 from './audio27.json'")
edit('const file26=()=>s.window26??=new26()','const file26=()=>port24?.dispatch27?state27().log:(s.window26??=new26())')
edit('a.location=r.open25.snapshot();a.k=r.k;',"""if(r.dispatch27){
  const q=r.foot27
  state27().foot=q?{x:q.x,z:q.z,yaw:q.yaw}:null
 }
 a.location=r.open25.snapshot();a.k=r.k;""")
edit('persist26(r);dropSite26(r);r.excursion26=false','persist26(r);dropFoot27(r,true);dropSite26(r);r.excursion26=false')
edit('r.arrived26=(i,x,z)=>{','r.arrived26=(i,x,z)=>{\n  if(r.dispatch27)return transition27(r,i)')
edit('function drivePanel26(r){','function drivePanel26(r){\n if(r.dispatch27&&r.mode==="drive"&&!r.inside25)return dispatchPanel27(r)')
edit("map26)+button24('pilot26'","map26)+(r.road.water||file26().carry?'':button24('walk27','Park · L',()=>alight27()))+button24('pilot26'")
edit('function tick26(r,dt){','function tick26(r,dt){\n if(r.shot27){const u=(r.shot27.t+=dt)/2.65;r.open25.descent27(Math.min(1,u),dt);if(u>=1)finishLanding27();return}\n if(r.foot27)return tickFoot27(r,dt)')
edit("if(r.site26)return siteKeys26(e,k)","""if(r.foot27||r.dispatch27)return useStreetKeys27(e,r,k)
 if(r.mode==='drive'&&k==='l'&&!r.road.water&&!file26().carry)return alight27()
 if(r.site26)return siteKeys26(e,k)""")
edit("r.mode==='stroll'?0:2.7","r.mode==='stroll'||r.mode==='street'?0:2.7")
edit("r.excursion26?!r.site26&&!r.inside25","r.excursion26?!r.site26&&!r.inside25&&(!r.foot27||r.foot27.radio)")
edit("r.site26?stop26(r.site26.i).name:portInfo24(r.k)[1]","r.foot27?districts27[r.foot27.i]:r.site26?stop26(r.site26.i).name:portInfo24(r.k)[1]")
edit("r.excursion26&&!r.site26&&!r.inside25&&id>=30","contact&&r.excursion26&&id>=30")
edit("id>=42&&!r.inside25&&!r.site26?img24","contact&&id>=42&&!r.inside25&&!r.site26?img24")
edit("r.open25={step,dispose,setPilot,snapshot,returnTo,",Path('streetframe27.js').read_text()+"\n r.open25={step,dispose,setPilot,snapshot,returnTo,outside27,park27,survey27,descent27,reflection27,")
edit('const seaShift={value:new T.Vector2()},pace={value:0}', '''const seaShift={value:new T.Vector2()},pace={value:0}
 const wet27={value:0},size27={value:new T.Vector2()},mirrorMap27={value:null},reflected27=new T.PerspectiveCamera()
 let target27=null''')
edit('sh.uniforms.shift25=seaShift;', '''sh.uniforms.enable27=wet27;sh.uniforms.extent27=size27;sh.uniforms.mirror27=mirrorMap27
  sh.uniforms.shift25=seaShift;''')
edit('uniform vec2 shift25;','uniform float enable27;uniform sampler2D mirror27;uniform vec2 extent27;uniform vec2 shift25;')
edit('renderer.setRenderTarget(rt);if(r.inside25)composite25(r);', 'if(r.open25?.reflection27)r.open25.reflection27(w,h);renderer.setRenderTarget(rt);if(r.inside25)composite25(r);')
edit("note=calls[count]||services", "note=(r.dispatch27?districts27[count]:calls[count])||services")
edit("stop26(i).name+(f.cases[i]>=0?'  ✓':'')","(r.dispatch27?districts27[i]:stop26(i).name)+((r.dispatch27?i<state27().decisions.length:f.cases[i]>=0)?'  ✓':'')")
edit("const lp=ctx.createBiquadFilter();lp.frequency.value=[680,1220,1540,950,530,380][q.i]","const lp=ctx.createBiquadFilter();lp.frequency.value=[680,1220,1540,950,530,380][q.i]||780")
edit("'float solid=1.-smoothstep(.10,.20,abs(nearLane-12.));',", "   "+repr(Path('wet27.glsl').read_text())+",\n    'float solid=1.-smoothstep(.10,.20,abs(nearLane-12.));',")
edit("el.style.backgroundImage='url('+frames25[1]+')'","el.style.backgroundImage='url('+frames25[6]+')'")
edit("THE NIGHT SERVICE &nbsp; / &nbsp; V26","NIGHT SHELTERS &nbsp; / &nbsp; V27")
edit("'<p>“Someone keeps paying my mother’s fare.”</p>'+","""'<p>“She’s on the other side of it, holding the handle.”</p>'+
 btn('<span><small>'+(s.rain27?.intro?'Resume &nbsp; / &nbsp; '+s.rain27.decisions.length+' of 6 reports':'New investigation &nbsp; / &nbsp; Street level')+'</small>Rain Check</span><strong>→</strong>',dispatch27,'start27')+""")
edit("el.querySelector('.start26').setAttribute","""const windowSeat=el.querySelector('.start26')
 windowSeat.textContent='The Window Seat';nav.prepend(windowSeat)
 el.querySelector('.start26').setAttribute""")
edit("if(s.window26?.end>=0)notes+","if(s.rain27?.played)notes+='<p><em>Rain Check</em></p><p>'+rainStory27.endings[end27(s.rain27)].title+'</p>'\n if(s.window26?.end>=0)notes+")
s+='\n'+'\n'.join(Path(n+'27.js').read_text() for n in ['commuters','promenade','shelter','path','dispatch','boulevard','field'])
Path('game.js').write_text(s)
template=Path('stage26.html').read_text().replace('.lobby26 .start26','.lobby26 .start27').replace('.lobby26 button.start26','.lobby26 button.start27')
Path('stage27.html').write_text(template.replace('</style>',Path('street27.css').read_text()+'\n</style>'))
if not os.getenv('SOURCE27'):
    from pack22 import pack
    pack('game.js','stage27.html','D09.html')
