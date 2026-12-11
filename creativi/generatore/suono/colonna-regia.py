#!/usr/bin/env python3
"""La colonna sonora di un filmato, scritta da un programma e agganciata ai tagli del piano.

Niente modelli, niente licenze, niente rete: numpy e basta. Nasce dalla colonna di «prima», il filmato in stile
Memento dell'11/12/2026 (creativi/generatore/piani/prima/colonna-sonora.py, ramo della sessione «Costo generazione
video AI 10 minuti»), quando il servizio di musica AI non era raggiungibile dalla rete della sessione. Qui la stessa
ricetta legge i tagli da QUALSIASI piano. Il metodo: skill `regia-ai`, «La colonna sonora sui tagli».

I sei strati:
1. un bordone basso che respira, e sale dalla svolta in poi;
2. l'ambiente, sempre sotto (pioggia per «sospeso», il brusio di una stanza per «caldo»);
3. un ticchettio d'orologio, uno al secondo fino alla svolta: AL CONTRARIO (cresce invece di spegnersi) se il racconto
   va all'indietro (regia.meccanismo «al-contrario»), dritto negli altri racconti; nessun ticchettio in «caldo»;
4. su ogni taglio una nota di piano col suo riverbero, ROVESCIATA: sale e si chiude esattamente sul taglio;
5. sul taglio, un colpo sordo molto basso;
6. alla fine una nota sola: non risolta in «sospeso», risolta in «caldo».

Uso:
  python3 colonna-regia.py <piano.json> <uscita.wav> [--umore sospeso|caldo] [--seme 1711]
  ffmpeg -i <uscita.wav> -b:a 192k musica.mp3        (il montaggio normalizza il volume a −14 LUFS)
L'umore, se non lo dici, è regia.colonna del piano; se manca anche quello, «sospeso».
«sospeso» è la ricetta di «prima», misurata l'11/12: −16,1 LUFS, picco −1,3 dBFS. «caldo» non l'ha ancora
ascoltata nessuno: va sentita prima di usarla in un lavoro vero.
"""
import argparse
import json
import sys
import wave
from pathlib import Path

import numpy as np

SR = 44100
UMORI = {
    "sospeso": {
        "bordone": (55.0, 55.35, 82.4, 110.2),
        "note": (220.0, 196.0, 261.63, 174.61, 220.0, 293.66, 246.94, 329.63, 261.63),  # la minore
        "finale": 246.94,  # si sopra il la: non risolve
        "ambiente": (350, 2800, 0.05),  # pioggia
        "ticchettio": True,
    },
    "caldo": {
        "bordone": (73.42, 73.8, 110.0, 146.83),
        "note": (293.66, 369.99, 440.0, 329.63, 493.88, 440.0, 587.33, 369.99, 440.0),  # re maggiore pentatonica
        "finale": 293.66,  # re: risolve
        "ambiente": (120, 900, 0.035),  # il brusio di una stanza
        "ticchettio": False,
    },
}


def passa_banda(x, basso, alto):
    """Filtro in frequenza (uno-polo in ampiezza ai due lati), senza cicli in python."""
    f = np.fft.rfftfreq(len(x), 1 / SR)
    risposta = (1 / np.sqrt(1 + (f / alto) ** 2)) * ((f / basso) / np.sqrt(1 + (f / basso) ** 2))
    return np.fft.irfft(np.fft.rfft(x) * risposta, n=len(x))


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


def leggi_piano(percorso):
    piano = json.loads(Path(percorso).read_text(encoding="utf-8"))
    scene = piano.get("scene") or []
    durate = [float(s["secondi"]) for s in scene
              if isinstance(s, dict) and isinstance(s.get("secondi"), (int, float)) and not isinstance(s.get("secondi"), bool)]
    if len(durate) < 2 or len(durate) != len(scene) or min(durate) <= 0:
        sys.exit(f"{percorso}: servono almeno due scene, ognuna coi suoi secondi (un numero maggiore di zero)")
    regia = piano.get("regia") or {}
    if not isinstance(regia, dict):
        sys.exit(f"{percorso}: «regia» deve essere un blocco {{ … }}, non {type(regia).__name__}")
    ids = [s.get("id") for s in scene]
    tagli = np.cumsum([0.0] + durate)
    i_svolta = ids.index(regia["svolta"]) if regia.get("svolta") in ids else len(scene) - 1
    return piano, regia, tagli, float(tagli[i_svolta])


