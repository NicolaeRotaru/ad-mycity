---
data: 2026-12-09 04:45
tipo: collaudo-indipendente
oggetto: terzo collaudo, mirato, delle riparazioni al secondo collaudo del capo del personale (turno del lunedì, archivio dei quaderni, impatto dichiarato)
collaudatore: qa (chi ha costruito non collauda)
versione_collaudata: commit d61681a04
nota_versione: ho cominciato sulla cartella di lavoro non ancora committata. Il commit d61681a04 è arrivato durante il collaudo ed è uguale, tranne un commento del turno e la penna di permessi-elenco. Tutte le prove le ho rifatte sul commit.
collaudo_precedente: consegne/audit/2026-12-09-collaudo-capo-personale-2.md (NON REGGE su 6f529badb)
---

**In breve: il terzo collaudo sulle riparazioni del capo del personale dice REGGE.** Niente bloccanti né gravi, 7 minori.
Il turno ora chiama ogni motore fermo entro tanti lunedì quanti sono i fermi; due minori nati dall'archivio vanno sistemati al prossimo giro.

## In parole semplici

Il turno del lunedì sceglie ogni settimana quali senior lavorano. Il secondo collaudo lo aveva bocciato. Due motori di soldi fermi, growth-monetizzazione e ads-performance, non venivano chiamati mai in sei mesi. Adesso il posto va al motore fermo da più giorni.

La regola nuova regge. Ho simulato 26 lunedì, cioè sei mesi, coi dati di oggi: i 9 motori fermi sono chiamati tutti entro il nono lunedì. Prima, 2 su 9 non arrivavano mai. Ho provato anche turni da 3, 5 e 6 senior, pareggi di data, un fermo in panchina e un fermo convocato. In tutti nessun fermo aspetta più lunedì di quanti sono i fermi.

L'archivio è il posto dove la potatura sposta gli esiti vecchi dei quaderni. Adesso non perde più «lavoro 2» per colpa di «lavoro 21», e non doppia più un quaderno tornato com'era. Ho simulato un anno di potature, 52 lunedì, su tutti i 140 quaderni veri. La data dell'ultimo esito non è mai cambiata: 0 volte su 6.152 potature.

Resta un caso piccolo, nato proprio da questa riparazione. Lo stesso esito a volte è scritto due volte, identico. Se le due copie vanno in archivio in due settimane diverse, la seconda sparisce. Può succedere al quaderno vero di content-social.

La pagella non conta più come impatto «9/12 consegnato», «v2.3» e «node 22». Sulle 619 frasi «atteso» vere dei quaderni cambiano 5 giudizi, e sono giusti tutti e 5.

## Cosa cambia per te

Il turno del lunedì del 14/12 può partire con questo codice. Da lì in poi ogni lunedì chiama il motore fermo da più tempo, e in 9 settimane passano tutti e 9.

C'è una condizione. L'esito scritto un lunedì deve esserci anche il lunedì dopo. Il turno lavora in un suo ramo e ti apre una richiesta di unione. Se resta aperta, il lunedì dopo richiama lo stesso senior.

Un esempio coi nomi veri. Il 14/12 ads-performance lavora perché è fra i due convocati. Se la richiesta di quel lunedì è ancora aperta il 21/12, il turno lo richiama come motore fermo.

## Cosa devi fare

Niente da firmare adesso. La mia raccomandazione è una sola: unisci il lavoro e lascia i 7 minori al prossimo giro del costruttore. Prima di tutto va sistemata la copia identica che sparisce. Subito dopo va scritta la condizione della richiesta di unione nel testo del turno del lunedì.

## Cosa non ho verificato

Il turno vero del lunedì non l'ho fatto girare: l'ho simulato. Nella simulazione chi entra in turno scrive il suo esito quel lunedì, e nessun altro lo fa. Nella realtà altri senior scrivono esiti: ho provato anche con 3 esiti a caso ogni settimana, e la regola regge lo stesso.

La suite intera delle prove l'ho lanciata su due copie senza git. Le rosse sono 34 su 3.870, le stesse 34 sul codice di prima: sono prove che hanno bisogno di git. La CI vera su GitHub non l'ho vista.

Per l'impatto ho scelto 20 frasi difficili e 20 a caso. Il giudizio «giusto o sbagliato» su ogni frase è mio, a mano.

---

## Dettagli tecnici

Copie usate, tutte in una cartella temporanea e mai sul repo vero:
- `nuova`: `git archive 11fd53743` con sopra i file di `d61681a04` (`git diff --name-only 11fd53743 d61681a04`);
- `prima`: `git archive 11fd53743`, cioè il codice bocciato dal secondo collaudo (6f529badb cambia solo commenti e testi);
- `quaderni-prima`: i 9 quaderni potati, presi da `f3261f748`, prima della prima potatura.

Gli script A e D sono quelli del secondo collaudo, in fondo a `consegne/audit/2026-12-09-collaudo-capo-personale-2.md`, senza modifiche. Gli script nuovi sono in fondo a questo referto. Ogni script scrive solo nella copia o in una cartella temporanea, e rimette i quaderni com'erano.

### Il verdetto, punto per punto

| Difetto del secondo collaudo | Prova | Prima | Adesso | Regge? |
|---|---|---|---|---|
| G1 fermo scelto per posizione | script A, 26 lunedì da 4 | senza convocati growth e ads mai chiamati; coi convocati crm-lifecycle al lunedì 17 | tutti e 9 entro il lunedì 9 senza convocati, entro il 7 coi convocati | sì |
| G1 la regola «entro N lunedì» | `sim-turno.mjs`, 9 scenari normali | attese oltre N in 8 scenari su 9, da 4 a 11 per scenario | 0 attese oltre N in tutti e 9 | sì |
| M1 i mai usati, dichiarato | `mai-usati.mjs` | non dichiarato | dichiarato, ma una frase è falsa | in parte: minore 3 |
| M2 esito «contenuto» in un altro | script D caso A | 25 esiti su 26 | 26 su 26 | sì; resto nel minore 1 |
| M3 quaderno tornato com'era, altra data | script D caso B | la pagella ne conta 105 su 65 | 65 su 65 | sì; resti nel minore 2 |
| M4 `--quanti=4` | CLI, 13 forme | ignorato, turno da 6 | letto; i valori sbagliati fermano con uscita 2 | sì; la stessa classe resta nella potatura: minore 4 |
| M5 impatto | `impatto-20.mjs` + 619 frasi vere | 9 giuste su 20 difficili | 13 su 20; 5 frasi su 619 cambiano, giuste tutte e 5 | sì; resto nel minore 5 |
| G2 permessi (non richiesto, controllato lo stesso) | script B del secondo collaudo | 3 programmi su 7 fuori elenco | 7 su 7 nell'elenco | sì |

Le 3 prove richieste danno 42 verdi su 42. Gli 8 file di prova che importano i programmi cambiati danno 97 verdi su 97. La suite intera dà 34 rosse su 3.870 sulla copia nuova e 34 su 3.865 sulla copia di prima. Sono le stesse 34, per nome: `diff` delle due liste vuoto. Hanno bisogno di git, che le copie non hanno. La copia nuova ha 5 prove in più e nessuna rossa nuova.

### Bloccanti

Nessuno.

### Gravi

Nessuno.

### Minori

