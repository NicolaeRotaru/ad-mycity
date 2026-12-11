---
data: 2026-12-11 17:25
chi: marketplace-policy
colore: verde (la bozza) · rosso (pubblicarla)
---

# Primo lavoro trovato: la lista di cosa si può vendere su MyCity

## In parole semplici

Su MyCity un negozio non può sapere in anticipo cosa è vietato vendere.
La lista esiste, ma sta nascosta dentro il filtro automatico che controlla le schede prodotto.
Il negoziante la scopre solo quando una scheda gli viene rifiutata.

Le liste nascoste sono due, e non dicono la stessa cosa.
Se carichi un prodotto dalla foto, vale una lista. Se lo carichi scrivendolo, ne vale un'altra.
Lo stesso prodotto può passare da una porta ed essere fermato dall'altra.

Il vino non compare in nessuna delle due liste.
Piacenza vive di vino, e il piano dei regali di Natale punta anche sulle enoteche.
Sul sito non c'è nessun controllo dei 18 anni per chi compra: c'è solo per i fattorini.

Ho scritto la prima versione della lista unica, in parole da bottega. È qui sotto.
Pubblicarla tocca i negozi e le condizioni d'uso: quella parte resta ferma alla tua firma.

## Il lavoro trovato

**Il mio numero** (scrivania, 11/12 17:19): «Policy pubblicate e aggiornate. Obiettivo: rulebook v1 pubblicato».
Oggi le regole pubblicate sono zero su uno: il rulebook v1 non esiste.

**La prova, punto per punto** (letta nel codice del sito, sola lettura):

1. **Le condizioni d'uso promettono una lista che non c'è.**
   Il punto 9 chiede al venditore di «non vendere prodotti contraffatti, illegali o vietati ai minori senza adeguati controlli» (`app/terms/page.tsx:328`).
   La sezione sulle segnalazioni dice che rimuoviamo «prodotti vietati o pericolosi» (`app/terms/page.tsx:534-535`).
   In nessuna pagina pubblica c'è l'elenco di quali sono.
2. **Prima lista nascosta, quella usata da cinque porte di caricamento.**
   Vieta armi, droghe, contraffatti, contenuti per adulti, dati personali altrui e odio (`lib/ai/moderation.ts:70-71`).
   In caso di dubbio rifiuta (`lib/ai/moderation.ts:72`).
   La usano: creazione con l'assistente, creazione in blocco, applicazione delle modifiche, applicazione in blocco, lotti (`lib/ai/moderation.ts:18-19` e le chiamate nelle rotte `app/api/ai/catalog-*`).
3. **Seconda lista nascosta, quella del caricamento dalla foto.**
   Vieta in più gli animali vivi e i farmaci con ricetta (`app/api/vision/extract-product/route.ts:121`).
   La prima lista questi due non li nomina: un «antiparassitario con ricetta» scritto a mano potrebbe passare, fotografato no. Questo esempio è un'ipotesi, non l'ho provato.
4. **Il caricamento da file sembra senza filtro.**
   La rotta che importa i prodotti da un file non chiama il filtro: zero chiamate su due file (`app/api/seller/products/import/route.ts`, `lib/products/righe-dal-file.ts`).
   Potrebbe chiamarlo un pezzo di codice intermedio che non ho aperto: va confermato.
5. **Il vino è nel catalogo previsto, il controllo dei 18 anni no.**
   Il controllo delle schede conosce già Gutturnio, Ortrugo, spumante, grappa e liquori (`lib/products/controllo-della-scheda.ts:269` e `:423`).
   Il registro dei rischi chiede la verifica dei 18 anni «in checkout e alla consegna» (`MyCity-Vault/05-Soldi-Rischi/Rischi & Compliance.md:32`).
   Nel codice il controllo dell'età esiste solo per i fattorini (`lib/maggiore-eta.ts:47`, `ETA_MINIMA_RIDER = 18`). Per chi compra non ho trovato niente.
6. **Il periodo giusto è adesso.**
   Il piano di novembre punta su «Gifting (enoteche, fiorai, cartolerie)» per Natale (`CONTESTO_BUSINESS.md:116`).
   Oggi è l'11 dicembre: mancano 14 giorni a Natale.

**Le cinque domande, risposte oneste.**
- ① Abitudine che cambia: il negoziante legge le regole prima di caricare, invece di scoprirle da un rifiuto. Sì.
- ② Negozio che incassa: per il negozio faro, un forno, cambia poco. Conta per le enoteche e i negozi di regali del piano di Natale. Parziale.
- ③ Paletti: non tocca percentuali, clienti, app nuove. Sì.
- ④ Fatica: ne toglie, meno tentativi a vuoto. Sì.
- ⑤ Cassa in 2-4 settimane: l'effetto è indiretto. Evita una scheda di vino rifiutata per errore o, peggio, una bottiglia consegnata a un minorenne. Non posso promettere euro. Parziale.

Lo considero comunque il lavoro giusto: è il mio numero, costa una bozza, e protegge la stagione dei regali.

## Cosa ho già fatto

Ho scritto la **bozza del rulebook v1**, qui sotto. È verde: è solo testo, non è pubblicata da nessuna parte.
Unisce le due liste del codice in una sola. Riusa la scala delle sanzioni già scritta nelle condizioni d'uso, così non nasce una seconda versione.

### Bozza — Cosa si può vendere su MyCity (versione 1, non pubblicata)

