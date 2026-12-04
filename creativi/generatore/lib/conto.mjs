// Il preventivo di un lavoro sulla scheda noleggiata, prima di accenderla.
// Il conto vero su vast.ai ha due voci: le ore di scheda e i GB scaricati. Il 3/12 il download pesava 1,13 $ su 1,17.
// I secondi per pezzo sono STIME finché una prova non li misura: partono dai tempi scritti nei modelli di flusso
// ufficiali (RTX 4090D, 640×640, 81 fotogrammi: 71-108 s con la LoRA a 4 passi, 513-536 s a 20 passi) e si portano a
// 720×1280 (circa 2,7 volte il lavoro) su una RTX 5090 (circa 1,4 volte più veloce). Dopo ogni prova si aggiornano qui.
export const SECONDI_STIMATI = {
  clipVeloce: 175,   // Wan 2.2 A14B, 4 passi + LoRA, 720×1280, 81 fotogrammi
  clipPiena: 1000,   // Wan 2.2 A14B, 20 passi, stessa clip
  rife: 15,          // RIFE ×2 su 81 fotogrammi
  immagine: 45,      // Qwen-Image + Lightning 8 passi, misurato 44-60 s il 3/12 (download escluso)
  giudizio: 10,      // il giudice guarda una clip (OpenCV): 7-8 s su un computer carico, 4/12; si aggiorna alla prima prova pagata
  ingrandimento: 312, // SeedVR2 3B fino a 1080p, una clip (misura di altri su 5090, non nostra)
  preparazione: 600, // installare ComfyUI e i nodi, caricare i modelli in memoria (avvia.sh, fuori dall'orologio di esegui.py)
  chiusura: 300,     // riportare a casa le uscite e spegnere la scheda
};
export const MARGINE_MINUTI = 1.1; // la scheda parte solo se i minuti che il tetto concede sono almeno 1,1 volte quelli stimati (scheda/esegui.py ha lo stesso numero: una prova li confronta)
export const PREZZO_ORA_MIN = 0.05, PREZZO_ORA_MAX = 10; // dollari all'ora: fuori da qui il prezzo scritto è quasi sicuramente sbagliato
export const FOTOGRAMMI_RIFERIMENTO = 81; // i secondi qui sopra sono per una clip di 81 fotogrammi
export const TETTO_MASSIMO = 20; // dollari per una prova: un tetto più alto non passa dal comando, va deciso a parte con Nicola
export const SCHEDA_TIPO = { prezzoOra: 0.45, prezzoGb: 0.006, mbAlSecondo: 200 }; // RTX 5090; il traffico va da 0 a 0,012 $/GB

/**
 * Clip veloci, piene e ingrandimenti si contano in clip da 81 fotogrammi: una clip da 53 vale 53/81. Il lavoro cresce
 * più che in proporzione coi fotogrammi, quindi per le clip più corte la stima sbaglia dalla parte prudente.
 * (Collaudo del 4/12, G6: prima una scena da 8 s costava come una da 2.)
 * @param {{clipVeloci:number, clipPiene:number, immagini:number, ingrandimenti:number, gb:number, giudizi?:number}} lavoro  (`giudizi`: quante clip il giudice guarda, interi, non pesati)
 * @param {{prezzoOra?:number, prezzoGb?:number, mbAlSecondo?:number}} [scheda]
 */
export function preventivo(lavoro, scheda = {}) {
  const s = { ...SCHEDA_TIPO, ...scheda };
  const secGenera = lavoro.clipVeloci * (SECONDI_STIMATI.clipVeloce + SECONDI_STIMATI.rife)
    + lavoro.clipPiene * (SECONDI_STIMATI.clipPiena + SECONDI_STIMATI.rife)
    + lavoro.immagini * SECONDI_STIMATI.immagine
    + lavoro.ingrandimenti * SECONDI_STIMATI.ingrandimento;
  const secScarica = (lavoro.gb * 1000) / s.mbAlSecondo; // gb decimali, mbAlSecondo in MB decimali
  const secGiudizio = (lavoro.giudizi ?? 0) * SECONDI_STIMATI.giudizio; // collaudo bis, S8: il giudizio si paga e prima non era contato
  const secTotali = SECONDI_STIMATI.preparazione + SECONDI_STIMATI.chiusura + secScarica + secGenera + secGiudizio;
  const costoOre = (secTotali / 3600) * s.prezzoOra;
  const costoTraffico = lavoro.gb * s.prezzoGb;
  const r = (x) => Math.round(x * 100) / 100;
  return {
    minuti: Math.round(secTotali / 60),
    minutiGenerazione: Math.round(secGenera / 60),
    minutiEsegui: Math.round((secScarica + secGenera + secGiudizio) / 60), // quelli che girano dentro esegui.py: scarico, generazione e giudizio
    minutiGiudizio: Math.round(secGiudizio / 60),
    costoOre: r(costoOre),
    costoTraffico: r(costoTraffico),
    totale: r(costoOre + costoTraffico),
    stima: true,
    nota: 'stima: i secondi per pezzo non sono ancora misurati su questa catena; il traffico dipende dalla scheda scelta',
  };
}

