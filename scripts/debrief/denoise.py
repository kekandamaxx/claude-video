"""DeepFilterNet3 speech denoise: <dir>/*.48.wav -> <dir>/*.df.wav.
Needs its own venv: pip install deepfilternet "numpy<2" soundfile torch
Usage: denoise.py <dir> [model dir]   (without a model dir the package fetches its default)"""
import glob, sys
import soundfile as sf, torch
from df.enhance import enhance, init_df
model, state, _ = init_df(sys.argv[2] if len(sys.argv) > 2 else None, log_file=None)
for f in sorted(glob.glob(f'{sys.argv[1]}/*.48.wav')):
    x, sr = sf.read(f, dtype='float32')
    sf.write(f.replace('.48.wav', '.df.wav'), enhance(model, state, torch.from_numpy(x)[None]).numpy()[0], sr)
