import json, os, re, collections, datetime
md = json.load(open('mock-data.json'))
q = json.load(open('/home/user/ad-mycity/pannello/src/lib/ufficio/squadra.json'))
d = json.load(open('ufficio.json'))
CODE = {'lavora':'L','aspetta-te':'A','consegnato':'C','errore':'E','sveglio':'S','dorme':'D','mai':'M'}
TIPO = {'nicola':'n','ad':'d','archivio':'v','squadra':'s'}
r1 = lambda v: round(v, 2)
def lay(L):
    W = L['w']; right = W - 3; shift = {}; out = []
    rooms = sorted(L['stanze'], key=lambda s: (s['fila'], s['x']))
    for fila in sorted(set(s['fila'] for s in rooms)):
        rs = [s for s in rooms if s['fila'] == fila]
        extra = max(0, right - max(s['x'] + s['w'] for s in rs))
        media = sum(s['w'] for s in rs) / len(rs)
        add = min(extra / len(rs), 0.35 * media) if len(rs) >= 3 else 0
        centro = (extra - add * len(rs)) / 2
        for i, s in enumerate(rs):
            sh = centro + i * add
            out.append([s['titolo'], TIPO[s['tipo']], r1(s['x'] + sh), s['y'], r1(s['w'] + add), s['h'], round(s['tinta']), r1(s['portaX'] + sh + add / 2), s['membri'], s['fila']])
            for n in s['membri']: shift[n] = sh + add / 2
            shift['__' + s['tipo']] = sh + add / 2
    posti = {n: [r1(p['s']['x'] + shift.get(n, 0)), r1(p['s']['y']), r1(p['d']['x'] + shift.get(n, 0)), r1(p['d']['y']), r1(p['d']['w'])] for n, p in L['posti'].items()}
    sn, sa = shift.get('__nicola', 0), shift.get('__archivio', 0)
    return {'w': W, 'h': L['h'], 'r': out, 'p': posti, 'cy': [c['y'] for c in sorted(L['corridoi'], key=lambda c: c['fila'])], 'sp': L['spine'],
            'n': [r1(L['nicola']['d']['x'] + sn), r1(L['nicola']['d']['y']), r1(L['nicola']['d']['w'])],
            'ns': [r1(L['nicola']['s']['x'] + sn), r1(L['nicola']['s']['y'])],
            'c': [r1(L['coda']['x'] + sa), r1(L['coda']['y']), r1(L['coda']['w']), r1(L['coda']['h'])],
            'as': [r1(L['archivio']['s']['x'] + sa), r1(L['archivio']['s']['y'])]}
# storia: esiti per giorno dai quaderni veri (memoria-squadra/*.md, sezione ## Esiti)
fine = datetime.date(2026, 12, 9); giorni = [(fine - datetime.timedelta(days=59 - i)).isoformat() for i in range(60)]
roster = {s['nome'] for s in d['senior']}
storia = {}; battito = collections.Counter()
D = '/home/user/ad-mycity/memoria-squadra'
for f in os.listdir(D):
    if not f.endswith('.md') or f == 'README.md': continue
    nome = 'AD' if f[:-3].lower() == 'ad' else f[:-3]
    if nome not in roster: continue
    txt = open(os.path.join(D, f), encoding='utf-8').read(); i = txt.find('## Esiti')
    if i < 0: continue
    c = collections.Counter(re.findall(r'^- (20\d\d-\d\d-\d\d)', txt[i:], re.M))
    battito.update({g: c[g] for g in giorni if c[g]})
    serie = [c[g] for g in giorni]
    if any(serie): storia[nome] = serie
st = {s['nome']: s for s in d['senior']}
P = {}
for s in q['stanze']:
    for m in s['membri']:
        x = st.get(m['nome'], {}); u = x.get('ultima') or {}
        P[m['nome']] = {'st': s['titolo'], 'de': m.get('descrizione') or '', 'sa': m.get('sa_fare') or [], 're': m.get('richieste') or [],
                        'ri': [[r.get('per', ''), r['a']] for r in (m.get('rimanda') or []) if r.get('a')][:4], 'mo': m.get('modello'),
                        'q': u.get('quando'), 'c': (u.get('cosa') or '')[:120], 'es': x.get('esiti')}
u = st['AD']['ultima']
P['AD'] = {'st': 'Direzione', 'de': "L'AD digitale: dirige la squadra, sceglie a chi dare ogni lavoro e ti porta le decisioni da firmare.", 'sa': ['scegliere il senior giusto per ogni lavoro', 'dividere un lavoro grande fra più senior', 'controllare i risultati e riportarteli'], 're': ['fai un giro e dimmi cosa resta da fare', 'non so a chi darlo: scegli tu'], 'ri': [], 'mo': None, 'q': u['quando'], 'c': u['cosa'], 'es': st['AD']['esiti']}
E = [[e['quando'], e['chi'], e.get('verso'), e['testo'][:140], e['tipo'], e.get('fonte')] for e in d['eventi']]
DATA = {'D': lay(md['desk']), 'S': {n: CODE[s['stato']] for n, s in st.items()}, 'P': P, 'E': E, 'ora': d['ora'],
        'G': giorni, 'B': [battito[g] for g in giorni], 'H': storia, 'coda': d['coda'], 'reg': d['registro']}
open('data2.js', 'w').write('var UFF = ' + json.dumps(DATA, ensure_ascii=False, separators=(',', ':')) + ';\n')
M = {'D': lay(md['mob']), 'S': DATA['S'], 'P': {}, 'E': [], 'ora': d['ora'], 'G': [], 'B': [], 'H': {}}
open('data2_mob.js', 'w').write('var UFF = ' + json.dumps(M, ensure_ascii=False, separators=(',', ':')) + ';\n')
print(os.path.getsize('data2.js'), sum(DATA['B']), max(DATA['B']), len(storia), storia.get('content-social'), DATA['B'][-14:])
