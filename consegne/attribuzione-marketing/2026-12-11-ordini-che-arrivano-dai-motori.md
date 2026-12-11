---
data: 2026-12-11 12:20
autore: attribuzione-marketing
compito: Ufficio, Nicola 11/12/2026 12:07 — SEO del marketplace, pezzo «il clic diventa un ordine?»
codice letto: repository del sito, ramo main 4234c20, sola lettura
---

# Gli ordini che arrivano da Google e da Bing: oggi si possono contare?

**In breve:** oggi la provenienza di un ordine si ricostruisce solo in parte, e nessuna pagina la mostra. Propongo una lettura di prova adesso e, con la tua firma, una vista fissa nel database.

## In parole semplici

Search Console ci dice quante persone cliccano MyCity nei risultati di Google. Non ci dice se quelle persone poi comprano.

Il sito oggi annota da dove arriva una visita, ma solo se la persona ha accettato i cookie statistici. L'ordine invece non si porta dietro nessuna provenienza.

Quindi alla domanda «quanti ordini al mese arrivano dai motori di ricerca» oggi la risposta è: **in parte**. Il dato grezzo c'è in una tabella del sito, ma nessuno lo legge e nessuna pagina lo mostra.

Detto in un altro modo: i pezzi esistono tutti e due, la visita da Bing e l'ordine. Manca il filo che li lega.

## Cosa cambia per te

Finché il filo manca, il lavoro SEO si misura in clic e non in euro. Puoi sapere che Bing porta 40 visite in un mese. Non puoi sapere se una di quelle ha fatto un ordine da 25 euro. Questi due numeri sono esempi inventati, non dati.

Il primo numero vero si può avere senza toccare il sito: basta una lettura dei dati che ci sono già. Sarà un numero «almeno», perché conta solo chi ha accettato i cookie.

## Cosa devi fare

Niente subito. La lettura dei dati la può fare @data-engineer da solo, in sola lettura.

Più avanti ti chiederò una firma: creare nel database una «vista». Una vista è una tabella che il database calcola da solo a ogni lettura, senza copiare dati. Quella vista darebbe il numero ogni mese, sempre uguale. La card è in fondo, alla risposta 5.

## Cosa non ho verificato

- **Non ho letto il database vivo.** Non so quante righe con provenienza esistano davvero, né quanti ordini. Nessun numero qui sotto è contato.
- **Non so se Google Analytics è acceso** sul sito in produzione. Il codice è pronto, ma si accende solo se su Vercel c'è il codice di misura. Non l'ho controllato.
- **Non ho fatto girare la query** proposta alla risposta 5. È scritta leggendo le colonne nelle migrazioni, quindi va provata.
- **Che Bing mandi «bing.com» come provenienza** lo so da come funzionano i browser, non da un test sul nostro sito. È un'ipotesi molto probabile.

---

## Le cinque risposte

### 1. Quando un cliente arriva da un motore di ricerca, il sito lo registra?

**Sì, ma solo con il consenso ai cookie statistici, e su un solo canale acceso.** Il sito ha tre registratori.

| Registratore | Prende la provenienza? | È acceso oggi? | Dove si vede nel codice |
|---|---|---|---|
| **Contatore interno del sito** (tabella `activity_events`) | Sì: scrive la pagina da cui arriva la persona, senza le parole cercate | Sì, ma parte solo con il consenso statistico | `components/ActivityTracker.tsx:110`, `:116`, `:130` · `app/api/track/route.ts:168`, `:184`, `:249` |
| **PostHog** | Sì (`$referrer`, `$initial_referrer`) | **No, spento al lancio** (fatto `prodotto.spente-al-lancio`) | `lib/analytics/posthog.tsx:36-39`, `:185`, `:188`, `:421-424` |
| **Google Analytics 4** | Sì (`page_referrer`, e GA4 riconosce da solo la «ricerca organica») | Non verificato: parte solo se c'è il codice di misura | `components/GoogleAnalytics.tsx:10`, `:60`, `:68` |

