---
tipo: quaderno di bordo della regia
data: 2026-12-02 14:30
radiografia: consegne/radiografia/2026-12-02-ricontrollo
---

# Regia del ricontrollo del 2/12: onda finita alle 15:12, la regia passa la mano

**In due righe.** Il ricontrollo è finito alle 23:03: 17 voci chiuse su 175 rilette, nessun difetto nuovo.
Il registro è scritto nella richiesta #1172; le voci riservate le decide Nicola.

**In parole semplici.** Nicola ha chiesto la «radiografia completa» alle 14:26. Prima si rilegge il già trovato:
le 175 voci aperte che il programma non ha potuto decidere da solo. Le tre sessioni le hanno guardate tutte.
Ne hanno chiuse 17, per esempio il tasto «Bonifico fatto», che oggi funziona. Difetti nuovi: nessuno.
**Cosa cambia per te.** La spesa è circa 64 $, sopra il massimo di 55,43: S01 è costata 22,57 $ contro 5,02 previsti.
**Cosa devi fare.** Dire se si fa il controllo finale (CF, circa 5-10 $ in più) e poi si scrive il registro.
**Cosa non ho verificato.** I dettagli delle 10 falle: stanno solo nelle chat delle tre sessioni.

## Stato adesso
- Via di Nicola alle 14:35. Spesa dell'AD fino al via: 2,61 $. Regista: session_01R8112MBg5o1roa5xFCJhwg.
- 14:37 schede e controlli verdi; `SHA_REGISTA` = `9433499316a68d7d3db68829cd918033773ab7c7`. PR in bozza: #1172.
- 14:38 aperte S01, S01b, S01c (`sessioni.json`). **S01 senza ultracode**: il perché è sotto, nelle scelte dell'AD.
- 14:58 fermata sulla spesa; l'AD alle 14:57: S01 continua, tetto 55 $ totali. Nicola non ha ancora risposto.
- 15:12 tutte finite. Sono verdi `sorveglia`, `doppioni` e i tre `valida-referto`.
- I referti sono in `referti/`.

| Sessione | Voci | Chiuse | Cambiate | Ancora vere | Non verificabili | Falle | $ |
|---|---|---|---|---|---|---|---|
| S01 (gravi) | 22 | 3 | 9 | 7 | 3 | 5 | 22,57 |
| S01b | 120 | 12 | 23 | 76 | 9 | 3 | 24,41 |
| S01c | 33 | 2 | 8 | 20 | 3 | 2 | 9,09 |

- Totale: 17 voci chiuse su 175, contro le 31 attese. Nessun difetto nuovo, uno scartato: S01-001.
- Spesa: figlie 56,07 $ · regia circa 5,5 $ · AD 2,61 $.
- Falle: i dettagli sono nelle chat delle sessioni (id in `sessioni.json`). S01b chiede di decidere su due voci di soldi.
- I $ sono quelli di `get_session` all'archiviazione (15:16): i referti dicono meno (21,60 · 19,98 · 7,77).
- Passaggio: `PASSAGGIO-1.md`. Il prossimo passo è lì.
- 22:09 Nicola dice «Si al controllo». L'AD apre il controllore finale (CF), con un tetto di 12 $.
- Il CF è session_01R8112Lh8MVXWWFCqdV6Gtm, ramo `-cf`, partito da `ad5a964`.
- La regia seconda è session_01R8112L7pP9CbEtyRwH7zDu. Il costo dell'AD, sommando le sue regie, è 3,87 $.
- 22:11 la regia seconda manda il suo id al CF. `conti` è ancora verde. Si aspetta l'esito del CF, poi il passo 2.
- 22:24 il CF finisce: conti e copertura verdi, le 3 chiusure gravi confermate, 19 voci da riservare. Costo 10,3 $.
- 23:03 F2 fatto: misura, `applica` (17 chiuse su 175, aperte da 304 a 287), referto, memoria, esito. Ramo spinto.
- Resta all'AD: la richiesta di unione fuori bozza (da qui `gh api` è negato) e le 29 falle a Nicola.

## Le scelte di Nicola
- 14:26 «Fai partire la radiografia completa». Letta come: sito, prima il ricontrollo, poi il profilo `tutto`.
- 14:35 «Via»: vale come via della fermata 1 del ricontrollo, col preventivo di 34,11 · 42,64 · 55,43 $.
  La ricerca completa (profilo `tutto`) NON è firmata: resta all'AD, dopo il ricontrollo.

## Le scelte dell'AD
- Profilo `ricontrollo` per primo: dopo il 26/11 sono entrate nel sito le onde 2 e 3 della riparazione (#370, #384,
  #385: circa 180 riparazioni). Il ricontrollo chiude voci e non ne apre.
- Tre sessioni: la regia va in una sessione sua (regola ㉔), aperta dall'AD dopo il via.
- Ultracode previsto su S01 (voci gravi). Il 26/11 non si è acceso: `create_session` rifiuta un prompt con «/», e
  `/effort` mandato con `send_message` arriva come testo. Se non si accende, S01 gira senza e si scrive qui.
- Nessuna onda pilota: il ricontrollo è misurato (21/11 e 26/11).

## I numeri
- Sito `bcd636be860da38bb10f7a03e45552a1ad4344b1`, copia con 4.873 commit. Dal 26/11 (`ed12ed8`) 867 commit.
- Prepasso: 223 voci, 48 tenute aperte dal programma, 175 agli agenti.
- S01 ultracode, 22 voci gravi, 2 lotti · S01b 120 voci, 8 lotti · S01c 33 voci, 3 lotti.
- Preventivo: 34,11 · 42,64 · 55,43 $; circa l'1,4% della settimana; circa 31 chiusure, circa 1,38 $ l'una.
- Minori aperti nel registro: 255 (soglia 100): nessun minore nuovo (regola ⑳).
- Quota alle 14:27: `status allowed`, `isUsingOverage false`.

## Il prossimo passo (F2, solo col sì di Nicola sul CF)
1. Fatti alle 15:14: `doppioni`, `grezzo`, `conti` verdi (0 difetti, 1 scartato).
2. Il CF, poi `misura` a vuoto e con `--scrivi`, `merge origin/main`, `applica`, `da-riservare.txt` a Nicola.
3. Digest, referto `consegne/audit/2026-12-02-radiografia.md`, memoria, PR #1172 fuori bozza. Comandi in `PASSAGGIO-1.md`.

## Dopo il ricontrollo: la ricerca completa (profilo `tutto`), da firmare a parte
- 18 sessioni in 4 onde; onda 1 pilota (S01, S02, S03), circa 96 $.
- Preventivo da stime mai misurate: 586 · 733 · 1.461 $, circa il 24% della settimana.
- Servono: la percentuale della quota letta in app (regola ㉗), la soglia del pilota scritta prima, la palestra.
- Si prepara di nuovo dopo il ricontrollo, perché il registro sarà cambiato.
