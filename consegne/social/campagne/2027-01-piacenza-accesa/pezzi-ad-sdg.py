#!/usr/bin/env python3
"""I nove reel con la voce che porta l'AD in «Il piano di gennaio» di SDG (gennaio 2027).
Scrive consegne/social/sdg/gennaio-parte-ad.json. Si rilancia quando si cambia un testo qui sotto:
python3 consegne/social/campagne/2027-01-piacenza-accesa/pezzi-ad-sdg.py
Regole SDG: «la tua attività» (mai «il tuo negozio»), mai «AI» nei testi, nessun cliente nominato.
"""
import json, os

QUI = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(QUI, '..', '..', 'sdg', 'gennaio-parte-ad.json')
CODA = (', 9:16 vertical composition, photorealistic editorial photograph, 35mm lens, soft natural light, '
        'shallow depth of field, no text, no logos, no readable signs, no recognizable real landmark, no identifiable faces')
HASH = ['#piacenza', '#attivitàpiacenza', '#commerciopiacenza', '#pianodigennaio']
CTA = 'Scrivici DIAGNOSI in DM'


def sc(testo, voce, durata, foto=None, stile='frase', sotto=None):
    return {'durata': durata, 'voce': voce, 'testo': testo, 'sotto': sotto, 'foto': foto, 'stile': stile}


def reel(giorno, ora, titolo, gancio, scene, foto, didascalia, tiktok, pilastro, obiettivo, perche, formato_virale,
         commento, loop, umore='calmo', bpm=90, hashtag=None, da_confermare=None, primo_commento=None):
    id_ = f'sdg-{giorno}-feed'
    fotos, k = [], 0
    for s in scene:
        if s['foto'] == 'F':
            k += 1
            s['foto'] = f'{id_}-f{k}'
            fotos.append({'id': s['foto'], 'formato': '9:16', 'prompt': foto[k - 1] + CODA})
    assert k == len(foto), f'{id_}: {k} scene con foto, {len(foto)} descrizioni'
    return {
        'id': id_, 'marchio': 'sdg', 'giorno': giorno, 'ora': ora, 'formato': 'reel',
        'canali': ['instagram', 'facebook', 'tiktok'], 'campagna': 'il-piano-di-gennaio',
        'formato_virale': formato_virale, 'perche_virale': perche, 'loop': loop, 'commento': commento,
        'pilastro': pilastro, 'obiettivo': obiettivo, 'titolo': titolo, 'gancio': gancio, 'scene': scene,
        'foto_ai': fotos, 'musica': {'umore': umore, 'bpm': bpm}, 'didascalia': didascalia,
        'testo_tiktok': tiktok, 'hashtag': hashtag or HASH, 'cta': CTA, 'link': None,
        'primo_commento': primo_commento, 'etichetta_ai': True,
        'da_confermare': (da_confermare or []) + ['voce narrante creata con l\'AI: etichetta AI accesa sulle piattaforme'],
        'stato': 'da_approvare'}


V = []

