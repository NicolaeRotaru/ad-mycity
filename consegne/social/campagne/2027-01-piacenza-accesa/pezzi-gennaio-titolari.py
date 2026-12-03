#!/usr/bin/env python3
"""La fase di gennaio di «Piacenza resta accesa», per i TITOLARI (Nicola, 4/12/2026 00:10: «le campagne devono essere
studiate per convincere i negozi ad aderire»; alla domanda su come girarla: «Solo ai titolari»).

Scrive consegne/social/mycity/calendario-gennaio-2027.json (120 voci dal 2 al 31 gennaio: un pezzo nel feed al giorno,
`mc-2027-01-DD-feed`, e tre storie, `…-storia-1/2/3`) e consegne/social/mycity/gennaio-riserve.json.
Sostituisce la versione per i cittadini, che resta archiviata in archivio-versione-cittadini/ (non si cancella).

Il filo: 2-6 gennaio il conto alla rovescia verso «mercoledì 6 gennaio, luci spente»; giovedì 7 il rilancio con la voce;
12-27 le paure del titolare, una per pezzo, ognuna con un fatto del registro; il mercoledì (13, 20, 27) la via di MyCity;
28 il finale con la voce, 31 la chiusura. Un invito solo, sempre: «Scrivi ENTRO in privato». Passiamo noi in negozio.
Chi legge ha 52-62 anni, sta 10-12 ore al banco, compra una cosa sola: più incassi con meno fatica.
"""
import json
import math
import os
import re

QUI = os.path.dirname(os.path.abspath(__file__))
CART = os.path.join(QUI, '..', '..', 'mycity')
OUT = os.path.join(CART, 'calendario-gennaio-2027.json')
OUT_RISERVE = os.path.join(CART, 'gennaio-riserve.json')
CODA = (', 9:16 vertical, photorealistic, cinematic natural light, Emilian winter atmosphere, '
        'no text, no logos, no readable signs, no recognizable real landmark, no identifiable faces.')
CODA45 = CODA.replace('9:16 vertical', '4:5 portrait')
HASH = ['#piacenza', '#negozipiacenza', '#commerciantipiacenza', '#PiacenzaRestaAccesa']
CAMPAGNA = 'piacenza-resta-accesa'
PILASTRO = 'Per chi ha un negozio'
OBIETTIVO = 'messaggi ENTRO'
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
F_BONIFICO = ('ogni lunedì il bonifico al negozio per le consegne della settimana prima: registro, pagamenti.bonifico-contanti-al-negozio e '
              'pricing.commissione. Al lancio il cliente paga in contanti alla consegna; la carta è spenta e non si promette')
F_ABBONAMENTI = ('abbonamenti ai servizi Base 100 €, Business 200 €, Premium 300 € al mese; primo mese a metà prezzo (50, 100, 150 €); '
                 'nessun vincolo, disdetta con 30 giorni; stare su MyCity e abbonarsi sono due scelte separate: registro, pricing.abbonamento, sdg.abbonamenti')
F_RISULTATO = 'il primo risultato in 2-4 settimane è un obiettivo, non una promessa: CONTESTO_BUSINESS.md, paletto 4'
F_STORIA = 'la storia delle 8:00, delle 13:00 e delle 20:30 esce agli orari fissi del controllo (08:00, 13:00, 20:30): «mattina presto» è le 8:00'

INVITO = 'Hai un negozio, un bar o una bottega a Piacenza? Scrivi ENTRO in privato: passiamo noi in negozio, quando ti è comodo.'
COSTI = 'Entrare e stare su MyCity non costa niente. Paghi il 10% solo su quello che vendi tramite MyCity.'

POOL = {
    'serranda': "Shopkeeper's hands lifting a metal roller shutter at early morning in an old Emilian town, brick arcade, mist, warm light spilling out of the shop, seen from behind, 35mm f/2",
    'banco': 'Warm loaves of bread and a small notebook on a worn wooden shop counter, soft morning window light, 50mm f/1.8, only hands in frame',
    'telefono': 'A smartphone glowing on a wooden shop counter next to a paper bag and a pen, warm evening light, shallow depth of field, screen blurred and unreadable, 50mm, no people',
    'vetrina': 'A single small shop window glowing warm at the end of a foggy brick arcade in the evening, the rest of the street dark, blue hour, 35mm, no people',
    'luci': 'Strings of warm white Christmas lights under a brick arcade at blue hour, empty cobblestone street, light fog, 24mm f/2.8, generic northern Italian town, no people',
    'luci-spente': 'A brick arcade at night with unlit string lights hanging between the arches, one shop window still glowing warm, wet cobblestones, light fog, 35mm, no people',
    'bici': 'A delivery cyclist seen from behind riding under a brick arcade at dusk with a paper shopping bag in the front basket, fog, motion blur, 35mm',
    'sacchetto': "Close-up of a shopkeeper's hands handing a paper bag across a wooden counter in a small Italian shop, warm light, shallow depth of field, 50mm, hands only",
    'chiusura': 'A small shop seen from the street at closing time, lights half off, roller shutter half down, warm light inside, fog, 35mm, no people',
    'quaderno': "Hands of a shopkeeper writing in a ledger at a wooden counter in the evening, warm lamp, 50mm f/1.8, hands only",
    'porta': 'The glass door of a small shop at night with warm light inside under a brick arcade, fog outside, 35mm, no people',
    'sera': 'Person seen from behind sitting on a stool in a closed shop in the evening looking at a smartphone, warm lamp light, 35mm',
    'colleghi': 'Two shopkeepers seen from behind talking in the doorway of two neighbouring small shops under a brick arcade on a misty morning, 35mm',
    'scaffale': 'Wooden shelves with jars of honey and jam in a small Italian grocery, warm light, shallow depth of field, 50mm, no people',
}


def foto(id_, chiave, formato='9:16'):
    return {'id': id_, 'formato': formato, 'prompt': POOL[chiave] + (CODA if formato == '9:16' else CODA45)}


class Foto:
    """Tiene l'elenco delle foto di un pezzo: F('serranda') restituisce l'id e registra il prompt."""
    def __init__(self, pref, formato='9:16'):
        self.pref, self.formato, self.lista, self.mappa = pref, formato, [], {}

    def __call__(self, chiave):
        if chiave not in self.mappa:
            id_ = f'{self.pref}-{"abcdefgh"[len(self.lista)]}'
            self.mappa[chiave] = id_
            self.lista.append(foto(id_, chiave, self.formato))
        return self.mappa[chiave]


def video(id_, prompt):
    return {'id': id_, 'prompt': prompt + ', 5 seconds, photorealistic, no text, no faces'}


def sc(testo, voce=None, durata=3, foto=None, stile='frase', sotto=None, via=None):
    if voce:  # la durata non scende mai sotto i 16 caratteri al secondo della voce
        durata = max(durata, math.ceil(len(voce) / 16.0 * 2) / 2)
    s = {'durata': durata, 'testo': testo, 'sotto': sotto, 'foto': foto, 'stile': stile}
    if voce is not None:
        s['voce'] = voce
    if via is not None and stile != 'cta':
        s['via'], s['foto'] = via, None
    return s


VIA = {'accese': N, 'nomi': NOMI[:N]}
UNA = 'La prima vetrina accesa è Pane Quotidiano. La prossima può essere la tua.'
PIU = 'Ogni vetrina accesa è un\'attività di Piacenza entrata su MyCity. La prossima può essere la tua.'
V = []
GIORNI = ['sab', 'dom', 'lun', 'mar', 'mer', 'gio', 'ven']  # il 2/1/2027 è sabato


def base(giorno, ora, formato, titolo, gancio, **kw):
    v = {'id': f'mc-{giorno}-feed', 'marchio': 'mycity', 'giorno': giorno, 'ora': ora, 'formato': formato,
         'canali': ['instagram', 'facebook', 'tiktok'], 'campagna': CAMPAGNA, 'pilastro': PILASTRO, 'obiettivo': OBIETTIVO,
         'titolo': titolo, 'gancio': gancio}
    v.update(kw)
    return v


def reel(dd, ora, titolo, gancio, scene, fotos, didascalia, tiktok, fatti, umore='calmo', bpm=84, perche=None, commento=None,
         primo=None, extra=None):
    giorno = f'2027-01-{dd}'
    voce = any(s.get('voce') for s in scene)
    v = base(giorno, ora, 'reel', titolo, gancio, scene=scene, foto_ai=fotos.lista, musica={'umore': umore, 'bpm': bpm},
             didascalia=didascalia, testo_tiktok=tiktok, hashtag=HASH, cta='Scrivi ENTRO in privato', link=None,
             primo_commento=primo, etichetta_ai=True, da_confermare=list(fatti), stato='da_approvare')
    v['formato_virale'] = titolo
    v['perche_virale'] = perche or 'Parla al titolare di una sua paura vera e la scioglie con un fatto: un collega lo manda a un collega, ed è così che decide il negoziante.'
    v['loop'] = 'Finisce sull\'invito e ricomincia dalla prima scena.'
    v['commento'] = commento or 'Hai un negozio a Piacenza? Scrivici ENTRO in privato.'
    if voce:
        v['video_ai'] = [video(f['id'], 'Slow cinematic camera move, subtle motion, ' + f['prompt'].split(', 9:16')[0]) for f in fotos.lista[:4]]
    if extra:
        v.update(extra)
    V.append(v)


