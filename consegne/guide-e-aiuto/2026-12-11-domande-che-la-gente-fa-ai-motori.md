---
data: 2026-12-11 12:20
autore: guide-e-aiuto
compito: Nicola, Ufficio 11/12/2026 12:07 — lavoro sui motori di ricerca, pezzo «domande e risposte»
codice letto: NicolaeRotaru/mycity, main 4234c20 (sola lettura)
stato: bozza 🟢. La pubblicazione è 🟡: richiesta di unione e avviso a Nicola.
---

# Le domande che la gente di Piacenza fa ai motori di ricerca, con risposte vere

**In due righe:** 10 domande scritte come le scrive la gente, 7 pronte e 3 che aspettano te.
E la pagina delle domande dice ancora ai negozi «paghi il 10%», mentre con la strada B la commissione è sospesa.

## In parole semplici
Chi cerca «come ordino il pane a Piacenza e me lo porto a casa» su Google, Bing o ChatGPT riceve una risposta scritta dal motore.
Il motore la prende dalle pagine che rispondono chiaro a quella domanda precisa.
Oggi le domande frequenti di MyCity sono 21, ma sono scritte come un manuale («Come divento venditore?»), non come le scrive la gente.
Qui sotto ci sono 10 domande scritte con le parole di chi cerca, ognuna con la sua fonte nel codice o nel registro dei fatti.
**7 risposte su 10 sono pronte. 3 aspettano una tua parola**, perché il sito e la strada B dicono cose diverse.

## Cosa cambia per te
- Se le metti sul sito, chi cerca «consegna a domicilio Piacenza negozi» trova una risposta di due righe che un motore con l'AI può citare.
- Ho trovato una cosa più urgente delle domande nuove. La pagina delle domande frequenti oggi dice ai negozi «paghi il 10% su quello che vendi tramite MyCity». Dall'11/12 alle 00:10, con la strada B, il registro dice che la commissione è sospesa. La pagina dice il falso a ogni negoziante che la legge, e un motore con l'AI la può ripetere.

