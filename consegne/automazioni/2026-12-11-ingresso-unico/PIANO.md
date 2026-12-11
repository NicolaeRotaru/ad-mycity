---
tipo: quaderno-di-bordo
data: 2026-12-11 22:36
chi: AD
perche: Nicola, 11/12/2026, chat con l'AD: «sì, prepara l'ingresso unico, così come hai detto… così è sicuro che ogni cosa che cambia viene subito notata». Strategia del tetto approvata: «sì, va bene la strategia che tu hai capito».
---

# L'ingresso unico: il quaderno di bordo

In breve: tutti i pezzi sono fatti, e tre collaudi hanno trovato difetti che sono stati riparati.
Manca solo la scelta di Nicola su un quarto controllo stretto, poi l'unione.

## In parole semplici
Questo quaderno tiene lo stato di adesso dell'ingresso unico, pezzo per pezzo.
Ogni cambiamento passa dal giro della notizia. Per esempio, un flusso n8n in errore sveglia operatore-automazioni e chi ha una card su quel flusso.

## Cosa cambia per te
Niente finché non unisci. Anche dopo l'unione nulla parte da solo, finché non firmi.

## Cosa devi fare
Scegliere sul quarto controllo, poi unire, poi incollare il testo della routine.

## Cosa non ho verificato
Niente è provato sulla routine vera o su n8n vero.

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
| P6 | Parola troppo comune: se compare in più di 5 card o lavori, non fa legame. Le parole del fatto non sono mai comuni. L'ha trovato builder-automazioni a secco: «negozio» stava in 32 card su 100 e svegliava 17 senior | cervello/notizia.mjs | fatto. La quota «uno su cinque» è tolta dopo il secondo collaudo |
| G1 | La firma del segnale di n8n è l'elenco dei flussi rotti. Lo stesso guasto sveglia una volta, un flusso nuovo rotto sveglia subito. Le riprese a mano non contano | N8N, flusso 28c | fatto (AR-1501) |
| G2 | Un giro lasciato a metà si mette da parte con `notizia.mjs sospendi`. Il nome viene dalla notizia e non si sovrascrive mai. Il controllo sul ramo confronta per notizia | cervello/notizia.mjs | fatto (AR-1500, AR-1502, AR-1503) |
| C | Il costo: le istruzioni chiedono il conto dei senior prima di partire e ondate da 12. La card 338 ha il costo misurato | sveglia.ts, card 338, SPEC | fatto. AR-1504 resta aperta fino alla settimana a secco |
| T | Testo nuovo della routine «Compiti dell'Ufficio» | consegne/ad/2026-12-11-istruzioni-routine-compiti-ufficio.md | fatto, da incollare da Nicola |

## Scelte prese (non si rifanno)
- L'evento arriva a notizia.mjs in un file JSON scritto con Write, mai in un comando: i titoli vengono dai dati
  (iniezione nella shell della routine).
- I tetti della sveglia (2 l'ora, 7 in 24 ore) restano: contano i cambiamenti, non i senior. Un cambiamento
  scartato dal tetto non si perde: torna al giro dopo (il segnale si ripete, il lavoro resta nella casella).
- Il metro del verbale: un giro si misura con la regola del tetto che valeva quando è stato chiuso
  (scorciatoia 50). La regola si legge dal testo del fatto («senza limite» = legame vero).
- Pilota della sveglia: si aggiungono operatore-automazioni, per i flussi n8n, e release-manager, per il sito.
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
Primo collaudo: bocciato per G1, G2 e il costo.
Secondo collaudo: le riparazioni reggono. Bocciate solo le nove schede nuove, ora sistemate.
Radiografia delle righe toccate: un grave nato qui, riparato (AR-1507). I nove minori sono schede.
Terzo collaudo: bocciato per una mutazione che cercava una riga cambiata. Riparata con una riga.
È il terzo rosso: un quarto controllo stretto parte solo se Nicola scrive «continua».
Dopo l'unione Nicola incolla il testo della routine e crea la chiave «n8n - API (lettura)».
La sveglia vera resta ferma alla card 338.
Giro n-595fcae116 chiuso il 2026-12-11 alle 21:13, con quattro senior.