def carosello(dd, ora, titolo, gancio, slide, fotos, didascalia, tiktok, fatti, primo=None):
    giorno = f'2027-01-{dd}'
    V.append(base(giorno, ora, 'carosello', titolo, gancio, slide=slide, foto_ai=fotos.lista, musica={'umore': 'calmo', 'bpm': 84},
                  didascalia=didascalia, testo_tiktok=tiktok, hashtag=HASH, cta='Salva il post e scrivi ENTRO in privato', link=None,
                  primo_commento=primo, etichetta_ai=bool(fotos.lista), da_confermare=list(fatti), stato='da_approvare'))


def post(dd, ora, titolo, gancio, testo, foto_id, fotos, didascalia, tiktok, fatti, primo=None, via=None, tit_slide=None):
    giorno = f'2027-01-{dd}'
    sl = {'titolo': tit_slide or titolo, 'testo': testo, 'foto': foto_id}
    if via is not None:
        sl['via'], sl['foto'] = via, None
    V.append(base(giorno, ora, 'post', titolo, gancio, slide=[sl], foto_ai=fotos.lista if fotos else [],
                  musica={'umore': 'calmo', 'bpm': 84}, didascalia=didascalia, testo_tiktok=tiktok, hashtag=HASH,
                  cta='Scrivi ENTRO in privato', link=None, primo_commento=primo,
                  etichetta_ai=bool(fotos and fotos.lista), da_confermare=list(fatti), stato='da_approvare'))


def s_(testo, titolo=None):
    return {'titolo': titolo, 'testo': testo}


def sl(titolo, testo, foto=None):
    return {'titolo': titolo, 'testo': testo, 'foto': foto}


# ══ i pezzi del feed ════════════════════════════════════════════════════════════════════════════════════

# ── sab 2: gennaio arriva (reel con voce) ──
f = Foto('mc0102v')
reel('02', '20:30', 'Gennaio arriva: il momento di entrare', 'Gennaio arriva.', [
    sc('Gennaio arriva.', 'Gennaio arriva. Mercoledì si spengono le luci di Natale.', 3, f('luci'), 'gancio', sotto='mercoledì 6 gennaio'),
    sc('La gente esce meno.', 'La gente esce meno. Il banco, però, lo apri lo stesso.', 3, f('serranda')),
    sc('Ma hai più tempo.', 'Ma a gennaio hai anche più tempo. È il momento giusto per entrare.', 3.5, f('banco')),
    sc('Entrare non costa niente.', 'Entrare su MyCity non costa niente. La pagina la prepariamo noi.', 3.5, f('vetrina'), sotto='La pagina la prepariamo noi.'),
    sc('I clienti restano tuoi.', 'E i clienti restano tuoi.', 2.5, f('sacchetto')),
    sc('Accendi la tua vetrina.', 'Scrivi ENTRO in privato. Passiamo noi in negozio.', 3, f('porta'), 'cta', sotto='Scrivi ENTRO in privato.'),
], f,
    'Gennaio arriva, e mercoledì 6 le luci di Natale si spengono: a Piacenza la gente esce meno. Ma in negozio si respira, e hai più tempo.\n\n'
    f'{COSTI} La pagina la prepariamo noi. I clienti restano tuoi.\n\n{INVITO}',
    'Hai un negozio a Piacenza? Gennaio è il momento di entrare su MyCity: non costa niente, la pagina la prepariamo noi. Scrivi ENTRO. #piacenza #negozipiacenza',
    [LUCI, F_GRATIS, F_DIECI, F_PAGINA, F_CLIENTI], 'caldo', 78, commento='Hai un negozio a Piacenza? Scrivici ENTRO in privato.')

# ── dom 3: perché gennaio è il momento (carosello) ──
f = Foto('mc0103', '4:5')
carosello('03', '20:30', 'Perché gennaio è il momento di entrare', 'Gennaio è il momento di entrare.', [
    sl('Gennaio è il momento.', 'Dopo le feste in negozio si respira. Hai più tempo per decidere, senza fretta.', f('luci-spente')),
    sl('Il tempo c\'è.', 'La pagina la prepariamo noi: passiamo in negozio e tu guardi l\'anteprima.'),
    sl('Entrare non costa niente.', 'Paghi il 10% solo su quello che vendi tramite MyCity.'),
    sl('Il cliente ordina anche la sera.', 'Ordina dal telefono, a qualunque ora. Consegniamo noi, fino a 5 km.'),
    sl('I clienti restano tuoi.', 'Vedi chi ti compra, e i contatti sono tuoi.'),
    sl('Scrivi ENTRO.', 'In privato. Passiamo noi in negozio, quando ti è comodo.', f('porta')),
], f,
    f'Per chi ha un negozio a Piacenza, gennaio è il mese giusto per entrare su MyCity: dopo le feste hai più tempo, e la pagina la prepariamo noi.\n\n{COSTI} Consegniamo noi, fino a 5 km: la consegna la paga il cliente, da 3 €. I clienti restano tuoi.\n\n{INVITO}',
    'Gennaio, più tempo in negozio: è il momento di entrare su MyCity. Non costa niente. Scrivi ENTRO. #piacenza #negozipiacenza',
    [F_GRATIS, F_DIECI, F_PAGINA, F_CONSEGNA, F_CLIENTI])

# ── lun 4: mancano due giorni (reel con voce) ──
f = Foto('mc0104v')
reel('04', '20:30', 'Mancano due giorni: poi la via torna buia', 'Mancano due giorni.', [
    sc('Mancano due giorni.', 'Mancano due giorni al sei gennaio.', 2.5, f('luci'), 'gancio', sotto='mercoledì 6 gennaio, luci spente'),
    sc('Poi le luci si spengono.', 'Poi le luci di Natale si spengono, e la via torna più buia.', 3, f('luci-spente')),
    sc('A gennaio hai più tempo.', 'A gennaio in negozio si respira. Hai più tempo.', 3, f('quaderno')),
    sc('Il momento è questo.', 'Il momento di entrare su MyCity è questo.', 3, f('vetrina')),
    sc('Entrare non costa niente.', 'Entrare non costa niente. Paghi il dieci per cento solo su quello che vendi con MyCity.', 5, f('banco'), 'numero', sotto='Paghi il 10% solo su quello che vendi con MyCity.'),
    sc('Accendi la tua vetrina.', 'Scrivi ENTRO in privato.', 2.5, f('porta'), 'cta', sotto='Passiamo noi in negozio.'),
], f,
    'Mancano due giorni a mercoledì 6 gennaio: le luci di Natale a Piacenza si spengono. A gennaio la gente esce meno, e in negozio hai più tempo.\n\n'
    f'{COSTI} Dentro ci sono la pagina, la cassa, la consegna e i clienti nuovi.\n\n{INVITO}',
    'Mancano due giorni: il 6 gennaio le luci di Natale si spengono. La tua vetrina può restare accesa su MyCity. Scrivi ENTRO. #piacenza #negozipiacenza',
    [LUCI, F_GRATIS, F_DIECI], 'calmo', 80, perche='Il conto alla rovescia dà una scadenza a una decisione che il titolare rimanda: la vede, la sente vicina, e la manda a un collega di via.')

# ── mar 5: domani si spengono (post) ──
f = Foto('mc0105', '4:5')
post('05', '13:00', 'Domani sera si spengono le luci di Natale', 'Domani si spengono le luci.',
     'Mercoledì 6 gennaio. La vetrina del tuo negozio può restare accesa.', f('luci'), f,
     'Domani, mercoledì 6 gennaio, le luci di Natale a Piacenza si spengono.\nLa vetrina del tuo negozio può restare accesa: entrare su MyCity non costa niente, e la pagina la prepariamo noi.\n\n' + INVITO,
     'Domani si spengono le luci di Natale a Piacenza. La tua vetrina può restare accesa su MyCity. Scrivi ENTRO. #piacenza #negozipiacenza',
     [LUCI, F_GRATIS, F_PAGINA], tit_slide='Domani si spengono le luci.')

# ── mer 6: stasera si spengono (reel senza voce) ──
f = Foto('mc0106v')
reel('06', '20:30', 'Stasera si spengono le luci di Natale', 'Stasera si spengono le luci.', [
    sc('Stasera si spengono le luci.', None, 3, f('luci'), 'gancio', sotto='6 gennaio'),
    sc('Poi la via torna buia.', None, 3, f('luci-spente')),
    sc('Restano accese le vetrine di MyCity.', None, 4, None, 'frase', sotto='Ogni vetrina accesa è un\'attività entrata.', via=dict(VIA)),
    sc('E la tua?', None, 3, f('porta'), 'domanda'),
    sc('Entrare non costa niente.', None, 3.5, f('vetrina'), 'numero', sotto='Paghi il 10% solo su quello che vendi con MyCity.'),
    sc('Scrivi ENTRO in privato.', None, 3, f('serranda'), 'cta', sotto='Passiamo noi in negozio.'),
], f,
    'Stasera, 6 gennaio, a Piacenza si spengono le luci di Natale. Restano accese le vetrine entrate su MyCity: ogni vetrina accesa è un\'attività che ci ha detto sì a comparire.\n\n'
    f'{COSTI}\n\n{INVITO}',
    'Stasera si spengono le luci di Natale a Piacenza. La tua vetrina può restare accesa su MyCity. Scrivi ENTRO. #piacenza #negozipiacenza',
    [LUCI, F_GRATIS, F_DIECI, CONSENSO_PQ, CONTA], 'calmo', 80)

