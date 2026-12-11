---
data: 2026-12-11 17:24
chi: food-safety
colore: giallo
---

# Il pane «pronto» da 26 giorni può ancora partire

## In parole semplici

Di cosa parlo. Quando il negozio prepara un ordine, il sito lo segna «pronto». Da lì aspetta un fattorino.

Il problema. Il sito non mette nessun limite a quell'attesa. Un ordine di pane «pronto» da settimane resta prendibile.

Un esempio vero. Il 9/12 Pane Quotidiano aveva 2 ordini «pronti» e mai ritirati: uno dal 13/11, uno dal 23/11. Il giorno in cui un fattorino viene approvato, il sito gli lascia prendere un sacchetto preparato 26 giorni prima.

Detto in altro modo: oggi c'è un allarme che avvisa, ma nessuna regola che ferma. Il primo pane ammuffito consegnato costa più di tutti gli ordini di Pane Quotidiano fino a oggi.

La mia proposta è una regola sola. Un ordine con prodotti freschi, «pronto» da troppo tempo, non parte più. Il sito lo passa a te con scritto «chiama il negozio: rifarlo o annullarlo».

## Il lavoro trovato

Il mio numero è «negozi alimentari con il controllo igiene verificato». Il negozio alimentare vero è uno solo: Pane Quotidiano (fonte: STATO.md, riga 1211). Verificati oggi: 0 su 1, perché nel vault non c'è nessun piano di autocontrollo del negozio.

Prima di chiedere carte al negozio, ho guardato il punto dove il rischio è nostro e non suo: il tempo tra «pronto» e consegna. Ho trovato quattro prove nel codice del sito.

1. **Il giro che annulla gli ordini scaduti guarda solo quelli «nuovi».** Gli ordini «pronti» non li tocca mai. Prova: `app/api/cron/expire-stale-orders/route.ts:207` (filtro `delivery_status = 'NEW'`).
2. **L'allarme sui «pronti» fermi c'è, ma avvisa e basta.** Scatta dopo 2 ore e non blocca il ritiro. Prova: `app/api/cron/operational-alerts/route.ts:365-386`.
3. **La presa del fattorino non guarda l'età dell'ordine.** Controlla solo che sia «pronto» e senza fattorino. Prova: `migrations/999r_lo_stesso_carrello_va_a_un_fattorino_solo.sql:103` e `:131`, nessun limite di tempo nelle righe 95-135.
4. **Il sito sa già quali prodotti sono freschi.** C'è un elenco di 6 categorie deperibili: panificio, dolci, salumeria, latticini, pasta fresca, frutta e verdura. C'è anche la voce «Frigorifero» nel campo Conservazione. Oggi serve solo per il diritto di ripensamento. Prova: `lib/ordini/recesso-per-categoria.ts:18-25`.

I due ordini «pronti» di Pane Quotidiano vengono dall'audit del 9/12: #0d5c8c5c «pronto» dal 13/11 e #a7a4dab6 «pronto» dal 23/11. Fonte: `consegne/audit/2026-12-09-avviso-ordini-fermi.md`, righe 50 e 52.

### Le cinque domande

1. **Abitudine che cambia.** Il cittadino ordina il pane online solo se si fida che arrivi del giorno. Un pane vecchio rompe quella fiducia al primo ordine.
2. **Negozio che incassa.** Pane Quotidiano non rischia il nome su un sacchetto dimenticato. La regola protegge l'incasso. Non lo crea: lo dico chiaro.
3. **Paletti.** Nessuno rotto. Nessuna percentuale, nessuna app nuova, i clienti restano del negozio.
4. **Fatica.** Zero per il negoziante: la regola gira da sola. Per te è una telefonata solo quando un ordine si ferma.
5. **In cassa in 2-4 settimane.** Non direttamente. Evita la perdita, non porta un euro nuovo. Passa lo stesso perché il rischio scatta il giorno del primo fattorino.

## Cosa ho già fatto

- Ho letto il codice in sola lettura e trovato le quattro prove sopra.
- Ho scritto la regola delle soglie, pronta da passare a chi programma il sito.

