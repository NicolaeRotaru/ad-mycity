#!/usr/bin/env python3
"""I 5 contenuti senza voce della versione 3 del video del lancio (Nicola, 5/12/2026 23:20: «crea i stessi contenuti
della versione 3 però non video, ma contenuti grafica, immagini… oppure video però silenziosi. crea 5 contenuti»).

La versione 3 è il copione di 14 frasi della seconda riunione (video-sponsorizzato/FRASI-E-VOCE-2.md,
prove-voce/copione-frasi3.json, con le due correzioni di Nicola delle 22:22: «le consegne le facciamo noi, in bici» e
«Ti rispondiamo noi»). Le frasi qui sotto sono quelle, e non dicono niente che il copione non dica.

Le immagini sono le clip vere generate su vast.ai il 5/12 (clip-vere-2026-12-05), già pagate: nessuna spesa nuova.
Le prepara prepara_v3.py nello studio social (fotogrammi in video-ai/, foto in foto-ai/), coi difetti dei giudici tolti.
Scrive calendario.json accanto a questo file. Si rende con:
  cd creativi/studio-social && node rendi.mjs --calendario ../../consegne/social/campagne/2027-01-piacenza-accesa/versione-3-senza-voce/calendario.json --out <cartella>
"""
import json, os

QUI = os.path.dirname(os.path.abspath(__file__))
G, ORA, CAMPAGNA = '2026-12-07', '20:30', 'piacenza-resta-accesa'
HASH = ['#piacenza', '#negozipiacenza', '#commerciantipiacenza', '#PiacenzaRestaAccesa']
PILASTRO = 'Per chi ha un\'attività'  # «attività», non «negozio»: bar, saloni e laboratori non si chiamano negozio (seconda riunione)
DOVE = ('Clip vera generata su vast.ai il 5/12/2026 (Wan 2.2, clip-vere-2026-12-05/{s}), già pagata dentro la firma '
        'dei 4 $; preparata da prepara_v3.py: {nota}. Guardata fotogramma per fotogramma: no text, no logos, no readable signs, no identifiable faces')
CLIP = {
    'mcv3-portico': ('portico', 'il portico di sera con le luci di Natale accese'),
    'mcv3-gennaio': ('gennaio', 'il portico innevato e vuoto di gennaio'),
    'mcv3-serranda': ('serranda-sale', 'la serranda che sale, presa solo nei primi 2,3 s e rallentata (dopo spunta una mano dal montante)'),
    'mcv3-telefono': ('telefono', 'il telefono sul divano, schermo sfocato: nella clip vera mostra un negozio di vestiti'),
    'mcv3-bottega': ('bottega', 'dentro la bottega del pane, tagliata in alto per togliere l\'insegna storta'),
    'mcv3-banco': ('banco', 'le mani che incartano l\'ordine, tagliate in alto per togliere il mento del commesso'),
    'mcv3-vetrina': ('vetrina', 'la via buia di sera con una sola vetrina accesa'),
    'mcv3-vetrina-6s': ('vetrina', 'la via buia con una sola vetrina accesa, rallentata a 6 s per la storia'),
    'mcv3-telefono-6s': ('telefono', 'il telefono sul divano, schermo sfocato, rallentata a 6 s per la storia'),
}
CLIP7 = [k for k in CLIP if not k.endswith('-6s')]
def media(*ids):
    d = [{'id': i, 'formato': '9:16', 'prompt': DOVE.format(s=CLIP[i][0], nota=CLIP[i][1])} for i in ids]
    return d
FIRMA = ('il copione della versione 3 (FRASI-E-VOCE-2.md) è da firmare: Nicola ha risposto alle tre conferme il 5/12 alle 22:22 '
         '(«le consegne le facciamo noi, in bici», «Ti rispondiamo noi») e alle 22:38 (risposta automatica a ENTRO, negozio senza '
         'abbonamento che vende): questo pezzo esce solo con il sì al copione')