# ── gio 7: il rilancio (reel con voce) ──
f = Foto('mc0107v')
reel('07', '13:00', 'Stanotte hanno spento le luci di Natale: la tua vetrina può restare accesa', 'Stanotte hanno spento le luci.', [
    sc('Stanotte hanno spento le luci di Natale.', 'Stanotte hanno spento le luci di Natale.', 3, f('luci-spente'), 'gancio'),
    sc('La tua vetrina può restare accesa.', 'La tua vetrina può restare accesa.', 3, f('vetrina')),
    sc('Questa è la via di MyCity.', 'Questa è la via di MyCity. Ogni vetrina accesa è un\'attività entrata.', 4, None, 'frase',
       sotto='Ogni vetrina accesa è un\'attività di Piacenza.', via={**VIA, 'spegni': True}),
    sc('Entrare non costa niente.', 'Entrare non costa niente. Paghi il dieci per cento solo su quello che vendi con MyCity.', 5, f('banco'), 'numero', sotto='Paghi il 10% solo su quello che vendi con MyCity.'),
    sc('Pagina e consegne: noi.', 'La pagina e le consegne le facciamo noi. I clienti restano tuoi.', 4, f('bici'), sotto='I clienti restano tuoi.'),
    sc('Accendi la tua vetrina.', 'Scrivi ENTRO in privato. Passiamo noi in negozio.', 3, f('porta'), 'cta', sotto='Scrivi ENTRO in privato.'),
], f,
    'Stanotte a Piacenza hanno spento le luci di Natale. La tua vetrina può restare accesa.\n\n'
    'Questa è la via di MyCity: ogni vetrina accesa è un\'attività di Piacenza entrata su MyCity, che ci ha detto sì a comparire.\n\n'
    f'{COSTI} La pagina e le consegne le facciamo noi, fino a 5 km: la consegna la paga il cliente, da 3 €. I clienti restano tuoi.\n\n{INVITO}',
    'Stanotte hanno spento le luci di Natale a Piacenza. La tua vetrina può restare accesa su MyCity. Entrare non costa niente. Scrivi ENTRO. #piacenza #negozipiacenza',
    [LUCI, F_GRATIS, F_DIECI, F_PAGINA, F_CONSEGNA, F_CLIENTI, CONSENSO_PQ, CONTA,
     'se Pane Quotidiano non dice sì, la scena 3 mostra la via con 0 vetrine accese e la voce dice «Questa è la via di MyCity. Ogni vetrina sarà un\'attività entrata»: voce da rifare',
     'pubblicità: è il pezzo da sponsorizzare ai titolari di Piacenza (piano dei 100 €)'],
    'caldo', 78, perche='È il rilancio che il titolare aspettava dal 7 dicembre: le luci sono spente davvero, e in 26 secondi trova costo, lavoro e clienti. Lo manda al collega di via.',
    commento='Hai un negozio a Piacenza? Scrivici ENTRO in privato.',
    primo='Costi, consegna, clienti: le domande di tutti i negozianti. Rispondiamo qui sotto, oppure in privato con ENTRO.')

# ── ven 8: tu al banco, la pagina a noi (post) ──
f = Foto('mc0108', '4:5')
post('08', '13:00', 'Tu stai al banco, la pagina la facciamo noi', 'Tu al banco, la pagina a noi.',
     'La pagina del negozio la prepariamo noi, coi tuoi prodotti. Prima che esca la guardi e dici sì.', f('banco'), f,
     'Se stai al banco dalla mattina alla sera, la pagina del negozio non devi farla tu.\nPassiamo noi in negozio, raccogliamo i tuoi prodotti e prepariamo la tua pagina su MyCity. Prima che esca la guardi, e dici sì o ci dici cosa cambiare.\n\n' + COSTI + '\n\n' + INVITO,
     'Tu stai al banco, la pagina su MyCity la prepariamo noi. Non costa niente entrare. Scrivi ENTRO. #piacenza #negozipiacenza',
     [F_PAGINA, F_GRATIS, F_DIECI], tit_slide='Tu stai al banco.')

# ── sab 9: il banco è pieno, l'ordine arriva (post) ──
f = Foto('mc0109', '4:5')
post('09', '13:00', 'Il banco è pieno e l\'ordine arriva lo stesso', 'Il banco è pieno. L\'ordine arriva.',
     'Mentre servi, un cliente ordina dal telefono. Tu lo vedi quando l\'app suona.', f('telefono'), f,
     'Sabato, il banco è pieno. Intanto un cliente ordina dal telefono.\nSul tuo telefono suona l\'app, e vedi solo l\'ordine. Tu prepari, noi consegniamo nella fascia scelta dal cliente.\n\n' + COSTI + '\n\n' + INVITO,
     'Il banco è pieno e un cliente ordina dal telefono: su MyCity l\'app suona, tu prepari, noi consegniamo. Scrivi ENTRO. #piacenza #negozipiacenza',
     [F_APP, F_CONSEGNA, F_GRATIS, F_DIECI], tit_slide='Il banco è pieno.')

# ── dom 10: le tre domande (reel senza voce) ──
f = Foto('mc0110v')
reel('10', '20:30', 'Le tre domande che ogni titolare si fa prima di lunedì', 'Prima di lunedì, tre domande.', [
    sc('Prima di lunedì, tre domande.', None, 3, f('chiusura'), 'gancio', sotto='ogni titolare se le fa'),
    sc('Quanto costa?', None, 3, f('quaderno'), 'domanda', sotto='Entrare: niente.'),
    sc('Chi fa il lavoro?', None, 3, f('banco'), 'domanda', sotto='La pagina la prepariamo noi.'),
    sc('Chi consegna?', None, 3, f('bici'), 'domanda', sotto='Noi. La paga il cliente, da 3 €.'),
    sc('Da domani, le risposte.', None, 3, f('porta'), sotto='Una al giorno, con un fatto.'),
    sc('Scrivi ENTRO in privato.', None, 3, f('vetrina'), 'cta', sotto='Passiamo noi in negozio.'),
], f,
    'Domenica sera, a negozio chiuso, ogni titolare si fa le stesse tre domande: quanto costa, chi fa il lavoro, chi consegna.\n\n'
    f'Da domani le risposte, una al giorno, con un fatto. Intanto: entrare su MyCity non costa niente, la pagina la prepariamo noi, la consegna (da 3 € per il cliente) la facciamo noi.\n\n{INVITO}',
    'Tre domande di ogni negoziante di Piacenza: quanto costa, chi lavora, chi consegna. Le risposte da domani. Scrivi ENTRO. #piacenza #negozipiacenza',
    [F_GRATIS, F_PAGINA, F_CONSEGNA], 'calmo', 80)

# ── lun 11: una paura al giorno (post) ──
post('11', '13:00', 'Da oggi una paura al giorno, con un fatto', 'Una paura al giorno, con un fatto.',
     'Quanto costa? Chi lavora? Di chi sono i clienti? Rispondiamo una per volta, con un fatto.', None, None,
     'Da oggi, ogni giorno, una paura di chi ha un negozio a Piacenza e una risposta con un fatto: quanto costa, cosa c\'è nel 10%, chi prepara la pagina, chi consegna, di chi sono i clienti.\n\nCome in negozio: una cosa alla volta.\n\n' + INVITO,
     'Una paura al giorno di chi ha un negozio a Piacenza, e una risposta vera. Scrivi ENTRO. #piacenza #negozipiacenza',
     [], primo='Qual è la domanda che ti manca prima di dire sì? Scrivila qui sotto: rispondiamo a tutti.', tit_slide='Una paura al giorno.')

# ── mar 12: quanto costa (reel con voce) ──
f = Foto('mc0112v')
reel('12', '20:30', 'Quanto costa entrare su MyCity', 'Quanto costa entrare?', [
    sc('Quanto costa entrare?', 'Quanto costa entrare su MyCity? Niente.', 3, f('quaderno'), 'gancio'),
    sc('10%', 'Paghi il dieci per cento, solo su quello che vendi tramite MyCity.', 4, f('banco'), 'numero', sotto='solo su quello che vendi'),
    sc('Anche sui clienti che avevi già.', 'Anche sugli ordini dei clienti che avevi già. Te lo diciamo chiaro.', 4, f('sacchetto'), sotto='Te lo diciamo chiaro.'),
    sc('Dentro c\'è tutto.', 'Dentro ci sono la tua pagina, la cassa, la consegna e i clienti nuovi.', 4.5, f('bici'), 'lista'),
    sc('Le piattaforme: 15-30%.', 'Le piattaforme di consegna chiedono spesso dal quindici al trenta per cento.', 4.5, f('telefono'), 'numero', sotto='Spesso, non sempre.'),
    sc('Scrivi ENTRO in privato.', 'Scrivi ENTRO in privato. Passiamo noi in negozio.', 3, f('porta'), 'cta'),
], f,
    'Quanto costa entrare su MyCity? Niente: entrare e stare su MyCity non costa niente.\n\n'
    'Paghi il 10% solo su quello che vendi tramite MyCity, anche sugli ordini dei clienti che avevi già. Te lo diciamo chiaro. Dentro ci sono la tua pagina, la cassa, la consegna e i clienti nuovi. Le piattaforme di consegna chiedono spesso dal 15 al 30%.\n\n' + INVITO,
    'Quanto costa entrare su MyCity? Niente. Paghi il 10% solo su quello che vendi tramite MyCity. Scrivi ENTRO. #piacenza #negozipiacenza',
    [F_GRATIS, F_DIECI, F_PIATTAFORME, F_PAGINA, F_CONSEGNA], 'calmo', 82,
    perche='Risponde in 26 secondi alla prima paura del titolare, il costo, e lo fa dicendo anche la parte scomoda: il 10% vale su tutto. La fiducia nasce da lì.')