# sabato 2 gennaio: il lancio del piano (riscritto dal collaudo del 3/12: una domanda, una sola azione)
V.append(reel(
    '2027-01-02', '11:00', 'Gennaio è più calmo? Usalo per farti trovare', 'Gennaio è più calmo? Usalo.',
    [sc('Gennaio è più calmo? Usalo.', 'Gennaio è più calmo? Usalo.', 2, 'F', 'gancio'),
     sc('Sul telefono ti cercano lo stesso.', 'Entra meno gente. Ma sul telefono ti cercano lo stesso.', 3.5, 'F'),
     sc('Orari giusti? Foto recenti? Risposte?', 'E cosa trovano? Gli orari giusti? Foto recenti? Le risposte alle recensioni?', 3.5, 'F'),
     sc('Da lunedì 4: un compito al giorno.', 'Da lunedì 4, ogni mattina nelle storie, un compito da cinque minuti.', 3.5, 'F', sotto='Cinque minuti, nelle storie.'),
     sc('Scheda, foto, recensioni, profilo e sito.', 'Quattro settimane: la scheda Google, le foto, le recensioni, il profilo e il sito.', 3.5, 'F'),
     sc('Scrivici DIAGNOSI in DM.', 'Vuoi sapere da dove partire? Scrivici DIAGNOSI in privato.', 3.5, None, sotto='La diagnosi è gratis.'),
     sc('Calmo, sì. Ma non sul telefono.', 'Calmo, sì. Ma non sul telefono.', 2, None, 'cta', sotto='Scrivici DIAGNOSI in DM.')],
    ['an empty counter of a small local business on a quiet winter morning, hands of the owner tidying small items, soft window light',
     'a hand holding a smartphone on a city sidewalk in winter, the screen blurred and unreadable, blurred shop windows behind, cold light',
     'a smartphone lying on a wooden counter showing a blurred business listing with photos, nothing readable, warm light',
     'a small cup of espresso and a phone on a counter at opening time, warm early light',
     'a paper notebook with a hand-drawn four-column plan and a pencil on a wooden counter, the handwriting blurred and unreadable'],
    'Gennaio è più calmo? Usalo. Entra meno gente, ma sul telefono i clienti ti cercano lo stesso: orari, foto, recensioni.\n\n'
    'Da lunedì 4 parte «Il piano di gennaio»: quattro settimane, una cosa alla volta, un compito da cinque minuti ogni mattina nelle storie. '
    'Prima la scheda Google, poi le foto, poi le recensioni, poi il profilo e il sito.\n\n'
    'Vuoi sapere da dove partire? Scrivici DIAGNOSI in privato. La diagnosi è gratis.',
    'Titolari di Piacenza: gennaio è più calmo? Usalo. Da lunedì 4 il piano di gennaio, un compito al giorno nelle storie. Scrivi DIAGNOSI. #piacenza',
    'Il tempo del titolare', 'messaggi',
    'Una domanda che il titolare si fa davvero a gennaio e una sola azione, DIAGNOSI: chi guarda sa cosa fare, e da lunedì ha un compito al giorno.',
    'La domanda del mese calmo, con un piano e una sola azione', 'Scrivici DIAGNOSI in DM',
    '«Calmo, sì» risponde alla domanda della prima scena: si riparte da «Gennaio è più calmo?».', umore='calmo', bpm=88,
    primo_commento='Il piano, settimana per settimana: scheda Google (4-10), foto (11-17), recensioni (18-24), profilo e sito (25-31).'))

