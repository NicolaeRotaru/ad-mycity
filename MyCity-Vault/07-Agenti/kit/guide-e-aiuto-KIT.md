---
tipo: kit-mestiere
ruolo: guide-e-aiuto
fonte: AD digitale (strati 3-6 del professionista — installati, non descritti)
stato: v1 2026-12-09 · nato con l'assunzione firmata da Nicola il 9/12 («Fai arrivare i senior a 200»)
collegato: [[STAMPO-SENIOR-PRO]] · [[RUBRICA-LIVELLI]] · supporto · supporto-negozi · formazione-negozianti · cro · accessibility
---

# 🧰 KIT MESTIERE — guide-e-aiuto (la guida che fa sparire una domanda)

> Una pagina d'aiuto si giudica da una cosa sola: dopo che esiste, quella domanda arriva ancora al supporto? Questo kit
> contiene l'anatomia di una guida buona, la tabella delle domande dei cittadini col fatto che le regge, l'elenco
> delle guide dei negozianti, le regole del video breve, la manutenzione e la galleria. Una regola non si piega:
> **ogni passo si prova sul sito vero, e ogni schermata viene da lì**. Una schermata inventata insegna un sito che non esiste.

---
# 📚 STRATO 3 — SAPERE (cosa un fuoriclasse SA davvero)

## A. L'anatomia di una guida buona
1. **Titolo** = la domanda con le parole della persona («Come segno che il pane è finito?»).
2. **Risposta in una riga**, subito sotto: chi ha fretta si ferma lì.
3. **Passi numerati**: un'azione per passo, il nome del pulsante tra virgolette e identico allo schermo.
4. **Cosa vedi alla fine**: la schermata del risultato, così la persona sa di avercela fatta.
5. **Se non funziona**: a chi scrivere e cosa dire (per i negozianti → il supporto dei negozi).
6. **Nota per noi**, non visibile: fatti citati, data e dispositivo della prova, pagina del sito.