# ── mer 13, 20, 27: la via di MyCity (post) ──
def viapost(giorno, titolo, apertura, buia=False):
    dd = giorno[-2:]
    testo = 'La via di MyCity è ancora buia. La prima vetrina può essere la tua.' if buia else (UNA if N == 1 else PIU)
    corpo = ('Per ora la via è buia: la prima vetrina può essere la tua.' if buia else
             ('Per ora la vetrina accesa è una: Pane Quotidiano, il primo negozio entrato.' if N == 1 else
              'Ogni vetrina accesa è un\'attività di Piacenza entrata su MyCity, che ci ha detto sì a comparire qui. I nomi sono sulle tende.'))
    via = {'accese': 0} if buia else {'accese': N, 'nomi': NOMI[:N]}
    v = base(giorno, '13:00', 'post', titolo, titolo, slide=[{'titolo': titolo, 'testo': testo, 'foto': None, 'via': via}],
             foto_ai=[], musica={'umore': 'calmo', 'bpm': 84},
             didascalia=(f'{apertura}\n{corpo}\n\n'
                         'Hai un negozio, un bar o una bottega a Piacenza? Entrare non costa niente: paghi il 10% solo su quello che vendi tramite MyCity.\n'
                         'Scrivi ENTRO in privato: la tua vetrina si accende quando entri.'),
             testo_tiktok=f'{titolo}: i negozi di Piacenza entrati finora. Il prossimo sei tu? Scrivi ENTRO. #piacenza #negozipiacenza',
             hashtag=HASH, cta='Scrivi ENTRO in privato', link=None, primo_commento=None, etichetta_ai=False,
             da_confermare=([F_GRATIS, F_DIECI] if buia else
                            ['testo della slide se le vetrine accese sono più di una: «' + PIU + '»; con una sola: «' + UNA + '»',
                             'se nessuna attività ha detto sì a comparire, il post esce nella versione di riserva «via ancora buia» (gennaio-riserve.json)',
                             CONTA, CONSENSO_PQ, F_GRATIS, F_DIECI]),
             stato='da_approvare')
    return v


for g, t, a in [('2027-01-13', 'La via di MyCity: 13 gennaio', 'La via di MyCity, al 13 gennaio.'),
                ('2027-01-20', 'La via di MyCity: 20 gennaio', 'La via di MyCity, al 20 gennaio.'),
                ('2027-01-27', 'La via di MyCity: 27 gennaio', 'La via di MyCity, a quattro giorni dalla fine di gennaio.')]:
    V.append(viapost(g, t, a))

# ── gio 14: cosa c'è nel 10% (carosello) ──
f = Foto('mc0114', '4:5')
carosello('14', '13:00', 'Cosa c\'è dentro il 10%', 'Cosa c\'è dentro il 10%?', [
    sl('Cosa c\'è dentro il 10%?', 'Non è solo la consegna. Ecco cosa paghi.', f('quaderno')),
    sl('La tua pagina.', 'Il sito del negozio, preparato da noi coi tuoi prodotti.'),
    sl('La cassa.', 'Gli ordini arrivano già con tutto: cosa, quando, dove.'),
    sl('La consegna.', 'In bici, fino a 5 km, in sette fasce. La consegna la paga il cliente, da 3 €.', f('bici')),
    sl('I clienti nuovi.', 'Chi cerca a Piacenza un posto dove ordinare trova anche te.'),
    sl('Gli altri chiedono di più.', 'Le piattaforme di consegna chiedono spesso dal 15 al 30%. MyCity il 10%.'),
    sl('Scrivi ENTRO.', 'Paghi il 10% solo su quello che vendi tramite MyCity, anche sui clienti che avevi già. In privato.', f('porta')),
], f,
    'Cosa c\'è dentro il 10%? Non è solo la consegna: sono la tua pagina, la cassa, la consegna in bici fino a 5 km e i clienti nuovi.\n\n'
    'Le piattaforme di consegna chiedono spesso dal 15 al 30%. Su MyCity paghi il 10% solo su quello che vendi tramite MyCity, anche sui clienti che avevi già: te lo diciamo chiaro. Entrare non costa niente.\n\n' + INVITO,
    'Cosa c\'è nel 10% di MyCity: pagina, cassa, consegna e clienti nuovi. Altrove spesso 15-30%. Scrivi ENTRO. #piacenza #negozipiacenza',
    [F_DIECI, F_PIATTAFORME, F_PAGINA, F_CONSEGNA, F_GRATIS])

# ── ven 15: un ordine passo per passo (reel con voce) ──
f = Foto('mc0115v')
reel('15', '20:30', 'Un ordine su MyCity, passo per passo', 'Un ordine, passo per passo.', [
    sc('Un ordine, passo per passo.', 'Un ordine su MyCity, passo per passo.', 2.5, f('banco'), 'gancio'),
    sc('1. Arriva l\'ordine.', 'Uno: il cliente ordina dal telefono, anche a negozio chiuso.', 3.5, f('telefono'), 'numero'),
    sc('2. L\'app suona.', 'Due: sul tuo telefono suona l\'app. Vedi solo l\'ordine.', 3.5, f('sera'), 'numero'),
    sc('3. Prepari.', 'Tre: prepari, con calma, quello che ha chiesto.', 3, f('sacchetto'), 'numero'),
    sc('4. Consegniamo.', 'Quattro: consegniamo noi, nella fascia che il cliente ha scelto.', 4, f('bici'), 'numero', sotto='Fino a 5 km. La paga il cliente, da 3 €.'),
    sc('Scrivi ENTRO in privato.', 'Scrivi ENTRO in privato. Passiamo noi in negozio.', 3, f('porta'), 'cta'),
], f,
    'Come funziona un ordine su MyCity, passo per passo:\n1. Il cliente ordina dal telefono, anche a negozio chiuso.\n2. Sul tuo telefono suona l\'app: vedi solo l\'ordine.\n3. Tu prepari.\n4. Consegniamo noi, in bici, nella fascia che il cliente ha scelto, fino a 5 km. La consegna la paga il cliente, da 3 €.\n\n'
    f'{COSTI}\n\n{INVITO}',
    'Un ordine su MyCity: arriva, l\'app suona, tu prepari, noi consegniamo. Scrivi ENTRO. #piacenza #negozipiacenza',
    [F_APP, F_CONSEGNA, F_GRATIS, F_DIECI], 'calmo', 84,
    perche='Mostra il lavoro vero del titolare in quattro passi: l\'unico suo è «prepari». Per chi sta 10 ore al banco è il motivo per dire sì.')

# ── sab 16: chi prepara la pagina (carosello) ──
f = Foto('mc0116', '4:5')
carosello('16', '20:30', 'Chi prepara la pagina del negozio', 'Chi prepara la pagina? Noi.', [
    sl('Chi prepara la pagina?', 'Noi. Tu non devi scrivere niente.', f('banco')),
    sl('Passiamo in negozio.', 'Quando ti è comodo, anche a negozio aperto.'),
    sl('Raccogliamo i tuoi prodotti.', 'Una foto per prodotto, e scriviamo noi le schede.', f('scaffale')),
    sl('Tu guardi l\'anteprima.', 'Prima che esca la pagina la guardi, e dici sì.'),
    sl('Cambi quello che vuoi.', 'Se qualcosa non ti piace, lo diciamo e si sistema prima di accenderla.'),
    sl('Scrivi ENTRO.', 'In privato. Passiamo noi.', f('porta')),
], f,
    'Chi prepara la pagina del tuo negozio su MyCity? Noi. Tu non devi scrivere niente.\n\n'
    'Passiamo in negozio quando ti è comodo, raccogliamo i tuoi prodotti e prepariamo la pagina. Prima che esca la guardi e dici sì, o ci dici cosa cambiare.\n\n' + COSTI + '\n\n' + INVITO,
    'Chi prepara la pagina del tuo negozio su MyCity? Noi, tu dici solo sì. Scrivi ENTRO. #piacenza #negozipiacenza',
    [F_PAGINA, F_APP, F_GRATIS, F_DIECI])

# ── dom 17: chi consegna (post) ──
f = Foto('mc0117', '4:5')
post('17', '20:30', 'Chi consegna? Noi, in bici', 'Chi consegna? Noi, in bici.',
     'Sette fasce, dalle 7:30 alle 21. La consegna la paga il cliente, da 3 €. Tu prepari, e basta.', f('bici'), f,
     'Chi consegna? Noi, in bici, fino a 5 km dal tuo negozio, in sette fasce dalle 7:30 alle 21.\nLa consegna la paga il cliente, da 3 €. Tu prepari, e basta.\n\n' + COSTI + '\n\n' + INVITO,
     'Chi consegna per i negozi di Piacenza su MyCity? Noi, in bici, fino a 5 km. Scrivi ENTRO. #piacenza #negozipiacenza',
     [F_CONSEGNA, F_GRATIS, F_DIECI], tit_slide='Chi consegna? Noi.')

