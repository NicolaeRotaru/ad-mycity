#!/usr/bin/env python3
"""La fase di dicembre di «Piacenza resta accesa», per i TITOLARI (Nicola, 4/12/2026 00:10: «le campagne devono essere
studiate per convincere i negozi ad aderire»; alla domanda su come girarla: «Solo ai titolari»).

Scrive consegne/social/mycity/calendario-campagna-dicembre-2026.json: un calendario a parte, che si AGGIUNGE a quello di
dicembre dell'altra sessione (calendario-30-giorni.json) senza toccarlo:
- sostituisce due pezzi del feed: mc-2026-12-07-feed e mc-2026-12-08-feed (restano archiviati, non si cancellano);
- ogni sera una storia della campagna prende il posto della storia delle 20:30 del calendario base (…-storia-3), così il
  ritmo resta quello deciso: 3 storie e un pezzo nel feed al giorno (registro, social.ritmo; collaudo del 4/12, M1).
Scrive anche consegne/social/mycity/dicembre-via-se-cresce.json: i tre post della via del mercoledì (16, 23, 30) escono
SOLO se dal mercoledì prima si è accesa una vetrina nuova (collaudo del 4/12, G5: la stessa vetrina per sei settimane dice
«non entra nessuno»). Si rigenerano col numero vero (N) e prendono il posto del pezzo del feed di quel giorno.
Chi legge è il titolare di un'attività di Piacenza. Ogni pezzo risponde a una sua paura con un fatto del registro,
e chiede una cosa sola: scrivere ENTRO in privato. La versione per i cittadini è in archivio-versione-cittadini/.
"""
import json
import math
import os

QUI = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(QUI, '..', '..', 'mycity', 'calendario-campagna-dicembre-2026.json')
OUT_VIA = os.path.join(QUI, '..', '..', 'mycity', 'dicembre-via-se-cresce.json')
BASE = os.path.join(QUI, '..', '..', 'mycity', 'calendario-30-giorni.json')  # il calendario base dell'altra sessione
VOCI = os.path.normpath(os.path.join(QUI, '..', '..', '..', '..', 'creativi', 'studio-social', 'voci'))
# Il paragone col 15-30% delle piattaforme di consegna è pubblicità comparativa: esce solo con l'ok di Nicola (card #292).
# Finché è False i testi non lo dicono. Con l'ok: True, e si rigenera (le voci non cambiano: a dicembre non è nei reel).
CONFRONTO = False
CODA = (', 9:16 vertical, photorealistic, cinematic natural light, Emilian winter atmosphere, '
        'no text, no logos, no readable signs, no recognizable real landmark, no identifiable faces.')
CODA45 = CODA.replace('9:16 vertical', '4:5 portrait')
HASH = ['#piacenza', '#negozipiacenza', '#commerciantipiacenza', '#PiacenzaRestaAccesa']
UTM = 'mycity-accesa-2026-12'
CAMPAGNA = 'piacenza-resta-accesa'
PILASTRO = 'Per chi ha un negozio'
LUCI = 'luci di Natale accese fino al 6 gennaio: il programma «Natale a Piacenza» va dal 21/11/2026 al 6/1/2027 (visitpiacenza.it), da confermare col Comune'
# La via disegnata è la via di MyCity: ogni vetrina accesa è un'attività di Piacenza ENTRATA su MyCity che ha detto sì a comparire.
# N è la prova: Pane Quotidiano accesa dal 10/12, se dice sì (è su MyCity da agosto: niente «benvenuto»), nessun'altra ancora.
# Il numero e i nomi delle vetrine accese hanno UNA casa sola, vetrine.json, letta da tutti e due i generatori
# (secondo ricontrollo del 4/12, S1). VETRINE nell'ambiente serve solo per le prove.
VETRINE = json.load(open(os.environ.get('VETRINE') or os.path.join(QUI, 'vetrine.json')))
N = VETRINE['accese']
NOMI = VETRINE['nomi']
assert N >= 0 and len(NOMI) >= min(N, 6), 'vetrine.json: servono i nomi delle vetrine accese (il disegno ne mostra 6)'
DIPENDE = ('DIPENDE DALLE VETRINE: cambia con vetrine.json. Si monta solo con «confermato»: true, cioè dopo la risposta '
           'del negozio della prima vetrina (card #294); rimonta-tutto.sh lo mette da parte finché non lo è')
