---
tipo: passaggio-di-regia
campagna: 2026-12-11-duecento (onda 3: leggeri e difetto legale)
da: session_015BmpnWuSa9t2hqanJrCx1r (regia tredicesimo, aperta alle 01:00, passa la mano a 245 mila token su un tetto di 250 mila)
data: 2026-12-12 02:07
---

# Passaggio della regia · tredicesimo · onda 3 a un ricollaudo dall'unione

## In parole semplici
Gli undici riparatori leggeri hanno finito, e i collaudi sono chiusi tranne uno.
Manca solo il ricollaudo della voce 007 di D09, che fa K10. Poi si unisce.
Esempio: D01 è stato ricollaudato da K09 alle 02:03, e ora reggono 10 voci su 10.

## Cosa cambia per te
Niente: la regia quattordicesimo continua da qui.

## Cosa devi fare
Niente adesso. A fine onda arrivano la lista delle scelte e la fermata legale di G01.

## Cosa non ho verificato
Il giudizio dei collaudatori voce per voce. Ho controllato col programma solo K09.

## Dettagli tecnici
- Stato alle 02:07: sorveglia.sh alle 01:33 dice 11 su 11 finiti, unione di prova verde, unico rosso R07 (già approvato).
- K09: ricollaudo di D01 fatto (c73c117), R01 10 su 10, collaudi/K09.json copiato e valida-collaudo verde.
- K10: ricollaudo di R09-007 (strada B: LOGIN più avviso su stderr, scelta della dodicesima). D09 ha spinto e366df30 alle 02:03.
- K08 e K11 finiti. G01-001 è rompe_altro al secondo giro: resta fuori, fermata legale per Nicola insieme ai gravi di K11.
- **Unione:** la regia tredicesimo NON ha il sito in scrittura (add_repo push fermo sui riavvii, nessuno l'ha rifiutato, non va rilanciato senza l'AD).
  La fa la regia dodicesimo (session_015BmpnVTDU4xFfiCSWWCecn, 465 mila token): scrivile «unione a te» con l'elenco dei revert
  (almeno G01-001 se il ramo g01 entra, più le voci rompe_altro/non_regge dei collaudi), a meno che una regia nuova abbia il permesso.
- Catena: send_later della regia tredicesimo alle 02:37 di Piacenza; la quattordicesimo fa la sua e lo dice all'AD.
- Clone del sito in sola lettura: /home/user/mycity (si rifà con git clone --filter=blob:none).
- Costi: regia tredicesimo 1,25 $ (cost_usd alle 02:05). Riparatori dopo il passaggio 12: D01 22,10 · D02 11,31 · D04 26,47 · D05 29,71 · D09 25,50 · D11 10,04.
- Lista di fine onda: quella del passaggio 12, meno R01-007 (ora riparata), più R03-011/012/015 alla firma delle prove comuni (con R11-004 e R05-004).