Le righe di codice della tabella dicono, nell'ordine: dove si blocca senza consenso, dove si spedisce la provenienza, dove si ripulisce e dove si salva.

Dettagli che contano:
- **Le parole cercate non si salvano.** La provenienza viene ridotta a sito più percorso. Dei parametri restano solo quelli di campagna e di elenco: `lib/analytics/indirizzo-senza-dati-personali.ts:33-37` e `:93-96`. Da Google o da Bing resta quindi «https://www.bing.com/», senza la ricerca della persona.
- **I parametri utm sopravvivono** fino al registratore. L'elenco sta in `lib/analytics/tracciamento.ts:102-115` e comprende anche `msclkid` di Bing e `gclid` di Google. Il difetto chiuso il 6/9 è spiegato a `:122-125`.
- **Il segno della prima visita** è un cookie `vid` che dura un anno e viene messo solo con il consenso: `app/api/track/route.ts:27` e `:199-203`. Non c'è un cookie che dica «la prima volta sei arrivato da Bing».

### 2. Quando quel cliente fa un ordine, l'ordine si porta dietro la provenienza?

**No.**
- La tabella degli ordini nasce in `migrations/001_create_tables.sql:27-34`. Le colonne sono id, cliente, totale, stato del pagamento, stato della consegna, data.
- Le colonne aggiunte dopo riguardano soldi e consegne: `migrations/043_payout_reversal_and_disputes.sql:17-19`, `066_refund_status_and_rider_release.sql:14`, `102_design_order_slot_and_founded_year.sql:3`, `111_rider_fee_cents.sql:9`, `119_radiografia_18_agosto.sql:794` e `:833`, `999p_l_ordine_in_contanti_porta_la_chiave_del_carrello.sql:37`. Nessuna parla di provenienza.
- In tutte le migrazioni non c'è nessuna colonna `utm_`, «referrer» o «fonte» sugli ordini. Le sole righe con «referrer» parlano degli inviti fra amici (`migrations/089_…` e `092_…`), che sono un'altra cosa.
- I due punti dove nasce un ordine non scrivono provenienza: pagamento con carta in `lib/stripe/webhook/ordini.ts:261-262`, contanti alla consegna in `app/api/orders/cod/route.ts:1814`.
- **L'unico legame indiretto è Google Analytics.** L'acquisto gli viene spedito dal server, in `lib/analytics/server.ts:105-112`. Gli viene spedito anche dal browser, in `lib/analytics/events.ts:248`. Se GA4 è acceso, può collegare l'acquisto alla visita da Google o Bing. L'ordine nel nostro database invece non lo sa.

### 3. Il cruscotto admin conta i motori?

**Riconosce i robot, ma non distingue Googlebot da Bingbot, e non conta le persone arrivate dai motori.**
- `lib/user-agent.ts:18-19`: la regola cerca la parola «bot» e altre. Googlebot e bingbot finiscono tutti e due nello stesso secchio «robot», insieme a ChatGPT, Facebook e altri.
- Si vede nella pagina admin «Attività». La casella «nascondi robot» è accesa di serie: `app/admin/activity/page.tsx:92`, `:105` e `:395`. L'etichetta «bot» sulla riga sta a `:502`.
- Il testo completo del browser viene salvato (`app/api/track/route.ts:251`), quindi distinguere Googlebot da Bingbot sarebbe possibile con una lettura. La pagina però non lo fa.
- La provenienza viene letta dalla pagina (`app/admin/activity/page.tsx:77`) ma **non viene mai mostrata né raggruppata**: compare solo alle righe 27 e 77.
- Limite pratico: i robot quasi mai accettano i cookie, e senza consenso il registratore non parte. Quindi il conteggio dei robot lì dentro è un'immagine parziale. Per i passaggi di Googlebot la fonte giusta resta Search Console.

### 4. Oggi «un ordine arrivato da Bing» si vede?

