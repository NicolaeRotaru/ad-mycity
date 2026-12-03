---
tipo: controlli sul database vero, per il controllore finale
data: 2026-12-03 02:05
da: session_01R8112KPe7SVAxXo41DnPTp (la sessione che segue la radiografia), solo in lettura
radiografia: consegne/radiografia/2026-12-02-tutto
---

# I dieci controlli di S05 sul database vero

> **In due righe.** S05 aveva chiesto dieci controlli sul database vero, e la sessione che segue la radiografia li ha fatti solo leggendo.
> Due cambiano la gravità delle voci di S05: il punto 2 e il punto 4.

**In parole semplici.** Le sessioni della radiografia guardano solo la copia del codice. Questi dieci controlli dicono cosa c'è davvero nel database del sito.
**Cosa cambia per te.** Per esempio, S05-007 non tocca la produzione: nel database vero i profili respinti sono 0.
**Cosa devi fare.** Il controllore finale usa questi dati per decidere la gravità di S05-001 e S05-007.
**Cosa non ho verificato.** Li ha fatti un'altra sessione: qui sono copiati come sono arrivati, senza rifarli.

## I dieci controlli
1. La produzione è alla migrazione 999zk, l'ultima: niente in coda. La 320 è applicata. La 108b c'è per nome (20260817200014), non per numero. La 065 compare due volte.
2. I profili respinti sono 0. Quindi S05-007 non tocca la produzione: resta un rischio solo per un database ricostruito.
3. La tabella stripe_event_log ha 2 righe in tutto, nessuna con claimed_at. Il rilancio della 065 non si può giudicare.
4. Il negozio MyCity …c1ec0de00001 non esiste. Il fattorino demo …aaaaaaaa0001 esiste e ha 1 quadratura in cod_reconciliations. Su S05-001: rilanciare le semine cancellerebbe quella quadratura.
5. I bonifici fuori elenco sono 0. C'è una sola segna_bonifico_manuale, con la firma della migrazione 916.
6. I due vincoli sono convalidati, con 0 righe che li violano.
7. «PROVA - Raquel Cafè» è approvato e visibile al pubblico in vetrina, con un abbonamento attivo in contanti. Lo porta a Nicola la sessione che segue la radiografia.
8. I prodotti segnalati e rimessi in vendita sono 0.
9. Copie notturne: l'ultima è riuscita il 3/12 alle 00:28 UTC, coi tre file .gpg nel log. Le ultime 15 sono verdi.
10. I negozi sospesi sono 0. Ci sono 3 venditori non approvati col segno visibile_senza_abbonamento: se fossero riapprovati, sarebbero visibili subito.
