#!/usr/bin/env python3
# Genera i pezzi "content" di gennaio 2027 per MyCity («Piacenza resta accesa»):
#   consegne/social/mycity/gennaio-parte-content.json  (15 pezzi del feed + 90 storie)
#   (il fornaio del 9 gennaio è nel calendario; la riserva del 9, Pane Quotidiano, la scrive pezzi-ad-mycity.py)
# Uso: python3 consegne/social/campagne/2027-01-piacenza-accesa/pezzi-content-mycity.py   (poi controlla-calendario.mjs)
import json, math, os, re
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..', '..'))
OUT = os.path.join(ROOT, 'consegne', 'social', 'mycity')
SITO = 'https://www.mycity-marketplace.com/'
SUF = ', photorealistic, cinematic natural light, Emilian winter atmosphere, no text, no logos, no readable signs, no recognizable real landmark, no identifiable faces.'
def foto(i, fmt, desc): return {'id': i, 'formato': fmt, 'prompt': desc + (', ' if not desc.endswith(',') else ' ') + fmt + ' ' + ('vertical' if fmt == '9:16' else 'portrait') + SUF}
def utm(src, id_): return f'{SITO}?utm_source={src}&utm_medium=social&utm_campaign=mycity-2027-01&utm_content={id_}'
CAN = ['instagram', 'facebook', 'tiktok']
H = ['#piacenza', '#PiacenzaRestaAccesa']
def mappa(fotos, k):
    return (fotos[0]['id'].rsplit('-', 1)[0] + '-' + k) if k else None
def reel(id_, giorno, ora, pil, obj, titolo, gancio, scene, fotos, mus, did, tt, hl, cta, link=False, dc=None, extra=None):
    for x in scene: x['foto'] = mappa(fotos, x['foto'])
    v = {'id': id_, 'marchio': 'mycity', 'giorno': giorno, 'ora': ora, 'formato': 'reel', 'canali': CAN, 'pilastro': pil, 'obiettivo': obj,
         'titolo': titolo, 'gancio': gancio, 'scene': scene, 'foto_ai': fotos, 'musica': mus, 'didascalia': did, 'testo_tiktok': tt,
         'hashtag': H + hl, 'cta': cta, 'link': utm('instagram', id_) if link else None,
         'primo_commento': ('Il sito, per chi vuole guardare: ' + utm('facebook', id_)) if link else None,
         'etichetta_ai': True, 'da_confermare': dc or [], 'stato': 'da_approvare'}
    if extra: v.update(extra)
    return v
def sc(testo, sotto, f, stile, d=None, voce=None, via=None):
    if d is None: d = min(4.0, max(2.5, round((2.0 + len(testo) / 16) * 2) / 2))
    x = {'durata': d}
    if voce is not None: x['voce'] = voce
    x.update({'testo': testo, 'sotto': sotto, 'foto': f, 'stile': stile})
    if via: x['via'] = via
    return x
def carosello(id_, giorno, ora, pil, obj, titolo, gancio, slide, fotos, mus, did, tt, hl, cta, link=False, dc=None):
    fmt = 'post' if len(slide) == 1 else 'carosello'
    slide = [(a, b, mappa(fotos, c)) for a, b, c in slide]
    return {'id': id_, 'marchio': 'mycity', 'giorno': giorno, 'ora': ora, 'formato': fmt, 'canali': CAN, 'pilastro': pil, 'obiettivo': obj,
            'titolo': titolo, 'gancio': gancio, 'slide': [{'titolo': a, 'testo': b, 'foto': c} for a, b, c in slide], 'foto_ai': fotos, 'musica': mus,
            'didascalia': did, 'testo_tiktok': tt, 'hashtag': H + hl, 'cta': cta, 'link': utm('instagram', id_) if link else None,
            'primo_commento': ('Il sito, per chi vuole guardare: ' + utm('facebook', id_)) if link else None,
            'etichetta_ai': True, 'da_confermare': dc or [], 'stato': 'da_approvare'}
SALDI = 'Data dei saldi in Emilia-Romagna da confermare (5 gennaio trovato in una fonte sola)'
BEFANA = 'Befana in centro il 6 gennaio 2027 da confermare prima di pubblicare'
LUCI = 'Data vera dello spegnimento delle luminarie a Piacenza (Comune): se è dopo il 7 gennaio, riscrivere le frasi sullo spegnimento'
# Le vetrine accese nel disegno della via sono SOLO botteghe vere che hanno detto sì (collaudo del 3/12/2026, R2).
# N è la prova: Pane Quotidiano accesa dal 9/1, nessun'altra ancora. Stesso testo di pezzi-ad-mycity.py.
N = 1
CONTA = ('via.accese = il numero vero di botteghe che hanno detto sì alla data di pubblicazione (il disegno ne mostra 6, '
         'dalla settima scrive «+N» sull\'ultima tenda) e via.nomi = i loro nomi, solo col consenso scritto. Il valore di '
         'adesso è la prova con la sola Pane Quotidiano accesa. Si rimonta il mercoledì mattina coi numeri veri, prima di pubblicare')
CONSEGNA = 'consegna «da 3 €»: 3 € per una bottega con almeno 10 € di spesa; ogni bottega in più, o sotto i 10 €, costa 1 € in più (registro dei fatti, consegna.promessa)'

feed = []
# ---------------------------------------------------------------- 2 gennaio
feed.append(reel('mc-2027-01-02-feed', '2027-01-02', '11:30', 'Piacenza resta accesa', 'condivisioni',
  'Il primo sabato dell\'anno in bottega', 'Il primo sabato dell\'anno.',
  [sc('Il primo sabato dell\'anno.', '2 gennaio', 'a', 'gancio', 2.5),
   sc('La saracinesca si alza. Piano.', None, 'a', 'frase'),
   sc('Il pane è già caldo sul bancone.', None, 'b', 'frase'),
   sc('Qualcuno ti saluta per nome.', None, 'c', 'frase'),
   sc('Fuori, ancora le luci di Natale.', 'ancora per pochi giorni', 'd', 'frase'),
   sc('Mercoledì si spengono. La via no.', None, 'd', 'frase'),
   sc('Dove fai il primo sabato dell\'anno?', 'scrivilo nei commenti', 'e', 'domanda', 3.5)],
  [foto('mc0102-a', '9:16', 'Shopkeeper\'s hands lifting a metal roller shutter at early morning in a northern Italian town, brick arcade, mist, warm light spilling out of the shop, 35mm f/2, only hands'),
   foto('mc0102-b', '9:16', 'Warm loaves of bread on a worn wooden counter with a little steam, soft morning window light, 50mm f/1.8, only hands in frame'),
   foto('mc0102-c', '9:16', 'Two people seen from behind chatting at a shop counter, one wearing a wool scarf, warm tungsten interior, 35mm f/2'),
   foto('mc0102-d', '9:16', 'Strings of warm white Christmas lights under a brick arcade at blue hour, empty cobblestone street, light fog, 24mm f/2.8, generic northern Italian town'),
   foto('mc0102-e', '9:16', 'Person seen from behind carrying a paper bag under a brick arcade on a foggy morning, winter coat, 50mm f/1.8')],
  {'umore': 'caldo', 'bpm': 92},
  'Il primo sabato dell\'anno, a Piacenza, comincia con una saracinesca che si alza.\n\nLe luci di Natale sono ancora accese in centro, ma mercoledì si spengono. Le botteghe restano.\n\nDove fai il tuo primo sabato dell\'anno? Raccontacelo nei commenti.',
  'Primo sabato dell\'anno a Piacenza: la bottega apre, il pane è caldo. Dove vai tu? Botteghe Piacenza, scrivilo nei commenti.',
  ['#botteghepiacenza', '#vivipiacenza'], 'Dove fai il primo sabato dell\'anno? Scrivilo nei commenti.', dc=[LUCI]))
