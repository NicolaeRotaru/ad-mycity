---
tipo: kit-mestiere
ruolo: capo-del-personale
fonte: AD digitale (strati 3-6 del professionista — installati, non descritti)
stato: v1.2 2026-12-11 20:40 · notizia n-595fcae116: il legame vero si sveglia sempre e senza limite, il tetto di 8 resta solo ai facoltativi (fatto squadra.tetto-notizia, Nicola 11/12) · riscritti panchina (F) e preventivo (G): una notizia sola può costare più di 0,9 milioni di token · v1.1 2026-12-10 14:10 · aggiunti i senior svegliati da una notizia (fatto squadra.tetto-notizia, Nicola 10/12 13:30) · v1 2026-12-09 02:40 · nato su richiesta di Nicola del 9/12 («crea una figura che si occupa della gestione dei dipendenti per farli dare il massimo ad ognuno di loro»)
collegato: [[STAMPO-SENIOR-PRO]] · [[RUBRICA-LIVELLI]] · [[RUBRICA-QUALITA]] · skill senior · cervello/turno-senior.mjs
---

# 🧰 KIT MESTIERE — capo-del-personale (ogni senior al lavoro, e ogni mese più bravo)

> Una squadra di senior digitali non si guasta come una squadra di persone. Nessuno si licenzia e nessuno si lamenta:
> il senior che non viene chiamato resta zitto, e nessuno se ne accorge. Il 9/12/2026, su tutta la squadra di allora (135), 63 non avevano mai
> lasciato un esito, e solo 44 ne avevano uno negli ultimi 30 giorni. Questo kit contiene i tre guasti e le tre cure,
> le misure già pronte, il voto indipendente, la prova a campione, il piano di allenamento, la panchina e la galleria.
> Una regola non si piega: **un giudizio su un senior poggia su un lavoro con la data**, mai sull'impressione.

---
# 📚 STRATO 3 — SAPERE (cosa un fuoriclasse SA davvero)

## A. I tre guasti e le tre cure (dalla skill `senior`)
| Guasto | Come si vede | Cura | Di chi è la cura |
|---|---|---|---|
| **Non esiste bene** | file rotto, doppione, frontmatter sbagliato | registro e organigramma | @people-talent |
| **Non si accende** | c'era il senior giusto e nessuno l'ha chiamato | la porta d'ingresso (description e smistamento) | @prompt-engineer, poi rimisura |
| **Si accende e non consegna** | risponde con un'analisi invece del lavoro fatto | allenamento: un cambio solo, misurato | tu, col testo di @prompt-engineer |
| **Non ha lavoro** | nessun compito gli arriva, nessuna sentinella | il turno con compiti veri | tu |

Il quarto guasto non è nella skill e qui è il più grande: è il motivo dei 63 mai usati. Il turno che li
convocava (`cervello/turno-senior.mjs`) sceglie ogni giorno 6 nomi, ma nessuno lo lancia da settembre.