**In parte, e da nessuna pagina.**
- **Nel nostro database:** sì, si può ricostruire con una lettura, solo per chi ha accettato i cookie statistici. Si prende la visita con provenienza «bing.com» nella tabella `activity_events`, si risale al cliente, e si guarda se quel cliente ha un ordine dopo. Nessuna pagina del cruscotto lo fa oggi.
- **In Google Analytics:** sì, se GA4 è acceso e la persona ha accettato i cookie. Nel rapporto «Acquisizione traffico», alla voce «google / organic» o «bing / organic», si vedono gli acquisti. Non ho verificato che sia acceso.
- **In PostHog:** no, è spento.
- **Sull'ordine:** no, l'ordine non ha la colonna.

### 5. La cosa più piccola che manca, in passi

La mia raccomandazione è una sola: **una vista nel database che dice, per ogni mese, quanti ordini vengono da un motore di ricerca.** Prima la proviamo come semplice lettura, poi la rendiamo fissa.

**Passo 1 — Lettura di prova. Colore verde, la fa @data-engineer.** Nessun cambiamento al sito o al database. Si fa girare la query qui sotto in sola lettura e si guarda se esce qualcosa. Il numero che esce è un «almeno».

**Passo 2 — Vista fissa nel database. Colore rosso: tocca il database, serve la tua firma.** La query del passo 1 diventa una vista con un nome, per esempio `ordini_per_provenienza_mese`. Il Pannello e @bi-lead la leggono ogni mese senza riscriverla. Non aggiunge dati personali: legge solo dati già raccolti con il consenso.

**Passo 3 — Solo se i numeri del passo 2 restano troppo piccoli o incerti.** Una colonna sull'ordine, per esempio `orders.arrivato_da`, con dentro solo il nome del motore: «google», «bing», «duckduckgo», «diretto». Tocca il database e il pagamento, quindi è rossa, ed è più grande. Oggi non la propongo.

Ho scartato due strade:
- **Riaccendere PostHog**: è spento per una tua scelta del 26/10, e il dato si può avere senza.
- **Un cookie nuovo «prima visita»**: aggiunge un tracciamento e chiede comunque il consenso. La tabella che c'è già basta.

#### La card da accodare (rossa)

> **Crea la vista che conta gli ordini da Google e Bing.**
>
> **Cosa cambia:** nel database del sito nasce una vista. Una vista è una tabella calcolata a ogni lettura, che non copia dati. Per ogni mese dice quanti ordini pagati vengono da chi è arrivato da Google, Bing, DuckDuckGo, Yahoo, Ecosia o dalle risposte AI. Conta solo i clienti che hanno accettato i cookie statistici, quindi è un minimo. Non salva parole cercate, nomi o indirizzi: solo il nome del motore. Si toglie con un comando.
>
> **Se va bene:** @bi-lead mette il numero nel cruscotto mensile accanto ai clic di Search Console. Così il lavoro SEO si legge in ordini e in euro. Se dopo due mesi il numero resta sotto 5 ordini, @statistico dice se serve il passo 3.
>
> Chi esegue: @data-engineer, dopo che il passo 1 ha dato un risultato sensato. Canale: una migrazione nel ramo del repository del sito, mai direttamente sul database in produzione.

---

## Dettagli tecnici

### Query del passo 1 (ipotesi: scritta sulle colonne delle migrazioni, non fatta girare)

Colonne usate: `activity_events` da `migrations/073_activity_tracking.sql:30-42` e dalla selezione in `app/admin/activity/page.tsx:77-78`. `orders` da `migrations/001_create_tables.sql:27-34`. Stati del pagamento da `migrations/066_refund_status_and_rider_release.sql:12`.