/** Il tetto scritto da chi lancia: un numero di dollari, anche con la virgola («2,5»). NaN se non è un numero. */
export function leggiTetto(testo) {
  if (testo === undefined || testo === null) return NaN;
  const s = String(testo).trim();
  // solo cifre, con un punto o una virgola: «0x10», «1e3», «Infinity», «+2» non sono un tetto (collaudo bis, S11)
  return /^\d+([.,]\d+)?$/.test(s) ? Number(s.replace(',', '.')) : NaN;
}

/**
 * I minuti che la scheda può girare dentro esegui.py senza superare il tetto: il tetto meno il traffico, diviso il
 * prezzo all'ora, meno la preparazione e la chiusura che girano fuori. È la stessa somma del preventivo letta al
 * contrario: se il preventivo sta sotto il tetto, questi minuti bastano per il lavoro stimato.
 */
export function minutiConcessi(tetto, prezzoOra, costoTraffico = 0) {
  return ((tetto - costoTraffico) / prezzoOra) * 60 - (SECONDI_STIMATI.preparazione + SECONDI_STIMATI.chiusura) / 60;
}

/** Ferma tutto se il preventivo supera il tetto firmato. */
export function controllaTetto(prev, tetto) {
  if (typeof tetto !== 'number' || Number.isNaN(tetto) || tetto <= 0) return 'manca il tetto in dollari (un numero, per esempio 2.5): nessuna scheda si accende senza un tetto firmato da Nicola';
  if (!Number.isFinite(tetto) || tetto > TETTO_MASSIMO) return `il tetto (${tetto} $) è oltre il massimo per una prova (${TETTO_MASSIMO} $): un tetto più alto si decide a parte con Nicola`;
  if (prev.totale > tetto) return `il preventivo (${prev.totale} $) supera il tetto (${tetto} $): togli varianti o scene, o chiedi un tetto nuovo`;
  return null;
}

/** Un prezzo all'ora scritto da chi lancia: finito e plausibile. Ritorna il motivo se non va, altrimenti null (collaudo bis, S3). */
export function controllaPrezzoOra(prezzo) {
  if (typeof prezzo !== 'number' || !Number.isFinite(prezzo)) return 'il prezzo all\'ora della scheda non è un numero: scrivi quello vero, per esempio 0.45';
  if (prezzo < PREZZO_ORA_MIN || prezzo > PREZZO_ORA_MAX) return `il prezzo all'ora (${prezzo} $) è fuori da ${PREZZO_ORA_MIN}-${PREZZO_ORA_MAX} $: controlla di non averlo scritto al minuto o in centesimi`;
  return null;
}

/**
 * Il lavoro stimato ci sta nei minuti che il tetto concede, al prezzo vero della scheda, con un margine? (collaudo bis, S6)
 * Stesso conto di scheda/esegui.py: `minutiEsegui` sono minuti, non dipendono dal prezzo; i minuti concessi sì.
 */
export function controllaMinuti(prev, tetto, prezzoOra) {
  const concessi = minutiConcessi(tetto, prezzoOra, prev.costoTraffico);
  const servono = prev.minutiEsegui * MARGINE_MINUTI;
  if (concessi >= servono) return null;
  const ore = (servono + (SECONDI_STIMATI.preparazione + SECONDI_STIMATI.chiusura) / 60) / 60;
  const tettoMinimo = Math.ceil((prev.costoTraffico + ore * prezzoOra) * 20) / 20;
  return `a ${prezzoOra} $/ora il lavoro stimato chiede ${prev.minutiEsegui} minuti (con il margine ${servono.toFixed(0)}), il tetto di ${tetto} $ ne paga ${concessi.toFixed(0)}: alza il tetto ad almeno ${tettoMinimo.toFixed(2)} $ o togli varianti`;
}
