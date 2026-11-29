---
tipo: referto
data: 2026-11-28 13:23
fonte: AD digitale, su richiesta di Nicola in chat (28/11 verso le 13:10)
caso: «PROVA - Raquel Cafè», Piazza Duomo 23, Piacenza (mail di prova sdg.agenzia+raquel)
---

# Perché l'analisi non ha trovato il sito e i social della caffetteria di prova

> **In due righe.** Il sito del Raquel Cafè sta sulla sua scheda Google, che la macchina non legge apposta. Le altre tre strade sono andate a vuoto per buchi che si riparano gratis; la quinta aspetta le tue chiavi.

## In parole semplici

La caffetteria di prova è il Raquel Cafè, in Piazza Duomo 23. L'analisi della pagina del venditore l'ha fatta due volte stamattina, alle 10:02 e alle 10:04. Tutte e due le volte ha scritto «sito: nessuno», «Instagram: non trovato», «Facebook: non trovato».

Il sito non è sfuggito per un errore solo. L'analisi ha quattro modi per trovarlo, e per questa caffetteria sono andati a vuoto tutti e quattro. Il quinto modo, quello che lo troverebbe di sicuro, è spento.

Il posto dove il sito c'è di sicuro è la scheda Google del locale. È proprio il link che il venditore incolla. Ma oggi la macchina di quel link legge solo il nome e l'indirizzo, per le regole di Google che ci siamo dati il 26/11. Il riquadro Google «in diretta», che farebbe vedere il bottone del sito al venditore, è pronto ma spento: manca la chiave del browser.

## Cosa cambia per te

Oggi ogni attività che non sta su OpenStreetMap e non ha un sito facile da indovinare esce «senza sito». Questo succede anche quando il sito c'è. Due danni concreti. Per esempio, col Raquel:

- la scheda consiglia l'abbonamento sbagliato, perché la tabella del sito parte dal livello «medio per prudenza»;
- la bozza del sito nasce senza le informazioni vere del locale. Quella del Raquel, alle 13:05, scrive «Telefono, email e profili social: da confermare col titolare».

Lo stesso è successo alle 13:05 al Movida Cafè, il secondo bar di prova: sito e Instagram non trovati.

## Cosa devi fare

Tre cose, in ordine di importanza:

- **Dimmi l'indirizzo del sito del Raquel** (e il profilo Instagram, se lo conosci). Mi serve come prova: dato «Raquel Cafè», atteso «quel sito». La riparazione si collauda su quello.
- **Metti la chiave del browser di Google su Vercel**, progetto mycity, col nome `NEXT_PUBLIC_GOOGLE_MAPS_CHIAVE`, limitata al dominio. Il riquadro Google si accende da solo nella pagina del venditore: il bottone «Sito web» lo vede subito, a occhio. Il parere legale del 26/11 lo permette.
- **Scegli se parto con le riparazioni** qui sotto, alla voce «La proposta». Sono modifiche al sito e a n8n, su un ramo, con la richiesta di unione da firmare.

## Cosa non ho verificato

- **Il sito vero del Raquel non l'ho trovato nemmeno io.** Ho fatto 14 ricerche sul web, e nessuna su 14 mostra il sito: escono solo elenchi turistici (Wanderlog), un bar spagnolo omonimo e il Caffè di Piacenza al numero 8. Questo conferma la causa: i motori di ricerca non lo mostrano.
- Una sola guida di viaggio cita il profilo **@raquel_cafe23**. Non l'ho potuto aprire: da questa sessione Instagram, Google Maps e i siti dei locali sono chiusi dalla rete. Quindi non so se è il profilo giusto, né quale sito c'è scritto dentro.
- Non so se la rete della routine «Chiedi all'AD» è stata aperta dopo la proposta del 25/11. Le risposte dell'AD fanno pensare di no: lavora sugli estratti delle ricerche.

---

## Le cinque strade, una per una

