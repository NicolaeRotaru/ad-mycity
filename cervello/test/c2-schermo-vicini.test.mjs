// L'UFFICIO SULLO SCHERMO — i fumetti di vicini con un compito a testa non si coprono.
//
// Il Pannello vero, guidato da un browser vero, come in `c2-schermo.test.mjs`. Le prove dei fumetti stanno in tre
// file a parte perché insieme superavano il tetto di 280 secondi che il banco concede a ogni file (11/12/2026).
// Come si esegue: `node cervello/test/c2-schermo-vicini.test.mjs`. Se il Pannello non parte, la prova è ROSSA.

import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { saltaSeNonSiPuo, accendi, spegni, TELEFONO_UFFICIO, apriUfficio, compitoFinto, sovrapposti } from "./schermo-comune.mjs";

saltaSeNonSiPuo([]);

// L'avvio del Pannello sta in `aiuto-pannello.mjs` e il resto in `schermo-comune.mjs`; il browser lo lancia questo file.
before(async () => {
  await accendi(({ chromium }) => chromium.launch({ headless: true }));
});

after(spegni);

// 10/12/2026 — quarto collaudo del fumetto: quando due o tre vicini hanno un compito a testa, i loro fumetti finivano
// uno sopra l'altro (17 coppie di scrivanie vicine su 70 a 375 punti), il «!» rosso spariva sotto un altro fumetto e il
// tocco sul fumetto che si vede apriva la scheda del vicino. Gruppi presi dal collaudo: AI Lab, Prodotto & Design con un
// errore, Engineering nell'ultima fila (sotto non c'è spazio), e la prima fila con una voce scelta.
// ROSSA sul codice del commit 5975de50c: lì i fumetti di AI Lab stavano a [275,313] e [288,313].
test("UFFICIO · sul telefono i fumetti di vicini con un compito a testa non si coprono, e il tocco apre la scheda giusta", async () => {
  const CONSEGNATO = ["frontend-dev", "qa"];
  const gruppi = [
    { casi: [["prompt-engineer", "in_corso"], ["ai-video", "in_corso"]] },
    { casi: [["product-manager", "in_corso"], ["designer", "errore"], ["qa-designer", "in_corso"]] },
    { casi: [["tech", "in_corso"], ["backend-dev", "in_corso"], ["devops-sre", "in_corso"]] },
    { casi: [["fraud-risk", "in_corso"], ["brand-protection", "errore"], ["account-security", "in_corso"]], voce: /Ha consegnato/ },
  ];
  const leggi = (pg) => pg.evaluate(() => {
    const c = document.querySelector(".uf-stage canvas[role=img]");
    const P = c.__pianta || {};
    const cr = c.getBoundingClientRect();
    const t = document.querySelector("[data-tasto-filtro]")?.getBoundingClientRect();
    return { fumetti: P.fumetti || [], targhe: P.targhe || [], tasto: t ? [t.left - cr.left, t.top - cr.top, t.width, t.height] : null, w: cr.width, h: cr.height };
  });
  for (const viewport of [{ width: 375, height: 812 }, { width: 360, height: 740 }]) {
    for (const gr of gruppi) {
      const compiti = gr.casi.map(([chi, stato], i) => compitoFinto(`ffffffff-1000-4000-8000-00000000000${i}`, chi, stato, 7 + i));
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
      if (gr.voce) await p.getByRole("button", { name: gr.voce }).first().click();
      await p.locator(".uf-stage canvas[role=img]").scrollIntoViewIfNeeded();
      await p.waitForTimeout(1500);
      const dove = `${viewport.width}×${viewport.height}, ${gr.casi.map((c) => c[0]).join(" + ")}${gr.voce ? " con la voce scelta" : ""}`;
      const m = await leggi(p);
      assert.deepEqual(m.fumetti.map((f) => f[4]).sort(), gr.casi.map((c) => c[0]).sort(), `${dove}: i fumetti dei compiti non ci sono tutti`);
      for (let i = 0; i < m.fumetti.length; i++) {
        const f = m.fumetti[i];
        for (let k = i + 1; k < m.fumetti.length; k++) {
          const g = m.fumetti[k];
          assert.ok(!sovrapposti(f, g), `${dove}: il fumetto di ${f[4]} (${f.slice(0, 4).map(Math.round)}) e quello di ${g[4]} (${g.slice(0, 4).map(Math.round)}) si coprono`);
        }
        const coperte = m.targhe.filter((t) => sovrapposti(f, t)).map((t) => t[4]);
        assert.deepEqual(coperte, [], `${dove}: il fumetto di ${f[4]} copre il nome di ${coperte.join(", ")}`);
        if (m.tasto) assert.ok(!sovrapposti(f, m.tasto), `${dove}: il fumetto di ${f[4]} sta sotto il tasto «Vedi solo»`);
        assert.ok(f[0] >= 0 && f[1] >= 0 && f[0] + f[2] <= m.w && f[1] + f[3] <= m.h, `${dove}: il fumetto di ${f[4]} esce dalla pianta`);
      }
      // Il tocco al centro di ogni fumetto apre la scheda di chi lo porta. La pianta si rilegge a ogni tocco: la persona
      // scelta cambia i posti liberi.
      for (const [chi] of gr.casi) {
        await p.locator(".uf-stage canvas[role=img]").scrollIntoViewIfNeeded();
        await p.waitForTimeout(400);
        const f = (await leggi(p)).fumetti.find((x) => x[4] === chi);
        const box = await p.locator(".uf-stage canvas[role=img]").boundingBox();
        await p.mouse.click(box.x + f[0] + f[2] / 2, box.y + f[1] + f[3] / 2);
        await p.waitForTimeout(600);
        assert.equal(await p.locator(`[aria-label="La scheda di ${chi}"]`).count(), 1, `${dove}: toccato il fumetto di ${chi} (${f.slice(0, 4).map(Math.round)}), ma la sua scheda non si è aperta`);
      }
      assert.deepEqual(errori, []);
      await p.close();
    }
  }
});
