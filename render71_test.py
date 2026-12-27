"""Open the actual packaged game and capture live WebGL views, offline."""
import os,json
from pathlib import Path
from playwright.sync_api import sync_playwright
from bell65_test import node,setup
ROOT=Path(__file__).resolve().parent
FIXTURE="""
import {directStart71,read71,stops71} from './window71.mjs'
const {data,bell,air,meal,coat,run,room}=directStart71(),seat=[],shots={}
for(let j=0;j<45;j++){
 const s=read71(data,bell,air,meal,coat,run,room,seat)
 if(s.done)break
 const [,x,z,level]=stops71[s.place],walk={x,z,a:s.place==='spoolProp'?0:Math.sign(z)*Math.PI/2}
 const label=s.row.voice||s.row.deck&&'Bridge'||s.place
 shots[label]??={walk,level,seat:[...seat]}
 const keys=s.row.choices.map(o=>o[0])
 seat.push(keys.find(k=>['reserve','launch','hall','fare','dad','patch','carbon','count','tariff','cup'].includes(k))||keys[0])
}
console.log(JSON.stringify(shots))
"""
def run(browser):
    width=int(os.getenv("WIDTH","1100"))
    prefix=os.getenv('SHOTS')
    p,errors=setup(browser,width)
    p.set_viewport_size(dict(width=width,height=round(.594*width)))
    p.set_default_timeout(240000)
    html='play/Window_Seat.html' if os.getenv("SHORT") else "The_Ebb_Line_Window_Seat_V71.html"
    p.goto((ROOT/html).as_uri())
    p.evaluate("frame()")
    assert p.evaluate("document.getElementById('loadscreen').classList.contains('ok')"),errors
    for k in ["b","0"]:
        p.keyboard.press(k)
    base=p.evaluate("JSON.parse(localStorage.getItem('ebb.market.71'))")
    assert base['walk']['x']==17,base['walk']
    if os.getenv("ULTRA"):
        p.keyboard.press('u')
    def capture(name):
        p.evaluate("frame()")
        if prefix:p.screenshot(path=prefix+name+".jpg",quality=96,timeout=230000)
        else:assert len(p.screenshot(timeout=230000))>8000
        print(html,name,errors[:1],flush=True)
        assert not errors,errors
    shots=json.loads(node(FIXTURE))
    for key,name in [('Marnie3','Marnie'),('Bridge','Deck'),('docketProp','Hearing')]:
        if os.getenv('ONLY') and name not in os.getenv('ONLY').split(','):continue
        cue=shots[key]
        fixture={**base,"seat":cue["seat"],"walk":cue["walk"],"transit":{**base["transit"],"level":cue["level"]}}
        p.locator('#load').set_input_files(dict(name="fixture.json",mimeType="application/json",buffer=json.dumps(fixture).encode()))
        p.locator('#panel').wait_for(state='visible')
        p.keyboard.press("1")
        p.keyboard.press("g")
        assert p.get_attribute('#panel','data-kind')=='talk',(key,errors)
        capture(name+'UI')
        if name!='Hearing':
            p.keyboard.press("h")
            capture(name)
            p.keyboard.press("h")
        p.keyboard.press("Escape")
    p.close()
if __name__=='__main__':
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium'),
          headless=True,args=['--no-sandbox','--use-angle=swiftshader','--use-gl=angle',
                            '--enable-unsafe-swiftshader','--disable-dev-shm-usage'])
        try:run(b)
        finally:b.close()
