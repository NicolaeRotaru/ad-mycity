#!/usr/bin/env python3
"""La fase di dicembre della campagna MyCity «Piacenza resta accesa» (dal 7/12/2026 al 1/1/2027).

Nicola, 3/12/2026 23:48: la campagna parte lunedì 7 dicembre 2026, con 100 € di pubblicità (registro dei fatti, social.ritmo).
Il calendario di dicembre resta com'è: questo file gli si SOMMA.
- sostituisce solo due pezzi delle settimane 1 e 2: mc-2026-12-07-feed e mc-2026-12-08-feed (vanno in riserva, non si cancellano);
- aggiunge il post della via il mercoledì 16, 23 e 30 alle 13:00, e una quarta storia ogni sera alle 21:00.
Scrive consegne/social/mycity/calendario-campagna-dicembre-2026.json. Si rilancia quando si cambia un testo qui sotto:
python3 consegne/social/campagne/2027-01-piacenza-accesa/pezzi-dicembre-mycity.py
"""
import copy, json, os

QUI = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(QUI, '..', '..', 'mycity', 'calendario-campagna-dicembre-2026.json')
GENNAIO_AD = os.path.join(QUI, '..', '..', 'mycity', 'gennaio-parte-ad.json')
CODA = (', 9:16 vertical, photorealistic, cinematic natural light, Emilian winter atmosphere, '
        'no text, no logos, no readable signs, no recognizable real landmark, no identifiable faces.')
CODA45 = CODA.replace('9:16 vertical', '4:5 portrait')
HASH = ['#piacenza', '#PiacenzaRestaAccesa', '#botteghepiacenza', '#negozipiacenza']
UTM = 'mycity-accesa-2026-12'
LUCI = 'luci di Natale accese fino al 6 gennaio: il programma «Natale a Piacenza» va dal 21/11/2026 al 6/1/2027 (visitpiacenza.it), da confermare col Comune'
# Le vetrine accese nel disegno sono SOLO botteghe vere che hanno detto sì (collaudo del 3/12/2026, R1-R3).
# N è la prova: Pane Quotidiano accesa dal 10/12 (il giorno del suo benvenuto su MyCity), nessun'altra ancora.
N = 1
CONTA = ('via.accese = il numero vero di botteghe che hanno detto sì alla data di pubblicazione (il disegno ne mostra 6, '
         'dalla settima scrive «+N» sull\'ultima tenda) e via.nomi = i loro nomi, solo col consenso scritto. Il valore di '
         'adesso è la prova con la sola Pane Quotidiano accesa. Si rimonta il mercoledì mattina coi numeri veri, prima di pubblicare')
CONSENSO_PQ = ('il sì del titolare di Pane Quotidiano: la sua vetrina accesa per prima nella via disegnata, col nome sulla tenda '
               '(la stessa richiesta del benvenuto del 10 dicembre, una card sola)')
RISERVA = 'sostituisce {id} («{titolo}»), che va in riserva: non si cancella. Su Drive si pubblica questo al suo posto'


def foto(id_, prompt, formato='9:16'):
    return {'id': id_, 'formato': formato, 'prompt': prompt + (CODA if formato == '9:16' else CODA45)}


def video(id_, prompt):
    return {'id': id_, 'prompt': prompt + ', 5 seconds, photorealistic, no text, no faces'}


def sc(testo, voce, durata, foto=None, stile='frase', sotto=None, via=None):
    s = {'durata': durata, 'voce': voce, 'testo': testo, 'sotto': sotto, 'foto': foto, 'stile': stile}
    if via is not None and stile != 'cta':
        s['via'], s['foto'] = via, None
    return s


V = []

