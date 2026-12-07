#!/usr/bin/env python3
"""Montaggio dello spot pubblicitario del Tropico Latino «Il lunedì diventa venerdì» (7/12/2026).

Uso:
  python3 monta-spot.py <cartella dei lavori> <cartella di uscita> [--senza-musica]

Scrive due file nella cartella di uscita: spot-9x16.mp4 (1080×1920, Reels, Storie, TikTok) e spot-4x5.mp4
(1080×1350, feed di Instagram e Facebook), tagliato dal centro dello stesso montaggio. Per questo ogni scritta,
l'etichetta dell'AI e il cartello finale stanno fra y 420 e y 1340: dentro la zona sicura dei reel (y 270-1344) e
dentro il 4:5 (y 285-1635).

Le scene nuove (via e luci; gli amici sono usciti alla revisione) vengono dal lavoro «tropico-spot» su vast.ai e passano dagli stessi cancelli del
reel di stasera (`../tropico-lunedi/monta.py`): vincitrice «buona», oppure variante accettata per nome col suo
perché. I piatti restano foto vere del locale: un piatto inventato in una pubblicità sarebbe ingannevole. Niente
brindisi né cocktail: il piano di dicembre del Tropico dice che la pubblicità non punta sull'alcol.
"""
import importlib.util, json, os, subprocess, sys, tempfile
import numpy as np
from PIL import Image, ImageDraw, ImageFont

QUI = os.path.dirname(os.path.abspath(__file__))
LUNEDI = os.path.join(QUI, '..', 'tropico-lunedi')
_spec = importlib.util.spec_from_file_location('monta_lunedi', os.path.join(LUNEDI, 'monta.py'))
M = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(M)
W, H, FPS = M.W, M.H, M.FPS
ARDESIA, GIALLO, BIANCO = M.ARDESIA, M.GIALLO, M.BIANCO
Y45 = (H - 1350) // 2  # il taglio 4:5 parte da y 285

B, G = BIANCO, GIALLO
# La scaletta: id, secondi, da dove viene, scritta (righe di pezzi [testo, colore]) e altezza del suo centro.
# «scritta: None» = la scritta della scena prima resta a schermo (le date passano sopra due tagli).
SCALETTA = [
    {'id': 'via', 'secondi': 73/30, 'inizio': 0.25, 'zoom': 1.18, 'da': 'ai', 'scritta': [[['Lunedì sera.', B]], [['Tutto ', B], ['CHIUSO?', G]]], 'y': 640},
    {'id': 'porta', 'secondi': 64/30, 'da': 'clip', 'file': 'porta-clip.mp4', 'luci': True,
     'scritta': [[['Non al', B]], [['TROPICO!', G]]], 'y': 960},
    {'id': 'luci', 'secondi': 64/30, 'da': 'ai', 'scurisci': True,
     'scritta': [[['Per le feste', B]], [['aperti anche', B]], [['il ', B], ['LUNEDÌ', G]]], 'y': 900},
    {'id': 'parrillada', 'secondi': 48/30, 'da': 'clip', 'file': 'parrillada-clip.mp4',
     'scritta': [[['Il lunedì', B]], [['diventa', B]], [['VENERDÌ', G]]], 'y': 900},
    {'id': 'fajitas', 'secondi': 32/30, 'da': 'foto', 'file': 'fajitas.jpg',
     'scritta': [[['Lunedì', B]], [['7 · 14 · 21 · 28', G]], [['dicembre', B]]], 'y': 600},
    {'id': 'camarones', 'secondi': 48/30, 'da': 'foto', 'file': 'camarones.jpg', 'scritta': None, 'y': 600},
]
# Via: la targa con la scritta inventata dall'AI resta sul bordo sinistro fino a circa 1,05 s della clip (larga al massimo
# 75 px): uno zoom fisso di 1,18 taglia 82 px per lato e la lascia fuori. Partire più tardi no: il giudice ha guardato 0-2,69 s.
# Gli amici sono usciti (revisione del 2026-12-07 02:05): a piena risoluzione il ragazzo a destra gira il profilo
# (4,57-5,77 s) e le mani si alzano con le dita fuse (6,40-7,17 s), in tutte e tre le varianti.
CHIUSURA_SECONDI = 96/30
# I tagli cadono sui battiti della musica (112 al minuto, uno ogni 0,534 s, il primo a 0,29 s): 2,43 · 4,57 · 6,70 ·
# 8,30 · 9,37 · 10,97 s. Misurati da musica.mp3 col flusso spettrale; lo spot finisce a 14,17 s.

