---
data: 2026-12-09 04:15
tipo: collaudo-indipendente
oggetto: secondo collaudo, mirato, delle riparazioni al lavoro del capo del personale (potatura, turno coi motori fermi, pagella)
collaudatore: qa (chi ha costruito non collauda)
versione_collaudata: commit 6f529badb
nota_versione: i commit 389ef9692 e 11fd53743 cambiano solo commenti e testi. L'ho controllato col diff
collaudo_precedente: consegne/audit/2026-12-09-collaudo-capo-personale.md (NON REGGE su 6da68736a)
---

**Verdetto del secondo collaudo sulle riparazioni del capo del personale: NON REGGE.** Non ci sono difetti bloccanti, ma ce ne sono due gravi. Il primo: dal secondo lunedì il turno lascia fuori per mesi alcuni motori fermi. Questo referto serve a decidere se il lavoro di stanotte sui senior si può unire.

## In parole semplici

Il capo del personale ha tre attrezzi nuovi. La potatura sposta gli esiti vecchi dei quaderni in un archivio. Il turno del lunedì sceglie quali senior lavorano. La pagella dice chi lavora e chi no. Il primo collaudo li aveva bocciati, il costruttore li ha riparati, e io li ho rifatti provare su copie del repo.

Quattro riparazioni su cinque reggono. Sui 9 quaderni veri la potatura non perde nessuna riga. Col turno da 4 o da 3 senior il posto del motore fermo c'è tutti i giorni: 60 giorni su 60.

Il turno però sbaglia in un altro modo. Ogni lunedì il senior chiamato lavora e scrive il suo esito, quindi esce dalla lista dei fermi. La lista cambia ogni settimana, e il turno sceglie il fermo per posizione nella lista. Per questo alcuni fermi non arrivano mai in cima.

Un esempio coi dati di oggi, su 26 lunedì (sei mesi). Senza convocati, growth-monetizzazione e ads-performance non vengono chiamati mai, mentre marketing e influencer-partnership lavorano tre volte. Coi due convocati del 14/12, crm-lifecycle aspetta fino al diciassettesimo lunedì.

Il secondo difetto grave riguarda l'elenco dei programmi permessi. È la card che Nicola deve ancora applicare. Il programma della pagella adesso c'è, ma ne mancano tre che il turno del lunedì usa: chi sceglie il turno, la potatura e le sentinelle. La prova automatica è verde perché non legge i file dove quei comandi sono scritti.

## Cosa cambia per te

Il 14/12 il turno funziona: convochi a mano growth-monetizzazione e ads-performance, e il fermo chiamato è influencer-partnership. Il difetto morde dal 21/12 in poi. È lo stesso difetto che stanotte doveva sparire: un motore di soldi fermo resta fermo e nessuno lo dice.

Il giorno che applichi la card dei permessi, il turno del lunedì programmato si blocca. Si ferma in tre dei suoi sette comandi, perché senza di te davanti un permesso mancante vuol dire «no».

## Cosa devi fare

Niente da firmare adesso. La mia raccomandazione è una: il costruttore ripara la scelta del fermo prima del secondo lunedì, il 21/12. La regola da rispettare è questa: con 9 fermi, ognuno viene chiamato entro 9 lunedì. Insieme, mette nell'elenco dei permessi i tre programmi mancanti. Poi serve un terzo collaudo solo sul turno, con la prova che trovi in fondo.

La potatura e la pagella si possono unire come sono.

## Cosa non ho verificato

Il turno del lunedì non l'ho fatto girare per davvero. Ho simulato i lunedì: chi entra in turno scrive un esito quel giorno, e nessun altro senior ne scrive. Nella realtà altri senior scrivono esiti, e la lista cambia ancora di più. Con un altro punto di partenza i nomi lasciati fuori cambiano, ma qualcuno resta fuori lo stesso.

Non ho rifatto tutta la suite né il cancello d'uscita completo: ho lanciato solo le 5 prove indicate. La CI vera su GitHub non l'ho vista. Due difetti del primo collaudo non li ho riprovati, perché il costruttore li ha lasciati apposta: l'AD contato due volte e il giro di ogni giorno che non passa i convocati.

---

## Dettagli tecnici

