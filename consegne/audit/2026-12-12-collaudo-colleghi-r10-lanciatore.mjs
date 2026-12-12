// Decimo collaudo, lente A: il lanciatore fermato, dal vero, oltre a quello che prova la suite.
//  ① SIGINT (Ctrl-C) e SIGHUP (la finestra chiusa) sul codice vero: la suite manda solo SIGTERM.
//  ② la finestra che resta: fra spawn() e i gestori del «fermati». Su una copia del modulo si allarga di 500 ms subito
//     dopo spawn(); il «fermati» arriva quando il capo è già vivo. Poi parte un secondo lanciatore, sul codice vero.
// Uso: W=<worktree> node consegne/audit/2026-12-12-collaudo-colleghi-r10-lanciatore.mjs
import { spawn } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync, rmSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
const W = process.env.W || resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const SCRIPT = W + "/cervello/colleghi.mjs";
const C = await import(SCRIPT);
const pausa = (ms) => new Promise((ok) => setTimeout(ok, ms));
// vivo = esiste e non è uno zombie: lo stesso controllo del lanciatore (processoVivo del modulo collaudato).
const vivo = (pid) => C.processoVivo(pid);
const daUccidere = [];
const sabbia = () => {
  const d = mkdtempSync(join(tmpdir(), "collaudo-r10-"));
  writeFileSync(join(d, "claude"), `#!/bin/sh\necho $$ >> "${d}/capi.pid"\nexec sleep 30\n`, { mode: 0o755 });
  const registro = join(d, "registro.json");
  writeFileSync(registro, JSON.stringify({ fatti: [{ id: C.TETTO_ID, valore: "fino a 3 colleghi per lavoro" }] }));
  const env = { ...process.env, PATH: `${d}:${process.env.PATH}`, TMPDIR: d, COERENZA_FATTI_REGISTRO: registro };
  for (const k of ["MYCITY_CAPO", "MYCITY_CORSA", "MYCITY_TETTO_COLLEGHI"]) delete env[k];
  const posto = join(d, "mycity-capo", "capo-al-lavoro.json");
  const leggiPosto = () => { try { return JSON.parse(readFileSync(posto, "utf8")); } catch { return null; } };
  // il file dei capi nasce col primo capo: se non c'è ancora, nessun capo; ogni altro errore ferma la prova.
  const capi = () => { try { return readFileSync(join(d, "capi.pid"), "utf8").trim().split("\n").filter(Boolean).map(Number); } catch (e) { if (e.code === "ENOENT") return []; throw e; } };
  return { d, env, leggiPosto, capi };
};
let ko = 0;
const esito = (ok, nome, det = "") => { if (!ok) ko++; console.log(ok ? "ok   " : "ROSSO", nome, det); };

// ① i tre segnali sul codice vero
for (const segnale of ["SIGINT", "SIGHUP", "SIGTERM"]) {
  const s = sabbia();
  const l = spawn(process.execPath, [SCRIPT, "capo", "designer", "una locandina"], { env: s.env, stdio: "ignore" });
  const chiuso = new Promise((ok) => l.on("close", (c, sg) => ok({ c, sg })));
  let figlio = null;
  for (let t = 0; t < 600 && !(figlio = s.leggiPosto()?.figlio); t++) await pausa(5);
  if (!figlio) { esito(false, `① ${segnale}: il capo non è mai partito`); continue; }
  daUccidere.push(figlio);
  l.kill(segnale);
  const fine = await chiuso;
  for (let t = 0; t < 50 && (s.leggiPosto() !== null || vivo(figlio)); t++) await pausa(100);
  esito(s.leggiPosto() === null && !vivo(figlio), `① ${segnale} al lanciatore: posto libero e capo fermo`, `(uscita ${fine.c ?? fine.sg}, posto ${JSON.stringify(s.leggiPosto())}, capo vivo ${vivo(figlio)})`);
  rmSync(s.d, { recursive: true, force: true });
}

// ② la finestra fra spawn() e i gestori, allargata di 500 ms
{
  const sorgente = readFileSync(SCRIPT, "utf8");
  const dopo = /\n( *)(?:const )?p = spawn\(cmd, argv,[^\n]*\n/.exec(sorgente);
  if (!dopo) esito(false, "② non trovo la riga di spawn: riscrivi il punto della pausa");
  else {
    const copia = join(W, "cervello", `_collaudo-r10-finestra-${process.pid}.mjs`);
    writeFileSync(copia, sorgente.replace(dopo[0], dopo[0] + `${dopo[1]}Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 500);\n`));
    const s = sabbia();
    try {
      const l = spawn(process.execPath, [copia, "capo", "designer", "una locandina"], { env: s.env, stdio: "ignore" });
      const chiuso = new Promise((ok) => l.on("close", ok));
      for (let t = 0; t < 600 && !s.capi().length; t++) await pausa(5);
      const [primo] = s.capi();
      if (!primo) throw new Error("il capo non è mai partito");
      daUccidere.push(primo);
      l.kill("SIGTERM");
      await chiuso;
      await pausa(200);
      const posto = s.leggiPosto();
      console.log(`      dopo il «fermati»: capo ${primo} vivo ${vivo(primo)} · posto ${JSON.stringify(posto)} · lanciatore vivo ${vivo(posto?.pid ?? 0)}`);
      // un secondo lanciatore, sul codice vero: deve trovare il posto occupato dal capo ancora vivo
      const l2 = spawn(process.execPath, [SCRIPT, "capo", "copywriter-campagne", "un testo"], { env: s.env, stdio: ["ignore", "pipe", "pipe"] });
      let out = ""; l2.stdout.on("data", (x) => { out += x; }); l2.stderr.on("data", (x) => { out += x; });
      const chiuso2 = new Promise((ok) => l2.on("close", ok));
      for (let t = 0; t < 300 && s.capi().length < 2 && l2.exitCode === null; t++) await pausa(10);
      const due = s.capi().filter(vivo);
      due.forEach((p) => daUccidere.push(p));
      esito(due.length < 2, "② fermato fra spawn() e i gestori: non partono due capi insieme", `(capi vivi ${JSON.stringify(due)}; secondo lanciatore: ${out.trim().split("\n")[0].slice(0, 120)})`);
      try { l2.kill("SIGKILL"); } catch { /* già fermo */ }
      await Promise.race([chiuso2, pausa(2000)]);
    } catch (e) { esito(false, "② " + e.message); }
    finally { rmSync(copia, { force: true }); rmSync(s.d, { recursive: true, force: true }); }
  }
}
for (const p of daUccidere) { try { process.kill(p, "SIGKILL"); } catch { /* già fermo */ } }
console.log(`\n${ko} rossi`);
process.exit(ko ? 1 : 0);