**Minore 1 (nato dalla riparazione). Due esiti identici che vanno in archivio in due potature diverse: la seconda copia sparisce.**
- Comando sintetico: `node archivio-cattivo.mjs <nuova> <temporanea>`, riga E3. Esiti veri 5, dopo 4; «registrato due volte» c'è 1 volta su 2. Sulla copia di prima: 5 su 5.
- Comando coi dati veri: `node potature-settimanali.mjs <nuova> <temporanea> 52 1 content-social`. Il quaderno di content-social ha due righe identiche del 3/12 alle 23:02. Con 1 o 3 esiti nuovi a settimana, una delle due sparisce: 1 esito perso. Con 6 a settimana nessuno. Sulla copia di prima: 0 persi.
- Nei quaderni veri le coppie identiche sono 4 in 4 quaderni (`doppi-veri.mjs`); 3 stanno già insieme in archivio, quella di content-social è nel quaderno vivo.
- Causa: `esitiArchiviati` conta un esito come «già archiviato» se un esito uguale sta in QUALUNQUE archivio. Quando la prima copia è andata in archivio la settimana prima, la seconda viene tolta dal quaderno e non scritta.
- Perché è minore: la riga che sparisce è identica a una che resta, quindi il contenuto c'è ancora. Però la pagella conta un esito in meno, e la regola è «non si cancella niente».
- Cosa dovrebbe succedere: un esito si salta solo se è davvero già stato spostato da questo quaderno. Per esempio, la guardia scatta solo quando nel quaderno manca il rimando della potatura che l'ha archiviato, cioè quando il quaderno è tornato indietro.

**Minore 2. Il quaderno tornato com'era sbaglia ancora in tre varianti strette.**
- 2a, nato dalla riparazione. I blocchi «# ESITO» dell'AD, quando due potature scrivono nello stesso archivio. Il commento `<!-- potatura del … -->` si attacca all'ultimo blocco della prima potatura, e il blocco non si riconosce più. Comando: `archivio-cattivo.mjs`, riga E2b. Blocchi veri 30, dopo il ritorno 31 (30 in archivio e 1 nel quaderno). Sulla copia di prima: 30.
- 2b. Dopo il ritorno la potatura tiene più esiti di prima, perché il minimo è più alto o la regola d'ordine è cambiata. Gli esiti già archiviati restano anche nel quaderno. Comando: riga E6, esiti veri 60, contati 70 (prima 100). Coi dati veri: `node ritorno-vero.mjs <nuova> <quaderni-prima> <temporanea> 2026-12-09`. Su 9 quaderni, 8 tornano senza doppi. In qa-designer l'esito del 21/8 alle 16:10, «flussi-conversione», resta nel quaderno ed è anche in archivio: 1 doppio su 8 spostati. Succede perché quell'archivio l'ha scritto il codice bocciato, che ordinava gli esiti senza l'ora.
- 2c. Nel caso 2b il rimando nel quaderno punta a un archivio che non esiste: dice `delta-fino-al-2026-08-01.md`, ma l'archivio vero è `delta-fino-al-2026-08-31.md`. Comando: `node rimando-orfano.mjs <nuova> <temporanea>`.
- Perché è minore: servono un quaderno tornato indietro e una seconda condizione rara. Nel caso del secondo collaudo, la potatura una settimana dopo, regge: 65 su 65.

**Minore 3. Il commento sui motori mai usati dice una cosa falsa.**
- Il commento di `turnoDelGiro` dice: «col turno del lunedì, che ne ha quattro, un motore mai usato entra solo se convocato».
- Comando: `node mai-usati.mjs <nuova> 26 4`. Senza convocare nessuno, 4 motori mai usati su 11 entrano in 26 lunedì: loyalty-membership il 29/3, new-verticals il 5/4, private-label il 12/4, seller-financing il 3/5. In 52 lunedì ne entrano 6 su 11. Entrano dalla rotazione di chi possiede un numero in OKR, col motivo «rotazione» e non come motori.
- In più la descrizione in testa a `turnoDelGiro` (riga 350) dice ancora «il primo FERMO nell'ordine dell'organigramma». Lo stesso dice il titolo della prima prova di `motori-fermi-e-panchina`. Adesso invece è il più fermo.
- Riparazione: «un motore mai usato non entra come motore; può entrare dalla rotazione OKR».

**Minore 4. La potatura ignora ancora la forma con l'uguale.**
- Comando: `sh uguale-potatura.sh <nuova> <temporanea>`, a secco su un quaderno finto da 80 esiti. Con `--minimo 50` sposta 30 esiti; con `--minimo=50` ne sposta 60. Con `--giorni 90` sposta 34; con `--giorni=90` ne sposta 60. Nessun avviso.
- È la stessa classe del vecchio difetto M4, riparata nel turno ma non nel programma accanto. Niente si perde, perché va in archivio. Il passo 9 del turno del lunedì non usa opzioni, quindi oggi non morde.

**Minore 5. L'impatto: una classe nuova di falsi «no», e quelle vecchie restano.**
- Nuova, nata dalla regola della data nuda: un rapporto vero seguito da un participio, da «e», «ok» o «sono» ora vale come data. «6/8 riparati», «10/12 completati», «4/5 verificati», «5/5 ok», «2/3 sono pronti», «5/5 e nessun rosso»: prima sì, ora no. Sulle 619 frasi vere non c'è nessun caso così. Il commento la dichiara: «nel dubbio vince la data».
- Vecchie, non toccate da questa riparazione. Contano come impatto le sigle con una cifra dentro: «n8n», «bozze A3», «mossa n.1», «gate 0-DELIVERED». I numeri scritti in lettere non contano: «sette blocchi su sette», «i dieci oggetti mancanti compaiono», «tre unioni con la CI verde». Nei quaderni veri le frasi «no» con un numero in lettere sono 83 su 619.
- Un difetto della pagella, non di `impattoDichiarato`: quando la riga dice «atteso … · reale: …» senza la freccia, la pagella passa come «atteso» anche il pezzo «reale». Così i numeri del risultato contano come impatto dichiarato: 3 frasi su 20 nel campione a caso.
- Campione a caso di 20 frasi vere (`impatto-caso.mjs`, seme 7): 14 giuste, 6 falsi «sì», 0 falsi «no». Le 20 difficili (`impatto-20.mjs`): 13 giuste, 4 falsi «sì», 3 falsi «no».

**Minore 6. Le prove non vedono 5 mutazioni su 17.** Comando: `node mutanti3.mjs <nuova>`. Il codice di oggi fa giusto in tutti e 5 i casi, quindi è un buco nelle prove e non nel programma.
- T6: `--quanti=4.5` accettato come 4. La prova guarda solo `--quanti=abc`.
- T7: `--quanti 0` accettato.
- P2: la guardia che non conta, cioè due copie uguali valgono una.
- P3: la chiave fatta con la sola prima riga dell'esito. Sbaglia con due esiti su più righe che iniziano uguali (caso E7).
- P5: la chiave senza togliere le righe vuote in fondo. Sbaglia con l'ultimo esito di un archivio (caso E5).

**Minore 7. La regola «entro N lunedì» regge solo se l'esito del lunedì c'è anche il lunedì dopo.**
- Il turno del lunedì scrive gli esiti nel ramo `claude/capo-personale-AAAA-MM-GG` e apre una richiesta di unione verso main (passi 2 e 11 di `consegne/personale/turno-del-lunedi.md`). Il lunedì dopo parte da main.
- Comando: `node fermi-oggi.mjs <nuova> 2026-12-21` sulla copia senza gli esiti del 14/12. Esce `ads-performance[motore-fermo]`, che il 14/12 aveva lavorato da convocato. Sulla copia di prima esce ai-copywriter.
- Simulazione con gli esiti che si vedono solo ogni 2 lunedì: `node sim-turno.mjs <nuova> '{"quanti":4,"fusioneOgni":2}'`. 14 attese oltre N su 26, attesa massima 21 lunedì. Prima: 8 su 26, massima 21. Ogni 3 lunedì: 14 su 26 adesso, 11 su 26 prima, massima 25 per tutti e due.
- Nel giro di ogni giorno, che non scrive esiti, il posto del fermo è sempre dello stesso senior: ads-performance 28 giorni su 28 (prima 7). La varietà resta dalla rotazione: 21 motori diversi in 28 giorni (prima 22). Il commento del codice e una prova lo dichiarano.
- Perché è minore: anche il codice di prima sbaglia in questa variante, con la stessa attesa massima. La riparazione più semplice sta nel testo del turno del lunedì: partire dal ramo dell'ultimo turno quando la sua richiesta è ancora aperta.

