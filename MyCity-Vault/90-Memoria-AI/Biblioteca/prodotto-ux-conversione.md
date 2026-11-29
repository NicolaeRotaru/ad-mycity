---
tipo: biblioteca
scaffale: prodotto-ux-conversione
data: 2026-11-28 14:10
senior: ux-designer
---
# Scaffale: come si fa un sito che vende

**In due righe:** la gente lascia il carrello per costi tardivi, account obbligatori, moduli lunghi ed errori, non per il design brutto. Per MyCity il guadagno sta nel misurare dove cade la gente a Piacenza e nel testare con 5 persone vere.

## Il punto adesso
- **Fatto:** lo scaffale raccoglie le ricerche gratuite di Baymard, Nielsen Norman Group, Krug, web.dev e WCAG 2.2, tradotte in dieci mosse per il checkout di MyCity.
- **In corso:** niente.
- **Tocca a te:** leggere la sezione «Cosa cambia per MyCity» e decidere se far partire i 5 test con persone di Piacenza.

## In parole semplici
Ho studiato le ricerche gratuite di Baymard sul carrello e sul pagamento. Ho letto le dieci regole di Nielsen Norman Group e le idee di Steve Krug. Ho aggiunto i casi di web.dev sulla velocità e le regole di accessibilità WCAG 2.2.
Il risultato in una frase: **il carrello si abbandona per costi tardivi, account obbligatori, moduli lunghi ed errori.**
Su 100 carri riempiti, circa 70 non finiscono in acquisto. Una parte di quella gente curiosava. Il resto lo possiamo recuperare togliendo attrito, non aggiungendo funzioni.
Il checkout di MyCity è già snello. Ha un solo campo nome, chiede il login alla fine e tiene il coupon nascosto. Il guadagno ora sta in due mosse: **misurare dove cade la gente a Piacenza** e provare il percorso con 5 persone vere.
Con un solo negozio vero (Pane Quotidiano) i numeri di traffico sono troppo piccoli per un A/B test. Il test con persone vere vale più dei grafici.

## Gli esperti e perché proprio loro

