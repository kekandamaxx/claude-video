"""Masking check: every captioned word, voice vs music+SFX over the word's span (>= 8 dB)."""
import json, wave, numpy as np, sys
def load(p):
    w = wave.open(p); return np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32).reshape(-1, w.getnchannels()).mean(1) / 32768
v, m, s = (load(f'out/DebriefEdit/stem_{k}.wav') for k in ('voice', 'music', 'sfx')); e = lambda x: 10 * np.log10((x ** 2).mean() + 1e-12)
R = []
for w in json.load(open('public/debrief/timing.json'))['words']:
    i, j = w['from'] * 1600, max(w['to'], w['from'] + 4) * 1600; R.append((e(v[i:j]) - e(m[i:j] + s[i:j]), w['from'] / 30, w['text'], e(m[i:j]), e(s[i:j]), e(v[i:j])))
low = [r for r in R if r[0] < 8]; x = [r[0] for r in R]
print(f'words {len(R)}  median {np.median(x):.1f} dB  min {min(x):.1f} dB  below 8 dB: {len(low)}')
for r in low: print('  %.1f dB  %.2fs %s  (music %.0f, sfx %.0f, voice %.0f)' % r)
sys.exit(1 if low else 0)