# i pezzi del calendario che cambiano con le vetrine, scritti anche a mano: non si affida tutto al campo via (terzo ricontrollo, T1)
DIPENDE_ID = {'mc-2026-12-10-storia-4'}
CONTA = ('via.accese = il numero vero di attività entrate su MyCity che hanno detto sì a comparire nella via, alla data di '
         'pubblicazione (il disegno ne mostra 6, dalla settima scrive «+N» sull\'ultima tenda); via.nomi = i loro nomi, solo col '
         'consenso scritto. I valori vengono da vetrine.json. Si rimonta il mercoledì mattina coi numeri veri')
# Il nome della prima vetrina viene SEMPRE da NOMI, mai scritto a mano (collaudo del 4/12, R1).
CONSENSO_PQ = (('il sì scritto del titolare di ' + NOMI[0] + ': la sua vetrina accesa per prima nella via di MyCity, col nome sulla tenda'
                + (' (card #294)' if NOMI[0] == 'Pane Quotidiano' else '')) if N == 1 else
               ('il sì scritto di ogni titolare a comparire nella via col nome sulla tenda: ' + ', '.join(NOMI[:N])) if N else
               'nessuna vetrina accesa: nessun nome da chiedere')
NOMI_NOTI = {'Pane Quotidiano'} | set(NOMI)  # ogni nome di negozio che può finire nei testi
RISERVA = 'sostituisce {id} («{titolo}»), che resta archiviato: non si cancella. Su Drive si pubblica questo al suo posto'
# I fatti che i pezzi dicono al titolare, con la loro casa nel registro dei fatti (regola AR-102).
F_GRATIS = 'entrare e stare su MyCity non costa niente: registro, pricing.mycity_gratuita'
F_DIECI = ('il 10% vale su tutto quello che passa da MyCity, anche sugli ordini dei clienti che il negozio aveva già e sul ritiro in '
           'negozio, e copre sito, cassa, consegna, strumenti e clienti nuovi: registro, pricing.commissione. Mai «zero commissioni» da solo')
F_CONSEGNA = 'consegna fino a 5 km sul percorso, 7 fasce dalle 7:30 alle 21:00, la paga il cliente da 3 €, Nicola in bici: registro, consegna.raggio, consegna.fasce-orarie, consegna.promessa, logistica.bici-consegna'
F_CLIENTI = ('i clienti sono del negozio (registro, prodotto.paletti, regola 2). Oggi la pagina clienti del negozio mostra nome, spesa, '
             'numero di ordini e ultimo ordine; email, telefono e lo scarico dei contatti NON ci sono (codice del sito al 3/12/2026 22:22, '
             'app/seller/customers/clienti.ts): non dirli finché non esistono')
F_AVVISO = ('niente app da installare: l\'app installabile è spenta al lancio (codice del sito, lib/funzioni-al-lancio.ts, '
            'APP_INSTALLABILE_ACCESA = false). Un ordine nuovo arriva al negozio con una email, che il negoziante legge anche dal '
            'telefono. Le notifiche del browser (cron send-push ogni 5 minuti) su Android funzionano; su iPhone passano dall\'icona in '
            'Home e, con l\'app spenta, non è provato che arrivino (collaudo del 4/12, R4): «un avviso sul telefono» non si promette '
            'finché non è provato su un iPhone vero (card #292). Mai «l\'app suona»')
