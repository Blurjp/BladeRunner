"""Prepare the spoken lines in the port. No external queries. The clips are in git."""
from pathlib import Path
import json,hashlib,os,sys
def read(key):
    return json.loads(Path(key+'.json').read_text())
def linekey(i,txt):
    return str(i).zfill(2)+'_'+hashlib.sha256(txt.encode()).hexdigest()[:14]
def cast():
    # Each actor has a distinct recipe and cadence, kept across locations and cases.
    return [
    ('af_kore','af_heart',.16,.96),('am_michael','am_puck',.22,1.02),
    ('bf_lily','bf_isabella',.23,.91),('bm_george','bm_lewis',.22,.96),
    ('af_river','af_jessica',.35,.93),('am_fenrir','am_onyx',.5,.96),
    ('af_nova','af_aoede',.21,.99),('am_puck','am_echo',.13,1.04),
    ('bf_isabella','bf_emma',.21,.95),('am_onyx','am_michael',.17,.94),
    ('af_sarah','af_bella',.11,1.05),('bm_lewis','bm_george',.23,.88),
    ('af_aoede','af_jessica',.22,.99),('am_fenrir','am_michael',.22,.97),
    ('bf_emma','bf_alice',.28,1.04),('bm_daniel','bm_fable',.15,1.0),
    ('af_heart','af_kore',.32,.95),('am_eric','am_onyx',.36,.93),
    ('af_jessica','af_river',.23,.94),('am_echo','am_liam',.27,1.03),
    ('af_bella','af_sarah',.2,1.04),('bm_george','bm_fable',.36,.88),
    ('af_alloy','af_sky',.25,1.03),('am_liam','am_michael',.34,.94),
    ('af_heart','af_bella',.37,.89),('bm_fable','bm_george',.38,1.04),
    ('bf_emma','bf_lily',.27,.97),('am_onyx','am_echo',.26,.94),
    ('am_echo','am_puck',.36,1.01),('af_kore','af_aoede',.29,.92),
    ('af_kore','af_river',.38,.89), ('am_puck','am_liam',.39,1.08),
    ('bf_alice','bf_lily',.28,.99),('bm_lewis','bm_daniel',.32,.935),
    ('af_river','af_bella',.27,.96),('am_echo','am_fenrir',.32,1.05),
    ('af_sky','af_heart',.26,1.03),('am_michael','am_onyx',.31,.955),
    ('bf_isabella','bf_emma',.29,.86),('am_onyx','am_puck',.19,.92),
    ('af_aoede','af_sarah',.36,.93),('bm_george','bm_fable',.26,.95),
    ('bf_lily','bf_emma',.33,.86),('am_onyx','am_echo',.28,1.01),
    ('af_heart','af_bella',.52,1.05),('am_michael','am_eric',.4,.9),
    ('bf_emma','bf_isabella',.39,.92),('bm_fable','bm_lewis',.33,1.02),
    ('af_jessica','af_kore',.61,.999),('am_eric','am_puck',.25,.97),
    ('af_sarah','af_river',.47,.92),('bm_daniel','bm_george',.3,1.05),
    ('af_alloy','af_kore',.5,1.03),('am_fenrir','am_onyx',.25,.9)]
def dialogue():
    lines={}
    def add(i,txt):
        assert 0<=i<54 and isinstance(txt,str) and txt.strip()==txt
        key=linekey(i,txt)
        if key in lines:assert lines[key]==[i,txt]
        lines[key]=[i,txt]
    people=read('peopleNorth18')+read('peopleSouth18')
    for i,p in enumerate(people):
        add(i,p['greeting'])
    for i,p in enumerate(people):
        for q,t in p['questions']:add(i,t)
    for p in read('casesNorth18')+read('casesSouth18')+[read('signal18')]:
        i=p['id'] if p['id']<24 else 20
        for t in p['follow']+[p['offer'],p['dilemma']]:add(i,t)
        for s in p['steps']:add(s['npc'],s['line'])
        for c in p['choices']:add(i,c['reply']);add(i,c['echo'])
    for a in read('returns18'):
        add(a['giver'],a['line']);add(a['owner'],a['reply'])
    if Path('arcSpeech19.json').is_file():
        for i,txt in read('arcSpeech19'):add(i,txt)
    for i,txt in read("flightLines19"):add(i,txt)
    for t in read('radio20'):add(20,t)
    for n,row in enumerate(Path('quiet20.txt').read_text().strip().splitlines()):
        cells=row.split('|')
        if n%4:
            assert len(cells)==6,cells
            for j in (1,3,5):add(int(cells[0]),cells[j])
        else:assert len(cells)==16,cells
    for i,g in enumerate(read('callers20')):
        for j,p in enumerate(g[2]):
            add(24+i*2+j,p['line']);add(24+i*2+j,p['answer'])
    for i,row in enumerate(read('mile21')):
        add(20,row["lead"])
        for t in [row["line"],*row["answer"],row["result"],*row["effects"]]:add(24+i,t)
    for a in read('ending21'):add(20,a['radio'])
    for pair in read('neighbors21'):
        for n,txt in pair:add(n,txt)
    for i,title,a,b,c,ch in read('signals22'):
        add(i,a);add(i,b);add(20,c)
    for title,t in read('choices22'):add(20,t)
    for i,t in read('voices23').values():add(i,t)
    for i,r in enumerate(Path('watch24.txt').read_text().splitlines()):
        a=r.split('|')
        assert len(a)==(10 if i%3 else 9)
        if i%3:
            for t in a[4:]:add(30+i//3*2+i%3-1,t)
    for i,r in enumerate(Path('calls24.txt').read_text().splitlines()):
        title,item,line,thanks,to,greet=r.split('|')
        add(42+i,line);add(42+i,thanks);add((42 if int(to)<12 else 18)+int(to),greet)
    for line in read('returns24'):add(20,line)
    for j,t in enumerate(Path('onboard25.txt').read_text().splitlines()):
        row=t.split('|')
        if j%3:
            assert len(row)==6,(j,len(row))
            for phrase in row:add(42+j//3*2+j%3-1,phrase)
        else:assert len(row)==9
    for t in read('desk25'):add(20,t)
    return lines
def embed():
    import base64
    data=[{} for _ in range(54)]
    cues=read('timing19')
    used=set()
    for key,(i,t) in dialogue().items():
        audio=Path('voices19/'+key+'.mp3').read_bytes()
        assert len(audio)>1400 and key in cues and cues[key]['duration']>.25,key
        data[i][t]=[base64.b64encode(audio).decode(),cues[key]['track'],cues[key]['duration']]
        used.add(key)
    Path('audio25.json').write_text(json.dumps(data,separators=(',',':')))
    print('Spoken lines',len(used),'Duration',round(sum(cues[k]['duration'] for k in used),1))
if __name__=='__main__':embed()