def componi(tagli, svolta, umore, al_contrario, seme):
    u = UMORI[umore]
    fine = float(tagli[-1])
    durata = fine + 4.0  # coda per la chiusura
    n = int(durata * SR)
    t = np.arange(n) / SR
    rng = np.random.default_rng(seme)  # seme fisso: la stessa musica a ogni giro
    mix = np.zeros(n)

    # 1. bordone che respira, più forte dalla svolta in poi
    respiro = 0.6 + 0.4 * np.sin(2 * np.pi * t / 7.0)
    sale = np.clip((t - svolta) / 3.0, 0, 1)
    f1, f2, f3, f4 = u["bordone"]
    bordone = (np.sin(2 * np.pi * f1 * t) + 0.8 * np.sin(2 * np.pi * f2 * t) + 0.5 * np.sin(2 * np.pi * f3 * t)
               + 0.25 * np.sin(2 * np.pi * f4 * t))
    mix += 0.11 * bordone * respiro * (1 + 0.8 * sale) * np.clip(t / 1.2, 0, 1) * np.clip((durata - t) / 2.5, 0, 1)

    # 2. ambiente
    basso, alto, livello = u["ambiente"]
    amb = passa_banda(rng.standard_normal(n), basso, alto)
    mix += livello * amb / (np.max(np.abs(amb)) + 1e-9)

    # 3. ticchettio, uno al secondo fino alla svolta
    if u["ticchettio"]:
        m = int(0.09 * SR)
        tt = np.arange(m) / SR
        for s in np.arange(0.5, svolta, 1.0):
            colpo = rng.standard_normal(m) * np.exp(-tt / 0.012)
            colpo = passa_banda(colpo, 1800, 12000)
            if al_contrario:
                colpo = colpo[::-1]  # cresce invece di spegnersi
            i = int(s * SR) - (m if al_contrario else 0)
            if 0 <= i and i + m <= n:
                mix[i:i + m] += 0.09 * colpo / (np.max(np.abs(colpo)) + 1e-9)

    # 4 e 5. su ogni taglio: la nota rovesciata che si chiude sul taglio, poi il colpo sordo
    note = u["note"]
    for k, c in enumerate(tagli[1:-1]):
        nota = riverbero(nota_piano(note[k % len(note)], 1.4))[::-1]
        lung = min(len(nota), int(min(2.6, c) * SR))
        nota = nota[-lung:] * np.linspace(0, 1, lung) ** 1.5
        i = int(round(c * SR))
        mix[i - lung:i] += 0.16 * nota
        m = int(0.7 * SR)
        tt = np.arange(m) / SR
        mix[i:i + m] += 0.22 * np.sin(2 * np.pi * 46 * tt) * np.exp(-tt / 0.22)

    # 6. la nota finale, alla fine del video
    fin = riverbero(nota_piano(u["finale"], 2.5, decad=2.2), 2.0)
    i = int(fine * SR)
    lung = min(len(fin), n - i)
    mix[i:i + lung] += 0.22 * fin[:lung]

    mix = mix / (np.max(np.abs(mix)) + 1e-9) * 0.89
    return np.stack([mix, np.roll(mix, int(0.011 * SR))], axis=1), durata  # un filo di larghezza


def main():
    a = argparse.ArgumentParser(description="La colonna sonora di un filmato, agganciata ai tagli del piano.")
    a.add_argument("piano")
    a.add_argument("uscita")
    a.add_argument("--umore", choices=sorted(UMORI))
    a.add_argument("--seme", type=int, default=1711)
    arg = a.parse_args()
    piano, regia, tagli, svolta = leggi_piano(arg.piano)
    umore = arg.umore or regia.get("colonna") or "sospeso"
    if umore not in UMORI:
        sys.exit(f"umore «{umore}» sconosciuto: {', '.join(sorted(UMORI))}")
    stereo, durata = componi(tagli, svolta, umore, regia.get("meccanismo") == "al-contrario", arg.seme)
    with wave.open(arg.uscita, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((stereo * 32767).astype("<i2").tobytes())
    print(f"{arg.uscita}: {durata:.1f} s, umore {umore}, svolta a {svolta:.1f} s, tagli a "
          + ", ".join(f"{x:.2f}" for x in tagli[1:-1]) + " s")


if __name__ == "__main__":
    main()
