"""Make an offline, browsable Higgsfield source archive from originals and the game asset manifest."""
from pathlib import Path
from html import escape
from zipfile import ZipFile, ZIP_STORED
import json,struct,sys
items=json.loads(Path('artwork17.json').read_text())
output=Path(sys.argv[1] if len(sys.argv)>1 else 'Higgsfield_V17.zip')
page="""<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>The Ebb Line / Art archive</title>
<style>
*{box-sizing:border-box}body{background:#071218;font:16px/1.6 system-ui;color:#dce7e5;margin:4vw auto;padding:0 4vw;max-width:1800px}
header{padding:3em 0;border-top:1px solid #aeb9bf66}small{font:13px monospace;letter-spacing:.1em;color:#e2a767}h1{font:clamp(54px,7vw,112px)/1.1 Georgia;margin:22px 0;color:#fff1d9;letter-spacing:-.05em}
h2{font:32px Georgia;padding:26px 0 8px}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(360px,100%),1fr));gap:2vw}
section{margin:0 0 1.4em}img{object-fit:contain;display:block;width:100%;height:clamp(175px,17vw,352px);background:#03090c}
a{text-decoration:none;color:inherit}summary{cursor:pointer;color:#afbfc4}p{max-width:680px;color:#d8ddd4}
a:hover{color:#f4bc7e}b{display:block;padding:.6em 0 .2em;font-weight:500}details p{font-size:14px}
</style><header><small>DISTRICT 09 &nbsp; / &nbsp; V17 &nbsp; / &nbsp; HIGGSFIELD</small><h1>The Ebb Line</h1>
<p>South Port at night. Production artwork for the city, vehicles, cast and lighting. Select a frame for its original PNG. Each number matches the JPEG used by the game. Expand the notes to see the generation prompt.</p></header>"""
with ZipFile(output,'w',compression=ZIP_STORED) as z:
    for start,end,title in [(76,84,'Towers and storefronts'), (84,88,'Advertising and rail'), (88,92,'Impact materials'), (92,96,'The cast and dry dock'), (96,100,'Lighting, pavement and the port')]:
        page+='<h2>'+title+'</h2><main>'
        for i in range(start,end):
            row=next(r for r in items if r['index']==i)
            f=Path('originals',str(i)+'.png')
            with f.open('rb') as fh:
                meta=fh.read(24)
            assert meta.startswith(b'\x89PNG')
            w,h=struct.unpack('>II',meta[16:])
            name=row['name'].replace('_',' ');url=f'Originals/{i}_{row["name"]}.png'
            z.write(f,url)
            z.write(f'maps/{i}.jpg',f'Preview/{i}.jpg')
            page+=f'<section><a href="{url}"><img alt="{name}" loading="lazy" src="Preview/{i}.jpg"><b>{i} &nbsp; {name}</b></a><small>{w} × {h} &nbsp; PNG</small><details><summary>Prompt</summary><p>{escape(row["prompt"])}</p></details></section>'
        page+='</main>'
    z.writestr('Index.html',page+'</html>')
    z.write('artwork17.json')
with ZipFile(output) as z:
    assert z.testzip() is None and len(z.namelist())==2+2*len(items)
print(output,output.stat().st_size)