# giovedì 7 gennaio: l'orario di dicembre ancora sulla scheda
V.append(reel(
    '2027-01-07', '14:30', 'Sulla tua scheda Google è ancora dicembre?', 'Sulla tua scheda è ancora dicembre?',
    [sc('Sulla tua scheda è ancora dicembre?', 'Sette gennaio. Sulla tua scheda Google è ancora dicembre?', 3.5, 'F', 'gancio'),
     sc('A dicembre aprivi anche la domenica.', 'A dicembre aprivi anche la domenica, magari fino a tardi.', 3.5, 'F'),
     sc('Hai cambiato l\'orario normale? È ancora lì.', 'Se hai cambiato l\'orario normale, la scheda lo mostra ancora.', 4, None),
     sc('Domenica un cliente arriva. Trova chiuso.', 'Domenica un cliente arriva davanti alla porta. E trova chiuso.', 4, 'F'),
     sc('Non te lo dice. Non torna.', 'Non te lo dice. Semplicemente, non torna.', 3, 'F'),
     sc('Due minuti: rimetti l\'orario di gennaio.', 'Ci vogliono due minuti: rimetti l\'orario di gennaio.', 3.5, None),
     sc('Per le feste: gli orari speciali.', 'La prossima volta, per le feste, usa gli orari speciali.', 3.5, 'F'),
     sc('Fatto? Scrivilo nei commenti.', 'Fatto? Scrivilo nei commenti. Dubbi? Scrivici DIAGNOSI.', 3.5, None, 'cta', sotto='Scrivici DIAGNOSI in DM.')],
    ['a person seen from behind on a sofa in the evening scrolling a phone, a warm lamp, the screen unreadable',
     'a small shop with warm lights open on a winter evening in December, seen from across a narrow street, no people',
     'a person in a winter coat seen from behind standing in front of a closed shop door with the metal shutter down, Sunday morning, empty street',
     'the same closed shop door, the person walking away down the street, seen from behind, cold morning light',
     'hands holding a smartphone over a shop counter, the screen showing a blurred unreadable calendar view, warm light'],
    'Oggi è il 7 gennaio. Le feste sono finite: la tua scheda Google lo sa?\n\n'
    'Se a dicembre hai cambiato l\'orario normale (domeniche aperte, chiusura più tardi), la scheda lo mostra ancora. '
    'Domenica un cliente arriva, trova chiuso, e non torna a dirtelo.\n\n'
    'Ci vogliono due minuti: apri la scheda, vai sugli orari, rimetti quelli di gennaio. Per le prossime feste usa gli orari speciali: valgono solo per quei giorni.\n'
    'Fatto? Scrivilo nei commenti. Dubbi? Scrivici DIAGNOSI in privato: la guardiamo noi, gratis.',
    'Titolari di Piacenza: sulla vostra scheda Google è ancora dicembre? Due minuti per sistemarla. #piacenza #schedagoogle',
    'Errori che ti costano clienti', 'commenti',
    'È un controllo da fare adesso, in due minuti, sul proprio telefono: si commenta «fatto» e si manda al collega che apriva la domenica.',
    'Il controllo da fare oggi, con un cliente che trova chiuso', 'Fatto? Scrivilo nei commenti.',
    'L\'ultima scena torna sul telefono della prima.', umore='ironico', bpm=96,
    hashtag=['#piacenza', '#attivitàpiacenza', '#schedagoogle', '#pianodigennaio'],
    da_confermare=['nome della funzione «orari speciali» nella scheda Google in italiano: da verificare sull\'app prima della pubblicazione']))

# domenica 10 gennaio: frasi che un titolare dice a gennaio
V.append(reel(
    '2027-01-10', '11:00', 'Frasi che un titolare dice a gennaio', 'Frasi che un titolare dice a gennaio.',
    [sc('Frasi che un titolare dice a gennaio.', 'Frasi che un titolare dice a gennaio.', 2.5, 'F', 'gancio'),
     sc('«Tanto a gennaio non entra nessuno.»', 'Tanto a gennaio non entra nessuno.', 2.5, 'F'),
     sc('«La scheda Google? La sistemo a febbraio.»', 'La scheda Google? La sistemo a febbraio.', 3, None),
     sc('«Le recensioni arrivano da sole.»', 'Le recensioni arrivano da sole.', 2.5, 'F'),
     sc('«Le foto ci sono. Sono del 2019.»', 'Le foto ci sono. Sono del duemiladiciannove.', 3, 'F'),
     sc('«Ho il profilo. L\'ultimo post è di marzo.»', 'Ho anche il profilo. L\'ultimo post è di marzo.', 3, None),
     sc('Quale hai detto anche tu?', 'Quale hai detto anche tu? Scrivilo nei commenti.', 3, 'F', 'domanda'),
     sc('Per ognuna c\'è un compito da cinque minuti.', 'Per ognuna c\'è un compito da cinque minuti. Seguici.', 3.5, None, 'cta', sotto='Scrivici DIAGNOSI in DM.')],
    ['a shop owner seen from behind leaning on a counter in an empty shop on a grey January day, arms crossed',
     'an empty shop entrance with a glass door on a foggy January morning, seen from inside, no people',
     'an old faded printed photo of a shop window pinned to a cork board, slightly curled, blurred and unreadable',
     'hands holding a phone above a wooden counter, thumb hovering, warm light, screen unreadable',
     'a shop owner seen from behind smiling posture, writing on a notepad at the counter, morning light'],
    'Frasi che un titolare dice a gennaio. Le abbiamo sentite tutte, alcune le abbiamo dette anche noi.\n\n'
    'Quale hai detto anche tu? Scrivilo nei commenti, senza vergogna.\n'
    'Per ognuna c\'è un compito da cinque minuti nel nostro «Piano di gennaio»: lo trovi ogni mattina nelle storie.',
    'Frasi che un titolare di Piacenza dice a gennaio. Quale hai detto anche tu? #piacenza #attivitàpiacenza',
    'Il tempo del titolare', 'commenti',
    'Ci si riconosce e si ride di sé: si commenta con la propria frase e si gira al collega che la dice sempre.',
    'Frasi che... (il formato del riconoscersi)', 'Quale hai detto anche tu?',
    'L\'ultima frase rimanda alla prima: chi riguarda cerca la sua.', umore='ironico', bpm=104))

