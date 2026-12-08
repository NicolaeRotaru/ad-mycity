// La voce del reel con Gemini (Google), dal 6/12/2026: Nicola ha collegato la chiave «per usare la voce» e poi ha scritto
// «crea il video». È una porta che paga, quindi ha lo stesso freno di voce.mjs: prima di chiamare misura il copione con
// cervello/durata-copione.mjs (sopra 29,5 s non chiama), e il testo deve venire da quel copione.
//
// Due differenze da voce.mjs, dette chiare:
//  · la velocità della stima (5,42 sillabe al secondo) è tarata su ElevenLabs, non su Gemini. Per questo la durata vera
//    si guarda dopo: parlato.py mette le pause del copione e il montaggio fa il video, che deve stare nei 30 secondi.
//    Una voce Gemini più lenta costa qualche centesimo sprecato, non un reel lungo pubblicato.
//  · lo stile si sceglie da un elenco chiuso (STILI), mai un'istruzione libera: un «parla piano» allungherebbe la voce.
//    Nessuno stile chiede lentezza.
//
// Due strade per la stessa voce, scelte con --via:
//  · google (predefinita): l'API di Google; la chiave la mette il proxy nell'intestazione x-goog-api-key (segreto di rete).
//  · vercel: lo stesso modello passando da Vercel AI Gateway, servizio già collegato (il proxy mette la chiave). Nata il 6/12/2026
//    perché il segreto di Google arrivava nell'intestazione sbagliata (401). Costo da listino del gateway: 9 $ per milione di token
//    d'audio, circa 25 token al secondo, quindi meno di un centesimo per 30 secondi.
// In tutte e due si manda un segnaposto al posto della chiave. Il programma stampa i token usati.
//
// Rete: il fetch di Node non legge HTTPS_PROXY da solo. Dove la rete passa da un proxy (le sessioni cloud) si lancia con NODE_USE_ENV_PROXY=1.
// Uso: node voce-gemini.mjs --copione <copione.json> [--via google|vercel] <voce> <file.wav> <file-testo> [stile]
//      voce: un nome Gemini (es. Sulafat, Kore, Laomedeia) · stile: una chiave di STILI (predefinito «spot»)
// Exit: 0 voce scritta · 1 copione rosso (non chiama) · 2 non ho potuto (anche: Gemini rifiuta o non dà audio)
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { controllaPrimaDiPagare } from '../../../../../../cervello/durata-copione.mjs';

