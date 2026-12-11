---
data: 2026-12-11 17:18
reparto: dpo
lavoro: t-acb868
colore: giallo
---

# La pagina privacy adesso parla anche alle attività che andiamo a trovare

## In parole semplici

I nostri agenti hanno una lista di 671 attività da visitare. Quelle attività non si sono mai iscritte a MyCity.
I loro dati li prendiamo da OpenStreetMap, la mappa libera fatta da volontari.
La legge europea chiede una cosa precisa per i dati presi da fuori. Bisogna dire alla persona da dove vengono e chi li vede.
La nostra pagina privacy non lo diceva: OpenStreetMap compariva solo come fornitore delle mappe.
Ho scritto la parte che mancava. È la sezione 10 della pagina, «Le attività che andiamo a trovare».
Detto in breve: adesso la pagina dice la fonte, chi riceve la lista e come dire di no.

## Cosa cambia per te

Un titolare può chiedere all'agente «da dove avete il mio numero?». Da oggi c'è una pagina pubblica che risponde.
La sezione è solo nel codice del sito, non ancora online. Va online quando Nicola unisce la richiesta di unione del sito, che pubblica subito il sito vero.
Non ho scritto a nessuna attività e non ho pubblicato niente.

## Cosa devi fare

Tre decisioni, la mia raccomandazione per prima in ognuna.

1. **Avvisare una per una le 671 attività: raccomando di no.** Basta la pagina pubblica, più una frase detta a voce dall'agente al primo contatto.
   La legge permette di non avvisare una per una quando costa uno sforzo sproporzionato. Lo dice l'articolo 14, paragrafo 5, lettera b.
   Qui lo sforzo è sproporzionato: di 582 attività su 671 non abbiamo nemmeno un telefono, solo l'indirizzo.
   Attenzione però: quando l'agente chiama o entra, quella è la prima comunicazione. Lì l'informativa va data comunque (articolo 14, paragrafo 3, lettera b).
   La frase che propongo per gli agenti: «I dati della sua attività li abbiamo presi da OpenStreetMap, la mappa pubblica. Se non vuole essere ricontattato, glielo segno subito. Trova tutto su mycity-marketplace.com/privacy, sezione 10.»
   Serve la tua firma, perché è una scelta di responsabilità legale.
2. **Fissare quanto teniamo le attività uscite dalla lista: propongo 12 mesi.** Oggi il sito le spegne ma non le cancella mai.
   Esempio: un'attività che esce dalla lista l'8 dicembre 2026 resterebbe nel database fino all'8 dicembre 2027, poi verrebbe cancellata.
   Fa eccezione chi ha detto di no: di quella teniamo solo il codice sulla mappa, per non rimetterla in lista.
   I 12 mesi sono una mia proposta, non un obbligo di legge. Serve una modifica al codice che fa la pulizia notturna: è un lavoro per il reparto tecnico, dopo il tuo sì.
3. **Far firmare ai 4 agenti attivi una lettera di autorizzazione con l'impegno alla riservatezza.**
   La pagina dice che gli agenti sono «autorizzati e tenuti alla riservatezza». Nel codice e nei documenti del sito non ho trovato quella lettera.
   Finché non c'è, quella frase della pagina è vera a metà. La bozza della lettera la può scrivere il collega legale-privacy.

## Cosa non ho verificato

- **La prova non l'ho fatta girare.** Nella copia del sito mancano le librerie per far girare le prove. Un controllo di sintassi alternativo mi è stato negato dai permessi.
  Quindi non ho visto né la prova rossa senza la sezione né quella verde con la sezione. Va fatto prima di unire: i comandi sono in fondo.
