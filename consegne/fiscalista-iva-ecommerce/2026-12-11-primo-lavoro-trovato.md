---
data: 2026-12-11 17:18
chi: fiscalista-iva-ecommerce
colore: giallo
---

# Il controllo DAC7 sul 2026, prima della scadenza di fine gennaio

## In parole semplici

DAC7 è una regola europea per le piattaforme online. Chi incassa i soldi per conto dei venditori deve dire all'Agenzia delle Entrate, una volta l'anno, quanto ha incassato ogni venditore. La scadenza è il 31 gennaio dell'anno dopo.

MyCity incassa con Stripe e poi gira i soldi ai negozi. Quindi quasi certamente è una «piattaforma» per DAC7. Per il 2026 la scadenza cade il 31 gennaio 2027, che è una domenica. Mancano circa 7 settimane.

La buona notizia: oggi gli ordini sono pochissimi. Il secondo ordine della storia del sito è del 13/11 (11,95 €). Il primo ordine di SDG è del 28/11. Con questi numeri nessun negozio dovrebbe superare la soglia per i beni: 30 vendite oppure 2.000 € nell'anno. È un'ipotesi: il conto vero va fatto sul database.

Il dubbio aperto: anche se nessun negozio supera la soglia, MyCity deve mandare qualcosa lo stesso? Non l'ho potuto confermare. La domanda è già nella lista del 29/11, ma nessuno l'ha ancora fatta al professionista.

Detto in un altro modo: il rischio non è pagare tasse in più. Il rischio è saltare un invio obbligatorio e prendere una multa per una cosa che costava dieci minuti.

## Il lavoro trovato

**Preparare il controllo DAC7 sul 2026: le tre domande al professionista e le due query che danno i numeri.** Così la telefonata dura dieci minuti, non un'ora, e si fa prima di fine gennaio.

Le prove, una per una:

- **MyCity incassa per conto dei negozi.** Il sito usa Stripe Connect e trasferisce i soldi ai venditori: `/home/user/mycity/lib/stripe/webhook/trasferimenti.ts:2` e `:28`. Questo è il caso tipico del «gestore di piattaforma» DAC7.
- **La domanda è aperta da 12 giorni.** «Telefonata al fiscalista sulla segnalazione DAC7» è nella lista del 29/11: `/home/user/ad-mycity/consegne/ad/2026-11-29-domande-per-nicola.md:141`. Non ho trovato una risposta né in `LAVORO-APERTO.md` né in `AZIONI-IN-ATTESA.md`.
- **I dati che DAC7 chiede ci sono già come campi.** Codice fiscale, data di nascita, residenza: `/home/user/mycity/migrations/021_seller_kyc_and_approval.sql:20-24`. Partita IVA e sede: righe 38-42. IBAN: riga 89. Non so se sono compilati per i negozi veri.
- **I venditori non sono avvisati.** Un'altra squadra ha già segnato che l'informativa privacy non dice ai venditori che i loro dati vanno all'Agenzia delle Entrate. È aperto, gravità minore: `/home/user/ad-mycity/consegne/riparazioni/2026-11-27-duecento/onda1/registro-compatto.txt:1027`. È lavoro di privacy-legale, non mio.
- **Gli ordini 2026 sono pochi.** Secondo ordine della storia il 13/11: `MyCity-Vault/90-Memoria-AI/STATO.md:223`. Primo ordine a SDG il 28/11: `STATO.md:158`. Non ho il conto completo: è un'ipotesi.

Le cinque domande di CONTESTO_BUSINESS, dette con onestà: questo lavoro non fa incassare un negozio. Non cambia un'abitudine. Evita però un costo in cassa (una multa) e non aggiunge fatica a nessun negoziante. Passa perché toglie un rischio, non perché porta vendite.

## Cosa ho già fatto

1. Ho controllato nel codice che MyCity incassa e gira i soldi ai negozi (righe sopra).
2. Ho controllato che i campi fiscali dei venditori esistono nello schema.
3. Ho riconfermato sul sito dell'Agenzia delle Entrate la scadenza del 31 gennaio. Per il 2025 era slittata al 2 febbraio 2026 perché il 31 era festivo. Per il 2026 il 31/1/2027 è domenica: probabile slittamento a lunedì 1/2/2027 (da confermare).
4. Ho scritto le due query che servono. **Non le ho eseguite: non ho il database. Sono ipotesi** finché qualcuno non le lancia in sola lettura.

Query 1 — vendite 2026 per negozio, per la soglia DAC7 dei beni (30 vendite oppure 2.000 €):

```sql
SELECT seller_id,
       COUNT(*) AS vendite,
       SUM(COALESCE(gross_total_cents, ROUND(total_price*100))
           - COALESCE(refunded_amount_cents, 0)) / 100.0 AS euro_netti,
       COUNT(*) FILTER (WHERE payment_method = 'cash') AS in_contanti
FROM public.orders
WHERE created_at >= '2026-01-01' AND created_at < '2027-01-01'
  AND (payment_status = 'PAID' OR delivery_status = 'DELIVERED')
GROUP BY seller_id
ORDER BY vendite DESC;
```