export const MODELLO = process.env.GEMINI_TTS_MODELLO || 'gemini-3.8-flash-tts';
export const STILI = {
  spot: 'Leggi in italiano questo breve spot per i titolari dei negozi di Piacenza. Voce calda e sicura, energia di chi ci crede, ritmo naturale e scorrevole, senza fretta e senza rallentare. Le parole in maiuscolo hanno un piccolo accento. Leggi solo il testo dopo i due punti:',
  vivace: 'Leggi in italiano questo breve spot, con un sorriso nella voce, vivace e vicina, ritmo naturale e scorrevole. Le parole in maiuscolo hanno un piccolo accento. Leggi solo il testo dopo i due punti:',
  // 6/12/2026 sera, Nicola: «la voce falla più veloce e più convincente, fagli generare delle emozioni forti». Note di regia del
  // regista virale. Scritte a intestazioni (note sopra, trascrizione sotto) perché con «spot» Gemini leggeva ad alta voce anche
  // l'istruzione: la presa del 6/12 aveva 17,4 s di istruzione letta prima del testo, da tagliare a mano.
  emozione: "### NOTE DI REGIA (da non leggere)\nUna persona di Piacenza che dice una cosa vera al banco del negozio: voce calda, ritmo svelto, pause brevi e diverse fra loro. All'inizio tesa e bassa, quasi un segreto, mentre le luci si spengono. Si accende di colpo su «Ma tu la serranda la alzi lo stesso!», con orgoglio. Bassa e confidenziale quando parla di soldi. Il finale pieno e sorridente. Le parole in maiuscolo battute. Italiano.\n#### TRASCRIZIONE (leggi solo questo)\n",
  // 6/12/2026 sera, giudice del reel: «Sei tu» usciva come una domanda («Sei tu?») e «TUOI» scendeva. Solo per riprendere il finale.
  // 6/12/2026 sera: con «emozione» Sulafat leggeva alla stessa velocità della presa del 5/12 (5,45 contro 5,37 sillabe al
  // secondo), e Nicola aveva chiesto una voce più veloce. Stesse note, col ritmo chiesto in modo esplicito. Mai accelerare dopo.
  svelta: "### NOTE DI REGIA (da non leggere)\nUna persona di Piacenza che dice una cosa vera al banco del negozio, e ha pochi secondi: ritmo veloce e incalzante, mai lento, pause cortissime. All'inizio tesa e bassa, quasi un segreto. Si accende di colpo su «Ma tu la serranda la alzi lo stesso!», con orgoglio. Svelta e sicura sui soldi. Il finale pieno e sorridente. Le parole in maiuscolo battute. Italiano.\n#### TRASCRIZIONE (leggi solo questo)\n",
  finale: "### NOTE DI REGIA (da non leggere)\nPiano, sicuro, con un sorriso, come una confidenza al banco del negozio. «TUOI» sale. «Sei tu» chiude deciso e verso il basso: è un'affermazione, mai una domanda. Italiano.\n#### TRASCRIZIONE (leggi solo questo)\n",
  // 6/12/2026 notte, terza analisi del reel (giudice 23:10): con Achird «Sei tu» suonava domanda in 4 ascolti su 8, il peso
  // cadeva su «Sei» e «tu» spariva; «Quella accesa?» era la frase più forte del video. Prese corte da cucire nella presa intera.
  // 6/12/2026 23:44, Nicola: «rendi la conversazione molto più fluida, adesso sbalza da un picco all'altro». Misure sulla presa
  // «emozione» di Achird: frasi da -30 a -23 dB, parole gridate fino a 10 dB sopra la frase, salti di tono fino a 7,5 semitoni
  // («Quanto costa?» 13,8 contro 6,3 della frase prima). Le note di «emozione» chiedevano proprio questo: pause diverse, «si accende
  // di colpo», maiuscole battute. Qui il contrario: un discorso solo, stessa energia, l'accento si fa rallentando e non gridando.
  conversazione: "### NOTE DI REGIA (da non leggere)\nUna persona di Piacenza che parla a un negoziante che conosce, al banco, tutto di fila come un discorso solo. Voce calda e costante dall'inizio alla fine: stessa energia, stesso volume, nessuna frase gridata e nessun salto di tono. Ritmo svelto ma sciolto, le frasi legate l'una all'altra con pause brevi e regolari. Le parole importanti si sottolineano rallentando appena, mai alzando la voce; la parola in maiuscolo si dice più lenta, non più forte. «Quanto costa?» è una domanda fra amici, a voce bassa, non un annuncio. Il prezzo detto chiaro e franco, a testa alta, senza esitare. «Sei tu» chiude caldo e verso il basso: un'affermazione, mai una domanda. Italiano.\n#### TRASCRIZIONE (leggi solo questo)\n",
  // 7/12/2026 12:40, Nicola sulla versione 14: «arriva il mese vuoto, correggila… più che altro l'intonazione» e «guardi quelle cose brutte
  // che hai detto e il modo in cui le hai dette». Ascolto di Gemini sulla voce «emozione»: inizio teatrale, «Tutte...» sospirato, il mese vuoto
  // «con la voce da funerale», «ANCHE» urlato, «gratis» da televendita, «Sei tu» mangiato in 0,32 s. Stesse regole di «conversazione», più una
  // indicazione per ognuna di queste frasi. Nessuna chiede di rallentare tutto: solo la piccola pausa prima di «Sei tu».
  conversazione15: "### NOTE DI REGIA (da non leggere)\nUna persona di Piacenza che parla a un negoziante che conosce, al banco, tutto di fila come un discorso solo: niente voce da narratore, niente teatro, niente pubblicità. Voce calda e costante dall'inizio alla fine, stesso volume, nessuna frase gridata e nessun salto di tono. Ritmo svelto ma sciolto, pause brevi e regolari. Le parole importanti si sottolineano rallentando appena, mai alzando la voce. L'inizio è una cosa vera detta piano, non un racconto. «Tutte... tranne una» con un mezzo sorriso d'intesa, non sospirato. «Arriva il mese vuoto» è una constatazione fra colleghi, asciutta e serena, a tono medio: lo sapete tutti e due, nessun dramma, nessuna voce cupa o lenta, solo un leggero calo in fondo. «Ma tu la serranda la alzi lo stesso» con orgoglio tranquillo. «anche» si dice normale, senza accento. «Entrare è gratis» e «Se non vendi, non paghi» sono fatti, detti senza enfasi da televendita. Il prezzo chiaro e franco, a testa alta. «I clienti restano tuoi» calmo e sincero. «Quella accesa?» piano; poi una piccola pausa e «Sei tu» pieno e caldo, senza fretta, verso il basso: un'affermazione, mai una domanda. «Scrivici una parola sola: ENTRO» semplice, come un messaggio a un amico. Italiano.\n#### TRASCRIZIONE (leggi solo questo)\n",
  // spotB2 (7/12/2026): lo spot B della campagna, testo giudicato dal direttore creativo e due volte da Gemini; la regia viene dal campo «stile_voce_proposto» del copione.
  spotB2: "### NOTE DI REGIA (da non leggere)\nUna persona di Piacenza che racconta a un negoziante che conosce una sera qualunque, al banco, tutto di fila: niente narratore, niente teatro, niente pubblicità. Voce calda e costante, stesso volume dall'inizio alla fine, nessuna frase gridata e nessun salto di tono. Ritmo svelto ma sciolto, pause brevi e regolari. Nessuna frase lenta o cupa. «Hai appena abbassato la serranda.»: una cosa vera detta piano, a tono medio, come a un collega a fine giornata. «Dal divano, una signora ordina da te su MyCity.»: racconto semplice, «MyCity» detto normale. «Quando riapri, lo prepari tu.»: tranquillo, pratico. «Glielo portiamo noi, all'ora che ha scelto lei.»: rassicurante, scorre. «Hai venduto a serranda chiusa.»: con un mezzo sorriso, piena, verso il basso, mai trionfale. «Su quell'ordine, la commissione è il dieci per cento.»: franca e a testa alta, allo stesso volume: «commissione» è una parola che il negoziante conosce dal POS. «Se non vendi, non paghi.»: un fatto, senza enfasi. «La tua pagina la prepariamo noi, con le tue foto.»: pratica, nessun vanto. «I clienti restano tuoi.»: calma. «Scrivici la parola ENTRO, qui in privato.»: come un messaggio a un amico: ENTRO detto normale, «qui in privato» si sente. «Poi decidi tu.»: caldo, verso il basso, piano. Italiano.\n#### TRASCRIZIONE (leggi solo questo)\n",
  // spotC4 (7/12/2026): lo spot C della campagna, testo giudicato dal direttore creativo e due volte da Gemini; la regia viene dal campo «stile_voce_proposto» del copione.
  spotC4: "### NOTE DI REGIA (da non leggere)\nUna persona di Piacenza che racconta a un negoziante che conosce come fa la spesa una sua cliente, al banco, tutto di fila: niente narratore, niente teatro, niente pubblicità. Voce calda e costante, stesso volume dall'inizio alla fine, nessuna frase gridata e nessun salto di tono. Ritmo svelto ma sciolto, pause brevi e regolari. Nessuna frase lenta o cupa. «Sabato, una cliente fa la spesa su MyCity.»: una cosa vera detta piano, a tono medio, come un racconto al banco. «Il pane, la frutta, il caffè, il vino.»: la merce detta piano, una cosa dopo l'altra, si chiude in basso sul vino: è la spesa, non una pubblicità. «Può prenderli da più botteghe, in un ordine solo.»: pratico, «in un ordine solo» si sente. «Tu prepari la tua parte, noi portiamo tutto.»: rassicurante, due metà alla pari. «Nel suo ordine può esserci anche la tua bottega.»: calda, il cuore dello spot: piena, verso il basso, mai trionfale. «Entrare non costa niente. Se non vendi, non paghi.»: due fatti piatti, senza enfasi. «Se vendi, il dieci per cento su quell'ordine.»: franca, stesso volume, «su quell'ordine» chiaro. «I clienti restano tuoi.»: calma. «Scrivici la parola ENTRO, qui in privato.»: come un messaggio a un amico: ENTRO detto normale, «qui in privato» si sente. «Poi decidi tu.»: caldo, verso il basso. Italiano.\n#### TRASCRIZIONE (leggi solo questo)\n",
  // spotB3 (7/12/2026 14:28): lo spot B con una sola regia cambiata: il direttore creativo sentiva «Quando riapri, lo prepari tu?» come una domanda; dalla presa si usa solo quella frase.
  spotB3: "### NOTE DI REGIA (da non leggere)\nUna persona di Piacenza che racconta a un negoziante che conosce una sera qualunque, al banco, tutto di fila: niente narratore, niente teatro, niente pubblicità. Voce calda e costante, stesso volume dall'inizio alla fine, nessuna frase gridata e nessun salto di tono. Ritmo svelto ma sciolto, pause brevi e regolari. Nessuna frase lenta o cupa. «Hai appena abbassato la serranda.»: una cosa vera detta piano, a tono medio, come a un collega a fine giornata. «Dal divano, una signora ordina da te su MyCity.»: racconto semplice, «MyCity» detto normale. «Quando riapri, lo prepari tu.»: un'affermazione tranquilla, mai una domanda: il tono scende su «tu», che chiude la frase come un punto. «Glielo portiamo noi, all'ora che ha scelto lei.»: rassicurante, scorre. «Hai venduto a serranda chiusa.»: con un mezzo sorriso, piena, verso il basso, mai trionfale. «Su quell'ordine, la commissione è il dieci per cento.»: franca e a testa alta, allo stesso volume: «commissione» è una parola che il negoziante conosce dal POS. «Se non vendi, non paghi.»: un fatto, senza enfasi. «La tua pagina la prepariamo noi, con le tue foto.»: pratica, nessun vanto. «I clienti restano tuoi.»: calma. «Scrivici la parola ENTRO, qui in privato.»: come un messaggio a un amico: ENTRO detto normale, «qui in privato» si sente. «Poi decidi tu.»: caldo, verso il basso, piano. Italiano.\n#### TRASCRIZIONE (leggi solo questo)\n",
  // spotC5 (7/12/2026 14:28): lo spot C con le due frasi nuove del direttore creativo («In quell'ordine puoi esserci anche tu.», «Se vendi, su quell'ordine paghi il dieci per cento.») e la lista della spesa meno piatta.
  spotC5: "### NOTE DI REGIA (da non leggere)\nUna persona di Piacenza che racconta a un negoziante che conosce come fa la spesa una sua cliente, al banco, tutto di fila: niente narratore, niente teatro, niente pubblicità. Voce calda e costante, stesso volume dall'inizio alla fine, nessuna frase gridata e nessun salto di tono. Ritmo svelto ma sciolto, pause brevi e regolari. Nessuna frase lenta o cupa. «Sabato, una cliente fa la spesa su MyCity.»: una cosa vera detta piano, a tono medio, come un racconto al banco. «Il pane, la frutta, il caffè, il vino.»: la lista della spesa detta viva, come chi conta sulle dita: ogni cosa sale appena e si appoggia, la virgola si sente; si chiude in basso sul vino. Mai piatta, mai cantilena. «Può prenderli da più botteghe, in un ordine solo.»: pratico, «in un ordine solo» si sente. «Tu prepari la tua parte, noi portiamo tutto.»: rassicurante, due metà alla pari. «In quell'ordine puoi esserci anche tu.»: calda, il cuore dello spot: il peso su «anche tu», piena e verso il basso. È un'affermazione, mai una domanda, mai trionfale. «Entrare non costa niente. Se non vendi, non paghi.»: due fatti piatti, senza enfasi. «Se vendi, su quell'ordine paghi il dieci per cento.»: franca e a testa alta, stesso volume: «su quell'ordine» chiaro, chiude in basso su «per cento». «I clienti restano tuoi.»: calma. «Scrivici la parola ENTRO, qui in privato.»: come un messaggio a un amico: ENTRO detto normale, «qui in privato» si sente. «Poi decidi tu.»: caldo, verso il basso. Italiano.\n#### TRASCRIZIONE (leggi solo questo)\n",
  // spotB4pezzo (7/12/2026 14:35): la frase girata dello spot B, «Lo prepari tu, quando riapri.», detta fra le due vicine; dalla presa si usa solo quella.
  spotB4pezzo: "### NOTE DI REGIA (da non leggere)\nUna persona di Piacenza che racconta a un negoziante che conosce una sera qualunque, al banco: niente narratore, niente teatro, niente pubblicità. Voce calda e costante, stesso volume dall'inizio alla fine, nessuna frase gridata e nessun salto di tono. Ritmo svelto ma sciolto, pause brevi e regolari. Nessuna frase lenta o cupa. «Dal divano, una signora ordina da te su MyCity.»: racconto semplice, «MyCity» detto normale. «Lo prepari tu, quando riapri.»: pratico e tranquillo: il peso su «tu», poi «quando riapri» scende e chiude, come un punto. Un'affermazione, mai una domanda. «Glielo portiamo noi, all'ora che ha scelto lei.»: rassicurante, scorre. Italiano.\n#### TRASCRIZIONE (leggi solo questo)\n",
  // spotB5pezzo (7/12/2026 14:49): «Glielo portiamo noi, nella fascia che ha scelto lei.» (prima «all'ora»: la cliente sceglie una fascia, non un'ora), detta fra le due vicine.
  spotB5pezzo: "### NOTE DI REGIA (da non leggere)\nUna persona di Piacenza che racconta a un negoziante che conosce una sera qualunque, al banco: niente narratore, niente teatro, niente pubblicità. Voce calda e costante, stesso volume dall'inizio alla fine, nessuna frase gridata e nessun salto di tono. Ritmo svelto ma sciolto, pause brevi e regolari. Nessuna frase lenta o cupa. «Lo prepari tu, quando riapri.»: pratico e tranquillo: il peso su «tu», poi «quando riapri» scende e chiude, come un punto. Un'affermazione, mai una domanda. «Glielo portiamo noi, nella fascia che ha scelto lei.»: rassicurante, scorre: «nella fascia che ha scelto lei» detto semplice, chiude in basso. Un'affermazione. «Hai venduto a serranda chiusa.»: con un mezzo sorriso, piena, verso il basso, mai trionfale. Italiano.\n#### TRASCRIZIONE (leggi solo questo)\n",
  // spotB6 (7/12/2026 23:14): Nicola alle 23:1x: «la B quando cambia la clip il modo in cui parla è strano» e «diminuire ancora di pochissimo
  // la voce per farla sembrare meno robotica». La voce B5 era cucita da tre prese: le due frasi innestate stavano a 115-121 Hz, il resto a 150-166.
  // Qui la B intera in una presa sola, con le frasi di oggi e un ritmo più calmo.
  spotB6: "### NOTE DI REGIA (da non leggere)\nUna persona di Piacenza che racconta a un negoziante che conosce una sera qualunque, al banco, tutto di fila: niente narratore, niente teatro, niente pubblicità. Voce calda e costante, stesso volume e stesso tono dall'inizio alla fine, nessuna frase gridata e nessun salto di tono, né in su né in giù. Ritmo calmo e sciolto, senza fretta, come chi parla a un amico; pause regolari fra una frase e l'altra. Ogni frase col punto finisce scendendo, mai come una domanda. «Hai appena abbassato la serranda.»: una cosa vera detta piano, a tono medio, come a un collega a fine giornata. «Dal divano, una signora ordina da te su MyCity.»: racconto semplice, «MyCity» detto normale. «Lo prepari tu, quando riapri.»: tranquillo, pratico, allo stesso tono delle frasi prima; «quando riapri» scende. «Glielo portiamo noi, nella fascia che ha scelto lei.»: rassicurante, scorre, stesso tono; «lei» scende. «Hai venduto a serranda chiusa.»: con un mezzo sorriso, piena, verso il basso, mai trionfale. «Su quell'ordine, la commissione è il dieci per cento.»: franca e a testa alta, allo stesso volume, senza correre. «Se non vendi, non paghi.»: un fatto, senza enfasi. «La tua pagina la prepariamo noi, con le tue foto.»: pratica, nessun vanto. «I clienti restano tuoi.»: calma, a tono medio, non più acuta delle altre. «Scrivici la parola ENTRO, qui in privato.»: come un messaggio a un amico: ENTRO detto normale, «qui in privato» si sente. «Poi decidi tu.»: caldo, verso il basso, piano. Italiano.\n#### TRASCRIZIONE (leggi solo questo)\n",
  // tropico1 (2026-12-08 00:58): spot del Tropico Latino, aperti i lunedì di dicembre; testo dal direttore creativo (copione-tropico1.json, stile_voce_proposto)
  tropico1: "### NOTE DI REGIA (da non leggere)\nUno del Tropico, dietro il bancone da anni, che racconta a un cliente che conosce la novità di dicembre, sulla porta, tutto di fila: niente narratore, niente teatro, niente pubblicità. Voce calda e sorridente, mai urlata; stesso volume e stesso tono dall'inizio alla fine, nessun salto di tono, né in su né in giù. Ritmo calmo e sciolto, senza fretta, come chi parla a un amico; pause regolari fra una frase e l'altra. Ogni frase col punto finisce scendendo, mai come una domanda. «Il lunedì il Tropico è chiuso.»: una cosa che tutti sanno, detta piana e a tono medio; «chiuso» scende, senza tristezza. «A dicembre, apriamo.»: con un mezzo sorriso, la virgola si sente, «apriamo» pieno e verso il basso, mai trionfale. «Lunedì quattordici, ventuno e ventotto.»: come chi conta sulle dita, ogni numero si appoggia, si chiude in basso su «ventotto»; mai cantilena. «Tre sere in più per la cena degli auguri.»: calda, «auguri» scende piano. «Alle sei e mezza si accendono i fornelli.»: pratica, un racconto di cucina. «I piatti escono fino alle undici.»: stesso tono, chiude in basso su «undici». «Il pappagallo sul muro giallo è al suo posto.»: con un sorriso complice, a tono medio, non più acuta delle altre. «Scrivici su WhatsApp e prenota il tavolo.»: come un messaggio a un amico, «WhatsApp» detto normale, «tavolo» scende. «Ci vediamo lunedì.»: un saluto sulla porta, caldo e piano, «lunedì» chiude in basso, mai come una domanda. Italiano.\n#### TRASCRIZIONE (leggi solo questo)\n",
  rivelazione: "### NOTE DI REGIA (da non leggere)\nDue battute fra amici, al banco del negozio, di sera. «Quella accesa?» detta piano, a mezza voce, lenta, quasi un segreto. Un respiro. Poi «Sei TU.»: il peso tutto su TU, più caldo e più basso di «Sei», con un sorriso. È una rivelazione e un'affermazione, mai una domanda: la voce cade in fondo. Italiano.\n#### TRASCRIZIONE (leggi solo questo)\n",
  // 6/12 notte, Nicola: «non mi piace il modo in cui dici "il 10%"». Il prezzo entra nella stessa presa, con lo stesso tono.
  promessa: "### NOTE DI REGIA (da non leggere)\nUna persona di Piacenza che fa una promessa e la mantiene. Calma, sicura, senza fretta: ogni frase ha il suo punto. Il peso sulla parola in fondo: GRATIS, PAGHI. Il prezzo detto a testa alta, chiaro e franco, come un prezzo giusto: «il DIECI per cento», senza esitare e senza scusarsi, chiude in basso. La voce scende e chiude su ogni punto, mai sospesa. Italiano.\n#### TRASCRIZIONE (leggi solo questo)\n",
  orgoglio: "### NOTE DI REGIA (da non leggere)\nUn complimento sincero a un negoziante che non molla, non una domanda e non una sfida. TU forte ma non gridato, con ammirazione. La frase scende e chiude su STESSO. Italiano.\n#### TRASCRIZIONE (leggi solo questo)\n",
};
const MAX_CARATTERI = 1500;
const SENZA_PROXY = Boolean(process.env.HTTPS_PROXY || process.env.https_proxy) && !process.env.NODE_USE_ENV_PROXY;
const DOPO_I_DUE_PUNTI = ' Leggi solo il testo dopo i due punti:';
const urlModello = (m) => `${process.env.GEMINI_API || 'https://generativelanguage.googleapis.com/v1beta'}/models/${m}:generateContent`;

