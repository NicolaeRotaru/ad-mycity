#!/usr/bin/env node
// Controllo meccanico di un calendario social (contratto del brief, consegne/social/BRIEF-SOCIAL.md §4).
// Nato il 3/12/2026 per i calendari di gennaio 2027: il generatore dei calendari di dicembre stava in una
// cartella temporanea ed è sparito, quindi i controlli di forma non erano ripetibili.
// Uso: node controlla-calendario.mjs <calendario.json> [--da AAAA-MM-GG --a AAAA-MM-GG] [--campagna mycity-2027-01] [--riserve | --aggiunta]
// Esce 0 se è tutto a posto, 1 se c'è anche un solo errore. Gli avvisi non fanno uscire 1.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { listinoDalRegistro, importiFuoriListino, percentualiFuoriListino, fasciaVecchiaNominata, senzaLimiteNelTesto, numeriNelTesto, PRIMO_MESE_A_META } from '../../cervello/listino-registro.mjs';

// Il canone e la percentuale si leggono dal registro dei fatti, mai scritti qui (terza passata, 06/12/2026: fino
// alla seconda il canone era un 100 fisso). Se il registro non li dà, il controllo è cieco e lo dice: esce 1.
const REGISTRO = fileURLToPath(new URL('../../MyCity-Vault/90-Memoria-AI/registro-fatti.json', import.meta.url));
let LISTINO = null;
try { LISTINO = listinoDalRegistro(JSON.parse(readFileSync(REGISTRO, 'utf8'))); } catch { LISTINO = null; }
const CANONE = LISTINO?.forma ? LISTINO.canone : null;
const COMMISSIONE = LISTINO?.commissione ?? null;

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const file = process.argv[2];
if (!file || file.startsWith('--')) { console.error('uso: node controlla-calendario.mjs <calendario.json> [--da D --a A] [--campagna X] [--riserve]'); process.exit(2); }
// --aggiunta: un calendario che si somma a un altro (la campagna di dicembre sopra il calendario di dicembre): niente controllo «tre storie al giorno»
const riserve = process.argv.includes('--riserve') || process.argv.includes('--aggiunta');
let voci;
try { voci = JSON.parse(readFileSync(file, 'utf8')); } catch (e) { console.error(`JSON non valido: ${e.message}`); process.exit(1); }
if (!Array.isArray(voci)) { console.error('il calendario deve essere un array'); process.exit(1); }

