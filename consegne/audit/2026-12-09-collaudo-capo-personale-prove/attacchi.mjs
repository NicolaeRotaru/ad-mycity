// Attacchi sintetici alla potatura. Ogni caso: conservazione delle righe + ultima data dei 4 lettori.
import { join } from "node:path";
const A = process.argv[2];
const ps = await import(join(A, "cervello/prompt-senior.mjs"));
const sm = await import(join(A, "cervello/stampo-metro.mjs"));
const pg = await import(join(A, "cervello/pagella-squadra.mjs"));
const pq = await import(join(A, "cervello/pota-quaderno.mjs"));
function sonda(testo) { const date = []; for (const riga of testo.split("\n")) { const t = riga.trim(); if (!t.startsWith("- ")) continue; if (/ancora vuoto|placeholder/i.test(t)) continue; const m = t.match(/(\d{4}-\d{2}-\d{2}(?:[ T]\d{2}:\d{2})?)/); if (m) date.push(m[1]); } date.sort(); return date.length ? date[date.length - 1] : null; }
const L = (x) => ({ turno: ps.ultimoEsito(x), stampo: sm.ultimoEsito(x), sonda: sonda(x), pagella: pg.esitiDi(x)[0]?.data ?? null });
const conta = (xs) => { const m = new Map(); for (const x of xs) m.set(x, (m.get(x) || 0) + 1); return m; };
const OGGI = "2026-12-09";
const giorno = (i) => new Date(Date.parse(`${OGGI}T00:00:00Z`) - i * 86400000).toISOString().slice(0, 10);
const testa = ["---", "tipo: quaderno-memoria", "reparto: alfa", "---", "", "# Quaderno di alfa", "", "## Esiti"];
function prova(nome, testo, opz = {}) {
  const r = pq.potatura(testo, { nome: "alfa", oggi: OGGI, quando: "2026-12-09 10:00", ...opz });
  const out = { nome, cambiato: r.cambiato, restano: r.restano.length, vanno: r.vanno.length };
  if (r.cambiato) {
    const nl = (s) => s.replace(/\r$/, "");
    const dopo = r.nuovo.split("\n").filter((x) => !x.startsWith(pq.SEGNO_RIMANDO));
    const a = conta([...dopo, ...r.storia].filter((x) => nl(x) !== "")), b = conta(testo.split("\n").filter((x) => nl(x) !== ""));
    const persi = [...b].filter(([k, c]) => (a.get(k) || 0) < c).map(([k]) => k);
    const inPiu = [...a].filter(([k, c]) => (b.get(k) || 0) < c).map(([k]) => k);
    out.persi = persi.length; out.inPiu = inPiu.length;
    if (persi.length) out.esempioPersa = persi[0].slice(0, 80);
    const l0 = L(testo), l1 = L(r.nuovo);
    const cambiano = Object.keys(l0).filter((k) => l0[k] !== l1[k]).map((k) => `${k}: ${l0[k]} → ${l1[k]}`);
    out.date = cambiano.length ? cambiano.join(" | ") : "invariate";
    out.r = r;
  }
  return out;
}
const casi = {};
// 1. CRLF
{ const righe = [...testa]; for (let i = 0; i < 60; i++) righe.push(`- ${giorno(i * 5)} 10:00 · lavoro ${i} · atteso 3 negozi`); righe.push("", "## Lezioni", "- regola che resta");
  casi.crlf = righe.join("\r\n") + "\r\n"; }
