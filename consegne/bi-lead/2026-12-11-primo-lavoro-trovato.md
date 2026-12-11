---
data: 2026-12-11 17:17
chi: bi-lead
colore: giallo (la nota è verde ed è fatta; cambiare la definizione è giallo)
---

# Tre «stelle polari» diverse in quattro posti: va scelta una sola

## In parole semplici
La stella polare è il numero unico che dice se MyCity cresce.
Oggi la macchina ne usa tre diverse, e nessuno l'ha deciso.
Il giorno 11 agosto hai scelto «euro spostati verificati».
Il vault dice ancora «ordini consegnati alla settimana».
Il guardiano del giro, che blocca le carte nuove, conta invece gli «ordini pagati».
Sono tre numeri diversi con lo stesso nome.
Il caso vero: i 5 ordini in contanti di Pane Quotidiano.
Il Pannello li conta come ordini; per il guardiano valgono zero, perché un ordine in contanti diventa «pagato» solo quando il fattorino registra i soldi.
Ripeto in breve: lo stesso negozio, gli stessi 5 ordini, tre risposte diverse.

## Il lavoro trovato (con la prova)
| Dove | Cosa dice | Prova |
|---|---|---|
| Registro dei fatti, scelta di Nicola dell'11/8 alle 02:18 | stella = **euro spostati verificati**; «ordini consegnati non è più la stella» | `MyCity-Vault/90-Memoria-AI/registro-fatti.json:1415-1418` |
| Registro dei fatti, contatore affidato a me | «ordini consegnati» = **0**, letto il 7/7 alle 00:29: un numero vecchio di 5 mesi | `registro-fatti.json:1629-1633` |
| Vault, pagina delle metriche | stella = **ordini qualificati consegnati alla settimana** | `MyCity-Vault/05-Soldi-Rischi/Metriche & KPI.md:5-6` |
| Guardiano del giro | conta gli ordini con `payment_status = PAID` | `cervello/north-star-check.mjs:65`, `:75`, `:104` |
| Glossario dei KPI | la divergenza D5 è già scritta («3 popolazioni diverse»), mai chiusa | `MyCity-Vault/07-Agenti/GLOSSARIO-KPI.md:123` |
| Sito: ordine in contanti | nasce `PENDING` e diventa `PAID` solo all'incasso registrato | `/home/user/mycity/app/api/orders/cod/route.ts:1792`; `/home/user/mycity/lib/cassa/registra-incasso.ts:125-127` |
| Stato di oggi | 5 ordini di Pane Quotidiano, tutti in contanti, nessuno consegnato | `MyCity-Vault/90-Memoria-AI/STATO.md:23-25` |

La frase «euro spostati» compare **0 volte** nei quattro file che misurano la stella: il glossario, la pagina delle metriche, il registro dei KPI (`cervello/kpi-registro.json`) e il guardiano. L'ho controllato con grep alle 17:16.

**Perché conta adesso.** Il guardiano decide quando la macchina smette di aprire carte nuove: legge lo «stallo» in giorni (STATO.md parla di 69-71 giorni). Lo legge su un numero che non coincide con nessuna delle due definizioni scritte. Il primo ordine consegnato di Pane Quotidiano, l'unico negozio che oggi può incassare, deve arrivare al guardiano il giorno stesso e con il nome giusto.

**Le cinque domande, con onestà.** È un lavoro di misura, non una funzione per il negozio. Nessun paletto rotto; nessuna fatica in più per il negoziante o per il cittadino; nessuna abitudine nuova. In cassa si vede solo in modo indiretto: la macchina smette di lavorare su un numero sbagliato.