```sql
-- SOLA LETTURA. Prima visita da motore nei 30 giorni prima dell'ordine, per cliente.
with visite_motore as (
  select coalesce(e.user_id, u.user_id) as cliente,
         e.created_at,
         case
           when e.referrer ~* '^https?://([a-z0-9-]+\.)*google\.' then 'google'
           when e.referrer ~* '^https?://([a-z0-9-]+\.)*bing\.com' then 'bing'
           when e.referrer ~* '^https?://([a-z0-9-]+\.)*duckduckgo\.com' then 'duckduckgo'
           when e.referrer ~* '^https?://([a-z0-9-]+\.)*yahoo\.' then 'yahoo'
           when e.referrer ~* '^https?://([a-z0-9-]+\.)*ecosia\.org' then 'ecosia'
           when e.referrer ~* '^https?://([a-z0-9-]+\.)*(chatgpt\.com|perplexity\.ai)' then 'risposta_ai'
         end as motore
  from public.activity_events e
  -- il visitatore anonimo diventa cliente quando entra: stesso anon_id
  left join lateral (
    select a.user_id from public.activity_events a
    where a.anon_id = e.anon_id and a.user_id is not null
    limit 1
  ) u on e.user_id is null
  where e.event_type = 'page_view' and e.is_bot = false and e.referrer is not null
)
select date_trunc('month', o.created_at) as mese,
       v.motore,
       count(distinct o.id) as ordini,
       sum(o.total_price) as euro
from public.orders o
join lateral (
  select vm.motore from visite_motore vm
  where vm.cliente = o.user_id and vm.motore is not null
    and vm.created_at between o.created_at - interval '30 days' and o.created_at
  order by vm.created_at desc limit 1
) v on true
where o.payment_status in ('PAID', 'PARTIALLY_REFUNDED')
group by 1, 2 order by 1, 2;
```

Da controllare prima di fidarsi:
- Verificato: le pagine viste si salvano con `event_type = 'page_view'`. Il browser lo spedisce in `components/ActivityTracker.tsx:114` e il server lo copia tale e quale in `lib/activity.ts:147`.
- Se gli ordini in contanti usano lo stesso `payment_status`. Il filtro `PAID` / `PARTIALLY_REFUNDED` viene da `migrations/215_minori_s04_database.sql:789`.
- La regola sceglie l'ultima visita da motore nei 30 giorni prima dell'ordine. È una scelta mia: «ultimo motore toccato». Va scritta nel cruscotto accanto al numero.
- Il totale: `total_price` è in euro con decimali (`001_create_tables.sql:30`). Le colonne aggiunte dopo sono in centesimi: non mischiarle.

### Limiti del numero
- **Solo con il consenso.** Senza consenso il registratore non scrive (`app/api/track/route.ts:168`). Quindi è un minimo, non il totale.
- **Il consenso scade dopo 6 mesi** (fatto `privacy.consenso-cookie-durata`). Chi non lo rinnova sparisce dal conto da quel giorno.
- **Il cookie `vid` dura un anno** (`app/api/track/route.ts:27`). Chi cambia telefono o cancella i cookie diventa un cliente nuovo.
- **Le applicazioni dei motori** a volte non mandano la provenienza. Quelle visite finiscono sotto «diretto». È un'ipotesi generale, non l'ho misurata da noi.
- **I numeri piccoli ballano.** Con pochi ordini al mese, un mese non fa una tendenza. Si somma su tre mesi e si passa a @statistico.

### Privacy
- Nessun dato personale in più. Si legge una colonna che esiste già, ripulita delle parole cercate (`lib/analytics/indirizzo-senza-dati-personali.ts:93-96`).
- Una nota a parte per @legale-privacy: `utm_term` viene tenuto (`indirizzo-senza-dati-personali.ts:36`). Negli annunci a pagamento può contenere la parola comprata. Non è scritto dalla persona, quindi è a basso rischio, ma va saputo.

### Le altre strade, per chi le cerca
- GA4: misura in `components/GoogleAnalytics.tsx:10`, acquisto dal server in `lib/analytics/server.ts:63-64` e `:105-112`. Per sapere se è acceso basta guardare su Vercel se esistono `NEXT_PUBLIC_GA_MEASUREMENT_ID` e `GA_API_SECRET`.
- PostHog: interruttore in `lib/analytics/posthog.tsx:36-39`, spento per `prodotto.spente-al-lancio`.
