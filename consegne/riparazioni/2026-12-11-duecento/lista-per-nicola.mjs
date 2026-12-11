// Le voci del sito che aspettano Nicola, in un file di dati numerato (non da leggere: l'AD ne fa domande in parole
// semplici, 20 alla volta in chat). Numeri 1-63 le domande, poi le già tentate. Le risposte già scritte restano.
// Uso: node <questo> <cartella>   → <cartella>/risposte-domande.tsv
import { readFileSync, writeFileSync, existsSync } from "node:fs";
const [C] = process.argv.slice(2);
const per = JSON.parse(readFileSync(`${C}/perimetro.json`, "utf8"));
const reg = JSON.parse(readFileSync("MyCity-Vault/90-Memoria-AI/auto-coscienza/radiografia-marketplace.json", "utf8")).problemi;
const { chiaveProblema } = await import(process.cwd() + "/cervello/referti-sito.mjs");
const pc = new Map(reg.map((p) => [chiaveProblema(p), p]));
const file = `${C}/risposte-domande.tsv`;
const gia = new Map();
if (existsSync(file)) for (const r of readFileSync(file, "utf8").split("\n").slice(1)) { const c = r.split("\t"); if (c[1] && c.at(-1)) gia.set(c[1], c.at(-1)); }
const ord = { bloccante: 0, grave: 1, minore: 2 };
const sorta = (ks) => ks.map((k) => ({ k, p: pc.get(k) || {} })).sort((a, b) => (ord[a.p.severita] ?? 3) - (ord[b.p.severita] ?? 3));
const pulito = (s) => String(s ?? "").replace(/[\t\n\r]+/g, " ").trim();
const righe = ["numero\tgruppo\tchiave\tdal registro\trisposta"];
let n = 0;
for (const { k, p } of sorta(per.fuori.domande)) righe.push([++n, "domanda", k, pulito(typeof p.domanda_per_nicola === "string" ? p.domanda_per_nicola : JSON.stringify(p.domanda_per_nicola ?? "")), pulito(gia.get(k))].join("\t"));
for (const { k } of sorta(per.fuori.gia_tentate)) righe.push([++n, "gia_tentata", k, pulito(per.perche_gia_tentate[k]), pulito(gia.get(k))].join("\t"));
writeFileSync(file, righe.join("\n") + "\n");
console.log(`risposte-domande.tsv: ${per.fuori.domande.length} domande + ${per.fuori.gia_tentate.length} già tentate, ${[...gia.keys()].length} risposte conservate`);
