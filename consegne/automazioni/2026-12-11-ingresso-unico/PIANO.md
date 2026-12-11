---
tipo: quaderno-di-bordo
data: 2026-12-11 16:40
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
| P1 | Tetto nuovo: obbligatori senza limite, facoltativi fino a 8 | cervello/notizia.mjs + registro `squadra.tetto-notizia` | da fare |
| P2 | Notizie senza fatto: `piano --evento <file.json>` | cervello/notizia.mjs | da fare |
| P3 | La sveglia passa dalla notizia (il padrone è il responsabile dell'evento) | pannello/src/lib/ufficio/sveglia.ts | da fare |
| P3b | Niente risvegli a catena: lavori e passaggi scritti durante una sveglia non svegliano (AR-1443, AR-1444) | caccia.ts + sveglia.ts | da fare |
| P4 | n8n dalla stessa porta: il 28c legge i flussi falliti con la chiave «n8n - API (lettura)» | N8N/flussi/28c-sveglia-senior | da fare |
| P5 | Il sito dalla stessa porta: le richieste unite su mycity diventano un segnale per release-manager | route sveglia + GitHub del Pannello | da fare |
| T | Testo nuovo della routine «Compiti dell'Ufficio» | consegne/ad/2026-12-11-istruzioni-routine-compiti-ufficio.md | da fare |

## Scelte prese (non si rifanno)
- L'evento arriva a notizia.mjs in un file JSON scritto con Write, mai in un comando: i titoli vengono dai dati
  (iniezione nella shell della routine).
- I tetti della sveglia (2 l'ora, 7 in 24 ore) restano: contano i cambiamenti, non i senior. Un cambiamento
  scartato dal tetto non si perde: torna al giro dopo (il segnale si ripete, il lavoro resta nella casella).
- Il metro del verbale: un giro si misura con la regola del tetto che valeva quando è stato chiuso
  (scorciatoia 50). La regola si legge dal testo del fatto («senza limite» = legame vero).
- Pilota della sveglia: + operatore-automazioni (P4) e release-manager (P5).
- Tutto nasce spento: niente si carica su n8n senza la firma sulla card 338.

## Comandi
- prove notizia: `node --test cervello/test/giro-della-notizia.test.mjs`
- prove sveglia/caccia: `node --import ./cervello/test/hook-ts.mjs --test pannello/src/lib/ufficio-sveglia.test.mts pannello/src/lib/ufficio-caccia.test.mts`
- rotta: `node --test cervello/test/porte-n8n-dell-ufficio.test.mjs`
- registro sveglie: `node cervello/sveglie-senior.mjs --scrivi` poi `--check`
- N8N: `node --test flussi/test/28c-sveglia-senior.test.mjs`

## Prossimo passo
P1 e P2 in notizia.mjs, con le prove rosse prima della cura.