**La regola proposta (prima bozza, da far firmare a un tecnico dell'igiene):**

| Cosa c'è nell'ordine | Quanto può restare «pronto» | Perché |
|---|---|---|
| Un prodotto con Conservazione «Frigorifero» (latticini, salumi, pasta fresca) | 2 ore | Fuori dal frigo, tra 5 e 60 gradi, i batteri crescono in fretta. 2 ore è la soglia di buona pratica più usata. |
| Pane, dolci, frutta e verdura a temperatura ambiente | fino alla chiusura del negozio, lo stesso giorno | Non è un rischio di batteri in poche ore. Il giorno dopo il prodotto non è più quello che il cliente ha comprato. |
| Solo dispensa e cura della persona | nessun limite nuovo | Rischio basso. Resta l'allarme delle 2 ore che c'è già. |

Oltre la soglia, l'ordine sparisce dalla bacheca dei fattorini. Il sito lo passa a te: «Pronto da troppo tempo con prodotti freschi. Chiama il negozio: rifarlo o annullarlo».

## Cosa serve da Nicola

**Titolo: Ferma i pacchi di pane «pronti» da troppo tempo prima che parta il primo fattorino**

- Cosa cambia: un ordine con pane o freschi «pronto» da troppo tempo non si può più ritirare. Arriva a te. Oggi riguarda i 2 ordini di Pane Quotidiano fermi dal 13/11 e dal 23/11.
- Se va bene: passo la regola al reparto tecnico, che la scrive in un ramo del sito con una prova che diventa rossa se un fattorino riesce a prendere un pane di ieri. Poi la regola torna a te per il via.

**Una decisione a parte, sui 2 ordini di oggi.** La mia raccomandazione è annullarli a mano. Il pane del 13/11 e del 23/11 non è più vendibile comunque. Sono in contanti, quindi niente rimborso con carta. Decidi tu: annullare un ordine vero tocca il cliente.

## Cosa non ho verificato

- **La bacheca dei fattorini.** Non ho trovato nel codice la funzione che la riempie. Non so se filtra già gli ordini vecchi. Se li filtra, il rischio è più basso di come lo descrivo.
- **Lo stato di oggi.** Non ho il database. Non so se i 2 ordini sono ancora «pronti» l'11/12, né cosa c'è dentro. Che siano pane è un'ipotesi: Pane Quotidiano vende anche dispensa e cura della persona.
- **Il fattorino.** Il 16/11 non ce n'era nessuno approvato (STATO.md, riga 223). Non ho verificato se oggi c'è.
- **Le soglie.** Le 2 ore vengono dalla buona pratica. In questa sessione non le ho riconfermate sul regolamento europeo o su una guida ufficiale. La firma finale spetta a un tecnico dell'igiene, non a me.
- **Il piano di autocontrollo di Pane Quotidiano.** Non so se esiste scritto. È il prossimo lavoro, e chiederlo al negozio è un messaggio vero: va firmato da te.

---

## Dettagli tecnici

**Query che servirebbe (ipotesi: non eseguita, i nomi di tabelle e colonne dei righi d'ordine non sono verificati):**

```sql
SELECT o.id, o.delivery_status, o.ready_at, now() - o.ready_at AS fermo_da,
       c.slug AS categoria, p.attributes->>'Conservazione' AS conservazione
FROM orders o
JOIN order_items oi ON oi.order_id = o.id
JOIN products p     ON p.id = oi.product_id
LEFT JOIN categories c ON c.id = p.category_id
WHERE o.delivery_status = 'READY'
  AND o.rider_id IS NULL
  AND o.ready_at < now() - interval '2 hours'
ORDER BY o.ready_at;
```

**Dove va la regola (per il reparto tecnico, 🟡, solo in un ramo):** dentro `prendi_ordine` e nella funzione della bacheca fattorini, con la stessa funzione unica dei freschi (`segnaIDeperibili` in `lib/ordini/recesso-per-categoria.ts:55`). Niente seconda soglia scritta altrove. L'allarme `PRONTO_SENZA_FATTORINO` resta com'è e prende un testo nuovo per i freschi.

**Peer review da chiedere:** reparto tecnico per il codice, dispatch per le soglie di tempo, legale per l'annullo dei 2 ordini, etichettatura-alimentare per la voce «Frigorifero».