- **Chi scrive le schede delle attività.** Ho scritto che le scrive l'intelligenza artificiale di Anthropic, perché le scrive l'AD e l'AD gira su Claude. Non ho controllato il flusso che le produce.
- **Due destinatari che la pagina non nomina.** Il flusso settimanale gira su n8n, e manda la lista anche su Telegram e in una tabella di n8n.
  Né il server di n8n né Telegram sono nella lista dei fornitori della pagina. Non li ho aggiunti, perché non so chi ospita n8n. Probabilmente è il server Hetzner, ma è un'ipotesi.
  Finché mancano, la pagina tace due destinatari veri.
- **Le telefonate promozionali e il Registro delle opposizioni.** Telefonare per proporre un servizio è marketing. Dal 2022 il Registro pubblico delle opposizioni copre anche i numeri non in elenco.
  Non so se i 89 numeri presi dalla mappa vadano controllati lì prima di chiamare. È una domanda per il collega legale-privacy.
- **I numeri** (671 attività, 89 con telefono, 160 con scheda, 4 agenti attivi) li ha letti l'AD dal database alle 17:12. Io il database non l'ho letto.
- **Niente di questo è validato da un avvocato.** È una bozza tecnica: la validità legale finale è di un legale abilitato.

## Il testo della sezione 10, come lo legge un titolare

**10. Le attività che andiamo a trovare**

Questa parte è per chi ha un'attività (un negozio, un bar, una bottega, uno studio) e non si è mai iscritto a MyCity. Ti spiega perché un nostro agente potrebbe telefonarti o passare a trovarti. E ti dice da dove abbiamo preso i dati della tua attività, che non ci hai dato tu (art. 14 GDPR). Se l'attività è di una persona sola, per esempio una ditta individuale, il suo nome e il suo telefono sono dati personali: per questo te lo diciamo.

**Da dove prendiamo i dati.** Da OpenStreetMap, la mappa libera scritta da volontari. Sono dati pubblici, che chiunque può usare con la licenza Open Database License (ODbL): © OpenStreetMap contributors. Prendiamo le attività che si trovano entro 5 chilometri da un negozio già iscritto a MyCity.

**Quali dati.**
- Presi dalla mappa: il nome e il tipo di attività, l'indirizzo, la posizione e il codice dell'attività su OpenStreetMap. Il numero di telefono e il sito internet li prendiamo solo se sono scritti lì.
- Aggiunti da noi: la distanza dal negozio iscritto, un punteggio che decide in che ordine fare le visite, una breve nota sul perché proporti MyCity, l'offerta da proporti e, per alcune attività (al massimo 30 a settimana), una scheda di presentazione scritta con l'aiuto dell'intelligenza artificiale. Dopo la visita aggiungiamo l'esito (visitata, interessata, iscritta oppure non interessata) e quale agente se ne occupa.

**Perché, e su quale base.** Per proporti di persona il servizio di MyCity. La base giuridica è il nostro legittimo interesse a far conoscere il servizio alle attività del territorio (art. 6.1.f GDPR). Lo abbiamo pesato contro i tuoi diritti: usiamo solo dati che l'attività ha già reso pubblici sulla mappa, li usiamo solo per una telefonata o una visita, e puoi dirci di no in qualsiasi momento. Il punteggio decide solo l'ordine delle visite: nessuna decisione automatica ha effetti su di te.

**Niente messaggi automatici.** Non ti mandiamo email, SMS, WhatsApp o altri messaggi automatici. Il primo contatto è sempre una persona: una telefonata o una visita in negozio.

**Chi li riceve.**
- Gli agenti di MyCity: persone autorizzate da noi e tenute alla riservatezza, che vedono la lista delle attività sul telefono, in un'area riservata del sito. Vedono i dati della tua attività e se un collega l'ha già presa, ma non chi l'ha presa.
- L'amministratore di MyCity, che vede anche quale agente si occupa di quale attività.
- I fornitori tecnici che li conservano o li elaborano per nostro conto, già elencati nella sezione 4. Supabase tiene il database. Vercel ospita il sito che mostra la lista agli agenti. Anthropic fornisce l'intelligenza artificiale con cui scriviamo le schede. Per i trasferimenti fuori dall'Unione europea vale quanto scritto nella sezione 4.

