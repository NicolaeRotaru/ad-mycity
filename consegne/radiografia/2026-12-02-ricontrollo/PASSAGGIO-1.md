---
data: 2026-12-02 15:16
tipo: passaggio della regia (prima → seconda)
radiografia: consegne/radiografia/2026-12-02-ricontrollo
---

# Passaggio della regia del ricontrollo · onda finita, manca il controllo finale

## In parole semplici
La regia prima passa la mano a circa 240 mila token, sotto la soglia di 250 mila della skill.
Lo fa a onda finita: le tre sessioni hanno guardato 175 voci aperte e ne hanno chiuse 17.
Per esempio, S01 ha chiuso il tasto «Bonifico fatto», confermato da un verificatore indipendente.
Difetti nuovi: nessuno. La spesa è circa 64 $, sopra il massimo del preventivo (55,43).

## Cosa cambia per te
La regia seconda riparte da qui, ma solo dopo il sì di Nicola al controllo finale.

## Cosa devi fare
Aspettare la risposta di Nicola, poi seguire «I prossimi passi», dall'1.

## Cosa non ho verificato
I dettagli delle 10 falle: stanno solo nelle chat delle tre sessioni. Le chiusure non le ho riprovate io.

## Dettagli tecnici

**Dove siamo (2026-12-02 15:16).**
- Sito: base `bcd636be860da38bb10f7a03e45552a1ad4344b1` (main del sito è già a `07d6c33`, mycity#401). Nel container
  nuovo: `node cervello/collega-marketplace.mjs` e `git -C marketplace fetch --unshallow origin main`.
- Rami: regia `ccr-318f2b74-kzl42w` (PR in bozza #1172), figlie `-s01` (9b00f04), `-s01b` (549bd5a), `-s01c` (99eb3cf).
- Fatti e verdi: `sorveglia`, `valida-referto` ×3, `doppioni`, `grezzo`, `conti`. Referti in `referti/`.
- Esiti: S01 3 chiuse · 9 cambiate · 7 vere · 3 non verificabili · 5 falle · 1 scartato (S01-001) · 22,57 $.
  S01b 12 · 23 · 76 · 9 · 3 falle · 24,41 $. S01c 2 · 8 · 20 · 3 · 2 falle · 9,09 $.
- Spesa: figlie 56,07 $ (get_session all'archiviazione; i referti dicono 49,35); regia prima circa 5,5 $; AD fino al via 2,61 $.
- Falle (`falla: true`, dettagli solo in chat): S01 5, S01b 3, S01c 2. S01b ha lasciato `falla: false` due voci di
  soldi («1 € in più», «2 € in più»): si chiedono a Nicola insieme a `da-riservare.txt`.
- Archiviate S01, S01b, S01c alle 15:16: si leggono con `list_events`, e `unarchive_session` le riapre.

**I prossimi passi.**
1. Con il sì di Nicola: il CF. `create_session` su ad-mycity, `source_revision` = la punta di `ccr-318f2b74-kzl42w`,
   `outcome_branch` `ccr-318f2b74-kzl42w-cf`, effort xhigh, auto, tag `radiografia-ricontrollo`. Prompt: «Sei il
   controllore finale della radiografia consegne/radiografia/2026-12-02-ricontrollo. Leggi
   cervello/radiografia/LEGGIMI-verificatore.md (parte B) e controlla la cartella al commit <sha>.» Più: le chiusure
   gravi di S01 sono senza ultracode, le riprova lui; tetto proposto 10 $.
2. `node cervello/radiografia-sessioni.mjs conti --cartella $C` verde, poi
   `misura --cartella $C --usd-regia <2,61 + regia prima + regia seconda> --usd-cf <costo CF>`, a vuoto e con `--scrivi`.
3. `git merge origin/main`; `applica --cartella $C --data 2026-12-02` a vuoto, poi `--scrivi`. Le voci di
   `da-riservare.txt`, più le due di soldi di S01b, a Nicola voce per voce.
4. Grezzo in `consegne/audit/2026-12-02-radiografia-marketplace-raw.json`, `node cervello/radiografia-marketplace-digest.mjs`
   una volta, contando le voci prima e dopo; referto `consegne/audit/2026-12-02-radiografia.md` con `si-capisce` verde.
5. Memoria (`STATO.md`, `LAVORO-APERTO.md`, `DECISIONI.md`), `chiusura-loop.mjs registra`, `cancello-lotto.mjs`,
   PR #1172 fuori bozza (se non si può, lo fa l'AD). Messaggio finale all'AD session_01R8112LaYEemhPNxmP13Ga9.
