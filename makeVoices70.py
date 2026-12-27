"""Split the shipped browser dialogue into eight mono PCM sources for UE."""
import base64
import json
from pathlib import Path
import subprocess
import sys
import wave

def make(root):
    text = Path(__file__).with_name("takes70.mjs").read_text(encoding="utf8")
    sounds = json.loads(text.split("export const takes70=",1)[1])
    out = Path(root)/"Dialogue"
    out.mkdir(parents=True,exist_ok=True)
    assert set(sounds)=={f"{a}{i}" for a in ("Grace","Anna") for i in range(1,5)}
    for name,item in sounds.items():
        body = base64.b64decode(item["src"].split(",",1)[1],validate=True)
        target = out/f"SC_{name}.wav"
        subprocess.run(["ffmpeg","-v","error","-n","-i","pipe:0","-ac","1",
            "-ar","32000","-c:a","pcm_s16le","-t",str(len(item["env"])/40),str(target)],
            input=body,check=True)
        with wave.open(str(target)) as f:
            assert abs(f.getnframes()/32000-len(item["env"])/40)<.05
            print(name, f.getnframes(), "frames")
if __name__=="__main__":
    make(sys.argv[1])