Copie usate, tutte in una cartella temporanea e mai sul repo vero:
- `head`: `git archive 6f529badb`;
- `prima`: `f3261f748`, prima di stanotte;
- `bocciata`: `6da68736a`;
- `nuova`: il codice di `head` sui quaderni di `prima`, potati con `node cervello/pota-quaderno.mjs --grandi --scrivi`.

Gli script del primo collaudo stanno in `consegne/audit/2026-12-09-collaudo-capo-personale-prove/`. Quelli nuovi sono in fondo a questo referto.

Le 5 prove richieste girano verdi: `node --test cervello/test/pota-quaderno.test.mjs cervello/test/pagella-squadra.test.mjs cervello/test/motori-fermi-e-panchina.test.mjs cervello/test/l-elenco-dei-permessi-che-invecchia.test.mjs cervello/test/un-quaderno-una-casa.test.mjs` dà 64 verdi su 64. `l-elenco-dei-permessi-che-invecchia` dà 26 su 26 anche con `AZIONI-IN-ATTESA.md` della cartella di lavoro, che non è committato.

### Le cinque riparazioni rifatte

| Punto | Prova | Primo collaudo | Adesso | Regge? |
|---|---|---|---|---|
| 1 elenco dei permessi | `l-elenco-dei-permessi-che-invecchia` | 2 rosse su 26 | 26 verdi su 26; `pagella-squadra.mjs` sta in consegna e card #42 | sì per la pagella, no per la classe: vedi grave 2 |
| 2 fermo con 3 e 4 senior | `turno-motori.mjs <copia>` | 60 giorni su 60 senza fermo (3 e 4) | 0 su 60 con 3, 4, 5, 6 e 8 | sì |
| 3 fermo che si tiene il posto (6) | `turno-motori.mjs` + confronto | 9 motori diversi in 28 giorni | 22 (prima di stanotte 27) | sì a dati fermi; vedi grave 1 coi dati che cambiano |
| 4 potatura e lettori | `conserva.mjs`, `date-lettori.mjs`, `qa-designer-e2e.mjs`, `attacchi.mjs`, `simula-futuro.mjs` | qa-designer perdeva la data; il formato diverso la faceva tornare indietro | 0 righe perse e 0 doppie sui 9 quaderni; date uguali per 4 lettori; qa-designer resta al 2026-12-05; 13 casi finti senza date cambiate | sì |
| 5 `--minimo` senza numero | CLI su copia | 54 esiti spostati, uscita 0 | uscita 2, quaderno intatto (`--minimo --scrivi`, `abc`, `5.5`, `-3`, `--giorni --scrivi`) | sì |

`simula-futuro.mjs` con minimo 20 dà 0 date cambiate il 2026-12-09, il 2027-01-15 e il 2027-06-01; con minimo 5 il 2027-01-15, ancora 0. La guardia dei lettori non blocca la potatura sui quaderni veri: i 9 quaderni di `prima` si potano con gli stessi numeri del primo giro (tech ne tiene 54, devops-sre 20, ad 37).

### Grave

