"""Open the project's verified JPEG collection offline. Python 3.8+, standard library only."""
import argparse
import hashlib
import html
import io
import json
import os
from pathlib import Path
import re
import sys
import tempfile
from urllib.parse import quote
import webbrowser
import zipfile

ROOT = Path(__file__).resolve().parent
PACKS = {
    "art": (18, 289, "ce5de4b7e722f77d8737fd757611c4fe0afe60ce9b6fa3a3d1d80beac9d9bb27"),
    "art25": (3, 17, "a889b925dbba7e19b5dbacde8364a12d3a86c7b2d4fc43a1049e4e81d10837e2"),
}


def digest(data):
    return hashlib.sha256(data).hexdigest()


def verified(path, sha, size):
    return (not path.is_symlink() and path.is_file() and path.stat().st_size == size
            and digest(path.read_bytes()) == sha)


def put(cache, stem, extension, data):
    """Reuse intact files. Preserve any local edits, including edits to the index."""
    sha = digest(data)
    for n in range(1000):
        tag = "" if not n else "-" + str(n)
        path = cache / (stem + "-" + sha[:12] + tag + extension)
        if verified(path, sha, len(data)):
            return path
        try:
            with path.open("xb") as target:
                target.write(data)
            return path
        except FileExistsError:
            continue
    raise OSError("Too many conflicting cache names")


def artwork(root, cache):
    packs = root / "packs"
    manifest = json.loads((packs / "index.json").read_text(encoding="utf-8-sig"))
    assets = {}
    for pack, (parts, count, sha) in PACKS.items():
        buf = io.BytesIO()
        for part in range(parts):
            chunk = packs / f"{pack}.{part:03}"
            if not 0 < chunk.stat().st_size <= 4490000:
                raise ValueError("Unexpected part size in " + chunk.name)
            buf.write(chunk.read_bytes())
        source = manifest[pack]
        if sha != source["sha256"] or digest(buf.getbuffer()) != sha:
            raise ValueError("SHA-256 mismatch for " + pack)
        with zipfile.ZipFile(buf) as archive:
            names = archive.namelist()
            if len(names) != count or len(set(names)) != count or set(names) != set(source["files"]):
                raise ValueError("Unexpected inventory in " + pack)
            for entry in archive.infolist():
                name = entry.filename
                if (not re.fullmatch(r"(?:maps|found18|portraits18|visuals(?:19|2[0-5]))/[0-9]{1,3}\.jpg", name)
                        or name in assets or not 0 < entry.file_size <= 2000000):
                    raise ValueError("Unexpected image entry in " + pack)
                data = archive.read(entry)
                expected = source["files"][name]
                if digest(data) != expected or not data.startswith(b"\xff\xd8\xff"):
                    raise ValueError("Invalid JPEG in " + name)
                original = root / name
                if (original.parent.resolve() == original.parent and verified(original, expected, len(data))
                        and original.drive == cache.drive):
                    picture = original
                else:
                    picture = put(cache, name[:-4].replace("/", "-"), ".jpg", data)
                assets[name] = quote(Path(os.path.relpath(picture, cache)).as_posix(), safe="/")
    return assets


def cache_folder():
    base = Path(os.environ.get("LOCALAPPDATA") or os.environ.get("XDG_CACHE_HOME") or tempfile.gettempdir())
    base = base.expanduser().resolve()
    if not base.is_dir():
        raise OSError("Local cache directory not available")
    folder = base / "TheEbbLine-Artwork"
    folder.mkdir(mode=0o700, exist_ok=True)
    if folder.resolve() != folder or not folder.is_dir():
        raise OSError("Unsafe artwork cache")
    return folder
# First image in each run of related prints. Preserve source numbering in the UI.
SERIES = {
    "maps": [(0, "Maps", "Surface map")],
    "found18": [(0, "Props", "Found object")],
    "portraits18": [(0, "Portraits", "Character study")],
    "visuals19": [(0, "Props", "Close detail"), (12, "City", "Skyline")],
    "visuals20": [(0, "City", "Cityscape"), (6, "Props", "Interior detail"),
                  (12, "Props", "Poster"), (16, "Props", "Evidence"),
                  (22, "Portraits", "Character study")],
    "visuals21": [(0, "City", "Cityscape"), (6, "Props", "Travel print"),
                  (12, "Props", "Evidence"), (18, "City", "Landmark")],
    "visuals22": [(0, "City", "District"), (6, "Props", "Poster"),
                  (12, "Props", "Costume"), (18, "Props", "Evidence")],
    "visuals23": [(0, "City", "Skyline"), (1, "Maps", "Material"),
                  (6, "Props", "Wall print"), (11, "Maps", "Material")],
    "visuals24": [(0, "Portraits", "Portrait"), (12, "City", "Harbour"),
                  (24, "Portraits", "Portrait"), (36, "City", "Interior"),
                  (48, "Maps", "Material")],
    "visuals25": [(0, "City", "Waterfront"), (6, "City", "Harbour bus"),
                  (9, "City", "Interior")],
}


