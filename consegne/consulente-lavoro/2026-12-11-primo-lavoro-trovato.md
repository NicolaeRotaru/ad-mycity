---
data: 2026-12-11 17:24
chi: consulente-lavoro
tipo: primo-lavoro-trovato
colore: giallo
---

# La paga del fattorino a 3 euro a giro va bene per Nicola, non per un fattorino esterno

## In parole semplici

Di cosa parlo: come si paga chi consegna per MyCity, e se la legge sui rider lo permette.

- Oggi consegna solo Nicola. Nessun lavoratore è esposto: i fattorini approvati sono 0 su 1 iscritto (STATO.md:1219).
- Il sito però è già pronto a pagare un fattorino esterno a consegna: 3 euro il giro, più 1 euro per ogni negozio in più.
- La legge sui rider dice un'altra cosa per chi consegna in città, in bici, tramite una piattaforma. Senza un contratto collettivo, quel fattorino non si paga a consegna. Gli si deve un minimo all'ora.
- Quindi il giorno in cui Nicola approva il fattorino iscritto, MyCity parte con una paga che la legge vieta.

Detto in un altro modo: lo schema «3 euro a giro» è giusto come regola interna di Nicola. Applicato a un esterno diventa un debito verso il fattorino. Va deciso prima del primo sì, non dopo.

## Il lavoro trovato (con la prova)

**1. La paga a consegna è già scritta nel sito e parte da sola.**
- `lib/constants.ts:110`: `COMPENSO_RIDER_CENTS = 300` (3 euro il giro).
- `lib/constants.ts:119`: `COMPENSO_RIDER_NEGOZIO_IN_PIU_CENTS = 100` (1 euro a negozio in più).
- `app/api/cron/release-payouts/route.ts:291`: il lavoro notturno manda il compenso al fattorino con Stripe, ordine per ordine.
- Registro dei fatti, `logistica.compenso-fattorino` (Nicola, 29/10 alle 23:04): «il fattorino prende 3 euro per il giro». Lo stesso fatto dice «al lancio il fattorino è Nicola».

**2. Cosa dice la legge (art. 47-quater del D.Lgs. 81/2015, scritto dalla L. 128/2019).**
Vale per gli autonomi che consegnano in città, in bici o in motorino, tramite una piattaforma anche digitale. Senza un contratto collettivo firmato dai sindacati più rappresentativi, questi fattorini «non possono essere retribuiti in base alle consegne effettuate». Gli va garantito un compenso minimo orario, legato ai minimi dei contratti di settori simili. MyCity non aderisce a nessun contratto collettivo dei rider (non risulta da nessuna parte nel vault).

Un esempio con i numeri veri del sito. Il fattorino si mette disponibile dalle 18:00 alle 19:30, una delle 7 fasce. Arriva un solo carrello. Incassa 3 euro per un'ora e mezza. È esattamente il caso che la legge vuole evitare.

**3. Il bonus che Nicola vuole riaccendere ha lo stesso difetto.**
Registro, `logistica.fattorino-esterno` (29/10 alle 00:05): il «+2 euro ogni 5 consegne» è tolto. Nicola però lo considera «un buon incentivo da riaccendere più avanti». Per un fattorino autonomo senza contratto collettivo è di nuovo paga legata alle consegne.

**4. Due strade scritte, non ancora messe d'accordo.**
- `LAVORO-APERTO.md:120` (28/11 alle 12:55): MyCity non avrà mai dipendenti. Consegna un'azienda partner coi suoi rider, pagata per il servizio. Lì c'è già scritto che un avvocato del lavoro deve confermare la strada.
- Registro, `consegna.capienza` (1/11 alle 12:19): se Nicola non può, consegna «un familiare o un fattorino», con account, compenso e posizione INAIL.
- Il codice segue ancora la seconda strada: approva un singolo fattorino e lo paga a consegna.

**5. Gli altri segnali, controllati nel codice: vanno bene.**
Sono gli indizi che un ispettore guarda per capire se un autonomo è in realtà un dipendente.

| Indizio | Dove | Esito |
|---|---|---|
| Può rifiutare una consegna senza penalità | `app/rider/help/page.tsx:43` | va bene |
| Nessuna esclusiva | `app/rider/help/page.tsx:92` | va bene |
| INAIL prima della prima consegna | `app/rider/help/page.tsx:84-86` | va bene |
| Il voto dei clienti decide chi riceve gli ordini | nessun uso del voto in assegnazione o sospensione (ricerca in `lib/`, `app/api/`, `supabase/migrations`: 0 risultati) | va bene, oggi |
| Paga solo a consegna | `lib/constants.ts:110` e `:119` | **non va bene per un esterno** |

**Le cinque domande, con onestà.** Questo lavoro non porta cassa da solo. Non cambia abitudini e non aggiunge fatica a nessuno. Non rompe nessuno degli otto paletti. Serve a una cosa: il primo fattorino esterno non deve partire con una paga vietata. È la condizione per consegnare di più senza un debito nascosto.

## Cosa ho già fatto

- Il controllo qui sopra: costanti, lavoro notturno dei pagamenti, pagina d'aiuto del fattorino, uso del voto. Tutto in sola lettura.
- La regola di legge, riletta su fonti web oggi (sotto, in «Fonti»).
- La domanda per il database, da far girare a chi ha la lettura. È un'ipotesi: non l'ho eseguita.

```sql
-- quante consegne ha fatto ogni fattorino, e quanto ha preso
SELECT rider_id, count(*) AS consegne, sum(rider_fee_cents)/100.0 AS euro
FROM orders
WHERE delivered_at IS NOT NULL AND rider_id IS NOT NULL
GROUP BY rider_id;
```