# ── lunedì 7 dicembre, 18:30: il lancio ────────────────────────────────────────────────────────────────
V.append({
    'id': 'mc-2026-12-07-campagna', 'marchio': 'mycity', 'giorno': '2026-12-07', 'ora': '18:30', 'formato': 'reel',
    'canali': ['instagram', 'facebook', 'tiktok'], 'campagna': 'piacenza-resta-accesa',
    'sostituisce': 'mc-2026-12-07-feed',
    'formato_virale': 'Il manifesto: le luci di Natale accese, e la luce che resta tutto l\'anno',
    'perche_virale': 'Chiede una cosa sola e facile: un nome. Chi commenta sta dalla parte della sua città; chi viene nominato lo riceve dal suo cliente, ed è il messaggio che il titolare ripubblica.',
    'loop': 'Finisce sulla frase delle luci che si spengono e ricomincia dalle luci appena accese.',
    'commento': 'Scrivi il nome della bottega che tiene accesa la tua via.',
    'pilastro': 'Piacenza che ami', 'obiettivo': 'commenti',
    'titolo': 'Il lancio: Piacenza ha acceso le luci di Natale. E la tua via?',
    'gancio': 'Piacenza ha acceso le luci di Natale.',
    'scene': [
        sc('Piacenza ha acceso le luci di Natale.', 'Piacenza ha acceso le luci di Natale.', 3, 'mc1207v-a', 'gancio'),
        sc('Bellissime. Ma il 6 gennaio si spengono.', 'Bellissime. Ma il 6 gennaio si spengono.', 3, 'mc1207v-b'),
        sc('C\'è una luce che resta accesa tutto l\'anno.', 'C\'è una luce, invece, che resta accesa tutto l\'anno.', 3.5, 'mc1207v-c'),
        sc('Alle sei del mattino, anche con la nebbia.', 'Alle sei del mattino, anche con la nebbia.', 3, 'mc1207v-d'),
        sc('Questa è la nostra via. Le vetrine sono spente.', 'Questa è la nostra via. Le vetrine, per ora, sono spente.', 3.5, via={'accese': 0}),
        sc('Qual è la bottega che tiene accesa la tua via?', 'Qual è la bottega che tiene accesa la tua via? Scrivila qui sotto.', 4, 'mc1207v-e', 'domanda'),
        sc('Ogni settimana ne scegliamo fino a tre.', 'Ogni settimana ne scegliamo fino a tre. Se dice sì, la sua vetrina si accende.', 4.5, 'mc1207v-f', sotto='Se dice sì, la sua vetrina si accende.'),
        sc('Le luci di Natale si spengono. Le botteghe no.', 'Le luci di Natale si spengono. Le botteghe restano accese.', 3.5, None, 'cta', sotto='Fai il tuo turno.'),
    ],
    'foto_ai': [
        foto('mc1207v-a', 'A brick arcaded street in an old Emilian town at dusk in December, warm Christmas string lights hanging between the arches, light fog, wet cobblestones, 35mm f/2, no people'),
        foto('mc1207v-b', 'Close-up of warm Christmas string lights under a brick arch at night, shallow depth of field, bokeh, light fog, 85mm f/1.8, no people'),
        foto('mc1207v-c', 'Hands raising a metal roller shutter of a small shop at dawn in December, warm light spilling out, breath visible in the cold air, seen from behind, 35mm, no faces'),
        foto('mc1207v-d', 'A single small shop window glowing warm at six in the morning at the end of a foggy brick arcade, blue hour, the rest of the street still dark, 35mm, no people'),
        foto('mc1207v-e', 'A person in a winter coat seen from behind looking into a warm-lit small shop window under a brick arcade with Christmas lights above, fog, 50mm f/1.8, no identifiable faces'),
        foto('mc1207v-f', 'A small shop window lighting up at dusk under a brick arcade, Christmas lights above, a few dark windows nearby, light fog, 35mm, no people'),
    ],
    'video_ai': [
        video('mc1207v-a', 'Slow pan along a brick arcade with Christmas string lights at dusk, fog drifting'),
        video('mc1207v-b', 'Christmas string lights gently swaying under a brick arch at night, bokeh'),
        video('mc1207v-c', 'Hands slowly raising a roller shutter at dawn, warm light growing from inside'),
        video('mc1207v-d', 'A lone shop window glowing in the fog at dawn, static camera, fog moving slowly'),
        video('mc1207v-e', 'Static shot from behind of a person looking into a lit shop window, Christmas lights above, fog moving'),
        video('mc1207v-f', 'A shop window slowly lighting up at dusk under an arcade, static camera'),
    ],
    'musica': {'umore': 'caldo', 'bpm': 78},
    'didascalia': ('Piacenza ha acceso le luci di Natale. Sono bellissime, e il 6 gennaio si spengono.\n'
                   'Ma in ogni via c\'è una luce che resta accesa tutto l\'anno: la bottega che alza la saracinesca alle sei del mattino, anche con la nebbia.\n\n'
                   'Qual è quella che tiene accesa la tua via? Scrivi il suo nome qui sotto.\n'
                   'Ogni settimana ne scegliamo fino a tre: se il titolare dice sì, gli regaliamo un video fatto per lui, lo pubblichiamo insieme e la sua vetrina si accende nella nostra via.\n\n'
                   'Non è un concorso e non si vince niente: è un grazie.\n'
                   'Le luci di Natale si spengono. Le botteghe restano accese.'),
    'testo_tiktok': 'A Piacenza si sono accese le luci di Natale. Qual è la bottega che tiene accesa la tua via tutto l\'anno? Scrivila nei commenti. #piacenza #PiacenzaRestaAccesa',
    'hashtag': HASH, 'cta': 'Scrivi il nome della bottega che tiene accesa la tua via.',
    'link': None,
    'primo_commento': 'Una bottega per commento, così le leggiamo tutte. Se sei tu il titolare, scrivici ENTRO in privato.',
    'etichetta_ai': True,
    'da_confermare': [LUCI, RISERVA.format(id='mc-2026-12-07-feed', titolo='Alle 6 del mattino: chi alza la saracinesca'),
                      'il tetto «fino a tre a settimana» va bene a Nicola, che contatta i titolari',
                      'la scena 5 mostra la via con 0 vetrine accese: il 7 dicembre nessuna bottega ha ancora detto sì',
                      'legale: il video regalato a una bottega scelta fra le segnalate resta fuori dalle regole dei concorsi a premio (chi nomina non riceve niente). Va confermato prima del 7 dicembre',
                      'pubblicità: è il primo pezzo da sponsorizzare (piano dei 100 €)'],
    'stato': 'da_approvare',
})

