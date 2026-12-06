# Un silenzio vero dentro la voce parlata (6/12/2026 sera, seconda analisi profonda del reel di lancio).
# Il regista virale: «Arriva il mese vuoto» resta solo scritto, su un secondo di silenzio sul portico vuoto, poi la voce riparte
# di scatto su «Ma tu la serranda la alzi lo stesso!». parlato.py non allunga mai una pausa oltre quella registrata (taglia
# e cuce, non inventa), quindi il silenzio si mette dopo, qui, in un punto solo e dichiarato nel copione:
#   "silenzio": {"dopo": "<frase>", "totale": <secondi fra la fine di quella frase e la frase dopo>, "scritta": "<testo>"}
# Cosa fa: allunga quella pausa fino a "totale" mettendo zeri a metà della pausa (lì la coda della stanza è già spenta),
# sposta in avanti tutte le battute dopo, e aggiunge una battuta {"testo": scritta, "scritta": true} che copre il silenzio,
# così il montaggio aggancia lì l'inquadratura come se fosse detta.
# Uso: python3 -I silenzio.py <cartella con intera.mp3 e battute.json> <copione.json>
# Exit: 0 fatto · 2 non ho potuto (manca qualcosa, la frase non c'è, la pausa è già più lunga del totale)
import json, os, subprocess, sys, tempfile


def main():
    if len(sys.argv) != 3:
        print('Uso: python3 -I silenzio.py <cartella voce> <copione.json>', file=sys.stderr); return 2
    cart, cop_p = sys.argv[1], sys.argv[2]
    cop = json.load(open(cop_p, encoding='utf-8'))
    s = cop.get('silenzio')
    if not s:
        print('Il copione non chiede silenzi: niente da fare.'); return 0
    bj = os.path.join(cart, 'battute.json')
    B = json.load(open(bj, encoding='utf-8'))
    bat = B['battute']
    if any(b.get('scritta') for b in bat):
        print('Il silenzio c\'è già (una battuta è segnata «scritta»): non lo rimetto.', file=sys.stderr); return 2
    i = next((k for k, b in enumerate(bat) if b['testo'] == s['dopo']), None)
    if i is None or i + 1 >= len(bat):
        print(f'«{s["dopo"]}» non è fra le battute dette, o è l\'ultima.', file=sys.stderr); return 2
    fine, dopo = bat[i]['fine'], bat[i + 1]['t']
    pausa = dopo - fine
    extra = round(s['totale'] - pausa, 3)
    if extra <= 0:
        print(f'La pausa è già {pausa:.2f} s, più del totale chiesto ({s["totale"]} s).', file=sys.stderr); return 2
    p = round(fine + pausa / 2, 3)  # metà della pausa: la coda della stanza (RT60 ~0,32 s, bagnato −24 dB) lì è già sotto i −55 dB
    mp3 = os.path.join(cart, 'intera.mp3')
    with tempfile.TemporaryDirectory() as td:
        a, z, c = os.path.join(td, 'a.wav'), os.path.join(td, 'z.wav'), os.path.join(td, 'c.wav')
        sr = '48000'
        subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', mp3, '-ar', sr, '-ac', '1', a], check=True)
        subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-f', 'lavfi', '-t', str(extra), '-i', f'anullsrc=r={sr}:cl=mono', z], check=True)
        out = os.path.join(td, 'o.mp3')
        subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', a, '-i', z, '-filter_complex',
                        f'[0:a]atrim=0:{p},asetpts=PTS-STARTPTS[x];[0:a]atrim={p},asetpts=PTS-STARTPTS[y];[x][1:a][y]concat=n=3:v=0:a=1[o]',
                        '-map', '[o]', '-b:a', '192k', out], check=True)
        os.replace(out, mp3)
    for b in bat[i + 1:]:
        b['t'] = round(b['t'] + extra, 3); b['fine'] = round(b['fine'] + extra, 3)
        if 'punti' in b: b['punti'] = {k: round(v + extra, 3) for k, v in b['punti'].items()}
    bat.insert(i + 1, {'testo': s['scritta'], 't': round(fine + 0.15, 3), 'fine': round(dopo + extra - 0.1, 3), 'scritta': True})
    B['durata'] = round(B.get('durata', 0) + extra, 3)
    B['silenzio'] = {'dopo': s['dopo'], 'inserito_s': extra, 'a_s': p, 'pausa_totale_s': s['totale']}
    json.dump(B, open(bj, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(f'Silenzio di {extra:.2f} s messo a {p:.2f} s, dopo «{s["dopo"]}»: la pausa ora è {s["totale"]} s. Voce lunga {B["durata"]:.2f} s.')
    return 0


if __name__ == '__main__':
    sys.exit(main())
