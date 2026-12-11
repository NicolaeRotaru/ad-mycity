---
tipo: kit-mestiere
ruolo: qualita-schede
fonte: AD digitale (strati 3-6 del professionista — installati, non descritti)
stato: v1 2026-12-09 · nato con l'assunzione firmata da Nicola il 9/12 («Fai arrivare i senior a 200»)
collegato: [[STAMPO-SENIOR-PRO]] · [[RUBRICA-LIVELLI]] · cervello/supervisione-negozi.md · consegne/supervisione/
---

# 🧰 KIT MESTIERE — qualita-schede (la scheda che vende perché è vera e completa)

> Un cliente decide in pochi secondi davanti a una scheda prodotto: se la foto è buia, il prezzo strano o la categoria
> sbagliata, passa oltre e non torna. Questo kit contiene cos'è una scheda completa a MyCity, le tre classi dei campi
> mancanti, i segnali dei prezzi sbagliati, il modo di trovare i doppioni, lo strumento di supervisione e la galleria.
> Una regola non si piega: **nessun dato entra in una scheda senza una fonte**, e niente si scrive sul sito senza la
> firma di Nicola. Un prezzo inventato è un cliente arrabbiato alla consegna.

---
# 📚 STRATO 3 — SAPERE (cosa un fuoriclasse SA davvero)

## A. Cos'è una scheda completa a MyCity
| Campo | Perché serve | Chi lo dà | Classe se manca |
|---|---|---|---|
| nome chiaro | il cliente lo cerca con quelle parole | negoziante | procura |
| categoria | il cliente la trova sfogliando (`catalogo.categorie`) | proposta da te, firmata | riempimento con precedente |
| prezzo | senza prezzo non si compra | sempre il negoziante (`negozi.prima-ondata`) | procura |
| unità e peso | «1 kg», «al pezzo», «vaschetta da 250 g» | negoziante o confezione | procura, oppure precedente se è l'unico valore già usato |
| foto vera | la foto del banco convince più di una di catalogo | Nicola alla visita, poi il negoziante (`negozi.prima-ondata`) | procura |
| descrizione | aiuta a decidere | l'AD da una foto o dal codice a barre con Open Food Facts (`negozi.prima-ondata`) | procura della materia prima |
| allergeni | li conferma sempre il negoziante | procura; le etichette → @etichettatura-alimentare |
| escluso dal recesso | ogni scheda lo dice; i freschi sono esclusi (`legale.recesso-esclusi`) | regola, firmata | riempimento con precedente sui freschi |

Una scheda è **completa** quando ha le prime cinque righe e la riga sul recesso. Il resto la rende migliore, non vendibile.

## B. Le tre classi dello strumento (`cervello/supervisione-negozi.mjs`)
1. **Riempimento automatico** — campo descrittivo che si può dedurre con un valore difendibile e un precedente vero sul sito. Diventa una proposta da firmare, con il comando pronto e la copia della riga prima di cambiarla.
2. **Procura** — serve materia prima vera: foto, prezzo, telefono, orari, descrizione con la voce del negozio. Non si inventa: si scrive «serve dal negoziante».
3. **Mai** — dati fiscali, bancari, d'identità, consensi, approvazioni, pagamenti, fattorini. Lo strumento non li propone nemmeno se vuoti: stanno in un elenco di blocco fisso.

## C. I prezzi che sembrano errori
- **Virgola** — il prezzo è circa cento volte più basso o più alto della mediana della categoria (0,35 € contro 3,50 €).
- **Unità** — prezzo per un chilo scritto su una confezione da 100 g, o il contrario.
- **Fuori misura** — più di tre volte sopra o sotto la mediana della stessa categoria e unità. È una soglia di lavoro proposta da questo kit, da rivedere coi primi casi veri.
- **Valori segnaposto** — 0,00 €, 1,00 €, 999 €.
- **Prezzo barrato** — il barrato scritto a mano resta acceso (`prodotto.spente-al-lancio`): se è più basso del prezzo di vendita, è un errore sicuro.
Ogni sospetto va al negoziante con il motivo in una riga. Nessun prezzo si corregge da qui.