## Cosa devi fare
- Rispondere a tre domande (le trovi segnate «DA CONFERMARE CON NICOLA», sono le numero 2, 9 e 10):
   - **La consegna con la strada B costa ancora 3 euro?** Il sito dice di sì. Il registro dice che è «ancora da decidere».
   - **Cosa paga oggi un negozio?** Il sito dice 10%. Il registro dice zero finché non apri la partita IVA.
   - **Le stesse due risposte valgono per le domande frequenti dei negozianti** (la pagina d'aiuto del pannello).
- Dare il via alla card gialla in fondo: le domande vanno sul sito con una richiesta di unione, e la messa online resta tua.

## Cosa non ho verificato
- **Non ho provato niente sul sito vero dal telefono.** Ho letto il codice di main 4234c20, non la pagina pubblicata: se in produzione gira un'altra versione, qualche frase può essere diversa.
- **Non ho letto il database**, come da regola. Quanti negozi ci sono oggi su MyCity e quali vendono pane non lo so: nessuna risposta dice un numero di negozi.
- **Non ho un registro delle domande contate.** `consegne/supporto-negozi/registro-domande.md` non l'ho trovato: le domande vengono dal tuo compito e dalle pagine di oggi, non da quante volte sono arrivate. Manca il «prima» per misurare il «dopo».
- **I riquadri delle domande frequenti nei risultati di Google**: so che dal 2023 Google li mostra solo per siti governativi e sanitari. Non l'ho controllato su una fonte ufficiale in questo lavoro: **da verificare**. Che Bing e i motori con l'AI leggano comunque le domande e risposte è un'ipotesi ragionevole, non una prova.
- Il pulsante «Contatta il negozio» esiste nel codice (`components/ContactSellerButton.tsx`). Non ho controllato che apra WhatsApp o il telefono come dice il registro.

---

## Le 10 domande e risposte

> Regola usata: la prima frase risponde da sola. Due-quattro frasi. Ogni prezzo, orario e confine ha accanto il suo fatto, così si ritrova quando cambia.
> Stato: **PRONTA** = vera oggi nel codice e nel registro · **DA CONFERMARE CON NICOLA** = il codice e il registro non dicono la stessa cosa, non si pubblica.

### 1. Come faccio a ordinare dal fornaio a Piacenza e farmelo portare a casa?
**Stato: PRONTA**

Su MyCity scegli il forno o il negozio dalla pagina dei negozi di Piacenza, metti i prodotti nel carrello, scrivi l'indirizzo e scegli la fascia oraria in cui vuoi riceverli. Il negozio prepara la spesa e un fattorino te la porta a casa, fino a 5 km dal negozio. Carrello e indirizzo li compili anche da ospite: l'account serve solo a confermare l'ordine.

Fonti: `lib/promesse-pubbliche.ts:130-137` (`rispostaComeOrdinare`) · `app/stores/layout.tsx:5-7` (pagina «Negozi di Piacenza») · `lib/constants.ts:67` (`RAGGIO_CONSEGNA_KM = 5`) + fatto `consegna.raggio` · `app/come-funziona/page.tsx:46-47` (account solo per confermare) · fatto `consegna.fasce-orarie`.

### 2. Quanto costa la consegna a domicilio?
**Stato: DA CONFERMARE CON NICOLA.** Il codice dice le cifre qui sotto. Il registro (`fiscale.partita-iva`) lascia aperto il costo con la strada B. Testo pronto se la regola resta questa:

La consegna costa 3 euro per tutto il carrello, nella fascia oraria che scegli. Si aggiunge 1 euro per ogni negozio in più e 1 euro per ogni negozio dove spendi meno di 10 euro. Esempio: un negozio con 15 euro di spesa paga 3 euro, due negozi con 15 e 12 euro pagano 4 euro. Il ritiro in negozio è gratis.

Fonti: fatto `consegna.promessa` (esempi compresi) · `lib/constants.ts:127` (`PLATFORM_DELIVERY_FEE_CENTS = 300`), `:139` (supplemento 100), `:141` (soglia 1000), `:144` (negozio in più 100) · fatto `ritiro.in-negozio`.

### 3. Posso ritirare la spesa in negozio invece di farmela portare?
**Stato: PRONTA**

Sì: in cassa scegli «Ritiro in negozio» e non paghi la consegna. Ti avvisiamo appena l'ordine è pronto e passi a prenderlo. Oggi si paga in contanti al ritiro.

Fonti: `lib/ritiro-in-negozio.ts:26` (`RITIRO_IN_NEGOZIO_ATTIVO = true`) · `lib/promesse-pubbliche.ts:68-79` (testo della cassa) · `lib/constants.ts:88` (`PICKUP_DISCOUNT_PERCENT = 0`: niente sconto, quindi non lo promettiamo) · fatto `ritiro.in-negozio` (gratis) · `app/checkout/page.tsx:1966` (col ritiro i contanti si pagano al ritiro) · `lib/funzioni-al-lancio.ts:130` (`CARTA_ACCESA = false`).

### 4. Come si paga su MyCity? Si può pagare alla consegna?
**Stato: PRONTA**

Oggi si paga in contanti: al fattorino quando ti porta la spesa, oppure al banco se ritiri in negozio. Il pagamento con carta è già pronto nel sito ma non è ancora acceso. Quando lo accendiamo, questa risposta cambia lo stesso giorno.

Fonti: `lib/funzioni-al-lancio.ts:130` (`CARTA_ACCESA = false`) · `lib/promesse-pubbliche.ts:273` e `:316` (`metodiAlCheckout`, `fraseComeSiPaga`: senza carta resta «Paghi in contanti alla consegna: al fattorino quando arriva») · fatto `pagamenti.al-lancio` · `app/checkout/page.tsx:1966`.
Nota: la carta resta spenta finché Nicola non accende l'interruttore; la frase va riletta il giorno in cui si accende.

### 5. Il negozio vicino a casa mia è su MyCity?
**Stato: PRONTA**

Li trovi tutti nella pagina «Negozi di Piacenza» di MyCity, con i prodotti che vendono online. Ogni negozio consegna fino a 5 km da dove si trova. Se il tuo negozio non c'è ancora, diglielo o scrivici su WhatsApp dal Centro assistenza.

Fonti: `app/stores/layout.tsx:5-7` · `lib/constants.ts:67` + fatto `consegna.raggio` · `app/help/page.tsx:69` (link WhatsApp «Ciao MyCity, ho una domanda»).
Limite: quanti negozi ci sono oggi non lo so (database non letto). La risposta non dice un numero apposta.

### 6. Fino a che ora posso ordinare, e quando arriva la spesa?
**Stato: PRONTA**

La spesa arriva nella fascia oraria che scegli in cassa, dalle 7:30 alle 21:00, e ogni fascia si può scegliere fino a 60 minuti prima che finisca. Le fasce sono 7:30-9, 9-11, 11-13, 13-16:30, 16:30-18, 18-19:30 e 19:30-21. Se il negozio è chiuso puoi prenotare una fascia di oggi o di domani: la cassa ti propone solo quelle in cui il negozio fa in tempo.

Fonti: fatto `consegna.fasce-orarie` + `lib/fasce-orarie.ts:27-33` · fatto `consegna.fascia-fino-a-60-minuti` · `lib/promesse-pubbliche.ts` (`NEGOZIO_CHIUSO_COSA_SUCCEDE`, sopra la riga 190).
Scartato apposta: la consegna veloce in 30-60 minuti (`lib/delivery.ts:14-16`, dalle 8 alle 21 a negozi aperti con un fattorino in servizio, `lib/promessa-consegna.ts:69`). Al lancio il fattorino è uno solo: scritta in una risposta senza un negozio davanti è una promessa che alle 19:50 non si mantiene (`lib/promesse-pubbliche.ts`, commento su `QUANDO_ARRIVA_SENZA_NEGOZIO`).

### 7. Posso restituire il pane o i prodotti freschi comprati online?
**Stato: PRONTA**

No: pane, dolci, salumi, latticini e gli altri freschi sono esclusi dal recesso, come i prodotti fatti su ordinazione. Su tutto il resto hai 14 giorni dalla consegna per ripensarci. Ogni scheda prodotto dice se quel prodotto è escluso.

Fonti: fatto `legale.recesso-esclusi` · `app/faq/page.tsx:118-120` (`RESO_ESCLUSI`, 14 giorni dalla consegna).

### 8. Posso chiedere qualcosa al negozio prima di ordinare?
**Stato: PRONTA (un pezzo da provare)**

Sì: nella scheda del prodotto tocca «Contatta il negozio» e scrivi o chiami direttamente il negoziante. Non c'è una chat dentro il sito: parli con lui su WhatsApp o al telefono.

Fonti: fatto `negozio.contatto-dalla-scheda` · `components/ContactSellerButton.tsx` (il pulsante esiste).
Da provare prima di pubblicare: che il pulsante apra davvero WhatsApp o il telefono (non l'ho aperto). Nel codice c'è ancora `app/api/chat/messages/route.ts`: se la chat è ancora accesa, la seconda frase va tolta.

### 9. Come entra un negozio di Piacenza su MyCity?
**Stato: DA CONFERMARE CON NICOLA** (la prima parte è vera oggi, la seconda dipende dalla strada B). Testo pronto:

Il negozio si registra dalla pagina «Vendi su MyCity» e serve la partita IVA attiva. I clienti che arrivano restano del negozio: dal pannello scarica la lista dei suoi clienti. [DA CONFERMARE CON NICOLA: cosa costa oggi al negozio — vedi domanda 10.]

Fonti: `app/faq/page.tsx:171-172` (registrazione da /sell, serve la partita IVA) · fatto `negozi.prima-ondata` (lista dei clienti da scaricare) · paletto «i clienti restano suoi» (`CONTESTO_BUSINESS.md`, fatto `prodotto.paletti`).
Tolto apposta: «una foto e l'AD scrive la scheda» (`negozi.prima-ondata`). Il fatto `prodotto.spente-al-lancio` dice che l'«IA per i negozi» è spenta: i due fatti si contraddicono, e la guida aspetta.
Tolto apposta: «nessuna app nuova, si lavora su WhatsApp». È un paletto, ma nel codice c'è un pannello del negozio: non ho verificato che il negozio possa lavorare solo da WhatsApp.

### 10. MyCity prende una percentuale ai negozi? Quanto costa a un negozio?
**Stato: DA CONFERMARE CON NICOLA** — il sito e il registro si contraddicono.
- Il sito oggi dice: «Nessun canone finché non incassi con MyCity. Paghi il 10% solo su quello che vendi tramite MyCity» (`app/faq/page.tsx:175-177` → `app/seller/earnings/commissione.ts:120-128`, `lib/constants.ts:156` `MARKETPLACE_FEE_BPS = 1000`).
- Il registro dice: commissione SOSPESA dall'11/12/2026 verso le 00:10, niente canone, bonifico del lunedì intero, contanti del ritiro tutti al negozio (fatti `pricing.commissione`, `fiscale.partita-iva`).

Testo pronto **se confermi la strada B**:

Oggi niente: MyCity non trattiene percentuali sulle vendite e non chiede un canone. I soldi della merce vanno interi al negozio, anche i contanti raccolti dal fattorino. Quando questo cambierà, il negozio lo saprà prima, per iscritto.

Attenzione: l'ultima frase è una promessa. Va tenuta solo se Nicola la vuole fare.
Non scrivere mai che MyCity incassa per conto del negozio (strada B).

---

## Cosa c'è oggi nelle tre pagine (risposta alla domanda 1 del compito)

| Pagina | Cosa c'è | Domande |
|---|---|---|
| `app/faq/page.tsx` | 7 sezioni: Acquisti e ordini (`:34`), Spedizioni e consegne (`:54`), Pagamenti (`:68`), Resi e rimborsi (`:114`), Account (`:139`), Vendere su MyCity (`:167`), Diventare rider (`:187`) | **21** (3+4+3+3+3+3+2; nelle Spedizioni 3 vengono da `lib/promesse-pubbliche.ts` e il ritiro c'è perché `RITIRO_IN_NEGOZIO_ATTIVO = true`) |
| `app/help/page.tsx` | 6 schede-argomento (`:24-66`) che portano a /faq, /shipping, /returns, /profile/settings, /sell e alla pagina fattorini; un riquadro di ricerca (`:84`) e il contatto WhatsApp (`:69`, `:117`) | **0** domande scritte |
| `app/come-funziona/page.tsx` | 3 riquadri di rassicurazione (`:32-48`: pagamento, reso, account) e i passi | **0** domande scritte |
| `app/seller/help/domande.ts` | aiuto del pannello negozio | **15** (fuori dal compito; contiene «Quanto tratteniamo?» a `:85`, stesso problema della domanda 10) |

**Esce un blocco JSON-LD FAQPage?** No. In nessuna delle tre pagine, e nemmeno nell'aiuto negozio, c'è `FAQPage` o `application/ld+json`. Gli altri dati strutturati del sito sono due. Le briciole di pane: `components/ui/Breadcrumb.tsx:79`. I siti dei negozi: `lib/agenzia/sito-finito/costruisci.ts:548`.
Perché conta: `app/faq/page.tsx:1` è un componente `'use client'` con le risposte che si aprono a fisarmonica (`useState`). Il testo è nella pagina, ma un blocco di dati strutturati darebbe ai motori le coppie domanda-risposta già separate. Il titolo e la descrizione per i motori stanno in `app/faq/layout.tsx:4-10`.

---

## Card gialla da accodare (testo completo, la accoda l'AD)

**Titolo:** Metti sul sito le dieci risposte alle domande che la gente fa ai motori di ricerca.

**Reparto:** guide-e-aiuto · **Colore:** 🟡 · **Canale:** richiesta di unione sul repository del sito, messa online di Nicola.

**Contenuto:** le 7 risposte PRONTE di questo file entrano nel testo di `app/faq/page.tsx`. Le stesse escono in un blocco di dati strutturati `FAQPage` in `app/faq/layout.tsx`. Il blocco nasce dalle funzioni di `lib/promesse-pubbliche.ts`: così il testo visibile e quello letto dai motori non possono divergere. Le 3 risposte DA CONFERMARE restano fuori finché Nicola non risponde. Prima della richiesta di unione, ogni risposta si prova sul sito vero dal telefono (390 pixel), con la data. Poi @accessibility controlla la fisarmonica.

**Cosa cambia:** chi cerca «come ordino dal forno a Piacenza e me lo faccio portare», «posso ritirare in negozio» o «come si paga» trova sulla pagina delle domande di MyCity una risposta di due righe, vera oggi, che Google, Bing e gli assistenti con l'AI possono citare. Nessuna risposta promette la carta, la consegna veloce o un costo per i negozi che oggi non è deciso.

**Se va bene:** dopo quattro settimane si contano le domande ripetute arrivate a @supporto su consegna, ritiro e pagamento, e si confrontano con le quattro settimane prima. Poi si aggiungono le 3 risposte in attesa, appena Nicola decide il costo della consegna e quello dei negozi con la strada B.

---

## Dettagli tecnici

- **Dove vanno:** `app/faq/page.tsx`, array `SECTIONS`. Le domande 1-3 e 6 sostituiscono o affiancano quelle che nascono da `lib/promesse-pubbliche.ts` (`rispostaComeOrdinare` `:130`, `promesseRitiroInNegozio` `:68`, `rispostaTempiDiConsegna` `:190`, `rispostaCostoSpedizione` `:210`). Meglio cambiare il testo lì che scriverne una seconda copia nella pagina: è la regola già scritta nei commenti del file («la frase nasce dall'interruttore»).
- **Titolo della domanda:** le `q:` di oggi sono da manuale («Quali metodi di pagamento accettate?»). Le nuove usano le parole di chi cerca e nominano Piacenza dove serve (domande 1 e 9).
- **Dati strutturati:** `app/faq/layout.tsx` è un componente server: lì può uscire `<script type="application/ld+json">` con `@type: FAQPage` e le coppie `Question`/`acceptedAnswer`, in testo semplice. Le risposte che oggi sono JSX con `<Link>` (account, privacy, rider) hanno bisogno di una versione solo testo.
- **Fatti citati:** `consegna.promessa`, `consegna.raggio`, `consegna.fasce-orarie`, `consegna.fascia-fino-a-60-minuti`, `ritiro.in-negozio`, `pagamenti.al-lancio`, `legale.recesso-esclusi`, `negozio.contatto-dalla-scheda`, `negozi.prima-ondata`, `prodotto.spente-al-lancio`, `pricing.commissione`, `fiscale.partita-iva`, `prodotto.paletti`.
- **Contraddizione aperta nel codice (fuori da questo pezzo):** `FRASE_PREZZO_NEGOZI` (`app/seller/earnings/commissione.ts:128`) dice ancora 10% e la leggono home, /sell, FAQ, aiuto e area venditori (commento a `:127`). Il registro lo sospende dall'11/12. Va a @tech o @legale-privacy, non a me.
- **Contraddizione nel registro:** `negozi.prima-ondata` («una foto e l'AD scrive la scheda») contro `prodotto.spente-al-lancio` («IA per i negozi» spenta).
- **Scorecard 1-5 (RUBRICA-LIVELLI, 6 assi), voto mio:** verità dei fatti 4 · utilità per chi cerca 4 · completezza 3 · prova sul sito vero 1 · pronto all'uso 4 · misurabilità 2. **I due assi più bassi:** la prova sul sito vero (nessuna risposta provata dal telefono) e la misurabilità (non esiste un conteggio delle domande prima della guida).
- **Effetto atteso sul mio numero:** domande ripetute su consegna, ritiro e pagamento in calo nelle 4 settimane dopo la pubblicazione. È una stima senza base: oggi il «prima» non è contato.
