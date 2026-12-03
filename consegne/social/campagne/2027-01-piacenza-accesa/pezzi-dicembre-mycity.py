#!/usr/bin/env python3
"""La fase di dicembre di «Piacenza resta accesa», per i TITOLARI (Nicola, 4/12/2026 00:10: «le campagne devono essere
studiate per convincere i negozi ad aderire»; alla domanda su come girarla: «Solo ai titolari»).

Scrive consegne/social/mycity/calendario-campagna-dicembre-2026.json: un calendario a parte, che si AGGIUNGE a quello di
dicembre dell'altra sessione (calendario-30-giorni.json) senza toccarlo:
- sostituisce solo due pezzi delle settimane 1 e 2: mc-2026-12-07-feed e mc-2026-12-08-feed (restano archiviati, non si cancellano);
- aggiunge il post della via il mercoledì alle 13:00 (16, 23, 30 dicembre) e una quarta storia ogni sera alle 21:00.
Chi legge è il titolare di un'attività di Piacenza. Ogni pezzo risponde a una sua paura con un fatto del registro,
e chiede una cosa sola: scrivere ENTRO in privato. La versione per i cittadini è in archivio-versione-cittadini/.
"""
import json
import os

QUI = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(QUI, '..', '..', 'mycity', 'calendario-campagna-dicembre-2026.json')
CODA = (', 9:16 vertical, photorealistic, cinematic natural light, Emilian winter atmosphere, '
        'no text, no logos, no readable signs, no recognizable real landmark, no identifiable faces.')
CODA45 = CODA.replace('9:16 vertical', '4:5 portrait')
HASH = ['#piacenza', '#negozipiacenza', '#commerciantipiacenza', '#PiacenzaRestaAccesa']
UTM = 'mycity-accesa-2026-12'
CAMPAGNA = 'piacenza-resta-accesa'
PILASTRO = 'Per chi ha un negozio'
LUCI = 'luci di Natale accese fino al 6 gennaio: il programma «Natale a Piacenza» va dal 21/11/2026 al 6/1/2027 (visitpiacenza.it), da confermare col Comune'
# La via disegnata è la via di MyCity: ogni vetrina accesa è un'attività di Piacenza ENTRATA su MyCity che ha detto sì a comparire.
# N è la prova: Pane Quotidiano accesa dal 10/12 (il giorno del suo benvenuto su MyCity), nessun'altra ancora.
N = 1
NOMI = ['Pane Quotidiano']
CONTA = ('via.accese = il numero vero di attività entrate su MyCity che hanno detto sì a comparire nella via, alla data di '
         'pubblicazione (il disegno ne mostra 6, dalla settima scrive «+N» sull\'ultima tenda); via.nomi = i loro nomi, solo col '
         'consenso scritto. Il valore di adesso è la prova con la sola Pane Quotidiano. Si rimonta il mercoledì mattina coi numeri veri')
CONSENSO_PQ = ('il sì del titolare di Pane Quotidiano: la sua vetrina accesa per prima nella via di MyCity, col nome sulla tenda '
               '(la stessa richiesta del benvenuto del 10 dicembre, una card sola)')
RISERVA = 'sostituisce {id} («{titolo}»), che resta archiviato: non si cancella. Su Drive si pubblica questo al suo posto'
# I fatti che i pezzi dicono al titolare, con la loro casa nel registro dei fatti (regola AR-102).
F_GRATIS = 'entrare e stare su MyCity non costa niente: registro, pricing.mycity_gratuita'
F_DIECI = ('il 10% vale su tutto quello che passa da MyCity, anche sugli ordini dei clienti che il negozio aveva già e sul ritiro in '
           'negozio, e copre sito, cassa, consegna, strumenti e clienti nuovi: registro, pricing.commissione. Mai «zero commissioni» da solo')
