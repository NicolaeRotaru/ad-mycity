// L'UFFICIO SULLO SCHERMO — di giorno, al tramonto e di notte, col brutto tempo di Piacenza.
//
// Il Pannello vero, guidato da un browser vero, come in `c2-schermo.test.mjs`.
// Come si esegue: `node cervello/test/c2-schermo-sera.test.mjs`. Se il Pannello non parte, la prova è ROSSA.
//
// 11/12/2026 — dalle 17:04 cinque prove dei fumetti erano rosse su ogni richiesta, e si pensava all'ora: alle 17
// l'Ufficio passa al tramonto. Rifatte con l'ora e il meteo fermati dalla prova, erano verdi a mezzogiorno, alle 17:30
// e alle 22, e rosse solo con la nebbia: il velo del meteo è una seconda tela sopra la pianta, e le prove cercavano «la
// tela». Le pagine erano giuste. Nel rifarle è uscito però un difetto vero: il cielo si calcolava sia sul server sia
// nel browser, e quando le due ore davano luci diverse React segnalava l'errore e lo sfondo restava quello del server.
// Qui la sera e la notte si guardano davvero, ognuna col suo brutto tempo e il velo steso: la luce detta in alto e lo
// sfondo sono quelli dell'ora del browser, i fumetti non coprono i nomi delle stanze e non escono dalla pianta, il
// tocco passa attraverso il velo e apre la scheda giusta, e in console non c'è nessun errore.
// ROSSA sul codice di prima: con l'orologio del browser su una luce diversa da quella del server, l'errore di
// idratazione in console. Le luci sono tre, quindi almeno due sono diverse da quella del server a qualunque ora.

import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { saltaSeNonSiPuo, accendi, spegni, PIANTA, TELEFONO_UFFICIO, apriUfficio, compitoFinto, sovrapposti, istanteDiPiacenza, meteoRisposto } from "./schermo-comune.mjs";

saltaSeNonSiPuo([]);

// L'avvio del Pannello sta in `aiuto-pannello.mjs` e il resto in `schermo-comune.mjs`; il browser lo lancia questo file.
before(async () => {
  await accendi(({ chromium }) => chromium.launch({ headless: true }));
});

after(spegni);

test("UFFICIO · il meteo delle prove lo decide la prova: la pagina lo chiede, riceve «nessun tempo» e non stende il velo", async () => {
  const { p, errori } = await apriUfficio(TELEFONO_UFFICIO);
  await p.waitForTimeout(500);
  assert.ok(meteoRisposto.get(p) >= 1, "la pagina non ha avuto il meteo dalla prova: le prove tornano a dipendere dal tempo che fa a Piacenza");
  assert.equal(await p.locator(".uf-stage canvas").count(), 1, "senza tempo non deve esserci il velo sopra la pianta");
  assert.deepEqual(errori, []);
  await p.close();
});

