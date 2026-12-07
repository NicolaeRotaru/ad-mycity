// Monta il video sponsorizzato «Piacenza resta accesa», versione A.
// Uso (da questa cartella): node monta.mjs apertura1|apertura3 [--voce A|C] [--prova] [--out file.mp4]
//        node monta.mjs vero --parlato --clip <cartella uscite> [--voce-dir <cartella>] [--senza-voce]: la voce parlata in una tirata sola sopra le clip vere;
//        il video segue la voce, ogni inquadratura parte sulla sua frase (battute.json, fatto da prove-voce/parlato.py).
//        Dal 5/12/2026 sera è il copione della seconda riunione (FRASI-E-VOCE-2.md, 14 frasi), voce in voci/mc-2026-12-07-campagna-frasi3.
//        Il montaggio sulle 12 frasi delle 17:15 è nel commit 658bbeced; quello sulle 11 frasi di prima nel commit ee5e5b5ed.
//        La versione disegnata (node monta.mjs parlato) ha ancora le scritte di prima: con la voce nuova si rifiuta.
//        --voce A|C: la voce umana scelta da Nicola il 4/12 (senza: la voce Kokoro di prima); le inquadrature si allungano quanto serve alla voce
//        node monta.mjs vero --clip <cartella uscite> [--prova] [--out file.mp4]   (scritte trasparenti sopra le clip vere)
//        node monta.mjs vero --parlato --spot B|C --clip <cartella uscite> --voce-dir prove-voce/voce-spotB-achird|voce-spotC-achird --out <file.mp4>: gli spot B e C (7/12/2026)
// Serve: Playwright (PLAYWRIGHT_PATH se non è nel path), ffmpeg, e le voci già registrate.
// Non modifica il motore: usa solo illustrazioni-mycity.js (le vie) e le voci/musica già nella cartella studio-social.
import { createRequire } from 'node:module';
import { spawn, execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync, readFileSync, existsSync, rmSync, renameSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const QUI = dirname(fileURLToPath(import.meta.url));
const STUDIO = resolve(QUI, '../../../../../creativi/studio-social');
const nome = process.argv[2];
if (!['apertura1', 'apertura3', 'vero', 'parlato'].includes(nome)) { console.error('Uso: node monta.mjs apertura1|apertura3|parlato [--prova] [--out file.mp4]\n     node monta.mjs vero --clip <cartella uscite> [--prova] [--out file.mp4]'); process.exit(2); }
const VERO = nome === 'vero';
const PROVA = process.argv.includes('--prova');
// --senza-voce (6/12/2026): stesso montaggio, la voce resta solo come metro dei tempi e nel suono si toglie. Serve per
// l'anteprima muta (scritte e musica) quando la voce vera non c'è ancora, e per chi guarda senza audio.
const SENZA_VOCE = process.argv.includes('--senza-voce');
const oi = process.argv.indexOf('--out');
const ci = process.argv.indexOf('--clip');
const CLIP = ci > 0 ? resolve(process.argv[ci + 1]) : null;
if (VERO && !CLIP) { console.error('Manca --clip <cartella con <scena>/vincitrice.mp4>'); process.exit(2); }
const SEGNAPOSTO = !!CLIP && /segnaposto/.test(CLIP);
const vi = process.argv.indexOf('--voce');
const VOCE = vi > 0 ? process.argv[vi + 1] : null;
if (VOCE && !['A', 'C'].includes(VOCE)) { console.error('--voce vuole A o C'); process.exit(2); }
const PARLATO = nome === 'parlato' || process.argv.includes('--parlato');
if (nome === 'parlato') { console.error('La versione disegnata ha le scritte del copione di prima: usa node monta.mjs vero --parlato --clip <cartella>, oppure il commit ee5e5b5ed.'); process.exit(2); }
const vdi = process.argv.indexOf('--voce-dir');
if (PARLATO && VOCE) { console.error('--voce e la voce parlata non vanno insieme'); process.exit(2); }
const SUFFISSO = VOCE ? '-voce' + VOCE : (PARLATO && VERO ? '-parlato' : '');
// --spot B|C (7/12/2026 14:00, Nicola: «altri 2 video uguali… un po' diversi… solo alimentari»): i due spot fratelli, con la voce parlata sopra le clip vere
const spi = process.argv.indexOf('--spot');
const SPOT = spi > 0 ? process.argv[spi + 1] : null;
if (SPOT && !['B', 'C'].includes(SPOT)) { console.error('--spot vuole B o C'); process.exit(2); }
if (SPOT && !(VERO && PARLATO)) { console.error('--spot va con: node monta.mjs vero --parlato --spot B|C --clip <cartella> --voce-dir <cartella>'); process.exit(2); }
const VERSIONE = PARLATO ? (SPOT ? 'spot' + SPOT : 'parlato') : VERO ? 'apertura1' : nome;
const USCITA = resolve(oi > 0 ? process.argv[oi + 1] : join(QUI, (VERO ? (SEGNAPOSTO ? 'lancio-A-vero-segnaposto' : 'lancio-A-vero') : nome === 'parlato' ? 'lancio-A-parlato' : nome === 'apertura1' ? 'lancio-A-apertura1' : 'lancio-A-apertura3') + SUFFISSO + '.mp4'));

// ——— Quale clip sta sotto ogni inquadratura (versione vera) ———
// scena = id della clip; ss = da dove parte (s); v = velocità (1 normale, 0,8 più lenta); z = ingrandimento; px/py = dove ritagliare (0 sinistra/alto … 1 destra/basso); flip = specchio
const SCENE = ['portico', 'gennaio', 'serranda', 'bottega', 'telefono', 'sacchetto', 'banco', 'vetrina', 'serranda-sale', 'serranda-scende'];
// serranda-sale e serranda-scende sono la v2 e la v3 della stessa scena (5/12): nella v2 la serranda sale e resta su, nella v3 scende pulita.
const SOTTO = {
  // 5/12/2026, dopo i due giudici: ogni scena vera riletta contro la sua frase. luci = come si comportano le luci del portico (vedi luciPortico).
  // 6/12/2026 sera, copione 6 («Tutte... tranne una»): la vetrina vicina, a destra, è quella che RESTA accesa fino alla fine.
  // 7/12 notte (analisi della versione 9): la via accesa durava meno di mezzo secondo. Ora tutte le luci restano accese finché la voce dice
  // «si spengono» (1,5 s): la catena di Fibonacci è la stessa, parte solo dopo, tutta in via2. v 0,9375 = 30/32: le clip vanno a 32 fotogrammi
  // al secondo, il video a 30; con 0,8-0,9 ogni tanto un fotogramma si ripeteva (scatti, collaudo della versione 9). Così ogni fotogramma della clip è uno del video.
  via1:       { scena: 'portico',   riuso: 'la stessa via, con luci e inquadrature diverse', ss: 0.0, v: 0.9375 },
  via2:       { scena: 'portico',   riuso: 'la stessa via, con luci e inquadrature diverse', ss: 0.1, v: 0.9375, z: 1.25, px: 1.0, py: 0.3, luci: 'spegni', vicino: [0.025, 886, 1300] }, // 7/12: avvicinamento dimezzato, a fine via2 la vetrina era ingrandita 2,2 volte e diventava una macchia // px 1 e un avvicinamento lento sulla vetrina (giudice 6/12 sera: era tagliata dal bordo). // ss 0,1 e v 0,85 (erano 0,9 e 0,9): col copione 6 via2 dura fino a 4 s (voce Sulafat) e la clip ne ha 3,53. Si spengono le altre sui due «clac»; la vetrina tremola sul terzo e resta accesa. px 0,8 (era 0,5): la vetrina entra in campo
  calendario: { scena: 'gennaio',   ss: 0.0, v: 1.0 },
  strada:     { scena: 'gennaio',   ss: 1.0, v: 0.9, z: 1.3, px: 0.7, py: 0.5 },
  serranda1:  { scena: 'serranda-sale', ss: 0.0, v: 0.9 }, // fino alla versione 9
  // 7/12 notte: un'inquadratura sola per tutta la frase «Ma tu, la serranda la alzi lo stesso». Con serranda-sale la serranda era su in 1,2 s e al taglio
  // di 7,10 s saltava in alto: l'uomo alzava le mani nel vuoto. La clip «serranda» (già pagata, mai usata) sale piano per tutti i 3,5 s.
  // 7/12 notte, collaudo della versione 10: da 1,14 s di clip l'uomo lascia la sbarra, la serranda sale da sola e compare una terza mano sul vetro.
  // Si usa solo il tratto in cui spinge (0-1,1 s), rallentato a 0,6 coi fotogrammi fusi; sera 0,7: subito dopo il mese vuoto l'alba piena era un salto.
  // Versione 12 (collaudo della versione 11): la correzione reggeva per 2 fotogrammi e si sarebbe rotta con la voce nuova. Ora è nel codice:
  // `fino` è l'ultimo istante buono della clip (la mano spinge fino a 1,08 s), e la velocità scende da sola perché l'inquadratura non lo superi.
  serrandaSola: { scena: 'serranda', ss: 0.0, v: 0.6, sera: 0.7, fino: 1.06 }, // versione 13: 1,06 (a 1,094 s la mano è già mossa: collaudo della versione 12)
  negozio:    { scena: 'serranda-sale', ss: 1.2, v: 0.9, z: 1.2, px: 0, py: 0.4 }, // px 0 lascia fuori campo la mano fantasma che spunta dal montante destro verso la fine
  via3:       { scena: 'portico',   ss: 0.4, v: 0.85, z: 1.3, px: 0.3, py: 0.4, luci: 'riaccendi' }, // parte buia, su «MyCity» si riaccende
  via4:       { scena: 'bottega',   riuso: 'la bottega sfocata dietro la scheda, poi stretta sul banco', ss: 0.0, v: 0.9375, z: 1.06, py: 1, sfuma: 10 }, // 7/12 notte: 0,9375 (a 0,9 ripeteva 2 fotogrammi) e sfocata dietro la scheda: «dietro c'è sempre l'interno del forno» (giudizio della versione 10) // sopra, la pagina disegnata col pane (sul telefono vero c'erano vestiti); py 1 toglie l'insegna storta
  // «a negozio chiuso», al massimo 0,8 s e a velocità quasi piena (30 su 32 fotogrammi, nessuno ripetuto né fuso): solo 1,97-2,72 s della clip.
  // Prima le lamelle ondeggiano, dal fotogramma 88 si incrociano in controluce; il rallentamento a 0,45 coi fotogrammi fusi dava immagini doppie (sesto collaudo tecnico).
  luna:       { scena: 'serranda-scende', ss: 1.97, v: 0.53 }, // fino alla versione 9
  // 7/12 notte: «anche a negozio chiuso» mostrava lo stesso uomo alla serranda, di giorno e col sole. Ora la sera di chi ordina dal divano, con lo schermo
  // (coi vestiti) sfocato e la notifica «Nuovo ordine» sopra.
  lunaSera:   { scena: 'telefono',  ss: 0.1, v: 0.9375, z: 1.15, px: 0.5, py: 0.5, sfoca: [330, 720, 520, 740] },
  // seconda riunione (5/12 sera): il portico vuoto di gennaio va sul mese vuoto, una volta sola (giudice: prima compariva due volte)
  mesevuoto:  { scena: 'gennaio',   ss: 0.3, v: 0.9375, z: 1.1, spingi: 0.04, sera: 1 }, // 7/12 notte: «sera» = il portico innevato di giorno diventa un crepuscolo freddo (dal nero al bianco era un lampo, «un minestrone») // «Arriva il mese vuoto»: freddo, senza il colore caldo
  pagina:     { scena: 'vetrina',   ss: 0.2, v: 0.9375, z: 1.1, sfuma: 8, spingi: 0.09 }, // versione 13: spingi 0,09 (con lo sfondo scurito a destra il fermo era tornato: 1,07 s) // 7/12 notte, collaudo della versione 10: a sfuma 16 era quasi nera e ferma 1,2 s (una diapositiva): meno sfocata, meno scura, un avvicinamento lento // 7/12 notte: sfocata (e scurita dal velo): la vetrina accesa nella via buia è l'immagine del finale e la anticipava // «Mandi le foto: la pagina la scriviamo noi»: la vetrina diventa la pagina che si compone
  consegne:   { scena: 'sacchetto', ss: 0.0, v: 0.9375, z: 1.2, py: 0.6, sera: 0.35 }, // 7/12 notte: più stretta sulle mani e più scura (la casa americana, giudizio della versione 10) // 7/12 notte: il sacchetto passato di mano alla porta (prima le mani che incartano: «si vede lui che lavora, nessuna consegna»)  // «Le consegne le facciamo noi, in bici»: le mani che incartano l'ordine
  zero:       { scena: 'bottega',   riuso: 'la bottega sfocata dietro la scheda, poi stretta sul banco', ss: 0.1, v: 0.9375, z: 1.3, py: 0.75, spingi: 0.03, sfuma: 5 },  // 7/12 notte: anche «Se non vendi, non paghi» (3,6 s): la bottega non compare più tre volte  // «Entrare è gratis»: dentro la bottega, sul banco del pane
  nonvendi:   { scena: 'bottega',   ss: 1.7, v: 0.9, z: 1.55, py: 0.8, spingi: 0.04 }, // «Se non vendi, non paghi»: la stessa bottega, più vicina
  dieci:      { scena: 'banco',     ss: 0.2, v: 0.9375, z: 1.15, py: 1 }, // 7/12 notte: le mani che incartano sotto un velo al 50% (prima un fondo grigio pieno); z 1,15, a 1,5 era impastata // «Se vendi su MyCity, il dieci per cento»: il pacco da vicino; py 1 tiene fuori il volto
  // pacco (la consegna sulla porta di una casa americana) è uscito col copione nuovo: «Pagina e consegne» sono una frase sola, sulla pagina.
  // «Anche dei clienti di sempre» + «E restano tuoi: vedi chi ti compra» in un'inquadratura sola: la scritta cambia su «E restano tuoi»
  // Versione 12 (collaudo della versione 11: i secondi 0,90-1,51 del divano comparivano due volte, con lo stesso ritaglio): parte da 1,6 s,
  // dove «luna» finisce, ed è più stretta (1,3). La zona sfocata è ingrandita con lei; il telefono ci resta dentro fino alla fine (controllato a 1,6-3,45 s).
  clienti:    { scena: 'telefono',  ss: 1.6, v: 0.9375, z: 1.3, px: 0.5, py: 0.5, sfoca: [300, 690, 590, 840], vicino: [0.03, 596, 1107] }, // 7/12 notte: avvicinamento lento (dopo la sfocatura, che lo segue): era un fermo immagine di 2 s // lo schermo coi vestiti si sfoca, sopra c'è la lista
  via5:       { scena: 'portico',   riuso: 'la stessa via, con luci e inquadrature diverse', ss: 1.2, v: 0.9375, z: 1.15, px: 1.0, luci: 'vetrina', vicino: [0.1, 1080, 1184] }, // la stessa via dell'inizio, buia, con una vetrina sola accesa; 6/12 sera: ci si avvicina alla vetrina, così è un ritorno e non una replica. Fermo il bordo destro (non il centro della vetrina): così la vetrina scivola verso il centro invece di uscire dal bordo (giudice 22:25)
  chat:       { scena: 'telefono',  ss: 0.3, v: 0.75 }, // fino alla versione 10
  // 7/12 notte (giudizio della versione 10: «arancio piatto, fermo 4,3 s, cartello dei cantieri»): il cartello è arancio all'84% sopra la via buia con la vetrina accesa
  chatVetrina: { scena: 'portico',  riuso: 'la stessa via, con luci e inquadrature diverse', ss: 0.0, v: 0.78, z: 1.15, px: 1.0, luci: 'vetrina', vicino: [0.04, 1080, 1184] }, // coperta per intero dal cartello arancio della versione approvata
  // ——— Spot B e C (7/12 14:00): le stesse clip già pagate, altri tratti e altri ritagli. 0,9375 = ogni fotogramma della clip (32 al secondo) è uno del video ———
  b_serranda: { scena: 'serranda-scende', ss: 0.5, v: 0.9375, sera: 0.45, fino: 2.7 }, // la serranda che scende; dopo 2,75 s le lamelle si incrociano in controluce (collaudi dello spot A)
  b_divano:   { scena: 'telefono',  ss: 0.1, v: 0.9375, z: 1.15, px: 0.5, py: 0.5, sfoca: [300, 690, 580, 800] }, // sul telefono vero ci sono vestiti: sfocati
  b_riapri:   { scena: 'serranda-sale', ss: 0.0, v: 0.9375 }, // la mattina dopo: la serranda sale
  b_prepari:  { scena: 'banco',     ss: 0.2, v: 0.9375, z: 1.15, py: 1 },
  b_portiamo: { scena: 'sacchetto', ss: 0.0, v: 0.9375, z: 1.5, px: 1.0, py: 0.62, sera: 0.45, ombra: [1.0, 0.28, 2.0, 0.75, 0.8] }, // 7/12 16:49, ricontrollo B-5: l'ombra a 1,1 con sera 0,6 portava l'inquadratura a 24 su 255, la più buia; ora più leggera, e le assi a sinistra le scurisce la sfumatura di montaggio.html; // 7/12 16:07: senza «fino» (fermare la clip a 1,7 s la rallentava a 0,68, con fotogrammi fusi e mani sdoppiate); finestra tutta a destra, il sacchetto resta dentro fino a fine inquadratura, mani sotto la scritta; la buca delle lettere resta, scurita dalla sera; // 7/12 16:00, ricontrollo B-3: fuori la lanterna, a destra dietro al sacchetto (dopo 1,7 s di clip esce dal bordo), mani appena sotto la scritta; // 7/12 14:45, direttore creativo: stretta su mani e sacchetto, più sera: fuori lanterna e buca delle lettere della casa americana
  b_chiusa:   { scena: 'serranda-scende', ss: 3.3, v: 0.13, sera: 0.8, spingi: 0.05 }, // 7/12 14:45, direttore creativo: la serranda giù sotto «a serranda chiusa» (gli ultimi 0,2 s della clip, quasi fermi, spinti piano); prima era la vetrina accesa del finale di A
  b_dieci:    { scena: 'bottega',   ss: 0.1, v: 0.9375, z: 1.3, py: 0.75, spingi: 0.03, sfuma: 5 },
  b_nonvendi: { scena: 'gennaio',   ss: 0.3, v: 0.9375, z: 1.1, spingi: 0.04, sera: 1 },
  b_pagina:   { scena: 'vetrina',   ss: 0.2, v: 0.9375, z: 1.1, sfuma: 8, spingi: 0.09 },
  b_clienti:  { scena: 'banco',     ss: 1.2, v: 0.9375, z: 1.3, py: 0.9, sfuma: 3 },
  b_chat:     { scena: 'portico',   riuso: 'la stessa via buia con la vetrina accesa, poi sotto il cartello', ss: 0.0, v: 0.78, z: 1.15, px: 1.0, luci: 'vetrina', vicino: [0.04, 1080, 1184] },
  c_spesa:    { scena: 'telefono',  ss: 0.1, v: 0.9375, z: 1.15, px: 0.5, py: 0.5, sfoca: [300, 690, 580, 800], spingi: 0.03 }, // 7/12 14:55, collaudo C-1: i primi secondi erano quasi fermi
  c_prodotti: { scena: 'bottega',   riuso: 'la stessa bottega: prima stretta sul pane del banco, poi tutta la porta', ss: 1.2, v: 0.9375, z: 1.6, px: 0.71, py: 0.6 },
  c_botteghe: { scena: 'vetrina',   ss: 0.2, v: 0.9375, z: 1.1, sfuma: 8, spingi: 0.09 },
  c_prepari:  { scena: 'banco',     ss: 0.0, v: 0.9375, z: 1.15, py: 1 }, // 7/12 14:55: parte 0,2 s prima (collaudo C-1), quindi la clip da 0: così non tocca i secondi di c_dieci
  c_portiamo: { scena: 'sacchetto', ss: 0.0, v: 0.9375, z: 1.5, px: 1.0, py: 0.62, sera: 0.6 }, // 7/12 16:49: senza ombra, come la versione 3 di C che il ricontrollo dà «pronta» (inquadratura di 1,4 s: la casa si vede poco)
  c_bottega:  { scena: 'bottega',   riuso: 'la stessa bottega: prima stretta sul pane del banco, poi tutta la porta', ss: 0.0, v: 0.9375, z: 1.05, spingi: 0.03 },
  c_zero:     { scena: 'gennaio',   ss: 0.3, v: 0.9375, z: 1.1, spingi: 0.04, sera: 1 },
  c_dieci:    { scena: 'banco',     ss: 1.45, v: 0.9375, z: 1.35, px: 0.5, py: 0.8 }, // 7/12 14:55, collaudo C-1 (minore 3): stessa clip di c_prepari, inquadratura diversa
  c_clienti:  { scena: 'serranda-sale', ss: 1.0, v: 0.9375, z: 1.2, px: 0.5, py: 0.4, sfuma: 3 }, // 7/12 14:55, collaudo C-1 (minore 3): il sacchetto tornava identico a c_portiamo; la serranda che sale non è usata altrove in C
  c_chat:     { scena: 'portico',   ss: 0.0, v: 0.78, z: 1.15, px: 1.0, luci: 'vetrina', vicino: [0.04, 1080, 1184] },
};
// Tempi delle luci che non dipendono dalla voce, in secondi dall'inizio dell'inquadratura: il gancio di via1, la riaccensione di via3 su «MyCity».
const CLAC_DB = -15; // 7/12 00:15: a −13 il clac della prima luce faceva il picco vero del video (−1,03 dBTP, collaudo della versione 9) // 6/12 notte: coi tempi di Fibonacci i «clac» cadono sulla voce e il picco saliva a −0,2 dBTP, costringendo ad abbassare tutto (−15,6 LUFS). Erano −9 dB
const FIB = [3, 5, 8, 13, 21]; // fotogrammi (a 30 al secondo): durate degli spegnimenti 3-5-8, intervalli fra le luci 13-21
let GANCIO = 1.0; const RIACCENDI = [0.25, 0.42, 0.59]; // GANCIO si sposta con la voce parlata: le luci a sinistra si spengono nella pausa di «Il sei gennaio...» (fino al copione 5 era la vetrina)

// Le luci del portico vero (5/12/2026, quarto giro 16:10). Prima si cercava ogni lampadina con una maschera: restavano dischi scuri
// più grandi della lampadina, macchie ai capi del filo, il festone e i riflessi sul pavimento accesi (terzo collaudo tecnico).
// Ora si fa come quando si stacca la corrente: tutta la zona si abbassa con una curva che schiaccia le luci forti (sopra 70 su 255
// la luminosità sale appena) e toglie metà del colore caldo. Le lampadine restano come vetro spento, i riflessi sul bagnato spariscono.
// Zone in pixel sulla clip portata a 1080×1920 senza ingrandimento, sfumate di 40 px tra loro:
// 1 = fili, lanterna e soffitto in alto; 2 = la via a sinistra col festone e i lampioni; 3 = la colonna con le ghirlande e il resto;
// V = la vetrina col suo riflesso sul pavimento. Il bordo della vetrina si sposta con la camera che avanza (845 → 890 px).
const luciPortico = (k, c, modo, L) => {
  const z = c.z || 1, px = c.px ?? 0.5, py = c.py ?? 0.5, ws = Math.ceil(1080 * z / 2) * 2, hs = Math.ceil(1920 * z / 2) * 2;
  const xb = `((X+${((ws - 1080) * px).toFixed(1)})*${(1080 / ws).toFixed(5)})`, yb = `((Y+${((hs - 1920) * py).toFixed(1)})*${(1920 / hs).toFixed(5)})`;
  const bordo = `(845+45*clip((${c.ss}+T*${c.v || 1}-0.1)/2.5,0,1))`;
  const V = `gte(${xb},${bordo})*gte(${yb},900)`;
  const z1 = `lt(${yb},650)`, z2 = `gte(${yb},650)*lt(${xb},660)`, z3 = `gte(${yb},650)*gte(${xb},660)*(1-${V})`;
  const giu = (t, d) => d ? `clip((T-${t})/${d},0,1)` : `clip((T-${t}+0.033)/0.06,0,1)`; // 0 accesa → 1 spenta (d: durata dello spegnimento; senza, un fotogramma prima del «clac»)
  const on = {
    // 6/12 notte, Nicola: «le luci che si spengono a catena sembra un terremoto, usa la regola di Fibonacci». Niente più tremolio:
    // le tre luci si spengono a intervalli di 13 e 21 fotogrammi (0,43 e 0,70 s) e ognuna in 3, 5 e 8 fotogrammi. Ogni passo è
    // il precedente per 1,6 circa (Fibonacci): la catena rallenta come una corrente che se ne va, invece di scuotere.
    gancio: ['0', giu(GANCIO, FIB[0] / 30), '0', '0'],
    // «Tutte... tranne una» (copione 6): il sinistro è già spento dal gancio, alto e destro si spengono sui primi due «clac»,
    // la vetrina sul terzo tremola due volte e resta accesa: è la luce che si ritrova alla fine, «Quella accesa? Sei tu.»
    // 7/12 notte: le quattro tappe stanno tutte in via2, da «si spengono»: sinistra (3 fotogrammi), 13 dopo l'alta (5), 21 dopo la destra (8), poi la vetrina tremola
    spegni: [giu(L[1], FIB[1] / 30), giu(L[0], FIB[0] / 30), giu(L[2], FIB[2] / 30), `between(T,${L[3]},${(L[3] + 0.07).toFixed(3)})+between(T,${(L[3] + 0.13).toFixed(3)},${(L[3] + 0.17).toFixed(3)})`],
    riaccendi: [`(1-${giu(RIACCENDI[2])})`, `(1-${giu(RIACCENDI[2])})`, `(1-${giu(RIACCENDI[1])})`, `(1-${giu(RIACCENDI[0])})`],
    vetrina: ['1', '1', '1', '0'],
  }[modo];
  const gate = `255*clip(${z1}*${on[0]}+${z2}*${on[1]}+${z3}*${on[2]}+${V}*${on[3]},0,1)`;
  return `,split=3[la${k}][lb${k}][lc${k}];[lb${k}]lutyuv=y='if(lt(val,70),val*0.55,38.5+(val-70)*0.06)':u='128+(val-128)*0.45':v='128+(val-128)*0.45'[ld${k}];`
    + `[lc${k}]format=gray,geq=lum='${gate}',gblur=sigma=40[lm${k}];`
    + `[ld${k}][lm${k}]alphamerge[lda${k}];[la${k}][lda${k}]overlay=format=yuv420,format=yuv420p`;
};
// Una zona sfocata [x, y, larghezza, altezza] sull'inquadratura già ritagliata (lo schermo del telefono coi vestiti).
// Bordi sfumati di 80 px: un rettangolo netto sembrava una censura (secondo collaudo tecnico).
const sfoca = (k, [x, y, w, h]) => `,split=3[ba${k}][bb${k}][bm${k}];[bb${k}]boxblur=28:2[bc${k}];[bm${k}]format=gray,geq=lum='255*clip(min(min(X-${x},${x + w}-X),min(Y-${y},${y + h}-Y))/80,0,1)'[bk${k}];[bc${k}][bk${k}]alphamerge[bca${k}];[ba${k}][bca${k}]overlay=format=yuv420,format=yuv420p`;

// Un avvicinamento lento (spingi = quanto cresce l'ingrandimento ogni secondo) sulle clip quasi ferme: il portico di gennaio
// per 3 s di fila sembrava un fermo immagine (freezedetect, prova del 5/12 17:50). Si lavora a doppia risoluzione così il passo non trema.
// vicino = [velocità, x, y]: un avvicinamento DOPO le luci, verso un punto dell'inquadratura già ritagliata, che resta fermo
// (lo spingi qui sotto va verso il centro e sta prima delle luci: verso la vetrina la porterebbe fuori dalla zona accesa)
const vicino = ([k, cx, cy]) => `,scale=2160:3840:flags=lanczos,zoompan=z='1+${k}*on/30':x='${2 * cx}*(1-1/zoom)':y='${2 * cy}*(1-1/zoom)':d=1:s=1080x1920:fps=30`;
// 7/12 notte (analisi della versione 9): giorno e notte a caso, «un minestrone». sera = quanto la clip va verso un crepuscolo freddo (1 = pieno):
// più scura, meno colore, un po' di blu nelle ombre e nei mezzitoni. Provato sul portico innevato: da giorno bianco a sera fredda.
// 7/12 16:30, ricontrollo B-4/C-3 (medio in B): un'ombra che segue il sacchetto e scurisce quello che gli sta lontano, cioè le assi
// e la buca delle lettere della casa americana. ombra: [t0, x0, t1, x1, forza] = il centro va da x0 a x1 (frazioni della larghezza)
// fra t0 e t1 secondi dell'inquadratura; forza = angolo del filtro vignette in radianti (0 = niente, 1,57 = il massimo).
const ombra = ([t0, x0, t1, x1, f]) => `,vignette=angle=${f}:x0='w*(${x0}+${(x1 - x0).toFixed(3)}*clip((t-${t0})/${(t1 - t0).toFixed(3)},0,1))':y0=h*0.55:eval=frame`;
const sera = (k) => `,eq=brightness=${(-0.16 * k).toFixed(3)}:saturation=${(1 - 0.35 * k).toFixed(3)}:gamma=${(1 - 0.18 * k).toFixed(3)},colorbalance=rs=${(-0.08 * k).toFixed(3)}:bs=${(0.12 * k).toFixed(3)}:rm=${(-0.06 * k).toFixed(3)}:bm=${(0.09 * k).toFixed(3)}:rh=${(-0.04 * k).toFixed(3)}:bh=${(0.05 * k).toFixed(3)}`;
const spingi = (k) => `scale=2160:3840:flags=lanczos,zoompan=z='1+${k}*on/30':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=1080x1920:fps=30,`;
const TMP = join(QUI, '_tmp-' + nome + (SEGNAPOSTO ? '-sp' : '') + (PARLATO && VERO ? '-parlato' : '') + (SPOT ? '-spot' + SPOT : '')); mkdirSync(TMP, { recursive: true });
const FPS = 30;
const VO = join(STUDIO, 'voci/mc-2026-12-07-campagna' + (VOCE ? '-voce' + VOCE : ''));
const FILE = { f0: `${VO}/0.mp3`, f1: `${VO}/1.mp3`, f2: `${VO}/2.mp3`, f3: `${VO}/3.mp3`, f4: `${VO}/4.mp3`, f5: `${VO}/5.mp3`, f6: `${VO}/6.mp3`, f7: `${VO}/7.mp3`,
  intera: join(vdi > 0 ? resolve(process.argv[vdi + 1]) : join(STUDIO, 'voci/mc-2026-12-07-campagna-frasi3'), 'intera.mp3'),
  n0: join(QUI, 'voci-apertura3/0.mp3'), n1: join(QUI, 'voci-apertura3/1.mp3'), f5b: join(QUI, 'voci-apertura3/5-solo-consegne.mp3') };
const ff = (...a) => execFileSync('ffmpeg', ['-y', '-nostdin', '-loglevel', 'error', ...a], { maxBuffer: 1 << 28 });
const misura = (f, filtro) => { try { execFileSync('ffmpeg', ['-nostdin', '-i', f, '-af', filtro, '-f', 'null', '-'], { stdio: ['ignore', 'pipe', 'pipe'] }); } catch (e) { throw e; } };
const lufs = (f) => { const r = execFileSync('sh', ['-c', `ffmpeg -nostdin -i "${f}" -af ebur128 -f null - 2>&1 | tail -12`]).toString(); return Number(r.match(/I:\s+(-?[\d.]+) LUFS/)[1]); };

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
await page.goto(pathToFileURL(join(QUI, 'montaggio.html')).href);
await page.evaluate(async () => { await Promise.all(['800 50px Fraunces', '900 50px Fraunces', '800 50px Inter', '700 50px Inter'].map((x) => document.fonts.load(x))); await document.fonts.ready; });
if (VERO) await page.evaluate(() => window.setVero(true));
let piano = await page.evaluate((n) => window.versione(n), VERSIONE);
let LUCI2 = null, SILENZIO = null, CLAC_EXTRA = []; // SILENZIO = [inizio, fine] del secondo senza voce (copione 6): lì la musica scende
if (PARLATO && !SPOT) {
  // Il video segue la voce: ogni inquadratura comincia 0,1 s prima della sua frase (il taglio un attimo prima della parola si legge meglio).
  // via2 parte 0,25 s prima di «queste»: la voce comincia dalle luci, quindi il primo taglio cade comunque entro 2,5 s; le tre vetrine si spengono su «si spengono».
  const B = JSON.parse(readFileSync(join(dirname(FILE.intera), 'battute.json'), 'utf8')).battute;
  SOTTO.serranda1 = SOTTO.serrandaSola; SOTTO.luna = SOTTO.lunaSera; SOTTO.chat = SOTTO.chatVetrina; // 7/12 notte: le scene nuove delle versioni 10 e 11 (vedi sopra)
  const parla = (chi) => B.some((b) => (b.punti && chi in b.punti) || b.testo.startsWith(chi));
  // Copione corto del 6/12 (freno della durata, 33,56 s → 29,35 s): «La tua vetrina resta accesa.» e «Ti rispondiamo noi.» possono
  // restare solo scritte (campo "via" del copione). Allora via5 parte alla fine di «…vedi chi ti compra.» e dura almeno 1,2 s (sotto),
  // e «Ti rispondiamo noi» compare sotto il cartello poco dopo il suo inizio.
  // copione 6 (6/12 sera): la chiusura è detta, «Quella accesa? Sei tu.», e via5 si aggancia su «Quella»
  const VIA5 = parla('Quella') ? 'Quella' : 'La tua vetrina';
  const VETRINA_SCRITTA = !parla(VIA5), RISPOSTA_SCRITTA = !parla('Ti rispond');
  // copione 8-B (7/12 notte, la frase del 10% col confine): «Anche coi clienti di sempre. Al banco, niente. I clienti restano TUOI.» al posto di «Anche dei… E restano TUOI.»
  // copione 15 (7/12 13:00, Nicola: «non specificare quello dei clienti di sempre, brutto»): nessuna delle due frasi, CLIENTI = null e il 10% resta da solo
  const CLIENTI = parla('Anche dei') ? 'Anche dei clienti' : parla('Anche coi') ? 'Anche coi clienti' : null, RESTANO = parla('E restano') ? 'E restano' : 'I clienti restano';
  const fineDi = (chi) => { const b = B.find((x) => x.testo.startsWith(chi)); if (!b) throw new Error('Nella voce parlata manca: ' + chi); return b.fine; };
  const quando = (chi) => {
    if (chi === 'La tua vetrina' && VETRINA_SCRITTA) return fineDi(RESTANO) + 0.1;
    for (const b of B) { if (b.punti && chi in b.punti) return b.punti[chi]; if (b.testo.startsWith(chi)) return b.t; } throw new Error('Nella voce parlata manca: ' + chi); };
  // il copione della seconda riunione (5/12 sera): 14 frasi. via3 parte un poco prima perché «Con MyCity» dura poco e le tre luci si riaccendono entro 0,6 s.
  // 7/12 notte (versione 10): negozio e nonvendi escono. La serranda è un'inquadratura sola per tutta la frase (al taglio su «la alzi» saltava in su),
  // e «Se non vendi, non paghi» sta nell'inquadratura dello 0 € (la stessa bottega compariva tre volte). Se «Entrare» non si dice, lo 0 € parte su «Se non vendi».
  const SOLO_SCRITTO = !B.some((b) => b.testo.startsWith('Entrare'));
  // 7/12 23:29, rianalisi del direttore creativo (Nicola: «la A va veloce»): serranda1, pagina e dieci tagliano 0,12 s prima della frase,
  // dentro la pausa come nella C; prima stavano a 0 e −0,03/−0,04 e il fruscio del taglio cadeva sulla prima sillaba (serranda1 a 0 veniva dal
  // copione 6, quando «Arriva il mese vuoto» era solo scritto). via2 su «queste» e luna su «anche» restano a metà frase: la seconda è una scelta di Nicola.
  const AGGANCI = [['via1', null], ['via2', 'queste', -0.25], ['mesevuoto', 'Arriva'], ['serranda1', 'Ma tu', -0.12], ['via3', 'Con MyCity', -0.2], ['via4', 'ti ordinano'], ['luna', 'anche'],
    ['pagina', 'Mandi le foto', -0.12], ['consegne', 'Le consegne'], ['zero', parla('Quanto') ? 'Quanto' : SOLO_SCRITTO ? 'Se non vendi' : 'Entrare'], ['dieci', 'Se vendi', -0.12], ['clienti', RESTANO], ['via5', VIA5], ['chat', 'Scrivici']];
  // «Arriva il mese vuoto» del copione 6 è solo scritto, su un silenzio messo da prove-voce/silenzio.py (battuta segnata «scritta»):
  // l'inquadratura parte poco dopo «tranne una» e la voce riparte di scatto sul taglio di «Ma tu».
  // Piano B se la voce vera supera i 30 s (lo standard): «Entrare è gratis.» si toglie dalla voce (copione: "via", con parlato.py, gratis)
  // e resta scritto. Il «0 €» prende il posto di «Se non vendi», con la sua frase sotto; l'inquadratura nonvendi esce.
  // copione 6: via3 (la via che si riaccende su «MyCity») esce. A metà video rispondeva prima del tempo alla domanda del gancio,
  // «Tutte... tranne una» (giudice 6/12 sera, difetto 2): «Con MyCity» va sulla bottega col telefono (via4).
  const SENZA_VIA3 = parla('tranne');
  if (SENZA_VIA3) { AGGANCI.splice(AGGANCI.findIndex(([id]) => id === 'via3'), 1); AGGANCI.find(([id]) => id === 'via4').splice(1, 2, 'Con MyCity', -0.1); }
  // ogni taglio cade su un fotogramma intero: se no lo sfondo cambia un fotogramma prima o dopo le scritte (collaudo tecnico, 11 tagli su 13)
  const fr = (x) => Math.round(x * FPS) / FPS;
  const t0 = AGGANCI.map(([, chi, anticipo]) => fr(chi ? quando(chi) + (anticipo ?? -0.1) : 0));
  // la serranda che scende ha solo 0,8 s puliti: se «anche» viene prima, luna parte più tardi e finisce comunque sul taglio della pagina
  const iL = AGGANCI.findIndex(([id]) => id === 'luna'), LUNA_MAX = 1.6; // 7/12 notte: 1,6 (era 1,4): la promessa intera almeno 1,2 s (collaudo della versione 10: 1,07 s) // era 0,8: la scritta della promessa principale deve restare intera almeno 1,2 s (giudice, 6/12 sera)
  t0[iL] = Math.max(t0[iL], fr(t0[iL + 1] - LUNA_MAX));
  // dal copione della seconda riunione la voce parte da «Il sei gennaio...»: via1 dura fino a poco prima di «queste»,
  // e le luci a sinistra si spengono 0,3 s prima del taglio (al massimo a 1 s, come prima); dal copione 6 la vetrina resta accesa
  GANCIO = +Math.max(0.4, Math.min(1.0, t0[1] - 0.3)).toFixed(3); // dalla versione 10 via1 non spegne più niente (SOTTO.via1 senza luci)
  // il video taglia subito dopo «Ti rispondiamo noi» e ricomincia (giudice creativo: niente secondo fermo). Se la frase è solo scritta
  // la voce finisce su «ENTRO»: il cartello resta 0,8 s, così «Scrivere non ti impegna» (da 0,5 s) resta in vista più di 2 secondi.
  // La pausa vera dopo «…ti compra» la decide la presa: parlato.py non allunga un silenzio oltre quello registrato. Nella prova finta
  // del 6/12 via5 durava 0,67 s e della scritta si leggeva solo «La tua». Allora via5 dura almeno 1,2 s: il cartello arriva mentre la
  // voce dice «Scrivici una parola sola», sempre prima di «ENTRO», e resta in vista almeno 2,5 s (la fine slitta se serve).
  const iV = AGGANCI.findIndex(([id]) => id === 'via5'), VIA5_MIN = 1.6, CARTELLO_MIN = 2.5;
  if (VETRINA_SCRITTA && t0[iV + 1] - t0[iV] < VIA5_MIN) {
    t0[iV + 1] = fr(t0[iV] + VIA5_MIN);
    if (t0[iV + 1] > fineDi('Scrivici') - 0.6) throw new Error('Il cartello arriverebbe dopo «ENTRO»: la scritta della vetrina non ci sta, accorcia il copione.');
  }
  // 6/12 notte (terza analisi, regista): il cartello ENTRO è l'unico punto dove, a video muto, si vede cosa fare. Dopo «ENTRO» resta 2,3 s, non 0,8.
  const CODA_CARTELLO = 2.3;
  const fine = Math.max(fr(B[B.length - 1].fine + (RISPOSTA_SCRITTA ? CODA_CARTELLO : 0.2)), RISPOSTA_SCRITTA ? fr(t0[t0.length - 1] + CARTELLO_MIN) : 0);
  const durate = Object.fromEntries(AGGANCI.map(([id], i) => [id, +((i + 1 < t0.length ? t0[i + 1] : fine) - t0[i]).toFixed(4)]));
  const via2 = t0[1], spegni = quando('si spengono');
  // i tre «clac» un po' prima, così la via resta buia più a lungo prima del taglio su «Però» (giudice creativo)
  // copione 6: le prime due su «si spengono», la terza è la vetrina che tremola nella pausa di «Tutte...», 0,3 s prima di «tranne»
  const tranne = parla('tranne') ? quando('tranne') : null;
  // Fibonacci (Nicola, 6/12 notte): la luce in alto si spegne 13 fotogrammi dopo quella a sinistra (via1), quella a destra 21 dopo l'alta
  // 7/12 notte (versione 10): la catena parte quando la voce dice «si spengono», non più nel primo mezzo secondo: la via resta accesa 1,5 s
  const fibA = spegni + FIB[3] / 30, fibB = fibA + FIB[4] / 30;
  const luciVia2 = [spegni - via2, fibA - via2, fibB - via2, tranne ? Math.max(tranne - 0.3, fibB + FIB[2] / 30 + 0.1) - via2 : fibB + 0.45 - via2].map((r) => +r.toFixed(3)); LUCI2 = luciVia2;
  if (luciVia2[0] <= 0.2) throw new Error('La prima luce cadrebbe sul taglio fra via1 e via2: ' + luciVia2[0]);
  durate.negozio = 0; durate.nonvendi = 0; // 0 = l'inquadratura non c'è (window.versione la salta)
  if (SENZA_VIA3) durate.via3 = 0;
  if (Object.values(durate).some((d) => d > 0 && d < 0.6)) throw new Error('Un\'inquadratura verrebbe più corta di 0,6 s: ' + JSON.stringify(durate));
  // «Ti rispondiamo noi» compare sotto il cartello quando la voce lo dice, non prima; la scritta dei clienti cambia su «E restano tuoi»
  // il «10%» compare quando la voce dice «il dieci»; «Vedi chi ti compra» quando lo dice
  const iC = AGGANCI.findIndex(([id]) => id === 'clienti'), iD = AGGANCI.findIndex(([id]) => id === 'dieci'), iZ = AGGANCI.findIndex(([id]) => id === 'zero');
  const tempi = { nicola: RISPOSTA_SCRITTA ? 0.6 : +(quando('Ti rispond') - 0.1 - t0[t0.length - 1]).toFixed(3), restano: +(quando(RESTANO) - 0.1 - t0[iC]).toFixed(3),
    vedi: parla('vedi chi') ? +(quando('vedi chi') - 0.1 - t0[iC]).toFixed(3) : +(quando(RESTANO) - t0[iC] + 0.6).toFixed(3), // copione 6: «Vedi chi ti compra» solo scritto
    dieci: +(quando('il dieci') - 0.05 - t0[iD]).toFixed(3), zeroSolo: SOLO_SCRITTO,
    // versione 10: «la alzi lo stesso» quando la voce lo dice, «queste luci si spengono» su «queste», «Se non vendi» nell'inquadratura dello 0 €
    alzi: parla('la alzi') ? +(quando('la alzi') - 0.05 - t0[AGGANCI.findIndex(([id]) => id === 'serranda1')]).toFixed(3) : null,
    queste: +(quando('queste') - 0.05 - via2).toFixed(3),
    // versione 11: il banco del 10% resta fino a «E restano tuoi»; «Anche dei clienti di sempre» e «Al banco, niente» (copione 8-B) cadono dentro l'inquadratura del 10%
    clientiDieci: CLIENTI ? +(quando(CLIENTI) - 0.1 - t0[iD]).toFixed(3) : null,
    banco: parla('Al banco') ? +(quando('Al banco') - 0.05 - t0[iD]).toFixed(3) : null,
    nonvendi: (!SOLO_SCRITTO && parla('Se non vendi')) ? +(quando('Se non vendi') - 0.1 - t0[iZ]).toFixed(3) : null,
    tranne: tranne ? +(tranne - 0.05 - via2).toFixed(3) : null, // «Tranne una.» compare sotto le luci quando la voce lo dice
    tutte: parla('Tutte') ? +(quando('Tutte') - 0.05 - via2).toFixed(3) : null, // e prima «Tutte…», quando lo dice
    ordinano: SENZA_VIA3 ? +(quando('ti ordinano') - 0.05 - t0[AGGANCI.findIndex(([id]) => id === 'via4')]).toFixed(3) : null,
    entrare: (!SOLO_SCRITTO && parla('Quanto')) ? +(quando('Entrare') - 0.05 - t0[iZ]).toFixed(3) : null, // «Quanto costa?» prima, il «0 €» sulla risposta
    tu: parla('Sei tu') ? +(quando('Sei tu') - 0.05 - t0[iV]).toFixed(3) : null,
    pagina: parla('la pagina') ? +(quando('la pagina') - 0.25 - t0[AGGANCI.findIndex(([id]) => id === 'pagina')]).toFixed(3) : null }; // «La pagina la scriviamo noi.» quando la voce lo dice, non mezzo secondo prima (giudice 6/12 23:10); 7/12 13:45 (collaudo della versione 15): parte 0,25 s prima di «la pagina» ed entra in 0,2 s, così resta intera più di 1,3 s // «Sei tu.» sotto «Quella accesa?»
  // i silenzi dove la musica scende: il secondo del «mese vuoto» (−16 dB) e la pausa prima di «Sei tu» (−10 dB, giudice 6/12 sera)
  SILENZIO = [];
  { const i = AGGANCI.findIndex(([id]) => id === 'mesevuoto'); if (B.some((b) => b.scritta && b.testo.startsWith('Arriva'))) SILENZIO.push([t0[i], t0[i + 1], 0.84]); }
  if (parla('Sei tu') && parla('Quella')) {
    SILENZIO.push([fineDi('Quella') + 0.05, fineDi('Sei tu') + 0.05, 0.68]); // 6/12 notte: la musica resta giù anche sotto «tu», che stava 1 dB sopra il fondo (giudice 23:10)
    // 6/12 notte, Nicola: «è brutto quel fascio di luce che copre la vetrina»: tolto il bagliore su «Sei tu», e con lui il suo «clac»
  }
  // 7/12 00:05, collaudo della versione 8: la chiamata finale «Scrivici una parola sola: ENTRO» era la frase meno sopra la musica
  // (+8,4 dB contro +11,3 della frase mediana). Sotto la chiamata la musica resta 3 dB giù: dopo «Sei tu» risale solo fin lì,
  // e torna piena sul cartello. Le due discese si sommano: dopo «tu» la musica passa da −7,6 a −3 dB senza gradini.
  if (parla('Scrivici')) SILENZIO.push([parla('Sei tu') ? fineDi('Sei tu') + 0.05 : quando('Scrivici') - 0.25, fineDi('Scrivici'), 0.3]);
  piano = await page.evaluate(([n, a, l, k]) => window.versione(n, a, l, k), [VERSIONE, durate, luciVia2, tempi]);
  console.log('voce parlata: inquadrature', durate, 'luci via2', luciVia2);
}
// ——— Spot B e C: la stessa regola dello spot A (ogni inquadratura parte 0,1 s prima della sua frase), senza i casi speciali della via che si spegne ———
if (PARLATO && SPOT) {
  const B = JSON.parse(readFileSync(join(dirname(FILE.intera), 'battute.json'), 'utf8')).battute;
  const quando = (chi) => { for (const b of B) { if (b.punti && chi in b.punti) return b.punti[chi]; if (b.testo.startsWith(chi)) return b.t; } throw new Error('Nella voce parlata manca: ' + chi + ' (i punti dentro una frase vanno nel copione, campo "punti", poi parlato.py e ritocca-voce.py)'); };
  const fineDi = (chi) => { const b = B.find((x) => x.testo.startsWith(chi)); if (!b) throw new Error('Nella voce parlata manca: ' + chi); return b.fine; };
  const AGG = {
    B: [['b_serranda', null], ['b_divano', 'Dal divano'], ['b_prepari', 'Lo prepari'], ['b_riapri', 'quando riapri'], ['b_portiamo', 'Glielo'], ['b_chiusa', 'Hai venduto'],
      ['b_dieci', 'Su quell'], ['b_nonvendi', 'Se non vendi'], ['b_pagina', 'La tua pagina'], ['b_clienti', 'I clienti'], ['b_chat', 'Scrivici']],
    C: [['c_spesa', null], ['c_prodotti', 'Il pane'], ['c_botteghe', 'Può prenderli'], ['c_prepari', 'Tu prepari', -0.2], ['c_portiamo', 'noi portiamo'], ['c_bottega', 'In quell'],
      ['c_zero', 'Entrare'], ['c_dieci', 'Se vendi'], ['c_clienti', 'I clienti'], ['c_chat', 'Scrivici']],
  }[SPOT];
  const fr = (x) => Math.round(x * FPS) / FPS;
  const t0 = AGG.map(([, chi, anticipo]) => fr(chi ? quando(chi) + (anticipo ?? -0.1) : 0));
  // il cartello resta 2,3 s dopo l'ultima parola, come nello spot A: a video muto è l'unico punto dove si vede cosa fare
  const fine = fr(B[B.length - 1].fine + 2.3);
  const durate = Object.fromEntries(AGG.map(([id], i) => [id, +((i + 1 < t0.length ? t0[i + 1] : fine) - t0[i]).toFixed(4)]));
  for (const [id, d] of Object.entries(durate)) if (d < 0.6) throw new Error(`L'inquadratura ${id} durerebbe ${d} s: sotto 0,6 s non si legge niente`);
  const rel = (chi, id, a = 0) => +(quando(chi) + a - t0[AGG.findIndex(([k]) => k === id)]).toFixed(3);
  const tempi = SPOT === 'B'
    ? { signora: rel('una signora', 'b_divano', -0.05), ordina: rel('ordina da te', 'b_divano'), ora: rel('nella fascia', 'b_portiamo'), chiusa: rel('a serranda chiusa', 'b_chiusa', -0.05),
        dieci: rel('il dieci', 'b_dieci', -0.05), foto: rel('con le tue foto', 'b_pagina'), nicola: rel('qui in privato', 'b_chat', -0.1), poi: rel('Poi decidi', 'b_chat', -0.05) }
    : { frutta: rel('la frutta', 'c_prodotti', -0.05), caffe: rel('il caffè', 'c_prodotti', -0.05), vino: rel('il vino', 'c_prodotti', -0.05), ordine: rel('in un ordine solo', 'c_botteghe'),
        bottega: rel('anche tu', 'c_bottega', -0.05), nonvendi: rel('Se non vendi', 'c_zero', -0.05), dieci: rel('il dieci', 'c_dieci', -0.05), suquell: rel('su quell\'ordine', 'c_dieci'),
        nicola: rel('qui in privato', 'c_chat', -0.1), poi: rel('Poi decidi', 'c_chat', -0.05) };
  // sotto la chiamata finale la musica resta 3 dB giù, come nello spot A (la frase meno sopra la musica era proprio quella)
  SILENZIO = [[quando('Scrivici') - 0.25, fineDi('Poi decidi'), 0.3]];
  // 7/12 14:55, collaudo C-1: «Entrare non costa niente» era la frase meno sopra la musica (8,4 dB) e il modello sentiva «Entrare in un costa»: sotto quella frase la musica scende 3 dB
  if (SPOT === 'C') SILENZIO.unshift([quando('Entrare') - 0.25, fineDi('Entrare'), 0.3]);
  piano = await page.evaluate(([n, a, l, k]) => window.versione(n, a, l, k), [VERSIONE, durate, null, tempi]);
  console.log('spot ' + SPOT + ': inquadrature', durate, 'tempi', tempi);
}
if (VOCE) {
  // ogni voce deve finire prima che parta la successiva, con 0,25 s d'aria: se non ci sta, si allungano in proporzione
  // le inquadrature fra il suo aggancio e quello dopo. Mai accorciare e mai accelerare la voce (Nicola: «si mangia le parole»).
  const durataFile = (f) => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString());
  const voci = [...piano.voci].sort((a, b) => a.t - b.t), allunga = {};
  voci.forEach((v, i) => {
    const fine = i + 1 < voci.length ? voci[i + 1].t : piano.durata;
    const aggancio = piano.shots.findLast((s) => s.t0 <= v.t + 1e-6);
    const tratto = piano.shots.filter((s) => s.t0 >= aggancio.t0 - 1e-6 && s.t0 < fine - 1e-6);
    const spazio = fine - v.t, serve = durataFile(FILE[v.file]) + 0.25;
    if (serve > spazio) { const k = (serve - spazio) / tratto.reduce((a, s) => a + s.d, 0); for (const s of tratto) allunga[s.id] = +(s.d * (1 + k)).toFixed(3); }
  });
  if (Object.keys(allunga).length) { piano = await page.evaluate(([n, a]) => window.versione(n, a), [VERSIONE, allunga]); console.log('voce ' + VOCE + ': inquadrature allungate', allunga); }
}
const D = piano.durata;
console.log(`${nome}: ${piano.shots.length} inquadrature, ${D.toFixed(2)} s`);

