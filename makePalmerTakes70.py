"""Recover the eight shipped dialogue cues from the two original 30 s WAVs.

Run with the paths to Grace and Anna as arguments in that order. No network
calls. The dialogue builder refuses to replace an existing take module.
"""
from pathlib import Path
from argparse import ArgumentParser
import base64
import json
import math
import struct
import subprocess
import tempfile
import wave

LINES={
  "Grace": [
    [
      0.4,
      6.3,
      "When a man brings you one shoe, you ask what happened to the other one."
    ],
    [
      7.65,
      12.1,
      "When he brings you twelve, you put the kettle on."
    ],
    [
      13.8,
      20.1,
      "That little yellow boot has been in my window for eleven years."
    ],
    [
      21.7,
      29.45,
      "I used to turn it round at night, so the child could find her way back in."
    ]
  ],
  "Anna": [
    [
      0.35,
      6.45,
      "Mum, you can stop pretending you don't know. I saw you put the key back."
    ],
    [
      8,
      13.5,
      "You think I sleep on the boat. I've never once slept on that boat."
    ],
    [
      15.35,
      21.65,
      "At six I get up, roll the mattress away, and put the chairs back."
    ],
    [
      23.25,
      29.4,
      "Some mornings I sit there till seven. Just to see who comes in."
    ]
  ]
}

def run(source,actor,out,target):
    with wave.open(str(source)) as clip:
        assert abs(clip.getnframes()/clip.getframerate()-30)<.05
    for i,(t,u,words) in enumerate(LINES[actor]):
        key=actor+str(i+1)
        path=target/(key+".mp3")
        start=0 if actor=="Anna" and i==0 else t-.27
        gain=[3,7,6,13][i] if actor=="Grace" else 12
        subprocess.run(["ffmpeg","-loglevel","error","-n","-ss",str(start),"-to",str(u+.35),
            "-i",str(source),"-af",f"volume={gain}dB","-ac","1","-ar","32000",
            "-b:a","96k",str(path)],check=True)
        data=subprocess.check_output(["ffmpeg","-loglevel","error","-i",str(path),
            "-ac","1","-ar","16000","-f","s16le","-"])
        samples=struct.unpack("<%dh"%(len(data)//2),data)
        rms=[math.sqrt(sum(x*x for x in samples[j:j+400])/400) for j in range(0,len(samples),400)]
        ref=sorted(rms)[int(.96*len(rms))]
        env=[max(0,min(100,round(102*(x/ref)**.54)-6)) for x in rms]
        assert 180<len(env)<360 and max(env)>60
        out[key]=dict(actor=actor,text=words,env=env,
                      src="data:audio/mpeg;base64,"+base64.b64encode(path.read_bytes()).decode())

if __name__=="__main__":
    parser=ArgumentParser(description=__doc__)
    parser.add_argument("grace",type=Path)
    parser.add_argument("anna",type=Path)
    parser.add_argument("--out",type=Path,default=Path(__file__).with_name("takes70.mjs"))
    args=parser.parse_args()
    out={}
    with tempfile.TemporaryDirectory() as target:
        for actor,path in zip(LINES,(args.grace,args.anna)):
            run(path,actor,out,Path(target))
    with args.out.open("x",encoding="utf8") as f:
        f.write("// Original English performances. Mouth envelope sampled at 40 Hz.\n")
        f.write("export const takes70="+json.dumps(out,separators=(",",":"))+"\n")