# giovedì 14 gennaio: il passaparola si ferma sul telefono
V.append(reel(
    '2027-01-14', '14:30', 'I tuoi clienti parlano di te: chi ti cerca, cosa trova?', 'I tuoi clienti parlano di te.',
    [sc('I tuoi clienti parlano di te.', 'I tuoi clienti parlano di te. Più di quanto pensi.', 3, 'F', 'gancio'),
     sc('Al bar. Nelle chat. Sui social.', 'Al bar, nelle chat di famiglia, nei commenti sui social.', 3.5, 'F'),
     sc('«Vai lì, ti trovi bene.»', 'Qualcuno dice: vai lì, ti trovi bene.', 2.5, None),
     sc('Quella persona ti cerca sul telefono.', 'E quella persona, la prima cosa che fa, ti cerca sul telefono.', 4, 'F'),
     sc('Cosa trova?', 'Cosa trova?', 2, None),
     sc('Foto scure. Orari vecchi. Nessuna risposta.', 'Foto scure, orari vecchi, recensioni senza risposta?', 3.5, 'F'),
     sc('Il passaparola si ferma lì.', 'Il passaparola si ferma lì. Sul telefono.', 3, None),
     sc('Cerca adesso il nome della tua attività.', 'Fai la prova: cerca adesso il nome della tua attività.', 3.5, 'F', 'cta', sotto='Poi scrivici DIAGNOSI in DM.')],
    ['two people seen from behind chatting at a café counter in the morning, espresso cups, warm light',
     'hands holding a phone with a family group chat open, the messages blurred and unreadable, kitchen table',
     'a person seen from behind walking under a winter arcade while typing on a phone',
     'a dark blurry photo of a shop interior shown on a phone screen held in hand, the rest of the screen unreadable',
     'hands of a shop owner holding a phone at the counter, about to type, morning light, screen unreadable'],
    'I tuoi clienti parlano di te: al bar, nelle chat di famiglia, nei commenti. Qualcuno dice «vai lì, ti trovi bene».\n'
    'E chi lo sente, la prima cosa che fa, ti cerca sul telefono. Cosa trova?\n\n'
    'Se trova foto scure, orari vecchi e recensioni senza risposta, il passaparola si ferma lì.\n'
    'Fai la prova adesso: cerca il nome della tua attività. Poi scrivici DIAGNOSI in privato: ti diciamo cosa vede un cliente, gratis.',
    'Titolari di Piacenza: i clienti parlano di voi. Chi vi cerca sul telefono, cosa trova? #piacenza #attivitàpiacenza',
    'Errori che ti costano clienti', 'messaggi',
    'Chiede di fare una prova subito sul proprio telefono: chi la fa e non è contento scrive DIAGNOSI.',
    'La prova da fare subito', 'Hai fatto la prova? Com\'è andata?',
    'L\'ultima scena chiede di cercare il proprio nome: si torna al passaparola della prima.', umore='calmo', bpm=86))