// 2. senza ## Esiti
{ const righe = ["# Quaderno di alfa", ""]; for (let i = 0; i < 60; i++) righe.push(`- ${giorno(i * 5)} 10:00 · lavoro ${i}`); casi.senzaEsiti = righe.join("\n") + "\n"; }
// 2b. senza ## Esiti e senza titolo: parte dalla riga 0
{ const righe = []; for (let i = 0; i < 60; i++) righe.push(`- ${giorno(i * 5)} 10:00 · lavoro ${i}`); casi.senzaNiente = righe.join("\n") + "\n"; }
// 3. righe identiche ripetute
{ const righe = [...testa]; for (let i = 0; i < 30; i++) righe.push(`- 2026-01-01 · stesso esito`, `  dettaglio identico`); for (let i = 0; i < 5; i++) righe.push(`- ${giorno(i)} · nuovo ${i}`); casi.identiche = righe.join("\n") + "\n"; }
// 4. stessa data, in ordine cronologico (il più nuovo in fondo), tutti vecchi
{ const righe = [...testa]; for (let i = 0; i < 25; i++) righe.push(`- 2026-10-01 ${String(i).padStart(2, "0")}:00 · lavoro ${i}`); casi.stessaData = righe.join("\n") + "\n"; }
// 5. blocchi # ESITO con contenuto (anche ### e righe datate dentro)
{ const righe = [...testa]; for (let i = 0; i < 40; i++) { righe.push(`# ESITO — @alfa — ${giorno(i * 10)} 10:00`, "Cosa: fatto qualcosa", "### Dettagli", `- nota del ${giorno(i * 10)}`, ""); } casi.blocchiEsito = righe.join("\n") + "\n"; }
// 6. righe senza data in mezzo
{ const righe = [...testa]; for (let i = 0; i < 40; i++) { righe.push(`- ${giorno(i * 5)} · lavoro ${i}`); if (i === 30) righe.push("Nota permanente senza data: non toccare il webhook"); } casi.senzaData = righe.join("\n") + "\n"; }
// 7. ## Lezioni in mezzo, altri esiti dopo
{ const righe = [...testa]; for (let i = 10; i < 50; i++) righe.push(`- ${giorno(i * 5)} · vecchio ${i}`); righe.push("", "## Lezioni", "- lezione"); righe.push("", "## Esiti recenti"); for (let i = 0; i < 5; i++) righe.push(`- ${giorno(i)} · recente ${i}`); casi.lezioniInMezzo = righe.join("\n") + "\n"; }
// 8. ### Lezioni dentro la zona esiti (tre cancelletti)
{ const righe = [...testa]; for (let i = 0; i < 40; i++) righe.push(`- ${giorno(i * 5)} · lavoro ${i}`); righe.push("", "### Lezioni vive (non archiviare)", "- regola: mai deploy di venerdì", "- regola: COD sempre verificato"); casi.lezioniTreCancelletti = righe.join("\n") + "\n"; }
// 9. riga recente in formato diverso appesa in fondo a un quaderno dal più nuovo al più vecchio
{ const righe = [...testa]; for (let i = 0; i < 40; i++) righe.push(`- ${giorno(40 + i * 5)} 10:00 · lavoro ${i}`); righe.push(`- ${giorno(1)} — lavoro di ieri scritto col trattino`); righe.push(`- **${giorno(0)} 09:00** — lavoro di oggi in grassetto`); casi.formatoDiverso = righe.join("\n") + "\n"; }
// 10. esiti annidati con data (sotto-punto datato)
{ const righe = [...testa]; for (let i = 0; i < 40; i++) { righe.push(`- ${giorno(i * 5)} · lavoro ${i}`); righe.push(`  - ${giorno(200)} · riferimento a un fatto vecchio`); } casi.annidati = righe.join("\n") + "\n"; }
// 11. formati misti: 25 esiti "nudi" recenti-ma-oltre-30gg + 3 esiti a elenco più vecchi
{ const righe = [...testa]; for (let i = 0; i < 3; i++) righe.push(`- ${giorno(80 + i)} 10:00 · esito a elenco ${i}`); for (let i = 0; i < 25; i++) righe.push(`${giorno(40 + i)} 10:00 · esito nudo ${i}`); casi.formatiMisti = righe.join("\n") + "\n"; }
for (const [n, t] of Object.entries(casi)) { const o = prova(n, t); delete o.r; console.log(JSON.stringify(o)); }
// minimo NaN (come --minimo seguito da --scrivi)
{ const o = prova("minimoNaN", casi.crlf, { minimo: NaN }); delete o.r; console.log(JSON.stringify(o)); }
export { prova, casi };
