---
data: 2026-12-11 17:20
chi: marketplace-payments
---

# Il giorno che si accende la carta: tre cose da sapere prima

## In parole semplici
Il mio numero è la quota di pagamenti con carta che vanno a buon fine. Oggi non si può misurare, perché la carta è spenta.
Quindi non c'è un calo da curare. C'è un'accensione da preparare bene.
Ho controllato nel codice del sito tre cose che contano quel giorno. Due sono pronte, una no.
Detto in breve: il sito sa già contare i pagamenti rifiutati. Però promette Apple Pay e Google Pay senza che nessuno abbia guardato se sono accesi su Stripe. E Satispay non è «una riga da aggiungere».

## Il lavoro trovato
**Preparare la lista dei controlli di pagamento per il giorno in cui si accende la carta.** Colore: verde (è una nota). Fatto qui sotto.

Perché adesso, con i numeri:
- **La carta è spenta.** L'interruttore è pronto ma fermo, e aspetta la scelta di Nicola fra contanti al lunedì e tutto da Stripe. Fonte: `MyCity-Vault/90-Memoria-AI/LAVORO-APERTO.md:82`.
- **Il conto Stripe del negozio reale non incassa.** Per Pane Quotidiano i tre segnali di Stripe erano tutti `false`, letti il 16/11 alle 01:28: incassi, versamenti, dati inviati. Negozi con versamento attivo: 0 su 1. Fonte: `MyCity-Vault/90-Memoria-AI/STATO.md:1212`. Da quel giorno non è stato riletto: dato vecchio di 25 giorni.
- **Quindi il mio numero oggi vale «nessun tentativo».** Tentativi di pagamento con carta: 0, per costruzione. Un tasso su zero tentativi non esiste.

### Controllo 1: il sito sa già contare i rifiuti. Pronto.
Ogni pagamento con carta, riuscito o rifiutato, finisce nella tabella `payment_attempts` col motivo del rifiuto (`decline_code`). Lo scrive il webhook di Stripe in `lib/stripe/webhook/pagamenti.ts:114`. Lo legge `lib/pagamenti/tasso-autorizzazione.ts` e lo mostra la pagina admin (`app/admin/page.tsx:141`).
Il limite è scritto nel codice stesso, righe 16-19: chi abbandona sulla pagina della banca (il 3D Secure, la conferma con l'app della banca) non compare né fra i riusciti né fra i rifiutati.
Gli abbandoni però arrivano da un'altra strada: il webhook gestisce `checkout.session.expired` (`app/api/stripe/webhook/route.ts:201`).
Le due domande da fare il primo giorno, scritte qui come **ipotesi**. Non ho il database e i nomi delle colonne `status` e `created_at` vanno confermati:
```sql
-- Quota di pagamenti riusciti e motivi dei rifiuti, ultimi 7 giorni (ipotesi)
select status, coalesce(decline_code, error_code, 'senza motivo') as motivo, count(*)
from payment_attempts
where created_at > now() - interval '7 days'
group by 1, 2 order by 3 desc;
```
Gli abbandoni si contano dai `pending_checkouts` scaduti. La colonna di stato non l'ho vista: va scritta dopo aver letto lo schema.

### Controllo 2: Apple Pay e Google Pay sono promessi, ma nessuno li ha guardati. Da controllare.
La cassa dice al cliente: «Visa, Mastercard, Amex, Apple Pay, Google Pay» (`components/checkout/PaymentMethodSelector.tsx:130`).
Il codice passa a Stripe solo `payment_method_types: ['card']` (`lib/stripe/client.ts:294`).
Il commento alle righe 169-170 dice che così Apple Pay e Google Pay compaiono da soli.
Sulla pagina di pagamento di Stripe questo vale solo se i due portafogli sono accesi nelle impostazioni dei metodi di pagamento del conto MyCity.
Quell'impostazione nessuno l'ha mai letta: il conto Stripe da qui non lo vedo (`STATO.md:247`, «Non letti: Stripe»).
Perché conta: sul telefono, il portafoglio evita di digitare 16 cifre della carta. Se la scritta promette Apple Pay e poi non c'è, il cliente al banco del fornaio se ne accorge al momento di pagare.

### Controllo 3: Satispay non è una riga. Da sapere prima di prometterlo.
Satispay è il pagamento dal telefono che molti usano già al bar. Stripe lo accetta per le aziende italiane dal 31/3/2025. Si attiva aggiungendo `satispay` ai metodi della pagina di pagamento, solo in euro (fonte: documentazione Stripe, link in fondo).
Il sito però parla con Stripe nella versione del 20/6/2024 (`lib/stripe/client.ts:46`), con la libreria `stripe` ^16 (`package.json:57`). Satispay è arrivato con la versione del 31/3/2025.
Quindi servono un aggiornamento della libreria o della versione, e un collaudo dei pagamenti. È un lavoro del costruttore del sito, non una riga.
**Il mio giudizio:** Satispay oggi non passa la quinta domanda di CONTESTO_BUSINESS. Non si vede in cassa in 2-4 settimane, perché prima deve accendersi la carta. Non lo propongo adesso. Lo riprendo quando la carta avrà almeno un mese di pagamenti veri.

## Cosa ho già fatto
- Letto nel codice del sito (copia locale, commit `4234c20` dell'11/12 alle 08:57): la cassa, il webhook, il contatore dei rifiuti, la pagina dei metodi di pagamento.
- Scritta questa lista e le domande per il primo giorno.
- Verificato sul sito di Stripe che Satispay esiste e da quale versione.
- Niente scritto altrove: nessuna coda, nessun registro, nessun codice.

## Cosa serve da Nicola
Solo il giorno che decidi di accendere la carta, non prima.

**Guarda su Stripe se Apple Pay e Google Pay sono accesi.**
Sono due minuti nel pannello di Stripe: Impostazioni → Metodi di pagamento. Basta leggerli, senza cambiare niente.
Cosa cambia: la cassa smette di promettere qualcosa che forse non c'è. Chi paga dal telefono col portafoglio non deve digitare la carta.
Se va bene: si accende la carta col pagamento vero di prova già previsto. Dal giorno dopo leggo la prima settimana di pagamenti con la domanda qui sopra.

## Cosa non ho verificato
- Il conto Stripe di MyCity e quello di Pane Quotidiano: non li vedo da qui. Il dato del negozio è del 16/11, vecchio di 25 giorni.
- Se Apple Pay e Google Pay sono accesi davvero: è proprio il controllo che chiedo.
- Le colonne vere di `payment_attempts` e `pending_checkouts`: le domande SQL sono ipotesi.
- Il costo di Satispay su Stripe: la ricerca non l'ha trovato. Va letto sulla pagina prezzi di Stripe prima di proporlo.
- Se Satispay funziona col modo in cui il sito divide i soldi fra MyCity e il negozio (un pagamento unico, poi i trasferimenti ai negozi): ipotesi, non provato.
- Quanti clienti di Piacenza usano Satispay: nessun dato, è un'ipotesi.

Fonti web: https://docs.stripe.com/payments/satispay · https://docs.stripe.com/changelog/basil/2025-03-31/satispay-lpm
