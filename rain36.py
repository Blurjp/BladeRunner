"""Fit precipitation optics and moving light to the existing HDR pipeline."""
from pathlib import Path


def apply_rain36(s):
    def replace(old, new):
        nonlocal s
        assert s.count(old) == 1, ('rain36', s.count(old), old[:80])
        s = s.replace(old, new, 1)

    def after(old, extra):
        replace(old, old + '\n' + extra)

    after(' const district35={panel,face,gray,lit,neon:neon35}',
          ' const relays36=relayLights36(r,root,skyU,gray,neon35)')
    after('   if(dst<3.6){street(p);ornaments(p)}\n  }', '  relays36.rig(byCell)')
    after('    glazing35(sh,skyU)', '    receive36(sh,skyU)')
    replace('const skyU={plate:', 'const skyU={cloud36:{value:0},plate:')
    replace('uniform float clock,rain;', 'uniform float clock,rain,cloud36;')
    replace(" 'gl_FragColor=vec4(color,1.);}'].join('\\n')})))\n sky.renderOrder=-10;",
            " undercloud36(),\n 'gl_FragColor=vec4(color,1.);}'].join('\\n')})))\n sky.renderOrder=-10;")
    after('  fly35(t,x,z)', """  relays36.step(t,x,z)
  const pulse36=skyU.cloud36.value=storm36(t)
  if(r.d.light===1){
   sun.intensity=1.9+.76*pulse36
   fill.intensity=.79+.14*pulse36
  }""")

    # The bridge camera looks out from in front of the hull. Keep its inside
    # blades and the exterior set on the same phase without adding ship parts
    # to the structural solver.
    after(' const ship=courier33()\n finishShip34(ship)', ' ship.root.userData.wet36=()=>r.d.light===1')
    replace('s*(.09+.38*Math.cos(t*2.21))', 's*(.09+.38*drive36(t,root.userData.wet36?.()??true))')
    after(' part(unit,coal,0,.689,-.872,2.08,.08,.09)',
          ' const wipe36=bridge36(r,n,root,part,unit,coal,titan,ochre)')
    after('  const c=r.c,inside=n.cam===2', '  wipe36(dt)')
    replace('const uniforms={orient35:', 'const uniforms={flight36:{value:new T.Vector4(0,0,0,0)},orient35:')
    after(' mist35(),', ' windshield36(),')
    replace(" 'if(storm>0.)c+=.126*vec3(.71,.84,1.)*(weather(p,1.)+weather(p,1.46))*storm;',",
            """ 'if(storm>0.){',
 'float rainDepth36=smoothstep(1.09,5.6,depthM32(p));',
 'c+=mix(.126,.069,flight36.x)*vec3(.71,.84,1.)*(weather(p,1.)+weather(p,1.46))*storm*rainDepth36;',
 'if(flight36.x>.5)c=bridgeFilm36(c,p,halo,soft);}',""")
    after('  u.storm.value=+(r.d.light===1)*(1-blend);u.air.value=1-blend',
          """  const n36=r.nj34
  const wet36=u.storm.value>.9&&n36?.cam===2&&(n36.mode==='fly'||n36.mode==='chase')
  if(wet36){u.flight36.value.copy(n36.film36);u.flight36.value.x=1}
  else u.flight36.value.set(0,0,0,0)""")
    return s+'\n'+Path('rain36.js').read_text()+'\n'
