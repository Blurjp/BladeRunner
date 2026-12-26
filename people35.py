"""Bind the Nightjar look pass only to the pilot and the named interview rigs."""
from pathlib import Path


def apply_people35(s):
    def after(anchor, line):
        nonlocal s
        if s.count(anchor) != 1:
            raise ValueError(('people35', s.count(anchor), anchor))
        s = s.replace(anchor, anchor + '\n' + line, 1)

    after(' r.avatar=openWard18(0,24);r.eli=r.avatar.actor',
          ' r.avatar.look35=fit35(r.eli,r.avatar.own,-1)')
    after(" pose22(a,distance<.001?'Idle':spd>4?'Run':'Walk',dt,{virtual:{x:q.x,z:q.z},offset:0})",
          ' stepPilot35(r,dt,distance)')
    after(' cabinKey34(room,r.speech33)', ' shapeKey35(room,r.speech33)')
    after('  r.people29.move(actor,{x,z,angle:axis,id:-800-i,inside:true,staff:true,talk,voice33:talk?r.voice33:null,host:true,reach:talk?.28*Math.sin(r.time*3.3):0},dt,r.time)',
          '  stepCrew35(r,actor,id,talk,dt)')
    return s + '\n' + Path('people35.js').read_text() + '\n'
