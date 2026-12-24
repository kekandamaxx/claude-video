"""YOLO11m-pose on every 3rd frame of a clip range. Needs its own venv (ultralytics + CPU torch) and yolo11m-pose.pt.
Usage: OMP_NUM_THREADS=4 pose.py <clip.mp4> <from s> <to s> <weights> <out.json>"""
import sys, cv2, json
from ultralytics import YOLO
clip, A, B, w, out = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), sys.argv[4], sys.argv[5]
m = YOLO(w); c = cv2.VideoCapture(clip); R = []; k = 0
while True:
    ok, f = c.read()
    if not ok: break
    if k % 3 == 0 and A <= k / 30 <= B:
        r = m.predict(f[440:1160], imgsz=736, conf=.2, verbose=False)[0]; P = []
        for b, s, kp in zip(r.boxes.xyxy.tolist(), r.boxes.conf.tolist(), r.keypoints.data.tolist()):
            x0, y0, x1, y1 = b; crop = f[int(y0) + 440:int((y0 + y1) / 2) + 440, int(x0):int(x1)]
            h = cv2.cvtColor(crop, cv2.COLOR_BGR2HSV) if crop.size else None
            # share of cyan shirt in the upper body: tells the coach from everyone else
            cy = float(((h[..., 0] > 85) & (h[..., 0] < 110) & (h[..., 1] > 110) & (h[..., 2] > 120)).mean()) if h is not None else 0
            P.append(dict(b=[x0, y0 + 440, x1, y1 + 440], c=s, cy=round(cy, 3), k=[[x, y + 440, q] for x, y, q in kp]))
        R.append(dict(f=k, p=P))
    k += 1
json.dump(R, open(out, 'w'))
