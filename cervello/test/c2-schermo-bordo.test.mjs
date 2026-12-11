// L'UFFICIO SULLO SCHERMO — il fumetto di chi è fuori dallo schermo, sul bordo e col pizzico.
//
// Il Pannello vero, guidato da un browser vero, come in `c2-schermo.test.mjs`. Le prove dei fumetti stanno in tre
// file a parte perché insieme superavano il tetto di 280 secondi che il banco concede a ogni file (11/12/2026).
// Come si esegue: `node cervello/test/c2-schermo-bordo.test.mjs`. Se il Pannello non parte, la prova è ROSSA.

import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { saltaSeNonSiPuo, accendi, spegni, TELEFONO_UFFICIO, apriUfficio, compitoFinto, guardaFumetti, scriviF } from "./schermo-comune.mjs";

saltaSeNonSiPuo([]);

// L'avvio del Pannello sta in `aiuto-pannello.mjs` e il resto in `schermo-comune.mjs`; il browser lo lancia questo file.
before(async () => {
  await accendi(({ chromium }) => chromium.launch({ headless: true }));
});

after(spegni);

// 10/12/2026 — quinto e sesto collaudo del fumetto: sul telefono la pianta non entra tutta nello schermo (a 375 punti
// restano fuori 70 senior su 202) e il fumetto di chi sta fuori veniva tirato dentro, posato sul bordo sopra un'altra
// persona o un'altra stanza; con un ufficio aperto entravano i fumetti delle altre stanze. Il sesto collaudo ha trovato
// la fascia appena oltre il bordo (fino a 13 punti): lì la persona non si vede già più, ma la cura la contava «a cavallo»
// e la prova di allora la saltava, perché decideva chi è invisibile con la stessa regola del codice.
// 11/12/2026 — settimo collaudo: col pizzico la persona è larga 35 punti, e chi aveva il centro appena oltre il bordo
// ne mostrava ancora metà, ma il fumetto spariva. Qui la prova decide da sola guardando il corpo intero alla scala di
// adesso (seduta, da 1,1 caselle sopra il centro a 1,03 sotto, 0,53 per lato), con un margine che non è quello del codice:
// invisibile è chi ha tutto il corpo più di 1 punto oltre il bordo, e allora nessun pezzo del suo fumetto resta dentro;
// visibile è chi mostra almeno 3 punti per 3 di corpo, e allora almeno 4 punti per 4 del suo fumetto stanno dentro.
// ROSSA sul commit 648994386 (cfo a 396,24 col fumetto dentro a 296,42), sul 22d667ae8 (vendite a 360: centro a 345,
// tela larga 332, il «!» dentro Prodotto & Design a 304,225) e sul 6063bdf65 (col pizzico, chi è tagliato dal bordo
// resta senza fumetto).

