"""The Window Seat uses the previous voice identities and a separate incremental cue bank."""
from dialogbank25 import dialogue as archive,read,linekey,cast
import json,base64
from pathlib import Path
import sys,os
def dialogue():
    story=read('window26')
    lines={}
    def add(n,t):
        assert t and t==t.strip() and 30<=n<=53
        lines[linekey(n,t)]=[n,t]
    for t in story['opening']:add(32,t)
    for row in story['stops']:
        add(32,row['signal'])
        assert len(row['code'])==3 and all(1<=v<=4 for v in row['code'])
        for n,words in zip(row['cast'],row['lines']):
            assert len(words)==5
            for t in words:add(n,t)
        for t in row.get('echo',[]):add(row['cast'][0],t)
    for e in story['endings']:
        for n,t in zip(e['who'],e['lines']):add(n,t)
    for i,j in enumerate(read('late26')):
        for t in j['offer']:add(story['stops'][i]['cast'][j['sender']],t)
        for key in ['rough','clear']:add(j['to'],j[key])
    return lines

def embed26():
    bank=read('audio25')
    cues=read('timing26')
    for key,(n,t) in dialogue().items():
        data=Path('voices26',key+'.mp3').read_bytes()
        assert len(data)>1800 and cues[key]['track']
        bank[n][t]=[base64.b64encode(data).decode(),cues[key]['track'],cues[key]['duration']]
    Path('audio26.json').write_text(json.dumps(bank,separators=(',',':')))
    print('Window Seat clips',len(cues),'seconds',round(sum(a['duration'] for a in cues.values()),1))
if __name__=='__main__':embed26()
