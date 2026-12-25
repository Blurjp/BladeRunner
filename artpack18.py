"""Build the offline Night Directory gallery and the Higgsfield art source archive."""
import json,sys,struct,re,hashlib
from zipfile import ZipFile,ZIP_STORED
from pathlib import Path
from html import escape
def read(stem):
    return json.loads(Path(stem+'18.json').read_text())
cast=read('residents')
notes=read('peopleNorth')+read('peopleSouth')
stories=read('casesNorth')+read('casesSouth')
portraits=read('artwork')
objects=read('foundArt')
returns=read('returns')
venues=['Breakwater Clinic','Lantern Court','Tideglass Hotel','Terminal Nine','Slipway Six','Beacon Studios']
output=Path(sys.argv[1]) if len(sys.argv)>1 else Path('Higgsfield_V18.zip')
s="""<!DOCTYPE html><html lang="en"><head><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">
<title>Night Directory · South Port</title>
<style>
*{box-sizing:border-box}body{margin:auto;padding:0 4vw 5vw;background:#081219;color:#f5eedc;max-width:1870px;font:16px/1.5 system-ui,sans-serif}
header{padding:6vw 0 2vw}h1,h2,h3{font:normal clamp(59px,7vw,128px)/1.09 Georgia;letter-spacing:-.03em;margin:.2em 0}
small,summary,nav{font:500 13px/1.5 monospace;color:#93ddd1;letter-spacing:.064em;text-transform:uppercase}
header small,section small{color:#ffc887}header p{max-width:630px}p{color:#c8d8d7}nav{position:sticky;top:0;display:flex;gap:14px;flex-wrap:wrap;border-block:1px solid #8fa7be57;padding:17px 0;background:#081219f7;z-index:2}nav a{padding:3px 8px}a{color:inherit;text-decoration:none}a:hover,summary:hover{color:#ffc887}h2{font-size:clamp(40px,4.5vw,73px);padding-top:55px;margin-bottom:22px;scroll-margin-top:100px}
main,.props{display:grid;grid-template-columns:repeat(4,1fr);gap:2vw}section{min-width:0;margin-bottom:24px}
section img{width:100%;display:block;object-fit:cover;margin-bottom:17px;aspect-ratio:3/4}img:hover{outline:2px solid #ffc887}
h3{font-size:clamp(27px,2.25vw,43px)}summary{cursor:pointer}details{padding:12px 0;border-top:1px solid #8fa7be57}details p{font-size:.875rem}aside{margin:14px 0 32px;padding-top:19px;border-top:1px solid #34505d}
.props{grid-template-columns:repeat(2,1fr)}.props img{aspect-ratio:4/3}strong{font-family:Georgia;font-weight:normal;font-size:1.24em}
@media(max-width:900px){main{grid-template-columns:repeat(2,1fr)}nav{font-size:11px;gap:2px 8px}}@media(max-width:540px){main,.props{display:block}nav{position:static}}
</style></head><body><header id=top><small>The Ebb Line &nbsp; / &nbsp; South Port &nbsp; · &nbsp; V18</small><h1>Night Directory</h1><p>Twenty-four residents and twelve lost objects. Select a photograph to open the full-resolution PNG. The notes contain the image prompts. Case outcomes are left out.</p></header><nav>"""
s+=''.join(f'<a href="#v{k}">{k+1:02} &nbsp;{v}</a>' for k,v in enumerate(venues))
s+='<a href="#top">↑ Top</a></nav>'
manifest=[]
with ZipFile(output,'w',ZIP_STORED,allowZip64=True) as z:
    def photo(i,obj=False):
        r=(objects if obj else portraits)[i]
        assert i==r['index']
        name=r['title'] if obj else r['name']
        if obj:assert name==returns[i]['title']
        else:assert name==cast[i]['name']
        stub=('Item' if obj else 'Resident')+f'_{i+1:02}_'+re.sub('[^A-Za-z]+','_',name).strip('_')
        original=('Originals/'+stub+'.png')
        preview='Game/'+stub+'.jpg'
        png=Path('tidy18' if r.get('cleanup') else 'originals18',('prop' if obj else '')+str(i)+'.png')
        jpg=Path('found18' if obj else 'portraits18',str(i)+'.jpg')
        data=png.read_bytes()
        assert data[:8]==b'\x89PNG\r\n\x1a\n' and jpg.read_bytes()[:3]==b'\xff\xd8\xff'
        w,h=struct.unpack('>II',data[16:24])
        manifest.append({**r,'venue':v,'original':original,'game':preview,'size':[w,h],'sha256':hashlib.sha256(data).hexdigest()})
        z.writestr(original,data);z.write(jpg,preview)
        label=returns[i]['spot'] if obj else cast[i]['role']
        text='Reported by '+cast[returns[i]['giver']]['name']+'.' if obj else notes[i]['bio']
        intro='' if obj else '<p><strong>'+escape(stories[i]['title'])+'</strong><br>'+escape(stories[i]['hook'])+'</p>'
        process='<p>Retouch &nbsp; / &nbsp; '+escape(r['cleanup']['prompt'])+'</p>' if r.get('cleanup') else ''
        return f'<section><a href="{original}"><img loading="lazy" alt="{escape(name)}" src="{preview}"></a><small>{escape(label)}</small><h3>{escape(name)}</h3><p>{escape(text)}</p>{intro}<details><summary>Photo notes · {w} × {h}</summary><p>{escape(r["prompt"])}</p>{process}</details></section>'
    for k,v in enumerate(venues):
        s+=f'<h2 id="v{k}">{v}</h2><main>'+''.join(photo(i) for i in range(k*4,k*4+4))+'</main>'
        s+='<aside><small>Lost property &nbsp; / &nbsp; Field photographs</small></aside><main class="props">'+''.join(photo(i,True) for i in range(k*2,k*2+2))+'</main>'
    s+='<aside><small>South Port &nbsp; / &nbsp; Image archive &nbsp; · &nbsp; Higgsfield</small></aside></body></html>'
    assert len(set(row['sha256'] for row in manifest))==36
    z.writestr('Index.html',s)
    z.writestr('manifest.json',json.dumps(manifest,indent=2,ensure_ascii=False))
with ZipFile(output) as z:
    assert not z.testzip()
    assert len(z.namelist())==74
print(output,output.stat().st_size,'bytes · 36 matched pairs and offline gallery verified')