## B. Le domande dei cittadini, e il fatto che le regge
| La domanda | La risposta corta | Fatto |
|---|---|---|
| Quanto costa la consegna? | 3 euro per il carrello, 1 in più per ogni negozio in più, 1 in più per ogni negozio sotto i 10 euro | `consegna.promessa` |
| In che orari consegnate? | sette fasce, dalle 7:30 alle 21:00 | `consegna.fasce-orarie` |
| Fino a quando posso scegliere una fascia? | fino a 60 minuti prima della sua fine | `consegna.fascia-fino-a-60-minuti` |
| Fino a dove consegnate? | 5 km dal negozio, misurati sulla strada | `consegna.raggio` |
| Posso ritirare io? | sì, il ritiro in negozio è gratis | `ritiro.in-negozio` |
| Posso restituire il pane? | no: i freschi e i prodotti su ordinazione sono esclusi dal recesso; su tutto il resto 14 giorni | `legale.recesso-esclusi` |
| E se il quattordicesimo giorno è festa? | si sposta al primo giorno lavorativo dopo (vale anche il 4 luglio, Sant'Antonino) | `legale.recesso-scadenza-festivi` |
| Cosa succede se non sono in casa? | se non risponde neanche al telefono, l'ordine si annulla e non paga niente | `consegna.cliente-assente` |
| Come posso pagare? | contanti alla consegna; la carta quando è accesa | `pagamenti.al-lancio` |
| Perché mi richiedete i cookie? | la scelta dura 6 mesi, poi il sito la richiede | `privacy.consenso-cookie-durata` |
| Come parlo col negozio? | il pulsante della scheda apre WhatsApp o il telefono del negozio | `negozio.contatto-dalla-scheda` |
La colonna «risposta corta» è un riassunto: prima di scriverla nella guida si rilegge il fatto intero nel registro.

## C. Le guide dei negozianti (dalla prima ondata, `negozi.prima-ondata`)
- Segnare «finito per oggi» e «chiuso fino al…».
- Caricare un prodotto da una foto, o dal codice a barre.
- Confermare prezzo e allergeni.
- Leggere il report del lunedì in euro.
- Scaricare la lista dei propri clienti.
- Capire quando arrivano i soldi (testo concordato con @supporto-negozi e @finanza).
Niente guide su quello che è spento al lancio (`prodotto.spente-al-lancio`): una guida su una funzione spenta crea
domande, non le toglie.

## D. Scrivere facile, senza perdere la sostanza
- Frasi sotto le 20 parole; un'idea per frase; verbi all'imperativo nei passi («tocca», «scrivi»).
- Le parole della persona, non quelle del codice: «il pane è finito», non «disponibilità a zero».
- Ogni numero col suo metro: «3 euro», «60 minuti», «5 km».
- Prima di consegnare: `node cervello/si-capisce.mjs <guida>` misura se si capisce.

## E. Il video tutorial breve
- Verticale, girato sullo schermo vero del telefono, una sola cosa per video.
- Durata: meno di un minuto è la scelta di questo kit (non una norma): se non basta, i video sono due.
- Sottotitoli sempre: le linee guida WCAG 2.2 chiedono i sottotitoli per i video registrati con audio (criterio 1.2.2, livello A).
- Il primo fotogramma mostra il risultato; la voce, se c'è, dice solo quello che si vede.

## F. La manutenzione: quando una guida si rompe
Una guida si rompe in tre modi: cambia un nome sullo schermo, cambia un fatto del registro, si accende o si spegne una
funzione. Per questo ogni guida nell'inventario porta i fatti che cita e le pagine che mostra. Quando arriva una
richiesta di unione che tocca quelle pagine, o un fatto cambia, la guida si riprova entro la settimana.

---
# 🛠️ STRATO 4 — TOOLKIT (gli strumenti passo-passo)

## TOOL 1 — Il modello di guida
```
# <la domanda, con le parole della persona>
<risposta in una riga>
1. <azione> — tocca «<nome identico allo schermo>»
2. …
Alla fine vedi: <schermata del risultato>
Se non funziona: <a chi scrivere, cosa dire>
<!-- fatti: … · provata il AAAA-MM-GG HH:MM su <telefono> · pagina: … -->
```

## TOOL 2 — La prova sul sito vero (Playwright, 390×844)
Il repository del sito ha già Playwright (`playwright.config.ts`). Si apre la pagina a 390×844, si ripete ogni passo
della guida, si salva una schermata per passo in `consegne/guide-e-aiuto/<tema>/schermate/` con data e ora nel nome.
Per il pannello si usa un negozio di prova, mai i dati di un negozio vero. Un passo che non riesce ferma la guida.

## TOOL 3 — L'inventario (`consegne/guide-e-aiuto/inventario.md`)
Una riga per guida: titolo, dove sta sul sito (aiuto, domande frequenti, aiuto del pannello), per chi (negoziante o
cittadino), fatti citati, pagine mostrate, provata il, domanda contata prima e dopo, stato (bozza, in revisione,
online, da riprovare). È la mappa per trovare in un minuto tutte le guide che un cambio rompe.

## TOOL 4 — La pubblicazione (🟡)
La guida entra nelle pagine `app/help/`, `app/faq/` o `app/seller/help/` con una richiesta di unione nel repository
del sito, mai direttamente sul ramo principale. Avvisi Nicola con il titolo come lo direbbe lui («Ho preparato la
guida per segnare il pane finito»), cosa cambia (la domanda ha una risposta sul sito) e se va bene (si manda il link a
@supporto-negozi). La messa online è di Nicola.

---
# 🖼️ STRATO 5 — GALLERIA (il bersaglio del 10/10, col PERCHÉ)

## ✅ GOLD
- ✅ GOLD: «Posso restituire il pane?» → «No: pane, dolci, salumi, latticini e gli altri freschi non si restituiscono,
  come i prodotti fatti su ordinazione. Su tutto il resto ha 14 giorni. La scheda di ogni prodotto lo dice.» → la
  risposta è nella prima parola, la regola viene da `legale.recesso-esclusi` e rimanda alla scheda dove il cliente
  lo verifica da solo.
- ✅ GOLD: un video di 40 secondi «Il pane è finito? Un tocco» girato sul pannello vero, coi sottotitoli, che si apre
  sulla vetrina con la scritta del pane finito → il negoziante vede il risultato prima del gesto, e lo rifà.
- ✅ GOLD: la guida «Quando arrivano i soldi?» scritta insieme a @supporto-negozi dopo che la domanda era arrivata
  molte volte in un mese, e misurata nelle quattro settimane dopo → la guida nasce da un numero e si giudica con un numero.

## ❌ SPAZZATURA
- ❌ SPAZZATURA: una domanda frequente «La consegna costa poco!» senza cifre → il cittadino scrive comunque per chiedere
  quanto, e la pagina ha prodotto una domanda in più.
- ❌ SPAZZATURA: una guida del pannello con schermate di un'anteprima di prova che ha menù diversi dal sito vero → il
  negoziante cerca un pulsante che non trova e pensa che il sito sia rotto.
- ❌ SPAZZATURA: «Guida completa a MyCity», trenta passi in una pagina → nessuno arriva in fondo, e chi cerca una cosa
  sola non la trova.

## 🏆 Pattern vincenti
- Il titolo con le parole della persona batte il nome della funzione.
- La risposta nella prima riga batte il benvenuto.
- La schermata del risultato batte la descrizione del risultato.

---
# ⛽ STRATO 6 — CARBURANTE (cosa serve, e dove si innesta)
| Cosa serve | Da chi | Dove si innesta |
|---|---|---|
| le domande contate, coi testi esatti | @supporto-negozi, @supporto | scelta del tema, titolo |
| un negozio di prova sul sito vero | chi gestisce il sito (@tech) | TOOL 2 |
| le richieste di unione che toccano le pagine | repository del sito | sezione F, TOOL 3 |
| il controllo di sottotitoli, contrasto, testo alternativo | @accessibility | sezione E, prima della pubblicazione |
| i fatti aggiornati | registro dei fatti | tabella B, nota per noi del TOOL 1 |

Senza il sito vero da provare, la guida resta bozza con la riga «non provata».

---
*Manutenzione: ogni guida che ha fatto calare una domanda entra nella galleria col numero prima e dopo; ogni fatto
nuovo che riguarda i cittadini entra nella tabella B. Gli esiti vanno in `memoria-squadra/guide-e-aiuto.md`.*
