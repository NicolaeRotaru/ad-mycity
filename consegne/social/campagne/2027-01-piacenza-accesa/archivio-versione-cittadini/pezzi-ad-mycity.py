#!/usr/bin/env python3
"""I pezzi di MyCity che porta l'AD nella campagna «Piacenza resta accesa» (gennaio 2027).
Scrive consegne/social/mycity/gennaio-parte-ad.json. Si rilancia quando si cambia un testo qui sotto:
python3 consegne/social/campagne/2027-01-piacenza-accesa/pezzi-ad-mycity.py
"""
import json, os

QUI = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(QUI, '..', '..', 'mycity', 'gennaio-parte-ad.json')
SITO = 'https://www.mycity-marketplace.com'
PQ = SITO + '/store/c0b240c0-2a86-4218-9d0f-5154f08ff929'
CODA = (', 9:16 vertical, photorealistic, cinematic natural light, Emilian winter atmosphere, '
        'no text, no logos, no readable signs, no recognizable real landmark, no identifiable faces.')
CODA45 = CODA.replace('9:16 vertical', '4:5 portrait')
HASH = ['#piacenza', '#PiacenzaRestaAccesa', '#botteghepiacenza', '#negozipiacenza']
LUCI = 'data dello spegnimento delle luci: il programma «Natale a Piacenza» va dal 21/11/2026 al 6/1/2027 (visitpiacenza.it), da confermare col Comune'
# Le vetrine accese nel disegno della via sono SOLO botteghe vere che hanno detto sì (collaudo del 3/12/2026, R1-R3).
# N è il valore della prova: Pane Quotidiano accesa dal 9/1, nessun'altra ancora. Prima di pubblicare si rimette il numero vero.
N = 1
CONTA = ('via.accese = il numero vero di botteghe che hanno detto sì alla data di pubblicazione (il disegno ne mostra 6, '
         'dalla settima scrive «+N» sull\'ultima tenda) e via.nomi = i loro nomi, solo col consenso scritto. Il valore di '
         'adesso è la prova con la sola Pane Quotidiano accesa. Si rimonta il mercoledì mattina coi numeri veri, prima di pubblicare')
CONSENSO_PQ = 'il sì del titolare di Pane Quotidiano a nome, pagina del sito e post insieme (stessa richiesta della card del messaggio a Pane Quotidiano)'


def utm(id_, base=SITO):
    return f'{base}/?utm_source=instagram&utm_medium=social&utm_campaign=mycity-2027-01&utm_content={id_}'


def sc(testo, voce, durata, foto=None, stile='frase', sotto=None, via=None):
    if foto in ('gancio', 'cta', 'domanda'):
        stile, foto = foto, None
    s = {'durata': durata, 'voce': voce, 'testo': testo, 'sotto': sotto, 'foto': foto, 'stile': stile}
    if stile == 'cta':
        via = None  # l'ultima scena è la firma di MyCity (scenaCta nel motore): il disegno della via resta alla scena prima
    if via is not None:
        s['via'] = via
        s['foto'] = None
    return s


def foto(id_, prompt, formato='9:16'):
    return {'id': id_, 'formato': formato, 'prompt': prompt + (CODA if formato == '9:16' else CODA45)}


def video(id_, prompt):
    return {'id': id_, 'prompt': prompt + ', 5 seconds, photorealistic, no text, no faces'}


def reel(giorno, ora, titolo, gancio, scene, fotos, videos, didascalia, tiktok, commento, loop, formato_virale,
         perche, pilastro='Piacenza che ami', obiettivo='commenti', umore='calmo', bpm=84, link=None,
         primo_commento=None, da_confermare=None, hashtag=None):
    id_ = f'mc-{giorno}-feed'
    return {
        'id': id_, 'marchio': 'mycity', 'giorno': giorno, 'ora': ora, 'formato': 'reel',
        'canali': ['instagram', 'facebook', 'tiktok'], 'campagna': 'piacenza-resta-accesa',
        'formato_virale': formato_virale, 'perche_virale': perche, 'loop': loop, 'commento': commento,
        'pilastro': pilastro, 'obiettivo': obiettivo, 'titolo': titolo, 'gancio': gancio, 'scene': scene,
        'foto_ai': fotos, 'video_ai': videos, 'musica': {'umore': umore, 'bpm': bpm},
        'didascalia': didascalia, 'testo_tiktok': tiktok, 'hashtag': hashtag or HASH, 'cta': commento,
        'link': link, 'primo_commento': primo_commento, 'etichetta_ai': True,
        'da_confermare': (da_confermare or []) + ['voce narrante creata con l\'AI: etichetta AI accesa'],
        'stato': 'da_approvare'}


def slide_pezzo(giorno, ora, formato, titolo, gancio, slide, fotos, didascalia, tiktok, cta, pilastro, obiettivo,
                link=None, primo_commento=None, da_confermare=None, umore='calmo'):
    id_ = f'mc-{giorno}-feed'
    return {
        'id': id_, 'marchio': 'mycity', 'giorno': giorno, 'ora': ora, 'formato': formato,
        'canali': ['instagram', 'facebook', 'tiktok'], 'campagna': 'piacenza-resta-accesa',
        'pilastro': pilastro, 'obiettivo': obiettivo, 'titolo': titolo, 'gancio': gancio, 'slide': slide,
        'foto_ai': fotos, 'musica': {'umore': umore, 'bpm': 84}, 'didascalia': didascalia, 'testo_tiktok': tiktok,
        'hashtag': HASH, 'cta': cta, 'link': link, 'primo_commento': primo_commento,
        'etichetta_ai': bool(fotos), 'da_confermare': da_confermare or [], 'stato': 'da_approvare'}


V = []

