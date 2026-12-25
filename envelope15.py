"""Derive 50 Hz jaw animation keys from recorded dialogue. Audio stays unchanged."""
import array,subprocess,math

def jaw(path):
    pcm=subprocess.check_output(['ffmpeg','-loglevel','error','-i',str(path),'-ar','8000','-ac','1','-f','s16le','-'])
    wave=array.array('h',pcm)
    samples=[math.sqrt(sum(x*x for x in wave[i:i+160])/160) for i in range(0,len(wave),160)]
    level=max(1,sorted(samples)[int(len(samples)*.91)])
    out=[0]
    for v in samples:
        u=100*min(1,max(0,v/level-.055)**.67)
        out.append(round(out[-1]*.26+u*.74))
    return out[1:]+[0]
