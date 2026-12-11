---
data: 2026-12-11 17:20
chi: account-security
colore: giallo
---

# Chi entra nel computer del negozio può cambiare email e IBAN senza la password

## In parole semplici

Questa nota parla della sicurezza degli account dei negozi sul sito. Serve a evitare che un estraneo si prenda un negozio e i suoi bonifici.

In due righe: il sito chiede la password solo per cambiare la password. Per cambiare email e IBAN (il conto dove arrivano i bonifici) non la chiede.

### Cosa cambia per te

Oggi niente in cassa: gli ordini aperti sono tutti in contanti. Cambia dal primo bonifico pagato con carta a un negozio.

### Cosa devi fare

Un controllo di un minuto su Supabase, e poi un sì o un no alle tre toppe. Tutto è spiegato in «Cosa serve da Nicola».

### Il racconto

Ho guardato come il sito protegge l'account di un negozio. Il cambio password è fatto bene: chiede la password vecchia. Il cambio email e il cambio IBAN invece non la chiedono.

Un esempio concreto. Il titolare lascia il sito aperto sul computer del bancone. Un estraneo si siede, scrive una sua email e poi il suo IBAN. Per farlo gli bastano due minuti, e nessuno gli chiede la password.

Detto in un altro modo: oggi basta avere il sito aperto per prendersi l'account. Non serve conoscere la password.

Oggi il danno in soldi è quasi zero. I 5 ordini aperti del sito sono tutti in contanti (STATO.md, riga 25). C'è un solo negozio vero, Pane Quotidiano. Il rischio cresce quando un negozio inizia a ricevere bonifici dai pagamenti con carta.

## Il lavoro trovato

**Chiudere la strada per rubare un account negozio, prima del primo bonifico pagato con carta.** La strada ha quattro passi, e oggi sono tutti aperti.

1. **Cambio email senza password.** Il pulsante chiama direttamente il cambio dell'indirizzo, senza chiedere la password attuale. Prova: `/home/user/mycity/app/profile/settings/page.tsx:383`. Il cambio password invece la chiede: `/home/user/mycity/app/api/account/cambia-password/route.ts:116`. Quindi la protezione esiste già, solo che sta su una porta sola.
2. **La conferma arriva solo alla mail nuova, almeno nella configurazione di prova.** Il file di configurazione dice `double_confirm_changes = false` (`/home/user/mycity/supabase/config.toml:95`). Vuol dire che la mail vecchia non riceve nessun avviso. Il vero titolare non sa niente. Attenzione: quel file vale per le prove, non per il sito vero (vedi «Cosa non ho verificato»).
3. **Cambio IBAN senza password.** Per cambiare l'IBAN basta essere entrati: `/home/user/mycity/app/api/seller/apply/route.ts:529`. C'è una cosa buona: il cambio manda un avviso agli amministratori, cioè a Nicola (righe 598-608). Ma il titolare non riceve niente, e il bonifico non viene fermato.
4. **Nessun «esci da tutti i dispositivi».** Ho cercato nel codice l'uscita da tutte le sessioni e non c'è: 0 risultati. Se il titolare si accorge di un estraneo, non ha un pulsante per buttarlo fuori.

Non c'è nemmeno la verifica in due passaggi (MFA). Ho cercato nel codice e nelle modifiche al database: 0 file nelle modifiche al database. Nel codice c'è un solo file, la pagina prodotto, e quasi certamente è una parola che contiene quelle lettere. Non la propongo adesso: costa fatica ai negozianti e oggi non serve. Le tre toppe qui sotto coprono quasi tutto il rischio vero.

**Le cinque domande, oneste.** ① Non cambia abitudini: è una domanda in più, solo quando si cambia email o IBAN. ② Serve a ogni negozio che incassa con carta. ③ Non rompe nessun paletto. ④ La fatica è una password, una o due volte nella vita del negozio. ⑤ **Non si vede in cassa in 2-4 settimane**: è una protezione, non una vendita. Per questo non la metto davanti a nulla. La lego a un momento preciso: va fatta prima del primo bonifico pagato con carta a un negozio.

## Cosa ho già fatto

