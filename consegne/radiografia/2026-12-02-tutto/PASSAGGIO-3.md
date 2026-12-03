---
tipo: passaggio di regia
data: 2026-12-03 18:10
da: session_015BmpnVdkyKx7Mnm8H5x47H
radiografia: consegne/radiografia/2026-12-02-tutto
---

# Passaggio 3: dalla regia quarta alla regia quinta, a onda 3 finita

> **In due righe.** L'onda 3 è finita alle 18:05: 17 gravi nuovi, 208 $ su 225, ma 13 lotti di S10 e S10b
> sono rimasti a metà. La regia quarta è a 300 mila token, oltre i 250 mila della regia corta, e passa la mano.

**In parole semplici.** Restano da decidere l'onda 4, i lotti rimasti e il controllore finale. La regia nuova parte da qui.
**Cosa cambia per te.** Niente da rifare: referti, doppioni, costi e segnali sono già sul ramo.
**Cosa devi fare.** Leggi questo foglio e poi `REGIA.md`, nella stessa cartella. Prima di aprire altro, aspetta la scelta di Nicola.
**Cosa non ho verificato.** Gli otto gravi di S10 e S10b: nessun agente nuovo li ha ancora controllati.

## Come aprire la regia quinta
La apre l'AD (session_015BmpnYcMyL3jWJEzFdfqMv). `create_session` con `source_url` = ad-mycity, `outcome_branch` =
`radiografia-tutto-2026-12-02`, `effort: "xhigh"`, `permission_mode: "auto"`. Il prompt: leggi questo foglio, poi
`REGIA.md`, e riferisci all'AD.

## L'onda 3 (aperta alle 17:17, finita alle 18:05)
- Partenza 1ea01085aafdfd7352442881125b008f8a513154, senza ultracode. Id e rami in `sessioni.json`.
- I sei referti sono in `referti/`. `doppioni` è verde: 43 difetti tenuti in tutto, nessun doppione col registro.
- Costi misurati con `get_session`: S08 54,56 $ · S09 36,82 · S10 35,16 · S10b 55,78 · S10c 8,22 · S11 9,40.
  Fanno 199,94 $, più la regia quarta a circa 10 $: circa 210 $ su un tetto di 225.
- Gravi: S08 4 · S09 4 · S10 2 · S10b 6 · S10c 1 · S11 0. Nessun bloccante e nessuna falla riservata.
- Regressioni (voci chiuse tornate vere): una per S08, S09 e S11. Domande per Nicola: S09, S10 e S10b.
- Alle 17:52 ho fermato S10 e S10b per il tetto: andavano a 1,5-2 $ al minuto. Lotti non fatti:
  tutti gli 8 di S10, e L03 L04 L05 L07 L08 di S10b. Sono 13 lotti da un'onda a parte.

## Il rosso noto
- Otto gravi non hanno un verificatore. Per questo `valida-referto` è rosso su S10 (2 righe) e su S10b (6 righe).
- Il motivo: a referto finito ogni grave vuole un verificatore.
- Un esempio: S10b-002 dice che chi sceglie il ritiro in negozio legge «paga alla consegna». Nessun agente nuovo l'ha ancora riprovato.
- Alle 18:00 ho chiesto un verificatore a S10. Il permesso di S10 l'ha rifiutato, perché l'ordine veniva da un'altra
  sessione. A S10b l'ho annullato alle 18:05. Non si cercano strade intorno a un rifiuto.
- La strada è il controllore finale, `LEGGIMI-verificatore.md` parte A punto 4b. Verifica gli otto gravi con un
  subagente nuovo per ciascuno, e la regia copia l'esito nei referti di S10 e S10b prima di `grezzo`.
  `grezzo` legge solo i referti verdi e finiti.

## La scelta che aspetta Nicola (l'onda 4 NON è partita da sola)
La sua regola delle 17:12 la faceva partire sotto i 225 $. L'onda 3 ci è rimasta sotto solo perché è stata tagliata.
Le misure di oggi dicono circa 9 $ a lotto, verifica compresa, contro i 2,5 $ della stima di `temi.json`.
- Onda 4 così com'è: 20 lotti (S12 8, S12b 8, S12c 4), circa 180 $. Col tetto di 135 $ ne fa circa 15.
- I 13 lotti rimasti di S10 e S10b: circa 120 $.
- Tutte e due: circa 300 $.
- Subito il controllore finale, con le verifiche degli otto gravi.

## Le cose aperte che passano di mano
- Per il CF, oltre a quelle in `REGIA.md`: la pista di S11 sulla posta (la pagina dello stato dice «Operativo»: la voce grave
  «sul sito vero manca la chiave della posta» va ricontrollata).
- Domanda di S09 per Nicola: in produzione la verifica d'identità dei venditori passa da Onfido?
- S10b ha un banco di prova pronto (sito acceso in locale, con un finto database): è nello scratchpad della sua sessione.
- S10 segnala che lo strumento SendMessage dei subagenti non ha una guardia nella macchina.
- La richiesta di unione è la #1197, in bozza. Da questa sessione `gh api` è negato: la toglie dalla bozza l'AD.
- Nessuna figlia si archivia prima del CF: le prove stanno nei loro contenitori.
- Attenzione: il comando `preventivo` riscrive l'ora in `piano.json`. Dopo averlo lanciato, `git checkout` del file.
