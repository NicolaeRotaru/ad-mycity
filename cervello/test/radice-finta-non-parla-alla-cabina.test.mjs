// AR-1024 — agent-registry-check con una radice finta (AGENT_REGISTRY_ROOT, per le prove) pubblicava lo stesso il
// suo segnale nella memoria vera, e il Pannello mostrava il drift di un repo inventato. Qui un server locale fa da
// memoria: con la radice finta non deve arrivargli niente; con la radice vera sì (il canale funziona).
import { test } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { segnalePubblicabile } from "../agent-registry-check.mjs";
import { REPO, creaRegistroFinto, lanciaRegistroAsync, togli } from "./banco-registro-finto.mjs";

test("segnalePubblicabile: radice non sovrascritta o uguale alla vera sì, radice finta no", () => {
  assert.equal(segnalePubblicabile({}, "/vera"), true);
  assert.equal(segnalePubblicabile({ AGENT_REGISTRY_ROOT: "/vera/" }, "/vera"), true);
  assert.equal(segnalePubblicabile({ AGENT_REGISTRY_ROOT: "/tmp/finta" }, "/vera"), false);
});

async function conMemoriaFinta(fn) {
  const arrivati = [];
  const server = createServer((req, res) => {
    let corpo = "";
    req.on("data", (d) => (corpo += d));
    req.on("end", () => {
      arrivati.push({ url: req.url, corpo });
      res.writeHead(201, { "content-type": "application/json" });
      res.end("[]");
    });
  });
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
  const env = { SUPABASE_URL: `http://127.0.0.1:${server.address().port}`, SUPABASE_SERVICE_KEY: "chiave-finta", SEGNALE_TIMEOUT_MS: "3000" };
  try {
    return await fn(env, arrivati);
  } finally {
    await new Promise((ok) => server.close(ok));
  }
}

test("innesto: con la radice finta il guardiano vero non scrive niente nella memoria", async () => {
  const dir = creaRegistroFinto();
  try {
    await conMemoriaFinta(async (env, arrivati) => {
      const r = await lanciaRegistroAsync({ ...env, AGENT_REGISTRY_ROOT: dir });
      assert.equal(r.rc, 0, r.out.slice(0, 800));
      assert.equal(arrivati.length, 0, `segnale pubblicato da una radice finta: ${JSON.stringify(arrivati).slice(0, 300)}`);
    });
  } finally {
    togli(dir);
  }
});

test("controprova: con la radice vera il segnale arriva (il canale c'è, quindi lo zero di sopra conta)", async () => {
  await conMemoriaFinta(async (env, arrivati) => {
    await lanciaRegistroAsync({ ...env, AGENT_REGISTRY_ROOT: REPO });
    assert.ok(arrivati.some((a) => a.url.startsWith("/rest/v1/impostazioni") && a.corpo.includes("agent-registry")), JSON.stringify(arrivati).slice(0, 300));
  });
});