# ── Atto 0 · lunedì 4 gennaio: le ultime sere delle luci ───────────────────────────────────────────────
V.append(reel(
    '2027-01-04', '18:30', 'Le luci di Natale: guardale bene, mercoledì si spengono', 'Guardale bene.',
    [sc('Guardale bene.', 'Guardale bene. Mercoledì si spengono.', 3, 'mc0104v-a', 'gancio'),
     sc('Ancora tre sere.', 'Ancora tre sere, poi le luci tornano in cantina.', 3, 'mc0104v-b'),
     sc('Poi la via torna più buia.', 'Poi la via torna com\'era. Un po\' più buia.', 3, via={'accese': 0, 'spegni': True}),
     sc('Ma qualcosa resta acceso.', 'Ma qualcosa, in ogni via, resta acceso anche a gennaio.', 3.5, 'mc0104v-c'),
     sc('Indovina cosa.', 'Indovina cosa. Scrivilo qui sotto.', 2.5, 'mc0104v-d', 'domanda'),
     sc('Giovedì te lo chiediamo.', 'Giovedì ti chiediamo una cosa sola.', 3, 'mc0104v-a', 'cta', sotto='Fai il tuo turno.')],
    [foto('mc0104v-a', 'Strings of warm Christmas lights hanging across a narrow arcaded street at dusk, light fog, old brick facades with green shutters, wet cobblestones reflecting the bulbs, 35mm f/1.8, no people'),
     foto('mc0104v-b', 'Close-up of a single warm Christmas light bulb on a string against a dark winter sky, soft bokeh of other bulbs behind, 85mm f/1.4, no people'),
     foto('mc0104v-c', 'A single warm-lit small shop window glowing in the fog under a brick arcade at night, seen from across the empty street, 35mm, no people'),
     foto('mc0104v-d', 'Warm light spilling from a small shop doorway onto wet cobblestones at night under a brick arcade, fog, seen from the street, 35mm, no people')],
    [video('mc0104v-a', 'Slow dolly forward under strings of Christmas lights across an arcaded street at dusk, light fog drifting'),
     video('mc0104v-b', 'A Christmas light bulb gently swinging in the wind, bokeh behind, very slow'),
     video('mc0104v-c', 'Fog slowly drifting past a lit shop window under an arcade at night, static camera'),
     video('mc0104v-d', 'Fog drifting through the warm light of a shop doorway at night, static camera')],
    'Mercoledì 6 gennaio a Piacenza finisce il Natale in città e le luci si spengono. Restano tre sere per guardarle bene.\n\n'
    'Ma qualcosa, in ogni via, resta acceso anche a gennaio. Secondo te cosa? Scrivilo nei commenti.\n\n'
    'Giovedì ti chiediamo una cosa sola.',
    'Piacenza, mercoledì si spengono le luci di Natale. Cosa resta acceso nella tua via? Scrivilo. #piacenza',
    'Secondo te cosa resta acceso anche a gennaio?',
    'Si chiude sulla stessa via con le luci della prima scena: «giovedì te lo chiediamo» rimanda al reel del 7.',
    'Il conto alla rovescia dell\'addio alle luci, con una domanda lasciata aperta fino a giovedì',
    'La nostalgia della fine delle feste, il giorno in cui tutti la sentono, e una domanda che chiede una parola sola: apre la serie del 7 gennaio.',
    pilastro='Stagione e comunità', da_confermare=[LUCI]))

# ── Atto 2 · giovedì 7 gennaio: le luci si spengono, le botteghe accese a dicembre restano (la campagna parte il 7/12/2026) ──────────────────────────────────────────────────────────────
V.append(reel(
    '2027-01-07', '18:30', 'Stanotte hanno spento le luci di Natale. Le botteghe no.', 'Stanotte hanno spento le luci di Natale.',
    [sc('Stanotte hanno spento le luci di Natale.', 'Stanotte hanno spento le luci di Natale.', 3, 'gancio', via={'accese': 0, 'spegni': True}),
     sc('Il centro sembra più buio.', 'Il centro sembra più buio. Più vuoto.', 2.5, 'mc0107v-a'),
     sc('Ma alle sei e mezza del mattino si accende una luce.', 'Ma alle sei e mezza del mattino, in fondo alla via, si accende una luce.', 3.5, 'mc0107v-d'),
     sc('Poi un\'altra.', 'Poi un\'altra. E un\'altra ancora.', 2.5, 'mc0107v-e'),
     sc('Sono le botteghe.', 'Sono le botteghe. Tengono accesa la via anche a gennaio.', 3.5, 'mc0107v-b'),
     sc('Qual è quella che tiene accesa la tua via?', 'Qual è quella che tiene accesa la tua via? Scrivila qui sotto.', 3.5, 'mc0107v-c', 'domanda'),
     sc('Queste hanno detto sì a dicembre.', 'Queste hanno detto sì a dicembre. E ogni settimana ne scegliamo fino a tre.', 4, sotto='Ogni settimana ne scegliamo fino a tre.', via={'accese': N, 'da': N}),
     sc('Le luci di Natale si spengono. Le botteghe no.', 'Le luci di Natale si spengono. Le botteghe restano accese.', 3.5, 'cta', sotto='Fai il tuo turno.')],
    [foto('mc0107v-a', 'An empty arcaded street in an old Emilian town at night just after the holidays, bare hooks where Christmas lights used to hang, light fog, wet cobblestones, 35mm f/2, no people'),
     foto('mc0107v-b', 'Hands raising a metal roller shutter of a small shop at dawn, warm light spilling out from inside, breath visible in the cold air, seen from behind, 35mm, no faces'),
     foto('mc0107v-c', 'A person in a winter coat seen from behind looking into a warm-lit small shop window under a brick arcade at night, fog, 50mm f/1.8, no identifiable faces'),
     foto('mc0107v-d', 'A single small shop window lighting up at dawn at the far end of an empty brick arcade, blue hour, light fog, the rest of the street still dark, 35mm, no people'),
     foto('mc0107v-e', 'Two or three small shop windows lit along a brick arcade at dawn, light fog, the other windows still dark, wet cobblestones, 35mm, no people')],
    [video('mc0107v-a', 'Slow pan along an empty arcaded street at night, fog drifting, wet cobblestones'),
     video('mc0107v-b', 'Hands slowly raising a roller shutter at dawn, warm light growing from inside'),
     video('mc0107v-c', 'Static shot from behind of a person looking into a lit shop window, fog moving slowly'),
     video('mc0107v-d', 'A shop window at the end of a dark arcade slowly lighting up at dawn, static camera'),
     video('mc0107v-e', 'Shop windows along an arcade lighting up one after the other at dawn, static camera')],
    'Stanotte a Piacenza hanno spento le luci di Natale.\n'
    'Ma in ogni via c\'è una bottega che alza la saracinesca anche a gennaio. Anche con la nebbia, anche quando entra poca gente.\n\n'
    'Qual è quella che tiene accesa la tua? Scrivi il suo nome qui sotto.\n'
    'Le vetrine che hanno detto sì a dicembre restano accese nella nostra via. Ogni settimana ne scegliamo fino a tre: se il titolare dice sì, gli regaliamo un video fatto per lui, lo pubblichiamo insieme e la sua vetrina si accende.\n\n'
    'Non è un concorso e non si vince niente: è un grazie.\n'
    'Le luci di Natale si spengono. Le botteghe restano accese.',
    'A Piacenza hanno spento le luci di Natale. Qual è la bottega che tiene accesa la tua via? Scrivila nei commenti. #piacenza #botteghepiacenza',
    'Scrivi il nome della bottega che tiene accesa la tua via.',
    'La settima scena è la stessa via della prima, senza le luci di Natale ma con le vetrine accese a dicembre. Poi la firma, e si ricomincia dalle luci che si spengono.',
    'Il manifesto: la via che si spegne e si riaccende, e la domanda a cui si risponde con un nome',
    'Chiede una cosa sola e facile: un nome. Fa sentire chi commenta dalla parte della sua città, e chi viene nominato lo riceve dal suo cliente: è il messaggio che il titolare ripubblica.',
    pilastro='Piacenza che ami', umore='caldo', bpm=78,
    primo_commento='Una bottega per commento, così le leggiamo tutte. Se sei tu il titolare, scrivici ENTRO in privato.',
    da_confermare=[LUCI, 'il tetto «fino a tre a settimana» va bene a Nicola, che contatta i titolari',
                   'la scena 7 mostra le vetrine accese a dicembre: la fase di dicembre parte il 7/12/2026 (calendario-campagna-dicembre-2026.json)']))

