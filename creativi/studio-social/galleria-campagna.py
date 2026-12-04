#!/usr/bin/env python3
"""Pagina per guardare una campagna di un mese: video dei reel con la voce, provini di ogni giorno, testi.
Nata il 3/12/2026 per «Piacenza resta accesa» (gennaio 2027). Scrive output/galleria-gennaio/ (index.html,
giorni.json, provini/, reel/), da pubblicare come Artifact privato coi file.
Uso: python3 galleria-campagna.py   (prima: rendi.mjs --prova sui due calendari, i reel montati, e i provini
in output/revisione-gennaio/<marchio>-<giorno>.jpg)
"""
import json, os, subprocess, shutil
from PIL import Image

QUI = os.path.dirname(os.path.abspath(__file__))
SOC = os.path.join(QUI, '..', '..', 'consegne', 'social')
OUT = os.path.join(QUI, 'output', 'galleria-gennaio')
os.makedirs(os.path.join(OUT, 'provini'), exist_ok=True)
os.makedirs(os.path.join(OUT, 'reel'), exist_ok=True)
GG = ['lun', 'mar', 'mer', 'gio', 'ven', 'sab', 'dom']


def reel_piccolo(src, dst):
    if os.path.exists(dst) and os.path.getmtime(dst) > os.path.getmtime(src):
        return
    subprocess.run(['ffmpeg', '-nostdin', '-y', '-v', 'error', '-i', src, '-vf', 'scale=540:-2', '-c:v', 'libx264',
                    '-crf', '30', '-preset', 'veryfast', '-c:a', 'aac', '-b:a', '80k', '-movflags', '+faststart', dst], check=True)


giorni = {}
for m in ['mycity', 'sdg']:
    cal = json.load(open(os.path.join(SOC, m, 'calendario-gennaio-2027.json')))
    for v in cal:
        g = giorni.setdefault(v['giorno'], {'giorno': v['giorno'], 'mycity': {'storie': []}, 'sdg': {'storie': []}})
        x = g[m]
        if v['formato'] == 'storia':
            st = v.get('storia') or {}
            x['storie'].append({'ora': v['ora'], 'testo': st.get('testo', ''), 'adesivo': st.get('adesivo'), 'adesivo_testo': st.get('adesivo_testo')})
            continue
        voce = any(s.get('voce') for s in v.get('scene') or [])
        x.update({'id': v['id'], 'ora': v['ora'], 'formato': v['formato'], 'titolo': v['titolo'], 'gancio': v['gancio'],
                  'didascalia': v.get('didascalia', ''), 'voce': voce, 'conferme': len(v.get('da_confermare') or []),
                  'campagna': v.get('campagna') or ''})
        src = os.path.join(QUI, 'output', m, v['giorno'], v['id'], 'reel.mp4')
        if voce and os.path.exists(src):
            reel_piccolo(src, os.path.join(OUT, 'reel', v['id'] + '.mp4'))
            x['video'] = 'reel/' + v['id'] + '.mp4'
        prov = os.path.join(QUI, 'output', 'revisione-gennaio', f"{m}-{v['giorno']}.jpg")
        if os.path.exists(prov):
            im = Image.open(prov).convert('RGB')
            im.thumbnail((1400, 1400))
            im.save(os.path.join(OUT, 'provini', f"{m}-{v['giorno']}.jpg"), quality=72, optimize=True)
            x['provino'] = f"provini/{m}-{v['giorno']}.jpg"

lista = []
for k in sorted(giorni):
    import datetime
    d = datetime.date.fromisoformat(k)
    g = giorni[k]
    g['etichetta'] = f'{GG[d.weekday()]} {d.day}'
    for m in ['mycity', 'sdg']:
        g[m]['storie'].sort(key=lambda s: s['ora'])
    lista.append(g)
with open(os.path.join(OUT, 'giorni.json'), 'w', encoding='utf-8') as f:
    f.write('[\n' + ',\n'.join(json.dumps(g, ensure_ascii=False) for g in lista) + '\n]\n')

# la riserva del 9 gennaio
ris = os.path.join(QUI, 'output', 'riserve', 'mycity', '2027-01-09', 'mc-2027-01-09-feed', 'reel.mp4')
if os.path.exists(ris):
    reel_piccolo(ris, os.path.join(OUT, 'reel', 'riserva-mc-2027-01-09.mp4'))
shutil.copy(os.path.join(QUI, 'galleria-campagna.html'), os.path.join(OUT, 'index.html'))
tot = sum(os.path.getsize(os.path.join(r, f)) for r, _, fs in os.walk(OUT) for f in fs)
print(f'{len(lista)} giorni, {sum(1 for g in lista for m in ["mycity","sdg"] if g[m].get("video"))} reel, {tot/1e6:.1f} MB → {OUT}')