# ── lun 18: di chi sono i clienti (carosello) ──
f = Foto('mc0118', '4:5')
carosello('18', '13:00', 'I clienti di chi sono', 'I clienti di chi sono?', [
    sl('I clienti di chi sono?', 'Del negozio. Non nostri.', f('sacchetto')),
    sl('Vedi chi ti compra.', 'Ogni ordine ha il nome di chi l\'ha fatto.'),
    sl('I contatti sono tuoi.', 'Li scarichi quando vuoi.'),
    sl('Il 10% vale per tutti.', 'Anche per i clienti che avevi già: il 10% è su tutto quello che passa da MyCity. Te lo diciamo chiaro.'),
    sl('Gli altri clienti sono un di più.', 'Chi cerca a Piacenza dove ordinare trova anche il tuo negozio.'),
    sl('Scrivi ENTRO.', 'In privato. Passiamo noi in negozio.', f('porta')),
], f,
    'I clienti di chi sono? Del negozio. Su MyCity vedi chi ti compra e i contatti li scarichi quando vuoi.\n\n'
    'Una cosa te la diciamo chiara: il 10% vale su tutto quello che passa da MyCity, anche sui clienti che avevi già. Paghi il 10% solo su quello che vendi tramite MyCity. Entrare non costa niente.\n\n' + INVITO,
    'I clienti di MyCity sono del negozio: vedi chi ti compra, i contatti sono tuoi. Scrivi ENTRO. #piacenza #negozipiacenza',
    [F_CLIENTI, F_DIECI, F_GRATIS])

# ── mar 19: un'altra app? (reel con voce) ──
f = Foto('mc0119v')
reel('19', '20:30', 'Un\'altra app da imparare? No', 'Un\'altra app da imparare?', [
    sc('Un\'altra app da imparare?', 'Un\'altra app da imparare? No.', 2.5, f('sera'), 'gancio'),
    sc('Una sola, che suona.', 'Ne hai una sola, che suona quando arriva un ordine.', 3.5, f('telefono')),
    sc('Mostra solo gli ordini.', 'Mostra solo gli ordini. Niente gestionali da imparare.', 3.5, f('banco')),
    sc('La pagina la facciamo noi.', 'La pagina del negozio la prepariamo noi. Tu guardi l\'anteprima e dici sì.', 4.5, f('quaderno'), sotto='Tu dici sì.'),
    sc('Tu stai al banco.', 'Tu continui a fare quello che sai fare: stare al banco.', 3.5, f('serranda')),
    sc('Scrivi ENTRO in privato.', 'Scrivi ENTRO in privato. Passiamo noi in negozio.', 3, f('porta'), 'cta'),
], f,
    'Un\'altra app da imparare? No. Su MyCity ne hai una sola, che suona quando arriva un ordine e mostra solo gli ordini. Niente gestionali.\n\n'
    'La pagina del negozio la prepariamo noi: tu guardi l\'anteprima e dici sì. Tu continui a fare quello che sai fare, stare al banco, a Piacenza.\n\n' + COSTI + '\n\n' + INVITO,
    'Un\'altra app da imparare? No: su MyCity una sola, che suona quando arriva un ordine. Scrivi ENTRO. #piacenza #negozipiacenza',
    [F_APP, F_PAGINA, F_GRATIS, F_DIECI], 'calmo', 82,
    perche='Toglie la paura più concreta di chi non vuole gestionali: niente da imparare, solo un telefono che suona. È la risposta che il titolare racconta al collega.')

# ── gio 21: chi può entrare (reel con voce) ──
f = Foto('mc0121v')
reel('21', '13:00', 'Chi può entrare su MyCity', 'Chi può entrare?', [
    sc('Chi può entrare?', 'Chi può entrare su MyCity?', 2, f('porta'), 'gancio'),
    sc('Negozi, bar, botteghe.', 'Negozi, bar, ristoranti, artigiani: tutte le attività che vendono qualcosa.', 4.5, f('scaffale'), 'lista'),
    sc('Le catene no.', 'Le catene e i franchising no. Qui entrano le attività di Piacenza.', 4, f('colleghi'), sotto='Qui entrano le attività di Piacenza.'),
    sc('Anche l\'impresa di famiglia.', 'Anche se è un\'impresa di famiglia, con due persone al banco.', 3.5, f('banco')),
    sc('Entrare non costa niente.', 'Entrare non costa niente. Paghi il dieci per cento solo su quello che vendi tramite MyCity.', 5, f('vetrina'), 'numero', sotto='Paghi il 10% solo su quello che vendi.'),
    sc('Scrivi ENTRO in privato.', 'Scrivi ENTRO in privato. Passiamo noi in negozio.', 3, f('serranda'), 'cta'),
], f,
    'Chi può entrare su MyCity? Negozi, bar, ristoranti, artigiani: tutte le attività di Piacenza che vendono qualcosa. Le catene e i franchising no.\n\n'
    f'{COSTI}\n\n{INVITO}',
    'Chi può entrare su MyCity? Negozi, bar, ristoranti e artigiani di Piacenza. Le catene no. Scrivi ENTRO. #piacenza #negozipiacenza',
    [F_CHI, F_GRATIS, F_DIECI], 'calmo', 84)

# ── ven 22: quando arrivano i soldi (carosello) ──
f = Foto('mc0122', '4:5')
carosello('22', '13:00', 'Quando arrivano i soldi', 'Quando arrivano i soldi?', [
    sl('Quando arrivano i soldi?', 'La domanda che ci fanno dopo il prezzo.', f('quaderno')),
    sl('Ogni lunedì.', 'Il lunedì ti facciamo il bonifico delle consegne della settimana prima.'),
    sl('Un esempio.', 'Un ordine consegnato giovedì 14 gennaio viene pagato lunedì 18.'),
    sl('Il conto è semplice.', 'Il 10% su quello che vendi tramite MyCity. Nient\'altro.'),
    sl('Scrivi ENTRO.', 'In privato. Passiamo noi in negozio.', f('porta')),
], f,
    'Quando arrivano i soldi? Ogni lunedì: il lunedì ti facciamo il bonifico delle consegne della settimana prima.\n\n'
    'Un esempio: un ordine consegnato giovedì 14 gennaio viene pagato lunedì 18. Il conto è semplice: il 10% su quello che vendi tramite MyCity, nient\'altro. Entrare non costa niente.\n\n' + INVITO,
    'Quando arrivano i soldi su MyCity? Ogni lunedì, con un bonifico. Per i negozi di Piacenza. Scrivi ENTRO. #piacenza #negozipiacenza',
    [F_BONIFICO, F_DIECI, F_GRATIS])

# ── sab 23: gli abbonamenti ai servizi (carosello, a parte e facoltativo) ──
f = Foto('mc0123', '4:5')
carosello('23', '20:30', 'I servizi in più: tre abbonamenti, a parte e facoltativi', 'Vuoi anche sito e social?', [
    sl('Vuoi anche sito e social?', 'Sono servizi a parte, facoltativi. Stare su MyCity non li richiede.', f('quaderno')),
    sl('Base: 100 € al mese.', 'Foto e video, social, sito e scheda Google, nella misura base.'),
    sl('Business: 200 € al mese.', 'Gli stessi servizi, in misura più grande.'),
    sl('Premium: 300 € al mese.', 'Gli stessi servizi, nella misura più grande.'),
    sl('Primo mese a metà prezzo.', '50, 100 o 150 €. Nessun vincolo, disdetta con 30 giorni.'),
    sl('Due scelte separate.', 'Stare su MyCity è gratis. Il servizio è facoltativo. Se ti interessa, scrivi ENTRO.', f('porta')),
], f,
    'Oltre a stare su MyCity puoi, se vuoi, avere anche sito, social, foto e video, scheda Google per la tua attività a Piacenza. È un servizio a parte, facoltativo.\n\n'
    'Tre abbonamenti: Base 100 € al mese, Business 200 €, Premium 300 €. Il primo mese è a metà prezzo (50, 100 o 150 €). Nessun vincolo, disdetta con 30 giorni.\n\n'
    'Stare su MyCity e l\'abbonamento sono due scelte separate: su MyCity entri gratis e paghi il 10% solo su quello che vendi tramite MyCity.\n\n' + INVITO,
    'Sito, social, foto e video per la tua attività a Piacenza: Base 100 €, Business 200 €, Premium 300 € al mese. Facoltativo. Scrivi ENTRO. #piacenza #negozipiacenza',
    [F_ABBONAMENTI, F_GRATIS, F_DIECI])

# ── dom 24: dopo la chiusura (reel senza voce) ──
f = Foto('mc0124v')
reel('24', '20:30', 'Dopo la chiusura, il telefono', 'Dopo la chiusura, il telefono.', [
    sc('Dopo la chiusura, il telefono.', None, 3, f('chiusura'), 'gancio'),
    sc('La serranda è abbassata.', None, 3, f('sera')),
    sc('I clienti ordinano lo stesso.', None, 3.5, f('telefono'), sotto='Anche a negozio chiuso.'),
    sc('Tu prepari quando apri.', None, 3.5, f('serranda'), sotto='Noi consegniamo nella fascia scelta.'),
    sc('Entrare non costa niente.', None, 3.5, f('vetrina'), 'numero', sotto='Paghi il 10% solo su quello che vendi con MyCity.'),
    sc('Scrivi ENTRO in privato.', None, 3, f('porta'), 'cta', sotto='Passiamo noi in negozio.'),
], f,
    'Dopo la chiusura, la serranda è abbassata. Ma i clienti ordinano lo stesso, dal telefono, anche la sera.\n\n'
    f'Tu prepari quando apri; noi consegniamo nella fascia che il cliente ha scelto. {COSTI}\n\n{INVITO}',
    'Dopo la chiusura i clienti ordinano lo stesso: tu prepari quando apri, noi consegniamo. MyCity, Piacenza. Scrivi ENTRO. #piacenza #negozipiacenza',
    [F_CONSEGNA, F_GRATIS, F_DIECI], 'calmo', 78)