### Cosa regge, provato

- **Turno, script A.** Senza convocati: account-negozi al lunedì 9, marketing al 4, growth-monetizzazione al 6, crm-lifecycle al 7, ads-performance all'1, influencer-partnership al 2, ai-copywriter al 3, seo al 5, pr-stampa all'8. Coi convocati del 14/12 tutti entro il 7. Ognuno è chiamato 2 volte in 26 lunedì.
- **Turno, 9 scenari normali** (`sim-turno.mjs`, attese oltre N, adesso contro prima):

| Scenario | Adesso | Prima |
|---|---|---|
| turno da 4 | 0 su 26, massima 11 | 9 su 26, massima 17 |
| da 4 coi convocati del 14/12 | 0 su 28 | 11 su 28 |
| da 3 | 0 su 26 | 7 su 26 |
| da 5 | 0 su 36 | 8 su 35 |
| da 6 | 0 su 39 | 7 su 39 |
| pareggio: tutti i fermi con la stessa data | 0 su 26 | 9 su 26 |
| ads-performance in panchina fino al 25/1 | 0 su 26 | 9 su 26 |
| ogni lunedì convocato il fermo più vecchio | 0 su 52 | 0 su 52 |
| 3 motori a caso scrivono un esito ogni settimana | 0 su 26 | 4 su 26 |

  Quando il fermo chiamato non scrive l'esito una volta su 4, adesso fa 13 attese oltre N su 26, prima 8. Il fermo viene richiamato finché non lavora. Lo segnalo, non lo boccio: la regola chiede che chi lavora scriva l'esito.
- **I posti degli altri non peggiorano** (`posti-altri.mjs`). Giro da 6, 28 giorni: passaggi 1 senior adesso e prima, rotazione 10 e 10. Turno da 4 per 26 lunedì: passaggi 1 e 1, rotazione 26 e 26.
- **CLI del turno.** `--quanti=4` e `--quanti 4` danno 4. `abc`, `0`, `4.5`, vuoto, `-3`, `1e1` e `--quanti --json` fermano con uscita 2 e un messaggio. `04` dà 4. `--quanti=4=9` dà 4 in silenzio: innocuo.
- **Archivio, script D.** Caso A: 26 su 26, «lavoro 2» c'è ancora. Caso B: 65 su 65.
- **Archivio, casi cattivi** (`archivio-cattivo.mjs`, adesso contro prima):
  - E1, esiti su più righe: 40 su 40, e 40 prima;
  - E2, «# ESITO» in due archivi: 30 su 30, prima 40;
  - E4, nomi che iniziano uguale (ai e ai-video, ad e ads-performance): 31 su 31 per ognuno dei 4, anche nella pagella;
  - E5, righe vuote in fondo: 3 su 3, prima 4;
  - E7, due esiti con la stessa prima riga: 4 su 4.
- **Archivio, quaderni veri tornati com'erano** (`ritorno-vero.mjs`, il 9/12 e il 16/12). 0 esiti persi in 9 quaderni su 9. 0 doppi in 8 su 9; qa-designer 1, vedi minore 2b. Il programma riconosce come già archiviati 189 esiti dell'AD su 189 e 248 di tech su 248.
- **Date dei tre lettori** (`potature-settimanali.mjs`, 140 quaderni, 52 lunedì, 2 esiti nuovi a settimana). 6.152 potature, 0 date cambiate per il turno, lo stampo e la sonda. 0 doppi e 1 perso, il minore 1. Sulla copia di prima: 0 persi.
- **Mutazioni rosse** (`mutanti3.mjs`, 12 su 17). Il fermo per posizione, cioè il codice bocciato. Il meno fermo per primo. L'ordine dell'organigramma. Il posto del fermo tolto. `--quanti` letto con `indexOf`. La guardia vecchia con `includes()`. La guardia solo sull'archivio con lo stesso nome. La guardia dei lettori tolta. L'esito già archiviato lasciato anche nel quaderno. La data nuda tolta. Le versioni tolte. Ogni «a/b» trattato come data.

### Gli script nuovi

Si lanciano su una copia intera: `mkdir /tmp/copia && git archive HEAD | tar -x -C /tmp/copia`. Per confrontare col codice di prima, `archivio-cattivo.mjs` e `potature-settimanali.mjs` accettano `MISURA=<nuova>`: il conto lo fa sempre il codice nuovo, la potatura quella della copia passata.

**`sim-turno.mjs`**

```js
// Simula i lunedì del turno su una COPIA del repo e misura, per ogni motore fermo, quanti lunedì aspetta.
// Regola: un motore che diventa fermo un lunedì in cui i fermi sono N deve essere chiamato entro N lunedì.
// Uso: node sim-turno.mjs <copia> '<json opzioni>'
//   opzioni: quanti (4) · lunedi (26) · convoca {"0":["a","b"]} · pareggio "2026-11-01" · panchina {"nome":"2027-01-25"}
//            fusioneOgni (1: gli esiti del lunedì si vedono il lunedì dopo; 3: solo ogni 3 lunedì)
//            falliscePosto2 (0..1: probabilità che il fermo chiamato non scriva l'esito) · rumore (n motori a caso che scrivono ogni settimana)
//            convocaPiuFermo (true: ogni lunedì l'AD convoca il fermo più vecchio)
import { appendFileSync, cpSync, existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
const [R, js = "{}"] = process.argv.slice(2);
const o = { quanti: 4, lunedi: 26, convoca: {}, fusioneOgni: 1, falliscePosto2: 0, rumore: 0, ...JSON.parse(js) };
const ts = await import(join(R, "cervello/turno-senior.mjs"));
const ps = await import(join(R, "cervello/prompt-senior.mjs"));
const de = await import(join(R, "cervello/deferral-agenti.mjs"));
const Q = join(R, "memoria-squadra"), O = join(R, "memoria-squadra-orig-sim");
const P = join(R, ts.PANCHINA), PO = P + ".orig-sim";
if (!existsSync(O)) cpSync(Q, O, { recursive: true });
if (!existsSync(PO)) cpSync(P, PO);
let seme = 12345; const caso = () => ((seme = (seme * 1103515245 + 12345) % 2147483648) / 2147483648);
try {
  const senior = ps.elencoSenior(R);
  const motori = ts.motoriDiSoldi(readFileSync(join(R, de.ORGANIGRAMMA), "utf8"), senior);
  const lun = (i) => new Date(Date.parse("2026-12-14T00:00:00Z") + i * 7 * 864e5).toISOString().slice(0, 10);
  if (o.pareggio) for (const k of ts.motoriFermi(motori, ts.ultimiEsitiSenior(R, senior), lun(0))) appendFileSync(join(Q, `${k}.md`), `\n- ${o.pareggio} 10:00 · pareggio\n`);
  if (o.panchina) { const p = JSON.parse(readFileSync(P, "utf8")); for (const [k, d] of Object.entries(o.panchina)) p.panchina.push({ senior: k, perche: "prova", dal: "2026-12-09 10:00", rivedere_entro: d }); writeFileSync(P, JSON.stringify(p, null, 2)); }
  const aperti = new Map(), chiusi = [], volte = new Map(), coda = [];
  for (let w = 0; w < o.lunedi; w++) {
    const oggi = lun(w);
    const esiti = ts.ultimiEsitiSenior(R, senior);
    const fermi = ts.motoriFermi(motori, esiti, oggi);
    for (const k of fermi) if (!aperti.has(k)) aperti.set(k, { k, da: w, N: fermi.length });
    let conv = o.convoca[w] || [];
    if (o.convocaPiuFermo) conv = [[...fermi].sort((a, b) => ts.giorniDa(esiti.get(b), oggi) - ts.giorniDa(esiti.get(a), oggi))[0]].filter(Boolean);
    const { turno } = ts.turnoDelGiro({ radice: R, oggi, quanti: o.quanti, convocati: conv });
    for (const v of turno) {
      if (aperti.has(v.key)) { const e = aperti.get(v.key); chiusi.push({ ...e, attesa: w - e.da + 1, come: v.motivo }); aperti.delete(v.key); }
      if (v.motore) volte.set(v.key, (volte.get(v.key) || 0) + 1);
      if (v.motivo === "motore-fermo" && caso() < o.falliscePosto2) continue;
      coda.push([v.key, oggi]);
    }
    for (let r = 0; r < o.rumore; r++) coda.push([motori[Math.floor(caso() * motori.length)], oggi]);
    if ((w + 1) % o.fusioneOgni === 0) { for (const [k, d] of coda) appendFileSync(join(Q, `${k}.md`), `\n- ${d} 10:00 · lavoro del turno · atteso 1 → reale 1\n`); coda.length = 0; }
    // chi è uscito dai fermi senza essere chiamato (rumore) chiude l'attesa
    const es2 = ts.ultimiEsitiSenior(R, senior);
    for (const [k, e] of aperti) if (!ts.motoriFermi([k], es2, lun(w + 1)).length) { chiusi.push({ ...e, attesa: w - e.da + 1, come: "uscito-da-solo" }); aperti.delete(k); }
  }
  const viol = [...chiusi.filter((e) => e.come !== "uscito-da-solo" && e.attesa > e.N), ...[...aperti.values()].filter((e) => o.lunedi - e.da > e.N).map((e) => ({ ...e, attesa: `>${o.lunedi - e.da}` }))];
  const max = Math.max(0, ...chiusi.filter((e) => e.come !== "uscito-da-solo").map((e) => e.attesa));
  console.log(JSON.stringify({ opzioni: o, attese_chiuse: chiusi.filter((e) => e.come !== "uscito-da-solo").length, attesa_max: max, ancora_in_attesa: [...aperti.values()].map((e) => `${e.k}(dal lunedì ${e.da + 1}, N=${e.N})`), violazioni: viol.map((e) => `${e.k}: fermo dal lunedì ${e.da + 1} con N=${e.N}, aspetta ${e.attesa}`), motori_chiamati: volte.size }));
} finally {
  rmSync(Q, { recursive: true, force: true }); cpSync(O, Q, { recursive: true }); rmSync(O, { recursive: true, force: true });
  cpSync(PO, P); rmSync(PO);
}
```

