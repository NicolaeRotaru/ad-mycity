---
data: 2026-12-11 17:18
chi: authentication-prodotti
colore: giallo
---

# Il bollino «DOP» del sito si accende anche quando il testo dice «non DOP»

## In parole semplici

Di cosa parlo. Sulla pagina di un prodotto, il sito mostra delle pillole verdi con i marchi di qualità: DOP, IGP, DOC, Bio, Vegano.
A cosa servono. Il bollino DOP dice al cliente: questa coppa è quella vera del Consorzio, per questo costa di più.

Il problema. Il sito accende il bollino DOP appena trova la parola «DOP» nel testo del prodotto.
Non guarda cosa dice la frase intorno.
Esempio provato oggi: una coppa descritta «Coppa stagionata (non DOP)» riceve la pillola **DOP**.
Lo stesso vale per «Salame tipo Piacentino, NON è DOP».

Detto in un altro modo: il negoziante onesto che scrive «non è DOP» ottiene il bollino che stava negando.
Il cliente paga il prezzo pieno di un DOP che non c'è.

## Il lavoro trovato

**Riparare la regola che accende il bollino DOP/IGP, e sapere quanti prodotti lo mostrano oggi.**

La prova, nel codice del sito:

- `lib/products/qualityMarks.ts:85-90`. Il sito unisce nome, descrizione e tag in un testo solo. Poi accende la sigla se la trova come parola intera. Non c'è nessun controllo sulle negazioni.
- `app/product/[id]/page.tsx:681` e `:1100`. Il bollino compare sulla scheda pubblica del prodotto, in maiuscolo, con l'icona della coccarda.
- `tests/unit/qualityMarks.test.ts`. Le prove esistenti sono 8. Nessuna prova il caso «non DOP», «tipo», «simile a», «alternativa al».
- `app/api/vision/extract-product/route.ts:62` e `:67`. Nome e descrizione possono essere scritti dall'assistente che legge la foto. Quindi la parola «DOP» può entrare senza che il negoziante la scriva.
- `lib/queries/catalogo.ts:126-131`. Qualcuno ha già deciso che Bio, Vegano e Senza glutine si accendono solo dalla casella spuntata dal negoziante, perché «i tag li può scrivere anche l'assistente AI, le caselle no». Questa regola non è stata estesa alle denominazioni DOP e IGP. Sono proprio i marchi più cari e più protetti dalla legge.

Ho provato la regola con lo stesso schema del codice (righe 36-43 e 85-90), su 4 frasi:

| Testo del prodotto | Bollino acceso |
|---|---|
| Coppa stagionata (non DOP) | DOP, sbagliato |
| Formaggio grattugiato, alternativa economica al Grana Padano DOP | DOP, sbagliato |
| Salame tipo Piacentino, NON è DOP | DOP, sbagliato |
| Coppa Piacentina DOP | DOP, corretto |

Tre su quattro sono sbagliati: tutte le frasi che negano o paragonano.

Perché conta adesso. Le denominazioni piacentine sono un pezzo del piano: le «box DOP» per chi vive fuori Piacenza (`MyCity-Vault/03-Clienti/Clienti, Personas & Crescita.md:90`). E «Coppa Piacentina» è la prima ricerca suggerita nella barra del sito (`components/SearchBar.tsx:23`).
Un DOP falso sulla scheda è una scritta ingannevole sul cibo. Il rischio ricade sul negozio e su MyCity, non solo sul prodotto.

Il mio numero. L'obiettivo è «percentuale di prodotti con bollino di autenticità verificato». Oggi è **zero per costruzione**. Nel codice il bollino nasce solo dal testo e dalle caselle (`qualityMarks.ts:11-12`). Non esiste un passaggio di verifica. Il primo passo è che un bollino non verificato almeno non dica il falso.

Le cinque domande, con candore:
1. Abitudine: il cliente si fida del bollino e compra a prezzo pieno. La riparazione protegge quella fiducia.
2. Negozio: serve agli alimentari, le salumerie per prime. Non porta incasso nuovo nel primo mese: evita un rimborso o una contestazione.
3. Paletti: nessuno rotto. Il negoziante non fa niente di nuovo.
4. Fatica: zero per negoziante e cliente.
5. Cassa in 2-4 settimane: **no, non direttamente**. È una riparazione di un difetto, non una funzione nuova. La tengo piccola apposta.

## Cosa ho già fatto

1. Letto la regola dei marchi, la scheda prodotto, le prove esistenti e i testi dell'assistente che legge le foto.
2. Provato la regola su 4 frasi: 3 bollini sbagliati su 4.
3. Preparato la riparazione, scritta qui sotto. Non l'ho applicata: il codice del sito non è mio.
4. Preparato la domanda al database, scritta qui sotto. Non l'ho lanciata: non ho il database.

### La riparazione proposta (una sola, per chi ripara il sito)

