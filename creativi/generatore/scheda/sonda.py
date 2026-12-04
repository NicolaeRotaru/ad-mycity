# Gira sulla scheda accanto al lavoro, lanciata da lancio.sh. Ogni 15 secondi scrive /work/out/stato.json, che il ponte
# rimanda a lancia.mjs alla voce «stato»: avanzamento, elenco dei file pronti, fine del lavoro, stato del guardiano.
# Non contiene e non legge nessuna chiave: solo file del lavoro. Si ferma da sola quando il lavoro è finito (fine.json) più un giro.
import json, os, shutil, time
OUT = '/work/out'
LAV = OUT + '/lavoro'

def leggi(p):
    try:
        return json.load(open(p))
    except Exception:
        return None

def coda(p, n=1500):
    try:
        return open(p, errors='replace').read()[-n:]
    except Exception:
        return ''

def elenco():
    r = []
    try:  # L5: anche esito.json torna a casa a mano a mano, come le clip (se il guardiano distrugge la scheda, resta l'ultimo)
        s = os.stat(LAV + '/esito.json')
        r.append({'p': 'lavoro/esito.json', 'b': s.st_size, 'm': s.st_mtime})
    except OSError:
        pass
    for radice, _cartelle, files in os.walk(LAV + '/uscite'):
        for f in files:
            p = os.path.join(radice, f)
            try:
                s = os.stat(p)
                r.append({'p': os.path.relpath(p, OUT), 'b': s.st_size, 'm': s.st_mtime})
            except OSError:
                pass
    return r

giri_dopo_fine = 0
while True:
    esito = leggi(LAV + '/esito.json') or {}
    fine = leggi(OUT + '/fine.json')
    breve = {k: esito.get(k) for k in ('stato', 'errore', 'uscita', 'finito', 'completo', 'tempo_finito', 'minuti_totali', 'minuti_concessi')}
    breve['scene'] = {k: (v or {}).get('stato') for k, v in (esito.get('scene') or {}).items()}
    st = {'quando': time.time(), 'fine': fine, 'esito': breve, 'guardiano': leggi(LAV + '/guardiano.json'),
          'spegnimento': (open(OUT + '/spegnimento.txt').read().strip() if os.path.exists(OUT + '/spegnimento.txt') else None),
          'elenco': elenco(), 'coda_esegui': coda(OUT + '/esegui.log'), 'coda_avvia': coda(OUT + '/avvia.log', 600),
          'disco_libero_gb': round(shutil.disk_usage('/work').free / 1e9, 1)}
    tmp = OUT + '/stato.json.tmp'
    json.dump(st, open(tmp, 'w'))
    os.replace(tmp, OUT + '/stato.json')
    if fine:
        giri_dopo_fine += 1
        if giri_dopo_fine > 1:
            break
    time.sleep(15)