# ---------------------------------------------------------------- 3 gennaio
feed.append(carosello('mc-2027-01-03-feed', '2027-01-03', '11:30', 'Piacenza resta accesa', 'salvataggi',
  'Gennaio a Piacenza: cinque cose che si fanno solo adesso', 'Cinque cose da fare solo a gennaio.',
  [('Gennaio a Piacenza', 'Cinque cose che si fanno solo adesso. Salvale.', 'a'),
   ('1. Camminare nella nebbia', 'Sotto i portici, con la sciarpa. A gennaio la città ha un\'altra voce.', 'b'),
   ('2. Mangiare qualcosa di caldo', 'Brodo, zuppe, pane appena fatto. L\'inverno si batte così.', 'c'),
   ('3. Guardare le ultime luci', 'Mercoledì 6 gennaio si spengono: restano pochi giorni.', 'd'),
   ('4. Fare un giro dei saldi', 'Ma prima guarda la vetrina sotto casa: spesso è lì che trovi quello che cerchi.', None),
   ('5. Salutare chi ha lavorato a Natale', 'Una bottega ha corso per un mese. Un «ciao, come va?» le fa bene.', 'e'),
   ('E tu, cosa aggiungi?', 'Una sesta cosa da fare a gennaio. Scrivila nei commenti.', None)],
  [foto('mc0103-a', '4:5', 'Brick porticoes of a generic northern Italian town in winter fog at dawn, warm shop light on cobblestones, 35mm f/2'),
   foto('mc0103-b', '4:5', 'Foggy narrow street with brick walls and a lamp post glowing, empty, soft mist, 50mm f/1.8'),
   foto('mc0103-c', '4:5', 'Steaming bowl of soup on a rustic wooden table beside a loaf of bread, hands holding a spoon, warm window light, 85mm f/1.8'),
   foto('mc0103-d', '4:5', 'Strings of warm white Christmas lights over a brick arcade at blue hour, light fog, empty street, 35mm f/1.8'),
   foto('mc0103-e', '4:5', 'Shopkeeper\'s hands handing a small paper bag over a wooden counter, customer\'s hand reaching, warm tungsten light, 50mm f/1.8')],
  {'umore': 'caldo', 'bpm': 88},
  'Gennaio a Piacenza ha le sue cose.\n\nLa nebbia sotto i portici, qualcosa di caldo nel piatto, le ultime luci di Natale (mercoledì si spengono), i saldi, e un saluto a chi ha lavorato tutto dicembre.\n\nSalva il post per quando non sai cosa fare. E scrivici nei commenti la tua sesta cosa.',
  'Cinque cose da fare a Piacenza solo a gennaio: nebbia, qualcosa di caldo, ultime luci, saldi, un saluto alle botteghe. Quale aggiungi?',
  ['#vivipiacenza', '#botteghepiacenza'], 'Salva il post e scrivi la tua sesta cosa nei commenti.', dc=[SALDI, LUCI]))
# ---------------------------------------------------------------- 5 gennaio
feed.append(reel('mc-2027-01-05-feed', '2027-01-05', '18:30', 'Piacenza resta accesa', 'commenti',
  'Saldi: stessa città, due modi di farli', 'Saldi: due modi di farli.',
  [sc('Saldi: due modi di farli.', None, 'a', 'gancio', 2.5),
   sc('Il primo: scorri, scorri, scorri.', 'e aspetti il corriere', 'a', 'frase'),
   sc('Il secondo: esci di casa.', None, 'b', 'frase', 2.5),
   sc('Passi sotto i portici.', None, 'b', 'frase', 2.5),
   sc('La vetrina è accesa.', 'qualcuno ti consiglia davvero', 'c', 'frase'),
   sc('Stessa città. Due modi.', None, 'd', 'frase', 2.5),
   sc('Dove vai tu a guardare i saldi?', 'scrivi la bottega nei commenti', 'd', 'domanda', 3.5)],
  [foto('mc0105-a', '9:16', 'Hand scrolling a phone with a blurred endless grid of colourful items on screen, no readable text, dim room, 50mm f/1.8, only hand'),
   foto('mc0105-b', '9:16', 'Person seen from behind walking under a brick arcade on a winter evening, shop windows glowing warmly, 35mm f/2'),
   foto('mc0105-c', '9:16', 'Lit shop window of a small boutique at dusk with folded sweaters and a wool scarf, reflections on glass, no labels, 50mm f/1.8'),
   foto('mc0105-d', '9:16', 'Warm lit shop doorway under a brick arcade at dusk, a hand holding the door open, light fog, 35mm f/2')],
  {'umore': 'ironico', 'bpm': 104},
  'Saldi, a Piacenza: stessa città, due modi di farli.\n\nUno è scorrere sullo schermo e aspettare il corriere. L\'altro è uscire, passare sotto i portici e trovare una vetrina accesa con qualcuno che ti consiglia davvero.\n\nTu dove vai a guardare i saldi? Scrivi la bottega nei commenti.',
  'Saldi a Piacenza: online o in bottega? Dove vai tu? Botteghe Piacenza, scrivilo nei commenti.',
  ['#saldi', '#botteghepiacenza'], 'Scrivi nei commenti la bottega dove vai a guardare i saldi.', dc=[SALDI]))
# ---------------------------------------------------------------- 6 gennaio
feed.append(carosello('mc-2027-01-06-feed', '2027-01-06', '11:30', 'Piacenza resta accesa', 'commenti',
  'Befana: stasera l\'ultima sera delle luci', 'Stasera l\'ultima sera delle luci.',
  [('Stasera l\'ultima sera delle luci.', 'Si spengono le luci di Natale. Quale vetrina resta accesa in via tua? Giovedì te lo chiediamo.', 'a')],
  [foto('mc0106-a', '4:5', 'Warm white Christmas lights over a brick arcade at blue hour, a few shop windows glowing below, light fog, empty cobblestone street, 35mm f/1.8, bokeh, generic northern Italian town'),
   foto('mc0106-b', '4:5', 'Close-up of a lit shop window at dusk with a small wooden broom and a hanging stocking decoration, reflections of fairy lights, no text, 85mm f/1.8'),
   foto('mc0106-c', '4:5', 'Person seen from behind walking under a lit arcade in winter, scarf, light fog, 50mm f/1.8')],
  {'umore': 'natalizio', 'bpm': 84},
  'Oggi è la Befana. Stasera, a Piacenza, è l\'ultima sera delle luci di Natale.\n\nDomani le luci sono spente. Le botteghe no.\n\nGiovedì ti chiediamo una cosa. Intanto: stasera esci un momento e guardale bene.',
  'Befana a Piacenza: stasera l\'ultima sera delle luci di Natale. Giovedì ti chiediamo una cosa sulle botteghe di Piacenza.',
  ['#befana', '#vivipiacenza'], 'Guarda le luci stasera. Giovedì ti chiediamo una cosa.', dc=[BEFANA, LUCI]))
