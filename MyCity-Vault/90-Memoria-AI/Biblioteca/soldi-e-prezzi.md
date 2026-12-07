---
tipo: biblioteca
scaffale: soldi-e-prezzi
data: 2026-11-28 14:27
senior: finanza
---
# Scaffale: i conti di un marketplace locale

**In due righe:** quali numeri guardare in un marketplace e come fissare il prezzo, secondo gli esperti che ho letto. La conclusione per MyCity sta qui sotto.

## Il punto adesso
- **Fatto:** lo scaffale raccoglie 15 idee sui conti di un marketplace, con gli esperti che le sostengono e cosa cambia per MyCity.
- **In corso:** niente.
- **Tocca a te:** leggere le 9 proposte in «Cosa cambia per MyCity». La numero 4, la garanzia al posto della metà prezzo, è una tua decisione.

## In parole semplici
Ho studiato come si tengono i conti di un marketplace: quali numeri guardare, se far pagare una percentuale o un
abbonamento, come si fissa il prezzo di un abbonamento, come girano i soldi tra cliente, MyCity e negozio.
La cosa più utile per MyCity è questa: **il canone è il ricavo che regge, la percentuale no.** Il cliente resta
del negozio, quindi il secondo ordine di pane può passare su WhatsApp e la percentuale sparisce. Il canone resta.
Seconda cosa utile: «bonifico un'ora dopo la consegna» non vuol dire «soldi in banca tra un'ora». Va spiegato bene.

## Gli esperti e perché proprio loro
| Chi | Di cosa è esperto | Perché è autorevole | Cosa ho letto | Gratis? |
|---|---|---|---|---|
| Jeff Jordan, Li Jin, D'Arcy Coolican, Andrew Chen (a16z) | metriche dei marketplace | investitori in Airbnb, Instacart, Thumbtack; Jordan ha guidato OpenTable | 13 metriche e glossario, **letti**. Link in Fonti, numeri 1 e 2 | gratis |
| Bill Gurley (Benchmark) | quanto può prendere una piattaforma | investitore in Uber, OpenTable, Zillow; il suo saggio sul tema è un classico | «A Rake Too Far», **solo estratti dalla ricerca**. Il sito è bloccato. Link in Fonti, numero 12 | gratis |
| Paul Graham (Y Combinator) | quando un'azienda sta in piedi | ha visto da vicino migliaia di startup | «Default Alive or Default Dead?», **letto**. Link in Fonti, numero 3 | gratis |
| Kevin Hale (Y Combinator) | prezzo per chi parte da zero | ex partner YC, fondatore di Wufoo | «Startup Pricing 101», **letto** in trascrizione. Link in Fonti, numero 4 | gratis |
| Madhavan Ramanujam e Pete Flint | disponibilità a pagare | Ramanujam (Simon-Kucher) ha fatto i prezzi di molte aziende tech. Flint (NFX) ha fondato Trulia | «The Hidden World of Pricing», **letto**. Link in Fonti, numero 5 | gratis, il libro è a pagamento |
| NFX | come si avvia un marketplace | fondo specializzato in effetti di rete | «19 tattiche», **letto**. Link in Fonti, numero 6 | gratis |
| Stripe | soldi su Connect, payout | è il sistema che MyCity usa già | 5 pagine di docs.stripe.com, **lette** (elenco in Fonti) | gratis |
| David Skok (Matrix Partners) | metriche degli abbonamenti | il suo «SaaS Metrics 2.0» è il testo di riferimento | **solo riassunti di terzi** (sito bloccato) | gratis |
| Patrick Campbell (ProfitWell) | prezzi degli abbonamenti | ha studiato i prezzi di migliaia di aziende in abbonamento | **solo riassunti di terzi** | gratis |

## Le idee, riscritte con parole nostre

