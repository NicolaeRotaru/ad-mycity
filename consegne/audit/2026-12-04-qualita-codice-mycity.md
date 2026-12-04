---
tipo: piano di lavoro sulla qualità del codice
data: 2026-12-04 16:24
repo: mycity (sola lettura, niente è stato cambiato)
fonte: consegne/radiografia/2026-12-04-quattro-repo, referti Q01, Q02, Q02b, Q03, Q03b e Q04
autore: regista B quarta (session_015BmpnWWr2aG9MyNokif9mE)
---
# Il codice del sito più leggero, più sicuro e più facile da leggere

## In parole semplici
Questo foglio serve a decidere in che ordine accorciare e pulire il codice del sito. Il 4 dicembre hai chiesto di guardarlo «da vero senior», solo analisi e niente modifiche. Sei sessioni hanno letto tutto il codice di mycity e hanno proposto 422 semplificazioni, cioè 422 modi di togliere, unire o spezzare righe.

Un esempio: la pagina della cassa è un pezzo unico da quasi duemila righe. Si può spezzare in pezzi piccoli coi loro nomi, e il pezzo principale scende sotto le 500 righe.

Lo stesso lavoro ha trovato anche 179 difetti veri: 11 su 179 sono gravi.

## Cosa cambia per te
Oggi niente: il sito non è stato toccato. Il piano dice cosa fare prima e cosa dopo, perché l'ordine conta più delle singole idee. Se si spezza la cassa prima di sistemare le prove, si rompono 52 prove che leggono il codice come testo invece di provarlo.

## Cosa devi fare
Firmare i lavori che toccano il database o che archiviano pezzi del sito: sono nella carta #296, pronta per la coda delle azioni. Il resto parte quando vuoi, una richiesta di unione alla volta.

## Cosa non ho verificato
Le righe «dopo» sono stime delle sessioni, non misure. Quando si spezza un file, molte righe si spostano in file nuovi: non spariscono. Nessuna semplificazione è stata provata davvero sul codice.

---

## Dettagli tecnici

### 1. I numeri
- **422 semplificazioni** su mycity: Q01 soldi e ordini 111, Q02 API 51, Q02b librerie 127, Q03 pagine 50, Q03b componenti 40, Q04 database, rilascio e prove 43.
- **Rischio:** 289 basso, 124 medio, 9 alto.
- **Righe, divise per tipo:**
  - 192 voci **tolgono** righe (doppioni, codice morto, cronache nei commenti, documenti): 56.267 righe. Di queste, 46.429 sono di Q04 e sono soprattutto da archiviare (131 mockup su 149, 17 documenti di storia, le prime 71 migrazioni). Nel codice vero se ne vanno circa 9.800.
  - 101 voci **spezzano** file lunghi: 31.094 righe che si spostano in file più piccoli, senza sparire.
  - 129 voci cambiano altro (tipi, prestazioni, affidabilità): 13.572 righe toccate.
