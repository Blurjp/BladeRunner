"""Assemble the Windows distribution from the tracked sources and exported models."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
from hashlib import sha256
from collections import Counter
import argparse
import sys
import tempfile
import subprocess

ROOT = Path(__file__).resolve().parent
PROJECT = ROOT / "Gannet67"
GAME = "The_Ebb_Line_Quiet_Tenant_V70.html"
SOURCE = {".ini", ".cs", ".cpp", ".inl", ".h", ".bat", ".py", ".uproject", ".md"}
ART = {".blend", ".glb", ".fbx", ".png", ".wav", ".json"}

def collect(original, street, steps):
    for folder in ("Source", "Config", ""):
        for p in sorted((PROJECT/folder).glob("**/*" if folder else "*")):
            if p.is_file() and p.suffix in SOURCE:
                yield p, p.relative_to(ROOT).as_posix()
    for name in ("import_vale66.py", "vale66_test.py", "frametime66.py", "frametime66_test.py"):
        yield ROOT/name, "Gannet67/"+name
    for name in ("Start_Ebb_Line.cmd", "Start_Ebb_Line.ps1", "Check_PC.cmd", "Open_UE54.cmd", "START_HERE.txt"):
        yield PROJECT/"Windows"/name, name
    for name in (GAME, "QUIET_TENANT.md"):
        yield ROOT/name, name
    groups = [(original, "Stage Inez June Crossing Lesson Vehicles RunningGear Studio Signals"),
              (street, "Boulevard"), (steps, "Grace Anna Repair Dialogue")]
    for base, folders in groups:
        for folder in folders.split():
            for p in sorted((base/folder).iterdir()):
                if p.is_file() and p.suffix in ART:
                    yield p, "Gannet67/"+folder+"/"+p.name
    for base in sorted({original, steps}):
        for p in sorted((base/"Preview").glob("*.png")):
            if not p.stem.startswith("Final_"):
                yield p, "Gannet67/Preview/"+p.name

def run_checks(archive):
    subprocess.run([sys.executable, "-B", PROJECT/"Windows/launcher70_test.py", archive], check=True)
    with tempfile.TemporaryDirectory() as td, ZipFile(archive) as pack:
        assert pack.testzip() is None
        pack.extractall(td)
        work = Path(td)/"Gannet67"
        for test in ("import_tenant70_test.py", "import_steps70_test.py .",
                     "import_boulevard69_test.py --root .", "import_road69_test.py Boulevard",
                     "import_wheels69_test.py --rig RunningGear --vale Vehicles",
                     "import_lane68_test.py", "import_gannet67_test.py Stage",
                     "vale66_test.py Vehicles", "report67_test.py", "frametime66_test.py"):
            print(test, flush=True)
            subprocess.run([sys.executable, "-B", *test.split()], check=True, cwd=work)
        for name in ("Verify67","Drive69_test","Journey69_test","Tenant70_test"):
            out = Path(td)/name
            subprocess.run(["g++","-Wall","-Wextra","-O2","-std=c++17",name+".cpp","-o",out],
                           check=True, cwd=work)
            subprocess.run([out], check=True, cwd=work)
    print("Archive and extracted tests passed.", flush=True)

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("assets",type=Path)
    parser.add_argument("output",type=Path)
    parser.add_argument("--street",type=Path)
    parser.add_argument("--steps",type=Path)
    args=parser.parse_args()
    files=list(collect(args.assets,args.street or args.assets,args.steps or args.assets))
    assert len(files)==len({name.lower() for _,name in files})
    counts=Counter(p.suffix for p,name in files)
    for ext,n in {".fbx":27,".glb":12,".blend":16,".wav":10}.items():
        assert counts[ext]==n,(ext,counts[ext])
    rows=[]
    with ZipFile(args.output,"x",compression=ZIP_DEFLATED,compresslevel=5) as pack:
        for p,name in sorted(files,key=lambda pair:pair[1]):
            data=p.read_bytes()
            if p.suffix in {".bat",".cmd",".ps1",".txt"}:
                data=data.replace(b"\r\n",b"\n").replace(b"\n",b"\r\n")
            pack.writestr(name,data)
            rows.append(sha256(data).hexdigest()+"  "+name+"\r\n")
        pack.writestr("V70_SHA256.txt","".join(rows).encode("ascii"))
    print(len(files)+1,args.output.stat().st_size,dict(counts),flush=True)
    run_checks(args.output.resolve())

if __name__=="__main__":
    main()
