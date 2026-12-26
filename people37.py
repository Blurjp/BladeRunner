"""Register Nightjar close-ups without changing old interviews or movement."""
from pathlib import Path


def apply_people37(s):
    def edit(anchor, new):
        nonlocal s
        if s.count(anchor) != 1:
            raise ValueError(('people37', s.count(anchor), anchor))
        s = s.replace(anchor, new, 1)

    edit(' dress36(look,own)\n return look',
         ' dress36(look,own)\n if([17,12,18].includes(id))keepsake37(look,own)\n return look')
    edit('reach:talk?.28*Math.sin(r.time*3.3):0},dt,r.time)',
         'reach:(talk&&!r.speech33.scene37)?.28*Math.sin(r.time*3.3):0},dt,r.time)')
    edit('  perform36(r,actor,talk,dt)\n',
         '''  if(talk&&r.speech33.scene37&&i<3)perform37(r,actor,dt)
  else perform36(r,actor,talk,dt)
  if(actor.look35.charm37)swing37(actor.look35,r,dt)
''')
    edit('  const frame=cut36(r,h,angle,dt),side=frame.side',
         '  const frame=r.speech33.scene37&&r.speech33.i<3?cut37(r,h,angle,dt):cut36(r,h,angle,dt),side=frame.side')
    shot = "  r.c.position.copy(o);r.c.lookAt(target);r.c.fov=frame.fov;r.c.updateProjectionMatrix()"
    edit(shot, shot + "\n  if(frame.insert37)detailShot37(r,room.cast[r.speech33.i],frame)")
    return s + '\n' + Path('people37.js').read_text() + '\n'
