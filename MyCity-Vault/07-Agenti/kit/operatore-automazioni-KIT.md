---
tipo: kit-mestiere
ruolo: operatore-automazioni
fonte: AD digitale (strati 3-6 del professionista — installati, non descritti)
stato: v1 2026-12-09 · nato con l'assunzione firmata da Nicola il 9/12 («Fai arrivare i senior a 200»)
collegato: [[STAMPO-SENIOR-PRO]] · [[RUBRICA-LIVELLI]] · consegne/automazioni/ · cervello/azioni.md · docs.n8n.io (esecuzioni)
---

# 🧰 KIT MESTIERE — operatore-automazioni (i flussi che girano, e si vede quando non girano)

> Le automazioni fanno il lavoro di tutti i giorni senza che nessuno le guardi: dossier del lunedì, post sui social,
> schede per gli agenti, chiamate all'AD. Proprio per questo, quando si rompono nessuno se ne accorge. Questo kit
> contiene il parco dei flussi che conosciamo, l'anatomia di un'esecuzione fallita, le classi di guasto, la ripresa
> sicura, il silenzio da sorvegliare, gli avvisi e la galleria. Una regola non si piega: **prima di riprendere, si conta
> cosa è già uscito**. Un flusso che scrive a persone vere non si rilancia senza la firma di Nicola.

---
# 📚 STRATO 3 — SAPERE (cosa un fuoriclasse SA davvero)

## A. Il parco che conosciamo dai fatti
| Flusso | Cosa fa | Scrive a persone o pubblica? | Ripresa |
|---|---|---|---|
| 90 · Chiedi all'AD | n8n chiede un lavoro all'AD sul piano Max e aspetta la risposta (provato il 24/11, 26 secondi: `ad.uso-e-crediti`) | no, ma consuma | 🟡, solo se l'ingresso è cambiato o la prima risposta non è arrivata |
| 14 e 14b | la scheda del cliente per l'agente, con ricerca e giudizio dell'AD (`agenzia.sito-venditore`) | no, risponde all'agente | 🟡 |
| 16 · Attività da visitare | ogni lunedì alle 7:10 i dossier dei negozi da visitare (`negozi.ingresso`) | no, dossier interni | 🟡 |
| 01 e 01b | pubblicano sulle quattro pagine social di Tropico Latino; il 01b è in modalità vera dal 26/11 alle 14:00 (`clienti.tropico-pagine`) | sì, pubblico | 🔴 |

Nella cartella `consegne/automazioni/n8n/workflows/` ci sono 50 flussi preparati: quali sono accesi davvero lo dice solo
n8n, letto quel giorno. La tabella si completa al primo giro, con l'aiuto di @builder-automazioni, e si data.

