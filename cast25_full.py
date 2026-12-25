"""Use the saved rig study without writing over it. Run inside V25.
blender -b /tmp/Passengers_V25.blend -t 2 --python-exit-code 1 -P cast25_full.py -- /tmp/passenger_pairs
python cast25_full.py --board /tmp/passenger_pairs /tmp/Passengers_V25_full.jpg
"""
import sys,os
if '--board' in sys.argv:
    from pathlib import Path
    from playwright.sync_api import sync_playwright
    import tempfile,json
    p=json.loads(Path('cast25.json').read_text())
    names=['Minnow','Claret','Kite','Ox','Lucent','Daybreak']
    html="""<!doctype html><html lang="en"><meta charset="utf-8"><title>Passengers</title>
    <style>
    *{margin:0;box-sizing:border-box}body{background:#09151a;color:#f9eedc;padding:40px 48px;width:1404px}
    header,footer,figcaption{display:flex;align-items:center;justify-content:space-between}
    header{border-bottom:1px solid #43636d;padding-bottom:24px;font:500 18px monospace;text-transform:uppercase;letter-spacing:.12em;color:#acd7da}
    strong{color:#fabe7e;font-size:21px}
    main{display:grid;grid-template-columns:repeat(3,424px);gap:32px 18px;margin:34px 0}
    h1{font:normal 58px Georgia,serif;margin:24px 0;letter-spacing:-.04em}
    img{display:block}figure{position:relative}
    b,footer{color:#93cfce;font:16px monospace;letter-spacing:.12em;text-transform:uppercase}
    b{color:#ffcd9e}
    figcaption{font:24px Georgia,serif;padding:12px 2px}
    footer{border-top:1px solid #43636d;padding-top:24px}
    </style><body><header><strong>The Ebb Line</strong><span>Between Stations</span><span>Cast · V25</span></header>
    <h1>Passengers in motion</h1><main>"""
    for n in range(6):
     u=(Path(sys.argv[-2])/f'{n:02d}.jpg').resolve().as_uri()
     html+=f'<figure><img src="{u}"><figcaption><span>{p[2*n]["name"]}</span><span>{p[2*n+1]["name"]}</span></figcaption><b>{names[n]}</b></figure>'
    html+='</main><footer><span>Blender 4.3.2 &nbsp; / &nbsp; Cycles renders</span><span>Left · Walk &nbsp; / &nbsp; Right · Idle</span></footer></body></html>'
    with tempfile.TemporaryDirectory() as temp,sync_playwright() as pw:
     file=Path(temp)/'whole.html';file.write_text(html)
     b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium'),args=['--no-sandbox','--allow-file-access-from-files'])
     tab=b.new_page(viewport={'width':1404,'height':1150})
     tab.goto(file.as_uri())
     assert tab.evaluate('Promise.all([...document.images].map(x=>x.decode())).then(()=>document.images.length)')==6
     tab.screenshot(path=sys.argv[-1],quality=97,full_page=True)
     b.close()
    sys.exit(0)
import bpy,json
from mathutils import Vector
from pathlib import Path
A=bpy.data
sc=bpy.context.scene
fits=json.loads(Path('cast25.json').read_text())
sc.render.resolution_x=424;sc.render.resolution_y=432
sc.render.image_settings.file_format='JPEG';sc.render.image_settings.quality=96
sc.cycles.samples=10
dest=Path(sys.argv[-1]);dest.mkdir(exist_ok=True,parents=True)
for n in range(6):
    x=n*10
    sc.frame_set(1+48*n)
    c=A.objects['Portrait / '+fits[2*n]['name']];sc.camera=c
    for o in sc.objects:
        o.hide_render=(abs(o.matrix_world.translation.x-x)>2.4 or o.name.startswith(('Higgsfield','Strip')))
        if o.type=='LIGHT' and not o.hide_render:o.data.energy*=1.43
    c.data.ortho_scale=2.194;c.location.z=1.02
    c.rotation_euler=(Vector((x,0,1.015))-c.location).to_track_quat('-Z','Y').to_euler()
    for j in (0,1):
        name=fits[2*n+j]['name']
        rig=A.objects['Rig / '+name]
        rig.location.x=x+(-.449 if j==0 else .449)
        rig.rotation_mode='XYZ'
        rig.rotation_euler.z+=.225 if j==0 else -.225
        rig.animation_data_create()
        track=rig.animation_data.nla_tracks.new()
        track.strips.new('Rehearsal',1+48*n-5-j*8,A.actions[name+' / '+('Walk' if j==0 else 'Idle')])
        for child in rig.children:child.hide_render=False
        rig.hide_render=False
    sc.frame_set(1+48*n)
    bpy.context.view_layer.update()
    sc.render.filepath=str(dest/f'{n:02d}.jpg')
    bpy.ops.render.render(write_still=True)