F_ACCETTA = ('il negozio accetta ogni ordine dal sito: l\'email dice «Accettalo o rifiutalo appena puoi». Se nessuno lo accetta, '
             'il sito lo annulla quando la fascia è passata; la consegna veloce va confermata entro 10 minuti (codice del sito al '
             '3/12/2026 22:22: lib/ordini/scadenza-accettazione.ts, MINUTI_PER_CONFERMARE_LA_VELOCE). Il lavoro del negoziante è '
             'accettare e preparare: mai dire che è solo «preparare»')
F_POSSONO = 'ordini consegnati finora: 0. Si dice «i clienti possono ordinare», mai «ordinano»: è una possibilità, non una cosa già successa'
F_PAGINA = 'la pagina la prepara MyCity, non il negoziante; il negoziante la approva sul sito (registro, prodotto.paletti, regola 5)'
F_PIATTAFORME = ('le commissioni delle piattaforme di consegna «15-30%» vengono dalla ricerca sul negoziante (CONTESTO_BUSINESS.md, §2.1), '
                 'nessun marchio nominato. È pubblicità comparativa: esce solo con l\'ok di Nicola e una fonte pubblica citabile (card #292)')
F_RITIRO = 'ritiro in negozio acceso dal lancio, gratis per il cliente; il 10% vale anche sul ritiro: registro, ritiro.in-negozio e pricing.commissione'
F_BONIFICO = ('ogni lunedì il bonifico al negozio per le consegne della settimana prima: registro, pagamenti.bonifico-contanti-al-negozio e '
              'pricing.commissione. Al lancio il cliente paga in contanti alla consegna; la carta è spenta e non si promette')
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
    'perche_virale': 'Nel primo secondo parla al titolare della sua paura vera, gennaio vuoto, e in meno di 30 secondi risponde a quello che chiede sempre: cosa ci guadagno, quanto costa, chi fa il lavoro, di chi sono i clienti. Un collega lo manda a un collega: è così che decide il negoziante.',
    'loop': 'Finisce sulla vetrina che resta accesa e ricomincia dalle luci che si spengono.',
    'commento': 'Hai un negozio a Piacenza? Scrivici ENTRO in privato.',
    'pilastro': PILASTRO, 'obiettivo': 'messaggi ENTRO',
    'titolo': 'Il lancio: le luci di Natale si spengono, la tua vetrina può restare accesa',
    'gancio': 'Il 6 gennaio queste luci si spengono.',
    'scene': [
        sc('Il 6 gennaio queste luci si spengono.', 'Il sei gennaio queste luci si spengono.', 3, 'mc1207v-a', 'gancio', sotto='Per chi ha un negozio a Piacenza'),
        sc('E arriva gennaio. La gente esce meno.', 'E arriva gennaio. La gente esce meno.', 3),
        sc('La serranda la alzi lo stesso.', 'Ma la serranda la alzi lo stesso.', 3, 'mc1207v-c'),
        sc('Questa è la via di MyCity.', 'La via di MyCity: qui i clienti possono ordinare anche a negozio chiuso.', 4.5, sotto='Qui si può ordinare anche a negozio chiuso.', via={'accese': 0}),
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
    'didascalia': ('Per chi ha un negozio a Piacenza: il 6 gennaio le luci di Natale si spengono, e arriva gennaio. La gente esce meno.\n\n'
                   'MyCity è il negozio online delle attività di Piacenza. Lì i tuoi clienti possono ordinare dal telefono, anche la sera, e noi consegniamo fino a 5 km, dalle 7:30 alle 21. La consegna la paga il cliente, da 3 €.\n\n'
                   'Entrare e stare su MyCity non costa niente. Paghi il 10% solo su quello che vendi tramite MyCity, anche sui clienti che avevi già: dentro ci sono la tua pagina su MyCity, la cassa e la consegna.\n'
                   'La pagina la prepariamo noi, quando ti è comodo. I clienti restano tuoi.\n\n'
                   'Hai un negozio, un bar o una bottega a Piacenza? Scrivici ENTRO in privato.\n'
                   'Le luci di Natale si spengono. La tua vetrina può restare accesa.'),
    'testo_tiktok': 'Hai un negozio a Piacenza? Il 6 gennaio le luci di Natale si spengono: la tua vetrina può restare accesa su MyCity. Entrare non costa niente. Scrivi ENTRO. #piacenza #negozipiacenza',
    'hashtag': HASH, 'cta': 'Scrivi ENTRO in privato.',
    'link': None,
    'primo_commento': 'Le domande che ci fanno tutti i negozianti: costi, consegna, clienti. Rispondiamo qui sotto, oppure in privato con ENTRO.',
    'etichetta_ai': True,
    'da_confermare': [LUCI, RISERVA.format(id='mc-2026-12-07-feed', titolo='Alle 6 del mattino: chi alza la saracinesca'),
                      F_GRATIS, F_DIECI, F_CONSEGNA, F_PAGINA, F_CLIENTI, F_POSSONO,
                      'la scena 4 mostra la via con 0 vetrine accese: il 7 dicembre nessuna attività ha ancora detto sì a comparire',
                      'pubblicità: è il primo pezzo da sponsorizzare, ai titolari di Piacenza (piano dei 100 €)'],
    'stato': 'da_approvare',
})

