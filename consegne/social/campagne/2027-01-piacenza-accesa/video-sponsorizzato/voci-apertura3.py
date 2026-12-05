#!/usr/bin/env python3
"""Le due frasi nuove dell'apertura 3, con lo stesso modello delle voci esistenti (Kokoro-82M, voce if_sara, gratis, in locale).
Uso: KOKORO_DIR=/cartella/col/modello <python-con-kokoro-onnx-e-soundfile> voci-apertura3.py
Scrive voci-apertura3/0.mp3 e 1.mp3 e durate.json. Stessa pulizia di genera-voce-kokoro.py."""
import json, os, subprocess, tempfile
import soundfile as sf
from kokoro_onnx import Kokoro
QUI = os.path.dirname(os.path.abspath(__file__)); M = os.environ['KOKORO_DIR']
k = Kokoro(os.path.join(M, 'kokoro-v1.0.onnx'), os.path.join(M, 'voices-v1.0.bin'))
testi = ['Non ho tempo per i social.', 'Infatti non serve: la pagina la prepariamo noi.']
os.makedirs(os.path.join(QUI, 'voci-apertura3'), exist_ok=True); durate = []
for n, t in enumerate(testi):
    f = os.path.join(QUI, 'voci-apertura3', f'{n}.mp3')
    audio, sr = k.create(t, voice='if_sara', speed=1.0, lang='it')
    with tempfile.NamedTemporaryFile(suffix='.wav', delete=False) as w: sf.write(w.name, audio, sr)
    subprocess.run(['ffmpeg', '-nostdin', '-y', '-v', 'error', '-i', w.name, '-af', 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,apad=pad_dur=0.08', '-ar', '44100', '-ac', '1', '-b:a', '128k', f], check=True)
    os.unlink(w.name)
    durate.append(float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f])))
json.dump({'modello': 'kokoro-82m-v1.0 (Apache 2.0) · if_sara', 'durate': durate, 'testi': testi}, open(os.path.join(QUI, 'voci-apertura3', 'durate.json'), 'w'), indent=1, ensure_ascii=False)
print(durate)
