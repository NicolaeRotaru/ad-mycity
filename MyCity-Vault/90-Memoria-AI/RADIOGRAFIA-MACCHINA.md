---
data: 2026-07-30 05:09
tipo: auto-radiografia completa (25 dimensioni, verifica avversariale + verifiche dirette dell'AD)
difetti: 131 (21 bloccanti · 87 gravi · 23 minori)
---

# 🩻 Radiografia della macchina — 2026-07-30 05:09

> Analisi in sola lettura di **tutta la repo `ad-mycity`** (2.160 file versionati): il cervello, i 120 senior,
> i guardiani, il worker, il Pannello, i test, le consegne, i quaderni, il vault, `.cursor`, la CI e il VPS.
> 25 dimensioni, ogni difetto ricontrollato da un **verificatore avversariale** che ha scartato ciò che non
> ha saputo confermare. Nessun fix applicato: ogni correzione è 🟡 e aspetta la firma di Nicola.

## La cosa che conta, prima dei numeri

Nicola ha chiesto una macchina **pronta**. La macchina non lo è, ma il motivo non è che ha molti difetti:
è che ne ha **tre di natura**, e finché restano, ogni difetto chiuso ne fa comparire altri.

**① Non distingue «ho controllato e va bene» da «non ho potuto controllare».**
14 guardiani su 27 non hanno modo di dichiararsi ciechi. `coerenza-fatti` stampa «✅ Memoria coerente» ed esce
verde dopo aver letto **zero** file, e tre cancelli si fidano di quel verde. `verifica-sensori` scrive «Stripe ok»
mentre Stripe non è collegato.

**② Non sa guardarsi senza toccarsi.**
Un comando di sola diagnosi ha riscritto la verità dei sensori e messo in rosso l'intera suite. In un'ora è
successo tre volte, due delle quali da sotto-agenti a cui era stato scritto «SOLA LETTURA». Non esiste una
modalità di sola lettura: c'è una frase nel prompt.

**③ Non ha un traguardo.**
In tutta la repo non esiste una definizione di «pronta». L'unico obiettivo di sistema è «cantiere a zero», e il
cantiere si riempie proprio quando la macchina si guarda: il **14 luglio era a zero**, poi +31, +16, +176, +103.

## 📊 Il quadro in numeri

| | |
|---|---:|
| Difetti confermati | **131** |
| 🔴 bloccanti | **21** |
| 🟠 gravi | 87 |
| 🟡 minori | 23 |
| Dimensioni analizzate | 25 |
| Difetti già aperti nel cantiere (prima di oggi) | 153 |

| Dimensione | Difetti | 🔴 | 🟠 | 🟡 |
|---|---:|---:|---:|---:|
| test-e-prove | 9 | 2 | 6 | 1 |
| vault-business | 6 | 3 | 2 | 1 |
| copertura-cieca | 8 | 1 | 7 | 0 |
| chiusura-volano | 5 | 3 | 1 | 1 |
| consegne-artefatti | 9 | 1 | 5 | 3 |
| vps-ci-sql | 8 | 1 | 4 | 3 |
| integrita-memoria | 8 | 0 | 7 | 1 |
| worker-vps | 6 | 1 | 4 | 1 |
| efficienza-costo | 5 | 1 | 4 | 0 |
| skill-comandi-workflow | 4 | 2 | 1 | 1 |
| guardiani-deterministici | 6 | 1 | 3 | 2 |
| qualita-cantiere | 6 | 1 | 3 | 2 |
| pannello-cabina | 6 | 0 | 6 | 0 |
| rischio-sicurezza-se | 4 | 1 | 3 | 0 |
| capacita-e-mani | 7 | 0 | 4 | 3 |
| quaderni-e-mansionari | 6 | 0 | 4 | 2 |
| salute-sensori-dati | 3 | 1 | 2 | 0 |
| allineamento-northstar | 3 | 1 | 2 | 0 |
| cadenza-esecuzione | 4 | 0 | 4 | 0 |
| calibrazione-onesta | 4 | 0 | 4 | 0 |
| guardrail-semaforo | 2 | 1 | 1 | 0 |
| cursor-vs-claude | 4 | 0 | 3 | 1 |
| coerenza-agenti | 4 | 0 | 3 | 1 |
| vettori-installati | 2 | 0 | 2 | 0 |
| guardiani-e-guardrail | 2 | 0 | 2 | 0 |

## ✅ Cosa regge (provato con un comando, non dichiarato)

- **La suite del cervello** — `node cervello/test-cervello.mjs → 113 file, 999 asserzioni, tutte verdi` · _con la riserva del difetto sui test che non possono fallire e dei 188 .bats mai eseguiti_
- **L'organigramma** — `node cervello/agent-registry-check.mjs → 120 reali = 120 dichiarati, drift 0`
- **Nessun segreto nel repo** — `node cervello/scan-segreti.mjs → 0 segreti in 2.157 file versionati`
- **I gate delle lezioni** — `node cervello/gate-veri.mjs → ogni gate dichiarato può davvero fallire`
- **Le mani verso il mondo** — `cervello/esegui-azione.mjs → dry-run di default; LIVE solo con firma + allowlist + pausa spenta (AR-103)`
- **La CI aggancia il momento giusto** — `.github/workflows/test-cervello.yml gira su push del codice e su PR, non solo dentro il giro`
- **La macchina sa chiudere i difetti** — `234 difetti chiusi su 387; −46 in un solo giorno (28/7)`

## 🎯 La definizione di «pronta» che oggi manca

Cinque comportamenti. Non «zero difetti»: **questi cinque verdi**. Ognuno ha il comando che lo prova.

### 1. Il cuore batte, e se si ferma lo sai
- **Verde quando:** Il giro chiude a cadenza e un allarme raggiunge Nicola su un canale che ha risposto davvero.
- **Si prova così:** `node cervello/salute.mjs --vps → sezione vps fresca (< 26h) + consegnaAllerta() ritorna almeno un canale confermato`
- **Oggi:** ❌ l'ultimo giro pubblicato è del 29/7 16:21; il ponte VPS non ha mai pubblicato un referto; AR-365 (allerta su canale spento) e AR-366 (battito che mente) aperti

### 2. Un verde è una misura, non una rassicurazione
- **Verde quando:** Ogni guardiano sa uscire 2 (cieco) e nessun cancello tratta il cieco come passato.
- **Si prova così:** `node cervello/guardiani-check.mjs → zero guardiani senza uscita cieca; coerenza-fatti con 0 file letti esce 2`
- **Oggi:** ❌ 14 guardiani su 27 non hanno uscita cieca; coerenza-fatti esce 0 dopo aver letto 0 file

### 3. Guardarsi non cambia ciò che si guarda
- **Verde quando:** Un audit di sé gira senza modificare un solo file della memoria condivisa.
- **Si prova così:** `git status --short dopo una radiografia completa → vuoto`
- **Oggi:** ❌ tre scritture non volute in un'ora (verifica-sensori dall'AD, due da sotto-agenti in sola lettura); nessun deny sul vault in .claude/settings.json