# ── lun 25: cinque risposte da salvare (carosello) ──
f = Foto('mc0125', '4:5')
carosello('25', '13:00', 'Le cinque risposte da salvare', 'Cinque risposte da salvare.', [
    sl('Cinque risposte da salvare.', 'Quello che ci chiedono tutti i negozianti.', f('quaderno')),
    sl('Quanto costa?', 'Entrare non costa niente. Paghi il 10% solo su quello che vendi tramite MyCity.'),
    sl('Chi prepara la pagina?', 'Noi. Tu guardi l\'anteprima e dici sì.'),
    sl('Chi consegna?', 'Noi, in bici, fino a 5 km. La consegna la paga il cliente, da 3 €.', f('bici')),
    sl('Di chi sono i clienti?', 'Del negozio. Vedi chi ti compra e scarichi i contatti.'),
    sl('Quando arrivano i soldi?', 'Ogni lunedì, con il bonifico delle consegne della settimana prima.'),
    sl('Scrivi ENTRO.', 'In privato. Passiamo noi in negozio.', f('porta')),
], f,
    'Cinque risposte da salvare, per chi ha un negozio a Piacenza.\n\n'
    'Quanto costa? Entrare non costa niente: paghi il 10% solo su quello che vendi tramite MyCity. Chi prepara la pagina? Noi. Chi consegna? Noi, in bici, fino a 5 km: la consegna la paga il cliente, da 3 €. Di chi sono i clienti? Del negozio. Quando arrivano i soldi? Ogni lunedì.\n\n' + INVITO,
    'Cinque risposte per i negozi di Piacenza: costo, pagina, consegna, clienti, soldi. Salvale. Scrivi ENTRO. #piacenza #negozipiacenza',
    [F_GRATIS, F_DIECI, F_PAGINA, F_APP, F_CONSEGNA, F_CLIENTI, F_BONIFICO])

# ── mar 26: due scelte separate (post, a parte e facoltativo) ──
post('26', '13:00', 'Stare su MyCity e l\'abbonamento: due scelte separate', 'Due scelte separate.',
     'Stare su MyCity è gratis, col 10% su quello che vendi tramite MyCity. L\'abbonamento per i servizi è facoltativo: uno, l\'altro, o tutti e due.',
     None, None,
     'Stare su MyCity e avere un abbonamento per i servizi sono due scelte separate.\n\nSu MyCity entri gratis e paghi il 10% solo su quello che vendi tramite MyCity. L\'abbonamento (Base 100 €, Business 200 €, Premium 300 € al mese, primo mese a metà prezzo) è facoltativo: puoi avere uno, l\'altro, o tutti e due.\n\n' + INVITO,
    'Su MyCity entri gratis. L\'abbonamento per i servizi è facoltativo. Due scelte separate, per le attività di Piacenza. Scrivi ENTRO. #piacenza #negozipiacenza',
    [F_ABBONAMENTI, F_GRATIS, F_DIECI], tit_slide='Due scelte separate.')

# ── gio 28: il finale (reel con voce) ──
f = Foto('mc0128v')
reel('28', '20:30', 'La via che abbiamo acceso insieme', 'La via che abbiamo acceso insieme.', [
    sc('Il 7 dicembre questa via era buia.', 'Il sette dicembre questa via era buia.', 3, None, 'gancio', via={'accese': 0}),
    sc('Oggi c\'è una vetrina accesa.', 'Oggi c\'è una vetrina accesa: la prima attività che è entrata.', 4, None, 'frase', via=dict(VIA)),
    sc('Ogni vetrina ha detto sì.', 'Ogni vetrina accesa è un\'attività che ha detto sì.', 3, f('vetrina')),
    sc('La prossima può essere la tua.', 'La prossima può essere la tua. Entrare non costa niente.', 4, f('porta'), sotto='Paghi il 10% solo su quello che vendi con MyCity.'),
    sc('Pagina e consegne: noi.', 'La pagina e le consegne le facciamo noi. I clienti restano tuoi.', 4, f('bici')),
    sc('La via che abbiamo acceso insieme.', 'Scrivi ENTRO in privato, e accendiamo la prossima.', 3, f('serranda'), 'cta', sotto='Scrivi ENTRO in privato.'),
], f,
    'Il 7 dicembre questa via era buia. Oggi c\'è una vetrina accesa: Pane Quotidiano, la prima attività di Piacenza entrata su MyCity. Ogni vetrina accesa è un\'attività che ci ha detto sì a comparire.\n\n'
    f'La prossima può essere la tua. {COSTI} La pagina e le consegne le facciamo noi. I clienti restano tuoi.\n\n{INVITO}',
    'La via che abbiamo acceso insieme: il 7 dicembre era buia, oggi c\'è una vetrina accesa. La prossima è la tua? Scrivi ENTRO. #piacenza #negozipiacenza',
    [F_GRATIS, F_DIECI, F_PAGINA, F_CLIENTI, CONSENSO_PQ, CONTA,
     'la scena 2 dice «una vetrina accesa»: se alla data le vetrine sono di più, rifare voce e testo con il numero vero; se nessuna, usare «oggi la via è ancora buia: la prima vetrina può essere la tua»'],
    'caldo', 80, perche='Chiude il mese mostrando che la via si è accesa davvero, con un fatto che il titolare può controllare. Apre con la via buia del 7 dicembre: la differenza si vede.')

# ── ven 29: febbraio comincia lunedì (post) ──
f = Foto('mc0129', '4:5')
post('29', '13:00', 'Febbraio comincia lunedì', 'Febbraio comincia lunedì.',
     'Gennaio è quasi finito. Chi scrive adesso, ha tutto il tempo per entrare con calma.', f('chiusura'), f,
     'Febbraio comincia lunedì, e gennaio è quasi finito. Se hai un negozio, un bar o una bottega a Piacenza e ci stai ancora pensando, c\'è tempo per entrare con calma.\n\n' + COSTI + ' La pagina la prepariamo noi.\n\n' + INVITO,
     'Febbraio comincia lunedì. Hai un negozio a Piacenza? Entrare su MyCity non costa niente. Scrivi ENTRO. #piacenza #negozipiacenza',
     [F_GRATIS, F_DIECI, F_PAGINA], tit_slide='Febbraio comincia lunedì.')

# ── sab 30: cosa ti frena (post) ──
post('30', '20:30', 'Cosa ti frena ancora?', 'Cosa ti frena ancora?',
     'Un dubbio che non abbiamo sciolto? Scrivi ENTRO in privato: rispondiamo a tutti.', None, None,
     'Cosa ti frena ancora? In questo mese abbiamo risposto a cinque domande: costo, pagina, consegna, clienti, soldi.\n\nSe te ne resta una, scrivila: rispondiamo a tutti, a Piacenza come in negozio.\n\n' + INVITO,
     'Cosa ti frena ancora dall\'entrare su MyCity? Rispondiamo a tutti, a Piacenza. Scrivi ENTRO. #piacenza #negozipiacenza',
     [], primo='Qual è il dubbio che ti resta? Scrivilo qui sotto: rispondiamo a tutti.', tit_slide='Cosa ti frena ancora?')

# ── dom 31: la chiusura (reel con voce) ──
f = Foto('mc0131v')
reel('31', '20:30', 'Gennaio finisce: la tua vetrina?', 'Gennaio finisce.', [
    sc('Gennaio finisce.', 'Gennaio finisce. Com\'è andato il tuo?', 2.5, f('chiusura'), 'gancio'),
    sc('Più calmo, forse.', 'Più calmo del solito, forse. Con più tempo per pensare.', 3.5, f('quaderno')),
    sc('Febbraio comincia domani.', 'Se non hai ancora scritto, sei in tempo: febbraio comincia domani.', 4, f('luci-spente')),
    sc('Entrare non costa niente.', 'Entrare non costa niente. Paghi il dieci per cento solo su quello che vendi con MyCity.', 5, f('vetrina'), 'numero', sotto='Paghi il 10% solo su quello che vendi con MyCity.'),
    sc('Pagina e clienti.', 'La pagina la prepariamo noi. I clienti restano tuoi.', 3.5, f('banco')),
    sc('Scrivi ENTRO in privato.', 'Scrivi ENTRO in privato. Passiamo noi in negozio.', 3, f('porta'), 'cta'),
], f,
    'Gennaio finisce. Com\'è andato il tuo, in negozio a Piacenza? Più calmo del solito, forse, con più tempo per pensare.\n\n'
    f'Se non hai ancora scritto, sei in tempo: febbraio comincia domani. {COSTI} La pagina la prepariamo noi. I clienti restano tuoi.\n\n{INVITO}',
    'Gennaio finisce, febbraio comincia domani. Hai un negozio a Piacenza? Entrare su MyCity non costa niente. Scrivi ENTRO. #piacenza #negozipiacenza',
    [F_GRATIS, F_DIECI, F_PAGINA, F_CLIENTI], 'caldo', 78)

