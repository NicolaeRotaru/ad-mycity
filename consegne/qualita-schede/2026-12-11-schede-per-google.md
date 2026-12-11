---
data: 2026-12-11 11:15
autore: qualita-schede
fonte: dati letti dall'AD il 2026-12-11 11:06 (sola lettura) + codice app/product/[id]/layout.tsx e app/sitemap.ts
colore: rosso (cambia le schede di un negozio vero: serve il sì del titolare e di Nicola)
---

# Le 8 schede in vetrina viste da Google, con le correzioni pronte

4 schede su 5 di Pane Quotidiano migliorano riordinando parole che ci sono già: serve il sì del titolare.
I 3 abbonamenti di SDG vanno tolti da Google con un lavoro di codice, non sulle schede.

## In parole semplici
Di ogni prodotto Google legge tre cose. Il nome diventa il titolo blu. Le prime 160 lettere della descrizione diventano il testo grigio sotto. Poi prende la prima foto.
Delle 5 schede di Pane Quotidiano, 4 si possono migliorare solo riordinando parole che ci sono già.
I 3 abbonamenti di SDG sono un'altra storia: sono servizi per negozianti, e su Google oggi sembrano prodotti da comprare.

## Cosa cambia per te
Un cittadino che cerca «budino alla vaniglia» o «kefir di capra» trova un titolo con la sua parola in testa.
Nessun dato nuovo: niente allergeni, ingredienti, promesse su consegna o provenienza.

## Cosa devi fare
Dare il via alla card qui sotto. Va al titolare insieme alla card 341 (la descrizione del negozio): una richiesta sola, non due.

## Cosa non ho verificato
- Gli indirizzi delle 4 foto del kefir di capra: il file dei dati non li contiene, e non ho interrogato il database. Il doppione è stato visto a occhio il 7/11 (stessa misura, stessi dettagli). Serve una lettura per sapere se è lo stesso file caricato due volte.
- Se SDG è nella vista pubblica dei negozi. Se sì, i suoi 3 abbonamenti sono nella mappa del sito; non l'ho controllato.
- Le parole che la gente cerca davvero: senza Search Console sono ipotesi di buon senso («budino» è la parola italiana, «pudding» quella inglese).
- Il titolo e il testo che Google mostra davvero: dipende da Google, non da noi.

## La tabella

| Problema | Correzione |
|---|---|
| I due kefir stanno in due categorie (Alimentari e Latticini & Formaggi) | Kefir Berchtesgadener in Latticini & Formaggi, come quello di capra |
| Il nome del primo kefir comincia con la marca (63 lettere): nel titolo Google la parola «kefir» arriva alla 22ª lettera e il nome del negozio si perde | «Kefir biologico Berchtesgadener Land 400 g» |
| Il nome dice «Pudding», la descrizione «Budino» | «Budino alla vaniglia bio»; «pudding» resta nella descrizione |
| Kefir di capra: nome senza peso, e foto 3 e 4 uguali alle foto 1 e 2 | Nome con «magro 200 g». Le foto 3 e 4 escono dalla scheda e i file restano archiviati |
| Pesto: 171 lettere, il codice taglia a 160 a metà parola («in carta s») | Descrizione rifatta sotto le 160, con il peso nel nome |
| Kefir di capra e budino: 123 lettere, testo grigio corto | Riordino e «Da Pane Quotidiano a Piacenza» in coda (dato vero) |
| Primo kefir: le prime 160 lettere finiscono a metà frase («colture kefir e») | Un'apertura completa sotto le 160 lettere, poi il resto del testo |
| 3 abbonamenti SDG senza categoria né foto, in vetrina come prodotti | Fuori dalla mappa del sito e «non indicizzare» (lavoro per @tech e @seo) |

L'hummus va già bene: 148 lettere, la parola giusta in testa. Non lo tocco.

---

**Dettagli tecnici**