**`fermi-oggi.mjs`**

```js
import { join } from "node:path";
import { readFileSync } from "node:fs";
const [R, oggi = "2026-12-14"] = process.argv.slice(2);
const ts = await import(join(R, "cervello/turno-senior.mjs"));
const ps = await import(join(R, "cervello/prompt-senior.mjs"));
const de = await import(join(R, "cervello/deferral-agenti.mjs"));
const senior = ps.elencoSenior(R);
const motori = ts.motoriDiSoldi(readFileSync(join(R, de.ORGANIGRAMMA), "utf8"), senior);
const esiti = ts.ultimiEsitiSenior(R, senior);
const pan = ts.panchinaDiOggi((() => { try { return readFileSync(join(R, ts.PANCHINA), "utf8"); } catch { return null; } })(), oggi);
console.log("motori (" + motori.length + "):", motori.map((k) => `${k}=${esiti.get(k) || "mai"}${pan.attivi.has(k) ? "[panchina]" : ""}`).join(" "));
console.log("fermi:", ts.motoriFermi(motori, esiti, oggi).map((k) => `${k}(${ts.giorniDa(esiti.get(k), oggi)}g)`).join(" "));
for (const q of [3, 4, 5, 6]) console.log(`quanti ${q}:`, ts.turnoDelGiro({ radice: R, oggi, quanti: q }).turno.map((v) => `${v.key}[${v.motivo}]`).join(" "));
```

**`mai-usati.mjs`**

```js
// I motori senza nessun esito: entrano nel turno del lunedì da 4? Con quale motivo? Sola lettura (dati fermi).
import { readFileSync } from "node:fs";
import { join } from "node:path";
const [R, n = "26", q = "4"] = process.argv.slice(2);
const ts = await import(join(R, "cervello/turno-senior.mjs"));
const ps = await import(join(R, "cervello/prompt-senior.mjs"));
const de = await import(join(R, "cervello/deferral-agenti.mjs"));
const senior = ps.elencoSenior(R);
const motori = ts.motoriDiSoldi(readFileSync(join(R, de.ORGANIGRAMMA), "utf8"), senior);
const esiti = ts.ultimiEsitiSenior(R, senior);
const mai = motori.filter((k) => !esiti.get(k));
const visti = new Map();
for (let w = 0; w < +n; w++) {
  const oggi = new Date(Date.parse("2026-12-14T00:00:00Z") + w * 7 * 864e5).toISOString().slice(0, 10);
  for (const v of ts.turnoDelGiro({ radice: R, oggi, quanti: +q }).turno) if (mai.includes(v.key) && !visti.has(v.key)) visti.set(v.key, `${oggi} come «${v.motivo}»`);
}
console.log(`motori mai usati ${mai.length}; entrati in ${n} lunedì da ${q} senza convocarli: ${visti.size} → ${[...visti].map(([k, d]) => `${k} ${d}`).join(" · ")}`);
```

**`posti-altri.mjs`**

```js
// Quanti senior diversi per motivo: giro di ogni giorno (6 senior, 28 giorni, dati fermi). Sola lettura.
import { join } from "node:path";
const [R, q = "6", n = "28", passo = "1"] = process.argv.slice(2);
const ts = await import(join(R, "cervello/turno-senior.mjs"));
const per = new Map(), presenze = new Map(), tutti = new Set();
for (let i = 0; i < +n; i++) {
  const oggi = new Date(Date.parse("2026-12-09T00:00:00Z") + i * +passo * 864e5).toISOString().slice(0, 10);
  for (const v of ts.turnoDelGiro({ radice: R, oggi, quanti: +q }).turno) {
    if (!per.has(v.motivo)) per.set(v.motivo, new Set()); per.get(v.motivo).add(v.key); tutti.add(v.key);
    presenze.set(v.key, (presenze.get(v.key) || 0) + 1);
  }
}
const top = [...presenze].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, c]) => `${k} ${c}`).join(", ");
console.log(`${q} senior, ${n} turni ogni ${passo} giorni: senior diversi ${tutti.size} · ` + [...per].map(([m, s]) => `${m} ${s.size}`).join(" · ") + ` · i più presenti: ${top}`);
```

**`mutanti3.mjs`**

