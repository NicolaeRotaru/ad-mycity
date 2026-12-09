// Mutazioni: per ognuna si cambia il programma nella copia C, si lancia la prova, si rimette il file.
import { readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
const C = process.argv[2];
const M = [
  // [file, prova, descrizione, cerca, sostituisci]
  ["cervello/pota-quaderno.mjs", "pota-quaderno", "le righe di dettaglio si perdono", "if (corrente) corrente.righe.push(r);", "if (corrente) {}"],
  ["cervello/pota-quaderno.mjs", "pota-quaderno", "tiene i più VECCHI invece dei più recenti", "(a.data < b.data ? 1 : a.data > b.data ? -1 : a.pos - b.pos)", "(a.data < b.data ? -1 : a.data > b.data ? 1 : a.pos - b.pos)"],
  ["cervello/pota-quaderno.mjs", "pota-quaderno", "il minimo non conta", "const quanti = Math.max(minimo, nelMese);", "const quanti = nelMese;"],
  ["cervello/pota-quaderno.mjs", "pota-quaderno", "l'archivio viene sovrascritto", "if (existsSync(pArchivio)) appendFileSync", "if (false) appendFileSync"],
  ["cervello/pota-quaderno.mjs", "pota-quaderno", "una sezione ## non chiude la zona esiti", "if (/^#{1,2}\\s/.test(r)) break;", "if (false) break;"],
  ["cervello/pota-quaderno.mjs", "pota-quaderno", "il quaderno scritto PRIMA dell'archivio (ordine invertito)", "  writeFileSync(percorso, r.nuovo);\n  return esito;", "  return esito;"],
  ["cervello/pota-quaderno.mjs", "pota-quaderno", "l'ora conta nel confronto: a parità di data tiene il più BASSO nel file", "a.pos - b.pos))", "b.pos - a.pos))"],
  ["cervello/pagella-squadra.mjs", "pagella-squadra", "l'archivio non si legge", "if (f.startsWith(`${nome}-fino-al-`)) pezzi.push", "if (false) pezzi.push"],
  ["cervello/pagella-squadra.mjs", "pagella-squadra", "archivi presi per prefisso (qa prende qa-designer)", "f.startsWith(`${nome}-fino-al-`)", "f.startsWith(`${nome}`)"],
  ["cervello/pagella-squadra.mjs", "pagella-squadra", "sentinelle lette nella colonna sbagliata", "const cella = celle[3] || \"\";", "const cella = celle[4] || \"\";"],
  ["cervello/pagella-squadra.mjs", "pagella-squadra", "l'AD contato due volte", "const tot30 = esitiAd30 + esitiSenior30;", "const tot30 = esitiAd30 * 2 + esitiSenior30;"],
  ["cervello/pagella-squadra.mjs", "pagella-squadra", "gli esiti dell'archivio contati due volte", "return pezzi.join(\"\\n\");", "return [...pezzi, ...pezzi.slice(1)].join(\"\\n\");"],
  ["cervello/scorecard-rubrica.mjs", "pagella-squadra", "le date non si tolgono", ".replace(/\\b\\d{4}-\\d{2}-\\d{2}\\b/g, \"\")", ""],
  ["cervello/turno-senior.mjs", "motori-fermi-e-panchina", "la panchina non esclude", "if (panchina.attivi.has(key) && !PASSANO_LA_PANCHINA.has(motivo)) return;", ""],
  ["cervello/turno-senior.mjs", "motori-fermi-e-panchina", "i passaggi NON passano la panchina", "new Set([\"convocato\", \"passaggio-da-raccogliere\"])", "new Set([\"convocato\"])"],
  ["cervello/turno-senior.mjs", "motori-fermi-e-panchina", "la panchina scade il giorno stesso (>= diventa >)", "slice(0, 10) >= oggi", "slice(0, 10) > oggi"],
  ["cervello/turno-senior.mjs", "motori-fermi-e-panchina", "niente posto per il motore fermo", "for (const k of motoriFermi(motori, esiti, oggi)) aggiungiMotore", "for (const k of []) aggiungiMotore"],
  ["cervello/turno-senior.mjs", "motori-fermi-e-panchina", "il mai usato conta come fermo", "motori.filter((k) => esiti.get(k) && giorniDa", "motori.filter((k) => giorniDa"],
  ["cervello/turno-senior.mjs", "motori-fermi-e-panchina", "il focus non chiede il numero", "\"Dichiara il numero che sposti:", "\"Racconta cosa fai:"],
  ["cervello/turno-senior.mjs", "motori-fermi-e-panchina", "--convoca ignorato dal CLI", "const convocati = iConv >= 0 ?", "const convocati = false ?"],
  ["cervello/chiusura-loop.mjs", "pagella-squadra", "l'avviso dell'impatto tolto (nessuna prova lo guarda?)", "if (!q.fixture && !impattoDichiarato(atteso)) {", "if (false) {"],
];
for (const [file, prova, descr, cerca, sost] of M) {
  const p = join(C, file);
  const orig = readFileSync(p, "utf8");
  if (!orig.includes(cerca)) { console.log(`?? mutazione non applicabile: ${descr}`); continue; }
  writeFileSync(p, orig.replace(cerca, sost));
  let esito;
  try { execFileSync("node", ["--test", `cervello/test/${prova}.test.mjs`], { cwd: C, stdio: "pipe", timeout: 240000 }); esito = "VERDE (la prova NON se ne accorge)"; }
  catch (e) { const out = String(e.stdout || ""); esito = `rossa (${(out.match(/^# fail (\d+)/m) || [])[1] || "?"} fallite)`; }
  writeFileSync(p, orig);
  console.log(`${prova.padEnd(24)} · ${descr.padEnd(70)} → ${esito}`);
}