test("UFFICIO · sul telefono il fumetto di chi è fuori dallo schermo resta fuori con lui, anche appena oltre il bordo e con un ufficio aperto", async () => {
  const CONSEGNATO = ["frontend-dev", "qa"];
  const T375 = { width: 375, height: 812 }, T360 = { width: 360, height: 740 };
  const TRE = [["cfo", "in_corso"], ["vendite", "errore"], ["legale-privacy", "in_corso"]];
  const SICUREZZA = [["marketing", "in_corso"], ["seo", "errore"], ["dpo", "in_corso"], ["commercialista", "in_corso"]];
  const casi = [
    { vp: T375, compiti: TRE },
    { vp: T360, compiti: TRE },
    { vp: T375, compiti: [["segreteria-ea", "in_corso"]] },
    // al lavoro porta il cartellino col nome, che resta dentro il bordo: il fumetto non gli si attacca accanto
    { vp: T375, compiti: [["segreteria-ea", "in_corso"]], lavora: true },
    // il dito porta la pianta al suo inizio a sinistra, come suggerisce la pianta stessa
    { vp: T375, compiti: [["marketing", "in_corso"]], trascina: true },
    { vp: T375, compiti: SICUREZZA, ufficio: /Sicurezza/ },
    { vp: T360, compiti: SICUREZZA, ufficio: /Sicurezza/ },
    // la fascia appena oltre il bordo: a 375 punti questi tre hanno il centro da 4 a 8 punti oltre il bordo sinistro
    { vp: T375, compiti: [["search-reco-scientist", "in_corso"], ["q-commerce-ops", "errore"], ["account-servizi", "in_corso"]], banda: true },
  ];
  for (const caso of casi) {
    const compiti = caso.compiti.map(([chi, stato], i) => compitoFinto(`ffffffff-2000-4000-8000-00000000000${i}`, chi, stato, 7 + i));
    const chi = new Set(caso.compiti.map((c) => c[0]));
    const { p, errori } = await apriUfficio({ ...TELEFONO_UFFICIO, viewport: caso.vp }, async (pg) => {
      await pg.route("**/api/ufficio/compito", (r) => (r.request().method() === "GET" ? r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ compiti }) }) : r.fallback()));
      await pg.route("**/api/ufficio", async (r) => {
        const risposta = await r.fetch();
        if (risposta.status() !== 200) return r.fulfill({ response: risposta });
        const j = await risposta.json();
        for (const s of j.senior) s.stato = caso.lavora && chi.has(s.nome) ? "lavora" : CONSEGNATO.includes(s.nome) ? "consegnato" : "sveglio";
        return r.fulfill({ response: risposta, json: j });
      });
    });
    const dove = `${caso.vp.width}×${caso.vp.height}, ${[...chi].join(" + ")}${caso.lavora ? " al lavoro" : ""}${caso.trascina ? " dopo il trascinamento" : ""}${caso.ufficio ? " con Sicurezza aperta" : ""}`;
    if (caso.ufficio) {
      const tasto = p.locator('nav[aria-label="Gli uffici"] button').filter({ hasText: caso.ufficio }).first();
      await tasto.click();
      await p.waitForTimeout(1200);
      assert.equal(await tasto.getAttribute("aria-pressed"), "true", `${dove}: l'ufficio non si è aperto`);
    }
    await p.locator(".uf-stage canvas[role=img]").scrollIntoViewIfNeeded();
    if (caso.trascina) {
      const box = await p.locator(".uf-stage canvas[role=img]").boundingBox();
      const cdp = await p.context().newCDPSession(p);
      const dito = (type, x, y) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x, y, id: 1 }] });
      for (let volta = 0; volta < 2; volta++) {
        const y = box.y + 300;
        await dito("touchStart", box.x + 30, y);
        for (let i = 1; i <= 12; i++) await dito("touchMove", box.x + 30 + i * 22, y);
        await dito("touchEnd");
        await p.waitForTimeout(500);
      }
    }
    await p.waitForTimeout(1500);
    const m = await p.evaluate(() => {
      const c = document.querySelector(".uf-stage canvas[role=img]");
      const r = c.getBoundingClientRect();
      const P = c.__pianta || {};
      return { fumetti: P.fumetti || [], k: P.cam ? P.cam.k : 0, w: r.width, h: r.height };
    });
    assert.deepEqual(m.fumetti.map((f) => f[4]).sort(), [...chi].sort(), `${dove}: i fumetti dei compiti non ci sono tutti`);
    assert.ok(m.k > 0, `${dove}: la pianta non dice a che scala è disegnata`);
    // Dopo il nome, ogni fumetto porta dove sta la sua persona sullo schermo.
    const { fuori, visti } = guardaFumetti(m.fumetti, m.k, m.w, m.h);
    assert.ok(fuori.length >= 1, `${dove}: nessuna di queste persone è fuori dallo schermo, la prova non guarda niente (${m.fumetti.map(scriviF).join("; ")})`);
    if (caso.banda) assert.ok(fuori.some((x) => x.oltre <= 6), `${dove}: nessuno sta appena oltre il bordo, la fascia non è guardata (${fuori.map((x) => `${x.f[4]} oltre di ${x.oltre.toFixed(1)}`).join("; ")})`);
    for (const x of fuori) assert.ok(!x.dentro, `${dove}: ${x.f[4]} non si vede (il corpo è ${x.oltre.toFixed(1)} punti oltre il bordo di una pianta ${Math.round(m.w)}×${Math.round(m.h)}), ma il fumetto è dentro: ${scriviF(x.f)}`);
    for (const x of visti) assert.ok(x.dentro, `${dove}: ${x.f[4]} si vede, ma il fumetto non è sullo schermo: ${scriviF(x.f)}`);
    assert.deepEqual(errori, []);
    await p.close();
  }
});