### Come il codice usa i campi (letto in `app/product/[id]/layout.tsx`)
- Titolo: `${name} — ${store_name} a Piacenza · MyCity` (riga 129). Il pezzo fisso dopo il nome è di 38 lettere: con il primo kefir il titolo arriva a 101.
- Testo sotto il titolo: `description.slice(0, 160)` (riga 126). Taglia a metà parola. In `lib/queries/metadati-vetrina.ts` riga 74 c'è già `tagliaAParola`, che taglia sull'ultimo spazio: la scheda prodotto non la usa.
- Dati strutturati (riga 198): `Product` con nome, descrizione intera, tutte le foto, prezzo, disponibilità, negozio.
- Mappa del sito (`app/sitemap.ts` righe 99-118): ogni prodotto `available` di un negozio della vista pubblica, tolti i negozi di `lib/negozi-di-prova.ts`. Lì c'è il negozio di prova ffb27af9 (già fuori), non c'è SDG.

### Le modifiche esatte (Pane Quotidiano, negozio c0b240c0-2a86-4218-9d0f-5154f08ff929)

**1. 418b20af-8a08-4bec-8924-1acc40e8f6fb — kefir Berchtesgadener**
- `name`: «Berchtesgadener Land kefir biologico 400g parzialmente scremato» → «Kefir biologico Berchtesgadener Land 400 g»
- `category`: Alimentari → Latticini & Formaggi
- `description`, vecchio: il testo intero del file dei dati (inizia «Kefir biologico certificato Demeter dalla tradizione bavarese…», finisce «…Conservare in frigorifero.»)
- `description`, nuovo:
  «Kefir biologico parzialmente scremato (1,5% grassi) di Berchtesgadener Land, certificato Demeter. Brick da 400 g, da tenere in frigo. Gusto fresco e cremoso.
  Latte fermentato con colture kefir e fermenti lattici vivi, dalla tradizione bavarese. Gusto leggermente acido e dissetante. Ottimo a colazione, con frutta e cereali, o per ricette dolci e salate. Certificazione biodinamica che garantisce latte da agricoltura rispettosa dei cicli naturali. Confezione in brick TetraTop.»
  (apertura: 156 lettere)

**2. 90386a8f-f342-479b-8588-7583a4c2ef27 — kefir di capra**
- `name`: «Kefir di latte di capra biologico» → «Kefir di capra biologico magro 200 g»
- `description`: «Kefir magro biologico di latte di capra, bevanda fermentata ricca di probiotici. Confezione da 200 g in bottiglia di vetro.» → «Kefir di capra biologico magro: bevanda fermentata da latte di capra, in bottiglia di vetro da 200 g. Da Pane Quotidiano a Piacenza.»
- `images`: togliere le posizioni 3 e 4 se sono le copie di 1 e 2. Prima si verifica, in sola lettura: `select images from products where id = '90386a8f-f342-479b-8588-7583a4c2ef27';`. Indirizzi uguali vuol dire stesso file due volte; indirizzi diversi vuol dire due caricamenti della stessa foto. In tutti e due i casi i file restano nello spazio foto: si archiviano, non si cancellano.

**3. 034d599d-fdef-4ecb-9cb3-9e7bcdb9e0e0 — pesto**
- `name`: «Pesto Genovese Bio» → «Pesto genovese bio 120 g»
- `description`: «Pesto alla genovese biologico Artigiani del Madouri, in vasetto da 120g. Condimento pronto per la pasta, preparato con ingredienti bio e confezionato in carta sostenibile.» → «Pesto genovese biologico Artigiani del Madouri, vasetto da 120 g. Condimento pronto per la pasta, preparato con ingredienti bio. Da Pane Quotidiano a Piacenza.» (159 lettere)

**4. e6ba0473-1f7b-4213-a98b-856fd3b12929 — budino**
- `name`: «Pudding alla vaniglia bio» → «Budino alla vaniglia bio»
- `description`: «Budino alla vaniglia biologico pronto da gustare, cremoso e dal gusto delicato. Prodotto con latte bio e vaniglia naturale.» → «Budino alla vaniglia biologico (pudding) pronto da gustare, cremoso e dal gusto delicato. Con latte bio e vaniglia naturale. Da Pane Quotidiano a Piacenza.» (155 lettere)
- `category`: resta Alimentari. Se il titolare lo tiene in frigo, va in Latticini & Formaggi (ipotesi: non lo so).

