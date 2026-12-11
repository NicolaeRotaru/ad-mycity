---
data: 2026-12-11 17:22
chi: sales-ops
---

# Primo lavoro trovato: le sei caselle della fila visite senza una regola scritta

## In parole semplici
La fila dei negozi da visitare vive in una tabella del sito. Ogni negozio sta in una di sei caselle: da visitare, visitata, sì, no, iscritta, esclusa.
Nessun documento dice quando un negozio passa da una casella all'altra. Nessun controllo guarda i negozi fermi.
Un «sì» che resta «sì» per tre settimane è un negozio che voleva entrare e che abbiamo perso per strada.
Ho scritto la regola delle sei caselle e il controllo dei fermi. Il controllo è una domanda al database: non l'ho lanciata, perché non ho il database.

## Il lavoro trovato (con la prova)
- La tabella è `clienti_da_visitare`. Le sei caselle sono fissate in `/home/user/mycity/migrations/999i_la_mappa_dei_clienti_da_visitare.sql:59`.
- La tabella sa già quando un negozio è stato prenotato (`prenotata_il`, riga 58) e quando ha cambiato casella (`stato_il`, riga 61). Il dato per trovare i fermi c'è; manca solo chi lo guarda.
- La nota delle vendite descrive una fila diversa, in 8 fasi con percentuali «attese» (`MyCity-Vault/03-Clienti/Vendite & Acquisizione Negozi.md:13-14`). Sono percentuali prese da fuori, non nostre. E non coincidono con le sei caselle vere.
- I negozi reali approvati sono 1 su 1 profilo venditore (`MyCity-Vault/90-Memoria-AI/STATO.md:1211`). Quindi non esiste ancora uno storico di conversione: ogni quota mensile oggi sarebbe un numero a sensazione.
- Il 7/12 la squadra vendite ha analizzato 40 negozi presi dalla fila con `stato='da_visitare'`: 30 alimentari più 10 di cura della persona (`consegne/vendite/2026-12-07-analisi-30-alimentari/00-RIEPILOGO.md:73`, `consegne/vendite/2026-12-07-analisi-10-potenziali/00-RIEPILOGO.md:40`). Appena partono le visite, le caselle si muovono, e senza regola cominciano a mentire.

Le cinque domande:
1. Abitudine che cambia: il venditore apre la fila e vede subito chi richiamare oggi.
2. Negozio che incassa il primo mese: un «sì» seguito entro 7 giorni diventa iscritto, poi vende.
3. Nessun paletto rotto: è un controllo interno, il negoziante non vede niente.
4. Nessuna fatica in più: per il negoziante zero; per il venditore meno giri a vuoto.
5. In cassa in 2-4 settimane: solo se nella fila c'è già almeno un «sì». Oggi non so se c'è (vedi sotto).

## Cosa ho già fatto (verde)

### La regola delle sei caselle (proposta, da far leggere al venditore)
| Casella | Ci entra quando | Ne esce quando | Fermo se |
|---|---|---|---|
| da_visitare | il flusso del lunedì la mette in fila | qualcuno la prenota o la visita | prenotata da più di 14 giorni senza visita |
| visitata | il venditore ha parlato col titolare, di persona o al telefono | il titolare dice sì o no | più di 14 giorni senza un sì o un no |
| si | il titolare ha detto «voglio provare» e ha dato un giorno per l'iscrizione | il profilo venditore è creato sul sito | più di 7 giorni senza iscrizione |
| no | il titolare ha detto no | dopo 90 giorni torna da visitare, con un motivo nuovo | non è mai fermo |
| iscritta | il profilo venditore esiste sul sito | primo ordine (lo segue onboarding-negozi) | più di 7 giorni senza un prodotto caricato |
| esclusa | non è un negozio adatto (chiuso, non alimentare, doppione) | mai | non è mai fermo |

«Visitata» vuol dire aver parlato col titolare. Vedere la vetrina chiusa non conta.

### Il controllo dei fermi (ipotesi: non lanciato, va eseguito in sola lettura)
```sql
SELECT osm, segmento, stato, stato_il, prenotata_il,
       now() - coalesce(stato_il, prenotata_il) AS fermo_da
FROM public.clienti_da_visitare
WHERE in_fila
  AND (
    (stato = 'da_visitare' AND prenotata_il IS NOT NULL AND prenotata_il < now() - interval '14 days')
 OR (stato = 'visitata'    AND stato_il < now() - interval '14 days')
 OR (stato = 'si'          AND stato_il < now() - interval '7 days')
  )
ORDER BY stato = 'si' DESC, fermo_da DESC;
```
Prima riga utile: i «sì» fermi. Sono quelli che valgono di più.

### Il conteggio per casella (ipotesi: serve per la prima quota vera)
```sql
SELECT stato, count(*) AS negozi, max(stato_il) AS ultimo_cambio
FROM public.clienti_da_visitare
WHERE in_fila
GROUP BY stato ORDER BY negozi DESC;
```
Con questo numero si fa la prima quota vera. La formula: visite possibili al mese per la percentuale reale da «visitata» a «si». Finché i «visitata» sono meno di 10, la quota resta un'ipotesi con confidenza bassa, sotto il 30 per cento.

## Cosa serve da Nicola
Niente da firmare. Questo lavoro è verde: una nota e due domande in sola lettura.
Due cose passano alla squadra:
- PASSO-A analista o all'AD: lanciare le due SELECT in sola lettura e incollare il risultato.
- PASSO-A vendite: leggere la tabella delle sei caselle e dire se «visitata» e «si» corrispondono a come lavora davvero.
Riscrivere la nota delle vendite con le sei caselle vere sarebbe giallo, perché la nota è di Nicola: lo propongo solo dopo il sì di vendite.

## Cosa non ho verificato
- Non ho il database: non so quanti negozi ci sono in ogni casella, né se esiste già un «sì» fermo. Se tutti sono ancora «da_visitare», il controllo oggi trova zero e il suo valore arriva con le prime visite.
- Non ho letto il codice della pagina del venditore che cambia lo stato. Non so se `stato_il` si aggiorna a ogni cambio: se non si aggiorna, il controllo dei fermi sbaglia.
- Le soglie (7 e 14 giorni) sono mie, prese dal tempo-al-live sotto 48 ore e dal giro settimanale del lunedì. Non sono ancora state provate su dati nostri.
- Il foglio degli obiettivi è fermo dal 1/9 (lo dice la scrivania): l'obiettivo «1 target mensile» potrebbe non valere più.
