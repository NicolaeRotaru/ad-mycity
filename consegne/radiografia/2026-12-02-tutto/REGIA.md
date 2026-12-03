---
tipo: quaderno di bordo della regia
data: 2026-12-03 17:25
radiografia: consegne/radiografia/2026-12-02-tutto
---
# Regia della ricerca completa del 2/12: partono le onde 3 e 4

> **In due righe.** Le onde 1 e 2 sono finite e unite a main con la PR #1181. Alle 17:12 del 3/12 Nicola ha dato il
> via alle onde 3 e 4. L'onda 4 parte da sola se l'onda 3 resta sotto il suo tetto di 225 $.

**In parole semplici.** Nicola ha chiesto di cercare i difetti nuovi del sito, su 12 temi in 18 sessioni, divise in quattro onde.
**Cosa cambia per te.** Restano nove sessioni: sei nell'onda 3 e tre nell'onda 4. Poi il controllore finale e la chiusura.
**Cosa devi fare.** Niente fino alla fine, salvo un tetto passato o un clic che solo Nicola può dare.
**Cosa non ho verificato.** Il sito vero. Le sessioni guardano solo la copia: i difetti legati alla produzione restano da guardare lì.

## Le scelte di Nicola
- 2/12 23:47 (AD, session_01R8112L31fJmucFZHCncKHk): via all'onda 1 sola, prova da circa 92 $, tetto 120 $.
- 3/12 00:28 (session_01R8112KPe7SVAxXo41DnPTp): «sì» all'onda 2. Via alle 00:40, quota al 16% in app, tetto 265 $.
- 3/12 01:50: risposte agli undici dubbi dei referti, in `BACHECA-SESSIONI.md` (riga delle 01:40). Valgono per il CF.
- **3/12 17:12, all'AD in session_015BmpnYcMyL3jWJEzFdfqMv.** Via all'onda 3: S08 S09 S10 S10b S10c S11.
  Via anche all'onda 4: S12 S12b S12c. Quota letta in app: sotto il 40% del limite settimanale.
- **Tetto dell'onda 3: 225 $.** L'onda 4 parte da sola, senza fermata, se l'onda 3 resta sotto 225 $.
  Serve anche che `get_session` non mostri extra a pagamento né blocco. **Tetto dell'onda 4: 135 $.**
- Un esempio: l'onda 3 finisce a 210 $ con la quota pulita, e l'onda 4 parte. Finisce a 230 $: ci si ferma.
- Dopo l'onda 4 vengono il controllore finale e la chiusura (F2).
- **Oltre un tetto ci si ferma** e lo si dice all'AD. Il tetto non si alza a metà onda (regola 14).

## Le scelte dell'AD
- Profilo `tutto`. S01 ha solo le 13 voci che il prepasso non ha potuto decidere (il ricontrollo largo è del 2/12, PR #1172).
- Ultracode `no` su tutte: il 26/11 e il 2/12 `create_session` ha rifiutato «/effort».
- Minori aperti 246 (soglia 100): niente minori nuovi (regola ⑳). Si cercano solo bloccanti e gravi.
- 17:10: il sito resta a `81ae0ca93700328c5b55df471ea677f696b240ab`, la base del piano. Il main del sito è 9 commit
  più avanti (#399, #410-#417, fra cui le riparazioni #411 e #415). Va detto nel referto, e il CF guarda se un difetto
  trovato è già riparato su quel main.

## I numeri
- 18 sessioni in 4 onde: S01 S02 S03 | S04 S04b S05 S06 S06b S07 | S08 S09 S10 S10b S10c S11 | S12 S12b S12c.
- Preventivo atteso per onda: 63 · 229 · 191 · 116 $. Totale atteso 600 $, circa il 20% della settimana.
- Onda 1: 77,90 $ con la regia (soglia del pilota passata: 4 gravi verificati). 4 difetti, 13 voci ricontrollate.
- Onda 2: 237,35 $ con la regia seconda. 22 difetti: 15 gravi e 7 minori, 14 falle riservate coi dettagli solo nelle chat.
- Le cercatrici costano circa 1,2-1,5 volte la stima di `temi.json`: il tetto dell'onda 3 sta stretto.

## Da passare al controllore finale
- Il bollino DOP di S06b-003 e di S07-004 sembra lo stesso difetto, ma `doppioni` non lo vede.
- La falla di S01 ha i dettagli solo nella chat di S01 (eventi 44ca320a-57a3-463c-ab3b-5fcd1d7c7be3 e fdf6f801-cf06-465e-b365-3912a4289842).
- Le falle sugli accessi R7, R15, R263, R296 e R309 non hanno file nel registro: forse lo stesso tema delle due di S04b.
- S02: il ritiro pagato in contanti e poi rimborsato è pubblico come la gemella. Decide il CF.
- S05-007 non tocca la produzione: i profili respinti sono 0.
- S05-001: rilanciare le semine cancellerebbe la quadratura del fattorino demo. Dettagli in `controlli-database-S05.md`.
- R319 ha ancora il testo vecchio nel ramo di S01 e nella storia: riscriverlo lo decide Nicola.
- Nessuna figlia si archivia prima del CF: le prove stanno nei loro contenitori.

## La regia quarta, dalle 17:14 del 3/12
- session_015BmpnVdkyKx7Mnm8H5x47H, aperta dall'AD. Quota alle 17:15: `allowed`, seven_day, niente extra.
- 17:18: il ramo è allineato a origin/main con un merge (la #1181 era unita a squash). Resta diverso solo `REGIA.md`.
- 17:20: schede rifatte col mio id (`schede … --regista session_015BmpnVdkyKx7Mnm8H5x47H`). `segnaposti` verde.
- `copertura-prima` rosso noto: la lista del ricontrollo di S01 (5 voci mancanti, 6 in più), perché il registro è
  cambiato dopo l'onda 1. S01 è finita nell'onda 1: il rosso è in `rossi-noti.txt`.

## Il prossimo passo
1. Fatto alle 17:17: partenza dell'onda 3 al commit 1ea01085aafdfd7352442881125b008f8a513154.
   La PR in bozza è la #1197, aperta dall'AD alle 17:22. A lavoro finito la toglie dalla bozza l'AD: qui gh api è negato.
2. Fatto alle 17:17: S08 S09 S10 S10b S10c S11 aperte senza ultracode. Id e ore in `sessioni.json`.
3. Sorveglianza muta: `node cervello/radiografia-sessioni.mjs sorveglia --cartella consegne/radiografia/2026-12-02-tutto --onda 3 --attendi --battito 7000`.
4. A ogni risveglio, `get_session` delle figlie: la somma va in `stato-sessioni.json`. Oltre 225 $ ci si ferma.
5. Fine onda 3: referti, `doppioni`, commit; se sotto 225 $ e quota pulita, l'onda 4 dal nuovo commit.