F_CONSEGNA = 'consegna fino a 5 km sul percorso, 7 fasce dalle 7:30 alle 21:00, la paga il cliente da 3 €, Nicola in bici: registro, consegna.raggio, consegna.fasce-orarie, consegna.promessa, logistica.bici-consegna'
F_CLIENTI = 'i clienti sono del negozio, contatti visibili ed esportabili (registro, prodotto.paletti, regola 2): prima di uscire, verificare sul sito che lo scarico dei contatti esista davvero'
F_APP = 'il negozio ha un\'app minima che mostra solo gli ordini, e approva le anteprime sul sito (registro, prodotto.paletti, regola 3): verificare che l\'app sia quella pronta prima di dirlo'
F_PAGINA = 'la pagina la prepara MyCity, non il negoziante (registro, prodotto.paletti, regola 5)'
F_PIATTAFORME = 'le commissioni delle piattaforme di consegna «15-30%» vengono dalla ricerca sul negoziante (CONTESTO_BUSINESS.md, §2.1): nessun marchio nominato'
F_CHI = 'entrano tutte le attività che vendono qualcosa, ristoranti compresi; catene e franchising esclusi: registro, strategia.cliente-core, strategia.segmenti-onboarding'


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

# ── lunedì 7 dicembre, 20:30: il lancio (a negozio chiuso, quando il titolare guarda il telefono) ──────
V.append({
    'id': 'mc-2026-12-07-campagna', 'marchio': 'mycity', 'giorno': '2026-12-07', 'ora': '20:30', 'formato': 'reel',
    'canali': ['instagram', 'facebook', 'tiktok'], 'campagna': CAMPAGNA,
    'sostituisce': 'mc-2026-12-07-feed',
    'formato_virale': 'Il manifesto per chi ha un negozio: le luci di Natale si spengono, la tua vetrina può restare accesa',
    'perche_virale': 'Parla al titolare della sua paura vera, gennaio vuoto, e risponde in 28 secondi alle tre domande che fa sempre: quanto costa, chi fa il lavoro, di chi sono i clienti. Un collega lo manda a un collega: è così che decide il negoziante.',
    'loop': 'Finisce sulla vetrina che resta accesa e ricomincia dalle luci appena accese.',
    'commento': 'Hai un negozio a Piacenza? Scrivici ENTRO in privato.',
    'pilastro': PILASTRO, 'obiettivo': 'messaggi ENTRO',
    'titolo': 'Il lancio: le luci di Natale si spengono, la tua vetrina può restare accesa',
    'gancio': 'Piacenza ha acceso le luci di Natale.',
    'scene': [
        sc('Piacenza ha acceso le luci di Natale.', 'Piacenza ha acceso le luci di Natale.', 3, 'mc1207v-a', 'gancio'),
        sc('Il 6 gennaio si spengono. E arriva gennaio.', 'Il sei gennaio si spengono. E arriva gennaio.', 3),
        sc('La gente esce meno. La serranda si alza lo stesso.', 'La gente esce meno. Ma la serranda la alzi lo stesso.', 3.5, 'mc1207v-c'),
        sc('Questa è la via di MyCity.', 'Questa è la via di MyCity. Ogni vetrina, un negozio.', 3.5, sotto='Ogni vetrina accesa è un negozio di Piacenza.', via={'accese': 0}),
        sc('Entrare non costa niente.', 'Entrare non costa niente. Paghi il dieci per cento su quello che vendi con noi.', 5, 'mc1207v-d', 'numero', sotto='Paghi il 10% solo su quello che vendi con MyCity.'),
        sc('La pagina la prepariamo noi.', 'La pagina la prepariamo noi. Le consegne le facciamo noi.', 3.5, 'mc1207v-e', sotto='Le consegne le facciamo noi.'),
        sc('I clienti restano tuoi.', 'E i clienti restano tuoi.', 3, 'mc1207v-f', sotto='Vedi chi ti compra.'),
        sc('Accendi la tua vetrina.', 'La tua vetrina può restare accesa. Scrivici ENTRO.', 3.5, None, 'cta', sotto='Scrivi ENTRO in privato.'),
    ],
    'foto_ai': [
        foto('mc1207v-a', 'A brick arcaded street in an old Emilian town at dusk in December, warm Christmas string lights hanging between the arches, light fog, wet cobblestones, 35mm f/2, no people'),
        foto('mc1207v-c', 'Hands raising a metal roller shutter of a small shop at dawn in winter, warm light spilling out, breath visible in the cold air, seen from behind, 35mm, no faces'),
        foto('mc1207v-d', 'A single small shop window glowing warm in the evening at the end of a foggy brick arcade, blue hour, the rest of the street dark, 35mm, no people'),
        foto('mc1207v-e', 'A delivery cyclist seen from behind riding under a brick arcade at dusk with a paper shopping bag in a front basket, fog, motion blur, 35mm, no faces'),
        foto('mc1207v-f', 'Close-up of a shopkeeper\'s hands handing a paper bag across a wooden counter in a small Italian shop, warm light, shallow depth of field, 50mm, no faces'),
    ],
    'video_ai': [
        video('mc1207v-a', 'Slow pan along a brick arcade with Christmas string lights at dusk, fog drifting'),
        video('mc1207v-c', 'Hands slowly raising a roller shutter at dawn, warm light growing from inside'),
        video('mc1207v-d', 'A lone shop window glowing in the fog in the evening, static camera, fog moving slowly'),
        video('mc1207v-e', 'A cyclist with a paper bag in the basket riding away under a brick arcade at dusk, camera static'),
        video('mc1207v-f', 'Hands passing a paper bag across a wooden shop counter, slow motion, warm light'),
    ],
    'musica': {'umore': 'caldo', 'bpm': 78},
    'didascalia': ('Piacenza ha acceso le luci di Natale. Il 6 gennaio si spengono, e nei negozi arriva gennaio: la gente esce meno.\n\n'
                   'MyCity è il negozio online delle attività di Piacenza. I tuoi clienti ordinano dal telefono, anche la sera, e noi consegniamo fino a 5 km, dalle 7:30 alle 21. La consegna la paga il cliente, da 3 €.\n\n'
                   'Entrare e stare su MyCity non costa niente. Paghi il 10% solo su quello che vendi tramite MyCity: dentro ci sono la pagina, la cassa, la consegna e i clienti nuovi.\n'
                   'La pagina la prepariamo noi, quando ti è comodo. I clienti restano tuoi.\n\n'
                   'Hai un negozio, un bar o una bottega a Piacenza? Scrivici ENTRO in privato.\n'
                   'Le luci di Natale si spengono. La tua vetrina può restare accesa.'),
    'testo_tiktok': 'Hai un negozio a Piacenza? Il 6 gennaio le luci di Natale si spengono: la tua vetrina può restare accesa su MyCity. Entrare non costa niente. Scrivi ENTRO. #piacenza #negozipiacenza',
    'hashtag': HASH, 'cta': 'Scrivi ENTRO in privato.',
    'link': None,
    'primo_commento': 'Le domande che ci fanno tutti i negozianti: costi, consegna, clienti. Rispondiamo qui sotto, oppure in privato con ENTRO.',
    'etichetta_ai': True,
    'da_confermare': [LUCI, RISERVA.format(id='mc-2026-12-07-feed', titolo='Alle 6 del mattino: chi alza la saracinesca'),
                      F_GRATIS, F_DIECI, F_CONSEGNA, F_PAGINA, F_CLIENTI,
                      'la scena 4 mostra la via con 0 vetrine accese: il 7 dicembre nessuna attività ha ancora detto sì a comparire',
                      'pubblicità: è il primo pezzo da sponsorizzare, ai titolari di Piacenza (piano dei 100 €)'],
    'stato': 'da_approvare',
})