- Ho controllato il codice del sito, solo in lettura, nei punti scritti sopra. Non ho toccato nulla.
- Ho preparato il lavoro per lo sviluppatore. Sono tre toppe piccole, tutte nel codice del sito:
  - **A. Password prima del cambio email e del cambio IBAN.** Si copia la verifica che c'è già nel cambio password.
  - **B. Avviso al titolare.** Quando cambiano email o IBAN, parte una mail all'indirizzo vecchio: «Se non sei stato tu, scrivici subito». L'avviso a Nicola resta com'è.
  - **C. Pulsante «Esci da tutti i dispositivi»** nelle impostazioni dell'account.

## Cosa serve da Nicola

**Titolo: Controlla che il cambio email avvisi anche la mail vecchia**
Ti costa un minuto. Apri Supabase, poi Authentication (la parte che gestisce gli accessi), poi le impostazioni dell'email. Guarda se «Secure email change» è acceso. È solo una lettura, non cambia niente.
Cosa cambia: se è spento, oggi un estraneo può spostare l'account di Pane Quotidiano su una sua mail, e il titolare non riceve nessun avviso.
Se va bene: mi scrivi «acceso» o «spento». Se è spento, la toppa B diventa la prima da fare.

**Titolo: Fai mettere la password prima del cambio email e IBAN**
Colore giallo: è codice del sito, da fare in un ramo a parte e da unire con il tuo sì. Lo prende lo sviluppatore (backend-dev).
Cosa cambia: chi trova il sito aperto sul bancone non può più spostare i soldi del negozio sul suo conto.
Se va bene: lo sviluppatore fa le toppe A, B e C in un ramo. Tu unisci prima del primo bonifico pagato con carta a un negozio.

## Cosa non ho verificato

- **La configurazione del sito vero.** Il file `config.toml` è quello delle prove. La configurazione del sito vero sta nel pannello di Supabase, e da qui non la vedo. Per questo serve il tuo controllo di un minuto.
- **Il database.** Non l'ho letto. Non so quanti negozi hanno già un IBAN, né se ci sono stati cambi di email strani. Le domande da fare sono qui sotto, e finché nessuno le esegue restano ipotesi.
- **La prova dal vivo.** Non ho provato a cambiare email o IBAN su un account di prova. Ho letto solo il codice.
- **La pagina prodotto.** Non ho aperto quel file per capire perché compariva nella ricerca sulla verifica in due passaggi.

Di quanto fidarsi: sui quattro buchi nel codice, molto (circa 90%), perché le righe sono quelle. Sul sito vero, a metà, finché non guardi l'impostazione su Supabase.

---

## Dettagli tecnici

Domande al database, sola lettura. Sono **ipotesi** finché qualcuno non le esegue:

```sql
-- Quanti negozi hanno un IBAN, su quanti negozi
select count(*) filter (where billing_iban is not null) as con_iban, count(*) as negozi
from profiles where role = 'seller';

-- Cosa è successo agli account negli ultimi 90 giorni (accessi, recuperi, modifiche)
select payload->>'action' as azione, count(*)
from auth.audit_log_entries
where created_at > now() - interval '90 days'
group by 1 order by 2 desc;

-- Account con più di 3 sessioni aperte insieme (dispositivi condivisi o rubati)
select user_id, count(*) as sessioni from auth.sessions group by 1 having count(*) > 3;

-- Fattori MFA attivi (mi aspetto 0)
select count(*) from auth.mfa_factors;
```

Ricerche fatte nel codice del sito (`/home/user/mycity`):
- `updateUser(` → 3 punti; solo il cambio password passa da una rotta che rifà l'accesso (`app/api/account/cambia-password/route.ts:116`).
- `scope: 'others'|'global'` → 0 risultati; c'è solo l'uscita locale (`app/profile/settings/page.tsx:371`).
- `mfa|totp|enroll|aal2|challengeAndVerify` → 1 file in `app/`, `lib/`, `components/` (`app/product/[id]/page.tsx`, non aperto); 0 in `supabase/migrations`.
- Il PATCH dei dati per i bonifici è protetto solo dalla sessione e dal limite di 10 richieste al minuto (`app/api/seller/apply/route.ts:529-531`).

