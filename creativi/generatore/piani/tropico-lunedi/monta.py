#!/usr/bin/env python3
"""Montaggio del reel «Aperti anche il lunedì» del Tropico Latino (6/12/2026).

Uso:
  python3 monta.py <cartella dei lavori> <reel.mp4> [--senza-musica]

La cartella dei lavori contiene quelli di `genera.mjs prepara` (lavoro.json, esito.json, uscite/<scena>/); quale clip prende ogni scena lo dice SCELTE.
Gli stessi cancelli di lib/montaggio.mjs: una scena entra solo se il giudice l'ha data «buona» (o accettata per nome
dopo averla guardata a schermo intero), se l'esito porta l'impronta di questo lavoro e se il giudice ha guardato
proprio i secondi che il reel usa. In più del montaggio di serie: le scritte che entrano «a scatto» coi colori del
marchio, la parola accesa in giallo, la chiusura col numero per prenotare (foto vera, senza AI) e l'etichetta
«Video creato con l'AI» sulle scene animate. Poi il volume a −14 LUFS in due passate e il controllo della forma
(controlla-reel.mjs) lo si lancia a parte.
"""
import json, os, subprocess, sys, tempfile
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

QUI = os.path.dirname(os.path.abspath(__file__))
W, H, FPS = 1080, 1920, 30
ARDESIA, GIALLO, VERDE, BIANCO = (0x25, 0x30, 0x38), (0xFB, 0xCA, 0x1E), (0x3D, 0x7C, 0x2B), (255, 255, 255)
TITOLI = os.path.join(QUI, 'font', 'RobotoSlab-800.ttf')
TESTO = os.path.join(QUI, 'font', 'Archivo-700.ttf')

# Le scritte: righe, e in ogni riga i pezzi [testo, colore]. La zona sicura è x 120-960, y 270-1344 (sotto, Instagram).
SCRITTE = {
    'porta': [[['Lunedì', BIANCO]], [['chiuso?', GIALLO]]],
    'margarita': [[['Durante', BIANCO]], [['le feste…', BIANCO]]],
    'fajitas': [[['…aperti anche', BIANCO]], [['il LUNEDÌ!', GIALLO]]],
    'mojito': [[['Il lunedì', BIANCO]], [['diventa', BIANCO]], [['VENERDÌ', GIALLO]]],
    'parrillada': [[['Porta', BIANCO]], [['gli amici!', GIALLO]]],
}
# dove sta il centro della scritta, per non coprire il soggetto (la clip si avvicina verso il centro)
ALTEZZA = {'porta': 960, 'margarita': 1060, 'fajitas': 560, 'mojito': 510, 'parrillada': 900}
CHIUSURA_SECONDI = 3.2


def esci(msg):
    print(f'❌ {msg}', file=sys.stderr)
    sys.exit(1)


# Le scelte dopo aver guardato le clip a fotogrammi (AD, 6/12/2026 23:35-23:45). Il giudice automatico ne aveva date
# per buone tre che non lo erano: qui ogni scelta diversa dalla vincitrice porta il suo perché.
SCELTE = {
    'porta': {'lavoro': 'tropico-lunedi-corta', 'file': 'vincitrice.mp4',
              'perche': "la vincitrice del lancio lungo apre la porta e fa comparire una figura bianca dal secondo 1,5; "
                        "quella della prova corta (stessa scena, giudicata buona) resta ferma e pulita"},
    'margarita': {'foto': 'margarita.jpg',
                  'perche': "in tutte e tre le varianti le cannucce si moltiplicano: in v1 la gialla si sdoppia verso 2,4 s "
                            "e la blu verso 3,3 s nel reel montato (revisione indipendente, 6/12 23:50). Foto vera, senza AI"},
    'fajitas': {'foto': 'fajitas.jpg',
                'perche': "tutte e tre le varianti fanno comparire qualcosa dal nulla (una salsa che cola dall'alto, "
                          "fiamme): si usa la foto vera con un avvicinamento lento, senza AI"},
    'mojito': {'lavoro': 'tropico-lunedi', 'file': 'vincitrice.mp4'},
    'parrillada': {'lavoro': 'tropico-lunedi', 'file': 'v3.mp4',
                   'accettata': "il giudice le dà 0 per il vapore (17%) e per due «volti» che non ci sono; il vapore è "
                                "quello chiesto. v1 fa comparire una piastra, v2 un filo di liquido dall'alto"},
}