# ── martedì 8 dicembre, 13:00: le sei domande di ogni negoziante (pausa pranzo) ─────────────────────
V.append({
    'id': 'mc-2026-12-08-campagna', 'marchio': 'mycity', 'giorno': '2026-12-08', 'ora': '13:00', 'formato': 'carosello',
    'canali': ['instagram', 'facebook', 'tiktok'], 'campagna': CAMPAGNA, 'sostituisce': 'mc-2026-12-08-feed',
    'pilastro': PILASTRO, 'obiettivo': 'salvataggi e messaggi ENTRO',
    'titolo': 'Le sei domande che ci fa ogni negoziante, con le risposte vere',
    'gancio': 'Hai un negozio a Piacenza?',
    'slide': [
        {'titolo': 'Hai un negozio a Piacenza?', 'testo': 'Le sei domande che ci fanno tutti, con le risposte vere. Salvale.', 'foto': 'mc1208-a'},
        {'titolo': 'Quanto costa?', 'testo': 'Entrare e stare su MyCity non costa niente. Paghi il 10% solo su quello che vendi tramite MyCity.', 'foto': None},
        {'titolo': 'Cosa c\'è dentro quel 10%?', 'testo': 'La tua pagina, la cassa, la consegna e i clienti nuovi. Le piattaforme di consegna chiedono spesso dal 15 al 30%.', 'foto': None},
        {'titolo': 'Chi fa il lavoro?', 'testo': 'Noi. Passiamo in negozio e prepariamo la tua pagina coi tuoi prodotti. Prima che esca, la guardi e dici sì.', 'foto': 'mc1208-b'},
        {'titolo': 'Chi consegna?', 'testo': 'Noi, in bici, fino a 5 km. Sette fasce, dalle 7:30 alle 21. La consegna la paga il cliente, da 3 €.', 'foto': 'mc1208-c'},
        {'titolo': 'I clienti di chi sono?', 'testo': 'Tuoi. Vedi chi ti compra, e i contatti li scarichi quando vuoi.', 'foto': None},
        {'titolo': 'Un\'altra app da imparare?', 'testo': 'Una sola, che suona quando arriva un ordine. Il resto lo vedi sul sito.', 'foto': None},
        {'titolo': 'Come si comincia?', 'testo': 'Scrivi ENTRO in privato. Passiamo noi quando ti è comodo, anche a gennaio.', 'foto': 'mc1208-d'},
    ],
    'foto_ai': [
        foto('mc1208-a', 'A small Italian shop counter at closing time in winter, warm light, wooden shelves softly blurred, a paper bag on the counter, 35mm, no people', '4:5'),
        foto('mc1208-b', 'A smartphone on a wooden shop counter next to a few loaves of bread and a notebook, warm light, shallow depth of field, screen dark and unreadable, 50mm, no people', '4:5'),
        foto('mc1208-c', 'A bicycle with a front basket and a paper shopping bag parked under a brick arcade at dusk, fog, warm shop light behind, 35mm, no people', '4:5'),
        foto('mc1208-d', 'The glass door of a small shop at night with warm light inside under a brick arcade, fog outside, 35mm, no people, no readable signs', '4:5'),
    ],
    'musica': {'umore': 'calmo', 'bpm': 84},
    'didascalia': ('Hai un negozio, un bar o una bottega a Piacenza? Queste sono le sei domande che ci fanno tutti, con le risposte vere. Salva il post.\n\n'
                   'Entrare e stare su MyCity non costa niente. Paghi il 10% solo su quello che vendi tramite MyCity, e dentro c\'è tutto il servizio: la pagina, la cassa, la consegna e i clienti nuovi.\n'
                   'La pagina la prepariamo noi. Le consegne le facciamo noi. I clienti restano tuoi.\n\n'
                   'Dicembre è pieno, lo sappiamo. Scrivi ENTRO in privato: passiamo quando ti è comodo.'),
    'testo_tiktok': 'Le sei domande di ogni negoziante su MyCity, con le risposte vere: costi, consegna, clienti, app. #piacenza #negozipiacenza',
    'hashtag': HASH, 'cta': 'Salva il post e scrivi ENTRO in privato', 'link': None,
    'primo_commento': 'Hai una settima domanda? Scrivila qui: rispondiamo a tutti.',
    'etichetta_ai': True,
    'da_confermare': [RISERVA.format(id='mc-2026-12-08-feed', titolo='Ponte dell\'Immacolata: la città che si accende'),
                      F_GRATIS, F_DIECI, F_PIATTAFORME, F_PAGINA, F_CONSEGNA, F_CLIENTI, F_APP],
    'stato': 'da_approvare',
})

