"""Keep binary resources outside the JavaScript parser. The result is still one offline file."""
from pathlib import Path
import base64,hashlib,gzip,re,subprocess
def pack(source='game.js',template='stage22.html',out='D09.html'):
    env={}
    exec(Path('build.py').read_text().split("\njs=open('out.js')")[0].replace('game.js',source),env)
    js=Path('out.js').read_bytes()
    head,tail=Path(template).read_bytes().split(b'<script>PAYLOAD')
    records={};sizes=[0,0]
    with open(out,'wb') as f:
        f.write(head)
        def embed(m):
            value=m.group()[1:-1]
            key=hashlib.sha256(value).digest()
            if key in records:
                return records[key]
            idx=len(records)
            tag=b'globalThis.__ebbAsset22('+str(idx).encode()+b')'
            records[key]=tag
            if value.startswith(b'Z2xURg'):
                value=b'!'+base64.b64encode(gzip.compress(base64.b64decode(value),compresslevel=1,mtime=0))
                sizes[1]+=1
            sizes[0]+=len(value)
            f.write(b'<script id="bin22_'+str(idx).encode()+b'" type="application/octet-stream">'+value+b'</script>\n')
            return tag
        code=re.sub(rb"""(["'])(?:data:[a-zA-Z0-9./+_-]+;base64,)?[A-Za-z0-9+/=]{2048,}\1""",embed,js)
        print('JS bytes',len(code),'records',len(records),'data / models',sizes)
        f.write(b"""<script>globalThis.__ebbAsset22=(()=>{const a=[];return i=>{if(a[i])return a[i];const n=document.getElementById('bin22_'+i);a[i]=n.textContent;n.remove();return a[i]}})();\n""")
        f.write(code.replace(b'</script',b'<\\/script'))
        f.write(tail+b'\n<!--'+Path('node_modules/three/LICENSE').read_bytes()+b'-->')
if __name__=='__main__':pack()
