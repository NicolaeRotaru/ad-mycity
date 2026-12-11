---
data: 2026-12-11 17:24
chi: personalization
---

# Primo lavoro trovato: la personalizzazione della home c'è già, ma nessuno la può misurare

## In parole semplici

Il mio compito è decidere cosa vede un cliente rispetto a un altro, per esempio nella home del sito.
Ho guardato il codice del sito e i numeri della memoria.

La home è uguale per tutti, tranne un riquadro: «Ordina di nuovo».
Lo vede solo chi ha fatto accesso e ha già almeno un ordine.
Mostra i suoi ultimi ordini e un tasto «Riordina», che rimette la spesa nel carrello.

Il problema è che quel tasto non manda nessun segnale alle statistiche.
Quindi oggi non si può sapere se qualcuno lo usa.
Il mio numero, «quanti cliccano sulla home personalizzata rispetto a quella normale», oggi non si può calcolare.

Ma la cosa che conta di più è un'altra.
Dei 5 ordini aperti di Pane Quotidiano, nessuno è stato consegnato (memoria del 9/12).
Un cliente riordina il pane solo dopo che il primo pane gli è arrivato.
Quindi oggi la personalizzazione non è quello che manca: manca la prima consegna.

La mia risposta onesta è questa: oggi non c'è niente da costruire nel mio campo.
C'è un controllo fatto, un piccolo lavoro pronto per quando le consegne partono, e una regola su come leggere il test della home.

## Il lavoro trovato