### 4. Un'azione approvata arriva al mondo una volta sola
- **Verde quando:** La firma si scrive prima della mano, la mano è idempotente, e nessuna strada può far ripartire un'azione già eseguita.
- **Si prova così:** `un test che approva due volte la stessa azione e verifica un solo invio; retry-policy attraversata da tutte le strade di recupero`
- **Oggi:** ❌ AR-412 aperto; il bottone «Sblocca coda» rimette in coda anche le azioni reali; consenso-azione non ha guardia di consumo

### 5. Un ordine vero si può fare, pagare e consegnare
- **Verde quando:** Un ordine di prova attraversa carrello → pagamento → avanzamento stato → consegna, sul sito vero.
- **Si prova così:** `un ordine di test end-to-end sul marketplace, con il negozio faro`
- **Oggi:** ❌ audit del 29/7: il trigger di protezione ordini cita una colonna cancellata a giugno → negoziante e rider non riescono a far avanzare un ordine dal browser. northstar.consegnati = 0

> Il quinto non si decide in questa repo. Con `northstar.consegnati = 0` e il flusso ordini rotto in produzione,
> lucidare il cervello mentre il corpo non incassa è la scelta sbagliata: **la prima firma va lì**.

## 🚦 Le due liste — perché stavolta il cantiere può chiudersi

La radiografia del 27/7 ha versato 176 difetti in un colpo, quella del 29/7 altri 103. Con tutto nella stessa
lista, il traguardo si allontana a ogni sguardo. Quindi i 131 difetti di oggi sono divisi in due:

| Lista | Quanti | Cosa vuol dire |
|---|---:|---|
| **BLOCCA-PRONTA** | **21** | impediscono uno dei cinque comportamenti. Questa lista **deve** andare a zero. |
| DEBITO | 110 | veri, registrati, visibili — ma non tengono in ostaggio il traguardo (34 a priorità alta). |

> **Perché non li ho messi nel cantiere.** Ho provato a versarli tutti e 131 e il cancello del lotto mi ha
> **bloccato il commit**: il cantiere è esattamente al suo tetto di prove deboli (127 su 127), e quel tetto per
> disegno scende e non sale mai. Ha ragione — ed è la tesi di questo referto applicata a me. I difetti restano
> qui e in `auto-coscienza/auto-radiografia.json`; entrano nel cantiere **un lotto alla volta**, quando il
> lavoro parte e con una prova forte. La radiografia è l'inbox, il cantiere è la lista di lavoro.

La regola di smistamento è scritta nel generatore ed è ispezionabile: un **minore** è sempre debito; un **grave**
entra in BLOCCA-PRONTA solo se tocca un comportamento **e** frena la crescita; ogni **bloccante** che tocca un
comportamento ci entra sempre. Niente giudizio nascosto.

### BLOCCA-PRONTA, per comportamento

