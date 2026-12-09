---
tipo: kit-mestiere
ruolo: compliance-dsa
fonte: AD digitale (strati 3-6 del professionista — installati, non descritti)
stato: v1 2026-12-09 · nato con l'assunzione firmata da Nicola il 9/12 («Fai arrivare i senior a 200»)
collegato: [[STAMPO-SENIOR-PRO]] · [[RUBRICA-LIVELLI]] · consegne/legale/termini-prossima-versione.md · trust-safety · kyc-aml · tutela-consumatori
---

# 🧰 KIT MESTIERE — compliance-dsa (gli obblighi europei giusti per un marketplace piccolo)

> Il regolamento europeo sui servizi digitali (DSA, Regolamento UE 2022/2065) vale da Amazon al sito di quartiere, e
> per questo è a strati: più sei grande, più obblighi hai. Questo kit contiene gli strati, la verifica della taglia, la
> tabella degli articoli che ci toccano comunque, la scheda obbligo-prova-proprietario e i modelli di motivazione e di
> segnalazione. Una regola non si piega: **nessun obbligo si dichiara «coperto» senza una prova nel sito, e nessun
> obbligo si dichiara «non ci tocca» senza l'articolo che lo dice.**
>
> Nota sulle fonti (9/12/2026): la mappa viene da commenti italiani autorevoli (Unioncamere, AGCOM, Commissione) e
> dalla conoscenza del testo. EUR-Lex non era raggiungibile da qui: prima di mettere un numero di articolo in un
> documento esterno, rileggilo sul testo ufficiale.

---
# 📚 STRATO 3 — SAPERE (cosa un fuoriclasse SA davvero)

## A. Gli strati, e dove sta MyCity
| Strato | Chi è | In MyCity |
|---|---|---|
| intermediario | trasmette o memorizza informazioni di altri | tutto il sito |
| hosting | memorizza contenuti dati dagli utenti | schede, foto e vetrine dei negozi |
| piattaforma online | memorizza e diffonde al pubblico | il marketplace aperto ai cittadini |
| marketplace | fa concludere contratti a distanza fra consumatori e venditori | carrello e ordine |
| piattaforma molto grande | oltre 45 milioni di utenti attivi al mese nell'UE | non noi |

## B. La taglia decide
- **Micro impresa:** meno di 10 persone e fatturato o bilancio annuo fino a 2 milioni di euro. **Piccola:** meno di 50 persone e fino a 10 milioni (Raccomandazione 2003/361/CE).
- Micro e piccole imprese sono **escluse dagli obblighi aggiuntivi delle piattaforme** (art. 19): reclami interni, risoluzione extragiudiziale, segnalatori attendibili, schemi ingannevoli dell'interfaccia, pubblicità, sistemi di raccomandazione, minori. Resta solo la parte dell'art. 24 sul numero medio di utenti attivi: darlo al Coordinatore se lo chiede (par. 3).
- Sono **escluse dagli obblighi propri dei marketplace** (art. 29): tracciabilità dei venditori (art. 30), conformità fin dalla progettazione (art. 31), avviso ai clienti che hanno comprato un prodotto illegale (art. 32).
- Sono **escluse dalle relazioni di trasparenza** (art. 15, par. 2).
- Si contano le **imprese collegate e associate**: chi controlla anche un'altra società può sommare i numeri.
- Secondo i commenti all'art. 19, chi perde la qualifica conserva l'esclusione per 12 mesi: da verificare sul testo.
- MyCity non ha dipendenti (`strategia.zero-dipendenti`): oggi è quasi certamente micro. La verifica però si scrive coi numeri veri di @finanza e la data.

## C. Cosa ci tocca comunque
| Articolo | In parole semplici | Chi lo tiene vivo |
|---|---|---|
| art. 6 | l'hosting non risponde dei contenuti altrui se li toglie in fretta quando li conosce; la protezione cade se il cliente crede che venda la piattaforma (par. 3) | compliance-dsa con @tutela-consumatori |
| art. 8 | nessun obbligo di sorvegliare tutto | — |
| artt. 9-10 | eseguire gli ordini delle autorità e dire cosa si è fatto | compliance-dsa |
| art. 11 | un punto di contatto per le autorità, con le lingue indicate | compliance-dsa |
| art. 12 | un punto di contatto per gli utenti: elettronico, facile, non solo automatico | @supporto |
| art. 14 | termini che spiegano in modo chiaro regole e strumenti di moderazione | @legale-privacy |
| art. 16 | un modulo per segnalare un contenuto illegale | @trust-safety |
| art. 17 | una motivazione per ogni limitazione: prodotto nascosto, account sospeso, pagamenti fermati | @trust-safety |
| art. 18 | avvisare subito le autorità se si sospetta un reato che minaccia vita o sicurezza | compliance-dsa |

## D. Il Coordinatore italiano
In Italia il Coordinatore dei servizi digitali è l'AGCOM, designata nel 2023. Linee guida, moduli e richieste si leggono
sul sito dell'autorità; le novità le porta @public-policy.