- **Guadagni dichiarati** (una voce può averne più d'uno): leggibilità 315, affidabilità 167, prove 100, peso 120, prestazioni 63, sicurezza 56, tipi 37.
- **Difetti trovati lungo la strada:** 179 (11 gravi, 168 minori; 9 riservati). Sono nel resoconto `consegne/audit/2026-12-04-radiografia-quattro-repo.md` §3.

### 2. L'ordine dei lavori
Ogni passo è una richiesta di unione sola, con la suite intera verde prima e dopo. Mai due passi insieme.

**Passo 1. Prima i difetti veri.** Gli 11 gravi cambiano quello che vede il cliente o il negozio: Q01-098 il ritiro con la via vuota, Q01-105 lo storno cancellato dall'eco di Stripe, Q03b-001 il rimborso letto mille volte più piccolo, G01-029 «Contatta il negozio», più i 7 gravi di Q04. Si riparano con la skill `riparazione`, prima di ogni pulizia.

**Passo 2. La rete delle prove, prima di tagliare.** Molte prove leggono il codice come testo: 52 sulla cassa (Q01-112) e molte delle 54 sulla scheda prodotto (Q03-076). Spezzare quei file le farebbe cadere senza un difetto vero.
- Q04-056: riscrivere le prove che cercano frasi nel sorgente montando la pagina (10.239 righe toccate). Per ogni file, rifare la mutazione che la vecchia prova lasciava passare.
- Q04-067: un solo finto condiviso per registro, autenticazione, Stripe e posta, oggi riscritto a mano in centinaia di file (da 4.310 a circa 1.300 righe).
- Q04-050, Q04-051, Q04-062, Q04-070, Q04-071: le cinque prove che oggi non possono diventare rosse.
- Q02-071 passo 1: l'aiutante di prova `finto-accesso`, che 505 file oggi scrivono a mano.

**Passo 3. Togliere, a rischio basso.** 154 voci su 192 di quelle che tolgono sono a rischio basso.
- Le cronache datate nei commenti: Q02-046 (1.978 righe in un quarto del lotto delle API), Q01-137 (1.410 righe), Q02b-045 (commenti che dicono il contrario del codice).
- I doppioni: 53 in Q02b, 42 in Q01, 22 in Q02.
- Il codice morto e i file orfani di Q02b e Q03b.
- Da archiviare, mai cancellare: Q04-007 i mockup, Q04-008 i documenti di storia, Storybook. Vogliono la tua firma (#296).

**Passo 4. Una forma sola per le rotte.** Q02-074 un solo messaggio per «non riesco a leggere la richiesta» (oggi 14 frasi diverse). Poi Q02-071: accesso, freno, lettura del corpo e controllo dell'IA dichiarati in un posto solo, in sei passi. L'ultimo chiude per costruzione un difetto aperto sulla provenienza. Q02-076 sposta, rotta per rotta, l'accesso al database dal permesso che scavalca le regole al permesso dell'utente; ogni rotta spostata ha la sua prova sul database locale.

**Passo 5. Spezzare i file giganti, uno per richiesta.**
| Voce | File | Righe oggi → dopo | Rischio | La prova che regge |
|---|---|---|---|---|
| Q01-014 | il pagamento con carta | 1.291 → 280 | medio | 45 file di prova; la carta è spenta, il rischio sul cliente è nullo |
| Q03-076 | la scheda prodotto | 1.833 → 260 | medio | 54 prove, dopo il passo 2 |
| Q03-025 | la pagina utenti dell'admin | 1.724 → 330 | medio | funzioni già pure, si spostano senza cambiarle |
| Q03b-031 | il modulo prodotto del venditore | 1.734 → 350 | medio | i test su scorta, consegna veloce, allergeni, recesso |
| Q02b-151 | il portiere (middleware) | 856 → 320 | medio | le prove di decisione del portiere, più prove nuove |
| Q03-006 | i pagamenti ai negozi | 914 → 170 | basso | 10 test già presenti sulla pagina |
| Q01-112 | la pagina della cassa | 1.967 → 450 | alto | ultima, dopo Q01-111, Q01-113, Q01-114, Q01-115 e Q01-116 |

**Passo 6. I soldi e il database, per ultimi e con la firma.** Sono i 9 a rischio alto, tutti nei flussi che incassano.
- Q01-094 la difesa dal doppio ordine diventa un modulo (707 → 150 righe; 31 file di prova).
- Q01-095 e Q01-097 gli ordini del carrello creati tutti insieme o nessuno: una funzione nuova del database, cioè una migrazione.
- Q01-133 il rimborso diviso nelle sue fasi, con l'ordine delle scritture identico (77 file di prova).
- Q01-128 un solo modo di stornare su Stripe, col totale prenotato prima di chiamarla.
- Q01-028 lo spostamento del carrello della consegna veloce, da otto mestieri a un regista corto.
- Q02-027 la chiusura di un reclamo in sei pezzi coi nomi.
- Q04-042 la base unica delle prime 71 migrazioni: provato che lo schema ricostruito è identico. Serve una riga nel registro delle migrazioni della produzione.
- Q04-019 la fotografia generata dello schema, controllata dalla CI.

### 3. Le firme che servono (carta #296, in `consegne/radiografia/2026-12-04-quattro-repo/carte-da-accodare.md`)
Le migrazioni applicate in produzione (Q01, per togliere i ripieghi) · lo sconto del ritiro, che vale sempre zero · le due funzioni nuove del database · la base unica delle migrazioni · Storybook · l'archivio di documenti e mockup · il listino dell'agenzia in una casa sola · il nome delle migrazioni dopo la 999zo · la lingua del sito · la carta che si riaccende solo dopo aver sistemato il suo percorso (Q02b, voce già aperta nel registro del sito).

### 4. Cosa non è stato guardato
Il sito vero e il database vero: le sessioni hanno letto la copia del codice e ricostruito il database da zero su un Postgres locale. Le prestazioni sono lette dal codice, non misurate col traffico vero.
