---
tipo: quaderno di bordo della regia
data: 2026-12-02 14:30
radiografia: consegne/radiografia/2026-12-02-ricontrollo
---

# Regia del ricontrollo del 2/12: le tre cercatrici lavorano dalle 14:38

**In parole semplici.** Nicola ha chiesto la «radiografia completa» alle 14:26. Dal 26/11 sono state unite tre onde di
riparazione, quindi prima si rilegge il già trovato (regola 1 della skill), poi con un altro via si cerca.
**Cosa cambia per te.** Alle 14:58 la spesa è 43,36 $, sopra l'atteso di 42,64: S01 sta ancora finendo le voci gravi.
**Cosa devi fare.** Dire se S01 finisce (proposta: sì, sotto i 55 $ totali) o se la fermo adesso.
**Cosa non ho verificato.** Il costo finale di S01, e i dettagli delle falle: stanno solo nelle chat delle sessioni.

## Stato adesso
- Fatto dall'AD (sessione session_01R8112LaYEemhPNxmP13Ga9): quota, copia del sito con la storia intera, `prepara`
  e `preventivo` verdi. Preventivo della ricerca completa calcolato a parte, solo per la fermata 1.
- Via di Nicola alle 14:35. Spesa dell'AD fino al via: 2,61 $ (get_session alle 14:35): va nella somma delle regie.
- 14:36 la regista è session_01R8112MBg5o1roa5xFCJhwg. Copia del sito con la storia intera (4.875 commit), `bcd636be` c'è.
- 14:37 schede, `copertura-prima` e `segnaposti` verdi. `SHA_REGISTA` = `9433499316a68d7d3db68829cd918033773ab7c7`.
- 14:37-14:38 aperte S01, S01b, S01c (id in `sessioni.json`). **S01 gira SENZA ultracode**: `create_session` ha
  rifiutato di nuovo il prompt «/effort ultracode» (nessuna parola prima della barra). Le chiusure gravi di S01 restano
  col verificatore indipendente del LEGGIMI, e il CF le ricontrolla con le mutazioni.
- 14:44 primo push di tutte e tre, `sorveglia` senza rossi; segnali visti in `rossi-noti.txt`. PR in bozza: #1172.
- 14:53 S01c finita (99eb3cf), guardia e referto verdi: 33 minori, 20 vere · 8 cambiate · 3 non verificabili ·
  2 chiuse; 0 nuovi; 7,77 $. Due voci pubbliche sono falle: dettagli solo nella chat di S01c
  (session_01R8112P24h24ufYX3DHbBfk), da rendere riservate con `applica` → `da-riservare.txt`.
- 14:54 S01b finita (549bd5a), verde: 120 voci, 12 chiuse · 76 vere · 23 cambiate · 9 non verificabili; 0 nuovi;
  19,98 $. Tre voci pubbliche sono falle. I dettagli stanno nella chat di S01b: session_01R8112Pip9G56KLTBhDRxze.
  Due voci di soldi sono rimaste non riservate: «1 € in più» e «2 € in più». Si chiedono a Nicola con le altre.
- 14:58 **fermata sulla spesa all'AD**: figlie 37,63 $ (S01 9,88 e al lavoro), con regia e AD 43,36 $ contro l'atteso
  42,64. Proposta: S01 finisce, tetto 55,43 $ totali; se Nicola dice stop, `interrupt_session` su S01.
- Prossimo: aspettare la risposta e la fine di S01; poi referti, `doppioni`, fermata 2 all'AD.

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

## Il prossimo passo (dopo il via)
1. L'AD apre la regista (`create_session`, `outcome_branch` = `ccr-318f2b74-kzl42w`, effort xhigh, auto).
   Fatto alle 14:36: la copia del sito con tutta la storia, e il commit `bcd636be` c'è.
2. La regista: `schede --cartella $C --ramo ccr-318f2b74-kzl42w --regista <suo id>`, poi `copertura-prima` e
   `segnaposti` verdi, commit e push: quello è `SHA_REGISTA`.
3. Le tre cercatrici, rami `ccr-318f2b74-kzl42w-s01`, `-s01b`, `-s01c`; id e ore in `sessioni.json`.
4. `sorveglia --cartella $C --onda 1 --attendi` in sottofondo. Poi F2: CF, `conti`, `misura`, `applica`, digest.

## I comandi esatti
```
C=consegne/radiografia/2026-12-02-ricontrollo
export MARKETPLACE_REPO=$PWD/marketplace
node cervello/radiografia-sessioni.mjs schede --cartella $C --ramo ccr-318f2b74-kzl42w --regista <id>
node cervello/radiografia-sessioni.mjs copertura-prima --cartella $C
node cervello/radiografia-sessioni.mjs segnaposti --cartella $C
node cervello/radiografia-sessioni.mjs sorveglia --cartella $C --onda 1 --attendi
```

## Dopo il ricontrollo: la ricerca completa (profilo `tutto`), da firmare a parte
- 18 sessioni in 4 onde; onda 1 pilota (S01, S02, S03), circa 96 $.
- Preventivo da stime mai misurate: 586 · 733 · 1.461 $, circa il 24% della settimana.
- Servono: la percentuale della quota letta in app (regola ㉗), la soglia del pilota scritta prima, la palestra.
- Si prepara di nuovo dopo il ricontrollo, perché il registro sarà cambiato.