## Cosa ho già fatto
1. **Messo in fila le tre definizioni** con file e riga (tabella sopra).
2. **Preparato la proposta di riconciliazione**, una sola:
   - **Stella polare = euro spostati verificati**, come hai deciso l'11/8. Oggi si mostra «non misurabile», con il motivo: c'è 1 negozio vero e non c'è un gruppo di controllo. Mai uno zero finto.
   - **Contatore della fase 0 = ordini consegnati.** Formula: `delivered_at` presente, `delivery_status = DELIVERED`, nessun rimborso (`refunded_amount_cents` vuoto o 0). Vale per qualunque pagamento, contanti compresi. Si legge per settimana e per negozio. Questo è il numero che il guardiano del giro dovrebbe leggere al posto di «pagati».
   - **Guardrail**, cioè i numeri che non devono peggiorare mentre il contatore sale: ordini annullati, rimborsi, tempo di consegna, ordini fermi oltre 2 ore.
3. **Scritto le SELECT che servirebbero.** Sono ipotesi: non le ho eseguite, perché da qui non ho il database.

```sql
-- Ipotesi 1: la stessa tabella letta nei tre modi di oggi
select count(*) filter (where coalesce(payment_status,'') <> 'FAILED') as ordini_pannello,
       count(*) filter (where payment_status = 'PAID')                as ordini_guardiano,
       count(*) filter (where delivered_at is not null
                          and coalesce(refunded_amount_cents,0) = 0)  as consegnati_puliti
from orders;

-- Ipotesi 2: il contatore proposto, per settimana e per negozio
select date_trunc('week', delivered_at at time zone 'Europe/Rome') as settimana,
       seller_id,
       count(*)         as consegnati,
       sum(total_price) as valore_eur
from orders
where delivered_at is not null
  and delivery_status = 'DELIVERED'
  and coalesce(refunded_amount_cents,0) = 0
group by 1, 2
order by 1 desc;
```

## Cosa serve da Nicola
**Titolo della carta: Scegli quale numero chiamare stella polare.**
- **Cosa cambia:** il guardiano del giro smette di contare gli ordini «pagati» e conta quelli consegnati, contanti compresi. Così il primo ordine consegnato da Pane Quotidiano chiude lo stallo il giorno stesso, anche se i contanti vengono registrati dopo. La pagina delle metriche e il glossario dicono la stessa cosa.
- **Se va bene:** in un giorno scrivo la voce nel glossario. Preparo il testo per la pagina delle metriche, che è tua, e la richiesta di modifica del guardiano per chi costruisce, col collaudo di un altro. Poi rileggo il contatore «ordini consegnati», fermo al 7/7.
- **La mia raccomandazione:** quella sopra. L'alternativa scartata è tenere «pagati»: misura l'incasso, non la consegna, e salta i contanti non ancora registrati.

## Cosa non ho verificato
- **Nessun numero dal database.** Le due SELECT sono ipotesi: non so quanti ordini escono oggi da ciascuna colonna.
- **Il valore dei contanti in `payment_method`.** Non so con quale parola il sito segna i contanti. Per questo non lo uso nelle SELECT.
- **«Entro la finestra promessa» e «item-fill ≥90%».** Sono nella definizione del vault, ma non ho trovato la colonna della finestra promessa. Nel contatore proposto restano fuori finché non la trovo.
- **Come il Pannello tratta un `payment_status` vuoto.** Nel SQL un valore vuoto non passa «diverso da FAILED»: per questo ho messo `coalesce`. Il codice del Pannello (`pannello/src/lib/marketplace-db.ts`) non l'ho riletto.
- **La regola sullo stallo.** I 69-71 giorni li ho letti in STATO.md; non ho rieseguito il guardiano.

---
Dettagli tecnici
- Effetto sul mio KPI («KPI certificati e coerenti fra reparti»): la stella passa da 3 definizioni in 4 posti a 1. È il prerequisito dell'obiettivo «1 cruscotto validato» (OKR-Squadra.md:155).
- Scorecard RUBRICA-LIVELLI (1-5): verità 4 · rigore 4 · azionabilità 4 · sistema 4 · scrittura 4 · impatto in cassa 2. I due assi più bassi: impatto in cassa (indiretto) e verifica sui dati (nessuna SELECT eseguita).
- Confidenza: 95% che le tre definizioni divergano. Le ho lette nei file. Sui conteggi la confidenza è 0%: non li ho.