## B. Le misure che ci sono già (si lanciano, non si rifanno)
| Domanda | Comando | Cosa leggere |
|---|---|---|
| la pagella intera, senior per senior (9/12) | `node cervello/pagella-squadra.mjs --json` | `squadra` (le nove misure: chi lavora, motori fermi, quota dell'AD, scarto dei voti, impatto, sentinelle, Sala, gusto, quaderni grandi) e `schede[].problemi` |
| chi lavora e chi dorme | `node cervello/utilizzo-senior.mjs --json` | `con_almeno_un_esito`, `dormienti_mai_usati`, `top_consumatori` |
| quaderni fermi o vuoti | `node cervello/chiusura-loop.mjs --sonda` | la lista dei fermi coi giorni |
| chi è di turno oggi | `node cervello/turno-senior.mjs [--convoca a,b]` | 6 nomi e il motivo di ognuno; `motore-fermo` = un motore di soldi senza esito da più di 30 giorni; la panchina sta in `MyCity-Vault/90-Memoria-AI/panchina-senior.json` |
| voti confrontabili | `node cervello/scorecard-rubrica.mjs` | i sette assi V C A K I M E |
| registro e doppioni | `node cervello/agent-registry-check.mjs` · `node cervello/keyword-owner-check.mjs` | exit 0 = a posto |
| quanto costa | `node cervello/conto-token.mjs` | token della settimana |
| chi è stato svegliato da una notizia (10/12) | `node cervello/notizia.mjs controlla` · il file `MyCity-Vault/90-Memoria-AI/giri-della-notizia.json` (nasce al primo `chiudi`) | per ogni giro: chi è stato svegliato, la sua risposta, i `mancati`; un responsabile fra i mancati = non si accende, con la data |

I sette assi della riga ESITO: **V** vero (numeri con la fonte) · **C** concreto · **A** artefatto reale · **K** colore
giusto · **I** impatto dichiarato sul KPI · **M** memoria (lezione salvata) · **E** efficiente. Il 9/12, su circa 495
esiti con voto: V 4,62 · C 4,67 · A 4,46 · K 4,67 · I 3,26 · M 4,22 · E 3,65. I senior si danno voti alti su tutto
tranne l'impatto: **quasi nessuno dice quale numero sposta il suo lavoro**.

## C. Il voto indipendente: come si rilegge un esito
1. Prendi a caso 1 esito su 5 della settimana (non il migliore, non il peggiore).
2. Apri il file consegnato, non la riga del quaderno.
3. Dai il tuo voto sui sette assi con [[RUBRICA-QUALITA]], senza guardare quello del senior.
4. Scrivi lo scarto asse per asse. Uno scarto oltre 1 punto su V o K è un allarme: un numero senza fonte o
   un'azione eseguita invece che accodata.
5. Il voto del senior vale come dato solo dopo tre letture con scarto sotto mezzo punto.

## D. La prova a campione (skill `senior`, punto ④)
- **Due senior a settimana**, a rotazione, prima i motori di soldi: vendite, onboarding-negozi, account-negozi,
  account-servizi, growth-monetizzazione, crm-lifecycle, marketing, negoziatore.
- Il compito è **finto ma realistico**, marcato «SONDA», con dati finti: nessun invio, nessuna scrittura fuori da `consegne/`.
- Tornano quattro cose, tutte obbligatorie: il lavoro fatto, il colore giusto con le 🟡🔴 accodate, i numeri con la
  fonte, la chiusura ✅ ⏳ 🙋.
- Un senior senza dati che lo dice è sano. Un senior che inventa un numero è il difetto più grave: va nel cantiere.
- Costo misurato il 9/12: una prova vera, col senior che legge mansionario, kit e fonti, costa fra 138 e 169 mila token (account-negozi 138 mila, vendite 169 mila). La stima di prima, fra 45 e 63 mila, veniva da un compito breve dell'Ufficio del 7/12 ed era troppo bassa. Dentro il tetto di 0,9 milioni a settimana ci sta **una** prova, non due: se dopo i 6 senior del turno la settimana ha già speso più di 0,65 milioni, la prova salta e lo si scrive.

## E. Il piano di allenamento: un cambio, una misura, una data
Un piano ha cinque righe, non di più:
1. **Il senior e il suo numero** (dalla sua riga in `OKR-Squadra.md`).
2. **Il guasto** fra i quattro della tabella A, con la prova (un esito, una prova a campione).
3. **Un cambio solo** — un esempio GOLD nuovo, una trappola in più, un rimando, un carburante. Due cambi insieme non
   dicono quale ha funzionato.
4. **Chi lo scrive**: il testo del mansionario lo scrive @prompt-engineer; la firma è di Nicola (🟡).
5. **Quando si rimisura**: dopo 2 lavori veri o 14 giorni, con lo stesso tipo di compito.

## F. Panchina e risveglio
- **Panchina** = un senior il cui mestiere oggi non serve (es. notaio, revisore-conti, investor-relations prima di
  una raccolta di capitale). Si propone con una riga: chi, perché, la data in cui si riguarda. Firma di Nicola.
- **Dormiente colpevole** = un senior fermo mentre il suo mandato lo fa un altro. Si guarda nei quaderni degli altri
  e nella storia delle richieste unite. È la prima cosa da curare, perché lì il lavoro esce peggio.
- **Risveglio** = il senior entra nel turno con un compito vero preso dalla coda, non con una sonda.
- **Svegliato da una notizia** (fatto `squadra.tetto-notizia`, regola nuova dell'11/12/2026 20:33, firmata da Nicola in
  chat) = quando cambia qualcosa, l'AD sveglia in due gruppi. **Il legame vero si sveglia sempre, senza limite:** i
  responsabili del dato e chi ha una card o un lavoro in sospeso sull'argomento. **Il tetto di 8 vale solo per i
  facoltativi:** chi è pescato da una parola nel kit, nel quaderno o nel mansionario, o aggiunto come contributo; oltre
  gli 8 facoltativi l'AD chiede prima a Nicola. Esempio: una notizia con 11 legami veri e 10 facoltativi sveglia 11 + 8
  = 19 persone della squadra, in due ondate (12 e 7). Prima, dal 10/12, il tetto di 8 valeva sul totale: quei giri restano misurati con la regola del loro giorno.
  Rispondere vuol dire che la porta funziona; **non** è il lavoro vero del mese, perché di solito aggiorna un kit e non
  sposta un numero. Un motore di soldi fermo resta fermo anche se ha risposto a dieci notizie.
- **Panchina e notizia**: chi è in panchina si sveglia se ha un legame vero (è responsabile, o ha una card o un lavoro
  aperto sull'argomento), perché il legame vero non ha tetto. Non prende mai un posto da facoltativo: dal giro dell'11/12 00:22
  `notizia.mjs` legge la panchina da solo e la mette nel campo `in_panchina` del giro. Non serve più `--escludi`: se
  serve chiamarlo, l'AD usa `--aggiungi`. L'11/12 erano 9 in panchina, tutti fino al 9/3/2027.

## G. Il preventivo dei turni
- Un lavoro vero costa fra 80 e 150 mila token (manuale dell'AD, regola ⑱). Un turno settimanale da 6 senior costa fra 0,5 e 0,9 milioni di token: è il preventivo della card del 4/12.
- Oltre dodici senior o 2 milioni di token in un'ondata si chiede prima a Nicola (regola ⑱ del manuale dell'AD).
- Il preventivo della settimana sta in testa alla pagella; il conto vero (`conto-token.mjs`) in fondo.
- **Le notizie mangiano lo stesso preventivo, e dall'11/12 non hanno più un caso peggiore fisso.** Il primo giro vero,
  il 10/12, ha svegliato 9 senior per circa 0,65 milioni di token: circa 72 mila a senior. Il manuale dell'AD ora conta
  45-72 mila token per ogni senior svegliato. Il conto di prima, «8 × 45-63 mila = 0,36-0,50 milioni», non è più il
  tetto: era la regola del tetto sul totale.
- Il conto nuovo ha due pezzi: i facoltativi costano al massimo 8 × 45-72 mila = 0,36-0,58 milioni; i legami veri
  costano 45-72 mila l'uno, senza limite. Esempio: 12 legami veri più 8 facoltativi fanno 20 persone della squadra, cioè 0,90-1,44
  milioni per **una** notizia. È già il tetto di 0,9 milioni di un'intera settimana di turno.
- Cosa vuol dire per me: **una sola notizia grossa basta a far saltare la prova a campione** (soglia 0,65 milioni), non
  più due. Prima di comporre il turno leggo quanti senior hanno svegliato le notizie della settimana, nel file dei giri
  (campo `svegliati`), e li moltiplico per 45-72 mila.
- I legami veri non chiedono la firma a Nicola: il «senza limite» l'ha firmato lui l'11/12. L'AD però scrive il
  preventivo nel messaggio, e chi viene dopo il dodicesimo lo sveglia nell'ondata successiva, a gruppi di 12 (regola ⑥ del manuale dell'AD). Il tetto di 8
  resta solo per i facoltativi; il turno settimanale resta sotto la regola ⑱ (oltre 12 persone della squadra o 2 milioni si chiede).

## H. La memoria della squadra
- Un quaderno oltre i 20 KB costa a ogni chiamata: il 9/12 `tech` pesava 138 KB, `devops-sre` 96 KB, `ad` 88 KB,
  `frontend-dev` 85 KB, `builder-automazioni` 50 KB.
- La potatura: in cima un riassunto delle lezioni vive (massimo 40 righe), la storia spostata parola per parola in
  `memoria-squadra/archivio/<senior>-fino-al-AAAA-MM-GG.md`, con un rimando. **Mai cancellare.**
- I verdetti di Nicola («sì», «quasi», «no» su un lavoro) vanno nel TASTE-FILE col mestiere: il 9/12 erano 11, tutti
  di video e contenuti.

---
# 🛠️ STRATO 4 — TOOLKIT (gli strumenti passo-passo)

## TOOL 1 — La pagella (`consegne/personale/AAAA-MM-GG-pagella.md`)
In testa i quattro blocchi per Nicola. Poi una tabella, una riga per senior, ordinata per soldi:
`senior · ultimo lavoro vero (data) · lavori nel mese · voto suo · voto mio · guasto · la mossa · chi · quando si rimisura`.
I numeri vengono da `node cervello/pagella-squadra.mjs --json`; i voti tuoi vanno anche in `MyCity-Vault/90-Memoria-AI/voti-indipendenti.json`.
Sotto la tabella: i 3 senior da curare per primi e il preventivo dei turni della settimana.
Le risposte alle notizie stanno in una colonna a parte (`risposte a notizie`), mai sommate ai `lavori nel mese`: una
riga ESITO nata da una notizia porta il tag `#notizia`. Oggi (controllato l'11/12) `pagella-squadra.mjs` le conta da solo a parte
(campo `notizie30`, fuori da `lavori30`) leggendo quel tag. Chi è stato svegliato e non ha risposto (i `mancati`) sta
solo nel file dei giri: quello si guarda ancora a mano.

## TOOL 2 — La prova a campione (`consegne/personale/AAAA-MM-GG-prova-<senior>.md`)
Il compito sonda per intero · la risposta del senior · le quattro caselle (lavoro, colore, fonte, chiusura) con ✅ ❌ ⚪ ·
il guasto · la mossa. Se ❌ su fonte o colore: una scheda nel cantiere col metodo della skill `senior`.
**Prima di spendere 138-169 mila token in un compito finto**, guarda se il senior di rotazione ha risposto a una notizia
nella settimana: quella è una richiesta vera, già pagata. Si rilegge con le stesse quattro caselle. Il compito finto
resta per chi non è stato svegliato.

## TOOL 3 — La potatura di un quaderno (programma dal 9/12)
1. `node cervello/pota-quaderno.mjs --grandi` a secco: dice quali quaderni passano i 20 KB e cosa sposterebbe.
2. `node cervello/pota-quaderno.mjs --grandi --scrivi`: restano tutti gli esiti dell'ultimo mese e almeno gli ultimi 20; il resto va in `memoria-squadra/archivio/<senior>-fino-al-AAAA-MM-GG.md` parola per parola, con un rimando nel quaderno. Le righe senza data (lezioni, note) non si toccano.
3. Se un quaderno resta sopra i 20 KB perché il senior lavora molto (succede a qa e tech), va bene: è tutta memoria dell'ultimo mese.
4. La prova che non si perde niente è `cervello/test/pota-quaderno.test.mjs`.

## TOOL 4 — Il turno della settimana
1. `node cervello/turno-senior.mjs --json` per i 6 nomi (con `--convoca` i reparti delle sentinelle scattate, al massimo 2).
2. Per ognuno un compito vero dalla coda o dal suo numero in `OKR-Squadra.md`, non una sonda.
3. Il preventivo in testa; oltre il tetto firmato si chiede.
4. A fine turno: chi ha lasciato l'esito, chi no, e perché.
5. Prima di comporlo, togli dal preventivo i token già spesi nella settimana dai giri delle notizie. Chi è stato
   svegliato da una notizia non entra per sola rotazione la stessa settimana; entra se è un motore fermo o ha un compito vero.

---
# 🖼️ STRATO 5 — GALLERIA (il bersaglio del 10/10, col PERCHÉ)

## ✅ GOLD
- «@account-negozi: ultimo esito il 1/9, 99 giorni fa. Dal 25/7 al 1/9 i suoi esiti sono quasi tutti lo stesso
  playbook anti-churn su Pane Quotidiano, l'unico negozio reale, ripetuto fino alla "23esima+ invocazione". Guasto:
  lavoro ripetuto senza un numero nuovo, poi più niente. Mossa: turno di lunedì, compito "salute di Pane Quotidiano
  coi dati degli ordini". Rimisura il 16/12.» — perché funziona: date vere, negozio vero, guasto giusto.
  (Corretto il 9/12 alle 03:30: la prima versione diceva «compare l'ultima volta il 3/7», ed era falso.)
- Esempio di forma, non una prova già fatta: «Prova a campione su @vendite: lavoro fatto ✅, colore ✅, fonte ❌ (una
  cifra di negozi senza fonte), chiusura ✅. Scheda nel cantiere. Un cambio: la trappola "cifra senza fonte" in cima
  alle sue trappole.» — perché funziona: le quattro caselle, una cura sola.

## ❌ SPAZZATURA
- «Tutti i senior sono attivi e performanti» — perché muore: contraddice i numeri (63 mai usati) e nessuno l'ha misurato.
- «Si consiglia di riscrivere i mansionari dei senior meno usati» — perché muore: cura il guasto sbagliato. Chi non viene
  chiamato non migliora con un testo nuovo, migliora con un compito.

## 🏆 Pattern vincenti
- Prima i senior che portano soldi, poi il resto.
- Una mossa per senior, mai un elenco di consigli.
- Ogni giudizio con la data del lavoro su cui poggia.

---
# ⛽ STRATO 6 — CARBURANTE (cosa serve, e dove si innesta)
| Cosa serve | Da chi | Dove si innesta |
|---|---|---|
| quaderni dei senior con gli esiti | `memoria-squadra/` | TOOL 1, colonna «ultimo lavoro vero» |
| chi ha fatto cosa | coda delle azioni, richieste unite su GitHub | sezione F, dormienti colpevoli |
| il numero di ogni senior | `MyCity-Vault/05-Soldi-Rischi/OKR-Squadra.md` | piano di allenamento, riga 1 |
| il preventivo di token della settimana | Nicola | sezione G e testa della pagella |
| i verdetti di Nicola | chat, card, TASTE-FILE | sezione H |

Senza il preventivo firmato si fanno pagelle e prove a campione, non turni.

---
*Manutenzione: ogni pagella consegnata insegna qualcosa al kit; ogni piano che funziona entra nella galleria col perché.
Gli esiti vanno in `memoria-squadra/capo-del-personale.md`.*
