// L'UFFICIO SULLO SCHERMO — la busta delle risposte e i fumetti che non coprono i nomi delle stanze.
//
// Il Pannello vero, guidato da un browser vero, come in `c2-schermo.test.mjs`. Le prove dei fumetti stanno in tre
// file a parte perché insieme superavano il tetto di 280 secondi che il banco concede a ogni file (11/12/2026).
// Come si esegue: `node cervello/test/c2-schermo-fumetti.test.mjs`. Se il Pannello non parte, la prova è ROSSA.

import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { saltaSeNonSiPuo, accendi, spegni, PIANTA, TELEFONO_UFFICIO, apriUfficio, compitoFinto, sovrapposti } from "./schermo-comune.mjs";

saltaSeNonSiPuo([]);

// L'avvio del Pannello sta in `aiuto-pannello.mjs` e il resto in `schermo-comune.mjs`; il browser lo lancia questo file.
before(async () => {
  await accendi(({ chromium }) => chromium.launch({ headless: true }));
});

after(spegni);

// ─── LA POSTA E I FUMETTI NON ESCONO E NON COPRONO (collaudo del 10/12/2026) ─────────────────────────────
// Il secondo collaudo ha trovato due cose che le prove qui sopra non vedevano: la busta delle risposte da leggere,
// spostandosi a destra di etichetta in etichetta, usciva dalla pianta su quasi ogni schermo; e sul telefono il fumetto
// di un compito in coda, per un senior della prima fila senza segnalino, copriva il nome della stanza.

test("UFFICIO · la busta delle risposte da leggere sta accanto a «Nicola», dentro la pianta, su ogni schermo", async () => {
  const quattro = ["seo", "tech", "finanza", "vendite"].map((chi, i) => compitoFinto(`eeeeeeee-0000-4000-8000-00000000000${i}`, chi, "fatto", 20 + i));
  for (const viewport of [{ width: 1440, height: 900 }, { width: 1280, height: 800 }, { width: 1024, height: 768 }]) {
    const { p, errori } = await apriUfficio({ viewport, reducedMotion: "reduce" }, async (pg) => {
      // Le risposte risultano da leggere: la prima visita è «vecchia», e nessuna è stata aperta.
      await pg.addInitScript(() => localStorage.setItem("ufficio.letti.base", "2026-01-01T00:00:00.000Z"));
      await pg.route("**/api/ufficio/compito", (r) => (r.request().method() === "GET" ? r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ compiti: quattro }) }) : r.fallback()));
    });
    await p.waitForTimeout(1500);
    const m = await p.evaluate(() => {
      const c = document.querySelector('.uf-stage canvas[role="img"]');
      const P = c.__pianta || {};
      return { posta: P.posta, larga: c.getBoundingClientRect().width, alta: c.getBoundingClientRect().height, targhe: P.targhe || [] };
    });
    const dove = `${viewport.width}×${viewport.height}`;
    assert.ok(m.posta, `${dove}: con quattro risposte da leggere la busta non c'è`);
    const [x, y, w, h] = m.posta;
    assert.ok(x >= 0 && y >= 0 && x + w <= m.larga && y + h <= m.alta, `${dove}: la busta esce dalla pianta (${[x, y, w, h].map(Math.round)} su ${Math.round(m.larga)}×${Math.round(m.alta)})`);
    const coperte = m.targhe.filter((t) => sovrapposti(m.posta, t)).map((t) => t[4]);
    assert.deepEqual(coperte, [], `${dove}: la busta copre il nome di ${coperte.join(", ")}`);
    const nicola = m.targhe.find((t) => t[4] === "Nicola");
    assert.ok(nicola, `${dove}: non trovo il nome «Nicola» sulla pianta`);
    const distanza = Math.hypot(x + w / 2 - (nicola[0] + nicola[2] / 2), y + h / 2 - (nicola[1] + nicola[3] / 2));
    assert.ok(distanza < 120, `${dove}: la busta è a ${Math.round(distanza)} punti da «Nicola», non sulla sua scrivania`);
    assert.deepEqual(errori, []);
    await p.close();
  }
});

