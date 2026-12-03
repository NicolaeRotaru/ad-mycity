# storie: giorno -> (tema, [ (testo, adesivo, adesivo_testo, opzioni) x3 ])
N=None
def S(t): return (t,'nessuno',N,N)
def P(t,a,o): return (t,'sondaggio',a,o)
def Q(t,a,o): return (t,'quiz',a,o)
STORIE={
2:("A gennaio hai tempo",[
 S("Il compito di oggi: 5 minuti. Apri Google e cerca la tua attività come farebbe un cliente nuovo. Solo guardare, non toccare niente."),
 P("Com'è gennaio da te?","Gennaio da te",["Lento: ne approfitto","Lento: mi preoccupo"]),
 S("Lunedì parte il piano di gennaio: quattro settimane, un pezzo alla volta. Se il tempo non c'è, scrivici DIAGNOSI in messaggio privato.")]),
3:("Aperto oggi",[
 S("Il compito di oggi: 5 minuti. Scrivi su un foglio gli orari che farai davvero questa settimana. Solo quelli veri."),
 P("Domenica: un cliente cerca «aperto oggi». Su Google la tua attività risulta…","Aperta o chiusa?",["Aperta","Chiusa"]),
 S("Domani esce la lista della settimana 1: la scheda Google. Salvala e falla a piccoli pezzi, uno al giorno.")]),
4:("Settimana 1: la scheda Google",[
 S("Il compito di oggi: 5 minuti. Apri la scheda Google e controlla gli orari: sono quelli di dopo le feste?"),
 Q("Quiz: dove si cambiano gli orari che Google mostra?","Dove si cambiano?",["Dal profilo dell'attività su Google","Sul sito del Comune","In un messaggio su Instagram"]),
 S("Settimana 1 di 4 è nel feed: cinque controlli sulla scheda Google, da salvare. Preferisci che la guardiamo noi? Scrivi DIAGNOSI in privato.")]),
5:("Saldi: gli orari di oggi",[
 S("Il compito di oggi: 5 minuti. Giorno di saldi? Se gli orari di oggi sono diversi dal solito, scrivili sulla scheda."),
 P("Con i saldi cosa fai?","Con i saldi…",["Apro prima","Chiudo più tardi"]),
 S("Dietro le quinte: una diagnosi comincia sempre da qui, cercando l'attività dal telefono come un cliente. Vuoi la tua? Un messaggio con DIAGNOSI e partiamo.")]),
6:("Befana: aperto o chiuso?",[
 S("Il compito di oggi: 5 minuti. Il 6 gennaio sei aperto o chiuso? Scrivilo sulla scheda e nelle storie in evidenza."),
 Q("Quiz: dove si segnano gli orari di un giorno speciale?","Giorno speciale",["Negli orari speciali della scheda Google","Solo con un cartello in vetrina","In nessun posto: i clienti lo sanno"]),
 S("Dietro le quinte, sugli orari: la domanda tipica di un titolare è «Ma Google lo sa che oggi sono chiuso?». Se non sei sicuro, mandaci la parola DIAGNOSI.")]),
7:("La scheda ferma a dicembre",[
 S("Il compito di oggi: 5 minuti. Apri la scheda Google e guarda gli orari: sono quelli di gennaio o quelli di dicembre?"),
 P("Sulla tua scheda è ancora dicembre?","Ancora dicembre?",["Sì, ops","No, è aggiornata"]),
 S("Hai guardato la scheda e non sai se è a posto? Mandaci un messaggio privato con DIAGNOSI: la guardiamo noi, è gratis.")]),
8:("Il controllo del venerdì",[
 S("Il compito di oggi: 5 minuti. Chiama dal tuo cellulare il numero scritto sulla scheda. Risponde chi deve rispondere?"),
 Q("Quiz: quale telefono va scritto sulla scheda?","Quale telefono?",["Quello che risponde davvero","Il primo che capita","Nessuno: meglio scrivere un messaggio"]),
 S("Su MyCity i piacentini stanno nominando le botteghe che tengono accesa la loro via. E chi cerca la tua attività, cosa trova? Chiedilo con un messaggio: DIAGNOSI.")]),
9:("ESEMPIO: scheda prima e dopo",[
 S("Il compito di oggi: 5 minuti. Scrivi la descrizione della scheda in due righe: cosa fai e dove. Niente slogan."),
 P("Nell'esempio di oggi, da cosa cominceresti?","Da cosa cominci?",["Dagli orari","Dalla foto"]),
 S("Oggi nel feed c'è un ESEMPIO: la scheda non è di un cliente vero. Il tuo prima e dopo? Chiedilo con DIAGNOSI in privato.")]),
10:("Frasi che un titolare dice a gennaio",[
 S("Il compito di oggi: 5 minuti. Controlla la categoria della scheda: descrive bene quello che fai davvero?"),
 Q("Quiz: a cosa serve il link per prenotare sulla scheda?","Il link serve a…",["A far prenotare o scrivere subito","A cambiare gli orari","A togliere le recensioni"]),
 S("«Ci penso dopo le feste.» Le feste sono finite: la settimana 1 si chiude stasera. DIAGNOSI in privato e partiamo da qui.")]),
11:("Settimana 2: le foto",[
 S("Il compito di oggi: 5 minuti. Vai vicino alla vetrina e guarda dove cade la luce naturale. È lì che si fanno le foto."),
 Q("Quiz: quale luce rende meglio una foto del tuo prodotto?","Quale luce?",["La luce naturale vicino alla vetrina","Il flash del telefono","Il neon del soffitto"]),
 S("Settimana 2 di 4: le foto. Trovi i cinque controlli nel feed, da salvare. Non hai tempo di rifarle? Scrivici DIAGNOSI in privato.")]),
12:("Foto col telefono: tre errori",[
 S("Il compito di oggi: 5 minuti. Pulisci la lente del telefono con un panno. Sì, davvero: un'impronta basta a sfocare tutto."),
 P("La tua ultima foto della vetrina l'hai scattata…","Ultima foto",["Questa settimana","Chissà quando"]),
 S("Dietro le quinte, per le foto: prima di una foto sistemiamo quello che c'è dietro. Un angolo in ordine vale più di un filtro.")]),
13:("Come scegliamo le cinque foto",[
 S("Il compito di oggi: 5 minuti. Scorri la galleria e scegli la foto più bella della tua attività. Una sola."),
 Q("Quiz: la foto di copertina della scheda deve essere…","Foto di copertina",["Recente e riconoscibile","La più artistica","Il logo ingrandito"]),
 S("Su MyCity i piacentini stanno nominando le loro botteghe, e chi arriva guarda prima le foto. Le tue come stanno? Manda DIAGNOSI in privato.")]),
14:("Chi ti cerca, cosa trova?",[
 S("Il compito di oggi: 5 minuti. Cerca la tua attività su Google e apri la sezione foto: quali vedi per prime?"),
 P("Le prime foto che escono cercando te sono…","Le prime foto",["Belle e recenti","Vecchie o non mie"]),
 S("Chi ti cerca, cosa trova davvero? Scrivi DIAGNOSI in messaggio privato e te lo mostriamo con gli occhi di un cliente.")]),
15:("Cinque foto da rifare nel weekend",[
 S("Il compito di oggi: 5 minuti. Mettiti sul marciapiede di fronte e fotografa l'ingresso da fuori. Serve a farti riconoscere."),
 Q("Quiz: a cosa serve la foto dell'ingresso da fuori?","Foto dell'ingresso",["A farti riconoscere quando arrivi","A fare scena con gli amici","A niente"]),
 S("La lista di oggi, cinque foto da rifare nel weekend, è nel feed. Il telefono basta. Salvala per sabato.")]),
16:("ESEMPIO: la copertina",[
 S("Il compito di oggi: 5 minuti. Guarda la foto di copertina: se è sfocata, zoomata o vecchia, sostituiscila oggi."),
 P("Quale foto metti in copertina?","Copertina",["La vetrina da fuori","Le mani al lavoro"]),
 S("Anche oggi nel feed c'è un ESEMPIO, non un cliente vero: serve a vedere la differenza. Le tue foto come le cambieresti? DIAGNOSI in messaggio.")]),
17:("La foto sulla tua scheda, di che anno è?",[
 S("Il compito di oggi: 5 minuti. Scegli tre foto da togliere dalla scheda: la più sfocata, la più zoomata, la più vecchia."),
 P("La foto sulla tua scheda è di…","Di che stagione?",["Questa stagione","Anni fa"]),
 S("Non ricordi di che anno è la foto sulla tua scheda? Allora è il momento: scrivi DIAGNOSI in privato e la guardiamo insieme.")]),
18:("Settimana 3: le recensioni",[
 S("Il compito di oggi: 5 minuti. Scrivi su un foglio tre clienti di Natale che ti hanno fatto i complimenti. A loro chiederai una recensione."),
 Q("Quiz: quando si chiede una recensione ai clienti di Natale?","Quando chiedere?",["Adesso, che si ricordano","A giugno","Mai: arrivano da sole"]),
 S("Settimana 3 di 4: le recensioni. I controlli sono nel feed, salvali. Se vuoi una mano, scrivici DIAGNOSI.")]),
19:("Chiedere una recensione senza imbarazzo",[
 S("Il compito di oggi: 5 minuti. Prepara la frase: «Ti è piaciuto? Una recensione mi aiuta tanto.» Dilla ad alta voce una volta."),
 P("Chiedere una recensione ti imbarazza?","Imbarazzo?",["Un po'","Per niente"]),
 S("Dietro le quinte, per chiedere: la frase giusta è breve, detta a voce al momento giusto, alla cassa e col sorriso. Il resto lo fa il biglietto.")]),
20:("Il biglietto sul bancone",[
 S("Il compito di oggi: 5 minuti. Prepara il biglietto: una riga e un codice QR che porta alla pagina delle recensioni."),
 Q("Quiz: dove sta meglio il biglietto col QR?","Dove lo metti?",["Sul bancone, vicino alla cassa","In magazzino","Dietro la porta"]),
 S("Intanto, su MyCity, i piacentini nominano le botteghe che tengono accesa la loro via. Su Google si nomina con una recensione: com'è la tua? Chiedi DIAGNOSI.")]),
21:("Le recensioni di Natale",[
 S("Il compito di oggi: 5 minuti. Scrivi a un cliente di Natale: un grazie e, se ti va, una recensione. Uno solo, oggi."),
 P("Le recensioni dei clienti di Natale: le hai già chieste?","Già chieste?",["Sì","Non ancora"]),
 S("Non sai da dove cominciare con le recensioni? Basta una parola in privato, DIAGNOSI: guardiamo cosa vede chi ti cerca.")]),
22:("Rispondere alle recensioni: frasi pronte",[
 S("Il compito di oggi: 5 minuti. Rispondi alla prima recensione senza risposta. Comincia con un grazie."),
 Q("Quiz: alla recensione bella si risponde?","Anche alle belle?",["Sì, sempre","Solo a quelle brutte","No, si vede già"]),
 S("Dietro le quinte, sulle risposte: le frasi del carosello di oggi sono aperture da adattare, mai da copiare uguali. Salva il post per quando hai un quarto d'ora.")]),
23:("ESEMPIO: la stessa risposta",[
 S("Il compito di oggi: 5 minuti. Rispondi a una recensione che aspetta da più di due giorni."),
 P("Nell'esempio, quale risposta ti convince?","Quale risposta?",["Breve e gentile","Lunga e difensiva"]),
 S("Il post di oggi è un ESEMPIO, non una recensione vera. Alla brutta: grazie, cosa è successo, cosa fai. Rivediamo le tue? DIAGNOSI in privato.")]),
24:("La recensione da una stella",[
 S("Il compito di oggi: 5 minuti. Guarda l'ultima recensione che hai ricevuto: ha una risposta?"),
 P("Ti è mai arrivata una recensione da una stella?","Una stella?",["Sì, purtroppo","Per fortuna no"]),
 S("Una recensione negativa senza risposta pesa più della recensione stessa. Ne hai una? Scrivici DIAGNOSI: la risposta la scriviamo insieme.")]),
25:("Settimana 4: profilo e sito",[
 S("Il compito di oggi: 5 minuti. Apri il tuo profilo Instagram e leggi la bio: si capisce cosa fai, dove e come si prenota?"),
 Q("Quiz: cosa deve dire la bio?","La bio dice…",["Cosa fai, dove, come si ordina","Una frase ad effetto","Solo il nome"]),
 S("Settimana 4 di 4: profilo e sito dal telefono. Cinque controlli nel feed, da salvare. Se vuoi aiuto, scrivi DIAGNOSI.")]),
26:("La bio in tre righe",[
 S("Il compito di oggi: 5 minuti. Riscrivi la bio in tre righe: cosa fai, dove, come si prenota. Poi tagliala di un terzo."),
 P("La tua bio dice dove sei?","Dice dove sei?",["Sì, Piacenza","Non proprio"]),
 S("Dietro le quinte, sul profilo: una bio buona si legge in tre secondi. Se ci vuole di più, è troppo lunga.")]),
27:("Il sito dal telefono: tre tocchi",[
 S("Il compito di oggi: 5 minuti. Apri il tuo sito dal telefono, con una mano sola. In tre tocchi riesci a chiamare o ad arrivare?"),
 Q("Quiz: cosa deve poter fare in tre tocchi chi guarda il sito?","Tre tocchi",["Chiamare o arrivare","Leggere la storia dell'attività","Iscriversi a una newsletter"]),
 S("Il sito non l'hai mai guardato dal telefono? Scrivi DIAGNOSI in privato: lo proviamo noi e ti diciamo dove ci si ferma.")]),
28:("Febbraio arriva lunedì",[
 S("Il compito di oggi: 5 minuti. Guarda le storie in evidenza: ci sono orari, dove siamo, come si prenota? Se ne manca una, creala oggi."),
 P("Il piano di gennaio: a che punto sei?","A che punto sei?",["Qualcosa l'ho fatto","Devo ancora iniziare"]),
 S("Febbraio arriva lunedì. Se del piano ti è rimasto indietro un pezzo, un messaggio con DIAGNOSI e lo guardiamo insieme.")]),
29:("Il piano di gennaio in una pagina",[
 S("Il compito di oggi: 5 minuti. Guarda la data dell'ultimo post: è più vecchio di una settimana? Pubblicane uno oggi, anche semplice."),
 Q("Quiz: quanto può essere vecchio l'ultimo post?","L'ultimo post",["Al massimo una settimana","Un mese","Sei mesi"]),
 S("Il piano di gennaio in una pagina è nel feed: salvalo e spunta le caselle. Per quelle che restano vuote, scrivi DIAGNOSI in privato.")]),
30:("Da febbraio ci pensiamo noi",[
 S("Il compito di oggi: 5 minuti. Rileggi la lista delle quattro settimane e segna cosa manca. Anche una riga sola è un passo."),
 Q("Quiz: quanto costa il primo mese del Business?","Primo mese Business",["50 €","100 €","150 €"]),
 S("Da febbraio ci pensiamo noi, se vuoi: tre abbonamenti, primo mese a metà prezzo, nessun vincolo e disdetta con 30 giorni. Partiamo da una DIAGNOSI in privato.")]),
31:("Quattro domande: sei a posto?",[
 S("Il compito di oggi: 5 minuti. Quattro domande: scheda, foto, recensioni, profilo e sito. A quale rispondi no? Parti da lì domani."),
 P("Qual è il tuo punto debole?","Il punto debole",["Scheda o foto","Recensioni o sito"]),
 S("Gennaio finisce, la lista resta. Vuoi che ci pensiamo noi a febbraio? Scrivi DIAGNOSI in messaggio privato: la diagnosi è gratis.")]),
}
