"""Render two review sheets from public game assets and captured play frames."""
from pathlib import Path
import os,sys,base64,json
from playwright.sync_api import sync_playwright
out=Path(os.getenv('OUTPUT_DIR','/tmp'))
out.mkdir(exist_ok=True,parents=True)
people=json.loads(Path('residents18.json').read_text())
jobs=json.loads(Path('casesNorth18.json').read_text())+json.loads(Path('casesSouth18.json').read_text())
places=['Breakwater Clinic','Lantern Court','Tideglass Hotel','Terminal Nine','Slipway Six','Beacon Studios']
style="""<!doctype html><html lang=en><meta charset=utf-8><style>
*{box-sizing:border-box}body{padding:65px 76px 50px;margin:0;background:linear-gradient(141deg,#122933,#08151c 29%,#070f15);color:#eee7d8;font:28px Georgia,serif}
i{display:inline-block;vertical-align:1px;width:19px;height:19px;background:#f3b87f;transform:rotate(45deg);margin-right:20px}
header,footer,aside{display:flex;align-items:center;justify-content:space-between}
header,footer,small,b{font:500 21px/1.22 monospace;text-transform:uppercase;letter-spacing:3px;color:#9dd8ce}
header{border-bottom:1px solid #52707580;padding-bottom:26px}
header span,section small{color:#ffc784}
aside{margin:36px 0 44px}
h1{font:400 106px/.99 Georgia,serif;letter-spacing:-4px;margin:0}aside div{text-align:right;color:#b7c9cb;font:28px/1.47 system-ui}
main{display:grid;grid-template-columns:repeat(6,1fr);gap:23px}
section{min-width:0}
section small{display:block;margin-bottom:14px;font-size:18px}
h2{font:32px Georgia;margin:0 0 21px;padding:0 0 18px;border-bottom:1px solid #69838580}
figure{margin:0 0 32px}
img{display:block;width:100%;object-fit:cover;object-position:50% 36%;height:408px}
h3{font:37px Georgia;margin:18px 0 5px}b{letter-spacing:.2px;text-transform:none;color:#a9c6cc;font:22px system-ui}
footer{border-top:1px solid #56737980;margin-top:15px;padding-top:28px;letter-spacing:2px;font-size:18px}
.play{grid-template-columns:repeat(2,1fr);gap:33px}.play img{height:auto}.play section{margin-bottom:6px}
.play article{display:flex;gap:24px;align-items:baseline;margin-top:18px}.play h2{border:0;margin:0;padding:0;font-size:39px}.play b{font:22px system-ui;margin-left:auto}
</style><header><span><i></i>The Ebb Line &nbsp; / &nbsp; South Port</span> District 09 &nbsp; · &nbsp; V18</header>"""
def data(f):
    return 'data:image/jpeg;base64,'+base64.b64encode(Path(f).read_bytes()).decode()
def head(t,sub):
    return style+'<aside><h1>'+t+'</h1><div>'+sub+'</div></aside>'
def footer(x):
    return '<footer><span>South Port &nbsp; / &nbsp; Night Directory</span>'+x+'</footer></html>'
def shoot(b,key,html):
    p=b.new_page(viewport={'width':2400,'height':600})
    p.set_content(html)
    p.evaluate("Promise.all(Array.from(document.images,i=>i.decode()))")
    assert p.evaluate('document.documentElement.scrollWidth<=2400')
    p.screenshot(path=str(out/(key+'_V18.jpg')),full_page=True,quality=95)
    print(key,p.evaluate('document.body.scrollHeight'))
    p.close()
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium'),args=['--no-sandbox','--disable-dev-shm-usage'])
    if 'game' not in sys.argv:
        s=head('Night Directory','24 residents across six addresses<br>Portraits by Higgsfield')+'<main>'
        for k,place in enumerate(places):
            s+=f'<section><small>Address &nbsp; {k+1:02}</small><h2>{place}</h2>'
            for p in people[4*k:4*k+4]:
                i=p['id']
                s+='<figure><img src="'+data('portraits18/'+str(i)+'.jpg')+'"><h3>'+p['name']+'</h3><b>'+p['role']+'</b></figure>'
            s+='</section>'
        shoot(b,'South_Port_Residents',s+'</main>'+footer('Character portraits &nbsp; / &nbsp; 01 — 24'))
    if 'cast' not in sys.argv:
        s=head('The night shift','In-game captures &nbsp; / &nbsp; WebGL 2<br>25 investigations and 12 lost items')+'<main class="play">'
        for j,(key,name,desc) in enumerate([('clinic','Night Directory','Choose a contact'),('nina','Nina Cole','Triage nurse'),('0',places[0],'The Blue Pocket'),('1',places[1],'Room for a Dog'),('2',places[2],'One for the House'),('3',places[3],'The Orange Run'),('4',places[4],'Little Auk'),('5',places[5],'Seven Minutes on Air'),('piano','Conrad Shaw','Approach on foot'),('item','Lost property','Identify the owner')]):
            shot='/tmp/'+('room18_' if key.isdigit() else 'night18_')+key+'.jpg'
            s+='<section><img src="'+data(shot)+'"><article><small>'+str(j+1).zfill(2)+'</small><h2>'+name+'</h2><b>'+desc+'</b></article></section>'
        shoot(b,'South_Port_Cases',s+'</main>'+footer('In-game stills &nbsp; / &nbsp; Room overviews captured with HUD hidden'))
    b.close()