| Strada | Cosa fa | Cosa è successo col Raquel |
|---|---|---|
| ① Il link di Google Maps | Legge nome, indirizzo e punto sulla mappa | Ha funzionato, ma il sito non lo legge apposta |
| ② OpenStreetMap | Cerca il locale e il suo sito scritto sulla mappa libera | Il locale non c'è: «OpenStreetMap non trova questo nome» |
| ③ Il sito indovinato | Prova 6 indirizzi: raquelcafe.it, raquelcafe.com, raquel-cafe.it e .com, raquelcafepiacenza.it e .com | Nessuno è il suo |
| ④ L'AD cerca sul web | Quattro ricerche estese, legge solo gli estratti | Solo Wanderlog e omonimi. Ha scartato i profili come «altre attività con nome simile» |
| ⑤ Le fonti ufficiali | Riquadro Google, Instagram con l'API di Meta, Google Places | Spente: nessuna chiave Google su Vercel, nessuna credenziale Google o Instagram attiva su n8n |

## Quattro buchi trovati nel codice

1. **Il sito indovinato prova poco e scarta troppo.** Prova solo 6 indirizzi. Non prova mai il nome da solo, per esempio raquel.it. Non prova le parole invertite, come caferaquel.it. Non prova il nome del profilo social. E se la pagina del sito scrive «Raquel Caffè», «Raquel – caffetteria», «Raquel Coffee» o solo «Raquel», la rifiuta anche se è quella giusta. Il motivo: «cafe» lo tratta come parola del nome, e «caffe» non contiene «cafe». L'ho provato col codice vero: «Raquel Cafè» passa, le altre quattro no.
2. **Un profilo trovato in un estratto non porta da nessuna parte.** Se l'AD vede «@raquel_cafe23», nessuno lo apre, nessuno chiede a Meta di confermarlo. Il profilo Instagram di un'azienda porta quasi sempre il sito nella biografia: è la strada più corta, ed è chiusa.
3. **Il flusso 14 non legge le pagine.** I flussi 12 e 26 hanno il passo «pagine da leggere»: l'AD scrive gli indirizzi trovati, n8n apre le pagine e segue i collegamenti. Il flusso 14, quello della pagina del venditore, non ce l'ha.
4. **Quello che trova l'AD non arriva al negozio iscritto.** Quando il venditore preme «Aggiungi attività», il sito entra nel negozio solo se l'ha aperto il programma all'inizio. Un sito trovato dall'AD resta nella scheda e non va avanti. Lo stesso vale per il profilo Instagram. Così, all'accettazione, l'analisi del flusso 16 riparte da zero: per il Raquel ha scritto «non disponibile» su Google, Instagram, Facebook e TikTok.

## La proposta

Prima le cose gratis e sicure, poi quelle che chiedono una tua scelta.

**A. Subito, gratis, nel sito (🟡, una richiesta di unione):**
- si chiude il buco 1: più indirizzi da provare, e cafè, caffè, caffetteria, coffee e bar contano come parole comuni;
- un campo facoltativo nella pagina del venditore, «Sito o Instagram, se li vedi sulla scheda Google». Costa al venditore dieci secondi. Il programma apre il sito e controlla che porti nome e città. Poi prende i profili collegati;
- il sito e i profili trovati dall'AD passano al negozio iscritto e al flusso 16.

**B. Nel flusso 14 di n8n (🟡, una richiesta di unione):**
- il passo «pagine da leggere» dei flussi 12 e 26, così n8n apre gli elenchi trovati dall'AD e segue i collegamenti verso sito e profili;
- l'AD scrive sempre i nomi dei profili che vede negli estratti, anche se dubbi, invece di scartarli. Il programma li controlla.

**C. Con una tua chiave.** Sono 🔴, perché toccano soldi o account:
- la chiave del browser di Google, già detta sopra;
- Instagram con l'API ufficiale di Meta: dato il nome del profilo, Meta conferma che esiste e dà il sito scritto nella biografia. L'hai approvata il 26/11; su n8n c'è una credenziale «Meta - System User», ma il pezzo del flusso 16 è spento.

**Fuori dalla proposta:** prendere il sito automaticamente da Google Places. Il parere legale del 26/11 dice che dei dati Google si può tenere solo l'identificativo del luogo. Prima di usarlo serve un nuovo parere di `legale-privacy`.

