---
tipo: quaderno di bordo della regia
data: 2026-12-02 23:50
radiografia: consegne/radiografia/2026-12-02-tutto
---

# Regia della ricerca completa del 2/12: si parte col pezzo di prova (onda 1)

**In parole semplici.** Nicola ha chiesto di cercare i difetti nuovi del sito, su tutti i 12 temi.
Si parte solo con un pezzo di prova. S01 ricontrolla 13 voci. S02 e S03 cercano difetti nuovi.
Si guarda quanto costa davvero e cosa trova, poi si decide se andare avanti.
**Cosa cambia per te.** Il pezzo di prova costa circa 63 $ (da 32 a 80 $), con un tetto di 120 $.
**Cosa devi fare.** Niente prima della fine dell'onda 1: alla FERMATA 2 decidi «via la seconda» oppure no.
**Cosa non ho verificato.** La ricerca a lotti non è mai stata misurata: tutte le cifre delle cercatrici sono stime.

## Le scelte di Nicola
- 2/12 23:40 (nella sessione vecchia, dopo aver letto `consegne/audit/2026-12-02-spiegarsi-meglio/dopo.md`): la
  proposta era «partire solo con un primo pezzo di prova da circa 92 $, con un limite di 120 $» e la soglia qui sotto.
- 2/12 23:47 (sessione dell'AD session_01R8112L31fJmucFZHCncKHk): «risolvi ciò che devi risolvere e parti con la
  radiografia». L'AD lo legge come via all'onda 1 sola, col tetto di 120 $ e la soglia proposta.
- NON firmato: le onde 2, 3 e 4. Servono «via la seconda» e la percentuale della quota letta in app (regola ㉗),
  perché da lì in poi la spesa supera i 100 $.

## La soglia del pilota (scritta prima del via, regola 4)
La seconda onda si propone a Nicola solo se tutte e due sono vere:
1. S02 e S03 insieme sono costate al massimo il doppio della loro stima: 2 × 38 $ = 76 $.
2. Hanno portato almeno un bloccante o un grave nuovo, verificato da un agente che non l'ha trovato.
Se una delle due manca, ci si ferma e si porta a Nicola il conto vero. Il tetto dell'onda 1 è 120 $ e non si alza.

## Le scelte dell'AD
- Profilo `tutto`, come nel passaggio. Il ricontrollo largo è appena fatto (2/12, PR #1172): qui S01 ha solo le 13
  voci che il prepasso non ha potuto decidere.
- Ultracode `no` su tutte: il 26/11 e il 2/12 `create_session` ha rifiutato «/effort», e mandato dopo arriva come testo.
- Minori aperti 246 (soglia 100): niente minori nuovi (regola ⑳). Si cercano solo bloccanti e gravi.
- Palestra: il profilo `tutto` non la chiede. Non fatta.
- Il ramo parte da `ccr-318f2b74-kzl42w` (PR #1172 non ancora unita), così il registro è quello del ricontrollo.

## I numeri
- Sito `81ae0ca93700328c5b55df471ea677f696b240ab` (lo stesso del preventivo della sessione vecchia).
- 18 sessioni in 4 onde: S01 S02 S03 | S04 S04b S05 S06 S06b S07 | S08 S09 S10 S10b S10c S11 | S12 S12b S12c.
- Prepasso: 23 voci, 10 tenute aperte dal programma, 13 agli agenti. 97 lotti, 36 verificatori attesi.
- Preventivo senza ultracode: 478 · 600 · 1.194 $, circa il 20% della settimana (30,5 $ a punto, da rimisurare).
- Per onda: 63 · 229 · 191 · 116 $. Onda 1: S01 3,67 $ · S02 21,5 $ (17-43) · S03 16,5 $ (13-33), più la regia.
- Quota alle 23:45: `status allowed`, `isUsingOverage false`.

## Stato adesso
- 23:50 F0 fatto dall'AD: `prepara` e `preventivo` verdi. Schede e controlli li fa la regia.
- 23:38 la regia è partita. Id: session_01R8112LAjG5haaZNvdizDgE. Ramo: radiografia-tutto-2026-12-02.
  Quota `allowed`, niente overage.
- Le schede delle 18 sessioni sono scritte. I due controlli `copertura-prima` e `segnaposti` sono verdi.
  Per il primo serviva la copia del sito, che mancava: l'ha portata `collega-marketplace.mjs`.
- SHA_REGISTA = b3642f9b6fef3d21a9b265052653c10b47ca9648.
- 23:39 aperte S01, S02 e S03, senza ultracode. Gli id stanno in `sessioni.json`. Sorveglianza muta accesa.
- 23:41 primo push di S03, poi di S01 e S02: tutte e tre partite, nessun rosso.
- 23:54 S01 finita, referto verde. Ricontrollate 13 voci su 13: nessuna chiusa, 7 cambiate, 2 ancora vere,
  4 non verificabili perché dipendono dalla produzione. Difetti nuovi: 0. Costo 8,84 $ contro una stima di 3,67 $.
  Una voce aperta è una falla: i dettagli stanno solo nella chat di S01, eventi 44ca320a-57a3-463c-ab3b-5fcd1d7c7be3
  e fdf6f801-cf06-465e-b365-3912a4289842. Due domande per Nicola sono nel referto, da portare alla FERMATA 2.
- 00:09 S02 finita, referto verde. Un grave nuovo, confermato da un verificatore diverso con prova rossa:
  un ritiro pagato in contanti al banco e poi rimborsato lascia i soldi al negozio. 4 scartati, 0 regressioni.
  Costo 35,42 $ contro una stima di 21,5 $. Il punto 2 della soglia del pilota è passato.
  Per il controllore finale: S02 l'ha tenuto pubblico come la voce gemella; va deciso se riservarlo.
- La PR in bozza non l'ho controllata: alla regia `gh api` è negato. La apre o la controlla l'AD.

## Il prossimo passo (la regia)
I passi da 1 a 4 sono fatti: id, schede, controlli, aperture. Restano questi.
1. Attesa in sottofondo: `node cervello/radiografia-sessioni.mjs sorveglia --cartella consegne/radiografia/2026-12-02-tutto --onda 1 --attendi`
   (esce 1 = segnale nuovo: rilancia senza `--attendi`, correggi con send_message, annota in `rossi-noti.txt`;
   esce 4 = battito: scrivi `stato-sessioni.json` con `cost_usd` delle figlie). Tetto onda 1: 120 $.
2. A fine onda si prendono i referti dai rami delle sessioni. Il comando, per ogni sessione:
   `git checkout origin/<ramo>-sNN -- $C/referti/SNN.json`, dove `$C` è la cartella di questo quaderno.
   Poi `doppioni`, commit e push. Le figlie finite e verdi si archiviano.
3. FERMATA 2 all'AD (session_01R8112L31fJmucFZHCncKHk) con send_message, col costo vero contro la soglia qui sopra.
   Non si apre l'onda 2 senza il «via la seconda» di Nicola.