**Dare un segnale al tasto «Riordina», dicendo da dove arriva il clic (home, elenco ordini, pagina dell'ordine).**
È giallo, perché è una modifica al codice del sito. Lo preparo, non lo faccio.

La prova, in numeri:

- Nella home le sezioni che cambiano da persona a persona sono 1: «Ordina di nuovo». Tutto il resto è uguale per chiunque e viene servito dalla stessa copia per sessanta secondi (prova 1).
- I file che disegnano quel riquadro e che fanno il riordino mandano 0 eventi alle statistiche (prova 2).
- I punti del sito con un tasto «Riordina» sono 4. Una funzione sola li serve tutti, e non registra niente (prova 3).
- Gli ordini aperti di Pane Quotidiano sono 5, e quelli consegnati sono 0 su 5, quindi nessuno (memoria del 9/12, prova 4).

Le cinque domande, una per una:

1. **Abitudine che cambia:** sì, in teoria. Il pane si compra ogni settimana, e il riordino in un tocco è proprio l'abitudine da costruire. Lo dice anche il documento sul perché di MyCity: «ordine, riordino, lista per il cittadino».
2. **Negozio che incassa il primo mese:** non da solo. Misurare non vende niente; serve a sapere se il riquadro vende.
3. **Paletti rotti:** nessuno. Il cliente resta del negozio, e il negoziante non impara niente di nuovo.
4. **Fatica in più:** nessuna, né per il cittadino né per il fornaio.
5. **Si vede in cassa in 2-4 settimane:** no. Con 0 consegne su 5 non c'è nessun riordino da contare.

Non passa la quinta domanda, quindi **non va fatto adesso**.
Va fatto subito dopo la prima consegna vera, perché costa poco e senza di lui il riquadro resta un'opinione.

### Una regola sul test della home, già scritta qui

Nella home gira un test con due titoli diversi: «I negozi veri di Piacenza» contro un titolo che mette davanti il pagamento alla consegna.
Metà dei visitatori vede il primo, metà il secondo (prova 5).

Per dire quale titolo vende di più serve un numero di visite enorme.
Facciamo il conto con un dato medio del commercio online, non nostro: compra 2,5 visitatori su 100.
Per vedere se un titolo porta a 3 su 100, cioè un quinto in più, servono circa 16.800 visite per titolo.
Sono circa 33.500 visite in tutto, cioè più o meno 920 ordini.
Oggi gli ordini aperti sono 5.

Detto in un altro modo: quel test non darà un vincitore per molti mesi.
Non va spento: non costa niente e non rompe niente.
Ma nessuno deve leggere un «vince il titolo B» prima di circa 900 ordini.

## Cosa ho già fatto

- Ho controllato nel codice cosa cambia nella home da cliente a cliente: solo il riquadro «Ordina di nuovo».
- Ho controllato che il riordino non registra nessun clic.
- Ho fatto il conto delle visite che servono al test dei due titoli.
- Ho scritto qui sotto la domanda al database per contare i clienti che riordinano. Non l'ho eseguita: non ho il database. Ogni risultato è un'ipotesi finché qualcuno non la fa girare.
- Ho scritto qui sotto il piano di misura del riquadro, pronto prima di toccare il codice.

### Il piano di misura del riquadro «Ordina di nuovo»

- **Cosa conto:** su 100 clienti che vedono il riquadro, quanti toccano «Riordina». Poi, di quelli, quanti chiudono l'ordine.
- **Contro cosa lo confronto:** con così pochi clienti non si fa un gruppo di controllo. Si confronta con i riordini che arrivano dall'elenco ordini e dalla pagina del singolo ordine. Se il riquadro della home porta più riordini degli altri due punti messi insieme, sta lavorando.
- **Quando lo leggo:** non prima di 20 clienti che lo hanno visto. Sotto i 20, il numero lo dico ma lo chiamo «aneddoto».
- **Il consenso:** il segnale parte solo da chi ha detto sì ai cookie delle statistiche, come gli altri segnali del sito. Lo controlla il responsabile della privacy prima della modifica.
- **Il rischio bolla:** il riquadro mostra solo cose già comprate. Oggi va bene, perché c'è un negozio solo. Quando i negozi saranno più di uno, accanto al riordino va messo un negozio nuovo da scoprire.

### Un difetto piccolo, da segnalare a chi fa il sito

Il riquadro prende tutti gli ordini non annullati, anche quelli non ancora consegnati (prova 6).
Quindi oggi un cliente di Pane Quotidiano col pane mai arrivato vede «Bentornato» e il tasto «Riordina».
Per un cliente che aspetta da giorni, non è il messaggio giusto.
È minore: si sistema insieme al segnale, mostrando «Riordina» solo sugli ordini consegnati.

## Cosa serve da Nicola

Oggi niente.

Quando arriva la prima consegna vera di Pane Quotidiano, servirà questo:

**Titolo:** Dai il via al segnale sul tasto «Riordina» del sito
**Cosa cambia:** il sito comincia a contare quanti clienti di Pane Quotidiano riordinano il pane, e da quale punto del sito. Il tasto si vede solo sugli ordini già consegnati. Nessun messaggio parte verso clienti o negozi, e non si spende niente.
**Se va bene:** dopo 20 clienti che hanno visto il riquadro, ti porto il primo numero vero: quanti riordinano dalla home. Da lì si decide se metterlo anche nell'email di consegna.

## Cosa non ho verificato

- **Il database:** non l'ho letto. Non so quanti clienti hanno fatto accesso e hanno un ordine, cioè quanti vedono il riquadro oggi. Penso che siano pochissimi, al massimo 5, ma è un'ipotesi.
- **Le statistiche:** non ho aperto il pannello delle statistiche. Non so se la chiave è attiva sul sito vero, né quante visite ha avuto la home.
- **Il dato del 2,5 su 100** è una media del commercio online in generale. Non è un dato di MyCity.
- **Il sito vero:** non ho aperto la home online. Ho letto solo il codice nella copia locale. Se la composizione della home dal pannello dell'amministratore ha tolto il riquadro, oggi non lo vede nessuno.
- **Il ritmo degli ordini:** i 5 ordini vengono dalla memoria del 9/12. Non so se da allora ne sono arrivati altri, o se qualcuno è stato consegnato.

---

## Dettagli tecnici

Prove (copia locale del sito in `/home/user/mycity`):

1. Home uguale per tutti: `app/page.tsx:89-99` (client anonimo, «la composizione della home è pubblica») e `app/page.tsx` dopo la riga 104 (`unstable_cache`, sessanta secondi). Unica sezione per-persona: `components/home-sections/HomeSectionRenderer.tsx:343-345` → `ReorderRail`; ordine di fabbrica in `lib/home-site.ts:241` e `:302`.
2. Nessun evento: `grep -n -i "track\|analytics\|posthog"` su `components/home-sections/ReorderRail.tsx` e `lib/riordino.ts` trova solo la classe CSS `tracking-label` (riga 179). Nessun import da `@/lib/analytics`.
3. Quattro pulsanti, una funzione: `app/orders/[id]/page.tsx:490-495` (commento «#113 — Una funzione sola per tutti e quattro i pulsanti») → `riordina()` in `lib/riordino.ts`. Quella pagina importa solo `trackOrderCanceled` (riga 36).
4. Ordini: `MyCity-Vault/90-Memoria-AI/STATO.md:23-25` (2026-12-09 03:15: 5 ordini aperti, tutti in contanti, nessuno consegnato, il più vecchio «pronto» dal 13/11).
5. Test dei titoli: `lib/experiments.ts:30-34` (`home_hero`, varianti `a`/`b`, `enabled: true`); testi in `app/page.tsx:23-60`; esposizione in `components/home/ExperimentExposure.tsx`.
6. Ordini non consegnati nel riquadro: `components/home-sections/ReorderRail.tsx:75-76` (`.eq('user_id', user.id)` e `.neq('delivery_status', 'CANCELED')`).

Conto del campione (due proporzioni, 95% di confidenza, 80% di potenza): p1 = 0,025, p2 = 0,030; n per gruppo = (1,96 + 0,84)² × (0,025×0,975 + 0,030×0,970) / 0,005² = 7,84 × 0,053475 / 0,000025 ≈ 16.770. Totale ≈ 33.540 visite; ordini attesi ≈ 33.540 × 0,0275 ≈ 922.

Domanda al database (ipotesi, NON eseguita; sola lettura):

```sql
-- Quanti clienti vedono oggi il riquadro «Ordina di nuovo», e quanti hanno già riordinato.
SELECT
  count(DISTINCT user_id)                                        AS clienti_con_ordine_non_annullato,
  count(DISTINCT user_id) FILTER (WHERE delivery_status = 'DELIVERED') AS clienti_con_consegna,
  count(*) FILTER (WHERE delivery_status = 'DELIVERED')          AS ordini_consegnati
FROM orders
WHERE delivery_status <> 'CANCELED';

-- Clienti con almeno 2 ordini (i soli per cui «Quello che compri spesso» può comparire).
SELECT count(*) AS clienti_con_2_o_piu_ordini
FROM (SELECT user_id FROM orders WHERE delivery_status <> 'CANCELED'
      GROUP BY user_id HAVING count(*) >= 2) t;
```

Il nome esatto dello stato «consegnato» (`DELIVERED`) va controllato nello schema prima di farla girare.

Modifica proposta, per chi fa il sito (giallo, in un branch, con collaudo): un evento `reorder_clicked` con proprietà `fonte` = `home_rail` | `orders_list` | `order_detail`, mandato da `riordina()` in `lib/riordino.ts` passando la fonte dai quattro chiamanti; nel `ReorderRail` il tasto «Riordina» solo per gli ordini consegnati. Revisori: data-engineer (evento), legale-privacy (consenso), frontend-dev e qa (codice).