Le cinque domande di `CONTESTO_BUSINESS.md`: la proposta non tocca il negoziante né il cittadino. Rende vera la scheda che il venditore porta in negozio. Nessun paletto toccato.

## Cosa è stato fatto (aggiornato il 2026-11-28 16:25)

Nicola ha dato il via alle 13:24. La riparazione è nel sito, ramo `ccr-a62e06b9-vjlwcw` di mycity.

- **Il campo del venditore.** Sotto il link c'è «Sito o Instagram, se li vedi sulla scheda Google». Il sito si apre e vale se porta il nome del locale. Il profilo entra come trovato.
- **Il sito indovinato.** Prova fino a 12 indirizzi, anche il nome senza parole comuni e il nome del profilo. «Raquel Caffè» non si scarta più.
- **Quello che l'AD ha visto.** Il programma apre il sito che l'AD indica e fino a 3 pagine dei risultati. Da lì prende sito e profili col nome del locale. Facebook, Instagram, Google e i portali non si aprono mai, nemmeno dopo un rinvio.
- **Cosa entra nel negozio.** Entra solo ciò che è certo: copiato dal venditore, col nostro indirizzo, o dalla mappa libera. Un sito trovato solo dal nome resta nella scheda «da controllare». Quando il titolare dice sì, il venditore spunta «il sito è il loro?» e allora entra. Lo stesso vale per l'Instagram che va al flusso 16.
- **Un cambio rispetto alla proposta.** La lettura delle pagine sta nel sito e non in n8n: il flusso 14 per regola non chiama la rete.

Il collaudo ha fatto cinque giri. I primi tre hanno trovato omonimi, rinvii verso Facebook e nomi fatti di sole parole comuni. Il terzo rosso ha portato la scelta a Nicola, che l'ha lasciata all'AD: «restringi». L'ultimo giro regge.

---

## Dettagli tecnici

- Esecuzioni n8n del flusso «14 · Scheda per il venditore» (`2qD0vp0hWkUjEMNO`): 4893 (lavoro `c3cc0ffc-…`, 10:02), 4908 (lavoro `f10fcb2f-…`, 10:04), 5089 (bozza del sito, 13:05). Movida Cafè: 5082.
- Prima scheda del Raquel: `sito.misura = null`, avviso «OpenStreetMap non trova questo nome». Risposta dell'AD: `sito.url = null`, «livello medio per prudenza», Instagram e Facebook `non_trovato`.
- Negozio: `profiles.id = ffb27af9-ad17-42a5-8215-a7ad3dfe0224`, `store_customization.socials = null`. `analisi_negozi.canali` del 09:20 UTC: tutti `non_disponibile`, origine `n8n-16`.
- Codice: `mycity/lib/agenti/sito.ts` (`candidatiDominio`, `eIlSitoDi`, `GENERICHE`), `mycity/app/api/agente/analizza/route.ts`, `mycity/lib/agenti/aggiungi.ts:55-61` (il sito entra solo se `misura.aperto`), `mycity/app/api/agente/aggiungi/route.ts` (non rimisura il sito dell'AD; lo fa solo `app/api/agente/stato/route.ts:33`), `mycity/lib/agenti/compito.ts:23-39`.
- Prova della regola dei nomi (codice di `sito.ts` copiato e lanciato con Node 22): candidati `raquelcafe.it, raquelcafe.com, raquel-cafe.it, raquel-cafe.com, raquelcafepiacenza.it, raquelcafepiacenza.com`; `eIlSitoDi` vero per «Raquel Cafè» e «Raquel Café Piacenza», falso per «Raquel Caffè», «Raquel - caffetteria», «Raquel Coffee», «Raquel».
- Vercel, progetto mycity: nessuna variabile `NEXT_PUBLIC_GOOGLE_MAPS_CHIAVE` (componenti `components/agenti/GoogleInDiretta.tsx` e `components/seller/SchedaGoogleUfficiale.tsx` spenti). n8n: nessuna credenziale Google Places, TripAdvisor o DataForSEO.
- Unica fonte che cita @raquel_cafe23: airial.travel, pagina del Duomo di Piacenza, vista solo come estratto di ricerca.