**1. Il cuore batte, e se si ferma lo sai** — 5 difetti
- 🔴 188 prove .bats non le esegue nessun processo automatico — e una è rossa oggi · `cervello/test/*.bats`
- 🔴 Sette asserzioni girano dentro un banco sincrono che non le aspetta: non possono fallire, mai · `cervello/test/errore-ingoiato.test.mjs:39-47`
- 🔴 Il lucchetto è per tipo ma il marcatore «sto scrivendo» è uno solo: chi finisce per primo lascia gli altri due scoperti · `cervello/lib-cadenza.sh:37`
- 🔴 Un comando di sola diagnosi riscrive la verità dei sensori: la guardia che doveva impedirlo non può scattare mai · `cervello/verifica-sensori.mjs:594`
- 🔴 Un intoppo passeggero fuori dalla macchina le ha spento l'organo che la guarda: un milione di token, zero risultato, nessun allarme · `.claude/workflows/auto-radiografia.js`

**2. Un verde è una misura, non una rassicurazione** — 1 difetti
- 🔴 Nell'istante in cui si scrive «chiuso» non c'è nessuna guardia che possa dire di no · `cervello/auto-fix.mjs:29`

**3. Guardarsi non cambia ciò che si guarda** — 3 difetti
- 🔴 Chiunque apra una sessione può scrivere sul database del marketplace senza che nessuno chieda il permesso · `.claude/settings.json:51`
- 🔴 Di ottantasei regole cristallizzate ne arrivano otto: le altre settantotto non entrano in nessuna sessione · `cervello/contesto-lezioni.mjs:138`
- 🔴 Il tasso di applicazione conta come «lezione usata» il verbale che l'ha partorita: il numero vero è un settimo di quello mostrato · `cervello/tasso-lezioni.mjs:182-192`

**4. Un'azione approvata arriva al mondo una volta sola** — 8 difetti
- 🔴 Il bottone «Sblocca coda» rimette in coda anche le azioni reali e i giri vivi, senza guardare tipo, età o proprietario · `pannello/src/app/api/lavori/recupera/route.ts:26-42`
- 🔴 verifica-sensori esce VERDE con tutte le fonti dati cieche: basta che esista un file YAML · `cervello/verifica-sensori.mjs:346-358`
- 🔴 Il contratto-tipo da far firmare ai nuovi negozi promette 12% e «nessun abbonamento»: il listino deciso è 10% + 50 €/mese · `consegne/legale/contratto-venditore-bozza.md:9,55,62,64,71,73`
- 🔴 Il prezzo di MyCity nel vault ha quattro valori diversi e nessuno è quello firmato da Nicola · `MyCity-Vault/06-Piani/Piano`
- 🔴 Dieci file vivi vendono ai negozi un bando chiuso da cinque settimane, con la frase da dire in bottega · `MyCity-Vault/03-Clienti/Vendite`
- 🔴 Nessun reparto potrà mai guadagnare autonomia: quarantadue righe a registro e zero previsioni che contano, con tutti i guardiani verdi · `cervello/giro.sh:465-490`
- 🔴 Il numero della casella firmata non arriva mai a chi esegue: le mani del cervello restano finte per sempre, e vengono segnate come fatte lo stesso · `cervello/consenso-azione.mjs:277-281`
- 🔴 Ogni minuto il server esegue come amministratore un file che la macchina stessa può riscrivere · `cervello/vps/mycity-watch-main.service:11`

**5. Un ordine vero si può fare, pagare e consegnare** — 3 difetti
- 🔴 Metà del cantiere nasce con una prova che il manuale di riparazione vieta · `.claude/workflows/auto-radiografia.js:36-47`
- 🔴 Il conto che decide tutto moltiplica il 10% per €50 e scrive €6: due documenti economici si contraddicono e l'errore scende in tutta la catena · `MyCity-Vault/05-Soldi-Rischi/Finanza`
- 🔴 La risposta di Nicola sul bando da 10.000 euro è finita solo nel verbale: le quattro card sono ancora aperte, il fatto non è mai stato scritto, e il bando morto è ancora la prima priorità in cinque schermate · `MyCity-Vault/90-Memoria-AI/DECISIONI.md`

**Non mappati a un comportamento** (1): La macchina non ha nessuna definizione di «pronta»: l'unico traguardo di sistema è un cantiere a zero che si riempie ogni volta che si guarda

## 📦 Il resto del referto: i bloccanti, i gravi e i minori

> Il referto completo del 30/7, con i 21 bloccanti, gli 87 gravi e i 23 minori, è per intero in
> `consegne/audit/2026-07-30-auto-radiografia.md`: è la copia che la radiografia stessa ha salvato, identica
> a questo file riga per riga (verificato l'11/12/2026 prima di accorciarlo). Qui restano la sintesi e le due liste.
> Lo stato di OGGI di ogni difetto non sta in nessuno dei due testi: sta nel cantiere,
> `MyCity-Vault/90-Memoria-AI/auto-coscienza/cantiere-difetti.json`.
> Perché l'ho accorciato: il file era lungo 315.492 byte, e il controllo dei testi legge solo i primi 200.000 caratteri.
> Così le ultime 109.275 lettere non le leggeva nessuno. Niente è stato cancellato: il testo intero è nella copia.
