// I copioni veri della voce dei reel, copiati com'erano il 5/12/2026 sera, e gli attrezzi finti delle prove dei freni sulla voce
// (durata-copione.test.mjs, prova-voce-freno.test.mjs, voce-porte-che-pagano.test.mjs). Non è una prova: il banco non lo lancia.
// I copioni veri cambiano (copione-frasi3.json l'ha cambiato un'altra sessione alle 21:22): le prove no, per questo stanno qui.
// Nessun attrezzo chiama la rete: curl, fetch e ffmpeg sono finti e segnano in un file ogni volta che qualcuno li chiama.
import { mkdtempSync, mkdirSync, writeFileSync, chmodSync, existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { pathToFileURL } from "node:url";

// Il copione 3 (copione-frasi3.json): 14 frasi, 83 parole, pause fra le frasi 3,55 s, sette segni dentro le frasi.
export const FRASI3 = {
  frasi: [
    "Il sei gennaio... queste luci si spengono.", "Arriva il mese vuoto.", "Ma tu la serranda la alzi lo stesso!",
    "Con MyCity ti ordinano anche a negozio chiuso.", "Mandi le foto: la pagina la scriviamo noi.", "Le consegne le facciamo noi, in bici.",
    "Entrare è gratis.", "Se non vendi, non paghi.", "Se vendi su MyCity, il dieci per cento.", "Anche dei clienti di sempre.",
    "E restano tuoi: vedi chi ti compra.", "La tua vetrina resta accesa.", "Scrivici una parola sola: ENTRO.", "Ti rispondiamo noi.",
  ],
  via: [],
  pausa: {
    "Il sei gennaio... queste luci si spengono.": 0.4, "Arriva il mese vuoto.": 0.35, "Ma tu la serranda la alzi lo stesso!": 0.25,
    "Con MyCity ti ordinano anche a negozio chiuso.": 0.25, "Mandi le foto: la pagina la scriviamo noi.": 0.2,
    "Le consegne le facciamo noi, in bici.": 0.3, "Entrare è gratis.": 0.15, "Se non vendi, non paghi.": 0.3,
    "Se vendi su MyCity, il dieci per cento.": 0.15, "Anche dei clienti di sempre.": 0.2, "E restano tuoi: vedi chi ti compra.": 0.45,
    "La tua vetrina resta accesa.": 0.35, "Scrivici una parola sola: ENTRO.": 0.2,
  },
  pausa_base: 0.3,
};
const FRASI_F = ["Hai un negozio a Piacenza?", "Allora lo sai...", "il sei gennaio queste luci si spengono.", "E a gennaio la gente esce meno.",
  "Però tu la serranda la alzi lo stesso.", "Ecco:", "con MyCity i tuoi clienti possono ordinarti qualcosa anche quando sei chiuso.",
  "Entrare non ti costa niente.", "Paghi il dieci per cento solo su quello che vendi con noi."];
const VIA_F = ["Allora lo sai...", "E a gennaio la gente esce meno.", "Ecco:"];
// Il copione della voce F (copione-F.json): il reel approvato da Nicola il 5/12 alle 07:41, montato 29,14 s.
export const COPIONE_F = {
  frasi: [...FRASI_F, "La pagina te la prepariamo noi,", "e le consegne le facciamo noi.", "E i clienti...", "restano tuoi.",
    "La tua vetrina può restare accesa.", "Scrivici ENTRO,", "in privato."],
  via: VIA_F,
  pausa: { "Hai un negozio a Piacenza?": 0.36, "E i clienti...": 0.38, "La pagina te la prepariamo noi,": 0.17, "Scrivici ENTRO,": 0.17 },
};
// Lo stesso parlato con tre coppie di frasi unite (copione d'attacco del collaudo del 5/12 sera, cop/F-unite.json).
// parlato.py sulla presa F vera, con questo copione, monta 29,23 s: le pause dentro le frasi restano intere.
export const F_UNITE = {
  frasi: [...FRASI_F, "La pagina te la prepariamo noi, e le consegne le facciamo noi.", "E i clienti... restano tuoi.",
    "La tua vetrina può restare accesa.", "Scrivici ENTRO, in privato."],
  via: VIA_F,
  pausa: { "Hai un negozio a Piacenza?": 0.36 },
};
// Sillabe delle 13 frasi dette della voce F, contate da sillabe() di parlato.py: 136 in 25,09 s di parlato = 5,42 al secondo.
export const SILLABE_F_PYTHON = [9, 12, 13, 25, 9, 18, 11, 10, 4, 4, 12, 5, 4];
export const MONTATO_F = 29.14; // creativi/studio-social/voci/mc-2026-12-07-campagna-parlato/battute.json
export const MONTATO_F_UNITE = 29.23; // python3 -I parlato.py F-donna-parlato.mp3 <out> F-unite.json, 5/12 sera

export const cartella = (nome = "voce-") => mkdtempSync(join(tmpdir(), nome));
export function scrivi(dir, nome, oggetto) {
  const p = join(dir, nome);
  writeFileSync(p, typeof oggetto === "string" ? oggetto : JSON.stringify(oggetto));
  return p;
}

/**
 * Gli attrezzi finti in una cartella: `bin/curl` (risponde col saldo dato), `bin/ffmpeg` (segna gli argomenti, uno per riga)
 * e un modulo da caricare con `--import` che sostituisce fetch e risponde con un audio finto.
 * Ritorna { bin, segni: {curl, ffmpeg, fetch}, importa (URL del modulo), env (PATH e NODE_OPTIONS già pronti) }.
 */
export function attrezziFinti(dir, { saldo = "0.00" } = {}) {
  const bin = join(dir, "bin");
  mkdirSync(bin, { recursive: true });
  const segni = { curl: join(dir, "curl-chiamato"), ffmpeg: join(dir, "ffmpeg-argomenti"), fetch: join(dir, "fetch-chiamato") };
  writeFileSync(join(bin, "curl"), `#!/bin/sh\necho "$@" >> "${segni.curl}"\necho '{"balance":"${saldo}"}'\n`);
  writeFileSync(join(bin, "ffmpeg"), `#!/bin/sh\nfor a in "$@"; do printf '%s\\n' "$a" >> "${segni.ffmpeg}"; done\necho --- >> "${segni.ffmpeg}"\n`);
  chmodSync(join(bin, "curl"), 0o755);
  chmodSync(join(bin, "ffmpeg"), 0o755);
  const modulo = join(dir, "finto-fetch.mjs");
  writeFileSync(modulo, `import { appendFileSync } from "node:fs";
globalThis.fetch = async (url) => {
  appendFileSync(${JSON.stringify(segni.fetch)}, String(url) + "\\n");
  return new Response(JSON.stringify({ audio: Buffer.from("audio finto").toString("base64"), warnings: [] }), { status: 200, headers: { "content-type": "application/json" } });
};
`);
  const importa = pathToFileURL(modulo).href;
  const env = { ...process.env, PATH: `${bin}:${process.env.PATH}`, NODE_OPTIONS: `--import ${importa}` };
  for (const k of ["AI_GATEWAY_API_KEY", "VERCEL_OIDC_TOKEN", "ELEVENLABS_API_KEY"]) delete env[k];
  return { bin, segni, importa, env };
}
export const righe = (file) => (existsSync(file) ? readFileSync(file, "utf8").split("\n").filter(Boolean) : []);
