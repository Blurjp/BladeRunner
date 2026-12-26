"""Optional offline rebuild. pip install kokoro-onnx==0.6.1 onnx==1.17.0 numpy==2.2.6.
Place the v1.0 int8 ONNX and matching voices bank from the Kokoro ONNX project
in ../speech as model.onnx and voices.bin. No model is distributed in the game.
"""
from dialogbank30 import cast, dialogue, read
from pathlib import Path
import json, os, sys
import subprocess,time
from concurrent.futures import ProcessPoolExecutor
os.environ['OPENBLAS_NUM_THREADS']='1'
os.environ['OMP_NUM_THREADS']='1'
import numpy as np
root=Path(os.environ.get('SPEECH_MODELS','../speech'))
engine=root/'port.onnx'
def prepare():
    import onnx
    if not engine.is_file():
        m=onnx.load(root/'model.onnx')
        # Read the generator's own token durations before the alignment cumulative sum.
        n=next(n for n in m.graph.node if n.output[0]=='/encoder/CumSum_output_0')
        m.graph.node.append(onnx.helper.make_node('Identity',[n.input[0]],['duration']))
        m.graph.output.append(onnx.helper.make_tensor_value_info('duration',onnx.TensorProto.INT64,[None]))
        onnx.save(m,engine)
def init():
    global k,recipes
    import onnxruntime as ort
    ort.disable_telemetry_events()
    from kokoro_onnx import Kokoro
    s=ort.SessionOptions();s.intra_op_num_threads=1;s.inter_op_num_threads=1
    s.log_severity_level=3
    k=Kokoro.from_session(ort.InferenceSession(str(engine),sess_options=s,providers=['CPUExecutionProvider']),str(root/'voices.bin'))
    recipes=[(k.voices[a]*(1-r)+k.voices[b]*r,v,'en-gb' if a.startswith('b') else 'en-us') for a,b,r,v in cast()]
def process(item):
    key,(i,text)=item
    voice,speed,lang=recipes[i]
    name=Path('voices30/'+key+'.mp3')
    clean=text.replace('’',"'").replace('—',', ').replace('…','...').replace('Tideglass','Tide Glass').replace('Slipway','Slip Way').replace('Eli','Ee-lie')
    phones=k.tokenizer.phonemize(clean,lang)
    phones=''.join(x for x in phones if x in k.tokenizer.vocab)
    tokens=k.tokenizer.tokenize(phones)
    assert len(phones)==len(tokens)<508,(key,len(phones),len(tokens))
    audio,d=k._infer(tokens,k._style_for(voice,len(tokens)),speed)
    assert len(d)==len(phones)+2,(key,len(d),len(phones))
    assert np.isfinite(audio).all() and np.max(np.abs(audio))>.01
    # Find the quiet leading/trailing margins and retain a short breath at both ends.
    nonzero=np.where(np.abs(audio)>.006)[0]
    first=max(int(nonzero[0])-2304,0);last=min(int(nonzero[-1])+4700,len(audio))
    step=len(audio)/sum(d)
    sampled=audio[first:last].copy()
    rms=np.sqrt(np.mean(sampled**2))
    sampled*=min(.092/max(rms,.0001),.96/max(abs(sampled.min()),sampled.max()))
    sampled[:120]*=np.linspace(0,1,120);sampled[-240:]*=np.linspace(1,0,240)
    # Store true phone boundaries and articulation families, 10 ms ticks.
    track=[];t=0;prev=None
    for char,dur in zip(' '+phones+' ',d):
        mark=max(0,int(round((t*step-first)/240)))
        typ=next((j for j,letters in enumerate([' .!,;:?\u2014…','mpb','fvw','uʊoɔʃʒʧʤɒʷʊɹ','eiɪɛjszɜæ','aɑʌɐəɚɒɪɐ','tdnθðl']) if char in letters),7)
        if char in 'ˈˌːˑ' and prev!=None:typ=prev
        if typ!=prev and mark*240<len(sampled):
            if track and mark==track[-2]: track[-1]=typ
            else:track.extend([mark,typ])
        t+=int(dur);prev=typ
    cmd=['ffmpeg','-nostdin','-y','-v','error','-f','f32le','-ar','24000','-ac','1','-i','pipe:0','-codec:a','libmp3lame','-b:a','56k','-map_metadata','-1',str(name)]
    subprocess.run(cmd,input=sampled.astype('<f4').tobytes(),check=True)
    return key,{'track':track,'duration':round(len(sampled)/24000,4)}
if __name__=='__main__':
    prepare();start=time.time()
    Path('voices30').mkdir(exist_ok=True)
    db=Path('timing30.json')
    data=read('timing30') if db.exists() else {}
    script = dialogue()
    lines = list(script.items())
    if set(data) - set(script):
        data = {k:v for k,v in data.items() if k in script}
        db.write_text(json.dumps(data,sort_keys=True,separators=(',',':')))
    todo=[a for a in lines if a[0] not in data or not Path('voices30/'+a[0]+'.mp3').is_file()]
    print(len(lines),len(todo),'new',flush=True)
    if len(sys.argv)>1:todo=todo[:int(sys.argv[1])]
    with ProcessPoolExecutor(int(os.getenv('JOBS','2')),initializer=init) as pool:
        for index,(key,result) in enumerate(pool.map(process,todo)):
            data[key]=result
            db.write_text(json.dumps(data,sort_keys=True,separators=(',',':')))
            if index%12==0:print(index,key,result['duration'],round(time.time()-start,1),'s',flush=True)
    print('Complete',len(data),flush=True)
