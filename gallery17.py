"""Build the offline comparison and a press sheet from WebGL captures (as rendered by the game)."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import base64,json,os
out=Path(os.getenv('OUTPUT_DIR','/mnt/data'))
def jpg(name):
    p=Path('/tmp/'+name+'.jpg')
    return 'data:image/jpeg;base64,'+base64.b64encode(p.read_bytes()).decode()
scenes=[
(0,'Low Tide','Rear camera','Follow the glow from the listening room across the road. In V17 the elevated line cuts through the block.'),
(1,'Market Street','Pavement camera','Look past the crossing to the shopfronts and the overhead rail supports.'),
(3,'Apartment 71','Over the shoulder','Compare the fabric on Eli’s back and the warm light reflected from the floor.'),
(4,'Flood Exchange','Over the shoulder','Check the brass trim, the shadow under Eli’s coat and the overhead fixtures.'),
(5,'South barrier','Wall test','Both cars start at 36 m/s. The camera follows the moving car, so its position varies after contact.')]
rows=[[title,cam,notes,jpg('base17_'+str(i)),jpg('v17_same'+str(i))] for i,title,cam,notes in scenes]
page="""<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>The Ebb Line • South Port in two builds</title>
<style>
*{box-sizing:border-box}body{margin:0 auto;width:min(94vw,1250px);background:#080f14;color:#f6efe3;font:16px/1.5 Arial,sans-serif}
header,footer,nav{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
header{padding:3vh 0 1.6vh}small,b,aside{font:600 12px/1.5 monospace;letter-spacing:.12em;text-transform:uppercase}
small{color:#e6ad71}h1{font:400 clamp(32px,4vw,60px)/1.2 Georgia,serif;letter-spacing:-.038em;margin:4px 0}
nav{justify-content:flex-start;padding:0 0 17px;gap:6px}
button{padding:10px 16px;font:inherit;cursor:pointer;color:#c2d2d9;border:1px solid #394951;background:none}
button:hover,button:focus-visible{color:white;border-color:white}button[aria-pressed=true]{color:#08121c;background:#a2dfd6;border-color:#a2dfd6}
#view{--cut:50%;position:relative;aspect-ratio:16/9;width:100%;margin:auto;overflow:hidden;cursor:ew-resize;touch-action:none;user-select:none}
img{width:100%;position:absolute;inset:0;pointer-events:none}#left{clip-path:inset(0 calc(100% - var(--cut)) 0 0)}
#divider{width:2px;background:#f7deb8;position:absolute;top:0;bottom:0;left:var(--cut);transform:translateX(-50%);pointer-events:none}
#divider:after{content:'‹   ›';white-space:pre;position:absolute;top:50%;left:1px;transform:translate(-50%,-50%);color:#1a1c1e;background:#f7deb8;border-radius:50%;width:46px;text-align:center;font:600 22px/46px sans-serif}
#view:focus-visible{outline:3px solid #a2dfd6}b{position:absolute;top:12px;left:12px;padding:6px 12px;color:white;background:#0c181fd9}
b:last-child{left:auto;right:12px;color:#a2dfd6}aside{color:#a2dfd6}footer{padding:16px 0 4px}p{color:#bfced5;margin:4px 0 22px;max-width:760px}
@media(max-width:730px){nav button{font-size:13px;padding:6px}header{padding-top:15px}b{top:3px;left:3px;padding:4px}b:last-child{right:3px}#divider:after{line-height:32px;width:32px;font-size:14px}}
</style>
<header><div><small>The Ebb Line &nbsp; / &nbsp; South Port</small><h1 id="title"></h1></div><aside>WebGL captures &nbsp; / &nbsp; V16 + V17</aside></header>
<nav id="nav"></nav>
<div id="view" role="slider" tabindex="0" aria-label="Reveal the earlier build" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50">
<img id="right" alt="V17"><img id="left" alt="V16"><div id="divider"></div><b>V16</b><b>V17</b></div>
<footer><small id="cam"></small><span>Drag to compare &nbsp; · &nbsp; Arrow keys to slide &nbsp; · &nbsp; 1–5 to switch</span></footer>
<p id="notes"></p>
<script>
const rows=DATA,el=id=>document.getElementById(id),frame=el('view')
let cut=50
function slide(n){
 cut=Math.min(100,Math.max(0,n));frame.style.setProperty('--cut',cut+'%')
 frame.setAttribute('aria-valuenow',Math.round(cut))
 let b=frame.querySelectorAll('b');b[0].hidden=cut<15;b[1].hidden=cut>85
}
function scene(i){
 let [title,lens,text,a,b]=rows[i]
 el('title').textContent=title;el('cam').textContent=lens;el('notes').textContent=text
 el('left').src=a;el('right').src=b
 document.querySelectorAll('button').forEach((x,k)=>x.setAttribute('aria-pressed',i===k))
 slide(50)
}
rows.forEach(([title],i)=>{let a=document.createElement('button');a.textContent=title;a.onclick=()=>scene(i);el('nav').appendChild(a)})
const move=e=>slide((e.clientX-frame.getBoundingClientRect().left)/frame.clientWidth*100)
frame.onpointerdown=e=>{frame.setPointerCapture(e.pointerId);move(e)}
frame.onpointermove=e=>{if(frame.hasPointerCapture(e.pointerId))move(e)}
window.onkeydown=e=>{
 if(/^[1-5]$/.test(e.key))scene(+e.key-1)
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();slide(cut+(e.key==='ArrowLeft'?-4:4))}
 if(e.key==='Home'||e.key==='End'){e.preventDefault();slide(e.key==='Home'?0:100)}
}
scene(0)
</script></html>""".replace('DATA',json.dumps(rows))
file=out/'South_Port_Compare_V17.html'
file.write_text(page)
cards=[
('city3','01','Viaduct','Elevated rail'),
('motion0','02','Eli','Character Studio'),
('motion1','03','Mara','Dialogue study'),
('crash0','04','Kestrel','Barrier test'),
('crash2','05','Solstice','Runway impact'),
('train','06','Flood Exchange','On board')]
sheet="""<!doctype html><html lang="en"><meta charset="utf-8"><style>
*{box-sizing:border-box}body{margin:0;padding:46px 56px 14px;background:#081016;color:#f6e7cc;font-family:Arial,sans-serif}
header,div,footer{display:flex;justify-content:space-between;align-items:baseline}
h1{font:normal 88px/1.1 Georgia,serif;letter-spacing:-4px;margin:0 0 33px}
small,aside,em{font:normal 23px/1.3 monospace;letter-spacing:2px;color:#7bd1cf;text-transform:uppercase}
main{display:grid;grid-template-columns:repeat(2,1fr);gap:0 22px}img{width:100%;aspect-ratio:16/9;display:block}
div{padding:16px 0 36px;font:33px/1 Georgia,serif}em{color:#daa66e;margin-right:20px;vertical-align:4px}
aside{font-size:21px;color:#abbaBD}footer{padding:20px 0 14px;border-top:1px solid #47606b}
</style><header><h1>The Ebb Line</h1><small>South Port &nbsp; / &nbsp; V17</small></header><main>"""
for key,num,subject,scene in cards:
    sheet+=f'<section><img alt="{subject}" src="{jpg("v17_"+key)}"><div><span><em>{num}</em>{subject}</span><aside>{scene}</aside></div></section>'
sheet+='</main><footer><small>District 09</small><aside>In-game frames &nbsp; / &nbsp; WebGL 2</aside></footer></html>'
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium'),args=['--no-sandbox'])
    p=b.new_page(viewport={'width':1260,'height':870});errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.goto(file.as_uri())
    for i in range(5):
        p.locator('nav button').nth(i).click()
        p.evaluate('Promise.all([...document.images].map(x=>x.decode()))')
        assert p.locator('h1').inner_text()==scenes[i][1]
    p.keyboard.press('ArrowRight')
    assert p.locator('#view').get_attribute('aria-valuenow')=='54'
    p.keyboard.press('1')
    p.locator('#view').click(position={'x':110,'y':150})
    assert int(p.locator('#view').get_attribute('aria-valuenow'))<14
    p.keyboard.press('2')
    p.screenshot(path='/tmp/compare17.jpg',quality=93)
    p.set_viewport_size({'width':2064,'height':760})
    p.set_content(sheet)
    p.evaluate('Promise.all([...document.images].map(x=>x.decode()))')
    p.screenshot(path=str(out/'South_Port_V17.jpg'),full_page=True,quality=96)
    assert not errors,errors
    print('All five comparisons, slider controls and press frames passed')
    b.close()