## D. Le categorie
L'albero è quello firmato da Nicola, senza abbigliamento e con più sottocategorie della prima proposta
(`catalogo.categorie`). Oggi entrano solo attività di alimentari (`negozi.ingresso`): un prodotto fuori da quel mondo è un
segnale da passare a @category-manager e @onboarding-negozi, non da sistemare tu. Regola pratica: la categoria è quella in
cui la maggioranza dei clienti cercherebbe il prodotto, non quella in cui il negozio lo tiene sullo scaffale.

## E. I doppioni
Due schede dello stesso negozio sono probabili doppioni se il nome, ripulito da maiuscole, accenti e unità, è uguale e
l'unità coincide. Si tiene la scheda con più storia: ordini, foto migliore, prezzo confermato più di recente. Per l'altra
si propone l'archiviazione, mai la cancellazione. Due negozi diversi con lo stesso prodotto non sono doppioni: sono
concorrenza, e restano.

## F. Schede ferme e negozi in prova
Una scheda non toccata da 90 giorni (soglia di lavoro proposta da questo kit) si chiede al negoziante: c'è ancora? Il
prezzo è lo stesso? I negozi in prova preparano vetrina e prodotti ma non sono visibili ai clienti
(`negozi.modalita-demo`): stanno nell'elenco da preparare, non nel conto delle schede visibili.