### 1. Tre numeri che non si confondono mai
**L'idea.** Il transato (GMV, tutto quello che i clienti pagano) non è il ricavo. Il ricavo è solo la parte che
il marketplace trattiene. a16z lo dice secco: «GMV does not equal revenue». La cassa è un terzo numero ancora:
quello che resta in banca dopo aver pagato i negozi, Stripe e i rimborsi.
**Da chi.** a16z, 13 metriche e glossario. **Solidità:** opinione di esperti, ma è una definizione contabile.
**Per MyCity.** Un ordine da 20 euro da Pane Quotidiano porta 20 euro di GMV. Il ricavo è la percentuale
(`pricing.commissione`): con quella di oggi, 2 euro. La cassa è ancora meno, dopo il costo di Stripe. I 18 euro del negozio
passano dal conto Stripe di MyCity ma **non sono nostri**: sono soldi degli altri in transito.

### 2. Commissione o abbonamento: la percentuale alta è un ombrello per i concorrenti
**L'idea.** Una percentuale alta fa crescere i ricavi in fretta, ma alza i prezzi per tutti. Lascia spazio a chi
arriva dopo e costa meno. Gurley la chiama «a pricing umbrella» e scrive che la mossa più pericolosa per una
piattaforma è prezzare troppo alto. La formula che lui preferisce: percentuale modesta e tanto volume.
**Da chi.** Bill Gurley, 2013. **Solidità:** opinione (letta solo negli estratti, vedi in fondo).
**L'idea collegata.** Secondo a16z la percentuale va da poche unità fino a circa il 35%. Sale se la piattaforma
fa anche il lavoro fisico, per esempio la consegna. In Italia le piattaforme di consegna prendono circa il 15%
come semplice vetrina e circa il 30% se consegnano loro. Sono dati di giornali di settore, non ufficiali.
**Per MyCity.** La nostra percentuale (`pricing.commissione`) sta in basso, anche se a volte consegniamo noi. È un buon argomento di vendita
(«costa un terzo di Glovo»). Però **da solo non paga una consegna**: vedi l'idea 6.

### 3. La fuga: il cliente che passa a WhatsApp porta via la percentuale
**L'idea.** Quando compratore e venditore si conoscono, il secondo acquisto si fa fuori dalla piattaforma per non
pagare la percentuale. a16z la chiama disintermediazione, o fuga. Gli acquisti che si ripetono sempre con lo
stesso venditore («monogami») fuggono più facilmente.
**Da chi.** a16z, glossario. **Solidità:** opinione, osservata su molti marketplace.
**Per MyCity.** Il pane si compra sempre dallo stesso forno: è l'acquisto «monogamo» per eccellenza. E la nostra
regola dice che il cliente è del negozio (CONTESTO, paletto 2). Quindi la percentuale fugge **per scelta
nostra**, ed è giusto così. Il ricavo che non fugge è il canone. Ripeto con altre parole: la percentuale è un
extra, il canone è lo stipendio di MyCity.

### 4. Prima lo strumento a un lato, poi la rete
**L'idea.** Si vende a un lato uno strumento che gli serve da subito. Lo si tiene legato mentre arriva l'altro
lato. OpenTable vendeva il software delle prenotazioni ai ristoranti; StyleSeat l'agenda ai parrucchieri.
**Da chi.** NFX, tattica 7. **Solidità:** opinione con esempi veri.
**Per MyCity.** È già il nostro modello: abbonamento con servizi (foto, social, scheda Google) più la vetrina
sul marketplace. Il negozio paga per il servizio che vede oggi. I clienti del marketplace arrivano dopo.

