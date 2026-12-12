"""Place each processed clip wav at its exact sample offset (offsets.json), padded/trimmed to
the clip's video length, so the concatenated voice never drifts from the concatenated picture.
Usage: python3 scripts/assemble_voice.py <dir with IMG_59xx.wav> <public/xshark>"""
import json, os, sys
import numpy as np, soundfile as sf
src, pub = sys.argv[1], sys.argv[2]
off = json.load(open(os.path.join(pub, 'offsets.json')))
SR = 48000
LATENCY = 1200  # the denoise/loudnorm chain delays the voice by 25 ms (measured by cross-correlation)
total = round(sum(round(o['dur'] * 30) for o in off.values()) / 30 * SR)
out = np.zeros(total, np.float32)
pos = 0
for c, o in off.items():
    n = round(o['dur'] * 30) * (SR // 30)
    x, sr = sf.read(os.path.join(src, f'{c}.wav'), dtype='float32')
    assert sr == SR
    x = x[LATENCY:LATENCY + n]
    out[pos:pos + len(x)] = x
    print(f'{c}: {len(x) / SR:.3f}s of {n / SR:.3f}s at {pos / SR:.3f}s')
    pos += n
sf.write(os.path.join(pub, 'audio', 'voice.wav'), out, SR, subtype='PCM_16')
print('voice.wav', total / SR, 's')