# ── mercoledì 16, 23 e 30 dicembre, 13:00: la via di MyCity (secondo post del giorno) ──────────────────
UNA = 'La prima vetrina accesa è Pane Quotidiano. La prossima può essere la tua.'
PIU = 'Ogni vetrina accesa è un\'attività di Piacenza entrata su MyCity. La prossima può essere la tua.'
for giorno, titolo, apertura in [
        ('2026-12-16', 'La via di MyCity: 16 dicembre', 'La via di MyCity, al 16 dicembre.'),
        ('2026-12-23', 'La via di MyCity: 23 dicembre', 'La via di MyCity, a due giorni da Natale.'),
        ('2026-12-30', 'La via di MyCity: 30 dicembre', 'La via di MyCity, l\'ultimo mercoledì del 2026.')]:
    testo = UNA if N == 1 else PIU
    corpo = ('Per ora la vetrina accesa è una: Pane Quotidiano, il primo negozio entrato.' if N == 1 else
             'Ogni vetrina accesa è un\'attività di Piacenza entrata su MyCity, che ci ha detto sì a comparire qui. I nomi sono sulle tende.')
    V.append({
        'id': f'mc-{giorno}-campagna', 'marchio': 'mycity', 'giorno': giorno, 'ora': '13:00', 'formato': 'post',
        'canali': ['instagram', 'facebook', 'tiktok'], 'campagna': CAMPAGNA,
        'pilastro': PILASTRO, 'obiettivo': 'messaggi ENTRO', 'titolo': titolo, 'gancio': titolo,
        'slide': [{'titolo': titolo, 'testo': testo, 'foto': None, 'via': {'accese': N, 'nomi': NOMI[:N]}}],
        'foto_ai': [], 'musica': {'umore': 'calmo', 'bpm': 84},
        'didascalia': (f'{apertura}\n{corpo}\n\n'
                       'Hai un negozio, un bar o una bottega a Piacenza? Entrare non costa niente: paghi il 10% solo su quello che vendi tramite MyCity.\n'
                       'Scrivi ENTRO in privato: la tua vetrina si accende quando entri.'),
        'testo_tiktok': f'{titolo}: i negozi di Piacenza entrati finora. Il prossimo sei tu? Scrivi ENTRO. #piacenza #negozipiacenza',
        'hashtag': HASH, 'cta': 'Scrivi ENTRO in privato', 'link': None, 'primo_commento': None,
        'etichetta_ai': False,
        'da_confermare': ['testo della slide se le vetrine accese sono più di una: «' + PIU + '»; con una sola: «' + UNA + '»',
                          'se nessuna attività ha detto sì a comparire, il post non esce: al suo posto la storia delle 21:00 dice «La via di MyCity è ancora buia: la prima vetrina può essere la tua»',
                          'è il secondo post del giorno, alle 13:00: il pezzo del calendario di dicembre resta com\'è',
                          CONTA, CONSENSO_PQ, F_GRATIS, F_DIECI],
        'stato': 'da_approvare',
    })