# ── martedì 8 dicembre, 13:00: le sei domande di ogni negoziante (pausa pranzo) ─────────────────────
V.append({
    'id': 'mc-2026-12-08-campagna', 'marchio': 'mycity', 'giorno': '2026-12-08', 'ora': '20:30', 'formato': 'carosello',
    'canali': ['instagram', 'facebook', 'tiktok'], 'campagna': CAMPAGNA, 'sostituisce': 'mc-2026-12-08-feed',
    'pilastro': PILASTRO, 'obiettivo': 'salvataggi e messaggi ENTRO',
    'titolo': 'Le sei domande che ci fa ogni negoziante, con le risposte vere',
    'gancio': 'Hai un negozio a Piacenza?',
    'slide': [
        {'titolo': 'Hai un negozio a Piacenza?', 'testo': 'Le sei domande che ci fanno tutti, con le risposte vere. Salvale.', 'foto': 'mc1208-a'},
        {'titolo': 'Quanto costa?', 'testo': 'Entrare e stare su MyCity non costa niente. Paghi il 10% solo su quello che vendi tramite MyCity, anche sui clienti che avevi già.', 'foto': None},
        {'titolo': 'Cosa c\'è dentro quel 10%?', 'testo': 'La tua pagina su MyCity, la cassa e la consegna. ' + ('Le piattaforme di consegna chiedono spesso dal 15 al 30%.' if CONFRONTO else 'Se non vendi niente, non paghi niente.'), 'foto': None},
        {'titolo': 'Chi fa il lavoro?', 'testo': 'Noi. Passiamo in negozio e prepariamo la tua pagina coi tuoi prodotti. Prima che esca, la guardi e dici sì.', 'foto': 'mc1208-b'},
        {'titolo': 'Chi consegna?', 'testo': 'Noi, in bici, fino a 5 km. Sette fasce, dalle 7:30 alle 21. La consegna la paga il cliente, da 3 €.', 'foto': 'mc1208-c'},
        {'titolo': 'I clienti di chi sono?', 'testo': 'Tuoi. Vedi chi ti compra, quanto spende e l\'ultimo ordine.', 'foto': None},
        {'titolo': 'Un\'altra app da imparare?', 'testo': 'No, niente da installare. Quando arriva un ordine ti arriva una email: la vedi anche sul telefono.', 'foto': None},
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
                   'Entrare e stare su MyCity non costa niente. Paghi il 10% solo su quello che vendi tramite MyCity, anche sui clienti che avevi già. Dentro ci sono la tua pagina su MyCity, la cassa e la consegna.\n'
                   'La pagina la prepariamo noi. Le consegne le facciamo noi. I clienti restano tuoi.\n\n'
                   'Dicembre è pieno, lo sappiamo. Scrivi ENTRO in privato: passiamo quando ti è comodo.'),
    'testo_tiktok': 'Le sei domande di ogni negoziante su MyCity, con le risposte vere: costi, lavoro, consegna, clienti. #piacenza #negozipiacenza',
    'hashtag': HASH, 'cta': 'Salva il post e scrivi ENTRO in privato', 'link': None,
    'primo_commento': 'Hai una settima domanda? Scrivila qui: rispondiamo a tutti.',
    'etichetta_ai': True,
    'da_confermare': [RISERVA.format(id='mc-2026-12-08-feed', titolo='Ponte dell\'Immacolata: la città che si accende'),
                      F_GRATIS, F_DIECI, F_PAGINA, F_CONSEGNA, F_CLIENTI, F_AVVISO, F_ACCETTA] + ([F_PIATTAFORME] if CONFRONTO else []) +
                     ['alle 20:30 e non alle 13:00: l\'8 dicembre è l\'Immacolata, a pranzo il titolare è al banco col negozio pieno'],
    'stato': 'da_approvare',
})