In `lib/products/qualityMarks.ts`, per le sole denominazioni (DOP, DOCG, DOC, IGP, IGT, STG):

1. **Leggere solo il nome e i tag**, non la descrizione. La descrizione è testo lungo e spesso scritto dall'assistente.
2. **Saltare la sigla** se nelle 3 parole prima c'è una di queste: «non», «senza», «tipo», «simil», «simile», «come», «alternativa», «stile».
3. **Aggiungere 4 prove** in `tests/unit/qualityMarks.test.ts`, una per ogni riga della tabella sopra. Le prime tre devono dare «nessun bollino», la quarta «DOP».

Scartato: togliere del tutto il bollino DOP. Toglierebbe un vantaggio vero ai negozi che vendono DOP veri.
Scartato per ora: una casella «denominazione» con il numero di iscrizione al Consorzio. È la strada giusta per un bollino «verificato», ma è un lavoro più grande. Va fatto solo quando ci sarà una salumeria vera iscritta al sito.

### La domanda al database (ipotesi, non lanciata)

Dice quali prodotti mostrano oggi una denominazione, e da dove arriva la parola.
In Postgres `~` distingue maiuscole e minuscole come il codice, e `\m` `\M` sono i confini di parola.

```sql
select id, name,
  name        ~ '\m(DOCG|DOP|DOC|IGP|IGT|STG)\M' as nel_nome,
  description ~ '\m(DOCG|DOP|DOC|IGP|IGT|STG)\M' as nella_descrizione,
  tags::text  ~ '\m(DOCG|DOP|DOC|IGP|IGT|STG)\M' as nei_tag,
  description ~* '(non|senza|tipo|simil\w*|come|alternativa)\W+(\w+\W+){0,2}(DOCG|DOP|DOC|IGP|IGT|STG)' as forse_negato
from products
where name ~ '\m(DOCG|DOP|DOC|IGP|IGT|STG)\M'
   or description ~ '\m(DOCG|DOP|DOC|IGP|IGT|STG)\M'
   or tags::text ~ '\m(DOCG|DOP|DOC|IGP|IGT|STG)\M';
```

Con il risultato faccio la scheda di verifica di ogni prodotto. Per ognuno controllo il produttore sul registro pubblico del Consorzio e la denominazione sul registro europeo.

## Cosa serve da Nicola

**Titolo: Fai riparare il bollino DOP che si accende anche sui prodotti «non DOP»**

Cosa cambia: la pagina di un prodotto smette di mostrare «DOP» o «IGP» quando il testo nega o paragona. Oggi tre frasi di prova su quattro ricevono un bollino falso. Il bollino vero, per esempio «Coppa Piacentina DOP» nel nome, resta com'è.

Se va bene: chi ripara il sito apre la modifica su un ramo, con le 4 prove nuove. Tu la unisci. Poi qualcuno lancia la domanda al database qui sopra, in sola lettura. Io verifico alla fonte ogni prodotto che ne esce.

È giallo: è una modifica al codice del sito, su un ramo, senza soldi e senza messaggi a nessuno.

## Cosa non ho verificato

- **Quanti prodotti veri mostrano oggi un DOP o IGP.** Non ho il database. Potrebbero essere zero: in quel caso il difetto non ha ancora fatto danni, ma li farà al primo salumiere.
- **La regola vera nel sito vero.** Ho provato lo stesso schema in un comando a parte, copiato dalle righe 36-43 e 85-90. Non ho lanciato le prove del sito.
- **Se l'assistente delle foto scrive davvero «DOP» di sua iniziativa.** Il testo dell'assistente non lo vieta e non lo chiede. Non l'ho provato con una foto.
- **Le regole di legge sulle diciture DOP.** Non le ho cercate oggi. La parte legale spetta a legale-privacy e avvocato-ip.
- **La colonna del negozio nella tabella dei prodotti.** Non l'ho trovata in tempo, per questo la domanda al database non la chiede.

---
Dettagli tecnici

- Regola: `lib/products/qualityMarks.ts:36-43` (sigle), `:85-90` (ricerca su nome+descrizione+tag, `new RegExp('\\b'+code+'\\b')`, sensibile alle maiuscole).
- Uso: `app/product/[id]/page.tsx:681` (`deriveQualityMarks(product)`), `:1100` (`<QualityMarks />`).
- Precedente: `lib/queries/catalogo.ts:126-131`, `tagDeiMarchiDellaScheda`, che limita Bio/Vegano/Senza glutine/Senza lattosio alle caselle.
- Prove esistenti: `tests/unit/qualityMarks.test.ts`, 8 casi, nessuno su negazioni o paragoni.
- Prova fatta: `node -e` con le stesse 6 sigle e lo stesso schema `\b…\b`, su 4 frasi: 3 falsi positivi.
- Prossimo passo mio, dopo la domanda al database: scheda di verifica per prodotto con livello 0 (solo testo), 1 (dichiarato dal negozio), 2 (verificato sul registro del Consorzio).