# ── venerdì 8 gennaio: le regole ───────────────────────────────────────────────────────────────────────
V.append(slide_pezzo(
    '2027-01-08', '18:30', 'carosello', 'Per chi arriva adesso: come si accende una bottega, in sette slide', 'Come si accende una bottega',
    [{'titolo': 'Come si accende una bottega', 'testo': 'Le regole, in sette slide. Salvale e mandale a chi ha una bottega del cuore.', 'foto': 'mc0108-a'},
     {'titolo': 'Primo: scrivi il suo nome', 'testo': 'Nei commenti dei nostri post, oppure rispondendo alla domanda nelle storie. Anche la via, se vuoi.', 'foto': None, 'via': {'accese': 0}},
     {'titolo': 'Secondo: leggiamo tutto', 'testo': 'Ogni settimana scegliamo fino a tre botteghe fra quelle che ci avete scritto.', 'foto': None, 'via': {'accese': 1, 'esempio': True}},
     {'titolo': 'Terzo: lo diciamo al titolare', 'testo': 'Gli raccontiamo che i suoi clienti l\'hanno nominato. Se dice sì, si va avanti. Se dice no, niente.', 'foto': 'mc0108-b'},
     {'titolo': 'Quarto: gli regaliamo un video', 'testo': 'Un reel fatto per la sua bottega, con le sue foto, pubblicato insieme sul suo profilo e sul nostro.', 'foto': 'mc0108-c'},
     {'titolo': 'Quinto: la sua vetrina si accende', 'testo': 'Nella nostra via disegnata. Ogni mercoledì vedi quante botteghe si sono accese.', 'foto': None, 'via': {'accese': 3, 'esempio': True}},
     {'titolo': 'Non è un concorso', 'testo': 'Non si vince niente e non si compra niente. È un grazie a chi tiene accesa la città. Fai il tuo turno.', 'foto': None}],
    [foto('mc0108-a', 'A warm-lit small shop window under a brick arcade at night in winter, fog, a hand-written chalkboard blurred and unreadable, 35mm, no people', '4:5'),
     foto('mc0108-b', 'Two people talking across a small shop counter, seen from behind one of them, warm light, shelves out of focus, 50mm f/1.8, no identifiable faces', '4:5'),
     foto('mc0108-c', 'Hands holding a smartphone vertically inside a cozy small shop, the screen glowing but unreadable, shelves blurred behind, 50mm, no faces', '4:5')],
    'Per chi arriva adesso: come si accende una bottega, in sette passi. Salva il post.\n\n'
    'Scrivi il nome della bottega che tiene accesa la tua via. Ogni settimana ne scegliamo fino a tre, lo diciamo al titolare e, se dice sì, gli regaliamo un video fatto per lui.\n\n'
    'Non è un concorso: non si vince niente. È il nostro modo di dire grazie a chi tiene viva Piacenza anche a gennaio.',
    'Come funziona «Piacenza resta accesa»: scrivi la tua bottega nei commenti, ogni settimana ne accendiamo fino a tre. #piacenza',
    'Salva il post e scrivi la tua bottega nei commenti', 'Piacenza che ami', 'salvataggi',
    primo_commento='Le regole complete sono qui sopra. Domande? Scrivile qui.',
    da_confermare=['legale: che il regalo del video a una bottega scelta fra le segnalate resti fuori dalle regole dei concorsi a premio (chi nomina non riceve niente)']))

# ── sabato 9 gennaio: Pane Quotidiano. DAL 3/12/2026 È IN RISERVA: si accende il 10 dicembre, il 9 gennaio esce il fornaio ───────────────────
V.append(reel(
    '2027-01-09', '11:30', 'ACCESA n. 1: la prima la accendiamo noi, Pane Quotidiano', 'La prima vetrina la accendiamo noi.',
    [sc('La prima vetrina la accendiamo noi.', 'La prima vetrina di gennaio la accendiamo noi.', 3, 'gancio', via={'accese': 1}),
     sc('Pane Quotidiano.', 'Pane Quotidiano. La prima bottega entrata su MyCity.', 3.5, None),
     sc('Biologico dal 1976.', 'Biologico dal millenovecentosettantasei.', 2.5, 'mc0109v-a'),
     sc('Sul sito: kefir di capra, hummus, pesto.', 'Sul sito trovi il kefir di capra, l\'hummus, il pesto.', 3.5, None),
     sc('Perché la accendiamo?', 'Perché ci ha creduto per prima, quando la via era ancora buia.', 3.5, via={'accese': 1, 'da': 1}),
     sc('Ritiro gratis, o consegna da 3 €.', 'Ordini su MyCity. Ritiro gratis in bottega, o consegna da tre euro.', 4, 'mc0109v-b'),
     sc('La prossima la scegli tu.', 'La prossima la scegli tu. Scrivi il nome della tua bottega.', 3.5, 'cta', sotto='Fai il tuo turno.', via={'accese': 1, 'da': 1})],
    [foto('mc0109v-a', 'Rustic wooden shelves with glass jars of honey and organic preserves in warm morning light, linen cloth, a loaf of bread, 50mm f/2, atmosphere only, not a real shop, no people'),
     foto('mc0109v-b', 'A paper shopping bag with a fresh loaf of bread placed on a doorstep of an old Emilian building in soft winter morning light, 35mm, no people')],
    [video('mc0109v-a', 'Slow push-in on wooden shelves with honey jars in warm morning light'),
     video('mc0109v-b', 'A paper bag with bread on a doorstep, soft light changing slowly, static camera')],
    'La prima vetrina di gennaio la accendiamo noi: Pane Quotidiano, la prima bottega entrata su MyCity.\n\n'
    'Biologico dal 1976. Sul sito trovi kefir di capra, hummus e pesto: ritiro in bottega gratis, oppure consegna a casa da 3 €, nella fascia oraria che scegli tu.\n\n'
    'La prossima la scegli tu: scrivi nei commenti la bottega che tiene accesa la tua via.',
    'La prima bottega accesa di Piacenza: Pane Quotidiano, biologico dal 1976. La prossima la scegli tu. #piacenza #spesaadomiciliopiacenza',
    'Scrivi la prossima bottega da accendere.',
    'Si chiude sulla stessa vetrina accesa della prima scena: la via ha una luce, la prossima la decide chi guarda.',
    'Benvenuto in bottega: la prima vetrina accesa, con le pagine vere del sito',
    'È la prova che la promessa del 7 gennaio è vera: una vetrina si accende davvero. Se il titolare lo ripubblica, lo vedono i suoi clienti.',
    pilastro='Dietro la saracinesca', obiettivo='visite al sito', umore='caldo', bpm=88,
    link=utm('mc-2027-01-09-feed', PQ), primo_commento=f'La bottega su MyCity: {utm("mc-2027-01-09-feed", PQ).replace("instagram", "facebook")}',
    da_confermare=[CONSENSO_PQ, '«biologico dal 1976»: il dato viene dal calendario di dicembre, da confermare col titolare',
                   'se il titolare non dice sì entro il 7/1, esce la riserva «Mestieri accesi: il fornaio» (gennaio-riserve.json)',
                   'meglio 4-6 foto vere della bottega scattate da Nicola: sostituiscono le foto AI senza toccare i testi', 'consegna «da 3 €»: 3 € per una bottega con almeno 10 € di spesa; più botteghe o spese più piccole costano 1 € in più ciascuna (registro dei fatti, consegna.promessa)']))

