// Ottavo collaudo, lente A: lancia SOLO il fuzz della suite contro un lettore (originale o mutato). Uso: W=<worktree> node <questo file> [modulo]
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
const W = process.env.W || resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const modulo = process.argv[2] || W + "/cervello/colleghi.mjs";
const C = await import(modulo);
const src = readFileSync(W + "/cervello/test/i-senior-chiamano-i-colleghi.test.mjs", "utf8");
const a = src.indexOf('await prova("il fuzz che sa cosa ha scritto');
const inizio = src.indexOf("=> {", a) + 4;
const fine = src.indexOf("\n});", inizio);
let corpo = src.slice(inizio, fine);
corpo = corpo.replace("assert.ok(sveglie > 1500", "globalThis.__conti = { sveglie, avvisiAttesi }; assert.ok(sveglie > 1500");
const parcoFinto = new Map([["capo", 1], ["lettore", 1], ["scrittore", 1], ["libero", 1], ["largo", 1]]);
const leggi = (testo) => C.estraiRichieste(testo, { da: "capo", parco: parcoFinto, tetto: 5 });
const fn = new Function("assert", "parcoFinto", "leggi", corpo);
try { fn(assert, parcoFinto, leggi); console.log("FUZZ VERDE", JSON.stringify(globalThis.__conti)); process.exit(0); }
catch (e) { console.log("FUZZ ROSSO", e.message.split("\n").slice(0, 2).join(" | ").slice(0, 300)); process.exit(1); }