Non vendiamo e non cediamo questi dati a nessuno.

**Quanto li teniamo.** Finché l'attività è nella lista delle visite. Ogni settimana la lista si rifà: un'attività che non c'è più viene spenta, cioè non si mostra più agli agenti, ma oggi non viene cancellata. Un tempo massimo dopo cui cancellare anche le attività spente non l'abbiamo ancora fissato: lo scriveremo qui appena deciso.

**Come dirci di no.** Puoi opporti in qualsiasi momento, senza dare spiegazioni (art. 21 GDPR): basta dirlo all'agente che ti chiama o ti viene a trovare, oppure scriverci ai recapiti della sezione 1 o nei modi della sezione 5. Togliamo la tua attività dalla lista e non torna nelle settimane dopo. Puoi anche chiederci di vedere i dati che abbiamo, di correggerli o di cancellarli (artt. 15, 16 e 17 GDPR). Se li cancelliamo, teniamo solo il codice della tua attività sulla mappa: serve a non rimetterla in lista. Resta il diritto di reclamo al Garante (sezione 5).

## La base giuridica, pesata in poche righe

Il legittimo interesse vale solo se supera tre prove. Le ho fatte così.

1. **C'è un interesse vero?** Sì. Proporre un servizio a un'attività vicina è un interesse commerciale lecito. Il regolamento europeo lo cita apertamente: il considerando 47 nomina il marketing diretto.
2. **Serve davvero trattare questi dati?** Sì, ma solo questi. Per andare a trovare un'attività servono nome, indirizzo e posizione. Telefono e sito li usiamo solo se il titolare li ha già messi lui sulla mappa.
3. **Pesa più il nostro interesse o il diritto della persona?** Il nostro, a tre condizioni. I dati sono già pubblici e riguardano l'attività, non la vita privata. Il contatto è una persona, mai un messaggio automatico. Il no è facile e definitivo.

Il punto debole è la conservazione senza scadenza: un dato tenuto per sempre pesa sempre di più sulla persona. Per questo la decisione 2 qui sopra non è un dettaglio.

Una cosa da sapere: se un titolare si oppone a questo tipo di contatto, il suo no vale sempre. Per il marketing diretto la legge non ci lascia pesare niente (articolo 21, paragrafo 3).

## Cosa resta aperto

- La durata massima di conservazione (decisione 2).
- L'avviso alle 671 attività una per una, o solo la pagina più la frase a voce (decisione 1, da firmare).
- La lettera di autorizzazione con riservatezza per gli agenti (decisione 3).
- Server di n8n e Telegram da aggiungere ai fornitori, dopo aver verificato chi ospita n8n.
- La riga di Anthropic nella sezione 4 parla solo delle funzioni del negozio online. Va allargata alle schede delle attività, dopo aver confermato chi le scrive.
- Il registro dei trattamenti: questa lista non c'è, perché il registro non esiste ancora. Lo prendo io, entro il 15 gennaio 2027.

---

## Dettagli tecnici