const errori = [], avvisi = [];
const err = (id, m) => errori.push(`${id}: ${m}`), avv = (id, m) => avvisi.push(`${id}: ${m}`);
if (CANONE == null || COMMISSIONE == null) err('registro', `dal registro dei fatti non escono il canone dell'abbonamento o la percentuale (pricing.abbonamento, sdg.abbonamenti, pricing.commissione): il controllo dei prezzi sarebbe cieco${LISTINO?.problemi?.length ? `. Dal registro: ${LISTINO.problemi.map((p) => p.messaggio).join('; ')}` : ''}`);
// «Illimitato» si giudica solo nelle frasi che parlano del listino dei servizi (cervello/listino-registro.mjs,
// senzaLimiteNelListino): «Ritiro gratis» o «stare su MyCity è gratis» parlano d'altro, e lì «senza limiti» può essere
// giusto. Dal 06/12/2026 la regola vale per tutti e due i livelli: anche l'abbonamento ha un limite al mese.
const parole = (s) => String(s || '').trim().split(/\s+/).filter(Boolean).length;
// Il pezzo come lo legge chi lo guarda, a blocchi (collaudo del 06/12/2026, G4 e G5): il titolo di una slide insieme
// al suo testo, le scene di un reel una dopo l'altra, così «Abbonamento · 100 € al mese» sopra «Tutto illimitato» è
// una promessa dell'abbonamento anche se il testo non lo nomina. Ogni pezzo chiude la sua frase. Le opzioni di un quiz
// restano blocchi a parte: «Illimitate» fra le risposte sbagliate non è una promessa.
const chiusa = (s) => { const t = String(s ?? '').trim(); return !t || /[.!?…:]$/.test(t) ? t : `${t}.`; };
const blocchiDelPezzo = (v) => [
  chiusa(v.gancio),
  ...(v.slide || []).map((x) => [chiusa(x.titolo), chiusa(x.testo)].filter(Boolean).join('\n')),
  (v.scene || []).flatMap((x) => [chiusa(x.testo), chiusa(x.sotto)]).filter(Boolean).join('\n'),
  v.storia ? chiusa(v.storia.testo) : '', v.storia ? chiusa(v.storia.adesivo_testo) : '', ...((v.storia && v.storia.opzioni) || []).map(chiusa),
  v.didascalia, v.testo_tiktok, v.primo_commento, v.titolo,
].filter(Boolean).join('\n\n');
const SCHERMO_VIETATO = /\[DA VALIDARE\]|\{\{|\}\}|TODO|XXX/;
const CARTA = /carta di credito|con la carta|paghi con carta|pagamento con carta|bancomat/i;
const AI_SDG = /\bAI\b|\bA\.I\.|intelligenza artificiale|\bIA\b/;
const NOMI_SDG = /tropico|ora del gusto|pane quotidiano|ragazzetta|dolce dispensa|frolla couture/i;
// 05/12/2026: listino nuovo (pricing.abbonamento): versione gratis e un abbonamento solo, col canone del registro. I canoni vecchi (50, 150, 200, 300) non passano più.
const PREZZI_OK = new Set(['1', '3', '4', '5', '6', '10', ...(CANONE == null ? [] : [String(CANONE)])]); // consegna 3 € +1 € a negozio, soglia 10 €, il canone
// Collaudo del 05/12/2026: il prezzo col simbolo davanti («€ 300», «€300») e quello scritto alla buona («100 € al
// giorno», «il primo mese 50») passavano. La regola comune sta in cervello/listino-registro.mjs (la stessa della
// proposta e del foglio della visita); il canone è quello del registro, come in PREZZI_OK. Le frasi della consegna hanno i loro
// prezzi (3 €, 1 € a negozio, soglia 10 €), che PREZZI_OK già ammette: non si leggono come canoni.
const IMPORTO = /(?<![\d.,])(?:€\s?(\d+(?:[.,]\d+)?)|(\d+(?:[.,]\d+)?)\s?(?:€|euro\b))/gi;
const CONSEGNA = /consegn|ritir|soglia|spesa minima|negozio in più|negozi in più/i;
const ORE_STORIE = { 1: '08:00', 2: '13:00', 3: '20:30' };

const ids = new Set();
const perGiorno = new Map();
const da = arg('--da'), a = arg('--a'), campagna = arg('--campagna');
const marchi = new Set(voci.map((v) => v.marchio));
if (marchi.size !== 1) err('calendario', `marchi diversi nello stesso file: ${[...marchi].join(', ')}`);