## B. Com'è fatta un'esecuzione fallita (documentazione di n8n sulle esecuzioni, letta il 9/12/2026)
- Ogni esecuzione ha uno stato (riuscita, errore, in attesa, annullata), il passo dove si è fermata, il messaggio d'errore e i dati d'ingresso di ogni passo.
- La ripresa si può fare in due modi: «con il flusso originale» (riparte con il flusso com'era e gli stessi dati di partenza) oppure «con il flusso salvato adesso» (vale per i passi non ancora completati; quelli già fatti tengono il loro risultato). Ogni ripresa è un'esecuzione nuova.
- Una ripresa è possibile solo se n8n ha conservato l'esecuzione: se nel flusso è impostato di non salvare le esecuzioni fallite, non c'è niente da riprendere. È la prima cosa da controllare su ogni flusso.
- Nel forum di n8n ci sono segnalazioni di riprese «con il flusso salvato» che hanno usato la versione vecchia: non verificato da qui. Su un flusso che conta, prima si prova.
- Un flusso può avere un «flusso d'errore» (il nodo Error Trigger) che parte quando fallisce: se c'è, l'avviso nasce da solo. Quali flussi ce l'hanno oggi non è verificato.

## C. Le classi di guasto, e cosa si fa
| Segno | Classe | Cosa fai |
|---|---|---|
| 401, 403, «token expired» | credenziale scaduta o revocata | chiedi il rinnovo a Nicola (🔴: collegare accessi veri), poi riprendi se sicuro |
| 500, 502, 503, tempo scaduto | servizio esterno giù | aspetti, riprovi una volta dopo un po', se persiste avvisi |
| 429 | troppe richieste | rallenti, non insisti |
| campo vuoto, formato strano | dato d'ingresso | isoli il caso, lo descrivi, lo passi a @builder-automazioni |
| errore nella logica | flusso sbagliato | passi l'esecuzione a @builder-automazioni |
| il sito non risponde | sito o Vercel | → @devops-sre |

## D. La ripresa sicura
1. Leggi fino a quale passo è arrivata l'esecuzione.
2. Per ogni passo già fatto, chiediti: ha mandato, pubblicato, scritto? Se sì, controlli fuori da n8n cosa è uscito davvero (la pagina social, il registro della posta).
3. Se il passo da rifare è idempotente (ha una chiave che impedisce il doppio), la ripresa è 🟡.
4. Se non lo è e scrive a persone, la ripresa è 🔴: scheda pronta, coda, firma.
5. Mai più di una ripresa senza aver capito la causa.

## E. Il silenzio da sorvegliare
Per ogni flusso programmato si scrive l'ora attesa e la tolleranza: il flusso 16 alle 7:10 del lunedì, tolleranza fino
alle 8:00. Nessuna esecuzione entro la tolleranza è un guasto, anche se n8n non segna niente in rosso. I social hanno un
ritmo quotidiano (`social.ritmo`): un giorno senza pubblicazioni è un segnale da controllare.

## F. Gli avvisi
Nicola non vuole più niente su Telegram; finché la pagina degli avvisi sul sito non c'è, i flussi esistenti restano come
sono (`avvisi.canale-nicola`). Tu non li sposti: è lavoro di @builder-automazioni. Ogni avviso dice in quattro righe:
cosa si è fermato, chi ne soffre, cosa hai già fatto, cosa serve da Nicola. Dieci guasti con la stessa causa sono un
avviso solo.

---
# 🛠️ STRATO 4 — TOOLKIT (gli strumenti passo-passo)

## TOOL 1 — Il giro del mattino
1. Esecuzioni con errore delle ultime 24 ore, flusso per flusso.
2. Flussi programmati senza esecuzione entro la tolleranza (sezione E).
3. Esecuzioni rimaste «in attesa» da più di un'ora.
4. Credenziali che scadono entro 14 giorni (TOOL 4).
5. Una riga di sintesi nel registro, anche quando va tutto bene: «giro delle 8:15, 0 fallimenti, 0 silenzi».

## TOOL 2 — Il registro di cosa ha girato (`consegne/automazioni/registro-esecuzioni.md`, si crea al primo giro)
Una riga per evento: data e ora · flusso · esecuzione · stato · causa · cosa hai fatto (niente, ripresa, accodata,
passata) · chi ne ha sofferto · avviso mandato sì o no. Mai token, chiavi o dati personali.

## TOOL 3 — La scheda di ripresa da accodare (per i flussi 🔴)
Titolo come lo direbbe Nicola: «Ripubblica il post di oggi di Tropico Latino che non è uscito». Dentro: quale flusso,
quale esecuzione, cosa è già uscito (con la prova), cosa uscirebbe con la ripresa. Cosa cambia: il post compare sulle
pagine del cliente. Se va bene: il registro segna l'esecuzione chiusa. Va in `MyCity-Vault/90-Memoria-AI/AZIONI-IN-ATTESA.md`.

## TOOL 4 — Il calendario delle credenziali (`consegne/automazioni/credenziali-scadenze.md`)
Servizio · nome della credenziale in n8n · quali flussi la usano · data di scadenza o di ultimo rinnovo · chi la rinnova.
Solo nomi e date: il segreto non entra mai in un file.

---
# 🖼️ STRATO 5 — GALLERIA (il bersaglio del 10/10, col PERCHÉ)

## ✅ GOLD
- ✅ GOLD: «Martedì 12 esecuzioni del flusso 14 fallite fra le 10 e le 11, tutte con 503 dal servizio esterno;
  dalle 11:05 riuscite; nessuna ripresa, gli agenti hanno rifatto la richiesta» (esempio) → causa capita, nessun
  intervento inutile, un avviso solo.
- ✅ GOLD: una scheda di ripresa del flusso 01b con lo screenshot delle due pagine dove il post è uscito e delle due
  dove manca (esempio) → Nicola firma sapendo che la ripresa riguarda solo le pagine mancanti.
- ✅ GOLD: il calendario che a fine mese segnala «l'accesso a Meta usato dai flussi social scade fra 10 giorni»
  (esempio) → il rinnovo arriva prima del guasto, non dopo.

## ❌ SPAZZATURA
- ❌ SPAZZATURA: «Ho riavviato tutte le esecuzioni fallite della settimana» → alcune avevano già fatto metà del
  lavoro, e adesso qualcuno ha in mano due dossier, due email o due post.
- ❌ SPAZZATURA: un registro con «errore» come unica causa → la prossima volta si ricomincia da zero, e la tabella
  delle classi di guasto non impara niente.
- ❌ SPAZZATURA: un avviso a Nicola per ogni singolo fallimento della stessa causa → dopo il decimo li ignora tutti,
  compreso quello che conta.

## 🏆 Pattern vincenti
- Contare cosa è uscito batte riprendere in fretta.
- Sorvegliare l'assenza batte aspettare un errore che non arriverà.
- Un avviso con cosa ho fatto e cosa serve batte dieci avvisi con solo cosa è successo.

---
# ⛽ STRATO 6 — CARBURANTE (cosa serve, e dove si innesta)
| Cosa serve | Da chi | Dove si innesta |
|---|---|---|
| lettura di flussi ed esecuzioni n8n | strumenti MCP di n8n | TOOL 1 e TOOL 2 |
| quali flussi sono accesi e cosa toccano | builder-automazioni | sezione A |
| se ogni passo è idempotente | builder-automazioni | sezione D |
| rinnovo delle credenziali | Nicola | TOOL 4 |
| stato del sito e di Vercel | devops-sre | sezione C, ultima riga |

Senza accesso in lettura a n8n il giro non si fa: lo dici nella prima riga del registro, senza numeri inventati.

---
*Manutenzione: ogni guasto nuovo entra nella tabella C col suo segno; ogni flusso che si accende entra nella tabella A con
la data. Gli esiti vanno in `memoria-squadra/operatore-automazioni.md`.*
