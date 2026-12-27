"""Portable constraints and package verification. Does not execute CMD or PowerShell.
Run python launcher70_test.py [path-to-complete-zip].
"""
import hashlib
from pathlib import Path
import re
import sys
from zipfile import ZipFile

HERE=Path(__file__).resolve().parent
CMD='Start_Ebb_Line.cmd'
PS='Start_Ebb_Line.ps1'
GAME='The_Ebb_Line_Quiet_Tenant_V70.html'
LIST='V70_SHA256.txt'
TARGET=r'E:\TheEbbLine\V70'
REQUIRED={CMD,PS,GAME,'Gannet67/BuildEditor.bat','Gannet67/Gannet.uproject',
          'Gannet67/import_tenant70.py'}

def script(name):
    data=(HERE/name).read_bytes()
    assert b'\r\n' in data and b'\n' not in data.replace(b'\r\n',b''),name
    return data.decode('ascii').replace('\r\n','\n')

cmd=script(CMD)
ps=script(PS)
line_re=re.compile(re.search(r"\$line -notmatch '([^']+)'",ps)[1],re.ASCII|re.I)
part_re=re.compile(re.search(r"\$part -match '([^']+)'",ps)[1],re.ASCII|re.I)

def manifest(lines):
    seen={LIST.lower()}
    result={}
    for row in lines:
        match=line_re.fullmatch(row)
        if not match:
            raise ValueError(row)
        digest,rel=match.groups()
        if rel.lower() in seen or any(part_re.search(part) for part in rel.split('/')):
            raise ValueError(rel)
        seen.add(rel.lower())
        result[rel]=digest.lower()
    return result

def control():
    for s in (TARGET,GAME,'Start_Ebb_Line.ps1','Play','Check','Build'):
        assert s in cmd and s in ps
    assert all(rel in ps for rel in REQUIRED)
    assert 'DisableDelayedExpansion' in cmd and '"%~dp0'+GAME+'"' in cmd
    assert '"%~dp0'+PS+'"' in cmd
    assert 'if /I not "%mode%"=="Play" goto manual' in cmd
    assert 'if "%rc%"=="10" goto failed' in cmd
    assert 'exit 10' in ps and 'exit 11' in ps
    for destination in re.findall(r'\bgoto (\w+)',cmd):
        assert '\n:'+destination+'\n' in cmd
    for invalid in (r'https?://',r'-executionpolicy',r'runas\b',r'\bbypass\b',
                    r'invoke-expression',r'remove-item',r'unblock-file',r'\brecurse\b',
                    r'net use',r'\bdownload',r'invoke-restmethod',r'invoke-webrequest'):
        assert not re.search(invalid,cmd+ps,re.I),invalid
    for required in ('ReparsePoint','Get-FileHash -LiteralPath','SHA256',
                     '[IO.FileMode]::CreateNew','--query-gpu=name,driver_version,memory.total',
                     'AvailableFreeSpace','vswhere.exe','Build.version','Windows.h',
                     "if ($source -eq $target)",'if ($target.StartsWith($source.',
                     'if ($Action -ne \'Play\') { throw }','& $build $editor'):
        assert required in ps,required
    # The destination can only be created by moving a private validated staging tree.
    actions=['if ([IO.Directory]::Exists($target))','Check-File $target $list',
             '$bytes=Measure-Package $source','CreateDirectory($stage)',
             '[IO.File]::Copy([IO.Path]::Combine($source,$leaf),$out,$false)',
             'Check-File $stage $rel','[IO.Directory]::Move($stage,$target)']
    offsets=[ps.index(action) for action in actions]
    assert offsets==sorted(offsets)
    # Basic balance check outside quoted strings. This is deliberately not a shell parser.
    tokens=re.sub(r"""'[^'\n]*'|"[^"\n]*"|#[^\n]*""",'',ps)
    delimiters={'}':'{',')':'(',']':'['}
    stack=[]
    for c in tokens:
        if c in delimiters.values():
            stack.append(c)
        elif c in delimiters:
            assert stack.pop()==delimiters[c]
    assert not stack

def fixtures():
    def row(name):
        return 'a'*64+'  '+name
    roots=sorted(REQUIRED|{'Gannet67/Preview/Studio (1).png'})
    assert set(manifest(map(row,roots)))==set(roots)
    for bad in ('/abs','../escape','x//y','path/.','.',r'..\secret','C:/temp',
                'x/CON.exe','x/nul','x/com9','AUX','foo.','x/ leading','path/../data',
                'data:stream','unsafe%','bad|name','file ','a*.ps1',LIST,CMD.upper()):
        try:
            manifest([row(CMD),row(bad)])
        except ValueError:
            continue
        raise AssertionError('unsafe package name accepted '+bad)

def verify_zip(path):
    with ZipFile(path) as archive:
        names=[f.filename for f in archive.infolist() if not f.is_dir()]
        assert len(names)==len(set(names)) and LIST in names
        expected=manifest(archive.read(LIST).decode('ascii').splitlines())
        assert set(names)==set(expected)|{LIST}
        assert REQUIRED<=set(expected)
        for name in CMD,PS:
            assert archive.read(name)==(HERE/name).read_bytes(),name
        for name,digest in expected.items():
            assert len(TARGET)+1+len(name)<260,name
            assert len(TARGET)+35+len(name)<260,name
            got=hashlib.sha256()
            with archive.open(name) as f:
                for block in iter(lambda:f.read(1<<20),b''):
                    got.update(block)
            assert got.hexdigest()==digest,name
        print(len(expected),'package checksums and archive root verified.')

if __name__=='__main__':
    control()
    fixtures()
    print('Launcher static checks and package path fixtures passed.')
    if len(sys.argv)>1:
        verify_zip(sys.argv[1])