# ── martedì 8 dicembre, 11:30: le regole (dal carosello dell'8 gennaio, già collaudato) ──────────────
gen = json.load(open(GENNAIO_AD))
gen = gen if isinstance(gen, list) else gen['voci']
regole = copy.deepcopy(next(v for v in gen if v['id'] == 'mc-2027-01-08-feed'))
mappa = {'mc0108-a': 'mc1208-a', 'mc0108-b': 'mc1208-b', 'mc0108-c': 'mc1208-c'}
for sl in regole['slide']:
    if sl.get('foto') in mappa:
        sl['foto'] = mappa[sl['foto']]
for f in regole['foto_ai']:
    f['id'] = mappa[f['id']]
regole.update({
    'id': 'mc-2026-12-08-campagna', 'giorno': '2026-12-08', 'ora': '11:30', 'sostituisce': 'mc-2026-12-08-feed',
    'titolo': 'Come si accende una bottega: le regole, in sette slide',
    'didascalia': ('Come si accende una bottega, in sette passi. Salva il post.\n\n'
                   'Scrivi il nome della bottega che tiene accesa la tua via. Ogni settimana ne scegliamo fino a tre, lo diciamo al titolare e, se dice sì, gli regaliamo un video fatto per lui.\n\n'
                   'Non è un concorso: non si vince niente. È il nostro modo di dire grazie a chi tiene viva Piacenza tutto l\'anno.'),
    'testo_tiktok': 'Come funziona «Piacenza resta accesa»: scrivi la tua bottega nei commenti, ogni settimana ne scegliamo fino a tre. #piacenza',
})
regole['da_confermare'] = regole['da_confermare'] + [RISERVA.format(id='mc-2026-12-08-feed', titolo='Ponte dell\'Immacolata: la città che si accende')]
assert 'gennaio' not in json.dumps(regole['slide'], ensure_ascii=False) + regole['didascalia'], 'le regole di dicembre parlano ancora di gennaio'
V.append(regole)

