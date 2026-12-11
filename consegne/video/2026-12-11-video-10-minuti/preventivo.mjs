#!/usr/bin/env node
// Il preventivo di un video AI da 10 minuti, fatto con la STESSA formula del generatore (creativi/generatore/lib/conto.mjs).
// Perché fidarsi di quella formula: sui tre noleggi veri del 6-7/12/2026 ha sbagliato al massimo del 3%
// (prova corta Tropico 0,4523 stimati / 0,4364 reali · reel Tropico 0,9621 / 0,9868 · spot Tropico 0,7725 / 0,754:
// registro-spese.jsonl, campi `stima` e `costo`).
// Questo file NON noleggia niente e NON spende: fa solo il conto.
//
// Uso:  node consegne/video/2026-12-11-video-10-minuti/preventivo.mjs [--prezzo-ora 0.735] [--prezzo-gb 0.00007] [--capitoli 5] [--json]
//
// Le ipotesi sono scritte qui sotto, una per riga, così chi non è d'accordo cambia un numero e rilancia.
import { preventivo } from '../../../creativi/generatore/lib/conto.mjs';
import { modelliPer } from '../../../creativi/generatore/lib/modelli.mjs';
import { fotogrammiWan } from '../../../creativi/generatore/lib/comfy.mjs';

const arg = (nome, base) => { const i = process.argv.indexOf(`--${nome}`); return i > 0 ? Number(process.argv[i + 1]) : base; };

// --- La scheda: RTX PRO 5000 da 48 GB, la stessa dello spot del Tropico (7/12, 0,7496 $/h, riuscito). ---
// Offerte lette su vast.ai l'11/12/2026 alle 15:05: 11 schede libere, da 0,669 a 0,915 $/h. Quella col costo totale più basso
// per il nostro lavoro è a 0,735 $/h con il traffico quasi gratis (0,00007 $/GB). La RTX 5090 da 32 GB non basta: il 5/12 è
// andata in memoria esaurita alla prima immagine (registro-spese, tentativo 4).
const SCHEDA = { prezzoOra: arg('prezzo-ora', 0.735), prezzoGb: arg('prezzo-gb', 0.00007), mbAlSecondo: 200 };

// --- Il video ---
const DURATA_S = 600;              // 10 minuti
const SECONDI_A_SCENA = 3;         // una scena AI dura 2-4 s (oltre deriva: piano.mjs, SECONDI_MAX_GENERATA = 4) → 200 scene
const VARIANTI = 3;                // tre tentativi per scena, il giudice sceglie (lo standard del generatore)
const QUOTA_EROE = 0.10;           // una scena su dieci rifatta col passaggio pieno, quello lento che rende di più
const CAPITOLI = arg('capitoli', 5); // un lavoro per capitolo da 2 minuti, ognuno sulla sua scheda: girano insieme
const PROVA_CORTA = 0.44;          // la prova corta obbligatoria prima di ogni lancio lungo (misurata: 0,36-0,44 $)
const MARGINE_RIFARE_CLIP = 0.5;   // scene da rifare: il 5/12 il giudice ne ha promosse 1 su 8; nel reel del Tropico 2 scene tornate foto ferme, nello spot 1 su 3 tolta
const MARGINE_RIFARE_FOTO = 0.2;

// --- Voce e musica (AI Gateway, prezzi letti l'11/12/2026 15:10) ---
const PAROLE_AL_MINUTO = 145;      // narrazione italiana calma (stima)
const CARATTERI_A_PAROLA = 6.2;    // italiano, spazio compreso (stima)
const VOCE_DOLLARI_A_CARATTERE = 0.00008; // elevenlabs/eleven-v3
const PRESE_VOCE = 3;              // lo standard: letta di fila, più prese, si sceglie la migliore (video-virali §9)
const MUSICA_DOLLARI_AL_SECONDO = 0.0025; // elevenlabs/music-v2.5 (75 s = 0,19 $, come misurato il 2/12)