**A. Vietato sempre.** Non si può vendere in nessun caso. Il filtro blocca la scheda.
1. Armi, munizioni e loro repliche.
2. Droghe e oggetti fatti per consumarle.
3. Farmaci che richiedono la ricetta.
4. Prodotti contraffatti o che usano un marchio non proprio.
5. Animali vivi.
6. Materiale per adulti.
7. Prodotti ritirati dal mercato o pericolosi.
8. Schede con dati personali di altre persone o con messaggi d'odio.
9. Tabacchi e sigarette elettroniche con nicotina. *Da confermare con il legale.*
10. Cannabis «light» e derivati. *Da confermare con il legale.*

**B. Ammesso a condizioni.** Si può vendere solo se il negozio rispetta la condizione scritta.
- **Vino, birra e alcolici.** Ammessi se il negozio li vende già nel suo locale, in regola con la comunicazione al Comune. Chi compra dichiara di avere 18 anni; il fattorino controlla il documento alla consegna. Se il cliente non ha 18 anni o non mostra il documento, la bottiglia torna al negozio. *Questa riga diventa valida solo quando il controllo dei 18 anni esiste nel sito.*
- **Farmaci da banco** (senza ricetta). Solo farmacie e parafarmacie autorizzate alla vendita online. *Da confermare con il legale.*
- **Cibo.** Ammesso con ingredienti e allergeni scritti nella scheda. Il controllo esiste già nel sito.

**C. Zona grigia, con i criteri scritti.**
- **Coltelli e attrezzi.** Ammessi i coltelli da cucina e da lavoro. Vietati se la scheda li presenta come arma o «per difesa».
- **Integratori.** Ammessi se la scheda non promette di curare malattie.

**D. Se una scheda viene fermata.**
- Un blocco del filtro ferma una scheda, non il negozio.
- Il messaggio deve dire quale regola della lista è stata usata e come chiedere una revisione.
- Scala, già scritta nelle condizioni d'uso: avviso, poi rimozione della scheda, poi sospensione della vendita, poi chiusura del negozio per violazioni gravi o ripetute.
- Riesame: il negozio lo chiede entro 14 giorni. Lo fa una persona diversa da chi ha deciso, con risposta entro 14 giorni.
- Nessuna sanzione per una regola pubblicata dopo il fatto.

**Domanda di controllo.** Un fornaio onesto la legge e la capisce? Sì: dieci righe di divieti, tre di condizioni, nessuna parola legale.

**Confidenza.**
- Righe A1-A8: 95%, le stesse del codice di oggi.
- Righe A9, A10 e farmaci da banco: 60%. Il fondamento legale va controllato.
- Regola del vino: 85% nella forma. Non si accende finché manca il controllo dei 18 anni.

## Cosa serve da Nicola

**Approva la lista di cosa si può vendere su MyCity** — rosso, perché tocca le condizioni già accettate dai negozi.

Cosa cambia: ogni negozio legge prima, su una pagina sola, cosa è vietato e cosa è ammesso a condizioni. Il filtro del sito usa una sola lista invece di due. Vino e alcolici restano in vendita solo dopo il controllo dei 18 anni.

Se va bene:
1. Passo la bozza a legale-privacy per le tre righe da confermare. Le altre squadre: tech unisce le due liste del codice in un ramo di prova.
2. Trust-safety controlla il caricamento da file.
3. La pagina pubblica esce con il preavviso previsto dal punto 15 delle condizioni d'uso.

## Cosa non ho verificato

- **Non ho il database.** Non so quanti prodotti di vino o alcolici ci sono oggi, né quante schede il filtro ha rifiutato. È un'ipotesi. Le domande che servirebbero (i nomi delle colonne non li ho controllati):
  - `select c.slug, count(*) from products p join categories c on c.id = p.category_id group by c.slug order by 2 desc;`
  - `select count(*) from products where name ilike any (array['%vino%','%gutturnio%','%ortrugo%','%birra%','%grappa%','%liquor%']);`
- **Non so se il filtro oggi blocca il vino.** Le parole «contenuti per adulti» e la regola «nel dubbio rifiuta» potrebbero fermarlo. Non l'ho provato.
- **Caricamento da file senza filtro:** l'ho visto in due file. Un passaggio intermedio non aperto potrebbe chiamarlo.
- **Controllo dei 18 anni per chi compra:** cercato con parole come «maggiorenne», «18 anni», «alcol» in pagine e librerie. Non l'ho trovato, ma la ricerca non prova l'assenza al 100%.
- **Leggi:** tabacchi, cannabis light e farmaci da banco sono scritti a memoria. Prima di renderli vincolanti li controlla legale-privacy.
- **Preavviso del punto 15:** non ho letto quanti giorni dice.

---

Dettagli tecnici

- Le due liste: `lib/ai/moderation.ts:67-72` (`SAFETY_SYSTEM`, categorie `weapons|drugs|counterfeit|adult|pii|hate|other`) e `app/api/vision/extract-product/route.ts:118-121` (`policy_ok`).
- Chiamate a `classifyProductPolicy`: `app/api/ai/catalog-create/route.ts:108`, `catalog-apply/route.ts:144`, `catalog-create-bulk/route.ts:170`, `catalog-apply-bulk/route.ts:237`, `catalog-batch/apply/route.ts:335`.
- Scala sanzioni e riesame già pubblici: `app/terms/page.tsx:538-548`.
- Passaggi proposti: legale-privacy (righe A9, A10, farmaci da banco), trust-safety (import da file), tech (una sola lista come costante condivisa, in un ramo), compliance-dsa (messaggio di blocco motivato).