# ── mercoledì 16, 23 e 30 dicembre: la via di MyCity, SOLO se si è accesa una vetrina nuova (dicembre-via-se-cresce.json) ──
UNA = f'La prima vetrina accesa è {NOMI[0]}. La prossima può essere la tua.' if N else ''
PIU = 'Ogni vetrina accesa è un\'attività di Piacenza entrata su MyCity. La prossima può essere la tua.'
VIA_SE_CRESCE = []
BASE_V = json.load(open(BASE))
BASE_ID = {v['id'] for v in BASE_V}
for giorno, titolo, apertura in ([] if N == 0 else [  # con la via buia non si scrive niente, come a gennaio (collaudo del 4/12, R8)
        ('2026-12-16', 'La via di MyCity: 16 dicembre', 'La via di MyCity, al 16 dicembre.'),
        ('2026-12-23', 'La via di MyCity: 23 dicembre', 'La via di MyCity, a due giorni da Natale.'),
        ('2026-12-30', 'La via di MyCity: 30 dicembre', 'La via di MyCity, l\'ultimo mercoledì del 2026.')]):
    feed = [v['id'] for v in BASE_V if v['giorno'] == giorno and v['formato'] != 'storia']  # il 23 è «-virale» (R2)
    assert len(feed) == 1, (giorno, feed)
    testo = UNA if N == 1 else PIU
    corpo = (f'Per ora la vetrina accesa è una: {NOMI[0]}.' if N == 1 else
             'Ogni vetrina accesa è un\'attività di Piacenza entrata su MyCity, che ci ha detto sì a comparire qui. I nomi sono sulle tende.')
    VIA_SE_CRESCE.append({
        'id': f'mc-{giorno}-campagna', 'marchio': 'mycity', 'giorno': giorno, 'ora': '13:00', 'formato': 'post',
        'canali': ['instagram', 'facebook', 'tiktok'], 'campagna': CAMPAGNA, 'sostituisce': feed[0],
        'pilastro': PILASTRO, 'obiettivo': 'messaggi ENTRO', 'titolo': titolo, 'gancio': titolo,
        'slide': [{'titolo': titolo, 'testo': testo, 'foto': None, 'via': {'accese': N, 'nomi': NOMI[:N]}}],
        'foto_ai': [], 'musica': {'umore': 'calmo', 'bpm': 84},
        'didascalia': (f'{apertura}\n{corpo}\n\n'
                       'Hai un negozio, un bar o una bottega a Piacenza? Entrare non costa niente: paghi il 10% solo su quello che vendi tramite MyCity.\n'
                       'Scrivi ENTRO in privato: la tua vetrina si accende quando entri.'),
        'testo_tiktok': (f'{titolo}: la prima vetrina è accesa. La prossima può essere la tua. Scrivi ENTRO. #piacenza #negozipiacenza' if N == 1 else
                         f'{titolo}: le attività di Piacenza entrate su MyCity. La prossima può essere la tua. Scrivi ENTRO. #piacenza #negozipiacenza'),
        'hashtag': HASH, 'cta': 'Scrivi ENTRO in privato', 'link': None, 'primo_commento': None,
        'etichetta_ai': False,
        'da_confermare': ['ESCE SOLO SE dal mercoledì prima si è accesa una vetrina nuova: si rigenera con N vero e prende il posto del pezzo del feed del giorno (' + feed[0] + ', che resta archiviato). Se le vetrine sono le stesse, non esce: la stessa vetrina ogni settimana dice «non entra nessuno»',
                          'testo della slide se le vetrine accese sono più di una: «' + PIU + '»; con una sola: «' + UNA + '»',
                          CONTA, CONSENSO_PQ, F_GRATIS, F_DIECI],
        'stato': 'da_approvare',
    })