# domenica 17 gennaio: la prima foto della scheda
V.append(reel(
    '2027-01-17', '11:00', 'La prima foto della tua scheda Google: di che anno è?', 'Di che anno è la tua foto?',
    [sc('Di che anno è la tua foto?', 'La prima foto della tua scheda Google: di che anno è?', 3.5, 'F', 'gancio'),
     sc('È la prima cosa che vede chi ti cerca.', 'È la prima cosa che vede chi ti cerca sul telefono.', 3.5, None),
     sc('La vetrina di tre anni fa?', 'Magari è la vetrina di tre anni fa.', 2.5, 'F'),
     sc('Di sera, col flash, un po\' storta.', 'Scattata di sera, col flash, un po\' storta.', 3, 'F'),
     sc('Oggi basta il telefono.', 'Oggi bastano il telefono e la luce del mattino.', 3, 'F'),
     sc('Tre foto: l\'ingresso, il banco, le mani al lavoro.', 'Tre foto: l\'ingresso da fuori, il banco, le tue mani al lavoro.', 4, 'F'),
     sc('Luce del mattino. Niente flash.', 'Luce del mattino. Niente flash. Pulisci l\'obiettivo.', 3, None),
     sc('Mandacela: ti diciamo cosa va.', 'Mandaci la foto in privato: ti diciamo cosa va e cosa no.', 3.5, None, 'cta', sotto='Scrivici DIAGNOSI in DM.')],
    ['hands of a shop owner holding a phone at the counter, looking at an old-looking photo of a shop front on the screen, the screen blurred and unreadable, morning light',
     'an old dim photo of a small shop window at night with harsh flash glare, slightly tilted, shown as a printed photo on a counter',
     'a dark, tilted, flash-lit photo of a shop interior with harsh shadows, amateur style',
     'hands holding a smartphone horizontally to photograph a shop entrance from the sidewalk in soft morning light, screen unreadable',
     'a bright, well-composed photo of a small shop counter with neatly arranged products in soft morning light, no people'],
    'La prima foto della tua scheda Google è la prima cosa che vede chi ti cerca. Di che anno è?\n\n'
    'Se è la vetrina di tre anni fa, scattata di sera col flash, oggi bastano il telefono e la luce del mattino.\n'
    'Tre foto: l\'ingresso da fuori, il banco, le tue mani al lavoro. Niente flash, obiettivo pulito.\n\n'
    'Mandaci la foto in privato con DIAGNOSI: ti diciamo cosa va e cosa no.',
    'Titolari di Piacenza: la prima foto della vostra scheda Google, di che anno è? #piacenza #schedagoogle',
    'Errori che ti costano clienti', 'messaggi',
    'Si controlla in dieci secondi e quasi tutti scoprono una foto vecchia: è il momento in cui si scrive.',
    'Il prima e dopo spiegato a parole', 'Di che anno è la tua?',
    'L\'ultima scena chiede la foto: si torna alla domanda della prima.', umore='calmo', bpm=90,
    hashtag=['#piacenza', '#attivitàpiacenza', '#schedagoogle', '#pianodigennaio']))

