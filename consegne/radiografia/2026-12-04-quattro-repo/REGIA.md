---
tipo: quaderno di bordo della regia
data: 2026-12-04 12:55
radiografia: consegne/radiografia/2026-12-04-quattro-repo
parte_a: consegne/radiografia/2026-12-04-funzione
---
# Regia della radiografia delle quattro repo (4/12)

## In parole semplici
Questo è il quaderno della regista che guarda tutto tranne il sito. Si guardano quattro cose: com'è scritto il codice di mycity, N8N, SDG e la macchina. Un esempio: la prima onda apre cinque sessioni insieme. Una di queste guarda il codice dei pagamenti di mycity.

## Cosa cambia per te
Due registe lavorano insieme: una per il sito, una per il resto. Ti scrivono solo alle fermate.

## Cosa devi fare
Niente fino alla fine. Ti scrivono solo se si passa un tetto, se la prova della prima onda va male, o se serve un tuo clic.

## Cosa non ho verificato
Le regole nuove di questa cartella non hanno ancora guidato sessioni vere.

---

## Dettagli tecnici

## Le scelte di Nicola (4/12/2026 12:05, all'AD in session_015BmpnW4QoDwhmAxcHqAVrd)
- «Fai partire la radiografia più grande, completa e profonda che riesci a fare»; poi (12:20): anche la qualità del codice di mycity, «da vero senior, più leggero e più facile da leggere, sicuro, performante», **solo analisi, niente modifiche**.
- Risposte alla fermata 1: **tutto il piano, tetto 1.150 $** per A e B insieme · quota letta in app: **sotto il 30%** · **minori dappertutto**, anche sito e macchina (la regola ⑳ è sospesa solo qui).
- Onda pilota: se costa più del doppio della stima ci si ferma e lo si dice all'AD. Altrimenti le onde dopo partono da sole.
- Il tetto non si alza a metà (regola 14). Oltre il 100% della propria parte ci si ferma e lo si dice all'AD.

## Le due parti
- **A, il sito** (`consegne/radiografia/2026-12-04-funzione`): profilo `funzione` sui 10 commit dopo la ricerca del 2-3/12 (81ae0ca..aa6954b, 116 file), più il ricontrollo di 32 voci aperte che quei commit toccano. Piano e preventivo fatti dall'AD; `piano.json` porta `firma_minori`. 12 sessioni in 2 onde, preventivo 98-174 $ (atteso 139), **tetto A 200 $** regia compresa. Si segue la skill `radiografia-sessioni` alla lettera. Ramo della regista A: `claude/busy-cray-zr9sr5-sito`; le figlie `claude/busy-cray-zr9sr5-sito-sNN`.
- **B, il resto** (questa cartella): 14 sessioni. **Tetto B 950 $**: sessioni 725 $ (somma dei budget nelle schede), regia e controllore finale 60 $, riserva 165 $. Ramo della regista B: `claude/busy-cray-zr9sr5-quattro`; le figlie `claude/busy-cray-zr9sr5-quattro-<id>`.

## Le onde di B (al massimo 5 sessioni insieme)
| Onda | Sessioni | Budget |
|---|---|---|
| B1 pilota | Q01 soldi e ordini · N01 N8N · G01 SDG, fatti e segreti · M01 ricontrollo gravi macchina · M02 macchina che agisce | 265 $ |
| B2 | Q02 API · Q02b librerie · Q03 pagine · M01b ricontrollo minori macchina · M03 programmi del cervello | 265 $ |
| B3 | Q03b componenti · Q04 database, rilascio e prove · M04 Pannello · M05 senior, regole, memoria | 195 $ |

**La soglia del pilota (scritta prima del via).** B2 parte da sola se: B1 è costata al massimo il doppio di 265 $; **e**
il conto proiettato (costo di B1 diviso 265, per i 460 $ di B2 e B3, più B1) resta sotto 890 $; **e** B1 ha portato
almeno un difetto grave verificato, o di gravità più alta, oppure almeno 20 semplificazioni con la prova che regge. Se una delle tre
manca, ci si ferma e lo si dice all'AD con i numeri.