# ── una storia della campagna ogni sera, al posto della storia delle 20:30 del calendario base: una domanda del negoziante ──
D = 'domanda'
VIA = {'accese': N, 'nomi': NOMI[:N]}
STORIE = {  # giorno: (testo ≤15 parole, adesivo, testo dell'adesivo, opzioni del sondaggio, via, fatti)
    '07': ('Hai un negozio a Piacenza? Da stasera ti raccontiamo MyCity in una domanda al giorno.', D, 'La tua domanda su MyCity', None, None, []),
    '08': ('Quanto costa entrare su MyCity? Niente. Paghi il 10% solo su quello che vendi.', D, 'Chiedici quello che vuoi', None, None, [F_GRATIS, F_DIECI]),
    '09': ('La via di MyCity è ancora buia. Ogni vetrina accesa sarà un negozio vero.', D, 'Vuoi accendere la tua?', None, {'accese': 0}, []),
    '10': ((f'La prima vetrina accesa nella via di MyCity è {NOMI[0]}.', D, 'Vuoi accendere la tua?', None, VIA, [CONSENSO_PQ]) if N else
           ('Chi entra per primo accende la prima vetrina della via di MyCity.', D, 'Vuoi accendere la tua?', None, VIA, [])),
    '11': ('Chi prepara la pagina? Noi, in negozio. Tu guardi l\'anteprima e dici sì.', D, 'Altre domande?', None, None, [F_PAGINA]),
    '12': ('Chi consegna? Noi, in bici, fino a 5 km dal tuo negozio.', D, 'Altre domande?', None, None, [F_CONSEGNA]),
    '13': ('Un cliente ti ha mai chiesto di portargli la spesa a casa?', 'sondaggio', 'La spesa a casa', ['Sì', 'No'], None, []),
    '14': ('I clienti restano tuoi: vedi chi ti compra, quanto spende e l\'ultimo ordine.', D, 'Altre domande?', None, None, [F_CLIENTI]),
    '15': ('Niente da installare: l\'ordine ti arriva per email, anche sul telefono.', D, 'Altre domande?', None, None, [F_AVVISO]),
    '16': ('Il cliente può anche ritirare in negozio: per lui niente consegna da pagare.', D, 'Altre domande?', None, None, [F_RITIRO]),
    '17': ('Dicembre è pieno, lo sappiamo. Scrivi ENTRO adesso: passiamo quando ti è comodo.', D, 'Scrivi ENTRO', None, None, []),
    '18': ('Cosa c\'è nel 10%? La tua pagina su MyCity, la cassa e la consegna.', D, 'Altre domande?', None, None, [F_DIECI]),
    '19': (('Le piattaforme di consegna chiedono spesso dal 15 al 30%. MyCity il 10%.' if CONFRONTO else
            'Paghi il 10% solo quando vendi. Se non vendi niente, non paghi niente.'), D, 'Altre domande?', None, None,
           ([F_PIATTAFORME] if CONFRONTO else []) + [F_DIECI, F_GRATIS]),
    '20': ('Quante ore stai al banco in un giorno?', 'sondaggio', 'Le tue ore al banco', ['Fino a 8', 'Più di 8'], None, []),
    '21': ('Settimana di Natale: tu pensa al banco. La pagina su MyCity la prepariamo noi.', D, 'Scrivi ENTRO', None, None, [F_PAGINA]),
    '22': ('Chi può entrare? Negozi, bar, ristoranti, artigiani. Le catene no.', D, 'La tua attività?', None, None, [F_CHI]),
    '23': ('Quando arrivano i soldi? Ogni lunedì, col bonifico delle consegne della settimana prima.', D, 'Altre domande?', None, None, [F_BONIFICO]),
    '24': ('Vigilia: grazie a chi tiene aperto fino a stasera.', 'nessuno', None, None, None, []),
    '25': ('Buon Natale da MyCity a tutti i negozi di Piacenza.', 'nessuno', None, None, None, []),
    '26': ('Santo Stefano: a gennaio la gente esce meno. Il telefono, invece, lo guarda sempre.', D, 'Scrivi ENTRO', None, None, []),
    '27': ('Un cliente può ordinare la sera: tu accetti l\'ordine e prepari quando apri.', D, 'Altre domande?', None, None, [F_CONSEGNA, F_POSSONO, F_ACCETTA]),
    '28': ('Ultima settimana dell\'anno: la prossima vetrina accesa può essere la tua.', D, 'Scrivi ENTRO', None, None, []),
    '29': ('Cosa ti frena dall\'entrare su MyCity? Scrivilo: rispondiamo a tutti.', D, 'Cosa ti frena?', None, None, []),
    '30': ('Fine anno: scrivi ENTRO, e a gennaio passiamo noi in negozio.', D, 'Scrivi ENTRO', None, None, [F_PAGINA]),
    '31': ('Buon anno da MyCity. Ci sentiamo a gennaio.', 'nessuno', None, None, None, []),
    '01': ('Buon 2027. Il 6 gennaio le luci di Natale si spengono. La tua vetrina?', D, 'Scrivi ENTRO', None, None, [LUCI]),
}
for gg, (testo, adesivo, adesivo_testo, opzioni, via, fatti) in STORIE.items():
    giorno = ('2027-01-' if gg == '01' else '2026-12-') + gg
    assert len(testo.replace("'", "' ").split()) <= 15, (gg, testo)  # gli apostrofi contano come una parola in più
    st = {'testo': testo, 'adesivo': adesivo, 'adesivo_testo': adesivo_testo, 'opzioni': opzioni, 'foto': None}
    assert f'mc-{giorno}-storia-3' in BASE_ID, giorno  # la storia che sostituisce esiste davvero (R2)
    dc = list(fatti) + [f'prende il posto di mc-{giorno}-storia-3 del calendario base (20:30), che resta archiviata: il ritmo resta 3 storie al giorno']
    if via is not None:
        st['via'] = dict(via)
    if gg == '10':
        dc.append('se il primo negozio non dice sì: accese 0 in vetrine.json, e il testo diventa «Chi entra per primo accende la prima vetrina della via di MyCity»')
    V.append({
        'id': f'mc-{giorno}-storia-4', 'marchio': 'mycity', 'giorno': giorno, 'ora': '20:30', 'formato': 'storia',
        'canali': ['instagram', 'facebook'], 'campagna': CAMPAGNA, 'sostituisce': f'mc-{giorno}-storia-3',
        'pilastro': PILASTRO, 'obiettivo': 'messaggi ENTRO' if adesivo != 'nessuno' else 'visite al profilo',
        'titolo': 'Storia 20:30: la domanda del negoziante', 'gancio': testo, 'storia': st,
        'foto_ai': [], 'musica': None, 'didascalia': None, 'testo_tiktok': None, 'hashtag': [],
        'cta': adesivo_testo or 'Guarda il feed', 'link': None, 'primo_commento': None, 'etichetta_ai': False,
        'da_confermare': dc, 'stato': 'da_approvare',
    })