test("UFFICIO · sul telefono il fumetto di un compito in coda o in errore non copre il nome di una stanza", async () => {
  for (const viewport of [{ width: 375, height: 812 }, { width: 360, height: 740 }]) {
    for (const stato of ["in_attesa", "errore"]) {
      const compiti = ["seo", "marketing"].map((chi, i) => compitoFinto(`ffffffff-0000-4000-8000-00000000000${i}`, chi, stato, 2 + i));
      const { p, errori } = await apriUfficio({ ...TELEFONO_UFFICIO, viewport }, (pg) =>
        pg.route("**/api/ufficio/compito", (r) => (r.request().method() === "GET" ? r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ compiti }) }) : r.fallback())),
      );
      await p.locator(PIANTA).scrollIntoViewIfNeeded();
      await p.waitForTimeout(1500);
      const m = await p.evaluate(() => {
        const P = document.querySelector('.uf-stage canvas[role="img"]').__pianta || {};
        return { fumetti: P.fumetti || [], targhe: P.targhe || [] };
      });
      const dove = `${viewport.width}×${viewport.height}, ${stato}`;
      assert.deepEqual(m.fumetti.map((f) => f[4]).sort(), ["marketing", "seo"], `${dove}: i fumetti dei due compiti non ci sono`);
      for (const f of m.fumetti) {
        const coperte = m.targhe.filter((t) => sovrapposti(f, t)).map((t) => t[4]);
        assert.deepEqual(coperte, [], `${dove}: il fumetto di ${f[4]} copre il nome di ${coperte.join(", ")}`);
      }
      assert.deepEqual(errori, []);
      await p.close();
    }
  }
});

// Terzo collaudo del 10/12: sul telefono, scelta una voce in «Il punto», il fumetto di un compito nella prima fila
// saltava in cima alla pianta, sopra il nome di una stanza e sotto il tasto «Vedi solo». Lo spazio tenuto libero per
// il tasto era misurato sul computer e copriva tutta la prima fila: nessun posto restava libero, e il fumetto saliva.
// ROSSA sul codice di prima (marketing a 375 e a 360, il «!» di fraud-risk sopra «Sicu…»).
test("UFFICIO · sul telefono, con una voce scelta, il fumetto non copre il nome di una stanza né il tasto «Vedi solo»", async () => {
  const CONSEGNATO = ["contabilita", "designer"];
  for (const viewport of [{ width: 375, height: 812 }, { width: 360, height: 740 }]) {
    const compiti = [compitoFinto("ffffffff-0000-4000-8000-0000000000a1", "marketing", "in_corso", 7), compitoFinto("ffffffff-0000-4000-8000-0000000000a2", "fraud-risk", "errore", 9), compitoFinto("ffffffff-0000-4000-8000-0000000000a3", "seo", "in_attesa", 3)];
    const { p, errori } = await apriUfficio({ ...TELEFONO_UFFICIO, viewport }, async (pg) => {
      await pg.route("**/api/ufficio/compito", (r) => (r.request().method() === "GET" ? r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ compiti }) }) : r.fallback()));
      await pg.route("**/api/ufficio", async (r) => {
        const risposta = await r.fetch();
        if (risposta.status() !== 200) return r.fulfill({ response: risposta });
        const j = await risposta.json();
        for (const s of j.senior) s.stato = CONSEGNATO.includes(s.nome) ? "consegnato" : "sveglio";
        return r.fulfill({ response: risposta, json: j });
      });
    });
    await p.getByRole("button", { name: /Ha consegnato/ }).first().click();
    await p.locator(PIANTA).scrollIntoViewIfNeeded();
    await p.waitForTimeout(1500);
    const m = await p.evaluate(() => {
      const c = document.querySelector('.uf-stage canvas[role="img"]');
      const P = c.__pianta || {};
      const cr = c.getBoundingClientRect();
      const t = [...document.querySelectorAll("button")].find((b) => /Vedi solo/.test(b.textContent || ""));
      const r = t?.getBoundingClientRect();
      return { fumetti: P.fumetti || [], targhe: P.targhe || [], tasto: r ? [r.left - cr.left, r.top - cr.top, r.width, r.height] : null, w: cr.width, h: cr.height };
    });
    const dove = `${viewport.width}×${viewport.height}`;
    assert.ok(m.tasto, `${dove}: il tasto «Vedi solo» non c'è`);
    assert.deepEqual(m.fumetti.map((f) => f[4]).sort(), ["fraud-risk", "marketing", "seo"], `${dove}: i fumetti dei tre compiti non ci sono`);
    for (const f of m.fumetti) {
      const coperte = m.targhe.filter((t) => sovrapposti(f, t)).map((t) => t[4]);
      assert.deepEqual(coperte, [], `${dove}: il fumetto di ${f[4]} (${f.slice(0, 4).map(Math.round)}) copre il nome di ${coperte.join(", ")}`);
      assert.ok(!sovrapposti(f, m.tasto), `${dove}: il fumetto di ${f[4]} (${f.slice(0, 4).map(Math.round)}) sta sotto il tasto «Vedi solo» (${m.tasto.map(Math.round)})`);
      assert.ok(f[0] >= 0 && f[1] >= 0 && f[0] + f[2] <= m.w && f[1] + f[3] <= m.h, `${dove}: il fumetto di ${f[4]} esce dalla pianta`);
    }
    assert.deepEqual(errori, []);
    await p.close();
  }
});
