---
data: 2026-12-11 17:18
chi: kyc-aml
---

# Primo lavoro trovato: il controllo del negozio prima del primo bonifico

## In parole semplici
KYC vuol dire «sapere chi è davvero il venditore» prima di girargli dei soldi.
Oggi il sito controlla bene la forma dei dati del negozio, ma non la loro verità.
Esempio: una partita IVA scritta giusta passa anche se è chiusa o di un'altra ditta.
Non c'è urgenza: oggi nessun negozio riceve bonifici, quindi il rischio è ancora zero.
Il lavoro serve a farsi trovare pronti il giorno del primo bonifico a Pane Quotidiano.

## Il lavoro trovato (con la prova)
**Colore: verde.** Una lista di 4 controlli da fare una volta sola sul primo negozio, prima del primo bonifico.

La prova, nel codice del sito (sola lettura):
- L'approvazione di un negozio controlla solo il conto della partita IVA. Sono 11 cifre con la cifra di controllo, non una verifica all'Agenzia delle Entrate. Fonte: `lib/admin/regole-approvazione.ts:140-155`.
- Di chi firma chiede nome, cognome, codice fiscale e data di nascita. Non chiede chi possiede davvero l'impresa (il «titolare effettivo»). Fonte: `lib/admin/regole-approvazione.ts:162-167`.
- Il conto Stripe nasce «Express», Italia, senza dire se è ditta individuale o società. Fonte: `lib/stripe/client.ts:437-450`. Stripe chiede da sé i soci durante la sua verifica: quel controllo lo copre Stripe, non va rifatto.
- Nel codice dei negozi non c'è nessun controllo sulle liste delle sanzioni UE. L'unica traccia è un commento in `lib/kyc/types.ts:6`, che non ho seguito fino in fondo.
- Il collegamento a Stripe parte solo se il negozio è approvato: il cancello c'è. Fonte: `app/api/stripe/connect/onboarding/route.ts:35-36`.

Il mio numero oggi, cioè la quota di negozi con verifica completa prima del bonifico:
- Negozi che ricevono bonifici: **0 su 1 negozio reale**. Fonte: `MyCity-Vault/90-Memoria-AI/STATO.md:1212`, letto dal database il 16/11 alle 01:28.
- Per Pane Quotidiano i tre interruttori di Stripe (incassi, bonifici, dati inviati) sono tutti spenti.

Le cinque domande, risposte oneste:
1. Abitudine che cambia: nessuna per il negoziante. È un controllo nostro, dietro le quinte.
2. Negozio che incassa: Pane Quotidiano. Il controllo evita che il suo primo bonifico venga fermato o contestato dopo.
3. Paletti: nessuno rotto. Zero documenti in più al fornaio, nessuna app nuova.
4. Fatica in più: zero per il negoziante, circa 15 minuti per chi controlla.
5. Cassa in 2-4 settimane: non porta soldi. Protegge il primo incasso. Lo dico chiaro: è un lavoro di difesa, non di crescita.

## Cosa ho già fatto
Ecco la lista, pronta da usare il giorno in cui Stripe accende i bonifici del fornaio.

**Rischio di partenza: BASSO.** Motivi: alimentari, un solo punto vendita a Piacenza, volumi previsti piccoli, nessun pagamento con l'estero. Quindi basta la verifica semplice, niente verifica rafforzata.

| # | Controllo | Chi lo fa | Dove | Esito atteso |
|---|---|---|---|---|
| 1 | La partita IVA è attiva e intestata al forno | Nicola o lo staff | Servizio pubblico «Verifica partita IVA» dell'Agenzia delle Entrate | «Attiva», con lo stesso nome del negozio |
| 2 | Chi firma è il titolare o il legale rappresentante | Nicola o lo staff | Visura camerale (o il certificato di attribuzione della partita IVA, se è ditta individuale) | Il nome coincide con quello scritto su MyCity |
| 3 | Chi possiede l'impresa (titolare effettivo) | Nicola o lo staff | Stessa visura: se è ditta individuale è il titolare stesso | Una persona con nome e quota scritti |
| 4 | Chi firma e il titolare non sono nelle liste sanzioni UE | Nicola o lo staff, a mano | Elenco consolidato UE delle sanzioni (sito ufficiale UE) | Nessuna corrispondenza |

Poi si scrive una riga sola: data, ora, esito dei 4 controlli, rischio, prossima revisione.
La prossima revisione va fatta tra 12 mesi, oppure prima se gli incassi triplicano.
I numeri del documento d'identità non vanno mai copiati nella riga.

Il dato da prendere dal database. È un'ipotesi, perché non l'ho eseguita:
```sql
SELECT id, approval_status, business_vat_number IS NOT NULL AS ha_piva,
       legal_fiscal_code IS NOT NULL AS ha_cf_firmatario,
       stripe_charges_enabled, stripe_payouts_enabled, stripe_details_submitted
FROM profiles
WHERE role = 'seller' AND approval_status = 'approved';
```

## Cosa serve da Nicola
Niente adesso: la lista è verde e sta qui.
Il giorno in cui i bonifici del fornaio si accendono, servono 15 minuti di una persona per i 4 controlli.
I controlli 1 e 4 li deve fare una persona: io non cerco nomi di persone sul web, per regola di privacy.

## Cosa non ho verificato
- Non ho letto il database: tutto ciò che riguarda il fornaio viene da STATO.md del 16/11, quindi vecchio di 25 giorni.
- Non so se Pane Quotidiano è ditta individuale o società. Cambia il controllo 3.
- Non ho seguito fino in fondo il commento sulle sanzioni in `lib/kyc/types.ts:6`: potrebbe valere solo per i fattorini.
- Se MyCity sia obbligata per legge ai controlli antiriciclaggio lo decide il legale, non io. Questa lista è prudenza, non un obbligo dichiarato.
- Non ho misurato il testo con `si-capisce.mjs`: il tempo era finito.
