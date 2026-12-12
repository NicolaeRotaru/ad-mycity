// Nono collaudo, lente A: lancia SOLO il fuzz della suite contro un lettore (originale o mutato). Uso: W=<worktree o copia> node consegne/audit/2026-12-12-collaudo-colleghi-r9-fuzz-da-solo.mjs [modulo]
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const W = process.env.W || new URL("../..", import.meta.url).pathname.replace(/\/$/, "");
const modulo = process.argv[2] || W + "/cervello/colleghi.mjs";
const C = await import(modulo);
const src = readFileSync(W + "/cervello/test/i-senior-chiamano-i-colleghi.test.mjs", "utf8");
const a = src.indexOf('await prova("il fuzz che sa cosa ha scritto');
if (a < 0) { console.log("fuzz non trovato"); process.exit(2); }
const inizio = src.indexOf("=> {", a) + 4;
const fine = src.indexOf("\n});", inizio);
const corpo = src.slice(inizio, fine).replace("for (const [chi, min] of Object.entries(minimi))", "globalThis.__conti = conti; for (const [chi, min] of Object.entries(minimi))");
const parcoFinto = new Map([["capo", 1], ["lettore", 1], ["scrittore", 1], ["libero", 1], ["largo", 1]]);
const leggi = (testo) => C.estraiRichieste(testo, { da: "capo", parco: parcoFinto, tetto: 5 });
const fn = new Function("assert", "parcoFinto", "leggi", corpo);
try { fn(assert, parcoFinto, leggi); console.log("FUZZ VERDE", JSON.stringify(globalThis.__conti)); process.exit(0); }
catch (e) { console.log("FUZZ ROSSO", e.message.split("\n").slice(0, 2).join(" | ").slice(0, 300)); process.exit(1); }