GIORNO = 'giorno e ora sono una proposta (stessa sera del reel del lancio): si spostano col calendario della campagna'
ETICHETTA = ('le clip sono generate con l\'AI e sembrano vere: resta la scritta «Video/Foto creata con l\'AI» del motore e si accende '
             '«Info AI» sul social (regola d\'onestà 4). Nel reel con la voce la scritta era «Scene e voce ricostruite», ancora da confermare')
ENTRO = ('chi scrive ENTRO riceve la risposta automatica di Instagram già scelta da Nicola (RISPOSTA-ENTRO.md) ed entra col link '
         '«Solo MyCity»: senza quel flusso attivo il pezzo non esce')
DIDA_LUNGA = ('Hai un\'attività a Piacenza? Il 6 gennaio le luci di Natale si spengono e arriva il mese vuoto. Ma la tua serranda si '
              'alza lo stesso.\nCon MyCity ti ordinano anche a negozio chiuso. Mandi le foto: la pagina la scriviamo noi. Le '
              'consegne le facciamo noi, in bici.\nEntrare è gratis: se non vendi, non paghi. Se vendi su MyCity, il 10%, anche dei '
              'clienti di sempre. E i clienti restano tuoi.\nScrivici una parola sola: ENTRO. Ti rispondiamo noi.')
base = lambda id_, formato, titolo, gancio: {
    'id': id_, 'marchio': 'mycity', 'giorno': G, 'ora': ORA, 'formato': formato,
    'canali': ['instagram', 'facebook'] + (['tiktok'] if formato in ('reel', 'carosello') else []),
    'campagna': CAMPAGNA, 'pilastro': PILASTRO, 'obiettivo': 'messaggi ENTRO', 'versione': 'versione 3 senza voce',
    'titolo': titolo, 'gancio': gancio, 'link': None, 'cta': 'Scrivici ENTRO in privato', 'stato': 'da_approvare'}

voci = []

# 1 · Il reel muto: la stessa storia del video, solo scritte sulle clip vere. Nessuna voce, nessuna musica nel file da usare.
r = base('mc-2026-12-07-v3-reel-muto', 'reel', 'Il reel della versione 3 senza voce: si capisce tutto con l\'audio spento',
         'Il 6 gennaio queste luci si spengono.')