# ── domenica 10 gennaio: il gioco della via ────────────────────────────────────────────────────────────
V.append(reel(
    '2027-01-10', '11:30', 'Il gioco della via: tu scrivi la via, gli altri rispondono con la bottega', 'Dimmi la via dove passi ogni mattina.',
    [sc('Dimmi la via dove passi ogni mattina.', 'Dimmi la via dove passi ogni mattina.', 3, 'mc0110v-a', 'gancio'),
     sc('Gli altri ti dicono che bottega ci trovi.', 'Gli altri ti dicono che bottega ci trovi.', 2.5, 'mc0110v-b'),
     sc('Il gioco è semplice.', 'Il gioco è semplice.', 2, via={'accese': N, 'da': N}),
     sc('Tu scrivi la via nei commenti.', 'Tu scrivi la via nei commenti.', 2.5, 'mc0110v-d'),
     sc('Chi ci passa risponde con la sua bottega.', 'Chi ci passa ogni giorno risponde con la sua bottega.', 3.5, via={'accese': N}),
     sc('Il fornaio. La merceria. Il bar dove ti conoscono.', 'Il fornaio. La merceria. Il bar dove ti conoscono.', 3.5, 'mc0110v-c'),
     sc('Le leggiamo tutte.', 'Le leggiamo tutte, e ogni settimana ne accendiamo fino a tre.', 3.5, 'mc0110v-e'),
     sc('Allora: la tua via?', 'Allora: che via fai ogni mattina? Comincia tu.', 3, 'mc0110v-a', 'domanda')],
    [foto('mc0110v-a', 'Morning view along a long brick arcade in an old Emilian town, soft winter fog, warm shop lights on the ground floor, a cyclist far away seen from behind, 35mm f/2'),
     foto('mc0110v-b', 'A corner of two old narrow streets with brick arcades and green shutters in pale winter morning light, no people, 28mm'),
     foto('mc0110v-c', 'Close-up of a small café counter early in the morning, two espresso cups and a sugar bowl, warm light, blurred shelves behind, hands of a barista only, 50mm f/1.8'),
     foto('mc0110v-d', 'Hands typing on a smartphone under a brick arcade in the morning, screen glowing but unreadable, winter gloves on the other hand, 50mm f/1.8, no faces'),
     foto('mc0110v-e', 'A smartphone on a café table showing a long blurred list of comments, unreadable, espresso cup beside it, warm morning light, 50mm, no faces')],
    [video('mc0110v-a', 'Slow walk-forward shot along a brick arcade in morning fog, warm shop lights'),
     video('mc0110v-b', 'Static shot of a street corner with fog slowly lifting'),
     video('mc0110v-c', 'Hands placing an espresso cup on a café counter, steam rising, close-up'),
     video('mc0110v-d', 'Thumbs typing slowly on a phone under an arcade, close-up'),
     video('mc0110v-e', 'A phone screen slowly scrolling a blurred list next to an espresso cup, static')],
    'Facciamo un gioco. Scrivi qui sotto la via dove passi ogni mattina, solo il nome della via.\n'
    'Chi ci passa anche lui risponde con la bottega che la tiene accesa: il fornaio, la merceria, il bar dove ti chiamano per nome.\n\n'
    'Le leggiamo tutte. Ogni settimana ne accendiamo fino a tre. Comincia tu.',
    'Gioco per chi vive a Piacenza: scrivi la via dove passi ogni mattina, gli altri rispondono con la bottega. #piacenza #botteghepiacenza',
    'Scrivi la via dove passi ogni mattina.',
    'L\'ultima scena torna sulla stessa via della prima, con la stessa domanda: il gioco ricomincia nei commenti.',
    'Il gioco dei commenti: una parola tua, una risposta degli altri',
    'Si risponde con una parola sola e poi si risponde agli altri: i commenti fanno i commenti, e ogni risposta è un nome di bottega.',
    pilastro='Piacenza che ami', umore='energico', bpm=104,
    primo_commento='Solo la via, niente numero civico. Poi rispondi a chi ha scritto la tua: che bottega ci trovi?',
    da_confermare=['nei commenti si chiede solo la via di passaggio, mai l\'indirizzo di casa: se qualcuno scrive un indirizzo completo, si nasconde il commento']))

# ── mercoledì 13, 20, 27 gennaio: la via accesa, settimana per settimana ──────────────────────────────
PIU = ('Ogni vetrina accesa è una bottega che ha detto sì. La prima l\'abbiamo scelta noi, le altre le avete nominate voi. '
       'La prossima la scegli tu.')
UNA = 'La prima luce è accesa: l\'abbiamo scelta noi. Le prossime partono dai nomi che scrivete voi.'
for giorno, n in [('2027-01-13', 13), ('2027-01-20', 20), ('2027-01-27', 27)]:
    V.append(slide_pezzo(
        giorno, '18:30', 'post', f'La via accesa: {n} gennaio', f'La via accesa: {n} gennaio',
        [{'titolo': f'La via accesa: {n} gennaio', 'testo': (UNA if N <= 1 else PIU), 'foto': None, 'via': {'accese': N}}],
        [],
        f'La nostra via, al {n} gennaio.\n'
        + ('Per ora la vetrina accesa è una: la prima, che abbiamo scelto noi. Le prossime partono dai nomi che scrivete voi.\n\n' if N <= 1 else
           'Ogni vetrina accesa è una bottega che ha detto sì: la prima l\'abbiamo scelta noi, le altre le avete nominate voi. I loro nomi sono sulle tende.\n\n')
        + 'Manca la tua bottega? Scrivila nei commenti: la prossima la scegli tu.',
        f'La via di «Piacenza resta accesa» al {n} gennaio: le botteghe accese finora. Manca la tua? #piacenza',
        'Scrivi la prossima bottega nei commenti', 'Piacenza che ami', 'commenti',
        da_confermare=[f'testo della slide se le vetrine accese sono più di una: «{PIU}»; con una sola: «{UNA}»',
                       'se non se n\'è accesa nessuna, il post non esce: al suo posto una storia «La via è ancora buia: scrivi il nome della tua bottega»']))