const scene = DURATA_S / SECONDI_A_SCENA;
const peso = fotogrammiWan(Math.max(3.4, SECONDI_A_SCENA + 1)) / 81; // come lib/lavoro.mjs: si genera un secondo in più

function scenario({ nome, sceneMosse, sceneFoto, descrizione }) {
  const rifareC = 1 + MARGINE_RIFARE_CLIP, rifareF = 1 + MARGINE_RIFARE_FOTO;
  const conClip = sceneMosse > 0;
  const gb = modelliPer({ clip: conClip, veloce: conClip, immagini: true, rifinitura: conClip }).gb;
  // un capitolo: la sua parte di scene, con preparazione, download e chiusura pagati una volta
  const cap = {
    clipVeloci: (sceneMosse * VARIANTI * peso * rifareC) / CAPITOLI,
    clipPiene: (sceneMosse * QUOTA_EROE * peso) / CAPITOLI,
    immagini: ((sceneMosse + sceneFoto) * rifareF) / CAPITOLI,
    ingrandimenti: (sceneMosse * peso * rifareC) / CAPITOLI,
    giudizi: (sceneMosse * VARIANTI * rifareC + sceneMosse * QUOTA_EROE) / CAPITOLI,
    gb,
  };
  const p = preventivo(cap, SCHEDA);
  const schede = p.totale * CAPITOLI;
  const prove = PROVA_CORTA * CAPITOLI;
  const caratteri = (DURATA_S / 60) * PAROLE_AL_MINUTO * CARATTERI_A_PAROLA;
  const voce = caratteri * VOCE_DOLLARI_A_CARATTERE * PRESE_VOCE;
  const musica = DURATA_S * MUSICA_DOLLARI_AL_SECONDO;
  const tot = schede + prove + voce + musica;
  const r = (x) => Math.round(x * 100) / 100;
  return {
    nome, descrizione, sceneMosse, sceneFoto,
    capitoli: CAPITOLI,
    minuti_scheda_a_capitolo: p.minuti,
    ore_scheda_totali: r((p.minuti * CAPITOLI) / 60),
    ore_di_attesa: r(p.minuti / 60), // i capitoli girano insieme, uno per scheda
    dollari: { schede: r(schede), prove_corte: r(prove), voce: r(voce), musica: r(musica), totale: r(tot) },
    euro_circa: Math.round(tot * 0.95), // cambio indicativo, da ricontrollare
  };
}

const SCENARI = [
  scenario({ nome: 'A · tutto in movimento', sceneMosse: scene, sceneFoto: 0,
    descrizione: `${scene} scene AI in movimento, 3 tentativi l'una, portate a 1080p` }),
  scenario({ nome: 'B · misto (consigliato)', sceneMosse: scene / 2, sceneFoto: scene / 2,
    descrizione: `${scene / 2} scene AI in movimento + ${scene / 2} foto (vere quando ci sono) mosse piano in montaggio` }),
  scenario({ nome: 'C · documentario a foto', sceneMosse: 0, sceneFoto: scene,
    descrizione: `${scene} foto (vere quando ci sono, altrimenti AI) mosse piano in montaggio, nessuna clip AI` }),
];

if (process.argv.includes('--json')) {
  console.log(JSON.stringify({ scheda: SCHEDA, scene, peso_clip: +peso.toFixed(3), scenari: SCENARI }, null, 1));
} else {
  console.log(`Video da ${DURATA_S / 60} minuti = ${scene} scene da ${SECONDI_A_SCENA} s · scheda a ${SCHEDA.prezzoOra} $/h · ${CAPITOLI} capitoli in parallelo\n`);
  for (const s of SCENARI) {
    const d = s.dollari;
    console.log(`${s.nome}: ~${d.totale} $ (≈ ${s.euro_circa} €) — ${s.descrizione}`);
    console.log(`   schede ${d.schede} $ · prove corte ${d.prove_corte} $ · voce ${d.voce} $ · musica ${d.musica} $`);
    console.log(`   ${s.ore_scheda_totali} ore di scheda in tutto, ~${s.ore_di_attesa} ore di attesa con ${s.capitoli} schede insieme\n`);
  }
}
