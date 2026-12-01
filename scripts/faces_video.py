"""YuNet face boxes for a 1080x1920 master at 5 fps -> faces.json ([{t, faces:[[x,y,w,h,conf]]}]).
Runs at 1x and 2x (small faces in wide huddle shots need the upscale).
Usage: python3 scripts/faces_video.py public/trio/video/master.mp4 src/edits/trio/faces.json"""
import sys, os, json, urllib.request, cv2, numpy as np
src, out = sys.argv[1], sys.argv[2]
CACHE = os.path.join(os.path.expanduser('~'), '.cache', 'friendship'); os.makedirs(CACHE, exist_ok=True)
model = os.path.join(CACHE, 'yunet_2023mar.onnx')
if not os.path.exists(model) or os.path.getsize(model) < 100_000:
    urllib.request.urlretrieve('https://media.githubusercontent.com/media/opencv/opencv_zoo/main/models/face_detection_yunet/face_detection_yunet_2023mar.onnx', model)
cap = cv2.VideoCapture(src); fps = cap.get(cv2.CAP_PROP_FPS); step = round(fps / 5)
res = []; i = 0
dets = {}
while True:
    ok, img = cap.read()
    if not ok: break
    if i % step == 0:
        h, w = img.shape[:2]; found = []
        for sc in (1.0, 2.0):
            im = cv2.resize(img, (int(w*sc), int(h*sc))) if sc != 1 else img
            key = sc
            if key not in dets: dets[key] = cv2.FaceDetectorYN.create(model, '', (im.shape[1], im.shape[0]), 0.7, 0.3, 200)
            _, f = dets[key].detect(im)
            if f is not None:
                for r in f: found.append([r[0]/sc, r[1]/sc, r[2]/sc, r[3]/sc, float(r[14])])
        # NMS across scales
        keep = []
        for b in sorted(found, key=lambda b: -b[4]):
            def iou(a, c):
                x1, y1 = max(a[0], c[0]), max(a[1], c[1]); x2, y2 = min(a[0]+a[2], c[0]+c[2]), min(a[1]+a[3], c[1]+c[3])
                inter = max(0, x2-x1)*max(0, y2-y1); return inter / (a[2]*a[3] + c[2]*c[3] - inter + 1e-6)
            if all(iou(b, k) < 0.3 for k in keep): keep.append(b)
        res.append({'t': round(i/fps, 3), 'faces': [[int(b[0]), int(b[1]), int(b[2]), int(b[3]), round(b[4], 2)] for b in keep]})
    i += 1
json.dump(res, open(out, 'w'), separators=(',', ':'))
print(len(res), 'samples')
