"""Collect the additional architectural and transport images for Night Freight."""
from pathlib import Path
from zipfile import ZipFile,ZIP_STORED
import json,hashlib
out=Path('/mnt/data/Higgsfield_Transit_V24.zip')
names=['Auction block','Residential tower','Rail station','Hospital ward','Tenements','Sky hotel','Red freight','Yellow freight','Shuttle hull','Wet road','Sea surface','Solar panels']
data=json.loads(Path('facades24.json').read_text())
figures=''
assert len(data)==12
with ZipFile(out,'w',ZIP_STORED) as z:
    for r in data:
        i=r['index']
        assert i-48 in range(12)
        filename=Path(r['file_name']).name
        image=Path('../originals24',filename)
        if not image.exists():image=Path('../originals24',str(i)+'.png')
        assert image.read_bytes()[:4]==b'\x89PNG'
        z.write(image,'originals24/'+str(i)+'.png')
        z.write('visuals24/'+str(i)+'.jpg')
        r['sha256']=hashlib.sha256(image.read_bytes()).hexdigest()
        figures+=f'<a href="originals24/{i}.png"><img src="visuals24/{i}.jpg"><h2>{names[i-48]}</h2></a>'
    z.writestr('manifest.json',json.dumps(data,indent=2))
    z.writestr('index.html','''<!DOCTYPE html><html lang="en"><meta charset="utf-8"><title>Night Freight · Transit surfaces</title>
    <style>body{max-width:1360px;background:#09151e;color:#fcdfbd;margin:5% auto;padding:18px;font:17px Arial,sans-serif}h1{font:64px Georgia,serif;margin:20px 0}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(246px,1fr));gap:19px}img{width:100%;height:290px;object-fit:contain;background:#061015}h2{font:24px Georgia,serif}a{color:#9cddd6;text-decoration:none}a:hover{color:#fff}</style>
    <small>THE EBB LINE &nbsp; / &nbsp; V24</small><h1>Night Freight</h1><p>Transit textures &nbsp; · &nbsp; Select a surface to open the original.</p><main>'''+figures+'</main></html>')
with ZipFile(out) as z:
    assert z.testzip() is None and len(z.namelist())==26
print(out.stat().st_size)
