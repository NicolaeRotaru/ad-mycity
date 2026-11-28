---
tipo: biblioteca
data: 2026-11-28 13:05
fonte: Nicola in chat all'AD, 28/11/2026 verso le 12:40: «prendi tutto in scaffale e inizia a studiare il più possibile [...] studia anche tantissimo la programmazione [...] impara su ogni sfera dell'azienda, ogni reparto»
---

# La biblioteca della macchina

## In parole semplici
Qui la macchina tiene quello che studia dai migliori esperti di ogni mestiere che le serve. MyCity non ha
dipendenti e non li avrà mai (registro-fatti `strategia.zero-dipendenti`): ogni reparto lo fa un senior, e un
senior è bravo quanto quello che ha scritto in memoria. Io da una sessione all'altra non ricordo niente. Quello
che non è scritto qui, domani non lo so.

## Le regole dello studio
1. **Solo fonti libere e legali.** Siti degli esperti, articoli, ricerche gratuite, documentazione ufficiale,
   libri che gli autori regalano. Mai PDF pirata. I libri a pagamento che valgono finiscono nella lista
   «Da comprare»: li compra Nicola e me li passa.
2. **Le idee si riscrivono con parole nostre.** Citazioni solo brevi e tra virgolette, con la fonte. Il testo
   intero dei libri non entra mai qui.
3. **Ogni idea porta la sua fonte e quanto è solida.** «Misurata» vuol dire test su persone vere o dati;
   «opinione» vuol dire esperienza di un esperto. Si dice sempre quale delle due.
4. **Tutto passa dal nostro filtro.** Le cinque domande di `CONTESTO_BUSINESS.md` e la regola «zero
   dipendenti». Un consiglio pensato per Amazon può non servire a un fornaio di Piacenza: allora va in
   «Cosa non fa per noi», con il perché.
5. **I numeri che cambiano non vivono qui.** Prezzi, date, soglie e target vivono in `registro-fatti.json`.
6. **Si scrive come per Nicola:** `cervello/scrittura-umana.md`, frasi corte, un esempio vero per ogni idea.

## Come è fatto ogni scaffale
Un file per scaffale, `<nome>.md`, con queste sezioni in quest'ordine:

```
---
tipo: biblioteca
scaffale: <nome>
data: AAAA-MM-GG HH:MM
senior: <agente che l'ha studiato>
---
# Scaffale: <titolo>
## In parole semplici            (5 righe: cosa ho studiato e la cosa più utile per MyCity)
## Gli esperti e perché proprio loro
   (tabella: chi · di cosa è esperto · perché è autorevole · cosa ho letto, con link · gratis o a pagamento)
## Le idee, riscritte con parole nostre
   (per tema; ogni idea: l'idea · da chi · misurata o opinione · cosa vuol dire per MyCity, con un esempio vero)
## Cosa cambia per MyCity
   (al massimo 10 proposte, prima quelle che si vedono in cassa entro 2-4 settimane;
    ognuna con colore 🟢🟡🔴 e una riga che dice come passa le cinque domande)
## Regole proposte per il quaderno del senior
   (testo pronto da incollare nel KIT, NON incollato: lo decide Nicola)
## Cosa non fa per noi             (e perché)
## Da comprare                     (libri a pagamento che valgono davvero, con il perché)
## Cosa non ho letto o verificato
## Fonti                           (tutti i link letti)
```

## Cosa si fa di quello che c'è qui
1. **Il riassunto per Nicola.** A ogni ondata di studio, una lettera breve: cosa ho imparato, cosa propongo
   di cambiare, cosa comprare.
2. **Le regole nei quaderni dei senior.** Le «Regole proposte» entrano nel KIT del senior
   (`MyCity-Vault/07-Agenti/kit/<senior>-KIT.md`) con la firma di Nicola, perché è una modifica alla macchina.
   Da lì il senior le rilegge a ogni lavoro.
3. **Per la programmazione, le regole diventano programmi.** Una regola sul codice che può essere controllata
   da un programma (codice morto, tipi, sicurezza) diventa un controllo nel cancello, non una frase: è la
   regola ㉕ del manuale dell'AD. Le altre entrano nelle skill `riparazione`, `collaudo` e
   `radiografia-sessioni` come domande da farsi prima di consegnare.
4. **Le proposte che toccano il sito, i negozi o i soldi** seguono la regola d'oro: si preparano e si accodano,
   non partono da sole.

## Gli scaffali
Il riassunto dell'ondata 1 è in `ondata-1-riassunto.md`.

| Scaffale | Senior | Stato |
|---|---|---|
| `marketing-locale.md` | marketing | fatto il 28/11, fonti lette davvero: 6 su 19 |
| `contenuti-social.md` | content-social | fatto il 28/11, fonti lette davvero: 8 su 15 |
| `vendite-ai-negozi.md` | vendite | fatto il 28/11, fonti lette davvero: 4 su 15 |
| `clienti-assistenza.md` | customer-success | fatto il 28/11, fonti lette davvero: 6 su 23 |
| `soldi-e-prezzi.md` | finanza | fatto il 28/11, fonti lette davvero: 11 su 19 |
| `legale-e-privacy.md` | legale-privacy | fatto il 28/11, fonti lette davvero: 1 su 20, da rifare |
| `partner.md` | partner-management | fatto il 28/11, fonti lette davvero: 1 su 21, da rifare |
| `prodotto-ux-conversione.md` | ux-designer | fatto il 28/11, fonti lette davvero: 9 su 14 |
| `strategia-e-marketplace.md` | corporate-strategy | fatto il 28/11, fonti lette davvero: 12 su 17 |
| `programmazione-codice-pulito.md` | tech | fatto il 28/11, fonti lette davvero: 13 su 20 |
| `programmazione-sicurezza.md` | security | fatto il 28/11, fonti lette davvero: 19 su 21 |
| `programmazione-stack-e-test.md` | sdet | fatto il 28/11, fonti lette davvero: 18 su 20 |

Ancora da studiare (ondata 2, con il tetto di spesa di Nicola): dati e analisi, SEO, pubblicità a pagamento,
consegne e logistica, n8n e automazioni, accessibilità, design grafico.

## La rete
Il 28/11/2026 alle 13:00 Nicola ha aperto 20 siti in sola lettura: baymard.com, www.nngroup.com, web.dev,
developers.google.com, support.google.com, docs.stripe.com, nextjs.org, supabase.com, martinfowler.com,
refactoring.guru, www.w3.org, basecamp.com, www.ycombinator.com, paulgraham.com, www.nfx.com, a16z.com,
buffer.com, www.garanteprivacy.it, eur-lex.europa.eu, www.normattiva.it. GitHub (raw.githubusercontent.com)
era già aperto: lì stanno molte documentazioni ufficiali. Per gli altri siti si usa la ricerca web.
