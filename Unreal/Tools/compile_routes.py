"""Verify authored routes and bake immutable case data for the Unreal runtime."""
import json,wave,sys,math
from pathlib import Path
from collections import deque

raw=Path(sys.argv[1]).resolve()
stops=json.loads((raw/'Routes.json').read_text())['stops']
assert len(stops)==6 and len({tuple(s['grid']) for s in stops})==6
code=['// Generated from the six authored scenes. Regenerate with Tools/compile_routes.py.',
      'namespace Crossing {',
      'struct FLamp { double X,Y,Z,R,G,B,Power,Radius; };',
      'struct FBarrier { double X,Y,W,H; };',
      'struct FStop {',
      '    double GX,GY,SpawnX,SpawnY,PropX,PropY;',
      '    const TCHAR *Title,*Name,*Lead,*Line,*Object,*Detail,*Puzzle,*Result;',
      '    const TCHAR *Options[3],*Choices[2],*Effects[2],*Ask[2],*Answers[2];',
      '    int32 Answer;',
      '    const FBarrier* Blocks; int32 BlockCount;',
      '    const FLamp* Lamps; int32 LampCount;',
      '};']
def numbers(row):return ', '.join('{:.7f}'.format(v) for v in row)
def txt(s):
    return 'TEXT('+json.dumps(s.replace('’',"'").replace('“','"').replace('”','"').replace('—',' - '))+')'
def test(s):
    x0,y0=s['spawn']
    def clear(x,y):
        return abs(x)<9.59 and abs(y)<7.58 and not any(abs(x-a)<w and abs(y-b)<d for a,b,w,d in s['blocks'])
    assert clear(x0,y0)
    pending=deque([(0,0,0)]); seen={(0,0)}
    while pending:
        ix,iy,steps=pending.popleft()
        x=x0+ix*.10;y=y0+iy*.10
        if math.dist([x,y],s['prop'])<1.7:return round(steps*.10,2)
        for a,b in ((ix-1,iy),(ix+1,iy),(ix,iy+1),(ix,iy-1)):
            if (a,b) not in seen and clear(x0+a*.10,y0+b*.10):
                pending.append((a,b,steps+1)); seen.add((a,b))
    raise ValueError('No viable route: '+s['name'])
checks={}
for i,s in enumerate(stops):
    assert len(s['voices'])==7 and len(s['options'])==3 and 0<=s['correct']<3
    seconds=0
    for n,v in enumerate(s['voices']):
        assert v=='W_Ebb_%d_%d'%(i+1,n)
        with wave.open(str(raw/(v+'.wav'))) as f:
            assert f.getframerate()==24000 and f.getsampwidth()==2 and f.getnchannels()==1 and f.getnframes()>1000
            seconds+=f.getnframes()/f.getframerate()
    checks[s['name']]=dict(grid_walk_m=test(s),lights=len(s['lights']),solids=len(s['blocks']),voice_seconds=round(seconds,2))
    for typ,key in (('Barrier','blocks'),('Lamp','lights')):
        code.append(f'static constexpr F{typ} {typ}{i}[] = {{')
        for row in s[key]:code.append('    {'+numbers(row)+'},')
        code.append('};')
code.append('static constexpr FStop Stops[] = {')
for i,s in enumerate(stops):
    code.append('    {'+numbers(s['grid']+s['spawn']+s['prop'])+',')
    for key in ('title','name','lead','line','object','detail','puzzle','result'):code.append('     '+txt(s[key])+',')
    for key in ('options','choices','effects','ask','answer'):
        assert len(s[key])==(3 if key=='options' else 2)
        code.append('     {'+', '.join(txt(v) for v in s[key])+'},')
    code.append('     %d, Barrier%d, %d, Lamp%d, %d},'%(s['correct'],i,len(s['blocks']),i,len(s['lights'])))
code.extend(['};','} // namespace Crossing',''])
(Path(__file__).resolve().parents[1]/'Source/Ebb/EbbCases.inl').write_text('\n'.join(code))
(raw/'RouteChecks.json').write_text(json.dumps(checks,indent=2))
print(checks)
