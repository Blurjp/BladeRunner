"""Bind character closeups only in the playable South Port scenes."""
import json
from pathlib import Path


def apply_people36(s):
    def replace(a, b):
        nonlocal s
        if s.count(a) != 1:
            raise ValueError(('people36', s.count(a), a))
        s = s.replace(a, b, 1)

    # Reuse the measured face contours already shipped with the project.
    # Only the jaw outline and orbital corners are needed in this build.
    points = json.loads(Path('landmarks19.json').read_text())
    edge = [10, 109, 67, 103, 54, 21, 162, 127, 234, 93, 132, 58, 172,
            136, 150, 149, 176, 148, 152, 377, 400, 378, 379, 365, 397,
            288, 361, 323, 454, 356, 389, 251, 284, 332, 297, 338]
    landmarks = {}
    for actor in json.loads(Path('post33.json').read_text())['staff']:
        data = points[str(actor)]
        p = data['landmarks']
        landmarks[actor] = dict(
            size=data['size'],
            contour=[[round(p[j][0], 1), round(p[j][1], 1)] for j in edge],
            corners=[[round(p[j][0], 1), round(p[j][1], 1)] for j in [33, 133, 362, 263]]
        )

    replace(' if(id>=0)groom35(look,own)', ' if(id>=0)groom35(look,own)\n dress36(look,own)')
    replace(' stepPilot35(r,dt,distance)\n', ' stepPilot35(r,dt,distance)\n listen36(r,dt,distance)\n')
    replace('  stepCrew35(r,actor,id,talk,dt)', '  stepCrew35(r,actor,id,talk,dt)\n  perform36(r,actor,talk,dt)')
    replace('  const side=Math.cos(r.time*.44)*.047', '  const frame=cut36(r,h,angle,dt),side=frame.side')
    replace('  const o=toWorld33(r,h.x+1.41*Math.sin(angle)+side*Math.cos(angle),1.646,h.z+1.41*Math.cos(angle)-side*Math.sin(angle))',
            '  const o=toWorld33(r,h.x+frame.arm*Math.sin(angle)+side*Math.cos(angle),frame.y,h.z+frame.arm*Math.cos(angle)-side*Math.sin(angle))')
    replace('  const target=toWorld33(r,h.x-.057*Math.cos(angle),1.591,h.z+.057*Math.sin(angle))',
            '  const target=toWorld33(r,h.x-frame.cheat*Math.cos(angle),frame.aim,h.z+frame.cheat*Math.sin(angle))')
    replace('  r.c.position.copy(o);r.c.lookAt(target);r.c.fov=33;r.c.updateProjectionMatrix()',
            '  r.c.position.copy(o);r.c.lookAt(target);r.c.fov=frame.fov;r.c.updateProjectionMatrix()')
    # Keep the existing lens pipeline for all other game modes. Wider aperture
    # uses additional taps only when a physical face is in the finder.
    replace('focus32:{value:0},grade32:', 'portrait36:{value:0},focus32:{value:0},grade32:')
    replace('uniform float focus32, grade32;', 'uniform float focus32, grade32, portrait36;')
    replace('for(int j=0;j<14;j++){\\n    float t=float(j)+.5;',
            'for(int j=0;j<26;j++){\\n    if(j>=14&&portrait36<.5)break;\\n    float t=float(j)+.5;')
    replace('sin(theta)*1.2)*sqrt(t/14.)', 'sin(theta)*1.2)*sqrt(t/(14.+12.*portrait36))')
    replace('disc*defocus*vec2(px.x/px.y,1.)*.007;', 'disc*defocus*vec2(px.x/px.y,1.)*(.007+.005*portrait36);')
    replace('  u.grade32.value=active32(r)||r.room?.post33?1:0',
            '  u.grade32.value=active32(r)||r.room?.post33?1:0\n'
            '  u.portrait36.value=+(r.speech33?.i<6&&!!r.speech33.frame36)\n'
            '  if(u.portrait36.value)u.focus32.value=r.speech33.frame36.focus')
    replace('  dome.scale.set(.228,.156,.244);dome.position.set(0,.158,-.009)',
            '  dome.scale.set(.234,.156,.255);dome.position.set(0,.17,-.009)')
    replace('brim.position.set(0,.124,.016)', 'brim.position.set(0,.134,.016)')
    return (s + '\nconst masks36=' + json.dumps(landmarks, separators=(',', ':')) +
            '\n' + Path('people36.js').read_text() + '\n')
