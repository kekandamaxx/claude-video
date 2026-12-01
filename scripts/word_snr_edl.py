"""Per-word masking check driven by an EDL word dump (works for EDLs that compute
their ranges, where word_snr.py's regex cannot read them).
Usage: python3 scripts/word_snr_edl.py words.json <Composition>   (run scripts/stems.sh first)"""
import json, wave, sys, numpy as np
words = json.load(open(sys.argv[1])); COMP = sys.argv[2]
def load(p):
    w = wave.open(p); x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
    return x.reshape(-1, w.getnchannels()).mean(1), w.getframerate()
v, sr = load(f'out/{COMP}/stem_voice.wav'); m, _ = load(f'out/{COMP}/stem_music.wav'); s, _ = load(f'out/{COMP}/stem_sfx.wav')
e = lambda x: 10 * np.log10((x ** 2).mean() + 1e-12)
rows, low = [], 0
for wd in words:
    a, b = wd['a'], wd['b']
    if b - a < 0.1: continue
    i, j = int(a * sr), int(b * sr); snr = e(v[i:j]) - e(m[i:j] + s[i:j]); rows.append(snr)
    if snr < 8: low += 1; print(f"{a:6.2f}s {wd['w']:12} {snr:5.1f} dB <-- masked")
print(f"{len(rows)} words: median {np.median(rows):.1f} dB, min {min(rows):.1f} dB, {low} below 8 dB")