# ---------------------------------------------------------------- 11 gennaio
feed.append(reel('mc-2027-01-11-feed', '2027-01-11', '18:30', 'Come funziona', 'visite al sito',
  'Come funziona MyCity, per chi arriva adesso', 'Sei arrivato adesso? Ecco MyCity.',
  [sc('Sei arrivato adesso? Ecco MyCity.', None, 'a', 'gancio', 3),
   sc('Scegli la tua bottega di Piacenza.', 'e riempi il carrello', 'b', 'frase'),
   sc('Scegli la fascia che ti va.', 'dalle 7:30 alle 21', 'c', 'frase'),
   sc('Ti arriva a casa.', 'fino a 5 km dal negozio', 'c', 'frase'),
   sc('Consegna a casa da 3 €.', '+1 € per ogni bottega in più o sotto i 10 €', 'd', 'numero', 3.5),
   sc('Oppure passi tu: il ritiro è gratis.', None, 'e', 'frase'),
   sc('Si paga in contanti alla consegna.', None, 'c', 'frase'),
   sc('Provalo: il link è nel commento.', 'MyCity: la spesa che tiene viva la città', 'a', 'cta', 3.5)],
  [foto('mc0111-a', '9:16', 'Hand holding a smartphone in front of a lit shop window at dusk, screen blurred and unreadable, brick wall, 35mm f/2, only hand'),
   foto('mc0111-b', '9:16', 'Wooden shelf with jars of golden honey and loaves of bread in a small Emilian shop, warm light, no labels, 50mm f/1.8'),
   foto('mc0111-c', '9:16', 'Hand opening a front door to receive a paper bag from a courier whose face is out of frame, winter morning light, 35mm f/2, hands only'),
   foto('mc0111-d', '9:16', 'Close-up of coins and a small paper shopping bag on a wooden counter, warm tungsten light, 85mm f/1.8, no text'),
   foto('mc0111-e', '9:16', 'Customer seen from behind at a shop counter receiving a wrapped package, brick arcade visible through the window, 35mm f/2')],
  {'umore': 'energico', 'bpm': 108},
  'MyCity, per chi arriva adesso.\n\nScegli la tua bottega di Piacenza, scegli la fascia oraria che ti va e ricevi a casa, fino a 5 km dal negozio. Consegna a casa da 3 €: +1 € per ogni bottega in più o sotto i 10 € di spesa. Il ritiro in bottega è gratis. Si paga in contanti alla consegna.\n\nIl link è nel primo commento.',
  'Spesa a domicilio a Piacenza: botteghe Piacenza su MyCity, consegna da 3 €, ritiro gratis. Link nel commento.',
  ['#spesaadomicilio', '#botteghepiacenza'], 'Guarda il sito: il link è nel primo commento.', link=True,
  dc=['Quante botteghe sono davvero sul sito l\'11 gennaio: se sono più di una, la scena 2 torna «Scegli dalle botteghe di Piacenza.»',
      'Fasce orarie (dalle 7:30 alle 21) e raggio di 5 km: si leggono sul sito alla data',
      'Pagamento alla data: oggi contanti alla consegna',
      'Il sito deve prendere ordini l\'11 gennaio', CONSEGNA]))
# ---------------------------------------------------------------- 15 gennaio
feed.append(carosello('mc-2027-01-15-feed', '2027-01-15', '18:30', 'Piacenza resta accesa', 'condivisioni',
  'Perché una bottega tiene accesa una via: cinque motivi', 'Perché una bottega tiene accesa la via.',
  [('Perché una bottega tiene accesa una via', 'Cinque motivi. Mandalo a chi ne ha una nella sua via.', 'a'),
   ('1. La luce della vetrina fa strada', 'Di sera, in una via buia, la prima luce che vedi è la sua.', 'b'),
   ('2. Ti tiene da parte l\'ultima pagnotta', 'E sa cosa ti serve, spesso prima di te.', None),
   ('3. Alza la saracinesca per prima', 'La mattina la via si sveglia perché qualcuno ha già aperto.', 'c'),
   ('4. Fa girare la via', 'Una vetrina accesa invita a guardare anche la seconda.', None),
   ('5. Resta aperta anche col freddo', 'Resta lì anche quando fa freddo e le strade sono vuote.', 'd'),
   ('Qual è la tua?', 'Scrivi nei commenti la bottega che tiene accesa la tua via.', None)],
  [foto('mc0115-a', '4:5', 'Single glowing shop window on a dark brick arcade street at blue hour, light fog on cobblestones, 35mm f/1.8, no people'),
   foto('mc0115-b', '4:5', 'Warm light from a shop window falling on wet cobblestones at night, brick arcade, 50mm f/1.8, no people'),
   foto('mc0115-c', '4:5', 'Shopkeeper\'s hands lifting a metal roller shutter at dawn, mist, warm interior light, 35mm f/2, only hands'),
   foto('mc0115-d', '4:5', 'Empty foggy winter street with one shop window glowing and a bicycle leaning on a brick wall, 35mm f/2, no people')],
  {'umore': 'calmo', 'bpm': 80},
  'Perché una bottega tiene accesa una via? Cinque motivi.\n\nLa luce della vetrina fa strada. Ti tiene da parte l\'ultima pagnotta. Alza la saracinesca per prima. Fa girare la via. Resta lì quando fa freddo.\n\nA Piacenza ce n\'è una nella tua via. Scrivi nei commenti quale (solo la via, niente numero civico).',
  'Perché una bottega tiene accesa la via? Cinque motivi. Quale bottega tiene accesa la tua via, a Piacenza? Scrivila nei commenti.',
  ['#botteghepiacenza', '#vivipiacenza'], 'Scrivi nei commenti la bottega che tiene accesa la tua via.'))
# ---------------------------------------------------------------- 18 gennaio ENTRO
feed.append(reel('mc-2027-01-18-feed', '2027-01-18', '18:30', 'Per i titolari', 'iscrizioni negozi',
  'Titolare: ti hanno nominato? Ecco cosa succede adesso', 'Titolare: ti hanno nominato?',
  [sc('Titolare: ti hanno nominato?', None, 'a', 'gancio', 2.5),
   sc('Se un cliente scrive il nome della tua bottega...', None, 'b', 'frase', 3.5),
   sc('...e la scegliamo, ti scriviamo noi.', 'fino a tre a settimana, in privato', 'c', 'frase', 3),
   sc('Se ci dici sì, ti facciamo un reel.', 'fatto per te, gratis', 'd', 'frase', 3.5),
   sc('Lo pubblichiamo insieme, sul tuo profilo e sul nostro.', None, 'd', 'frase', 3.5),
   sc('La tua vetrina si accende nel disegno della via.', None, 'e', 'frase', 3.5),
   sc('Se dici no, non succede niente.', None, 'b', 'frase', 3),
   sc('Hai domande? Scrivici ENTRO in messaggio privato.', None, 'a', 'cta', 3.5)],
  [foto('mc0118-a', '9:16', 'Shopkeeper\'s hands holding a phone behind a wooden counter, screen blurred, warm tungsten light, 50mm f/1.8, only hands'),
   foto('mc0118-b', '9:16', 'Lit shop window at dusk under a brick arcade, light fog, a handwritten blank card in the glass, 35mm f/2, no people'),
   foto('mc0118-c', '9:16', 'Close-up of a hand typing a message on a smartphone on an old wooden counter, warm light, 85mm f/1.8, screen unreadable'),
   foto('mc0118-d', '9:16', 'Hands arranging goods in a small shop window, warm light, brick wall behind, 50mm f/1.8, hands only'),
   foto('mc0118-e', '9:16', 'Row of glowing shop windows along a foggy brick arcade at blue hour, no people, 35mm f/2')],
  {'umore': 'caldo', 'bpm': 96},
  'Hai una bottega a Piacenza e un cliente ha scritto il tuo nome sotto un nostro post?\n\nOgni settimana ne scegliamo fino a tre: a quei titolari scriviamo noi, in privato. Se ci dici sì, ti facciamo un reel, gratis, e lo pubblichiamo insieme: sul tuo profilo e sul nostro. La tua vetrina si accende nel disegno della via.\n\nSe dici no, non succede niente.\n\nEntrare e stare su MyCity è gratis; si paga il 10% solo su quello che vendi tramite MyCity.\n\nVuoi sapere di più? Scrivici ENTRO in messaggio privato.',
  'Titolari di Piacenza: ogni settimana scegliamo fino a tre botteghe nominate dai clienti, e a loro scriviamo noi. Entrare su MyCity è gratis, paghi il 10% solo su quello che vendi. Scrivi ENTRO in DM.',
  ['#commerciolocale', '#negoziopiacenza'], 'Scrivici «ENTRO» in messaggio privato.', dc=['Verificare con l\'AD che il reel regalato al titolare sia davvero gratis e senza condizioni, come da campagna']))
