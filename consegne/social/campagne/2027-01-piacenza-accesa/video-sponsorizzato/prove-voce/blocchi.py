# I blocchi di voce di una presa: dove parla e dove tace (6/12/2026 sera, reel di lancio «Piacenza resta accesa»).
# Serve per scrivere i "confini" del copione quando parlato.py sbaglia a dividere una presa di Gemini in frasi.
# Il metodo che ha funzionato: blocchi col silenzio a −33 dB, uniti se il buco è sotto 0,25 s, poi ogni blocco
# trascritto da solo (trascrivi-gemini.mjs). I tempi che Gemini dà dentro una trascrizione lunga NON sono affidabili:
# i tempi veri sono questi, le parole vengono dalla trascrizione blocco per blocco.
# Uso: python3 -I blocchi.py <presa.wav> <uscita.json> [--unisci 0.25] [--taglia]
#   --taglia scrive anche un mp3 per blocco accanto all'uscita (blocco-00.mp3, …) pronto da trascrivere.
import json, re, subprocess, sys, os


def main():
    a = sys.argv[1:]
    if len(a) < 2:
        print(__doc__ or 'Uso: python3 -I blocchi.py <presa.wav> <uscita.json> [--unisci 0.25] [--taglia]', file=sys.stderr); return 2
    f, out = a[0], a[1]
    unisci = float(a[a.index('--unisci') + 1]) if '--unisci' in a else 0.25
    err = subprocess.run(['ffmpeg', '-nostdin', '-i', f, '-af', 'silencedetect=noise=-33dB:d=0.06', '-f', 'null', '-'],
                         capture_output=True, text=True).stderr
    h, m, s = re.search(r'Duration: (\d+):(\d+):([\d.]+)', err).groups()
    dur = 3600 * float(h) + 60 * float(m) + float(s)
    st = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', err)]
    en = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', err)]
    seg, t = [], 0.0
    for x, y in zip(st, en + [dur]):
        if x - t > 0.05: seg.append([round(t, 3), round(x, 3)])
        t = y
    if dur - t > 0.05: seg.append([round(t, 3), round(dur, 3)])
    uniti = []
    for b in seg:
        if uniti and b[0] - uniti[-1][1] < unisci: uniti[-1][1] = b[1]
        else: uniti.append(b)
    json.dump(uniti, open(out, 'w'))
    for i, b in enumerate(uniti):
        print(f'{i:2d}  {b[0]:7.3f} → {b[1]:7.3f}  ({b[1] - b[0]:.2f} s)')
        if '--taglia' in a:
            p = os.path.join(os.path.dirname(os.path.abspath(out)), f'blocco-{i:02d}.mp3')
            subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', f, '-ss', str(b[0]), '-to', str(b[1]), '-b:a', '128k', p], check=True)
    print(f'{len(uniti)} blocchi (da {len(seg)} pezzi, uniti sotto {unisci} s di buco). Durata {dur:.2f} s.')
    return 0


if __name__ == '__main__':
    sys.exit(main())
