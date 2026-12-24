"""Dialogue for BaseEdit. The coach is 10-15 m from the phone, so: spectral gating with each clip's own
noise profile, 85/15 with the original (keeps some court air), EQ, every phrase levelled to the same
loudness, quiet words lifted, compression. Needs numpy, soundfile, noisereduce.
Usage: voice.py <folder with IMG_*.mp4> <timing.json> <out.wav>"""
import json, subprocess, sys, numpy as np, noisereduce as nr, soundfile as sf
SRC, TJ, OUT = sys.argv[1:4]; SR = 48000; SPF = SR // 30; TOTAL = 1720
CLIPS = [('IMG_7569', 0, 717, [(2.45, 3.6), (8.8, 9.4), (11.2, 13.3)]), ('IMG_7571', 1110, 394, [(4.5, 6.0), (6.6, 8.1), (10.6, 12.9)])]
def ff(args, x=None):
    return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', *args, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], input=None if x is None else x.astype('<f4').tobytes(), capture_output=True, check=True).stdout, np.float32).copy()
RAW = ['-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-']
reel = np.zeros(TOTAL * SPF, np.float32)
for name, f0, n, q in CLIPS:
    x = ff(['-i', f'{SRC}/{name}.mp4']); noise = np.concatenate([x[int(a * SR):int(b * SR)] for a, b in q])
    y = nr.reduce_noise(x, sr=SR, y_noise=noise, stationary=True, prop_decrease=.92, n_std_thresh_stationary=1.2, n_fft=2048, time_mask_smooth_ms=60, freq_mask_smooth_hz=400)
    m = (.85 * y + .15 * x)[: n * SPF]; reel[f0 * SPF: f0 * SPF + len(m)] = m
reel = ff([*RAW, '-af', 'highpass=f=130,equalizer=f=300:t=o:w=1:g=-2.5,equalizer=f=3000:t=o:w=1.4:g=4,equalizer=f=7500:t=o:w=1:g=1.5,lowpass=f=12000'], reel)
T = json.load(open(TJ)); y = np.zeros_like(reel); TARGET = -17.0
seg_of = lambda w: next(s for s in T['segments'] if s['outFrom'] <= w['from'] < s['outFrom'] + s['len'])
span = lambda s, w: ((s['srcFrom'] + w['from'] - s['outFrom']) * SPF, (s['srcFrom'] + max(w['to'], w['from'] + 4) - s['outFrom']) * SPF)
db = lambda v: 10 * np.log10((v ** 2).mean() + 1e-12)
for s in T['segments']:
    if not s['voice']: continue
    ws = [w for w in T['words'] if seg_of(w) is s]; v = np.concatenate([reel[slice(*span(s, w))] for w in ws])
    g = min(TARGET - db(v), 30); i, j = s['srcFrom'] * SPF, (s['srcFrom'] + s['len']) * SPF
    y[i:j] = reel[i:j] * 10 ** (g / 20); print(f"{s['id']:8} speech {db(v):6.1f} dB  gain {g:+5.1f} dB")
lift = np.zeros(len(y) // 480 + 1, np.float32); n = 0
for w in T['words']:  # lift swallowed words, up to +10 dB
    i, j = span(seg_of(w), w); d = TARGET - 1.5 - db(y[i:j])
    if d > 0: lift[i // 480: j // 480 + 1] = np.maximum(lift[i // 480: j // 480 + 1], min(d, 10)); n += 1
k = np.hanning(9); lift = np.convolve(lift, k / k.sum(), 'same')
y *= 10 ** (np.interp(np.arange(len(y)), np.arange(len(lift)) * 480 + 240, lift).astype(np.float32) / 20); print('lifted', n, 'quiet words')
y = ff([*RAW, '-af', 'acompressor=threshold=-20dB:ratio=3:attack=4:release=100:makeup=1.6,alimiter=limit=0.84:attack=3:release=60:level=0'], y)
sf.write(OUT, y, SR, subtype='PCM_16')