### 5. Il prezzo si fissa sul valore, non sul costo
**L'idea.** Ci sono due modi: costo più ricarico, oppure valore portato al cliente. Il secondo permette di chiedere
molto di più. Hale: l'errore numero uno delle startup è chiedere troppo poco. Chi compra per primo non cerca lo
sconto. Se costi poco, sembra che ci sia una fregatura.
**Da chi.** Kevin Hale, YC. **Solidità:** opinione di chi ha visto centinaia di startup.
**Per MyCity, un esempio di conto.** Il canone si ripaga solo col margine sulle vendite in più. Se un forno
guadagna il 30% su quello che vende (ipotesi da verificare), per ripagare un canone deve vendere in più circa
3,3 volte il canone ogni mese. Questo è il numero da mostrare al negozio nel report: «hai venduto X in più».

### 6. La conversazione sul prezzo si fa prima, con tre domande
**L'idea.** Chiedere «quanto pagheresti?» non funziona: le persone non sanno dare cifre assolute. Funzionano tre
domande dopo aver spiegato il valore. Qual è un prezzo accettabile? Quale caro? Quale troppo caro? Il prezzo
«caro» di solito è quello allineato al valore. Ramanujam: le persone sono «absolutely meaningless but
relatively smart», cioè sbagliano le cifre ma sanno confrontare.
**Da chi.** Ramanujam con Flint, NFX 2021; Superhuman l'ha usato con centinaia di utenti. **Solidità:** misurata
nei loro progetti (migliaia secondo lui), ma i dati non sono pubblici.
**Per MyCity.** Il listino in `pricing.abbonamento` è molto più alto delle prove che avevamo. Quelle prove
(CONTESTO, paragrafo 5) dicevano: 50 euro al mese è un impulso, 100 richiede un ritorno visibile. Oggi vendiamo
un'altra cosa (servizi d'agenzia, non solo la vetrina), quindi il paragone giusto è il prezzo di un'agenzia.
Ma nessuno l'ha ancora misurato su negozi di Piacenza.

### 7. Il «metro» del prezzo deve crescere col valore
**L'idea.** Il metro è la cosa su cui si paga: a utente, a ordine, a fascia. Funziona se il cliente vuole che
cresca, anche pagando di più. Pagare per utente di solito è sbagliato: il valore non sta nel numero di utenti.
**Da chi.** Campbell, di ProfitWell. **Solidità:** opinione basata su dati di molte aziende (letti di seconda mano).
**Per MyCity.** Le tre fasce crescono per quantità di servizi. Funziona se il negozio sente che più servizi
vogliono dire più incassi. Se non lo sente, scende di fascia o disdice.

### 8. Contribuzione per ordine: si guarda il singolo ordine prima del totale
**L'idea.** Gli effetti di rete si vedono nei conti per ordine. Mercato per mercato, servono meno incentivi e
crescono i clienti che arrivano da soli. Per i marketplace locali bisogna seguire i conti città per città.
**Da chi.** a16z, metrica «unit economics». **Solidità:** opinione.
**Per MyCity, un esempio di conto.** Ordine da 20 euro, percentuale di oggi 2 euro. Costo carta di Stripe: supponiamo
mezzo euro (da leggere sul conto Stripe, non verificato). Consegna con un rider: 3-5 euro
(`logistica.consegne-e-kit`), diciamo 4. Risultato: 2 − 0,50 − 4 = **meno 2,50 euro a ordine**, se il cliente
non paga la consegna. E la consegna fatta da Nicola non è gratis: costa ore, l'unica cosa che con zero
dipendenti non si può comprare.

### 9. Concentrazione: quanto pesa il negozio più grande
**L'idea.** Un marketplace è più sano se nessun venditore pesa troppo. Si misura con la quota di GMV dei primi
venditori. Se uno se ne va, porta via una fetta grossa.
**Da chi.** a16z. **Solidità:** opinione.
**Per MyCity.** Oggi Pane Quotidiano è l'unico negozio vero: pesa il 100%. È il rischio massimo. Non è una
colpa, è la fase. Ma va scritto in ogni report finché non scende sotto la metà.