# ---------------------------------------------------------------- 22 gennaio
feed.append(carosello('mc-2027-01-22-feed', '2027-01-22', '18:30', 'Come funziona', 'visite al sito',
  'Il ritiro in bottega è gratis: come si fa', 'Il ritiro in bottega è gratis.',
  [('Il ritiro in bottega è gratis', 'Come si fa, in cinque passi. Salvalo.', 'a'),
   ('1. Scegli sul sito', 'Apri MyCity e riempi il carrello con i prodotti delle botteghe di Piacenza.', None),
   ('2. Scegli il ritiro', 'Quando ordini, scegli «ritiro in bottega» al posto della consegna.', 'b'),
   ('3. Niente spese di consegna', 'Il ritiro è gratis. La consegna a casa parte da 3 €: +1 € per ogni bottega in più o sotto i 10 € di spesa.', None),
   ('4. Passa in bottega', 'Entra, saluta, ritira. Due chiacchiere e un\'occhiata alla vetrina.', 'c'),
   ('5. Torna quando vuoi', 'Il ritiro tiene viva la bottega e la via. A te costa una passeggiata.', 'd'),
   ('Dove ritiri tu?', 'Scrivi nei commenti la bottega dove passi più volentieri.', None)],
  [foto('mc0122-a', '4:5', 'Customer seen from behind at a small shop counter with a paper bag, brick arcade through the window, warm light, 35mm f/2'),
   foto('mc0122-b', '4:5', 'Hand holding a smartphone with a blurred unreadable screen in front of a shop window, dusk, 50mm f/1.8, only hand'),
   foto('mc0122-c', '4:5', 'Shopkeeper\'s hands handing over a wrapped paper package across a worn wooden counter, customer\'s hand receiving, warm tungsten light, 50mm f/1.8'),
   foto('mc0122-d', '4:5', 'Person seen from behind walking away under a brick arcade with a paper bag, winter fog, 35mm f/2')],
  {'umore': 'caldo', 'bpm': 92},
  'Il ritiro in bottega, su MyCity, è gratis.\n\nScegli i prodotti sul sito, al posto della consegna scegli il ritiro, poi passa in bottega: entri, saluti, ritiri. La consegna a casa invece parte da 3 €: +1 € per ogni bottega in più o sotto i 10 € di spesa.\n\nA Piacenza una passeggiata sotto i portici fa bene a te e alla via. Dove ritiri tu? Scrivilo nei commenti.',
  'Ritiro in bottega gratis a Piacenza: scegli su MyCity, passa e ritiri. Botteghe Piacenza, spesa a domicilio o ritiro. Link nel commento.',
  ['#botteghepiacenza', '#spesaadomicilio'], 'Salva il post e scrivi la bottega dove ritiri.', link=True,
  dc=['Verificare sul sito come si chiama l\'opzione del ritiro e come si paga al ritiro: il post non dice niente sul pagamento al ritiro', CONSEGNA]))
# ---------------------------------------------------------------- 25 gennaio ENTRO
feed.append(reel('mc-2027-01-25-feed', '2027-01-25', '18:30', 'Per i titolari', 'iscrizioni negozi',
  'Titolare: una vetrina in più, gratis. Quanto ci vuole', 'Una vetrina in più. Gratis.',
  [sc('Una vetrina in più. Gratis.', 'Entri gratis, paghi il 10% solo su quello che vendi.', 'a', 'gancio', 2.5),
   sc('Entrare su MyCity non costa niente.', None, 'b', 'frase', 3),
   sc('Non c\'è un canone. Non c\'è un\'iscrizione da pagare.', None, 'b', 'frase', 3.5),
   sc('Paghi il 10% solo su quello che vendi tramite MyCity.', None, 'c', 'numero', 4),
   sc('I tuoi clienti restano tuoi.', None, 'd', 'frase', 3),
   sc('Quanto ci vuole? Tre passi.', '1. scrivi ENTRO · 2. ti rispondiamo · 3. scegli cosa mettere', 'e', 'lista', 4),
   sc('Scrivici ENTRO in messaggio privato.', 'senza impegno', 'a', 'cta', 3)],
  [foto('mc0125-a', '9:16', 'Shopkeeper\'s hands turning a blank wooden sign on the glass door of a small shop at dawn, brick wall, warm interior light, 35mm f/2, only hands'),
   foto('mc0125-b', '9:16', 'Lit shop window of a small Emilian delicatessen without readable labels: jars, a wooden board, a basket of bread, warm light, 50mm f/1.8'),
   foto('mc0125-c', '9:16', 'Close-up of an old cash register drawer and a small stack of paper receipts with no readable text, warm tungsten light, 85mm f/1.8, no people'),
   foto('mc0125-d', '9:16', 'Hands of a shopkeeper and a customer exchanging a paper bag over a wooden counter, warm light, 50mm f/1.8, hands only'),
   foto('mc0125-e', '9:16', 'Hand holding a smartphone with an unreadable screen leaning on a wooden shop counter, warm light, 50mm f/1.8, only hand')],
  {'umore': 'energico', 'bpm': 104},
  'Titolari di Piacenza: una vetrina in più, gratis.\n\nEntrare e stare su MyCity non costa niente: non c\'è un canone. Si paga il 10% solo su quello che vendi tramite MyCity. I tuoi clienti restano tuoi.\n\nTre passi: scrivi ENTRO in messaggio privato, ti rispondiamo, scegli cosa mettere. Senza impegno.',
  'Titolari di Piacenza: vetrina in più gratis su MyCity, 10% solo su quello che vendi, i clienti restano tuoi. Scrivi ENTRO in DM.',
  ['#commerciolocale', '#negoziopiacenza'], 'Scrivici «ENTRO» in messaggio privato.'))
# ---------------------------------------------------------------- 29 gennaio ENTRO
feed.append(carosello('mc-2027-01-29-feed', '2027-01-29', '18:30', 'Per i titolari', 'iscrizioni negozi',
  'Titolare: a febbraio, la tua vetrina su MyCity', 'A febbraio, la tua vetrina su MyCity.',
  [('A febbraio, la tua vetrina su MyCity', 'Per i titolari di Piacenza. Cinque cose da sapere.', 'a'),
   ('1. Entrare è gratis', 'Non c\'è un costo d\'ingresso e non c\'è un canone per stare su MyCity.', None),
   ('2. Paghi solo se vendi', 'Il 10% solo su quello che vendi tramite MyCity. Se non vendi, non paghi.', 'b'),
   ('3. I clienti restano tuoi', 'Chi compra da te è un cliente tuo. Non lo affittiamo a nessuno.', None),
   ('4. Fino a tre botteghe a settimana', 'Se ti scegliamo e dici sì, ti facciamo un reel gratis e lo pubblichiamo con te.', 'c'),
   ('5. La tua vetrina nel disegno della via', 'Ogni bottega che dice sì ha il suo posto nella nostra via disegnata.', 'd'),
   ('Scrivici ENTRO', 'In messaggio privato, senza impegno. Ti spieghiamo i prossimi passi.', None)],
  [foto('mc0129-a', '4:5', 'Shopkeeper\'s hands opening a roller shutter on the first morning of a new month, mist, warm light spilling out, brick arcade, 35mm f/2, only hands'),
   foto('mc0129-b', '4:5', 'Close-up of a shopkeeper\'s hands counting coins at a wooden counter, warm tungsten light, 85mm f/1.8, only hands, no readable text'),
   foto('mc0129-c', '4:5', 'Hands holding a smartphone filming a shop window at dusk, screen unreadable, warm glow, 50mm f/1.8, only hands'),
   foto('mc0129-d', '4:5', 'Row of glowing shop windows along a foggy brick arcade at blue hour, no people, 35mm f/2')],
  {'umore': 'calmo', 'bpm': 88},
  'Titolari di Piacenza: a febbraio, la tua vetrina su MyCity.\n\nEntrare e stare su MyCity è gratis. Si paga il 10% solo su quello che vendi tramite MyCity. I tuoi clienti restano tuoi.\n\nOgni settimana scegliamo fino a tre botteghe fra quelle nominate dai clienti: se ti scegliamo e ci dici sì, ti facciamo un reel, gratis, e lo pubblichiamo insieme a te.\n\nVuoi sapere come funziona? Scrivici ENTRO in messaggio privato, senza impegno.',
  'Titolari di Piacenza: a febbraio la tua vetrina su MyCity. Gratis entrare, 10% solo su quello che vendi. Scrivi ENTRO in DM.',
  ['#commerciolocale', '#negoziopiacenza'], 'Scrivici «ENTRO» in messaggio privato.'))