def allinea_durate(v):
    """La scena dura almeno quanto la sua voce registrata + 0,3 s, come fa il motore (collaudo del 4/12, M9).
    Vale solo se la voce in voci/<id>/durate.json è di questi stessi testi: se la voce va rifatta, si rigenera dopo."""
    p = os.path.join(VOCI, v['id'], 'durate.json')
    if not os.path.exists(p):
        return
    d = json.load(open(p))
    if d.get('testi') != [sc_.get('voce') for sc_ in v['scene']]:
        return
    for sc_, x in zip(v['scene'], d['durate']):
        if x:
            sc_['durata'] = max(sc_['durata'], math.ceil((x + 0.3) * 2) / 2)


# a dicembre le luci di Natale sono accese: il disegno della via le mostra (campo «natale» in illustrazioni-mycity.js)
for v in V + VIA_SE_CRESCE:
    for x in v.get('scene', []) + v.get('slide', []) + ([v['storia']] if v.get('storia') else []):
        if x.get('via') is not None:
            x['via']['natale'] = True
            if x['via'].get('accese', 0) > 0 and CONTA not in v['da_confermare']:
                v['da_confermare'].append(CONTA)
    if v['formato'] == 'reel':
        allinea_durate(v)
        tot = sum(sc_['durata'] for sc_ in v['scene'])
        assert 9 <= tot <= 30, (v['id'], tot)


