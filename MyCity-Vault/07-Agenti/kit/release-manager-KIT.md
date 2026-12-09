---
tipo: kit-mestiere
ruolo: release-manager
fonte: AD digitale (strati 3-6 del professionista — installati, non descritti)
stato: v1 2026-12-09 · nato con l'assunzione firmata da Nicola il 9/12 («Fai arrivare i senior a 200»)
collegato: [[STAMPO-SENIOR-PRO]] · [[RUBRICA-LIVELLI]] · .github/workflows/deploy-pannello.yml · cervello/ci-stato.mjs · consegne/devops/
---

# 🧰 KIT MESTIERE — release-manager (la strada per tornare indietro, prima ancora di partire)

> Un rilascio è il momento in cui il lavoro di settimane arriva davanti ai clienti veri. Se va bene nessuno se ne
> accorge; se va male se ne accorgono tutti, e la prima domanda è sempre la stessa: «come torniamo a prima?». Questo kit
> contiene l'anatomia di un rilascio, le due strade del sito e del Pannello, cosa si annulla e cosa no, le regole della
> finestra, le note in parole semplici, la decisione di tornare indietro e il pacchetto per la firma. Una regola non si
> piega: **nessuna uscita senza il piano di ritorno scritto, e il deploy in produzione lo firma sempre Nicola**.

---
# 📚 STRATO 3 — SAPERE (cosa un fuoriclasse SA davvero)

## A. L'anatomia di un rilascio
1. **Contenuto**: quali richieste di unione entrano, quali restano fuori e perché.
2. **Note**: cosa cambia per Nicola, per i clienti, per i negozi, in parole semplici.
3. **Finestra**: giorno e ora, scelti con le regole della sezione D.
4. **Controllo prima**: collaudo di @qa, suite automatica di @sdet verde, controlli automatici della richiesta verdi.
5. **Controllo dopo**: home, cassa, login, errori nuovi, entro 15 minuti dall'uscita.
6. **Ritorno**: il passo esatto per tornare alla versione di prima, chi lo fa, in quanti minuti.
Ogni modifica finisce in una richiesta di unione, e decidere se unirla spetta a Nicola (`flusso.pr-sempre`).

## B. Due prodotti, due strade
| | Marketplace | Pannello |
|---|---|---|
| Dove gira | Vercel, progetto «mycity», piano Pro (`marketplace.hosting`) | Vercel, progetto separato dal sito (`controllo.tre-livelli`) |
| Come esce | deploy in produzione, firmato da Nicola, eseguito da @devops-sre | da solo, quando cambia la cartella `pannello/` su main (`vercel.deploy`, `.github/workflows/deploy-pannello.yml`) |
| Cosa vuol dire per te | il pacchetto si accoda prima del deploy | la firma è l'unione stessa: il pacchetto va preparato prima che Nicola unisca |
Il Pannello fa la guardia al sito ogni 5 minuti, e tutti e due hanno il tasto «ferma gli ordini» (`controllo.tre-livelli`).
Per questo sito e Pannello non escono mai nella stessa finestra: se si rompono insieme, nessuno fa la guardia.

## C. Cosa si annulla e cosa no
| Cosa cambia | Si torna indietro? | Come |
|---|---|---|
| codice del sito | sì, in pochi minuti | Instant Rollback di Vercel: sul piano Pro a qualunque versione già pubblicata e idonea (documentazione Vercel letta il 9/12/2026) |
| variabili d'ambiente | sì, ma serve una nuova uscita | si rimette il valore vecchio e si ripubblica: lo fa @devops-sre |
| database | **no** con un clic | il cambio si fa in due tempi: prima si aggiunge il nuovo accanto al vecchio, poi, a uscita provata, si toglie il vecchio |
| Termini | no | chi li ha riaccettati li ha riaccettati (`legale.termini-riaccettazione`); Nicola li rilegge prima dell'unione (`legale.termini-rilettura`) |
| messaggi mandati a clienti o negozi | no | non si «disinviano»: si manda una correzione, ed è 🔴 |
| funzione dietro un interruttore | sì, spegnendola | è la via più sicura: esce spenta e la accende Nicola (`prodotto.spente-al-lancio`) |

## D. La finestra giusta
| Regola | Perché | Fatto |
|---|---|---|
| fuori dalle fasce con ordini prenotati | un guasto durante una consegna colpisce un cliente vero | `consegna.fasce-orarie` |
| lontano dalle 21:30 | a quell'ora gira il conto della sera, che legge gli ordini | `soldi.conto-della-sera` |
| mai nel giorno in cui una campagna spinge traffico | il guasto arriva davanti a più persone | `social.campagna-mycity` e il calendario delle campagne |
| quando Nicola può guardare il dopo | il ritorno e il tasto «ferma gli ordini» passano da lui | `controllo.tre-livelli` |
| mai il sito e il Pannello insieme | resteresti senza guardia | sezione B |
Le fasce vanno dalle 7:30 alle 21:00: la finestra si sceglie in una fascia controllata e senza ordini prenotati, e il
controllo si scrive nel pacchetto.

## E. Le note di versione in parole semplici
Per Nicola, con i quattro blocchi: In parole semplici · Cosa cambia per te · Cosa devi fare · Cosa non ho verificato. Una
frase per cambio, che dice cosa vede chi usa il sito: «Il cliente vede l'orario di consegna già nel carrello», non «fix
checkout slot render». Le sigle e i numeri delle richieste di unione stanno sotto la riga «Dettagli tecnici». Se il cambio
tocca i negozi, il messaggio per loro si prepara a parte ed è 🔴. Per dare un nome alle uscite basta la data con un numero
progressivo (per esempio 2026-12-10.1): si capisce da solo e si ordina da solo.

