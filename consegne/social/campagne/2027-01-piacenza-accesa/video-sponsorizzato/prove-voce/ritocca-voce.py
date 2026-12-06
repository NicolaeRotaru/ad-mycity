# Ritocchi a mano su una voce già tagliata (6/12/2026 notte, terza analisi del reel di lancio «Piacenza resta accesa»).
# Il giudice ha chiesto quattro ritocchi che parlato.py e silenzio.py non sanno fare: togliere un buco dentro una frase,
# allungare la pausa dopo una frase (parlato.py le può solo accorciare), alzare o abbassare una parola o una frase.
# I tempi si scrivono RISPETTO ALL'INIZIO DELLA FRASE, così reggono anche se la voce si ritaglia:
#   "ritocchi": {
#     "taglia":     [{"frase": "<testo>", "da": 1.04, "a": 1.24}],          # toglie un silenzio dentro la frase
#     "pausa_dopo": [{"frase": "<testo>", "totale": 0.35}],                # porta la pausa dopo la frase a "totale" secondi
#     "volume":     [{"frase": "<testo>", "da": 0.11, "db": 6}],           # da/a facoltativi: senza, tutta la frase
#     "punti":      [{"frase": "<testo>", "parola": "la pagina", "da": 0.89}] # dove inizia una parola (per agganciarci una scritta)
#   }
# Non scrive mai sopra la voce di partenza: legge una cartella e scrive in un'altra.
# Rifiuta (exit 2): una frase che non c'è, un taglio dove c'è voce (sopra −40 dBFS), una pausa già più lunga del totale,
# una voce già ritoccata, una cartella d'uscita uguale a quella di partenza.
# Uso: python3 -I ritocca-voce.py <cartella voce> <copione.json> <cartella uscita>
import json, os, shutil, subprocess, sys
import numpy as np

SR = 48000
RAMPA = 0.02  # 20 ms di dissolvenza ai bordi di un cambio di volume


def leggi(mp3):
    raw = subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-i', mp3, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()


def scrivi(x, mp3):
    subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-',
                    '-b:a', '192k', mp3], input=x.astype(np.float32).tobytes(), check=True)


def main():
    if len(sys.argv) != 4:
        print('Uso: python3 -I ritocca-voce.py <cartella voce> <copione.json> <cartella uscita>', file=sys.stderr); return 2
    src, cop_p, out = sys.argv[1:]
    if os.path.abspath(src) == os.path.abspath(out):
        print('La cartella d\'uscita è quella di partenza: la voce di partenza non si tocca.', file=sys.stderr); return 2
    R = json.load(open(cop_p, encoding='utf-8')).get('ritocchi')
    if not R:
        print('Il copione non chiede ritocchi: niente da fare.'); return 0
    B = json.load(open(os.path.join(src, 'battute.json'), encoding='utf-8'))
    if B.get('ritocchi'):
        print('Questa voce è già ritoccata: si riparte dalla voce prima dei ritocchi.', file=sys.stderr); return 2
    bat = B['battute']
    def frase(r):
        b = next((b for b in bat if b['testo'] == r['frase'] and not b.get('scritta')), None)
        if b is None: raise LookupError(f'«{r["frase"]}» non è fra le frasi dette.')
        return b
    x = leggi(os.path.join(src, 'intera.mp3'))
    eventi = []  # (secondo, spostamento): da quel punto in poi i tempi si spostano
    try:
        # 1. volume: non sposta niente
        for r in R.get('volume', []):
            b = frase(r); a = b['t'] + r.get('da', 0); z = b['t'] + r['a'] if r.get('a') is not None else b['fine']
            i, j, n = int(a * SR), int(z * SR), int(RAMPA * SR)
            g = np.full(j - i, 10 ** (r['db'] / 20), dtype=np.float32)
            k = min(n, (j - i) // 2)
            if k > 0:
                g[:k] = np.linspace(1, g[k], k); g[-k:] = np.linspace(g[-k - 1], 1, k)
            x[i:j] *= g
        # 2. tagli e pause: si raccolgono in tempi assoluti e si applicano dal fondo, così i primi non spostano gli altri
        ops = []
        for r in R.get('taglia', []):
            b = frase(r); a, z = b['t'] + r['da'], b['t'] + r['a']
            if not (b['t'] < a < z < b['fine']): raise ValueError(f'Il taglio {r["da"]}-{r["a"]} esce dalla frase «{b["testo"]}».')
            picco = float(np.abs(x[int(a * SR):int(z * SR)]).max(initial=0))
            if picco > 10 ** (-40 / 20): raise ValueError(f'Fra {a:.2f} e {z:.2f} s c\'è voce ({20 * np.log10(picco):.0f} dBFS): non si taglia.')
            ops.append(('taglia', a, z))
        for r in R.get('pausa_dopo', []):
            b = frase(r); k = bat.index(b)
            dopo = next((c for c in bat[k + 1:] if not c.get('scritta')), None)
            if dopo is None: raise ValueError(f'«{b["testo"]}» è l\'ultima frase: dopo non c\'è pausa.')
            pausa = dopo['t'] - b['fine']; extra = round(r['totale'] - pausa, 3)
            if extra <= 0: raise ValueError(f'La pausa dopo «{b["testo"]}» è già {pausa:.2f} s, più del totale chiesto ({r["totale"]} s).')
            ops.append(('pausa', round(b['fine'] + pausa / 2, 3), extra))
    except (LookupError, ValueError) as e:
        print(e, file=sys.stderr); return 2
    for op in sorted(ops, key=lambda o: -o[1]):
        if op[0] == 'taglia':
            _, a, z = op; x = np.concatenate([x[:int(a * SR)], x[int(z * SR):]]); eventi.append((a, -(z - a), z))
        else:
            _, p, d = op; x = np.concatenate([x[:int(p * SR)], np.zeros(int(round(d * SR)), dtype=np.float32), x[int(p * SR):]]); eventi.append((p, d, p))
    def sposta(t):
        s = 0.0
        for a, d, z in eventi:
            if d < 0 and t >= z: s += d
            elif d < 0 and a < t < z: s += a - t
            elif d > 0 and t > a: s += d
        return round(t + s, 3)
    for b in bat:
        b['t'], b['fine'] = sposta(b['t']), sposta(b['fine'])
        if 'punti' in b: b['punti'] = {k: sposta(v) for k, v in b['punti'].items()}
    for r in R.get('punti', []):
        b = frase(r); b.setdefault('punti', {})[r['parola']] = sposta_dentro = round(b['t'] + r['da'], 3)
        if not (b['t'] <= sposta_dentro <= b['fine']): print(f'«{r["parola"]}» cade fuori dalla sua frase.', file=sys.stderr); return 2
    os.makedirs(out, exist_ok=True)
    for f in os.listdir(src):
        if f not in ('intera.mp3', 'battute.json') and os.path.isfile(os.path.join(src, f)): shutil.copy2(os.path.join(src, f), out)
    scrivi(x, os.path.join(out, 'intera.mp3'))
    B['durata'] = round(len(x) / SR, 3)
    B['ritocchi'] = {'da': os.path.abspath(src), 'copione': os.path.basename(cop_p), 'chiesti': R}
    json.dump(B, open(os.path.join(out, 'battute.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(f'Ritocchi fatti: {len(R.get("volume", []))} di volume, {len(R.get("taglia", []))} tagli, {len(R.get("pausa_dopo", []))} pause, '
          f'{len(R.get("punti", []))} punti. Voce lunga {B["durata"]:.2f} s → {out}')
    return 0


if __name__ == '__main__':
    sys.exit(main())
