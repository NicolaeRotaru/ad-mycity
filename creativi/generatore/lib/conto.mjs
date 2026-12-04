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
  ingrandimento: 312, // SeedVR2 3B fino a 1080p, una clip (misura di altri su 5090, non nostra)
  preparazione: 600, // installare ComfyUI e i nodi, caricare i modelli in memoria
};
export const SCHEDA_TIPO = { prezzoOra: 0.45, prezzoGb: 0.006, mbAlSecondo: 200 }; // RTX 5090; il traffico va da 0 a 0,012 $/GB

/**
 * @param {{clipVeloci:number, clipPiene:number, immagini:number, ingrandimenti:number, gb:number}} lavoro
 * @param {{prezzoOra?:number, prezzoGb?:number, mbAlSecondo?:number}} [scheda]
 */
export function preventivo(lavoro, scheda = {}) {
  const s = { ...SCHEDA_TIPO, ...scheda };
  const secGenera = lavoro.clipVeloci * (SECONDI_STIMATI.clipVeloce + SECONDI_STIMATI.rife)
    + lavoro.clipPiene * (SECONDI_STIMATI.clipPiena + SECONDI_STIMATI.rife)
    + lavoro.immagini * SECONDI_STIMATI.immagine
    + lavoro.ingrandimenti * SECONDI_STIMATI.ingrandimento;
  const secScarica = (lavoro.gb * 1024) / s.mbAlSecondo;
  const secTotali = SECONDI_STIMATI.preparazione + secScarica + secGenera;
  const costoOre = (secTotali / 3600) * s.prezzoOra;
  const costoTraffico = lavoro.gb * s.prezzoGb;
  const r = (x) => Math.round(x * 100) / 100;
  return {
    minuti: Math.round(secTotali / 60),
    minutiGenerazione: Math.round(secGenera / 60),
    costoOre: r(costoOre),
    costoTraffico: r(costoTraffico),
    totale: r(costoOre + costoTraffico),
    stima: true,
    nota: 'stima: i secondi per pezzo non sono ancora misurati su questa catena; il traffico dipende dalla scheda scelta',
  };
}

/** Ferma tutto se il preventivo supera il tetto firmato. */
export function controllaTetto(prev, tetto) {
  if (!(tetto > 0)) return 'manca il tetto in dollari: nessuna scheda si accende senza un tetto firmato da Nicola';
  if (prev.totale > tetto) return `il preventivo (${prev.totale} $) supera il tetto (${tetto} $): togli varianti o scene, o chiedi un tetto nuovo`;
  return null;
}