**5. faa5f3ac-b696-4b79-96c1-c08814708008 — hummus**: nessuna modifica.

### Tre frasi tolte, da far guardare prima
Ho tolto tre frasi senza scriverne di nuove. Sono promesse che temo non reggano. È un'ipotesi: il giudizio spetta a @etichettatura-alimentare e @legale-privacy.
- Frasi sulla salute: «per il benessere della flora intestinale» nel primo kefir, «ricca di probiotici» in quello di capra. Hanno regole europee strette.
- Promesse verdi: «ecosostenibile» nel primo kefir, «confezionato in carta sostenibile» nel pesto. Dal 27/9/2026 una direttiva europea vieta quelle generiche. Data da confermare.
Se il controllo dice che vanno bene, si rimettono dopo le prime 160 lettere.

### I 3 abbonamenti SDG (…5d9000000101, …0102, …0103)
- Cosa vede Google oggi, se SDG è nella vista pubblica: una pagina `Product` disponibile, con un prezzo singolo. Il prezzo vero però è mensile. Non c'è nessuna foto, e Google vuole una foto nei risultati con prodotto. Il testo grigio sono le prime 160 lettere di un testo scritto per i negozianti (migrazione 710: «Per essere online e vendere da subito…»).
- Proposta: non vanno nella mappa del sito, e le loro pagine prodotto prendono `noindex`. L'abbonamento si racconta nella pagina per i negozianti, non come prodotto della spesa.
- Come: una lista di negozi «fuori dalla mappa» accanto a `lib/negozi-di-prova.ts`, letta da `app/sitemap.ts` e da `prodottoDaIndicizzare`. Lavoro di codice: @tech in un branch, giallo. Non tocca i dati di SDG.
- Categoria e foto: non servono, se le pagine escono da Google. Darle servirebbe solo a farle sembrare spesa.

### La card da accodare, colore rosso
**Titolo:** Chiedi al titolare di Pane Quotidiano il sì su nomi, descrizioni e una categoria di 4 prodotti
**Contenuto:** insieme alla card 341 (descrizione del negozio), in un messaggio solo. Al titolare quattro righe:
1. Cambio il nome di 4 prodotti per farli trovare su Google: per esempio «Pudding alla vaniglia bio» diventa «Budino alla vaniglia bio». Va bene?
2. Sposto il kefir Berchtesgadener tra i Latticini, dove c'è già quello di capra. Va bene?
3. Il kefir di capra ha le foto 3 e 4 uguali alle 1 e 2: le tolgo dalla scheda?
4. Il budino lo tiene in frigo?
Le modifiche esatte sono in questo file. Le tre frasi tolte partono solo dopo il controllo di @etichettatura-alimentare.
**Cosa cambia:** 4 schede su 5 di Pane Quotidiano cambiano nome, testo sotto il titolo e una categoria, con le sole parole che ci sono già. Chi cerca «budino» o «kefir di capra» vede un titolo con la sua parola in testa.
**Se va bene:** con il sì del titolare e la firma di Nicola, le modifiche si scrivono sul sito. Dopo 2-4 settimane Search Console dice se le schede compaiono di più.

PASSO-A @tech (il taglio a metà parola e i 3 abbonamenti fuori da Google) · @seo (le parole cercate, con Search Console) · @etichettatura-alimentare (le tre frasi) · @onboarding-negozi (il messaggio al titolare, con la 341).

### Scorecard (6 assi, 1-5)
Dati veri 4 · Completezza 4 · Chiarezza 4 · Colore giusto 5 · Riuso 4 · Verifica 3.
Assi più bassi: verifica (foto e vista pubblica di SDG non controllate) e completezza (nessun dato di Search Console).