r.update({
    'formato_virale': 'Il reel del lancio letto con l\'audio spento: ogni frase del copione diventa la scritta grande della sua scena',
    'perche_virale': 'La maggior parte dei reel si guarda senza audio. Qui ogni frase sta sullo schermo da 2,4 a 3,4 secondi, '
                     'abbastanza per leggerla, e la storia regge anche senza voce: luci che si spengono, serranda, ordini a '
                     'negozio chiuso, chi fa il lavoro, quanto costa, ENTRO.',
    'loop': 'Finisce sulla vetrina accesa nella via buia e ricomincia dalle luci che si spengono.',
    'commento': 'Hai un\'attività a Piacenza? Scrivici ENTRO in privato.',
    'scene': [
        {'durata': 2.3, 'voce': None, 'testo': 'Il 6 gennaio queste luci si spengono.', 'sotto': 'Hai un\'attività a Piacenza?', 'foto': 'mcv3-portico', 'stile': 'gancio'},
        {'durata': 2.4, 'voce': None, 'testo': 'Arriva il mese vuoto.', 'sotto': None, 'foto': 'mcv3-gennaio', 'stile': 'frase'},
        {'durata': 2.8, 'voce': None, 'testo': 'Ma tu la serranda la alzi lo stesso.', 'sotto': None, 'foto': 'mcv3-serranda', 'stile': 'frase'},
        {'durata': 3.0, 'voce': None, 'testo': 'Con MyCity ti ordinano anche a negozio chiuso.', 'sotto': None, 'foto': 'mcv3-telefono', 'stile': 'frase'},
        {'durata': 3.0, 'voce': None, 'testo': 'Mandi le foto: la pagina la scriviamo noi.', 'sotto': None, 'foto': 'mcv3-bottega', 'stile': 'frase'},
        {'durata': 2.8, 'voce': None, 'testo': 'Le consegne le facciamo noi, in bici.', 'sotto': None, 'foto': 'mcv3-banco', 'stile': 'frase'},
        {'durata': 3.0, 'voce': None, 'testo': 'Entrare è gratis. Se non vendi, non paghi.', 'sotto': None, 'foto': None, 'stile': 'frase'},
        {'durata': 3.2, 'voce': None, 'testo': 'Se vendi su MyCity, il 10%.', 'sotto': 'Anche dei clienti di sempre. E restano tuoi.', 'foto': None, 'stile': 'numero'},
        # senza voce la chiamata deve stare nella scritta grande, non nella riga piccola
        {'durata': 3.8, 'voce': None, 'testo': 'La tua vetrina resta accesa. Scrivici ENTRO.', 'sotto': 'Ti rispondiamo noi.', 'foto': 'mcv3-vetrina', 'stile': 'frase'},
    ],
    'foto_ai': media(*CLIP7), 'video_ai': media(*CLIP7),
    'musica': None, 'didascalia': DIDA_LUNGA, 'testo_tiktok': 'Hai un\'attività a Piacenza? Il 6 gennaio le luci si spengono. La tua vetrina no. Scrivici ENTRO.',
    'hashtag': HASH, 'primo_commento': 'Scrivici ENTRO in privato: ti rispondiamo noi.', 'etichetta_ai': True,
    'da_confermare': ['si pubblica reel-senza-musica.mp4: è il video muto chiesto. reel.mp4 ha la musica del motore, se serve', FIRMA, ETICHETTA, ENTRO, GIORNO],
})
voci.append(r)

# 2 · Il carosello: la stessa storia in 8 immagini (la serranda resta nel reel: il controllo vuole 5-8 slide), una frase del copione per immagine.
c = base('mc-2026-12-07-v3-carosello', 'carosello', 'La versione 3 in otto immagini: dalle luci che si spengono a ENTRO',
         'Il 6 gennaio queste luci si spengono.')
c.update({
    'numeri': False,
    'slide': [
        {'titolo': 'Il 6 gennaio queste luci si spengono.', 'testo': 'Hai un\'attività a Piacenza?', 'foto': 'mcv3-portico'},
        {'titolo': 'Arriva il mese vuoto.', 'testo': 'Ma tu la serranda la alzi lo stesso.', 'foto': 'mcv3-gennaio'},
        {'titolo': 'Con MyCity ti ordinano anche a negozio chiuso.', 'testo': 'I tuoi clienti ordinano online, quando vogliono.', 'foto': 'mcv3-telefono'},
        {'titolo': 'Mandi le foto: la pagina la scriviamo noi.', 'testo': 'Prima che esca, la guardi e dici sì.', 'foto': 'mcv3-bottega'},
        {'titolo': 'Le consegne le facciamo noi, in bici.', 'testo': 'Tu prepari l\'ordine, lo portiamo noi.', 'foto': 'mcv3-banco'},
        {'titolo': 'Entrare è gratis. Se non vendi, non paghi.', 'testo': 'Se vendi su MyCity, il 10%. Anche dei clienti di sempre. E i clienti restano tuoi: vedi chi ti compra.', 'foto': None},
        {'titolo': 'La tua vetrina resta accesa.', 'testo': 'Anche a gennaio.', 'foto': 'mcv3-vetrina'},
        {'titolo': 'Scrivici una parola sola: ENTRO.', 'testo': 'Ti rispondiamo noi.', 'foto': None},
    ],
    'foto_ai': media('mcv3-portico', 'mcv3-gennaio', 'mcv3-telefono', 'mcv3-bottega', 'mcv3-banco', 'mcv3-vetrina'),
    'musica': None, 'didascalia': DIDA_LUNGA, 'testo_tiktok': 'Hai un\'attività a Piacenza? Scorri: chi fa il lavoro, quanto costa, di chi sono i clienti.',
    'hashtag': HASH, 'primo_commento': 'Scrivici ENTRO in privato: ti rispondiamo noi.', 'etichetta_ai': True,
    'da_confermare': [FIRMA, ETICHETTA, ENTRO, GIORNO],
})
voci.append(c)

