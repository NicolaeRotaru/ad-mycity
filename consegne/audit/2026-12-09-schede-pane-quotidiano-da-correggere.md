---
tipo: proposta
reparto: qualita-schede
colore: rosso
data: 2026-12-09 23:55
fonte: flusso n8n «21b · Controllo delle schede prodotto», prima corsa del 2026-12-10 00:35, e le foto delle etichette guardate a mano
---

# Le schede di Pane Quotidiano da correggere

> **In due righe.** Tre alimenti di Pane Quotidiano sono in vendita senza allergeni né ingredienti, il kefir di capra senza allergeni, il pesto con la marca sbagliata. Qui c'è cosa scrivere in ogni scheda; correggerle tocca al negozio o a te.

## In parole semplici

Questa pagina dice cosa correggere nelle schede prodotto di Pane Quotidiano, e serve a farlo in una volta sola. Il controllo nuovo ha guardato le 8 schede del marketplace. Cinque sono di Pane Quotidiano e hanno dati mancanti o sbagliati. I tre alimenti senza allergeni e senza ingredienti sono l'hummus, il pesto e il budino alla vaniglia (sulla scheda «pudding»). Per legge allergeni e ingredienti vanno mostrati prima dell'acquisto. Il kefir di capra ha gli ingredienti ma non gli allergeni, e il latte c'è.

Ho anche guardato le foto delle etichette una per una. Sul pesto la marca della scheda è sbagliata: la scheda dice «Artigiani del Madouri», l'etichetta dice «Artigiana Amadori».

## Cosa cambia per te

Esempio: una cliente allergica al latte oggi apre il budino o il pesto e non vede nessun avviso. Corrette le schede, il sito gli mostra «Latte» prima del carrello. In più il pesto porta il nome vero del produttore.

## Cosa devi fare

Decidere chi corregge. Sono schede di un negozio, quindi non le scrivo io (rosso).
- **La strada che consiglio:** mandi a Pane Quotidiano l'elenco qui sotto. Il fornaio controlla sulle confezioni e corregge dal suo pannello.
- **L'altra strada:** le correggi tu da Admin, dopo che il fornaio ti ha confermato i dati.

Le righe segnate «dall'etichetta» le ho lette io dalle foto: vanno confermate sulla confezione vera prima di pubblicarle.

## Cosa non ho verificato

- Non ho la confezione in mano: leggo solo le foto della scheda. Su hummus e pudding gli ingredienti e il peso nelle foto non si leggono.
- Non so se le schede sono già cambiate dopo la mezzanotte del 10/12.
- I pinoli del pesto non sono nell'elenco dei 14 allergeni di legge, su 14 nessuno li nomina: per questo non li metto negli allergeni.

---

## Il controllo che l'ha trovato

Il flusso 21b di n8n legge ogni mattina alle 7:20 tutte le schede, apre le foto e confronta i campi fra loro. Ti scrive su Telegram solo quando qualcosa cambia, più un riepilogo il lunedì, e dalle 22 alle 7 tace. Oggi è spento e in prova.
- Con «ok 337 accendi» lo ricarico in modalità vera e lo accendo. Il primo messaggio arriva la mattina dopo alle 7:20.
- Con «ok 337 schede» le correzioni qui sotto partono verso il fornaio, o le fai tu da Admin.

## Due scelte per te, quando vuoi

- **Il confronto fra la foto dell'etichetta e la scheda.** Oggi lo faccio io a mano: il flusso da solo non guarda dentro le foto. Servirebbe che la routine dell'AD possa guardare le immagini, oppure un'IA a pagamento, che va contro la regola «mai un'API di IA».
- **Il blocco del database accetta allergeni vuoti travestiti.** Una lista vuota o un trattino nel campo allergeni passano il blocco del sito. Il blocco guarda solo se il testo è vuoto. Il controllo nuovo li conta come mancanti. La proposta è far rifiutare al sito anche quelli: è un lavoro sul sito, da firmare.

## Scheda per scheda

**Pesto Genovese Bio**, in vendita.
- Marca: da «Artigiani del Madouri» a **«Artigiana Amadori»** (dall'etichetta: prodotto da Artigiana Genovese S.r.l., Genova). Anche la descrizione ripete il nome sbagliato.
- Ingredienti (dall'etichetta): olio extravergine di oliva*, Basilico Genovese DOP* 25%, Parmigiano Reggiano DOP* (latte*, sale, caglio), siero di latte in polvere*, sale, pinoli*, aglio*, acido ascorbico. *biologico.
- Allergeni (dall'etichetta): **Latte.** Può contenere frutta a guscio e soia.
- Conservazione (dall'etichetta): in frigorifero a +4 °C; dopo l'apertura entro 3 giorni.
- Peso: il vasetto da 120 grammi va nel campo peso. Oggi è scritto solo nella descrizione.
- L'etichetta dice anche «senza glutine».
- Categoria: da «Alimentari» a «Dispensa & Conserve».

**Hummus di ceci senza aglio biologico**, in vendita.
- Marca (dall'etichetta): **Baule Volante**.
- Conservazione (dall'etichetta): in frigorifero tra 0 e +4 °C; dopo l'apertura entro 2 giorni.
- Ingredienti, allergeni e peso: **da chiedere al negozio**, nelle foto non si leggono. La scheda dice «vegano»: senza ingredienti non si può controllare.
- Categoria: anche lui nella dispensa, come il pesto. Una categoria per i freschi da banco non c'è.

**Pudding alla vaniglia bio**, in vendita.
- Marca (dall'etichetta): **Andechser Natur** (Bio-Sahne Pudding Vanille).
- Allergeni: almeno **Latte** (è un budino alla panna, e la descrizione dice «prodotto con latte bio»).
- Ingredienti e peso: anche qui vanno chiesti al fornaio, perché le foto sono sfocate su quella parte.
- Categoria: da «Alimentari» a «Dolci & Snack».

**Kefir di latte di capra biologico**, in vendita.
- Allergeni: **Latte** (gli ingredienti dicono «latte scremato pastorizzato di capra»).
- Foto: 4 caricate, ma solo 2 diverse. Si tolgono dalla scheda le 2 ripetute; i file restano nell'archivio delle foto.

**Berchtesgadener Land kefir biologico 400g**, in vendita.
- Categoria: da «Alimentari» a «Latticini & Formaggi», come l'altro kefir.
- Testo alternativo della foto: dice «bottiglia», ma è un brick.

---

## Dettagli tecnici

- Flusso: `N8N/flussi/21b-controllo-schede/`, su n8n id `ZoCGwUeCTLaiIh8R`, esecuzione manuale 17667 del 2026-12-10 00:35 (8 schede, 13 foto aperte, 7 gravi, 6 medi, 9 minori).
- Categorie lette dal database alle 23:50 del 9/12 (sola lettura): sotto Alimentari ci sono Bevande, Dispensa & Conserve, Dolci & Snack, Frutta e Verdura, Latticini & Formaggi, Panificio, Pasta fresca, Salumeria.
- Il guardiano del database (migrazione 363) ferma un alimento senza allergeni e ingredienti quando lo si salva in vendita: correggendo una sola parte, il salvataggio può essere rifiutato. Vanno messi tutti e due insieme.
- Le schede dei servizi di SDG (Base, Business, Premium) hanno ancora i prezzi vecchi. È un lavoro già noto e fermo, fuori da questa proposta; il listino vero è nel registro dei fatti (`pricing.abbonamento`).