PAGE = """<!doctype html>
<html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src 'self' file:; style-src 'unsafe-inline'; script-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<title>The Ebb Line | Artwork</title>
<style>
*{box-sizing:border-box}body{background:#101418;color:#f3efe5;margin:0 auto;max-width:1900px;padding:0 4vw 5rem;font:16px/1.55 system-ui,sans-serif}
header{padding:42px 0 20px}small,b,button,input,output{font:13px/1.4 ui-monospace,Consolas,monospace}
small{color:#d4ac76;letter-spacing:.25em}h1{font:normal clamp(38px,5vw,68px)/1.1 Georgia,serif;margin:.24em 0}
p,output,b{color:#a5b4bc;font-weight:400}p{margin:0}
nav{padding:14px 0;display:flex;flex-wrap:wrap;gap:8px;align-items:center;border-block:1px solid #32414b}
button,input{border:1px solid #36444e;padding:10px 14px;background:#1a2229;color:#dbe4ea;border-radius:5px}
button{cursor:pointer}button:hover{border-color:#98bbb5}button[aria-pressed=true]{background:#b7d8cf;color:#11181b}
input{margin-left:auto;max-width:100%;width:270px}input::placeholder{color:#a4b1be}
output{display:block;padding:18px 0}
main{display:grid;gap:24px 14px;grid-template-columns:repeat(auto-fill,minmax(min(225px,100%),1fr))}
a{color:inherit;text-decoration:none;display:block}a[hidden]{display:none}
img{display:block;width:100%;aspect-ratio:4/3;object-fit:contain;background:#080c10;border-radius:4px}
a:hover img{outline:1px solid #b7d8cf}strong{display:block;font-size:15px;font-weight:500;margin:10px 0 1px}
:focus-visible{outline:2px solid #dbad6e;outline-offset:3px}
@media(max-width:760px){input{margin-left:0;width:100%}button{padding:8px}header{padding-top:25px}}
</style>
<header><small>THE EBB LINE</small><h1>Artwork archive</h1>
<p>Open a print to see the original JPEG in a new tab.</p></header>
<nav aria-label="Collection">__FILTERS__<input type="search" placeholder="Search titles and files" aria-label="Search artwork"></nav>
<output aria-live="polite" id="count"></output><main>__CARDS__</main>
<script>
const cards=[...document.querySelectorAll('main a')], buttons=[...document.querySelectorAll('button')], search=document.querySelector('input')
let section='All'
function apply(){
 const q=search.value.trim().toLowerCase()
 let total=0
 for(const card of cards){
  card.hidden=(section!=='All'&&card.dataset.kind!==section)||!card.textContent.toLowerCase().includes(q)
  if(!card.hidden)total++
 }
 for(const b of buttons)b.setAttribute('aria-pressed',b.dataset.kind===section)
 document.querySelector('output').textContent=total?total+' of '+cards.length+' prints':'No matches. Clear the search or change collections.'
}
for(const b of buttons)b.onclick=()=>{section=b.dataset.kind;apply()}
search.oninput=apply
apply()
</script></html>"""


def build(root, cache):
    cards = []
    collections = ["Portraits", "City", "Props", "Maps"]
    for name, url in artwork(root, cache).items():
        folder, file = name.split("/")
        number = int(file[:-4])
        _, kind, title = max(item for item in SERIES[folder] if item[0] <= number)
        caption = f"{title} · {number:02}"
        card = (f'<a href="{url}" data-kind="{kind}" target="_blank" rel="noopener noreferrer">'
                f'<img loading="lazy" decoding="async" src="{url}" alt="{html.escape(caption)}">'
                f'<strong>{html.escape(caption)}</strong><b>{kind} / {name}</b></a>')
        cards.append((collections.index(kind), folder, number, card))
    filters = "".join(f'<button data-kind="{name}">{name}</button>' for name in ["All"] + collections)
    page = PAGE.replace("__FILTERS__", filters).replace("__CARDS__", "\n".join(v[-1] for v in sorted(cards)))
    return put(cache, "index", ".html", page.encode("utf-8"))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--no-open", action="store_true", help="Verify and build without launching a browser.")
    options = parser.parse_args()
    try:
        page = build(ROOT, cache_folder())
    except (OSError, KeyError, TypeError, ValueError, zipfile.BadZipFile) as error:
        sys.exit("Artwork archive unavailable. " + str(error))
    print(page)
    if not options.no_open:
        if os.name == "nt":
            os.startfile(str(page))
        elif not webbrowser.open(page.as_uri()):
            sys.exit("Open the index above in a browser.")


if __name__ == "__main__":
    main()
