"""Time-aligned original English dialogue for the eighteen public floors."""
from dialogbank25 import cast,read,linekey
from pathlib import Path
import json,base64
def dialogue():
    book=read('fare29')
    ids=book['actors']
    lines={}
    def add(i,t):
        n=ids[i]
        key=linekey(n,t)
        assert t and key not in lines
        lines[key]=(n,t)
    for i,t in enumerate(book['visits']):add(i,t)
    for i,row in zip(book['route'],book['interviews'],strict=True):
        assert len(row['ask'])==len(row['reply'])
        add(i,row['start'])
        for line in row['reply']:add(i,line)
    for t in book['after']:add(0,t)
    return lines
def audio29():
    bank=read('timing29')
    db=dialogue()
    assert set(db)==set(bank)
    result={}
    for key,(n,t) in db.items():
        raw=Path('voices29',key+'.mp3').read_bytes()
        q=bank[key]
        track=q['track']
        assert len(raw)>2048 and len(track)>=4 and track[0]==0 and track[-2]<q['duration']*100
        assert all(a<b for a,b in zip(track[::2],track[2::2])) and all(0<=v<8 for v in track[1::2])
        result[t]=[base64.b64encode(raw).decode(),track,q['duration']]
    Path('audio29.json').write_text(json.dumps(result,separators=(',',':')))
    print(len(db),'lines',round(sum(z[2] for z in result.values()),2),'s')
if __name__=='__main__':audio29()
