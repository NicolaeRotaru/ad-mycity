---
data: 2026-12-11 17:21
chi: category-manager
---

# Il pane non ha uno scaffale su MyCity: la proposta dell'albero delle categorie

## In parole semplici

Le categorie sono gli scaffali del sito: il cliente sceglie «Alimentari», poi «Pane», e trova i prodotti.
Il 29/10 Nicola ha firmato quali scaffali vuole: la spesa fresca in otto reparti, più cura della persona, parafarmacia e regali.
Nel codice del sito quegli scaffali in gran parte non ci sono ancora. Su 8 reparti della spesa fresca ne esistono 3.
Pane, frutta e verdura non hanno uno scaffale loro, e sono proprio quello che vende Pane Quotidiano, l'unico negozio vero.
La proposta dell'albero completo era una promessa dell'AD del 29/10. Dopo 43 giorni è ancora aperta. Qui sotto la trovi pronta da firmare.

Detto in un altro modo: oggi chi cerca il pane su MyCity non ha un reparto «pane». E un fornaio nuovo che si iscrive non trova la sua categoria.

## Il lavoro trovato (con la prova)

**La promessa aperta.**
- Decisione di Nicola, 2026-10-29 00:05: «L'albero va reso più ampio, con più sottocategorie». Fonte: `MyCity-Vault/90-Memoria-AI/registro-fatti.json:602` (fatto `catalogo.categorie`, responsabile category-manager).
- Prossimo passo scritto allora: «la proposta dell'albero completo, da firmare, poi una migrazione (🔴)». Fonte: `MyCity-Vault/90-Memoria-AI/Archivio/DECISIONI/2026-10.md:672`.
- Ancora tra le promesse non mantenute: `MyCity-Vault/90-Memoria-AI/LAVORO-APERTO.md:425` («la proposta delle categorie»).
- Annunciata con «una carta sua» il 2026-10-29 alle 20:10. Fonte: `MyCity-Vault/90-Memoria-AI/Archivio/AZIONI-archivio.md:3167`. Non ho trovato nessun file con la proposta, né in `consegne/` né nel vault.

**Cosa c'è oggi nel codice del sito** (le migrazioni del repository del sito, letto il 2026-12-11).
- 9 categorie principali: Alimentari, Abbigliamento, Casa & Cucina, Elettronica, Libri, Giardino, Bellezza, Sport, Giocattoli (`migrations/002_categories_and_extras.sql` e `013_extra_category.sql`).
- Sotto Alimentari ci sono solo 5 sottocategorie: Latticini & Formaggi, Pasta fresca, Bevande, Dispensa & Conserve, Dolci & Snack (`migrations/078_more_subcategories.sql`).
- Dei 8 reparti di spesa fresca firmati, 3 esistono (latticini e formaggi, pasta fresca, dispensa). **5 mancano**: pane e forno, frutta e verdura, macelleria, salumi, gastronomia fresca.
- Parafarmacia e Regali e ricorrenze: **0 categorie**. Nelle migrazioni non c'è nessuno slug che le contenga.
- Abbigliamento ha 8 sottocategorie (`078_more_subcategories.sql`), ma Nicola ha deciso «niente abbigliamento per ora».
- Il documento del perché dice la stessa cosa. Le categorie dove MyCity può vincere sono fresco, cura della persona, parafarmacia e regali. Fonte: `CONTESTO_BUSINESS.md:65`.

**Perché sposta il mio numero.** Il mio numero è «categorie con almeno 2 negozi attivi», con obiettivo 1 categoria coperta (scrivania, 2026-12-11).
Oggi vale 0, secondo me: c'è un solo negozio confermato. È un'ipotesi, perché il database non l'ho visto.
Due fornai possono stare nella stessa categoria solo se la categoria «pane» esiste. L'albero è il pavimento del numero.

**Le cinque domande.**
1. Abitudine: «dove trovo il pane fresco vicino a me» ha una risposta in un clic, come sullo scaffale del negozio.
2. Negozio che incassa: Pane Quotidiano. Il suo pane e la sua verdura escono dal mucchio «Alimentari» e vanno nel loro reparto.
3. Paletti: nessuno rotto. Niente percentuale nuova, niente app nuova, i clienti restano del negozio.
4. Fatica: meno, non di più. Il negoziante nuovo trova la sua categoria invece di ripiegare su «Dispensa».
5. Cassa in 2-4 settimane: **qui il legame è indiretto**, lo dico chiaro. L'albero non vende da solo. Toglie un attrito alla ricerca e all'iscrizione dei negozi del fresco, che è il lavoro di adesso (fatto `registro-fatti.json:3434`, «inserire negozi»).

## Cosa ho già fatto

Ho scritto la proposta dell'albero completo. È una bozza (verde): non tocca il sito.

**Regola che seguo:** lo slug `alimentari` resta com'è. L'obbligo degli allergeni è legato a quella categoria (`migrations/363_l_obbligo_degli_allergeni_e_una_proprieta_della_categoria.sql:26-33`). Tutto il nuovo si aggiunge sotto, senza rinominare.

**1. Alimentari (slug invariato) — da 5 a 10 sottocategorie**

| Slug proposto | Nome sullo scaffale | Stato |
|---|---|---|
| `alimentari-pane-forno` | Pane e forno | nuova |
| `alimentari-frutta-verdura` | Frutta e verdura | nuova |
| `alimentari-macelleria` | Macelleria | nuova |
| `alimentari-salumi` | Salumi | nuova |
| `alimentari-gastronomia` | Gastronomia fresca | nuova |
| `alimentari-latticini` | Latticini & Formaggi | c'è già |
| `alimentari-pasta-fresca` | Pasta fresca | c'è già |
| `alimentari-dispensa` | Dispensa & Conserve | c'è già |
| `alimentari-bevande` | Bevande | c'è già |
| `alimentari-dolci` | Dolci & Snack | c'è già |

