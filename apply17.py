"""Rebuild South Port V17 from local, versioned sources."""
from pathlib import Path
from district17 import patch_district
from motion17 import patch_motion
from impact17 import patch_impact
exec(Path('apply16.py').read_text().split("\nexec(open('build.py')")[0])
for i in range(76,100):
    panels[str(i)]=pic(i)
Path('panels13.json').write_text(json.dumps(panels))
sounds={f.stem:'data:audio/mpeg;base64,'+base64.b64encode(f.read_bytes()).decode() for f in sorted(Path('audio17').glob('*.mp3'))}
assert len(sounds)==6
Path('audio17.json').write_text(json.dumps(sounds))
s=patch_motion(patch_impact(patch_district(s)))
edit("slot='ebb09en16'","slot='ebb09en17'")
edit("localStorage.getItem(slot)||localStorage.getItem('ebb09en15')","localStorage.getItem(slot)||localStorage.getItem('ebb09en16')||localStorage.getItem('ebb09en15')")
edit("V16 EN &nbsp;","V17 EN &nbsp;")
edit("a.download='EbbLine-V16-'", "a.download='EbbLine-V17-'")
edit("art15(70)+')\"><article class=\"copy15\">'","art15(99)+')\"><article class=\"copy15\">'")
edit("""'<div class="rail15">'+btn('Free drive & flight',""","""'<div class="rail15 new17">'+btn('Port after dark',()=>tour17())+btn('Character Studio',()=>studio17())+btn('Crash Lab',()=>lab17())+
 btn('Free drive & flight',""")
edit('function renderCity(now){', 'function renderCity(now){\n light17(world17)')
edit("function grade12(t){", "function grade12(t){\n light17(t)")
edit("renderer.render(sc,c)\n}\ndocument.addEventListener('visibilitychange'", "grade12(t)\n}\ndocument.addEventListener('visibilitychange'")
edit("const uniforms={beauty:", "const uniforms={focal17:{value:1},look17:{value:1},clip17:{value:new T.Vector2(.08,86)},beauty:")
start=s.index(' fragmentShader:',s.index('const shader=new T.ShaderMaterial({uniforms'))
end=s.index('display.add(new T.Mesh(new T.PlaneGeometry',start)
s=s[:start]+' fragmentShader:'+json.dumps(Path('finish17.glsl').read_text())+'})\n'+s[end:]
edit("document.body.appendChild(renderer.domElement)","renderer.shadowMap.type=T.PCFShadowMap\ndocument.body.appendChild(renderer.domElement)")
edit("wm.transparent=true;", "wm.uniforms.pool17={value:null};wm.transparent=true;")
edit(" uniform float phase;\n varying vec2 pavement;", " uniform float phase;\n uniform sampler2D pool17;\n varying vec2 pavement;")
edit("float grit=sm(q*170.);", """float stain17=texture2D(pool17,q*.14).g;
 oil=clamp(.70*oil+.40*stain17,0.,1.);
 float grit=.66*sm(q*170.)+.34*stain17;""")
edit("await preload13()\n","await preload13()\n wm.uniforms.pool17.value=detailMap17(98)\n")
edit("mirror.material.uniforms.streetOrigin={value:new T.Vector2()}","mirror.material.uniforms.pool17=wm.uniforms.pool17\n  mirror.material.uniforms.streetOrigin={value:new T.Vector2()}")
edit("s.uniforms.weave13={value:weave}","s.uniforms.weave13={value:weave};s.uniforms.beads17={value:detailMap17(94)};s.uniforms.hide17={value:detailMap17(95)}")
edit("uniform sampler2D weave13;", "uniform sampler2D weave13,beads17,hide17;")
edit("diffuseColor.rgb*=mix(1.,.94+min(.25,2.0*yarn),layer);",
"""vec2 clothUV=(rest13.xy+vec2(.54*rest13.z,-rest13.z*.17))*2.65;
  float bead=texture2D(beads17,clothUV).r;
  float hide=texture2D(hide17,clothUV*.58).g;
  float coat=smoothstep(.24,.41,rest13.y)*(1.-smoothstep(1.36,1.46,rest13.y));
  float weather=clamp(.84*bead+.48*hide,0.,1.);
  diffuseColor.rgb*=mix(1.,.91+min(.23,1.75*yarn),layer)*mix(1.,.905+.26*hide+.21*bead,coat);""")
edit("hide+.21*bead,coat);"+chr(96)+")","hide+.21*bead,coat);"+chr(96)+""").replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\\nroughnessFactor=mix(roughnessFactor,clamp(.66-weather*.59,.13,.72),coat*.71);')""")
edit(" if(t.lab17)return keyLab17(t,k)", " if(t.tour17)return keyTour17(t,k)\n if(t.lab17)return keyLab17(t,k)")
edit(" if(t.lab17)dt=clockLab17(t,dt)", " if(t.tour17){t.tour17.liveDt=dt;if(t.tour17.still)dt=0}\n if(t.lab17)dt=clockLab17(t,dt)")
edit(" if(t.lab17)cameraLab17(t,p)", " if(t.tour17)trackTour17(t,t.tour17.liveDt||dt)\n if(t.lab17)cameraLab17(t,p)")
edit(" grade12(t);if(t.demo&&!t.health"," ambient17(t);grade12(t);photo17(t);if(t.demo&&!t.health")
edit("function close11(){\n if(!bay)return","function close11(){\n if(!bay)return\n quiet17(bay)")
edit("let t=bay;t.idle=true;acts=[];keys={}\n panel('SOUTH PORT'", "let t=bay;t.idle=true;acts=[];keys={};quiet17(t)\n panel('SOUTH PORT'")
edit("control('c',lab.orbit?'Follow C':'Orbit C')+control('escape','Exit')","control('c',lab.orbit?'Follow C':'Orbit C')+buttonSound17()+control('escape','Exit')")
edit("btn('FX',()=>cinema=!cinema)+btn('Hangar'", "btn('FX',()=>cinema=!cinema)+(t.route15?'':buttonSound17())+btn('Hangar'")
edit("function stopRadio15(){", "function stopRadio15(){if(s?.mute15)quiet17(bay);")
edit("if(room15)return move15(dt)","if(room15){quiet17(bay);return move15(dt)}")
edit("t.mirror.position.x=p.x;t.mirror.position.z=p.z", "if(t.tour17)p=t.c.position\n  t.mirror.position.x=p.x;t.mirror.position.z=p.z")
edit(' f.hold15={alt:clamp(p.y,205,525)', ' quiet17(f)\n f.hold15={alt:clamp(p.y,205,525)')
edit('function journal15(){','function journal15(){quiet17(bay)')
s+='\n'+'\n'.join(Path(f).read_text() for f in ['audio17.js','lighting17.js','camera17.js'])
Path('game.js').write_text(s)
exec(open('build.py').read())