```js
// Mutazioni sul codice della COPIA: una alla volta, lancia la prova e rimette il file com'era.
// Uso: node mutanti3.mjs <copia>
import { readFileSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join } from "node:path";
const R = process.argv[2];
const M = [
  ["T1 fermo per posizione (il codice bocciato al 2° collaudo)", "cervello/turno-senior.mjs", "const piuFermi = [...fermi].sort((a, b) => giorniDa(esiti.get(b), oggi) - giorniDa(esiti.get(a), oggi));", "const piuFermi = ((l) => { if (!l.length) return []; const g = Math.floor(Date.parse(`${oggi}T00:00:00Z`) / 86400000); const k = (Math.floor(g / 7) + (g % 7)) % l.length; return [...l.slice(k), ...l.slice(0, k)]; })(fermi);", "motori-fermi-e-panchina"],
  ["T2 il MENO fermo per primo", "cervello/turno-senior.mjs", "giorniDa(esiti.get(b), oggi) - giorniDa(esiti.get(a), oggi));", "giorniDa(esiti.get(a), oggi) - giorniDa(esiti.get(b), oggi));", "motori-fermi-e-panchina"],
  ["T3 ordine dell'organigramma, senza ordinare", "cervello/turno-senior.mjs", "const piuFermi = [...fermi].sort(", "const piuFermi = [...fermi]; void (", "motori-fermi-e-panchina"],
  ["T4 posto del fermo tolto", "cervello/turno-senior.mjs", "aggiungiMotore(k, Math.min(2, quotaMotori), \"motore-fermo\")", "aggiungiMotore(k, Math.min(1, quotaMotori), \"motore-fermo\")", "motori-fermi-e-panchina"],
  ["T5 --quanti letto con indexOf (prima)", "cervello/turno-senior.mjs", "const iQ = argv.findIndex((x) => x === \"--quanti\" || x.startsWith(\"--quanti=\"));", "const iQ = argv.indexOf(\"--quanti\");", "motori-fermi-e-panchina"],
  ["T6 --quanti=4.5 accettato come 4 (parseInt)", "cervello/turno-senior.mjs", "/^\\d+$/.test(testoQ) && Number(testoQ) > 0 ? Number(testoQ)", "parseInt(testoQ) > 0 ? parseInt(testoQ)", "motori-fermi-e-panchina"],
  ["T7 --quanti 0 accettato (turno vuoto)", "cervello/turno-senior.mjs", "/^\\d+$/.test(testoQ) && Number(testoQ) > 0 ? Number(testoQ)", "/^\\d+$/.test(testoQ) ? Number(testoQ)", "motori-fermi-e-panchina"],
  ["P1 guardia di prima: includes() nello stesso archivio", "cervello/pota-quaderno.mjs", "const gia = esitiArchiviati(dirArchivio, nome);", "const gia = new Map(); const _t = existsSync(pArchivio) ? readFileSync(pArchivio, \"utf8\") : \"\"; for (const p of r.pezziVanno) if (_t.includes(p.righe.join(\"\\n\"))) gia.set(chiavePezzo(p), 1);", "pota-quaderno"],
  ["P2 senza contare (un Set: due copie uguali valgono una)", "cervello/pota-quaderno.mjs", "    if (n) gia.set(k, n - 1);\n", "", "pota-quaderno"],
  ["P3 chiave = solo la prima riga dell'esito", "cervello/pota-quaderno.mjs", "export const chiavePezzo = (p) => p.righe.join(\"\\n\").replace(/\\s+$/, \"\");", "export const chiavePezzo = (p) => p.righe[0].replace(/\\s+$/, \"\");", "pota-quaderno"],
  ["P4 guarda solo l'archivio con lo stesso nome", "cervello/pota-quaderno.mjs", "if (!f.startsWith(`${nome}-fino-al-`) || !f.endsWith(\".md\")) continue;", "if (f !== `${nome}-fino-al-${r_al}.md`) continue;", "pota-quaderno", (t) => t.replace("export function esitiArchiviati(dirArchivio, nome) {", "export function esitiArchiviati(dirArchivio, nome, r_al) {").replace("esitiArchiviati(dirArchivio, nome);", "esitiArchiviati(dirArchivio, nome, r.al);")],
  ["P5 chiave senza togliere le righe vuote in fondo", "cervello/pota-quaderno.mjs", "export const chiavePezzo = (p) => p.righe.join(\"\\n\").replace(/\\s+$/, \"\");", "export const chiavePezzo = (p) => p.righe.join(\"\\n\");", "pota-quaderno"],
  ["P6 guardia dei lettori tolta", "cervello/pota-quaderno.mjs", "for (const p of esiti) if (!tenuti.has(p) && leggi(p.righe.join(\"\\n\")) === ultimo) tenuti.add(p);", "", "pota-quaderno"],
  ["P7 l'esito già archiviato resta anche nel quaderno (doppio)", "cervello/pota-quaderno.mjs", "  let quaderno = r.nuovo;", "  let quaderno = r.nuovo; if (nuovi.length < r.pezziVanno.length) quaderno = quaderno.replace(\"## Esiti\\n\", \"## Esiti\\n\" + r.pezziVanno.filter((p) => !nuovi.includes(p)).flatMap((p) => p.righe).join(\"\\n\") + \"\\n\");", "pota-quaderno"],
  ["I1 data nuda tolta (9/12 torna impatto)", "cervello/scorecard-rubrica.mjs", ".replace(/(?<![\\d/.,])(\\d{1,2})\\/(\\d{1,2})(?![\\d/])(\\s+(\\S+))?/g", ".replace(/(?!)(\\d{1,2})\\/(\\d{1,2})(?![\\d/])(\\s+(\\S+))?/g", "pagella-squadra"],
  ["I2 versioni tolte", "cervello/scorecard-rubrica.mjs", ".replace(/\\bv\\d+(?:\\.\\d+)*\\b|\\b(?:versione|release|node|python|next)\\s+\\d+(?:\\.\\d+)*\\b/gi, \" \")", "", "pagella-squadra"],
  ["I3 ogni a/b è una data (4/4 non conta più)", "cervello/scorecard-rubrica.mjs", "if (!(g >= 1 && g <= 31 && m >= 1 && m <= 12)) return false;", "return true;", "pagella-squadra"],
];
for (const [nome, file, da, a, prova, extra] of M) {
  const p = join(R, file), orig = readFileSync(p, "utf8");
  if (!orig.includes(da)) { console.log(`?? ${nome}: frase non trovata`); continue; }
  let t = orig.replace(da, a); if (extra) t = extra(t);
  writeFileSync(p, t);
  try {
    const r = spawnSync(process.execPath, ["--test", join(R, `cervello/test/${prova}.test.mjs`)], { encoding: "utf8", cwd: R });
    const fail = (r.stdout.match(/^# fail (\d+)/m) || [])[1];
    console.log(`${fail > 0 ? "ROSSA" : "VERDE (la mutazione sopravvive)"} · ${nome} · ${prova}: ${fail} rosse`);
  } finally { writeFileSync(p, orig); }
}
```

**`archivio-cattivo.mjs`**

```js
// Casi cattivi per l'archivio. Uso: node archivio-cattivo.mjs <copia> <temporanea>. Scrive solo nella temporanea.
import { mkdtempSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
const [A, S] = process.argv.slice(2);
const pq = await import(join(A, "cervello/pota-quaderno.mjs"));
const pg = await import(join(A, "cervello/pagella-squadra.mjs"));
const mi = await import(join(process.env.MISURA || A, "cervello/pota-quaderno.mjs")); // chi conta: il codice nuovo
const cartella = () => { const d = mkdtempSync(join(S, "c-")); mkdirSync(join(d, "memoria-squadra"), { recursive: true }); return d; };
const scrivi = (d, nome, esiti) => { const t = [`# Quaderno di ${nome}`, "", "## Esiti", ...esiti, "", "## Lezioni", "- resta"].join("\n") + "\n"; writeFileSync(join(d, `memoria-squadra/${nome}.md`), t); return t; };
const pota = (d, nome, oggi, minimo, ora = "10:00") => pq.potaSulDisco(nome, { radice: d, oggi, minimo, scrivi: true, quando: `${oggi} ${ora}` });
const conta = (d, nome) => { const m = new Map();
  for (const p of mi.dividiQuaderno(readFileSync(join(d, `memoria-squadra/${nome}.md`), "utf8")).pezzi) if (p.tipo === "esito") { const k = mi.chiavePezzo(p); m.set(k, (m.get(k) || 0) + 1); }
  for (const [k, n] of mi.esitiArchiviati(join(d, "memoria-squadra/archivio"), nome)) m.set(k, (m.get(k) || 0) + n); return m; };
const tot = (m) => [...m.values()].reduce((a, b) => a + b, 0);
const g = (i) => new Date(Date.parse("2026-12-09T00:00:00Z") - i * 864e5).toISOString().slice(0, 10);

// E1. Esiti su più righe (rientrate), quaderno tornato com'era, potatura una settimana dopo.
{ const d = cartella(); const es = Array.from({ length: 40 }, (_, i) => `- ${g(i * 3)} 10:00 · lavoro m${i}\n    dettaglio uno di m${i}\n    dettaglio due`);
  const t = scrivi(d, "alfa", es); pota(d, "alfa", "2026-12-09", 20); writeFileSync(join(d, "memoria-squadra/alfa.md"), t); pota(d, "alfa", "2026-12-16", 20);
  const m = conta(d, "alfa"); console.log(`E1 più righe: esiti veri 40, contati ${tot(m)}, doppi ${[...m.values()].filter((n) => n > 1).length}`); }

