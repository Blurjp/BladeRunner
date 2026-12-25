"""Pack the seventeen original stills and the compressed texture set."""
import json,html,sys,zipfile
from pathlib import Path
from PIL import Image
src=Path(sys.argv[1])
out=Path(sys.argv[2])
rows=json.loads(Path('artwork19.json').read_text())
assert len(rows)==17 and len(set(r['job_id'] for r in rows))==17
names= [a['title'] for a in json.loads(Path('arc19.json').read_text())]+['Breakwater Clinic','Lantern Court','Tideglass Hotel','Terminal Nine','Slipway Six','Beacon Studios','North Sea','Copper Sound','Moon Basin','Orchid Coast','Night Flight']
page="""<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>The Ebb Line · Art department</title>
<style>*{box-sizing:border-box}body{margin:4% auto;padding:0 4vw;max-width:1500px;background:#060e14;color:#f4ecdf;font:17px/1.6 system-ui}h1,h2,h3{font:400 clamp(42px,5vw,84px)/1.1 Georgia;margin:14px 0}h2{font-size:37px;margin:2em 0 .65em}h3{font-size:24px}p{max-width:700px;color:#b4c6c8}small{font:13px monospace;letter-spacing:.1em;text-transform:uppercase;color:#eab480}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(360px,100%),1fr));gap:30px 18px}img{max-width:100%;width:100%}details{overflow-wrap:anywhere;color:#b3c4c7;font-size:14px}summary{cursor:pointer;color:#aae5dc}section{padding-bottom:10px;border-bottom:1px solid #26404a}</style>
<small>South Port &nbsp; / &nbsp; Art department &nbsp; / &nbsp; 19</small><h1>The Ebb Line</h1>
<p>Higgsfield · Seedream 5.5. Select a still to open the original PNG. These are source illustrations. The towers, people and vehicles you move around in the game are rendered separately.</p>"""
with zipfile.ZipFile(out,'w',zipfile.ZIP_STORED) as f:
    f.write('artwork19.json')
    for i,row in enumerate(rows):
        assert i==row['index']
        if i in [0,6,12,16]:
            page+=('</main>' if i else '')+'<h2>'+{0:'Evidence desk',6:'Interview rooms',12:'Beyond the towers',16:'Title art'}[i]+'</h2><main>'
        png=src/(str(i)+'.png')
        im=Image.open(png)
        size=' × '.join(map(str,im.size))
        assert im.format=='PNG'
        im.verify()
        f.write(png,'originals/'+png.name)
        f.write('visuals19/'+str(i)+'.jpg')
        page+=f'<section><a href="originals/{i}.png"><img loading="lazy" src="visuals19/{i}.jpg" alt="{html.escape(names[i])}"></a><small>{i:02} &nbsp; / &nbsp; {size} &nbsp; PNG</small><h3>{html.escape(names[i])}</h3><details><summary>Generation prompt</summary><p>{html.escape(row["prompt"])}</p></details></section>'
    f.writestr('index.html',page+'</main></html>')
with zipfile.ZipFile(out) as f:
    assert f.testzip() is None and len(f.namelist())==36
print('17 originals verified')
