// Dal piano al lavoro della scheda: i grafi già pronti, i modelli da scaricare, i semi delle varianti e il preventivo.
// La scheda non decide niente: esegue lavoro.json, giudica le varianti con giudice.py e rifinisce le vincitrici.
import { createHash } from 'node:crypto';
import { basename, extname } from 'node:path';
import { grafoClip, grafoImmagine, fotogrammiWan, NEGATIVO_WAN } from './comfy.mjs';
import { promptScena } from './piano.mjs';
import { modelliPer, PROGRAMMI } from './modelli.mjs';
import { preventivo, SECONDI_STIMATI, FOTOGRAMMI_RIFERIMENTO, SCHEDA_TIPO } from './conto.mjs';

// Il seme di una variante dipende solo da piano, scena e numero: rifare lo stesso lavoro dà le stesse clip.
export function seme(id, scena, variante) {
  return parseInt(createHash('sha256').update(`${id}/${scena}/${variante}`).digest('hex').slice(0, 12), 16);
}

/**
 * @param {object} piano  il piano già controllato
 * @param {object} [o]
 * @param {number} [o.larghezza=720] @param {number} [o.altezza=1280]  la generazione; la rifinitura porta a 1080×1920
 * @param {number} [o.tetto]  il tetto firmato in dollari
 * @param {object} [o.scheda] prezzi della scheda per il preventivo
 */
export function preparaLavoro(piano, o = {}) {
  const W = o.larghezza ?? 720, H = o.altezza ?? 1280;
  const varianti = Math.max(1, Math.min(6, piano.varianti ?? 3));
  const immagini = [], clip = [], clipPiene = [], ingressi = [];
  let pesoVeloci = 0, pesoPiene = 0, pesoIngrandimenti = 0; // in clip da 81 fotogrammi, per il preventivo
  const generate = piano.scene.filter((s) => s.tipo === 'genera');

  for (const s of generate) {
    const pr = promptScena(s, { negativoWan: NEGATIVO_WAN });
    let inizio;
    if (s.immagine) {
      inizio = `${piano.id}_${s.id}_inizio${extname(s.immagine) || '.png'}`;
      ingressi.push({ da: s.immagine, come: inizio });
    } else {
      inizio = `${piano.id}_${s.id}_inizio.png`;
      immagini.push({ scena: s.id, come: inizio, prefisso: `gen/${piano.id}_${s.id}_chiave`,
        grafo: grafoImmagine({ positivo: pr.immagine, negativo: pr.negativoImmagine, larghezza: W, altezza: H, seme: seme(piano.id, s.id, 'chiave'), prefisso: `gen/${piano.id}_${s.id}_chiave` }) });
    }
    let fine = null;
    if (s.immagine_fine) {
      fine = `${piano.id}_${s.id}_fine${extname(s.immagine_fine) || '.png'}`;
      ingressi.push({ da: s.immagine_fine, come: fine });
    }
    // Si genera un secondo in più della scena (almeno 3,4 s, cioè 53 fotogrammi): il montaggio ne usa l'inizio, e la
    // clip deriva soprattutto in coda. Il giudice guarda solo il pezzo che va nel reel.
    const fotogrammi = fotogrammiWan(Math.max(3.4, s.secondi + 1));
    const peso = fotogrammi / FOTOGRAMMI_RIFERIMENTO;
    pesoVeloci += peso * varianti;
    if (s.eroe === true) pesoPiene += peso;
    pesoIngrandimenti += peso;
    for (let v = 1; v <= varianti; v++) {
      const sm = seme(piano.id, s.id, v);
      const base = { immagine: inizio, immagineFine: fine, positivo: pr.positivo, negativo: pr.negativo, larghezza: W, altezza: H, fotogrammi, seme: sm };
      clip.push({ scena: s.id, variante: v, seme: sm, prefisso: `gen/${piano.id}_${s.id}_v${v}`, grafo: grafoClip({ ...base, veloce: true, prefisso: `gen/${piano.id}_${s.id}_v${v}` }) });
      if (s.eroe === true) clipPiene.push({ scena: s.id, variante: v, seme: sm, prefisso: `gen/${piano.id}_${s.id}_v${v}_piena`, grafo: grafoClip({ ...base, veloce: false, prefisso: `gen/${piano.id}_${s.id}_v${v}_piena` }) });
    }
  }

  const modelli = modelliPer({ clip: generate.length > 0, veloce: true, immagini: immagini.length > 0, rifinitura: generate.length > 0 });
  const prev = preventivo({ clipVeloci: pesoVeloci, clipPiene: pesoPiene, immagini: immagini.length, ingrandimenti: pesoIngrandimenti, gb: modelli.gb }, o.scheda);
  return {
    id: piano.id,
    tetto: o.tetto ?? null,
    // la scheda legge questi per fermarsi in tempo: prezzo per i minuti concessi, preparazione e chiusura fuori orologio
    scheda: { ...SCHEDA_TIPO, ...(o.scheda || {}) },
    orologio: { preparazione_s: SECONDI_STIMATI.preparazione, chiusura_s: SECONDI_STIMATI.chiusura },
    risoluzione_generazione: [W, H],
    risoluzione_finale: [1080, 1920],
    programmi: PROGRAMMI,
    modelli,
    ingressi,
    immagini,
    clip,
    clip_piene: clipPiene,
    giudizio: {
      soglia: 60,
      scene: Object.fromEntries(generate.map((s) => [s.id, { camera: s.camera, persone: s.persone === true, secondi: s.secondi, da: s.da ?? 0 }])),
    },
    ingrandimento: { programma: 'seedvr2', modello: 'seedvr2_ema_3b_fp8_e4m3fn.safetensors', lato_corto: 1080, gruppo: 33 },
    preventivo: prev,
    file_ingressi: ingressi.map((i) => basename(i.come)),
  };
}