# ---------------------------------------------------------------- Mestieri accesi
def mestiere(id_, giorno, ora, nome, art, titolo, mestiere_hook, gesti, perche, fotos, mus, did, tt, hl, dc=None, accese=N):
    lo = 'Scrivilo' if art.startswith('un ') else 'Scrivila'
    voci = [mestiere_hook] + gesti + [perche, (f'Conosci {art} che tiene accesa la tua via? {lo} nei commenti.', f'Conosci {art} che tiene accesa la tua via?')]
    foto_seq = ['a', 'b', 'c', 'd', 'e', 'b', None]
    scene = []
    for k, (voce, testo) in enumerate(voci):
        d = max(2.0, math.ceil(len(voce) / 16.9 * 2) / 2)
        stile = 'gancio' if k == 0 else ('domanda' if k == len(voci) - 1 else 'frase')
        sotto = f'{lo.lower()} nei commenti' if k == len(voci) - 1 else None
        scene.append(sc(testo, sotto, foto_seq[k], stile, d, voce=voce, via={'accese': accese} if k == len(voci) - 1 else None))
    tot = sum(s['durata'] for s in scene)
    assert 15 <= tot <= 22 and len(scene) == 7, (id_, tot, len(scene))
    for s in scene: assert len(s['voce'].split()) <= 14 and len(s['voce']) / s['durata'] <= 17, (id_, s['voce'], len(s['voce']) / s['durata'])
    return reel(id_, giorno, ora, 'Mestieri accesi', 'commenti', titolo, scene[0]['testo'], scene, fotos, mus, did, tt, hl,
                f'Scrivi nei commenti {art} che tiene accesa la tua via.', dc=(dc or []) + ([CONTA] if accese else []),
                extra={'loop': f'L\'ultima domanda torna al suono della prima scena («{mestiere_hook[1]}»): chi riguarda riparte dallo stesso rumore.'})

feed.append(mestiere('mc-2027-01-12-feed', '2027-01-12', '18:30', 'merceria', 'una merceria', 'Mestieri accesi: la merceria',
  ('Il rumore delle forbici sul nastro.', 'Il rumore delle forbici sul nastro.'),
  [('Il filo giusto, scelto fra mille rocchetti.', 'Il filo giusto, fra mille rocchetti.'),
   ('Un bottone che non trovi più da nessuna parte.', 'Il bottone che non trovi più.'),
   ('Un orlo da tirare su, in un minuto.', 'Un orlo tirato su, in un minuto.'),
   ('Un consiglio dato con gli spilli in bocca.', 'Un consiglio, con gli spilli in bocca.')],
  ('Una merceria tiene accesa la via: ripara, e tiene insieme.', 'Una merceria tiene insieme la via.'),
  [foto('mc0112-a', '9:16', 'Close-up of sharp tailor scissors cutting a ribbon on a wooden counter, wall of colourful thread spools blurred behind, warm tungsten light, 85mm f/1.8, only hands'),
   foto('mc0112-b', '9:16', 'Wall of hundreds of thread spools in many colours in a small old haberdashery, warm light, 35mm f/2, no people'),
   foto('mc0112-c', '9:16', 'Jar full of vintage buttons being sifted by fingers, warm tungsten light, 100mm macro f/2.8, only hands'),
   foto('mc0112-d', '9:16', 'Hands folding up a trouser hem with pins on a worn wooden counter, tape measure around the neck out of frame, 50mm f/1.8, only hands'),
   foto('mc0112-e', '9:16', 'Haberdasher\'s hands threading a needle with a pincushion in the foreground, soft window light, 85mm f/1.8, only hands')],
  {'umore': 'calmo', 'bpm': 84},
  'Il rumore delle forbici sul nastro. Il filo giusto, un bottone introvabile, un orlo tirato su in un minuto.\n\nA Piacenza una merceria tiene insieme la via, un punto alla volta.\n\nConosci una merceria che tiene accesa la tua via? Scrivila nei commenti.',
  'Merceria a Piacenza: il filo giusto, il bottone introvabile, l\'orlo in un minuto. Botteghe Piacenza: scrivi la tua nei commenti.',
  ['#botteghepiacenza', '#merceria']))
feed.append(mestiere('mc-2027-01-16-feed', '2027-01-16', '11:30', 'fruttivendolo', 'un fruttivendolo', 'Mestieri accesi: il fruttivendolo',
  ('Il profumo delle arance appena aperte.', 'Il profumo delle arance aperte.'),
  [('Le cassette scaricate prima dell\'alba.', 'Le cassette, prima dell\'alba.'),
   ('Una mela tastata, una mano che sa scegliere.', 'Una mano che sa scegliere.'),
   ('«Questa è dolce, quella è per la torta.»', 'Questa è dolce. Quella è per la torta.'),
   ('La verdura di stagione, mai quella che non c\'è.', 'La verdura di stagione.')],
  ('Un fruttivendolo tiene accesa la via: la riempie di colore.', 'Un fruttivendolo riempie la via di colore.'),
  [foto('mc0116-a', '9:16', 'Close-up of freshly cut oranges on a wooden crate, juicy segments catching morning light, 85mm f/1.8, only hands'),
   foto('mc0116-b', '9:16', 'Wooden crates of vegetables being unloaded at dawn in front of a small shop under a brick arcade, mist, 35mm f/2, no faces, only hands'),
   foto('mc0116-c', '9:16', 'Hands testing the ripeness of a red apple at a fruit stand, warm morning light, 85mm f/1.8, only hands'),
   foto('mc0116-d', '9:16', 'Hands wrapping a bunch of leeks and winter vegetables in brown paper, rustic wooden counter, 50mm f/1.8, only hands'),
   foto('mc0116-e', '9:16', 'Greengrocer shop front at early morning, stacked colourful crates of winter vegetables, brick arcade, fog, 35mm f/2, no people')],
  {'umore': 'caldo', 'bpm': 96},
  'Il profumo delle arance appena aperte. Le cassette scaricate prima dell\'alba, una mela scelta con la mano giusta, la verdura di stagione.\n\nA Piacenza un fruttivendolo riempie la via di colore.\n\nConosci un fruttivendolo che tiene accesa la tua via? Scrivilo nei commenti.',
  'Fruttivendolo a Piacenza: arance, mele, verdura di stagione. Botteghe Piacenza: scrivi il tuo nei commenti.',
  ['#botteghepiacenza', '#fruttaeverdura']))
feed.append(mestiere('mc-2027-01-19-feed', '2027-01-19', '18:30', 'calzolaio', 'un calzolaio', 'Mestieri accesi: il calzolaio',
  ('Il colpo secco del martello sulla suola.', 'Il colpo secco sulla suola.'),
  [('Una suola nuova su una scarpa vecchia.', 'Una suola nuova, una scarpa vecchia.'),
   ('L\'odore della colla e del cuoio.', 'Colla e cuoio.'),
   ('Un tacco che tornava a casa storto.', 'Un tacco storto, raddrizzato.'),
   ('Un paio di scarpe che durano ancora anni.', 'Scarpe che durano ancora anni.')],
  ('Un calzolaio tiene accesa la via: aggiusta invece di buttare.', 'Un calzolaio aggiusta, non butta.'),
  [foto('mc0119-a', '9:16', 'Close-up of a cobbler\'s hammer striking a leather shoe sole on a last, workshop warm light, 85mm f/1.8, only hands'),
   foto('mc0119-b', '9:16', 'Old leather shoe being resoled on a workbench with tools and leather scraps, warm tungsten light, 50mm f/1.8, only hands'),
   foto('mc0119-c', '9:16', 'Close-up of brown leather offcuts, glue brush and nails on a worn workbench, warm light, 100mm macro f/2.8, no people'),
   foto('mc0119-d', '9:16', 'Hands straightening a heel on a leather shoe at a cobbler\'s bench, warm light, 85mm f/1.8, only hands'),
   foto('mc0119-e', '9:16', 'Pair of polished well-worn leather shoes on a wooden shelf in a small cobbler workshop, warm window light, 50mm f/1.8, no people')],
  {'umore': 'calmo', 'bpm': 86},
  'Il colpo secco del martello sulla suola. Una scarpa vecchia con una suola nuova, colla e cuoio, un tacco raddrizzato.\n\nA Piacenza un calzolaio aggiusta invece di buttare.\n\nConosci un calzolaio che tiene accesa la tua via? Scrivilo nei commenti.',
  'Calzolaio a Piacenza: suole, tacchi, scarpe che durano. Botteghe Piacenza: scrivi il tuo nei commenti.',
  ['#botteghepiacenza', '#calzolaio']))
