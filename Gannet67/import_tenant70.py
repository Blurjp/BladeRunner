"""Run once from Unreal Editor with the extracted East Steps project."""
import importlib.util
import wave
from pathlib import Path

HOME=Path(__file__).resolve().parent
ROAD="/Game/Ebb/Gannet67/SM_Bell_Road"
TAG="EbbDoor70"
CLIPS=[f"SC_{a}{i}" for a in ("Grace","Anna") for i in range(1,5)]

def load(name):
    spec=importlib.util.spec_from_file_location(name,HOME/(name+".py"))
    m=importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m

def dialogue(root):
    files=[]
    for stem in CLIPS:
        path=Path(root)/"Dialogue"/(stem+".wav")
        with wave.open(str(path)) as voice:
            if not (voice.getnchannels()==1 and voice.getframerate()==32000 and
                    voice.getsampwidth()==2 and 4*32000<voice.getnframes()<9*32000 and
                    len(voice.readframes(voice.getnframes()))==voice.getnframes()*2):
                raise ValueError("Invalid performance "+stem)
        files.append(path)
    return files

def main(directory=None,ue=None):
    if ue is None:
        import unreal as ue
    root=Path(directory).resolve() if directory else HOME
    boulevard=load("import_boulevard69")
    steps=load("import_steps70")
    lane,wheels,road=boulevard.importers()
    library=ue.EditorAssetLibrary
    clips=dialogue(root)
    steps.preflight(root)
    if not road.read_manifest(root/"Boulevard").get("east_steps_open"):
        raise ValueError("Use the V70 street with the East Steps doorway")
    if library.does_asset_exist(ROAD):
        existing=library.load_asset(ROAD)
        if not existing or library.get_metadata_tag(existing,TAG)!="open":
            raise RuntimeError("Unknown street or closed doorway. Extract V70 in a fresh folder. Older assets are preserved.")
    created,kept=boulevard.main(root,ue)
    if road.MODEL in created:
        asset=library.load_asset(ROAD)
        if not asset:
            raise RuntimeError("Street mesh not found")
        library.set_metadata_tag(asset,TAG,"open")
        if not library.save_loaded_asset(asset,False):
            raise RuntimeError("Could not save the door version")
    elif not library.does_asset_exist(ROAD):
        raise RuntimeError("Street import skipped due to a path conflict. Use a fresh project.")
    new,skipped=steps.main(root,ue)
    created.extend(new)
    kept.extend(skipped)
    api=steps.load_adapter()
    lane.install_voices(ue,ue.AssetToolsHelpers.get_asset_tools(),api,clips)
    for name in CLIPS:
        if not isinstance(library.load_asset(steps.DEST+"/"+name),ue.SoundWave):
            raise RuntimeError("Missing or incompatible clip "+name)
    ue.log(f"East Steps | {len(created)} meshes created | {len(kept)} preserved | 8 workshop recordings")
    return created,kept

if __name__=="__main__":
    main()