# ── una quarta storia ogni sera, 21:00, dal 7 dicembre al 1° gennaio: una domanda del negoziante al giorno ──
D = 'domanda'
VIA = {'accese': N, 'nomi': NOMI[:N]}
STORIE = {  # giorno: (testo ≤15 parole, adesivo, testo dell'adesivo, opzioni del sondaggio, via, fatti)
    '07': ('Hai un negozio a Piacenza? Da stasera ti raccontiamo MyCity in una domanda al giorno.', D, 'La tua domanda su MyCity', None, None, []),
    '08': ('Quanto costa entrare su MyCity? Niente. Paghi il 10% solo su quello che vendi.', D, 'Chiedici quello che vuoi', None, None, [F_GRATIS, F_DIECI]),
    '09': ('La via di MyCity è ancora buia. Ogni vetrina accesa sarà un negozio vero.', D, 'Vuoi accendere la tua?', None, {'accese': 0}, []),
    '10': ('La prima vetrina accesa è Pane Quotidiano. Benvenuto su MyCity!', 'nessuno', None, None, VIA, [CONSENSO_PQ]),
    '11': ('Chi prepara la pagina del negozio? Noi, in negozio. Tu guardi l\'anteprima e dici sì.', D, 'Altre domande?', None, None, [F_PAGINA, F_APP]),
    '12': ('Chi consegna? Noi, in bici, fino a 5 km dal tuo negozio.', D, 'Altre domande?', None, None, [F_CONSEGNA]),
    '13': ('Un cliente ti ha mai chiesto di portargli la spesa a casa?', 'sondaggio', 'La spesa a casa', ['Sì, spesso', 'Ogni tanto'], None, []),
    '14': ('I clienti restano tuoi: vedi chi ti compra e scarichi i contatti quando vuoi.', D, 'Altre domande?', None, None, [F_CLIENTI]),
    '15': ('Un\'altra app da imparare? No: una sola, che suona quando arriva un ordine.', D, 'Altre domande?', None, None, [F_APP]),
    '16': ('La via di MyCity, oggi. Ogni vetrina accesa è un negozio di Piacenza entrato.', D, 'Vuoi accendere la tua?', None, VIA, [CONTA]),
    '17': ('Dicembre è pieno, lo sappiamo. Scrivi ENTRO adesso: passiamo quando ti è comodo.', D, 'Scrivi ENTRO', None, None, []),
    '18': ('Cosa c\'è nel 10%? La pagina, la cassa, la consegna e i clienti nuovi.', D, 'Altre domande?', None, None, [F_DIECI]),
    '19': ('Le grandi piattaforme chiedono spesso dal 15 al 30%. MyCity il 10%, con tutto dentro.', D, 'Altre domande?', None, None, [F_PIATTAFORME, F_DIECI]),
    '20': ('A gennaio il tuo negozio come va?', 'sondaggio', 'Il tuo gennaio', ['Più calmo', 'Come sempre'], None, []),
    '21': ('Settimana di Natale: tu pensa al banco. La pagina su MyCity la prepariamo noi.', D, 'Scrivi ENTRO', None, None, [F_PAGINA]),
    '22': ('Chi può entrare? Negozi, bar, ristoranti, artigiani. Le catene no.', D, 'La tua attività?', None, None, [F_CHI]),
    '23': ('La via di Natale. Ogni vetrina accesa è un negozio di Piacenza.', D, 'Manca la tua?', None, VIA, [CONTA]),
    '24': ('Vigilia: grazie a chi tiene aperto fino a stasera.', 'nessuno', None, None, None, []),
    '25': ('Buon Natale da MyCity a tutti i negozi di Piacenza.', 'nessuno', None, None, None, []),
    '26': ('Santo Stefano: a gennaio la gente esce meno. Il telefono, invece, lo guarda sempre.', D, 'Scrivi ENTRO', None, None, []),
    '27': ('Un cliente ordina la sera, tu prepari quando apri. Noi consegniamo nella fascia scelta.', D, 'Altre domande?', None, None, [F_CONSEGNA]),
    '28': ('Ultima settimana dell\'anno: la prossima vetrina accesa può essere la tua.', D, 'Scrivi ENTRO', None, None, []),
    '29': ('Cosa ti frena dall\'entrare su MyCity? Scrivilo: rispondiamo a tutti.', D, 'Cosa ti frena?', None, None, []),
    '30': ('La via a fine anno. Ogni vetrina accesa è un negozio che ha detto sì.', D, 'La prossima è la tua?', None, VIA, [CONTA]),
    '31': ('Stasera si brinda. Nel 2027 accendi anche la tua vetrina: scrivi ENTRO.', D, 'Scrivi ENTRO', None, None, []),
    '01': ('Buon 2027. Il 6 gennaio le luci di Natale si spengono. La tua vetrina?', D, 'Scrivi ENTRO', None, None, [LUCI]),
}
for gg, (testo, adesivo, adesivo_testo, opzioni, via, fatti) in STORIE.items():
    giorno = ('2027-01-' if gg == '01' else '2026-12-') + gg
    assert len(testo.split()) <= 15, (gg, len(testo.split()), testo)
    st = {'testo': testo, 'adesivo': adesivo, 'adesivo_testo': adesivo_testo, 'opzioni': opzioni, 'foto': None}
    dc = list(fatti)
    if via is not None:
        st['via'] = dict(via)
    if gg in ('16', '23', '30'):
        dc.append('se nessuna attività ha detto sì a comparire, il testo diventa «La via di MyCity è ancora buia: la prima vetrina può essere la tua» e la via va a 0')
    if gg == '10':
        dc.append('se Pane Quotidiano non dice sì, il testo diventa «La via di MyCity è ancora buia: la prima vetrina può essere la tua» e la via va a 0')
    V.append({
        'id': f'mc-{giorno}-storia-4', 'marchio': 'mycity', 'giorno': giorno, 'ora': '21:00', 'formato': 'storia',
        'canali': ['instagram', 'facebook'], 'campagna': CAMPAGNA,
        'pilastro': PILASTRO, 'obiettivo': 'messaggi ENTRO' if adesivo != 'nessuno' else 'visite al profilo',
        'titolo': 'Storia 21:00: la domanda del negoziante', 'gancio': testo, 'storia': st,
        'foto_ai': [], 'musica': None, 'didascalia': None, 'testo_tiktok': None, 'hashtag': [],
        'cta': adesivo_testo or 'Guarda il feed', 'link': None, 'primo_commento': None, 'etichetta_ai': False,
        'da_confermare': dc, 'stato': 'da_approvare',
    })