feed.append(mestiere('mc-2027-01-23-feed', '2027-01-23', '11:30', 'fioraia', 'una fioraia', 'Mestieri accesi: la fioraia',
  ('Il fruscio della carta attorno al mazzo.', 'Il fruscio della carta sul mazzo.'),
  [('Gambi tagliati in obliquo, uno alla volta.', 'Gambi tagliati in obliquo.'),
   ('L\'acqua fredda nei secchi, alle sei del mattino.', 'Acqua fredda, alle sei del mattino.'),
   ('Un mazzo che chiede mille cose e ne dice una.', 'Un mazzo che dice una cosa sola.'),
   ('Il nastro annodato con due dita.', 'Il nastro annodato con due dita.')],
  ('Una fioraia tiene accesa la via: anche a gennaio ci mette colore.', 'Anche a gennaio, la via ha colore.'),
  [foto('mc0123-a', '9:16', 'Close-up of hands wrapping a bouquet of winter flowers in kraft paper, soft window light, 85mm f/1.8, only hands'),
   foto('mc0123-b', '9:16', 'Florist\'s hands cutting a stem at an angle with sharp shears, wet wooden table, soft morning light, 100mm macro f/2.8, only hands'),
   foto('mc0123-c', '9:16', 'Metal buckets of fresh flowers lined up in front of a small flower shop at dawn, under a brick arcade, mist, 35mm f/2, no people'),
   foto('mc0123-d', '9:16', 'Small bouquet of anemones and ranunculus on a wooden counter, warm light, 85mm f/1.8, no people'),
   foto('mc0123-e', '9:16', 'Hands tying a ribbon around a bouquet, warm tungsten light, 85mm f/1.8, only hands')],
  {'umore': 'calmo', 'bpm': 82},
  'Il fruscio della carta attorno al mazzo. Gambi tagliati in obliquo, acqua fredda alle sei del mattino, un nastro annodato con due dita.\n\nA Piacenza una fioraia, anche a gennaio, mette colore nella via.\n\nConosci una fioraia che tiene accesa la tua via? Scrivila nei commenti.',
  'Fioraia a Piacenza: mazzi, gambi, colore anche a gennaio. Botteghe Piacenza: scrivi la tua nei commenti.',
  ['#botteghepiacenza', '#fiori']))
feed.append(mestiere('mc-2027-01-26-feed', '2027-01-26', '18:30', 'gastronomia', 'una gastronomia', 'Mestieri accesi: la gastronomia',
  ('Il sibilo dell\'affettatrice sul prosciutto.', 'Il sibilo dell\'affettatrice.'),
  [('Una fetta sottile, appoggiata sulla carta.', 'Una fetta sottile, sulla carta.'),
   ('Il piatto pronto per chi non ha tempo.', 'Il piatto pronto, per chi non ha tempo.'),
   ('«Lo assaggi prima, se vuoi.»', 'Lo assaggi prima, se vuoi.'),
   ('Il pacchetto chiuso con lo spago.', 'Il pacchetto chiuso con lo spago.')],
  ('Una gastronomia tiene accesa la via: ti fa tornare a casa con la cena.', 'Una gastronomia ti manda a casa con la cena.'),
  [foto('mc0126-a', '9:16', 'Slicing machine slicing cured ham in thin translucent slices, warm tungsten light, 85mm f/1.8, only hands'),
   foto('mc0126-b', '9:16', 'Hands laying a thin slice of cured meat onto white wax paper on a counter, warm light, 85mm f/1.8, only hands'),
   foto('mc0126-c', '9:16', 'Display counter of an Emilian delicatessen with trays of ready dishes, no readable labels, warm light, 35mm f/2, no people'),
   foto('mc0126-d', '9:16', 'Hands offering a small taste of cheese on a wooden board across the counter, warm light, 85mm f/1.8, only hands'),
   foto('mc0126-e', '9:16', 'Hands tying a paper parcel with kitchen twine on a wooden counter, warm light, 85mm f/1.8, only hands')],
  {'umore': 'caldo', 'bpm': 94},
  'Il sibilo dell\'affettatrice sul prosciutto. Una fetta sottile sulla carta, il piatto pronto per chi non ha tempo, un assaggio prima di decidere.\n\nA Piacenza una gastronomia ti manda a casa con la cena.\n\nConosci una gastronomia che tiene accesa la tua via? Scrivila nei commenti.',
  'Gastronomia a Piacenza: affettati, piatti pronti, un assaggio. Botteghe Piacenza: scrivi la tua nei commenti.',
  ['#botteghepiacenza', '#gastronomia']))

fornaio = mestiere('mc-2027-01-09-feed', '2027-01-09', '11:30', 'fornaio', 'un fornaio', 'Mestieri accesi: il fornaio delle 6',
  ('Il profumo del pane alle sei del mattino.', 'Il profumo del pane, alle sei.'),
  [('L\'impasto che riposa tutta la notte.', 'L\'impasto che riposa di notte.'),
   ('Il forno aperto, la pala che va e viene.', 'Il forno aperto, la pala che va.'),
   ('La crosta che canta appena esce.', 'La crosta che canta.'),
   ('Il primo sacchetto, ancora caldo.', 'Il primo sacchetto, ancora caldo.')],
  ('Un fornaio tiene accesa la via: la sveglia con il profumo.', 'Un fornaio sveglia la via col profumo.'),
  [foto('mc0109r-a', '9:16', 'Warm loaves of bread fresh from the oven on a wooden peel, steam rising, early morning bakery light, 85mm f/1.8, only hands'),
   foto('mc0109r-b', '9:16', 'Baker\'s floured hands kneading dough on a wooden table before dawn, soft tungsten light, 85mm f/1.8, only hands'),
   foto('mc0109r-c', '9:16', 'Long wooden peel sliding trays of bread in and out of a brick oven, glowing embers, 35mm f/2, no faces, hands and arms only'),
   foto('mc0109r-d', '9:16', 'Close-up of a golden crusty loaf cracking as it cools on a rack, warm light, 100mm macro f/2.8, no people'),
   foto('mc0109r-e', '9:16', 'Hands handing over a paper bag of warm bread across a wooden counter at 6 am, warm light, 50mm f/1.8, only hands')],
  {'umore': 'caldo', 'bpm': 90},
  'Il profumo del pane alle sei del mattino. L\'impasto che riposa tutta la notte, il forno aperto, la crosta che canta appena esce.\n\nA Piacenza un fornaio sveglia la via con il profumo.\n\nConosci un fornaio che tiene accesa la tua via? Scrivilo nei commenti.',
  'Fornaio a Piacenza: pane caldo alle sei del mattino. Botteghe Piacenza: scrivi il tuo nei commenti.',
  ['#botteghepiacenza', '#pane'],
  dc=['Dal 3/12/2026 23:48 la campagna parte il 7 dicembre e Pane Quotidiano si accende il 10 dicembre: il 9 gennaio esce questo pezzo, senza nomi, e il reel di Pane Quotidiano del 9 gennaio va in riserva (gennaio-riserve.json)'])
feed.append(fornaio)