### 10. Le coorti: chi arriva dopo deve restare di più
**L'idea.** Se la rete migliora, i clienti arrivati dopo dovrebbero tornare di più di quelli arrivati prima.
Anche in euro: chi paga un abbonamento dovrebbe restare più a lungo. Attenzione però: i primi clienti sono
spesso i più entusiasti, e falsano il confronto.
**Da chi.** a16z, metriche di ritenzione. **Solidità:** opinione.
**Per MyCity.** Il cancello della fase 0 è già scritto: più del 40% di riacquisto a 8 settimane (CONTESTO,
paragrafo 7). Ogni mese una riga: coorte di ottobre, di novembre, quanti sono tornati.

### 11. Il canone si misura come un abbonamento: quanti restano e in quanto si ripaga
**L'idea.** Per gli abbonamenti valgono due regole note: il valore di un cliente nel tempo deve essere almeno
3 volte quanto è costato acquisirlo. Il costo d'acquisto va recuperato in meno di 12 mesi.
**Da chi.** David Skok, letto solo in riassunti di terzi. **Solidità:** opinione diffusa, ma un critico nota
che se il valore nel tempo è una stima debole, anche il 3 a 1 lo è.
**L'idea collegata.** I piccoli negozi disdicono spesso. Le stime che girano dicono circa il 3% al mese.
Il dato viene da Point Nine e SaaStr, che lo riportano senza ricerca propria.
**Per MyCity.** Il primo mese gratis dell'abbonamento (listino del 05/12/2026), e prima la metà prezzo, **è** costo d'acquisto, come il kit QR e vetrofania in
copisteria. Lo stesso vale per le ore di Nicola. Si contano tutti.

### 12. Sta in piedi o no? «Default alive»
**L'idea.** Con le spese di oggi e la crescita degli ultimi mesi, arrivi in utile prima di finire i soldi?
Graham la chiama «default alive», cioè vivo per inerzia. L'opposto è «default dead», morto per inerzia. Il pericolo è
accorgersene tardi: spese ferme, crescita lenta, niente tempo per rimediare. Lui lo chiama «fatal pinch».
**Da chi.** Paul Graham, ottobre 2015. **Solidità:** opinione di chi ha visto migliaia di startup.
**Per MyCity.** Zero dipendenti vuol dire spese fisse basse e quasi ferme. È un vantaggio enorme: bastano pochi
canoni pagati per essere vivi per inerzia. Il conto si fa così: spese fisse del mese diviso margine di un
canone, dopo la parte del partner SDG. Mi mancano entrambi i numeri (vedi in fondo).

