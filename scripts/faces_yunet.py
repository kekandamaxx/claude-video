"""Face boxes for a 1080x1920 master at 5 fps -> src/edits/<id>/faces.json.
Format: [{"t": seconds, "faces": [[x, y, w, h, score], ...]}, ...] in canvas pixels,
the same format the coach-talk template (FaceMask, overlap_qa.py) reads.
Usage: python3 scripts/faces_yunet.py public/<id>/video/master.mp4 src/edits/<id>/faces.json"""
import json, os, sys, urllib.request
import cv2

URL = ('https://media.githubusercontent.com/media/opencv/opencv_zoo/main/models/'
       'face_detection_yunet/face_detection_yunet_2023mar.onnx')
model = os.path.expanduser('~/.cache/yunet/yunet_2023mar.onnx')
if not os.path.exists(model):
    os.makedirs(os.path.dirname(model), exist_ok=True)
    urllib.request.urlretrieve(URL, model)

src, out = sys.argv[1], sys.argv[2]
cap = cv2.VideoCapture(src)
fps = cap.get(cv2.CAP_PROP_FPS) or 30
step = round(fps / 5)
det = cv2.FaceDetectorYN.create(model, '', (1080, 1920), score_threshold=0.6, nms_threshold=0.3, top_k=200)
res, i = [], 0
while True:
    ok, frame = cap.read()
    if not ok:
        break
    if i % step == 0:
        h, w = frame.shape[:2]
        det.setInputSize((w, h))
        _, faces = det.detect(frame)
        boxes = [] if faces is None else [[int(f[0]), int(f[1]), int(f[2]), int(f[3]), round(float(f[14]), 2)] for f in faces]
        res.append({'t': round(i / fps, 2), 'faces': boxes})
    i += 1
json.dump(res, open(out, 'w'), separators=(',', ':'))
ys = sorted(b[1] for r in res for b in r['faces'] if b[4] >= 0.7)
print(f'{len(res)} samples, {len(ys)} faces >= 0.7; face top y: min {ys[0] if ys else None}, p05 {ys[len(ys)//20] if ys else None}, p95 {ys[len(ys)*19//20] if ys else None}, max {ys[-1] if ys else None}')