// controllo clip (versione vera): tutte e 8 devono esserci
const clipDi = (sc) => join(CLIP, sc, 'vincitrice.mp4');
const durClip = {}; // durata di ogni clip: serve anche al filtro di ogni inquadratura (versione 11)
if (VERO) {
  const mancano = SCENE.filter((sc) => !existsSync(clipDi(sc)));
  if (mancano.length) { console.error('Clip mancanti in ' + CLIP + ': ' + mancano.join(', ')); await browser.close(); process.exit(1); }
  for (const sc of SCENE) {
    const r = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height:format=duration', '-of', 'csv=p=0', clipDi(sc)]).toString().trim().split(/\s+/).join(' ');
    console.log(`clip ${sc}: ${r}`);
    durClip[sc] = Number(r.split(/[ ,]/).pop());
  }
  // ogni inquadratura legge da ss a ss + durata × velocità: oltre la fine della clip resta l'ultimo fotogramma fermo
  for (const sh of piano.shots) { const c = SOTTO[sh.id]; const serve = c.ss + sh.d * (c.v || 1);
    if (durClip[c.scena] && serve > durClip[c.scena] - 0.05) console.warn(`  attenzione: ${sh.id} chiede ${serve.toFixed(2)} s di «${c.scena}», che ne ha ${durClip[c.scena].toFixed(2)}: fermo immagine alla fine`); }
}
if (PROVA) {
  for (const s of piano.shots) { await page.evaluate((t) => window.render(t), s.t0 + Math.min(s.d - 0.05, 0.9)); await page.screenshot({ path: join(TMP, `p-${String(piano.shots.indexOf(s) + 1).padStart(2, '0')}.png`), omitBackground: VERO });
    // e una seconda foto alla fine: le scritte che cambiano a metà (il 10%, «restano tuoi», «Ti rispondiamo noi») si vedono solo lì
    await page.evaluate((t) => window.render(t), s.t0 + s.d - 0.1); await page.screenshot({ path: join(TMP, `p-${String(piano.shots.indexOf(s) + 1).padStart(2, '0')}-fine.png`), omitBackground: VERO }); }
  await browser.close(); process.exit(0);
}

