"""Capture the standalone game's live camera with an accelerated fixed simulation clock."""
import os
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory

from playwright.sync_api import sync_playwright

width = int(os.getenv("WIDTH", "1168"))
shots = (os.getenv('SHOTS51') or subprocess.check_output(
    [sys.executable, 'capture51.py', '--list'], text=True)).split()
with TemporaryDirectory() as dest, sync_playwright() as pw:
    page = Path(dest) / 'review.html'
    subprocess.run(['node_modules/.bin/esbuild', 'test51.js', '--bundle',
                    '--outfile=' + str(page.with_suffix('.js'))], check=True)
    page.write_text('<!doctype html><body style="margin:0;overflow:hidden"><script src="review.js"></script>')
    b = pw.chromium.launch(executable_path=os.getenv('CHROME_BIN', '/tmp/chromium'), args=[
        '--no-sandbox','--disable-dev-shm-usage','--in-process-gpu','--use-gl=angle',
        '--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    p = b.new_page(viewport={'width':width,'height':width*9//16})
    errors = []
    p.on('pageerror', lambda e: errors.append(e.stack))
    p.on('console', lambda m: errors.append(m.text) if m.type=='error' else None)
    p.goto(page.as_uri())
    assert not errors, errors
    while name := p.evaluate('names => window.nextFrame51(names)', shots):
        p.screenshot(path='/tmp/watch51.'+name+'.jpg',quality=96)
        print('Shot', name, flush=True)
        shots.remove(name)
        assert not errors, errors
    b.close()
    assert not shots, shots
print('PASS')
