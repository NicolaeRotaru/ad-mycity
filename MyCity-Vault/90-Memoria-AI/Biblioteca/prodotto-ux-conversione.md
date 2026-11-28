---
tipo: biblioteca
scaffale: prodotto-ux-conversione
data: 2026-11-28 14:10
senior: ux-designer
---
# Scaffale: come si fa un sito che vende

## In parole semplici
Ho studiato le ricerche gratuite di Baymard sul carrello e sul pagamento, le dieci regole di Nielsen Norman Group, le idee di Steve Krug, i casi di web.dev sulla velocità e le regole di accessibilità WCAG 2.2.
Il risultato in una frase: **la gente non lascia il carrello per il design brutto, lo lascia per costi che compaiono tardi, per account obbligatori, per moduli lunghi e per errori.**
Su 100 carri riempiti, circa 70 non finiscono in acquisto. Di quelli, una parte è gente che curiosava. Il resto lo possiamo recuperare togliendo attrito, non aggiungendo funzioni.
La cosa più utile per MyCity: il checkout è già snello (un solo campo nome, login chiesto alla fine, coupon nascosto), quindi il guadagno ora sta nel **misurare dove cade la gente a Piacenza** e nel testare con 5 persone vere, non nel rifare le schermate.
Con un solo negozio vero (Pane Quotidiano) i numeri di traffico sono troppo piccoli per un A/B test: il test con persone vere vale più dei grafici.