// i «clac» che non sono di via2: la vetrina del gancio (via1) e le tre luci che si riaccendono su «MyCity» (via3)
if (VERO) {
  const sh = (id) => piano.shots.find((x) => x.id === id);
  if (sh('via1') && SOTTO.via1.luci === 'gancio') piano.clac.push(+(sh('via1').t0 + GANCIO).toFixed(3)); // il clac sullo spegnimento, non più sulla fine del tremolio
  if (sh('via3') && SOTTO.via3.luci === 'riaccendi') piano.clac.push(...RIACCENDI.map((r) => +(sh('via3').t0 + r).toFixed(3)));
  piano.clac.push(...CLAC_EXTRA);
}

// ——— Audio: voci agganciate alle inquadrature, musica vera sotto (voce 7 dB sopra), un fruscio su ogni taglio ———
const voce = join(TMP, 'voce.wav'), mus = join(TMP, 'musica.wav'), fru = join(TMP, 'fruscii.wav'), mix = join(TMP, 'mix.wav');
{
  const ing = []; const fl = [];
  piano.voci.forEach((v, i) => { ing.push('-i', FILE[v.file]); fl.push(`[${i}:a]aresample=48000,aformat=channel_layouts=stereo,afade=t=in:d=0.02,adelay=${Math.round(v.t * 1000)}:all=1[v${i}]`); }); // 7/12 13:45, collaudo della versione 15 (minore 3): la presa attacca a 0,42 e a ogni giro del video si sentiva un «tic»
  ff(...ing, '-filter_complex', `${fl.join(';')};${piano.voci.map((_, i) => `[v${i}]`).join('')}amix=inputs=${piano.voci.length}:normalize=0:duration=longest,apad=whole_dur=${D}[o]`, '-map', '[o]', '-t', D.toFixed(3), voce);
  // dove la voce deve restare sola la musica scende in 0,2 s e risale in 0,35 s, finendo 0,3 s dopo la fine del tratto (6/12 notte, Nicola: «sbalza da un picco all'altro»: prima risaliva in 0,05 s, un salto di 10 dB proprio su «Scrivici»)
  const giuMusica = SILENZIO && SILENZIO.length ? `,volume='1${SILENZIO.map(([a, b, g]) => `-${g}*clip(min((t-${a.toFixed(3)})/0.2\,(${(b + 0.3).toFixed(3)}-t)/0.35)\,0\,1)`).join('')}':eval=frame` : '';
  // 7/12 14:45, direttore creativo («la musica tagliata» in coda allo spot B): la dissolvenza durava 0,3 s e finiva sull'ultimo istante, ma il video
  // si chiude un fotogramma prima, quindi la musica restava a −34 dB. Ora 0,5 s, finita 0,1 s prima della fine.
  ff('-ss', '6', '-t', D.toFixed(3), '-i', join(STUDIO, 'musica-vera/caldo.mp3'), '-af', `aresample=48000,aformat=channel_layouts=stereo,afade=t=in:d=0.3,afade=t=out:st=${(D - (PARLATO ? 0.6 : 1.0)).toFixed(2)}:d=${PARLATO ? 0.5 : 1.0}${giuMusica}`, mus); // voce parlata: niente coda in dissolvenza, il video riparte netto (giudice 6/12 sera)
  // fruscio: rumore filtrato di 0,14 s che finisce sul taglio e dà l'accento
  const tagli = piano.shots.slice(1).map((s) => s.t0);
  const ing2 = []; const fl2 = [];
  tagli.forEach((t, i) => { ing2.push('-f', 'lavfi', '-t', '0.16', '-i', 'anoisesrc=color=pink:amplitude=0.9:sample_rate=48000:seed=' + (i + 3)); fl2.push(`[${i}:a]highpass=f=700,lowpass=f=7500,aformat=channel_layouts=stereo,afade=t=in:d=0.1,afade=t=out:st=0.1:d=0.06,adelay=${Math.max(0, Math.round((t - 0.12) * 1000))}:all=1[w${i}]`); });
  ff(...ing2, '-filter_complex', `${fl2.join(';')};${tagli.map((_, i) => `[w${i}]`).join('')}amix=inputs=${tagli.length}:normalize=0:duration=longest,apad=whole_dur=${D}[o]`, '-map', '[o]', '-t', D.toFixed(3), fru);
  // «clac» di ogni vetrina che si spegne: un colpo secco (toc grave + scatto), breve
  const cl = piano.clac || [];
  if (cl.length) {
    const i3 = [], f3 = [];
    cl.forEach((t, i) => { i3.push('-f', 'lavfi', '-t', '0.12', '-i', `aevalsrc=sin(2*PI*170*t)*exp(-55*t)*0.9+(random(0)-0.5)*exp(-120*t)*1.2:s=48000:d=0.12`); f3.push(`[${i}:a]aformat=channel_layouts=stereo,adelay=${Math.round(t * 1000)}:all=1[c${i}]`); });
    ff(...i3, '-filter_complex', `${f3.join(';')};${cl.map((_, i) => `[c${i}]`).join('')}amix=inputs=${cl.length}:normalize=0:duration=longest,apad=whole_dur=${D}[o]`, '-map', '[o]', '-t', D.toFixed(3), join(TMP, 'clac.wav'));
  } else ff('-f', 'lavfi', '-t', D.toFixed(3), '-i', 'anullsrc=r=48000:cl=stereo', join(TMP, 'clac.wav'));
  const lv = lufs(voce), lm = lufs(mus), lf = lufs(fru);
  // musica = voce − 7 dB ; fruscii = voce − 13 dB (restano un accento, non un rumore).
  // Voce parlata: musica − 10 e fruscii − 15, perché una voce viva si sente nei respiri e nelle pause, e la musica alta li copre.
  const gm = (lv - (PARLATO ? 10 : 7)) - lm, gf = (lv - (PARLATO ? 15 : 13)) - lf;
  console.log(`LUFS voce ${lv} musica ${lm} fruscii ${lf} → guadagni ${gm.toFixed(1)} / ${gf.toFixed(1)} dB`);
  ff('-i', voce, '-i', mus, '-i', fru, '-i', join(TMP, 'clac.wav'), '-filter_complex', `[0:a]volume=${SENZA_VOCE ? 0 : 1}[v];[1:a]volume=${gm.toFixed(2)}dB[m];[2:a]volume=${gf.toFixed(2)}dB[f];[3:a]volume=${CLAC_DB}dB[c];[v][m][f][c]amix=inputs=4:normalize=0:duration=first[o]`, '-map', '[o]', mix);
}
// loudnorm a due passaggi (−14 LUFS, picco ≤ −1,5 dBTP) e un limitatore di sicurezza a −2 dB (era 0,85 = −1,4: dopo l'AAC il picco vero usciva a −0,5/−0,9 dBTP, 6/12 sera)
const norm = (() => {
  const r = execFileSync('sh', ['-c', `ffmpeg -nostdin -i "${mix}" -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1`]).toString();
  return JSON.parse(r.slice(r.lastIndexOf('{')));
})();
const wav = join(TMP, 'finale.wav');
ff('-i', mix, '-af', `loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=${norm.input_i}:measured_TP=${norm.input_tp}:measured_LRA=${norm.input_lra}:measured_thresh=${norm.input_thresh}:offset=${norm.target_offset}:linear=true,alimiter=limit=0.79:level=false,apad=whole_dur=${D}`, '-ar', '48000', '-t', D.toFixed(3), wav);