for (const v of voci) {
  const id = v.id || '(senza id)';
  if (ids.has(id)) err(id, 'id doppio'); ids.add(id);
  for (const k of ['id', 'marchio', 'giorno', 'ora', 'formato', 'canali', 'pilastro', 'obiettivo', 'titolo', 'gancio', 'stato']) if (v[k] === undefined || v[k] === '') err(id, `manca il campo ${k}`);
  const pre = v.marchio === 'mycity' ? 'mc' : 'sdg';
  const re = new RegExp(`^${pre}-${v.giorno}-(feed|virale|campagna|storia-[1-4])$`);
  if (!re.test(id)) err(id, `id fuori forma (atteso ${pre}-${v.giorno}-feed|virale|campagna|storia-N)`);
  if (da && v.giorno < da) err(id, `giorno ${v.giorno} prima di ${da}`);
  if (a && v.giorno > a) err(id, `giorno ${v.giorno} dopo ${a}`);
  if (!/^\d{2}:\d{2}$/.test(v.ora || '')) err(id, `ora fuori forma: ${v.ora}`);
  if (v.stato !== 'da_approvare') err(id, `stato ${v.stato}: deve essere da_approvare`);
  if (!['reel', 'carosello', 'post', 'storia'].includes(v.formato)) err(id, `formato sconosciuto: ${v.formato}`);
  if (parole(v.gancio) > 8 && v.formato !== 'storia') err(id, `gancio di ${parole(v.gancio)} parole (max 8)`);
  const g = perGiorno.get(v.giorno) || { feed: 0, storie: [] }; perGiorno.set(v.giorno, g);

  // testi che finiscono a schermo
  const schermo = [v.gancio];
  if (v.formato === 'reel') {
    const sc = v.scene || [];
    if (sc.length < 5 || sc.length > 9) err(id, `${sc.length} scene (servono 5-9)`);
    const tot = sc.reduce((s, x) => s + (Number(x.durata) || 0), 0);
    if (tot < 9 || tot > 30) err(id, `durata totale ${tot.toFixed(1)} s (serve 9-30)`);
    sc.forEach((x, k) => {
      if (!x.testo) err(id, `scena ${k + 1} senza testo`);
      schermo.push(x.testo, x.sotto);
      if (x.voce) {
        if (parole(x.voce) > 16) err(id, `scena ${k + 1}: voce di ${parole(x.voce)} parole (max 16)`);
        const cps = x.voce.length / (Number(x.durata) || 1);
        if (cps > 18) avv(id, `scena ${k + 1}: voce veloce (${cps.toFixed(1)} caratteri al secondo, meglio sotto 17)`);
      }
      if (x.via && x.foto) err(id, `scena ${k + 1}: col disegno della via accesa la foto va a null`);
      if (x.via && !(Number.isInteger(x.via.accese) && x.via.accese >= 0 && x.via.accese <= 6)) err(id, `scena ${k + 1}: via.accese deve essere un intero da 0 a 6`);
    });
    if (sc.some((x) => x.voce) && !sc.every((x) => x.voce !== undefined)) avv(id, 'reel con voce: ogni scena dovrebbe dire se è parlata (voce o null)');
    g.feed++;
  } else if (v.formato === 'carosello' || v.formato === 'post') {
    const sl = v.slide || [];
    if (v.formato === 'carosello' && (sl.length < 5 || sl.length > 8)) err(id, `${sl.length} slide (servono 5-8)`);
    if (v.formato === 'post' && sl.length !== 1) err(id, `un post ha una slide sola, qui ${sl.length}`);
    sl.forEach((x) => schermo.push(x.titolo, x.testo));
    g.feed++;
  } else if (v.formato === 'storia') {
    if (!v.storia || !v.storia.testo) err(id, 'storia senza testo');
    else {
      schermo.push(v.storia.testo, v.storia.adesivo_testo, ...(v.storia.opzioni || []));
      if (!['sondaggio', 'domanda', 'quiz', 'link', 'conto-alla-rovescia', 'nessuno'].includes(v.storia.adesivo)) err(id, `adesivo sconosciuto: ${v.storia.adesivo}`);
      if (['sondaggio', 'quiz'].includes(v.storia.adesivo) && !(v.storia.opzioni || []).length) err(id, `${v.storia.adesivo} senza opzioni`);
    }
    const n = Number(id.slice(-1));
    if (ORE_STORIE[n] && v.ora !== ORE_STORIE[n]) err(id, `la storia ${n} esce alle ${ORE_STORIE[n]}, non alle ${v.ora}`);
    g.storie.push(n);
  }
  if (v.formato !== 'storia') {
    if (!v.didascalia) err(id, 'manca la didascalia');
    if (!v.testo_tiktok && (v.canali || []).includes('tiktok')) err(id, 'manca il testo per TikTok');
    if (!/piacenza/i.test(`${v.didascalia} ${v.testo_tiktok}`)) avv(id, 'didascalia e TikTok senza la parola «Piacenza» (serve alla ricerca e a «Nelle vicinanze»)');
  }
  const tuttoTesto = [...schermo, v.didascalia, v.testo_tiktok, v.primo_commento, v.titolo].filter(Boolean).join(' \n ');
  for (const s of schermo) if (s && SCHERMO_VIETATO.test(String(s))) err(id, `segnaposto a schermo: «${s}»`);
  if ((v.hashtag || []).length > 5) err(id, `${v.hashtag.length} hashtag (max 5)`);
  if (CARTA.test(tuttoTesto)) err(id, 'promette il pagamento con carta (la carta è spenta)');
  for (const m of tuttoTesto.matchAll(IMPORTO)) if (!PREZZI_OK.has((m[1] ?? m[2]).replace(',', '.').replace(/\.0+$/, ''))) err(id, `prezzo non del listino dei servizi: «${m[0]}» (niente prezzi di prodotti)`);
  // Frase per frase, e ogni testo a schermo da solo: le opzioni di un quiz («Primo mese?» · «Gratis» · «La metà»)
  // sono pezzi diversi, e non fanno una frase sul primo mese a metà.
  for (const frase of tuttoTesto.split(/(?<=[.!?])\s+|\n/)) {
    if (PRIMO_MESE_A_META.test(frase)) err(id, `primo mese a metà: «${frase.match(PRIMO_MESE_A_META)[0]}» (dal 05/12/2026 il primo mese dell’abbonamento è gratis, pricing.abbonamento)`);
    // Terza passata (06/12/2026, nuovo 5 e 6 del secondo collaudo): la percentuale sul venduto è quella del registro.
    for (const x of percentualiFuoriListino(frase, COMMISSIONE)) err(id, `percentuale sbagliata: «${x.importo}» (${x.perche})`);
    if (CONSEGNA.test(frase)) continue;
    for (const x of importiFuoriListino(frase, CANONE)) err(id, `prezzo non del listino dei servizi: «${x.importo}» (${x.perche})`);
  }
  // Tabella dei limiti (06/12/2026 alle 23:05): nessuno dei due livelli ha niente «illimitato» o «infinito», e i numeri
  // dei limiti sono quelli del registro (un numero detto al giorno o a settimana si porta al mese). Fino a quel giorno
  // la regola guardava solo la versione gratis, e «o tutto illimitato a 100 €» passava. Si legge il pezzo a blocchi.
  const pezzo = blocchiDelPezzo(v);
  for (const x of senzaLimiteNelTesto(pezzo)) err(id, `${x.livello === 'gratis' ? 'la versione gratis' : 'l’abbonamento'} ha un limite al mese (pricing.abbonamento, tabella del 06/12/2026): «${x.parola}» in «${x.parte}»`);
  if (LISTINO?.limiti) for (const x of numeriNelTesto(pezzo, LISTINO)) err(id, `«${x.detto}» ${x.livello === 'gratis' ? 'con la versione gratis' : 'con l’abbonamento'}, ${x.perche} (pricing.abbonamento, tabella del 06/12/2026)`);
  // Le fasce anche senza articolo: «la fascia Business», «l'abbonamento Premium», «Premium a 300 al mese».
  const fascia = fasciaVecchiaNominata(tuttoTesto);
  if (fascia) err(id, `fascia di prima: «${fascia}» (dal 05/12/2026 ci sono la versione gratis e l’abbonamento, le tre fasce non si vendono più)`);
  if (/scattiDG/i.test(tuttoTesto)) err(id, 'scattiDG: dal 05/12/2026 l’agenzia si chiama SDG (agenzia.nome)');
  if (v.marchio === 'sdg') {
    if (AI_SDG.test(tuttoTesto)) err(id, 'SDG non parla di «AI»');
    if (NOMI_SDG.test(tuttoTesto)) err(id, 'SDG non nomina clienti o negozi veri');
    if (/il tuo negozio/i.test(tuttoTesto)) err(id, 'SDG dice «la tua attività», non «il tuo negozio»');
  }
  // foto
  const idFoto = new Set((v.foto_ai || []).map((f) => f.id));
  for (const f of v.foto_ai || []) {
    if (!/no text/i.test(f.prompt || '')) err(id, `foto ${f.id}: il prompt deve dire «no text, no logos, no readable signs»`);
    if (!/no (identifiable|recognizable) faces|no people|from behind|seen from behind|hands only|no faces/i.test(f.prompt || '')) avv(id, `foto ${f.id}: il prompt non esclude i volti riconoscibili`);
  }
  const usate = [...(v.scene || []).map((x) => x.foto), ...(v.slide || []).map((x) => x.foto), v.storia && v.storia.foto].filter(Boolean);
  for (const u of usate) if (!idFoto.has(u)) err(id, `usa la foto ${u} ma non c'è in foto_ai`);
  // Collaudo del 3/12/2026 (R1-R3): ogni vetrina accesa nel disegno della via è una bottega vera che ha detto sì.
  // Un numero > 0 che non sia un «esempio» dichiarato deve portare la nota che obbliga a rimettere il numero vero.
  const vie = [...(v.scene || []), ...(v.slide || []), v.storia || {}].map((x) => x && x.via).filter(Boolean);
  const accese = vie.filter((w) => (w.accese || 0) > 0 && !w.esempio);
  if (accese.length && !(v.da_confermare || []).some((d) => /via\.accese/.test(String(d)))) err(id, `il disegno della via accende ${accese.map((w) => w.accese).join(', ')} vetrine senza la nota «via.accese» in da_confermare (numero vero alla data, o esempio dichiarato)`);
  if (idFoto.size && v.etichetta_ai !== true) err(id, 'ha foto AI: etichetta_ai deve essere true');
  // link
  if (v.link) {
    const u = (() => { try { return new URL(v.link); } catch { return null; } })();
    if (!u) err(id, `link non valido: ${v.link}`);
    else {
      const p = u.searchParams;
      if (!['instagram', 'facebook', 'tiktok'].includes(p.get('utm_source'))) err(id, 'utm_source deve essere instagram, facebook o tiktok');
      if (p.get('utm_medium') !== 'social') err(id, 'utm_medium deve essere social');
      if (campagna && p.get('utm_campaign') !== campagna) err(id, `utm_campaign ${p.get('utm_campaign')} (atteso ${campagna})`);
      if (p.get('utm_content') !== v.id) err(id, `utm_content ${p.get('utm_content')} (atteso ${v.id})`);
    }
  }
}
if (!riserve) for (const [giorno, g] of [...perGiorno].sort()) {
  if (g.feed !== 1) err(giorno, `${g.feed} pezzi nel feed (serve 1)`);
  const s = g.storie.sort().join(',');
  if (s !== '1,2,3') err(giorno, `storie ${s || 'nessuna'} (servono 1, 2 e 3)`);
}
if (!riserve && da && a) {
  for (let d = new Date(da + 'T12:00:00Z'); d <= new Date(a + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + 1)) {
    const k = d.toISOString().slice(0, 10);
    if (!perGiorno.has(k)) err(k, 'giorno senza contenuti');
  }
}
const eroi = voci.filter((v) => v.formato === 'reel' && (v.scene || []).some((x) => x.voce)).length;
console.log(`${file}: ${voci.length} voci, ${perGiorno.size} giorni, ${eroi} reel con voce`);
for (const x of avvisi) console.log(`  avviso · ${x}`);
for (const x of errori) console.log(`  ERRORE · ${x}`);
console.log(errori.length ? `ROSSO: ${errori.length} errori` : 'VERDE');
process.exit(errori.length ? 1 : 0);
