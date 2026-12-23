"""Music bed on the output timeline: drums for the loss, nothing but room and heartbeat for
"we have tried our best", a building cue for the road to the final, a hard stop for the hush in
the huddle, and the cue's biggest section on the roar.
Usage: bed.py <676.mp3 Epical Drums 01> <846.mp3 I Won't Surrender> <timing.json> <out.wav>"""
import json, subprocess, sys, wave, numpy as np
A, B, TJ, OUT = sys.argv[1:5]; SR = 48000
T = json.load(open(TJ)); t = {k: v / 30 for k, v in T['T'].items()}; N = int(T['total'] * SR / 30)
def load(p):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-af', 'equalizer=f=1800:t=o:w=1.5:g=-6,equalizer=f=3500:t=o:w=1:g=-4,loudnorm=I=-14:TP=-1.5:LRA=11', '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(r, np.float32).reshape(-1, 2)
def onset(x, a, b):
    h = 480; m = x[int(a * SR):int(b * SR)].mean(1); e = np.sqrt((m[: len(m) // h * h].reshape(-1, h) ** 2).mean(1))
    return a + np.argmax(np.maximum(np.diff(e), 0)) * h / SR
a, b = load(A), load(B); y = np.zeros((N, 2), np.float32); tt = np.arange(N) / SR
def lay(x, src, frm, to, env):
    i, j = int(frm * SR), min(int(to * SR), N); s = int(src * SR); y[i:j] += x[s:s + j - i] * env[i:j, None]
lay(a, onset(a, 0, 3), 0, t['best'], np.interp(tt, [0, .01, t['kalah'], t['best'] - .05], [0, 1, 1, 0]))
lay(b, onset(b, 0, 3), t['belum'], t['hushFrom'], np.interp(tt, [t['belum'], t['belum'] + .6, t['target'], t['finalNi'], t['resetEnd'], t['huddle'], t['hushFrom'] - .06, t['hushFrom']], [0, .55, .6, 1, .8, 1.1, 1.1, 0]))
hit = onset(b, 74, 79)
lay(b, hit, t['roar2'], T['total'] / 30, np.interp(tt, [t['roar2'], t['roar2'] + .01], [0, 1.25]))
y = np.clip(y, -.98, .98); w = wave.open(OUT, 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y * 32767).astype('<i2').tobytes())
print(f'bed {N / SR:.2f} s; roar enters at source {hit:.2f} s')