**2. Cura della persona** — la radice `bellezza` resta, il nome sullo scaffale diventa «Cura della persona». Si aggiunge una sottocategoria: `bellezza-igiene` «Igiene personale» (saponi, dentifrici, deodoranti). Che Pane Quotidiano venda questi articoli è un'ipotesi: so solo che vende «cura della persona».

**3. Parafarmacia** (radice nuova `parafarmacia`): `parafarmacia-integratori` Integratori · `parafarmacia-medicazione` Primo soccorso e medicazione · `parafarmacia-infanzia` Prima infanzia · `parafarmacia-dispositivi` Dispositivi per la casa (termometri, misuratori). **Niente farmaci da banco**: la vendita online di farmaci in Italia richiede un'autorizzazione del Ministero della Salute. Va confermato da @legale-privacy prima di aprire la radice.

**4. Regali e ricorrenze** (radice nuova `regali`): `regali-fiori` Fiori e bouquet · `regali-cesti` Cesti e confezioni regalo · `regali-feste` Dolci delle feste · `regali-biglietti` Biglietti e carta regalo.
Per non fare due scaffali uguali, i fiori recisi per un'occasione vanno qui. Le piante in vaso restano in `giardino-piante` (Piante & Fiori, `migrations/069_garden_beauty_toys_subcategories.sql`).

**5. Abbigliamento**: si nasconde, non si cancella (regola base: si archivia). Elettronica, libri, casa, sport, giardino e giocattoli restano: Nicola ha detto «tutto il resto sì».

**Il conto:** 5 sottocategorie nuove sotto Alimentari, 1 sotto Cura della persona, 2 radici nuove con 8 sottocategorie, 1 radice nascosta.

**Le tre letture che servono prima della migrazione** (SELECT da lanciare sul database. Nomi delle colonne da controllare: sono un'ipotesi).
```sql
-- 1. L'albero vero oggi (il pannello admin può aver aggiunto o rinominato categorie)
select p.slug as radice, c.slug, c.name
from public.categories c left join public.categories p on p.id = c.parent_id
order by p.slug nulls first, c.slug;

-- 2. Dove stanno oggi i prodotti di Pane Quotidiano
select c.slug, count(*) as prodotti
from public.products pr join public.categories c on c.id = pr.category_id
where pr.store_id = '<id-negozio-pane-quotidiano>'
group by c.slug order by prodotti desc;

-- 3. Il mio numero: negozi attivi per categoria principale
select coalesce(p.slug, c.slug) as radice, count(distinct pr.store_id) as negozi
from public.products pr
join public.categories c on c.id = pr.category_id
left join public.categories p on p.id = c.parent_id
group by 1 order by negozi desc;
```

## Cosa serve da Nicola

**Titolo della card: Firma i nuovi scaffali della spesa su MyCity** (rosso: scrive nel database del sito vero).

- **Cosa cambia:** sotto Alimentari compaiono 5 reparti nuovi: Pane e forno, Frutta e verdura, Macelleria, Salumi, Gastronomia fresca. Nascono anche Parafarmacia e Regali e ricorrenze. Abbigliamento sparisce dal sito ma resta archiviato. Il pane e la verdura di Pane Quotidiano finalmente hanno il loro scaffale.
- **Se va bene:** una sessione scrive la migrazione in un ramo del sito e un'altra la collauda. Poi Nicola dà «ok migrazioni». Dopo, i prodotti di Pane Quotidiano si spostano nei reparti giusti. Questo è giallo, perché tocca le schede di un negozio vero: va avvisato il negozio.
- **Le tre scelte, con la mia raccomandazione per prima:** ① tutto l'albero insieme (consigliata: una migrazione sola, un collaudo solo) · ② solo i 5 reparti di Alimentari adesso, parafarmacia e regali dopo il parere legale · ③ aspettare il secondo negozio del fresco.

## Cosa non ho verificato

- **Il database vero non l'ho visto.** L'albero l'ho letto nelle migrazioni del codice. Il pannello admin può creare e rinominare categorie (`migrations/363_…sql:8-11`), quindi l'albero vivo può essere diverso. Serve la SELECT 1.
- Non ho letto `migrations/068_sport_subcategories.sql` né `079_reassign_products_to_subcategories.sql`. Non cambiano la spesa fresca, ma non li ho aperti.
- In `002_categories_and_extras.sql` compare anche una voce `products`. Credo sia un contenitore per le foto e non una categoria, ma non l'ho controllato.
- «Il mio numero oggi vale 0» è un'ipotesi: si basa sul fatto che Pane Quotidiano è l'unico negozio confermato. Serve la SELECT 3.
- Che i nomi delle colonne siano `category_id` e `store_id` è un'ipotesi.
- Il divieto sui farmaci online va confermato da @legale-privacy. Non ho controllato se la tabella delle categorie ha già un interruttore per nascondere una categoria.
- Nessuna ricerca web: i numeri qui vengono tutti dal codice e dal vault.

---

**Dettagli tecnici**
- Repository del sito letto in sola lettura: `/home/user/mycity/migrations/` (002, 013, 057, 069, 078, 363).
- Fatti citati: `catalogo.categorie` (registro-fatti.json:600-610), obiettivo «inserire negozi» (registro-fatti.json:3434).
- Proprietario del passo dopo: l'AD per la card e la migrazione; @legale-privacy per la parafarmacia; @account-negozi per lo spostamento dei prodotti di Pane Quotidiano; @vendite per il secondo negozio del fresco, che fa salire il numero.