### Baymard Institute
- **Di cosa è esperto:** carrello, pagamento, moduli degli e-commerce.
- **Perché è autorevole:** test su persone vere per oltre 10 anni e benchmark di 60 siti grandi. È il riferimento citato da Sony PlayStation e simili.
- **Cosa ho letto, una pagina per riga.**
  - [Tasso di abbandono carrello](https://baymard.com/blog/cart-abandonment-rate).
  - [Meno campi nel pagamento](https://baymard.com/blog/checkout-flow-average-form-fields).
  - [Acquisto come ospite](https://baymard.com/blog/make-guest-checkout-prominent).
  - [Account solo alla fine](https://baymard.com/blog/delayed-account-creation).
- **Costo:** gratis le pagine citate. Il benchmark completo è a pagamento.

### Jakob Nielsen / Nielsen Norman Group
- **Di cosa è esperto:** usabilità, regole generali di interfaccia, test con pochi utenti.
- **Perché è autorevole:** Nielsen ha scritto le 10 regole nel 1994 e le ha riviste nel 2024. NN/g fa ricerca da trent'anni.
- **Cosa ho letto, una pagina per riga.**
  - [Le 10 regole](https://www.nngroup.com/articles/ten-usability-heuristics/).
  - [Perché bastano 5 utenti](https://www.nngroup.com/articles/why-you-only-need-to-test-with-5-users/) – solo riassunto da ricerca.
- **Costo:** articoli gratis. Report e corsi sono a pagamento.

### Steve Krug
- **Di cosa è esperto:** usabilità semplice, test fatti in casa.
- **Perché è autorevole:** autore di *Don't Make Me Think*, il libro di usabilità web più letto.
- **Cosa ho letto:** solo riassunti e indice, cioè [O'Reilly, capitolo 1](https://www.oreilly.com/library/view/dont-make-me/9780133597271/ch01.xhtml).
- **Costo:** libro a pagamento.

### web.dev (Google Chrome)
- **Di cosa è esperto:** velocità e Core Web Vitals.
- **Perché è autorevole:** è il team che ha definito le soglie. Porta casi con numeri di aziende vere.
- **Cosa ho letto, una pagina per riga.**
  - [Impatto sul business](https://web.dev/case-studies/vitals-business-impact).
  - [Caso Vodafone](https://web.dev/case-studies/vodafone).
  - [Le tre misure](https://web.dev/articles/vitals).
- **Costo:** gratis.

### W3C (WCAG 2.2)
- **Di cosa è esperto:** accessibilità.
- **Perché è autorevole:** è lo standard ufficiale. Lo richiamano anche le norme europee.
- **Cosa ho letto:** i testi dei criteri 1.4.3, 2.5.8, 3.3.2, 3.3.7, 3.3.8 e 3.2.6 dal [repository ufficiale](https://github.com/w3c/wcag).
- **Costo:** gratis.

## Le idee, riscritte con parole nostre

### A. Perché si perde un carrello
- **Circa 7 carrelli su 10 non finiscono.** Media di 50 studi dal 2006 al 2025: 70,22%. Gli studi singoli stanno tra 55% e 84%. *Da:* Baymard. *Misurata* (media di sondaggi, non un test unico). *Per MyCity:* non è un voto sul nostro sito, è il rumore di fondo. Il numero che conta è il nostro, che sale o scende di mese in mese.
- **Una parte è solo curiosità.** Il 42% degli americani dice di aver lasciato il carrello «perché stava guardando». Tolti quelli, le cause vere sono:
   - costi extra troppo alti: 40%
   - consegna lenta: 20%
   - poca fiducia a dare la carta: 19%
   - account obbligatorio: 18%
   - pagamento lungo o complicato: 17%
   - errori o sito che si blocca: 17%
   - resi poco chiari: 13%
   - totale non visibile subito: 12%
   - carta rifiutata: 10%
   - pochi metodi di pagamento: 9%

   *Da:* Baymard. *Misurata* (sondaggio su americani). *Per MyCity:* il primo posto è **il costo che compare tardi**. Esempio: la spesa di Pane Quotidiano costa 18 €. A casa arriva con 3 € di consegna, che si scopre solo all'ultimo passo. Quel 3 € mostrato a pagina prodotto o nel carrello fa meno danno che a fine corsa. Il costo vero della consegna sta nel registro-fatti, non qui.
- **Il margine di recupero è grande.** Baymard stima +35,26% di conversioni possibile con un pagamento ben fatto. Stima anche 39 punti da migliorare in media sui grandi siti. *Misurata*, ma sono stime su siti grandi di Stati Uniti ed Europa, non su un fornaio.

### B. Il pagamento: meno campi, non meno passaggi
- **Contano i campi, non i passaggi.** Baymard dice che chiedersi «quanti passaggi?» è una pista sbagliata. Pesa il numero di campi da leggere e compilare. Nel 2024 la media è 5,1 passaggi e 11,3 campi. Un pagamento ideale ne ha circa 7-8, oppure 12-14 se si contano anche pulsanti e scelte. *Da:* Baymard. *Misurata.* *Per MyCity:* un pagamento lungo ma con pochi campi per schermata va bene. Non dobbiamo schiacciare tutto in una pagina solo per «avere meno passaggi».
- **Un solo campo «Nome e cognome».** Nei test, l'89% dei siti ne usa due. Molti utenti scrivono il nome intero nel primo. Su telefono l'errore costa ancora di più. *Misurata.* *Per MyCity:* lo facciamo già. Il campo «Nome e cognome» sta in `components/checkout/ShippingAddressForm.tsx`.
- **«Indirizzo riga 2» nascosto.** Il 75% dei siti lo mostra sempre. Chi non ne ha bisogno si ferma a chiedersi cosa metterci. Meglio la compilazione automatica dell'indirizzo, oppure la riga 2 dietro un «aggiungi scala/interno». *Misurata.* *Per MyCity:* da noi c'è un solo campo «Indirizzo». Va bene per un paese dove scala e interno stanno già nell'indirizzo.
- **Il campo «codice sconto» fa uscire dal sito.** Gli utenti lo vedono e vanno su Google a cercare un codice. Molti non tornano. Soluzione: un link ripiegato, non un campo aperto. *Misurata.* *Per MyCity:* il nostro coupon è già un bottone da 44 px (`CouponInput.tsx`). Resta da sapere se è chiuso di default.
- **Account solo alla fine, ospite ben visibile.** Il 42% dei siti chiede l'account all'inizio. Il 47% di quelli che offrono l'acquisto da ospite non lo rende abbastanza visibile. Se l'utente non lo vede, è come se non ci fosse. Meglio un pulsante chiaro, non un link piccolo. L'account si propone solo nella pagina di conferma. *Misurata.* *Per MyCity:* il codice del checkout ha già il «defer-the-wall». L'indirizzo digitato da ospite si recupera dopo l'accesso (`app/checkout/page.tsx`). È la scelta giusta.

### C. Le dieci regole di Nielsen (le più utili per noi)
Misurate nel senso di «distillate da 30 anni di test». Sono regole di massima, non numeri.
- **Tenere informato l'utente** (regola 1): dopo ogni tap, una risposta subito. Esempio: «Ordine inviato a Pane Quotidiano, ti scrive entro le 17».
- **Parlare come la persona** (regola 2): niente gergo. «Ritiro in negozio», non «click and collect». «Costo consegna», non «shipping fee».
- **Uscita di emergenza** (regola 3): si deve poter tornare indietro senza perdere quello che si è scritto.
- **Prevenire l'errore** (regola 5): meglio impedire che spiegare. Il CAP vuole la tastiera numerica. Il telefono vuole la tastiera del telefono. Questo è già fatto con `inputMode`.
- **Riconoscere, non ricordare** (regola 6): mostra l'indirizzo salvato, non chiedere di riscriverlo.
- **Errori in parole umane** (regola 9): dire cosa è successo e come sistemarlo.

### D. Krug: non farmi pensare
Fonte: solo riassunti e indice (vedi «Cosa non ho verificato»). Qui sono idee da *opinione di un esperto*, confermate dai test di Baymard.
- **La prima legge: ogni pagina deve essere ovvia.** Se l'utente deve fermarsi a capire, qualcosa non va. *Opinione.*
- **Il «serbatoio di buona volontà».** Ogni persona arriva con un po' di pazienza. Ogni intoppo la svuota, per esempio un costo nascosto o un modulo che cancella i dati. *Opinione.* *Per MyCity:* l'anziano di Piacenza ha un serbatoio più piccolo e meno tolleranza ai gerghi.
- **Il test del bagagliaio:** lasciati su una pagina a caso, devi capire in pochi secondi dove sei, che sito è e cosa puoi fare. *Opinione.* Si fa in 10 minuti con il telefono.
- **Testare poco e spesso.** Con 5 persone si trovano la maggior parte dei problemi grossi. Meglio tre piccoli giri da 5 che un grande da 15. Se i gruppi sono diversi (anziano, familiare, negoziante), servono 3-4 persone per gruppo. *Da:* Nielsen (articolo del 2000), confermato da NN/g. *Opinione calcolata su modello*, valida solo per test qualitativi, non per percentuali.

### E. Velocità
- **Soglie di Google:** una pagina è «buona» se il contenuto principale appare entro 2,5 secondi (LCP). Non deve spostare il layout oltre 0,1 (CLS). Deve rispondere ai tocchi entro circa 200 ms (INP). Si misura sul 75° percentile dei visitatori. *Da:* web.dev. *Misurata.* Il valore 200 ms non l'ho visto nel testo scaricato: va riverificato.
- **Vodafone Italia:** LCP migliorato del 31%, **+8% di vendite**, +15% sui contatti (da visita a lead) e +11% da visita a carrello. Misurato con un A/B test lato server. *Misurata.* Per MyCity: azienda enorme, effetto su traffico enorme. Da noi il test A/B non regge, ma la direzione sì. Le tecniche usate sono economiche: HTML della parte importante già pronto, meno JavaScript che blocca, immagini ridimensionate.
- **Renault** misura le Web Vitals insieme alle metriche di business, per legare velocità e rimbalzi. *Opinione operativa.* Per MyCity: il sito ha già `web-vitals` collegato a PostHog (`lib/analytics/posthog.tsx`), quindi la misura c'è.

### F. Accessibilità (WCAG 2.2)
- **Contrasto del testo almeno 4,5 a 1**, e 3 a 1 per testo grande. È il criterio 1.4.3, livello AA. Per l'over-60 è il prodotto, non un extra.
- **Bersagli da toccare di almeno 24×24 pixel** (2.5.8, AA), oppure distanziati. È il minimo di legge. I test su pollici incerti chiedono più di 24. Il nostro standard di 44 px è giusto. I 44 px stanno in WCAG 2.5.5 AAA, che non ho riletto.
- **Non chiedere due volte la stessa cosa** nello stesso percorso (3.3.7, livello A). Se l'indirizzo di consegna c'è già, compilalo da solo o offrilo da scegliere. Questa è nuova in WCAG 2.2.
- **Accesso senza prove di memoria** (3.3.8, AA): chi entra non deve essere obbligato a ricordare una password o a risolvere un puzzle se non c'è un'alternativa. Per MyCity: il collegamento via email o SMS è meglio di una password da ricordare.
- **Aiuto sempre nello stesso posto** (3.2.6, livello A): il link «aiuto» o il telefono compare nello stesso punto in ogni pagina.
- **Etichette vere sui campi** (3.3.2, A): non solo un segnaposto che sparisce quando scrivi.

### G. Un test in casa, passo per passo (sintesi mia di Krug e Nielsen)
Idea mia, costruita su Krug e Nielsen: *opinione ragionata*, non misura.
- Si sceglie un compito vero: «Ordina il pane di Pane Quotidiano per domani mattina».
- Si siede accanto una persona, con il suo telefono, e si dice solo il compito. Niente suggerimenti.
- Si chiede di pensare ad alta voce. Si annota dove si ferma più di 5 secondi, dove torna indietro, dove sbaglia.
- Si conta: finisce da sola? Quanti tocchi? Quanto tempo? Dove ha esitato?
- Dopo 5 persone, si sistemano i 3 problemi che si ripetono e si rifà il giro. Un problema visto da una sola persona si annota, non si corregge subito.
- Esempio: se 3 su 5 non trovano dove si vede il costo di consegna, la correzione è spostare quel costo, non cambiare il colore del pulsante.

## Cosa cambia per te
Le mosse sono ordinate da quelle che si vedono in cassa prima.
- 🟢 **Mostrare il costo di consegna e il totale già nel carrello e a pagina prodotto.** Passa le cinque domande. Cambia l'abitudine di sorprendersi a fine corsa. Serve a ogni negozio con consegna e non dà lavoro al negoziante. Non tocca nessun paletto. Si vede in 2-4 settimane nel tasso di carrelli conclusi. Sul sito va verificato se già avviene: non l'ho controllato in tutte le pagine.
- 🟡 **Misurare dove cade la gente nel carrello:** carrello, indirizzo, pagamento, conferma, con PostHog già presente. Serve a non indovinare. Tocca solo la lettura dei dati. Con pochi ordini di Pane Quotidiano il numero è piccolo, quindi si guardano i singoli casi e non la percentuale.
- 🟡 **5 test con persone di Piacenza** (anziani, o un familiare che compra per loro) su telefono: «ordina il pane per domani». Costo: un'ora a persona. Si vede in 2-4 settimane. Si fa con l'aiuto dei partner, non assumendo.
- 🟢 **Controllare che «Ospite» sia un pulsante vero, in alto, non un link piccolo.** L'account va chiesto solo dopo l'ordine. Il codice sembra già andare in questa direzione, ma va verificato a schermo.
- 🟢 **Controllare che il campo coupon sia chiuso di default** e che i nostri tasti siano ≥44 px su tutto il checkout.
- 🟢 **Rivedere contrasto ed etichette** sulle pagine carrello e checkout con uno strumento gratuito come Lighthouse. La pagina `accessibility` è già presente nel sito.
- 🟡 **Tenere sotto controllo la velocità del sito:** LCP sotto 2,5 s da telefono su rete lenta, sulle pagine home, prodotto e carrello. È gratis con i dati già raccolti da web-vitals.
- 🟢 **Parole umane negli errori del checkout.** Scrivere «Il CAP deve avere 5 numeri», non «Campo non valido».
- 🟡 **Accesso senza password** (link per email o SMS) per clienti ricorrenti. Va ragionato con chi si occupa di sicurezza. Tocca il login, quindi si prepara e si accoda.
- 🔴 **Non toccare il flusso del pagamento senza firma di Nicola.** Qualunque modifica visibile ai clienti veri passa dalla regola d'oro.

## Cosa devi fare
Decidere sulle tre mosse gialle: misurare dove cade la gente, fare i 5 test a Piacenza e valutare l'accesso senza password. Le verdi le faccio io. La rossa, cioè il flusso del pagamento, aspetta la tua firma.

## Regole proposte per il quaderno del senior
Testo pronto da incollare nel KIT di ux-designer, **non incollato**: lo decide Nicola.
- Prima di proporre un cambiamento al carrello o al pagamento, scrivere quale motivo di abbandono noto lo muove (costo, account, fiducia, lunghezza, errori). Citare il numero Baymard o il nostro.
- Contare i campi, non i passaggi. Una schermata nuova che aggiunge un campo deve toglierne un altro.
- Il costo totale (consegna compresa) si mostra prima del pagamento, mai solo alla fine.
- L'account si propone dopo l'ordine, mai prima. L'acquisto da ospite è un pulsante, non un link.
- Nessun campo «codice sconto» aperto di default.
- Ogni schermata nuova dichiara contrasto ≥4,5:1, tocchi ≥44 px ed etichette visibili. Non chiede di ripetere un dato già dato.
- Prima di consegnare un flusso: test con 5 persone vere (gruppi diversi: 3-4 a gruppo). Con meno di 5, dirlo e dichiarare la fiducia al 50%.
- Un esperimento A/B si propone solo se il traffico lo regge. Altrimenti si fanno test con persone e un confronto prima/dopo, dichiarato come tale.

## Cosa non fa per noi
- **Cifre americane e di grandi siti.** Il 70% di abbandono e il +35% di Baymard vengono da siti enormi di Stati Uniti ed Europa. Per un fornaio con pochi ordini sono ordini di grandezza, non obiettivi.
- **A/B test come Vodafone.** Servono migliaia di visite al giorno. Da noi no: si fa con test a persone.
- **Offerte, conto alla rovescia, «solo 2 rimasti».** Funzionano su certi siti. Sono però dark pattern che ledono la fiducia e vanno contro il tono di MyCity, quindi non li proponiamo.
- **Dynamic pricing e altri elementi della lista «NON COSTRUIRE»** non vengono toccati da nulla di quanto sopra.
- **Pagina di pagamento con tanti metodi alternativi** (il 9% cita pochi metodi). Da noi i metodi li sceglie chi si occupa dei pagamenti, non questo scaffale.
- **Programma fedeltà o app da installare.** Aggiunge fatica e rompe il paletto «nessuna app nuova da imparare».

## Da comprare
- **Steve Krug, *Don't Make Me Think, Revisited*** (terza edizione). Poco più di 200 pagine, si legge in un pomeriggio. Non l'ho letto: ho solo riassunti e indice. Vale per il capitolo sul test in casa e per i modi di fare test con pochi soldi.
- **Baymard Premium (benchmark del pagamento).** Costa di solito centinaia di euro l'anno. **Non lo consiglio ora**: le pagine gratuite bastano per la nostra scala. Da riconsiderare solo se le vendite lo giustificano.
- **Nielsen Norman Group, rapporto «Shopping Carts, Checkout and Registration».** Cercare il prezzo attuale prima di decidere. Non l'ho letto. Utile solo se il tetto di spesa lo permette.

## Cosa non ho verificato
- **Krug:** non ho letto il libro, né pagine ufficiali del suo sito. Le tre leggi complete non le ho potute verificare. Ho riportato solo il «serbatoio di buona volontà», il test del bagagliaio e la prima legge. Li confermano più riassunti e l'indice O'Reilly. È il punto più debole dello scaffale.
- **NN/g:** ho letto per intero le 10 regole. La regola dei 5 utenti l'ho letta per esteso (articolo del 2000: un utente trova in media il 31% dei problemi). Non ho letto i rapporti a pagamento su carrello e checkout.
- **Baymard:** ho letto le quattro pagine citate. Non ho letto il benchmark a pagamento. Non ho letto nemmeno le pagine sugli errori di validazione e sul numero di metodi di pagamento. Un riassunto di ricerca riportava il 62% di ospiti poco visibili, ma nella pagina letta c'è 47%. Ho usato il dato letto. Baymard dice che sta rifacendo i test e prevede nuovi risultati nel secondo trimestre 2027.
- **web.dev:** ho letto il testo del caso Vodafone e delle tre misure. Il valore 200 ms per INP non era nel testo estratto. Lo conosco, ma va riverificato.
- **WCAG:** ho letto i testi ufficiali di 6 criteri dal repository w3c su GitHub. Non ho letto l'intero documento né le pagine «Understanding».
- **Il sito vero:** ho guardato il codice solo a campione (modulo indirizzo, coupon, login differito, web-vitals). Non ho verificato come appare a schermo. Non so se il costo di consegna compare presto e non ho misurato il contrasto reale. Non ho dati di abbandono di MyCity.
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