Mi aspetto 0 righe (ordini consegnati 0, STATO.md). Se esce anche una riga di un fattorino diverso da Nicola, il problema non è più futuro: è già nato.

## Cosa serve da Nicola

**Titolo: Non approvare il fattorino iscritto finché il consulente abilitato non dice come pagarlo**

La mia raccomandazione è una sola. Per chi consegna al posto tuo, usa la strada che hai già scelto il 28/11: l'azienda partner coi suoi rider. A quel punto MyCity paga una fattura per il servizio, non il singolo fattorino.

Su quella strada restano due cose da sapere:
1. **MyCity risponde in solido.** Se il partner non paga stipendi o contributi ai suoi rider, possono chiederli a MyCity. Vale fino a 2 anni dopo la fine del contratto (art. 29, comma 2, D.Lgs. 276/2003). La difesa è semplice: il DURC, il certificato che il partner è in regola coi contributi, prima di ogni pagamento.
2. **I rider del partner li organizza il partner.** Se è l'app di MyCity a dare ordini e voti ai singoli rider, il contratto può sembrare finto. Va sistemato chi accetta le consegne nell'app.

Le tre domande da portare al consulente del lavoro abilitato:
- Con l'azienda partner, come va scritto il contratto perché regga (appalto di servizi, DURC, chi organizza i rider)?
- Se un giorno serve un singolo fattorino per un picco, che paga minima all'ora gli spetta, e con quale contratto di riferimento?
- Un familiare che consegna al posto di Nicola, come si inquadra e come si assicura?

**Cosa cambia:** il fattorino iscritto resta in attesa, come oggi (0 approvati su 1). Il «+2 euro ogni 5 consegne» resta spento anche dopo. Consegni tu, come già deciso.

**Se va bene:** preparo la scheda di controllo del contratto col partner (DURC, responsabilità in solido, chi dà gli ordini ai rider). Poi la passo all'avvocato del lavoro, che il 28/11 era già indicato per confermare la strada.

Colore: giallo. La decisione su come pagare chi lavora, e ogni firma, restano di Nicola e di un consulente del lavoro abilitato. Questo file è una bozza istruttoria.

## Cosa non ho verificato

- **Il testo ufficiale della legge non l'ho letto.** I siti del Ministero e di Brocardi non si aprono da questa sessione (indirizzo non raggiungibile). Ho letto solo i riassunti della ricerca web. Per riaprirli serve permettere `www.lavoro.gov.it` e `brocardi.it` nelle impostazioni di rete.
- **Una regola nuova, da confermare.** Un riassunto dice che dal 1° luglio 2026 il committente annota ogni mese, sul libro unico del lavoro (LUL), le ore e il compenso di questi rider. Esiste un interpello del Ministero, il n. 1/2026. Non ho letto né la norma né la risposta.
- **La maggiorazione per notte, festivi e maltempo** (almeno il 10%, se ricordo bene la norma): non l'ho riletta oggi. Va riconfermata.
- **La paga minima oraria in euro** non la scrivo: dipende dal contratto di settore simile che sceglie il consulente.
- **Il database non l'ho letto.** I numeri sono quelli di STATO.md, ultima misura del 16/11.
- **Chi fissa le fasce del fattorino** nella pagina `app/rider/availability` non l'ho letto riga per riga. La pagina d'aiuto parla di «Inizio turno» (`help/page.tsx:38`): va chiarito che sceglie lui.
- **Non so se MyCity oggi è ditta individuale o società.** Cambia come si assicura un familiare che consegna.
- Fiducia: 85% che la paga «3 euro a giro» non regge per un fattorino esterno autonomo senza contratto collettivo. 50% sui dettagli della regola del 1° luglio 2026.

---
Dettagli tecnici

- Codice letto (sito, commit 4234c20 del 2026-12-11 08:57): `lib/constants.ts:110,119`; `app/api/cron/release-payouts/route.ts:291`; `app/rider/help/page.tsx:38,43,84-86,92`; `app/rider/page.tsx:256-267` (il voto si mostra soltanto); `app/lavora-con-noi/page.tsx:38`.
- Vault: `MyCity-Vault/90-Memoria-AI/STATO.md:1214,1219`; `LAVORO-APERTO.md:120,256`; `registro-fatti.json` fatti `logistica.compenso-fattorino`, `logistica.fattorino-esterno`, `consegna.capienza`, `logistica.consegne-e-kit`.
- Lavoro vicino, da non rifare: `consegne/prova-di-vita/2026-12-06/rspp.md` (protezioni e DVR del primo fattorino). Questo file copre la paga e il contratto, non la sicurezza.
- Fonti web (riassunti, testo non aperto): Ministero del Lavoro, «Tutela del lavoro tramite piattaforme digitali» (https://www.lavoro.gov.it/temi-e-priorita/rapporti-di-lavoro-e-relazioni-industriali/focus-on/Disciplina-rapporto-lavoro/Pagine/Tutela-del-lavoro-tramite-piattaforme-digitali.aspx); Brocardi, art. 47-quater (https://brocardi.it/disciplina-organica-contratti-lavoro/capo-v-bis/art47quater.html); Ministero, interpello n. 1/2026 (https://www.lavoro.gov.it/documenti-e-norme/interpelli/interpello-n-1-2026).
- Passaggi: @avvocato-lavoro per il contratto col partner · @rider-fleet per chi accetta le consegne nell'app · @rspp per il pacchetto sicurezza.
