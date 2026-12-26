"""Offline Linux rebuild using the voice models described in renderlines30.py.

Requires libseccomp, NumPy and FFmpeg. The old recordings are also the exact
prefix of each loan advert, so a passenger can hear which material was reused.
"""
import ctypes as c
import errno
import json
import os
from pathlib import Path
import subprocess


def offline():
    sec = c.CDLL('libseccomp.so.2')
    sec.seccomp_init.restype = c.c_void_p
    ctx = c.c_void_p(sec.seccomp_init(0x7fff0000))
    if not ctx.value:
        raise RuntimeError("Cannot create offline renderer")
    try:
        for name in [b'socket', b'connect', b'sendto', b'sendmsg', b'sendmmsg']:
            n = sec.seccomp_syscall_resolve_name(name)
            if n < 0 or sec.seccomp_rule_add(ctx, 0x50000 | errno.EPERM, n, 0):
                raise RuntimeError("Unable to restrict network access")
        if sec.seccomp_load(ctx):
            raise RuntimeError("Could not start offline")
    finally:
        sec.seccomp_release(ctx)


def build():
    offline()
    import numpy as np
    import renderlines30 as engine
    from pabank30 import cast, read, linekey, JUNE, YUSUF, pa30
    engine.cast = cast
    engine.prepare()
    engine.init()
    bank = read('pa30')
    out = Path('pa30')
    out.mkdir(exist_ok=True)
    records = {}

    def render(i, text):
        voice, speed, lang = engine.recipes[i]
        phones = engine.k.tokenizer.phonemize(text.replace('’', "'"), lang)
        phones = ''.join(x for x in phones if x in engine.k.tokenizer.vocab)
        tokens = engine.k.tokenizer.tokenize(phones)
        audio, d = engine.k._infer(tokens, engine.k._style_for(voice, len(tokens)), speed)
        assert len(d) == len(phones) + 2 and np.isfinite(audio).all()
        nonzero = np.where(np.abs(audio) > .006)[0]
        left = max(0, int(nonzero[0]) - 1800)
        end = min(len(audio), int(nonzero[-1]) + 2300)
        samples = audio[left:end].copy()
        samples *= min(.095 / np.mean(samples**2)**.5, .92 / np.max(np.abs(samples)))
        samples[:120] *= np.linspace(0, 1, 120)
        samples[-240:] *= np.linspace(1, 0, 240)
        marks = []
        families = [' .!,;:?…', 'mpb', 'fvw', 'uʊoɔʃʒʧʤɒʷʊɹ', 'eiɪɛjszɜæ', 'aɑʌɐəɚɒɪɐ', 'tdnθðl']
        for char, tick in zip(' ' + phones + ' ', np.cumsum(d) - d):
            typ = next((j for j, family in enumerate(families) if char in family), 7)
            if char in 'ˈˌːˑ' and marks:
                typ = marks[-1]
            mark = max(0, round((tick * len(audio) / sum(d) - left) / 240))
            if mark*240 >= len(samples):
                break
            if marks and mark == marks[-2]:
                marks[-1] = typ
            elif not marks or marks[-1] != typ:
                marks.extend((mark, typ))
        return samples, marks

    def save(i, text, samples, marks):
        key = linekey(i, text)
        cmd = ['ffmpeg', '-nostdin', '-v', 'error', '-y', '-f', 'f32le', '-ar', '24000',
               '-ac', '1', '-i', 'pipe:0', '-codec:a', 'libmp3lame', '-b:a', '56k',
               '-map_metadata', '-1', str(out / (key + '.mp3'))]
        subprocess.run(cmd, input=samples.astype('<f4').tobytes(), check=True)
        records[key] = dict(track=marks, duration=round(len(samples) / 24000, 4))
        print(key, records[key]['duration'], flush=True)

    # A dry three-click splice before Cinder Loop, repeated before its advert.
    clicks = np.zeros(5500)
    t = np.arange(360) / 24000
    for at, freq, amp in ((300, 985, .065), (1600, 1560, .047), (3350, 1120, .053)):
        clicks[at:at+len(t)] += amp * np.exp(-t*390) * np.sin(2 * np.pi * freq * t)
    for j, (old, live, ad) in enumerate(zip(bank['heritage'], bank['local'], bank['commercial'], strict=True)):
        assert ad.startswith(old)
        samples, marks = render(JUNE, old)
        pulse = clicks if j == 1 else np.zeros(0)
        if len(pulse):
            samples = np.concatenate((pulse, samples))
            marks[::2] = [m + round(len(pulse) / 240) for m in marks[::2]]
            marks[:0] = [0, 0]
        save(JUNE, old, samples, marks)
        tail, extra = render(JUNE, ad[len(old):].strip())
        n = len(samples) + 5800 + len(pulse)
        extra[::2] = [m + round(n / 240) for m in extra[::2]]
        save(JUNE, ad, np.concatenate((samples, np.zeros(5800), pulse, tail)), marks + extra)
        save(YUSUF, live, *render(YUSUF, live))
    Path('patiming30.json').write_text(json.dumps(records, sort_keys=True, separators=(',', ':')))
    pa30()


if __name__ == '__main__':
    os.environ['OPENBLAS_NUM_THREADS'] = '1'
    os.environ['OMP_NUM_THREADS'] = '1'
    build()
