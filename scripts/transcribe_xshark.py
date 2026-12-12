"""Word-level transcript of the five X-Shark clips (Whisper large-v3, faster-whisper int8),
re-timed onto the concatenated source timeline (public/xshark/offsets.json).
Usage: python3 scripts/transcribe_xshark.py [model] -> src/edits/xshark/transcript.json"""
import json, sys, os
import soundfile as sf
import numpy as np
from faster_whisper import WhisperModel

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUB = os.path.join(ROOT, 'public', 'xshark')
offsets = json.load(open(os.path.join(PUB, 'offsets.json')))
model_name = sys.argv[1] if len(sys.argv) > 1 else 'large-v3'
model = WhisperModel(model_name, device='cpu', compute_type='int8', cpu_threads=4)
# Malay with English code-switching, handball vocabulary.
prompt = 'Okay geng, X-Shark Handball. Alumni handball UMPSA. Coach, main fun-fun je, enjoy. Defend, attack, pass, shoot, gol, keeper. Jom!'
out = {'source': 'IMG_5979/5987/5988/5990/5991.mp4 (Google Drive > Video), concatenated', 'model': f'whisper {model_name} (faster-whisper, int8)', 'language': 'ms', 'segments': []}
for clip, o in offsets.items():
    audio, sr = sf.read(os.path.join(PUB, 'audio', f'{clip}_asr.wav'), dtype='float32')  # 16 kHz mono (PyAV decode path is broken here)
    segs, info = model.transcribe(audio, language='ms', word_timestamps=True, beam_size=5,
                                  vad_filter=False, initial_prompt=prompt, condition_on_previous_text=False)
    for s in segs:
        words = [{'w': w.word.strip(), 's': round(w.start + o['start'], 2), 'e': round(w.end + o['start'], 2), 'p': round(w.probability, 2)} for w in (s.words or []) if w.word.strip()]
        if not words:
            continue
        out['segments'].append({'clip': clip, 'start': round(s.start + o['start'], 2), 'end': round(s.end + o['start'], 2), 'text': s.text.strip(),
                                'avg_logprob': round(s.avg_logprob, 2), 'no_speech': round(s.no_speech_prob, 2), 'words': words})
        print(f"[{clip} {s.start + o['start']:7.2f}-{s.end + o['start']:7.2f}] ({s.avg_logprob:.2f}) {s.text.strip()}", flush=True)
dst = os.path.join(ROOT, 'src', 'edits', 'xshark', 'transcript.json')
os.makedirs(os.path.dirname(dst), exist_ok=True)
json.dump(out, open(dst, 'w'), indent=1, ensure_ascii=False)
print('->', dst)
