---
tipo: quaderno-memoria
reparto: dpo
bootstrap: 2026-07-14 02:31
---

# 🧠 Quaderno di dpo
> Cosa ho imparato. Leggi all'inizio, aggiungi un ESITO alla fine di ogni lavoro 🟡/🔴.
> Formato: AAAA-MM-GG · contesto · scorecard 6 assi · atteso→reale · #tag

## Esiti
- 2026-12-11 11:17 · Ufficio 11/12 11:10, t-103b31: impegno di riservatezza degli agenti prima della fila (671 attività, 89 telefoni, 4 agenti attivi) · V4 C4 A4 K3 I4 M4 E4 (media 3.86) · atteso testo dell'impegno, specifica con prove e card pronti, nessuna modifica al sito → reale consegnato v1.1 con 9 prove; il legale ha trovato un patto di non concorrenza nascosto nel divieto di contatto, corretto. Imparato: un controllo di accesso su dati personali chiude la porta quando fallisce, al contrario del sì ai termini · #accountability #art29 #riservatezza
- 2026-09-06 18:59 · lotto sito, squadra 232: «scarica i miei dati» risolveva ogni sezione con `data ?? []`, quindi una lettura caduta usciva `[]` — identica a «non hai niente» — su un adempimento art. 15/20. Riparato su tutte e 45 le sezioni (non solo le 25 nuove) con un solo meccanismo: sezione caduta = `null` + `letture_fallite` + `export_completo:false` + nome file `-INCOMPLETO`; motivo tecnico nei log, non al cliente. Prova: 8 test, difetto rimesso → uscita 1 con 4 rossi, ripristinato → uscita 0. Lezione: nel codice `?? []` è il posto dove muoiono i diritti — un elenco vuoto e un guasto non possono avere la stessa faccia; e quando ripari una bugia, prova anche il contrario (il vuoto vero deve restare vuoto). #gdpr #diritto-di-accesso #accountability