## Gli esperti e perché proprio loro
| Chi | Di cosa è esperto | Perché è autorevole | Cosa ho letto | Costo |
|---|---|---|---|---|
| Baymard Institute | Carrello, pagamento, moduli degli e-commerce | Test su persone vere per oltre 10 anni, benchmark di 60 siti grandi; è il riferimento citato da Sony PlayStation e simili | [Tasso di abbandono carrello](https://baymard.com/blog/cart-abandonment-rate), [Meno campi nel pagamento](https://baymard.com/blog/checkout-flow-average-form-fields), [Acquisto come ospite](https://baymard.com/blog/make-guest-checkout-prominent), [Account solo alla fine](https://baymard.com/blog/delayed-account-creation) | Gratis le pagine citate; il benchmark completo è a pagamento |
| Jakob Nielsen / Nielsen Norman Group | Usabilità, regole generali di interfaccia, test con pochi utenti | Nielsen ha scritto le 10 regole nel 1994, riviste nel 2024; NN/g fa ricerca da trent'anni | [Le 10 regole](https://www.nngroup.com/articles/ten-usability-heuristics/); [Perché bastano 5 utenti](https://www.nngroup.com/articles/why-you-only-need-to-test-with-5-users/) (solo riassunto da ricerca) | Articoli gratis; report e corsi a pagamento |
| Steve Krug | Usabilità semplice, test fatti in casa | Autore di *Don't Make Me Think*, il libro di usabilità web più letto | Solo riassunti e indice: [O'Reilly, capitolo 1](https://www.oreilly.com/library/view/dont-make-me/9780133597271/ch01.xhtml) | Libro a pagamento |
| web.dev (Google Chrome) | Velocità e Core Web Vitals | Il team che ha definito le soglie; porta casi con numeri di aziende vere | [Impatto sul business](https://web.dev/case-studies/vitals-business-impact), [Caso Vodafone](https://web.dev/case-studies/vodafone), [Le tre misure](https://web.dev/articles/vitals) | Gratis |
| W3C (WCAG 2.2) | Accessibilità | È lo standard ufficiale, richiamato anche dalle norme europee | Testi dei criteri 1.4.3, 2.5.8, 3.3.2, 3.3.7, 3.3.8, 3.2.6 dal [repository ufficiale](https://github.com/w3c/wcag) | Gratis |

## Le idee, riscritte con parole nostre

### A. Perché si perde un carrello
1. **Circa 7 carrelli su 10 non finiscono.** Media di 50 studi dal 2006 al 2025: 70,22%, con studi singoli tra 55% e 84%. *Da:* Baymard. *Misurata* (media di sondaggi, non un test unico). *Per MyCity:* non è un voto sul nostro sito, è il rumore di fondo. Il numero che conta è il nostro, che sale o scende di mese in mese.
2. **Una parte è solo curiosità.** Il 42% degli americani dice di aver lasciato il carrello «perché stava guardando». Tolti quelli, le cause vere sono: costi extra troppo alti 40%, consegna lenta 20%, poca fiducia a dare la carta 19%, account obbligatorio 18%, pagamento lungo o complicato 17%, errori o sito che si blocca 17%, resi poco chiari 13%, totale non visibile subito 12%, carta rifiutata 10%, pochi metodi di pagamento 9%. *Da:* Baymard. *Misurata* (sondaggio su americani). *Per MyCity:* il primo posto è **il costo che compare tardi**. Esempio: la spesa di Pane Quotidiano costa 18 €, a casa arriva con 3 € di consegna che si scopre solo all'ultimo passo. Quel 3 € mostrato a pagina prodotto o nel carrello fa meno danno che a fine corsa. (Il costo vero della consegna sta nel registro-fatti, non qui.)
3. **Il margine di recupero è grande.** Baymard stima +35,26% di conversioni possibile con un pagamento ben fatto, e 39 punti da migliorare in media anche sui grandi siti. *Misurata*, ma sono stime su siti grandi di Stati Uniti ed Europa, non su un fornaio.

### B. Il pagamento: meno campi, non meno passaggi
4. **Contano i campi, non i passaggi.** Baymard dice che chiedersi «quanti passaggi?» è una pista sbagliata: pesa il numero di campi da leggere e compilare. Nel 2024 la media è 5,1 passaggi e 11,3 campi; un pagamento ideale ne ha circa 7-8 (12-14 se si contano anche pulsanti e scelte). *Da:* Baymard. *Misurata.* *Per MyCity:* un pagamento lungo ma con pochi campi per schermata va bene. Non dobbiamo schiacciare tutto in una pagina solo per «avere meno passaggi».
5. **Un solo campo «Nome e cognome».** Nei test, l'89% dei siti ne usa due, e molti utenti scrivono il nome intero nel primo. Su telefono l'errore costa ancora di più. *Misurata.* *Per MyCity:* lo facciamo già (campo «Nome e cognome» in `components/checkout/ShippingAddressForm.tsx`).
6. **«Indirizzo riga 2» nascosto.** Il 75% dei siti lo mostra sempre; chi non ne ha bisogno si ferma a chiedersi cosa metterci. Meglio compilazione automatica dell'indirizzo, o riga 2 dietro un «aggiungi scala/interno». *Misurata.* *Per MyCity:* da noi c'è un solo campo «Indirizzo»: giusto per un paese dove scala e interno stanno già nell'indirizzo.
7. **Il campo «codice sconto» fa uscire dal sito.** Gli utenti lo vedono, vanno su Google a cercare un codice, e molti non tornano. Soluzione: link ripiegato, non campo aperto. *Misurata.* *Per MyCity:* il nostro coupon è già un bottone da 44 px (`CouponInput.tsx`). Resta da sapere se è chiuso di default.
8. **Account solo alla fine, ospite ben visibile.** Il 42% dei siti chiede l'account all'inizio. Il 47% di quelli che offrono l'acquisto da ospite non lo rendono abbastanza visibile; se l'utente non lo vede, è come se non ci fosse. Meglio un pulsante chiaro, non un link piccolo. Proporre l'account solo nella pagina di conferma. *Misurata.* *Per MyCity:* il codice del checkout ha già il «defer-the-wall»: l'indirizzo digitato da ospite si recupera dopo l'accesso (`app/checkout/page.tsx`). È la scelta giusta.

### C. Le dieci regole di Nielsen (le più utili per noi)
Misurate nel senso di «distillate da 30 anni di test», ma sono regole di massima, non numeri.
9. **Tenere informato l'utente** (regola 1): dopo ogni tap, una risposta subito. Esempio: «Ordine inviato a Pane Quotidiano, ti scrive entro le 17».
10. **Parlare come la persona** (regola 2): niente gergo. «Ritiro in negozio», non «click and collect». «Costo consegna», non «shipping fee».
11. **Uscita di emergenza** (regola 3): si deve poter tornare indietro senza perdere quello che si è scritto.
12. **Prevenire l'errore** (regola 5): meglio impedire che spiegare. CAP numerico con tastiera numerica, telefono con tastiera del telefono (già fatto, `inputMode`).
13. **Riconoscere, non ricordare** (regola 6): mostra l'indirizzo salvato, non chiedere di riscriverlo.
14. **Errori in parole umane** (regola 9): dire cosa è successo e come sistemarlo.

### D. Krug: non farmi pensare
Fonte: solo riassunti e indice (vedi «Cosa non ho letto»). Qui sono idee da *opinione di un esperto*, confermate dai test di Baymard.
15. **La prima legge: ogni pagina deve essere ovvia.** Se l'utente deve fermarsi a capire, qualcosa non va. *Opinione.*
16. **Il «serbatoio di buona volontà».** Ogni persona arriva con un po' di pazienza; ogni intoppo (costo nascosto, modulo che cancella i dati) la svuota. *Opinione.* *Per MyCity:* l'anziano di Piacenza ha un serbatoio più piccolo e meno tolleranza ai gerghi.
17. **Il test del bagagliaio:** lasciati su una pagina a caso, devi capire in pochi secondi dove sei, che sito è, cosa puoi fare. *Opinione.* Si fa in 10 minuti con il telefono.
18. **Testare poco e spesso.** Con 5 persone si trovano la maggior parte dei problemi grossi; meglio tre piccoli giri da 5 che un grande da 15. Se i gruppi sono diversi (anziano, familiare, negoziante), 3-4 per gruppo. *Da:* Nielsen (articolo del 2000), confermato da NN/g. *Opinione calcolata su modello*, valida solo per test qualitativi, non per percentuali.

### E. Velocità
19. **Soglie di Google:** pagina «buona» se il contenuto principale appare entro 2,5 secondi (LCP), non sposta il layout oltre 0,1 (CLS) e risponde ai tocchi entro circa 200 ms (INP), misurate sul 75° percentile dei visitatori. *Da:* web.dev. *Misurata.* (Il valore 200 ms non l'ho visto nel testo scaricato: va riverificato.)
20. **Vodafone Italia:** LCP migliorato del 31%, **+8% di vendite**, +15% sui contatti (da visita a lead) e +11% da visita a carrello. Misurato con un A/B test lato server. *Misurata.* Per MyCity: azienda enorme, effetto su traffico enorme; da noi il test A/B non regge, ma la direzione sì. Le tecniche usate sono economiche: HTML della parte importante già pronto, meno JavaScript che blocca, immagini ridimensionate.
21. **Renault** misura le Web Vitals insieme alle metriche di business, per legare velocità e rimbalzi. *Opinione operativa.* Per MyCity: il sito ha già `web-vitals` collegato a PostHog (`lib/analytics/posthog.tsx`), quindi la misura c'è.

### F. Accessibilità (WCAG 2.2)
22. **Contrasto del testo almeno 4,5 a 1** (3 a 1 per testo grande). Criterio 1.4.3, livello AA. Per l'over-60 è il prodotto, non un extra.
23. **Bersagli da toccare di almeno 24×24 pixel** (2.5.8, AA), oppure distanziati. È il minimo di legge; i test su pollici incerti chiedono più dei 24 (il nostro standard di 44 px è giusto; i 44 px stanno in WCAG 2.5.5 AAA, che non ho riletto).
24. **Non chiedere due volte la stessa cosa** nello stesso percorso (3.3.7, livello A): se l'indirizzo di consegna c'è già, compilalo da solo o offrilo da scegliere. Questa è nuova in WCAG 2.2.
25. **Accesso senza prove di memoria** (3.3.8, AA): chi entra non deve essere obbligato a ricordare una password o a risolvere un puzzle se non c'è un'alternativa. Per MyCity: collegamento via email o SMS è meglio di una password da ricordare.
26. **Aiuto sempre nello stesso posto** (3.2.6, livello A): il link «aiuto» o il telefono compare nello stesso punto in ogni pagina.
27. **Etichette vere sui campi** (3.3.2, A): non solo un segnaposto che sparisce quando scrivi.

### G. Un test in casa, passo per passo (sintesi mia di Krug e Nielsen)
Idea mia, costruita su Krug e Nielsen: *opinione ragionata*, non misura.
28. Si sceglie un compito vero: «Ordina il pane di Pane Quotidiano per domani mattina».
29. Si siede accanto una persona, con il suo telefono, e si dice solo il compito. Niente suggerimenti.
30. Si chiede di pensare ad alta voce. Si annota dove si ferma più di 5 secondi, dove torna indietro, dove sbaglia.
31. Si conta: finisce da sola? Quanti tocchi? Quanto tempo? Dove ha esitato?
32. Dopo 5 persone, si sistemano i 3 problemi che si ripetono e si rifà il giro. Un problema visto da una sola persona si annota, non si corregge subito.
33. Esempio: se 3 su 5 non trovano dove si vede il costo di consegna, la correzione è spostare quel costo, non cambiare il colore del pulsante.

## Cosa cambia per MyCity
Ordinate da quelle che si vedono in cassa prima.
1. 🟢 **Mostrare il costo di consegna e il totale già nel carrello e a pagina prodotto.** Passa le cinque domande: cambia l'abitudine di sorprendersi a fine corsa, serve a ogni negozio con consegna, nessun lavoro per il negoziante, nessun paletto toccato, si vede in 2-4 settimane nel tasso di carrelli conclusi. Sul sito va verificato se già avviene (non l'ho controllato in tutte le pagine).
2. 🟡 **Misurare dove cade la gente nel carrello**: carrello → indirizzo → pagamento → conferma, con PostHog già presente. Serve a non indovinare. Tocca solo la lettura dei dati. Con pochi ordini di Pane Quotidiano il numero è piccolo: guardare i singoli casi, non la percentuale.
3. 🟡 **5 test con persone di Piacenza** (anziani, un familiare che compra per loro) su telefono: «ordina il pane per domani». Costo: un'ora a persona. Si vede in 2-4 settimane. Si fa con l'aiuto dei partner, non assumendo.
4. 🟢 **Controllare che «Ospite» sia un pulsante vero, in alto, non un link piccolo**; far chiedere l'account solo dopo l'ordine. Il codice sembra già andare in questa direzione: va verificato a schermo.
5. 🟢 **Controllare che il campo coupon sia chiuso di default** e che i nostri tasti siano ≥44 px su tutto il checkout.
6. 🟢 **Revisione del contrasto e delle etichette** sulle pagine carrello e checkout con uno strumento gratuito (Lighthouse o simile). Pagina `accessibility` già presente nel sito.
7. 🟡 **Tenere sotto controllo la velocità del sito**: LCP sotto 2,5 s da telefono su rete lenta, sulle pagine home, prodotto e carrello. Gratis con i dati già raccolti da web-vitals.
8. 🟢 **Parole umane negli errori del checkout** («Il CAP deve avere 5 numeri», non «Campo non valido»).
9. 🟡 **Accesso senza password** (link per email o SMS) per clienti ricorrenti: va ragionato con chi si occupa di sicurezza; tocca il login, quindi si prepara e si accoda.
10. 🔴 **Non toccare il flusso del pagamento senza firma di Nicola.** Qualunque modifica visibile ai clienti veri passa dalla regola d'oro.

## Regole proposte per il quaderno del senior
(Testo pronto da incollare nel KIT di ux-designer, **non incollato**: lo decide Nicola.)
- Prima di proporre un cambiamento al carrello o al pagamento, scrivere quale dei motivi di abbandono noti lo muove (costo, account, fiducia, lunghezza, errori) e con quale numero Baymard o nostro.
- Contare i campi, non i passaggi. Una schermata nuova che aggiunge un campo deve toglierne un altro.
- Il costo totale (consegna compresa) si mostra prima del pagamento, mai solo alla fine.
- L'account si propone dopo l'ordine, mai prima. L'acquisto da ospite è un pulsante, non un link.
- Nessun campo «codice sconto» aperto di default.
- Ogni schermata nuova dichiara contrasto ≥4,5:1, tocchi ≥44 px, etichette visibili, nessuna richiesta di ripetere un dato già dato.
- Prima di consegnare un flusso: test con 5 persone vere (gruppi diversi: 3-4 a gruppo). Con meno di 5, dirlo e dichiarare la fiducia al 50%.
- Un esperimento A/B si propone solo se il traffico lo regge; altrimenti test con persone e confronto prima/dopo, dichiarato come tale.

## Cosa non fa per noi
- **Cifre americane e di grandi siti.** Il 70% di abbandono e il +35% di Baymard vengono da siti enormi di Stati Uniti ed Europa. Per un fornaio con pochi ordini sono ordini di grandezza, non obiettivi.
- **A/B test come Vodafone.** Servono migliaia di visite al giorno. Da noi, no: si fa con test a persone.
- **Offerte, conto alla rovescia, «solo 2 rimasti».** Funzionano su certi siti, ma sono dark pattern che ledono la fiducia e vanno contro il tono di MyCity; non li proponiamo.
- **Dynamic pricing e altri elementi della lista «NON COSTRUIRE»** non vengono toccati da nulla di quanto sopra.
- **Pagina di pagamento con tanti metodi alternativi** (9% cita pochi metodi): da noi i metodi vengono scelti da chi si occupa dei pagamenti, non da questo scaffale.
- **Programma fedeltà o app da installare**: aggiunge fatica e rompe il paletto «nessuna app nuova da imparare».

## Da comprare
1. **Steve Krug, *Don't Make Me Think, Revisited*** (terza edizione). Poco più di 200 pagine, si legge in un pomeriggio; non l'ho letto, ho solo riassunti e indice. Vale per il capitolo sul test in casa e per i modi di fare test con pochi soldi.
2. **Baymard Premium (benchmark del pagamento)**: costoso (di solito centinaia di euro l'anno). **Non lo consiglio ora**: le pagine gratuite bastano per la nostra scala. Da riconsiderare solo se le vendite lo giustificano.
3. **Nielsen Norman Group, rapporto «Shopping Carts, Checkout and Registration»**: cercare il prezzo attuale prima di decidere; non l'ho letto. Utile solo se il tetto di spesa lo permette.

## Cosa non ho letto o verificato
- **Krug**: non ho letto il libro, né pagine ufficiali del suo sito. Le tre leggi complete non le ho potute verificare; ho riportato solo il «serbatoio di buona volontà», il test del bagagliaio e la prima legge, confermati da più riassunti e dall'indice O'Reilly. È il punto più debole dello scaffale.
- **NN/g**: ho letto per intero le 10 regole. La regola dei 5 utenti l'ho letta per esteso (articolo del 2000: un utente trova in media il 31% dei problemi). Non ho letto i rapporti a pagamento su carrello e checkout.
- **Baymard**: ho letto le quattro pagine citate. Non ho letto il benchmark a pagamento né le pagine sugli errori di validazione e sul numero di metodi di pagamento. Alcune cifre (62% degli ospiti poco visibili) sono apparse in un riassunto di ricerca ma nella pagina letta c'è 47%; ho usato quella letta. Baymard dice che sta rifacendo i test e prevede nuovi risultati nel secondo trimestre 2027.
- **web.dev**: ho letto il testo del caso Vodafone e delle tre misure; il valore 200 ms per INP non era nel testo estratto (lo conosco, va riverificato).
- **WCAG**: ho letto i testi ufficiali di 6 criteri dal repository w3c su GitHub, non l'intero documento né le pagine «Understanding».
- **Il sito vero**: ho guardato il codice solo a campione (modulo indirizzo, coupon, login differito, web-vitals). Non ho verificato come appare a schermo, né se il costo di consegna compare presto, né il contrasto reale. Non ho dati di abbandono di MyCity.
- Nessun numero dello scaffale è misurato sul nostro sito.
- Quanti pagamenti, prezzi e soglie: vedi `registro-fatti.json`, non qui.

## Fonti
1. https://baymard.com/blog/cart-abandonment-rate (letta)
2. https://baymard.com/blog/checkout-flow-average-form-fields (letta)
3. https://baymard.com/blog/make-guest-checkout-prominent (letta)
4. https://baymard.com/blog/delayed-account-creation (letta)
5. https://baymard.com/learn/reduce-cart-abandonment (solo ricerca)
6. https://www.nngroup.com/articles/ten-usability-heuristics/ (letta)
7. https://www.nngroup.com/articles/why-you-only-need-to-test-with-5-users/ (letta: ogni utente trova in media il 31% dei problemi)
8. https://www.oreilly.com/library/view/dont-make-me/9780133597271/ch01.xhtml (solo ricerca, indice)
9. https://web.dev/case-studies/vitals-business-impact (letta)
10. https://web.dev/case-studies/vodafone (letta)
11. https://web.dev/articles/vitals (letta)
12. https://web.dev/case-studies/renault (solo ricerca)
13. https://github.com/w3c/wcag (criteri 1.4.3, 2.5.8, 3.3.2, 3.3.7, 3.3.8, 3.2.6, letti dal repository ufficiale)
14. Codice del sito, sola lettura: `components/checkout/ShippingAddressForm.tsx`, `components/checkout/CouponInput.tsx`, `app/checkout/page.tsx`, `lib/analytics/posthog.tsx`