def cancelli(piano, lavori):
    """Le regole di controllaEsito/controllaLegame in lib/montaggio.mjs, scena per scena secondo SCELTE:
    una vincitrice entra se il giudice l'ha data buona; una variante solo se è accettata per nome col suo perché;
    in tutti e due i casi l'esito deve portare l'impronta del suo lavoro e il giudice deve aver guardato i secondi usati."""
    errori, sorgenti = [], {}
    for s in piano['scene']:
        sc = SCELTE.get(s['id'])
        if not sc:
            errori.append(f"scena {s['id']}: manca la scelta"); continue
        if 'foto' in sc:
            sorgenti[s['id']] = ('foto', os.path.join(QUI, sc['foto'])); continue
        cart = os.path.join(lavori, sc['lavoro'])
        lavoro = json.load(open(os.path.join(cart, 'lavoro.json')))
        st = (json.load(open(os.path.join(cart, 'esito.json'))).get('scene') or {}).get(s['id'])
        if not st:
            errori.append(f"scena {s['id']}: la scheda di {sc['lavoro']} non l'ha giudicata"); continue
        attesa = (((lavoro.get('giudizio') or {}).get('scene') or {}).get(s['id']) or {}).get('impronta')
        if not attesa or st.get('impronta') != attesa:
            errori.append(f"scena {s['id']}: l'esito non è di {sc['lavoro']} (impronta {st.get('impronta')}, attesa {attesa})"); continue
        if sc['file'] == 'vincitrice.mp4':
            if st.get('stato') != 'buona':
                errori.append(f"scena {s['id']}: la vincitrice è «{st.get('stato')}», non buona"); continue
            g = st.get('giudicato') or {}
        else:
            if not sc.get('accettata'):
                errori.append(f"scena {s['id']}: {sc['file']} non è la vincitrice e nessuno l'ha accettata per nome"); continue
            voto = next((v for v in st.get('voti') or [] if v.get('file') == sc['file']), None)
            if not voto:
                errori.append(f"scena {s['id']}: il giudice non ha mai guardato {sc['file']}"); continue
            g = voto.get('giudicato') or {}
        if not (isinstance(g.get('inizio'), (int, float)) and isinstance(g.get('secondi'), (int, float))) \
                or g['inizio'] > 1e-6 or g['inizio'] + g['secondi'] < s['secondi'] - 1e-6:
            errori.append(f"scena {s['id']}: il giudice non ha guardato i secondi 0-{s['secondi']} che il reel usa ({g})"); continue
        f = os.path.join(cart, 'uscite', s['id'], sc['file'])
        if not os.path.exists(f):
            errori.append(f"scena {s['id']}: manca {f}"); continue
        sorgenti[s['id']] = ('clip', f)
    return errori, sorgenti


def fotogrammi(file, secondi, inizio=0.0):
    """La clip a 1080×1920 e 30 fps, i fotogrammi come array RGB."""
    n = round(secondi * FPS)
    cmd = ['ffmpeg', '-nostdin', '-v', 'error', '-ss', f'{inizio}', '-i', file, '-t', f'{secondi + 0.5}',
           '-vf', f'fps={FPS},scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},setsar=1',
           '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-']
    raw = subprocess.run(cmd, check=True, capture_output=True).stdout
    fr = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3)
    if len(fr) < n:
        esci(f'{file}: ha {len(fr)} fotogrammi, ne servono {n}: la clip è più corta della scena')
    return [f.copy() for f in fr[:n]]


def foto_che_avanza(file, secondi):
    """Una foto vera con un avvicinamento lento fatto qui (niente AI): la chiusura e le scene senza una clip buona."""
    im = Image.open(file).convert('RGB').resize((W, H), Image.LANCZOS)
    n = round(secondi * FPS)
    out = []
    for i in range(n):
        z = 1.0 + 0.06 * i / max(1, n - 1)
        w, h = round(W / z), round(H / z)
        x, y = (W - w) // 2, (H - h) // 2
        out.append(np.asarray(im.crop((x, y, x + w, y + h)).resize((W, H), Image.BICUBIC)))
    return out