## Come si apre una figlia di B (la regista B)
1. Una volta: `sed -i "s/<REGISTA_B>/<il tuo id>/" <Q>/schede/*.md`, commit e push: è `SHA_B`.
2. `create_session`: `source_url` https://github.com/NicolaeRotaru/ad-mycity, `source_revision` `SHA_B` (intero),
   `outcome_branch` `claude/busy-cray-zr9sr5-quattro-<id minuscolo>`, `effort` "xhigh", `permission_mode` "auto",
   tag `radiografia-quattro-repo` e `onda-B1`, titolo = l'id. Ultracode spento. Il prompt, due righe:
   «ruolo-freno: cercatore
   Sei la sessione <ID> della radiografia delle quattro repo. Leggi consegne/radiografia/2026-12-04-quattro-repo/LEGGIMI.md e schede/<ID>.md, poi lavora: il divieto del §1 del LEGGIMI-cercatore vale per te e per ogni subagente. La regista è <id>.»
3. Id, ramo, onda e ora d'apertura in `<Q>/sessioni.json`.

## La sorveglianza
- Muta, in sottofondo: `bash <Q>/sorveglia.sh` (esce 1 a un ramo cambiato, 4 al battito di due ore).
- A ogni uscita: `git checkout origin/<ramo> -- <Q>/referti/<ID>.json` per i rami cambiati, poi `node <Q>/valida.mjs` su ognuno; i rossi si correggono con `send_message`. Poi si rilancia l'attesa.
- Al battito: `get_session` di sé stessa e di ogni figlia aperta (il costo), scritto in `<Q>/stato-sessioni.json`; a chi lo chiede, il suo costo. Oltre il 70% del tetto B (665 $) lo si dice all'AD.
- Una figlia BLOCKED su un clic di Nicola, o che ha scritto sul mondo vero (`interrupt_session`): subito all'AD.
- La regia corta: sopra i 250 mila token si scrive `<Q>/PASSAGGIO-N.md` e lo si manda all'AD, che apre la regista nuova.