**G1 (nuovo). Il fermo si sceglie per posizione in una lista che cambia ogni lunedì: alcuni fermi non vengono chiamati per mesi.**
- Comando: `node attesa-fermi.mjs <copia>` (script A in fondo), con 4 senior e 26 lunedì dal 2026-12-14. Chi entra in turno scrive un esito quel lunedì, come chiede `consegne/personale/turno-del-lunedi.md` al passo 7.
- Risultato senza convocati: growth-monetizzazione e ads-performance **mai** chiamati in 26 lunedì. marketing, influencer-partnership e seo lavorano 2 o 3 volte.
- Risultato coi convocati del 14/12: crm-lifecycle chiamato la prima volta al lunedì 17, pr-stampa al 15, ai-copywriter all'11.
- Causa: `rotazioneDellaSettimana(fermi, oggi)` prende l'indice `(settimana + giorno%7) % fermi.length`. Chi lavora esce dai fermi, chi supera i 30 giorni rientra in un punto qualunque, e `fermi.length` cambia. L'indice salta in modo quasi casuale; growth-monetizzazione resta al posto 1 o 2 mentre l'indice va a 8, 9, 10, 0, 1, 2… e lo scavalca.
- Anche a dati fermi il fermo si ripete due lunedì di fila quando la lista cresce: 2 volte su 11 cambi (ai-copywriter il 21/12 e il 28/12, marketing il 4/1 e l'11/1).
- La prova `motori-fermi-e-panchina` usa una lista di 3 fermi che non cambia mai, quindi non lo vede.
- Cosa dovrebbe succedere: con N fermi, ognuno viene chiamato entro N lunedì, anche se la lista cambia. Due modi possibili: tenere a mente chi è stato chiamato e scegliere il fermo chiamato meno di recente, oppure ruotare sulla lista fissa di tutti i motori.

**G2 (resto del bloccante 1). L'elenco dei permessi non ha tre programmi che il turno del lunedì lancia.**
- Comando: lo script B in fondo. Dei 7 programmi nominati in `consegne/personale/turno-del-lunedi.md`, 3 sono fuori elenco: `turno-senior.mjs`, `pota-quaderno.mjs` e `sentinella-dati.mjs`.
- Ho cercato in tutti i mansionari di `.claude/agents/`, in `cervello/MANUALE-AD.md` e nel turno del lunedì. I programmi lanciati e fuori elenco sono 3 in tutto, gli stessi tre. Due sono di stanotte (`turno-senior.mjs`, `pota-quaderno.mjs`); `sentinella-dati.mjs` c'era già.
- Causa: `cervello/permessi-elenco.mjs` cerca i lanci solo in `CHI_LANCIA` (giro.sh, worker.sh, CLAUDE.md, COMANDI.md…) e in 4 cartelle. Non legge `.claude/agents/` né `consegne/personale/`. La pagella è entrata perché sta in `COMANDI.md`; gli altri due no.
- Cosa succede: col jolly di oggi niente. Con la card #42 applicata, il turno programmato (`tipo: attivita-programmata-pronta`, gira senza nessuno davanti) si vede negare 3 passi su 7.

### Minore

**M1 (nuovo). Gli 11 motori che non hanno mai scritto un esito non entrano mai nel turno del lunedì.**
- Sono 11 su 27: retail-media, city-manager, category-manager, loyalty-membership, marketplace-payments, seller-financing, new-verticals, private-label, procurement, demand-forecasting, fp-and-a. `motoriFermi` esclude chi non ha esiti, e il posto «il più dimenticato» scatta solo da 8 senior in su.
- Comando: script C in fondo, con le tre versioni del turno sugli stessi dati.

| Versione | Giro da 6, 28 giorni | 12 lunedì da 4 |
|---|---|---|
| prima di stanotte | 11 su 11, 41 presenze | 5 su 11 |
| bocciata | 6 su 11, 28 presenze | 4 su 11 |
| adesso | 6 su 11, 11 presenze | **0 su 11** |

- Può essere una scelta giusta, perché col primo collaudo avevo chiesto che il fermo venisse prima del mai usato. Però va dichiarata: il commento del codice promette ancora «gli altri: il più dimenticato», che con 3, 4 e 6 senior non scatta mai.

**M2 (nuovo, perdita di dati rara). La guardia anti-doppioni confronta pezzi di testo: un esito «contenuto» in uno già archiviato sparisce da quaderno e archivio.**
- Comando: `node archivio-due-volte.mjs <copia> <temporanea>` (script D, caso A). Due potature finiscono nello stesso archivio, `alfa-fino-al-2026-10-01.md`. «- 2026-10-01 10:00 · lavoro 2» è un pezzo di «… lavoro 20», già archiviato: `includes()` lo salta, il quaderno lo toglie lo stesso. Risultato: 26 esiti all'inizio, 25 dopo.
- Vale anche per un esito registrato due volte: la seconda copia sparisce. Nei quaderni di prima di stanotte ci sono 4 coppie identiche, e nessun esito contenuto in un altro.
- Il comando scrive comunque «N esiti spostati», contando anche quello perso.
- Succede solo quando due potature hanno la stessa ultima data. Capita ai quaderni potati col minimo di 20: devops-sre, frontend-dev, account-negozi, prompt-engineer, qa-designer.
- Riparazione: confrontare righe intere e contarle, non cercare pezzi di testo. È contro la regola «non si cancella niente».

**M3 (resto del 10). Il quaderno che torna com'era viene doppiato se la potatura dopo cade un altro giorno.**
- Comando: script D, caso B. Il quaderno torna com'era più 5 esiti nuovi; la potatura del 16/12 scrive un secondo archivio, `alfa-fino-al-2026-10-25.md`, con dentro i 40 esiti già archiviati il 9/12. Pagella e sonda contano 105 esiti invece di 65.
- La guardia guarda solo l'archivio con lo stesso nome. Lo stesso giorno, invece, regge: caso C di `disco.mjs`, 60 su 60.

**M4. `--quanti=4` (con l'uguale) è ignorato in silenzio e il turno torna a 6 senior,** fuori dal tetto di token del lunedì. `--convoca=` invece adesso è letto. Comando: `node cervello/turno-senior.mjs --json --quanti=4`. Anche `--minimo=5` della potatura è ignorato, ma dal lato sicuro: tiene 20 esiti.

**M5. `impattoDichiarato` legge «9/12 consegnato» come un rapporto, quindi come impatto, ma è una data.** «entro il 14/12» invece è escluso. Contano come impatto anche «v2.3 rilasciata» e «node 22 aggiornato». Comando: `node -e 'import("./cervello/scorecard-rubrica.mjs").then(m=>console.log(m.impattoDichiarato("9/12 consegnato")))'` dà `true`.

### Cosa regge, provato
- Minori del primo collaudo:
  - 6: `pagella-ricalcolo.mjs` dà 0 senior con un conto diverso.
  - 7: l'impatto dichiarato sale a 135 su 386 (35%).
  - 8: «4/4» conta; PR, card, AR e date ISO no; «zero errori» sì.
  - 9: l'ordine tiene conto dell'ora.
  - 10: l'intestazione dice 40 e dentro ce ne sono 40.
  - 12: `--convoca=` è letto e il nome sbagliato viene detto.
  - 14: la sonda torna a tech 302, devops-sre 170, ad 192, con `righe_archivio`.
- Nessun altro programma somma l'archivio sopra `righe_esito`, quindi la sonda non conta due volte. Il prefisso `qa-fino-al-` non prende gli archivi di qa-designer.
- Le righe a margine non lasciano pezzi di esiti: 0 righe orfane sui quaderni di prima di stanotte, potati al 2026-12-09, al 2027-01-15 e al 2027-06-01. I quaderni veri hanno esiti di una riga sola, tranne i blocchi `# ESITO` dell'AD, che restano interi.
- Cinque mutazioni sul codice della copia, ognuna rende rossa la sua prova:
  - guardia dei lettori tolta;
  - anti-doppioni tolto;
  - righe a margine attaccate all'esito;
  - fermo senza rotazione;
  - rotazione solo del giorno.
- I nomi con `../` sono rifiutati (`disco.mjs`, caso D).

### Gli script nuovi

Si lanciano su una copia intera: `mkdir /tmp/copia && git archive HEAD | tar -x -C /tmp/copia`.

**A. `attesa-fermi.mjs <copia> [lunedì]`**: scrive solo nei quaderni della copia e alla fine li rimette com'erano.

```js
import { appendFileSync, cpSync, existsSync, rmSync } from "node:fs";
import { join } from "node:path";
const [R, n = "26"] = process.argv.slice(2);
const ts = await import(join(R, "cervello/turno-senior.mjs"));
const Q = join(R, "memoria-squadra"), O = join(R, "memoria-squadra-originale");
if (!existsSync(O)) cpSync(Q, O, { recursive: true });
const lun = (i) => new Date(Date.parse("2026-12-14T00:00:00Z") + i * 7 * 864e5).toISOString().slice(0, 10);
const fermi0 = ["account-negozi", "marketing", "growth-monetizzazione", "crm-lifecycle", "ads-performance", "influencer-partnership", "ai-copywriter", "seo", "pr-stampa"];
for (const [nome, conv] of [["con i due convocati del 14/12", "growth-monetizzazione,ads-performance"], ["senza convocati", ""]]) {
  rmSync(Q, { recursive: true, force: true }); cpSync(O, Q, { recursive: true });
  const prima = new Map(), volte = new Map();
  for (let w = 0; w < Number(n); w++) {
    const oggi = lun(w);
    const { turno } = ts.turnoDelGiro({ radice: R, oggi, quanti: 4, convocati: w === 0 && conv ? conv.split(",") : [] });
    for (const v of turno) {
      if (v.motore) { volte.set(v.key, (volte.get(v.key) || 0) + 1); if (!prima.has(v.key)) prima.set(v.key, w + 1); }
      appendFileSync(join(Q, `${v.key}.md`), `\n- ${oggi} 10:00 · lavoro del turno · atteso 1 → reale 1\n`);
    }
  }
  console.log(`${nome}, ${n} lunedì: ` + fermi0.map((k) => `${k} ${prima.has(k) ? "dal lunedì " + prima.get(k) : "MAI"} (${volte.get(k) || 0} volte)`).join(" · "));
}
rmSync(Q, { recursive: true, force: true }); cpSync(O, Q, { recursive: true }); rmSync(O, { recursive: true, force: true });
```

**B. I programmi del turno del lunedì fuori dall'elenco** (dalla radice di una copia, in sola lettura):

```sh
node -e 'const fs=require("fs");const l=new Set([...fs.readFileSync("consegne/sicurezza/2026-07-29-permessi-senza-jolly.md","utf8").matchAll(/Bash\(node cervello\/([\w\/.-]+\.mjs):\*\)/g)].map(m=>m[1]));for(const x of new Set([...fs.readFileSync("consegne/personale/turno-del-lunedi.md","utf8").matchAll(/\bnode\s+cervello\/([\w\/.-]+\.mjs)/g)].map(m=>m[1])))console.log(l.has(x)?"nella lista":"FUORI lista",x)'
```

**C. I motori mai usati, tre versioni del turno.** Prima metti nella copia le due versioni vecchie: `git show f3261f748:cervello/turno-senior.mjs > /tmp/copia/cervello/turno-senior-prima.mjs`, e lo stesso con `6da68736a` in `turno-senior-bocciata.mjs`. Poi, per ognuna, conta i senior senza esiti (`!ultimiEsitiSenior(...).get(k)`) che entrano in `turnoDelGiro`: con `quanti: 6` per 28 giorni dal 2026-12-09, e con `quanti: 4` per i 12 lunedì dal 2026-12-14. I motori si leggono con `motoriDiSoldi(ORGANIGRAMMA, senior)`.

**D. `archivio-due-volte.mjs <copia> <temporanea>`**: scrive solo nella cartella temporanea.

```js
import { mkdtempSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
const [A, S] = process.argv.slice(2);
const pq = await import(join(A, "cervello/pota-quaderno.mjs"));
const pg = await import(join(A, "cervello/pagella-squadra.mjs"));
const nuovo = (esiti) => { const d = mkdtempSync(join(S, "q-")); mkdirSync(join(d, "memoria-squadra"), { recursive: true });
  const t = ["# Quaderno di alfa", "", "## Esiti", ...esiti, "", "## Lezioni", "- resta"].join("\n") + "\n"; writeFileSync(join(d, "memoria-squadra/alfa.md"), t); return [d, t]; };
const pota = (d, oggi, minimo, ora) => pq.potaSulDisco("alfa", { radice: d, oggi, minimo, scrivi: true, quando: `${oggi} ${ora}` });
{ const [d] = nuovo(["- 2026-12-08 10:00 · recente", ...Array.from({ length: 25 }, (_, i) => `- 2026-10-01 10:00 · lavoro ${i}`)]);
  pota(d, "2026-12-09", 21, "10:00"); pota(d, "2026-12-09", 2, "11:00");
  const tutto = pg.storiaDi("alfa", d).split("\n");
  console.log(`A: esiti all'inizio 26, fra quaderno e archivio ${pg.esitiDi(tutto.join("\n")).length}; «lavoro 2» c'è ancora? ${tutto.includes("- 2026-10-01 10:00 · lavoro 2")}`); }
{ const g = (i) => new Date(Date.parse("2026-12-09T00:00:00Z") - i * 864e5).toISOString().slice(0, 10);
  const [d, t] = nuovo(Array.from({ length: 60 }, (_, i) => `- ${g(i * 3)} 10:00 · lavoro n${i}`));
  pota(d, "2026-12-09", 20, "10:00");
  writeFileSync(join(d, "memoria-squadra/alfa.md"), t.replace("## Esiti\n", "## Esiti\n" + [5, 4, 3, 2, 1].map((x) => `- 2026-12-1${x} 10:00 · nuovo ${x}`).join("\n") + "\n"));
  pota(d, "2026-12-16", 20, "10:00");
  console.log(`B: archivi ${readdirSync(join(d, "memoria-squadra/archivio")).join(" + ")}; esiti veri 65, la pagella ne conta ${pg.esitiDi(pg.storiaDi("alfa", d)).length}`); }
```

Uscita attesa sul commit collaudato: `A: … 25; «lavoro 2» c'è ancora? false` e `B: … la pagella ne conta 105`.