// 11/12/2026 — settimo collaudo: ingrandita col pizzico, la pianta passa sotto il dito a passi di 40 punti. A ogni passo
// chi è tagliato a metà dal bordo tiene il fumetto sullo schermo, e chi è sparito oltre il bordo lo porta via con sé.
test("UFFICIO · col pizzico, chi è tagliato dal bordo tiene il fumetto e chi è sparito lo porta fuori con sé", async () => {
  const VENTIQUATTRO = "marketing:in_corso,ux-designer:in_corso,ai-designer:errore,backend-dev:in_corso,qa:in_corso,influencer-partnership:errore,traffic-manager:in_corso,copywriter-campagne:in_corso,formazione-negozianti:errore,bandi-per-negozi:in_corso,rete-vendita-esterna:in_corso,punti-ritiro:errore,geomarketing:in_corso,release-manager:in_corso,qualita-schede:errore,fraud-risk:in_corso,authentication-prodotti:in_corso,enterprise-risk:errore,corporate-strategy:in_corso,people-talent:in_corso,search-relevance:errore,courier-acquisition:in_corso,consulente-lavoro:in_corso,avvocato-lavoro:errore"
    .split(",").map((x) => x.split(":"));
  const compiti = VENTIQUATTRO.map(([chi, stato], i) => compitoFinto(`ffffffff-3000-4000-8000-${String(i).padStart(12, "0")}`, chi, stato, 7 + i));
  const { p, errori } = await apriUfficio({ ...TELEFONO_UFFICIO, viewport: { width: 375, height: 812 } }, async (pg) => {
    await pg.route("**/api/ufficio/compito", (r) => (r.request().method() === "GET" ? r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ compiti }) }) : r.fallback()));
  });
  const tela = p.locator(".uf-stage canvas[role=img]");
  await tela.scrollIntoViewIfNeeded();
  const box = await tela.boundingBox();
  const cdp = await p.context().newCDPSession(p);
  const tocca = (type, punti) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: punti });
  // il pizzico: due dita che si allargano da 30 a 180 punti attorno a 170,250
  const cx = box.x + 170, cy = box.y + 250, due = (d) => [{ x: cx - d / 2, y: cy, id: 1 }, { x: cx + d / 2, y: cy, id: 2 }];
  await tocca("touchStart", due(30));
  for (let i = 1; i <= 12; i++) { await tocca("touchMove", due(30 + (150 * i) / 12)); await p.waitForTimeout(16); }
  await tocca("touchEnd", []);
  await p.waitForTimeout(600);
  const misura = () => p.evaluate(() => {
    const c = document.querySelector(".uf-stage canvas[role=img]");
    const r = c.getBoundingClientRect();
    const P = c.__pianta || {};
    return { fumetti: P.fumetti || [], k: P.cam ? P.cam.k : 0, cam: P.cam ? [Math.round(P.cam.ox), Math.round(P.cam.oy)] : null, w: r.width, h: r.height };
  });
  const primo = await misura();
  assert.ok(primo.k >= 20, `il pizzico non ha ingrandito la pianta (scala ${primo.k})`);
  const sbagli = [], tagliati = new Set();
  let fuoriVisti = 0, ultimo = primo;
  // Passi di 23 e 29 punti, non tondi: le scrivanie stanno a distanze regolari, e con un passo tondo le persone
  // arriverebbero al bordo sempre nello stesso punto, mai a metà. Il dito in verticale fa scorrere la pagina, quindi la
  // pianta si sposta col mouse, che la trascina in tutte e due le direzioni.
  const passi = [...Array(26).fill([-23, 0]), ...Array(14).fill([0, -29]), ...Array(17).fill([23, 0])];
  for (let n = 0; n < passi.length; n++) {
    const [dx, dy] = passi[n], x0 = box.x + box.width / 2, y0 = box.y + Math.min(box.height / 2, 300);
    await p.mouse.move(x0, y0);
    await p.mouse.down();
    for (let j = 1; j <= 4; j++) await p.mouse.move(x0 + (dx * j) / 4, y0 + (dy * j) / 4);
    await p.mouse.up();
    await p.waitForTimeout(250);
    const m = await misura();
    ultimo = m;
    const g = guardaFumetti(m.fumetti, m.k, m.w, m.h);
    fuoriVisti += g.fuori.length;
    for (const t of g.tagliati) tagliati.add(t);
    for (const x of g.fuori) if (x.dentro) sbagli.push(`passo ${n + 1}: ${x.f[4]} non si vede (corpo ${x.oltre.toFixed(1)} punti oltre il bordo), ma il fumetto è dentro: ${scriviF(x.f)}`);
    for (const x of g.visti) if (!x.dentro) sbagli.push(`passo ${n + 1}: ${x.f[4]} si vede, ma il fumetto non è sullo schermo: ${scriviF(x.f)}`);
  }
  assert.ok(tagliati.size >= 1, `in ${passi.length} passi nessuno è rimasto tagliato a metà dal bordo: la prova non guarda il caso del settimo collaudo (la pianta è passata da ${primo.cam} a ${ultimo.cam}, scala ${primo.k}; alla fine: ${ultimo.fumetti.map(scriviF).join("; ")})`);
  assert.ok(fuoriVisti >= 1, `in ${passi.length} passi nessuno è sparito oltre il bordo: la prova non guarda niente`);
  assert.deepEqual(sbagli, [], `su una pianta ingrandita (scala ${primo.k.toFixed(1)}), ${sbagli.length} fumetti al posto sbagliato`);
  assert.deepEqual(errori, []);
  await p.close();
});
