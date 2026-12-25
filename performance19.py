"""Attach speech profiles to the completed Blender cast.
blender -b -t 2 --factory-startup --python-exit-code 1 -P performance19.py -- /tmp/South_Port_Residents_V19.blend /tmp/South_Port_Performances_V19.blend
"""
import bpy,sys,os,math,json,hashlib,bisect
from pathlib import Path
args=sys.argv[sys.argv.index('--')+1:]
source,output=map(lambda n:Path(n).resolve(),args[:2])
here=Path(__file__).parent
def read(f):return json.loads((here/(f+'.json')).read_text())
roster=read('residents18')
voices=read('peopleNorth18')+read('peopleSouth18')
timing=read('timing19')
media=here/'voices19'
if '--draft' in args:
    override=here.parent/'retakes'
    timing.update(json.loads((override/'retakes.json').read_text()))
def data(i):
    words=voices[i]['greeting']
    key=f'{i:02}_'+hashlib.sha256(words.encode()).hexdigest()[:14]
    p=media/(key+'.mp3')
    if '--draft' in args and (override/'voices19'/p.name).exists():p=override/'voices19'/p.name
    return words,timing[key],p
family=[[0,0,0,0],[.016,1,0,0],[.14,.45,.03,.15],[.48,0,0,.88],[.4,0,.72,.04],[.76,0,.3,.07],[.24,.17,.32,0],[.32,0,.05,.1]]
def viseme(row,s):
    track=row['track']
    t=s*100
    if s<0 or s>=row['duration']-.025:return [0]*4
    i=2*max(0,bisect.bisect_right(track[::2],t)-1)
    cur=family[track[i+1]]
    prev=family[track[i-1] if i else 0]
    nxt=family[track[i+3] if i+3<len(track) else 0]
    u=.5*max(0,1-(t-track[i])/4.1)
    v=.5*max(0,1-((track[i+2] if i+2<len(track) else row['duration']*100)-t)/4.1)
    x=[a*(1-u-v)+b*u+c*v for a,b,c in zip(cur,prev,nxt)]
    x[0]=max(0,min(1,x[0]*(1-.77*x[1])))
    return x
bpy.ops.wm.open_mainfile(filepath=str(source))
A=bpy.data
scene=bpy.context.scene
assert scene.render.fps==24 and scene.frame_end==1440 and len(scene.timeline_markers)==6
first=1441
seq=scene.sequence_editor_create()
stage=seq.sequences if hasattr(seq,'sequences') else seq.strips
sheet=A.texts.new('00  /  VOICE SESSION')
sheet.write("""SOUTH PORT   /   VOICE SESSION     ·     24 FPS
Frames 1–1440 are the costume and motion rehearsal.
The second pass starts at frame 1441. Select a named camera marker and play.
The dialogue is packed. The timeline scrubs and plays in sync with the jaw,
smile, blink and brow keys. Each performance has an independent NLA strip.
The story, field interviews and alternate outcomes are in the playable release.
Use the camera view and material preview or F12 to see the original face materials.

""")
timeline=[]
for j,entry in enumerate(roster):
    name=entry['name'];words,row,p=data(j)
    rig=A.objects['Rig / '+name]
    body=A.objects['Actor / '+name]
    cam=A.objects['Portrait / '+name]
    start=first+6
    sound=stage.new_sound(name,str(p),1,start)
    sound.volume=.92
    sound.name=f'{j+1:02}   /   {name}'
    sound.sound.name=name+' / First meeting'
    end=max(start+math.ceil(row['duration']*24),sound.frame_final_end)+11
    mark=scene.timeline_markers.new(f'{j+1:02} / {name}',frame=first)
    mark.camera=cam
    cam.data.ortho_scale=1.74
    cam.location.z-=.075*rig.scale.z
    cam['First take']=first
    cam['Dialogue']=words
    track=rig.animation_data.nla_tracks.new();track.name='06 / Recorded speech'
    act=A.actions[name+' / Talk']
    clip=track.strips.new('Spoken greeting',first,act)
    clip.name='On air / '+name
    lo,hi=act.frame_range
    clip.repeat=(end-first)/(hi-lo)
    clip.extrapolation='NOTHING';clip.blend_in=6;clip.blend_out=7
    keys=body.data.shape_keys
    block=keys.key_blocks
    for f in range(first-1,end+1):
        jaw,close,wide,rounding=viseme(row,(f-start)/24)
        age=(f-first)/24
        active=max(0,min(1,(f-first)/7,(end-f)/8))
        blink=min(abs(f-first-20-j%8),abs(f-end+17),abs(f-first-83-j%13))
        values={'JawOpen':.86*jaw,'Smile':(.031+.17*wide)*active,'Blink':max(0,1-blink/2.6)*active,
                'BrowRaise':(.096+.19*jaw+.086*math.sin(age*1.9+.3))*active}
        for k,x in values.items():
            block[k].value=x;block[k].keyframe_insert('value',frame=f,group=k)
    for curve in keys.animation_data.action.fcurves:
        for kp in curve.keyframe_points:
            if kp.co.x>=first-1:kp.interpolation='LINEAR'
    sheet.write(f'{first:04}   {name}   /   {entry["role"]}\n{words}\n\n')
    timeline.append((name,first,start,end))
    first=end
scene.frame_end=first-1;scene.render.use_sequencer=False
scene.sync_mode='AUDIO_SYNC'
scene.render.threads=2
scene.render.resolution_percentage=63
scene.frame_set(1441)
for snd in A.sounds:
    if not snd.packed_file:snd.pack()
bpy.ops.file.pack_all()
bpy.ops.wm.save_as_mainfile(filepath=str(output),compress=True)
bpy.ops.wm.open_mainfile(filepath=str(output))
scene=bpy.context.scene
assert len(bpy.data.sounds)==24 and all(a.packed_file for a in bpy.data.sounds)
assert len(scene.timeline_markers)==30
assert len([o for o in bpy.data.objects if o.type=='CAMERA'])==30
for j,(name,first,start,end) in enumerate(timeline):
    body=bpy.data.objects['Actor / '+name]
    curve=next(c for c in body.data.shape_keys.animation_data.action.fcurves if 'JawOpen' in c.data_path)
    row=data(j)[1]
    assert max(curve.evaluate(f) for f in range(start,end))>.3
    assert max(abs(curve.evaluate(f)-viseme(row,(f-start)/24)[0]*.86) for f in range(start,end))<.0001
    scene.frame_set(first+3)
    assert scene.camera.name=='Portrait / '+name
    assert body.data.shape_keys.key_blocks['Portrait fit'].value==1
print('Verified 24 packed performances, 30 camera markers, every matching jaw key, end frame',scene.frame_end)
if '--mix' in args:
    scene.frame_start=1441;scene.frame_end=timeline[0][-1]-1
    bpy.ops.sound.mixdown(filepath='/tmp/voicecheck19.wav',container='WAV',codec='PCM',format='S16')