// E2. Blocchi «# ESITO» (come l'AD): due potature lo stesso giorno nello stesso archivio, poi il quaderno torna com'era.
{ const d = cartella(); const es = Array.from({ length: 30 }, (_, i) => `# ESITO — @AD — ${g(40 + i)} 10:00\nriga uno del blocco ${i}\n\nriga due`);
  const t = scrivi(d, "ad", ["- 2026-12-08 10:00 · recente", ...es]);
  pota(d, "ad", "2026-12-09", 21, "10:00"); pota(d, "ad", "2026-12-09", 2, "11:00");
  writeFileSync(join(d, "memoria-squadra/ad.md"), t); const r = pota(d, "ad", "2026-12-09", 2, "12:00");
  const m = conta(d, "ad"); const doppi = [...m.entries()].filter(([, n]) => n > 1).length;
  const arch = readdirSync(join(d, "memoria-squadra/archivio")).map((f) => readFileSync(join(d, "memoria-squadra/archivio", f), "utf8")).join("\n");
  const blocchi = (arch.match(/^# ESITO/gm) || []).length; const q = (readFileSync(join(d, "memoria-squadra/ad.md"), "utf8").match(/^# ESITO/gm) || []).length;
  console.log(`E2 # ESITO in due archivi: blocchi veri 30, negli archivi ${blocchi} + nel quaderno ${q}; il programma dice già in archivio ${r.giaInArchivio}/${r.vanno}`); }

// E3. Due esiti identici (registrati due volte) divisi fra due potature: il primo resta, il secondo va; poi va anche il primo.
{ const d = cartella(); const es = ["- 2026-12-08 10:00 · recente", "- 2026-10-02 10:00 · altro", "- 2026-10-01 10:00 · registrato due volte", "- 2026-10-01 10:00 · registrato due volte", "- 2026-09-01 10:00 · vecchio"];
  scrivi(d, "beta", es); pota(d, "beta", "2026-12-09", 3, "10:00"); const r = pota(d, "beta", "2026-12-16", 1, "10:00");
  const m = conta(d, "beta"); console.log(`E3 identici divisi: esiti veri 5, contati ${tot(m)}; «registrato due volte» ${m.get("- 2026-10-01 10:00 · registrato due volte") || 0} volte su 2; il programma dice già in archivio ${r.giaInArchivio}`); }

// E4. Nomi che iniziano uguale: ai e ai-video, ad e ads-performance, con gli stessi esiti.
{ const d = cartella(); const es = Array.from({ length: 30 }, (_, i) => `- ${g(40 + i)} 10:00 · stesso testo ${i}`);
  for (const n of ["ai-video", "ads-performance", "ai", "ad"]) { scrivi(d, n, ["- 2026-12-08 10:00 · recente", ...es]); pota(d, n, "2026-12-09", 5); }
  console.log("E4 prefissi: " + ["ai", "ai-video", "ad", "ads-performance"].map((n) => `${n} ${tot(conta(d, n))}/31 (pagella ${pg.esitiDi(pg.storiaDi(n, d)).length})`).join(" · ")); }

// E5. L'esito con righe vuote in fondo, ultimo nell'archivio; poi il quaderno torna com'era.
{ const d = cartella(); const es = ["- 2026-12-08 10:00 · recente", "- 2026-10-02 10:00 · a", "", "", "- 2026-10-01 10:00 · b", "", ""];
  const t = scrivi(d, "gamma", es); pota(d, "gamma", "2026-12-09", 1); writeFileSync(join(d, "memoria-squadra/gamma.md"), t); pota(d, "gamma", "2026-12-16", 1);
  console.log(`E5 righe vuote in fondo: esiti veri 3, contati ${tot(conta(d, "gamma"))}`); }

// E6. Il quaderno torna com'era e la potatura dopo tiene PIÙ esiti (minimo più alto): quelli già archiviati restano anche nel quaderno?
{ const d = cartella(); const t = scrivi(d, "delta", Array.from({ length: 60 }, (_, i) => `- ${g(i * 3 + 40)} 10:00 · lavoro d${i}`));
  pota(d, "delta", "2026-12-09", 20); writeFileSync(join(d, "memoria-squadra/delta.md"), t); pota(d, "delta", "2026-12-09", 30);
  const m = conta(d, "delta"); console.log(`E6 minimo più alto dopo il ritorno: esiti veri 60, contati ${tot(m)}, doppi fra quaderno e archivio ${[...m.values()].filter((n) => n > 1).length}`); }

// E2b. Blocchi «# ESITO» tutti dello stesso giorno: due potature finiscono NELLO STESSO archivio (il commento in mezzo), poi il quaderno torna com'era.
{ const d = cartella(); const es = Array.from({ length: 30 }, (_, i) => `# ESITO — @AD — 2026-10-01 ${String(23 - Math.floor(i / 2)).padStart(2, "0")}:${i % 2 ? "30" : "00"}\nriga uno del blocco ${i}\n\nriga due`);
  const t = scrivi(d, "ad", ["- 2026-12-08 10:00 · recente", ...es]);
  pota(d, "ad", "2026-12-09", 21, "10:00"); pota(d, "ad", "2026-12-09", 2, "11:00");
  const file = readdirSync(join(d, "memoria-squadra/archivio"));
  writeFileSync(join(d, "memoria-squadra/ad.md"), t); const r = pota(d, "ad", "2026-12-16", 2, "10:00");
  const arch = readdirSync(join(d, "memoria-squadra/archivio")).map((f) => readFileSync(join(d, "memoria-squadra/archivio", f), "utf8")).join("\n");
  const blocchi = (arch.match(/^# ESITO/gm) || []).length; const q = (readFileSync(join(d, "memoria-squadra/ad.md"), "utf8").match(/^# ESITO/gm) || []).length;
  console.log(`E2b # ESITO nello stesso archivio: archivi dopo le prime due potature ${file.length}; blocchi veri 30, negli archivi ${blocchi} + nel quaderno ${q}; il programma dice già in archivio ${r.giaInArchivio}/${r.vanno}`); }

// E7. Due esiti su più righe con la STESSA prima riga e dettagli diversi: il primo va in archivio, poi il quaderno torna com'era.
{ const d = cartella(); const es = ["- 2026-12-08 10:00 · recente", "- 2026-10-01 10:00 · giro\n    dettaglio A", "- 2026-10-01 10:00 · giro\n    dettaglio B", "- 2026-09-01 10:00 · vecchio"];
  const t = scrivi(d, "eps", es); pota(d, "eps", "2026-12-09", 2); writeFileSync(join(d, "memoria-squadra/eps.md"), t); const r = pota(d, "eps", "2026-12-16", 1);
  const m = conta(d, "eps"); console.log(`E7 stessa prima riga: esiti veri 4, contati ${tot(m)}; già in archivio secondo il programma ${r.giaInArchivio}/${r.vanno}`); }
```

**`potature-settimanali.mjs`**

```js
// Potature di ogni lunedì (passo 9 del turno) su copie temporanee dei quaderni veri, con esiti nuovi ogni settimana.
// Misura: esiti persi o doppi fra quaderno e archivi (conto per testo intero), e date dei 3 LETTORI prima/dopo ogni potatura.
// Uso: node potature-settimanali.mjs <copia> <cartella-temporanea> <settimane> <nuovi-per-settimana> [senior,...]
// Scrive solo nella cartella temporanea.
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, appendFileSync } from "node:fs";
import { join } from "node:path";
const [R, T, sett = "52", nuovi = "2", lista] = process.argv.slice(2);
const pq = await import(join(R, "cervello/pota-quaderno.mjs"));
const misura = await import(join(process.env.MISURA || R, "cervello/pota-quaderno.mjs")); // chi conta: sempre il codice nuovo
const Q = join(R, "memoria-squadra");
const nomi = lista ? lista.split(",") : readdirSync(Q).filter((f) => f.endsWith(".md") && f !== "README.md").map((f) => f.slice(0, -3));
const lun = (i) => new Date(Date.parse("2026-12-14T00:00:00Z") + i * 7 * 864e5).toISOString().slice(0, 10);
const multiset = (d, nome) => {
  const m = new Map();
  for (const p of misura.dividiQuaderno(readFileSync(join(d, "memoria-squadra", `${nome}.md`), "utf8")).pezzi) if (p.tipo === "esito") { const k = misura.chiavePezzo(p); m.set(k, (m.get(k) || 0) + 1); }
  for (const [k, n] of misura.esitiArchiviati(join(d, "memoria-squadra/archivio"), nome)) m.set(k, (m.get(k) || 0) + n);
  return m;
};
let persiTot = 0, doppiTot = 0, dateCambiate = 0, potature = 0;
for (const nome of nomi) {
  const d = mkdtempSync(join(T, `${nome}-`)); mkdirSync(join(d, "memoria-squadra/archivio"), { recursive: true });
  cpSync(join(Q, `${nome}.md`), join(d, "memoria-squadra", `${nome}.md`));
  if (existsSync(join(Q, "archivio"))) for (const f of readdirSync(join(Q, "archivio"))) if (f.startsWith(`${nome}-fino-al-`)) cpSync(join(Q, "archivio", f), join(d, "memoria-squadra/archivio", f));
  const atteso = multiset(d, nome);
  for (let w = 0; w < +sett; w++) {
    const oggi = lun(w);
    for (let i = 0; i < +nuovi; i++) { const riga = `- ${oggi} 0${i}:00 · lavoro ${w}-${i} · atteso 1 → reale 1`; appendFileSync(join(d, "memoria-squadra", `${nome}.md`), `\n${riga}\n`); }
    const testo = readFileSync(join(d, "memoria-squadra", `${nome}.md`), "utf8");
    const prima = Object.fromEntries(Object.entries(pq.LETTORI).map(([k, f]) => [k, f(testo)]));
    const e = pq.potaSulDisco(nome, { radice: d, oggi, scrivi: true, quando: `${oggi} 07:50` });
    if (e.cambiato) potature++;
    const dopoT = readFileSync(join(d, "memoria-squadra", `${nome}.md`), "utf8");
    for (const [k, f] of Object.entries(pq.LETTORI)) if (f(dopoT) !== prima[k]) { dateCambiate++; console.log(`DATA CAMBIATA ${nome} ${oggi} ${k}: ${prima[k]} → ${f(dopoT)}`); }
  }
  for (let w = 0; w < +sett; w++) for (let i = 0; i < +nuovi; i++) { const k = `- ${lun(w)} 0${i}:00 · lavoro ${w}-${i} · atteso 1 → reale 1`; atteso.set(k, (atteso.get(k) || 0) + 1); }
  const reale = multiset(d, nome);
  let persi = 0, doppi = 0;
  for (const [k, n] of atteso) { const r = reale.get(k) || 0; if (r < n) { persi += n - r; console.log(`PERSO ${nome}: ${k.split("\n")[0].slice(0, 100)} (${n} → ${r})`); } }
  for (const [k, r] of reale) { const n = atteso.get(k) || 0; if (r > n) { doppi += r - n; console.log(`DOPPIO ${nome}: ${k.split("\n")[0].slice(0, 100)} (${n} → ${r})`); } }
  persiTot += persi; doppiTot += doppi;
}
console.log(`quaderni ${nomi.length} · ${sett} lunedì · ${nuovi} esiti nuovi a settimana · potature fatte ${potature} · esiti persi ${persiTot} · doppi ${doppiTot} · date dei lettori cambiate ${dateCambiate}`);
```

**`ritorno-vero.mjs`**

```js
// «Quaderno tornato com'era» coi dati VERI: il quaderno di prima della potatura (file passato come cartella) + gli archivi di oggi.
// Uso: node ritorno-vero.mjs <copia> <cartella-quaderni-prima> <temporanea> <oggi> [minimo]
// Scrive solo nella temporanea. Misura esiti persi/doppi rispetto all'unione «prima ∪ archivi» per testo intero.
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
const [R, PRIMA, T, oggi, minimo = "20"] = process.argv.slice(2);
const pq = await import(join(R, "cervello/pota-quaderno.mjs"));
const A = join(R, "memoria-squadra/archivio");
const nomi = [...new Set(readdirSync(A).map((f) => f.replace(/-fino-al-.*$/, "")))];
const ms = (d, nome) => { const m = new Map();
  for (const p of pq.dividiQuaderno(readFileSync(join(d, "memoria-squadra", `${nome}.md`), "utf8")).pezzi) if (p.tipo === "esito") { const k = pq.chiavePezzo(p); m.set(k, (m.get(k) || 0) + 1); }
  for (const [k, n] of pq.esitiArchiviati(join(d, "memoria-squadra/archivio"), nome)) m.set(k, (m.get(k) || 0) + n); return m; };
for (const nome of nomi) {
  const d = mkdtempSync(join(T, `${nome}-`)); mkdirSync(join(d, "memoria-squadra/archivio"), { recursive: true });
  cpSync(join(PRIMA, `${nome}.md`), join(d, "memoria-squadra", `${nome}.md`));
  for (const f of readdirSync(A)) if (f.startsWith(`${nome}-fino-al-`)) cpSync(join(A, f), join(d, "memoria-squadra/archivio", f));
  // atteso: ogni esito del quaderno di prima, con la sua molteplicità (l'archivio contiene solo esiti venuti da lì)
  const atteso = new Map(); for (const p of pq.dividiQuaderno(readFileSync(join(PRIMA, `${nome}.md`), "utf8")).pezzi) if (p.tipo === "esito") { const k = pq.chiavePezzo(p); atteso.set(k, (atteso.get(k) || 0) + 1); }
  const archPrima = pq.esitiArchiviati(join(d, "memoria-squadra/archivio"), nome);
  let nonInPrima = 0; for (const [k, n] of archPrima) if (!atteso.has(k)) nonInPrima += n;
  const e = pq.potaSulDisco(nome, { radice: d, oggi, minimo: +minimo, scrivi: true, quando: `${oggi} 07:50` });
  const reale = ms(d, nome);
  let persi = 0, doppi = 0;
  for (const [k, n] of atteso) { const r = reale.get(k) || 0; if (r < n) persi += n - r; }
  for (const [k, r] of reale) { const n = atteso.get(k) || 0; if (r > n) doppi += r - n; }
  console.log(`${nome}: spostati ${e.vanno ?? 0}, già in archivio ${e.giaInArchivio ?? 0}, archivi ${readdirSync(join(d, "memoria-squadra/archivio")).length}, persi ${persi}, doppi ${doppi} (esiti d'archivio che il quaderno di prima non ha, per testo: ${nonInPrima})`);
}
```

**`doppi-veri.mjs`**

```js
// Esiti identici (stesso testo intero) nei quaderni e negli archivi della copia. Sola lettura.
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
const R = process.argv[2];
const pq = await import(join(R, "cervello/pota-quaderno.mjs"));
const Q = join(R, "memoria-squadra"), A = join(Q, "archivio");
let coppie = 0, quaderni = new Set();
for (const f of readdirSync(Q).filter((f) => f.endsWith(".md") && f !== "README.md")) {
  const nome = f.slice(0, -3);
  const conta = new Map();
  for (const p of pq.dividiQuaderno(readFileSync(join(Q, f), "utf8")).pezzi) if (p.tipo === "esito") { const k = pq.chiavePezzo(p); conta.set(k, (conta.get(k) || 0) + 1); }
  for (const [k, n] of pq.esitiArchiviati(A, nome)) conta.set(k, (conta.get(k) || 0) + n);
  for (const [k, n] of conta) if (n > 1) { coppie++; quaderni.add(nome); console.log(`${nome} ×${n}: ${k.split("\n")[0].slice(0, 110)}`); }
}
console.log(`esiti presenti più di una volta: ${coppie}, in ${quaderni.size} quaderni`);
```

**`rimando-orfano.mjs`**

```js
// Quaderno tornato com'era + potatura con un minimo più alto: il rimando punta a un archivio che esiste? Scrive solo nella temporanea.
// Uso: node rimando-orfano.mjs <copia> <temporanea>
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
const [A, S] = process.argv.slice(2);
const pq = await import(join(A, "cervello/pota-quaderno.mjs"));
const d = mkdtempSync(join(S, "r-")); mkdirSync(join(d, "memoria-squadra"), { recursive: true });
const g = (i) => new Date(Date.parse("2026-12-09T00:00:00Z") - i * 864e5).toISOString().slice(0, 10);
const t = ["# q", "", "## Esiti", ...Array.from({ length: 60 }, (_, i) => `- ${g(i * 3 + 40)} 10:00 · lavoro d${i}`), "", "## Lezioni"].join("\n") + "\n";
writeFileSync(join(d, "memoria-squadra/delta.md"), t);
pq.potaSulDisco("delta", { radice: d, oggi: "2026-12-09", minimo: 20, scrivi: true, quando: "2026-12-09 10:00" });
writeFileSync(join(d, "memoria-squadra/delta.md"), t); // il quaderno torna com'era
const r = pq.potaSulDisco("delta", { radice: d, oggi: "2026-12-09", minimo: 30, scrivi: true, quando: "2026-12-09 11:00" });
const rim = readFileSync(join(d, "memoria-squadra/delta.md"), "utf8").split("\n").find((x) => x.startsWith("> 📦"));
const f = rim.match(/archivio\/([^`]+)`/)[1];
console.log(`archivi: ${readdirSync(join(d, "memoria-squadra/archivio")).join(", ")} · il rimando punta a ${f} · esiste? ${existsSync(join(d, "memoria-squadra/archivio", f))} · già in archivio ${r.giaInArchivio} su ${r.vanno}`);
```

**`uguale-potatura.sh`**

```sh
#!/bin/sh
# --minimo=50 e --giorni=90 nella potatura (a secco). Uso: sh uguale-potatura.sh <copia> <temporanea>
C=$1; D=$(mktemp -d -p "$2"); mkdir -p "$D/memoria-squadra" "$D/.claude/agents"; touch "$D/CLAUDE.md"
node -e 'const g=i=>new Date(Date.parse("2026-12-09T00:00:00Z")-i*864e5).toISOString().slice(0,10);require("fs").writeFileSync(process.argv[1]+"/memoria-squadra/alfa.md",["# q","","## Esiti",...Array.from({length:80},(_,i)=>`- ${g(i*2)} 10:00 · lavoro ${i}`),"","## Lezioni"].join("\n")+"\n")' "$D"
for a in "--minimo 50" "--minimo=50" "--giorni 90" "--giorni=90"; do printf '%-14s ' "$a"; AD_ROOT="$D" node "$C/cervello/pota-quaderno.mjs" alfa $a 2>&1 | head -1; done
```

**`impatto-20.mjs`**

```js
// 20 frasi «atteso» VERE dei quaderni, col giudizio a mano del collaudatore. Uso: node impatto-20.mjs <copia> [copia-di-confronto]
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
const [R, R2] = process.argv.slice(2);
const pg = await import(join(R, "cervello/pagella-squadra.mjs"));
const f1 = (await import(join(R, "cervello/scorecard-rubrica.mjs"))).impattoDichiarato;
const f2 = R2 ? (await import(join(R2, "cervello/scorecard-rubrica.mjs"))).impattoDichiarato : null;
const tutte = [];
for (const f of readdirSync(join(R, "memoria-squadra")).filter((f) => f.endsWith(".md"))) for (const e of pg.esitiDi(readFileSync(join(R, "memoria-squadra", f), "utf8"))) if (e.atteso) tutte.push([f.slice(0, -3), e.atteso]);
// [inizio della frase vera, impatto giusto secondo me]
const C = [
  ["4/4 finding chiusi", true], ["reel del 4/12 vicini", false], ["pacchetto pubblicato dall'8/12", false], ["gate 5/5 pilastri o almeno", true],
  ["verificare se il gate ordine-test-pq (chiuso da 20/7)", false], ["eventi Natale 16/11-6/12", false], ["il copione firmato alle 17:29", false],
  ["costo per difetto chiuso dal 25 $", true], ["18 da riscrivere (stima del 5/12)", true], ["ordine chiuso o consegnato entro il 20/11", false],
  ["togliere la voce rende verde la prova permessi-di-guardia", false], ["roadmap onesta v1/v2", false], ["vecchio giudice: 20 buone bocciate su 41", true],
  ["scheda in circa un minuto, sito e n8n", false], ["Riparazione giusta al primo colpo: n8n", false], ["nessuna nuova mossa n.1 valida", false],
  ["verificare se il gate 0-DELIVERED", false], ["sette blocchi su sette al primo colpo", true], ["le quattro si applicano senza errori e i dieci oggetti", true],
  ["tre unioni con la CI verde", true],
];
let giusti = 0, fp = [], fn = [];
for (const [inizio, giusto] of C) {
  const t = tutte.find(([, a]) => a.startsWith(inizio)); if (!t) { console.log(`?? non trovata: ${inizio}`); continue; }
  const v = f1(t[1]), v2 = f2 ? f2(t[1]) : null;
  if (v === giusto) giusti++; else (v ? fp : fn).push(t[1].slice(0, 70));
  console.log(`${v === giusto ? "giusto " : v ? "FALSO SI" : "FALSO NO"} · nuovo ${v ? "sì" : "no"}${f2 ? ` · prima ${v2 ? "sì" : "no"}` : ""} · ${t[0]} · ${t[1].slice(0, 90)}`);
}
console.log(`giuste ${giusti} su ${C.length} · falsi sì ${fp.length} · falsi no ${fn.length}`);
```

**`impatto-caso.mjs`**

```js
// 20 frasi «atteso» vere prese a caso (seme 7), col giudizio del programma. Il giudizio giusto si dà a mano. Sola lettura.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
const R = process.argv[2];
const { impattoDichiarato } = await import(join(R, "cervello/scorecard-rubrica.mjs"));
const pg = await import(join(R, "cervello/pagella-squadra.mjs"));
const t = [];
for (const f of readdirSync(join(R, "memoria-squadra")).filter((f) => f.endsWith(".md")).sort()) for (const e of pg.esitiDi(readFileSync(join(R, "memoria-squadra", f), "utf8"))) if (e.atteso) t.push([f.slice(0, -3), e.atteso]);
let s = 7; const r = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;
const presi = new Set(); while (presi.size < 20) presi.add(Math.floor(r() * t.length));
for (const i of presi) console.log(`${impattoDichiarato(t[i][1]) ? "SI" : "no"} · ${t[i][0]} · ${t[i][1].slice(0, 130)}`);
```

Uscite attese su `d61681a04`:
- `sim-turno.mjs <nuova> '{"quanti":4}'` → `"attese_chiuse":26,"attesa_max":11,…,"violazioni":[]`; sulla copia di prima 9 violazioni.
- `archivio-cattivo.mjs` → E3 `contati 4`, E2b `negli archivi 30 + nel quaderno 1`, E6 `contati 70`; gli altri giusti.
- `potature-settimanali.mjs <nuova> <tmp> 52 2` → `potature fatte 6152 · esiti persi 1 · doppi 0 · date dei lettori cambiate 0`.
- `ritorno-vero.mjs <nuova> <quaderni-prima> <tmp> 2026-12-09` → `qa-designer: … doppi 1`, gli altri 8 con `persi 0, doppi 0`.
- `mutanti3.mjs <nuova>` → 12 righe ROSSA e 5 VERDE (T6, T7, P2, P3, P5).
- `rimando-orfano.mjs` → `esiste? false`.
- `uguale-potatura.sh` → 30, 60, 34, 60.