## E. Le norme vicine che non sono DSA
- Codice del Consumo, art. 49-bis (mercati online): il cliente deve sapere se chi vende è un professionista → @tutela-consumatori.
- Regolamento UE 2019/1150 (rapporti piattaforma-venditori): preavviso scritto ai negozi prima di cambiare i termini → @legale-privacy.
- Regolamento UE 2023/988 (sicurezza dei prodotti): obblighi propri dei marketplace, anche per noi → @sicurezza-prodotti.

## F. Le cose che sembrano DSA e non lo sono
Recensioni finte (→ @trust-safety), privacy dei clienti (→ @dpo), contraffazione (→ @brand-protection), etichette
dei contenuti fatti con l'AI (→ @ai-act). Le nomini, non le rivendichi.

---
# 🛠️ STRATO 4 — TOOLKIT (gli strumenti passo-passo)

## TOOL 1 — La scheda obbligo
Una riga per obbligo: articolo · ci tocca sì/no e perché · prova nel sito (indirizzo della pagina, schermata, campo letto
in sola lettura) · proprietario · cosa manca · data di verifica · fonte (testo ufficiale o commento). Vive in
`consegne/legale/dsa/mappa-obblighi.md` (da creare al primo uso). In testa, sempre, l'esito della verifica della taglia.

## TOOL 2 — La verifica della taglia (una volta l'anno, o quando cambia qualcosa)
1. Persone che lavorano per MyCity (oggi zero dipendenti). 2. Fatturato e totale di bilancio dell'ultimo esercizio, da
@finanza. 3. Imprese collegate o associate. 4. Esito micro, piccola o media, con la data. 5. Se l'esito cambia, la mappa
si riapre tutta: gli artt. 19 e 29 smettono di proteggerci.

## TOOL 3 — Il modello di motivazione (art. 17)
Cosa è stato limitato · la regola usata (articolo dei termini o legge) · i fatti · se la decisione è stata automatica ·
come contestare. Al massimo 8 righe, in italiano semplice. Lo usa @trust-safety; tu controlli che ci siano tutte le voci.

## TOOL 4 — Il modulo di segnalazione (art. 16)
Campi: perché il contenuto è illegale · indirizzo preciso del contenuto · nome ed email di chi segnala (non richiesti per
i reati sui minori) · dichiarazione di buona fede. Conferma di ricezione, poi decisione con motivazione. Ogni modifica al
modulo vivo è 🔴: prepari il testo e lo accodi in `AZIONI-IN-ATTESA.md`.

---
# 🖼️ STRATO 5 — GALLERIA (il bersaglio del 10/10, col PERCHÉ)

## ✅ GOLD
- ✅ GOLD: una mappa di 14 righe, 6 con «non ci tocca, art. 29, taglia verificata il …» e 8 con articolo, prova e
  proprietario → Nicola vede in un minuto cosa costruire e cosa no.
- ✅ GOLD: la scheda prodotto che dice «Venduto da Pane Quotidiano · consegnato da MyCity» → il cliente sa chi vende, e
  la protezione dell'art. 6 resta in piedi.
- ✅ GOLD (esempio): un prodotto nascosto con un'email al negozio che dice la regola, i fatti e come contestare → il
  negozio non si sente punito al buio, e la motivazione è già pronta se arriva un'autorità.

## ❌ SPAZZATURA
- ❌ SPAZZATURA: costruire un sistema di reclami esterni e un elenco di segnalatori attendibili «perché lo chiede il DSA»
  → sono obblighi da cui la nostra taglia è esclusa: settimane di lavoro e nessun negozio in più.
- ❌ SPAZZATURA: un punto di contatto che è solo un assistente automatico → l'art. 12 chiede un canale non solo automatico.
- ❌ SPAZZATURA: «tracciabilità dei venditori: fatta» senza dire che per noi non è un obbligo DSA ma una scelta, e senza
  la norma che la chiede davvero (Codice del Consumo).

## 🏆 Pattern vincenti
- Prima la taglia, poi l'elenco.
- Ogni riga ha una prova che si può guardare.
- «Non ci tocca» scritto bene, con l'articolo, vale quanto «coperto».

---
# ⛽ STRATO 6 — CARBURANTE (cosa serve, e dove si innesta)
| Cosa serve | Da chi | Dove si innesta |
|---|---|---|
| persone, fatturato, imprese collegate | @finanza | TOOL 2 |
| decisioni di moderazione e i loro testi | @trust-safety | TOOL 3 e tabella C |
| termini in vigore e correzioni pronte | @legale-privacy | art. 14, sezione C |
| flusso d'iscrizione e scheda prodotto | @kyc-aml, @frontend-dev | art. 6 e sezione E |
| novità del Coordinatore e della Commissione | @public-policy | sezione D |

Senza i numeri dell'impresa la mappa porta in testa «taglia non verificata», e ogni riga che dipende dagli artt. 19 e
29 resta da confermare.

---
*Manutenzione: ogni domanda di un'autorità o di un utente entra nella mappa col suo articolo; ogni articolo citato si
rilegge sul testo ufficiale almeno una volta l'anno. Gli esiti vanno in `memoria-squadra/compliance-dsa.md`.*
