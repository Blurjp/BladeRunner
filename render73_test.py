"""Exercise the packaged offline build with a real WebGL renderer."""
import json,os
from pathlib import Path
from playwright.sync_api import sync_playwright
from bell65_test import node,setup
ROOT=Path(__file__).resolve().parent
FIXTURE="""
import {directStart73,read73,destination73} from './sunday73.mjs'
const {data,bell,air,meal,coat,run,room,seat,sunday}=directStart73()
const shots={}
for(let n=0;n<54;n++){
 const s=read73(data,bell,air,meal,coat,run,room,seat,sunday)
 if(s.done)break
 const [,x,z,level]=destination73(s.place)
 const label=s.row.clock73?'ticket':s.place
 const keys=s.row.choices.map(a=>a[0])
 if(!(label in shots)||label==='nell73'&&s.row.actor==='Nell Archer'&&s.row.choices.length===1)
   shots[label]={walk:{x,z,a:Math.PI/2},level,sunday:[...sunday]}
 sunday.push(keys.find(k=>['ask','cot','offer','tap','yes','share','sit','look','turn','holdTicket','book'].includes(k))||keys[0])
}
console.log(JSON.stringify(shots))
"""
def run(b):
    width=int(os.getenv('WIDTH','1152'))
    prefix=os.getenv('SHOTS')
    p,errors=setup(b,width)
    p.set_viewport_size(dict(width=width,height=int(os.getenv('HEIGHT',round(.602*width)))))
    p.set_default_timeout(180000)
    html='play/Half_a_Sunday.html' if os.getenv('SHORT') else 'The_Ebb_Line_Half_a_Sunday_V73.html'
    print("Opening",html,width,flush=True)
    p.goto((ROOT/html).as_uri())
    p.evaluate("frame()")
    print("Boot",errors,flush=True)
    assert p.evaluate("document.querySelector('#loadscreen').classList.contains('ok')"),errors
    p.keyboard.press('b')
    p.keyboard.press('i')
    base=p.evaluate("JSON.parse(localStorage.getItem('ebb.market.73'))")
    assert base['sunday']==['take'],base.get('sunday')
    if os.getenv('ULTRA'):p.keyboard.press('u')
    def capture(name):
        p.evaluate('frame()')
        assert not errors,errors
        buf=p.screenshot(path=(prefix+name+'.jpg') if prefix else None,quality=95,type="jpeg",timeout=150000)
        assert len(buf)>6500 and not errors,errors
        print(html,name,len(buf),flush=True)
    try:
        shots=json.loads(node(FIXTURE))
        for name in ['nell73','tray72','ticket','cot72','piano72','return73']:
            if os.getenv('ONLY') and name not in os.getenv('ONLY').split(','):continue
            print("Restoring",name,flush=True)
            d=shots[name]
            fixture={**base,'sunday':d['sunday'],'walk':d['walk'],'transit':{**base['transit'],'level':d['level']}}
            p.locator('#load').set_input_files(dict(name="fixture.json",mimeType="application/json",buffer=json.dumps(fixture).encode()))
            p.locator('#panel').wait_for(state='visible')
            p.keyboard.press('1')
            p.keyboard.press('g')
            print("Framing",name,errors,flush=True)
            assert p.get_attribute('#panel','data-kind')=='talk',(name,errors,p.inner_text('#banner'))
            if name=='ticket':
                p.locator('#ticket73 input').fill('3')
                assert p.locator('[data-hold-ticket]').is_visible()
            capture(name+'UI')
            if name!='ticket' and not os.getenv('UI_ONLY'):
                p.keyboard.press('h')
                capture(name)
                p.keyboard.press('h')
            p.keyboard.press('Escape')
    finally:
        if errors:print(errors[:4])
        p.close()
if __name__=='__main__':
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium'),
            headless=True,args=['--no-sandbox','--use-angle=swiftshader','--use-gl=angle',
                '--enable-unsafe-swiftshader','--disable-dev-shm-usage'])
        try:run(b)
        finally:b.close()