# ── mercoledì 16, 23 e 30 dicembre, 13:00: la via del mercoledì (secondo post del giorno) ─────────────
UNA = 'La prima luce è accesa: l\'abbiamo scelta noi. Le prossime partono dai nomi che scrivete voi.'
PIU = 'Ogni vetrina accesa è una bottega che ha detto sì. La prima l\'abbiamo scelta noi, le altre le avete nominate voi. La prossima la scegli tu.'
for giorno, titolo, apertura in [
        ('2026-12-16', 'La via accesa: 16 dicembre', 'La nostra via, al 16 dicembre.'),
        ('2026-12-23', 'La via di Natale: 23 dicembre', 'La nostra via, a due giorni da Natale.'),
        ('2026-12-30', 'La via di fine anno: 30 dicembre', 'La nostra via, l\'ultimo mercoledì del 2026.')]:
    testo = UNA if N == 1 else PIU
    corpo = ('Per ora la vetrina accesa è una: la prima, che abbiamo scelto noi. Le prossime partono dai nomi che scrivete voi.' if N == 1 else
             'Ogni vetrina accesa è una bottega che ha detto sì: la prima l\'abbiamo scelta noi, le altre le avete nominate voi. I loro nomi sono sulle tende.')
    V.append({
        'id': f'mc-{giorno}-campagna', 'marchio': 'mycity', 'giorno': giorno, 'ora': '13:00', 'formato': 'post',
        'canali': ['instagram', 'facebook', 'tiktok'], 'campagna': 'piacenza-resta-accesa',
        'pilastro': 'Piacenza che ami', 'obiettivo': 'commenti', 'titolo': titolo, 'gancio': titolo,
        'slide': [{'titolo': titolo, 'testo': testo, 'foto': None, 'via': {'accese': N}}],
        'foto_ai': [], 'musica': {'umore': 'calmo', 'bpm': 84},
        'didascalia': f'{apertura}\n{corpo}\n\nManca la tua bottega? Scrivila nei commenti: la prossima la scegli tu.',
        'testo_tiktok': f'{titolo} di «Piacenza resta accesa»: le botteghe accese finora. Manca la tua? #piacenza',
        'hashtag': HASH, 'cta': 'Scrivi la prossima bottega nei commenti', 'link': None, 'primo_commento': None,
        'etichetta_ai': False,
        'da_confermare': ['testo della slide se le vetrine accese sono più di una: «' + PIU + '»; con una sola: «' + UNA + '»',
                          'se non se n\'è accesa nessuna, il post non esce: al suo posto la storia delle 21:00 dice «La via è ancora buia: scrivi il nome della tua bottega»',
                          'è il secondo post del giorno, alle 13:00: il pezzo delle 18:30 del calendario di dicembre resta com\'è',
                          CONTA],
        'stato': 'da_approvare',
    })