# ================================================================ STORIE
# per giorno: (tema, s1 testo, s1 sondaggio/None, s2 tipo, s2 testo, s2 domanda/None, s2 opzioni, s3 testo, s3 adesivo_testo)
# s2: 'sondaggio' o 'quiz'. s3 dal 7/1: sempre domanda.
STORIE = {
 2: ('Il primo sabato dell\'anno', 'Buongiorno, Piacenza. Primo sabato dell\'anno.', 'sondaggio', 'Il tuo fornaio ti chiama per nome?', ['Sì, sempre', 'Ancora no'],
     'Mercoledì si spengono le luci di Natale. Le botteghe no.', 'Mercoledì 6 gennaio, luci spente'),
 3: ('Gennaio a Piacenza', 'Domenica di gennaio. Nebbia o sole?', 'sondaggio', 'Domenica a Piacenza: cosa scegli?', ['Una passeggiata', 'Il divano'],
     'Ancora tre sere di luci. Poi restano le vetrine.', 'Mercoledì 6 gennaio, luci spente'),
 4: ('Le ultime sere delle luci', 'Guardale bene: mercoledì si spengono.', 'sondaggio', 'La tua via ha ancora le luci?', ['Sì, accese', 'No, già spente'],
     'Due sere di luci. Guarda bene anche le vetrine.', 'Mercoledì 6 gennaio, luci spente'),
 5: ('Saldi', 'Saldi: tu come li fai?', 'sondaggio', 'Una vetrina ti ha mai fatto cambiare strada?', ['Sì, spesso', 'Mai'],
     'Domani sera le ultime luci di Natale. Le botteghe restano.', 'Mercoledì 6 gennaio, luci spente'),
 6: ('Befana: l\'ultima sera delle luci', 'Buongiorno e buona Befana, Piacenza.', 'sondaggio', 'La Befana, da bambino, cosa ti portava?', ['Carbone (dolce)', 'Dolci veri'],
     'Stanotte si spengono le luci di Natale. Le vetrine accese restano.', 'Stanotte, luci spente'),
 7: ('Luci spente, botteghe accese', 'Stanotte hanno spento le luci di Natale.', 'nessuno', 'Le botteghe restano accese: a che ora aprono nella tua via?', ['Presto', 'Un po\' più tardi'],
     'Le luci di Natale si spengono. Le botteghe restano accese.', 'Quale bottega tiene accesa la tua via?'),
 8: ('Come si accende una bottega', 'Come si accende una bottega? Oggi nel feed, in sette slide.', 'nessuno', 'Quanto è lunga la tua via?', ['Una manciata di porte', 'Una lunga fila'],
     'Basta il nome di una bottega. Niente di più.', 'Il nome di una bottega. Basta quello.'),
 9: ('Sabato: una vetrina del mattino', 'Sabato mattina: il profumo del pane. Guarda il reel.', 'nessuno', 'Il sabato mattina, il pane lo prendi...', ['Presto', 'Mai prima di colazione'],
     'La prossima vetrina parte da un nome scritto da voi.', 'Chi accenderesti tu, la prossima?'),
 10: ('Dimmi la tua via', 'Dimmi la tua via. Il reel di oggi te lo chiede.', 'nessuno', 'Quante botteghe ci sono nella tua via?', ['Meno di cinque', 'Più di cinque'],
     'Dillo con una parola: la tua via, la tua bottega.', 'Dimmi la tua via. E la bottega che la illumina.'),
 11: ('Come funziona MyCity', 'Hai mai ordinato dalla tua bottega di fiducia?', 'sondaggio', 'Quanto costa portare a casa la spesa di una bottega?', ['Da 3 €', 'Dipende dal peso', 'Gratis sempre'],
     'Sul sito scegli tu l\'ora della consegna.', 'Quale vetrina ti aspetta quando torni a casa?'),
 12: ('Mestieri accesi: la merceria', 'Il rumore delle forbici sul nastro. Guarda il reel.', 'nessuno', 'Una merceria serve per...', ['Un bottone', 'Un orlo', 'Un consiglio'],
     'Ogni settimana ne accendiamo fino a tre.', 'Ogni settimana ne accendiamo fino a tre. Chi?'),
 13: ('La via accesa, settimana 1', 'La via accesa: oggi la guardi nel feed.', 'nessuno', 'Quando guardi una via di sera, cosa vedi prima?', ['Le vetrine', 'I lampioni'],
     'Dopo la prima, ogni vetrina nasce da un nome scritto da voi.', 'Scrivi il nome della bottega: lo leggiamo noi.'),
 14: ('Una bottega chiude', 'Una bottega chiude e te ne accorgi dopo. Il reel di oggi.', 'nessuno', 'La bottega sotto casa: ci entri ogni settimana?', ['Sì', 'Quasi mai'],
     'Qual è la bottega che non vuoi veder chiudere?', 'Scrivi bottega e via'),
 15: ('Perché una bottega tiene accesa una via', 'Perché una bottega tiene accesa una via? Il feed ti dà cinque motivi.', 'nessuno', 'Il motivo più bello per entrare in una bottega?', ['Mi conoscono', 'Trovo cose vere'],
     'Il sesto motivo lo scrivi tu.', 'Quale bottega fa luce nella tua via?'),
 16: ('Mestieri accesi: il fruttivendolo', 'Il profumo delle arance appena aperte. Guarda il reel.', 'nessuno', 'Frutta e verdura di gennaio: cosa non manca mai?', ['Arance', 'Finocchi', 'Radicchio'],
     'Ogni settimana ne accendiamo fino a tre.', 'Una bottega, una via. Scrivile qui.'),
 17: ('Nebbia: la ami o la odi?', 'A gennaio Piacenza la riconosci dalla nebbia.', 'sondaggio', 'La nebbia: la ami o la odi?', ['La amo', 'La odio'],
     'Nella nebbia, la prima luce che vedi è una vetrina.', 'Nella nebbia, quale vetrina si vede ancora?'),
 18: ('Titolare: ti hanno nominato?', 'Titolare: se ti nominano e ti scegliamo, ti scriviamo noi.', 'nessuno', 'Sai chi sono i clienti che ti nominano?', ['Quasi tutti', 'Pochi', 'Nessuno'],
     'Conosci un titolare? Fagli vedere il reel di oggi.', 'Quale bottega vorresti vedere accesa?'),
 19: ('Mestieri accesi: il calzolaio', 'Il colpo secco del martello sulla suola. Guarda il reel.', 'nessuno', 'Le scarpe rotte: le aggiusti o le butti?', ['Le aggiusto', 'Le butto'],
     'Ogni settimana ne accendiamo fino a tre.', 'Chi tiene accesa la tua via, anche d\'inverno?'),
 20: ('La via accesa, settimana 2', 'La via accesa, settimana 2: guarda il feed.', 'nessuno', 'Una vetrina in più nella via: quanto cambia?', ['Cambia molto', 'Poco'],
     'Un nome scritto da voi, la prossima vetrina accesa.', 'Quale bottega non vorresti mai vedere spenta?'),
 21: ('Dietro ogni vetrina accesa c\'è una sveglia', 'Dietro ogni vetrina accesa c\'è una sveglia.', 'nessuno', 'A che ora si sveglia chi apre la bottega?', ['Alle 5', 'Alle 6', 'Alle 7'],
     'Le saracinesche si alzano presto. Qualcuno le conosce.', 'Chi alza la saracinesca per primo nella tua via?'),
 22: ('Il ritiro in bottega è gratis', 'Il ritiro in bottega è gratis. Il post di oggi spiega come.', 'nessuno', 'Ritiro o consegna a casa?', ['Ritiro', 'Consegna'],
     'Passare dalla bottega fa bene alla via.', 'Quale bottega è a due passi da te?'),
 23: ('Mestieri accesi: la fioraia', 'Il fruscio della carta attorno al mazzo. Guarda il reel.', 'nessuno', 'A gennaio, un mazzo di fiori per...', ['Me', 'Qualcuno', 'La tavola'],
     'Ogni settimana ne accendiamo fino a tre.', 'Tre vetrine a settimana: chi accenderesti?'),
 24: ('Un negozio che ti conosce da bambino', 'C\'è un negozio che ti conosce da quando eri bambino.', 'nessuno', 'Il negozio dell\'infanzia c\'è ancora?', ['Sì, ancora lì', 'No, chiuso'],
     'Scrivi il suo nome: li leggiamo uno per uno.', 'Quale negozio ti conosce da quando eri bambino?'),
 25: ('Titolare: una vetrina in più', 'Titolare: una vetrina in più, gratis. Guarda il reel.', 'nessuno', 'Una vetrina in più, per una bottega, vale...', ['Qualche cliente', 'Molti clienti', 'Dipende'],
     'Conosci un titolare? Mandagli il reel.', 'Dove ti chiamano per nome? Scrivi la bottega.'),
 26: ('Mestieri accesi: la gastronomia', 'Il sibilo dell\'affettatrice. Guarda il reel.', 'nessuno', 'Cena veloce: cosa scegli?', ['Il piatto pronto', 'Cucino io'],
     'Ogni settimana ne accendiamo fino a tre.', 'Un nome di bottega, un tocco: scrivilo qui.'),
 27: ('La via accesa, settimana 3', 'La via accesa, settimana 3: guarda il feed.', 'nessuno', 'La via più bella di Piacenza di sera?', ['Quella sotto casa', 'Quella dei portici'],
     'Dopo la prima, ogni vetrina è un nome che avete scritto voi.', 'Quale bottega merita una vetrina in più?'),
 28: ('La via che abbiamo acceso insieme', 'Questa è la via che abbiamo acceso insieme.', 'nessuno', 'Ti ricordi una bottega che hai nominato?', ['Sì', 'Non ancora'],
     'Dopo la prima, ogni vetrina è un nome scritto da voi.', 'Manca una vetrina nella via? Scrivi quale.'),
 29: ('Titolare: a febbraio, la tua vetrina su MyCity', 'Titolari: a febbraio, la tua vetrina su MyCity.', 'nessuno', 'Una bottega nuova su MyCity: quale vorresti?', ['Un panificio', 'Una libreria', 'Una merceria'],
     'Conosci un titolare? Mandagli il carosello.', 'Quale bottega vorresti trovare su MyCity?'),
 30: ('Le botteghe accese di gennaio', 'Le botteghe accese di gennaio, tutte insieme nel feed.', 'nessuno', 'Quante botteghe visiti in una settimana?', ['Una', 'Due o tre', 'Di più'],
     'Le prossime vetrine le scrivete voi. Aggiungine una.', 'Quale bottega aggiungi alla via?'),
 31: ('Gennaio è finito. Le vetrine no.', 'Gennaio è finito. Le vetrine no.', 'nessuno', 'Il tuo gennaio, in una parola?', ['Freddo', 'Lento', 'Caldo'],
     'Ultima sera di gennaio. La via resta accesa.', 'Ultima sera di gennaio. Quale bottega tiene accesa la tua via?'),
}
assert sorted(STORIE) == list(range(2, 32))
# foto proprie per la storia delle 8 nei giorni in cui il feed lo scrive l'AD (il motore non ha ancora la foto del feed)
AD_DAYS = {4: 'Row of warm Christmas lights over a brick arcade at blue hour, last evenings, light fog, empty street, 35mm f/1.8, generic northern Italian town',
 7: 'Brick arcade at night with the Christmas lights now switched off and a few shop windows still glowing warmly, light fog on cobblestones, 35mm f/1.8, no people',
 8: 'Hand holding a small glowing lantern in front of a dark shop window at dusk, brick wall, warm light, 50mm f/1.8, only hand',
 9: 'Warm loaves of bread on a wooden counter at dawn, soft steam, 50mm f/1.8, only hands',
 10: 'Foggy winter street under a brick arcade with warm shop windows, empty, 35mm f/2',
 13: 'Row of glowing shop windows along a foggy brick arcade at blue hour, no people, 35mm f/2',
 14: 'Close-up of a phone on a wooden counter with an unreadable blurred screen showing a message bubble, warm shop light, 85mm f/1.8, only hands',
 17: 'Dense winter fog over a brick arcade street at dawn, one shop window glowing, 35mm f/2, no people',
 20: 'Row of glowing shop windows along a foggy brick arcade at dusk, one more window lit than before, no people, 35mm f/2',
 21: 'Alarm clock showing early morning light on a bedside table next to a window with a street lamp outside, 50mm f/1.8, no people',
 24: 'Child\'s hand holding the hand of an older person at a shop doorway, seen from behind, warm shop light, 50mm f/1.8',
 27: 'Row of glowing shop windows along a foggy brick arcade at blue hour, no people, 35mm f/2',
 31: 'Foggy brick arcade at dawn with shop windows still lit, the first light of morning, 35mm f/2, no people'}
