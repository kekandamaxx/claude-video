"""For each segment: vertical bands (full-scale px) with no face in the caption column during the
whole segment, and the height the captions actually need. Needs the two overlap_qa.py passes."""
import subprocess, json, numpy as np
W, H = 540, 960
def load(m):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'out/qa_DebriefEdit_{m}.mp4', '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(r, np.uint8).reshape(-1, H, W)
F, O = load('faces') > 128, load('overlay') > 40
for s in json.load(open('public/debrief/timing.json'))['segments']:
    a, b = s['outFrom'], s['outFrom'] + s['len']; o = O[a:b, 530:, :]
    ys = np.where(o.any((0, 2)))[0]
    if not len(ys): continue
    xs = np.where(o.any((0, 1)))[0]; need = (ys[-1] - ys[0]) * 2; x0, x1 = xs[0], xs[-1] + 1
    busy = F[a:b, :, x0:x1].sum((0, 2)) > 0; g = []; st = None
    for y in range(325, 721):
        free = y < 720 and not busy[y]
        if free and st is None: st = y
        if not free and st is not None:
            if (y - st) * 2 >= 60: g.append((st * 2, y * 2))
            st = None
    hit = int((F[a:b] & O[a:b]).any((1, 2)).sum())
    print(f"{s['id']:10} hit {hit:3}/{b-a:3}  need {need:3} x {x0*2}-{x1*2} at {530*2+ys[0]*2}-{530*2+ys[-1]*2}  free {g}")