# giovedì 21 gennaio: le recensioni di Natale
V.append(reel(
    '2027-01-21', '14:30', 'Le recensioni di Natale si chiedono adesso', 'Le recensioni di Natale si chiedono adesso.',
    [sc('Le recensioni di Natale si chiedono adesso.', 'Le recensioni di Natale si chiedono adesso.', 3, 'F', 'gancio'),
     sc('A dicembre hai servito più persone del solito.', 'A dicembre hai servito più persone del solito.', 3, 'F'),
     sc('Regali, pacchetti, clienti nuovi.', 'Regali, pacchetti, clienti che non avevi mai visto.', 3, 'F'),
     sc('Erano contenti. Quasi nessuno l\'ha scritto.', 'Erano contenti. Ma quasi nessuno l\'ha scritto.', 3, None),
     sc('Nessuno gliel\'ha chiesto.', 'Non per cattiveria. Semplicemente nessuno gliel\'ha chiesto.', 4, 'F'),
     sc('Chiedilo adesso, finché si ricordano.', 'Chiedilo adesso, finché si ricordano di te.', 3, None),
     sc('«Mi lasci una recensione? Mi aiuta.»', 'Basta una frase: mi lasci una recensione su Google? Mi aiuta tanto.', 4, 'F'),
     sc('Salva il video: la frase è qui.', 'Salva il video, così la frase ce l\'hai. Dubbi? Scrivici DIAGNOSI.', 4, None, 'cta', sotto='Scrivici DIAGNOSI in DM.')],
    ['hands wrapping a small gift in kraft paper with twine on a shop counter, December warm light',
     'a busy shop counter in December seen from behind the owner, blurred customers far away with their backs turned',
     'a stack of small wrapped gifts in paper bags waiting on a counter, warm light, no people',
     'hands typing a short message on a phone at a counter, the screen unreadable, morning light',
     'a phone lying on a wooden counter next to a cup of coffee, screen glowing but unreadable, cosy light'],
    'Le recensioni di Natale si chiedono adesso, finché i clienti si ricordano di te.\n\n'
    'A dicembre hai servito più persone del solito: regali, pacchetti, clienti nuovi. Erano contenti, ma quasi nessuno l\'ha scritto. Nessuno gliel\'ha chiesto.\n\n'
    'Basta una frase, a voce o in un messaggio: «Mi lasci una recensione su Google? Mi aiuta tanto.»\n'
    'Chiedila a tutti, non solo a chi pensi sia contento: è la regola di Google ed è anche il modo giusto.\n'
    'Salva il video. Dubbi? Scrivici DIAGNOSI in privato.',
    'Titolari di Piacenza: le recensioni di Natale si chiedono adesso. La frase giusta è nel video. #piacenza #recensionigoogle',
    'Errori che ti costano clienti', 'salvataggi',
    'Dà la frase esatta da usare domani mattina: si salva per averla e si manda al collega.',
    'La frase pronta da copiare', 'Tu come le chiedi, di solito?',
    'L\'ultima scena rimanda alla frase della settima: chi riguarda la ricopia.', umore='caldo', bpm=88,
    hashtag=['#piacenza', '#attivitàpiacenza', '#recensionigoogle', '#pianodigennaio'],
    da_confermare=['la regola di Google sulle recensioni: non si chiedono solo ai clienti contenti e non si danno sconti o regali in cambio; da riverificare sulle norme di Google prima della pubblicazione']))

