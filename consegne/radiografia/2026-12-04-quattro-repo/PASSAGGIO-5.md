---
tipo: passaggio della regia
data: 2026-12-04 21:15
radiografia: consegne/radiografia/2026-12-04-quattro-repo
da: l'AD (session_015BmpnW4QoDwhmAxcHqAVrd), per la regista B sesta
---
# Passaggio 5 della regia B: Nicola ha detto sì, si scrivono i registri

**In breve.** Prima si scrive il cantiere della macchina, subito. Il registro del sito si scrive dopo il controllo finale della parte A.

## In parole semplici
Nicola ha detto sì: i difetti trovati dalla radiografia si scrivono nei registri. Il 4/12 alle 21:10 ha scritto all'AD: «sì per scrivere i difetti trovati, via al controllo finale». Qui sotto c'è il lavoro della regista B sesta.

## Cosa cambia per te
Per esempio, il cantiere della macchina prende 239 voci nuove a partire da AR-1198. Il registro del sito le prende dopo il controllo finale della parte A.

## Cosa devi fare
Niente, Nicola. Il lavoro lo fanno due registe, e l'esito arriva all'AD.

## Cosa non ho verificato
Se i numeri di `registri-a-vuoto.json` sono ancora giusti: li ha scritti la regista B quinta alle 16:58, prima che main cambiasse.

Le carte sono la #302, per i registri, e la #303, per il controllo finale della parte A. La PR #1204 con questa cartella è unita in main. La regista B quinta è a 270 mila token, sopra i 250 mila della regola 5 della skill: per questo ne serve una nuova.

## I passi

1. **Il cantiere della macchina, subito.** Parti da `registri-a-vuoto.json` (scritto a vuoto alle 16:58, coi doppioni decisi dal controllore in `controllo-finale.json`) e dai referti in `referti/`. Segui le regole della skill `cantiere` per la forma delle voci, poi `node cervello/cantiere-integrita.mjs` verde.
   - 36 chiusure di voci non più vere. Ogni chiusura deve avere una prova che può fallire: il cancello del lotto boccia una voce chiusa senza.
   - 9 riaperture, più la riapertura riservata indicata da M04-004. Il numero della voce sta solo nella chat di M04 (`session_015BmpnVNtGP3ogVzAQ25Jjb`): leggilo con `list_events`, e non scriverne il perché.
   - Le voci nuove dopo i doppioni sono 239, a partire da AR-1198. Le riservate si scrivono solo nella forma `TITOLO_RISERVATO` di `cervello/riparazione-sessioni.mjs`.
   - 16 voci aperte fra le ricontrollate sono falle: passano alla forma riservata.
   - M05-002 non entra come voce nuova: va unita ad AR-895 come prova più forte.
   - La voce di M05 su `ads-performance` va riletta col fatto nuovo: il 3/12 alle 23:48 Nicola ha deciso 100 € di sponsorizzazioni per la campagna dei negozianti. La nota è nel referto.
   - 25 coppie simili da guardare mentre scrivi: lo dice `registri-a-vuoto.json`.
   - L'asticella: ogni grave o bloccante nuovo nasce con una prova che gira, oppure con `verifica: {tipo: "umano"}`. Mai una parola da cercare in un file.
2. **Il registro del sito, dopo la regista A terza.** Lei fa il controllo finale della parte A e il suo `applica`. Poi ti scrive che il registro è libero. A quel punto:
   - Scrivi le voci del sito trovate dalle sessioni Q. Sono 178 dopo i doppioni, più 3 riaperture e 12 riservate.
   - Confronta una per una le 69 che toccano lo stesso file di una voce già aperta.
   - Confrontale anche con le voci nuove appena scritte dalla parte A. Fra le due parti non ci devono essere doppioni.
   - Q03b-001 entra con un rimando alle due voci della stessa causa.
   - Poi il grezzo, e `node cervello/radiografia-marketplace-digest.mjs` una volta sola per tutte e due le parti. Conta le voci prima e dopo.
3. **N8N e SDG** non hanno un registro: restano nel resoconto e in `LAVORO-APERTO.md`.
4. **La chiusura:** la memoria (`STATO.md`, `LAVORO-APERTO.md`, `DECISIONI.md`, l'ESITO con `node cervello/chiusura-loop.mjs registra …`), `node cervello/coerenza-fatti.mjs` a 0, `node cervello/cancello-lotto.mjs` in sottofondo (i file di `auto-coscienza/` che riscrive non si committano), la PR in bozza. **Mai unire.** Il messaggio finale all'AD con «Il punto adesso».

## Regole

- **La quota della settimana è in avviso** (`allowed_warning`, si azzera fra circa 5 giorni). Pochi aiutanti e nessun giro a vuoto. Se questa fase supera 40 $, fermati e avvisa l'AD.
- **Le falle.** I dettagli stanno solo nelle chat delle figlie. Mai nei file, nei commit o nei messaggi.
- **Il mondo vero.** Nessuna scrittura su database, Vercel, Stripe, n8n, Telegram, Drive o Resend. I registri sono file di questa repo.
- **Le figlie** della radiografia restano aperte: non archiviarle, lo decide Nicola.
