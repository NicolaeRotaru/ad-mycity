#!/usr/bin/env python3
"""La colonna sonora di «prima», composta da un programma: niente modelli, niente licenze, niente rete.

Il servizio di musica AI (AI Gateway) non è raggiungibile dalla rete della sessione dell'11/12/2026, quindi la
musica nasce qui, con numpy. L'idea viene dal racconto: il tempo va all'indietro.
- un bordone basso di violoncello che respira (55 Hz e 82,4 Hz, con un battimento lento);
- la pioggia, rumore filtrato, sempre sotto;
- un ticchettio d'orologio AL CONTRARIO: ogni colpo cresce invece di spegnersi;
- su ogni taglio una nota di piano col suo riverbero, ROVESCIATA: sale e si chiude esattamente sul taglio;
- sul taglio, un colpo sordo molto basso;
- alla rivelazione (il modellino) il bordone sale, e il video finisce su una nota sola, dritta e non risolta.

Uso: python3 colonna-sonora.py musica.wav   (poi ffmpeg -i musica.wav -b:a 192k musica.mp3)
I tagli sono quelli del piano: si leggono da piano.json accanto a questo file.
"""
import json, sys, wave
from pathlib import Path
import numpy as np

SR = 44100
QUI = Path(__file__).resolve().parent
# il piano: quello accanto a questo file, o un altro passato come secondo argomento (la rifinitura accorcia una scena)
piano = json.loads((Path(sys.argv[2]) if len(sys.argv) > 2 else QUI / "piano.json").read_text())
durate = [s["secondi"] for s in piano["scene"]]
tagli = np.cumsum([0] + durate)  # 0, 2.2, 5.0 … 27.8
FINE = float(tagli[-1])
DURATA = FINE + 4.0  # coda per la chiusura
N = int(DURATA * SR)
t = np.arange(N) / SR
rng = np.random.default_rng(1711)  # seme fisso: stessa musica a ogni giro


def passa_basso(x, fc):
    a = np.exp(-2 * np.pi * fc / SR)
    y = np.empty_like(x)
    acc = 0.0
    for i, v in enumerate(x):
        acc = (1 - a) * v + a * acc
        y[i] = acc
    return y


def nota_piano(f, dur, decad=1.6):
    n = int(dur * SR)
    tt = np.arange(n) / SR
    inv = np.exp(-tt / decad) * (1 - np.exp(-tt * 300))
    voce = sum((0.6 / k) * np.sin(2 * np.pi * f * k * tt * (1 + 0.0004 * k * k)) for k in range(1, 7))
    return voce * inv


def riverbero(x, secondi=2.5):
    out = np.concatenate([x, np.zeros(int(secondi * SR))])
    for ritardo, g in ((0.031, 0.5), (0.047, 0.45), (0.071, 0.4), (0.113, 0.35), (0.173, 0.3), (0.263, 0.25)):
        d = int(ritardo * SR)
        eco = np.zeros_like(out)
        for r in range(1, 9):
            k = d * r
            if k >= len(out):
                break
            eco[k:] += out[: len(out) - k] * (g ** r)
        out = out + 0.5 * eco
    return out / (np.max(np.abs(out)) + 1e-9)


mix = np.zeros(N)

# bordone che respira, più forte verso la rivelazione
respiro = 0.6 + 0.4 * np.sin(2 * np.pi * t / 7.0)
sale = np.clip((t - tagli[-2]) / 3.0, 0, 1)
bordone = (np.sin(2 * np.pi * 55 * t) + 0.8 * np.sin(2 * np.pi * 55.35 * t) + 0.5 * np.sin(2 * np.pi * 82.4 * t)
           + 0.25 * np.sin(2 * np.pi * 110.2 * t))
mix += 0.11 * bordone * respiro * (1 + 0.8 * sale) * np.clip(t / 1.2, 0, 1) * np.clip((DURATA - t) / 2.5, 0, 1)

# pioggia
rumore = rng.standard_normal(N)
pioggia = passa_basso(rumore, 2800) - passa_basso(rumore, 350)
mix += 0.05 * pioggia / (np.max(np.abs(pioggia)) + 1e-9)

# ticchettio al contrario, uno al secondo fino alla rivelazione
for s in np.arange(0.5, tagli[-2], 1.0):
    n = int(0.09 * SR)
    tt = np.arange(n) / SR
    colpo = rng.standard_normal(n) * np.exp(-tt / 0.012)
    colpo = colpo - passa_basso(colpo, 1800)
    colpo = colpo[::-1]  # cresce invece di spegnersi
    i = int(s * SR) - n
    if i >= 0:
        mix[i:i + n] += 0.09 * colpo / (np.max(np.abs(colpo)) + 1e-9)

# una nota rovesciata che si chiude su ogni taglio (la minore, sempre più in alto verso la fine)
note = [220.0, 196.0, 261.63, 174.61, 220.0, 293.66, 246.94, 329.63, 261.63]
for k, c in enumerate(tagli[1:-1]):
    n_ = riverbero(nota_piano(note[k % len(note)], 1.4))[::-1]
    lung = min(len(n_), int(min(2.6, c) * SR))
    n_ = n_[-lung:] * np.linspace(0, 1, lung) ** 1.5
    fine = int(c * SR)
    mix[fine - lung:fine] += 0.16 * n_
    # colpo sordo sul taglio
    m = int(0.7 * SR)
    tt = np.arange(m) / SR
    mix[fine:fine + m] += 0.22 * np.sin(2 * np.pi * 46 * tt) * np.exp(-tt / 0.22)

# la nota finale, dritta e non risolta (si sopra il la del bordone): parte con la scritta «Guardalo di nuovo.»,
# 2,2 s prima della fine, così si sente dentro il video (collaudo 11/12 18:30: alla fine del video veniva tagliata)
FRASE = FINE - 2.2
fin = riverbero(nota_piano(246.94, 2.5, decad=2.2), 2.0)
i = int(FRASE * SR)
lung = min(len(fin), N - i)
mix[i:i + lung] += 0.22 * fin[:lung]

mix = mix / (np.max(np.abs(mix)) + 1e-9) * 0.89
# un filo di larghezza solo sopra i 300 Hz: i bassi (bordone e colpo a 46 Hz) restano uguali sui due canali, così
# l'altoparlante del telefono (mono) non li cancella (collaudo 11/12 18:30: il ritardo su tutto il mix perdeva ~5 dB in mono)
bassi = passa_basso(mix, 300)
alti = mix - bassi
stereo = np.stack([bassi + alti, bassi + np.roll(alti, int(0.004 * SR))], axis=1)
stereo = stereo / (np.max(np.abs(stereo)) + 1e-9) * 0.84  # margine per il picco vero dopo l'mp3
uscita = sys.argv[1] if len(sys.argv) > 1 else str(QUI / "musica.wav")
with wave.open(uscita, "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((stereo * 32767).astype("<i2").tobytes())
print(f"{uscita}: {DURATA:.1f} s, tagli a {', '.join(f'{x:.1f}' for x in tagli[1:-1])} s")
