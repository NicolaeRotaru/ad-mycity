---
tipo: quaderno-di-bordo
data: 2026-12-11 21:58
chi: AD
perche: Nicola, 11/12/2026, chat con l'AD: «sì, prepara l'ingresso unico, così come hai detto… così è sicuro che ogni cosa che cambia viene subito notata». Strategia del tetto approvata: «sì, va bene la strategia che tu hai capito».
---

# L'ingresso unico — quaderno di bordo (solo lo stato di adesso)

## La regola di Nicola
Qualunque cosa cambi (registro dei fatti, dati del marketplace, n8n, il sito), l'AD la vede e mette al lavoro
TUTTI i senior che c'entrano. Legame vero (responsabile, card o lavoro in sospeso) = sempre, senza limite.
Solo una parola nel kit, nel quaderno o nel mansionario, o un contributo scelto dall'AD = fino a 8 (oltre, firma).

## I pezzi
| # | Pezzo | Dove | Stato |
|---|---|---|---|
| P1 | Tetto nuovo: obbligatori senza limite, facoltativi fino a 8 | cervello/notizia.mjs + registro `squadra.tetto-notizia` | fatto 11/12 20:33 (fatto registrato, giro n-595fcae116 aperto) |
| P2 | Notizie senza fatto: `piano --evento <file.json>` | cervello/notizia.mjs | fatto |
| P3 | La sveglia passa dalla notizia (il padrone è il responsabile dell'evento) | pannello/src/lib/ufficio/sveglia.ts | fatto |
| P3b | Niente risvegli a catena: lavori e passaggi scritti durante una sveglia non svegliano (AR-1443, AR-1444) | caccia.ts + sveglia.ts | fatto, mutazioni in cervello/mutanti.json |
| P4 | n8n dalla stessa porta: il 28c legge i flussi falliti con la chiave «n8n - API (lettura)» | N8N/flussi/28c-sveglia-senior | fatto (N8N 2d0b74a) |
| P5 | Il sito dalla stessa porta: le richieste unite su mycity diventano un segnale per release-manager | route sveglia + GitHub del Pannello | fatto |
| P6 | Parola troppo comune: più di 5 card o lavori (soglia assoluta) → non fa legame; le parole del fatto e le sue frasi-caccia non sono mai comuni (trovato a secco da builder-automazioni: «negozio» 32 card su 100, 17 senior per un ordine fermo) | cervello/notizia.mjs `paroleDelLegame`, `paroleSicure` | fatto; quota «uno su cinque» tolta dopo il secondo collaudo |
| G1 | La firma del segnale di n8n è l'elenco dei flussi rotti (non l'id dell'esecuzione): lo stesso guasto sveglia una volta, un flusso nuovo rotto sveglia subito; le riprese a mano non sono segnali | N8N/flussi/28c-sveglia-senior/codice/prepara-sveglia.js | fatto (N8N 3f016cc, prezzo della ricaduta in LEGGIMI 3367b0f) — AR-1453 |
| G2 | Un giro lasciato a metà si mette da parte con `notizia.mjs sospendi`: nome dalla notizia, mai sovrascritto, risposte unite senior per senior; `controlla --dal-ramo` confronta per notizia | cervello/notizia.mjs | fatto (e97c1df, minori a5206bbd3) — AR-1452, AR-1454, AR-1455 |
| C | Costo e istruzioni: conto dei senior prima di partire, ondate da 12, risposte con Write, `--mancati`; card 338 col costo misurato | sveglia.ts ISTRUZIONI_SVEGLIA, AZIONI-IN-ATTESA #338, SPEC | fatto; AR-1456 resta aperta finché la settimana a secco non misura il vero |
| T | Testo nuovo della routine «Compiti dell'Ufficio» | consegne/ad/2026-12-11-istruzioni-routine-compiti-ufficio.md | fatto, da incollare da Nicola |

## Scelte prese (non si rifanno)
- L'evento arriva a notizia.mjs in un file JSON scritto con Write, mai in un comando: i titoli vengono dai dati
  (iniezione nella shell della routine).
- I tetti della sveglia (2 l'ora, 7 in 24 ore) restano: contano i cambiamenti, non i senior. Un cambiamento
  scartato dal tetto non si perde: torna al giro dopo (il segnale si ripete, il lavoro resta nella casella).
- Il metro del verbale: un giro si misura con la regola del tetto che valeva quando è stato chiuso
  (scorciatoia 50). La regola si legge dal testo del fatto («senza limite» = legame vero).
- Pilota della sveglia: + operatore-automazioni (P4) e release-manager (P5).
- Tutto nasce spento: niente si carica su n8n senza la firma sulla card 338.
- Le sveglie aprono il giro con la regola approvata (legame vero + fino a 8 facoltativi). Il costo sale da 1 a
  circa 2-10 senior per sveglia: si dice a Nicola prima del «vero», con l'opzione di svegliare solo i legami veri
  (`--solo-obbligatori`). In prova non si spende niente.
- Il «senza limite» firmato da Nicola vale anche oltre la regola ⑱: niente permesso, ma preventivo nel messaggio e
  ondate di 12.

## Comandi
- prove notizia: `node --test cervello/test/giro-della-notizia.test.mjs`
- prove sveglia/caccia: `node --import ./cervello/test/hook-ts.mjs --test pannello/src/lib/ufficio-sveglia.test.mts pannello/src/lib/ufficio-caccia.test.mts`
- rotta: `node --test cervello/test/porte-n8n-dell-ufficio.test.mjs`
- registro sveglie: `node cervello/sveglie-senior.mjs --scrivi` poi `--check`
- N8N: `node --test flussi/test/28c-sveglia-senior.test.mjs`

## Prossimo passo
Collaudi: il primo (lente A tech, lente B qa su 2fd8c19 e N8N 2d0b74a) ha bocciato per G1, G2 e il costo; il secondo
(tech, su e97c1df) ha confermato le riparazioni e bocciato solo le nove schede nuove (tre guardiani rossi); riparate in
887d7f5 e a5206bb. Terzo collaudo stretto (qa, lente B) su a5206bb: 2026-12-11 21:51. Poi radiografia del perimetro,
cancello intero, richieste di unione in ad-mycity e N8N. Dopo l'unione: Nicola incolla il testo della routine e crea la
chiave «n8n - API (lettura)»; la sveglia vera resta ferma alla card 338.
Giro n-595fcae116 chiuso il 2026-12-11 21:13 con quattro senior.
