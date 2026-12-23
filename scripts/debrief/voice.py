"""Dialogue for the debrief reel. Per clip: 82% DeepFilterNet3 output + 18% original (keeps some
tent ambience so cuts do not drop to dead silence), then the usual high-pass / EQ / compression.
Every kept segment is then levelled to the same speech loudness, since the coach is at a
different distance from the phone in each clip.
Usage: voice.py <dir with IMG_xxxx.48.wav + .df.wav> <timing.json> <out.wav>"""
import json, subprocess, sys, tempfile, wave, numpy as np
D, TJ, OUT = sys.argv[1:4]; SR = 48000
# (file, first reel frame, length in frames, source second of the first frame)
CLIPS = [('IMG_7300', 0, 450, 0), ('IMG_7301', 450, 870, 0), ('IMG_7302', 1320, 594, 0), ('IMG_7303', 1914, 720, 0), ('IMG_7304', 2634, 360, 0),
         ('IMG_7305', 2994, 360, 0), ('IMG_7308', 3354, 660, 0), ('IMG_7309', 4014, 421, 40)]
TOTAL = 4759
def load(p, af=None):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, *(['-af', af] if af else []), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(r, np.float32).copy()
reel = np.zeros(TOTAL * SR // 30, np.float32)
for name, f0, n, t0 in CLIPS:
    raw, df = load(f'{D}/{name}.48.wav'), load(f'{D}/{name}.df.wav')
    m = min(len(raw), len(df)); wet = 0.35 if name == 'IMG_7309' else 0.82  # crowd roar: keep it real
    x = (wet * df[:m] + (1 - wet) * raw[:m])[int(t0 * SR):][: n * SR // 30]
    reel[f0 * SR // 30: f0 * SR // 30 + len(x)] = x
with tempfile.NamedTemporaryFile(suffix='.f32') as t:
    reel.tofile(t.name)
    r = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', t.name, '-af',
        'highpass=f=95,equalizer=f=260:t=o:w=1:g=-2.5,equalizer=f=3200:t=o:w=1.3:g=3.5,equalizer=f=7500:t=o:w=1:g=1.5', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
x = np.frombuffer(r, np.float32).copy()
T = json.load(open(TJ)); y = np.zeros_like(x); TARGET = -17.0
for s in T['segments']:
    if not s['voice']: continue
    i, j = s['srcFrom'] * SR // 30, (s['srcFrom'] + s['len']) * SR // 30
    v = x[i:j]; h = 960; e = np.sqrt((v[: len(v) // h * h].reshape(-1, h) ** 2).mean(1)) + 1e-9
    act = 20 * np.log10(np.sqrt((e[e > np.percentile(e, 45)] ** 2).mean()))
    g = min(TARGET - act, 26) - (1.5 if s['id'] == 'huddle' else 0)
    p, q = max(0, i - SR // 10), min(len(x), j + SR // 10)
    y[p:q] = x[p:q] * 10 ** (g / 20)
    print(f"{s['id']:10} speech {act:6.1f} dB  gain {g:+5.1f} dB")
# Swallowed words: lift any captioned word that sits more than 2 dB under target, up to +9 dB.
lift = np.zeros(len(y) // 480 + 1, np.float32); n = 0
for w in T['words']:
    s = next(s for s in T['segments'] if s['outFrom'] <= w['from'] < s['outFrom'] + s['len'])
    i = (s['srcFrom'] + w['from'] - s['outFrom']) * SR // 30; j = i + max(w['to'] - w['from'], 4) * SR // 30
    d = TARGET - 2 - 10 * np.log10((y[i:j] ** 2).mean() + 1e-12)
    if d > 0: lift[i // 480: j // 480 + 1] = np.maximum(lift[i // 480: j // 480 + 1], min(d, 9)); n += 1
k = np.hanning(9); lift = np.convolve(lift, k / k.sum(), 'same')  # ~90 ms ramps, no audible steps
y *= 10 ** (np.interp(np.arange(len(y)), np.arange(len(lift)) * 480 + 240, lift).astype(np.float32) / 20)
print(f'lifted {n} quiet words')
with tempfile.NamedTemporaryFile(suffix='.f32') as t:
    y.tofile(t.name)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', t.name, '-af',
        'acompressor=threshold=-20dB:ratio=3:attack=6:release=110:makeup=1.5,alimiter=limit=0.84:attack=3:release=60:level=0', OUT], check=True)