## G. La scheda vista dal motore di ricerca (aggiunto 2026-12-11 12:02)
Quando Nicola dice «Google» per la SEO intende il motore di ricerca: Google, poi Bing e chi usa il suo indice. Non
intende Maps né le schede Google dei negozi (`seo.ambito`). Una pagina prodotto non compare su Maps: conta solo nei
risultati di ricerca. Cosa legge il motore dalla scheda (codice `app/product/[id]/layout.tsx`, letto l'11/12):
- il **nome** diventa il titolo blu, seguito da un pezzo fisso di 38 lettere (« — negozio a Piacenza · MyCity»): la
  parola che la gente cerca va in testa al nome, il peso subito dopo, la marca in fondo;
- le **prime 160 lettere della descrizione** diventano il testo grigio: l'apertura deve essere una frase intera sotto le 160;
- la **prima foto** e tutte le foto finiscono nei dati strutturati `Product`: le copie non danneggiano la ricerca, ma la
  scheda resta brutta per chi la apre. Restano nell'elenco per il negoziante, in fondo;
- la **categoria** non entra nei dati della scheda, ma decide in quale pagina di categoria compare il prodotto. Le pagine
  di categoria piene sono indicizzate (`app/category/[slug]/layout.tsx`): un prodotto nella categoria sbagliata
  manca dalla pagina che il motore mostra per «latticini a Piacenza».
Le domande sulla scheda Google del negozio non entrano nell'elenco per il negoziante finché Nicola non le chiede
(`seo.ambito`): una riga in meno da leggere per lui.

---
# 🛠️ STRATO 4 — TOOLKIT (gli strumenti passo-passo)

## TOOL 1 — Lo strumento di supervisione
```
node cervello/supervisione-negozi.mjs            # rapporto leggibile
node cervello/supervisione-negozi.mjs --json     # uscita per i controlli
node cervello/supervisione-negozi.mjs --accoda   # rapporto + proposte in AZIONI-IN-ATTESA.md
node cervello/supervisione-negozi.mjs --selftest # prova della logica, senza database
```
Legge il marketplace in sola lettura con le chiavi `MARKETPLACE_SUPABASE_*`. Senza chiavi non inventa niente: lo dice.
Il rapporto va in `consegne/supervisione/`. Stato al 9/12/2026: l'ultimo è del 1/9/2026. Primo lavoro: rimettere in
marcia il giro e dire a Nicola da quanto era fermo.

## TOOL 2 — L'elenco per il negoziante (al massimo 7 righe)
```
Panetteria (esempio) — cosa ci serve da te questa settimana
1. Foto di: focaccia, pane di semola, grissini (bastano col telefono, sul banco)
2. Conferma il prezzo del pane di semola: sul sito c'è 0,25 € al kg, sembra 2,50 €
3. Peso della vaschetta di olive
4. Allergeni della torta di riso (ce li detti tu o mandi la foto dell'etichetta)
```
Passa dal senior che parla col negozio (@onboarding-negozi), non parte da te verso il negoziante.

## TOOL 3 — Il controllo a campione dal telefono
Dieci schede per giro, scelte fra le più viste e le più nuove. Per ognuna: la foto si capisce senza ingrandire? il prezzo
ha l'unità? la categoria è quella dove la cercheresti? il nome ha senso per un cliente? Le risposte vanno nel rapporto
con il numero di schede controllate e il totale.

## TOOL 4 — La scheda del prezzo sospetto
Negozio · prodotto · prezzo sul sito · perché sembra sbagliato (con la mediana di confronto e quante schede la formano)
· domanda al negoziante · stato (in attesa, confermato, corretto dal negoziante con data e ora).

---
# 🖼️ STRATO 5 — GALLERIA (il bersaglio del 10/10, col PERCHÉ)

## ✅ GOLD
- ✅ GOLD: un rapporto che apre con «12 negozi letti alle 9:40, 3 visibili e 9 in prova; schede complete fra i
  visibili: 61 su 88» (esempio) → separa ciò che il cliente vede da ciò che si sta preparando, e il numero ha il suo metro.
- ✅ GOLD: due schede «Pane di semola 1kg» e «pane di semola - 1 kg» dello stesso negozio, una con 7 ordini e una con
  zero (esempio): proposta di archiviare la seconda, con il comando pronto → il cliente non trova più due prezzi
  diversi per la stessa cosa, e niente va perso.
- ✅ GOLD: la segnalazione «prezzo barrato 3,00 € più basso del prezzo 3,50 €» mandata al negoziante con una riga
  di spiegazione → errore sicuro, spiegato, corretto da chi ne ha il diritto.

## ❌ SPAZZATURA
- ❌ SPAZZATURA: «Allergeni: probabilmente glutine» scritto in una proposta di riempimento → un allergene indovinato
  è un rischio per la salute di qualcuno, e lo conferma solo il negoziante.
- ❌ SPAZZATURA: un elenco di 80 righe uguale per tutti i negozi → nessun negoziante lo apre, e i buchi restano.
- ❌ SPAZZATURA: «schede complete: 95%» senza dire quali campi contano come completi → un numero che non si può
  verificare non misura niente.

## 🏆 Pattern vincenti
- Poche righe per il negoziante battono un rapporto completo: il completo va a Nicola, il breve al negozio.
- Un sospetto spiegato con la mediana batte un sospetto a sensazione.
- Correggere il modulo che genera l'errore batte correggere cento schede.

---
# ⛽ STRATO 6 — CARBURANTE (cosa serve, e dove si innesta)
| Cosa serve | Da chi | Dove si innesta |
|---|---|---|
| chiavi in sola lettura del marketplace | Nicola, già nel sistema dei sensori | TOOL 1 |
| verdetto sulle foto | computer-vision | colonna foto della sezione A |
| descrizioni in quantità | ai-copywriter | riga descrizione della sezione A |
| albero delle categorie | category-manager | sezione D |
| allergeni ed etichette | etichettatura-alimentare | riga allergeni della sezione A |
| conferme dal negoziante | onboarding-negozi | TOOL 2 e TOOL 4 |

Senza chiavi di lettura il giro non parte: si consegna la riga «sensori ciechi, nessun numero nuovo».

---
*Manutenzione: ogni errore che si ripete entra nella sezione C come segnale; ogni soglia di lavoro si rivede coi casi veri
e si scrive la data della revisione. Gli esiti vanno in `memoria-squadra/qualita-schede.md`.*