/** Un file WAV da PCM 16 bit mono. PURA. */
export function wavDaPcm(pcm, rate = 24000) {
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVE', 8); h.write('fmt ', 12);
  h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(rate, 24);
  h.writeUInt32LE(rate * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([h, pcm]);
}

async function main() {
  let argv = process.argv.slice(2);
  const prendi = (nome) => { const i = argv.indexOf(nome); if (i < 0) return undefined; const v = argv[i + 1]; argv = argv.filter((_, k) => k !== i && k !== i + 1); return v; };
  const copione = prendi('--copione');
  const via = prendi('--via') ?? 'google';
  if (!['google', 'vercel'].includes(via)) { console.error(`--via «${via}»: le strade sono google e vercel.`); process.exit(2); }
  const resto = argv;
  const [voce, out, fileTesto, stile = 'spot'] = resto;
  if (!copione || !voce || !out || !fileTesto) {
    console.error('Uso: node voce-gemini.mjs --copione <copione.json> <voce> <file.wav> <file-testo> [stile]');
    console.error('Senza il copione non parto: prima di pagare devo sapere quanto durerà il reel.');
    process.exit(2);
  }
  if (!STILI[stile]) { console.error(`Lo stile «${stile}» non è nell'elenco (${Object.keys(STILI).join(', ')}): niente istruzioni libere.`); process.exit(2); }
  if (!/^[A-Z][a-z]+$/.test(voce)) { console.error(`«${voce}» non sembra un nome di voce Gemini (es. Sulafat, Kore).`); process.exit(2); }
  if (!existsSync(fileTesto)) { console.error(`Non trovo il testo ${fileTesto}.`); process.exit(2); }
  const testo = readFileSync(fileTesto, 'utf8').trim();
  if (testo.length > MAX_CARATTERI) { console.error(`Il testo ha ${testo.length} caratteri, più di ${MAX_CARATTERI}: non è un reel.`); process.exit(2); }

  // ① il freno, prima di chiamare
  const freno = controllaPrimaDiPagare(copione, { testo });
  console.log(freno.referto);
  if (freno.codice !== 0) {
    console.error('Non chiamo la voce: prima si sistema il copione (togli parole o metti una frase in «via»), poi si spende.');
    process.exit(freno.codice);
  }

  // ② la chiamata
  let wav;
  if (via === 'vercel') {
    // stesso modello; lo stile va nel campo instructions, il testo da solo nel campo text (non serve dirgli «dopo i due punti»)
    const corpo = { text: testo, voice: voce, instructions: STILI[stile].replace(DOPO_I_DUE_PUNTI, ''), outputFormat: 'wav' };
    let r;
    try {
      r = await fetch(process.env.VERCEL_SPEECH_URL || 'https://ai-gateway.vercel.sh/v4/ai/speech-model', { method: 'POST', headers: {
        Authorization: 'Bearer segnaposto-messo-dal-proxy', 'ai-gateway-protocol-version': '0.0.1', 'ai-speech-model-specification-version': '4',
        'ai-model-id': `google/${MODELLO}`, 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) });
    } catch (e) { console.error('La chiamata non è partita:', e.message, SENZA_PROXY ? '· qui la rete passa dal proxy e il fetch di Node lo ignora: rilancia con NODE_USE_ENV_PROXY=1' : ''); process.exit(2); }
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { console.error(`Vercel risponde ${r.status}: ${j?.error?.message || JSON.stringify(j).slice(0, 300)}`); process.exit(2); }
    if (typeof j.audio !== 'string' || !j.audio) { console.error('Vercel non ha restituito audio.', JSON.stringify(j).slice(0, 300)); process.exit(2); }
    wav = Buffer.from(j.audio, 'base64');
    if (wav.subarray(0, 4).toString() !== 'RIFF') wav = wavDaPcm(wav); // se arriva PCM nudo, gli si mette l'intestazione
    const { audio, ...resto } = j;
    console.log(`risposta (senza l'audio): ${JSON.stringify(resto).slice(0, 400)}`);
  } else {
    const corpo = {
      contents: [{ parts: [{ text: `${STILI[stile]} ${testo}` }] }],
      generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voce } } } },
    };
    let r;
    try {
      r = await fetch(urlModello(MODELLO), { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': 'segnaposto-messo-dal-proxy' }, body: JSON.stringify(corpo) });
    } catch (e) { console.error('La chiamata non è partita:', e.message, SENZA_PROXY ? '· qui la rete passa dal proxy e il fetch di Node lo ignora: rilancia con NODE_USE_ENV_PROXY=1' : ''); process.exit(2); }
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { console.error(`Gemini risponde ${r.status}: ${j?.error?.message || ''}`); process.exit(2); }
    const parte = j?.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data);
    if (!parte) { console.error('Gemini non ha restituito audio.', JSON.stringify(j).slice(0, 300)); process.exit(2); }
    const rate = Number(/rate=(\d+)/.exec(parte.inlineData.mimeType || '')?.[1] || 24000);
    wav = wavDaPcm(Buffer.from(parte.inlineData.data, 'base64'), rate);
    console.log(`token: ${JSON.stringify(j.usageMetadata || {})}`);
  }

  // ③ la voce vera si scrive e si misura. La durata del reel si decide dopo parlato.py (pause del copione) e il montaggio:
  //    lì si guarda il video finito, che deve stare nei 30 secondi.
  writeFileSync(out, wav);
  let durata = NaN;
  try { durata = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', out]).toString()); } catch { /* resta NaN */ }
  console.log(`✅ voce ${voce} scritta in ${out}: ${Number.isFinite(durata) ? durata.toFixed(2) + ' s grezzi' : 'durata non misurata'}. La durata del reel si misura dopo parlato.py.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