## La chiusura di B
1. Tutti i referti nella cartella, `valida.mjs --finale` verde su ognuno; commit e push.
2. **Il controllore finale** (sessione nuova, ramo `claude/busy-cray-zr9sr5-quattro-cf`): rifà `valida.mjs` su tutti; due `security` nuovi rileggono ogni referto e ogni commit dei rami cercando dettagli di falle, chiavi o dati personali scritti fuori dalla forma riservata; tre prove a sorpresa rilanciate; ogni lotto `fatto` o `non_fatto` col perché; scrive `<Q>/controllo-finale.json` col suo costo.
3. **I conti in `<Q>/misura.json`**: costo vero per sessione, per lotto e per difetto, contro il budget. Servirà al prossimo preventivo (solo testo: il programma delle misure conosce solo il sito).
4. **I resoconti**, con `node cervello/si-capisce.mjs` verde: `consegne/audit/2026-12-04-radiografia-quattro-repo.md` (A e B insieme: bloccanti, gravi, falle solo contate, chiusure, conto contro il tetto) e `consegne/audit/2026-12-04-qualita-codice-mycity.md` (il piano da senior: ordine dei lavori, righe che si tolgono, rischio, la prova che regge).
5. **I registri**, prima a vuoto e poi con il sì di Nicola tramite l'AD: le chiusure e i difetti nuovi della macchina nel cantiere (con le regole della skill `cantiere`, poi `node cervello/cantiere-integrita.mjs`); i difetti di mycity trovati dalle sessioni Q nel registro del sito, dopo `applica` della parte A, con `node cervello/radiografia-marketplace-digest.mjs` una volta sola; N8N e SDG non hanno un registro: restano nel resoconto e in `LAVORO-APERTO.md`.
6. La memoria (`STATO.md`, `LAVORO-APERTO.md`, `DECISIONI.md`, l'ESITO con `node cervello/chiusura-loop.mjs registra …`), la PR fuori dalla bozza (mai unire), il messaggio finale all'AD con «Il punto adesso». Le figlie non si archiviano prima del controllore finale: le falle stanno nelle loro chat.

## Stato
- 4/12 12:55: preparato dall'AD. Lotti: `python3 -I <Q>/lotti.py <ad> <mycity> <N8N> <SDG>`, nessun file fuori. Prossimo passo: l'AD apre la regista A e la regista B.
- 4/12 12:13-12:44: regista B aperta (session_015BmpnW3DcqnzLUCVrMvQ9q), `SHA_B` 49afe81, onda B1 (Q01, N01, G01, M01, M02) senza ultracode. Primi referti verdi alle 12:22; unito il ramo dell'AD (6eb9e1c). Freno «difesa-cancellata»: regola «niente rm, mktemp -d». Permessi dal risparmio di Q01.
- 4/12 13:28: B1 chiusa, referti nella cartella, tutti verdi con --finale. Costo vero 238,39 $ su 265 (get_session), regia 10,29 $. Soglia del pilota passata (proiezione 652 $ sotto 890; 4 bloccanti e 24 gravi verificati). Nuova guardia `controlla-rami.sh`, lezione del freno in LEGGIMI §4-bis. La regista passa la mano: `PASSAGGIO-1.md`. Prossimo passo: la regista nuova apre B2.
- 4/12 13:23: regista B seconda (session_015BmpnWyZsHqwreQEkoQf1i). `SHA_B2` = 5dcbed3 (schede col suo id). Onda B2 aperta: Q02, Q02b, Q03, M01b, M03, ultracode spento, ids in `sessioni.json`. Quota consentita, niente extra. Prossimo passo: sorveglianza muta, primo push atteso entro le 13:35; B3 parte da sola se il conto proiettato di B resta sotto 950 $.
- 4/12 14:03: B2 chiusa, referti nella cartella, tutti verdi con --finale. Costo vero 187,55 $ su 265 (get_session), regia seconda 7,37 $. B finora 443,60 $ su 950; proiezione con B3 600 $: B3 parte. Lezioni in `PASSAGGIO-2.md` (gravità vuota nei lotti, permessi fermi in auto). La regista seconda passa la mano oltre i 250 mila token: la terza apre B3.
- 4/12 14:00: regista B terza (session_015BmpnWpnmcEJtW8zuVn99V). `SHA_B3` = 9338889 (schede col suo id). Onda B3 aperta: Q03b, Q04, M04, M05, ultracode spento, ids in `sessioni.json`. Quota consentita, niente extra. Prossimo passo: sorveglianza muta, primo push atteso entro le 14:12; poi il controllore finale.
- 4/12 14:55: B3 chiusa, referti nella cartella, tutti verdi con --finale. Costo vero 166,94 $ su 195 (get_session), regia terza 7,11 $. B finora 617,65 $ su 950, proiezione con la chiusura 650-670. Lezioni in `PASSAGGIO-3.md` (freno sul filo principale, permessi dal risparmio, `maschera.mjs`). La regista terza passa la mano oltre i 250 mila token: la quarta fa il controllore finale e la chiusura.
- 4/12 14:55: regista B quarta (session_015BmpnWWr2aG9MyNokif9mE). Q04 vero 78,40 $, regia terza 8,95 $: B a 621,14 $. Riscritte senza le cifre vecchie M03-056 (titolo) e Q02b-045 (`come`): `coerenza-fatti` esce 0. 14 referti verdi con --finale. Mandato del CF in `CF.md`. Prossimo passo: il controllore finale.
- 4/12 16:45: controllore finale verde (20,79 $, `controllo-finale.json`); 8 voci portate nella forma riservata; carte delle domande in `carte-da-accodare.md` (coda piena). B a 656,01 $. La regista quarta passa la mano oltre i 250 mila token: `PASSAGGIO-4.md`.
- 4/12 16:55: regista B quinta (session_015BmpnZKmrVqy22un4Grw9D). Resoconto coi segnaposti riempiti (§6 controllo finale, §9 conto, riservate 34: macchina 17, mycity 12, N8N e SDG 5), carta #296 punto 10 con la scelta di Q02b, numeri dopo i doppioni in §7. Per decisione dell'AD la memoria non si scrive qui: il testo è in `memoria-da-scrivere.md`; la PR #1204 e l'archivio delle carte chiuse li porta l'AD; figlie e controllore non si archiviano. `si-capisce` verde, `coerenza-fatti` 0. Costo della quinta da rileggere a sessione chiusa.
- 4/12 16:56: cancello del lotto verde su 8862558 (typecheck del Pannello compreso), `coerenza-fatti` 0. Messaggio finale all'AD mandato. Il numero della voce chiusa legata alla riservata di M04 è uscito da quattro file: ora sta solo nelle chat di M04 e del controllore. La regia B si ferma qui; figlie e controllore restano aperti.
- 4/12 17:35: l'AD ha unito main, copiato la cartella della parte A dal ramo del sito e accodato le carte: #297-#302 (queste), #303 (controllo finale della parte A), #304 (falla di privacy, forma riservata). Nicola ha chiesto di unire la PR #1204; le risposte le darà con le riparazioni.
- 4/12 21:15: Nicola ha detto sì per scrivere i registri (carta #302). Il passaggio è in `PASSAGGIO-5.md`: l'AD apre la regista B sesta.