### 13. Come girano i soldi su Stripe nel nostro caso
**L'idea.** Stripe Connect ha tre modi di incassare. MyCity usa il terzo, «addebiti e trasferimenti separati»:
il cliente paga MyCity, poi MyCity trasferisce la sua parte al negozio (l'ho visto nel codice del sito).
In questo modo le spese ricadono sul conto di MyCity: commissioni Stripe, rimborsi e contestazioni carta.
Un rimborso al cliente **non** riprende da solo i soldi già girati al negozio: va stornato il trasferimento.
**Da chi.** Documentazione Stripe. **Solidità:** misurata, è il comportamento del sistema.
**Per MyCity.** Il codice storna già il trasferimento quando c'è un rimborso. Va controllato in ogni
riconciliazione mensile: ordine, incasso e trasferimento devono tornare al centesimo.

### 14. «Un'ora dopo la consegna» e i giorni veri
**L'idea.** Un trasferimento legato all'incasso (il campo `source_transaction`) parte subito. Però i soldi
diventano disponibili per il negozio solo quando sono disponibili quelli dell'incasso. In Italia l'incasso
diventa disponibile dopo 3 giorni lavorativi. Il primo pagamento di un conto nuovo dopo 7 giorni di calendario.
**Da chi.** Documentazione Stripe (payout e trasferimenti). **Solidità:** misurata.
**Per MyCity, un esempio.** Un cliente paga lunedì, il pane arriva lunedì. Il trasferimento parte lunedì alle 11.
Ma il forno vede i soldi disponibili giovedì, e in banca anche dopo, secondo il suo calendario dei
pagamenti. Il sito diceva «circa un'ora dopo la consegna»: se il negoziante capisce «in banca tra un'ora», resta deluso.
**Verifica dell'AD, 28/11/2026:** la frase è già stata tolta il 31/10/2026 (`app/seller/earnings/page.tsx`, ondata 4).
Oggi la pagina «Guadagni» prende i tempi da `tempiBonifico`. La lezione resta valida per ogni testo nuovo.

### 15. Il canone: incasso separato o trattenuta sulle vendite
**L'idea.** Stripe offre due strade per far pagare i negozi. Primo: un abbonamento normale, con il negozio come
cliente (Stripe Billing). Secondo: prelevare dal saldo Stripe del negozio («account debits»). Il secondo
costa un extra e richiede un consenso firmato.
**Da chi.** Documentazione Stripe. **Solidità:** misurata.
**Per MyCity.** Consiglio l'abbonamento separato. Una trattenuta sulle vendite sembra una tassa sul lavoro del
negozio, cioè proprio quello che il paletto 1 vieta. Il canone deve essere una riga a parte, ben visibile.

## Cosa cambia per MyCity
Prima quelle che si vedono in cassa entro 2-4 settimane.

- **Proposta 1.** 🟢 verde — **Riconciliazione a tre vie ogni mese**, partendo dagli ordini di Pane Quotidiano: ordine,
   incasso Stripe, trasferimento al negozio, con rimborsi e storni. Più il conto in tre righe: GMV, ricavo, cassa.
   *Cinque domande:* lavoro interno. Nessuna fatica per negozio e cittadino. Nessun paletto toccato. Si vede subito.
- **Proposta 2.** ✅ già fatto il 31/10/2026, verificato dall'AD il 28/11. ~~**Correggere la frase sui tempi del bonifico** sul sito, in un branch. Frase proposta: «il bonifico parte
   un'ora dopo la consegna. I soldi sono disponibili dopo circa 3 giorni lavorativi dal pagamento, 7 il primo».
   Prima va letta la pagina «Guadagni» per vedere cosa dice davvero. *Cinque domande:* protegge la fiducia del
   negozio. Zero fatica in più. Nessun paletto toccato. Evita la prima delusione nelle prime settimane.~~
- **Proposta 3.** 🟢 verde — **Report «quanto ti ha reso il canone»** per ogni negozio: vendite in più via MyCity, margine
   stimato, confronto col canone. Preparo il modello. Mandarlo ai negozi è 🟡/🔴. *Cinque domande:* è il report
   in linguaggio di cassa del paletto 6. Zero fatica. È la prova del primo risultato entro 2-4 settimane.
- **Proposta 4.** 🔴 rosso, decide Nicola — **Valutare la garanzia al posto della metà prezzo**: «primo risultato o non paghi
   il primo mese». La leva è già scritta in CONTESTO, paragrafo 5. Sostituisce uno sconto che si dà a tutti. Se il
   risultato arriva, la garanzia non costa nulla. Lo sconto si paga sempre. *Cinque domande:* toglie il rischio al
   negozio. Nessuna fatica in più. Lega il prezzo al paletto 4. È un cambio di prezzo, quindi solo con la firma.
- **Proposta 5.** 🟢 verde — **Conto della consegna per ordine**: con quale spesa minima o costo di consegna l'ordine con rider
   non perde soldi. Cambiare davvero il prezzo è 🔴. *Cinque domande:* niente app nuove. Tocca il cittadino solo se
   si cambia il prezzo. Si vede in cassa subito, perché ogni ordine in perdita è cassa che esce.
- **Proposta 6.** 🟢 verde — **Prova «vivo per inerzia» una volta al mese**: spese fisse, margine per canone dopo SDG, canoni
   pagati che servono per pareggiare, mesi di autonomia. *Cinque domande:* lavoro interno. Serve a decidere quanti
   negozi firmare prima di spendere in acquisizione.
- **Proposta 7.** 🟢 verde per le domande, 🔴 per farle — **Mettere alla prova il listino** con le tre domande di Ramanujam
   (accettabile, caro, troppo caro) durante le visite di vendita, su 5-10 negozi dei segmenti in calendario.
   Scrivo il copione; le domande le fa Nicola o il partner. *Cinque domande:* nessuna funzione nuova. Capire
   il prezzo giusto evita disdette dopo il primo mese.
- **Proposta 8.** 🟢 verde — **Contare tutto il costo d'acquisto**: metà prezzo del primo mese, kit in copisteria, ore di Nicola.
   E da subito: disdette al mese e mesi per ripagare un negozio. *Cinque domande:* lavoro interno. La regola dei
   90 giorni sta in CONTESTO, paragrafo 8. Si vede solo se si misura dal primo mese.
- **Proposta 9.** 🟡 giallo — **Incassare il canone con un abbonamento Stripe separato**, non trattenuto dalle vendite del
   negozio. Costruirlo in un branch è 🟡; il primo addebito vero è 🔴. *Cinque domande:* niente app nuove per il
   negozio. Rispetta il paletto 1, perché il canone non sembra una tassa sulle vendite.

## Regole proposte per il quaderno del senior
Testo pronto da incollare in `MyCity-Vault/07-Agenti/kit/finanza-KIT.md`. **Non incollato**: lo decide Nicola.

```
## Regole dallo scaffale soldi-e-prezzi (2026-11-28)
1. Ogni report di soldi dice tre numeri separati: GMV, ricavo di MyCity, cassa. Mai uno al posto dell'altro.
   I soldi dei negozi che passano dal conto Stripe di MyCity non sono ricavo: sono soldi degli altri in transito.
2. Il canone è il ricavo che regge; la percentuale fugge per scelta (il cliente è del negozio). Nelle
   previsioni la percentuale vale come extra prudente, mai come base.
3. Contribuzione per ordine = percentuale − costo Stripe − consegna. La consegna fatta in proprio si conta
   al prezzo di un rider (registro: logistica.consegne-e-kit): è un costo ombra, non zero.
4. Riconciliazione a tre vie ogni mese: ordine ↔ incasso ↔ trasferimento, con rimborsi e storni. Con gli
   addebiti e trasferimenti separati, un rimborso NON storna da solo il trasferimento: va controllato.
5. Tempi veri: il trasferimento parte un'ora dopo la consegna, ma i soldi sono disponibili quando lo è
   l'incasso (Italia: 3 giorni lavorativi, 7 di calendario il primo). Mai promettere «in banca» prima.
6. Il primo mese scontato, il kit e le ore di Nicola sono costo d'acquisto: si sommano nei mesi per ripagare.
7. Una volta al mese la prova «vivo per inerzia»: spese fisse diviso margine per canone dopo SDG.
8. Concentrazione: in ogni report la quota di GMV del primo negozio, finché non scende sotto la metà.
9. Il prezzo si giudica sul valore portato al negozio: per un canone servono vendite in più pari a canone
   diviso margine del negozio. Se il report non lo mostra, il rischio disdetta è alto: segnalalo.
10. Nessun numero di listino copiato qui o nei report: si cita pricing.abbonamento e pricing.commissione.
```

## Cosa non fa per noi
- **Visibilità all'asta tra negozi** (Gurley la suggerisce: i venditori che vogliono più spazio pagano di più).
  Somiglia ai «prezzi che ballano» della lista da non costruire. E con un negozio solo non c'è asta.
- **Pagare i negozi per entrare** (NFX, tattica 3: ClassPass pagava le palestre). Brucia cassa che non abbiamo.
  E l'esperimento del canone sospeso è già stato chiuso da Nicola.
- **«Rendere gratis qualcosa all'improvviso»** (NFX, tattica 11). Con zero dipendenti il lavoro di servizio ha un
  costo vero (il partner SDG): regalarlo vuol dire perdere su ogni negozio.
- **Alzare il prezzo del 5% finché perdi il 20% delle trattative** (Hale). È un metodo da centinaia di trattative.
  Con dieci negozi l'anno il numero non dice niente. Teniamo solo il senso: annotare ogni «no» per prezzo.
- **Tenere i soldi dei negozi più a lungo per guadagnarci** (la «leva dei tempi di pagamento» dei manuali). Sono
  soldi degli altri: rompe la fiducia, e trattenerli è anche delicato per la legge sui pagamenti.
- **Pagamenti istantanei di Stripe**: costano di più e i conti nuovi non li hanno subito. Prima va detto bene il tempo vero.
- **Passare a un altro modo di incasso Stripe**: quello attuale funziona anche per carrelli con più negozi.
  Cambiarlo costa lavoro senza un guadagno in cassa.
- **Prezzo per utente** (Campbell lo sconsiglia comunque): un forno non ha «utenti».
- **Percentuale alta come Glovo** (circa 30% con consegna): rompe l'argomento «canone fisso, il cliente è tuo».
- **Il rapporto 3 a 1 come obiettivo** (Skok): con pochi mesi di dati il «valore nel tempo» è una stima debole.
  Meglio i mesi che servono per ripagare un negozio, che si contano davvero.

## Da comprare
- **Madhavan Ramanujam e Georg Tacke, «Monetizing Innovation»** (Wiley, 2016). È il manuale su come chiedere la
  disponibilità a pagare prima di costruire. Ramanujam dice: se leggi un capitolo solo, leggi il quarto. Serve
  per il punto 7 delle proposte.
- **Andrew Chen, «The Cold Start Problem»** (2021). Come parte una rete piccola, città per città. Non l'ho letto:
  lo cito perché l'autore è uno dei quattro delle 13 metriche. Utile più allo scaffale strategia.

## Cosa non ho verificato
- **Gurley, Skok e Campbell li ho visti solo nei risultati di ricerca.** I loro siti sono bloccati dalla rete
  della sessione: abovethecrowd.com, forentrepreneurs.com e il blog di Christoph Janz rispondono 403.
- **Le tariffe Stripe in euro non le ho verificate.** La pagina globale dice 2 dollari al mese per conto attivo e
  0,25% più 25 centesimi per ogni bonifico. Nel conto Stripe di MyCity c'è il numero vero.
- **Il 3% di disdette al mese** per i piccoli negozi: lo riportano blog di settore, nessuno mostra la fonte dei dati.
- **Le percentuali di Glovo, Deliveroo e Just Eat** vengono da giornali di settore, in parte del 2020-2021.
- **Non ho letto:** le spese fisse mensili di MyCity, la parte del canone che va al partner SDG
  (`sdg.abbonamenti`), il fatto `pricing.commissione` intero. Senza questi numeri la prova «vivo per inerzia»
  non si può chiudere: sono il primo carburante da chiedere.
- **Il testo del sito sui tempi del bonifico** l'ho visto solo nel codice, in `lib/stripe/tempi-bonifico.ts`
  (la frase «circa un'ora dopo la consegna»). Non ho aperto la pagina «Guadagni» come la vede il negozio.
- **Il margine del 30% del forno** nell'esempio dell'idea 5 è un'ipotesi, non un dato di Pane Quotidiano.
- Il programma `si-capisce.mjs` non l'ho lanciato: scrive referti in altri file, e il compito era toccarne uno solo.

## Fonti
Lette davvero (pagina scaricata e letta):
1. a16z, Jordan, Jin, Coolican, Chen, «13 Metrics for Marketplace Companies», 21/2/2020 — https://a16z.com/13-metrics-for-marketplace-companies/
2. a16z, Li Jin, «The Marketplace Glossary», 18/2/2020 — https://a16z.com/the-marketplace-glossary/
3. Paul Graham, «Default Alive or Default Dead?», ottobre 2015 — https://paulgraham.com/aord.html
4. Kevin Hale, «Startup Pricing 101», YC Startup Library — https://www.ycombinator.com/library/6h-startup-pricing-101
5. Pete Flint con Madhavan Ramanujam e Rahul Vohra, «The Hidden World of Pricing», NFX, gennaio 2021 — https://www.nfx.com/post/the-hidden-world-of-pricing
6. NFX, «19 Marketplace Tactics for Overcoming the Chicken-or-Egg Problem» — https://www.nfx.com/post/19-marketplace-tactics-for-overcoming-the-chicken-or-egg-problem
7. Stripe, «Charges in a Connect integration» — https://docs.stripe.com/connect/charges
8. Stripe, «Separate charges and transfers» — https://docs.stripe.com/connect/separate-charges-and-transfers
9. Stripe, «Payouts» (tempi per Paese: Italia 7 giorni di calendario il primo, poi 3 lavorativi) — https://docs.stripe.com/payouts
10. Stripe, «Pay out to connected accounts» — https://docs.stripe.com/connect/payouts-connected-accounts
11. Stripe, «Debit connected accounts» — https://docs.stripe.com/connect/account-debits

Viste solo nei risultati di ricerca (estratti, non la pagina intera):
12. Bill Gurley, «A Rake Too Far: Optimal Platform Pricing Strategy», 18/4/2013 — https://abovethecrowd.com/2013/04/18/a-rake-too-far-optimal-platformpricing-strategy/
13. David Skok su LTV e CAC, tramite riassunti:
    - https://www.forentrepreneurs.com/ltv-cac/
    - https://chartmogul.com/blog/saas-growth-lessons-from-david-skok-at-saastock-on-tour-nyc
    - https://www.kellblog.com/the-ultimate-saas-metric-ltv-cac/
14. Patrick Campbell sul metro del prezzo, tramite riassunti — https://ltse.com/insights/product-pricing-for-startups-value-metrics · https://productled.com/value-metrics/
15. Stripe, prezzi di Connect, pagina globale:
    - https://stripe.com/connect/pricing
    - https://support.stripe.com/questions/monetizing-payments-with-stripe-connect
16. Disdette dei piccoli clienti — https://writing.pointnine.com/p/saas-metrics-benchmarking-your-churn · https://www.saastr.com/the-challenge-with-smb-saas-high-growth-can-only-mask-high-churn-for-just-so-long/
17. Percentuali delle piattaforme di consegna in Italia — https://www.gamberorosso.it/notizie/quanto-costa-il-food-delivery-ai-ristoranti-conviene-davvero/ · https://www.scattidigusto.it/delivery-commissioni-fino-al-50-i-ristoranti-invocano-laiuto-del-governo
18. a16z, software come primo aggancio per l'offerta — https://a16z.com/healthcare-marketplaces-where-art-thou/
19. Ramanujam, «It's Price Before Product. Period.», First Round Review — https://review.firstround.com/its-price-before-product-period/

Dal nostro codice e dalla nostra memoria (non sono esperti, sono i fatti di casa):
- `MyCity-Vault/90-Memoria-AI/registro-fatti.json`, fatti `pricing.abbonamento` e `logistica.consegne-e-kit`
- `CONTESTO_BUSINESS.md`, paragrafi 3-8
- codice del sito, file `lib/stripe/payout.ts`: addebiti e trasferimenti separati, `source_transaction`, storni
- codice del sito, file `lib/stripe/tempi-bonifico.ts`: attesa di un'ora dopo la consegna