# Le clip nuove scelte guardandole (lancio lungo del 2026-12-07 00:40-01:41, riguardate a occhio alle 01:50).
SCELTE = {
    'via': {'lavoro': 'tropico-spot', 'file': 'vincitrice.mp4',
            'perche': "v1, la vincitrice: la camera avanza piano nella via bagnata, serrande giù, lampioni accesi; "
                      "le tre varianti sono quasi uguali e nessuna fa comparire niente"},
    'luci': {'lavoro': 'tropico-spot', 'file': 'vincitrice.mp4',
             'perche': "v1, la vincitrice: festoni e lucine con la panoramica a destra, niente persone; "
                       "dalle finestre sullo sfondo si vede luce di giorno: il terzo basso si scurisce (scurisci)"},
}


def esci(msg):
    print(f'❌ {msg}', file=sys.stderr); sys.exit(1)


def etichetta():
    f = ImageFont.truetype(M.TESTO, 36)
    t = "Scene create con l'AI"
    img = Image.new('RGBA', (int(f.getlength(t)) + 32, 56), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([0, 0, img.width - 1, img.height - 1], 12, fill=(0, 0, 0, 150))
    d.text((16, 8), t, font=f, fill=BIANCO)
    return img


def chiusura():
    """Il cartello finale, raccolto intorno a y 880 così sta intero sia nel 9:16 sia nel 4:5."""
    fondo = Image.new('RGBA', (W, H), ARDESIA + (200,))
    img = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    logo = Image.open(os.path.join(LUNEDI, 'logo.png')).convert('RGBA')
    logo = logo.resize((380, round(logo.height * 380 / logo.width)), Image.LANCZOS)
    ft, fn, fs = ImageFont.truetype(M.TITOLI, 88), ImageFont.truetype(M.TITOLI, 132), ImageFont.truetype(M.TESTO, 54)
    righe = [('Prenota il tavolo', ft, BIANCO, 36), ('0523 335932', fn, GIALLO, 6), ('Aperti anche il lunedì', fs, BIANCO, 34),
             ('7, 14, 21 e 28 dicembre', fs, GIALLO, 4), ('Via Mazzini 77/A · Piacenza', fs, BIANCO, 20)]
    alt = lambda f, t: f.getbbox(t)[3] - f.getbbox(t)[1]
    badge = logo.height + 48
    totale = badge + sum(g + alt(f, t) for t, f, _, g in righe)
    y = round(880 - totale / 2)
    x0 = (W - logo.width) // 2
    d.rounded_rectangle([x0 - 30, y, x0 + logo.width + 30, y + badge], 32, fill=(255, 255, 255, 242))
    img.alpha_composite(logo, (x0, y + 24))
    y += badge
    for t, f, c, gap in righe:
        y += gap
        bb = f.getbbox(t)
        d.text(((W - f.getlength(t)) / 2, y - bb[1]), t, font=f, fill=c)
        y += bb[3] - bb[1]
    return fondo, img, round(880 - totale / 2), y


# Il terzo basso della scena delle luci, dove dalle finestre entra luce di giorno: da y 1000 a 1500 scende fino al 35%,
# un po' più freddo sul rosso, così la sala resta «di sera».
_y = np.clip((np.arange(H) - 1000) / 500, 0, 1)[:, None, None]
NOTTE = (1 - _y * 0.65) * (1 - _y * np.array([0.15, 0.08, 0.0]))


def accendi(fr, t):
    """L'ingresso parte al buio e si accende con un piccolo sfarfallio, come un'insegna: due fotogrammi di buio, un lampo,
    uno scuro, poi sale in 0,2 s (la revisione delle 02:05 contava 5 fotogrammi quasi neri: troppi, nei primi 3 secondi).
    Si conta per fotogrammi, non per secondi: col confine in secondi il lampo cadeva fra due fotogrammi e spariva."""
    n = round(t * FPS)
    if n >= 10:
        return fr
    k = {0: 0.25, 1: 0.25, 2: 0.8, 3: 0.4}.get(n, 0.4 + 0.6 * (n - 3) / 7)
    return (fr.astype(np.float32) * k).clip(0, 255).astype(np.uint8)


def main():
    a = sys.argv[1:]
    if len(a) < 2:
        esci('uso: python3 monta-spot.py <cartella dei lavori> <cartella di uscita> [--senza-musica]')
    lavori, uscita = a[0], a[1]
    senza_musica = '--senza-musica' in a
    os.makedirs(uscita, exist_ok=True)
    piano = json.load(open(os.path.join(QUI, 'piano.json')))
    per_id = {s['id']: s for s in piano['scene']}
    M.SCELTE = SCELTE
    # il giudice deve aver guardato da 0 fino a dove la clip si usa: inizio + secondi
    ai = [dict(per_id[s['id']], secondi=s.get('inizio', 0) + s['secondi']) for s in SCALETTA if s['da'] == 'ai']
    err, sorgenti = M.cancelli({'scene': ai}, lavori)
    if err:
        esci('lo spot non si monta:\n  ' + '\n  '.join(err))

    eti = etichetta()
    fondo, fine, fine_su, fine_giu = chiusura()
    # nelle inserzioni Reels il 35% basso (da y 1248) lo coprono testo e pulsante: il cartello resta sopra
    assert 420 <= fine_su and fine_giu <= 1248, (fine_su, fine_giu)
    pezzi = []
    scritta_corrente = None
    for s in SCALETTA:
        if s['da'] == 'ai':
            frs = M.fotogrammi(sorgenti[s['id']][1], s['secondi'], s.get('inizio', 0.0))
        elif s['da'] == 'clip':
            frs = M.fotogrammi(os.path.join(QUI, s['file']), s['secondi'])
        else:
            frs = M.foto_che_avanza(os.path.join(LUNEDI, s['file']), s['secondi'])
        nuova = s['scritta'] is not None
        if nuova:
            scritta_corrente = M.blocco_scritta(s['scritta'])
        pezzi.append({'frs': frs, 'scritta': scritta_corrente, 'nuova': nuova, 'y': s['y'], 'ai': s['da'] != 'foto',
                      'luci': s.get('luci', False), 'scurisci': s.get('scurisci', False), 'zoom': s.get('zoom', 1.0)})
    pezzi.append({'frs': M.foto_che_avanza(os.path.join(LUNEDI, 'porta.jpg'), CHIUSURA_SECONDI), 'fine': True})

    tmp = tempfile.mkdtemp(prefix='tropico-spot-')
    out = {}
    enc = {}
    for nome, (w, h) in {'9x16': (W, H), '4x5': (W, 1350)}.items():
        out[nome] = os.path.join(tmp, f'{nome}.mp4')
        enc[nome] = subprocess.Popen(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{w}x{h}',
                                      '-r', str(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-pix_fmt', 'yuv420p',
                                      '-movflags', '+faststart', out[nome]], stdin=subprocess.PIPE)
    for k, p in enumerate(pezzi):
        for i, fr in enumerate(p['frs']):
            t = i / FPS
            fr = M.ingrandisci(fr, M.colpo(t) * p.get('zoom', 1.0))
            if p.get('fine'):
                fr = M.sopra(fr, fondo, W / 2, H / 2)  # scuro dal primo fotogramma: niente stacco sull'ingresso pieno
                fr = M.sopra(fr, fine, W / 2, H / 2, 1.0, min(1.0, t / 0.25))
            else:
                if p['luci']:
                    fr = accendi(fr, t)
                if p['scurisci']:
                    fr = (fr.astype(np.float32) * NOTTE).clip(0, 255).astype(np.uint8)
                sc = p['scritta']
                if sc is not None:
                    if k == 0:
                        s_ = 1.0  # il gancio: la domanda c'è dal primo fotogramma
                    elif not p['nuova']:
                        s_ = 1.0  # la stessa scritta continua sopra il taglio
                    else:
                        ritardo = 0.1 if p['luci'] else 0.05  # all'ingresso la scritta arriva con le luci
                        s_ = min(M.scala_scatto(t - ritardo), M.tetto_scatto(sc, p['y']))
                    fr = M.sopra(fr, sc, W / 2, p['y'], s_)
                if p['ai']:
                    fr = M.sopra(fr, eti, 120 + eti.width / 2, 1200)  # sopra il 35% basso delle inserzioni Reels
            fr = np.ascontiguousarray(fr, np.uint8)
            enc['9x16'].stdin.write(fr.tobytes())
            enc['4x5'].stdin.write(np.ascontiguousarray(fr[Y45:Y45 + 1350]).tobytes())
    for e in enc.values():
        e.stdin.close()
        if e.wait():
            esci('ffmpeg non ha scritto il video')
    durata = sum(len(p['frs']) for p in pezzi) / FPS

    for nome, video in out.items():
        dest = os.path.join(uscita, f'spot-{nome}{"-senza-musica" if senza_musica else ""}.mp4')
        if senza_musica:
            subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', video, '-f', 'lavfi', '-t', f'{durata}', '-i',
                            'anullsrc=r=48000:cl=stereo', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '128k', '-shortest', dest], check=True)
        else:
            musica = os.path.join(QUI, piano['musica'])
            filtro = f'atrim=0:{durata:.3f},asetpts=N/SR/TB,aresample=48000,aformat=channel_layouts=stereo,afade=t=out:st={durata - 0.8:.3f}:d=0.8'
            mis = subprocess.run(['ffmpeg', '-nostdin', '-hide_banner', '-i', musica, '-af', filtro + ',loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json',
                                  '-f', 'null', '-'], capture_output=True, text=True).stderr
            m = json.loads(mis[mis.rindex('{'):mis.rindex('}') + 1])
            norm = (f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}"
                    f":measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
            subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', video, '-i', musica, '-filter_complex',
                            f'[1:a]{filtro},{norm},aresample=48000[a]', '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac',
                            '-b:a', '192k', '-shortest', '-movflags', '+faststart', dest], check=True)
        print(f'✅ {dest} ({durata:.2f} s)')


if __name__ == '__main__':
    main()
