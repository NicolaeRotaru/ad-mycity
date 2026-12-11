---
data: 2026-12-11 17:22
chi: brand-protection
colore: giallo
---

# Il bollino «DOP» lo accende il sito, anche quando il negozio scrive «non è DOP»

## In parole semplici

Sulla pagina di un prodotto il sito mostra dei bollini: DOP, DOC, IGP, Bio, Vegano.
DOP vuol dire Denominazione di Origine Protetta: è un nome tutelato dalla legge europea, come la Coppa Piacentina DOP.
Per Bio e Vegano il sito chiede una casella spuntata dal negozio.
Per DOP, DOC e IGP no: basta che la sigla compaia in qualunque punto del nome o della descrizione.

Un esempio vero, provato su una copia esatta della regola del sito.
Un salumiere scrive nella descrizione «Fatto da noi, non è DOP.».
Il sito gli mette sopra il bollino «DOP».
Lo stesso succede con «Perfetta con un bicchiere di Gutturnio DOC»: una coppa riceve il bollino «DOC» del vino.

Detto in altro modo: oggi è MyCity, non il negozio, a dichiarare una denominazione protetta che nessuno ha dichiarato.
Il rischio è nostro, e il negozio onesto passa per furbo davanti a un Consorzio.

## Il lavoro trovato

**Spegnere i falsi bollini DOP, DOC e IGP: accenderli solo dal nome del prodotto, non dalla descrizione.**

La prova, quattro descrizioni su quattro con il risultato atteso:

| Descrizione scritta dal negozio | Bollino che il sito mostra |
|---|---|
| «Fatto da noi, non è DOP.» | DOP (sbagliato) |
| «Perfetta con un bicchiere di Gutturnio DOC.» | DOC (sbagliato) |
| «Tipo Grana Padano DOP, più economico.» | DOP (sbagliato, ed è un'evocazione vietata) |
| «Stagionata 6 mesi.» | nessuno (giusto) |

Tre bollini sbagliati su quattro descrizioni di prova.

Da dove viene, nel codice del sito:
- `lib/products/qualityMarks.ts:82-88`: la sigla accende il bollino se compare nel nome o nella descrizione, senza guardare il senso della frase.
- `lib/products/qualityMarks.ts:36-43`: le sigle controllate sono DOCG, DOP, DOC, IGP, IGT e STG.
- `app/product/[id]/page.tsx:681` e `:1100`: il bollino finisce sulla pagina del prodotto, sotto il titolo.
- `lib/queries/catalogo.ts:126-130`: il sito ha già deciso che Bio, Vegano, Senza glutine e Senza lattosio vengono solo dalle caselle del negozio. La regola più severa vale per i marchi meno tutelati, la più larga per quelli più tutelati.
- `lib/category-attributes.ts`: nessuna casella per le denominazioni protette (cercato «dop», «igp», «certific», «denominaz»: zero righe).
- `lib/products/schede-dalle-foto.ts:187`: l'assistente che scrive le schede dalle foto ha già il divieto di scrivere «DOP». Il buco resta sul testo scritto a mano dal negozio.

Le cinque domande:
1. **Abitudine che cambia:** il cittadino può fidarsi del bollino DOP come di un sigillo vero.
2. **Negozio e primo mese:** serve a salumerie, gastronomie e alimentari, la fascia «Fresco» del documento di business. Non fa incassare di più: evita una perdita, cioè una diffida o un prodotto oscurato.
3. **Paletti:** nessuno rotto.
4. **Fatica in più:** zero per il negozio con la soluzione che raccomando. Chi vende Coppa Piacentina DOP la scrive già nel nome.
5. **In cassa in 2-4 settimane:** no. È una protezione, non una crescita. Lo dico apertamente: passa tre domande su cinque.

Perché lo propongo lo stesso: è un difetto del sito, non una funzione nuova. Costa poche righe dentro un giro di riparazioni già in corso.

La mia raccomandazione, una sola: il bollino di denominazione si accende **solo dal nome del prodotto**, non più dalla descrizione.
- Spegne i casi «non è DOP» e «abbinalo a un DOC», che stanno quasi sempre nella descrizione.
- Non chiede nessuna casella nuova al negoziante.

Ho scartato la casella «denominazione certificata» con numero del Consorzio.
È la soluzione più solida, ma aggiunge fatica a ogni scheda alimentare.
Ha senso solo se arriva una prima segnalazione vera da un Consorzio.

## Cosa ho già fatto

- Ho letto la regola del sito e ho rifatto la parte delle sigle in una copia identica, poi l'ho fatta girare su quattro descrizioni. Risultato nella tabella sopra.
- Ho controllato che il modulo «Segnala» esista già. Ha i motivi «Prodotto contraffatto» e «Uso non autorizzato di un marchio o di foto» (`components/Segnala.tsx:39-42`, `app/api/segnalazioni/route.ts:41-43`). La parte «notice-and-takedown» c'è: manca la prevenzione.
- Non ho toccato il codice del sito, né il database.

## Cosa serve da Nicola

**Titolo: Togli i bollini DOP falsi dalle schede dei prodotti**

Cosa cambia: sulla pagina di un prodotto il bollino DOP, DOC o IGP compare solo se la sigla è nel nome del prodotto. Una descrizione come «non è DOP» o «abbinalo a un Gutturnio DOC» non accende più nessun bollino. Nessun negozio deve fare niente.

Se va bene: il ritocco entra nel prossimo giro di riparazioni del sito, su un ramo a parte, con una prova automatica che diventa rossa se «non è DOP» riaccende il bollino. Dopo l'unione conto quante schede vere perdono il bollino, con la richiesta qui sotto.

Chi esegue: il reparto tech, nel ramo del sito. Colore giallo: codice del sito in un ramo, niente rilascio senza la tua unione.

## Cosa non ho verificato

- **Quante schede vere hanno oggi un bollino sbagliato: non lo so.** Non ho il database. Il numero si misura con questa richiesta in sola lettura. È un'ipotesi: non l'ho eseguita, e i valori della colonna `status` non li ho controllati.

```sql
SELECT
  count(*) AS prodotti_attivi,
  count(*) FILTER (WHERE (coalesce(name,'') || ' ' || coalesce(description,'')) ~ '\m(DOCG|DOP|DOC|IGP|IGT|STG)\M') AS con_bollino_oggi,
  count(*) FILTER (WHERE coalesce(description,'') ~ '\m(DOCG|DOP|DOC|IGP|IGT|STG)\M'
                     AND coalesce(name,'') !~ '\m(DOCG|DOP|DOC|IGP|IGT|STG)\M') AS bollino_solo_dalla_descrizione
FROM products
WHERE status = 'active';
```

- La terza colonna conta le schede che perderebbero il bollino con la mia proposta. Se è zero, il ritocco è solo prevenzione per i negozi alimentari in arrivo.
- La prova l'ho fatta su una copia della regola, non sul sito vivo e non con le prove automatiche del sito: lì `tsx` non è installato.
- Il negozio faro di oggi è un panificio: probabilmente non ha prodotti DOP. Il rischio cresce coi negozi alimentari che verranno.
- I nomi come «Formaggio tipo Grana Padano DOP» resterebbero col bollino: lì serve la segnalazione, che esiste già.
- Non ho una regola scritta di MyCity su cosa è vietato per le denominazioni. La regola esiste solo nei Termini, in generale (`app/terms/page.tsx:534-536`). Va scritta con il legale, prima del primo caso vero.
- Confidenza che il difetto esista sul sito vivo: circa 90%. Il codice è chiaro, ma non ho aperto una pagina vera.

---

Dettagli tecnici

- Regola delle sigle: `/home/user/mycity/lib/products/qualityMarks.ts` righe 36-43 e 82-88 (`new RegExp('\\b' + code + '\\b')` sul nome e la descrizione uniti).
- Uso sulla scheda: `/home/user/mycity/app/product/[id]/page.tsx` righe 681 e 1100.
- Regola più severa già esistente per Bio e simili: `/home/user/mycity/lib/queries/catalogo.ts` righe 126-130.
- I tag liberi «DOP» non arrivano alla scheda: `tagDeiMarchiDellaScheda` lascia passare solo Km 0 e Artigianale. Il bollino viene quindi da nome e descrizione.
- Prove esistenti: `/home/user/mycity/tests/unit/qualityMarks.test.ts` copre DOCG contro DOC e le minuscole, non la negazione né la citazione di un altro prodotto.
- Ritocco proposto: in `deriveQualityMarks`, il pagliaio delle denominazioni diventa solo `input.name`. In più, una prova nuova: «non è DOP» nella descrizione deve dare zero bollini.
