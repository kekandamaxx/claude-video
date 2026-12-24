"""Music bed on the output timeline: Mixkit 738 (hip-hop, 97 BPM), placed so a bar downbeat lands on the
goal. In the slow-motion part the beat sinks under a low-pass and a dip, then slams back with the shot.
Usage: bed.py <738.mp3> <timing.json> <out.wav>"""
import json, subprocess, sys, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt
SRC, TJ, OUT = sys.argv[1:4]; SR = 48000; DOWNBEAT = 24.20
T = json.load(open(TJ)); t = {k: v / 30 for k, v in T['T'].items()}; N = T['total'] * SR // 30; tt = np.arange(N) / SR
r = subprocess.run(['ffmpeg', '-v', 'error', '-i', SRC, '-af', 'equalizer=f=1800:t=o:w=1.5:g=-6,equalizer=f=3500:t=o:w=1:g=-4,loudnorm=I=-14:TP=-1.5:LRA=11', '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
x = np.frombuffer(r, np.float32).reshape(-1, 2)
# refine the downbeat to the sample
h = 240; a = int((DOWNBEAT - .08) * SR); e = np.sqrt((x[a: a + int(.16 * SR)].mean(1)[: 32 * h].reshape(-1, h) ** 2).mean(1)); hit = a + (int(np.argmax(np.diff(e))) + 1) * h
i = hit - int(t['net'] * SR); y = x[i: i + N].copy(); low = sosfilt(butter(4, 260, 'low', fs=SR, output='sos'), y, axis=0)
m = np.interp(tt, [t['slow'] - .1, t['slow'] + .1, t['shootSeg'] - .02, t['shootSeg']], [0, 1, 1, 0])[:, None]
g = np.interp(tt, [t['slow'], t['slow'] + .25, t['shootSeg'] - .02, t['shootSeg'], t['release'] + .1, t['net'] - .05, t['net']], [1, .7, .7, .9, .9, .35, 1.25])[:, None]
y = (y * (1 - m) + low * m) * g; sf.write(OUT, np.clip(y, -.98, .98), SR, subtype='PCM_16')
print(f'bed {N / SR:.2f} s, starts at {i / SR:.3f} s of the track, downbeat {hit / SR:.3f} s on the goal at {t["net"]:.2f} s')