# ══ le storie: tre al giorno (08:00 prima di aprire, 13:00 pausa pranzo, 20:30 dopo la chiusura) ══════════
D, S = 'domanda', 'sondaggio'
E = 'Scrivi ENTRO'
# giorno: (fatti, [(testo, adesivo, testo adesivo, opzioni, via) ×3])
ST = {
    '02': ([LUCI, F_GRATIS], [
        ('Buongiorno. Gennaio è il mese in cui in negozio si respira.', D, 'Com\'è il tuo gennaio?', None, None),
        ('Com\'è il gennaio del tuo negozio?', S, 'Il tuo gennaio', ['Più calmo', 'Come sempre'], None),
        ('Mercoledì le luci di Natale si spengono. La tua vetrina può restare accesa.', D, E, None, None)]),
    '03': ([F_GRATIS], [
        ('Domenica mattina: c\'è chi apre, c\'è chi prepara. Buon lavoro.', D, 'Sei già in negozio?', None, None),
        ('La domenica apri?', S, 'La tua domenica', ['Sì, apro', 'No, riposo'], None),
        ('A gennaio hai più tempo per decidere. Entrare non costa niente.', D, E, None, None)]),
    '04': ([LUCI, F_DIECI], [
        ('Mancano due giorni al 6 gennaio. Le luci di Natale si spengono.', D, 'Hai già pensato a gennaio?', None, None),
        ('Con i clienti usi WhatsApp?', S, 'WhatsApp in negozio', ['Sempre', 'Quando posso'], None),
        ('Mancano due giorni. La tua vetrina può restare accesa.', D, E, None, None)]),
    '05': ([LUCI, F_CONSEGNA], [
        ('Domani si spengono le luci di Natale. Oggi apri come sempre.', D, 'Come va oggi?', None, None),
        ('Ti chiedono mai di consegnare a casa?', S, 'La consegna a casa', ['Spesso', 'Quasi mai'], None),
        ('Domani le luci si spengono. Stasera scrivi ENTRO: la tua vetrina resta accesa.', D, E, None, None)]),
    '06': ([LUCI, CONSENSO_PQ, CONTA], [
        ('Oggi si spengono le luci di Natale. Il tuo negozio resta aperto.', D, 'A che ora chiudi stasera?', None, None),
        ('Stasera chiudi alla solita ora?', S, 'La tua chiusura', ['Sì, come sempre', 'Più tardi'], None),
        ('Stasera le luci si spengono. La tua vetrina può restare accesa.', D, E, None, dict(VIA))]),
    '07': ([LUCI, F_GRATIS, CONSENSO_PQ, CONTA], [
        ('Stanotte hanno spento le luci di Natale. Buon giorno a chi alza la serranda.', D, 'Com\'è la mattina?', None, None),
        ('Il reel di oggi: la via di MyCity, ancora accesa. Cosa vuoi sapere?', D, 'La tua domanda su MyCity', None, None),
        ('Da ieri sera le luci sono spente. La tua vetrina può restare accesa.', D, E, None, {**VIA, 'spegni': True})]),
    '08': ([F_PAGINA], [
        ('Venerdì: la settimana si chiude, il banco no. Buon lavoro.', D, 'Com\'è la settimana?', None, None),
        ('Il venerdì è il tuo giorno più pieno?', S, 'Il tuo venerdì', ['Sì', 'No'], None),
        ('Tu stai al banco. La pagina la prepariamo noi.', D, E, None, None)]),
    '09': ([F_APP], [
        ('Sabato: il banco si riempie. Il telefono, intanto, suona.', D, 'Com\'è il tuo sabato?', None, None),
        ('Il sabato lavori più di tutti?', S, 'Il tuo sabato', ['Sì', 'Più la domenica'], None),
        ('Mentre servi, un cliente ordina. Tu lo vedi quando l\'app suona.', D, E, None, None)]),
    '10': ([F_GRATIS, F_CONSEGNA], [
        ('Domenica: se sei a casa, hai un momento per pensarci.', D, 'Cosa ti serve per decidere?', None, None),
        ('Quale domanda ti manca prima di dire sì?', D, 'La tua domanda', None, None),
        ('Da domani una paura al giorno, con un fatto. Intanto scrivi ENTRO.', D, E, None, None)]),
    '11': ([F_GRATIS], [
        ('Lunedì: si riparte. Da oggi una paura al giorno, con un fatto.', D, 'Qual è la tua?', None, None),
        ('Qual è il dubbio più grosso?', S, 'Il tuo dubbio', ['Quanto costa', 'Quanto lavoro'], None),
        ('Domani: quanto costa davvero entrare. Intanto, scrivi ENTRO.', D, E, None, None)]),
    '12': ([F_GRATIS, F_DIECI, F_PIATTAFORME], [
        ('Entrare non costa niente. Paghi il 10% su quello che vendi con MyCity.', D, 'Altre domande?', None, None),
        ('Lavori già con una piattaforma di consegna?', S, 'Le piattaforme', ['Sì', 'No'], None),
        ('Il 10% vale su tutto quello che passa da MyCity. Te lo diciamo chiaro.', D, 'Altre domande?', None, None)]),
    '13': ([CONTA, CONSENSO_PQ], [
        ('Oggi alle 13 la via di MyCity: guarda quante vetrine sono accese.', D, 'Cosa ti aspetti?', None, None),
        ('La via di MyCity, oggi. Ogni vetrina accesa è un\'attività entrata.', D, 'Vuoi accendere la tua?', None, dict(VIA)),
        ('Ogni vetrina accesa ha detto sì a comparire. La prossima può essere la tua.', D, E, None, None)]),
    '14': ([F_DIECI, F_PIATTAFORME], [
        ('Cosa c\'è nel 10%? Pagina, cassa, consegna, clienti nuovi.', D, 'Altre domande?', None, None),
        ('Vendi già online?', S, 'Il tuo online', ['Sì', 'No'], None),
        ('Le piattaforme di consegna chiedono spesso dal 15 al 30%. Noi il 10%.', D, E, None, None)]),
    '15': ([F_APP, F_CONSEGNA], [
        ('Come funziona un ordine? Oggi lo vedi passo per passo, nel reel.', D, 'Chiedici com\'è', None, None),
        ('Oggi sei solo al banco?', S, 'Chi c\'è al banco', ['Sono solo', 'Siamo in due'], None),
        ('Arriva l\'ordine, l\'app suona, prepari, consegniamo nella fascia scelta.', D, E, None, None)]),
    '16': ([F_PAGINA], [
        ('Chi prepara la pagina? Noi: tu non devi scrivere niente.', D, 'Altre domande?', None, None),
        ('Hai già un sito?', S, 'Il tuo sito', ['Sì', 'No'], None),
        ('Passiamo in negozio e prepariamo la pagina. Tu guardi l\'anteprima, dici sì.', D, E, None, None)]),
    '17': ([F_CONSEGNA], [
        ('Chi consegna? Noi, in bici, fino a 5 km.', D, 'Altre domande?', None, None),
        ('Consegni già a domicilio?', S, 'La tua consegna', ['Sì', 'No'], None),
        ('Sette fasce, dalle 7:30 alle 21. La consegna la paga il cliente, da 3 €.', D, E, None, None)]),
    '18': ([F_CLIENTI, F_DIECI], [
        ('I clienti di chi sono? Tuoi: vedi chi ti compra.', D, 'Altre domande?', None, None),
        ('Conosci per nome i tuoi clienti?', S, 'I tuoi clienti', ['Quasi tutti', 'Alcuni'], None),
        ('I contatti dei clienti li scarichi quando vuoi. Restano del negozio.', D, E, None, None)]),
    '19': ([F_APP], [
        ('Un\'altra app da imparare? No: una sola, mostra solo gli ordini.', D, 'Altre domande?', None, None),
        ('Quante app usi ogni giorno in negozio?', S, 'Le tue app', ['Nessuna', 'Una o più'], None),
        ('L\'app suona quando arriva un ordine. Il resto lo vedi sul sito.', D, E, None, None)]),
    '20': ([CONTA, CONSENSO_PQ], [
        ('Oggi alle 13 la via di MyCity: quante vetrine sono accese?', D, 'Cosa ti aspetti?', None, None),
        ('La via di MyCity, oggi. Ogni vetrina accesa è un\'attività entrata.', D, 'Vuoi accendere la tua?', None, dict(VIA)),
        ('Mercoledì della via: la prossima vetrina può essere la tua.', D, E, None, None)]),
    '21': ([F_CHI], [
        ('Chi può entrare? Negozi, bar, ristoranti, artigiani. Le catene no.', D, 'La tua attività?', None, None),
        ('Che attività hai?', S, 'La tua attività', ['Negozio', 'Bar o ristorante'], None),
        ('Se vendi qualcosa a Piacenza, puoi entrare. Scrivi ENTRO in privato.', D, E, None, None)]),
    '22': ([F_BONIFICO], [
        ('Quando arrivano i soldi? Ogni lunedì, con un bonifico.', D, 'Altre domande?', None, None),
        ('Il lunedì fai i conti della settimana?', S, 'Il tuo lunedì', ['Sì', 'Ogni tanto'], None),
        ('Lunedì: il bonifico delle consegne della settimana prima. Nessuno da inseguire.', D, E, None, None)]),
    '23': ([F_ABBONAMENTI], [
        ('Vuoi anche sito, social e foto? Un servizio a parte, facoltativo.', D, 'Altre domande?', None, None),
        ('Chi cura i tuoi social oggi?', S, 'I tuoi social', ['Io', 'Nessuno'], None),
        ('Base 100 €, Business 200 €, Premium 300 €: primo mese a metà prezzo.', D, E, None, None)]),
    '24': ([F_CONSEGNA], [
        ('Domenica: apri o riposi? Buona giornata comunque.', D, 'Come passi la domenica?', None, None),
        ('Dopo la chiusura guardi il telefono?', S, 'Dopo la chiusura', ['Sì', 'Poco'], None),
        ('Dopo la chiusura i clienti ordinano. Tu prepari quando apri.', D, E, None, None)]),
    '25': ([F_GRATIS, F_PAGINA], [
        ('Lunedì: cinque risposte da salvare, nel feed di oggi.', D, 'Altre domande?', None, None),
        ('Cosa ti manca per dire sì?', D, 'La tua risposta', None, None),
        ('Entrare non costa niente. La pagina la prepariamo noi. Scrivi ENTRO.', D, E, None, None)]),
    '26': ([F_ABBONAMENTI, F_GRATIS], [
        ('Stare su MyCity e l\'abbonamento: due scelte separate.', D, 'Altre domande?', None, None),
        ('Ti interessa solo vendere o anche sito e social?', S, 'La tua scelta', ['Solo vendere', 'Anche sito e social'], None),
        ('Stare su MyCity è gratis. L\'abbonamento per i servizi è facoltativo.', D, E, None, None)]),
    '27': ([CONTA, CONSENSO_PQ], [
        ('Oggi alle 13 la via di MyCity: quante vetrine sono accese?', D, 'Cosa ti aspetti?', None, None),
        ('La via di MyCity, oggi. Ogni vetrina accesa è un\'attività entrata.', D, 'Vuoi accendere la tua?', None, dict(VIA)),
        ('Ultimo mercoledì di gennaio: la prossima vetrina può essere la tua.', D, E, None, None)]),
    '28': ([CONTA, CONSENSO_PQ], [
        ('Stasera il finale: la via che abbiamo acceso insieme.', D, 'Ti aspetti qualcosa?', None, None),
        ('Il 7 dicembre la via era buia. Oggi non più.', D, 'Vuoi accendere la tua?', None, dict(VIA)),
        ('La via che abbiamo acceso insieme. La prossima vetrina può essere la tua.', D, E, None, None)]),
    '29': ([F_GRATIS], [
        ('Febbraio comincia lunedì. Gennaio è quasi finito.', D, 'Com\'è andato?', None, None),
        ('Com\'è andato il tuo gennaio?', S, 'Il tuo gennaio', ['Meglio del previsto', 'Come al solito'], None),
        ('Hai ancora un dubbio? Scrivi ENTRO in privato: rispondiamo a tutti.', D, E, None, None)]),
    '30': ([F_GRATIS], [
        ('Sabato, ultimo del mese. Buon lavoro al banco.', D, 'Com\'è andato il mese?', None, None),
        ('Cosa ti frena ancora?', D, 'Scrivilo qui', None, None),
        ('Domani chiude gennaio. Scrivi ENTRO e febbraio comincia con la tua vetrina.', D, E, None, None)]),
    '31': ([F_GRATIS], [
        ('Ultimo giorno di gennaio. Grazie a chi tiene aperto la domenica.', D, 'Com\'è andata?', None, None),
        ('Il tuo prossimo mese: più clienti o più tempo?', S, 'Il tuo febbraio', ['Più clienti', 'Più tempo'], None),
        ('Gennaio finisce. La tua vetrina può unirsi alla via di MyCity.', D, E, None, None)]),
}
ORE = {1: '08:00', 2: '13:00', 3: '20:30'}
QUANDO = {1: 'prima di aprire', 2: 'pausa pranzo', 3: 'dopo la chiusura'}
feed_foto = {v['giorno']: bool(v.get('foto_ai')) for v in V}
for dd, (fatti, tre) in ST.items():
    giorno = f'2027-01-{dd}'
    assert len(tre) == 3, dd
    for n, (testo, adesivo, adesivo_testo, opzioni, via) in enumerate(tre, 1):
        assert len(testo.split()) <= 15, (dd, n, len(testo.split()), testo)
        st = {'testo': testo, 'adesivo': adesivo, 'adesivo_testo': adesivo_testo, 'opzioni': opzioni, 'foto': None}
        dc = list(fatti)
        if via is not None:
            st['via'] = dict(via)
            if via.get('accese', 0) > 0 and CONTA not in dc:
                dc.append(CONTA)
        if n == 1 and dd == '02':
            dc.append(F_STORIA)
        V.append({
            'id': f'mc-{giorno}-storia-{n}', 'marchio': 'mycity', 'giorno': giorno, 'ora': ORE[n], 'formato': 'storia',
            'canali': ['instagram', 'facebook'], 'campagna': CAMPAGNA, 'pilastro': PILASTRO, 'obiettivo': OBIETTIVO,
            'titolo': f'Storia {ORE[n]} ({QUANDO[n]}): {testo}', 'gancio': testo, 'storia': st,
            'foto_ai': [], 'musica': None, 'didascalia': None, 'testo_tiktok': None, 'hashtag': [],
            'cta': adesivo_testo, 'link': None, 'primo_commento': None, 'etichetta_ai': feed_foto.get(giorno, False),
            'da_confermare': dc, 'stato': 'da_approvare',
        })

