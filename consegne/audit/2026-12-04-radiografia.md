---
tipo: referto della radiografia del sito
data: 2026-12-04 21:45
radiografia: consegne/radiografia/2026-12-04-funzione
---
# Radiografia del codice nuovo del sito, 4 dicembre

**In parole semplici.** Questo è il resoconto della ricerca dei difetti nel codice nuovo del sito. Serve a sapere cosa riparare. Dodici sessioni hanno guardato il codice del sito cambiato dopo la ricerca del 2 e 3 dicembre. Hanno trovato 96 difetti dopo i doppioni: 3 gravi, 93 minori, nessun bloccante. Un controllore indipendente ha rifatto la prova dei tre gravi, e tutti e tre reggono.

**Cosa cambia per te.** I difetti nuovi entrano nel registro del sito. Ce li mette la regista B, con il riassunto. Ventiquattro voci aperte sono state ricontrollate, e due voci già chiuse sono tornate aperte. Il lavoro è costato 163,30 $, sotto il tetto di 200 $ che hai firmato.

**Cosa devi fare.** Due scelte sulla riservatezza. Prima: se rendere riservata una voce pubblica del registro che il ricontrollo ha trovato essere una falla. Seconda: se togliere dai referti già uniti le righe lette che indicano dove stanno tre falle. L'AD te le porta in una carta.

**Cosa non ho verificato.** Il sito vero e il database vero. Le sessioni hanno guardato la copia del sito al commit aa6954b, e alcune prove sono di sola lettura.

## I tre gravi

1. Un prodotto che arriva dalla chat con la sottocategoria scritta male finisce sotto «Alimentari». Per esempio con «Pane fresco» il pane non è più escluso dal diritto di recesso.
2. Chi scrive una recensione nascosta dopo una segnalazione riceve un testo fisso. Non sa il motivo e non sa come contestare.
3. Una falla riservata: i dettagli sono solo nella chat della regista.

## I conti

| Voce | Costo |
|---|---|
| Sessioni dell'onda 1 | 47,88 $ |
| Sessioni dell'onda 2 | 95,15 $ |
| Tre regie | 14,42 $ |
| Controllore finale | 5,85 $ |
| **Totale** | **163,30 $ su 200 $** |

Il preventivo atteso era 133,39 $. Lo sforamento viene quasi tutto da una sessione dell'onda 2, quella dell'aspetto del sito.

---

**Dettagli tecnici**

- Cartella: `consegne/radiografia/2026-12-04-funzione`. Profilo `funzione`, diff `81ae0ca..aa6954b`.
- Gravi: S06-001, S09-002, S09-001 (riservata).
- Doppioni tolti dal controllore finale: S10-028 uguale a S07-009, S10-001 uguale a S08-003.
- La riga delle misure porta 140,82 $ perché legge i costi scritti nei referti. In nota ci sono i costi misurati all'archiviazione.
- I buchi dichiarati dal controllore: la sessione sul sito pubblicato non è stata aperta. Il database vero, Vercel e Stripe non sono stati guardati. Le prove automatiche del sito non sono girate in tre sessioni.