# domenica 24 gennaio: la recensione da una stella
V.append(reel(
    '2027-01-24', '11:00', 'Una recensione da una stella: cosa rispondi?', 'Una recensione da una stella. Cosa rispondi?',
    [sc('Una recensione da una stella. Cosa rispondi?', 'Una recensione da una stella. Cosa rispondi?', 3, 'F', 'gancio'),
     sc('Prima cosa: non rispondere subito.', 'Prima cosa: non rispondere subito. Aspetta che passi la rabbia.', 4, 'F'),
     sc('La risposta la leggono tutti.', 'La risposta la leggono tutti quelli che ti cercheranno dopo.', 3.5, None),
     sc('Ringrazia. Anche se brucia.', 'Ringrazia per averlo scritto. Anche se brucia.', 3, 'F'),
     sc('Una frase sul problema. Niente scuse lunghe.', 'Una frase sul problema, senza giustificarti.', 3, None),
     sc('Invita a parlarne di persona.', 'Poi invita a parlarne: di persona o al telefono.', 3, 'F'),
     sc('Chi legge pensa: qui ti ascoltano.', 'Chi legge pensa: qui, se qualcosa va storto, ti ascoltano.', 3.5, 'F'),
     sc('Ne hai una senza risposta?', 'Ne hai una senza risposta? Scrivici DIAGNOSI: la scriviamo insieme.', 4, None, 'cta', sotto='Scrivici DIAGNOSI in DM.')],
    ['a shop owner seen from behind at the counter after closing, looking down at a phone, tense posture, warm dim light',
     'a hand putting a phone face down on a wooden counter next to a cup of tea, evening light',
     'hands writing a few lines on a notepad next to a phone at a counter, the writing blurred and unreadable',
     'a shop owner seen from behind on the phone near the shop window, calm posture, soft light',
     'a person seen from behind reading a phone while walking past a warm-lit shop window, evening'],
    'Una recensione da una stella. Cosa rispondi?\n\n'
    'Prima cosa: non rispondere subito. La risposta la leggono tutti quelli che ti cercheranno dopo, non solo chi l\'ha scritta.\n'
    'Ringrazia, scrivi una frase sul problema senza giustificarti per dieci righe, e invita a parlarne di persona o al telefono.\n'
    'Chi legge pensa: qui, se qualcosa va storto, ti ascoltano.\n\n'
    'Ne hai una senza risposta? Scrivici DIAGNOSI in privato: la scriviamo insieme.',
    'Titolari di Piacenza: una recensione da una stella, cosa rispondere. Salva il video. #piacenza #recensionigoogle',
    'Errori che ti costano clienti', 'salvataggi',
    'È la paura di ogni titolare, con quattro passi chiari: si salva e si gira a chi ne ha appena ricevuta una.',
    'Il metodo in quattro passi', 'Ti è mai capitata? Come hai risposto?',
    'L\'ultima scena torna sulla recensione della prima, adesso con una risposta.', umore='calmo', bpm=84,
    hashtag=['#piacenza', '#attivitàpiacenza', '#recensionigoogle', '#pianodigennaio']))

# giovedì 28 gennaio: San Valentino cade di domenica (riscritto dal collaudo del 3/12: era il terzo bilancio del mese)
V.append(reel(
    '2027-01-28', '14:30', 'San Valentino cade di domenica: la tua scheda cosa dice?', 'San Valentino cade di domenica.',
    [sc('San Valentino cade di domenica.', 'Quest\'anno San Valentino cade di domenica.', 3, 'F', 'gancio'),
     sc('Quel giorno ti cercano sulla scheda Google.', 'Chi ti cerca quel giorno non telefona: guarda la scheda Google.', 3, 'F'),
     sc('Se dice «chiuso», va da un altro.', 'E se la scheda dice «chiuso», va da un altro.', 3, 'F'),
     sc('Apri? Segna adesso l\'orario del 14.', 'Se apri, segna adesso l\'orario di domenica 14 sulla scheda.', 3.5, 'F'),
     sc('Chiuso? Segnalo lo stesso.', 'Se resti chiuso, segnalo lo stesso: chi ti cerca lo sa prima.', 3, 'F'),
     sc('Scrivici DIAGNOSI in DM.', 'Vuoi che guardiamo insieme la tua scheda prima di febbraio? Scrivici DIAGNOSI.', 3.5, None, sotto='La diagnosi è gratis.'),
     sc('Domenica 14: la tua scheda cosa dice?', 'Allora: domenica 14, la tua scheda cosa dice?', 2.5, None, 'cta')],
    ['a small shop window with a little paper heart in the corner, nothing readable, winter afternoon light, no people',
     'a hand holding a smartphone, the screen blurred and unreadable, a winter street blurred behind',
     'a metal roller shutter pulled down on a Sunday morning, empty street, cold light, no people',
     'a wall calendar on a wooden board in a small back room, the dates blurred and unreadable, a pencil hanging on a string',
     'a hand turning a blank sign on a glass door, warm light inside, nothing readable'],
    'Quest\'anno San Valentino cade di domenica, il 14 febbraio. Chi ti cerca quel giorno non telefona: guarda la scheda Google. Se dice «chiuso», va da un altro.\n\n'
    'Se apri, segna adesso l\'orario di quella domenica. Se resti chiuso, segnalo lo stesso: chi ti cerca lo sa prima.\n\n'
    'Vuoi che guardiamo insieme la tua scheda prima di febbraio? Scrivici DIAGNOSI in privato. La diagnosi è gratis.',
    'Titolari di Piacenza: San Valentino cade di domenica. La tua scheda Google cosa dice il 14? Scrivi DIAGNOSI. #piacenza #attivitàpiacenza',
    'Diagnosi in un minuto', 'messaggi',
    'Un fatto utile e preciso con due settimane d\'anticipo: chi lo vede lo manda al collega che apre la domenica.',
    'Il giorno speciale, guardato in anticipo', 'Scrivici DIAGNOSI in DM',
    'L\'ultima domanda torna sulla domenica della prima scena.', umore='calmo', bpm=90,
    da_confermare=['nome attuale della funzione di Google per gli orari di un giorno solo (oggi «orari speciali»): da verificare prima di pubblicare',
                   'il 14 febbraio 2027 è domenica: verificato col calendario']))