# ══ riserve: le tre pubblicazioni della via, se nessuna attività ha detto sì a comparire ══════════════════
RIS = []
for g, t, a in [('2027-01-13', 'La via di MyCity: 13 gennaio', 'La via di MyCity, al 13 gennaio.'),
                ('2027-01-20', 'La via di MyCity: 20 gennaio', 'La via di MyCity, al 20 gennaio.'),
                ('2027-01-27', 'La via di MyCity: 27 gennaio', 'La via di MyCity, a quattro giorni dalla fine di gennaio.')]:
    r = viapost(g, t, a, buia=True)
    r['sostituisce'] = r['id']
    r['da_confermare'] = [RISERVA.format(id=r['id'], titolo=t) + ' (solo se nessuna attività ha detto sì a comparire nella via)'] + r['da_confermare']
    RIS.append(r)

# ══ un'ultima rivista: via, luci di Natale e testi pubblici ═════════════════════════════════════════════
for v in V + RIS:
    for x in v.get('scene', []) + v.get('slide', []) + ([v['storia']] if v.get('storia') else []):
        if x.get('via') is not None:
            assert 'natale' not in x['via'], 'a gennaio niente campo natale'
            if x['via'].get('accese', 0) > 0 and CONTA not in v['da_confermare']:
                v['da_confermare'].append(CONTA)


def pubblico(v):  # solo i testi che il pubblico vede: le note per chi pubblica (da_confermare) restano fuori
    parti = [v.get(k) or '' for k in ('titolo', 'gancio', 'didascalia', 'testo_tiktok', 'cta', 'primo_commento', 'commento')]
    for x in v.get('scene', []) + v.get('slide', []) + ([v['storia']] if v.get('storia') else []):
        parti += [x.get(k) or '' for k in ('testo', 'voce', 'sotto', 'titolo', 'adesivo_testo')] + list(x.get('opzioni') or [])
    return ' '.join(parti)


testo_tutto = ' ' + ' '.join(pubblico(v) for v in V + RIS).lower() + ' '
for vietata in ('zero commissioni', 'concorso', 'nomina', 'scrivi il nome della bottega', ' ai ', 'intelligenza artificiale',
                'saldi', 'befana', '[da validare]', '{{'):
    assert vietata not in testo_tutto, f'parola da non usare coi titolari: {vietata}'
for v in V + RIS:
    assert 3 <= len(v['hashtag']) <= 5 or v['formato'] == 'storia', v['id']
    assert 'natale' not in (v.get('via') or {})
    for s in v.get('scene', []):
        if s.get('voce'):
            assert not re.search(r'\d', s['voce']), (v['id'], 'numeri in cifre nella voce', s['voce'])
            assert len(s['voce'].split()) <= 16, (v['id'], s['voce'])
            assert len(s['voce']) / s['durata'] < 17, (v['id'], len(s['voce']) / s['durata'], s['voce'])
    if v['formato'] == 'reel':
        tot = sum(s['durata'] for s in v['scene'])
        assert 9 <= tot <= 30, (v['id'], tot)
        voci = [bool(s.get('voce')) for s in v['scene']]
        assert all(voci) or not any(voci), (v['id'], 'reel con voce a metà')
    if v['formato'] != 'storia':
        assert len(v['gancio'].split()) <= 8, (v['id'], v['gancio'])
        assert v['ora'] in ('13:00', '20:30'), v['id']
    for kk in ('didascalia',):
        pass

V.sort(key=lambda v: (v['giorno'], v['ora']))
assert len(V) == 120, len(V)
json.dump(V, open(OUT, 'w'), ensure_ascii=False, indent=1)
json.dump(RIS, open(OUT_RISERVE, 'w'), ensure_ascii=False, indent=1)
con_voce = [v['id'] for v in V if v['formato'] == 'reel' and any(s.get('voce') for s in v['scene'])]
print(len(V), 'voci →', os.path.relpath(OUT), '·', len(RIS), 'riserve →', os.path.relpath(OUT_RISERVE), '·', len(con_voce), 'reel con voce')