**File toccati (nessun commit, nessun push: li fa l'AD).**
- `/home/user/mycity/app/privacy/page.tsx`
  - riga 46: voce nell'indice `{ id: 'attivita-da-visitare', ... }`;
  - righe 67-71: riga «Ultimo aggiornamento: 11 dicembre 2026» nel meta. `VERSION` resta `'2.0'` di proposito: `lib/legal/versione.ts` lega `privacy-2.0` alla riaccettazione degli iscritti, e la sezione parla ai non iscritti. Se Nicola o il legale vogliono alzare la versione, è una scelta a parte (farebbe riaccettare tutti).
  - righe 510-605: commento + `LegalSection id="attivita-da-visitare"` heading «10. Le attività che andiamo a trovare».
  - Messa in fondo come 10 e non dopo la 4 perché `tests/unit/riparazione-r01-modulo-che-non-arriva.test.ts` taglia la pagina da «9. Modifiche all» fino alla fine. Per lo stesso motivo i recapiti sono link `#titolare` e `#diritti`, senza `/contact` né «modulo dei contatti».
- `/home/user/mycity/tests/unit/informativa-fila-attivita-agenti.test.tsx` (7 prove): rende la pagina vera con `renderToStaticMarkup` e legge il testo. Controlla che la sezione e la voce d'indice ci siano, che il blocco «Da dove prendiamo i dati.» contenga OpenStreetMap, ODbL e «© OpenStreetMap contributors». Poi che «Chi li riceve.» contenga gli agenti, il telefono, l'amministratore, Supabase, Vercel e Anthropic, e che ogni fornitore nominato lì stia anche in «4. Destinatari dei dati». Infine: base 6.1.f, niente messaggi automatici, artt. 21 e 17, nessuna durata in mesi, anni o giorni inventata, link a `#titolare` e `#diritti` e niente `/contact`.

**Prova rossa/verde: NON eseguita.** `/home/user/mycity/node_modules` non esiste. Un controllo di sintassi con `npx esbuild` è stato negato dai permessi della sessione. Comandi per l'AD, da `/home/user/mycity` dopo `npm ci`:

```
npx vitest run tests/unit/informativa-fila-attivita-agenti.test.tsx          # atteso: verde
git stash push app/privacy/page.tsx
npx vitest run tests/unit/informativa-fila-attivita-agenti.test.tsx          # atteso: rosso («la pagina privacy non ha la sezione»)
git stash pop
npx vitest run tests/unit/ -t "informativa|sezione 9|titolare|mappe"         # le prove che già rendono la pagina restano verdi
```

**Fonti lette.** `lib/agenti/clienti.ts` righe 35-91 (campi che arrivano all'agente: `osm, nome, tipo, segmento, indirizzo, telefono, sito, lat, lon, distanza_m, punteggio, perche, offerta, mappa, dossier, settimana, in_fila, prenotata_da, stato`; «Niente id di altri agenti»). `docs/agenti/mappa-clienti.md` (5 km, 30 dossier a settimana con `QUANTE_A_SETTIMANA = 30`, `in_fila = false` invece della cancellazione, stato `esclusa` solo da admin, «Telegram e la tabella non dipendono dal sito»). `lib/agenti/osm.ts` righe 1-4 (ODbL, «© OpenStreetMap contributors»).

**Norme citate (da far confermare al legale, non riverificate sul web in questa sessione):** art. 6.1.f e considerando 47 GDPR; art. 14.1.e, 14.2.f, 14.3.b, 14.5.b; art. 21.2-21.3; art. 130 Codice privacy e Registro pubblico delle opposizioni esteso a tutti i numeri dal DPR 26/2022 (domanda aperta per legale-privacy: vale per le chiamate con operatore a numeri di attività presi da OpenStreetMap?).

**Domande per i colleghi (le gira l'AD).**
- @legale-privacy: (a) Registro pubblico delle opposizioni sulle chiamate degli agenti ai numeri presi dalla mappa; (b) bozza della lettera di autorizzazione e riservatezza per gli agenti (art. 29 GDPR, art. 2-quaterdecies Codice privacy); (c) validazione del testo della sezione 10.
- @builder-automazioni o @tech: chi ospita n8n (flusso 16) e se la lista arriva su Telegram con telefoni e indirizzi.

**Numeri dall'AD (database, 2026-12-11 17:12, sola lettura):** 671 attività in `clienti_da_visitare`, tutte con id OpenStreetMap; caricate 616 il 1/12 e 55 il 2/12; 89 con telefono, 29 con sito, 160 con dossier; 667 in fila, 1 prenotata, 14 escluse; tabella `agenti` 5 righe, 4 attive. 582 = 671 − 89 (senza telefono). Ricontrollo AD alle 17:18: 13 delle 14 escluse sono ancora «in fila», quindi le attività in fila e da visitare, cioè quelle che gli agenti vedono, sono 654.