for v in V + VIA_SE_CRESCE:  # i pezzi che cambiano con le vetrine si montano solo a vetrine confermate (secondo ricontrollo, S1)
    if v['id'] in DIPENDE_ID or any((x.get('via') or {}).get('nomi') is not None for x in v.get('scene', []) + v.get('slide', []) + ([v['storia']] if v.get('storia') else [])):
        if DIPENDE not in v['da_confermare']:
            v['da_confermare'].insert(0, DIPENDE)

assert DIPENDE_ID <= {v['id'] for v in V}, 'un pezzo di DIPENDE_ID non esiste più'


def pubblico(v):  # solo i testi che il pubblico vede: le note per chi pubblica (da_confermare) restano fuori
    parti = [v.get(k) or '' for k in ('titolo', 'gancio', 'didascalia', 'testo_tiktok', 'cta', 'primo_commento', 'commento')]
    for x in v.get('scene', []) + v.get('slide', []) + ([v['storia']] if v.get('storia') else []):
        parti += [x.get(k) or '' for k in ('testo', 'voce', 'sotto', 'titolo', 'adesivo_testo')] + list(x.get('opzioni') or [])
    return ' '.join(parti)


testo_tutto = ' ' + ' '.join(pubblico(v) for v in V + VIA_SE_CRESCE).lower() + ' '
for vietata in ('zero commissioni', 'concorso', 'nomina', 'scrivi il nome della bottega', ' ai ', 'intelligenza artificiale',
                'scarich', 'suona', 'benvenut', 'c\'è tutto', 'trova anche', 'ordinano', 'cliente ordina',
                'avviso sul telefono', 'se lo attivi', 'li metti tu', 'bonifico della settimana', 'prepari, e basta'):
    assert vietata not in testo_tutto, f'parola da non usare coi titolari: {vietata}'
for nome in sorted(NOMI_NOTI - set(NOMI[:N])):  # un negozio che non ha detto sì non compare mai (collaudo del 4/12, R1)
    assert nome.lower() not in testo_tutto, f'nome di un negozio che non è fra le vetrine accese: {nome}'
if not CONFRONTO:
    assert '15' not in testo_tutto.replace('2015', ''), 'il paragone col 15-30% esce solo con l\'ok di Nicola'
V.sort(key=lambda v: (v['giorno'], v['ora']))
json.dump(V, open(OUT, 'w'), ensure_ascii=False, indent=1)
json.dump(VIA_SE_CRESCE, open(OUT_VIA, 'w'), ensure_ascii=False, indent=1)
print(len(V), 'voci →', os.path.relpath(OUT), '·', len(VIA_SE_CRESCE), 'post della via, solo se cresce →', os.path.relpath(OUT_VIA))