def blocco_scritta(righe, corpo=118):
    """La scritta su una fascia ardesia, una riga per pezzo, la parola accesa in giallo. Ritorna un'immagine RGBA."""
    f = ImageFont.truetype(TITOLI, corpo)
    alt = round(corpo * 1.18)
    larg = max(sum(f.getlength(t) for t, _ in r) for r in righe)
    pad_x, pad_y = 44, 26
    img = Image.new('RGBA', (int(larg + 2 * pad_x), alt * len(righe) + 2 * pad_y), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    for i, r in enumerate(righe):
        lr = sum(f.getlength(t) for t, _ in r)
        y = pad_y + i * alt
        d.rounded_rectangle([(img.width - lr) / 2 - 28, y - 4, (img.width + lr) / 2 + 28, y + alt + 2], 22, fill=ARDESIA + (235,))
    for i, r in enumerate(righe):
        lr = sum(f.getlength(t) for t, _ in r)
        x = (img.width - lr) / 2
        for t, c in r:
            d.text((x, pad_y + i * alt + corpo * 0.06), t, font=f, fill=c)
            x += f.getlength(t)
    if img.width > 840:  # zona sicura: x 120-960
        k = 840 / img.width
        img = img.resize((840, round(img.height * k)), Image.LANCZOS)
    return img


def etichetta_ai():
    f = ImageFont.truetype(TESTO, 36)
    t = "Video creato con l'AI"
    img = Image.new('RGBA', (int(f.getlength(t)) + 32, 56), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([0, 0, img.width - 1, img.height - 1], 12, fill=(0, 0, 0, 140))
    d.text((16, 8), t, font=f, fill=BIANCO)
    return img


def chiusura():
    """Il cartello finale sopra la foto vera: prenota, il numero grande, l'indirizzo, il logo piccolo."""
    img = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    d.rectangle([0, 0, W, H], fill=(0x25, 0x30, 0x38, 195))
    logo = Image.open(os.path.join(QUI, 'logo.png')).convert('RGBA')
    logo = logo.resize((420, round(logo.height * 420 / logo.width)), Image.LANCZOS)
    # le scritte del logo sono scure: su un fondo chiaro, se no spariscono nel buio della foto
    x0, y0 = (W - logo.width) // 2, 300
    d.rounded_rectangle([x0 - 34, y0 - 26, x0 + logo.width + 34, y0 + logo.height + 26], 36, fill=(255, 255, 255, 240))
    img.alpha_composite(logo, (x0, y0))
    ft, fn, fs = ImageFont.truetype(TITOLI, 92), ImageFont.truetype(TITOLI, 136), ImageFont.truetype(TESTO, 52)
    righe = [('Prenota il tavolo', ft, BIANCO, 660), ('0523 335932', fn, GIALLO, 775), ('Aperti anche il lunedì:', fs, BIANCO, 965),
             ('7, 14, 21 e 28 dicembre', fs, GIALLO, 1030), ('Via Mazzini 77/A · Piacenza', fs, BIANCO, 1115)]
    for t, f, c, y in righe:
        d.text(((W - f.getlength(t)) / 2, y), t, font=f, fill=c)
    return img


def scala_scatto(t):
    """L'entrata «a scatto»: da 0,6 a 1,08 in 0,12 s, poi si posa a 1 entro 0,24 s."""
    if t < 0:
        return 0.0
    if t < 0.12:
        return 0.6 + (1.08 - 0.6) * (t / 0.12)
    if t < 0.24:
        return 1.08 - 0.08 * ((t - 0.12) / 0.12)
    return 1.0


def colpo(t):
    """A ogni taglio l'immagine parte al 112% e torna al 100% in 0,15 s (in uscita morbida): il «colpo» sul battito."""
    if t >= 0.15:
        return 1.0
    u = t / 0.15
    return 1.0 + 0.12 * (1 - u) ** 2


def ingrandisci(fr, z):
    if z <= 1.0:
        return fr
    w, h = round(W / z), round(H / z)
    x, y = (W - w) // 2, (H - h) // 2
    return np.asarray(Image.fromarray(fr[y:y + h, x:x + w]).resize((W, H), Image.BICUBIC))


def tetto_scatto(img, cy):
    """Quanto può crescere la scritta nell'entrata senza uscire dalla zona sicura (x 120-960, y 270-1344)."""
    return max(1.0, min(840 / img.width, (cy - 270) / (img.height / 2), (1344 - cy) / (img.height / 2)))


def sopra(fr, img, cx, cy, scala=1.0, alfa=1.0):
    if scala <= 0 or alfa <= 0:
        return fr
    if scala != 1.0:
        img = img.resize((max(1, round(img.width * scala)), max(1, round(img.height * scala))), Image.BILINEAR)
    base = Image.fromarray(fr).convert('RGBA')
    if alfa < 1:
        a = img.getchannel('A').point(lambda v: int(v * alfa)); img = img.copy(); img.putalpha(a)
    base.alpha_composite(img, (int(cx - img.width / 2), int(cy - img.height / 2)))
    return np.asarray(base.convert('RGB'))


def main():
    a = sys.argv[1:]
    if len(a) < 2:
        esci('uso: python3 monta.py <cartella dei lavori> <reel.mp4> [--senza-musica]')
    lavori, reel = a[0], a[1]
    senza_musica = '--senza-musica' in a
    piano = json.load(open(os.path.join(QUI, 'piano.json')))
    err, sorgenti = cancelli(piano, lavori)
    if err:
        esci('il reel non si monta:\n  ' + '\n  '.join(err))

    etichetta, fine = etichetta_ai(), chiusura()
    pezzi = []  # (fotogrammi, scritta, ai, altezza della scritta)
    for s in piano['scene']:
        tipo, f = sorgenti[s['id']]
        frs = fotogrammi(f, s['secondi']) if tipo == 'clip' else foto_che_avanza(f, s['secondi'])
        pezzi.append((frs, blocco_scritta(SCRITTE[s['id']]), tipo == 'clip', ALTEZZA[s['id']]))
    pezzi.append((foto_che_avanza(os.path.join(QUI, 'porta.jpg'), CHIUSURA_SECONDI), None, False, 0))

    tmp = tempfile.mkdtemp(prefix='tropico-')
    video = os.path.join(tmp, 'video.mp4')
    enc = subprocess.Popen(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}',
                            '-r', str(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-pix_fmt', 'yuv420p',
                            '-movflags', '+faststart', video], stdin=subprocess.PIPE)
    for k, (frs, scritta, ai, cy) in enumerate(pezzi):
        tetto = tetto_scatto(scritta, cy) if scritta is not None else 1.0
        for i, fr in enumerate(frs):
            t = i / FPS
            fr = ingrandisci(fr, colpo(t))
            if scritta is not None:
                # la prima scena è il gancio: la domanda c'è dal primo fotogramma, senza aspettare l'entrata
                sc = 1.0 if k == 0 else min(scala_scatto(t - 0.05), tetto)
                fr = sopra(fr, scritta, W / 2, cy, sc)
            if ai:
                fr = sopra(fr, etichetta, 120 + etichetta.width / 2, 1290)
            if scritta is None:  # la chiusura: il cartello entra in 0,25 s
                fr = sopra(fr, fine, W / 2, H / 2, 1.0, min(1.0, t / 0.25))
            enc.stdin.write(np.ascontiguousarray(fr, np.uint8).tobytes())
    enc.stdin.close()
    if enc.wait():
        esci('ffmpeg non ha scritto il video')
    durata = sum(len(p[0]) for p in pezzi) / FPS

    if senza_musica:
        subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', video, '-f', 'lavfi', '-t', f'{durata}', '-i',
                        'anullsrc=r=48000:cl=stereo', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '128k', '-shortest', reel], check=True)
        print(f'✅ {reel} ({durata:.2f} s, senza musica: per mettere un audio di tendenza dall\'app)')
        return
    # la musica: tagliata sulla durata, sfumata alla fine, poi −14 LUFS e picco vero −1,5 dBTP in due passate
    musica = os.path.join(QUI, piano['musica'])
    filtro = f'atrim=0:{durata:.3f},asetpts=N/SR/TB,aresample=48000,aformat=channel_layouts=stereo,afade=t=out:st={durata - 0.8:.3f}:d=0.8'
    misura = subprocess.run(['ffmpeg', '-nostdin', '-hide_banner', '-i', musica, '-af', filtro + ',loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json',
                             '-f', 'null', '-'], capture_output=True, text=True).stderr
    m = json.loads(misura[misura.rindex('{'):misura.rindex('}') + 1])
    norm = (f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}"
            f":measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
    subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', video, '-i', musica, '-filter_complex',
                    f'[1:a]{filtro},{norm},aresample=48000[a]', '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac',
                    '-b:a', '192k', '-shortest', '-movflags', '+faststart', reel], check=True)
    print(f'✅ {reel} ({durata:.2f} s). Adesso: node creativi/studio-social/controlla-reel.mjs {reel}')


if __name__ == '__main__':
    main()
