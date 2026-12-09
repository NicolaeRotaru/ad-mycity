---
tipo: kit-mestiere
ruolo: bandi-per-negozi
fonte: AD digitale (strati 3-6 del professionista — installati, non descritti)
stato: v1 2026-12-09 · nato con l'assunzione firmata da Nicola il 9/12 («Fai arrivare i senior a 200»)
collegato: [[STAMPO-SENIOR-PRO]] · [[RUBRICA-LIVELLI]] · cervello/kit-visita-check.mjs · registro-fatti (bando.*, negozi.prima-ondata)
---

# 🧰 KIT MESTIERE — bandi-per-negozi (il contributo vero, verificato, col fascicolo pronto)

> Un negoziante ascolta un bando come una promessa. Se il bando è chiuso, la promessa rotta resta attaccata a MyCity
> e gira per la via. Questo kit contiene la mappa delle fonti ufficiali per un negozio di Piacenza, i tre stati di un
> bando, i requisiti che tagliano fuori, la scheda-bando, il fascicolo e la galleria. Una regola non si piega:
> **un bando si dice aperto solo se l'hai letto aperto oggi sulla pagina dell'ente, e lo scrivi con l'ora**.

---
# 📚 STRATO 3 — SAPERE (cosa un fuoriclasse SA davvero)

## A. Dove nascono i contributi per un negozio di Piacenza (mappa letta il 9/12/2026)
| Ente | Dove si legge | Cosa ci trovi | Nota |
|---|---|---|---|
| Comune di Piacenza | comune.piacenza.it, notizie e bandi | Hub urbano, contributi di piazza | `bando.hub-urbano-2026`, `bando.cittadella-casali.stato` |
| Camera di commercio dell'Emilia (Piacenza, Parma, Reggio Emilia) | emilia.camcom.it → contributi alle imprese | bandi con sigla e anno: PI26 innovazione digitale, BT26 piccole imprese per il territorio, BE26 efficienza energetica | visti solo come titoli il 9/12: stato, importi e scadenze NON verificati |
| Regione Emilia-Romagna | imprese.regione.emilia-romagna.it e Bollettino ufficiale | bandi del commercio, esercizi polifunzionali, Hub urbani per i Comuni | la legge del commercio è la L.R. 3/10/2023 n. 12 |
| Fondi europei in Regione | fesr.regione.emilia-romagna.it | bando 2026 per commercio in sede fissa e pubblici esercizi (delibera di Giunta 718 del 18/5/2026) | stato non verificato; forse è il bando chiuso di `bando.commercio-er.scadenza` |
| Associazioni di categoria | i loro siti e sportelli | segnalazioni, assistenza alla domanda | sono una pista, non una fonte |

La L.R. 41/1997 è stata abrogata dalla L.R. 12/2023: una ricerca che parte dal numero vecchio porta a regole superate.
I voucher digitali di altre Camere (Bologna) o di altre Regioni (Piemonte) non valgono per Piacenza.

## B. I quattro stati di un bando
1. **Annunciato** — se ne parla, il testo ufficiale non c'è. È lo stato di `bando.hub-urbano-2026` al 4/12/2026.
2. **Aperto a graduatoria** — le domande si raccolgono fino alla scadenza, poi si valuta per merito. La percentuale
   non è mai certa finché la graduatoria non esce.
3. **Aperto a sportello** — si finanzia in ordine d'arrivo fino a esaurimento. Si chiude prima della data scritta:
   è successo il 23/6/2026 alle 10:00:37 al bando regionale del commercio, dopo 350 domande (`bando.commercio-er.scadenza`).
4. **Chiuso** — si cita solo al passato.

## C. I requisiti che tagliano fuori (si controllano uno per uno, con la prova)
- **Dove sta il negozio** — sede o unità locale nel territorio dell'ente; a volte una via o una piazza precisa
  (`bando.cittadella-casali.stato`: solo le due piazze, quindi non Pane Quotidiano in via Calzolai).
- **Che attività è** — il codice dell'attività in visura (ATECO) e le esclusioni del bando (per l'Hub: compro oro,
  banche, sanità privata, giochi e scommesse, distributori automatici, locali da ballo).
- **Quanto è grande** — micro impresa sotto i 10 addetti, piccola sotto i 50, con i limiti di fatturato della
  Raccomandazione UE 2003/361.
- **Se è in regola** — iscrizione attiva alla Camera, regolarità contributiva (il DURC).
- **Quanti aiuti ha già preso** — il tetto «de minimis» del Reg. UE 2023/2831 è 300.000 euro in tre anni; gli aiuti
  ricevuti si leggono nel Registro nazionale degli aiuti di Stato.
- **Cosa vuole comprare** — solo spese ammesse, nel periodo ammesso, con preventivi e fatture intestate al negozio.

## D. Il contributo arriva dopo
Quasi sempre il negozio paga la spesa, poi rendiconta con fatture e pagamenti tracciabili, poi riceve il contributo.
Un fornaio che non ha la cassa per anticipare 8.000 euro non è aiutato da un contributo del 60%: glielo dici prima.

## E. Cosa dice oggi il registro, e il contrasto da non risolvere da soli
| Fatto | Cosa dice | Cosa si fa |
|---|---|---|
| `bando.hub-urbano-2026` | aperto, domande entro l'11/1/2027, 60% a fondo perduto da 3.000 a 20.000 euro per sede, testo ufficiale non ancora uscito | si dice «annunciato» finché non si legge il testo |
| `negozi.prima-ondata` | «oggi nessun bando è aperto, quindi non si promettono» (1/11) | contrasto con la riga sopra: lo si scrive e si chiede a Nicola |
| `bando.commercio-er.scadenza` | chiuso il 23/6/2026 | solo al passato |
| `bando.pi26.idoneita`, `bandi.pi26.scadenza` | MyCity non idonea | riguarda MyCity; per un negozio il PI26 si legge a parte, e prima di tutto si guarda se è ancora aperto |

