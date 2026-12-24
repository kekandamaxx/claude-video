"""Pose detections -> src/edits/base/track.json (the coach, every reel frame) and faces.json (all heads, QA).
Coordinates are pixels of the 1440x2560 reel. Usage: track.py <dir with pose_<clip>_<part>.json>"""
import json, sys
import numpy as np
D = sys.argv[1]; N = 1720; K = 2.0
OFF = {'7569': 0, '7570': 717, '7571': 1110}; LEN = {'7569': 717, '7570': 393, '7571': 394}; SLOW = 1504
# (clip, part, x of the coach in the first frame)
PARTS = [('7569', 'a', 382), ('7569', 'b', 590), ('7570', 'a', 527), ('7571', 'a', 387)]
def smooth(v, s):
    k = np.exp(-.5 * (np.arange(-int(3 * s), int(3 * s) + 1) / s) ** 2); k /= k.sum(); p = len(k) // 2
    return np.convolve(np.pad(v, p, mode='edge'), k, 'valid')
track = [None] * N; faces = {}
def heads(p):
    b, k = p['b'], p['k']; h = b[3] - b[1]
    good = [q for q in k[:5] if q[2] > .35]; cx = np.mean([q[0] for q in good]) if good else (b[0] + b[2]) / 2
    cy = np.mean([q[1] for q in good]) if good else b[1] + .075 * h
    seen = k[0][2] > .5  # nose visible = an actual face; the back of a head is not one
    s = .15 * h if h < 230 else .13 * h
    return cx, cy, s, seen
for clip, part, seed in PARTS:
    R = json.load(open(f'{D}/pose_{clip}_{part}.json')); L = seed; T = []; V = []
    for r in R:
        C = [p for p in r['p'] if 90 < p['b'][3] - p['b'][1] < 230 and p['cy'] > .05 and p['b'][3] < 1000]
        C = [p for p in C if abs((p['b'][0] + p['b'][2]) / 2 - L) < 90]
        C.sort(key=lambda p: abs((p['b'][0] + p['b'][2]) / 2 - L) - 250 * p['cy'])
        me = C[0] if C else None; fs = []
        for p in r['p']:
            if p['c'] < .35: continue
            cx, cy, s, seen = heads(p)
            if p is me or seen: fs.append([round(K * (cx - s / 2)), round(K * (cy - s * .62)), round(K * s), round(K * s * 1.15), 1.0])
        faces[OFF[clip] + r['f']] = fs
        if me is None: continue
        b, k = me['b'], me['k']; L = (b[0] + b[2]) / 2; cx, cy, s, _ = heads(me)
        an = [q[:2] if q[2] > .3 else [L + d, b[3] - 6] for q, d in ((k[15], -20), (k[16], 20))]; an.sort()
        hip = np.mean([k[11][:2], k[12][:2]], axis=0)
        T.append(r['f']); V.append([L, b[1], b[3], cx, cy, *an[0], *an[1], *hip])
    T, V = np.array(T), np.array(V) * K; fr = np.arange(T[0], min(T[-1] + 1, LEN[clip]))
    X = np.stack([np.interp(fr, T, V[:, j]) for j in range(V.shape[1])], 1)
    slow = np.stack([smooth(X[:, j], 9) for j in (0, 1, 2)], 1); fast = np.stack([smooth(X[:, j], 1.5 if j < 5 else 2) for j in range(3, 11)], 1)
    for i, f in enumerate(fr): track[OFF[clip] + int(f)] = [round(float(v), 1) for v in (*slow[i], *fast[i])]
for f in range(216):  # the half-speed copy starts at 9.4 s of IMG_7571
    g = OFF['7571'] + 282 + f / 2; a, b = track[int(g)], track[min(int(np.ceil(g)), 1503)]
    if a and b: track[SLOW + f] = [round((p + q) / 2, 1) for p, q in zip(a, b)]
    n = min((k for k in faces if k >= 1110), key=lambda k: abs(k - g)); faces[SLOW + f] = faces[n]
json.dump({'fields': 'cx top bottom headX headY lx ly rx ry hipX hipY', 'frames': track}, open('src/edits/base/track.json', 'w'), separators=(',', ':'))
json.dump([{'t': round(k / 30, 4), 'faces': v} for k, v in sorted(faces.items())], open('src/edits/base/faces.json', 'w'), separators=(',', ':'))
print('tracked', sum(t is not None for t in track), 'face samples', len(faces))