// ——— Video: un fotogramma alla volta, ffmpeg li mette insieme (H.264, 30 fps, sotto i 6 MB) ———
let a;
if (!VERO) {
  a = ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(FPS), '-i', '-', '-i', wav, '-map', '0:v', '-map', '1:a',
    '-c:a', 'aac', '-b:a', '128k', '-t', D.toFixed(3), '-c:v', 'libx264', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-crf', '23', '-maxrate', '1800k', '-bufsize', '3600k', '-preset', 'medium', '-movflags', '+faststart', USCITA];
} else {
  // Versione vera: ogni inquadratura = un pezzo di clip (ritaglio verticale, velocità, taglio); sopra, lo strato delle scritte in PNG trasparente.
  const ing = []; const fl = []; const IDX = {};
  SCENE.forEach((sc, i) => { IDX[sc] = i; ing.push('-i', clipDi(sc)); });
  const usati = {}; // clip → [inquadratura, da, a, riuso]: i secondi di clip già usati (versione 13)
  piano.shots.forEach((sh, k) => {
    const c0 = SOTTO[sh.id]; if (!c0) throw new Error('Manca la clip per ' + sh.id);
    // 7/12 notte (versione 11): se l'inquadratura chiede più clip di quella che c'è, la velocità scende quanto basta (fotogrammi fusi) invece di fermare l'ultimo fotogramma
    // versione 12: `fino` = l'ultimo istante buono della clip (serranda: dopo 1,08 s la mano lascia la sbarra), se è prima della fine
    const fine = Math.min(c0.fino ?? Infinity, durClip[c0.scena] ? durClip[c0.scena] - 0.04 : Infinity);
    const vMax = Number.isFinite(fine) ? (fine - c0.ss) / sh.d : Infinity, c = (c0.v || 1) > vMax ? { ...c0, v: +vMax.toFixed(4) } : c0;
    if (c !== c0) console.log(`  ${sh.id}: velocità ${c0.v} → ${c.v}, per non andare oltre ${fine.toFixed(2)} s di clip`);
    // versione 13 (collaudi delle versioni 12 e 13): due inquadrature non usano mai gli stessi secondi della stessa clip, con 0,06 s di margine
    // (due fotogrammi della clip a 32 fps). Chi riusa una clip apposta lo dichiara in tutte e due con `riuso: '<motivo>'`; se no il montaggio si ferma.
    { const da = c.ss, a = c.ss + sh.d * c.v, M = 0.06;
      for (const [id2, d2, a2, r2] of (usati[c.scena] ||= [])) if (da < a2 + M && d2 < a + M && !(c.riuso && r2))
        throw new Error(`${sh.id} e ${id2} usano gli stessi secondi della clip «${c.scena}» (${Math.max(da, d2).toFixed(2)}-${Math.min(a, a2).toFixed(2)} s, margine ${M} s): la stessa scena due volte. Se è voluto, scrivi \`riuso: '<motivo>'\` in tutte e due`);
      usati[c.scena].push([sh.id, da, a, c.riuso]); console.log(`  ${sh.id}: clip «${c.scena}» da ${da.toFixed(2)} a ${a.toFixed(2)} s${c.riuso ? ' (riuso: ' + c.riuso + ')' : ''}`); }
    if (c.v < 0.5) console.warn(`  ⚠️  ${sh.id}: velocità ${c.v}, sotto 0,5: i fotogrammi fusi vanno ricontrollati uno per uno (mani doppie, bordi che si sfaldano)`);
    const z = c.z || 1, px = c.px ?? 0.5, py = c.py ?? 0.5, v = c.v || 1;
    // la scena si ripete (split) perché lo stesso ingresso serve a più inquadrature
    fl.push(`[${IDX[c.scena]}:v]trim=start=${c.ss},setpts=PTS-STARTPTS,tpad=stop_mode=clone:stop_duration=4,setpts=PTS/${v},${v < 0.92 ? 'framerate=fps=' : 'fps='}${FPS},trim=end_frame=${Math.round(sh.d * FPS)},setpts=PTS-STARTPTS,`
      + `scale=${Math.ceil(1080 * z / 2) * 2}:${Math.ceil(1920 * z / 2) * 2}:force_original_aspect_ratio=increase,crop=1080:1920:(iw-1080)*${px}:(ih-1920)*${py},${c.spingi ? spingi(c.spingi) : ''}${c.flip ? 'hflip,' : ''}setsar=1,format=yuv420p${c.caldo ? ',colorbalance=rs=0.10:gs=0.02:bs=-0.12:rm=0.08:bm=-0.10,eq=saturation=1.15' : ''}${c.sera ? sera(c.sera) : ''}${c.ombra ? ombra(c.ombra) : ''}${c.sfuma ? `,gblur=sigma=${c.sfuma}` : ''}${c.luci ? luciPortico(k, c, c.luci, LUCI2 || piano.clac.slice(0, 4).map((t) => +(t - sh.t0).toFixed(3))) : ''}${c.sfoca ? sfoca(k, c.sfoca) : ''}${c.vicino ? vicino(c.vicino) : ''}[s${k}]`);
  });
  // ogni ingresso è usato più volte: lo si moltiplica con split
  const usi = SCENE.map((sc) => piano.shots.filter((x) => SOTTO[x.id].scena === sc).length);
  // una scena che questa versione non usa (la parlata salta «gennaio») resta fuori dal grafo: split=0 ffmpeg lo rifiuta (uscita 222)
  const pre = SCENE.map((sc, i) => `[${i}:v]split=${usi[i]}${Array.from({ length: usi[i] }, (_, j) => `[i${i}_${j}]`).join('')}`).filter((_, i) => usi[i] > 0);
  const cont = SCENE.map(() => 0);
  const fl2 = fl.map((riga, k) => { const sc = SOTTO[piano.shots[k].id].scena; const i = IDX[sc]; return riga.replace(`[${i}:v]`, `[i${i}_${cont[i]++}]`); });
  // Due passaggi (5/12/2026): prima le clip in un file di lavoro, poi le scritte sopra. In un passaggio solo, con le maschere delle luci
  // il grafo va a 3-4 fotogrammi al secondo, i PNG delle scritte arrivano più in fretta, ffmpeg li tiene tutti in memoria e muore (EPIPE, nessun messaggio).
  const grafo = [...pre, ...fl2, `${piano.shots.map((_, k) => `[s${k}]`).join('')}concat=n=${piano.shots.length}:v=1:a=0,settb=1/${FPS},setpts=N/${FPS}/TB,format=yuv420p[bg]`].join(';');
  writeFileSync(join(TMP, 'grafo.txt'), grafo);
  const sfondo = join(TMP, 'sfondo.mp4');
  console.log('clip: primo passaggio (qualche minuto)…');
  ff(...ing, '-filter_complex_script', join(TMP, 'grafo.txt'), '-map', '[bg]', '-t', D.toFixed(3), '-c:v', 'libx264', '-crf', '12', '-preset', 'veryfast', sfondo);
  a = ['-y', '-loglevel', 'error', '-i', sfondo, '-f', 'image2pipe', '-c:v', 'png', '-framerate', String(FPS), '-i', '-', '-i', wav, '-filter_complex', '[0:v][1:v]overlay=0:0:format=auto:shortest=1,format=yuv420p[o];[2:a]apad[a]', '-map', '[o]', '-map', '[a]', // 7/12 16:00, ricontrollo C-2: l'audio finiva 33 ms prima del video; col silenzio in coda arriva all'ultimo fotogramma
   
    '-c:a', 'aac', '-b:a', '128k', '-t', D.toFixed(3), '-r', String(FPS), '-c:v', 'libx264', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-crf', '21', '-maxrate', '4500k', '-bufsize', '9000k', '-preset', 'medium', '-movflags', '+faststart', USCITA];
}
const enc = spawn('ffmpeg', a, { stdio: ['pipe', 'inherit', 'inherit'] });
const fatto = new Promise((r, j) => enc.on('close', (c) => (c === 0 ? r() : j(new Error('ffmpeg ' + c)))));
const n = Math.round(D * FPS);
for (let i = 0; i < n; i++) {
  await page.evaluate((t) => window.render(t), i / FPS + 0.002); // 2 ms dentro il fotogramma: le durate arrotondate non fanno slittare un cambio di scritta
  const buf = VERO ? await page.screenshot({ type: 'png', omitBackground: true }) : await page.screenshot({ type: 'jpeg', quality: 92 });
  if (!enc.stdin.write(buf)) await new Promise((r) => enc.stdin.once('drain', r));
}
enc.stdin.end(); await fatto; await browser.close();
// Il picco vero si misura sul file finito: l'AAC sposta i picchi oltre quello che il limitatore vedeva (6/12 sera: −0,5 e −0,7 dBTP
// col limitatore a −1,4 e a −2 dB). Se passa −1,2 dBTP si abbassa solo l'audio della differenza, il video si copia com'è.
// 7/12 00:15, collaudo della versione 9: dopo l'abbassamento il picco non si rimisurava, e la seconda codifica lo lasciava a
// −1,03 dBTP (0,03 dB dal limite). Provato a rimisurare e riabbassare in giro: NON va, perché l'AAC sposta il picco a caso
// (abbassando di 0,4 dB il picco è SALITO da −1,0 a −0,7 dBTP, e al secondo giro il video è finito a −15,8 LUFS, fuori misura).
// Quindi: un solo abbassamento verso −1,5, poi si rimisura; se il picco è ancora sopra −1 il montaggio si ferma e lo dice.
// La cura vera è a monte: il picco era il «clac» della prima luce (CLAC_DB), non la voce.
{
  const picco = (f) => { const r = execFileSync('sh', ['-c', `ffmpeg -nostdin -i "${f}" -map 0:a -af ebur128=peak=true -f null - 2>&1`]).toString();
    return Number((/Peak:\s*(-?[\d.]+) dBFS\s*$/m.exec(r.slice(r.lastIndexOf('True peak'))) || [])[1]); };
  const tp = picco(USCITA);
  if (Number.isFinite(tp) && tp > -1.2) {
    const giu = (tp + 1.5).toFixed(2), tmp = USCITA.replace(/\.mp4$/, '-tp.mp4');
    ff('-i', USCITA, '-map', '0', '-c:v', 'copy', '-af', `volume=-${giu}dB`, '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', tmp);
    renameSync(tmp, USCITA);
    const dopo = picco(USCITA);
    console.log(`picco vero ${tp} dBTP dopo l'AAC: audio abbassato di ${giu} dB, ora ${dopo} dBTP`);
    if (dopo > -1) throw new Error(`picco vero ${dopo} dBTP anche dopo l'abbassamento: abbassa il suono che lo fa (di solito CLAC_DB), non tutto il video`);
  }
}
rmSync(TMP, { recursive: true, force: true });
console.log('fatto →', USCITA);
