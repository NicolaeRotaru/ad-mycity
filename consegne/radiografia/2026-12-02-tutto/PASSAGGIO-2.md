---
tipo: passaggio di regia
data: 2026-12-03 01:08
da: session_01R8112KfuR38fZ6EFqPi4Ve
radiografia: consegne/radiografia/2026-12-02-tutto
---

# Passaggio 2: dalla regia seconda alla regia terza, a metà dell'onda 2

> **In due righe.** Quattro sessioni dell'onda 2 lavorano ancora, e la spesa è a 188 $ su 265.
> La regia terza le segue fino alla fine e porta la fermata.

**In parole semplici.** L'onda 2 è a metà: due sessioni su sei hanno finito, quattro lavorano. La regia seconda è a
316 mila token, oltre i 250 mila della regia corta, quindi passa la mano. La terza finisce l'onda 2 e porta la fermata.
**Cosa cambia per te.** Niente da rifare: sessioni, costi, segnali visti e decisioni sono già sul ramo.
**Cosa devi fare.** Leggi questo foglio e poi `REGIA.md`, nella stessa cartella. Poi segui i passi qui sotto.
**Cosa non ho verificato.** Il costo di S04, S04b, S05 e S06 dopo le 00:58: va riletto con `get_session`.

## Come aprire la regia terza
La apre session_01R8112KPe7SVAxXo41DnPTp, che segue la radiografia. `create_session` con `source_url` = ad-mycity, `outcome_branch` = `radiografia-tutto-2026-12-02`, `effort: "xhigh"`,
`permission_mode: "auto"`. Il prompt: la regista legge questo foglio, poi `REGIA.md`, e riferisce a chi l'ha aperta.

## L'onda 2 adesso (01:08 del 3/12)
- Aperte alle 00:40, senza ultracode, dal commit c3d8580274698bfb410a8e4d6822d2f1a7c6b108. Id e rami in `sessioni.json`.
- Finite e verdi (guardia e referto rifatti dalla regia): S06b con 3 gravi, 30,73 $; S07 con 2 gravi, 43,01 $.
- Al lavoro: S04, S04b, S05 e S06. Alle 00:55 a S04 restava un lotto, e S04b ne ha uno solo.
- Alle 01:02 S05 aveva 4 lotti su 8. Alle 00:56 S06 scriveva il referto.
- Spesa alle 00:58: 188,36 $ su un tetto di 265 $. Le cercatrici costano circa 1,2-1,5 volte l'atteso, come nell'onda 1.
- Quota alle 01:06: `allowed_warning` (seven_day), niente extra a pagamento. Nicola lo sa dalla sessione che segue.

## Le decisioni che valgono (sessione che segue la radiografia, 01:00 e 01:07)
- Il tetto resta 265 $. Se la spesa lo passa ci si ferma e lo si dice subito; i lotti rimasti diventano un'onda a parte.
- Al massimo 12 subagenti per sessione: oltre serve prima Nicola. S07 è rimasta a 12; a S05 il permesso è stato negato.
- Con un blocco della quota, o con l'extra a pagamento, si ferma tutto e lo si dice subito.

## I primi passi della regia terza
1. `get_session` senza id: quota e niente extra. Scrivi il tuo id in `REGIA.md` e nel campo `regista` di `sessioni.json`.
2. A S04, S04b, S05 e S06 una riga con `send_message`: la regista adesso sei tu, con il tuo id. Le schede dicono il mio.
   Per esempio, a S05 (session_01R8112PboDR5M2ZjGy7KmST): «La regista dell'onda 2 adesso è <id>: scrivi a lei».
3. `node cervello/collega-marketplace.mjs`, poi `export MARKETPLACE_REPO=$PWD/marketplace` (sito a 81ae0ca).
4. Sorveglianza muta in sottofondo. `rossi-noti.txt` ha già i sei «ramo», «finita S06b» e «finita S07»:
   `node cervello/radiografia-sessioni.mjs sorveglia --cartella consegne/radiografia/2026-12-02-tutto --onda 2 --attendi --battito 7000`
5. A ogni risveglio, il costo delle figlie con `get_session` in `stato-sessioni.json`: oltre 265 $ ci si ferma.
6. Fine onda: i sei referti in cartella, `doppioni`, commit e push, poi la fermata alla sessione che segue la radiografia.

## Le cose aperte che passano di mano
- 01:08: S04b ha finito, verde, 14,18 $. Porta 2 falle riservate: i dettagli stanno solo nella chat di S04b.
  Per il controllore finale: le falle riservate sugli accessi R7, R15, R263, R296 e R309 non hanno file nel registro.
  Potrebbero toccare lo stesso tema delle due di S04b.
- 01:14: S05 ha finito, verde, 54,32 $: 2 gravi pubblici e 5 falle riservate, coi dettagli solo nella sua chat.
  Il suo S05-007 tocca la produzione: la migrazione 320 si blocca, e con lei le 108 dopo. 11 domande nel referto.
  Spesa alle 01:14: circa 216 $ letti, più quello che S04 ha speso dopo le 00:55. Al lavoro restano S04 e S06.
- 01:13: S04 ha 8 falle riservate, 2 gravi e 6 minori, coi dettagli solo nella sua chat. Il referto è verde, e cambia dopo le verifiche.
  Ha chiesto 16 subagenti: no. I suoi 4 verificatori prendono fino a 3 falle ciascuno, le gravi per prime.
- 01:11, dalla regia dell'onda 1: sul ramo di S02 qualcuno ha aperto la richiesta di unione #1182. S02 dice che non è sua.
  Porta solo `referti/S02.json`, che è già sul ramo della radiografia. Chiuderla lo decide Nicola.
- Probabile doppione: il bollino DOP di S06b-003 e di S07-004 sembra lo stesso difetto. Lo dice `doppioni`.
- Domande per Nicola, oltre alle tre dell'onda 1 scritte in `PASSAGGIO-1.md`:
  - S06b: un reso aperto blocca un secondo reso sullo stesso ordine, anche vicino al quattordicesimo giorno.
  - S07, sei nel referto. La prima: chi si iscrive da solo come venditore resta nascosto e gli si chiede un abbonamento.
- Rosso noto: `copertura-prima` vede R319 nella lista dell'onda 1, già fatta. Il motivo è in `REGIA.md`.
- Il ramo di S01 e la storia hanno ancora il testo vecchio di R319: riscriverli lo decide Nicola.
- Nessuna figlia si archivia prima del controllore finale: le prove di S06b e S07 stanno nei loro contenitori.
- Attenzione: il comando `preventivo` riscrive l'ora in `piano.json`. Dopo averlo lanciato, `git checkout` del file.
- La regia seconda resta aperta, ferma, finché la terza non è partita. Poi la archivia chi l'ha aperta.