# 3 · Il post del prezzo: la frase che il titolare chiede per prima, da sola.
p = base('mc-2026-12-07-v3-post-prezzo', 'post', 'Il prezzo in una immagine: se non vendi, non paghi', 'Se non vendi, non paghi.')
p.update({
    'slide': [{'titolo': 'Se non vendi, non paghi.', 'testo': 'Entrare su MyCity è gratis. Se vendi, il 10% su ogni ordine MyCity, anche dei clienti di sempre. E i clienti restano tuoi.', 'foto': None}],
    'foto_ai': [], 'musica': None,
    'didascalia': ('Hai un\'attività a Piacenza? Su MyCity entrare è gratis: se non vendi, non paghi. Se vendi su MyCity, il 10%, anche '
                   'dei clienti di sempre. Mandi le foto e la pagina la scriviamo noi. Le consegne le facciamo noi, in bici. E i clienti '
                   'restano tuoi: vedi chi ti compra.\nScrivici una parola sola: ENTRO. Ti rispondiamo noi.'),
    'testo_tiktok': None, 'hashtag': HASH, 'primo_commento': 'Scrivici ENTRO in privato: ti rispondiamo noi.', 'etichetta_ai': False,
    'da_confermare': [FIRMA, ENTRO, GIORNO],
})
voci.append(p)

# 4 e 5 · Due storie animate e mute, sulle clip vere.
s1 = base('mc-2026-12-07-v3-storia-1', 'storia', 'Storia muta: la tua vetrina resta accesa', 'Il 6 gennaio le luci si spengono.')
s1.update({'storia': {'testo': 'Il 6 gennaio le luci si spengono. La tua vetrina resta accesa. Scrivici ENTRO.', 'adesivo': 'nessuno',
                      'adesivo_testo': None, 'opzioni': None, 'foto': 'mcv3-vetrina-6s'},
           'foto_ai': media('mcv3-vetrina-6s'), 'video_ai': media('mcv3-vetrina-6s'), 'musica': None, 'didascalia': None, 'testo_tiktok': None,
           'hashtag': [], 'primo_commento': None, 'etichetta_ai': True, 'da_confermare': [FIRMA, ETICHETTA, ENTRO, GIORNO]})
voci.append(s1)
s2 = base('mc-2026-12-07-v3-storia-2', 'storia', 'Storia muta: ti ordinano anche a negozio chiuso', 'Ti ordinano anche a negozio chiuso.')
s2.update({'storia': {'testo': 'Con MyCity ti ordinano anche a negozio chiuso. Le consegne le facciamo noi, in bici.', 'adesivo': 'nessuno',
                      'adesivo_testo': None, 'opzioni': None, 'foto': 'mcv3-telefono-6s'},
           'foto_ai': media('mcv3-telefono-6s'), 'video_ai': media('mcv3-telefono-6s'), 'musica': None, 'didascalia': None, 'testo_tiktok': None,
           'hashtag': [], 'primo_commento': None, 'etichetta_ai': True, 'da_confermare': [FIRMA, ETICHETTA, ENTRO, GIORNO]})
voci.append(s2)

json.dump(voci, open(os.path.join(QUI, 'calendario.json'), 'w'), ensure_ascii=False, indent=1)
print(len(voci), 'contenuti in calendario.json')