ORE = {1: '08:00', 2: '13:00', 3: '20:30'}
def storia(g, n, testo, adesivo, adesivo_testo, opzioni, titolo_tema, obj, foto_id=None, fdesc=None, cta='Rispondi', dc=None, via=None):
    d = f'2027-01-{g:02d}'
    v = {'id': f'mc-2027-01-{g:02d}-storia-{n}', 'marchio': 'mycity', 'giorno': d, 'ora': ORE[n], 'formato': 'storia', 'canali': ['instagram', 'facebook'],
         'pilastro': 'Piacenza resta accesa', 'obiettivo': obj, 'titolo': f'Storia {ORE[n]}: {titolo_tema}', 'gancio': testo,
         'storia': {'testo': testo, 'adesivo': adesivo, 'adesivo_testo': adesivo_testo, 'opzioni': opzioni, 'foto': foto_id, **({'via': via} if via else {})},
         'foto_ai': [foto(foto_id, '9:16', fdesc)] if foto_id else [], 'musica': None, 'didascalia': None, 'testo_tiktok': None,
         'hashtag': [], 'cta': cta, 'link': None, 'primo_commento': None, 'etichetta_ai': True, 'da_confermare': dc or [], 'stato': 'da_approvare'}
    return v
storie = []
for g in range(2, 32):
    tema, t1, _x, t2, o2, t3, a3 = STORIE[g]
    f1 = (f'mc01{g:02d}-st1', AD_DAYS[g]) if g in AD_DAYS else (None, None)
    storie.append(storia(g, 1, t1, 'nessuno', None, None, tema, 'visite al sito', *f1, cta='Guarda il feed', via={'accese': N} if g in (28, 30) else None))
    # il quiz vuole una risposta giusta: c'è solo l'11 (il costo della consegna); le domande d'opinione sono sondaggi (N2)
    storie.append(storia(g, 2, t2, 'quiz' if g == 11 else 'sondaggio', t2, o2, 'un gioco della città: ' + t2, 'commenti', cta='Rispondi'))
    if g <= 6:
        storie.append(storia(g, 3, t3, 'conto-alla-rovescia', a3, None, 'conto alla rovescia verso le luci spente del 6', 'visite al sito', cta='Attiva il promemoria'))
    else:
        storie.append(storia(g, 3, t3, 'domanda', a3, None, 'invito a nominare', 'commenti', cta='Scrivi il nome della bottega'))
# note per le storie che dipendono da cose da confermare
for v in storie:
    g = int(v['giorno'][-2:])
    if v['id'].endswith('storia-1') and g == 9:
        v['da_confermare'].append('Il reel del giorno è il fornaio, «Mestieri accesi», senza nomi')
    if g == 5 and v['id'].endswith('storia-1'): v['da_confermare'].append(SALDI)
    if g == 6 and v['id'].endswith('storia-1'): v['da_confermare'].append(BEFANA)
    if g in (28, 30) and v['id'].endswith('storia-1'): v['da_confermare'].append(CONTA)
    if g == 11 and v['id'].endswith('storia-2'): v['da_confermare'] += ['Risposta giusta del quiz: «Da 3 €»', CONSEGNA]
    # 7/1/2027 è giovedì: verificato dall'AD il 3/12/2026 col calendario, la nota non serve più

content = feed + storie
content.sort(key=lambda v: (v['giorno'], v['ora'], v['id']))
assert len(feed) == 16 and len(storie) == 90
json.dump(content, open(os.path.join(OUT, 'gennaio-parte-content.json'), 'w'), ensure_ascii=False, indent=2)
# gennaio-riserve.json lo scrive pezzi-ad-mycity.py: dentro c'è il reel di Pane Quotidiano del 9/1, in riserva dal 3/12/2026

# controlli miei (oltre a controlla-calendario.mjs)
VIETATE = re.compile(r'vinci|premio|concorso|estrazione|\bgara\b|più votat|classifica dei voti|zero commissioni|pane quotidiano|\[DA VALIDARE\]', re.I)
for v in content:
    t = json.dumps(v, ensure_ascii=False)
    t = re.sub(r'"da_confermare": \[[^\]]*\]', '', t)
    m = VIETATE.search(t)
    assert not m, (v['id'], m.group(0))
dom = [v['storia']['adesivo_testo'] for v in storie if v['id'].endswith('storia-3') and v['storia']['adesivo'] == 'domanda']
assert len(dom) == len(set(dom)) == 25
print('scritti', len(content), 'voci')