# a dicembre le luci di Natale sono accese: il disegno della via le mostra (campo «natale» in illustrazioni-mycity.js)
for v in V:
    for x in v.get('scene', []) + v.get('slide', []) + ([v['storia']] if v.get('storia') else []):
        if x.get('via') is not None:
            x['via']['natale'] = True
            if x['via'].get('accese', 0) > 0 and CONTA not in v['da_confermare']:
                v['da_confermare'].append(CONTA)

def pubblico(v):  # solo i testi che il pubblico vede: le note per chi pubblica (da_confermare) restano fuori
    parti = [v.get(k) or '' for k in ('titolo', 'gancio', 'didascalia', 'testo_tiktok', 'cta', 'primo_commento', 'commento')]
    for x in v.get('scene', []) + v.get('slide', []) + ([v['storia']] if v.get('storia') else []):
        parti += [x.get(k) or '' for k in ('testo', 'voce', 'sotto', 'titolo', 'adesivo_testo')] + list(x.get('opzioni') or [])
    return ' '.join(parti)


testo_tutto = ' '.join(pubblico(v) for v in V).lower()
for vietata in ('zero commissioni', 'concorso', 'nomina', 'scrivi il nome della bottega', ' ai ', 'intelligenza artificiale'):
    assert vietata not in testo_tutto, f'parola da non usare coi titolari: {vietata}'
V.sort(key=lambda v: (v['giorno'], v['ora']))
json.dump(V, open(OUT, 'w'), ensure_ascii=False, indent=1)
print(len(V), 'voci →', os.path.relpath(OUT))
