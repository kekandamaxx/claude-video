"""YuNet face boxes for a 1080x1920 master at 5 fps -> faces.json ([x, y, w, h, score] per face).
Usage: python3 scripts/faces.py public/<edit>/video/master.mp4 src/edits/<edit>/faces.json [threshold]"""
import cv2, json, os, sys, urllib.request
src, out = sys.argv[1], sys.argv[2]
thr = float(sys.argv[3]) if len(sys.argv) > 3 else 0.6
URL = 'https://media.githubusercontent.com/media/opencv/opencv_zoo/main/models/face_detection_yunet/face_detection_yunet_2023mar.onnx'
model = os.path.expanduser('~/.cache/friendship/yunet_2023mar.onnx')
if not os.path.exists(model) or os.path.getsize(model) < 100_000:
    os.makedirs(os.path.dirname(model), exist_ok=True)
    urllib.request.urlretrieve(URL, model)
cap = cv2.VideoCapture(src)
fps = cap.get(cv2.CAP_PROP_FPS)
step = round(fps / 5)
det = cv2.FaceDetectorYN.create(model, '', (1080, 1920), score_threshold=thr, nms_threshold=0.3, top_k=200)
res, i = [], 0
while True:
    ok, img = cap.read()
    if not ok:
        break
    if i % step == 0:
        h, w = img.shape[:2]
        det.setInputSize((w, h))
        _, faces = det.detect(img)
        boxes = [] if faces is None else [[round(float(f[0])), round(float(f[1])), round(float(f[2])), round(float(f[3])), round(float(f[-1]), 2)] for f in faces]
        boxes.sort(key=lambda b: -b[4])
        res.append({'t': round(i / fps, 2), 'faces': boxes})
    i += 1
json.dump(res, open(out, 'w'), separators=(',', ':'))
print(f'{len(res)} samples, {sum(len(r["faces"]) for r in res)} boxes -> {out}')
