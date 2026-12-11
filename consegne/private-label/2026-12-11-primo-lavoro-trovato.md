---
data: 2026-12-11 17:22
chi: private-label
---

# Primo lavoro trovato: la gift card MyCity va controllata prima di Natale

## In parole semplici
MyCity ha già un prodotto col suo marchio: la **gift card MyCity**.
Si compra col sito in quattro tagli: 10, 25, 50 o 100 euro.
È l'unico prodotto a marchio che non toglie niente a nessun negozio.
Il motivo: chi la regala porta soldi nuovi, che poi si spendono nei negozi.
Mancano 14 giorni a Natale, il periodo dei regali.
Prima di spingerla, però, va chiarita una cosa sola.
Quando un cliente paga con la gift card, il negozio riceve tutti i suoi soldi?
Oggi non l'ho potuto provare fino in fondo.

## Il lavoro trovato (con la prova)
**Cosa:** controllare chi paga il negozio quando un cliente spende la gift card.
Poi, solo se il conto torna, proporre a Nicola la gift card come regalo di Natale.

**Perché adesso, con i numeri:**
- Il mio numero sul foglio degli obiettivi è «bundle a marchio definito». Oggi è zero: nel quaderno non c'è nessun lavoro chiuso. Fonte: `node cervello/scrivania.mjs private-label`, 11/12 17:15.
- La gift card esiste già nel codice del sito. Tagli 10, 25, 50, 100 euro: `mycity/app/api/gift-cards/checkout/route.ts:30`. Nome mostrato al cliente «Gift Card MyCity»: stesso file, riga 154.
- Il credito della gift card si spende **solo sugli ordini in contanti** alla consegna. Fonte: `mycity/app/checkout/page.tsx:482` e `mycity/app/api/orders/cod/route.ts:108`.
- Le regole di MyCity dicono che una fee si prende «solo sul denaro nuovo (welfare, gift card)». Fonte: `registro-fatti.json`, riga 2283. Quindi la gift card è il terreno giusto per il marchio MyCity.
- Il negozio vero è uno solo: Pane Quotidiano. Al 10/8/2026 non poteva incassare con la carta: incassi e versamenti disattivati. Fonte: `registro-fatti.json`, fatto `negozio.faro`, righe 1611-1614.

**Il punto da chiarire, con un esempio.**
Una cliente riceve una gift card da 25 euro.
Ordina pane per 20 euro da Pane Quotidiano e usa il credito.
Il fattorino consegna e non incassa niente, perché il credito copre tutto.
I 25 euro però sono finiti a MyCity il giorno dell'acquisto della gift card.
Il codice lo dice: «se il credito lo copre, il fattorino consegna, non incassa niente» (`mycity/lib/stripe/payout.ts:817-819`).
Per il fattorino il codice versa il suo compenso dopo (stesso file, righe 819-820).
Per il negozio non ho trovato in 5 minuti la riga che gli versa i 20 euro.
Una riga lo lascia intendere: «il negozio pagato per intero» (`payout.ts:2915`). Ma è dentro il rimborso, non il pagamento normale.
Se il negozio non riceve quei 20 euro, la gift card gli toglie incasso. Sarebbe l'opposto di quello che deve fare.

**Le cinque domande di CONTESTO_BUSINESS:**
1. Abitudine che cambia: il regalo di Natale comprato in città, non su un sito grande. Plausibile, non misurato.
2. Negozio che incassa il primo mese: Pane Quotidiano, solo se il punto sopra torna.
3. Paletti: nessuno rotto, se la fee resta sul denaro nuovo.
4. Fatica in più: nessuna per il negozio, l'ordine arriva come sempre.
5. In cassa in 2-4 settimane: sì, la finestra di Natale è adesso.
Passa tutte e cinque **solo se** il negozio viene pagato per intero.

## Cosa ho già fatto (verde)
- Ho letto il codice della gift card: acquisto, riscatto, uso in cassa, pagamento al fattorino.
- Ho scritto le tre letture che servono dal database. Non le ho fatte girare: non ho accesso. Sono **ipotesi** finché qualcuno non le esegue.

Quante gift card sono state vendute e riscattate:
```sql
SELECT count(*) AS vendute, sum(amount_cents)/100.0 AS euro,
       count(redeemed_at) AS riscattate
FROM public.gift_cards WHERE voided_at IS NULL;
```
Quanti ordini hanno usato il credito, e per quanto:
```sql
SELECT count(*) AS ordini, sum(wallet_applied_cents)/100.0 AS euro_credito,
       sum(seller_payout_cents)/100.0 AS euro_al_negozio
FROM public.orders WHERE wallet_applied_cents > 0;
```
Se Pane Quotidiano può incassare oggi (al 10/8 no):
```sql
SELECT id, stripe_charges_enabled, stripe_payouts_enabled
FROM public.profiles WHERE is_approved = true AND role = 'seller';
```
Le colonne `amount_cents`, `redeemed_at`, `voided_at`, `wallet_applied_cents`, `seller_payout_cents`, `stripe_*_enabled`, `is_approved` le ho viste nel codice. La colonna `role` no: va controllata.

## Cosa serve da Nicola
Niente da firmare oggi. Il passo dopo è giallo, e parte solo se il controllo passa.

**Titolo:** Decidi se proporre la gift card MyCity come regalo di Natale a Piacenza.
**Cosa cambia:** chi cerca un regalo trova una gift card da 10 a 100 euro, spendibile da Pane Quotidiano. Il negozio riceve il prezzo pieno del suo pane. MyCity incassa i soldi prima, e il negozio li riceve quando il credito viene speso.
**Se va bene:** il senior tech conferma in una prova che il negozio riceve la quota del credito. Poi preparo con content-social il testo «MyCity presenta» e lo metto in coda per la tua firma.

Due cose vanno chiarite prima, da altri senior:
- **tech o finanza:** con quale passaggio il negozio riceve la parte pagata col credito. E se funziona anche quando i suoi versamenti con la carta sono spenti.
- **account-negozi:** Pane Quotidiano sa che può arrivargli un ordine pagato col credito MyCity, e gli va bene?

## Cosa non ho verificato
- Non ho trovato la riga che paga il negozio sulla parte coperta dal credito. Potrebbe esistere in un file che non ho aperto. Fiducia che il negozio sia pagato per intero: 50 su 100.
- Non ho letto il database: non so quante gift card sono state vendute. Possono essere zero.
- Lo stato dei pagamenti di Pane Quotidiano è fermo al 10/8/2026. Può essere cambiato da allora.
- Non so se la pagina della gift card si vede facilmente sul sito. Ho letto solo il codice.
- Una gift card spendibile in un solo negozio non è un prodotto «multi-negozio». Lo diventa solo col secondo negozio vero.

---
Dettagli tecnici
- File letti: `mycity/app/api/gift-cards/checkout/route.ts` (righe 19-30, 154-171), `mycity/app/api/orders/cod/route.ts:108-110`, `mycity/app/checkout/page.tsx:482`, `mycity/migrations/087_wallet_and_redemption.sql` (funzione `redeem_gift_card`, riga 92), `mycity/lib/stripe/payout.ts:808-834` e `:2915`.
- Fatti: `MyCity-Vault/90-Memoria-AI/registro-fatti.json` id `negozio.faro` (riga 1611) e regole del paragrafo 4 (riga 2283).
- Obiettivo: `MyCity-Vault/05-Soldi-Rischi/OKR-Squadra.md:209`.
