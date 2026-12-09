// Potature sul disco: seconda potatura in un altro giorno, archivio che esiste già, nomi strani, CLI.
import { mkdtempSync, mkdirSync, readFileSync, readdirSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";
const [A, S] = process.argv.slice(2);
const pq = await import(join(A, "cervello/pota-quaderno.mjs"));
const pg = await import(join(A, "cervello/pagella-squadra.mjs"));
const giorno = (base, i) => new Date(Date.parse(`${base}T00:00:00Z`) - i * 86400000).toISOString().slice(0, 10);
const q = (base, n, passo, extra = "") => ["---", "tipo: quaderno-memoria", "---", "", "# Quaderno di alfa", "", "## Esiti", ...Array.from({ length: n }, (_, i) => `- ${giorno(base, i * passo)} 10:00 · lavoro ${base} n${i}${extra}`), "", "## Lezioni", "- resta"].join("\n") + "\n";
const conta = (xs) => { const m = new Map(); for (const x of xs) if (x.trim() !== "") m.set(x, (m.get(x) || 0) + 1); return m; };
function tutteLeRighe(dir, nome) {
  const r = readFileSync(join(dir, "memoria-squadra", nome + ".md"), "utf8").split("\n").filter((x) => !x.startsWith(pq.SEGNO_RIMANDO));
  const ad = join(dir, "memoria-squadra/archivio");
  if (existsSync(ad)) for (const f of readdirSync(ad).filter((f) => f.startsWith(nome + "-fino-al-"))) {
    const t = readFileSync(join(ad, f), "utf8").split("\n");
    // togli intestazioni e commenti di accodamento
    let i = t.findIndex((x, k) => k > 0 && x === "---");
    r.push(...t.slice(i + 4).filter((x) => !x.startsWith("<!-- potatura del")));
  }
  return r;
}
// A) seconda potatura in un giorno diverso
{
  const dir = mkdtempSync(join(S, "disco-")); mkdirSync(join(dir, "memoria-squadra"), { recursive: true });
  const p = join(dir, "memoria-squadra/alfa.md");
  writeFileSync(p, q("2026-12-09", 60, 3));
  const originale = readFileSync(p, "utf8").split("\n");
  const a = pq.potaSulDisco("alfa", { radice: dir, oggi: "2026-12-09", scrivi: true, quando: "2026-12-09 10:00" });
  // passa un mese e mezzo: tre esiti nuovi in testa
  const t = readFileSync(p, "utf8").replace("## Esiti\n", "## Esiti\n- 2027-01-20 10:00 · nuovo 1\n- 2027-01-19 10:00 · nuovo 2\n");
  writeFileSync(p, t);
  const b = pq.potaSulDisco("alfa", { radice: dir, oggi: "2027-01-25", scrivi: true, quando: "2027-01-25 10:00" });
  const dopo = conta(tutteLeRighe(dir, "alfa"));
  const atteso = conta([...originale, "- 2027-01-20 10:00 · nuovo 1", "- 2027-01-19 10:00 · nuovo 2"]);
  const persi = [...atteso].filter(([k, c]) => (dopo.get(k) || 0) < c), doppi = [...dopo].filter(([k, c]) => (atteso.get(k) || 0) < c);
  const rimandi = readFileSync(p, "utf8").split("\n").filter((x) => x.startsWith(pq.SEGNO_RIMANDO));
  console.log("A seconda potatura:", JSON.stringify({ prima: a.archivio, seconda: b.archivio, persi: persi.length, doppi: doppi.length, rimandi: rimandi.length, archivi: readdirSync(join(dir, "memoria-squadra/archivio")) }));
  console.log("   quaderno dopo due potature, zona esiti:\n" + readFileSync(p, "utf8").split("\n").slice(6, 12).map((x) => "     " + x.slice(0, 120)).join("\n"));
}
// B) archivio che esiste già con la stessa data finale ma scritto da un altro (es. ripristino da git): l'intestazione mente?
{
  const dir = mkdtempSync(join(S, "disco-")); mkdirSync(join(dir, "memoria-squadra/archivio"), { recursive: true });
  const p = join(dir, "memoria-squadra/alfa.md");
  writeFileSync(p, q("2026-12-09", 60, 3));
  const sec = pq.potatura(readFileSync(p, "utf8"), { nome: "alfa", oggi: "2026-12-09" });
  writeFileSync(join(dir, "memoria-squadra/archivio", sec.file), "---\ntipo: archivio-quaderno\nesiti: 5\n---\n\nroba vecchia\n");
  pq.potaSulDisco("alfa", { radice: dir, oggi: "2026-12-09", scrivi: true, quando: "2026-12-09 11:00" });
  const t = readFileSync(join(dir, "memoria-squadra/archivio", sec.file), "utf8");
  console.log("B archivio esistente:", JSON.stringify({ intestazioneDice: (t.match(/esiti: (\d+)/) || [])[1], righeEsitoDentro: t.split("\n").filter((x) => pq.dataEsito(x)).length }));
}
// C) crash fra archivio e quaderno, poi si rilancia: duplicati in archivio e pagella che conta due volte
{
  const dir = mkdtempSync(join(S, "disco-")); mkdirSync(join(dir, "memoria-squadra"), { recursive: true });
  const p = join(dir, "memoria-squadra/alfa.md");
  const testo = q("2026-12-09", 60, 3);
  writeFileSync(p, testo);
  pq.potaSulDisco("alfa", { radice: dir, oggi: "2026-12-09", scrivi: true, quando: "2026-12-09 10:00" });
  writeFileSync(p, testo); // il quaderno torna com'era (crash a metà, o un merge che lo riporta indietro)
  pq.potaSulDisco("alfa", { radice: dir, oggi: "2026-12-09", scrivi: true, quando: "2026-12-09 10:05" });
  const st = pg.esitiDi(pg.storiaDi("alfa", dir));
  console.log("C crash e rilancio:", JSON.stringify({ esitiVeri: 60, esitiContatiDallaPagella: st.length }));
}
// D) nomi strani
{
  const dir = mkdtempSync(join(S, "disco-")); mkdirSync(join(dir, "memoria-squadra"), { recursive: true });
  writeFileSync(join(dir, "fuori.md"), q("2026-12-09", 60, 3));
  const r = pq.potaSulDisco("../fuori", { radice: dir, oggi: "2026-12-09", scrivi: true, quando: "2026-12-09 10:00" });
  console.log("D nome con ../:", JSON.stringify({ cambiato: r.cambiato, archivio: r.archivio, fileFuoriRiscritto: readFileSync(join(dir, "fuori.md"), "utf8").includes(pq.SEGNO_RIMANDO), nuoviInMemoriaSquadra: readdirSync(join(dir, "memoria-squadra")) }));
  writeFileSync(join(dir, "memoria-squadra/àlfa ß.md"), q("2026-12-09", 60, 3));
  const r2 = pq.potaSulDisco("àlfa ß", { radice: dir, oggi: "2026-12-09", scrivi: true, quando: "2026-12-09 10:00" });
  console.log("D nome unicode con spazio:", JSON.stringify({ cambiato: r2.cambiato, archivio: r2.archivio }));
}