# ── giovedì 14 gennaio: una bottega chiude (riscritto dal collaudo del 3/12: il pezzo «Immagina» è fermato) ──
V.append(reel(
    '2027-01-14', '18:30', 'Una bottega chiude. Te ne accorgi dopo.', 'Una bottega chiude. Te ne accorgi dopo.',
    [sc('Una bottega chiude. Te ne accorgi dopo.', 'Una bottega chiude. E te ne accorgi solo dopo.', 2.5, 'mc0114v-a', 'gancio'),
     sc('Quando passi e la vetrina è buia.', 'Quando passi, e la vetrina è buia.', 3, 'mc0114v-b'),
     sc('Quando la cerchi e non c\'è più.', 'Quando il pane, il filo, le chiavi, li vai a cercare altrove.', 3, 'mc0114v-c'),
     sc('Prima c\'era una luce. E un nome.', 'Prima, ogni sera, lì c\'era una luce accesa. E un nome.', 3, 'mc0114v-d'),
     sc('Scrivi qui sotto la bottega e la via.', 'Quel nome lo sai tu. Scrivilo qui sotto, con la via.', 3.5, 'mc0114v-e', 'domanda', sotto='Solo la via: niente numero civico.'),
     sc('Ne scegliamo fino a tre a settimana.', 'Ogni settimana ne scegliamo fino a tre, e lo diciamo al titolare.', 3, 'mc0114v-f'),
     sc('Scrivilo adesso. Non dopo.', 'Scrivilo adesso. Non dopo.', 2.5, 'cta', sotto='Fai il tuo turno.')],
    [foto('mc0114v-a', 'A metal roller shutter pulled down in the evening on a small shop under a brick arcade, cold blue light, empty street, 35mm, no people, no readable signs'),
     foto('mc0114v-b', 'A dark empty shop window seen from the street at dusk under a brick arcade, reflections of street lamps on the glass, 35mm, no people'),
     foto('mc0114v-c', 'A hand holding a small paper bag walking along a winter street, seen from behind at hip height, brick arcade, 50mm, no faces'),
     foto('mc0114v-d', 'A warm-lit small shop window at night seen from across an empty arcaded street, light fog, 35mm, no people'),
     foto('mc0114v-e', 'Close-up of the same kind of warm-lit small shop window at night, glass reflections, shelves blurred inside, 50mm f/1.8, no people, no readable text'),
     foto('mc0114v-f', 'A shop awning under a brick arcade at night with warm light spilling below it, light fog, 35mm, no people, no readable text')],
    [video('mc0114v-a', 'Static shot of a closed roller shutter at dusk, a passer-by blurred far away'),
     video('mc0114v-b', 'Slow pan past a dark empty shop window at dusk, reflections moving'),
     video('mc0114v-c', 'A hand with a paper bag walking away along an arcade, from behind'),
     video('mc0114v-d', 'Fog drifting slowly in front of a warm shop window at night, static camera'),
     video('mc0114v-e', 'Slow push-in on a warm shop window at night'),
     video('mc0114v-f', 'Warm light under a shop awning at night, fog moving slowly, static camera')],
    'Una bottega chiude e te ne accorgi solo dopo: quando passi e la vetrina è buia.\n'
    'Prima di allora, ogni sera, c\'era una luce accesa. Quella luce ha un nome, e lo sai tu.\n\n'
    'Scrivi qui sotto la bottega e la via (solo la via, niente numero civico). Ogni settimana ne scegliamo fino a tre e lo diciamo al titolare.\n\n'
    'Non è un concorso: non si vince niente. Si tiene accesa la via.',
    'Una bottega chiude e te ne accorgi solo dopo. Qual è quella che non vuoi veder chiudere a Piacenza? Scrivila nei commenti. #piacenza #botteghepiacenza',
    'Scrivi qui sotto la bottega che tiene accesa la tua via.',
    '«Non dopo» risponde a «te ne accorgi dopo» della prima scena: chi riguarda riparte dalla saracinesca abbassata.',
    'La perdita che non si vede finché non c\'è più',
    'Fa sentire la mancanza prima che succeda: chi guarda pensa a una bottega precisa e scrive il suo nome. Parla solo ai cittadini: il messaggio ai titolari resta nel reel del 18.',
    pilastro='Piacenza che ami', umore='calmo', bpm=72,
    primo_commento='Solo il nome della bottega e la via, niente numero civico. Le leggiamo tutte.',
    da_confermare=['foto create con l\'AI: etichetta AI accesa']))

# ── domenica 17 gennaio: nebbia ────────────────────────────────────────────────────────────────────────
V.append(reel(
    '2027-01-17', '11:30', 'Nebbia: le vetrine accese si vedono da lontano. La ami o la odi?', 'A gennaio Piacenza si riconosce dalla nebbia.',
    [sc('A gennaio Piacenza si riconosce dalla nebbia.', 'A gennaio Piacenza si riconosce dalla nebbia.', 3, 'mc0117v-a', 'gancio'),
     sc('Non vedi la fine della via.', 'Non vedi la fine della via. A volte nemmeno il portico di fronte.', 4, 'mc0117v-b'),
     sc('Però le vetrine sì.', 'Però le vetrine accese si vedono da lontano.', 3, via={'accese': N}),
     sc('Sono i fari della città.', 'Sono i fari della città. Ti dicono: siamo aperti.', 3, 'mc0117v-c'),
     sc('C\'è chi la odia.', 'C\'è chi la odia. E chi, senza nebbia, non si sente a casa.', 3.5, 'mc0117v-d'),
     sc('Nebbia: la ami o la odi?', 'E tu? La nebbia, la ami o la odi? Una parola sola.', 3, 'mc0117v-a', 'domanda'),
     sc('E la vetrina che vedi da lontano?', 'E la vetrina che vedi accesa nella nebbia, qual è? Scrivila.', 3.5, 'cta', sotto='Fai il tuo turno.', via={'accese': 4, 'da': 3})],
    [foto('mc0117v-a', 'Very thick fog in a long brick arcade of an old Emilian town in the morning, street lamps glowing as soft halos, nothing visible at the end of the street, 35mm, no people'),
     foto('mc0117v-b', 'Dense fog over an empty street with old facades barely visible, a single lamp halo, cold grey light, 28mm, no people'),
     foto('mc0117v-c', 'A warm-lit shop window glowing through thick fog, a cyclist passing far away seen from behind as a silhouette, 50mm f/1.8, no identifiable faces'),
     foto('mc0117v-d', 'A person in a scarf seen from behind walking into thick fog under a brick arcade, warm windows on the side, 35mm, no identifiable faces')],
    [video('mc0117v-a', 'Slow forward drift into thick fog under a brick arcade, lamp halos'),
     video('mc0117v-b', 'Fog rolling slowly across an empty street, static camera'),
     video('mc0117v-c', 'A cyclist silhouette crossing slowly in front of a lit shop window in fog'),
     video('mc0117v-d', 'A person from behind walking slowly away into the fog under an arcade')],
    'A gennaio Piacenza si riconosce dalla nebbia. Non vedi la fine della via, a volte nemmeno il portico di fronte.\n'
    'Però le vetrine accese si vedono da lontano: sono i fari della città.\n\n'
    'La nebbia, la ami o la odi? Una parola sola nei commenti.\n'
    'E la vetrina che vedi accesa nella nebbia, qual è? Scrivila: ogni settimana ne accendiamo fino a tre.',
    'Nebbia a Piacenza: la ami o la odi? E la vetrina che vedi da lontano, qual è? #piacenza #nebbia',
    'La nebbia: la ami o la odi? E qual è la vetrina che vedi da lontano?',
    'La domanda della sesta scena riporta alla nebbia della prima: si guarda di nuovo per vedere le vetrine accendersi.',
    'La domanda che divide, con la città come protagonista',
    'Si risponde con una parola, «amo» o «odio», e si gira a chi la pensa al contrario. Poi la seconda domanda porta i nomi delle botteghe.',
    pilastro='Piacenza che ami', umore='calmo', bpm=72,
    hashtag=['#piacenza', '#PiacenzaRestaAccesa', '#nebbia', '#botteghepiacenza']))