V[-1]['calendario'] = {'mese': '2027-02', 'segna': [14], 'etichetta': 'SAN VALENTINO'}

# domenica 31 gennaio: le quattro domande
V.append(reel(
    '2027-01-31', '11:00', 'Quattro domande: la tua attività è a posto?', 'Quattro domande: la tua attività è a posto?',
    [sc('Quattro domande: la tua attività è a posto?', 'Trentun gennaio. Quattro domande: rispondi sì o no.', 3.5, 'F', 'gancio'),
     sc('Gli orari sulla scheda sono quelli veri?', 'Gli orari sulla tua scheda Google sono quelli veri?', 3.5, 'F'),
     sc('La prima foto è di quest\'anno?', 'La prima foto è di quest\'anno?', 2.5, 'F'),
     sc('Hai risposto all\'ultima recensione?', 'Hai risposto all\'ultima recensione?', 2.5, 'F'),
     sc('L\'ultimo post è di questo mese?', 'L\'ultimo post sul tuo profilo è di questo mese?', 3, 'F'),
     sc('Quattro sì: sei a posto.', 'Quattro sì: sei a posto. Ci vediamo a febbraio.', 3, None),
     sc('Anche un solo no?', 'Anche un solo no? Ne parliamo, senza impegno.', 3, None, 'domanda'),
     sc('Scrivici DIAGNOSI in DM.', 'Scrivici DIAGNOSI in privato: ti rispondiamo noi.', 3, None, 'cta', sotto='La diagnosi è gratis.')],
    ['a shop owner seen from behind standing at the door of a small shop on a bright winter morning, hands on hips',
     'a hand holding a phone in front of a shop door, the screen glowing but unreadable, morning light',
     'a bright fresh photo of a shop counter being taken with a phone, seen from behind the hands, soft light',
     'hands typing a reply on a phone at a counter, the screen unreadable, warm light',
     'a phone on a stand at a shop counter recording a short video of hands arranging products, screen unreadable'],
    'Ultimo giorno di gennaio. Quattro domande, rispondi sì o no:\n'
    'gli orari sulla tua scheda Google sono quelli veri? La prima foto è di quest\'anno? Hai risposto all\'ultima recensione? L\'ultimo post sul profilo è di questo mese?\n\n'
    'Quattro sì: sei a posto, ci vediamo a febbraio. Anche un solo no: scrivici DIAGNOSI in privato e ne parliamo, senza impegno. La diagnosi è gratis.',
    'Quattro domande per i titolari di Piacenza: la tua attività è a posto per febbraio? #piacenza #attivitàpiacenza',
    'Diagnosi in un minuto', 'messaggi',
    'Quattro domande a cui si risponde da soli in un minuto: chi dice anche un solo no ha già il motivo per scrivere.',
    'Il test in quattro domande', 'Quanti sì hai fatto?',
    'L\'ultima scena rimanda alla prima domanda: si rifà il test.', umore='energico', bpm=100))

with open(OUT, 'w', encoding='utf-8') as f:
    json.dump(V, f, ensure_ascii=False, indent=1)
print(f'{len(V)} pezzi → {os.path.relpath(OUT)}')