# ── una quarta storia ogni sera, 21:00, dal 7 dicembre al 1° gennaio ───────────────────────────────────
D = 'domanda'
STORIE = {
    '07': ('Da stasera: scrivi il nome della bottega che tiene accesa la tua via.', D, 'La bottega della tua via?', None, None),
    '08': ('Oggi in giro per le luci? Guarda anche le vetrine delle botteghe.', D, 'Quale vetrina ti è rimasta in mente?', None, None),
    '09': ('La nostra via è ancora buia. Le vetrine le accendete voi.', D, 'Scrivi il nome della bottega', None, {'accese': 0}),
    '10': ('La prima vetrina accesa è di Pane Quotidiano. L\'abbiamo scelta noi.', 'nessuno', None, None, {'accese': N}),
    '11': ('Il fornaio, la merceria, il bar sotto casa: chi ti conosce per nome?', D, 'Chi ti chiama per nome?', None, None),
    '12': ('Stanotte arriva Santa Lucia. Da quale bottega passavi da bambino?', D, 'La bottega di quando eri bambino', None, None),
    '13': ('Domenica la via è chiusa. Qual è la prima saracinesca che si alza domani?', D, 'Scrivi il suo nome', None, None),
    '14': ('Ogni settimana ne scegliamo fino a tre. Se dicono sì, si accendono.', D, 'Quale scegliamo questa settimana?', None, None),
    '15': ('Una bottega che fa ancora i pacchetti di Natale a mano? Scrivila.', D, 'La bottega dei pacchetti', None, None),
    '16': ('La via, oggi. Ogni vetrina accesa è una bottega che ha detto sì.', 'nessuno', None, None, {'accese': N}),
    '17': ('Natale si compra anche sotto casa. Qual è la tua bottega dei regali?', D, 'La bottega dei regali', None, None),
    '18': ('Una vetrina che ti fa fermare ogni volta che passi? Scrivila.', D, 'La vetrina che ti ferma', None, None),
    '19': ('Sabato prima di Natale: in quale bottega passi stamattina?', D, 'La tua bottega del sabato', None, None),
    '20': ('La tua bottega del cuore è nella tua via?', 'sondaggio', 'La bottega del cuore', ['Sì, sotto casa', 'No, dall\'altra parte'], None),
    '21': ('Settimana di Natale: chi resta aperto fino all\'ultimo, sotto casa tua?', D, 'Chi resta aperto?', None, None),
    '22': ('Il titolare sa che l\'avete nominato? Se lo scegliamo, glielo diciamo noi.', 'nessuno', None, None, None),
    '23': ('La via di Natale. Manca la tua bottega? Scrivila.', D, 'Scrivi il nome della bottega', None, {'accese': N}),
    '24': ('Vigilia: grazie a chi tiene aperto fino a stasera.', 'nessuno', None, None, None),
    '25': ('Buon Natale da MyCity, e da tutte le botteghe della via.', 'nessuno', None, None, None),
    '26': ('Santo Stefano: quale bottega riapre per prima dopo Natale?', D, 'La prima a riaprire', None, None),
    '27': ('Le luci di Natale restano fino al 6 gennaio. Le botteghe, tutto l\'anno.', D, 'Scrivi la tua bottega', None, None),
    '28': ('Ultima settimana dell\'anno: chi ti ha tenuto compagnia in bottega nel 2026?', D, 'La bottega del tuo 2026', None, None),
    '29': ('Fine anno: una bottega a cui vuoi dire grazie. Scrivila.', D, 'A chi dici grazie?', None, None),
    '30': ('La via a fine anno. Ogni vetrina accesa è un sì.', D, 'La prossima vetrina?', None, {'accese': N}),
    '31': ('Stasera si brinda. Domattina, chi alza per primo la saracinesca?', D, 'La prima saracinesca del 2027', None, None),
    '01': ('Buon 2027. Le luci di Natale si spengono il 6. Le botteghe restano.', 'nessuno', None, None, None),
}
for gg, (testo, adesivo, adesivo_testo, opzioni, via) in STORIE.items():
    giorno = ('2027-01-' if gg == '01' else '2026-12-') + gg
    assert len(testo.split()) <= 15, (gg, len(testo.split()), testo)
    st = {'testo': testo, 'adesivo': adesivo, 'adesivo_testo': adesivo_testo, 'opzioni': opzioni, 'foto': None}
    dc = []
    if via is not None:
        st['via'] = via
        if via.get('accese', 0) > 0:
            dc.append(CONTA)
    if gg == '10':
        dc.append(CONSENSO_PQ)
    if gg in ('27', '01'):
        dc.append(LUCI)
    if gg in ('16', '23', '30'):
        dc.append('se nessuna bottega ha detto sì, il testo diventa «La via è ancora buia: scrivi il nome della tua bottega» e la via va a 0')
    V.append({
        'id': f'mc-{giorno}-storia-4', 'marchio': 'mycity', 'giorno': giorno, 'ora': '21:00', 'formato': 'storia',
        'canali': ['instagram', 'facebook'], 'campagna': 'piacenza-resta-accesa',
        'pilastro': 'Piacenza resta accesa', 'obiettivo': 'commenti' if adesivo != 'nessuno' else 'visite al profilo',
        'titolo': 'Storia 21:00: Piacenza resta accesa', 'gancio': testo, 'storia': st,
        'foto_ai': [], 'musica': None, 'didascalia': None, 'testo_tiktok': None, 'hashtag': [],
        'cta': adesivo_testo or 'Guarda il feed', 'link': None, 'primo_commento': None, 'etichetta_ai': False,
        'da_confermare': dc, 'stato': 'da_approvare',
    })

# a dicembre le luci di Natale sono accese: il disegno della via le mostra (campo «natale» in illustrazioni-mycity.js)
for v in V:
    for x in v.get('scene', []) + v.get('slide', []) + ([v['storia']] if v.get('storia') else []):
        if x.get('via') is not None:
            x['via']['natale'] = True

V.sort(key=lambda v: (v['giorno'], v['ora']))
json.dump(V, open(OUT, 'w'), ensure_ascii=False, indent=1)
print(len(V), 'voci →', os.path.relpath(OUT))