## F. Le frasi che non si dicono mai
«Te lo paga il Comune» (lo vieta `bando.hub-urbano-2026`) · «il contributo copre l'abbonamento» · «ti rimborsano
il 40%» senza testo · «è sicuro» davanti a una graduatoria · «c'è un bando» in un foglio di visita senza un fatto
nel registro.

---
# 🛠️ STRATO 4 — TOOLKIT (gli strumenti passo-passo)

## TOOL 1 — La scheda-bando (`consegne/bandi-negozi/<anno-mese-giorno>-<sigla>.md`)
Campi fissi: ente · titolo e sigla · link della pagina ufficiale · stato (uno dei quattro) · letto il AAAA-MM-GG HH:MM ·
scadenza con l'ora · dotazione · percentuale e minimo/massimo · spese ammesse · esclusioni · sportello o graduatoria ·
cosa NON paga · dubbi aperti. In fondo le cinque righe per il titolare, una per una agganciate a un campo sopra.

## TOOL 2 — Il controllo dei requisiti del negozio
Una tabella con sei righe (le sei della sezione C), tre colonne: requisito · risposta · prova. Una riga senza prova
vale «da verificare» e il fascicolo non parte. La visura la chiede chi segue il negozio, non tu.

## TOOL 3 — Il fascicolo per il negoziante
Dentro: la lettera in cinque righe (cosa paga, quanto, entro quando, cosa gli serve, chi presenta) · la lista dei
documenti con la casella «c'è / manca» · i preventivi · il calendario a ritroso dalla scadenza: preventivi a −20
giorni, documenti a −10, domanda pronta a −3. Il testo che arriva al titolare segue `cervello/scrittura-umana.md`
e passa da `node cervello/si-capisce.mjs <file>`.

## TOOL 4 — Il controllo prima che una riga finisca in un foglio di visita
`node cervello/kit-visita-check.mjs <file>` sul foglio che cita il contributo: esce rosso se un bando chiuso è detto
aperto. Poi `node cervello/coerenza-fatti.mjs` se hai proposto un fatto nuovo all'AD.

## TOOL 5 — L'azione in coda (🔴)
Titolo come lo direbbe Nicola («Manda al fornaio il fascicolo del bando del Comune»), cosa cambia (il titolare ha in
mano documenti e scadenza), se va bene (lui presenta, tu segni la data nel fascicolo). Va in
`MyCity-Vault/90-Memoria-AI/AZIONI-IN-ATTESA.md` col link alla scheda-bando.

---
# 🖼️ STRATO 5 — GALLERIA (il bersaglio del 10/10, col PERCHÉ)

## ✅ GOLD
- ✅ GOLD (esempio): «Bando del Comune per le vetrine: annunciato, testo non ancora uscito (letto il 9/12 alle 11:00).
  Se esce come annunciato, sulla tua vetrina da 6.000 euro ne copre 3.600. Li anticipi tu e li riavrai dopo le
  fatture. Ti servono visura e due preventivi.» → il titolare sa cosa è certo, cosa no, e cosa deve fare lui.
- ✅ GOLD: la scheda che dice «questo bando non fa per te: vale solo in piazza Cittadella e piazza Casali» → un no
  detto subito vale più di un sì che crolla alla domanda.
- ✅ GOLD: il fascicolo consegnato 20 giorni prima della scadenza, con due documenti segnati «manca» → il negozio ha
  il tempo di procurarli.

## ❌ SPAZZATURA
- ❌ SPAZZATURA: «la Regione ti rimborsa il 40% del digitale» detta a dicembre → il bando regionale era chiuso dal 23/6
  e la percentuale non esisteva: è l'errore che `cervello/kit-visita-check.mjs` è nato per fermare.
- ❌ SPAZZATURA: «col contributo l'abbonamento ti costa zero» → il canone non è un investimento e il bando non lo paga;
  in più lega MyCity a una promessa pubblica che non controlla.
- ❌ SPAZZATURA: la scheda copiata da un articolo, senza link e senza ora → nessuno sa se è ancora vera.

## 🏆 Pattern vincenti
- Lo stato con l'ora della lettura batte qualunque aggettivo.
- Dire subito cosa il bando NON paga evita la delusione dopo.
- Il calendario a ritroso trasforma una scadenza in tre piccoli compiti.

---
# ⛽ STRATO 6 — CARBURANTE (cosa serve, e dove si innesta)
| Cosa serve | Da chi | Dove si innesta |
|---|---|---|
| visura, indirizzo, codice dell'attività | titolare, tramite chi segue il negozio | TOOL 2 |
| preventivi delle spese vere | titolare | TOOL 3 |
| contatto con sportello Hub e Camera | @relazioni-istituzionali | sezione A e TOOL 1 |
| cumulabilità e norme difficili | @finanza-agevolata | sezione C |
| trattamento dei documenti personali | @legale-privacy | TOOL 3 |
| risposta sul contrasto della sezione E | Nicola, tramite l'AD | ogni foglio che cita un bando |

Senza la pagina ufficiale letta oggi non si scrive «aperto»: si scrive «non verificato».

---
*Manutenzione: ogni bando letto entra nella mappa A con la data; ogni errore trovato in un foglio diventa una riga
della sezione F. Gli esiti vanno in `memoria-squadra/bandi-per-negozi.md`.*
