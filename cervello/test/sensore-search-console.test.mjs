// Il lettore di Search Console nasce prima della chiave. Il rischio: il giorno che manca la chiave
// lo script esce con un errore (e il giro lo legge come «sensore rotto», una cecità), oppure tace
// e qualcuno legge un silenzio come «zero visite da Google».
//
// La regola che questo file fa rispettare:
//   ⛔ SENZA CHIAVE il sensore dice «non_configurato» ed esce con 0. Non è un errore, non è uno zero.
//
// 🟢 Nessuna chiamata a Google: senza chiave lo script non apre la rete; il JWT si prova con una
// chiave RSA generata qui, che non vale niente fuori da questo test.
//
// NON-VACUITÀ (eseguita): cambiando `stato: "non_configurato"` in `stato: "ok"` nel ramo senza
// chiave, oppure `process.exit(0)` in `process.exit(1)`, il primo test diventa rosso.

import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createVerify, generateKeyPairSync } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { SCOPE, costruisciJwt, finestra, leggiChiave } from "../sensore-search-console.mjs";

const SCRIPT = join(dirname(fileURLToPath(import.meta.url)), "..", "sensore-search-console.mjs");

// La variabile c'è ma è vuota: così nemmeno un cervello/vps/.env sul server la può riempire
// (le variabili già presenti vincono), e il test non chiama mai Google.
const lancia = (valore) =>
  spawnSync(process.execPath, [SCRIPT], {
    env: { ...process.env, GSC_SERVICE_ACCOUNT_JSON: valore },
    encoding: "utf8",
    timeout: 15000,
  });

test("senza chiave: dice «non_configurato» ed esce con 0, senza errore", () => {
  for (const valore of ["", "   ", "<il-json-del-service-account>"]) {
    const r = lancia(valore);
    assert.equal(r.status, 0, `exit ${r.status} con chiave ${JSON.stringify(valore)}: ${r.stderr}`);
    const out = JSON.parse(r.stdout);
    assert.equal(out.stato, "non_configurato");
    assert.equal(out.proprieta, "sc-domain:mycity-marketplace.com");
    assert.ok(!("totali" in out), "senza chiave non deve comparire nessun numero, nemmeno uno zero");
    assert.match(out.messaggio, /non è collegato/);
  }
});

test("chiave rotta: è un errore vero (exit 1) e il contenuto della chiave non viene ristampato", () => {
  const r = lancia("{ questo-non-e-json SEGRETO-DA-NON-STAMPARE");
  assert.equal(r.status, 1);
  assert.equal(JSON.parse(r.stdout).stato, "errore");
  assert.ok(!(r.stdout + r.stderr).includes("SEGRETO-DA-NON-STAMPARE"));
});

test("leggiChiave: vuota = non configurato; JSON senza private_key = errore dichiarato", () => {
  assert.equal(leggiChiave({}).configurato, false);
  const senzaChiave = leggiChiave({ GSC_SERVICE_ACCOUNT_JSON: '{"client_email":"x@y.iam.gserviceaccount.com"}' });
  assert.equal(senzaChiave.configurato, true);
  assert.match(senzaChiave.errore, /private_key/);
});

test("JWT: firmato RS256, verificabile, e chiede SOLO la sola lettura", () => {
  const { privateKey, publicKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
  const cred = {
    client_email: "lettore@prova.iam.gserviceaccount.com",
    private_key: privateKey.export({ type: "pkcs8", format: "pem" }),
  };
  const jwt = costruisciJwt(cred, 1_800_000_000);
  const [h, c, firma] = jwt.split(".");
  const claims = JSON.parse(Buffer.from(c, "base64url").toString());
  assert.equal(JSON.parse(Buffer.from(h, "base64url").toString()).alg, "RS256");
  assert.equal(claims.scope, SCOPE);
  assert.equal(SCOPE, "https://www.googleapis.com/auth/webmasters.readonly");
  assert.equal(claims.exp - claims.iat, 3600);
  assert.ok(createVerify("RSA-SHA256").update(`${h}.${c}`).verify(publicKey, Buffer.from(firma, "base64url")));
});

test("finestra: 7 giorni esatti, contati nel fuso di Google, che finiscono 3 giorni fa", () => {
  const f = finestra(new Date("2026-12-11T10:05:00Z"));
  assert.equal(f.inizio, "2026-12-02");
  assert.equal(f.fine, "2026-12-08");
  assert.equal(f.giorni, 7);
});
