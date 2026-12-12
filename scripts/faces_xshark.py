"""YuNet face boxes at 5 fps over the concatenated X-Shark master (1080x1920 output pixels).
Writes src/edits/xshark/faces.json: [{t, faces: [[x, y, w, h, conf], ...]}]
Usage: python3 scripts/faces_xshark.py"""
import cv2, json, os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODEL = os.path.expanduser('~/.cache/yunet/y.onnx')  # face_detection_yunet_2023mar.onnx (opencv_zoo)
src = os.path.join(ROOT, 'public', 'xshark', 'video', 'master.mp4')
cap = cv2.VideoCapture(src)
fps = cap.get(cv2.CAP_PROP_FPS)
det = cv2.FaceDetectorYN.create(MODEL, '', (1080, 1920), score_threshold=0.6, nms_threshold=0.3, top_k=50)
out = []; i = 0
while True:
    ok, img = cap.read()
    if not ok:
        break
    if i % 6 == 0:
        _, res = det.detect(img)
        faces = [] if res is None else [[int(r[0]), int(r[1]), int(r[2]), int(r[3]), round(float(r[14]), 2)] for r in res]
        out.append({'t': round(i / fps, 2), 'faces': faces})
    i += 1
dst = os.path.join(ROOT, 'src', 'edits', 'xshark', 'faces.json')
json.dump(out, open(dst, 'w'), separators=(',', ':'))
print(f'{len(out)} samples -> {dst}')