# ── giovedì 21 gennaio: la sveglia ─────────────────────────────────────────────────────────────────────
V.append(reel(
    '2027-01-21', '18:30', 'Dietro ogni vetrina accesa c\'è una sveglia', 'Dietro ogni vetrina accesa c\'è una sveglia.',
    [sc('Dietro ogni vetrina accesa c\'è una sveglia.', 'Dietro ogni vetrina accesa c\'è una sveglia.', 3, 'mc0121v-a', 'gancio'),
     sc('Suona quando fuori è ancora notte.', 'Suona quando fuori è ancora notte, e fa freddo.', 3, 'mc0121v-b'),
     sc('Il forno si accende prima della città.', 'Il forno si accende prima della città.', 2.5, 'mc0121v-c'),
     sc('La saracinesca sale prima del tuo caffè.', 'La saracinesca sale prima del tuo caffè.', 2.5, via={'accese': N}),
     sc('Si abbassa quando sei già a casa.', 'E si abbassa la sera, quando tu sei già a casa.', 3, 'mc0121v-d'),
     sc('Ogni giorno. Anche a gennaio.', 'Ogni giorno. Anche a gennaio, anche con la nebbia.', 3, 'mc0121v-e'),
     sc('A che ora suona la tua sveglia?', 'A che ora suona la tua sveglia? Scrivilo qui sotto.', 3, 'mc0121v-a', 'domanda'),
     sc('E chi si alza prima di te?', 'E scrivi la bottega che si alza prima di te.', 3, 'cta', sotto='Fai il tuo turno.', via={'accese': 5, 'da': 4})],
    [foto('mc0121v-a', 'An old mechanical alarm clock on a wooden nightstand in a dark bedroom before dawn, the clock face softly lit and unreadable, cold blue light from the window, 50mm f/1.8, no people'),
     foto('mc0121v-b', 'Hands buttoning a heavy winter coat by a front door in the dark, a bunch of keys on a hook, warm small lamp, 50mm, no faces'),
     foto('mc0121v-c', 'The warm orange glow of a bakery oven in the dark early morning, hands of a baker shaping dough on a floured wooden table, 35mm, no faces'),
     foto('mc0121v-d', 'A metal roller shutter half-lowered at night with a strip of warm light underneath, empty wet street, 35mm, no people'),
     foto('mc0121v-e', 'A small shop window lit in thick morning fog under a brick arcade, a bicycle leaning outside, 35mm, no people')],
    [video('mc0121v-a', 'Static shot of an alarm clock on a nightstand before dawn, curtains moving slightly'),
     video('mc0121v-b', 'Hands buttoning a coat in the dark by a door, slow'),
     video('mc0121v-c', 'Hands kneading dough by the glow of an oven, slow motion'),
     video('mc0121v-d', 'A roller shutter slowly closing with warm light underneath, night'),
     video('mc0121v-e', 'Fog drifting past a lit shop window and a parked bicycle, static camera')],
    'Dietro ogni vetrina accesa c\'è una sveglia che suona quando fuori è ancora notte.\n'
    'La saracinesca sale prima del tuo caffè e si abbassa quando sei già a casa. Ogni giorno, anche a gennaio.\n\n'
    'A che ora suona la tua sveglia? E qual è la bottega che si alza prima di te? Scrivila nei commenti.',
    'A che ora suona la sveglia di chi apre bottega a Piacenza? E la tua? #piacenza #botteghepiacenza',
    'A che ora suona la tua sveglia? E qual è la bottega che si alza prima di te?',
    'L\'ultima domanda riporta alla sveglia della prima scena.',
    'La giornata di chi alza la saracinesca, raccontata dalla sveglia',
    'Ognuno risponde con la sua ora e confronta: un commento facile. Il titolare si riconosce e lo ripubblica.',
    pilastro='Dietro la saracinesca', umore='calmo', bpm=76))

# ── domenica 24 gennaio: il negozio che ti conosce da bambino ─────────────────────────────────────────
V.append(reel(
    '2027-01-24', '11:30', 'C\'è un negozio che ti conosce da quando eri bambino', 'C\'è un negozio che ti conosce da bambino.',
    [sc('C\'è un negozio che ti conosce da bambino.', 'C\'è un negozio che ti conosce da quando eri bambino.', 3.5, 'mc0124v-a', 'gancio'),
     sc('Sa come ti chiami.', 'Sa come ti chiami. Sa cosa prendi.', 2.5, 'mc0124v-b'),
     sc('Ti ha visto con lo zaino di scuola.', 'Ti ha visto passare con lo zaino di scuola.', 3, 'mc0124v-c'),
     sc('Poi tornare. Poi coi tuoi figli.', 'Poi ti ha visto tornare. Poi passare coi tuoi figli.', 3.5, 'mc0124v-d'),
     sc('È ancora lì. Con la luce accesa.', 'È ancora lì. Con la luce accesa.', 2.5, via={'accese': N}),
     sc('Qual è il tuo?', 'Qual è il tuo? Scrivi il suo nome qui sotto.', 3, 'mc0124v-a', 'domanda', sotto='Scrivi il suo nome.'),
     sc('Se lo scegliamo, glielo diciamo noi.', 'Ogni settimana ne scegliamo fino a tre. E glielo diciamo noi.', 3.5, 'cta', sotto='Fai il tuo turno.')],
    [foto('mc0124v-a', 'A small child\'s hand holding an adult\'s hand in front of a wooden shop counter, seen from low behind, warm light, jars on the counter blurred, 35mm, no faces'),
     foto('mc0124v-b', 'Hands handing a paper bag across a wooden shop counter, warm light, shelves blurred behind, 50mm f/1.8, no faces'),
     foto('mc0124v-c', 'A child\'s school backpack and a small scarf by the glass door of an old shop in winter light, 35mm, no people'),
     foto('mc0124v-d', 'An empty baby stroller parked under a brick arcade in front of a warm shop window, morning light, 35mm, no people')],
    [video('mc0124v-a', 'Slow push-in on a child\'s hand holding an adult hand at a shop counter, from behind'),
     video('mc0124v-b', 'Hands passing a paper bag across a counter, slow motion'),
     video('mc0124v-c', 'Light changing slowly on a backpack by a shop door, static'),
     video('mc0124v-d', 'Static shot of a stroller under an arcade, passers-by blurred far away')],
    'C\'è un negozio che ti conosce da quando eri bambino. Sa come ti chiami e cosa prendi.\n'
    'Ti ha visto passare con lo zaino di scuola, poi tornare, poi passare coi tuoi figli. È ancora lì, con la luce accesa.\n\n'
    'Qual è il tuo? Scrivi il suo nome qui sotto: ogni settimana ne scegliamo fino a tre, e glielo diciamo noi. Mandalo a chi ci veniva con te.',
    'Il negozio di Piacenza che ti conosce da quando eri bambino: qual è il tuo? Scrivilo nei commenti. #piacenza',
    'Qual è il negozio che ti conosce da quando eri bambino?',
    'La domanda della sesta scena torna sulla mano del bambino della prima.',
    'La storia di una vita in sette scene, che finisce con un nome',
    'Si manda a chi c\'era (fratelli, genitori, amici di scuola): un invio in privato. E il nome nei commenti è proprio la nomination.',
    pilastro='Piacenza che ami', umore='caldo', bpm=80))