test("UFFICIO · di giorno, al tramonto e di notte, col velo del brutto tempo, la luce è quella del browser, i fumetti non coprono i nomi e il tocco apre la scheda giusta", async () => {
  const T375 = { width: 375, height: 812 }, T360 = { width: 360, height: 740 };
  // Il primo colore dello sfondo di ogni luce (SFONDO in pannello/src/components/ufficio/Ufficio.tsx).
  const LUCI = [
    { ora: "12:00", vp: [T360], frase: "a Piacenza è giorno", colore: "rgb(49, 42, 36)", tempo: { tipo: "neve", parola: "neve", gradi: 0, letto: "prova" } },
    { ora: "17:30", vp: [T375, T360], frase: "a Piacenza è il tramonto", colore: "rgb(58, 38, 32)", tempo: { tipo: "nebbia", parola: "nebbia", gradi: 4, letto: "prova" } },
    { ora: "22:00", vp: [T375, T360], frase: "a Piacenza è notte", colore: "rgb(36, 31, 29)", tempo: { tipo: "pioggia", parola: "pioggia", gradi: 6, letto: "prova" } },
  ];
  // Gruppi già passati dai collaudi del 10/12: due in coda e in errore nella prima fila, due vicini in AI Lab.
  const CASI = [["seo", "in_attesa"], ["marketing", "errore"], ["prompt-engineer", "in_corso"], ["ai-video", "in_corso"]];
  const leggi = (pg) => pg.evaluate(() => {
    const c = document.querySelector('.uf-stage canvas[role="img"]');
    const P = c.__pianta || {};
    const cr = c.getBoundingClientRect();
    const veli = [...document.querySelectorAll(".uf-stage canvas")].filter((x) => x !== c);
    return {
      fumetti: P.fumetti || [],
      targhe: P.targhe || [],
      w: cr.width,
      h: cr.height,
      riga: document.querySelector('[aria-live="polite"]')?.textContent || "",
      sfondo: getComputedStyle(document.querySelector(".uf-root")).backgroundImage,
      veli: veli.map((v) => ({ nascosto: v.getAttribute("aria-hidden"), tocchi: getComputedStyle(v).pointerEvents })),
    };
  });
  for (const L of LUCI) {
    const base = istanteDiPiacenza(L.ora);
    const compiti = CASI.map(([chi, stato], i) => compitoFinto(`ffffffff-4000-4000-8000-00000000000${i}`, chi, stato, 3 + i, base));
    for (const viewport of L.vp) {
      const { p, errori } = await apriUfficio(
        { ...TELEFONO_UFFICIO, viewport },
        (pg) => pg.route("**/api/ufficio/compito", (r) => (r.request().method() === "GET" ? r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ compiti }) }) : r.fallback())),
        { ora: L.ora, tempo: L.tempo },
      );
      await p.locator(PIANTA).scrollIntoViewIfNeeded();
      await p.waitForTimeout(1500);
      const dove = `${viewport.width}×${viewport.height} alle ${L.ora} con ${L.tempo.parola}`;
      const m = await leggi(p);
      // Prima di tutto: la prova sta guardando davvero quest'ora e questo tempo.
      assert.ok(m.riga.includes(`${L.frase}, ${L.tempo.gradi}° e ${L.tempo.parola}`), `${dove}: in alto doveva dire «${L.frase}, ${L.tempo.gradi}° e ${L.tempo.parola}», dice «${m.riga}»`);
      assert.equal(m.veli.length, 1, `${dove}: il velo del brutto tempo non è steso sopra la pianta`);
      assert.deepEqual(m.veli[0], { nascosto: "true", tocchi: "none" }, `${dove}: il velo del meteo deve lasciar passare i tocchi e restare muto per chi non vede`);
      assert.ok(m.sfondo.includes(L.colore), `${dove}: lo sfondo non è quello della luce del browser (${L.colore}): ${m.sfondo.slice(0, 90)}`);
      assert.deepEqual(m.fumetti.map((f) => f[4]).sort(), CASI.map((c) => c[0]).sort(), `${dove}: i fumetti dei compiti non ci sono tutti`);
      for (let i = 0; i < m.fumetti.length; i++) {
        const f = m.fumetti[i];
        for (let k = i + 1; k < m.fumetti.length; k++) assert.ok(!sovrapposti(f, m.fumetti[k]), `${dove}: il fumetto di ${f[4]} e quello di ${m.fumetti[k][4]} si coprono`);
        const coperte = m.targhe.filter((t) => sovrapposti(f, t)).map((t) => t[4]);
        assert.deepEqual(coperte, [], `${dove}: il fumetto di ${f[4]} (${f.slice(0, 4).map(Math.round)}) copre il nome di ${coperte.join(", ")}`);
        assert.ok(f[0] >= 0 && f[1] >= 0 && f[0] + f[2] <= m.w && f[1] + f[3] <= m.h, `${dove}: il fumetto di ${f[4]} esce dalla pianta`);
      }
      // Il tocco al centro di ogni fumetto, attraverso il velo, apre la scheda di chi lo porta.
      for (const [chi] of CASI) {
        await p.locator(PIANTA).scrollIntoViewIfNeeded();
        await p.waitForTimeout(400);
        const f = (await leggi(p)).fumetti.find((x) => x[4] === chi);
        const box = await p.locator(PIANTA).boundingBox();
        await p.mouse.click(box.x + f[0] + f[2] / 2, box.y + f[1] + f[3] / 2);
        await p.waitForTimeout(600);
        assert.equal(await p.locator(`[aria-label="La scheda di ${chi}"]`).count(), 1, `${dove}: toccato il fumetto di ${chi} (${f.slice(0, 4).map(Math.round)}), ma la sua scheda non si è aperta`);
      }
      assert.deepEqual(errori, [], `${dove}: errori in console`);
      await p.close();
    }
  }
});
