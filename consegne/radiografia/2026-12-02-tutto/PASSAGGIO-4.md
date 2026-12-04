---
tipo: passaggio di regia
data: 2026-12-03 20:05
da: session_015BmpnVbGtzW4tuu7h8Wf56
radiografia: consegne/radiografia/2026-12-02-tutto
---

# Passaggio 4: dalla regia quinta alla regia del controllore finale

> **In due righe.** La strada B di Nicola è finita: 31 lotti su 33, a circa 257 $ su un tetto di 330.
> Restano il controllore finale e la chiusura (F2). Li fa una regia nuova, come deciso con l'AD alle 18:45.

**In parole semplici.** La ricerca dei difetti nuovi del sito è finita. Ora un controllore nuovo ricontrolla tutto e si chiude.
**Cosa cambia per te.** Niente da rifare: i cinque referti sono nella cartella, verdi, e i costi sono in `stato-sessioni.json`.
**Cosa devi fare.** Leggi questo foglio e `REGIA.md`, poi parti da F2 nella skill `radiografia-sessioni`.
**Cosa non ho verificato.** Il sito vero. E i gravi trovati non sono stati riprovati sul main del sito, che è 9 commit più avanti.

## Come aprire la regia nuova
La apre l'AD (session_015BmpnYcMyL3jWJEzFdfqMv), con `create_session` come per la regia quinta: `outcome_branch` =
`radiografia-tutto-2026-12-02`, `effort: "xhigh"`, `permission_mode: "auto"`. Il prompt: leggi questo foglio e `REGIA.md`.

## La strada B (aperta alle 18:19, finita alle 20:10)
- Cinque sessioni nuove, senza ultracode: S10 secondo, S10b secondo, S12, S12b, S12c. Id e rami in `sessioni.json`.
- Spesa misurata con get_session dopo la fine (le cifre dei referti sono 1-2 $ più basse):
  - S10 secondo 31,34 $ · S10b secondo 45,49 · S12 61,90 · S12b 52,36 · S12c 42,65. Sessioni 233,74 $.
  - La regia quinta 21,11 $ alle 20:11, più il passaggio. La regia quarta circa 10 $, nell'onda 3.
- Gravi verificati da un agente nuovo: S10 7 · S10b 12 · S12 2 · S12b 1 · S12c 4. Sono 26 gravi in tutto. Bloccanti 0.
- Una falla riservata minore, S12b-001: i dettagli sono solo nella chat di S12b.
- Lotti non fatti: due, tutti e due di S12. In L05 l'aiutante è stato fermato dai controlli di sicurezza del modello.
  - L08 non è partito per il budget della sessione.
- Un esempio di grave trovato: chi ritira in negozio e paga in contanti legge «paghi al fattorino alla consegna».

## S12c, l'ultima a chiudere
- Budget alzato da 36 a 48 $ alle 19:49, con soldi non usati da S10 e S10b. Il tetto di 330 $ non è cambiato.
- Il motivo: L01 ha portato 6 gravi senza verificatore. Ognuno ha avuto un verificatore nuovo.
- Dopo la verifica restano 4 gravi, tutti sulle prove dei pagamenti. Altri 4 sono veri ma minori.

## Cose già fatte dalla regia quinta
- I cinque referti sono copiati nella cartella: `valida-referto` e `guardia-ramo` verdi.
- `doppioni` verde alle 20:12: 62 difetti tenuti, nessun doppione, 1 coppia simile fra sessioni per il CF.
- In S10-005 la frase vecchia sul 10% è riscritta senza citarla: lo ha chiesto l'AD, per la CI della PR #1197.
  - Per questo la copia di S10.json nella cartella differisce dal ramo s10 per quella frase.
- `node cervello/coerenza-fatti.mjs --sola-lettura` verde dopo la correzione.
- La copia del sito serve ai controlli: `node cervello/collega-marketplace.mjs`, poi in `marketplace/`
  `git fetch --depth=50 origin 81ae0ca93700328c5b55df471ea677f696b240ab`. Senza, `valida-referto` dà centinaia di rossi falsi.

## Il prossimo passo (F2 della skill)
1. `grezzo --cartella <C> --data 2026-12-03` (`doppioni` è già fatto).
2. Il controllore finale (CF), da `LEGGIMI-verificatore.md` parte B, con la lista «Da passare» di `REGIA.md`.
3. `conti` verde, `misura` con `--usd-regia` uguale alla somma delle regie, poi `applica`, il registro e il referto.
4. Prima di ogni push, `node cervello/coerenza-fatti.mjs --sola-lettura` verde: un referto può citare frasi vecchie.
5. La PR #1197 la toglie dalla bozza l'AD: dalle regie `gh api` è negato.

## Le domande per Nicola dai referti
S10 2 · S10b 2 · S12 3 · S12b 1 · S12c nessuna. Sono nel campo `domande_per_nicola` di ciascuno.
