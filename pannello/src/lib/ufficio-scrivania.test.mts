/**
 * La scrivania di un senior e la parola data (Nicola, 9/12/2026: «veri senior di un'azienda multimilionaria»).
 * Prove delle regole pure: promesse con la data, ritardi, date spostate, la scrivania messa insieme, la prima cosa
 * da fare. Le fonti vere (OKR-Squadra, i quaderni) si rileggono qui com'erano scritte il 9/12.
 *
 *   node --import ./cervello/test/hook-ts.mjs --test pannello/src/lib/ufficio-scrivania.test.mts
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { cacciaLavori, giornoRoma, rigaChiuso, rigaPreso, rigaTrovato, type Caccia, type CompitoMinimo, type LavoroTrovato } from "./ufficio/caccia.ts";
import { leggiOkr, leggiQuaderno, parolePromessa, scrivaniaDi, testoScrivania } from "./ufficio/scrivania.ts";

const QUI = dirname(fileURLToPath(import.meta.url));
const aIso = (s: string) => s.replace(" ", "T") + ":00Z";
const adesso = Date.parse("2026-12-09T12:00:00Z");
const OGGI = "2026-12-09";
const ROSTER = ["seo", "tech", "account-negozi", "customer-success", "vendite"];
const roster = new Set(ROSTER);
const trova = (titolo: string, quando = "2026-12-01 10:00", senior = "seo") =>
  rigaTrovato({ senior, titolo, perche: "visto il 1/12 sui dati veri, 3 casi", colore: "giallo", quando, roster });
const prendi = (id: string, entro: string, quando = "2026-12-02 09:00", motivo: string | null = null, senior = "seo") =>
  rigaPreso({ senior, id, entro, quando, oggi: quando.slice(0, 10), motivo, roster });
const caccia = (righe: string[], compiti: CompitoMinimo[] = []) =>
  cacciaLavori({ roster: ROSTER, registro: righe.join("\n"), sala: [], compiti, marketplace: null, aIso, adesso });

test("una promessa si scrive per un giorno vero, non passato e non oltre due mesi", () => {
  const a = trova("Completa la scheda Google del forno");
  assert.match(prendi(a.id, "2026-12-12"), /· @seo · PRESO · t-[0-9a-f]{6} · entro 2026-12-12$/);
  assert.throws(() => prendi(a.id, "2026-12-01"), /già passato/);
  assert.throws(() => prendi(a.id, "2026-02-30"), /non è un giorno/);
  assert.throws(() => prendi(a.id, "12/12/2026"), /non è un giorno/);
  assert.throws(() => prendi(a.id, "2027-03-01"), /troppi/);
  assert.throws(() => prendi("t-12", "2026-12-12"), /segno/);
  assert.throws(() => rigaPreso({ senior: "mago", id: a.id, entro: "2026-12-12", quando: "2026-12-02 09:00", oggi: "2026-12-02", roster }), /squadra/);
});

test("un lavoro preso ha la sua data; scaduta e aperta è in ritardo, e viene prima di tutto", () => {
  const a = trova("Completa la scheda Google del forno");
  const b = trova("Rispondi alle recensioni nuove del forno", "2026-12-01 11:00");
  const nuovo = trova("Scrivi la pagina delle domande frequenti", "2026-12-08 10:00");
  const c = caccia([a.riga, b.riga, nuovo.riga, prendi(a.id, "2026-12-06"), prendi(b.id, "2026-12-20")]);
  const per = new Map(c.lavori.map((l) => [l.id, l]));
  assert.equal(per.get(a.id)?.stato, "preso");
  assert.equal(per.get(a.id)?.promessa?.ritardo, 3, "promesso per il 6/12, oggi è il 9/12");
  assert.equal(per.get(b.id)?.promessa?.ritardo, 0);
  assert.equal(per.get(nuovo.id)?.stato, "nuovo");
  assert.equal(c.lavori[0].id, a.id, "la promessa scaduta viene prima anche del lavoro nuovo");
  assert.equal(c.conteggi.presi, 2);
  assert.equal(c.conteggi.inRitardo, 1);
  assert.match(parolePromessa(per.get(a.id)!), /in ritardo di 3 giorni: era promesso per il 6\/12/);
});

test("spostare la data conta: l'ultima vale, le altre sono le volte che è slittata", () => {
  const a = trova("Completa la scheda Google del forno");
  const c = caccia([a.riga, prendi(a.id, "2026-12-05"), prendi(a.id, "2026-12-15", "2026-12-04 18:00", "il fornaio rientra il 14")]);
  const l = c.lavori[0];
  assert.equal(l.promessa?.entro, "2026-12-15");
  assert.equal(l.promessa?.spostata, 1);
  assert.equal(l.promessa?.motivo, "il fornaio rientra il 14");
  assert.equal(l.promessa?.ritardo, 0);
  assert.match(parolePromessa(l), /data spostata 1 volta/);
});

test("un lavoro finito dice se la promessa è stata mantenuta, e un lavoro riaperto riparte senza la promessa vecchia", () => {
  const a = trova("Completa la scheda Google del forno");
  const b = trova("Rispondi alle recensioni nuove del forno", "2026-12-01 11:00");
  const righe = [a.riga, b.riga, prendi(a.id, "2026-12-05"), prendi(b.id, "2026-12-05")];
  righe.push(rigaChiuso({ senior: "seo", id: a.id, esito: "fatto", quando: "2026-12-04 10:00" }));
  righe.push(rigaChiuso({ senior: "seo", id: b.id, esito: "fatto", quando: "2026-12-07 10:00" }));
  const per = new Map(caccia(righe).lavori.map((l) => [l.id, l]));
  assert.equal(per.get(a.id)?.promessa?.ritardo, 0);
  assert.equal(per.get(b.id)?.promessa?.ritardo, 2);
  assert.match(parolePromessa(per.get(a.id)!), /promessa mantenuta/);
  assert.match(parolePromessa(per.get(b.id)!), /finito 2 giorni dopo/);
  // Ritrovato dopo la chiusura: è un lavoro nuovo, la promessa di prima è già stata pagata.
  const ancora = trova("Rispondi alle recensioni nuove del forno", "2026-12-08 10:00");
  const r = caccia([...righe, ancora.riga]).lavori.find((l) => l.id === b.id)!;
  assert.equal(r.stato, "nuovo");
  assert.equal(r.promessa, null);
  // Anche un compito finito chiude la promessa, col giorno in cui è finito.
  const fatto: CompitoMinimo = { id: "c1", aggiornato: "2026-12-10T10:00:00Z", stato: "fatto", chi: "seo", squadra: false, testo: `(lavoro trovato ${a.id})`, esito: "fatto", risposta: null };
  const solo = cacciaLavori({ roster: ROSTER, registro: [a.riga, prendi(a.id, "2026-12-08")].join("\n"), sala: [], compiti: [fatto], marketplace: null, aIso, adesso: Date.parse("2026-12-11T12:00:00Z") });
  assert.equal(solo.lavori[0].stato, "fatto");
  assert.equal(solo.lavori[0].promessa?.ritardo, 2);
});

test("il giorno di Piacenza cambia a mezzanotte di Piacenza, non a quella di Londra", () => {
  assert.equal(giornoRoma(Date.parse("2026-12-09T23:30:00Z")), "2026-12-10");
  assert.equal(giornoRoma(Date.parse("2026-07-09T22:30:00Z")), "2026-07-10");
  assert.equal(giornoRoma(Date.parse("2026-12-09T22:30:00Z")), "2026-12-09");
});

test("il foglio degli obiettivi vero si rilegge: ogni senior col suo numero, l'AD con i suoi due", () => {
  const vero = readFileSync(join(QUI, "../../../MyCity-Vault/05-Soldi-Rischi/OKR-Squadra.md"), "utf8");
  const okr = leggiOkr(vero, new Set(["vendite", "tech", "account-negozi", "marketing"]))!;
  assert.match(okr.aggiornato ?? "", /^\d{4}-\d{2}-\d{2}/);
  assert.equal(okr.righe.get("vendite")?.[0].kpi, "Negozi LIVE nel cluster");
  assert.equal(okr.righe.get("AD")?.length, 2);
  assert.ok(!okr.righe.has("Senior"), "l'intestazione della tabella non è un senior");
  assert.ok(!/\*\*|`/.test(okr.righe.get("AD")![1].target), "niente segni di formattazione nel testo");
  assert.equal(leggiOkr(null, roster), null);
});

test("il quaderno vero si rilegge: quanti esiti, e il più recente per primo", () => {
  const vero = readFileSync(join(QUI, "../../../memoria-squadra/account-negozi.md"), "utf8");
  const q = leggiQuaderno(vero, aIso)!;
  assert.ok(q.esiti >= 40, `account-negozi aveva 48 esiti il 9/12, letti ${q.esiti}`);
  assert.ok(Date.parse(q.ultimi[0].quando) >= Date.parse(q.ultimi[1].quando));
  assert.equal(leggiQuaderno("", aIso)?.esiti, 0);
  assert.equal(leggiQuaderno(null, aIso), null);
});

test("la scrivania mette insieme numero, promesse, passaggi e lavori trovati, e sceglie una prima cosa sola", () => {
  const okr = leggiOkr("---\naggiornato: 2026-09-01 06:55\n---\n| Senior | KPI | Target | Budget |\n|---|---|---|---|\n| 🔎 seo | Pagine trovate su Google | 10 pagine | €0 |\n", roster);
  const quaderno = leggiQuaderno("## Esiti\n- 2026-12-07 10:00 · Scheda Google del forno · V5 · atteso → reale\n- 2026-11-01 10:00 · Titoli delle pagine · V4\n", aIso);
  const a = trova("Completa la scheda Google del forno");
  const b = trova("Rispondi alle recensioni nuove del forno", "2026-12-01 11:00");
  const altrui = trova("Sistema il carrello che si blocca", "2026-12-01 12:00", "tech");
  const c = caccia([a.riga, b.riga, altrui.riga, prendi(a.id, "2026-12-06")]);
  const s = scrivaniaDi({ senior: "seo", okr, quaderno, caccia: c, adesso });
  assert.equal(s.oggi, OGGI);
  assert.equal(s.numero?.[0].kpi, "Pagine trovate su Google");
  assert.equal(s.okrVecchio, true, "fermo dal 1/9: va riletto");
  assert.equal(s.esiti, 2);
  assert.equal(s.ultimoEsito?.giorni, 2);
  assert.equal(s.promesse.length, 1);
  assert.equal(s.inRitardo, 1);
  assert.deepEqual(s.trovati.map((l) => l.id), [b.id]);
  assert.ok(!s.trovati.some((l) => l.senior !== "seo"), "sulla scrivania solo i lavori suoi");
  assert.match(s.primaCosa, /promessa scaduta.*6\/12.*3 giorni/);
  const t = testoScrivania(s);
  assert.match(t, /^LA TUA SCRIVANIA — seo, 9\/12/);
  assert.match(t, /Il tuo numero: Pagine trovate su Google\. Obiettivo: 10 pagine\./);
  assert.match(t, /fermo dal 1\/9/);
  assert.match(t, /Le tue promesse aperte: 1, 1 in ritardo/);
  assert.equal((t.match(/Prima cosa da fare:/g) ?? []).length, 1);
});

test("la prima cosa da fare segue l'ordine di un senior vero", () => {
  const okr = leggiOkr("| 🔎 seo | Pagine | 10 |\n", roster);
  const vuoto = leggiQuaderno("", aIso);
  const vecchio = leggiQuaderno("- 2026-09-01 10:00 · Titoli delle pagine · V4\n", aIso);
  const fresco = leggiQuaderno("- 2026-12-08 10:00 · Titoli delle pagine · V4\n", aIso);
  const a = trova("Completa la scheda Google del forno");
  const primo = (righe: string[], quaderno = fresco, o = okr) => scrivaniaDi({ senior: "seo", okr: o, quaderno, caccia: caccia(righe), adesso }).primaCosa;
  assert.match(primo([a.riga, prendi(a.id, "2026-12-20")]), /Porta avanti.*20\/12/);
  assert.match(primo([a.riga]), /Prendi «Completa la scheda Google del forno» e prometti una data/);
  assert.match(primo([], vecchio), /da 99 giorni/);
  assert.match(primo([], vuoto), /nessun lavoro/);
  assert.match(primo([], fresco, leggiOkr("| 🛠️ tech | Bug | 0 |\n", roster)), /nessun numero/);
  // «Niente» solo con tutte le fonti lette; con il marketplace non letto non si può dire.
  assert.match(primo([], fresco), /non posso dire che non hai niente in sospeso/);
  assert.match(scrivaniaDi({ senior: "seo", okr, quaderno: fresco, caccia: finta([]), adesso }).primaCosa, /^Niente in sospeso/);
});

test("una fonte non letta resta «non letta» anche sulla scrivania", () => {
  const s = scrivaniaDi({ senior: "seo", okr: null, quaderno: null, caccia: null, adesso });
  assert.equal(s.numero, null);
  assert.equal(s.esiti, null);
  assert.deepEqual(s.fonti, { okr: null, quaderno: null, caccia: null });
  const t = testoScrivania(s);
  assert.match(t, /non si legge da qui/);
  assert.match(t, /non vedo .*i lavori trovati/);
  assert.ok(!/Niente in sospeso/.test(t));
  assert.ok(!/nessuna riga per te|nessun lavoro chiuso/.test(t), "non letto non è «niente»");
});

// ─── Le prove del secondo collaudo (9/12) ───

const vuoti = { registro: true, sala: true, compiti: true, marketplace: true } as const;
const finta = (lavori: LavoroTrovato[], fonti: Partial<Caccia["fonti"]> = {}): Caccia => ({
  ora: new Date(adesso).toISOString(),
  lavori,
  fonti: { ...vuoti, ...fonti },
  conteggi: { nuovi: 0, presi: 0, inRitardo: 0, affidati: 0, fatti: 0, chiusi: 0, perColore: { rosso: 0, giallo: 0, verde: 0 } },
});
const lav = (x: Partial<LavoroTrovato> & { id: string; titolo: string }): LavoroTrovato => ({
  senior: "seo",
  da: null,
  perche: "visto sui dati veri del 1/12",
  colore: "giallo",
  fonte: "senior",
  quando: "2026-12-01T10:00:00Z",
  stato: "nuovo",
  compito: "",
  esito: null,
  promessa: null,
  ...x,
});
const promessa = (entro: string, ritardo = 0, chi = "seo", saltate = 0) => ({ entro, chi, quando: "2026-12-02T09:00:00Z", motivo: null, spostata: saltate, saltate, ritardo });
const okrSeo = leggiOkr("| 🔎 seo | Pagine | 10 |\n", roster);
const quadernoFresco = leggiQuaderno("- 2026-12-08 10:00 · Titoli delle pagine · V4\n", aIso);

test("senza il registro la scrivania dice che non vede le promesse, mai «niente in sospeso»", () => {
  const cieca = cacciaLavori({ roster: ROSTER, registro: null, sala: null, compiti: [], marketplace: null, aIso, adesso });
  const s = scrivaniaDi({ senior: "seo", okr: okrSeo, quaderno: quadernoFresco, caccia: cieca, adesso });
  assert.match(s.primaCosa, /Non vedo le tue promesse.*registro dei lavori trovati/);
  assert.ok(s.cieche.some((c) => /registro dei lavori trovati/.test(c)) && s.cieche.some((c) => /registro della squadra/.test(c)), s.cieche.join(" | "));
  const t = testoScrivania(s);
  assert.ok(!/Niente in sospeso/.test(t), "una fonte cieca non è «niente»");
  assert.match(t, /non vedo .*registro dei lavori trovati/);
  // Anche senza i compiti, che portano le promesse fatte dentro un compito: in fondo, non «niente».
  const senzaCompiti = scrivaniaDi({ senior: "seo", okr: okrSeo, quaderno: quadernoFresco, caccia: finta([], { compiti: null }), adesso });
  assert.ok(!/Niente in sospeso/.test(senzaCompiti.primaCosa), senzaCompiti.primaCosa);
  assert.match(senzaCompiti.primaCosa, /compiti dell'ufficio/);
  // Una promessa scaduta che si vede resta la prima cosa, anche se un'altra fonte è cieca.
  const tardi = finta([lav({ id: "t-aaaaaa", titolo: "Completa la scheda Google", stato: "preso", promessa: promessa("2026-12-06", 3) })], { compiti: null });
  assert.match(scrivaniaDi({ senior: "seo", okr: okrSeo, quaderno: quadernoFresco, caccia: tardi, adesso }).primaCosa, /promessa scaduta/);
});

test("i giorni dall'ultimo lavoro si contano sul calendario di Piacenza", () => {
  // Chiuso alle 23:50 di Piacenza dell'8/12 (22:50 a Londra); sono le 03:27 del 9/12 a Piacenza.
  const q = leggiQuaderno("- 2026-12-08 22:50 · Chiuso il giro della sera · V4\n", aIso);
  const notte = Date.parse("2026-12-09T02:27:00Z");
  const s = scrivaniaDi({ senior: "seo", okr: okrSeo, quaderno: q, caccia: finta([]), adesso: notte });
  assert.equal(s.ultimoEsito?.giorni, 1);
  assert.match(testoScrivania(s), /Ultimo lavoro chiuso: ieri,/);
  const q4 = leggiQuaderno("- 2026-12-05 22:30 · Pagine nuove · V4\n", aIso); // 23:30 del 5/12 a Piacenza
  assert.equal(scrivaniaDi({ senior: "seo", okr: okrSeo, quaderno: q4, caccia: finta([]), adesso: notte }).ultimoEsito?.giorni, 4);
});

test("una promessa sta sulla scrivania di chi l'ha fatta", () => {
  const a = trova("Completa la scheda Google del forno");
  const c = caccia([a.riga, prendi(a.id, "2026-12-20", "2026-12-02 09:00", null, "AD")]);
  const seo = scrivaniaDi({ senior: "seo", okr: okrSeo, quaderno: quadernoFresco, caccia: c, adesso });
  const ad = scrivaniaDi({ senior: "AD", okr: okrSeo, quaderno: quadernoFresco, caccia: c, adesso });
  assert.equal(seo.promesse.length, 0, "la data l'ha data l'AD: ne risponde l'AD");
  assert.deepEqual(ad.promesse.map((l) => l.id), [a.id]);
});

test("una data spostata quando era già passata resta una data mancata", () => {
  const a = trova("Completa la scheda Google del forno");
  const tardi = caccia([a.riga, prendi(a.id, "2026-12-04"), prendi(a.id, "2026-12-20", "2026-12-06 09:00", "il fornaio era chiuso")]);
  const p = tardi.lavori[0].promessa!;
  assert.equal(p.ritardo, 0);
  assert.equal(p.saltate, 1);
  assert.match(parolePromessa(tardi.lavori[0]), /già passata/);
  assert.equal(scrivaniaDi({ senior: "seo", okr: okrSeo, quaderno: quadernoFresco, caccia: tardi, adesso }).parola.mancate, 1);
  const inTempo = caccia([a.riga, prendi(a.id, "2026-12-04"), prendi(a.id, "2026-12-20", "2026-12-03 09:00", "manca una foto")]);
  assert.equal(inTempo.lavori[0].promessa!.saltate, 0, "spostata prima della scadenza: non è mancata");
  assert.ok(!/già passata/.test(parolePromessa(inTempo.lavori[0])));
});

test("la prima cosa: promessa scaduta, poi il passaggio, poi la promessa vicina, poi il lavoro trovato", () => {
  const tardi = lav({ id: "t-000001", titolo: "Finisci le pagine dei negozi", stato: "preso", promessa: promessa("2026-12-06", 3) });
  const passaggio = lav({ id: "t-000002", titolo: "Raccogli il lavoro che ti ha passato tech", fonte: "passaggio", da: "tech" });
  const vicina = lav({ id: "t-000003", titolo: "Rispondi alle recensioni", stato: "preso", promessa: promessa("2026-12-15") });
  const trovato = lav({ id: "t-000004", titolo: "Sistema i titoli delle pagine" });
  const primo = (l: LavoroTrovato[]) => scrivaniaDi({ senior: "seo", okr: okrSeo, quaderno: quadernoFresco, caccia: finta(l), adesso }).primaCosa;
  assert.match(primo([trovato, vicina, passaggio, tardi]), /promessa scaduta: «Finisci le pagine/);
  assert.match(primo([trovato, vicina, passaggio]), /passaggio di tech/);
  assert.match(primo([trovato, vicina]), /Porta avanti «Rispondi alle recensioni»/);
  assert.match(primo([trovato]), /Prendi «Sistema i titoli/);
});

test("le promesse finite non sono aperte, e la parola conta in tempo e dopo la data", () => {
  const mantenuta = lav({ id: "t-000005", titolo: "Scheda Google del forno", stato: "chiuso", promessa: promessa("2026-12-06", 0) });
  const tarda = lav({ id: "t-000006", titolo: "Pagine dei negozi", stato: "fatto", promessa: promessa("2026-12-03", 2) });
  const aperta = lav({ id: "t-000007", titolo: "Recensioni nuove", stato: "preso", promessa: promessa("2026-12-15") });
  const s = scrivaniaDi({ senior: "seo", okr: okrSeo, quaderno: quadernoFresco, caccia: finta([mantenuta, tarda, aperta]), adesso });
  assert.deepEqual(s.promesse.map((l) => l.id), ["t-000007"]);
  assert.deepEqual(s.parola, { inTempo: 1, inRitardo: 1, mancate: 0 });
  assert.match(testoScrivania(s), /La tua parola: 1 promesse mantenute in tempo, 1 finite dopo la data\./);
});

test("il tetto della promessa è di 60 giorni esatti", () => {
  const a = trova("Completa la scheda Google del forno");
  assert.match(prendi(a.id, "2027-01-31"), /entro 2027-01-31$/); // 60 giorni dal 2/12
  assert.throws(() => prendi(a.id, "2027-02-01"), /troppi/); // 61
});

test("il quaderno scritto in disordine dà comunque il più recente per primo", () => {
  const q = leggiQuaderno("- 2026-11-01 10:00 · Titoli · V4\n- 2026-12-07 10:00 · Scheda Google · V5\n- 2026-10-01 10:00 · Pagine · V3\n", aIso)!;
  assert.equal(q.ultimi[0].cosa, "Scheda Google");
  assert.deepEqual(q.ultimi.map((e) => e.cosa), ["Scheda Google", "Titoli", "Pagine"]);
});