Query 2 — per i negozi con almeno un ordine, mancano i dati che DAC7 chiede?

```sql
SELECT p.id,
       (p.legal_fiscal_code IS NOT NULL OR p.business_vat_number IS NOT NULL) AS ha_codice,
       p.legal_birth_date IS NOT NULL AS ha_data_nascita,
       (p.business_address IS NOT NULL OR p.legal_residence_addr IS NOT NULL) AS ha_indirizzo,
       p.billing_iban IS NOT NULL AS ha_iban
FROM public.profiles p
WHERE p.id IN (SELECT DISTINCT seller_id FROM public.orders
               WHERE created_at >= '2026-01-01');
```

Come si legge: se nella query 1 un negozio ha 30 vendite o più, oppure più di 2.000 €, va comunicato. Se nella query 2 un negozio ha un «false», quel dato va chiesto prima di fine gennaio.

## Cosa serve da Nicola

**Chiedi al commercialista se MyCity deve mandare la comunicazione DAC7 per il 2026.** Conviene farlo nella stessa telefonata già prevista sulla partita IVA (carta in `AZIONI-IN-ATTESA.md:161`). Chi è il titolare fiscale di MyCity cambia anche chi deve fare l'invio DAC7.

Le quattro domande esatte da fargli:

1. MyCity incassa con Stripe per conto dei negozi e poi gira i soldi. È un «gestore di piattaforma con obbligo di comunicazione» DAC7? E chi è il soggetto che comunica, visto lo stato attuale della partita IVA?
2. Se nel 2026 nessun negozio supera 30 vendite e 2.000 €, MyCity deve mandare comunque qualcosa entro la scadenza? Oppure niente?
3. Gli ordini pagati in contanti alla consegna contano nel totale del negozio?
4. Se un negozio vende un servizio prenotato e pagato sul sito, e non un bene, va comunicato anche sotto le 30 vendite? (Per i servizi personali la soglia minima non c'è: da riconfermare.)

Cosa cambia: entro gennaio sappiamo se MyCity ha un invio obbligatorio all'Agenzia delle Entrate per il 2026. Se c'è e lo saltiamo, rischiamo una multa. Se non c'è, chiudiamo la domanda aperta dal 29/11.

Se va bene: lancio le due query in sola lettura (o le fa chi ha il database), preparo la tabella per il professionista e lui firma l'invio. L'invio vero resta rosso: lo fa solo il professionista, con la tua firma.

## Cosa non ho verificato

- **Non ho il database.** Il numero di ordini 2026 per negozio è un'ipotesi presa da STATO.md, non un conto. Fiducia che nessun negozio superi la soglia: circa 80%.
- **Non ho confermato se serve un invio «vuoto».** Il provvedimento dell'Agenzia del 20/11/2023 parla di un invio ridotto per il «gestore di piattaforma escluso». Non so se MyCity rientra in quel caso: va chiesto. Fiducia che DAC7 riguardi MyCity: circa 70%.
- **La multa per invio mancato** non l'ho riconfermata su una fonte ufficiale. Non la scrivo a memoria.
- **Il valore esatto di `payment_method` per i contanti** («cash») non l'ho controllato: va guardato prima di lanciare la query 1.
- **OSS e vendite all'estero:** non le ho controllate in questo giro. Le consegne sono a Piacenza, quindi l'IVA resta quella italiana normale (ipotesi). Il mio obiettivo nel foglio OKR dice «OSS attivo»: per un marketplace solo locale non serve. L'obiettivo giusto è «zero invii fiscali saltati», a partire da DAC7. Il foglio è fermo dal 1/9: va aggiornato dall'AD.

Bozza istruttoria: la validazione fiscale finale spetta a un professionista abilitato.

---

**Dettagli tecnici**

Fonti riconfermate oggi 2026-12-11 17:15 (ricerca web):
- [Agenzia delle Entrate — DAC7 reporting](https://agenziaentrate.gov.it/portale/web/english/dac7-reporting)
- [Agenzia delle Entrate — DAC7 modalità di compilazione v1.1](https://www.agenziaentrate.gov.it/portale/documents/20143/5720205/DAC7_Modalit%C3%A0+di+compilazione+e+comunicazione+dei+dati_v1.1.pdf/9fa8a7e8-c1f0-a1b3-4c8e-d7aba6222a5f)
- [Provvedimento Agenzia delle Entrate 20/11/2023 prot. 406671](https://www.dirittobancario.it/wp-content/uploads/2023/11/Provvedimento-Direttore-Agenzia-delle-Entrate-20-novembre-2023-Prot.-n.-406671.pdf)
- [Il Sole 24 Ore — scadenza DAC7 2025 al 2 febbraio 2026](https://ntplusfisco.ilsole24ore.com/art/dac-7-ultimi-giorni-trasmettere-dati-piattaforme-digitali-AIgLlyv)

Norma di riferimento: D.Lgs. 1 marzo 2023 n. 32 (recepimento DAC7), da far rileggere al professionista.
Schema ordini letto da `/home/user/mycity/lib/database.types.ts` (colonne `seller_id`, `gross_total_cents`, `refunded_amount_cents`, `payment_method`, `payment_status`, `delivery_status`, `created_at`).