# ── giovedì 28 gennaio: la via che avete acceso ────────────────────────────────────────────────────────
V.append(reel(
    '2027-01-28', '18:30', 'La via che abbiamo acceso insieme: il finale', 'Il 7 dicembre questa via era buia.',
    [sc('Il 7 dicembre questa via era buia.', 'Il sette dicembre questa via era buia.', 3, 'gancio', via={'accese': 0, 'natale': True}),
     sc('Poi avete cominciato a scrivere.', 'Poi avete cominciato a scrivere dei nomi.', 3, 'mc0128v-c'),
     sc('Una bottega per ogni via.', 'Una bottega per ogni via. Un nome per ogni ricordo.', 3, 'mc0128v-d'),
     sc('Siamo andati a dirlo ai titolari.', 'E noi siamo andati a dirlo ai titolari.', 3, 'mc0128v-a'),
     sc('La via che abbiamo acceso insieme.', 'Questa è la via che abbiamo acceso insieme.', 3.5, via={'accese': N}),
     sc('Gennaio finisce. Il turno no.', 'Gennaio finisce. Il turno no.', 2.5, 'mc0128v-b'),
     sc('Manca la tua bottega?', 'Manca la tua bottega? Scrivila qui sotto.', 3, 'cta', sotto='Fai il tuo turno.')],
    [foto('mc0128v-c', 'Hands typing on a smartphone at night in a cozy kitchen, the screen glowing but unreadable, a cup of tea beside it, warm lamp, 50mm, no faces'),
     foto('mc0128v-d', 'A row of different small shop doors under a brick arcade in the morning, each slightly different, warm light, no readable signs, 35mm, no people'),
     foto('mc0128v-a', 'A hand knocking gently on the glass door of a small warm-lit shop in the morning, seen from behind, fog outside, 50mm, no faces'),
     foto('mc0128v-b', 'A winter morning street under brick arcades with a few warm-lit shop windows, a few people far away seen from behind, light fog, 35mm, no identifiable faces')],
    [video('mc0128v-c', 'Thumbs typing slowly on a phone at night, close-up'),
     video('mc0128v-d', 'Slow pan along a row of shop doors under an arcade in the morning'),
     video('mc0128v-a', 'A hand knocking on a shop glass door, slow, from behind'),
     video('mc0128v-b', 'Slow pan along an arcade street with lit shop windows in the morning fog')],
    'Il 7 dicembre questa via era buia. Poi avete cominciato a scrivere dei nomi, e noi siamo andati a dirlo ai titolari.\n'
    'Questa è la via che abbiamo acceso insieme: ogni vetrina è una bottega di Piacenza che ha detto sì.\n\n'
    'Gennaio finisce, il turno no. Manca la tua bottega? Scrivila qui sotto.',
    'La via delle botteghe che abbiamo acceso insieme a Piacenza, da dicembre a gennaio. Manca la tua? #piacenza #botteghepiacenza',
    'Manca la tua bottega? Scrivila qui sotto.',
    'L\'ultima scena è la via accesa che risponde alla via buia della prima, quella del lancio del 7 dicembre.',
    'Il finale: la stessa via del lancio, con le botteghe che hanno detto sì',
    'Chi ha nominato una bottega cerca la sua vetrina e lo manda a chi l\'ha nominata con lui; le botteghe accese lo ripubblicano.',
    pilastro='Stagione e comunità', umore='caldo', bpm=80,
    da_confermare=['«Siamo andati a dirlo ai titolari» è vero solo se Nicola ha contattato quelli scelti: se no, la frase diventa «L\'abbiamo detto ai titolari»',
                   'la campagna continua a febbraio? Se no, la scena 6 diventa «Gennaio finisce. Le botteghe restano.» (lo decide Nicola, card della campagna)']))

# ── sabato 30 gennaio: l'album delle botteghe accese ───────────────────────────────────────────────────
V.append(slide_pezzo(
    '2027-01-30', '11:30', 'carosello', 'Le botteghe accese di gennaio: grazie', 'Grazie, Piacenza',
    [{'titolo': 'Grazie, Piacenza', 'testo': 'A gennaio avete tenuto accesa la città, un nome alla volta.', 'foto': None, 'via': {'accese': N}},
     {'titolo': 'Grazie a chi ha scritto un nome', 'testo': 'Una bottega, una via, un ricordo: li abbiamo letti tutti.', 'foto': 'mc0130-a'},
     {'titolo': 'Grazie a chi ha detto sì', 'testo': ('A chi ci ha aperto la porta per primo, e ha acceso la sua vetrina con noi.' if N <= 1 else 'Ai titolari che ci hanno aperto la porta e hanno acceso la loro vetrina con noi.'), 'foto': 'mc0130-b'},
     {'titolo': 'Grazie a chi alza la saracinesca', 'testo': 'Anche a gennaio, anche con la nebbia, anche quando entra poca gente.', 'foto': 'mc0130-c'},
     {'titolo': 'E adesso?', 'testo': 'Passa a trovarle. Saluta per nome. È così che si fa il turno.', 'foto': None, 'via': {'accese': N}},
     {'titolo': 'Le luci di Natale si spengono', 'testo': 'Le botteghe restano accese. Salva il post e mandalo a chi ha nominato con te.', 'foto': None}],
    [foto('mc0130-a', 'Hands writing on a smartphone in a cozy kitchen at night, warm lamp, the screen unreadable, a cup of tea, 50mm, no faces', '4:5'),
     foto('mc0130-b', 'An open glass shop door with a small bell, warm light inside, seen from the street in the morning, 35mm, no people', '4:5'),
     foto('mc0130-c', 'A metal roller shutter half raised at dawn in fog, warm light from inside, under a brick arcade, 35mm, no people', '4:5')],
    'Grazie, Piacenza. A gennaio avete tenuto accesa la città, un nome alla volta.\n\n'
    'Grazie a chi ha scritto, a chi ha detto sì e a chi alza la saracinesca anche quando entra poca gente.\n'
    'Adesso passa a trovarle e saluta per nome: è così che si fa il turno.',
    'Grazie Piacenza: le botteghe che avete acceso a gennaio. Passa a trovarle. #piacenza #botteghepiacenza',
    'Salva il post e mandalo a chi ha nominato con te', 'Stagione e comunità', 'condivisioni',
    da_confermare=['se almeno due botteghe hanno detto sì, questo carosello diventa l\'album: una slide per bottega con le sue foto vere e il suo nome, pubblicato insieme a fino a cinque botteghe (collaboratori del post); i nomi solo con il consenso scritto',
                   'con più di una bottega accesa, la slide 3 dice «Ai titolari che ci hanno aperto la porta e hanno acceso la loro vetrina con noi.»']))

