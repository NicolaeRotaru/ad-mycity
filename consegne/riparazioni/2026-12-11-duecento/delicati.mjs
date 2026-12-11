// Separa i minori delicati (soldi, dati, permessi) dai normali, leggendo il testo della voce (regola 4 del 21/11). Uso: node <questo> <cartella>. Scrive chiavi-normali.txt.
import { readFileSync, writeFileSync } from "node:fs";
const [C] = process.argv.slice(2);
const per = JSON.parse(readFileSync(`${C}/perimetro.json`, "utf8"));
const cls = new Map(JSON.parse(readFileSync(`${C}/classi.json`, "utf8")).map(o => [o.chiave, o]));
const reg = JSON.parse(readFileSync("MyCity-Vault/90-Memoria-AI/auto-coscienza/radiografia-marketplace.json", "utf8")).problemi;
const { chiaveProblema } = await import(process.cwd() + "/cervello/referti-sito.mjs");
const perChiave = new Map(reg.map((p) => [chiaveProblema(p), p]));
const L = "(?<![a-zà-ù])";
const RX = new RegExp(L + "(rimbors|pagament|payout|stripe|cassa|contant|bonific|carta di|carte di|addebit|incass|commission|prezz|totale|iva\\b|fattur|soldi|€|euro|annull|cancellazion|elimin|account|privacy|gdpr|dati personal|consens|telefon|indirizz|permess|ruol|admin|rls|policy|login|password|token|segret|sicurezz|resi\\b|reso\\b|storn|chargeback|disput|maggiore età|minorenn|disiscri|promozion|coupon|scont)", "i");
const DIM = new Set(["pagamenti-stripe", "privacy-legale", "rls-database", "sicurezza-auth"]);
const t = {}; const normali = [];
for (const v of per.lavorabili) {
  const p = perChiave.get(v.chiave) || {}; const testo = [v.titolo, p.descrizione, p.impatto, p.fix].join(" ");
  const d = v.gravita !== "minore" ? "grave" : DIM.has(v.dimensione) ? "dim" : RX.test(testo) ? "testo" : "normale";
  const g = cls.get(v.chiave).gruppo.replace(/:.*/, "");
  t[g + "|" + d] = (t[g + "|" + d] || 0) + 1; if (d === "normale") normali.push(v.chiave);
}
console.log(Object.entries(t).sort().map(e => e.join(": ")).join("\n"));
writeFileSync(`${C}/chiavi-normali.txt`, normali.join("\n") + "\n");
console.log("normali (minori senza soldi/dati/permessi):", normali.length);
