"""Build the two launch channels and four interview cues from private session WAVs."""
from pathlib import Path
import argparse,base64,json,struct,math,subprocess,tempfile,wave

EDITS={
 "Marnie":[[(.36,1.87),(2.08,3.79),(4.18,6.34)],[(7.18,9.78),(11.14,13.2)],
           [(14.50,16.69),(19.06,20.88)],[(22.08,23.54),(25.91,29.68)]],
 "Daniel":[[(.25,1.36),(3.03,4.40),(4.88,6.3)],[(7.02,8.33),(10.77,13.18)],
           [(14.29,16.03),(18.62,20.95)],[(22.14,24.26),(26.16,27.72),(28.08,29.7)]]
}
TEXT={
 "Marnie": [
  "Finch to hall. Two fares coming off. Mister and Missus Shaw.",
  "Dad, keep that trolley back. She wants to carry him herself.",
  "She paid for the seat by the window. I had to move my lunch.",
  "You know what I did? I went down the aisle and asked him for his ticket."
 ],
 "Daniel": [
  "I've got him. I've got him, love. You can let go now.",
  "Mind the lid. There's a little screw missing on this side.",
  "My daughter was nine when I took her down to meet that boat.",
  "Every time I tell this story, I make it sound like she had a choice."
 ]
}
def cmd(args):
    return subprocess.check_output(["ffmpeg","-loglevel","error",*map(str,args)])
def build(sources,out):
    takes={}
    with tempfile.TemporaryDirectory() as tmp:
        for actor,path in zip(EDITS,sources):
            for i,parts in enumerate(EDITS[actor]):
                dest=Path(tmp)/(actor+str(i+1)+".mp3")
                filt="".join(f"[0:a]atrim=start={a}:end={b},asetpts=PTS-STARTPTS,afade=in:st=0:d=0.015,afade=out:st={b-a-.045}:d=0.045[p{n}];" for n,(a,b) in enumerate(parts))
                filt+="".join(f"[p{n}]" for n in range(len(parts)))+f"concat=n={len(parts)}:v=0:a=1,"
                filt+=("highpass=f=180,lowpass=f=4200," if i<2 else "")+"aformat=channel_layouts=mono,loudnorm=I=-19:TP=-4.5:LRA=6,aresample=32000,alimiter=limit=0.79:level=false:latency=true"
                cmd(["-i",path,"-filter_complex",filt,"-ar","32000","-ac","1","-b:a","96k",dest])
                buf=cmd(["-i",dest,"-ar",16000,"-ac",1,"-f","s16le","-"])
                x=struct.unpack("<%dh"%(len(buf)//2),buf)
                rms=[math.sqrt(sum(a*a for a in x[j:j+400])/400) for j in range(0,len(x),400)]
                ref=sorted(rms)[int(.96*len(rms))]
                env=[max(0,min(100,round(102*(v/ref)**.54)-6)) for v in rms]
                assert 130<len(env)<235 and ref>120 and max(map(abs,x))<32767
                print(dest.stem,len(env)/40,round(ref))
                takes[dest.stem]=dict(actor="Finch" if actor=="Marnie" and not i else actor,
                                     text=TEXT[actor][i],env=env,src="data:audio/mpeg;base64,"+base64.b64encode(dest.read_bytes()).decode())
    with out.open("x",encoding="utf8") as f:
        f.write("// Studio dialogue and recorder stems, 40 Hz motion envelopes.\n")
        f.write("export const takes71="+json.dumps(takes,separators=(",",":"))+"\n")

if __name__=="__main__":
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument("marnie",type=Path)
    cli.add_argument("daniel",type=Path)
    cli.add_argument("--out",type=Path,default=Path("takes71.mjs"))
    opts=cli.parse_args()
    build([opts.marnie,opts.daniel],opts.out)