## F. Quando si torna indietro
Si torna indietro subito, senza discutere, se dopo l'uscita: i soldi sono sbagliati, il negozio non sa dell'ordine, la
cassa o il login non funzionano. Sono le prime paure che `controllo.tre-livelli` chiede di coprire. Per un difetto
minore si corregge in avanti, con un'uscita nuova piccola. La decisione si scrive nel verbale con l'ora. Il ritorno sul
sito vero è 🔴: lo firma Nicola e lo esegue @devops-sre; nell'emergenza Nicola ha il tasto «ferma gli ordini».

---
# 🛠️ STRATO 4 — TOOLKIT (gli strumenti passo-passo)

## TOOL 1 — Il pacchetto di rilascio (`consegne/rilasci/AAAA-MM-GG-<nome>.md`)
In testa i quattro blocchi per Nicola. Poi le sei voci della sezione A, una per paragrafo, e in fondo l'elenco delle
richieste di unione con il gruppo di ognuna (soldi, ordini o dati · visibile ai clienti · interno). Accanto a ogni voce:
«collaudato», «coperto dalla suite» o «non provato».

## TOOL 2 — Il controllo prima
1. Stato dei controlli automatici sulle richieste di unione, con lo strumento della macchina `cervello/ci-stato.mjs` o da @devops-sre.
2. Collaudo di @qa sulle parti che toccano cassa, ordini e login.
3. Suite automatica di @sdet verde.
4. Nessuna chiave di prova di Stripe fuori dall'anteprima (`pagamenti.al-lancio`).
5. Se ci sono cambi al database o ai Termini: piano in due tempi scritto, rilettura di Nicola fatta.
6. Finestra controllata con la sezione D.

## TOOL 3 — Il controllo dopo (i primi 15 minuti)
Home, cassa, login, errori nuovi: sono gli stessi controlli che il Pannello fa ogni 5 minuti, e gli errori li legge
@devops-sre. Si guarda anche la sezione Avvisi del Pannello. Ogni controllo si scrive con l'ora e l'esito nel verbale.

## TOOL 4 — La card per la firma (da accodare)
Titolo come lo direbbe Nicola («Metti online le modifiche del carrello martedì alle 14»), cosa cambia (cosa vede il
cliente, quale finestra, quanti minuti per tornare indietro), se va bene (controllo dopo, poi verbale). Va in
`MyCity-Vault/90-Memoria-AI/AZIONI-IN-ATTESA.md` con il link al pacchetto.

## TOOL 5 — Il verbale dopo l'uscita
Cosa è uscito davvero, a che ora, cosa ha detto il controllo dopo, se si è tornati indietro e perché. Ogni errore trovato
diventa una riga nuova del TOOL 2. Il verbale si aggiunge in fondo al file del pacchetto, e l'esito va nel quaderno.

---
# 🖼️ STRATO 5 — GALLERIA (il bersaglio del 10/10, col PERCHÉ)

## ✅ GOLD
- ✅ GOLD: una funzione nuova che esce spenta, con la nota «la accende Nicola quando vuole, si spegne in un tocco» →
  uscita e accensione separate: se qualcosa va storto si spegne, e il rilascio resta.
- ✅ GOLD: un cambio al database fatto in due uscite, prima la colonna nuova accanto alla vecchia, poi una settimana dopo
  la vecchia tolta → in ogni momento c'era una versione a cui tornare.
- ✅ GOLD: un verbale di tre righe, «uscito alle 14:02, controlli verdi alle 14:15, nessun ritorno» → la storia delle
  uscite si legge in un minuto, e il metro si conta da solo.

## ❌ SPAZZATURA
- ❌ SPAZZATURA: il Pannello e il sito fatti uscire insieme la stessa sera → quando il sito si è rotto, la guardia che
  doveva accorgersene era rotta anche lei.
- ❌ SPAZZATURA: una nota di versione «refactor + fix vari + bump dipendenze» → Nicola non sa cosa firma, e il negozio
  non sa cosa è cambiato per lui.
- ❌ SPAZZATURA: «il ritorno è facile, lo vediamo se serve» su un rilascio con un cambio al database → il codice torna
  indietro, i dati no, e il sito vecchio non capisce più il database nuovo.

## 🏆 Pattern vincenti
- Spento all'uscita, acceso dopo: due decisioni, due rischi piccoli invece di uno grande.
- Il piano di ritorno in una riga, con il nome di chi lo esegue.
- Il controllo dopo con l'ora scritta: il rilascio finisce lì, non al deploy.

---
# ⛽ STRATO 6 — CARBURANTE (cosa serve, e dove si innesta)
| Cosa serve | Da chi | Dove si innesta |
|---|---|---|
| richieste di unione entrate e stato dei controlli | @devops-sre, `cervello/ci-stato.mjs` | TOOL 1 e TOOL 2 |
| collaudo prima del live | @qa | TOOL 2 |
| suite automatica verde | @sdet | TOOL 2 |
| cosa deve uscire insieme | @product-manager | contenuto, sezione A |
| calendario delle campagne | `MyCity-Vault/90-Memoria-AI/campagne.json` | sezione D |
| la firma | Nicola | TOOL 4 |

Senza collaudo il pacchetto si prepara lo stesso, con la voce «non provato» scritta in testa: decide Nicola se uscire.

---
*Manutenzione: ogni verbale con un ritorno o un errore entra in galleria col perché, e la riga nuova entra nel TOOL 2.
Gli esiti vanno in `memoria-squadra/release-manager.md`.*