# ── domenica 31 gennaio: gennaio è finito ──────────────────────────────────────────────────────────────
V.append(reel(
    '2027-01-31', '11:30', 'Gennaio è finito. Le vetrine no.', 'Gennaio è finito.',
    [sc('Gennaio è finito.', 'Gennaio è finito.', 2, 'mc0131v-a', 'gancio'),
     sc('Le luci di Natale sono in cantina.', 'Le luci di Natale sono in cantina da tre settimane.', 3, 'mc0131v-b'),
     sc('Le vetrine invece sono ancora lì.', 'Le vetrine invece sono ancora lì. Accese.', 3, via={'accese': N}),
     sc('Domattina, alle sei e mezza…', 'Domattina, alle sei e mezza, ne vedrai accendere una.', 3.5, 'mc0131v-e'),
     sc('Entra. Saluta per nome.', 'Entra. Saluta per nome. È così che si fa il turno.', 3, 'mc0131v-c'),
     sc('La spesa che tiene viva la città.', 'La spesa che tiene viva la città.', 2.5, 'mc0131v-d'),
     sc('Stanotte non si spegne niente.', 'Stanotte non si spegne niente. Ci vediamo domattina.', 3.5, 'cta', sotto='Fai il tuo turno.', via={'accese': 6, 'da': 5})],
    [foto('mc0131v-a', 'Early morning in an old Emilian town, fog slowly lifting over a brick arcade, warm shop windows glowing, 35mm, no people'),
     foto('mc0131v-b', 'Cardboard boxes with coiled Christmas string lights stored on a shelf in a cellar, a single warm bulb, 50mm, no people'),
     foto('mc0131v-c', 'A hand pushing open the glass door of a small warm-lit shop, a little bell above the door, seen from behind, 35mm, no faces'),
     foto('mc0131v-d', 'A paper bag with fresh bread and vegetables in the front basket of a bicycle parked under an arcade in soft morning light, 35mm, no people'),
     foto('mc0131v-e', 'A single small shop window lighting up at dawn under a brick arcade, blue hour, light fog, the street still empty, 35mm, no people')],
    [video('mc0131v-a', 'Fog slowly lifting over an arcade street at dawn, static camera'),
     video('mc0131v-b', 'Slow push-in on boxes of Christmas lights in a cellar'),
     video('mc0131v-c', 'A hand pushing a shop door open, bell moving, from behind'),
     video('mc0131v-d', 'A bicycle basket with a paper bag, light shifting slowly, static'),
     video('mc0131v-e', 'A shop window slowly lighting up at dawn under an arcade, static camera')],
    'Gennaio è finito. Le luci di Natale sono in cantina da tre settimane, le vetrine invece sono ancora lì, accese.\n'
    'Domattina, alle sei e mezza, ne vedrai accendere una. Entra e saluta per nome: è così che si fa il turno.\n\n'
    'Le botteghe di Piacenza le trovi anche su MyCity: ritiro gratis in bottega, oppure consegna a casa da 3 €.',
    'Gennaio è finito, le botteghe di Piacenza restano accese. Le trovi anche su MyCity. #piacenza #spesaadomiciliopiacenza',
    'Entra in una bottega e saluta per nome.',
    'L\'ultima frase risponde alla prima del 7 gennaio («stanotte hanno spento le luci»): la campagna si chiude dove era cominciata.',
    'La chiusura che torna all\'inizio della campagna',
    'Chiude il racconto di un mese con una frase da ripetere; chi ha seguito la campagna lo riconosce e lo gira.',
    pilastro='Piacenza che ami', obiettivo='visite al sito', umore='caldo', bpm=80,
    link=utm('mc-2027-01-31-feed'), primo_commento='Le botteghe su MyCity: ' + utm('mc-2027-01-31-feed').replace('instagram', 'facebook')))

# piccole correzioni di forma: le scene col disegno non hanno foto; lo «stile» passato al posto della foto
for v in V:
    for s in v.get('scene', []):
        if s.get('foto') in ('gancio', 'cta', 'domanda'):
            s['stile'], s['foto'] = s['foto'], None
    usate = {s.get('foto') for s in v.get('scene', [])} | {s.get('foto') for s in v.get('slide', [])}
    v['foto_ai'] = [f for f in v['foto_ai'] if f['id'] in usate]
    if 'video_ai' in v:
        v['video_ai'] = [x for x in v['video_ai'] if x['id'] in usate]
    v['etichetta_ai'] = bool(v['foto_ai']) or any(s.get('voce') for s in v.get('scene', []))
    vie = [x['via'] for x in v.get('scene', []) + v.get('slide', []) if x.get('via')]
    if any(w.get('accese', 0) > 0 and not w.get('esempio') for w in vie) and CONTA not in v['da_confermare']:
        v['da_confermare'].append(CONTA)

# La campagna parte il 7/12/2026 (Nicola, 3/12 23:48) e Pane Quotidiano si accende il 10 dicembre: il suo reel del 9/1
# («La prima vetrina la accendiamo noi») non è più vero. Va in riserva, non si cancella; il 9/1 esce il fornaio (pezzi-content-mycity.py).
RIS = [v for v in V if v['id'] == 'mc-2027-01-09-feed']
V = [v for v in V if v['id'] != 'mc-2027-01-09-feed']
for v in RIS:
    v['da_confermare'].insert(0, 'In riserva dal 3/12/2026: la campagna parte il 7 dicembre e Pane Quotidiano si accende il 10 dicembre, quindi «la prima vetrina di gennaio» non è più vera. Si usa solo se la fase di dicembre salta')
with open(OUT, 'w', encoding='utf-8') as f:
    json.dump(V, f, ensure_ascii=False, indent=1)
with open(os.path.join(QUI, '..', '..', 'mycity', 'gennaio-riserve.json'), 'w', encoding='utf-8') as f:
    json.dump(RIS, f, ensure_ascii=False, indent=1)
print(f'{len(V)} pezzi → {os.path.relpath(OUT)} · {len(RIS)} in riserva')
