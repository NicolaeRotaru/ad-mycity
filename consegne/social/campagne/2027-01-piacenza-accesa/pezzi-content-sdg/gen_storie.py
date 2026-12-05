# storie: giorno -> (tema, [ (testo, adesivo, adesivo_testo, opzioni) x3 ])
N=None
def S(t): return (t,'nessuno',N,N)
def P(t,a,o): return (t,'sondaggio',a,o)
def Q(t,a,o): return (t,'quiz',a,o)
STORIE={
2:("A gennaio hai tempo",[
 S("Compito di oggi, 5 minuti: cerca la tua attività su Google, come un cliente nuovo."),
 P("Com'è gennaio da te?","Gennaio da te",["Lento: ne approfitto","Lento: mi preoccupo"]),
 S("Lunedì parte il piano di gennaio: quattro settimane. Non hai tempo? Scrivi DIAGNOSI.")]),
3:("Aperto oggi",[
 S("Compito di oggi, 5 minuti: scrivi su un foglio gli orari veri della settimana."),
 P("Domenica: un cliente cerca «aperto oggi». Su Google la tua attività risulta…","Aperta o chiusa?",["Aperta","Chiusa"]),
 S("Domani esce la settimana 1: la scheda Google. Salvala e fanne un pezzo al giorno.")]),
4:("Settimana 1: la scheda Google",[
 S("Compito di oggi, 5 minuti: sulla scheda Google ci sono gli orari di gennaio?"),
 Q("Quiz: dove si cambiano gli orari che Google mostra?","Dove si cambiano?",["Dal profilo dell'attività su Google","Sul sito del Comune","In un messaggio su Instagram"]),
 S("Settimana 1 nel feed: cinque controlli da salvare. La guardiamo noi? Scrivi DIAGNOSI.")]),
5:("Saldi: gli orari di oggi",[
 S("Compito di oggi, 5 minuti: orari diversi per i saldi? Scrivili sulla scheda."),
 P("Con i saldi cosa fai?","Con i saldi…",["Apro prima","Chiudo più tardi"]),
 S("Dietro le quinte: ogni diagnosi comincia cercando l'attività dal telefono. Vuoi la tua? Scrivi DIAGNOSI.")]),
6:("Befana: aperto o chiuso?",[
 S("Compito di oggi, 5 minuti: aperto o chiuso oggi? Scrivilo sulla scheda e nelle storie."),
 Q("Quiz: dove si segnano gli orari di un giorno speciale?","Giorno speciale",["Negli orari speciali della scheda Google","Solo con un cartello in vetrina","In nessun posto: i clienti lo sanno"]),
 S("Dietro le quinte: un titolare chiede «Google lo sa che oggi sono chiuso?». Scrivi DIAGNOSI.")]),
7:("La scheda ferma a dicembre",[
 S("Compito di oggi, 5 minuti: la scheda mostra gli orari di gennaio o di dicembre?"),
 P("Sulla tua scheda è ancora dicembre?","Ancora dicembre?",["Sì, ops","No, è aggiornata"]),
 S("Non sai se la scheda è a posto? Scrivi DIAGNOSI: la guardiamo noi, gratis.")]),
8:("Il controllo del venerdì",[
 S("Compito di oggi, 5 minuti: chiama il numero della scheda dal tuo cellulare. Chi risponde?"),
 Q("Quiz: quale telefono va scritto sulla scheda?","Quale telefono?",["Quello che risponde davvero","Il primo che capita","Nessuno: meglio scrivere un messaggio"]),
 S("Il controllo del venerdì è nel feed: cinque minuti. Non hai tempo? Scrivi DIAGNOSI.")]),
9:("ESEMPIO: scheda prima e dopo",[
 S("Compito di oggi, 5 minuti: la descrizione della scheda in due righe. Cosa fai, dove."),
 P("Nell'esempio di oggi, da cosa cominceresti?","Da cosa cominci?",["Dagli orari","Dalla foto"]),
 S("Oggi nel feed c'è un ESEMPIO, non un cliente vero. Il tuo? Scrivi DIAGNOSI.")]),
10:("Frasi che un titolare dice a gennaio",[
 S("Compito di oggi, 5 minuti: la categoria della scheda dice davvero cosa fai?"),
 Q("Quiz: a cosa serve il link per prenotare sulla scheda?","Il link serve a…",["A far prenotare o scrivere subito","A cambiare gli orari","A togliere le recensioni"]),
 S("«Ci penso dopo le feste.» Le feste sono finite. Partiamo? Scrivi DIAGNOSI in privato.")]),
11:("Settimana 2: le foto",[
 S("Compito di oggi, 5 minuti: trova dove cade la luce naturale. Lì si fotografa."),
 Q("Quiz: quale luce rende meglio una foto del tuo prodotto?","Quale luce?",["La luce naturale vicino alla vetrina","Il flash del telefono","Il neon del soffitto"]),
 S("Settimana 2: le foto. I controlli sono nel feed. Non hai tempo? Scrivi DIAGNOSI.")]),
12:("Foto col telefono: tre errori",[
 S("Compito di oggi, 5 minuti: pulisci la lente del telefono. Un'impronta sfoca tutto."),
 P("La tua ultima foto della vetrina l'hai scattata…","Ultima foto",["Questa settimana","Chissà quando"]),
 S("Dietro le quinte: un angolo in ordine vale più di un filtro.")]),
13:("Come scegliamo le cinque foto",[
 S("Compito di oggi, 5 minuti: scegli nella galleria la foto più bella della tua attività."),
 Q("Quiz: la foto di copertina della scheda deve essere…","Foto di copertina",["Recente e riconoscibile","La più artistica","Il logo ingrandito"]),
 S("Chi arriva sulla tua scheda guarda prima le foto. Le tue come stanno? Scrivi DIAGNOSI.")]),
14:("Chi ti cerca, cosa trova?",[
 S("Compito di oggi, 5 minuti: cercati su Google e apri le foto. Quali escono prima?"),
 P("Le prime foto che escono cercando te sono…","Le prime foto",["Belle e recenti","Vecchie o non mie"]),
 S("Chi ti cerca, cosa trova? Scrivi DIAGNOSI e te lo mostriamo.")]),
15:("Cinque foto da rifare nel weekend",[
 S("Compito di oggi, 5 minuti: fotografa l'ingresso dal marciapiede di fronte. Così ti riconoscono."),
 Q("Quiz: a cosa serve la foto dell'ingresso da fuori?","Foto dell'ingresso",["A farti riconoscere quando arrivi","A fare scena con gli amici","A niente"]),
 S("La lista nel feed: cinque foto da rifare nel weekend. Salvala per sabato.")]),
16:("ESEMPIO: la copertina",[
 S("Compito di oggi, 5 minuti: la copertina è sfocata, zoomata o vecchia? Cambiala oggi."),
 P("Quale foto metti in copertina?","Copertina",["La vetrina da fuori","Le mani al lavoro"]),
 S("Anche oggi nel feed c'è un ESEMPIO, non un cliente vero. Le tue? DIAGNOSI.")]),
17:("La foto sulla tua scheda, di che anno è?",[
 S("Compito di oggi, 5 minuti: togli tre foto dalla scheda. Sfocata, zoomata, vecchia."),
 P("La foto sulla tua scheda è di…","Di che stagione?",["Questa stagione","Anni fa"]),
 S("Non ricordi di che anno è la foto sulla scheda? Scrivi DIAGNOSI e la guardiamo.")]),
18:("Settimana 3: le recensioni",[
 S("Compito di oggi, 5 minuti: scrivi tre clienti di Natale. A loro chiederai una recensione."),
 Q("Quiz: quando si chiede una recensione ai clienti di Natale?","Quando chiedere?",["Adesso, che si ricordano","A giugno","Mai: arrivano da sole"]),
 S("Settimana 3: le recensioni. I controlli sono nel feed. Una mano? Scrivi DIAGNOSI.")]),
19:("Chiedere una recensione senza imbarazzo",[
 S("Compito di oggi, 5 minuti: prepara la frase «Mi lasci una recensione? Mi aiuta tanto.»"),
 P("Chiedere una recensione ti imbarazza?","Imbarazzo?",["Un po'","Per niente"]),
 S("La frase giusta è breve, detta a voce alla cassa, a ogni cliente.")]),
20:("Il biglietto sul bancone",[
 S("Compito di oggi, 5 minuti: prepara il biglietto, una riga e un QR alle recensioni."),
 Q("Quiz: dove sta meglio il biglietto col QR?","Dove lo metti?",["Sul bancone, vicino alla cassa","In magazzino","Dietro la porta"]),
 S("Chi ti sceglie su Google guarda anche le recensioni. Le tue come stanno? DIAGNOSI.")]),
21:("Le recensioni di Natale",[
 S("Compito di oggi, 5 minuti: scrivi a un cliente di Natale per chiedere una recensione."),
 P("Le recensioni dei clienti di Natale: le hai già chieste?","Già chieste?",["Sì","Non ancora"]),
 S("Non sai da dove cominciare con le recensioni? Scrivi DIAGNOSI in privato.")]),
22:("Rispondere alle recensioni: frasi pronte",[
 S("Compito di oggi, 5 minuti: rispondi alla prima recensione senza risposta. Comincia con un grazie."),
 Q("Quiz: alla recensione bella si risponde?","Anche alle belle?",["Sì, sempre","Solo a quelle brutte","No, si vede già"]),
 S("Dietro le quinte: le frasi del carosello sono aperture da adattare, mai da copiare.")]),
23:("ESEMPIO: la stessa risposta",[
 S("Compito di oggi, 5 minuti: rispondi a una recensione che aspetta da giorni."),
 P("Nell'esempio, quale risposta ti convince?","Quale risposta?",["Breve e gentile","Lunga e difensiva"]),
 S("Oggi un ESEMPIO, non una recensione vera. Rivediamo le tue? Scrivi DIAGNOSI.")]),
24:("La recensione da una stella",[
 S("Compito di oggi, 5 minuti: l'ultima recensione che hai ricevuto ha una risposta?"),
 P("Ti è mai arrivata una recensione da una stella?","Una stella?",["Sì, purtroppo","Per fortuna no"]),
 S("Una recensione negativa senza risposta pesa più della recensione stessa. Ne hai una? Scrivi DIAGNOSI.")]),
25:("Settimana 4: profilo e sito",[
 S("Compito di oggi, 5 minuti: la tua bio dice cosa fai, dove, come prenotare?"),
 Q("Quiz: cosa deve dire la bio?","La bio dice…",["Cosa fai, dove, come si ordina","Una frase ad effetto","Solo il nome"]),
 S("Settimana 4: profilo e sito dal telefono. I controlli sono nel feed. Aiuto? Scrivi DIAGNOSI.")]),
26:("La bio in tre righe",[
 S("Compito di oggi, 5 minuti: la bio in tre righe. Poi tagliala di un terzo."),
 P("La tua bio dice dove sei?","Dice dove sei?",["Sì, Piacenza","Non proprio"]),
 S("Dietro le quinte: una bio buona si legge in tre secondi. Di più è troppo.")]),
27:("Il sito dal telefono: tre tocchi",[
 S("Compito di oggi, 5 minuti: apri il sito dal telefono. In tre tocchi chiami?"),
 Q("Quiz: cosa deve poter fare in tre tocchi chi guarda il sito?","Tre tocchi",["Chiamare o arrivare","Leggere la storia dell'attività","Iscriversi a una newsletter"]),
 S("Il sito non l'hai mai provato dal telefono? Scrivi DIAGNOSI: lo proviamo noi.")]),
28:("San Valentino cade di domenica",[
 S("Compito di oggi, 5 minuti: il 14 febbraio è domenica. Apri o resti chiuso?"),
 P("San Valentino è domenica: tu apri?","Tu apri?",["Apro","Resto chiuso"]),
 S("Se apri il 14, scrivilo sulla scheda come orario speciale. Dubbi? Scrivi DIAGNOSI.")]),
29:("Il piano di gennaio in una pagina",[
 S("Compito di oggi, 5 minuti: l'ultimo post ha più di una settimana? Pubblicane uno oggi."),
 Q("Quiz: quanto può essere vecchio l'ultimo post?","L'ultimo post",["Al massimo una settimana","Un mese","Sei mesi"]),
 S("Il piano di gennaio in una pagina è nel feed. Le caselle vuote? Scrivi DIAGNOSI.")]),
30:("Da febbraio ci pensiamo noi",[
 S("Compito di oggi, 5 minuti: rileggi le quattro settimane e segna cosa manca."),
 Q("Quiz: quante foto al mese fa SDG nella versione gratis?","Foto gratis al mese",["10","30","50"]),
 S("Da febbraio ci pensiamo noi. Gratis per sempre, o tutto illimitato a 100 € al mese col primo mese gratis. Scrivi DIAGNOSI.")]),
31:("Quattro domande: sei a posto?",[
 S("Compito di oggi, 5 minuti: scheda, foto, recensioni, profilo e sito. Quale ti manca?"),
 P("Qual è il tuo punto debole?","Il punto debole",["Scheda o foto","Recensioni o sito"]),
 S("Gennaio finisce, la lista resta. A febbraio ci pensiamo noi? Scrivi DIAGNOSI.")]),
}
# il calendario disegnato del 28/1 mostra febbraio col 14 segnato (collaudo 3/12, G21)
CALENDARIO = {28: {'mese': '2027-02', 'segna': [14], 'etichetta': 'SAN VALENTINO'}}
