---
data: 2026-12-11 12:20
autore: seo
lavoro: t-9f887a
colore: giallo
---

# Far leggere alla macchina i numeri di Google Search Console

Di cosa parlo: di come la macchina saprà se Google trova il sito. Serve a misurare l'obiettivo della SEO, le pagine faro in archivio.

## In parole semplici
Search Console (il «pannello delle ricerche» di Google) è gratuito: dice quante volte il sito compare nelle ricerche e quali pagine Google ha messo in archivio.
Ho costruito il pezzo di macchina che lo legge da solo a ogni giro: è pronto, ma è spento perché manca la chiave di accesso.
Senza quella chiave non sappiamo se Google conosce la pagina di Pane Quotidiano: oggi è un buio, non un dato.

## Cosa cambia per te
Quando colleghi la chiave, a ogni giro la macchina scrive tre cose vere.
Primo: clic, comparse nelle ricerche e posizione media degli ultimi 28 giorni, con le prime 10 ricerche su tutte e le prime 10 pagine su tutte, ordinate per clic.
Secondo: quante pagine abbiamo mandato a Google con la mappa del sito (sitemap).
Terzo, il numero chiave: «pagine faro indicizzate: N su 3», cioè se Google ha in archivio la home, l'elenco negozi e la pagina di Pane Quotidiano.
In breve: smettiamo di indovinare come ci vede Google e lo leggiamo.

## Cosa devi fare
Sei passi, circa 20 minuti, nessuna spesa: l'interfaccia di Search Console è gratuita.
Li trovi qui sotto, numerati. L'ultimo è un comando di prova che ti dice subito se ha funzionato.

## Cosa non ho verificato
- Non so se la proprietà del sito esiste già in Search Console: nel codice del sito non c'è il tag di verifica, quindi o è verificata via DNS o non lo è.
- Non ho provato il sensore contro Google vero: senza chiave non potevo. Le prove girano senza rete, su risposte finte costruite come quelle che Google documenta.
- Non so se il sito risponde su mycity-marketplace.com con o senza «www»: la proprietà di tipo Dominio li copre entrambi, per questo la consiglio.
- Il dato «indicizzate» della sitemap Google non lo aggiorna più e spesso vale 0: il numero affidabile è l'ispezione pagina per pagina.

---

## I sei passi

1. **Account di servizio.** Vai su console.cloud.google.com, scegli o crea un progetto (es. «mycity-seo»). Poi «IAM e amministrazione» → «Account di servizio» → «Crea account di servizio», nome «mycity-search-console». Nessun ruolo serve. Aperto l'account, scheda «Chiavi» → «Aggiungi chiave» → «Crea nuova chiave» → tipo JSON. Si scarica un file `.json`: tienilo come una password.
2. **Abilita l'API.** Nello stesso progetto: «API e servizi» → «Libreria» → cerca «Google Search Console API» → «Abilita».
3. **Dai accesso in sola lettura.** Su search.google.com/search-console, apri la proprietà del sito → «Impostazioni» → «Utenti e autorizzazioni» → «Aggiungi utente». Incolla la mail dell'account di servizio (finisce con `.iam.gserviceaccount.com`, la trovi nel file JSON alla voce `client_email`). Autorizzazione: **Limitato**.
4. **Se la proprietà non c'è o non è verificata:** «Aggiungi proprietà» → tipo **Dominio** → scrivi `mycity-marketplace.com`. Google ti dà un record TXT: aggiungilo nel pannello DNS di chi ti vende il dominio, poi torna e premi «Verifica». La verifica può richiedere da pochi minuti a qualche ora. Poi rifai il passo 3.
5. **Metti le due chiavi sul server**, nel file `cervello/vps/.env`:
   ```
   GSC_SERVICE_ACCOUNT_JSON=/percorso/sul/server/chiave-search-console.json
   GSC_SITE_URL=sc-domain:mycity-marketplace.com
   ```
   Al posto del percorso puoi incollare il contenuto del JSON su una riga sola. Se la proprietà è di tipo «Prefisso URL», `GSC_SITE_URL` è l'indirizzo esatto con la barra finale, es. `https://mycity-marketplace.com/`.
6. **Prova:** sul server lancia
   ```
   node cervello/sensore-search-console.mjs
   ```
   Se va bene leggi «Stato: ok» e «pagine faro indicizzate: N su 3». Se leggi «Stato: cieco», la riga «Perché:» dice cosa Google ha rifiutato (di solito: API non abilitata al passo 2, o mail non aggiunta al passo 3).

---

## Testo della card per la coda (lo scrive l'AD)

**Titolo:** Collega Search Console così la macchina vede come ci trova Google

**Contenuto:** Il sensore è pronto e spento: `cervello/sensore-search-console.mjs`, già chiamato a ogni giro. Servono due chiavi nel file `cervello/vps/.env` del server: `GSC_SERVICE_ACCOUNT_JSON` (la chiave JSON di un account di servizio Google) e `GSC_SITE_URL` (consigliato `sc-domain:mycity-marketplace.com`). Sei passi, circa 20 minuti, zero spesa: `consegne/seo/2026-12-11-search-console-sensore.md`. Prova finale: `node cervello/sensore-search-console.mjs`.

Cosa cambia: la macchina smette di indovinare e legge da Google quante volte compariamo nelle ricerche e se la pagina di Pane Quotidiano è in archivio, con il numero «pagine faro indicizzate: N su 3» a ogni giro.

Se va bene: col primo numero vero la SEO decide la prossima mossa sui dati, per esempio inviare a Google la pagina di Pane Quotidiano se risulta non indicizzata.

---

## Dettagli tecnici
- Sensore: `cervello/sensore-search-console.mjs` — JWT RS256 firmato con `node:crypto`, scope `webmasters.readonly`, nessuna dipendenza nuova. Opzioni `--json`, `--pagine-faro` (solo ispezione delle 3 pagine).
- Uscita: `MyCity-Vault/90-Memoria-AI/auto-coscienza/search-console.json` (scritto via `scriviStatoSensore`; senza chiavi scrive `non_configurato` solo se il file non esiste ancora, per non coprire lo stato vero del server).
- Stati: `ok` · `parziale` (una richiesta fallita, gli altri numeri restano) · `cieco` (chiavi presenti, Google rifiuta) · `non_configurato`. Exit sempre 0.
- Prova: `node --test cervello/test/sensore-search-console.test.mjs` (5 casi, senza rete).
- Giro: riga aggiunta in `cervello/giro.sh` subito dopo il sensore cassa.
- Dominio `mycity-marketplace.com`: da `DOMINIO_MYCITY` in `lib/contatti-pubblici.ts` del sito. Pagina negozio `/store/<id>` da `app/sitemap.ts` riga 139; `/stores` da riga 23.
